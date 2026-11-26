import fs from 'node:fs';
import path from 'node:path';
import {
  AUDIO_SYNTH,
  CHECKMARK_CHIME_HZ,
  FIVE_STEP_CHIME_HZ,
  GRAMOPHONE_MELODY_HZ,
  NOTE_HZ,
} from '../src/constants/audio-config';
import { TIMELINE } from '../src/constants/timeline';
import {
  AUDIO_BITS_PER_SAMPLE,
  AUDIO_CHANNELS,
  AUDIO_SAMPLE_RATE,
  VIDEO_DURATION_SECONDS,
  VIDEO_FPS,
} from '../src/constants/video-config';
import { createSeededRandom } from '../src/utils/seeded-random';

const HEADER_BYTES = 44;
const BYTES_PER_SAMPLE = 2;
const AUDIO_SEED = 778899;
const OUT_DIR = path.resolve(process.cwd(), 'public/audio');
const WAV_PATH = path.join(OUT_DIR, 'soundtrack.wav');

interface ToneEvent {
  readonly timeSec: number;
  readonly durationSec: number;
  readonly freqHz: number;
  readonly gain: number;
}

interface NoiseEvent {
  readonly timeSec: number;
  readonly durationSec: number;
  readonly gain: number;
  readonly pan: number;
}

interface SynthContext {
  readonly left: Float32Array;
  readonly right: Float32Array;
  readonly rng: () => number;
}

function addToneEvent(ctx: SynthContext, evt: ToneEvent, pan: number = 0): void {
  const startSample = Math.max(0, Math.floor(evt.timeSec * AUDIO_SAMPLE_RATE));
  const length = Math.floor(evt.durationSec * AUDIO_SAMPLE_RATE);
  const leftGain = Math.sqrt(Math.max(0, 0.5 * (1 - pan)));
  const rightGain = Math.sqrt(Math.max(0, 0.5 * (1 + pan)));

  for (let i = 0; i < length; i += 1) {
    const idx = startSample + i;
    if (idx >= ctx.left.length) {
      break;
    }
    const t = i / AUDIO_SAMPLE_RATE;
    const env = Math.min(1, t / 0.008) * Math.exp((-t * 6.5) / evt.durationSec);
    const wave =
      Math.sin(AUDIO_SYNTH.PI_TWO * evt.freqHz * t) +
      0.32 * Math.sin(AUDIO_SYNTH.PI_TWO * evt.freqHz * 2 * t);
    const sample = wave * env * evt.gain;
    ctx.left[idx] = (ctx.left[idx] ?? 0) + sample * leftGain;
    ctx.right[idx] = (ctx.right[idx] ?? 0) + sample * rightGain;
  }
}

function addPaperNoise(ctx: SynthContext, evt: NoiseEvent): void {
  const startSample = Math.max(0, Math.floor(evt.timeSec * AUDIO_SAMPLE_RATE));
  const length = Math.floor(evt.durationSec * AUDIO_SAMPLE_RATE);
  const leftGain = Math.sqrt(Math.max(0, 0.5 * (1 - evt.pan)));
  const rightGain = Math.sqrt(Math.max(0, 0.5 * (1 + evt.pan)));
  let prev = 0;

  for (let i = 0; i < length; i += 1) {
    const idx = startSample + i;
    if (idx >= ctx.left.length) {
      break;
    }
    const norm = i / Math.max(1, length);
    const env = Math.sin(norm * Math.PI);
    const white = ctx.rng() * 2 - 1;
    const filtered = white * 0.65 - prev * 0.45;
    prev = white;
    const sample = filtered * env * evt.gain;
    ctx.left[idx] = (ctx.left[idx] ?? 0) + sample * leftGain;
    ctx.right[idx] = (ctx.right[idx] ?? 0) + sample * rightGain;
  }
}

function frameToSec(frame: number): number {
  return frame / VIDEO_FPS;
}

function scheduleOmniAndDialogueSounds(ctx: SynthContext): void {
  addPaperNoise(ctx, { timeSec: frameToSec(TIMELINE.CARD_FLY_IN_START), durationSec: 0.55, gain: AUDIO_SYNTH.PAPER_SLIDE_GAIN, pan: -0.25 });
  for (let i = 0; i < AUDIO_SYNTH.CRANK_CLICK_COUNT; i += 1) {
    addToneEvent(ctx, {
      timeSec: frameToSec(TIMELINE.OMNI_CRANK_START) + i * AUDIO_SYNTH.CRANK_CLICK_STEP_SEC,
      durationSec: 0.06,
      freqHz: AUDIO_SYNTH.CRANK_CLICK_HZ + i * 24,
      gain: AUDIO_SYNTH.CRANK_CLICK_GAIN,
    }, -0.35);
  }
  addToneEvent(ctx, { timeSec: frameToSec(TIMELINE.STAMP_HIT_FRAME), durationSec: 0.24, freqHz: AUDIO_SYNTH.STAMP_THUD_HZ, gain: AUDIO_SYNTH.STAMP_THUD_GAIN }, -0.3);
  const bubbleFrames = [TIMELINE.BUBBLE_1_FRAME, TIMELINE.BUBBLE_2_FRAME, TIMELINE.BUBBLE_3_FRAME, TIMELINE.BUBBLE_4_FRAME, TIMELINE.BUBBLE_5_FRAME];
  bubbleFrames.forEach((f, idx): void => {
    addToneEvent(ctx, { timeSec: frameToSec(f), durationSec: 0.36, freqHz: FIVE_STEP_CHIME_HZ[idx] ?? NOTE_HZ.C5, gain: AUDIO_SYNTH.BUBBLE_POP_GAIN }, idx % 2 === 0 ? -0.4 : 0.4);
  });
}

function scheduleBookAndDioramaSounds(ctx: SynthContext): void {
  addPaperNoise(ctx, { timeSec: frameToSec(TIMELINE.COVER_CLOSE_START), durationSec: 0.6, gain: AUDIO_SYNTH.PAPER_SLIDE_GAIN, pan: 0 });
  addPaperNoise(ctx, { timeSec: frameToSec(TIMELINE.BOOK_OPEN_START), durationSec: 0.85, gain: AUDIO_SYNTH.BURST_SWOOSH_GAIN, pan: 0 });
  const cardFrames = [TIMELINE.CONSTRAINT_1_FRAME, TIMELINE.CONSTRAINT_2_FRAME, TIMELINE.CONSTRAINT_3_FRAME, TIMELINE.CONSTRAINT_4_FRAME, TIMELINE.CONSTRAINT_5_FRAME];
  cardFrames.forEach((f, idx): void => {
    addToneEvent(ctx, { timeSec: frameToSec(f), durationSec: 0.28, freqHz: FIVE_STEP_CHIME_HZ[idx] ?? NOTE_HZ.C5, gain: AUDIO_SYNTH.CARD_POP_GAIN }, (idx - 2) * 0.2);
  });
  const eraFrames = [TIMELINE.ERA_1_FRAME, TIMELINE.ERA_2_FRAME, TIMELINE.ERA_3_FRAME, TIMELINE.ERA_4_FRAME];
  eraFrames.forEach((f, idx): void => {
    addPaperNoise(ctx, { timeSec: frameToSec(f), durationSec: 0.32, gain: AUDIO_SYNTH.PAPER_SLIDE_GAIN * 0.85, pan: (idx - 1.5) * 0.2 });
    addToneEvent(ctx, { timeSec: frameToSec(f + 4), durationSec: 0.35, freqHz: FIVE_STEP_CHIME_HZ[idx] ?? NOTE_HZ.E5, gain: 0.14 }, (idx - 1.5) * 0.2);
  });
}

function scheduleGramophoneAndFinaleSounds(ctx: SynthContext): void {
  GRAMOPHONE_MELODY_HZ.forEach((freqHz, idx): void => {
    addToneEvent(ctx, { timeSec: frameToSec(TIMELINE.GRAMOPHONE_START) + idx * AUDIO_SYNTH.GRAMOPHONE_STEP_SEC, durationSec: 0.44, freqHz, gain: AUDIO_SYNTH.GRAMOPHONE_NOTE_GAIN }, -0.35);
  });
  const checkFrames = [TIMELINE.CHECK_1_FRAME, TIMELINE.CHECK_2_FRAME, TIMELINE.CHECK_3_FRAME, TIMELINE.CHECK_4_FRAME, TIMELINE.CHECK_5_FRAME];
  checkFrames.forEach((f, idx): void => {
    addToneEvent(ctx, { timeSec: frameToSec(f), durationSec: 0.26, freqHz: CHECKMARK_CHIME_HZ[idx] ?? NOTE_HZ.C6, gain: AUDIO_SYNTH.CHECK_PING_GAIN }, (idx - 2) * 0.18);
  });
  addToneEvent(ctx, { timeSec: frameToSec(TIMELINE.NOT_EQUAL_START), durationSec: 0.45, freqHz: NOTE_HZ.G4, gain: 0.2 }, -0.15);
  addPaperNoise(ctx, { timeSec: frameToSec(TIMELINE.CARDS_FLOOD_START), durationSec: 2.2, gain: AUDIO_SYNTH.PAPER_STORM_GAIN, pan: 0 });
  addPaperNoise(ctx, { timeSec: frameToSec(TIMELINE.GRAND_BURST_FRAME), durationSec: 1.05, gain: AUDIO_SYNTH.BURST_SWOOSH_GAIN, pan: 0 });
  [NOTE_HZ.C4, NOTE_HZ.E4, NOTE_HZ.G4, NOTE_HZ.C5, NOTE_HZ.E5].forEach((freqHz): void => {
    addToneEvent(ctx, { timeSec: frameToSec(TIMELINE.GRAND_BURST_FRAME), durationSec: 2.6, freqHz, gain: AUDIO_SYNTH.FINAL_BURST_CHORD_GAIN }, 0);
  });
}

function encodeStereoWav(left: Float32Array, right: Float32Array): Buffer {
  const numSamples = left.length;
  const dataSize = numSamples * AUDIO_CHANNELS * BYTES_PER_SAMPLE;
  const buffer = Buffer.alloc(HEADER_BYTES + dataSize);

  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(HEADER_BYTES - 8 + dataSize, 4);
  buffer.write('WAVEfmt ', 8);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(AUDIO_CHANNELS, 22);
  buffer.writeUInt32LE(AUDIO_SAMPLE_RATE, 24);
  buffer.writeUInt32LE(AUDIO_SAMPLE_RATE * AUDIO_CHANNELS * BYTES_PER_SAMPLE, 28);
  buffer.writeUInt16LE(AUDIO_CHANNELS * BYTES_PER_SAMPLE, 32);
  buffer.writeUInt16LE(AUDIO_BITS_PER_SAMPLE, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < numSamples; i += 1) {
    const l = Math.max(-1, Math.min(1, (left[i] ?? 0) * AUDIO_SYNTH.MASTER_GAIN));
    const r = Math.max(-1, Math.min(1, (right[i] ?? 0) * AUDIO_SYNTH.MASTER_GAIN));
    const offset = HEADER_BYTES + i * 4;
    buffer.writeInt16LE(Math.round(l * AUDIO_SYNTH.INT16_MAX), offset);
    buffer.writeInt16LE(Math.round(r * AUDIO_SYNTH.INT16_MAX), offset + 2);
  }
  return buffer;
}

/**
 * Generates the synchronized 38.20-second stereo soundtrack WAV file.
 */
export function generateSoundtrackWav(): string {
  const totalSamples = Math.round(VIDEO_DURATION_SECONDS * AUDIO_SAMPLE_RATE);
  const ctx: SynthContext = {
    left: new Float32Array(totalSamples),
    right: new Float32Array(totalSamples),
    rng: createSeededRandom(AUDIO_SEED),
  };

  scheduleOmniAndDialogueSounds(ctx);
  scheduleBookAndDioramaSounds(ctx);
  scheduleGramophoneAndFinaleSounds(ctx);

  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(WAV_PATH, encodeStereoWav(ctx.left, ctx.right));
  return WAV_PATH;
}

generateSoundtrackWav();

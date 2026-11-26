/**
 * Musical frequencies (Hz) in warm C-major / pentatonic intervals for music-box chimes.
 */
export const NOTE_HZ = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  G4: 392.0,
  A4: 440.0,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  G5: 783.99,
  A5: 880.0,
  C6: 1046.5,
} as const;

/**
 * Synthesis gain, envelope, and filter constants for soundtrack generation.
 */
export const AUDIO_SYNTH = {
  MASTER_GAIN: 0.78,
  INT16_MAX: 32767,
  PI_TWO: Math.PI * 2,

  // Paper whoosh & rustle parameters
  PAPER_SLIDE_GAIN: 0.2,
  PAPER_STORM_GAIN: 0.24,
  BURST_SWOOSH_GAIN: 0.34,

  // Mechanical OMNI crank & stamp
  CRANK_CLICK_COUNT: 6,
  CRANK_CLICK_STEP_SEC: 0.085,
  CRANK_CLICK_HZ: 420,
  CRANK_CLICK_GAIN: 0.22,
  STAMP_THUD_HZ: 92,
  STAMP_THUD_GAIN: 0.44,

  // Dialogue bubbles & constraint stand-ups
  BUBBLE_POP_GAIN: 0.22,
  CARD_POP_GAIN: 0.2,
  CHECK_PING_GAIN: 0.24,
  CHORD_WARM_GAIN: 0.14,
  GRAMOPHONE_STEP_SEC: 0.28,
  GRAMOPHONE_NOTE_GAIN: 0.13,
  FINAL_BURST_CHORD_GAIN: 0.18,
} as const;

/**
 * Pentatonic pitch sequence shared by the 5 dialogue bubbles and 5 constraint cards.
 */
export const FIVE_STEP_CHIME_HZ: readonly number[] = [
  NOTE_HZ.C5,
  NOTE_HZ.D5,
  NOTE_HZ.E5,
  NOTE_HZ.G5,
  NOTE_HZ.A5,
] as const;

/**
 * Brighter ascending scale for the 5 checkmarks.
 */
export const CHECKMARK_CHIME_HZ: readonly number[] = [
  NOTE_HZ.E5,
  NOTE_HZ.G5,
  NOTE_HZ.A5,
  NOTE_HZ.C6,
  NOTE_HZ.C6,
] as const;

/**
 * Gentle music-box arpeggio played when the gramophone starts in Act 7.
 */
export const GRAMOPHONE_MELODY_HZ: readonly number[] = [
  NOTE_HZ.E5,
  NOTE_HZ.G5,
  NOTE_HZ.A5,
  NOTE_HZ.G5,
  NOTE_HZ.E5,
  NOTE_HZ.D5,
  NOTE_HZ.C5,
  NOTE_HZ.D5,
  NOTE_HZ.E5,
  NOTE_HZ.G5,
  NOTE_HZ.C6,
  NOTE_HZ.A5,
] as const;

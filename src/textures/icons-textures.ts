import * as THREE from 'three';
import { type ConstraintSpec, FONT_FAMILIES, SCENE_COPY } from '../constants/copy';
import { PALETTE } from '../constants/palette';
import {
  applyPaperGrain,
  createCanvasSurface,
  createCanvasTexture,
  traceRoundedRect,
} from '../utils/canvas-helpers';

const BUBBLE_SIZE = 256;
const CARD_W = 420;
const CARD_H = 220;
const ACTOR_W = 320;
const ACTOR_H = 210;

interface IconDrawArgs {
  readonly ctx: CanvasRenderingContext2D;
  readonly kind: ConstraintSpec['icon'];
  readonly cx: number;
  readonly cy: number;
  readonly radius: number;
}

function drawGlobeOrHourglass(args: IconDrawArgs): void {
  const { ctx, kind, cx, cy, radius } = args;
  if (kind === 'globe') {
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(cx, cy, radius * 0.45, radius, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.stroke();
    return;
  }
  ctx.beginPath();
  ctx.moveTo(cx - radius * 0.7, cy - radius);
  ctx.lineTo(cx + radius * 0.7, cy - radius);
  ctx.lineTo(cx - radius * 0.7, cy + radius);
  ctx.lineTo(cx + radius * 0.7, cy + radius);
  ctx.closePath();
  ctx.stroke();
}

function drawCalendarOrBrushOrMusic(args: IconDrawArgs): void {
  const { ctx, kind, cx, cy, radius } = args;
  if (kind === 'calendar') {
    ctx.strokeRect(cx - radius, cy - radius * 0.85, radius * 2, radius * 1.7);
    ctx.beginPath();
    ctx.moveTo(cx - radius, cy - radius * 0.25);
    ctx.lineTo(cx + radius, cy - radius * 0.25);
    ctx.stroke();
    return;
  }
  if (kind === 'brush') {
    ctx.beginPath();
    ctx.moveTo(cx - radius * 0.65, cy + radius * 0.75);
    ctx.lineTo(cx + radius * 0.75, cy - radius * 0.65);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - radius * 0.65, cy + radius * 0.75, radius * 0.25, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.beginPath();
  ctx.arc(cx - radius * 0.3, cy + radius * 0.55, radius * 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(cx + radius * 0.05, cy + radius * 0.55);
  ctx.lineTo(cx + radius * 0.05, cy - radius * 0.75);
  ctx.lineTo(cx + radius * 0.65, cy - radius * 0.45);
  ctx.stroke();
}

/**
 * Draws one of the five constraint icons cleanly on a 2D canvas.
 */
export function drawConstraintIcon(args: IconDrawArgs): void {
  const { ctx, kind } = args;
  ctx.save();
  ctx.lineWidth = Math.max(3, args.radius * 0.14);
  if (kind === 'globe' || kind === 'hourglass') {
    drawGlobeOrHourglass(args);
  } else {
    drawCalendarOrBrushOrMusic(args);
  }
  ctx.restore();
}

/**
 * Generates a white-bordered speech bubble texture for a given constraint item.
 */
export function createSpeechBubbleTexture(
  spec: ConstraintSpec,
  tailOnLeft: boolean,
): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(BUBBLE_SIZE, BUBBLE_SIZE);
  const cx = BUBBLE_SIZE / 2;
  const cy = BUBBLE_SIZE / 2 - 14;
  const tailX = tailOnLeft ? cx - 64 : cx + 64;

  ctx.fillStyle = PALETTE.DIE_CUT_WHITE;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 108, 86, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(tailX, cy + 68);
  ctx.lineTo(tailOnLeft ? cx - 96 : cx + 96, cy + 114);
  ctx.lineTo(tailOnLeft ? cx - 26 : cx + 26, cy + 74);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = spec.color;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 96, 74, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = PALETTE.DIE_CUT_WHITE;
  ctx.fillStyle = PALETTE.DIE_CUT_WHITE;
  drawConstraintIcon({ ctx, kind: spec.icon, cx, cy, radius: 34 });
  return createCanvasTexture(canvas);
}

/**
 * Generates a stand-up constraint label card texture with top color stripe, icon, and text.
 */
export function createConstraintCardTexture(spec: ConstraintSpec): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(CARD_W, CARD_H);
  traceRoundedRect(ctx, { x: 4, y: 4, width: CARD_W - 8, height: CARD_H - 8, radius: 10 });
  ctx.fillStyle = PALETTE.SUBTITLE_PAPER;
  ctx.fill();
  applyPaperGrain(ctx, CARD_W, CARD_H);

  ctx.fillStyle = spec.color;
  ctx.fillRect(4, 4, CARD_W - 8, 16);

  ctx.strokeStyle = spec.color;
  ctx.fillStyle = spec.color;
  drawConstraintIcon({ ctx, kind: spec.icon, cx: 64, cy: 120, radius: 26 });

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.font = `700 46px ${FONT_FAMILIES.SERIF_CJK}`;
  ctx.fillText(spec.label, 114, 124);
  return createCanvasTexture(canvas);
}

/**
 * Generates the "我" or "✦Gemini" folded actor card texture.
 */
export function createActorCardTexture(isMe: boolean): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(ACTOR_W, ACTOR_H);
  ctx.fillStyle = PALETTE.CARD_CREAM;
  ctx.fillRect(0, 0, ACTOR_W, ACTOR_H);
  applyPaperGrain(ctx, ACTOR_W, ACTOR_H);

  ctx.fillStyle = isMe ? PALETTE.THEME_TIME_AMBER : PALETTE.THEME_STYLE_BLUE;
  ctx.fillRect(0, ACTOR_H - 18, ACTOR_W, 18);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (isMe) {
    ctx.fillStyle = PALETTE.OMNI_INK;
    ctx.font = `400 108px ${FONT_FAMILIES.HANDWRITING_CJK}`;
    ctx.fillText(SCENE_COPY.ACTOR_ME, ACTOR_W / 2, ACTOR_H / 2 - 4);
  } else {
    ctx.fillStyle = PALETTE.THEME_STYLE_BLUE;
    ctx.font = `700 46px ${FONT_FAMILIES.TYPEWRITER_LATIN}`;
    ctx.fillText('✦', 54, ACTOR_H / 2 - 4);
    ctx.fillStyle = PALETTE.OMNI_INK;
    ctx.font = `400 50px ${FONT_FAMILIES.TYPEWRITER_LATIN}`;
    ctx.fillText(SCENE_COPY.ACTOR_GEMINI, ACTOR_W / 2 + 18, ACTOR_H / 2 - 2);
  }
  return createCanvasTexture(canvas);
}

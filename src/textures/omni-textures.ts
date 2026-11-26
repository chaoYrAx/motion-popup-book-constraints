import * as THREE from 'three';
import { FONT_FAMILIES, SCENE_COPY } from '../constants/copy';
import { PALETTE } from '../constants/palette';
import { applyPaperGrain, createCanvasSurface, createCanvasTexture } from '../utils/canvas-helpers';

const TEX_W = 512;
const TEX_H = 400;
const CARD_W = 512;
const CARD_H = 340;
const RIVET_OFFSET = 26;
const RIVET_RADIUS = 7;
const SLOT_X = 76;
const SLOT_Y = 310;
const SLOT_W = 360;
const SLOT_H = 28;
const DIAL_SIZE = 256;
const AVG_W = 480;
const AVG_H = 170;

function drawCornerRivets(ctx: CanvasRenderingContext2D): void {
  const pts: readonly (readonly [number, number])[] = [
    [RIVET_OFFSET, RIVET_OFFSET],
    [TEX_W - RIVET_OFFSET, RIVET_OFFSET],
    [RIVET_OFFSET, TEX_H - RIVET_OFFSET],
    [TEX_W - RIVET_OFFSET, TEX_H - RIVET_OFFSET],
  ];
  ctx.fillStyle = PALETTE.OMNI_SIDE;
  for (const [rx, ry] of pts) {
    ctx.beginPath();
    ctx.arc(rx, ry, RIVET_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  }
}

/**
 * Generates the brushed-metal front plate texture for the OMNI box.
 */
export function createOmniFrontTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(TEX_W, TEX_H);
  ctx.fillStyle = PALETTE.OMNI_BODY;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  applyPaperGrain(ctx, TEX_W, TEX_H);
  drawCornerRivets(ctx);

  ctx.fillStyle = PALETTE.OMNI_INK;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 108px ${FONT_FAMILIES.TYPEWRITER_LATIN}`;
  ctx.fillText(SCENE_COPY.OMNI_TITLE, TEX_W / 2, 138);

  ctx.font = `400 28px ${FONT_FAMILIES.TYPEWRITER_LATIN}`;
  ctx.fillText(SCENE_COPY.OMNI_SUBTITLE, TEX_W / 2, 224);

  ctx.fillStyle = PALETTE.OMNI_SLOT_DARK;
  ctx.fillRect(SLOT_X, SLOT_Y, SLOT_W, SLOT_H);
  return createCanvasTexture(canvas);
}

/**
 * Generates the top face texture of the OMNI box with the PROMPT IN slot.
 */
export function createOmniTopTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(TEX_W, TEX_H);
  ctx.fillStyle = PALETTE.OMNI_TOP;
  ctx.fillRect(0, 0, TEX_W, TEX_H);
  applyPaperGrain(ctx, TEX_W, TEX_H);

  ctx.fillStyle = PALETTE.OMNI_SLOT_DARK;
  ctx.fillRect(72, 152, 368, 30);

  ctx.fillStyle = PALETTE.OMNI_INK;
  ctx.textAlign = 'center';
  ctx.font = `400 28px ${FONT_FAMILIES.TYPEWRITER_LATIN}`;
  ctx.fillText(SCENE_COPY.OMNI_SLOT_LABEL, TEX_W / 2, 226);
  return createCanvasTexture(canvas);
}

/**
 * Generates the white analog gauge dial mounted on the right side of OMNI.
 */
export function createOmniDialTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(DIAL_SIZE, DIAL_SIZE);
  const center = DIAL_SIZE / 2;
  ctx.fillStyle = PALETTE.OMNI_DIAL_FACE;
  ctx.beginPath();
  ctx.arc(center, center, center - 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.OMNI_INK;
  ctx.lineWidth = 4;
  ctx.stroke();

  for (let i = 0; i < 8; i += 1) {
    const angle = (i / 8) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(center + Math.cos(angle) * 86, center + Math.sin(angle) * 86);
    ctx.lineTo(center + Math.cos(angle) * 108, center + Math.sin(angle) * 108);
    ctx.stroke();
  }
  return createCanvasTexture(canvas);
}

/**
 * Generates the cream handwritten prompt card ("海边，女孩，电影感").
 */
export function createOneSentenceCardTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(CARD_W, CARD_H);
  ctx.fillStyle = PALETTE.CARD_CREAM;
  ctx.fillRect(0, 0, CARD_W, CARD_H);
  applyPaperGrain(ctx, CARD_W, CARD_H);

  ctx.fillStyle = PALETTE.OMNI_INK;
  ctx.font = `400 26px ${FONT_FAMILIES.SERIF_CJK}`;
  ctx.fillText(SCENE_COPY.ONE_SENTENCE_LABEL, 34, 62);

  ctx.strokeStyle = PALETTE.CARD_BORDER_LINE;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(32, 84);
  ctx.lineTo(CARD_W - 32, 84);
  ctx.stroke();

  ctx.font = `400 54px ${FONT_FAMILIES.HANDWRITING_CJK}`;
  ctx.textAlign = 'center';
  ctx.fillText(SCENE_COPY.ONE_SENTENCE_PROMPT, CARD_W / 2, 198);

  ctx.strokeStyle = PALETTE.OMNI_INK;
  ctx.beginPath();
  ctx.moveTo(54, 248);
  ctx.lineTo(CARD_W - 54, 248);
  ctx.stroke();
  return createCanvasTexture(canvas);
}

function drawRedRejectionStamp(ctx: CanvasRenderingContext2D): void {
  const cx = 368;
  const cy = 190;
  ctx.save();
  ctx.strokeStyle = PALETTE.STAMP_RED;
  ctx.lineWidth = 10;
  ctx.beginPath();
  ctx.ellipse(cx, cy, 62, 52, -0.15, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(cx - 28, cy - 26);
  ctx.lineTo(cx + 28, cy + 26);
  ctx.moveTo(cx + 28, cy - 26);
  ctx.lineTo(cx - 28, cy + 26);
  ctx.stroke();
  ctx.restore();
}

/**
 * Generates the gray low-contrast output card with an optional red rejection stamp.
 */
export function createPlainOutputCardTexture(hasRedStamp: boolean): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(CARD_W, CARD_H);
  ctx.fillStyle = PALETTE.PLAIN_CARD_BG;
  ctx.fillRect(0, 0, CARD_W, CARD_H);

  ctx.fillStyle = PALETTE.PLAIN_CARD_GRAY;
  ctx.fillRect(36, 32, CARD_W - 72, 174);
  ctx.fillStyle = PALETTE.PLAIN_CARD_LINE;
  ctx.fillRect(36, 150, CARD_W - 72, 56);
  ctx.fillRect(36, 224, CARD_W - 120, 14);
  ctx.fillRect(36, 254, CARD_W - 180, 14);
  ctx.fillRect(36, 284, CARD_W - 220, 14);

  if (hasRedStamp) {
    drawRedRejectionStamp(ctx);
  }
  return createCanvasTexture(canvas);
}

/**
 * Generates the "• 平均水平" tag displayed in front of OMNI in Act 8.
 */
export function createAverageTagTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(AVG_W, AVG_H);
  ctx.fillStyle = PALETTE.SUBTITLE_PAPER;
  ctx.beginPath();
  ctx.moveTo(48, 8);
  ctx.lineTo(AVG_W - 8, 8);
  ctx.lineTo(AVG_W - 8, AVG_H - 8);
  ctx.lineTo(48, AVG_H - 8);
  ctx.lineTo(8, AVG_H / 2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.SUBTITLE_TEXT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 62px ${FONT_FAMILIES.SERIF_CJK}`;
  ctx.fillText(SCENE_COPY.AVG_LABEL, AVG_W / 2 + 12, AVG_H / 2 + 2);
  return createCanvasTexture(canvas);
}

import * as THREE from 'three';
import { CONSTRAINTS, FONT_FAMILIES, SCENE_COPY } from '../constants/copy';
import { PALETTE } from '../constants/palette';
import { applyPaperGrain, createCanvasSurface, createCanvasTexture } from '../utils/canvas-helpers';

const COVER_W = 1024;
const COVER_H = 512;
const INNER_W = 1024;
const INNER_H = 512;
const OUTER_FRAME_PAD = 34;
const INNER_FRAME_PAD = 46;
const DOT_RADIUS = 7;
const DOT_SPACING = 34;

function drawGoldBorders(ctx: CanvasRenderingContext2D): void {
  ctx.strokeStyle = PALETTE.BOOK_GOLD;
  ctx.lineWidth = 3;
  ctx.strokeRect(
    OUTER_FRAME_PAD,
    OUTER_FRAME_PAD,
    COVER_W - OUTER_FRAME_PAD * 2,
    COVER_H - OUTER_FRAME_PAD * 2,
  );
  ctx.lineWidth = 1.5;
  ctx.strokeRect(
    INNER_FRAME_PAD,
    INNER_FRAME_PAD,
    COVER_W - INNER_FRAME_PAD * 2,
    COVER_H - INNER_FRAME_PAD * 2,
  );
}

function drawConstraintColorDots(ctx: CanvasRenderingContext2D): void {
  const totalWidth = (CONSTRAINTS.length - 1) * DOT_SPACING;
  const startX = COVER_W / 2 - totalWidth / 2;
  const dotY = COVER_H / 2 + 72;
  CONSTRAINTS.forEach((item, idx): void => {
    ctx.fillStyle = item.color;
    ctx.beginPath();
    ctx.arc(startX + idx * DOT_SPACING, dotY, DOT_RADIUS, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * Generates the navy cloth hardcover texture with embossed gold Chinese title and 5 color dots.
 */
export function createBookCoverTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(COVER_W, COVER_H);
  ctx.fillStyle = PALETTE.BOOK_COVER_NAVY;
  ctx.fillRect(0, 0, COVER_W, COVER_H);
  applyPaperGrain(ctx, COVER_W, COVER_H);
  drawGoldBorders(ctx);

  ctx.fillStyle = PALETTE.BOOK_GOLD;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 84px ${FONT_FAMILIES.SERIF_CJK}`;
  ctx.fillText(SCENE_COPY.BOOK_TITLE, COVER_W / 2, COVER_H / 2 - 14);
  drawConstraintColorDots(ctx);
  return createCanvasTexture(canvas);
}

/**
 * Generates the cream watercolor paper texture used for inner popup book pages.
 */
export function createInnerPageTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(INNER_W, INNER_H);
  ctx.fillStyle = PALETTE.PAGE_PAPER;
  ctx.fillRect(0, 0, INNER_W, INNER_H);
  applyPaperGrain(ctx, INNER_W, INNER_H);
  return createCanvasTexture(canvas);
}

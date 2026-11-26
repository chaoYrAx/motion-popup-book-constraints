import * as THREE from 'three';
import { PALETTE } from '../constants/palette';
import { createCanvasSurface, createCanvasTexture, traceRoundedRect } from '../utils/canvas-helpers';

const PROP_SIZE = 380;
const GIRL_W = 280;
const GIRL_H = 440;
const OUTLINE_RADIUS = 11;
const OUTLINE_STEPS = 12;

function wrapWithDieCutOutline(
  srcCanvas: HTMLCanvasElement,
  width: number,
  height: number,
): THREE.CanvasTexture {
  const { canvas: mask, ctx: maskCtx } = createCanvasSurface(width, height);
  maskCtx.drawImage(srcCanvas, 0, 0);
  maskCtx.globalCompositeOperation = 'source-in';
  maskCtx.fillStyle = PALETTE.DIE_CUT_WHITE;
  maskCtx.fillRect(0, 0, width, height);

  const { canvas: out, ctx: outCtx } = createCanvasSurface(width, height);
  for (let i = 0; i < OUTLINE_STEPS; i += 1) {
    const angle = (i / OUTLINE_STEPS) * Math.PI * 2;
    outCtx.drawImage(mask, Math.cos(angle) * OUTLINE_RADIUS, Math.sin(angle) * OUTLINE_RADIUS);
  }
  outCtx.drawImage(srcCanvas, 0, 0);
  return createCanvasTexture(out);
}

/**
 * Generates the yellow-raincoat little girl paper-cutout texture with contoured white die-cut edge.
 */
export function createGirlTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(GIRL_W, GIRL_H);

  ctx.fillStyle = PALETTE.GIRL_HAIR_BLACK;
  ctx.beginPath();
  ctx.arc(GIRL_W / 2, 108, 56, Math.PI, 0);
  ctx.lineTo(GIRL_W / 2 + 56, 152);
  ctx.lineTo(GIRL_W / 2 - 56, 152);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.GIRL_SKIN;
  ctx.beginPath();
  ctx.arc(GIRL_W / 2, 114, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.GIRL_SCARF_RED;
  ctx.fillRect(GIRL_W / 2 - 42, 148, 84, 24);
  ctx.fillStyle = PALETTE.GIRL_COAT_YELLOW;
  ctx.fillRect(GIRL_W / 2 - 64, 172, 128, 168);
  ctx.fillStyle = PALETTE.GIRL_LEGS_NAVY;
  ctx.fillRect(GIRL_W / 2 - 36, 340, 22, 66);
  ctx.fillRect(GIRL_W / 2 + 14, 340, 22, 66);
  return wrapWithDieCutOutline(canvas, GIRL_W, GIRL_H);
}

/**
 * Generates the 1925 steam locomotive paper cutout texture.
 */
export function createTrainPropTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(PROP_SIZE, PROP_SIZE);
  ctx.fillStyle = PALETTE.ROCKET_WHITE;
  ctx.beginPath();
  ctx.arc(135, 110, 32, 0, Math.PI * 2);
  ctx.arc(178, 96, 38, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.TRAIN_BLACK;
  ctx.fillRect(88, 194, 184, 72);
  ctx.fillRect(194, 134, 78, 64);
  ctx.fillRect(108, 138, 28, 58);

  ctx.fillStyle = PALETTE.TRAIN_GOLD;
  ctx.fillRect(88, 198, 184, 10);

  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = PALETTE.TRAIN_BLACK;
    ctx.beginPath();
    ctx.arc(118 + i * 64, 282, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.TRAIN_RED;
    ctx.beginPath();
    ctx.arc(118 + i * 64, 282, 10, 0, Math.PI * 2);
    ctx.fill();
  }
  return wrapWithDieCutOutline(canvas, PROP_SIZE, PROP_SIZE);
}

function drawRocketFinsAndFlame(ctx: CanvasRenderingContext2D, cx: number): void {
  ctx.fillStyle = PALETTE.ROCKET_FLAME;
  ctx.beginPath();
  ctx.moveTo(cx - 24, 284);
  ctx.lineTo(cx, 336);
  ctx.lineTo(cx + 24, 284);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.ROCKET_RED;
  ctx.beginPath();
  ctx.moveTo(cx - 46, 226);
  ctx.lineTo(cx - 86, 304);
  ctx.lineTo(cx - 32, 276);
  ctx.moveTo(cx + 46, 226);
  ctx.lineTo(cx + 86, 304);
  ctx.lineTo(cx + 32, 276);
  ctx.fill();
}

/**
 * Generates the 1965 retro space rocket paper cutout texture.
 */
export function createRocketPropTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(PROP_SIZE, PROP_SIZE);
  const cx = PROP_SIZE / 2;
  drawRocketFinsAndFlame(ctx, cx);

  ctx.fillStyle = PALETTE.ROCKET_WHITE;
  ctx.beginPath();
  ctx.ellipse(cx, 186, 48, 104, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.ROCKET_RED;
  ctx.beginPath();
  ctx.moveTo(cx, 66);
  ctx.lineTo(cx - 36, 128);
  ctx.lineTo(cx + 36, 128);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.ROCKET_BLUE;
  ctx.beginPath();
  ctx.arc(cx, 186, 20, 0, Math.PI * 2);
  ctx.fill();
  return wrapWithDieCutOutline(canvas, PROP_SIZE, PROP_SIZE);
}

/**
 * Generates the 1995 beige CRT computer paper cutout texture.
 */
export function createComputerPropTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(PROP_SIZE, PROP_SIZE);
  ctx.fillStyle = PALETTE.PC_CREAM;
  traceRoundedRect(ctx, { x: 84, y: 84, width: 212, height: 158, radius: 14 });
  ctx.fill();
  ctx.fillRect(156, 240, 68, 22);
  traceRoundedRect(ctx, { x: 64, y: 262, width: 252, height: 42, radius: 8 });
  ctx.fill();

  ctx.fillStyle = PALETTE.PC_SCREEN;
  ctx.fillRect(108, 106, 164, 114);
  ctx.fillStyle = PALETTE.PC_CODE;
  ctx.fillRect(124, 128, 86, 10);
  ctx.fillRect(124, 152, 126, 10);
  ctx.fillRect(124, 176, 64, 10);
  return wrapWithDieCutOutline(canvas, PROP_SIZE, PROP_SIZE);
}

/**
 * Generates the 2035 white dual-rotor drone on slim pedestal paper cutout texture.
 */
export function createDronePropTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(PROP_SIZE, PROP_SIZE);
  const cx = PROP_SIZE / 2;

  ctx.fillStyle = PALETTE.PLAIN_CARD_GRAY;
  ctx.fillRect(cx - 6, 184, 12, 134);

  ctx.fillStyle = PALETTE.DRONE_WHITE;
  traceRoundedRect(ctx, { x: 56, y: 146, width: 268, height: 22, radius: 10 });
  ctx.fill();
  traceRoundedRect(ctx, { x: 138, y: 158, width: 104, height: 34, radius: 14 });
  ctx.fill();

  ctx.fillStyle = PALETTE.DRONE_CYAN;
  ctx.beginPath();
  ctx.ellipse(94, 138, 44, 10, 0, 0, Math.PI * 2);
  ctx.ellipse(286, 138, 44, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.STAMP_RED;
  ctx.beginPath();
  ctx.arc(cx, 174, 8, 0, Math.PI * 2);
  ctx.fill();
  return wrapWithDieCutOutline(canvas, PROP_SIZE, PROP_SIZE);
}

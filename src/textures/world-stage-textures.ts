import * as THREE from 'three';
import { PALETTE } from '../constants/palette';
import { createCanvasSurface, createCanvasTexture } from '../utils/canvas-helpers';
import { createSeededRandom } from '../utils/seeded-random';

const STAGE_W = 1400;
const STAGE_H = 660;
const MOON_SIZE = 320;
const WAVE_W = 1400;
const WAVE_H = 150;
const SAND_W = 1400;
const SAND_H = 120;
const HOUSE_COUNT = 6;
const STAR_COUNT = 75;
const STAR_SEED = 9001;

function drawNightSkyAndMountains(ctx: CanvasRenderingContext2D): void {
  const skyGrad = ctx.createLinearGradient(0, 0, 0, 390);
  skyGrad.addColorStop(0, PALETTE.SKY_TOP);
  skyGrad.addColorStop(0.68, PALETTE.SKY_MID);
  skyGrad.addColorStop(1, PALETTE.SKY_HORIZON);
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, STAGE_W, 390);

  const rng = createSeededRandom(STAR_SEED);
  ctx.fillStyle = PALETTE.STAR_WHITE;
  for (let i = 0; i < STAR_COUNT; i += 1) {
    ctx.globalAlpha = 0.35 + rng() * 0.55;
    ctx.beginPath();
    ctx.arc(rng() * STAGE_W, rng() * 290, 1.2 + rng() * 1.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMountainRanges(ctx: CanvasRenderingContext2D): void {
  const farPeaks: readonly number[] = [0, 340, 220, 290, 440, 340, 680, 280, 920, 355, 1180, 290, 1400, 330];
  ctx.fillStyle = PALETTE.MOUNTAIN_FAR;
  ctx.beginPath();
  ctx.moveTo(0, 395);
  for (let i = 0; i < farPeaks.length; i += 2) {
    ctx.lineTo(farPeaks[i] ?? 0, farPeaks[i + 1] ?? 330);
  }
  ctx.lineTo(STAGE_W, 395);
  ctx.closePath();
  ctx.fill();
}

function drawSeaAndMoonReflection(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE.SEA_DEEP;
  ctx.fillRect(0, 390, STAGE_W, STAGE_H - 390);
  ctx.fillStyle = PALETTE.SEA_STREAK;
  for (let i = 0; i < 16; i += 1) {
    const rx = 120 + ((i * 197) % 1080);
    const ry = 420 + (i % 5) * 40;
    ctx.fillRect(rx, ry, 72 + (i % 3) * 28, 4);
  }
  ctx.fillStyle = PALETTE.MOON_FILL;
  ctx.globalAlpha = 0.55;
  for (let i = 0; i < 9; i += 1) {
    const w = Math.max(20, 86 - i * 7);
    ctx.fillRect(465 - w / 2, 412 + i * 24, w, 5);
  }
  ctx.globalAlpha = 1;
}

function drawVillageHouses(ctx: CanvasRenderingContext2D): void {
  const roofColors: readonly string[] = [
    PALETTE.HOUSE_ROOF_RED,
    PALETTE.HOUSE_ROOF_YELLOW,
    PALETTE.HOUSE_ROOF_GREEN,
    PALETTE.HOUSE_ROOF_RED,
    PALETTE.HOUSE_ROOF_PURPLE,
    PALETTE.HOUSE_ROOF_YELLOW,
  ];
  for (let i = 0; i < HOUSE_COUNT; i += 1) {
    const x = 90 + i * 62;
    const h = i % 2 === 0 ? 74 : 62;
    const y = 392 - h;
    ctx.fillStyle = PALETTE.HOUSE_CREAM;
    ctx.fillRect(x, y, 52, h);
    ctx.fillStyle = roofColors[i] ?? PALETTE.HOUSE_ROOF_RED;
    ctx.beginPath();
    ctx.moveTo(x - 4, y);
    ctx.lineTo(x + 26, y - 28);
    ctx.lineTo(x + 56, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.HOUSE_WINDOW;
    ctx.fillRect(x + 12, y + 16, 10, 14);
    ctx.fillRect(x + 30, y + 16, 10, 14);
  }
}

function drawLighthouseTower(ctx: CanvasRenderingContext2D): void {
  for (let i = 0; i < 6; i += 1) {
    const yTop = 148 + i * 32;
    const halfW = 24 + i * 3.5;
    ctx.fillStyle = i % 2 === 0 ? PALETTE.LIGHTHOUSE_RED : PALETTE.LIGHTHOUSE_WHITE;
    ctx.fillRect(1176 - halfW, yTop, halfW * 2, 32);
  }
  ctx.fillStyle = PALETTE.LIGHTHOUSE_BEAM;
  ctx.fillRect(1156, 120, 40, 28);
  ctx.fillStyle = PALETTE.LIGHTHOUSE_RED;
  ctx.beginPath();
  ctx.moveTo(1150, 120);
  ctx.lineTo(1176, 94);
  ctx.lineTo(1202, 120);
  ctx.closePath();
  ctx.fill();
}

function drawCliffAndLighthouse(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE.GRASS_GREEN;
  ctx.beginPath();
  ctx.moveTo(1010, 392);
  ctx.quadraticCurveTo(1190, 305, 1400, 328);
  ctx.lineTo(1400, 392);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.CLIFF_DARK;
  ctx.beginPath();
  ctx.moveTo(990, 660);
  ctx.lineTo(1008, 390);
  ctx.lineTo(1160, 354);
  ctx.lineTo(1400, 362);
  ctx.lineTo(1400, 660);
  ctx.closePath();
  ctx.fill();
  drawLighthouseTower(ctx);
}

/**
 * Generates the panoramic night harbor + lighthouse backdrop texture.
 */
export function createWorldBackdropTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(STAGE_W, STAGE_H);
  drawNightSkyAndMountains(ctx);
  drawMountainRanges(ctx);
  drawSeaAndMoonReflection(ctx);
  drawVillageHouses(ctx);
  drawCliffAndLighthouse(ctx);
  return createCanvasTexture(canvas);
}

/**
 * Generates the cut-out glowing full moon disc texture with soft craters.
 */
export function createMoonTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(MOON_SIZE, MOON_SIZE);
  const c = MOON_SIZE / 2;
  ctx.fillStyle = PALETTE.MOON_FILL;
  ctx.beginPath();
  ctx.arc(c, c, c - 10, 0, Math.PI * 2);
  ctx.fill();

  const craters: readonly (readonly [number, number, number])[] = [
    [c - 42, c - 36, 28],
    [c + 34, c - 14, 22],
    [c - 18, c + 42, 34],
  ];
  ctx.fillStyle = PALETTE.MOON_CRATER;
  for (const [mx, my, mr] of craters) {
    ctx.beginPath();
    ctx.arc(mx, my, mr, 0, Math.PI * 2);
    ctx.fill();
  }
  return createCanvasTexture(canvas);
}

/**
 * Generates the layered scalloped sea wave paper cutout texture.
 */
export function createWaveStripTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(WAVE_W, WAVE_H);
  const crestCount = 11;
  const radius = WAVE_W / (crestCount * 1.7);
  for (let i = 0; i <= crestCount; i += 1) {
    const cx = (i / crestCount) * WAVE_W;
    ctx.fillStyle = PALETTE.WAVE_FOAM;
    ctx.beginPath();
    ctx.arc(cx, 88, radius + 8, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = PALETTE.WAVE_TEAL;
    ctx.beginPath();
    ctx.arc(cx, 96, radius, Math.PI, 0);
    ctx.fill();
  }
  ctx.fillRect(0, 95, WAVE_W, WAVE_H - 95);
  return createCanvasTexture(canvas);
}

/**
 * Generates the sandy beach + grass tufts foreground strip texture.
 */
export function createSandStripTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(SAND_W, SAND_H);
  ctx.fillStyle = PALETTE.SAND_GOLD;
  ctx.fillRect(0, 26, SAND_W, SAND_H - 26);

  ctx.strokeStyle = PALETTE.GRASS_GREEN;
  ctx.lineWidth = 4;
  for (let i = 0; i < 18; i += 1) {
    const gx = 48 + i * 76;
    for (let b = -2; b <= 2; b += 1) {
      ctx.beginPath();
      ctx.moveTo(gx, 46);
      ctx.lineTo(gx + b * 7, 16 + Math.abs(b) * 4);
      ctx.stroke();
    }
  }
  return createCanvasTexture(canvas);
}

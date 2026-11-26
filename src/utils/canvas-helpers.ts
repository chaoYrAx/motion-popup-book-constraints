import * as THREE from 'three';
import { MAX_CANVAS_ANISOTROPY } from '../constants/video-config';
import { PALETTE } from '../constants/palette';

const GRAIN_DOT_STEP = 14;
const GRAIN_ALPHA = 0.04;
const TWO = 2;

/**
 * Surface creation result bundling an offscreen canvas and its 2D context.
 */
export interface CanvasSurface {
  readonly canvas: HTMLCanvasElement;
  readonly ctx: CanvasRenderingContext2D;
}

/**
 * Rectangle coordinate bundle used to obey max-params rules.
 */
export interface RectBox {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly radius: number;
}

/**
 * Creates a 2D offscreen HTMLCanvasElement with its drawing context.
 */
export function createCanvasSurface(width: number, height: number): CanvasSurface {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Failed to acquire 2D context for texture generation.');
  }
  return { canvas, ctx };
}

/**
 * Converts a populated HTMLCanvasElement into a color-managed Three.js CanvasTexture.
 */
export function createCanvasTexture(canvas: HTMLCanvasElement): THREE.CanvasTexture {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = MAX_CANVAS_ANISOTROPY;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Adds a subtle tactile paper fiber grain over an existing canvas fill.
 */
export function applyPaperGrain(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
): void {
  ctx.save();
  ctx.fillStyle = PALETTE.OMNI_INK;
  ctx.globalAlpha = GRAIN_ALPHA;
  for (let y = 0; y < height; y += GRAIN_DOT_STEP) {
    for (let x = (y * THREE_STEP) % GRAIN_DOT_STEP; x < width; x += GRAIN_DOT_STEP) {
      ctx.fillRect(x, y, TWO, 1);
    }
  }
  ctx.restore();
}

const THREE_STEP = 3;

/**
 * Traces a rounded rectangle path on the target 2D canvas context.
 */
export function traceRoundedRect(ctx: CanvasRenderingContext2D, box: RectBox): void {
  const { x, y, width, height, radius } = box;
  const r = Math.min(radius, width / TWO, height / TWO);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.quadraticCurveTo(x + width, y, x + width, y + r);
  ctx.lineTo(x + width, y + height - r);
  ctx.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  ctx.lineTo(x + r, y + height);
  ctx.quadraticCurveTo(x, y + height, x, y + height - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

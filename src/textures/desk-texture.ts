import * as THREE from 'three';
import { PALETTE } from '../constants/palette';
import { createCanvasSurface, createCanvasTexture } from '../utils/canvas-helpers';

const DESK_TEX_W = 1024;
const DESK_TEX_H = 1024;
const STRIPE_STEP = 6;
const WAVE_FREQ_X = 0.015;
const WAVE_FREQ_Y = 0.04;
const GRAIN_ALPHA_DARK = 0.16;
const GRAIN_ALPHA_WARM = 0.12;
const REPEAT_X = 7;
const REPEAT_Y = 7;

/**
 * Generates a warm horizontal-grain wooden tabletop texture.
 */
export function createDeskTexture(): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(DESK_TEX_W, DESK_TEX_H);
  ctx.fillStyle = PALETTE.DESK_BASE;
  ctx.fillRect(0, 0, DESK_TEX_W, DESK_TEX_H);

  for (let y = 0; y < DESK_TEX_H; y += STRIPE_STEP) {
    const wave = Math.sin(y * WAVE_FREQ_Y) + Math.cos(y * WAVE_FREQ_X);
    ctx.fillStyle = wave >= 0 ? PALETTE.DESK_GRAIN_DARK : PALETTE.DESK_GRAIN_WARM;
    ctx.globalAlpha = wave >= 0 ? GRAIN_ALPHA_DARK : GRAIN_ALPHA_WARM;
    ctx.fillRect(0, y, DESK_TEX_W, Math.max(1, Math.abs(wave) * 2));
  }
  ctx.globalAlpha = 1;

  const texture = createCanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(REPEAT_X, REPEAT_Y);
  return texture;
}

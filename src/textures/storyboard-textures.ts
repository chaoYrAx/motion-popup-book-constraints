import * as THREE from 'three';
import { FONT_FAMILIES, STORYBOARD_SHOTS } from '../constants/copy';
import { PALETTE } from '../constants/palette';
import { applyPaperGrain, createCanvasSurface, createCanvasTexture } from '../utils/canvas-helpers';

const PANEL_W = 460;
const PANEL_H = 400;
const INNER_X = 22;
const INNER_Y = 76;
const INNER_W = PANEL_W - 44;
const INNER_H = 278;
const SPROCKET_COUNT = 9;
const LABEL_W = 240;
const LABEL_H = 92;

/**
 * Render stage for a single storyboard panel across Acts 4, 5, and 6.
 */
export type PanelVisualStage = 'blank' | 'sketch' | 'styled';

function drawFilmstripFrame(ctx: CanvasRenderingContext2D, shotIndex: number): void {
  const shot = STORYBOARD_SHOTS[shotIndex];
  ctx.fillStyle = PALETTE.PAGE_PAPER;
  ctx.fillRect(0, 0, PANEL_W, PANEL_H);
  applyPaperGrain(ctx, PANEL_W, PANEL_H);

  ctx.fillStyle = PALETTE.OMNI_INK;
  for (let i = 0; i < SPROCKET_COUNT; i += 1) {
    const sx = 20 + i * 48;
    ctx.fillRect(sx, 12, 24, 14);
    ctx.fillStyle = PALETTE.PAGE_SHADOW_INK;
    ctx.fillRect(sx, PANEL_H - 26, 24, 14);
    ctx.fillStyle = PALETTE.OMNI_INK;
  }

  ctx.font = `700 28px ${FONT_FAMILIES.SERIF_CJK}`;
  ctx.fillStyle = PALETTE.OMNI_INK;
  ctx.textAlign = 'left';
  ctx.fillText(shot?.shotLabel ?? '', INNER_X, 58);

  ctx.fillStyle = PALETTE.THEME_ERA_RED;
  ctx.textAlign = 'right';
  ctx.font = `700 32px ${FONT_FAMILIES.TYPEWRITER_LATIN}`;
  ctx.fillText(shot?.year ?? '', PANEL_W - INNER_X, 58);
}

function drawLateEraSketch(ctx: CanvasRenderingContext2D, shotIndex: number): void {
  if (shotIndex === 2) {
    for (let i = 0; i < 6; i += 1) {
      ctx.strokeRect(INNER_X + 185 + i * 32, INNER_Y + 120 + (i % 2) * 26, 26, 86);
    }
    return;
  }
  for (let i = 0; i < 3; i += 1) {
    const tx = INNER_X + 220 + i * 64;
    ctx.beginPath();
    ctx.moveTo(tx, INNER_Y + 206);
    ctx.lineTo(tx, INNER_Y + 110);
    ctx.stroke();
  }
}

function drawSketchScene(ctx: CanvasRenderingContext2D, shotIndex: number): void {
  ctx.save();
  ctx.strokeStyle = PALETTE.SKETCH_INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(INNER_X, INNER_Y + 210);
  ctx.lineTo(INNER_X + INNER_W, INNER_Y + 210);
  ctx.stroke();

  if (shotIndex === 0) {
    ctx.beginPath();
    ctx.arc(INNER_X + 320, INNER_Y + 70, 26, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeRect(INNER_X + 220, INNER_Y + 184, 110, 24);
  } else if (shotIndex === 1) {
    ctx.strokeRect(INNER_X + 26, INNER_Y + 150, 74, 56);
    ctx.beginPath();
    ctx.moveTo(INNER_X + 220, INNER_Y + 206);
    ctx.quadraticCurveTo(INNER_X + 280, INNER_Y + 95, INNER_X + 340, INNER_Y + 60);
    ctx.stroke();
  } else {
    drawLateEraSketch(ctx, shotIndex);
  }
  ctx.restore();
}

function drawSilhouetteStyled(ctx: CanvasRenderingContext2D): void {
  const grad = ctx.createLinearGradient(0, INNER_Y, 0, INNER_Y + INNER_H);
  grad.addColorStop(0, PALETTE.STYLE_SILHOUETTE_TOP);
  grad.addColorStop(0.75, PALETTE.STYLE_SILHOUETTE_LOW);
  grad.addColorStop(1, PALETTE.STYLE_SILHOUETTE_DARK);
  ctx.fillStyle = grad;
  ctx.fillRect(INNER_X, INNER_Y, INNER_W, INNER_H);

  ctx.fillStyle = PALETTE.STAR_WHITE;
  ctx.beginPath();
  ctx.arc(INNER_X + 320, INNER_Y + 76, 30, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = PALETTE.STYLE_SILHOUETTE_DARK;
  ctx.fillRect(INNER_X, INNER_Y + 212, INNER_W, INNER_H - 212);
  ctx.fillRect(INNER_X + 210, INNER_Y + 186, 120, 28);
  ctx.fillRect(INNER_X + 245, INNER_Y + 158, 22, 32);
  ctx.fillRect(INNER_X + 62, INNER_Y + 112, 10, 100);
}

function drawHalftoneStyled(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE.STYLE_HALFTONE_SKY;
  ctx.fillRect(INNER_X, INNER_Y, INNER_W, 184);
  ctx.fillStyle = PALETTE.STYLE_HALFTONE_DOT;
  for (let y = INNER_Y + 8; y < INNER_Y + 180; y += 16) {
    for (let x = INNER_X + 8; x < INNER_X + INNER_W; x += 16) {
      ctx.beginPath();
      ctx.arc(x, y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = PALETTE.STYLE_HALFTONE_SEA;
  ctx.fillRect(INNER_X, INNER_Y + 184, INNER_W, 46);
  ctx.fillStyle = PALETTE.SAND_GOLD;
  ctx.fillRect(INNER_X, INNER_Y + 230, INNER_W, INNER_H - 230);
  ctx.fillStyle = PALETTE.ROCKET_RED;
  ctx.beginPath();
  ctx.arc(INNER_X + 332, INNER_Y + 62, 24, 0, Math.PI * 2);
  ctx.fill();
}

function drawPixelStyled(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE.STYLE_PIXEL_SKY;
  ctx.fillRect(INNER_X, INNER_Y, INNER_W, 174);
  ctx.fillStyle = PALETTE.STYLE_PIXEL_SEA;
  ctx.fillRect(INNER_X, INNER_Y + 174, INNER_W, 48);
  ctx.fillStyle = PALETTE.STYLE_PIXEL_SAND;
  ctx.fillRect(INNER_X, INNER_Y + 222, INNER_W, INNER_H - 222);

  ctx.fillStyle = PALETTE.HOUSE_WINDOW;
  ctx.fillRect(INNER_X + 292, INNER_Y + 34, 42, 42);
  ctx.fillStyle = PALETTE.PAGE_PAPER;
  for (let i = 0; i < 6; i += 1) {
    const bx = INNER_X + 190 + i * 36;
    const bh = 54 + (i % 3) * 24;
    ctx.fillRect(bx, INNER_Y + 174 - bh, 28, bh);
  }
}

function drawNeonStyled(ctx: CanvasRenderingContext2D): void {
  ctx.fillStyle = PALETTE.STYLE_NEON_BG;
  ctx.fillRect(INNER_X, INNER_Y, INNER_W, INNER_H);

  ctx.strokeStyle = PALETTE.STYLE_NEON_CYAN;
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i += 1) {
    const tx = INNER_X + 210 + i * 68;
    ctx.beginPath();
    ctx.moveTo(tx, INNER_Y + 204);
    ctx.lineTo(tx, INNER_Y + 104);
    ctx.moveTo(tx, INNER_Y + 104);
    ctx.lineTo(tx - 24, INNER_Y + 76);
    ctx.moveTo(tx, INNER_Y + 104);
    ctx.lineTo(tx + 26, INNER_Y + 84);
    ctx.stroke();
  }
  ctx.strokeStyle = PALETTE.STYLE_NEON_PINK;
  ctx.strokeRect(INNER_X + 46, INNER_Y + 42, 62, 18);
  ctx.beginPath();
  ctx.moveTo(INNER_X, INNER_Y + 214);
  ctx.lineTo(INNER_X + INNER_W, INNER_Y + 214);
  ctx.stroke();
}

function drawStyledScene(ctx: CanvasRenderingContext2D, shotIndex: number): void {
  if (shotIndex === 0) {
    drawSilhouetteStyled(ctx);
  } else if (shotIndex === 1) {
    drawHalftoneStyled(ctx);
  } else if (shotIndex === 2) {
    drawPixelStyled(ctx);
  } else {
    drawNeonStyled(ctx);
  }
}

/**
 * Generates a storyboard panel texture for the requested shot and stage.
 */
export function createStoryboardPanelTexture(
  shotIndex: number,
  stage: PanelVisualStage,
): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(PANEL_W, PANEL_H);
  drawFilmstripFrame(ctx, shotIndex);
  if (stage === 'sketch') {
    drawSketchScene(ctx, shotIndex);
  } else if (stage === 'styled') {
    drawStyledScene(ctx, shotIndex);
  }
  ctx.strokeStyle = PALETTE.OMNI_INK;
  ctx.lineWidth = 3;
  ctx.strokeRect(INNER_X, INNER_Y, INNER_W, INNER_H);
  return createCanvasTexture(canvas);
}

/**
 * Generates the dark blue top style badge texture ("剪影" / "网点" / "像素" / "霓虹").
 */
export function createStyleLabelTexture(label: string): THREE.CanvasTexture {
  const { canvas, ctx } = createCanvasSurface(LABEL_W, LABEL_H);
  ctx.fillStyle = PALETTE.THEME_STYLE_BLUE;
  ctx.fillRect(0, 0, LABEL_W, LABEL_H);
  ctx.fillStyle = PALETTE.DIE_CUT_WHITE;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 44px ${FONT_FAMILIES.SERIF_CJK}`;
  ctx.fillText(label, LABEL_W / 2, LABEL_H / 2 + 2);
  return createCanvasTexture(canvas);
}

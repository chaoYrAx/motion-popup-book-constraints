import type { CameraKeyframe, Vec3 } from '../constants/layout';

const ZERO = 0;
const ONE = 1;
const HALF = 0.5;
const TWO = 2;
const THREE = 3;
const FOUR = 4;
const OVERSHOOT_BACK = 1.70158;
const POP_UP_FULL_ANGLE = Math.PI * HALF;

/**
 * Clamps a numeric value to the inclusive range [min, max].
 */
export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/**
 * Performs linear interpolation between two numbers.
 */
export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

/**
 * Interpolates between two 3D vectors component-wise.
 */
export function lerpVec3(start: Vec3, end: Vec3, t: number): Vec3 {
  return [
    lerp(start[ZERO], end[ZERO], t),
    lerp(start[ONE], end[ONE], t),
    lerp(start[TWO], end[TWO], t),
  ];
}

/**
 * Cubic ease-out curve for crisp deceleration.
 */
export function easeOutCubic(t: number): number {
  const c = clamp(t, ZERO, ONE);
  return ONE - Math.pow(ONE - c, THREE);
}

/**
 * Cubic ease-in-out curve for smooth camera moves and transitions.
 */
export function easeInOutCubic(t: number): number {
  const c = clamp(t, ZERO, ONE);
  if (c < HALF) {
    return FOUR * c * c * c;
  }
  return ONE - Math.pow(-TWO * c + TWO, THREE) / TWO;
}

/**
 * Back-easing curve with gentle elastic overshoot for paper pop-ups.
 */
export function easeOutBack(t: number): number {
  const c = clamp(t, ZERO, ONE);
  const shifted = c - ONE;
  return ONE + (OVERSHOOT_BACK + ONE) * Math.pow(shifted, THREE) + OVERSHOOT_BACK * shifted * shifted;
}

/**
 * Computes normalized progress [0..1] for a frame within [startFrame, startFrame + duration].
 */
export function progressInRange(frame: number, startFrame: number, duration: number): number {
  if (duration <= ZERO) {
    return frame >= startFrame ? ONE : ZERO;
  }
  return clamp((frame - startFrame) / duration, ZERO, ONE);
}

/**
 * Computes spring-like pop-up fold progress and upright angle in radians [0..pi/2].
 */
export function popUpProgress(
  frame: number,
  startFrame: number,
  duration: number,
): { readonly progress: number; readonly angle: number } {
  const raw = progressInRange(frame, startFrame, duration);
  if (raw <= ZERO) {
    return { progress: ZERO, angle: ZERO };
  }
  const eased = easeOutBack(raw);
  return {
    progress: clamp(eased, ZERO, ONE + HALF * HALF),
    angle: eased * POP_UP_FULL_ANGLE,
  };
}

/**
 * Evaluates camera position and look-at vector by interpolating across keyframes.
 */
export function interpolateCamera(
  frame: number,
  keyframes: readonly CameraKeyframe[],
): { readonly position: Vec3; readonly lookAt: Vec3 } {
  const first = keyframes[ZERO];
  const last = keyframes[keyframes.length - ONE];
  if (!first || !last) {
    return { position: [ZERO, THREE, FOUR], lookAt: [ZERO, ZERO, ZERO] };
  }
  if (frame <= first.frame) {
    return { position: first.position, lookAt: first.lookAt };
  }
  for (let i = ZERO; i < keyframes.length - ONE; i += ONE) {
    const curr = keyframes[i];
    const next = keyframes[i + ONE];
    if (curr && next && frame <= next.frame) {
      const span = Math.max(ONE, next.frame - curr.frame);
      const t = easeInOutCubic((frame - curr.frame) / span);
      return {
        position: lerpVec3(curr.position, next.position, t),
        lookAt: lerpVec3(curr.lookAt, next.lookAt, t),
      };
    }
  }
  return { position: last.position, lookAt: last.lookAt };
}

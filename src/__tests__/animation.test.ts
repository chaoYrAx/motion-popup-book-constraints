import { describe, expect, it } from 'vitest';
import { CAMERA_KEYFRAMES } from '../constants/layout';
import { TOTAL_FRAMES } from '../constants/video-config';
import {
  clamp,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  interpolateCamera,
  lerp,
  popUpProgress,
  progressInRange,
} from '../utils/animation';

describe('animation math utilities', (): void => {
  it('clamps and lerps boundary values cleanly', (): void => {
    expect(clamp(-2, 0, 10)).toBe(0);
    expect(clamp(12, 0, 10)).toBe(10);
    expect(clamp(4, 0, 10)).toBe(4);
    expect(lerp(10, 20, 0)).toBe(10);
    expect(lerp(10, 20, 0.5)).toBe(15);
    expect(lerp(10, 20, 1)).toBe(20);
  });

  it('evaluates easing curves consistently at 0 and 1', (): void => {
    expect(easeOutCubic(0)).toBe(0);
    expect(easeOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5, 5);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeOutBack(0)).toBeCloseTo(0, 5);
    expect(easeOutBack(1)).toBeCloseTo(1, 5);
  });

  it('computes popUpProgress deterministically', (): void => {
    expect(popUpProgress(10, 20, 10).progress).toBe(0);
    expect(popUpProgress(10, 20, 10).angle).toBe(0);
    const mid = popUpProgress(25, 20, 10);
    expect(mid.progress).toBeGreaterThan(0.5);
    expect(mid.angle).toBeGreaterThan(0);
    const done = popUpProgress(30, 20, 10);
    expect(done.progress).toBeCloseTo(1, 5);
    expect(done.angle).toBeCloseTo(Math.PI / 2, 5);
  });

  it('interpolates camera keyframes across start, middle, and end frames', (): void => {
    const startCam = interpolateCamera(0, CAMERA_KEYFRAMES);
    const endCam = interpolateCamera(TOTAL_FRAMES, CAMERA_KEYFRAMES);
    const midCam = interpolateCamera(400, CAMERA_KEYFRAMES);

    expect(startCam.position).toEqual(CAMERA_KEYFRAMES[0]?.position);
    expect(endCam.position).toEqual(CAMERA_KEYFRAMES[CAMERA_KEYFRAMES.length - 1]?.position);
    expect(midCam.position).toHaveLength(3);
    expect(midCam.lookAt).toHaveLength(3);
    expect(progressInRange(50, 40, 20)).toBe(0.5);
  });
});

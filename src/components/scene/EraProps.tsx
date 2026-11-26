import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { STORYBOARD_SHOTS } from '../../constants/copy';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { TIMELINE } from '../../constants/timeline';
import {
  createComputerPropTexture,
  createDronePropTexture,
  createGirlTexture,
  createRocketPropTexture,
  createTrainPropTexture,
} from '../../textures/cutout-props-textures';
import { easeInOutCubic, easeOutBack, lerp, popUpProgress, progressInRange } from '../../utils/animation';

const ERA_FRAMES: readonly number[] = [
  TIMELINE.ERA_1_FRAME,
  TIMELINE.ERA_2_FRAME,
  TIMELINE.ERA_3_FRAME,
  TIMELINE.ERA_4_FRAME,
];
const PROP_SIZE = 0.78;
const WAVE_BAR_COUNT = 11;
const WAVE_INDICES: readonly number[] = Array.from({ length: WAVE_BAR_COUNT }, (_, idx): number => idx);

function computeStageCollapse(frame: number): number {
  if (frame < TIMELINE.ACT9_RESET_START) {
    return 1;
  }
  if (frame < TIMELINE.GRAND_BURST_FRAME) {
    return 1 - progressInRange(frame, TIMELINE.ACT9_RESET_START, 12);
  }
  return Math.min(1, easeOutBack(progressInRange(frame, TIMELINE.GRAND_BURST_FRAME, 22)));
}

const SingleEraProp: React.FC<{
  readonly index: number;
  readonly frame: number;
  readonly collapse: number;
}> = ({ index, frame, collapse }): React.ReactElement | null => {
  const textures = useMemo(
    (): CanvasTexture[] => [
      createTrainPropTexture(),
      createRocketPropTexture(),
      createComputerPropTexture(),
      createDronePropTexture(),
    ],
    [],
  );
  const start = ERA_FRAMES[index] ?? TIMELINE.ERA_1_FRAME;
  const pop = popUpProgress(frame, start, TIMELINE.ERA_PROP_DURATION);
  if (pop.progress <= 0.01 || collapse <= 0.01) {
    return null;
  }
  const rotX = lerp(Math.PI / 2, 0, Math.min(pop.progress, 1) * collapse);
  const xPos = SCENE_LAYOUT.ERA_PROP_X[index] ?? 0;

  return (
    <group position={[xPos, 0.05, SCENE_LAYOUT.ERA_PROP_Z]} rotation={[rotX, 0, 0]}>
      <mesh position={[0, PROP_SIZE / 2, 0]} castShadow>
        <planeGeometry args={[PROP_SIZE, PROP_SIZE]} />
        <meshStandardMaterial map={textures[index]} transparent alphaTest={0.5} roughness={0.85} />
      </mesh>
    </group>
  );
};

const GirlCutout: React.FC<{ readonly frame: number; readonly collapse: number }> = ({
  frame,
  collapse,
}): React.ReactElement | null => {
  const girlTex = useMemo((): CanvasTexture => createGirlTexture(), []);
  const pop = popUpProgress(frame, TIMELINE.GIRL_POP_START, TIMELINE.GIRL_POP_END - TIMELINE.GIRL_POP_START);
  if (pop.progress <= 0.01 || collapse <= 0.01) {
    return null;
  }
  const slideT = easeInOutCubic(
    progressInRange(frame, TIMELINE.GIRL_SLIDE_START, TIMELINE.GIRL_SLIDE_END - TIMELINE.GIRL_SLIDE_START),
  );
  const [ix, iy, iz] = SCENE_LAYOUT.GIRL_INITIAL_POS;
  const [fx, fy, fz] = SCENE_LAYOUT.GIRL_FINAL_POS;
  const rotX = lerp(Math.PI / 2, 0, Math.min(pop.progress, 1) * collapse);

  return (
    <group position={[lerp(ix, fx, slideT), lerp(iy, fy, slideT), lerp(iz, fz, slideT)]} rotation={[rotX, -0.08, 0]}>
      <mesh position={[0, SCENE_LAYOUT.GIRL_HEIGHT / 2, 0]} castShadow>
        <planeGeometry args={[SCENE_LAYOUT.GIRL_WIDTH, SCENE_LAYOUT.GIRL_HEIGHT]} />
        <meshStandardMaterial map={girlTex} transparent alphaTest={0.5} roughness={0.85} />
      </mesh>
    </group>
  );
};

const SoundWaveBars: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement => (
  <group position={[0.08, 0.88, 0]}>
    {WAVE_INDICES.map((idx): React.ReactElement => {
      const barH = 0.08 + 0.16 * Math.abs(Math.sin(frame * 0.22 + idx * 0.65));
      return (
        <mesh key={idx} position={[(idx - 5) * 0.08, 0, 0]}>
          <boxGeometry args={[0.035, barH, 0.02]} />
          <meshStandardMaterial color={PALETTE.GRAMOPHONE_WAVE} roughness={0.6} />
        </mesh>
      );
    })}
  </group>
);

const GramophoneAndWaves: React.FC<{ readonly frame: number; readonly collapse: number }> = ({
  frame,
  collapse,
}): React.ReactElement | null => {
  const pop = popUpProgress(frame, TIMELINE.GRAMOPHONE_START, TIMELINE.GRAMOPHONE_END - TIMELINE.GRAMOPHONE_START);
  const s = Math.min(pop.progress, 1.06) * collapse;
  if (s <= 0.02) {
    return null;
  }
  const [gx, gy, gz] = SCENE_LAYOUT.GRAMOPHONE_POS;

  return (
    <group position={[gx, gy, gz]} scale={[s, s, s]}>
      <mesh position={[0, 0.14, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.42, 0.24, 0.42]} />
        <meshStandardMaterial color={PALETTE.GRAMOPHONE_BASE} roughness={0.65} />
      </mesh>
      <mesh position={[0.04, 0.46, 0]} rotation={[0.18, 0, -0.46]} castShadow>
        <coneGeometry args={[0.32, 0.56, 20, 1, true]} />
        <meshStandardMaterial color={PALETTE.GRAMOPHONE_HORN} roughness={0.55} side={2} />
      </mesh>
      <SoundWaveBars frame={frame} />
    </group>
  );
};

/**
 * Renders the 4 chronological era props, sliding girl cutout, and purple gramophone with sound waves.
 */
export const EraProps: React.FC = (): React.ReactElement => {
  const frame = useCurrentFrame();
  const collapse = computeStageCollapse(frame);

  return (
    <group>
      {STORYBOARD_SHOTS.map((shot, idx): React.ReactElement => (
        <SingleEraProp key={shot.id} index={idx} frame={frame} collapse={collapse} />
      ))}
      <GirlCutout frame={frame} collapse={collapse} />
      <GramophoneAndWaves frame={frame} collapse={collapse} />
    </group>
  );
};

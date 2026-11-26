import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { TIMELINE } from '../../constants/timeline';
import {
  createMoonTexture,
  createSandStripTexture,
  createWaveStripTexture,
  createWorldBackdropTexture,
} from '../../textures/world-stage-textures';
import { easeOutBack, lerp, popUpProgress, progressInRange } from '../../utils/animation';

const BACKDROP_POP_FRAMES = 16;
const WAVE_POP_FRAMES = 12;
const SAND_POP_FRAMES = 12;

function computeStageFoldMultiplier(frame: number): number {
  if (frame < TIMELINE.ACT9_RESET_START) {
    return 1;
  }
  if (frame < TIMELINE.GRAND_BURST_FRAME) {
    return 1 - progressInRange(frame, TIMELINE.ACT9_RESET_START, 14);
  }
  return Math.min(1, easeOutBack(progressInRange(frame, TIMELINE.GRAND_BURST_FRAME, 20)));
}

const LighthouseBeam: React.FC<{ readonly frame: number; readonly visibleScale: number }> = ({
  frame,
  visibleScale,
}): React.ReactElement | null => {
  const beamT = progressInRange(frame, TIMELINE.LIGHTHOUSE_BEAM_START, 14);
  if (beamT <= 0 || visibleScale <= 0.05) {
    return null;
  }
  const sweepYaw = Math.sin((frame - TIMELINE.LIGHTHOUSE_BEAM_START) * 0.055) * 0.25;
  const opacity = 0.26 * beamT * visibleScale;

  return (
    <group position={[2.02, 2.38, SCENE_LAYOUT.WORLD_BACKDROP_Z + 0.16]} rotation={[0, sweepYaw, 0.08]}>
      <mesh position={[-1.1, 0, 0.15]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.36, 2.2, 16, 1, true]} />
        <meshBasicMaterial color={PALETTE.LIGHTHOUSE_BEAM} transparent opacity={opacity} depthWrite={false} />
      </mesh>
    </group>
  );
};

const PlayTriangleMarker: React.FC<{ readonly frame: number; readonly visibleScale: number }> = ({
  frame,
  visibleScale,
}): React.ReactElement | null => {
  const pop = popUpProgress(frame, TIMELINE.PLAY_TRIANGLE_START, TIMELINE.PLAY_TRIANGLE_END - TIMELINE.PLAY_TRIANGLE_START);
  const s = pop.progress * visibleScale;
  if (s <= 0.01) {
    return null;
  }
  const [px, py, pz] = SCENE_LAYOUT.PLAY_TRIANGLE_POS;
  return (
    <group position={[px, py, pz]} scale={[s, s, 1]}>
      <mesh castShadow>
        <circleGeometry args={[0.21, 3]} />
        <meshStandardMaterial color={PALETTE.DIE_CUT_WHITE} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <circleGeometry args={[0.16, 3]} />
        <meshStandardMaterial color={PALETTE.STAMP_RED} roughness={0.65} />
      </mesh>
    </group>
  );
};

const ShoreStrips: React.FC<{ readonly frame: number; readonly fold: number }> = ({
  frame,
  fold,
}): React.ReactElement => {
  const waveTex = useMemo((): CanvasTexture => createWaveStripTexture(), []);
  const sandTex = useMemo((): CanvasTexture => createSandStripTexture(), []);
  const wavePop = popUpProgress(frame, TIMELINE.WAVE_POP_START, WAVE_POP_FRAMES);
  const sandPop = popUpProgress(frame, TIMELINE.SAND_POP_START, SAND_POP_FRAMES);
  const waveRotX = lerp(Math.PI / 2, 0, Math.min(wavePop.progress, 1) * fold);
  const sandRotX = lerp(Math.PI / 2, 0, Math.min(sandPop.progress, 1) * fold);

  return (
    <group>
      <group position={[0, 0.04, SCENE_LAYOUT.WAVE_STRIP_Z]} rotation={[waveRotX, 0, 0]}>
        <mesh position={[0, SCENE_LAYOUT.WAVE_STRIP_HEIGHT / 2, 0]} castShadow>
          <planeGeometry args={[SCENE_LAYOUT.WAVE_STRIP_WIDTH, SCENE_LAYOUT.WAVE_STRIP_HEIGHT]} />
          <meshStandardMaterial map={waveTex} transparent roughness={0.85} />
        </mesh>
      </group>
      <group position={[0, 0.04, SCENE_LAYOUT.SAND_STRIP_Z]} rotation={[sandRotX, 0, 0]}>
        <mesh position={[0, SCENE_LAYOUT.SAND_STRIP_HEIGHT / 2, 0]} castShadow>
          <planeGeometry args={[SCENE_LAYOUT.SAND_STRIP_WIDTH, SCENE_LAYOUT.SAND_STRIP_HEIGHT]} />
          <meshStandardMaterial map={sandTex} transparent roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
};

/**
 * Renders the night-harbor world backdrop, floating full moon, lighthouse beam, waves, and sandy shore.
 */
export const WorldBackdrop: React.FC = (): React.ReactElement | null => {
  const frame = useCurrentFrame();
  const backdropTex = useMemo((): CanvasTexture => createWorldBackdropTexture(), []);
  const moonTex = useMemo((): CanvasTexture => createMoonTexture(), []);
  const fold = computeStageFoldMultiplier(frame);
  const backPop = popUpProgress(frame, TIMELINE.WORLD_BACKDROP_START, BACKDROP_POP_FRAMES);
  if (backPop.progress <= 0.01 || fold <= 0.01) {
    return null;
  }
  const backRotX = lerp(Math.PI / 2, 0, Math.min(backPop.progress, 1) * fold);
  const [mx, my, mz] = SCENE_LAYOUT.MOON_POS;

  return (
    <group>
      <group position={[0, 0.05, SCENE_LAYOUT.WORLD_BACKDROP_Z]} rotation={[backRotX, 0, 0]}>
        <mesh position={[0, SCENE_LAYOUT.WORLD_BACKDROP_HEIGHT / 2, 0]} castShadow receiveShadow>
          <planeGeometry args={[SCENE_LAYOUT.WORLD_BACKDROP_WIDTH, SCENE_LAYOUT.WORLD_BACKDROP_HEIGHT]} />
          <meshStandardMaterial map={backdropTex} roughness={0.88} />
        </mesh>
        <mesh position={[mx, my, mz - SCENE_LAYOUT.WORLD_BACKDROP_Z]}>
          <planeGeometry args={[SCENE_LAYOUT.MOON_RADIUS * 2, SCENE_LAYOUT.MOON_RADIUS * 2]} />
          <meshStandardMaterial map={moonTex} transparent roughness={0.85} />
        </mesh>
      </group>
      <LighthouseBeam frame={frame} visibleScale={fold * Math.min(backPop.progress, 1)} />
      <PlayTriangleMarker frame={frame} visibleScale={fold} />
      <ShoreStrips frame={frame} fold={fold} />
    </group>
  );
};

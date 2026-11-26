import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { TIMELINE } from '../../constants/timeline';
import {
  createAverageTagTexture,
  createOmniDialTexture,
  createOmniFrontTexture,
  createOmniTopTexture,
  createOneSentenceCardTexture,
  createPlainOutputCardTexture,
} from '../../textures/omni-textures';
import { easeInOutCubic, easeOutBack, easeOutCubic, lerp, progressInRange } from '../../utils/animation';

const CRANK_TURNS = Math.PI * 4;
const CARD_WIDTH = 1.65;
const CARD_HEIGHT = 1.1;
const CARD_THICKNESS = 0.015;
const STAMP_REST_Y = 2.85;
const STAMP_HIT_Y = 0.14;
const OUTPUT_END_Z = 1.82;
const OUTPUT_START_Z = 0.72;

const OmniCrank: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement => {
  const act1Turn = progressInRange(frame, TIMELINE.OMNI_CRANK_START, TIMELINE.OMNI_CRANK_END - TIMELINE.OMNI_CRANK_START);
  const floodTurn = progressInRange(frame, TIMELINE.CARDS_FLOOD_START, TIMELINE.CARDS_FLOOD_END - TIMELINE.CARDS_FLOOD_START);
  const angle = -(act1Turn * CRANK_TURNS + floodTurn * CRANK_TURNS * 2.5);
  const [cx, cy, cz] = SCENE_LAYOUT.OMNI_CRANK_OFFSET;

  return (
    <group position={[cx, cy, cz]} rotation={[angle, 0, 0]}>
      <mesh position={[0.14, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.055, 0.055, 0.3, 12]} />
        <meshStandardMaterial color={PALETTE.OMNI_BRASS} metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0.28, -0.22, 0]} castShadow>
        <boxGeometry args={[0.07, 0.48, 0.07]} />
        <meshStandardMaterial color={PALETTE.OMNI_BRASS} metalness={0.5} roughness={0.35} />
      </mesh>
      <mesh position={[0.42, -0.42, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.065, 0.065, 0.24, 12]} />
        <meshStandardMaterial color={PALETTE.OMNI_HANDLE_RED} roughness={0.6} />
      </mesh>
    </group>
  );
};

const PromptInputCard: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  const t = easeInOutCubic(
    progressInRange(frame, TIMELINE.CARD_FLY_IN_START, TIMELINE.CARD_FLY_IN_END - TIMELINE.CARD_FLY_IN_START),
  );
  const tex = useMemo((): CanvasTexture => createOneSentenceCardTexture(), []);
  if (frame > TIMELINE.CARD_FLY_IN_END + 2) {
    return null;
  }
  const [sx, sy, sz] = SCENE_LAYOUT.OMNI_PROMPT_CARD_START;
  const [rx, ry, rz] = SCENE_LAYOUT.OMNI_PROMPT_CARD_ROT_START;
  const pos: [number, number, number] =
    t < 0.55
      ? [lerp(sx, 0, t / 0.55), lerp(sy, 3.35, easeOutCubic(t / 0.55)), lerp(sz, 0.02, t / 0.55)]
      : [0, lerp(3.35, 1.5, (t - 0.55) / 0.45), 0.02];
  const rot: [number, number, number] = [lerp(rx, 0, t), lerp(ry, 0, t), lerp(rz, 0, t)];

  return (
    <mesh position={pos} rotation={rot} castShadow>
      <boxGeometry args={[CARD_WIDTH, CARD_HEIGHT, CARD_THICKNESS]} />
      <meshStandardMaterial map={tex} roughness={0.85} />
    </mesh>
  );
};

const OutputCardWithStamp: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  const cleanTex = useMemo((): CanvasTexture => createPlainOutputCardTexture(false), []);
  const stampedTex = useMemo((): CanvasTexture => createPlainOutputCardTexture(true), []);
  const slideT = easeOutCubic(
    progressInRange(frame, TIMELINE.OUTPUT_CARD_START, TIMELINE.OUTPUT_CARD_END - TIMELINE.OUTPUT_CARD_START),
  );
  if (slideT <= 0) {
    return null;
  }
  const isStamped = frame >= TIMELINE.STAMP_HIT_FRAME;
  const posZ = lerp(OUTPUT_START_Z, OUTPUT_END_Z, slideT);
  return (
    <mesh position={[0, 0.02, posZ]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow castShadow>
      <planeGeometry args={[CARD_WIDTH, CARD_HEIGHT]} />
      <meshStandardMaterial map={isStamped ? stampedTex : cleanTex} roughness={0.9} />
    </mesh>
  );
};

const StampMeshBody: React.FC<{ readonly posY: number }> = ({ posY }): React.ReactElement => (
  <group position={[0.35, posY, OUTPUT_END_Z]}>
    <mesh position={[0, 0.06, 0]} castShadow>
      <boxGeometry args={[0.72, 0.12, 0.72]} />
      <meshStandardMaterial color={PALETTE.STAMP_WOOD} roughness={0.65} />
    </mesh>
    <mesh position={[0, 0.01, 0]}>
      <boxGeometry args={[0.68, 0.04, 0.68]} />
      <meshStandardMaterial color={PALETTE.STAMP_RED} roughness={0.75} />
    </mesh>
    <mesh position={[0, 0.34, 0]} castShadow>
      <cylinderGeometry args={[0.1, 0.14, 0.48, 16]} />
      <meshStandardMaterial color={PALETTE.STAMP_WOOD_DARK} roughness={0.6} />
    </mesh>
    <mesh position={[0, 0.64, 0]} castShadow>
      <sphereGeometry args={[0.19, 18, 18]} />
      <meshStandardMaterial color={PALETTE.STAMP_WOOD} roughness={0.55} />
    </mesh>
  </group>
);

const RejectionStamp: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  if (frame < TIMELINE.STAMP_DROP_START || frame > TIMELINE.STAMP_LIFT_END + 6) {
    return null;
  }
  const downT = easeOutCubic(
    progressInRange(frame, TIMELINE.STAMP_DROP_START, TIMELINE.STAMP_HIT_FRAME - TIMELINE.STAMP_DROP_START),
  );
  const upT = easeInOutCubic(
    progressInRange(frame, TIMELINE.STAMP_HIT_FRAME + 4, TIMELINE.STAMP_LIFT_END - TIMELINE.STAMP_HIT_FRAME),
  );
  const posY =
    frame <= TIMELINE.STAMP_HIT_FRAME + 4
      ? lerp(STAMP_REST_Y, STAMP_HIT_Y, downT)
      : lerp(STAMP_HIT_Y, STAMP_REST_Y + 0.6, upT);

  return <StampMeshBody posY={posY} />;
};

const AverageLevelTag: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  const avgTex = useMemo((): CanvasTexture => createAverageTagTexture(), []);
  if (frame < TIMELINE.AVG_TAG_START || frame > TIMELINE.ACT9_RESET_START + 12) {
    return null;
  }
  const enterT = easeOutBack(progressInRange(frame, TIMELINE.AVG_TAG_START, TIMELINE.AVG_TAG_END - TIMELINE.AVG_TAG_START));
  const exitT = progressInRange(frame, TIMELINE.ACT9_RESET_START, 12);
  const scale = enterT * (1 - exitT);

  return (
    <mesh position={[0, 0.62, 1.15]} scale={[scale, scale, 1]} rotation={[-0.14, 0, 0]} castShadow>
      <planeGeometry args={[2.0, 0.7]} />
      <meshStandardMaterial map={avgTex} transparent roughness={0.85} />
    </mesh>
  );
};

/**
 * Renders the OMNI mechanical AI video box, crank, dial, prompt card, output card, and rejection stamp.
 */
export const OmniMachine: React.FC = (): React.ReactElement => {
  const frame = useCurrentFrame();
  const frontTex = useMemo((): CanvasTexture => createOmniFrontTexture(), []);
  const topTex = useMemo((): CanvasTexture => createOmniTopTexture(), []);
  const dialTex = useMemo((): CanvasTexture => createOmniDialTexture(), []);
  const { OMNI_WIDTH, OMNI_HEIGHT, OMNI_DEPTH, OMNI_POS, OMNI_DIAL_OFFSET } = SCENE_LAYOUT;

  return (
    <group position={OMNI_POS}>
      <mesh position={[0, OMNI_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[OMNI_WIDTH, OMNI_HEIGHT, OMNI_DEPTH]} />
        <meshStandardMaterial attach="material-0" color={PALETTE.OMNI_SIDE} roughness={0.75} />
        <meshStandardMaterial attach="material-1" color={PALETTE.OMNI_SIDE} roughness={0.75} />
        <meshStandardMaterial attach="material-2" map={topTex} roughness={0.72} />
        <meshStandardMaterial attach="material-3" color={PALETTE.OMNI_SIDE} roughness={0.8} />
        <meshStandardMaterial attach="material-4" map={frontTex} roughness={0.7} />
        <meshStandardMaterial attach="material-5" color={PALETTE.OMNI_SIDE} roughness={0.8} />
      </mesh>
      <mesh position={OMNI_DIAL_OFFSET} rotation={[0, Math.PI / 2, 0]}>
        <circleGeometry args={[0.25, 24]} />
        <meshStandardMaterial map={dialTex} roughness={0.5} />
      </mesh>
      <OmniCrank frame={frame} />
      <PromptInputCard frame={frame} />
      <OutputCardWithStamp frame={frame} />
      <RejectionStamp frame={frame} />
      <AverageLevelTag frame={frame} />
    </group>
  );
};

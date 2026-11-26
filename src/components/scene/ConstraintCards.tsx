import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { CONSTRAINTS, type ConstraintSpec } from '../../constants/copy';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { MOTION_DURATIONS, TIMELINE } from '../../constants/timeline';
import { createConstraintCardTexture } from '../../textures/icons-textures';
import { easeOutBack, lerp, popUpProgress, progressInRange } from '../../utils/animation';

const ACT3_CARD_FRAMES: readonly number[] = [
  TIMELINE.CONSTRAINT_1_FRAME,
  TIMELINE.CONSTRAINT_2_FRAME,
  TIMELINE.CONSTRAINT_3_FRAME,
  TIMELINE.CONSTRAINT_4_FRAME,
  TIMELINE.CONSTRAINT_5_FRAME,
];
const ACT9_CARD_FRAMES: readonly number[] = [
  TIMELINE.ACT9_CONSTRAINT_1,
  TIMELINE.ACT9_CONSTRAINT_2,
  TIMELINE.ACT9_CONSTRAINT_3,
  TIMELINE.ACT9_CONSTRAINT_4,
  TIMELINE.ACT9_CONSTRAINT_5,
];
const CHECK_FRAMES: readonly number[] = [
  TIMELINE.CHECK_1_FRAME,
  TIMELINE.CHECK_2_FRAME,
  TIMELINE.CHECK_3_FRAME,
  TIMELINE.CHECK_4_FRAME,
  TIMELINE.CHECK_5_FRAME,
];

function computeCardUprightScale(frame: number, index: number): number {
  const firstStart = ACT3_CARD_FRAMES[index] ?? TIMELINE.CONSTRAINT_1_FRAME;
  const secondStart = ACT9_CARD_FRAMES[index] ?? TIMELINE.ACT9_CONSTRAINT_1;

  if (frame < TIMELINE.ACT9_RESET_START) {
    return popUpProgress(frame, firstStart, MOTION_DURATIONS.TAG_POP_FRAMES).progress;
  }
  if (frame < secondStart) {
    const down = progressInRange(frame, TIMELINE.ACT9_RESET_START, 14);
    return Math.max(0, 1 - down);
  }
  return easeOutBack(progressInRange(frame, secondStart, MOTION_DURATIONS.TAG_POP_FRAMES));
}

const CheckmarkBadge: React.FC<{ readonly frame: number; readonly index: number }> = ({
  frame,
  index,
}): React.ReactElement | null => {
  const checkStart = CHECK_FRAMES[index] ?? TIMELINE.CHECK_1_FRAME;
  const pop = popUpProgress(frame, checkStart, TIMELINE.CHECK_DURATION);
  const scale = frame >= TIMELINE.ACT9_CONSTRAINT_1 ? 1 : pop.progress;
  if (scale <= 0.02) {
    return null;
  }
  return (
    <group position={[0.45, SCENE_LAYOUT.CONSTRAINT_CARD_HEIGHT - 0.02, 0.02]} scale={[scale, scale, 1]}>
      <mesh position={[-0.04, -0.02, 0]} rotation={[0, 0, Math.PI / 4]}>
        <boxGeometry args={[0.045, 0.11, 0.02]} />
        <meshStandardMaterial color={PALETTE.CHECKMARK_BRICK} roughness={0.6} />
      </mesh>
      <mesh position={[0.04, 0.02, 0]} rotation={[0, 0, -Math.PI / 4]}>
        <boxGeometry args={[0.045, 0.21, 0.02]} />
        <meshStandardMaterial color={PALETTE.CHECKMARK_BRICK} roughness={0.6} />
      </mesh>
    </group>
  );
};

const SingleConstraintCard: React.FC<{
  readonly spec: ConstraintSpec;
  readonly index: number;
  readonly frame: number;
}> = ({ spec, index, frame }): React.ReactElement | null => {
  const tex = useMemo((): CanvasTexture => createConstraintCardTexture(spec), [spec]);
  const upright = computeCardUprightScale(frame, index);
  if (upright <= 0.01) {
    return null;
  }
  const xPos = SCENE_LAYOUT.CONSTRAINT_CARD_X[index] ?? 0;
  const yaw = SCENE_LAYOUT.CONSTRAINT_CARD_YAW[index] ?? 0;
  const rotX = lerp(Math.PI / 2, -0.14, Math.min(upright, 1.05));
  const yLift = frame >= TIMELINE.ACT9_CONSTRAINT_1 ? 0.14 : 0.03;

  return (
    <group position={[xPos, yLift, SCENE_LAYOUT.CONSTRAINT_CARD_Z]} rotation={[rotX, yaw, 0]}>
      <mesh position={[0, SCENE_LAYOUT.CONSTRAINT_CARD_HEIGHT / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[SCENE_LAYOUT.CONSTRAINT_CARD_WIDTH, SCENE_LAYOUT.CONSTRAINT_CARD_HEIGHT, 0.02]} />
        <meshStandardMaterial map={tex} roughness={0.86} />
      </mesh>
      <CheckmarkBadge frame={frame} index={index} />
    </group>
  );
};

/**
 * Renders the 5 front stand-up constraint label cards and their animated red checkmarks.
 */
export const ConstraintCards: React.FC = (): React.ReactElement => {
  const frame = useCurrentFrame();

  return (
    <group>
      {CONSTRAINTS.map((spec, idx): React.ReactElement => (
        <SingleConstraintCard key={spec.id} spec={spec} index={idx} frame={frame} />
      ))}
    </group>
  );
};

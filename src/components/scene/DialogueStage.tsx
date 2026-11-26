import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { CONSTRAINTS, type ConstraintSpec } from '../../constants/copy';
import { SCENE_LAYOUT } from '../../constants/layout';
import { MOTION_DURATIONS, TIMELINE } from '../../constants/timeline';
import { createActorCardTexture, createSpeechBubbleTexture } from '../../textures/icons-textures';
import { easeInOutCubic, easeOutBack, lerp, progressInRange } from '../../utils/animation';

const BUBBLE_FRAMES: readonly number[] = [
  TIMELINE.BUBBLE_1_FRAME,
  TIMELINE.BUBBLE_2_FRAME,
  TIMELINE.BUBBLE_3_FRAME,
  TIMELINE.BUBBLE_4_FRAME,
  TIMELINE.BUBBLE_5_FRAME,
];

const BUBBLE_SPAWN_X: readonly number[] = [-3.68, 3.68, -3.68, 3.68, -3.68];
const BUBBLE_SPAWN_Y: readonly number[] = [1.28, 1.28, 2.02, 2.02, 2.74];
const LAYER_SPACING = 0.008;

interface SingleBubbleProps {
  readonly spec: ConstraintSpec;
  readonly index: number;
  readonly frame: number;
}

const SingleBubble: React.FC<SingleBubbleProps> = ({ spec, index, frame }): React.ReactElement | null => {
  const isLeft = index % 2 === 0;
  const tex = useMemo((): CanvasTexture => createSpeechBubbleTexture(spec, isLeft), [spec, isLeft]);
  const startFrame = BUBBLE_FRAMES[index] ?? TIMELINE.BUBBLE_1_FRAME;
  const popT = easeOutBack(progressInRange(frame, startFrame, MOTION_DURATIONS.BUBBLE_POP_FRAMES));
  const mergeT = easeInOutCubic(
    progressInRange(frame, TIMELINE.BUBBLES_MERGE_START, TIMELINE.BUBBLES_MERGE_END - TIMELINE.BUBBLES_MERGE_START),
  );
  if (popT <= 0 || mergeT >= 1) {
    return null;
  }

  const sx = BUBBLE_SPAWN_X[index] ?? 0;
  const sy = BUBBLE_SPAWN_Y[index] ?? 1.5;
  const px = lerp(sx, 0, mergeT);
  const py = lerp(sy, 0.25 + Math.sin(mergeT * Math.PI) * 1.4, mergeT);
  const pz = lerp(1.5, 1.4, mergeT);
  const scale = popT * (1 - mergeT * 0.55);

  return (
    <mesh position={[px, py, pz]} scale={[scale, scale, 1]} castShadow>
      <planeGeometry args={[1.05, 1.05]} />
      <meshStandardMaterial map={tex} transparent roughness={0.8} />
    </mesh>
  );
};

const ActorCards: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  const meTex = useMemo((): CanvasTexture => createActorCardTexture(true), []);
  const geminiTex = useMemo((): CanvasTexture => createActorCardTexture(false), []);
  const enterT = easeOutBack(
    progressInRange(frame, TIMELINE.DIALOGUE_TAGS_IN_START, TIMELINE.DIALOGUE_TAGS_IN_END - TIMELINE.DIALOGUE_TAGS_IN_START),
  );
  const exitT = easeInOutCubic(
    progressInRange(frame, TIMELINE.TAGS_EXIT_START, TIMELINE.TAGS_EXIT_END - TIMELINE.TAGS_EXIT_START),
  );
  const scale = enterT * (1 - exitT);
  if (scale <= 0.01) {
    return null;
  }
  const [mx, my, mz] = SCENE_LAYOUT.ME_TAG_POS;
  const [gx, gy, gz] = SCENE_LAYOUT.GEMINI_TAG_POS;

  return (
    <group>
      <mesh position={[mx, my, mz]} rotation={[-0.22, 0.22, 0]} scale={[scale, scale, 1]} castShadow>
        <planeGeometry args={[1.25, 0.82]} />
        <meshStandardMaterial map={meTex} roughness={0.85} />
      </mesh>
      <mesh position={[gx, gy, gz]} rotation={[-0.22, -0.22, 0]} scale={[scale, scale, 1]} castShadow>
        <planeGeometry args={[1.25, 0.82]} />
        <meshStandardMaterial map={geminiTex} roughness={0.85} />
      </mesh>
    </group>
  );
};

const ColoredPaperLayers: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  const mergeT = easeInOutCubic(
    progressInRange(frame, TIMELINE.BUBBLES_MERGE_START, TIMELINE.BUBBLES_MERGE_END - TIMELINE.BUBBLES_MERGE_START),
  );
  if (mergeT <= 0.1 || frame >= TIMELINE.COVER_CLOSE_END) {
    return null;
  }
  return (
    <group position={[0, 0.045, 1.58]}>
      {CONSTRAINTS.map((item, idx): React.ReactElement => {
        const layerT = easeOutBack(progressInRange(frame, TIMELINE.BUBBLES_MERGE_START + idx * 4, 16));
        return (
          <mesh
            key={item.id}
            position={[0, idx * LAYER_SPACING, idx * 0.05]}
            rotation={[-Math.PI / 2, 0, 0]}
            scale={[layerT, layerT, 1]}
          >
            <planeGeometry args={[SCENE_LAYOUT.PAGE_WIDTH - idx * 0.06, SCENE_LAYOUT.PAGE_HALF_DEPTH - 0.1]} />
            <meshStandardMaterial color={item.color} roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

/**
 * Renders Act 2 dialogue tags ("我" and "✦Gemini"), 5 animated bubbles, and merging paper layers.
 */
export const DialogueStage: React.FC = (): React.ReactElement | null => {
  const frame = useCurrentFrame();
  if (frame < TIMELINE.DIALOGUE_TAGS_IN_START || frame > TIMELINE.TAGS_EXIT_END + 4) {
    return null;
  }
  return (
    <group>
      <ActorCards frame={frame} />
      {CONSTRAINTS.map((spec, idx): React.ReactElement => (
        <SingleBubble key={spec.id} spec={spec} index={idx} frame={frame} />
      ))}
      <ColoredPaperLayers frame={frame} />
    </group>
  );
};

import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { STORYBOARD_SHOTS } from '../../constants/copy';
import { SCENE_LAYOUT } from '../../constants/layout';
import { TIMELINE } from '../../constants/timeline';
import {
  createStoryboardPanelTexture,
  createStyleLabelTexture,
  type PanelVisualStage,
} from '../../textures/storyboard-textures';
import { easeOutBack, lerp, popUpProgress, progressInRange } from '../../utils/animation';

const PANEL_START_FRAMES: readonly number[] = [
  TIMELINE.FILMSTRIP_PANEL_1,
  TIMELINE.FILMSTRIP_PANEL_2,
  TIMELINE.FILMSTRIP_PANEL_3,
  TIMELINE.FILMSTRIP_PANEL_4,
];
const ERA_START_FRAMES: readonly number[] = [
  TIMELINE.ERA_1_FRAME,
  TIMELINE.ERA_2_FRAME,
  TIMELINE.ERA_3_FRAME,
  TIMELINE.ERA_4_FRAME,
];
const STYLE_START_FRAMES: readonly number[] = [
  TIMELINE.STYLE_1_FRAME,
  TIMELINE.STYLE_2_FRAME,
  TIMELINE.STYLE_3_FRAME,
  TIMELINE.STYLE_4_FRAME,
];

function resolveStage(frame: number, index: number): PanelVisualStage {
  if (frame >= (STYLE_START_FRAMES[index] ?? TIMELINE.STYLE_1_FRAME)) {
    return 'styled';
  }
  if (frame >= (ERA_START_FRAMES[index] ?? TIMELINE.ERA_1_FRAME)) {
    return 'sketch';
  }
  return 'blank';
}

function computeBurstMultiplier(frame: number): number {
  if (frame < TIMELINE.ACT9_RESET_START) {
    return 1;
  }
  if (frame < TIMELINE.GRAND_BURST_FRAME) {
    return 1 - progressInRange(frame, TIMELINE.ACT9_RESET_START, 12);
  }
  return Math.min(1, easeOutBack(progressInRange(frame, TIMELINE.GRAND_BURST_FRAME, 22)));
}

function usePanelTexture(index: number, stage: PanelVisualStage): CanvasTexture {
  const blankTex = useMemo((): CanvasTexture => createStoryboardPanelTexture(index, 'blank'), [index]);
  const sketchTex = useMemo((): CanvasTexture => createStoryboardPanelTexture(index, 'sketch'), [index]);
  const styledTex = useMemo((): CanvasTexture => createStoryboardPanelTexture(index, 'styled'), [index]);
  if (stage === 'styled') {
    return styledTex;
  }
  return stage === 'sketch' ? sketchTex : blankTex;
}

const StyleLabelBadge: React.FC<{ readonly label: string; readonly scale: number }> = ({
  label,
  scale,
}): React.ReactElement | null => {
  const labelTex = useMemo((): CanvasTexture => createStyleLabelTexture(label), [label]);
  if (scale <= 0.02) {
    return null;
  }
  const s = Math.min(scale, 1.05);
  return (
    <mesh position={[0, SCENE_LAYOUT.PANEL_HEIGHT + 0.13, 0.01]} scale={[s, s, 1]} castShadow>
      <planeGeometry args={[SCENE_LAYOUT.STYLE_LABEL_WIDTH, SCENE_LAYOUT.STYLE_LABEL_HEIGHT]} />
      <meshStandardMaterial map={labelTex} roughness={0.78} />
    </mesh>
  );
};

interface AccordionPanelProps {
  readonly index: number;
  readonly frame: number;
  readonly foldMultiplier: number;
}

const AccordionPanel: React.FC<AccordionPanelProps> = ({
  index,
  frame,
  foldMultiplier,
}): React.ReactElement | null => {
  const shot = STORYBOARD_SHOTS[index];
  const activeTex = usePanelTexture(index, resolveStage(frame, index));
  const pop = popUpProgress(frame, PANEL_START_FRAMES[index] ?? TIMELINE.FILMSTRIP_PANEL_1, TIMELINE.FILMSTRIP_OPEN_DURATION);
  if (pop.progress <= 0.01 || foldMultiplier <= 0.01) {
    return null;
  }
  const yaw = (index % 2 === 0 ? 1 : -1) * SCENE_LAYOUT.PANEL_FOLD_ANGLE;
  const xPos = (index - 1.5) * (SCENE_LAYOUT.PANEL_WIDTH * 0.96);
  const zOffset = index % 2 === 0 ? 0.08 : -0.06;
  const rotX = lerp(Math.PI / 2, 0, Math.min(pop.progress, 1) * foldMultiplier);
  const stylePop = popUpProgress(frame, STYLE_START_FRAMES[index] ?? TIMELINE.STYLE_1_FRAME, TIMELINE.STYLE_TRANSITION_DURATION);

  return (
    <group position={[xPos, 0.05, SCENE_LAYOUT.FILMSTRIP_Z + zOffset]} rotation={[rotX, yaw, 0]}>
      <mesh position={[0, SCENE_LAYOUT.PANEL_HEIGHT / 2, 0]} castShadow receiveShadow>
        <planeGeometry args={[SCENE_LAYOUT.PANEL_WIDTH, SCENE_LAYOUT.PANEL_HEIGHT]} />
        <meshStandardMaterial map={activeTex} roughness={0.88} />
      </mesh>
      <StyleLabelBadge label={shot?.styleLabel ?? ''} scale={stylePop.progress} />
    </group>
  );
};

/**
 * Renders the 4-panel zigzag accordion filmstrip across Acts 4-6 and the Act 9 finale.
 */
export const AccordionFilmstrip: React.FC = (): React.ReactElement => {
  const frame = useCurrentFrame();
  const foldMultiplier = computeBurstMultiplier(frame);

  return (
    <group>
      {STORYBOARD_SHOTS.map((shot, idx): React.ReactElement => (
        <AccordionPanel key={shot.id} index={idx} frame={frame} foldMultiplier={foldMultiplier} />
      ))}
    </group>
  );
};

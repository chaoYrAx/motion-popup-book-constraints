import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { CONSTRAINTS } from '../../constants/copy';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { TIMELINE } from '../../constants/timeline';
import { createBookCoverTexture, createInnerPageTexture } from '../../textures/book-cover-textures';
import { easeInOutCubic, easeOutBack, lerp, progressInRange } from '../../utils/animation';

const TAB_Y_OFFSET = 0.02;
const TAB_X_SPACING = 1.24;

/**
 * Computes the cover hinge angle (0 = closed, -pi = flat open, -pi*0.505 = upright diorama).
 */
export function computeBookHingeAngle(frame: number): number {
  const { BOOK_FLAT_ANGLE, BOOK_OPEN_ANGLE } = SCENE_LAYOUT;
  if (frame < TIMELINE.COVER_CLOSE_START) {
    return BOOK_FLAT_ANGLE;
  }
  if (frame < TIMELINE.BOOK_OPEN_START) {
    const closeT = easeInOutCubic(
      progressInRange(frame, TIMELINE.COVER_CLOSE_START, TIMELINE.COVER_CLOSE_END - TIMELINE.COVER_CLOSE_START),
    );
    return lerp(BOOK_FLAT_ANGLE, 0, closeT);
  }
  if (frame < TIMELINE.ACT9_RESET_START) {
    const openT = easeOutBack(
      progressInRange(frame, TIMELINE.BOOK_OPEN_START, TIMELINE.BOOK_OPEN_END - TIMELINE.BOOK_OPEN_START),
    );
    return lerp(0, BOOK_OPEN_ANGLE, Math.min(openT, 1.06));
  }
  if (frame < TIMELINE.GRAND_BURST_FRAME) {
    const recloseT = easeInOutCubic(
      progressInRange(frame, TIMELINE.ACT9_RESET_START, TIMELINE.ACT9_BOOK_CLOSE_END - TIMELINE.ACT9_RESET_START),
    );
    return lerp(BOOK_OPEN_ANGLE, 0, recloseT);
  }
  const burstT = easeOutBack(
    progressInRange(frame, TIMELINE.GRAND_BURST_FRAME, TIMELINE.GRAND_BURST_END - TIMELINE.GRAND_BURST_FRAME),
  );
  return lerp(0, BOOK_OPEN_ANGLE, Math.min(burstT, 1.08));
}

/**
 * Computes the Z position of the entire book group so closed and open states stay framed.
 */
export function computeBookGroupZ(frame: number): number {
  const { BOOK_CLOSED_Z, BOOK_OPEN_Z } = SCENE_LAYOUT;
  if (frame < TIMELINE.COVER_CLOSE_START) {
    return 0;
  }
  if (frame < TIMELINE.BOOK_OPEN_START) {
    const t = easeInOutCubic(
      progressInRange(frame, TIMELINE.COVER_CLOSE_START, TIMELINE.COVER_CLOSE_END - TIMELINE.COVER_CLOSE_START),
    );
    return lerp(0, BOOK_CLOSED_Z, t);
  }
  if (frame < TIMELINE.ACT9_RESET_START) {
    const t = easeInOutCubic(
      progressInRange(frame, TIMELINE.BOOK_OPEN_START, TIMELINE.BOOK_OPEN_END - TIMELINE.BOOK_OPEN_START),
    );
    return lerp(BOOK_CLOSED_Z, BOOK_OPEN_Z, t);
  }
  if (frame < TIMELINE.GRAND_BURST_FRAME) {
    const t = easeInOutCubic(
      progressInRange(frame, TIMELINE.ACT9_RESET_START, TIMELINE.ACT9_BOOK_CLOSE_END - TIMELINE.ACT9_RESET_START),
    );
    return lerp(BOOK_OPEN_Z, BOOK_CLOSED_Z, t);
  }
  const burstT = easeOutBack(
    progressInRange(frame, TIMELINE.GRAND_BURST_FRAME, TIMELINE.GRAND_BURST_END - TIMELINE.GRAND_BURST_FRAME),
  );
  return lerp(BOOK_CLOSED_Z, BOOK_OPEN_Z, Math.min(burstT, 1.02));
}

const BookTabs: React.FC<{ readonly frame: number }> = ({ frame }): React.ReactElement | null => {
  const showT = easeOutBack(progressInRange(frame, TIMELINE.BUBBLES_MERGE_START + 10, 18));
  if (showT <= 0) {
    return null;
  }
  return (
    <group position={[0, TAB_Y_OFFSET, SCENE_LAYOUT.BOOK_HALF_DEPTH + 0.08]}>
      {CONSTRAINTS.map((item, idx): React.ReactElement => (
        <mesh key={item.id} position={[(idx - 2) * TAB_X_SPACING, 0, 0]} scale={[showT, 1, showT]} castShadow>
          <boxGeometry args={[SCENE_LAYOUT.TAB_WIDTH, 0.025, SCENE_LAYOUT.TAB_DEPTH]} />
          <meshStandardMaterial color={item.color} roughness={0.75} />
        </mesh>
      ))}
    </group>
  );
};

const BookCoverHinge: React.FC<{
  readonly hingeAngle: number;
  readonly coverTex: CanvasTexture;
  readonly innerTex: CanvasTexture;
}> = ({ hingeAngle, coverTex, innerTex }): React.ReactElement => {
  const { BOOK_WIDTH, BOOK_HALF_DEPTH, BOOK_THICKNESS, PAGE_WIDTH, PAGE_HALF_DEPTH } = SCENE_LAYOUT;
  return (
    <group position={[0, BOOK_THICKNESS + 0.005, 0]} rotation={[hingeAngle, 0, 0]}>
      <mesh position={[0, BOOK_THICKNESS / 2, BOOK_HALF_DEPTH / 2]} castShadow receiveShadow>
        <boxGeometry args={[BOOK_WIDTH, BOOK_THICKNESS, BOOK_HALF_DEPTH]} />
        <meshStandardMaterial attach="material-0" color={PALETTE.BOOK_COVER_EDGE} roughness={0.85} />
        <meshStandardMaterial attach="material-1" color={PALETTE.BOOK_COVER_EDGE} roughness={0.85} />
        <meshStandardMaterial attach="material-2" map={coverTex} roughness={0.78} />
        <meshStandardMaterial attach="material-3" color={PALETTE.BOOK_COVER_EDGE} roughness={0.85} />
        <meshStandardMaterial attach="material-4" color={PALETTE.BOOK_COVER_EDGE} roughness={0.85} />
        <meshStandardMaterial attach="material-5" color={PALETTE.BOOK_COVER_EDGE} roughness={0.85} />
      </mesh>
      <mesh position={[0, -0.004, BOOK_HALF_DEPTH / 2]} rotation={[Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PAGE_WIDTH, PAGE_HALF_DEPTH]} />
        <meshStandardMaterial map={innerTex} roughness={0.92} />
      </mesh>
    </group>
  );
};

/**
 * Renders the hardcover popup book base, inner cream page, animated hinged cover, and 5 front tabs.
 */
export const PopupBookBase: React.FC<{ readonly children?: React.ReactNode }> = ({
  children,
}): React.ReactElement => {
  const frame = useCurrentFrame();
  const coverTex = useMemo((): CanvasTexture => createBookCoverTexture(), []);
  const innerTex = useMemo((): CanvasTexture => createInnerPageTexture(), []);
  const { BOOK_WIDTH, BOOK_HALF_DEPTH, BOOK_THICKNESS, PAGE_WIDTH, PAGE_HALF_DEPTH } = SCENE_LAYOUT;

  return (
    <group position={[0, 0.02, computeBookGroupZ(frame)]}>
      <mesh position={[0, 0, BOOK_HALF_DEPTH / 2]} castShadow receiveShadow>
        <boxGeometry args={[BOOK_WIDTH, BOOK_THICKNESS, BOOK_HALF_DEPTH]} />
        <meshStandardMaterial color={PALETTE.BOOK_COVER_NAVY} roughness={0.85} />
      </mesh>
      <mesh position={[0, BOOK_THICKNESS / 2 + 0.004, BOOK_HALF_DEPTH / 2]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[PAGE_WIDTH, PAGE_HALF_DEPTH]} />
        <meshStandardMaterial map={innerTex} roughness={0.92} />
      </mesh>
      <BookCoverHinge hingeAngle={computeBookHingeAngle(frame)} coverTex={coverTex} innerTex={innerTex} />
      <BookTabs frame={frame} />
      {children}
    </group>
  );
};

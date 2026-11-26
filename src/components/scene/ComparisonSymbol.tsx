import React from 'react';
import { useCurrentFrame } from 'remotion';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { TIMELINE } from '../../constants/timeline';
import { easeOutBack, progressInRange } from '../../utils/animation';

/**
 * Renders the raised 3D orange-red "≠" symbol between OMNI and the popup book in Act 8.
 */
export const ComparisonSymbol: React.FC = (): React.ReactElement | null => {
  const frame = useCurrentFrame();
  if (frame < TIMELINE.NOT_EQUAL_START || frame > TIMELINE.ACT9_RESET_START + 12) {
    return null;
  }
  const enterT = easeOutBack(
    progressInRange(frame, TIMELINE.NOT_EQUAL_START, TIMELINE.NOT_EQUAL_END - TIMELINE.NOT_EQUAL_START),
  );
  const exitT = progressInRange(frame, TIMELINE.ACT9_RESET_START, 10);
  const scale = enterT * (1 - exitT);
  if (scale <= 0.02) {
    return null;
  }

  return (
    <group position={SCENE_LAYOUT.NOT_EQUAL_POS} scale={[scale, scale, scale]}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <boxGeometry args={[0.78, 0.14, 0.08]} />
        <meshStandardMaterial color={PALETTE.COMPARISON_ORANGE} roughness={0.65} />
      </mesh>
      <mesh position={[0, -0.14, 0]} castShadow>
        <boxGeometry args={[0.78, 0.14, 0.08]} />
        <meshStandardMaterial color={PALETTE.COMPARISON_ORANGE} roughness={0.65} />
      </mesh>
      <mesh rotation={[0, 0, -0.45]} castShadow>
        <boxGeometry args={[0.14, 0.88, 0.09]} />
        <meshStandardMaterial color={PALETTE.COMPARISON_ORANGE} roughness={0.65} />
      </mesh>
    </group>
  );
};

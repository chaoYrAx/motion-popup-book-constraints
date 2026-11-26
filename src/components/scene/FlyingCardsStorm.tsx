import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { useCurrentFrame } from 'remotion';
import { SCENE_LAYOUT, type Vec3 } from '../../constants/layout';
import { MOTION_DURATIONS, TIMELINE } from '../../constants/timeline';
import { FLYING_CARDS_COUNT } from '../../constants/video-config';
import { createPlainOutputCardTexture } from '../../textures/omni-textures';
import { easeOutCubic, lerp, progressInRange } from '../../utils/animation';
import { type FlyingCardSpec, generateFlyingCards } from '../../utils/seeded-random';

const CARD_W = 1.48;
const CARD_H = 1.02;

function computeCardTransform(
  spec: FlyingCardSpec,
  frame: number,
): { readonly pos: Vec3; readonly rot: Vec3 } | null {
  if (frame < spec.launchFrame) {
    return null;
  }
  const [ox, , oz] = SCENE_LAYOUT.OMNI_POS;
  const startPos: Vec3 = [ox + 0.6, 0.52, oz + 0.65];
  const flyT = easeOutCubic(progressInRange(frame, spec.launchFrame, MOTION_DURATIONS.CARD_FLIGHT_FRAMES));

  let px = lerp(startPos[0], spec.landPos[0], flyT);
  let py = lerp(startPos[1], spec.landPos[1], flyT) + Math.sin(flyT * Math.PI) * spec.arcHeight;
  let pz = lerp(startPos[2], spec.landPos[2], flyT);
  let yaw = spec.landYaw * flyT;
  let pitch = -Math.PI / 2 + (1 - flyT) * Math.PI * spec.spinTurns;

  if (frame >= TIMELINE.GRAND_BURST_FRAME && spec.isCoveringBook) {
    const burstT = easeOutCubic(
      progressInRange(frame, TIMELINE.GRAND_BURST_FRAME, MOTION_DURATIONS.SCATTER_BURST_FRAMES),
    );
    px = lerp(spec.landPos[0], spec.scatterTarget[0], burstT);
    py = lerp(spec.landPos[1], spec.scatterTarget[1], burstT) + Math.sin(burstT * Math.PI) * spec.scatterLift;
    pz = lerp(spec.landPos[2], spec.scatterTarget[2], burstT);
    yaw = lerp(spec.landYaw, spec.scatterYaw, burstT);
    pitch = -Math.PI / 2 + (1 - burstT) * Math.PI * 1.4;
  }
  return { pos: [px, py, pz], rot: [pitch, 0, yaw] };
}

/**
 * Renders the 50 deterministic plain output cards that flood the book and explode outward in Act 9.
 */
export const FlyingCardsStorm: React.FC = (): React.ReactElement | null => {
  const frame = useCurrentFrame();
  const cardTex = useMemo((): CanvasTexture => createPlainOutputCardTexture(false), []);
  const specs = useMemo((): readonly FlyingCardSpec[] => generateFlyingCards(FLYING_CARDS_COUNT), []);

  if (frame < TIMELINE.CARDS_FLOOD_START) {
    return null;
  }

  return (
    <group>
      {specs.map((spec): React.ReactElement | null => {
        const tf = computeCardTransform(spec, frame);
        if (!tf) {
          return null;
        }
        return (
          <mesh key={spec.index} position={tf.pos} rotation={tf.rot} castShadow receiveShadow>
            <planeGeometry args={[CARD_W, CARD_H]} />
            <meshStandardMaterial map={cardTex} side={2} roughness={0.9} />
          </mesh>
        );
      })}
    </group>
  );
};

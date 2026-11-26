import React, { useMemo } from 'react';
import type { CanvasTexture } from 'three';
import { SCENE_LAYOUT } from '../../constants/layout';
import { PALETTE } from '../../constants/palette';
import { createDeskTexture } from '../../textures/desk-texture';

const DESK_ROUGHNESS = 0.86;
const DESK_METALNESS = 0.04;
const KEY_LIGHT_POS: [number, number, number] = [-5.8, 9.6, 6.5];
const FILL_LIGHT_POS: [number, number, number] = [6.8, 6.2, 5.8];
const AMBIENT_INTENSITY = 0.45;
const KEY_LIGHT_INTENSITY = 2.05;
const FILL_LIGHT_INTENSITY = 0.58;
const SHADOW_CAMERA_EXTENT = 14;

const StudioLights: React.FC = (): React.ReactElement => (
  <group>
    <ambientLight intensity={AMBIENT_INTENSITY} color={PALETTE.DESK_AMBIENT_WARM} />
    <directionalLight
      position={KEY_LIGHT_POS}
      intensity={KEY_LIGHT_INTENSITY}
      color={PALETTE.DESK_LIGHT_WARM}
      castShadow
      shadow-mapSize-width={2048}
      shadow-mapSize-height={2048}
      shadow-camera-left={-SHADOW_CAMERA_EXTENT}
      shadow-camera-right={SHADOW_CAMERA_EXTENT}
      shadow-camera-top={SHADOW_CAMERA_EXTENT}
      shadow-camera-bottom={-SHADOW_CAMERA_EXTENT}
      shadow-bias={-0.0005}
    />
    <directionalLight position={FILL_LIGHT_POS} intensity={FILL_LIGHT_INTENSITY} color={PALETTE.DESK_LIGHT_WARM} />
  </group>
);

/**
 * Renders the warm wooden tabletop surface and studio three-point lighting.
 */
export const WoodDesk: React.FC = (): React.ReactElement => {
  const deskTexture = useMemo((): CanvasTexture => createDeskTexture(), []);

  return (
    <group>
      <color attach="background" args={[PALETTE.BG_DARK]} />
      <fog attach="fog" args={[PALETTE.BG_DARK, 18, 52]} />
      <StudioLights />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SCENE_LAYOUT.DESK_Y, 0]} receiveShadow>
        <planeGeometry args={[SCENE_LAYOUT.DESK_WIDTH, SCENE_LAYOUT.DESK_DEPTH]} />
        <meshStandardMaterial map={deskTexture} roughness={DESK_ROUGHNESS} metalness={DESK_METALNESS} />
      </mesh>
    </group>
  );
};

import React from 'react';
import { useThree } from '@react-three/fiber';
import { useCurrentFrame } from 'remotion';
import { CAMERA_KEYFRAMES } from '../../constants/layout';
import { interpolateCamera } from '../../utils/animation';

/**
 * Synchronizes the Three.js perspective camera deterministically with Remotion's current frame.
 */
export const CameraRig: React.FC = (): React.ReactElement | null => {
  const frame = useCurrentFrame();
  const { camera } = useThree();
  const { position, lookAt } = interpolateCamera(frame, CAMERA_KEYFRAMES);

  camera.position.set(position[0], position[1], position[2]);
  camera.lookAt(lookAt[0], lookAt[1], lookAt[2]);
  camera.updateProjectionMatrix();

  return null;
};

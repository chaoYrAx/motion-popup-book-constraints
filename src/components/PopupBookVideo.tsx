import React from 'react';
import { AbsoluteFill, Audio, staticFile } from 'remotion';
import { ThreeCanvas } from '@remotion/three';
import { PALETTE } from '../constants/palette';
import { CAMERA_FOV, CAMERA_NEAR, CAMERA_FAR, VIDEO_HEIGHT, VIDEO_WIDTH } from '../constants/video-config';
import { useFontsReady } from '../utils/font-loader';
import { DioramaScene } from './scene/DioramaScene';
import { SubtitleBanner } from './SubtitleBanner';

const VIGNETTE_BACKGROUND =
  'radial-gradient(ellipse at center, rgba(0,0,0,0) 54%, rgba(12,6,1,0.68) 100%)';

/**
 * Main Remotion composition combining the 3D diorama canvas, soundtrack, warm vignette, and subtitles.
 */
export const PopupBookVideo: React.FC = (): React.ReactElement => {
  const isFontsReady = useFontsReady();

  return (
    <AbsoluteFill style={{ backgroundColor: PALETTE.BG_DARK }}>
      <Audio src={staticFile('audio/soundtrack.mp3')} />
      {isFontsReady ? (
        <ThreeCanvas
          width={VIDEO_WIDTH}
          height={VIDEO_HEIGHT}
          shadows
          dpr={[1, 1.5]}
          camera={{ fov: CAMERA_FOV, near: CAMERA_NEAR, far: CAMERA_FAR }}
        >
          <DioramaScene />
        </ThreeCanvas>
      ) : null}
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background: VIGNETTE_BACKGROUND,
        }}
      />
      <SubtitleBanner />
    </AbsoluteFill>
  );
};

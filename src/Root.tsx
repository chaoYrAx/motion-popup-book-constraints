import React from 'react';
import { Composition } from 'remotion';
import {
  COMPOSITION_ID,
  TOTAL_FRAMES,
  VIDEO_FPS,
  VIDEO_HEIGHT,
  VIDEO_WIDTH,
} from './constants/video-config';
import { PopupBookVideo } from './components/PopupBookVideo';

/**
 * Registers the PopupBookConstraints Remotion composition.
 */
export const RemotionRoot: React.FC = (): React.ReactElement => {
  return (
    <Composition
      id={COMPOSITION_ID}
      component={PopupBookVideo}
      durationInFrames={TOTAL_FRAMES}
      fps={VIDEO_FPS}
      width={VIDEO_WIDTH}
      height={VIDEO_HEIGHT}
    />
  );
};

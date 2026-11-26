import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FONT_FAMILIES } from '../constants/copy';
import { PALETTE } from '../constants/palette';
import { MOTION_DURATIONS, SUBTITLES, type SubtitleSegment } from '../constants/timeline';
import { clamp } from '../utils/animation';

const SUBTITLE_BOTTOM_PX = 54;
const SUBTITLE_FONT_SIZE_PX = 38;
const SUBTITLE_PAD_Y_PX = 12;
const SUBTITLE_PAD_X_PX = 34;
const SUBTITLE_CLIP_POLYGON = 'polygon(1% 4%, 99% 0%, 98% 96%, 0% 98%)';

const STRIP_STYLE: React.CSSProperties = {
  backgroundColor: PALETTE.SUBTITLE_PAPER,
  color: PALETTE.SUBTITLE_TEXT,
  fontFamily: FONT_FAMILIES.SERIF_CJK,
  fontWeight: 700,
  fontSize: SUBTITLE_FONT_SIZE_PX,
  lineHeight: 1.35,
  padding: `${SUBTITLE_PAD_Y_PX}px ${SUBTITLE_PAD_X_PX}px`,
  clipPath: SUBTITLE_CLIP_POLYGON,
  boxShadow: '0 8px 22px rgba(0, 0, 0, 0.55)',
  letterSpacing: '0.03em',
};

function findActiveSubtitle(frame: number): SubtitleSegment | undefined {
  return SUBTITLES.find(
    (seg): boolean => frame >= seg.startFrame && frame <= seg.endFrame,
  );
}

function computeSubtitleOpacity(frame: number, seg: SubtitleSegment): number {
  const fade = MOTION_DURATIONS.SUBTITLE_FADE_FRAMES;
  const inOpacity = clamp((frame - seg.startFrame + 1) / fade, 0, 1);
  const outOpacity = clamp((seg.endFrame - frame + 1) / fade, 0, 1);
  return Math.min(inOpacity, outOpacity);
}

/**
 * Renders the bottom torn-paper subtitle strip synced to the 16-segment timeline.
 */
export const SubtitleBanner: React.FC = (): React.ReactElement | null => {
  const frame = useCurrentFrame();
  const active = findActiveSubtitle(frame);
  if (!active) {
    return null;
  }
  const containerStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: SUBTITLE_BOTTOM_PX,
    display: 'flex',
    justifyContent: 'center',
    pointerEvents: 'none',
    opacity: computeSubtitleOpacity(frame, active),
  };

  return (
    <div style={containerStyle}>
      <div style={STRIP_STYLE}>{active.text}</div>
    </div>
  );
};

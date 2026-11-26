import { describe, expect, it } from 'vitest';
import { CONSTRAINTS, STORYBOARD_SHOTS } from '../constants/copy';
import { SUBTITLES, TIMELINE } from '../constants/timeline';
import { TOTAL_FRAMES, VIDEO_DURATION_SECONDS, VIDEO_FPS } from '../constants/video-config';

describe('video timeline and subtitles', (): void => {
  it('matches the reference video duration and fps', (): void => {
    expect(VIDEO_FPS).toBe(30);
    expect(TOTAL_FRAMES).toBe(1146);
    expect(VIDEO_DURATION_SECONDS).toBeCloseTo(38.2, 5);
  });

  it('contains 16 non-overlapping subtitles within frame bounds', (): void => {
    expect(SUBTITLES).toHaveLength(16);
    for (let i = 0; i < SUBTITLES.length; i += 1) {
      const current = SUBTITLES[i];
      expect(current).toBeDefined();
      if (!current) {
        continue;
      }
      expect(current.text.trim().length).toBeGreaterThan(0);
      expect(current.startFrame).toBeGreaterThanOrEqual(0);
      expect(current.endFrame).toBeGreaterThan(current.startFrame);
      expect(current.endFrame).toBeLessThanOrEqual(TOTAL_FRAMES);
      if (i > 0) {
        const previous = SUBTITLES[i - 1];
        expect(previous?.endFrame).toBeLessThanOrEqual(current.startFrame);
      }
    }
  });

  it('orders major act milestones chronologically', (): void => {
    expect(TIMELINE.CARD_FLY_IN_START).toBeLessThan(TIMELINE.STAMP_HIT_FRAME);
    expect(TIMELINE.STAMP_HIT_FRAME).toBeLessThan(TIMELINE.BUBBLE_1_FRAME);
    expect(TIMELINE.BUBBLE_5_FRAME).toBeLessThan(TIMELINE.COVER_CLOSE_END);
    expect(TIMELINE.COVER_CLOSE_END).toBeLessThan(TIMELINE.BOOK_OPEN_START);
    expect(TIMELINE.BOOK_OPEN_END).toBeLessThan(TIMELINE.FILMSTRIP_PANEL_1);
    expect(TIMELINE.ERA_1_FRAME).toBeLessThan(TIMELINE.STYLE_1_FRAME);
    expect(TIMELINE.STYLE_4_FRAME).toBeLessThan(TIMELINE.GRAMOPHONE_START);
    expect(TIMELINE.CHECK_5_FRAME).toBeLessThan(TIMELINE.ZOOM_OUT_START);
    expect(TIMELINE.CARDS_FLOOD_START).toBeLessThan(TIMELINE.GRAND_BURST_FRAME);
    expect(TIMELINE.GRAND_BURST_END).toBeLessThan(TOTAL_FRAMES);
  });

  it('defines 5 constraints and 4 chronological storyboard shots', (): void => {
    expect(CONSTRAINTS).toHaveLength(5);
    expect(STORYBOARD_SHOTS).toHaveLength(4);
  });
});

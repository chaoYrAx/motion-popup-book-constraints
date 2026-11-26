/**
 * Subtitle entry with exact frame window and displayed Chinese text.
 */
export interface SubtitleSegment {
  readonly startFrame: number;
  readonly endFrame: number;
  readonly text: string;
}

/**
 * Master animation timeline constants (in frames at 30fps, total 1146 frames).
 */
export const TIMELINE = {
  // Act 1: OMNI machine & single-sentence rejection
  CARD_HOLD_END: 18,
  CARD_FLY_IN_START: 18,
  CARD_FLY_IN_END: 42,
  OMNI_CRANK_START: 40,
  OMNI_CRANK_END: 62,
  OUTPUT_CARD_START: 46,
  OUTPUT_CARD_END: 64,
  STAMP_DROP_START: 60,
  STAMP_HIT_FRAME: 68,
  STAMP_LIFT_END: 84,
  PAN_TO_BOOK_START: 95,
  PAN_TO_BOOK_END: 120,

  // Act 2: Dialogue bubbles & book creation
  DIALOGUE_TAGS_IN_START: 112,
  DIALOGUE_TAGS_IN_END: 124,
  BUBBLE_1_FRAME: 126,
  BUBBLE_2_FRAME: 140,
  BUBBLE_3_FRAME: 154,
  BUBBLE_4_FRAME: 168,
  BUBBLE_5_FRAME: 180,
  BUBBLES_MERGE_START: 192,
  BUBBLES_MERGE_END: 218,
  COVER_CLOSE_START: 218,
  COVER_CLOSE_END: 242,
  TAGS_EXIT_START: 242,
  TAGS_EXIT_END: 258,

  // Act 3: Open popup book & world backdrop
  BOOK_OPEN_START: 272,
  BOOK_OPEN_END: 298,
  CONSTRAINT_1_FRAME: 296,
  CONSTRAINT_2_FRAME: 306,
  CONSTRAINT_3_FRAME: 316,
  CONSTRAINT_4_FRAME: 326,
  CONSTRAINT_5_FRAME: 336,
  WORLD_BACKDROP_START: 348,
  WORLD_BACKDROP_END: 366,
  WAVE_POP_START: 362,
  WAVE_POP_END: 374,
  SAND_POP_START: 368,
  SAND_POP_END: 380,
  LIGHTHOUSE_BEAM_START: 368,
  GIRL_POP_START: 370,
  GIRL_POP_END: 382,

  // Act 4: Time span accordion filmstrip
  GIRL_SLIDE_START: 424,
  GIRL_SLIDE_END: 446,
  FILMSTRIP_PANEL_1: 432,
  FILMSTRIP_PANEL_2: 442,
  FILMSTRIP_PANEL_3: 452,
  FILMSTRIP_PANEL_4: 462,
  FILMSTRIP_OPEN_DURATION: 14,

  // Act 5: Era backgrounds & props
  ERA_1_FRAME: 488,
  ERA_2_FRAME: 510,
  ERA_3_FRAME: 532,
  ERA_4_FRAME: 554,
  ERA_PROP_DURATION: 16,

  // Act 6: Visual style switches & top labels
  STYLE_1_FRAME: 584,
  STYLE_2_FRAME: 600,
  STYLE_3_FRAME: 616,
  STYLE_4_FRAME: 632,
  STYLE_TRANSITION_DURATION: 12,

  // Act 7: Rhythm, sound & checkmarks
  GRAMOPHONE_START: 676,
  GRAMOPHONE_END: 696,
  PLAY_TRIANGLE_START: 696,
  PLAY_TRIANGLE_END: 712,
  CHECK_1_FRAME: 728,
  CHECK_2_FRAME: 736,
  CHECK_3_FRAME: 744,
  CHECK_4_FRAME: 752,
  CHECK_5_FRAME: 760,
  CHECK_DURATION: 10,

  // Act 8: Zoom out comparison
  ZOOM_OUT_START: 780,
  ZOOM_OUT_END: 842,
  AVG_TAG_START: 846,
  AVG_TAG_END: 864,
  NOT_EQUAL_START: 872,
  NOT_EQUAL_END: 888,

  // Act 9: Card flood, constraint rise & grand burst
  ACT9_RESET_START: 918,
  ACT9_BOOK_CLOSE_END: 944,
  CARDS_FLOOD_START: 920,
  CARDS_FLOOD_END: 985,
  ACT9_ZOOM_IN_START: 950,
  ACT9_ZOOM_IN_END: 995,
  ACT9_CONSTRAINT_1: 995,
  ACT9_CONSTRAINT_2: 1007,
  ACT9_CONSTRAINT_3: 1019,
  ACT9_CONSTRAINT_4: 1031,
  ACT9_CONSTRAINT_5: 1043,
  GRAND_BURST_FRAME: 1060,
  GRAND_BURST_END: 1094,
} as const;

/**
 * Frame durations for subtle fades and pop-up motion curves.
 */
export const MOTION_DURATIONS = {
  SUBTITLE_FADE_FRAMES: 3,
  POP_DEFAULT_FRAMES: 14,
  BUBBLE_POP_FRAMES: 12,
  TAG_POP_FRAMES: 12,
  PROP_POP_FRAMES: 14,
  CARD_FLIGHT_FRAMES: 24,
  SCATTER_BURST_FRAMES: 28,
} as const;

/**
 * Exact 16-segment Chinese subtitle schedule aligned with the reference video.
 */
export const SUBTITLES: readonly SubtitleSegment[] = [
  { startFrame: 3, endFrame: 105, text: '我通常不会给Omni模型直接写提示词' },
  { startFrame: 117, endFrame: 189, text: '而是反复和 Gemini 对话' },
  { startFrame: 192, endFrame: 267, text: '产生一套视频生成提示词' },
  { startFrame: 270, endFrame: 339, text: '例如我会从不同的角度进行约束' },
  { startFrame: 348, endFrame: 420, text: '例如世界观和故事背景层面' },
  { startFrame: 426, endFrame: 477, text: '这条片子的时间跨度' },
  { startFrame: 486, endFrame: 570, text: '每个镜头都有哪些特殊的时代背景' },
  { startFrame: 579, endFrame: 621, text: '不同的镜头分别应用' },
  { startFrame: 627, endFrame: 663, text: '什么样的画面风格' },
  { startFrame: 672, endFrame: 723, text: '同时剪辑节奏和声音' },
  { startFrame: 729, endFrame: 774, text: '设计也会一同定义' },
  { startFrame: 786, endFrame: 852, text: '跨模态的约束往往能让AI' },
  { startFrame: 855, endFrame: 918, text: '产出不同于平均水平的内容' },
  { startFrame: 927, endFrame: 983, text: '在内容不再稀缺的今天' },
  { startFrame: 993, endFrame: 1062, text: '足够多的约束意味着独特性' },
  { startFrame: 1074, endFrame: 1143, text: '也能让一条视频脱颖而出' },
] as const;

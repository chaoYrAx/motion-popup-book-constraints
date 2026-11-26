import { PALETTE } from './palette';

/**
 * Constraint badge metadata rendered on cover tabs, bubbles, and front cards.
 */
export interface ConstraintSpec {
  readonly id: string;
  readonly label: string;
  readonly color: string;
  readonly icon: 'globe' | 'hourglass' | 'calendar' | 'brush' | 'music';
}

/**
 * Storyboard shot metadata for the 4-panel accordion filmstrip.
 */
export interface ShotSpec {
  readonly id: string;
  readonly shotLabel: string;
  readonly year: string;
  readonly styleLabel: string;
  readonly propKind: 'train' | 'rocket' | 'computer' | 'drone';
}

/**
 * Font families loaded via @fontsource packages for Canvas2D and DOM text.
 */
export const FONT_FAMILIES = {
  SERIF_CJK: '"Noto Serif SC", serif',
  HANDWRITING_CJK: '"Long Cang", cursive',
  TYPEWRITER_LATIN: '"Special Elite", monospace',
} as const;

/**
 * Text strings appearing on OMNI machine, cards, cover, and actors.
 */
export const SCENE_COPY = {
  OMNI_TITLE: 'OMNI',
  OMNI_SUBTITLE: 'AI VIDEO MODEL',
  OMNI_SLOT_LABEL: 'PROMPT IN',
  ONE_SENTENCE_LABEL: '一句话提示词',
  ONE_SENTENCE_PROMPT: '海边，女孩，电影感',
  ACTOR_ME: '我',
  ACTOR_GEMINI: 'Gemini',
  BOOK_TITLE: '视频生成提示词',
  AVG_LABEL: '• 平均水平',
  NOT_EQUAL_SIGN: '≠',
} as const;

/**
 * Five ordered constraints spanning dialogue bubbles, tabs, and stand-up cards.
 */
export const CONSTRAINTS: readonly ConstraintSpec[] = [
  {
    id: 'world',
    label: '世界观·故事',
    color: PALETTE.THEME_WORLD_GREEN,
    icon: 'globe',
  },
  {
    id: 'time',
    label: '时间跨度',
    color: PALETTE.THEME_TIME_AMBER,
    icon: 'hourglass',
  },
  {
    id: 'era',
    label: '时代背景',
    color: PALETTE.THEME_ERA_RED,
    icon: 'calendar',
  },
  {
    id: 'style',
    label: '画面风格',
    color: PALETTE.THEME_STYLE_BLUE,
    icon: 'brush',
  },
  {
    id: 'rhythm',
    label: '节奏·声音',
    color: PALETTE.THEME_RHYTHM_PURPLE,
    icon: 'music',
  },
] as const;

/**
 * Four chronological filmstrip panels with era props and visual styles.
 */
export const STORYBOARD_SHOTS: readonly ShotSpec[] = [
  { id: 'shot1', shotLabel: '镜头 1', year: '1925', styleLabel: '剪影', propKind: 'train' },
  { id: 'shot2', shotLabel: '镜头 2', year: '1965', styleLabel: '网点', propKind: 'rocket' },
  { id: 'shot3', shotLabel: '镜头 3', year: '1995', styleLabel: '像素', propKind: 'computer' },
  { id: 'shot4', shotLabel: '镜头 4', year: '2035', styleLabel: '霓虹', propKind: 'drone' },
] as const;

/**
 * Unique Chinese & Latin character set preloaded before building Canvas textures.
 */
export const ALL_FONT_GLYPHS =
  '一句话提示词海边女孩电影感我视频生成世界观故事时间跨度时代背景画面风格节奏声音镜头剪影网点像素霓虹平均水平OMNIAIVIDEOMODELPROMPTIN1925630✦Gemini≠•·';

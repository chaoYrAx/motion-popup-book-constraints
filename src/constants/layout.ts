/**
 * Tuple representing a 3D coordinate [x, y, z].
 */
export type Vec3 = [number, number, number];

/**
 * Keyframe entry controlling camera position and look-at target.
 */
export interface CameraKeyframe {
  readonly frame: number;
  readonly position: Vec3;
  readonly lookAt: Vec3;
}

/**
 * World-space anchors and physical proportions for all 3D diorama props.
 */
export const SCENE_LAYOUT = {
  DESK_WIDTH: 120,
  DESK_DEPTH: 120,
  DESK_Y: 0,

  // OMNI box dimensions & placement (left side of desk)
  OMNI_POS: [-7.6, 0, 0] as Vec3,
  OMNI_WIDTH: 2.75,
  OMNI_HEIGHT: 2.15,
  OMNI_DEPTH: 1.95,
  OMNI_CRANK_OFFSET: [1.38, 1.05, 0.12] as Vec3,
  OMNI_DIAL_OFFSET: [1.385, 1.48, 0.48] as Vec3,
  OMNI_OUTPUT_POS: [-7.6, 0.02, 1.75] as Vec3,
  OMNI_PROMPT_CARD_START: [1.48, 0.86, 1.54] as Vec3,
  OMNI_PROMPT_CARD_ROT_START: [-0.26, -0.22, -0.05] as Vec3,
  OMNI_STAMP_X: -7.6,
  OMNI_STAMP_Z: 1.72,

  // Popup book dimensions & placement (bookStageGroup local origin = spine hinge)
  BOOK_POS: [0, 0, 0] as Vec3,
  BOOK_WIDTH: 6.2,
  BOOK_HALF_DEPTH: 3.25,
  BOOK_THICKNESS: 0.07,
  BOOK_OPEN_ANGLE: -Math.PI * 0.505,
  BOOK_FLAT_ANGLE: -Math.PI,
  BOOK_CLOSED_Z: -1.62,
  BOOK_OPEN_Z: -1.85,
  PAGE_WIDTH: 5.96,
  PAGE_HALF_DEPTH: 3.05,
  TAB_COUNT: 5,
  TAB_WIDTH: 0.34,
  TAB_DEPTH: 0.24,

  // Dialogue actors flanking the open book
  ME_TAG_POS: [-3.72, 0.46, 1.55] as Vec3,
  GEMINI_TAG_POS: [3.72, 0.46, 1.55] as Vec3,

  // Stage elements inside popup book (z relative to book spine at z = 0, front edge = +3.25)
  WORLD_BACKDROP_WIDTH: 5.94,
  WORLD_BACKDROP_HEIGHT: 2.95,
  WORLD_BACKDROP_Z: 0.14,
  WAVE_STRIP_WIDTH: 5.9,
  WAVE_STRIP_HEIGHT: 0.56,
  WAVE_STRIP_Z: 0.46,
  SAND_STRIP_WIDTH: 5.9,
  SAND_STRIP_HEIGHT: 0.42,
  SAND_STRIP_Z: 0.78,
  MOON_RADIUS: 0.52,
  MOON_POS: [-0.95, 2.08, 0.22] as Vec3,

  // Accordion filmstrip (4 panels across center of stage)
  PANEL_WIDTH: 1.18,
  PANEL_HEIGHT: 1.02,
  PANEL_FOLD_ANGLE: 0.22,
  FILMSTRIP_Z: 1.32,
  STYLE_LABEL_WIDTH: 0.66,
  STYLE_LABEL_HEIGHT: 0.24,

  // Girl positions
  GIRL_WIDTH: 0.76,
  GIRL_HEIGHT: 1.22,
  GIRL_INITIAL_POS: [1.62, 0.04, 2.25] as Vec3,
  GIRL_FINAL_POS: [2.58, 0.04, 2.38] as Vec3,

  // Era props row in front of filmstrip
  ERA_PROP_Z: 2.05,
  ERA_PROP_X: [-1.72, -0.62, 0.56, 1.66] as readonly number[],

  // Gramophone & play triangle
  GRAMOPHONE_POS: [-2.45, 0.04, 2.28] as Vec3,
  PLAY_TRIANGLE_POS: [2.15, 1.46, 0.24] as Vec3,

  // 5 Constraint stand-up cards along front edge of book (in bookStageGroup local z)
  CONSTRAINT_CARD_WIDTH: 1.04,
  CONSTRAINT_CARD_HEIGHT: 0.54,
  CONSTRAINT_CARD_Z: 3.48,
  CONSTRAINT_CARD_X: [-2.48, -1.24, 0, 1.24, 2.48] as readonly number[],
  CONSTRAINT_CARD_YAW: [0.18, 0.09, 0, -0.09, -0.18] as readonly number[],

  // Comparison layout in Act 8
  AVG_TAG_POS: [-7.6, 0.58, 1.24] as Vec3,
  NOT_EQUAL_POS: [-4.4, 0.92, 0.85] as Vec3,
} as const;

/**
 * Multi-act camera choreography keyframes matching the reference shots.
 */
export const CAMERA_KEYFRAMES: readonly CameraKeyframe[] = [
  { frame: 0, position: [-5.15, 3.85, 6.25], lookAt: [-7.05, 0.88, 0.42] },
  { frame: 95, position: [-5.15, 3.85, 6.25], lookAt: [-7.05, 0.88, 0.42] },
  { frame: 120, position: [0.0, 5.7, 9.2], lookAt: [0.0, 0.45, 0.25] },
  { frame: 235, position: [0.0, 5.5, 8.8], lookAt: [0.0, 0.45, 0.1] },
  { frame: 272, position: [0.0, 5.4, 6.0], lookAt: [0.0, 0.25, 0.2] },
  { frame: 300, position: [0.0, 3.95, 7.25], lookAt: [0.0, 1.15, -0.3] },
  { frame: 484, position: [0.0, 3.85, 7.15], lookAt: [0.0, 1.15, -0.25] },
  { frame: 670, position: [0.0, 3.9, 7.2], lookAt: [0.0, 1.15, -0.25] },
  { frame: 780, position: [0.0, 3.9, 7.2], lookAt: [0.0, 1.15, -0.25] },
  { frame: 842, position: [-3.95, 5.75, 12.15], lookAt: [-3.45, 1.05, -0.15] },
  { frame: 918, position: [-3.95, 5.75, 12.15], lookAt: [-3.45, 1.05, -0.15] },
  { frame: 950, position: [-3.1, 5.4, 10.6], lookAt: [-2.6, 0.9, 0.1] },
  { frame: 995, position: [0.0, 5.1, 7.2], lookAt: [0.0, 0.5, 0.4] },
  { frame: 1058, position: [0.0, 4.9, 7.0], lookAt: [0.0, 0.55, 0.35] },
  { frame: 1094, position: [0.0, 3.95, 7.35], lookAt: [0.0, 1.12, -0.22] },
  { frame: 1146, position: [0.0, 3.88, 7.25], lookAt: [0.0, 1.15, -0.24] },
] as const;

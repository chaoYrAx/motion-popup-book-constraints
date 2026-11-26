/**
 * Video composition configuration constants matching the reference recording.
 */
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const VIDEO_FPS = 30;
export const TOTAL_FRAMES = 1146;
export const VIDEO_DURATION_SECONDS = TOTAL_FRAMES / VIDEO_FPS;
export const COMPOSITION_ID = 'PopupBookConstraints';

/**
 * Audio synthesis sample rate and channel configuration.
 */
export const AUDIO_SAMPLE_RATE = 48000;
export const AUDIO_CHANNELS = 2;
export const AUDIO_BITS_PER_SAMPLE = 16;

/**
 * Camera frustum and rendering configuration.
 */
export const CAMERA_FOV = 36;
export const CAMERA_NEAR = 0.1;
export const CAMERA_FAR = 100;
export const SHADOW_MAP_SIZE = 2048;
export const MAX_CANVAS_ANISOTROPY = 8;
export const FLYING_CARDS_COUNT = 50;
export const SEED_FLYING_CARDS = 20261126;

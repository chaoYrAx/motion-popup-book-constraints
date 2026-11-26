import { SEED_FLYING_CARDS } from '../constants/video-config';
import { TIMELINE } from '../constants/timeline';
import type { Vec3 } from '../constants/layout';

const UINT32_MOD = 4294967296;
const LCG_ADD = 0x6d2b79f5;
const SHIFT_15 = 15;
const SHIFT_7 = 7;
const SHIFT_14 = 14;
const MUL_A = 61;

const FLOOD_DURATION_FRAMES = 44;
const LAND_X_MIN = -6.4;
const LAND_X_MAX = 4.6;
const LAND_Z_MIN = -2.6;
const LAND_Z_MAX = 2.95;
const BOOK_COVER_HALF_W = 3.15;
const BOOK_COVER_HALF_D = 2.35;
const STACK_STEP_Y = 0.008;
const STACK_BASE_Y = 0.015;
const BOOK_TOP_Y = 0.11;
const ARC_HEIGHT_MIN = 1.6;
const ARC_HEIGHT_MAX = 3.4;
const SCATTER_RADIUS_MIN = 3.6;
const SCATTER_RADIUS_MAX = 6.2;

/**
 * Deterministic trajectory spec for a single plain output card in Act 9.
 */
export interface FlyingCardSpec {
  readonly index: number;
  readonly launchFrame: number;
  readonly landPos: Vec3;
  readonly landYaw: number;
  readonly arcHeight: number;
  readonly spinTurns: number;
  readonly isCoveringBook: boolean;
  readonly scatterTarget: Vec3;
  readonly scatterYaw: number;
  readonly scatterLift: number;
}

/**
 * Creates a deterministic Mulberry32 PRNG returning floats in [0, 1).
 */
export function createSeededRandom(seed: number = SEED_FLYING_CARDS): () => number {
  let state = seed >>> 0;
  return (): number => {
    state = (state + LCG_ADD) | 0;
    let t = Math.imul(state ^ (state >>> SHIFT_15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> SHIFT_7), MUL_A | t)) ^ t;
    return ((t ^ (t >>> SHIFT_14)) >>> 0) / UINT32_MOD;
  };
}

function randomBetween(rng: () => number, min: number, max: number): number {
  return min + rng() * (max - min);
}

function buildScatterTarget(landX: number, landZ: number, rng: () => number): Vec3 {
  const sideSign = landX >= 0 ? 1 : -1;
  const dist = randomBetween(rng, SCATTER_RADIUS_MIN, SCATTER_RADIUS_MAX);
  const targetX = sideSign * dist + randomBetween(rng, -0.8, 0.8);
  const targetZ = landZ * 0.75 + randomBetween(rng, -1.6, 1.5);
  return [targetX, STACK_BASE_Y + randomBetween(rng, 0.004, 0.045), targetZ];
}

function buildSingleCard(index: number, total: number, rng: () => number): FlyingCardSpec {
  const ratio = total > 1 ? index / (total - 1) : 0;
  const launchFrame = Math.round(
    TIMELINE.CARDS_FLOOD_START + ratio * FLOOD_DURATION_FRAMES,
  );
  // Bias half the cards onto the closed book cover so it gets convincingly buried.
  const isTargetBook = index % 2 === 0;
  const landX = isTargetBook
    ? randomBetween(rng, -BOOK_COVER_HALF_W * 0.9, BOOK_COVER_HALF_W * 0.9)
    : randomBetween(rng, LAND_X_MIN, LAND_X_MAX);
  const landZ = isTargetBook
    ? randomBetween(rng, -BOOK_COVER_HALF_D * 0.85, BOOK_COVER_HALF_D * 0.85)
    : randomBetween(rng, LAND_Z_MIN, LAND_Z_MAX);
  const isCoveringBook =
    Math.abs(landX) <= BOOK_COVER_HALF_W && Math.abs(landZ) <= BOOK_COVER_HALF_D;
  const landY = (isCoveringBook ? BOOK_TOP_Y : STACK_BASE_Y) + (index % 7) * STACK_STEP_Y;

  return {
    index,
    launchFrame,
    landPos: [landX, landY, landZ],
    landYaw: randomBetween(rng, -Math.PI, Math.PI),
    arcHeight: randomBetween(rng, ARC_HEIGHT_MIN, ARC_HEIGHT_MAX),
    spinTurns: randomBetween(rng, 1.0, 2.5),
    isCoveringBook,
    scatterTarget: buildScatterTarget(landX, landZ, rng),
    scatterYaw: randomBetween(rng, -Math.PI, Math.PI),
    scatterLift: randomBetween(rng, 1.6, 3.2),
  };
}

/**
 * Generates deterministic flight and scatter trajectories for all Act 9 plain cards.
 */
export function generateFlyingCards(
  count: number,
  seed: number = SEED_FLYING_CARDS,
): readonly FlyingCardSpec[] {
  const rng = createSeededRandom(seed);
  const cards: FlyingCardSpec[] = [];
  for (let i = 0; i < count; i += 1) {
    cards.push(buildSingleCard(i, count, rng));
  }
  return cards;
}

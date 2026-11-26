import { describe, expect, it } from 'vitest';
import { FLYING_CARDS_COUNT } from '../constants/video-config';
import { createSeededRandom, generateFlyingCards } from '../utils/seeded-random';

describe('seeded random and flying cards generator', (): void => {
  it('produces identical sequences for identical seeds', (): void => {
    const rngA = createSeededRandom(12345);
    const rngB = createSeededRandom(12345);
    const valuesA = Array.from({ length: 10 }, (): number => rngA());
    const valuesB = Array.from({ length: 10 }, (): number => rngB());
    expect(valuesA).toEqual(valuesB);
  });

  it('generates 50 deterministic cards with book-covering subset and finite coordinates', (): void => {
    const cardsA = generateFlyingCards(FLYING_CARDS_COUNT);
    const cardsB = generateFlyingCards(FLYING_CARDS_COUNT);

    expect(cardsA).toHaveLength(FLYING_CARDS_COUNT);
    expect(cardsA).toEqual(cardsB);

    const coveringCount = cardsA.filter((card): boolean => card.isCoveringBook).length;
    expect(coveringCount).toBeGreaterThanOrEqual(20);

    for (const card of cardsA) {
      expect(Number.isFinite(card.launchFrame)).toBe(true);
      expect(Number.isFinite(card.arcHeight)).toBe(true);
      for (const coord of [...card.landPos, ...card.scatterTarget]) {
        expect(Number.isFinite(coord)).toBe(true);
      }
    }
  });
});

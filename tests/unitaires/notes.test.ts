import { describe, expect, it } from 'vitest';
import { borner, noteSur10 } from '../../src/domaine';

describe('borner', () => {
  it('laisse passer une valeur comprise dans l’intervalle', () => {
    expect(borner(5, 1, 10)).toBe(5);
  });
  it('ramène aux bornes', () => {
    expect(borner(-3, 1, 10)).toBe(1);
    expect(borner(14, 1, 10)).toBe(10);
  });
  it('refuse un intervalle inversé', () => {
    expect(() => borner(5, 10, 1)).toThrow(RangeError);
  });
});

describe('noteSur10', () => {
  it('arrondit comme Math.round (prototypes)', () => {
    expect(noteSur10(5.5)).toBe(6);
    expect(noteSur10(5.49)).toBe(5);
    expect(noteSur10(7.5)).toBe(8);
  });
  it('borne entre 1 et 10', () => {
    // Exemple chiffré personnalité : 5,5 + 2 × (7/7) / 0,45 = 9,94 → 10
    expect(noteSur10(5.5 + (2 * (7 / 7)) / 0.45)).toBe(10);
    // Et à l'inverse : 5,5 − 4,44 = 1,06 → 1
    expect(noteSur10(5.5 - (2 * (7 / 7)) / 0.45)).toBe(1);
    expect(noteSur10(-20)).toBe(1);
    expect(noteSur10(42)).toBe(10);
  });
  it('refuse une valeur non numérique', () => {
    expect(() => noteSur10(Number.NaN)).toThrow(RangeError);
  });
});

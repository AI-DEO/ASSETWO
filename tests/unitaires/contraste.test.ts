import { describe, expect, it } from 'vitest';
import { contraste, PAIRES_UTILISEES } from '../../src/styles/contraste';

describe('contraste', () => {
  it('donne 21 pour noir sur blanc et 1 pour une couleur sur elle-même', () => {
    expect(contraste('#000000', '#FFFFFF')).toBe(21);
    expect(contraste('#005CA2', '#005CA2')).toBe(1);
  });
  it('retrouve les valeurs du design system', () => {
    expect(contraste('#FFFFFF', '#005CA2')).toBeCloseTo(6.9, 1);
    expect(contraste('#070707', '#96BF0D')).toBeCloseTo(9.4, 1);
  });
  it('refuse une couleur invalide', () => {
    expect(() => contraste('bleu', '#FFFFFF')).toThrow(RangeError);
  });
  it.each(PAIRES_UTILISEES)('$nom respecte le seuil AA ($min:1)', ({ texte, fond, min }) => {
    expect(contraste(texte, fond)).toBeGreaterThanOrEqual(min);
  });
});

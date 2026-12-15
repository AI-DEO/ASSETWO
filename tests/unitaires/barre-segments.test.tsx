import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BarreSegments } from '../../src/interface/composants/BarreSegments';

function etats(valeur: number, total: number) {
  const { container } = render(<BarreSegments valeur={valeur} total={total} libelle="test" />);
  return [...container.querySelectorAll('.barre-segments__seg')].map((s) =>
    s.className.replace('barre-segments__seg barre-segments__seg--', ''),
  );
}

describe('BarreSegments', () => {
  it('25 / 70 : 3 segments pleins, 1 entamé, 6 vides', () => {
    const e = etats(25, 70);
    expect(e.filter((x) => x === 'plein')).toHaveLength(3);
    expect(e.filter((x) => x === 'entame')).toHaveLength(1);
    expect(e.filter((x) => x === 'vide')).toHaveLength(6);
  });
  it('0 : tout vide ; total atteint : tout plein', () => {
    expect(etats(0, 70).every((x) => x === 'vide')).toBe(true);
    expect(etats(70, 70).every((x) => x === 'plein')).toBe(true);
  });
});

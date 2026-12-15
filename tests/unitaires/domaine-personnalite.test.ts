// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  calculerPersonnalite,
  calculerStyle,
  niveauTrait,
  quadrantComportement,
  TRAITS,
  type ReponsePaire,
} from '../../src/domaine';
import { prototypePersonnalite } from './outils/prototypes';
import { reponsesPersonnalite } from './outils/reponses';

const proto = prototypePersonnalite();
// Résultat brut d'un prototype (JavaScript non typé).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Brut = any;
const brut = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;
const GRAINES = [1, 42, 2026, 777, 31415];

describe('personnalité : identique au prototype', () => {
  it.each(GRAINES)('graine %i', (graine) => {
    const rep = reponsesPersonnalite(graine);
    const attendu = brut(proto.compute(rep)) as Brut;
    const r = calculerPersonnalite(rep);
    expect(r.scores).toEqual(attendu.sc);
    expect(r.modes).toEqual(attendu.mode);
    expect(r.comptesModes).toEqual(attendu.cnt);
    expect(r.familles).toEqual(attendu.fam);
    expect(r.style.index).toBe(attendu.sty);
    expect(r.style.X).toBeCloseTo(attendu.X, 12);
    expect(r.style.Y).toBeCloseTo(attendu.Y, 12);
    expect(r.talents.map((t) => [t.valeur, t.niveau])).toEqual(
      (attendu.tal as { v: number; l: number }[]).map((t) => [t.v, t.l]),
    );
    expect(r.alertes.map((a) => [a.valeur, a.niveau])).toEqual(
      (attendu.risk as { v: number; l: number }[]).map((a) => [a.v, a.l]),
    );
    expect(r.dureeTotaleMs).toBe(attendu.tot);
  });

  it('toutes réponses « A » : instantané identique au prototype', () => {
    const rep = Array.from({ length: 70 }, () => ({ c: 0 as const, t: 3000 }));
    expect(calculerPersonnalite(rep).scores).toEqual(brut(proto.compute(rep)).sc);
  });
});

describe('personnalité : propriétés', () => {
  it('« Les deux » partout et « Aucune » partout donnent des scores symétriques autour de 5,5', () => {
    const deux = calculerPersonnalite(
      Array.from({ length: 70 }, () => ({ c: 2 as const, t: 3000 })),
    );
    const aucune = calculerPersonnalite(
      Array.from({ length: 70 }, () => ({ c: 3 as const, t: 3000 })),
    );
    for (const t of TRAITS) {
      const a = deux.scores[t.id]!;
      const b = aucune.scores[t.id]!;
      // Symétrie à l'arrondi près (11 − score, arrondi « .5 vers le haut »).
      expect(Math.abs(a + b - 11)).toBeLessThanOrEqual(1);
    }
  });

  it('refuse un test incomplet, sauf calcul partiel explicitement demandé', () => {
    const rep: (ReponsePaire | null)[] = reponsesPersonnalite(3, 40);
    expect(() => calculerPersonnalite(rep)).toThrow(/incomplet/);
    const r = calculerPersonnalite(rep, { partiel: true });
    expect(r.complet).toBe(false);
  });

  it('plafonne les temps de réponse à 30 s', () => {
    const rep = Array.from({ length: 70 }, () => ({ c: 0 as const, t: 120000 }));
    expect(calculerPersonnalite(rep).dureeTotaleMs).toBe(70 * 30000);
  });

  it('niveaux de lecture des traits', () => {
    expect([1, 4, 5, 6, 7, 10].map(niveauTrait)).toEqual([0, 0, 1, 1, 2, 2]);
  });

  it('atteint chacun des 9 styles', () => {
    const base = Object.fromEntries(TRAITS.map((t) => [t.id, 5]));
    expect(calculerStyle(base).index).toBe(8); // profil plat → Polyvalent
    // X = personnes − tâches, Y = affirmation − retenue ; angle = atan2(X, Y), 0° = haut.
    const directions: [number, number][] = [
      [0, 1],
      [1, 1],
      [1, 0],
      [1, -1],
      [0, -1],
      [-1, -1],
      [-1, 0],
      [-1, 1],
    ];
    directions.forEach(([dx, dy], attendu) => {
      const s = { ...base };
      for (const k of ['soc', 'bie', 'con', 'coo']) s[k] = 5 + 2 * dx;
      for (const k of ['org', 'cur', 'fia']) s[k] = 5 - 2 * dx;
      for (const k of ['aff', 'ene', 'amb']) s[k] = 5 + 2 * dy;
      s['mod'] = 5 - 2 * dy;
      s['pru'] = 5;
      expect(calculerStyle(s).index).toBe(attendu);
    });
  });

  it('quadrant des comportements clés (seuil 6)', () => {
    const s = Object.fromEntries(TRAITS.map((t) => [t.id, 6]));
    expect(quadrantComportement(s, 0)).toBe(0);
    const bas = Object.fromEntries(TRAITS.map((t) => [t.id, 5]));
    expect(quadrantComportement(bas, 0)).toBe(3);
  });
});

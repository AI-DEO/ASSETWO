// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  calculerMotivations,
  indicateursMotivations,
  LEVIERS,
  niveauLevier,
  part,
} from '../../src/domaine';
import { prototypeMotivations } from './outils/prototypes';
import { reponsesMotivations } from './outils/reponses';

const proto = prototypeMotivations();
// Résultat brut d'un prototype (JavaScript non typé).
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Brut = any;
const brut = <T>(v: T): T => JSON.parse(JSON.stringify(v)) as T;

describe('motivations : identique au prototype', () => {
  it.each([1, 42, 2026, 777, 31415])('graine %i', (graine) => {
    const rep = reponsesMotivations(graine);
    const a = brut(proto.compute(rep)) as Brut;
    const r = calculerMotivations(rep);
    expect(r.scores).toEqual(a.sc);
    expect(r.ordre).toEqual((a.order as { id: string }[]).map((t) => t.id));
    expect(r.activites.valeurs).toEqual(a.actV);
    expect(r.activites.pct).toEqual(a.actP);
    expect(r.activites.poles).toEqual(a.poleP);
    expect(r.management.valeurs).toEqual(a.mgrV);
    expect(r.management.pct).toEqual(a.mgrP);
    expect(r.culture).toEqual(a.cul);
    expect(r.stabilite).toBe(a.stab);
    expect(r.dynamisme).toBe(a.dyn);
    expect(r.dureeTotaleMs).toBe(a.tot);
  });
});

describe('motivations : propriétés', () => {
  it('part() totalise toujours 100 %', () => {
    expect(part([1, 1, 1])).toEqual([34, 33, 33]);
    expect(part([10, 5, 5]).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('réponses neutres alternées → tous les leviers au centre', () => {
    const rep = Array.from({ length: 90 }, (_, i) => ({ c: (i % 2 ? 1 : 2) as 1 | 2, t: 3000 }));
    const r = calculerMotivations(rep);
    for (const l of LEVIERS) expect(r.scores[l.id]).toBeGreaterThanOrEqual(4);
  });

  it('curseur stabilité / dynamisme borné entre 4 et 96', () => {
    const s = Object.fromEntries(LEVIERS.map((l) => [l.id, 5]));
    for (const k of ['act', 'var', 'def']) s[k] = 10;
    for (const k of ['sec', 'str', 'equ']) s[k] = 1;
    expect(indicateursMotivations(s).curseur).toBe(96);
  });

  it('alertes : leviers à 9-10, sinon moteurs principaux', () => {
    const s = Object.fromEntries(LEVIERS.map((l) => [l.id, 5]));
    s['aut'] = 8;
    expect(indicateursMotivations(s).alertes).toEqual(['aut']);
    s['rel'] = 9;
    expect(indicateursMotivations(s).alertes).toEqual(['rel']);
  });

  it('niveaux des leviers', () => {
    expect([1, 4, 5, 6, 7, 10].map(niveauLevier)).toEqual([0, 0, 1, 1, 2, 2]);
  });

  it('refuse un test incomplet', () => {
    expect(() => calculerMotivations(reponsesMotivations(1, 30))).toThrow(/incomplet/);
  });
});

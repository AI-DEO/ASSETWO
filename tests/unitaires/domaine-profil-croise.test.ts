// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  caseGrille,
  LEVIERS,
  managementAdopte,
  rng,
  talentsCroises,
  TRAITS,
} from '../../src/domaine';
import { prototypeProfilCroise } from './outils/prototypes';

const proto = prototypeProfilCroise();
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Brut = any;

function profil(graine: number) {
  const r = rng(graine);
  const note = () => 1 + Math.floor(r() * 10);
  return {
    p: Object.fromEntries(TRAITS.map((t) => [t.id, note()])),
    m: Object.fromEntries(LEVIERS.map((l) => [l.id, note()])),
  };
}

describe('profil croisé : identique au prototype', () => {
  it.each([1, 42, 2026, 777, 31415])('graine %i', (graine) => {
    const { p, m } = profil(graine);
    const a = JSON.parse(JSON.stringify(proto.compute(p, m))) as Brut;
    const t = talentsCroises(p, m);
    expect(t.map((x) => [x.nom, x.aisance, x.envie, x.zone, x.niveau])).toEqual(
      a.tal.map((x: Brut) => [x.n, x.y, x.x, x.q, x.l]),
    );
    expect(managementAdopte(p)).toEqual(a.madP);
  });

  it('sans motivations, l’envie vaut 5 (comme le prototype)', () => {
    const { p } = profil(3);
    const a = JSON.parse(JSON.stringify(proto.compute(p, null))) as Brut;
    expect(talentsCroises(p, null).map((x) => x.envie)).toEqual(a.tal.map((x: Brut) => x.x));
  });

  it('place les talents dans une case de 1 à 10', () => {
    expect(caseGrille({ aisance: 0.2, envie: 10.4 })).toEqual({ x: 10, y: 1 });
  });
});

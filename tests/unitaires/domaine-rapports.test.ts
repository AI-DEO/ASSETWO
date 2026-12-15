// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  bandeRaisonnement,
  conditionsPersonnalite,
  dureeLisible,
  leviersDeFamille,
  nomFichierRapport,
  orientationMotivations,
  pointsDeVigilance,
  talentsPrincipaux,
  texteTheme,
  THEMES,
  TRAITS,
  type ResultatPersonnalite,
} from '../../src/domaine';
import { genererDonneesDemo } from '../../src/donnees/demo';
import { resultatsDe } from '../../src/donnees/profils';

const d = genererDonneesDemo();
const r = resultatsDe(d, 'p01');
const p = r.personnalite!;

/** Personnalité fabriquée : tous les traits à `v`, sauf ceux donnés. */
function perso(v: number, autres: Record<string, number> = {}): ResultatPersonnalite {
  const scores = Object.fromEntries(TRAITS.map((t) => [t.id, autres[t.id] ?? v]));
  return { ...p, scores, alertes: p.alertes.map((a) => ({ ...a, niveau: 0 })) };
}

describe('contenus des rapports', () => {
  it('talents : traits à 7 ou plus, du plus haut au plus bas, 9 au maximum', () => {
    expect(talentsPrincipaux(perso(5))).toEqual([]);
    const t = talentsPrincipaux(perso(5, { [TRAITS[0]!.id]: 7, [TRAITS[1]!.id]: 10 }));
    expect(t.map((x) => x.id)).toEqual([TRAITS[1]!.id, TRAITS[0]!.id]);
    expect(talentsPrincipaux(perso(8))).toHaveLength(9);
  });

  it('vigilance : excès (9-10) et retraits (1-2), alertes seulement en version recruteur', () => {
    const q = perso(5, { [TRAITS[0]!.id]: 10, [TRAITS[1]!.id]: 1 });
    expect(pointsDeVigilance(q)).toEqual([TRAITS[0]!.vh, TRAITS[1]!.vl]);
    const avecAlerte = {
      ...q,
      alertes: q.alertes.map((a, i) => ({ ...a, niveau: (i === 0 ? 2 : 0) as 0 | 2 })),
    };
    expect(pointsDeVigilance(avecAlerte, true)).toHaveLength(3);
    expect(pointsDeVigilance(avecAlerte, false)).toHaveLength(2);
  });

  it('thème : 5 textes, ceux des traits les plus éloignés de 5,5', () => {
    const th = THEMES[0]!;
    const textes = texteTheme(perso(5, { [th.ids[0]!]: 10 }), th);
    expect(textes).toHaveLength(5);
    expect(textes[0]).toBe(TRAITS.find((t) => t.id === th.ids[0])!.t[2]);
  });

  it('conditions de passation et durée lisible', () => {
    expect(dureeLisible(7.08)).toBe('7 min 05');
    expect(dureeLisible(2.999)).toBe('3 min 00');
    const c = conditionsPersonnalite({
      ...p,
      dureeTotaleMs: 3 * 60000,
      comptesModes: { reflexe: 20, spontane: 0, reflechi: 0 },
    });
    expect(c.rapidite).toBe(100);
    expect(c.spontaneite).toBe(100);
  });

  it('motivations : leviers par famille triés, orientation selon le curseur', () => {
    const m = r.motivations!;
    const l = leviersDeFamille(m, 0);
    expect(l.every((x) => x.f === 0)).toBe(true);
    for (let i = 1; i < l.length; i++)
      expect(m.scores[l[i - 1]!.id]!).toBeGreaterThanOrEqual(m.scores[l[i]!.id]!);
    expect(orientationMotivations({ ...m, curseur: 10 })).toBe(0);
    expect(orientationMotivations({ ...m, curseur: 50 })).toBe(1);
    expect(orientationMotivations({ ...m, curseur: 90 })).toBe(2);
  });

  it('raisonnement : bandes 1-3 / 4-7 / 8-10', () => {
    const b = r.raisonnement!;
    expect([3, 4, 7, 8].map((note) => bandeRaisonnement({ ...b, note }))).toEqual([0, 1, 1, 2]);
  });

  it('nom de fichier sans caractère interdit', () => {
    expect(nomFichierRapport('Profil de personnalité', 'Camille Exemple')).toBe(
      'Motival - Profil de personnalité - Camille Exemple',
    );
    expect(nomFichierRapport('A/B', 'C:D')).toBe('Motival - AB - CD');
  });
});

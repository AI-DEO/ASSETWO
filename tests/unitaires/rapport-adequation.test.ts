// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  calculerAdequation,
  fichesEntretien,
  lectureAdequation,
  LEVIERS,
  niveauLecture,
  QUESTIONS_PAR_COMPORTEMENT,
  TRAITS,
  type Poste,
} from '../../src/domaine';

/** Poste fabriqué : 3 traits attendus hauts, 1 bas, 5 leviers, raisonnement 6. */
const poste: Poste = {
  n: 'Poste de test',
  d: 'Pour les tests.',
  p: { [TRAITS[0]!.id]: 'h', [TRAITS[1]!.id]: 'h', [TRAITS[2]!.id]: 'h', [TRAITS[3]!.id]: 'b' },
  m: LEVIERS.slice(0, 5).map((l) => l.id),
  r: 6,
};
const tous = <T extends { id: string }>(xs: T[], v: number, autres: Record<string, number> = {}) =>
  Object.fromEntries(xs.map((x) => [x.id, autres[x.id] ?? v]));

describe('lecture du rapport d’adéquation', () => {
  it('niveau de lecture : 75 % et plus = forte, 55 % = intermédiaire, sinon à approfondir', () => {
    expect(niveauLecture(0.8)).toBe(0);
    expect(niveauLecture(0.75)).toBe(0);
    expect(niveauLecture(0.6)).toBe(1);
    expect(niveauLecture(0.3)).toBe(2);
  });

  it('atouts (≥ 75 %) et traits à explorer (< 50 %) triés', () => {
    // Trait 0 à 9 → fit 1 ; trait 1 à 7 → 0,83 ; trait 2 à 3 → 0,17 ; trait 3 (bas attendu) à 8 → 0,17
    const scores = tous(TRAITS, 5, {
      [TRAITS[0]!.id]: 9,
      [TRAITS[1]!.id]: 7,
      [TRAITS[2]!.id]: 3,
      [TRAITS[3]!.id]: 8,
    });
    const a = calculerAdequation(poste, { personnalite: scores });
    const l = lectureAdequation(poste, a);
    expect(l.atouts.map((k) => k.id)).toEqual([TRAITS[0]!.id, TRAITS[1]!.id]);
    expect(l.aExplorer.map((k) => k.id).sort()).toEqual([TRAITS[2]!.id, TRAITS[3]!.id].sort());
    // Sans test de motivations : aucune liste de moteurs ni question
    expect(l.moteursSatisfaits).toEqual([]);
    expect(l.questionsMotivations).toEqual([]);
  });

  it('moteurs nourris / peu présents et 2 questions de motivation au plus', () => {
    // Leviers offerts 0-4 bas (3), leviers 5-9 hauts (9) : top 5 = leviers 5 à 9, aucun offert
    const autres = Object.fromEntries(LEVIERS.slice(5, 10).map((l) => [l.id, 9]));
    const ms = tous(LEVIERS, 3, autres);
    const a = calculerAdequation(poste, { motivations: ms });
    const l = lectureAdequation(poste, a);
    expect(l.moteursSatisfaits).toEqual([]);
    expect(l.moteursPeuPresents.map((x) => x.id)).toEqual(LEVIERS.slice(5, 10).map((x) => x.id));
    expect(l.questionsMotivations).toHaveLength(2);
    expect(l.questionsMotivations[0]!.levier.id).toBe(LEVIERS[0]!.id);
    expect(l.questionsMotivations[0]!.fit).toBeCloseTo(1 / 6);
  });

  it('fiches d’entretien : 6 au plus, avec question, grilles et case de la matrice', () => {
    const scores = tous(TRAITS, 4);
    const a = calculerAdequation(poste, { personnalite: scores });
    const fiches = fichesEntretien(a, scores);
    expect(fiches.length).toBeGreaterThan(0);
    expect(fiches.length).toBeLessThanOrEqual(6);
    for (const f of fiches) {
      expect(f.question).toBe(QUESTIONS_PAR_COMPORTEMENT[f.comportement.n]);
      expect(f.question[1]).toHaveLength(3);
      expect(f.question[2]).toHaveLength(3);
      // Tous les traits à 4 (< 6) : la case « aucun des deux » (3)
      expect(f.quadrant).toBe(3);
    }
    // Classées de l'adéquation la plus faible à la plus forte
    const fits = fiches.map((f) => f.fit);
    expect([...fits].sort((x, y) => x - y)).toEqual(fits);
  });
});

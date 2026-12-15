// @vitest-environment node
import { describe, expect, it } from 'vitest';
import {
  accorder,
  adequationTrait,
  bandeAdequation,
  calculerAdequation,
  comportementsAExplorer,
  criteresDiscriminatoires,
  LEVIERS,
  posteDepuisAnnonce,
  POSTES_TYPES,
  rng,
  TRAITS,
} from '../../src/domaine';
import { prototypeAdequation } from './outils/prototypes';

const proto = prototypeAdequation();

function profil(graine: number) {
  const r = rng(graine);
  const note = () => 1 + Math.floor(r() * 10);
  return {
    personnalite: Object.fromEntries(TRAITS.map((t) => [t.id, note()])),
    motivations: Object.fromEntries(LEVIERS.map((l) => [l.id, note()])),
    raisonnement: note(),
  };
}

describe('adéquation : identique au prototype', () => {
  it('les postes types du prototype et de data/ sont les mêmes', () => {
    expect(POSTES_TYPES.slice(0, 5).map((p) => [p.n, p.p, p.m, p.r])).toEqual(
      JSON.parse(JSON.stringify(proto.JOBS.map((p) => [p.n, p.p, p.m, p.r]))),
    );
  });

  it.each([1, 42, 2026, 777, 31415])('5 postes, profil de graine %i', (graine) => {
    const pr = profil(graine);
    POSTES_TYPES.slice(0, 5).forEach((poste, j) => {
      const a = proto.compute(j, pr.personnalite, pr.motivations, pr.raisonnement) as Record<
        string,
        number
      >;
      const r = calculerAdequation(poste, pr);
      expect(r.personnalite!.fit).toBeCloseTo(a.pFit!, 12);
      expect(r.motivations!.fit).toBeCloseTo(a.mFit!, 12);
      expect(r.raisonnement!.fit).toBeCloseTo(a.bFit!, 12);
      expect(r.global!).toBeCloseTo(a.glob!, 12);
      expect(r.incomplet).toBe(false);
    });
  });
});

describe('adéquation : propriétés', () => {
  it('renormalise les poids et signale « incomplet » si un test manque', () => {
    const pr = profil(5);
    const poste = POSTES_TYPES[0]!;
    const complet = calculerAdequation(poste, pr);
    const sansRaisonnement = calculerAdequation(poste, { ...pr, raisonnement: null });
    expect(sansRaisonnement.incomplet).toBe(true);
    expect(sansRaisonnement.global!).toBeCloseTo(
      (0.4 * complet.personnalite!.fit + 0.35 * complet.motivations!.fit) / 0.75,
      12,
    );
    expect(calculerAdequation(poste, {}).global).toBeNull();
  });

  it("adéquation d'un trait attendu haut ou bas", () => {
    expect(adequationTrait(8, 'h')).toBe(1);
    expect(adequationTrait(2, 'h')).toBe(0);
    expect(adequationTrait(3, 'b')).toBe(1);
  });

  it('bandes : jamais de « rejet »', () => {
    expect([0.9, 0.6, 0.1].map(bandeAdequation)).toEqual([
      'forte',
      'intermediaire',
      'a-approfondir',
    ]);
  });

  it("guide d'entretien : 6 comportements au plus, du plus faible au plus fort", () => {
    const r = calculerAdequation(POSTES_TYPES[4]!, profil(9));
    const c = comportementsAExplorer(r);
    expect(c.length).toBeLessThanOrEqual(6);
    expect(c.map((x) => x.fit)).toEqual([...c.map((x) => x.fit)].sort((a, b) => a - b));
  });

  it("repère les critères discriminatoires d'une annonce", () => {
    expect(criteresDiscriminatoires('Recherche jeune femme, bonne présentation')).toEqual([
      'âge',
      'sexe',
      'apparence physique',
    ]);
    expect(criteresDiscriminatoires('Technicien conseil en agronomie, permis B')).toEqual([]);
  });

  it('propose un modèle de poste depuis une annonce', () => {
    const p = posteDepuisAnnonce(
      "Agent d'accueil",
      'Accueil du public au guichet. Travail en équipe.',
    );
    expect(p.p).toMatchObject({ soc: 'h', bie: 'h', mai: 'h' });
    expect(p.m.length).toBeGreaterThanOrEqual(4);
    expect(p.d).toBe('Accueil du public au guichet');
  });
});

describe('accords', () => {
  it('accorde au féminin et au masculin', () => {
    const t = "{P} est discret ; {il} aime qu'on {le} laisse seul et on {lui} fait confiance.";
    expect(accorder(t, { prenom: 'Camille', genre: 'f' })).toBe(
      "Camille est discrète ; elle aime qu'on la laisse seule et on elle fait confiance.",
    );
    expect(accorder(t, { prenom: 'Louis', genre: 'm' })).toBe(
      "Louis est discret ; il aime qu'on le laisse seul et on lui fait confiance.",
    );
  });
});

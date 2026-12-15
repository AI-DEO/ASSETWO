// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { genererDonneesDemo } from '../../src/donnees/demo';
import {
  adequationPersonne,
  csvCampagne,
  FILTRES_PAR_DEFAUT,
  lignesCampagne,
  meilleureAdequation,
  moyenneEtoiles,
} from '../../src/donnees/recrutement';

const d = genererDonneesDemo();
const campagne = d.campagnes[0]!;
const poste = d.postes.find((p) => p.id === campagne.posteId)!;

describe('espace recruteur : calculs', () => {
  it('tri par adéquation décroissante, sans jamais retirer un candidat', () => {
    const l = lignesCampagne(d, campagne);
    expect(l).toHaveLength(campagne.candidats.length);
    for (let i = 1; i < l.length; i++)
      expect(l[i - 1]!.adequation.global ?? -1).toBeGreaterThanOrEqual(
        l[i]!.adequation.global ?? -1,
      );
  });

  it('filtres : adéquation minimale et complétude', () => {
    const forts = lignesCampagne(d, campagne, 'adequation', {
      ...FILTRES_PAR_DEFAUT,
      adequationMin: 0.75,
    });
    expect(forts.every((l) => (l.adequation.global ?? 0) >= 0.75)).toBe(true);
    const incomplets = lignesCampagne(d, campagne, 'adequation', {
      ...FILTRES_PAR_DEFAUT,
      completude: 'incomplets',
    });
    expect(incomplets.every((l) => l.adequation.incomplet)).toBe(true);
  });

  it('note moyenne des avis', () => {
    const a = d.avis.find((x) => x.campagneId === campagne.id)!;
    const toutes = d.avis.filter(
      (x) => x.campagneId === campagne.id && x.personneId === a.personneId,
    );
    expect(moyenneEtoiles(d, campagne.id, a.personneId)).toBe(
      toutes.reduce((s, x) => s + x.etoiles, 0) / toutes.length,
    );
    expect(moyenneEtoiles(d, campagne.id, 'inconnu')).toBeNull();
  });

  it('meilleure adéquation = maximum sur les postes', () => {
    const m = meilleureAdequation(d, 'p01')!;
    for (const p of d.postes)
      expect(m.global).toBeGreaterThanOrEqual(adequationPersonne(d, p, 'p01').global ?? 0);
  });

  it('export CSV anonymisé par défaut, séparateur « ; », une ligne par candidat', () => {
    const csv = csvCampagne(d, campagne, {
      anonyme: true,
      entetes: ['A', 'B'],
      anonyme_: (i) => `Candidat ${i}`,
    });
    const lignes = csv.replace('﻿', '').split('\r\n');
    expect(lignes).toHaveLength(campagne.candidats.length + 1);
    expect(lignes[1]!.startsWith('Candidat 1;')).toBe(true);
    for (const p of d.personnes) expect(csv).not.toContain(p.nom);
    const nominatif = csvCampagne(d, campagne, {
      anonyme: false,
      entetes: ['A'],
      anonyme_: String,
    });
    expect(nominatif).toContain(
      d.personnes.find((p) => p.id === campagne.candidats[0]!.personneId)!.nom,
    );
  });

  it('le poste existe pour chaque campagne de démonstration', () => {
    expect(poste).toBeDefined();
  });
});

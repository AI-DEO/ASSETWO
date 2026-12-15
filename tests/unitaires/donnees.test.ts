// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { calculerAdequation, moyenne, POSTES_TYPES } from '../../src/domaine';
import { DataStoreLocal, stockageMemoire } from '../../src/donnees/DataStoreLocal';
import { genererDonneesDemo } from '../../src/donnees/demo';
import { resultatsDe } from '../../src/donnees/profils';

describe('données de démonstration', () => {
  const d = genererDonneesDemo();

  it('sont déterministes', () => {
    expect(genererDonneesDemo()).toEqual(d);
  });

  it('contiennent 20 personnes fictives, dont 8 du monde agricole', () => {
    expect(d.personnes).toHaveLength(20);
    expect(d.personnes.every((p) => p.fictif)).toBe(true);
    expect(
      d.personnes
        .slice(12)
        .map((p) => p.posteActuel)
        .join(' '),
    ).toMatch(/silo|coopérative|agri/);
  });

  it('ont des réponses brutes complètes, recalculables par le domaine, et deux profils incomplets', () => {
    for (const p of d.personnes) {
      const r = resultatsDe(d, p.id);
      expect(r.personnalite?.complet).toBe(true);
    }
    expect(resultatsDe(d, 'p10').raisonnement).toBeUndefined();
    expect(resultatsDe(d, 'p12').motivations).toBeUndefined();
  });

  it('orientent chaque profil vers son poste (adéquation moyenne plus forte)', () => {
    const fits = (filtre: (i: number) => boolean, poste: number) =>
      moyenne(
        d.personnes
          .filter((_, i) => filtre(i))
          .map((p) => {
            const r = resultatsDe(d, p.id);
            return calculerAdequation(POSTES_TYPES[poste]!, {
              personnalite: r.personnalite?.scores,
              motivations: r.motivations?.scores,
              raisonnement: r.raisonnement?.note,
            }).global!;
          }),
      );
    // Les commerciaux (indices 1, 6, 11) vont mieux au poste « Commercial en TPE » que les autres.
    const estCommercial = (i: number) => i < 12 && i % 5 === 1;
    expect(fits(estCommercial, 1)).toBeGreaterThan(fits((i) => i < 12 && !estCommercial(i), 1));
  });

  it('proposent des campagnes, des postes et des avis cohérents', () => {
    expect(d.campagnes.length).toBeGreaterThanOrEqual(4);
    const ids = new Set(d.personnes.map((p) => p.id));
    for (const c of d.campagnes) {
      expect(d.postes.some((p) => p.id === c.posteId)).toBe(true);
      expect(c.candidats.every((x) => ids.has(x.personneId) && !x.refuse)).toBe(true);
    }
    expect(d.avis.every((a) => a.etoiles >= 1 && a.etoiles <= 5)).toBe(true);
  });
});

describe('DataStoreLocal', () => {
  it('enregistre, relit depuis le stockage et réinitialise', async () => {
    const stockage = stockageMemoire();
    const a = new DataStoreLocal(stockage);
    let notifications = 0;
    a.abonner(() => notifications++);
    await a.enregistrerPersonne({
      id: 'moi',
      prenom: 'Camille',
      nom: 'Exemple',
      genre: 'f',
      fictif: true,
      creeLe: '2026-12-15T10:00:00.000Z',
    });
    await a.changerRole('membre');
    expect(notifications).toBe(2);

    const b = new DataStoreLocal(stockage);
    expect((await b.lire()).personnes.some((p) => p.id === 'moi')).toBe(true);
    expect(await b.lireRole()).toBe('membre');

    await b.effacerDonneesDemo();
    expect((await b.lire()).personnes.some((p) => p.id === 'moi')).toBe(false);
    expect(await b.lireRole()).toBe('candidat');
  });

  it('repart des profils fictifs si le stockage est illisible', async () => {
    const stockage = stockageMemoire();
    stockage.setItem('motival-profils:donnees:v1', '{pas du json');
    expect((await new DataStoreLocal(stockage).lire()).personnes).toHaveLength(20);
  });
});

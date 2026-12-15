/** État du parcours du candidat de démonstration (la personne « moi » de ce navigateur). */
import {
  NOMBRE_COMPARAISONS,
  NOMBRE_PAIRES,
  NOMBRE_QUESTIONS,
  VERSION_MOTIVATIONS,
  VERSION_PERSONNALITE,
  VERSION_RAISONNEMENT,
} from '../../../domaine';
import type { Donnees, Passation, TestId } from '../../../donnees/modele';
import { passationDe } from '../../../donnees/profils';

export const ID_CANDIDAT = 'moi';

export const TOTAUX: Record<TestId, number> = {
  personnalite: NOMBRE_PAIRES,
  motivations: NOMBRE_COMPARAISONS,
  raisonnement: NOMBRE_QUESTIONS,
};

export type EtatTest = 'a-faire' | 'en-cours' | 'terminee';

export function avancement(p: Passation | undefined): number {
  if (!p) return 0;
  if (p.test === 'raisonnement') return p.journal.length;
  return p.reponses.filter(Boolean).length;
}

export function etatDuTest(d: Donnees, test: TestId) {
  const passation = passationDe(d, ID_CANDIDAT, test);
  const etat: EtatTest = !passation
    ? 'a-faire'
    : passation.etat === 'terminee'
      ? 'terminee'
      : 'en-cours';
  return { etat, fait: avancement(passation), total: TOTAUX[test], passation };
}

export function nouvellePassation(test: TestId): Passation {
  const base = {
    id: `${ID_CANDIDAT}-${test}-${Date.now().toString(36)}`,
    personneId: ID_CANDIDAT,
    etat: 'en-cours' as const,
    debut: new Date().toISOString(),
  };
  if (test === 'personnalite')
    return { ...base, test, version: VERSION_PERSONNALITE, reponses: [] };
  if (test === 'motivations') return { ...base, test, version: VERSION_MOTIVATIONS, reponses: [] };
  return {
    ...base,
    test,
    version: VERSION_RAISONNEMENT,
    graine: Math.floor(Math.random() * 1e6),
    tutorielVu: false,
    journal: [],
  };
}

export const ORDRE_TESTS: TestId[] = ['personnalite', 'motivations', 'raisonnement'];

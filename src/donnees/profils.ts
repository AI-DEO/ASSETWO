/**
 * Résultats d'une personne, recalculés à partir des réponses brutes par le domaine.
 * Mémorisés par passation (les réponses d'une passation terminée ne changent plus).
 */
import {
  calculerMotivations,
  calculerPersonnalite,
  calculerRaisonnement,
  type ResultatMotivations,
  type ResultatPersonnalite,
  type ResultatRaisonnement,
} from '../domaine';
import type { Donnees, Passation, Personne, TestId } from './modele';

export interface ResultatsPersonne {
  personnalite?: ResultatPersonnalite;
  motivations?: ResultatMotivations;
  raisonnement?: ResultatRaisonnement;
}

const memo = new Map<string, unknown>();

function resultatDe(p: Passation) {
  const cle = `${p.id}|${p.fin ?? ''}`;
  if (memo.has(cle)) return memo.get(cle);
  const r =
    p.test === 'personnalite'
      ? calculerPersonnalite(p.reponses)
      : p.test === 'motivations'
        ? calculerMotivations(p.reponses)
        : calculerRaisonnement(p.journal);
  memo.set(cle, r);
  return r;
}

/** Dernière passation (en cours ou terminée) d'un test pour une personne. */
export function passationDe(d: Donnees, personneId: string, test: TestId): Passation | undefined {
  return d.passations
    .filter((p) => p.personneId === personneId && p.test === test)
    .sort((a, b) => b.debut.localeCompare(a.debut))[0];
}

export function resultatsDe(d: Donnees, personneId: string): ResultatsPersonne {
  const out: ResultatsPersonne = {};
  for (const p of d.passations) {
    if (p.personneId !== personneId || p.etat !== 'terminee') continue;
    if (p.test === 'personnalite') out.personnalite = resultatDe(p) as ResultatPersonnalite;
    else if (p.test === 'motivations') out.motivations = resultatDe(p) as ResultatMotivations;
    else out.raisonnement = resultatDe(p) as ResultatRaisonnement;
  }
  return out;
}

export function nomComplet(p: Pick<Personne, 'prenom' | 'nom'>): string {
  return `${p.prenom} ${p.nom}`.trim();
}

/** Genre utilisé pour les accords (« ne pas préciser » → masculin générique). */
export function genreAccord(p: Pick<Personne, 'genre'>): 'f' | 'm' {
  return p.genre === 'f' ? 'f' : 'm';
}

/**
 * Test de raisonnement adaptatif : 12 problèmes, estimation par modèle de Rasch (EAP), note de 1 à 10.
 * Logique reprise de reference/prototypes/raisonnement/app.js — voir docs/05.
 * Module PUR.
 */
import { mediane } from './commun';
import type { TypeProbleme } from './generateur-raisonnement';
import { NORMES } from './referentiels';

const N = NORMES.raisonnement;
export const VERSION_RAISONNEMENT = `raisonnement-adaptatif-12-v1+${NORMES.version}`;
export const NOMBRE_QUESTIONS = N.nombreQuestions;
export const DUREE_QUESTION_S = N.dureeQuestionS;

/** Exemples du tutoriel : [niveau, graine, type]. */
export const TUTORIEL: [number, number, TypeProbleme][] = [
  [1, 11, 'm'],
  [1, 23, 's'],
  [2, 37, 'm'],
  [1, 51, 'm'],
];

/** Une ligne du journal de passation. */
export interface EntreeJournal {
  niveau: number;
  type: TypeProbleme;
  graine: number;
  /** Index de la proposition choisie, -1 si aucune. */
  choix: number;
  juste: boolean;
  /** Temps passé, en secondes (arrondi au dixième). */
  tempsS: number;
  /** Problème passé ou sans réponse dans le temps imparti. */
  passe: boolean;
}

/** θ estimé (moyenne a posteriori, a priori normal standard, grille −4..4 au pas de 0,1). */
export function estimerTheta(journal: readonly Pick<EntreeJournal, 'niveau' | 'juste'>[]): number {
  let num = 0;
  let den = 0;
  for (let t = -4; t <= 4.001; t += 0.1) {
    let l = Math.exp((-t * t) / 2);
    for (const x of journal) {
      const p = 1 / (1 + Math.exp(-(t - N.difficultesNiveaux[x.niveau - 1]!)));
      l *= x.juste ? p : 1 - p;
    }
    num += t * l;
    den += l;
  }
  return num / den;
}

/** Niveau du prochain problème : 2 au départ, puis borne(1..5, arrondi(θ) + 3). */
export function niveauSuivant(journal: readonly Pick<EntreeJournal, 'niveau' | 'juste'>[]): number {
  return journal.length === 0 ? 2 : Math.max(1, Math.min(5, Math.round(estimerTheta(journal)) + 3));
}

/** Type du problème n° i (à partir de 0) : une suite de nombres toutes les 3 questions. */
export function typeDeQuestion(i: number): TypeProbleme {
  return i % 3 === 2 ? 's' : 'm';
}

/** Graine du problème n° i d'une passation. */
export function graineDeQuestion(graineDePassation: number, i: number): number {
  return graineDePassation + i * 101;
}

/** Fonction de répartition de la loi normale (approximation d'Abramowitz et Stegun, comme le prototype). */
export function phi(z: number): number {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989423 * Math.exp((-z * z) / 2);
  const p =
    d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274))));
  return z > 0 ? 1 - p : p;
}

/** Note de 1 à 10 selon la répartition cumulée [2, 4, 9, 15, 20, 20, 15, 9, 4, 2] %. */
export function noteDepuisTheta(theta: number): number {
  const pc = phi(theta / N.echelleNote) * 100;
  let c = 0;
  for (let i = 0; i < 10; i++) {
    c += N.repartitionNotes[i]!;
    if (pc <= c) return i + 1;
  }
  return 10;
}

export type CodeAppui =
  'fiabilite' | 'rapidite' | 'complexite' | 'perseverance' | 'formes' | 'nombres';
export type CodeRisque = 'precision' | 'rythme' | 'complexite' | 'abandon';

export interface ResultatRaisonnement {
  version: string;
  theta: number;
  note: number;
  precision: number;
  /** Rapidité de 0 à 100. */
  rapidite: number;
  medianeS: number;
  dureeTotaleS: number;
  rapide: boolean;
  precis: boolean;
  niveauHaut: boolean;
  justes: number;
  repondues: number;
  passees: number;
  niveauMaxReussi: number;
  reussiteTableaux: number;
  reussiteSuites: number;
  /** Façon d'agir : 0 éclair, 1 intuitive, 2 méthodique, 3 prudente. */
  approche: 0 | 1 | 2 | 3;
  /** Style d'apprentissage : 0 autonome, 1 par l'action, 2 par la compréhension, 3 guidé. */
  apprentissage: 0 | 1 | 2 | 3;
  appuis: CodeAppui[];
  risques: CodeRisque[];
  journal: EntreeJournal[];
}

export function calculerRaisonnement(journal: readonly EntreeJournal[]): ResultatRaisonnement {
  const theta = estimerTheta(journal);
  const note = noteDepuisTheta(theta);
  const repondues = journal.filter((x) => !x.passe);
  const justes = journal.filter((x) => x.juste);
  const precision = repondues.length ? justes.length / repondues.length : 0;
  const medianeS = mediane(repondues.map((x) => x.tempsS));
  const rapidite = Math.max(0, Math.min(100, 100 - ((medianeS - 8) / (45 - 8)) * 100));
  const rapide = medianeS < N.seuilRapideS;
  const precis = precision >= N.seuilPrecision;
  const niveauHaut = note >= N.noteNiveauHaut;
  const niveauMaxReussi = justes.length ? Math.max(...justes.map((x) => x.niveau)) : 0;
  const reussite = (k: TypeProbleme) => {
    const a = journal.filter((x) => x.type === k);
    return a.length ? a.filter((x) => x.juste).length / a.length : 0;
  };
  const reussiteTableaux = reussite('m');
  const reussiteSuites = reussite('s');
  const passees = journal.length - repondues.length;

  const appuis: CodeAppui[] = [];
  const risques: CodeRisque[] = [];
  if (precis) appuis.push('fiabilite');
  else risques.push('precision');
  if (rapide) appuis.push('rapidite');
  else risques.push('rythme');
  if (niveauMaxReussi >= 4) appuis.push('complexite');
  else if (niveauMaxReussi <= 2) risques.push('complexite');
  if (passees === 0) appuis.push('perseverance');
  else if (passees >= 3) risques.push('abandon');
  if (Math.abs(reussiteTableaux - reussiteSuites) >= 0.34)
    appuis.push(reussiteTableaux > reussiteSuites ? 'formes' : 'nombres');

  return {
    version: VERSION_RAISONNEMENT,
    theta,
    note,
    precision,
    rapidite,
    medianeS,
    dureeTotaleS: journal.reduce((a, x) => a + x.tempsS, 0),
    rapide,
    precis,
    niveauHaut,
    justes: justes.length,
    repondues: repondues.length,
    passees,
    niveauMaxReussi,
    reussiteTableaux,
    reussiteSuites,
    approche: rapide && precis ? 0 : rapide ? 1 : precis ? 2 : 3,
    apprentissage: niveauHaut && rapide ? 0 : rapide ? 1 : niveauHaut ? 2 : 3,
    appuis,
    risques,
    journal: [...journal],
  };
}

/**
 * Test de motivations : 90 comparaisons de situations → 20 leviers notés de 1 à 10 (scores ipsatifs).
 * Logique reprise de reference/prototypes/motivations/app.js (compute) — voir docs/04.
 * Module PUR.
 */
import { lire, moyenne } from './commun';
import { noteSur10 } from './notes';
import {
  ACTIVITES,
  CULTURE,
  LEVIERS,
  NORMES,
  PAIRES_MOTIVATIONS,
  POLES,
  STYLES_MANAGEMENT,
  type LevierId,
} from './referentiels';

/** 0 = Nettement A, 1 = Plutôt A, 2 = Plutôt B, 3 = Nettement B. */
export type ChoixEchelle = 0 | 1 | 2 | 3;
export interface ReponseEchelle {
  c: ChoixEchelle;
  /** Temps de réponse en millisecondes. */
  t: number;
}

export interface ResultatMotivations {
  version: string;
  complet: boolean;
  scores: Record<LevierId, number>;
  /** Leviers du plus au moins motivant (score décroissant, puis famille). */
  ordre: LevierId[];
  activites: { valeurs: number[]; pct: number[]; poles: number[] };
  management: { valeurs: number[]; pct: number[] };
  culture: number[];
  stabilite: number;
  dynamisme: number;
  /** Position du curseur stabilité (0) ↔ dynamisme (100), bornée 4-96. */
  curseur: number;
  /** Leviers à 9 ou 10 (à défaut : moteurs principaux) dont le texte d'alerte est à afficher. */
  alertes: LevierId[];
  dureeTotaleMs: number;
}

const N = NORMES.motivations;
export const NOMBRE_COMPARAISONS = PAIRES_MOTIVATIONS.length;
export const VERSION_MOTIVATIONS = `motivations-90-v1+${NORMES.version}`;
export const LIBELLES_NIVEAU_LEVIER = [
  'Moteur secondaire',
  "Moteur d'appoint",
  'Moteur principal',
] as const;

/** 0 « Moteur secondaire » (1-4), 1 « Moteur d'appoint » (5-6), 2 « Moteur principal » (7-10). */
export function niveauLevier(score: number): 0 | 1 | 2 {
  return score <= 4 ? 0 : score <= 6 ? 1 : 2;
}

/**
 * Répartit 100 % proportionnellement au CARRÉ des valeurs (arrondi) ;
 * l'écart d'arrondi est ajouté à la plus grande part.
 */
export function part(valeurs: readonly number[]): number[] {
  const carres = valeurs.map((v) => v * v);
  const somme = carres.reduce((a, b) => a + b, 0);
  const r = carres.map((v) => Math.round((v / somme) * 100));
  const ecart = 100 - r.reduce((a, b) => a + b, 0);
  const iMax = r.indexOf(Math.max(...r));
  r[iMax] = r[iMax]! + ecart;
  return r;
}

/** Texte de la situation d'une comparaison, côté A (0) ou B (1). */
export function situationDeComparaison(
  index: number,
  cote: 0 | 1,
): { levier: LevierId; texte: string } {
  const p = PAIRES_MOTIVATIONS[index];
  if (!p) throw new RangeError(`Comparaison inconnue : ${index}`);
  const levier = cote === 0 ? p[0] : p[2];
  const texte = LEVIERS.find((l) => l.id === levier)?.it[cote === 0 ? p[1] : p[3]];
  if (!texte) throw new RangeError(`Situation introuvable pour la comparaison ${index}`);
  return { levier, texte };
}

export function calculerMotivations(
  reponses: readonly (ReponseEchelle | null | undefined)[],
  options: { partiel?: boolean } = {},
): ResultatMotivations {
  const repondues = PAIRES_MOTIVATIONS.filter((_, i) => reponses[i]).length;
  const complet = repondues === NOMBRE_COMPARAISONS;
  if (!complet && !options.partiel) {
    throw new RangeError(`Test incomplet : ${repondues} comparaisons sur ${NOMBRE_COMPARAISONS}`);
  }
  const somme: Record<LevierId, number> = {};
  const n: Record<LevierId, number> = {};
  for (const l of LEVIERS) {
    somme[l.id] = 0;
    n[l.id] = 0;
  }
  PAIRES_MOTIVATIONS.forEach(([a, , b], i) => {
    const r = reponses[i];
    if (!r) return;
    const w = N.poidsReponses[r.c]!;
    somme[a] = somme[a]! + w;
    somme[b] = somme[b]! - w;
    n[a] = n[a]! + 1;
    n[b] = n[b]! + 1;
  });
  const scores: Record<LevierId, number> = {};
  for (const l of LEVIERS) {
    scores[l.id] = noteSur10(N.centre + (n[l.id] ? somme[l.id]! / n[l.id]! : 0) * N.pente);
  }
  return {
    version: VERSION_MOTIVATIONS,
    complet,
    ...indicateursMotivations(scores),
    dureeTotaleMs: reponses.reduce((s, r) => s + (r ? r.t : 0), 0),
  };
}

/** Indicateurs dérivés des 20 scores (utilisable aussi pour des profils saisis ou fictifs). */
export function indicateursMotivations(scores: Readonly<Record<LevierId, number>>) {
  const ordre = [...LEVIERS]
    .sort((a, b) => lire(scores, b.id) - lire(scores, a.id) || a.f - b.f)
    .map((l) => l.id);
  const actV = ACTIVITES.map((a) => moyenne(a.ids.map((k) => lire(scores, k))));
  const actP = part(actV);
  const poles = POLES.map((_, pi) =>
    ACTIVITES.reduce((x, a, i) => x + (a.p === pi ? actP[i]! : 0), 0),
  );
  const mgrV = STYLES_MANAGEMENT.map((m) =>
    moyenne(m.ids.map(([k, s]) => (s > 0 ? lire(scores, k) : 11 - lire(scores, k)))),
  );
  const culture = CULTURE.map((c) => moyenne(c.ids.map((k) => lire(scores, k))));
  const stabilite = moyenne(['sec', 'str', 'equ'].map((k) => lire(scores, k)));
  const dynamisme = moyenne(['act', 'var', 'def'].map((k) => lire(scores, k)));
  const curseur = Math.max(4, Math.min(96, 50 + (dynamisme - stabilite) * 9));
  const tresHauts = LEVIERS.filter((l) => lire(scores, l.id) >= 9).map((l) => l.id);
  const alertes = tresHauts.length
    ? tresHauts
    : LEVIERS.filter((l) => lire(scores, l.id) >= 7).map((l) => l.id);
  return {
    scores: { ...scores },
    ordre,
    activites: { valeurs: actV, pct: actP, poles },
    management: { valeurs: mgrV, pct: part(mgrV) },
    culture,
    stabilite,
    dynamisme,
    curseur,
    alertes,
  };
}

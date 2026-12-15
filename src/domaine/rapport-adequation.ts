/**
 * Choix des contenus du rapport 5 (adéquation à un poste) et du guide d'entretien (module pur, sans DOM).
 * Logique reprise de reference/prototypes/adequation/app.js (renderReport) — voir docs/06 et docs/07.
 * Aide à la décision uniquement : rien ici ne classe une personne comme « inadaptée ».
 */
import { comportementsAExplorer, type ResultatAdequation } from './adequation';
import { quadrantComportement } from './personnalite';
import {
  LEVIERS,
  NORMES,
  QUESTIONS_PAR_COMPORTEMENT,
  type ComportementCle,
  type Levier,
  type Poste,
  type QuestionEntretien,
  type TraitId,
} from './referentiels';

/** Seuils de lecture d'une adéquation de trait ou de levier (0-1), repris du prototype. */
export const SEUILS_LECTURE = { atout: 0.75, explorer: 0.5, enAdequation: 0.6 } as const;

/** Niveau de lecture d'une adéquation 0-1 : 0 = forte, 1 = intermédiaire, 2 = à approfondir. */
export function niveauLecture(fit: number): 0 | 1 | 2 {
  const s = NORMES.adequation.seuils;
  return fit >= s.forte ? 0 : fit >= s.intermediaire ? 1 : 2;
}

export interface LectureAdequation {
  /** Traits clés dont l'adéquation est ≥ 75 %, du plus fort au moins fort. */
  atouts: { id: TraitId; sens: string; score: number; fit: number }[];
  /** Traits clés dont l'adéquation est < 50 %, du plus faible au moins faible. */
  aExplorer: { id: TraitId; sens: string; score: number; fit: number }[];
  /** Moteurs principaux de la personne que le poste offre / n'offre pas. */
  moteursSatisfaits: Levier[];
  moteursPeuPresents: Levier[];
  /** Leviers offerts par le poste peu présents chez la personne (2 au plus) : questions d'entretien. */
  questionsMotivations: { levier: Levier; score: number; fit: number }[];
}

const levier = (id: string) => LEVIERS.find((l) => l.id === id)!;

export function lectureAdequation(poste: Poste, a: ResultatAdequation): LectureAdequation {
  const cles = a.personnalite?.cles ?? [];
  const top5 = a.motivations?.top5 ?? [];
  return {
    atouts: cles.filter((k) => k.fit >= SEUILS_LECTURE.atout).sort((x, y) => y.fit - x.fit),
    aExplorer: cles.filter((k) => k.fit < SEUILS_LECTURE.explorer).sort((x, y) => x.fit - y.fit),
    moteursSatisfaits: top5.filter((id) => poste.m.includes(id)).map(levier),
    moteursPeuPresents: top5.filter((id) => !poste.m.includes(id)).map(levier),
    questionsMotivations: (a.motivations?.cles ?? [])
      .filter((k) => k.fit < SEUILS_LECTURE.enAdequation)
      .slice(0, 2)
      .map((k) => ({ levier: levier(k.id), score: k.score, fit: k.fit })),
  };
}

export interface FicheEntretien {
  comportement: ComportementCle;
  index: number;
  fit: number;
  prioritaire: boolean;
  /** Case suggérée par le profil dans la matrice (0 = x et y élevés … 3 = aucun). */
  quadrant: 0 | 1 | 2 | 3;
  /** Question, signes rassurants, signes d'alerte. */
  question: QuestionEntretien;
}

/** Les comportements clés à vérifier en entretien (6 au plus), avec leur question et leur grille. */
export function fichesEntretien(
  a: ResultatAdequation,
  scores: Readonly<Record<TraitId, number>>,
  maximum = 6,
): FicheEntretien[] {
  return comportementsAExplorer(a, maximum)
    .filter((x) => QUESTIONS_PAR_COMPORTEMENT[x.comportement.n])
    .map((x) => ({
      ...x,
      quadrant: quadrantComportement(scores, x.index),
      question: QUESTIONS_PAR_COMPORTEMENT[x.comportement.n]!,
    }));
}

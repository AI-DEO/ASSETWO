/**
 * Profil croisé (espace candidat) : 15 talents placés selon l'Aisance (personnalité) et l'Envie
 * (leviers de motivation associés), management adopté (lu dans la personnalité).
 * Logique reprise de reference/prototypes/profil-croise/app.js (compute) — voir docs/06.
 * Module PUR.
 */
import profilCroiseJson from '../../data/profil-croise.json';
import { lire, moyenne } from './commun';
import { part } from './motivations';
import { niveauTalent } from './personnalite';
import { TALENTS, type LevierId, type TraitId } from './referentiels';

export const LEVIERS_PAR_TALENT = profilCroiseJson.leviers_par_talent as Record<string, LevierId[]>;
/** [trait, trait, trait ou -1 (= 11 − organisation)] pour chacun des 6 styles de management. */
export const MANAGEMENT_ADOPTE = profilCroiseJson.management_adopte as [
  TraitId,
  TraitId,
  TraitId | -1,
][];
export const TAGS_CULTURE = profilCroiseJson.tags_culture as Record<string, string[]>;
export const TEXTES_NIVEAUX_TALENTS = profilCroiseJson.textes_niveaux_talents as string[];

/** Seuil des quadrants de la grille 10 × 10. */
export const SEUIL_GRILLE = 5.5;

/** 0 Forces motrices, 1 Ressources mobilisables, 2 Leviers de progression, 3 Zones de vigilance. */
export type Zone = 0 | 1 | 2 | 3;

export interface TalentCroise {
  nom: string;
  ligne: number;
  ids: TraitId[];
  /** Aisance : moyenne des traits du talent (axe vertical). */
  aisance: number;
  /** Envie : moyenne des leviers associés (axe horizontal) ; 5 si les motivations manquent. */
  envie: number;
  niveau: number;
  zone: Zone;
}

export function talentsCroises(
  personnalite: Readonly<Record<TraitId, number>>,
  motivations?: Readonly<Record<LevierId, number>> | null,
): TalentCroise[] {
  return TALENTS.map((t) => {
    const aisance = moyenne(t.ids.map((k) => lire(personnalite, k)));
    const envie = motivations
      ? moyenne((LEVIERS_PAR_TALENT[t.n] ?? []).map((k) => lire(motivations, k)))
      : 5;
    const zone: Zone =
      aisance >= SEUIL_GRILLE ? (envie >= SEUIL_GRILLE ? 0 : 1) : envie >= SEUIL_GRILLE ? 2 : 3;
    return {
      nom: t.n,
      ligne: t.r,
      ids: t.ids,
      aisance,
      envie,
      niveau: niveauTalent(aisance),
      zone,
    };
  });
}

/** Répartition (en %) des 6 styles de management adoptés naturellement, lue dans la personnalité. */
export function managementAdopte(personnalite: Readonly<Record<TraitId, number>>): number[] {
  return part(
    MANAGEMENT_ADOPTE.map(([a, b, c]) =>
      moyenne([
        lire(personnalite, a),
        lire(personnalite, b),
        c === -1 ? 11 - lire(personnalite, 'org') : lire(personnalite, c),
      ]),
    ),
  );
}

/** Case de la grille 10 × 10 (1-10) d'un talent : x = Envie, y = Aisance. */
export function caseGrille(t: Pick<TalentCroise, 'aisance' | 'envie'>): { x: number; y: number } {
  const c = (v: number) => Math.max(1, Math.min(10, Math.round(v)));
  return { x: c(t.envie), y: c(t.aisance) };
}

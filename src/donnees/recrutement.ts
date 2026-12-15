/**
 * Calculs de l'espace recruteur à partir des données (fonctions pures, sans DOM) :
 * adéquation d'une personne à un poste, notes moyennes, tri, filtres, export CSV.
 * Aucune de ces fonctions ne rejette un candidat : elles ordonnent et filtrent l'affichage.
 */
import { calculerAdequation, quadrantComportement, type ResultatAdequation } from '../domaine';
import type { Campagne, CandidatDeCampagne, Donnees, PosteClient } from './modele';
import { nomComplet, resultatsDe } from './profils';

export function adequationPersonne(
  d: Donnees,
  poste: PosteClient,
  personneId: string,
): ResultatAdequation {
  const r = resultatsDe(d, personneId);
  return calculerAdequation(poste, {
    personnalite: r.personnalite?.scores ?? null,
    motivations: r.motivations?.scores ?? null,
    raisonnement: r.raisonnement?.note ?? null,
  });
}

/** Moyenne des étoiles données à une personne dans une campagne, ou null. */
export function moyenneEtoiles(d: Donnees, campagneId: string, personneId: string): number | null {
  const a = d.avis.filter((x) => x.campagneId === campagneId && x.personneId === personneId);
  return a.length ? a.reduce((s, x) => s + x.etoiles, 0) / a.length : null;
}

/** Meilleure adéquation d'une personne parmi les postes donnés. */
export function meilleureAdequation(
  d: Donnees,
  personneId: string,
  postes: PosteClient[] = d.postes,
) {
  let meilleure: { poste: PosteClient; global: number } | null = null;
  for (const poste of postes) {
    const g = adequationPersonne(d, poste, personneId).global;
    if (g !== null && (!meilleure || g > meilleure.global)) meilleure = { poste, global: g };
  }
  return meilleure;
}

export type Tri = 'adequation' | 'date' | 'note';
export interface Filtres {
  completude: 'tous' | 'complets' | 'incomplets';
  noteMin: number;
  /** 0 à 1. */
  adequationMin: number;
  /** Index d'un comportement clé et case (0-3) attendue, ou null. */
  comportement: number | null;
  caseComportement: number | null;
}
export const FILTRES_PAR_DEFAUT: Filtres = {
  completude: 'tous',
  noteMin: 0,
  adequationMin: 0,
  comportement: null,
  caseComportement: null,
};

export interface LigneCandidat {
  c: CandidatDeCampagne;
  adequation: ResultatAdequation;
  note: number | null;
}

/** Lignes d'une campagne (avec adéquation et note), filtrées puis triées. */
export function lignesCampagne(
  d: Donnees,
  campagne: Campagne,
  tri: Tri = 'adequation',
  filtres: Filtres = FILTRES_PAR_DEFAUT,
): LigneCandidat[] {
  const poste = d.postes.find((p) => p.id === campagne.posteId)!;
  return campagne.candidats
    .map((c) => ({
      c,
      adequation: adequationPersonne(d, poste, c.personneId),
      note: moyenneEtoiles(d, campagne.id, c.personneId),
    }))
    .filter(({ c, adequation, note }) => {
      if (filtres.completude === 'complets' && adequation.incomplet) return false;
      if (filtres.completude === 'incomplets' && !adequation.incomplet) return false;
      if (filtres.noteMin > 0 && (note ?? 0) < filtres.noteMin) return false;
      if (filtres.adequationMin > 0 && (adequation.global ?? 0) < filtres.adequationMin)
        return false;
      if (filtres.comportement !== null && filtres.caseComportement !== null) {
        const p = resultatsDe(d, c.personneId).personnalite;
        if (!p || quadrantComportement(p.scores, filtres.comportement) !== filtres.caseComportement)
          return false;
      }
      return true;
    })
    .sort((a, b) =>
      tri === 'date'
        ? b.c.ajouteLe.localeCompare(a.c.ajouteLe)
        : tri === 'note'
          ? (b.note ?? -1) - (a.note ?? -1)
          : (b.adequation.global ?? -1) - (a.adequation.global ?? -1),
    );
}

const pct = (v: number | null | undefined) =>
  v === null || v === undefined ? '' : String(Math.round(v * 100));
const cellule = (v: string) => (/[;"\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);

/**
 * Export CSV d'une campagne (séparateur « ; », lisible par Excel en français, BOM UTF-8).
 * Anonymisé par défaut : « Candidat 1 », « Candidat 2 »… dans l'ordre de l'export.
 */
export function csvCampagne(
  d: Donnees,
  campagne: Campagne,
  options: {
    anonyme: boolean;
    entetes: readonly string[];
    anonyme_: (i: number) => string;
    personnes?: string[];
  },
): string {
  const lignes = lignesCampagne(d, campagne).filter(
    (l) => !options.personnes || options.personnes.includes(l.c.personneId),
  );
  const corps = lignes.map((l, i) => {
    const p = d.personnes.find((x) => x.id === l.c.personneId)!;
    const a = l.adequation;
    return [
      options.anonyme ? options.anonyme_(i + 1) : nomComplet(p),
      campagne.colonnes[l.c.colonne] ?? '',
      l.c.refuse ? 'oui' : 'non',
      pct(a.global),
      pct(a.personnalite?.fit),
      pct(a.motivations?.fit),
      pct(a.raisonnement?.fit),
      l.note === null ? '' : l.note.toFixed(1).replace('.', ','),
      a.incomplet ? 'non' : 'oui',
    ]
      .map(cellule)
      .join(';');
  });
  return '﻿' + [options.entetes.map(cellule).join(';'), ...corps].join('\r\n');
}

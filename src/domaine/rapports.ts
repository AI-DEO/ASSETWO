/**
 * Choix des contenus des rapports 1 à 4 à partir des scores (module pur, sans DOM).
 * Logique reprise des fonctions renderReport des prototypes (reference/prototypes/).
 */
import { ALERTES, LEVIERS, TRAITS, type Levier, type Theme, type Trait } from './referentiels';
import { niveauTrait, type ResultatPersonnalite } from './personnalite';
import type { ResultatMotivations } from './motivations';
import type { ResultatRaisonnement } from './raisonnement';

/** Traits notés 7 ou plus, du plus haut au plus bas (9 au maximum). */
export function talentsPrincipaux(p: ResultatPersonnalite): Trait[] {
  return [...TRAITS]
    .sort((a, b) => p.scores[b.id]! - p.scores[a.id]!)
    .filter((t) => p.scores[t.id]! >= 7)
    .slice(0, 9);
}

/**
 * Points de vigilance : excès (traits à 9-10), retraits (traits à 1-2), puis facteurs de risque
 * modérés ou élevés. `avecAlertes` = false pour la version candidat.
 */
export function pointsDeVigilance(p: ResultatPersonnalite, avecAlertes = true): string[] {
  const s = p.scores;
  const liste = [
    ...TRAITS.filter((t) => s[t.id]! >= 9).map((t) => t.vh),
    ...TRAITS.filter((t) => s[t.id]! <= 2).map((t) => t.vl),
  ];
  if (avecAlertes) {
    p.alertes.forEach((a, i) => {
      if (a.niveau > 0) {
        const d = ALERTES[i]!.d;
        liste.push(`${a.nom} : ${d.charAt(0).toLowerCase()}${d.slice(1)}`);
      }
    });
  }
  return liste.slice(0, 8);
}

/** Texte d'un thème : les 5 traits les plus marqués (loin de 5,5), avec leur texte de niveau. */
export function texteTheme(p: ResultatPersonnalite, th: Theme): string[] {
  return [...th.ids]
    .sort((a, b) => Math.abs(p.scores[b]! - 5.5) - Math.abs(p.scores[a]! - 5.5))
    .slice(0, 5)
    .map((id) => TRAITS.find((t) => t.id === id)!.t[niveauTrait(p.scores[id]!)]);
}

/** Conditions de passation de la personnalité : durée (min), jauge de rapidité et part de spontanéité (0-100). */
export function conditionsPersonnalite(p: ResultatPersonnalite) {
  const minutes = p.dureeTotaleMs / 60000;
  const rapidite = 100 - Math.max(0, Math.min(100, ((minutes - 3) / 9) * 100));
  const spontaneite =
    ((p.comptesModes.reflexe + p.comptesModes.spontane * 0.5) / TRAITS.length) * 100;
  return { minutes, rapidite, spontaneite };
}

/** Durée lisible : « 7 min 05 ». */
export function dureeLisible(minutes: number): string {
  const m = Math.floor(minutes);
  const s = Math.round((minutes - m) * 60);
  return `${s === 60 ? m + 1 : m} min ${String(s === 60 ? 0 : s).padStart(2, '0')}`;
}

/** Leviers d'une famille, du plus fort au plus faible. */
export function leviersDeFamille(m: ResultatMotivations, famille: number): Levier[] {
  return LEVIERS.filter((l) => l.f === famille).sort((a, b) => m.scores[b.id]! - m.scores[a.id]!);
}

/** Orientation stabilité (0) / mixte (1) / dynamisme (2) à partir du curseur. */
export function orientationMotivations(m: ResultatMotivations): 0 | 1 | 2 {
  return m.curseur < 40 ? 0 : m.curseur > 60 ? 2 : 1;
}

/** Bande de lecture de la note de raisonnement : 0 (1-3), 1 (4-7), 2 (8-10). */
export function bandeRaisonnement(b: ResultatRaisonnement): 0 | 1 | 2 {
  return b.note <= 3 ? 0 : b.note <= 7 ? 1 : 2;
}

/** Nom de fichier du PDF : « Motival - <Rapport> - <Prénom Nom> ». */
export function nomFichierRapport(rapport: string, personne: string): string {
  return `Motival - ${rapport} - ${personne}`.replace(/[\\/:*?"<>|]/g, '');
}

/**
 * Référentiels (banques de données validées de data/) typés pour le domaine.
 * Module PUR : de simples imports JSON, aucune dépendance au navigateur.
 */
import traitsJson from '../../data/personnalite/traits.json';
import itemsEtPairesJson from '../../data/personnalite/items-et-paires.json';
import rapportsPersonnaliteJson from '../../data/personnalite/rapports.json';
import leviersJson from '../../data/motivations/leviers.json';
import pairesMotivationsJson from '../../data/motivations/paires.json';
import rapportsMotivationsJson from '../../data/motivations/rapports.json';
import textesRaisonnementJson from '../../data/raisonnement/textes.json';
import postesTypesJson from '../../data/adequation/postes-types.json';
import postesAgricolesJson from '../../data/adequation/postes-agricoles.json';
import analyseAnnonceJson from '../../data/adequation/analyse-annonce.json';
import normesJson from '../../data/normes.json';
import feminisationJson from '../../data/feminisation.json';

// ---------- Personnalité ----------
export type TraitId = string;
export interface Famille {
  n: string;
  d: string;
}
export interface Trait {
  id: TraitId;
  f: number;
  n: string;
  d: string;
  t: [string, string, string];
  tal: string;
  vh: string;
  vl: string;
}
/** Item IPIP : [texte, sens (+1 / -1)]. */
export type Item = [string, number];
/** Paire : [traitA, indexItemA, traitB, indexItemB]. */
export type Paire = [string, number, string, number];
export interface Talent {
  r: number;
  n: string;
  ids: TraitId[];
}
export interface AlerteDef {
  n: string;
  ids: [TraitId, number][];
  d: string;
}
/** Quadrant : [titre, texte, points forts, vigilances]. */
export type Quadrant = [string, string, string[], string[]];
export interface ComportementCle {
  n: string;
  s: string;
  x: TraitId;
  y: TraitId;
  xl: string;
  yl: string;
  q: [Quadrant, Quadrant, Quadrant, Quadrant];
}
export interface StylePersonnel {
  n: string;
  k: string[];
  p: string;
}
export interface Theme {
  n: string;
  q: string;
  ids: TraitId[];
}

export const FAMILLES_TRAITS = traitsJson.familles as Famille[];
export const TRAITS = traitsJson.traits as Trait[];
export const ITEMS = itemsEtPairesJson.items as unknown as Record<TraitId, Item[]>;
export const PAIRES_PERSONNALITE = itemsEtPairesJson.paires as Paire[];
export const THEMES = rapportsPersonnaliteJson.themes as Theme[];
export const STYLES = rapportsPersonnaliteJson.styles as StylePersonnel[];
export const LIGNES_TALENTS = rapportsPersonnaliteJson.talents_lignes as string[];
export const TALENTS = rapportsPersonnaliteJson.talents as Talent[];
/** Niveaux de talent : [nom, seuil minimal, couleur ancienne charte (ignorée)]. */
export const NIVEAUX_TALENTS = rapportsPersonnaliteJson.niveaux_talents as [
  string,
  number,
  string,
][];
export const ALERTES = rapportsPersonnaliteJson.alertes as AlerteDef[];
export const COMPORTEMENTS_CLES = rapportsPersonnaliteJson.comportements_cles as ComportementCle[];

// ---------- Motivations ----------
export type LevierId = string;
export interface Levier {
  id: LevierId;
  f: number;
  n: string;
  d: string;
  it: string[];
  t: [string, string, string];
  al: string;
  q: string;
  ok: string;
  ko: string;
}
export interface Activite {
  n: string;
  p: number;
  ids: LevierId[];
  d: string;
}
export interface StyleManagement {
  n: string;
  ids: [LevierId, number][];
  d: string;
  x: string[];
}
export interface PoleCulture {
  n: string;
  ids: LevierId[];
  d: string;
}
export const FAMILLES_LEVIERS = leviersJson.familles as { n: string; q: string }[];
export const LEVIERS = leviersJson.leviers as Levier[];
export const PAIRES_MOTIVATIONS = pairesMotivationsJson.paires as Paire[];
export const POLES = rapportsMotivationsJson.poles as Famille[];
export const ACTIVITES = rapportsMotivationsJson.activites as Activite[];
export const STYLES_MANAGEMENT = rapportsMotivationsJson.styles_management as StyleManagement[];
export const CULTURE = rapportsMotivationsJson.culture as PoleCulture[];

// ---------- Raisonnement ----------
export const TEXTES_RAISONNEMENT = textesRaisonnementJson;

// ---------- Adéquation ----------
/** Poste : p = traits clés (h = élevé attendu, toute autre valeur = bas attendu), m = 5 leviers offerts, r = raisonnement attendu. */
export interface Poste {
  n: string;
  d: string;
  p: Record<TraitId, 'h' | 'b' | 'l'>;
  m: LevierId[];
  r: number;
}
/** [question, signes rassurants, signes d'alerte]. */
export type QuestionEntretien = [string, string[], string[]];
/** Postes types : 5 du prototype puis 3 du monde agricole. */
export const POSTES_TYPES = [
  ...(postesTypesJson.postes as unknown as Poste[]),
  ...(postesAgricolesJson.postes as unknown as Poste[]),
];
export const QUESTIONS_PAR_COMPORTEMENT =
  postesTypesJson.questions_par_comportement as unknown as Record<string, QuestionEntretien>;
/** [expression régulière, drapeaux, traits attendus hauts, leviers offerts]. */
export const MOTS_CLES_ANNONCE = analyseAnnonceJson.mots_cles as [
  string,
  string,
  TraitId[],
  LevierId[],
][];
/** [expression régulière, drapeaux, critère]. */
export const CRITERES_DISCRIMINATOIRES = analyseAnnonceJson.criteres_discriminatoires as [
  string,
  string,
  string,
][];

// ---------- Normes et accords ----------
export const NORMES = normesJson;
export const FEMINISATION = feminisationJson.mots as Record<string, string>;

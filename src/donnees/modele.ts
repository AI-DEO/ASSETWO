/**
 * Modèle de données de l'application (phase 1 : stocké dans le navigateur ; phase 2 : PostgreSQL).
 * On conserve toujours les RÉPONSES BRUTES : les résultats sont recalculés par le domaine.
 */
import type { EntreeJournal, Genre, Poste, ReponseEchelle, ReponsePaire } from '../domaine';

export type Role = 'membre' | 'client' | 'candidat';
export type TestId = 'personnalite' | 'motivations' | 'raisonnement';
export const TESTS: TestId[] = ['personnalite', 'motivations', 'raisonnement'];

export interface Personne {
  id: string;
  prenom: string;
  nom: string;
  /** Genre grammatical choisi pour les accords des textes (« n » = ne pas préciser → masculin générique). */
  genre: Genre | 'n';
  posteActuel?: string;
  /** Profil fictif de démonstration (toujours vrai en phase 1). */
  fictif: boolean;
  creeLe: string;
}

interface PassationBase {
  id: string;
  personneId: string;
  etat: 'en-cours' | 'terminee';
  debut: string;
  fin?: string;
  /** Version des items et des règles au moment de la passation (traçabilité). */
  version: string;
}
export interface PassationPersonnalite extends PassationBase {
  test: 'personnalite';
  reponses: (ReponsePaire | null)[];
}
export interface PassationMotivations extends PassationBase {
  test: 'motivations';
  reponses: (ReponseEchelle | null)[];
}
export interface PassationRaisonnement extends PassationBase {
  test: 'raisonnement';
  graine: number;
  tutorielVu: boolean;
  journal: EntreeJournal[];
  /** Problème affiché et pas encore répondu (s'il est interrompu, il compte comme passé). */
  questionOuverte?: { index: number; debut: string };
}
export type Passation = PassationPersonnalite | PassationMotivations | PassationRaisonnement;

export interface Client {
  id: string;
  nom: string;
  secteur: string;
}

export interface PosteClient extends Poste {
  id: string;
  clientId: string;
  source: 'type' | 'annonce' | 'manuel';
}

export interface CandidatDeCampagne {
  personneId: string;
  colonne: number;
  refuse: boolean;
  ajouteLe: string;
}
export interface Campagne {
  id: string;
  posteId: string;
  nom: string;
  colonnes: string[];
  candidats: CandidatDeCampagne[];
  creeLe: string;
}

export interface Avis {
  id: string;
  campagneId: string;
  personneId: string;
  auteur: Role;
  etoiles: 1 | 2 | 3 | 4 | 5;
  commentaire: string;
  date: string;
}

/** Instantané complet des données (format d'export et de stockage local). */
export interface Donnees {
  schema: 1;
  personnes: Personne[];
  passations: Passation[];
  clients: Client[];
  postes: PosteClient[];
  campagnes: Campagne[];
  avis: Avis[];
}

export const COLONNES_PAR_DEFAUT = [
  'Invités',
  'À trier',
  'Entretien RH',
  'Entretien manager',
  'Embauche',
];

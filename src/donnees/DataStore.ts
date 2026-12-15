/**
 * Couche d'accès aux données.
 * Les écrans ne parlent qu'à cette interface. Phase 1 : implémentation locale (DataStoreLocal :
 * localStorage + profils fictifs générés). Phase 2 : implémentation qui appelle l'API hébergée chez OVH.
 */
import type {
  Avis,
  Campagne,
  Client,
  Donnees,
  Passation,
  Personne,
  PosteClient,
  Role,
} from './modele';

export interface DataStore {
  /** Instantané en lecture de toutes les données visibles (phase 2 : filtré selon les droits). */
  lire(): Promise<Donnees>;

  enregistrerPersonne(p: Personne): Promise<void>;
  enregistrerPassation(p: Passation): Promise<void>;
  enregistrerClient(c: Client): Promise<void>;
  enregistrerPoste(p: PosteClient): Promise<void>;
  enregistrerCampagne(c: Campagne): Promise<void>;
  enregistrerAvis(a: Avis): Promise<void>;
  supprimerAvis(id: string): Promise<void>;

  /** Rôle de démonstration choisi (phase 2 : rôle de l'utilisateur connecté). */
  lireRole(): Promise<Role>;
  changerRole(r: Role): Promise<void>;

  /** Efface tout ce que ce navigateur a enregistré et recharge les profils fictifs d'origine. */
  effacerDonneesDemo(): Promise<void>;

  /** Prévient l'interface après chaque modification. Renvoie la fonction de désabonnement. */
  abonner(ecouteur: () => void): () => void;
}

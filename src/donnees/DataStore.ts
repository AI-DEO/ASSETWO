/**
 * Couche d'accès aux données.
 * Les écrans ne parlent qu'à cette interface. Phase 1 : implémentation locale
 * (localStorage + JSON de data/). Phase 2 : implémentation qui appelle l'API hébergée chez OVH.
 * Le contenu détaillé (personnes, passations, postes, campagnes, avis) est défini à l'étape 3.
 */
export interface DataStore {
  /** Efface toutes les données de démonstration enregistrées par ce navigateur. */
  effacerDonneesDemo(): Promise<void>;
}

import { NOM_APPLICATION } from './application';

/**
 * Tous les textes d'interface sont centralisés ici (cahier des charges, § 4)
 * pour que Motival puisse les relire et les corriger sans chercher dans le code.
 */
export const libelles = {
  // Transverses
  bandeauDemo: 'Démonstration — profils fictifs',
  bandeauEtalonnage: 'Prototype — scores non étalonnés',
  logoAlt: 'Réseau Motival — Les consultants du monde agricole',
  grandTexte: 'Agrandir le texte',
  allerAuContenu: 'Aller au contenu',
  choisir: 'Choisir',
  ou: 'ou',
  voirEnTantQue: 'Voir en tant que',
  roles: { candidat: 'Candidat', membre: 'Membre Motival', client: 'Client' },
  reinitialiserCourt: 'Réinitialiser',
  reinitialiserSuite: 'la démonstration',
  reinitialiserConfirmer: 'Tout effacer ? Cliquez pour confirmer',
  chargement: 'Chargement…',

  // Accueil
  titreAccueil: `${NOM_APPLICATION} — démonstration`,
  accrocheAccueil: ['Votre profil,', 'en ', 'trois', ' temps.'] as const,
  introAccueil:
    "Trente minutes pour révéler votre façon d'agir, ce qui vous fait avancer et votre manière de résoudre un problème. Sans piège, sans bonne réponse.",
  commencer: 'Commencer →',
  quiVoitResultats: 'Qui verra mes résultats ?',
  reponseResultats:
    'Vous, et le consultant Motival qui vous accompagne. Vos résultats préparent un échange : ils ne décident jamais à votre place.',
  sousTitreTests: 'Les trois tests',
  tests: [
    { id: 'personnalite', titre: 'Personnalité', detail: '70 paires de phrases · 8 min' },
    { id: 'motivations', titre: 'Motivations', detail: '90 situations comparées · 10 min' },
    { id: 'raisonnement', titre: 'Raisonnement', detail: '12 problèmes de logique · 12 min' },
  ],
  aideDecision:
    "Une aide à la réflexion et à l'entretien, jamais une décision automatique. Aucune donnée réelle : les réponses restent dans votre navigateur.",

  // Espace recruteur (tableau de bord provisoire, complété à l'étape 7)
  recruteurTitre: { membre: 'Espace membre Motival', client: 'Espace client' },
  recruteurIntro:
    "Postes, campagnes et candidats de démonstration. Les résultats sont une aide à la réflexion et à l'entretien : aucune décision automatique.",
  campagnesEnCours: 'Campagnes en cours',
  vivier: 'Vivier de candidats',
  colonnesVivier: ['Nom', 'Poste actuel', 'Tests terminés', 'Rapports'] as const,
  testsCourts: {
    personnalite: 'Personnalité',
    motivations: 'Motivations',
    raisonnement: 'Raisonnement',
  },
  candidatsCompte: (n: number) => `${n} candidat${n > 1 ? 's' : ''}`,

  // Page design
  titreDesign: 'Design system « Plein champ »',

  // Page introuvable
  page404Titre: 'Page introuvable',
  page404Texte: "Cette page n'existe pas ou a été déplacée.",
  retourAccueil: "Revenir à l'accueil",

  // Rapports A4
  rapports: {
    retour: 'Retour',
    telecharger: 'Télécharger le PDF',
    aideImpression:
      'Dans la fenêtre qui s’ouvre, choisissez « Enregistrer au format PDF » comme destination (format A4, marges : aucune).',
    introuvable: 'Ce rapport n’existe pas.',
    testNonTermine:
      'Le test correspondant n’est pas encore terminé : le rapport sera disponible ensuite.',
    mesRapports: 'Mes rapports',
    mesRapportsAide: 'Vos rapports au format A4, à consulter ou à télécharger en PDF.',
    ouvrir: 'Ouvrir',
    nonDisponible: 'Après le test',
    rapportsDe: 'Rapports',
  },
} as const;

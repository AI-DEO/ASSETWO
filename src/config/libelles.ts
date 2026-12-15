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

  // Page design
  titreDesign: 'Design system « Plein champ »',

  // Page introuvable
  page404Titre: 'Page introuvable',
  page404Texte: "Cette page n'existe pas ou a été déplacée.",
  retourAccueil: "Revenir à l'accueil",
} as const;

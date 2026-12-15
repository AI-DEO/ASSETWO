import { NOM_APPLICATION } from './application';

/**
 * Tous les textes d'interface sont centralisés ici (cahier des charges, § 4)
 * pour que Motival puisse les relire et les corriger sans chercher dans le code.
 */
export const libelles = {
  titreAccueil: `${NOM_APPLICATION} — démonstration`,
  bandeauDemo: 'Démonstration — profils fictifs',
  bandeauEtalonnage: 'Prototype — scores non étalonnés',
  logoAlt: 'Réseau Motival — Les consultants du monde agricole',
  introAccueil:
    'Cette application accompagne les consultants du Réseau Motival et leurs clients : trois tests pour mieux connaître une personne, des rapports clairs et une aide pour préparer les entretiens.',
  sousTitreTests: 'Les trois tests',
  tests: [
    {
      id: 'personnalite',
      titre: 'Personnalité',
      duree: 'environ 8 minutes',
      description: '70 paires de phrases : choisissez celle qui vous ressemble le plus au travail.',
    },
    {
      id: 'motivations',
      titre: 'Motivations',
      duree: 'environ 10 minutes',
      description: '90 comparaisons de situations : ce qui vous donne envie de vous investir.',
    },
    {
      id: 'raisonnement',
      titre: 'Raisonnement',
      duree: 'environ 12 minutes',
      description:
        '12 problèmes de logique qui s’adaptent à vos réponses, après un court entraînement.',
    },
  ],
  bientot: 'Bientôt disponible',
  aideDecision:
    "Les résultats sont une aide à la réflexion et à l'entretien. Ils ne remplacent jamais le jugement d'un professionnel et ne servent jamais à écarter automatiquement une personne.",
  confidentialite:
    'Aucune donnée réelle : les réponses saisies restent dans votre navigateur et peuvent être effacées à tout moment.',
  page404Titre: 'Page introuvable',
  page404Texte: "Cette page n'existe pas ou a été déplacée.",
  retourAccueil: "Revenir à l'accueil",
} as const;

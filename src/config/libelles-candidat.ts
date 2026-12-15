/**
 * Textes du parcours candidat (docs/02-experience-candidat.md). Centralisés pour relecture par Motival.
 * Ton : rassurant, concret, sans jugement. Le candidat est vouvoyé.
 */
import type { TestId } from '../donnees/modele';

export const lc = {
  pause: 'Pause',
  retourTableau: 'Retour à mes tests',
  precedente: '← Question précédente',
  commencerTest: 'Commencer le test',
  reprendreTest: 'Reprendre',
  voirResultat: 'Terminé',
  continuer: 'Continuer',

  // Identité
  identiteTitre: 'Faisons connaissance',
  identiteIntro:
    'Votre prénom sert à personnaliser vos rapports. Pour cette démonstration, vous pouvez utiliser un prénom fictif.',
  prenom: 'Prénom',
  nom: 'Nom',
  genreQuestion: 'Accorder les textes',
  genres: { f: 'au féminin', m: 'au masculin', n: 'ne pas préciser' },
  genreAide: 'Uniquement pour écrire « il » ou « elle » dans vos rapports.',
  prenomObligatoire: 'Indiquez un prénom pour continuer.',
  valider: 'Continuer →',
  confidentialite:
    'Démonstration : vos réponses restent dans ce navigateur et peuvent être effacées à tout moment (« Réinitialiser » en haut de page).',

  // Tableau de bord
  tableauTitre: (prenom: string) => `Bonjour ${prenom} !`,
  tableauIntro:
    'Trois tests, dans l’ordre que vous voulez. Vous pouvez faire une pause à tout moment : tout est enregistré au fil de vos réponses.',
  etats: { 'a-faire': 'À faire', 'en-cours': 'En cours', terminee: 'Terminé' },
  progression: (fait: number, total: number) => `${fait} / ${total}`,
  tousTermines: 'Bravo, les trois tests sont terminés. Merci pour votre temps !',
  modifierIdentite: 'Modifier mon prénom',

  // Consignes communes
  dureeEstimee: 'Durée estimée',
  pasDeBonneReponse: 'Il n’y a pas de bonne ou de mauvaise réponse.',
  pausePossible:
    'Vous pouvez faire une pause entre deux questions : vous reprendrez au même endroit.',
  raccourcis: 'Au clavier',

  // Personnalité
  personnalite: {
    titre: 'Personnalité',
    duree: 'Environ 8 minutes · 70 paires',
    consigne:
      'Pour chaque paire, choisissez la phrase qui vous ressemble le plus dans votre vie professionnelle. Répondez spontanément.',
    question: 'Laquelle vous ressemble le plus ?',
    lesDeux: 'Les deux',
    aucune: 'Aucune des deux',
    touches:
      '← ou 1 : phrase A · → ou 2 : phrase B · ↑ : les deux · ↓ : aucune · Retour arrière : question précédente',
  },
  // Motivations
  motivations: {
    titre: 'Motivations',
    duree: 'Environ 10 minutes · 90 comparaisons',
    consigne:
      'Deux situations de travail vous sont proposées. Indiquez laquelle vous donnerait le plus envie de vous investir, et à quel point.',
    question: 'Laquelle vous donnerait le plus envie de vous investir ?',
    echelle: ['Nettement A', 'Plutôt A', 'Plutôt B', 'Nettement B'] as const,
    echelleCourte: [
      ['Nettement', 'A'],
      ['Plutôt', 'A'],
      ['Plutôt', 'B'],
      ['Nettement', 'B'],
    ] as const,
    touches:
      '1 : nettement A · 2 : plutôt A · 3 : plutôt B · 4 : nettement B · Retour arrière : question précédente',
    miParcoursTitre: 'Vous êtes à mi-parcours !',
    miParcoursTexte:
      'C’est le bon moment pour souffler un peu, boire un verre d’eau ou vous étirer.',
    faireUnePause: 'Faire une pause',
  },
  // Raisonnement
  raisonnement: {
    titre: 'Raisonnement',
    duree: 'Environ 12 minutes · 4 exemples puis 12 problèmes',
    consigne:
      'Chaque problème suit une règle logique : trouvez la figure ou le nombre qui complète la série. Les problèmes s’adaptent à vos réponses : il est normal d’en trouver certains difficiles.',
    regles: [
      '60 secondes par problème, une barre vous indique le temps restant.',
      'Glissez la réponse dans la case vide, ou touchez-la puis « Valider ».',
      'Vous pouvez passer un problème, mais pas revenir en arrière.',
      'Une pause pendant un problème le compte comme passé : faites-la plutôt entre deux problèmes.',
    ],
    tutorielTitre: (n: number, total: number) => `Exemple ${n} sur ${total}`,
    tutorielIntro: 'Sans chronomètre : prenez le temps de comprendre la règle.',
    questionTableau: 'Quelle figure complète le tableau ?',
    questionSuite: 'Quel nombre complète la suite ?',
    caseVide: 'Case à compléter',
    caseRemplie: (descr: string) => `Case complétée : ${descr}`,
    propositions: 'Propositions',
    valider: 'Valider',
    passer: 'Passer',
    bravo: 'Bonne réponse !',
    rate: 'Ce n’était pas tout à fait ça.',
    exempleSuivant: 'Exemple suivant',
    compris: 'J’ai compris, je commence',
    pretTitre: 'Prêt ?',
    pretTexte:
      'Les 12 problèmes vont s’enchaîner. Le chronomètre démarre à l’affichage de chaque problème.',
    lancer: 'Lancer le test',
    tempsRestant: 'Temps restant',
    suivant: 'Problème suivant',
    touches: '← → : choisir une proposition · Entrée : valider',
    lignes: (i: number, j: number) => `ligne ${i}, colonne ${j}`,
  },

  // Paliers (progression motivante)
  palier: (restant: number, total: number) =>
    restant === Math.floor(total / 2)
      ? 'Vous êtes à mi-parcours.'
      : restant === 20 || restant === 10
        ? `Plus que ${restant} !`
        : restant === 1
          ? 'Dernière question !'
          : '',

  // Fin de test
  finTitre: 'Test terminé, merci !',
  finStyle: (style: string, mots: string) =>
    `Votre style dominant : ${style} (${mots.toLowerCase()}).`,
  finStylePersonnalite:
    'Votre rapport détaillera vos points d’appui et la façon dont vous travaillez avec les autres.',
  finMoteurs: (liste: string) => `Ce qui vous donne le plus d’énergie : ${liste}.`,
  finMoteursSuite:
    'Ces moteurs vous aideront à repérer les missions et les environnements qui vous conviennent.',
  finRaisonnement: (approche: string) =>
    `Votre façon d’aborder les problèmes : ${approche.toLowerCase()}.`,
  finRaisonnementSuite:
    'Le raisonnement ne mesure ni vos connaissances ni votre expérience : c’est une photographie, à un moment donné.',
  testSuivant: (titre: string) => `Passer au test « ${titre} » →`,
  voirMonProfil: 'Voir mon profil',

  // Espace candidat (profil croisé)
  espace: {
    titre: 'Mon profil',
    evaluations: (n: number) => `${n} test${n > 1 ? 's' : ''} terminé${n > 1 ? 's' : ''} sur 3`,
    synthese: 'Synthèse',
    syntheseAide: 'Touchez un anneau pour aller à la partie correspondante.',
    anneaux: {
      personnalite: ['Personnalité', 'Comment vous agissez'],
      motivations: ['Motivations', 'Ce qui vous anime'],
      raisonnement: ['Raisonnement', 'Comment vous raisonnez'],
    },
    aFaire: 'À faire',
    style: 'Style personnel',
    moteurUn: 'Moteur n° 1',
    potentiel: 'Potentiel',
    sectionProfil: 'Profil',
    sectionMoteurs: 'Moteurs',
    sectionLogique: 'Logique',
    comportements: 'Vos comportements clés',
    vueBulles: 'Personnalité',
    vueGrille: 'Personnalité + motivations',
    aideBulles:
      'Comment s’expriment vos 15 comportements, comparés à une population de référence (provisoire).',
    aideGrille:
      'Chaque comportement est placé selon votre aisance (personnalité, axe vertical) et l’envie qu’il suscite (motivations, axe horizontal).',
    axeAisance: ['Demande un effort', 'Vous est facile'],
    axeEnvie: ['Peu stimulant', 'Vous donne envie'],
    detailVide: 'Touchez un comportement pour en voir le détail.',
    aisance: 'Aisance',
    envie: 'Envie',
    lectureZones: 'Lecture par zone',
    aucunDansZone: 'Aucun comportement dans cette zone.',
    pointsForts: 'Vos points forts',
    pointsFortsAide: 'Ce que l’on remarque chez vous, regroupé en trois thèmes.',
    motsCles: 'Vos mots-clés',
    pistes: 'Vos pistes de progrès',
    motivePlus: 'Ce qui vous motive le plus',
    motiveMoins: 'Ce qui vous motive le moins',
    energie: 'Ce qui vous donne de l’énergie',
    stabilite: 'Stabilité',
    mouvement: 'Mouvement',
    activites: 'Les activités que vous privilégiez',
    environnement: 'L’environnement qui vous convient',
    management: 'Management',
    managementAide:
      'Le style que vous adoptez naturellement avec une équipe, et celui que vous attendez de votre responsable.',
    adopte: 'Style adopté',
    attendu: 'Style attendu',
    culture: 'Culture d’organisation',
    privilegiee: 'privilégiée',
    compatible: 'compatible',
    secondaire: 'secondaire',
    raisonnementTitre: 'Votre façon de raisonner',
    raisonnementAide: (n: number) =>
      `Potentiel de raisonnement ${n} / 10, situé sur la répartition d’une population de référence (provisoire).`,
    taches: 'Tâches privilégiées',
    decision: 'Prise de décision',
    apprentissage: 'Style d’apprentissage',
    histogramme: (n: number) => `Répartition des notes de 1 à 10 ; votre note : ${n}`,
    pasDePersonnalite: 'Passez d’abord le test de personnalité pour découvrir votre profil.',
    testsAFinir: 'Terminez les autres tests pour compléter votre profil.',
  },
} as const;

export const TITRES_TESTS: Record<TestId, string> = {
  personnalite: lc.personnalite.titre,
  motivations: lc.motivations.titre,
  raisonnement: lc.raisonnement.titre,
};

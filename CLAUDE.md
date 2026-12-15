# CLAUDE.md — Application d'évaluation du Réseau Motival

Ce fichier est lu par Claude Code au début de chaque session. Il fixe le contexte, les règles non négociables et la façon de travailler. Tout le projet est **en français** (code commenté en français, interface, documentation, messages de commit).

## 1. Le projet en bref

- **Pour qui** : le **Réseau Motival** (cabinet de formation et d'accompagnement des équipes terrain, notamment dans l'agrodistribution et le conseil agricole). L'application est utilisée par les **membres (consultants) Motival** et par **leurs clients** (entreprises qui recrutent ou accompagnent leurs équipes). Elle n'est **pas vendue** pour l'instant.
- **Quoi** : une plateforme d'évaluation prédictive en trois tests, avec rapports et aide au recrutement :
  1. **Personnalité** : 70 paires d'affirmations en choix forcé → 20 traits notés de 1 à 10.
  2. **Motivations** : 90 comparaisons de situations → 20 leviers notés de 1 à 10.
  3. **Raisonnement** : 12 problèmes adaptatifs chronométrés → note de potentiel de 1 à 10.
  4. **5 rapports** A4 (personnalité complète, comportements clés, motivations, raisonnement, adéquation à un poste), un **espace candidat** (profil croisé) et un **espace recruteur** (postes, campagnes, comparaison, guide d'entretien).
- **Nom de l'application** : à définir avec Motival. Nom de code du dépôt : ASSETWO. Ne pas afficher « ASSETWO » dans l'interface tant que le nom n'est pas choisi ; utiliser « Motival Profils » comme libellé provisoire, centralisé dans une seule constante.

## 2. Phase actuelle : prototype statique (phase 1)

- Application **100 % statique** publiée sur **GitHub Pages**, sans serveur ni base de données.
- **Uniquement des profils fictifs** (générés ou saisis pour la démo). Aucune donnée réelle de candidat. Les réponses d'un testeur restent dans son navigateur (`localStorage`) et peuvent être effacées d'un clic.
- Prévoir dès maintenant une **couche d'accès aux données** (interface `DataStore` ou équivalent) avec une implémentation locale. En phase 2 on la remplacera par une API + base de données hébergée chez **OVH** (France), sans toucher aux écrans.
- La logique de calcul des scores et la génération des rapports doivent être des **modules purs** (entrées → sorties, sans DOM), testés unitairement, pour être réutilisables côté serveur plus tard.

## 3. Règles non négociables

### Propriété intellectuelle (AssessFirst)
On s'inspire des **méthodes** et de la **structure** des outils du marché (choix forcé, ipsatif, adaptatif, rapports par pages). On ne copie **jamais** :
- les items, questions, textes de rapport, noms de produits ou de concepts d'AssessFirst (SWIPE, DRIVE, BRAIN, Talent Cloud, noms de styles, etc.) ;
- leur charte graphique, leurs titres ou leur mise en page à l'identique.
Nos items de personnalité viennent de l'**IPIP-NEO-120** (domaine public, traduction française sous licence MIT). Tous les autres contenus (situations de motivation, problèmes de raisonnement, textes des rapports) sont **rédigés par nous** et se trouvent dans `data/`.

### RGPD et données personnelles
- Phase 1 : aucune donnée réelle, mention visible « Démonstration — profils fictifs ».
- Phase 2 (à préparer dans l'architecture, pas à coder maintenant) : hébergement en France/UE, consentement explicite du candidat, information sur la finalité, durée de conservation limitée (ex. 24 mois), droit d'accès, de rectification et d'effacement, journal des accès, chiffrement, export des données du candidat.
- Ne jamais demander d'informations sensibles (santé, origine, religion, opinions, handicap, âge, situation familiale).

### Décision humaine et AI Act
- Les résultats sont une **aide à la décision**, jamais une décision automatique. Aucun rejet automatique d'un candidat sur la base d'un score.
- Le recrutement est un usage **à haut risque** au sens de l'AI Act (annexe III) ; les obligations s'appliquent à partir du 2 décembre 2027. Préparer : transparence envers le candidat, documentation de la méthode, supervision humaine, traçabilité.
- Toujours afficher « Prototype — scores non étalonnés » tant que l'étalonnage (300 à 500 personnes) et la validation par un psychométricien ne sont pas faits.
- Détecter et signaler les critères discriminatoires dans les fiches de poste (âge, sexe, origine, etc.), comme le fait déjà le prototype recruteur.

### Contenu et ton
- Textes bienveillants, concrets, sans jugement de valeur. Parler de « tendances » et de « préférences », jamais de « défauts ».
- Accord au féminin et au masculin selon le genre déclaré par la personne (mécanisme `{P}`, `{il}`, `{lui}`, `{le}` déjà en place dans les données).
- Pas de profil réel de qui que ce soit dans le dépôt. Les exemples s'appellent « Camille Exemple », etc.

## 4. Où trouver quoi

| Sujet | Fichier |
|---|---|
| Contexte, règles détaillées | `docs/00-contexte-et-regles.md` |
| Cahier des charges (rôles, parcours, écrans, exigences, choix d'architecture) | `docs/01-cahier-des-charges.md` |
| Expérience candidat pendant les tests (**priorité**) | `docs/02-experience-candidat.md` |
| Test de personnalité | `docs/03-test-personnalite.md` |
| Test de motivations | `docs/04-test-motivations.md` |
| Test de raisonnement | `docs/05-test-raisonnement.md` |
| Les 5 rapports et l'espace candidat | `docs/06-rapports-et-espace-candidat.md` |
| Espace recruteur et calcul d'adéquation | `docs/07-espace-recruteur-et-adequation.md` |
| Design system Motival | `docs/08-design-system-motival.md` |
| Feuille de route | `docs/09-feuille-de-route.md` |
| Prompts prêts à coller | `docs/10-prompts-de-demarrage.md` |
| Banques de données (items, textes, postes) | `data/` (JSON) |
| Prototypes d'origine (référence de logique, pas de style) | `reference/prototypes/` |

Les prototypes de `reference/prototypes/` sont des pages autonomes faites pour valider la logique. Ils portent l'ancienne charte AIDEO (orange/turquoise) : **ne pas reprendre leur style**, appliquer le design system Motival. Leur logique de calcul fait foi, sauf si une spec de `docs/` dit autre chose.

## 5. Façon de travailler

1. **Lire** la spec concernée dans `docs/` avant de coder. En cas d'ambiguïté, proposer une interprétation et la noter dans `docs/decisions.md` (journal des décisions, à créer au premier choix).
2. **Petites étapes** : une fonctionnalité par branche et par pull request, en suivant `docs/09-feuille-de-route.md`.
3. **Tests** : chaque fonction de calcul (scores, adéquation, niveaux, styles) a des tests unitaires avec des cas chiffrés. Lancer les tests avant chaque commit.
4. **Accessibilité** : navigation au clavier, contrastes AA, `aria-label` sur les graphiques, respect de `prefers-reduced-motion`. Les tests doivent être faisables sur téléphone.
5. **Vérifier visuellement** : capture d'écran (Playwright) des écrans modifiés, sur mobile (390 px) et bureau (1280 px), avant d'ouvrir la PR.
6. **Pas de dépendance lourde sans raison** : justifier chaque bibliothèque ajoutée dans la PR.
7. **Données** : ne jamais modifier les textes de `data/` sans le dire explicitement dans la PR (ce sont des contenus validés).

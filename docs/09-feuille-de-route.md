# Feuille de route

Chaque étape = une ou plusieurs PR, validées par Fred (et Motival) avant de passer à la suivante. Durées indicatives en sessions Claude Code.

## Phase 1 — Prototype statique sur GitHub Pages (profils fictifs)

| # | Étape | Livrable | Critère de validation |
|---|---|---|---|
| 0 | **Architecture** | `docs/architecture.md` (recommandation + alternative), squelette du projet, lint, tests, déploiement GitHub Pages automatique | une page « Bonjour Motival » en ligne sur GitHub Pages |
| 1 | **Design system** | jetons CSS Motival, composants de base (boutons, cartes, champs, pastilles, barre de progression, bandeau démo), page `/design` | Fred valide la page `/design` ; montrer à Motival |
| 2 | **Domaine : calculs** | modules purs personnalité, motivations, raisonnement (+ générateur), adéquation, `normes.json`, féminisation ; tests unitaires avec instantanés issus des prototypes | les tests passent ; mêmes résultats que les prototypes sur 5 jeux de réponses |
| 3 | **Données et DataStore** | interface `DataStore`, implémentation locale (localStorage + JSON), 12-24 candidats fictifs déterministes, sélecteur de rôle | on bascule de rôle et on retrouve les mêmes données après rechargement |
| 4 | **Expérience candidat** ⭐ | accueil, identité, tableau de bord des 3 tests, test de personnalité, test de motivations, tutoriel + test de raisonnement, pause / reprise, écrans de fin | parcours complet sur téléphone, au clavier ; tests Playwright de bout en bout |
| 5 | **Espace candidat** | synthèse profil croisé (anneaux, talents en bulles / grille 10×10, moteurs, logique), « Mes rapports » | Fred passe les 3 tests et retrouve son espace |
| 6 | **Rapports 1 à 4** | personnalité, comportements clés, motivations, raisonnement ; aperçu écran + PDF A4 | PDF propres, pages non coupées, comparés aux prototypes |
| 7 | **Espace recruteur** | postes (types, annonce + alerte discrimination, édition), campagnes en colonnes, fiche candidat, comparaison, vivier, export CSV | démonstration complète avec les candidats fictifs |
| 8 | **Rapport 5 et guide d'entretien** | rapport d'adéquation + guide d'entretien imprimable | utilisable en entretien réel (sur profil fictif) |
| 9 | **Postes du monde agricole** | 5 postes types Motival + profils fictifs associés | validés par un consultant Motival |
| 10 | **Recette Motival** | corrections après tests par 3-5 membres Motival | liste de retours traitée |

## Phase 2 — Mise en production (après validation du parcours)

1. Choix de l'hébergement OVH (VPS ou Public Cloud), PostgreSQL, sauvegardes.
2. API + authentification (lien magique par e-mail), rôles et cloisonnement des données.
3. Implémentation `DataStore` distante, migration sans changer les écrans.
4. Invitations par e-mail, relances, consentement, mentions RGPD, suppression automatique.
5. Journal des accès, export des données d'un candidat, AIPD, registre des traitements.
6. PDF côté serveur si nécessaire.

## Phase 3 — Fiabilité scientifique

1. Collecte de 300 à 500 passations consenties, export anonymisé des réponses brutes.
2. Calcul des normes, mise à jour de `normes.json`, version des normes enregistrée avec chaque résultat.
3. Validation par un psychométricien (fidélité, validité, biais).
4. Retrait de la mention « non étalonnés » uniquement après validation.
5. Préparation de la conformité AI Act (documentation technique, supervision humaine) avant décembre 2027.

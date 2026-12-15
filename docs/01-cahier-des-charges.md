# Cahier des charges

## 1. Rôles

| Rôle | Qui | Ce qu'il fait |
|---|---|---|
| **Administrateur Motival** | 1 à 2 personnes chez Motival | gère les membres, les clients, les postes types, les textes et les normes |
| **Membre Motival** (consultant) | les ~11 consultants du réseau | crée des clients, des postes et des campagnes pour eux, invite des candidats, lit tous les rapports, prépare et mène les entretiens, accompagne des collaborateurs déjà en poste (bilan, développement) |
| **Client** (recruteur ou manager) | entreprises accompagnées par Motival | voit ses postes et ses campagnes, ses candidats, les rapports partagés par le membre Motival, note et commente, fait avancer les candidats dans les colonnes |
| **Candidat / collaborateur** | personne évaluée | reçoit une invitation, passe les tests, voit son espace et ses rapports (version candidat) |

En phase 1 (statique), il n'y a pas d'authentification : un **sélecteur de rôle** en haut de page (« Voir en tant que : Membre Motival / Client / Candidat ») permet la démonstration. Le code doit déjà organiser les écrans et les droits par rôle pour brancher une vraie authentification en phase 2.

## 2. Parcours principaux

### Parcours A — Candidat (priorité n° 1)
1. Arrive par un lien d'invitation (phase 1 : page « Commencer un test de démonstration »).
2. Page d'accueil : qui l'invite, pourquoi, durée totale (~25 min), ce que mesurent les tests, ce qu'il verra à la fin, confidentialité.
3. Renseigne prénom, nom, genre grammatical (« Accorder les textes au féminin / au masculin / ne pas préciser »).
4. Tableau de bord des 3 tests : état (à faire, en cours, terminé), durée estimée, reprise possible là où il s'est arrêté.
5. Passe chaque test (voir `02-experience-candidat.md`).
6. Écran de fin de test avec un premier retour positif (2-3 phrases), puis accès à son espace.
7. **Espace candidat** : synthèse (profil croisé) + onglet « Mes rapports » (téléchargement PDF des rapports que le membre Motival a choisi de partager).

### Parcours B — Membre Motival
1. Tableau de bord : clients, campagnes actives, candidats à relire.
2. Crée un client, puis un **poste** (depuis un poste type, depuis une annonce collée avec alerte discrimination, ou à la main : traits attendus haut/bas, leviers offerts, niveau de raisonnement attendu).
3. Crée une **campagne** pour ce poste et invite des candidats (phase 1 : candidats fictifs).
4. Suit la campagne en colonnes (Invités / À trier / Entretien RH / Entretien manager / Embauche, étapes ajoutables), tri par adéquation, filtres.
5. Ouvre une **fiche candidat** : anneaux d'adéquation, « Qui est… », traits clés, moteurs, raisonnement, questions d'entretien, liens vers les 5 rapports.
6. **Prépare l'entretien** : guide imprimable (6 comportements clés max, questions, grille rassurant / alerte, note 1-4, zone de notes).
7. Compare 2-3 candidats côte à côte.
8. Partage des rapports avec le client et le candidat (case à cocher par rapport).
9. Exporte la campagne en CSV (option anonymisée).

### Parcours C — Client
Comme B, en lecture et annotation : il ne crée pas de poste seul en phase 1 (le membre Motival le fait avec lui), il note (1-5 étoiles + commentaire), déplace les candidats, refuse avec un e-mail personnalisable (phase 1 : simple aperçu, rien n'est envoyé).

### Parcours D — Accompagnement d'un collaborateur (hors recrutement)
Un membre Motival invite un collaborateur déjà en poste : mêmes tests, mêmes rapports, sans campagne ni adéquation. Prévoir le modèle de données, l'écran peut venir plus tard.

## 3. Écrans (liste de référence)

**Candidat** : accueil d'invitation · identité · tableau de bord des tests · consignes de chaque test · écran de test (personnalité, motivations, raisonnement + tutoriel) · pause / reprise · fin de test · espace candidat (synthèse) · mes rapports · page « Méthode et confidentialité ».

**Membre / client** : tableau de bord · clients · postes (liste, création, édition) · campagnes (colonnes) · fiche candidat · comparaison · guide d'entretien · rapports (5) · vivier (tous les candidats) · export · paramètres (phase 2).

**Transverses** : page `/design` (design system), bandeau « Démonstration », page 404, mentions.

## 4. Exigences fonctionnelles clés

- Les 3 tests peuvent être passés dans n'importe quel ordre, interrompus et repris (sauf une question de raisonnement en cours, qui compte comme passée).
- Les scores sont calculés par des modules purs à partir des réponses brutes ; on conserve toujours les réponses brutes (item, choix, temps de réponse).
- Les 5 rapports sont générés à partir des scores et des banques de textes de `data/`, consultables à l'écran et **téléchargeables en PDF A4** fidèle (une page HTML = une page A4).
- L'adéquation à un poste fonctionne même si un test manque (pondération recalculée, mention « incomplet »).
- 12 candidats fictifs au minimum, crédibles et variés, générés de façon déterministe (graine fixe), sur des postes du monde agricole et des TPE/collectivités.
- Tout le texte d'interface est centralisé (fichier de libellés) pour faciliter les corrections.

## 5. Exigences non fonctionnelles

- **Hébergement phase 1** : GitHub Pages (site statique, chemins relatifs ou `base` configurée pour `/ASSETWO/`), déploiement automatique par GitHub Actions à chaque fusion sur `main`.
- **Performance** : premier affichage < 2 s en 4G ; tests utilisables hors connexion une fois chargés.
- **Compatibilité** : derniers Chrome, Edge, Firefox, Safari ; iOS et Android ; écrans dès 360 px.
- **Accessibilité** : RGAA / WCAG 2.1 AA visé (clavier, contrastes, lecteurs d'écran, alternative au glisser-déposer).
- **Qualité** : tests unitaires des calculs, tests de bout en bout (Playwright) des 3 parcours de test, lint et formatage automatiques.
- **Portabilité** : aucune dépendance à un service propriétaire en phase 1 ; en phase 2, base PostgreSQL et API déployables sur OVH (VPS ou Public Cloud).

## 6. Choix d'architecture (à proposer par Claude Code)

L'architecture est laissée à Claude Code. Avant d'écrire du code, il rédige `docs/architecture.md` avec **une recommandation argumentée et une alternative**, selon ces critères :

1. Phase 1 entièrement statique sur GitHub Pages.
2. Passage simple en phase 2 vers : API + PostgreSQL + authentification (e-mail / lien magique), hébergés chez OVH en France.
3. Logique métier (scores, adéquation, assemblage des textes) en **TypeScript** dans un module indépendant de l'interface, partageable entre navigateur et serveur.
4. Génération de PDF A4 fiable (côté navigateur en phase 1 ; possibilité de la faire côté serveur en phase 2, ex. navigateur sans tête).
5. Écosystème courant et documenté, maintenable par une petite équipe, coût d'hébergement faible.
6. Graphiques en SVG maîtrisé (radar, anneaux, matrices 2×2, grille 10×10, histogrammes) plutôt qu'une grosse bibliothèque.

Pistes possibles (non imposées) : Vite + React (ou Svelte) + TypeScript en SPA, routage par hash pour GitHub Pages ; ou Astro/Next en export statique. Pour la phase 2 : même front + API Node (Fastify/Hono) ou framework full-stack, PostgreSQL, Docker sur OVH.

Structure attendue (indicative) :

```
src/
  domaine/        # calculs purs : personnalite, motivations, raisonnement, adequation, normes, textes
  donnees/        # DataStore (interface) + implémentation locale (localStorage + JSON)
  interface/      # composants, écrans par rôle
  rapports/       # gabarits des 5 rapports + export PDF
  styles/         # jetons du design system Motival
data/             # banques JSON validées (ne pas modifier sans le signaler)
tests/
```

## 7. Hors périmètre de la phase 1

Authentification réelle, envoi d'e-mails, base de données, paiement, multilingue, IA générative, présélection vocale ou écrite par IA, prise de rendez-vous.

# Architecture

Document rédigé à l'étape 0 (Prompt 0), selon les critères de `docs/01-cahier-des-charges.md`, section 6. À relire avec Fred ; les choix sont réversibles tant que l'étape 4 (expérience candidat) n'est pas engagée.

## En une phrase

Une **application web d'une seule page** (Vite + React + TypeScript), publiée telle quelle sur GitHub Pages en phase 1, dont **toute la logique métier vit dans un dossier `src/domaine/` pur** qu'on pourra réutiliser tel quel côté serveur en phase 2, et dont **les écrans ne parlent aux données qu'à travers une interface `DataStore`**.

## 1. Recommandation : Vite + React + TypeScript (SPA)

### Ce que c'est

| Brique | Choix | Rôle |
|---|---|---|
| Langage | **TypeScript** (strict) | types partagés entre écrans, calculs et futur serveur |
| Construction | **Vite** | serveur de développement instantané, construction d'un site statique dans `dist/` |
| Interface | **React 19** | écrans et composants |
| Routage | **React Router**, mode « hash » (`/#/candidat/...`) | fonctionne sur GitHub Pages sans configuration serveur |
| Tests unitaires | **Vitest** + Testing Library | calculs du domaine (cas chiffrés) et composants |
| Tests de bout en bout | **Playwright** | parcours réels sur téléphone (390 px) et bureau (1280 px) |
| Qualité | **ESLint** + **Prettier** | lint et formatage automatiques ; règle qui interdit au domaine d'importer React ou le navigateur |
| Graphiques | **SVG écrit à la main** (composants React) | radar, anneaux, matrices 2×2, grille 10×10, histogrammes ; aucune bibliothèque de graphiques |
| PDF | **CSS `@page` A4 + impression du navigateur** | une `<section class="page">` = une page A4 ; « Enregistrer en PDF » |
| Hébergement phase 1 | **GitHub Pages** via GitHub Actions | publication à chaque fusion sur `main` |

### Pourquoi, critère par critère

1. **100 % statique** : `npm run build` produit des fichiers HTML/JS/CSS dans `dist/`, rien d'autre. Les chemins sont relatifs (`base: './'`) et le routage par `#` : le même build marche sur `https://ai-deo.github.io/ASSETWO/` et à la racine d'un futur domaine Motival.
2. **Passage simple en phase 2** : le front ne change pas. On ajoute un dossier `serveur/` (API) qui importe le même `src/domaine/`, et on remplace l'implémentation locale de `DataStore` par une implémentation qui appelle l'API (voir § 3).
3. **Logique métier TypeScript indépendante de l'interface** : `src/domaine/` ne contient que des fonctions « entrées → sorties ». ESLint y interdit `window`, `document`, `localStorage`, `fetch` et tout import de React ou des autres dossiers. C'est ce qui permet de recalculer un score côté serveur avec exactement le même code.
4. **PDF A4 fiable** : les rapports sont des pages HTML au format A4 (CSS `@page`, `break-inside: avoid`). En phase 1, le navigateur imprime en PDF (rendu vectoriel, texte sélectionnable, poids léger, bien meilleur que html2canvas + jsPDF des prototypes). En phase 2, la **même page** peut être rendue en PDF côté serveur par un navigateur sans tête (Playwright/Chromium) pour l'envoyer par e-mail ou l'archiver.
5. **Écosystème courant** : React, Vite et TypeScript sont les outils front les plus répandus ; documentation abondante, facile de trouver un développeur pour reprendre le projet. Coût d'hébergement phase 1 : nul (GitHub Pages).
6. **Graphiques SVG maîtrisés** : chaque graphique est un petit composant SVG avec `aria-label`, lisible en noir et blanc, aux couleurs Motival. Pas de Chart.js / D3 : moins de poids, rendu identique à l'écran et dans le PDF.

### Dépendances ajoutées et justification

| Paquet | Pourquoi |
|---|---|
| `react`, `react-dom` | interface (choix d'architecture) |
| `react-router` | routage par `#` compatible GitHub Pages, écrans par rôle |
| `vite`, `@vitejs/plugin-react`, `typescript` | construction et typage |
| `vitest`, `jsdom`, `@testing-library/*` | tests unitaires (calculs et composants) |
| `@playwright/test` | tests de bout en bout et captures d'écran |
| `eslint`, `typescript-eslint`, `eslint-plugin-react-hooks`, `@eslint/js`, `globals`, `prettier` | lint et formatage |

Aucune dépendance de production en dehors de React et du routeur. Poids actuel : ~83 ko compressés.

## 2. Organisation du code

```
src/
  config/         # nom de l'application (constante unique) + libellés d'interface centralisés
  domaine/        # calculs PURS : personnalité, motivations, raisonnement, adéquation, normes, textes
  donnees/        # interface DataStore + implémentation locale (localStorage + JSON de data/)
  interface/      # composants et écrans, rangés par rôle (candidat, membre, client)
  rapports/       # gabarits des 5 rapports A4 + export PDF
  styles/         # jetons et styles du design system Motival
data/             # banques JSON validées (importées par le domaine, jamais modifiées sans le signaler)
public/brand/     # logo Motival
tests/
  unitaires/      # Vitest : cas chiffrés du domaine, composants
  e2e/            # Playwright : parcours complets (mobile et bureau)
.github/workflows/
  verification.yml  # sur chaque PR : formatage, lint, types, tests, Playwright
  publication.yml   # sur main : vérifie, construit, publie sur GitHub Pages
```

Règles :
- Les **normes** provisoires (centre 5,5, dispersion 0,45, difficultés de Rasch, poids 40/35/25…) iront dans `data/normes.json`, lu par le domaine : l'étalonnage de la phase 3 remplacera ce fichier sans toucher au code.
- Chaque résultat enregistrera la **version** des items, des normes et des règles de calcul (traçabilité AI Act).
- Les écrans ne lisent jamais `localStorage` directement : ils passent par `DataStore`.
- Les droits par rôle sont organisés dès la phase 1 (un sélecteur de rôle simule la connexion) pour brancher la vraie authentification en phase 2.

## 3. Passage de GitHub Pages à OVH (phase 2)

```
Phase 1 (aujourd'hui)                    Phase 2 (OVH, France)
──────────────────────                   ─────────────────────────────────────────
Navigateur                               Navigateur
  interface/ ─► DataStore                  interface/ ─► DataStore
                  └─ DataStoreLocal                        └─ DataStoreApi ──HTTPS──► serveur/ (API Node)
                     (localStorage)                                                    ├─ domaine/ (le même code)
  domaine/ (calculs dans le navigateur)                                                ├─ PostgreSQL
                                                                                       └─ PDF (Chromium sans tête)
```

Étapes prévues :
1. **Hébergement** : un VPS OVH (ou Public Cloud) en France, avec Docker Compose : conteneur `web` (fichiers statiques derrière Caddy ou Nginx, HTTPS automatique), conteneur `api` (Node), conteneur `postgres` avec sauvegardes chiffrées quotidiennes.
2. **API** : Node + **Fastify** (ou Hono), en TypeScript, dans `serveur/` du même dépôt. Elle importe `src/domaine/` : les scores sont **recalculés côté serveur** à partir des réponses brutes (le navigateur n'est plus cru sur parole).
3. **Base** : PostgreSQL ; schéma calqué sur les types de `DataStore` (personnes, passations avec réponses brutes et versions, postes, campagnes, avis, journal des accès). Migrations versionnées.
4. **Authentification** : lien magique par e-mail (fournisseur d'e-mail européen), sessions côté serveur, rôles et cloisonnement (un client ne voit que ses candidats ; un membre Motival ses clients).
5. **Front** : on ajoute `DataStoreApi` et on choisit l'implémentation au démarrage (variable de construction). Les écrans ne changent pas. Le routage par `#` peut passer en chemins classiques si on le souhaite (le serveur web renvoie `index.html`).
6. **RGPD** : consentement, information, durée de conservation configurable avec purge automatique, export et effacement à la demande, journal des accès, AIPD et registre des traitements avant ouverture.
7. **PDF serveur** si nécessaire : la même page de rapport rendue par Chromium sans tête.

## 4. Alternative : SvelteKit en export statique

| | Recommandation (Vite + React) | Alternative (SvelteKit) |
|---|---|---|
| Phase 1 statique | oui (SPA) | oui (`adapter-static`) |
| Phase 2 | front inchangé + API Fastify séparée | même projet devient full-stack (`adapter-node`) : pages et API au même endroit |
| Poids et performance | bon | meilleur (moins de JavaScript envoyé) |
| Communauté, recrutement d'un développeur | très large | plus restreinte |
| Pièges GitHub Pages | aucun (hash) | chemins de base et pré-rendu à configurer |

SvelteKit serait un très bon choix si l'on voulait **un seul projet full-stack** en phase 2. Je recommande quand même Vite + React parce que la séparation nette « front statique / API » colle à la stratégie en deux phases, que l'écosystème React est le plus facile à reprendre par un prestataire, et que la logique métier reste de toute façon dans `src/domaine/`, indépendante du framework : changer de framework d'affichage plus tard ne remettrait pas en cause les calculs.

## 5. Vérifier en local

```
npm install            # une fois
npm run dev            # serveur de développement (http://localhost:5173)
npm run verifier       # formatage + lint + types + tests unitaires
npm run test:e2e       # tests Playwright (construit le site puis le teste)
npm run build          # site statique dans dist/
```

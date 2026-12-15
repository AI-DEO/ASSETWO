# Journal des décisions

Chaque choix d'interprétation ou d'architecture est noté ici, avec sa date et sa raison.

| Date | Décision | Raison |
|---|---|---|
| 15/12/2026 | Architecture : Vite + React + TypeScript en SPA, routage par `#`, domaine pur dans `src/domaine/` (voir `docs/architecture.md`). Alternative écartée pour l'instant : SvelteKit. | Critères du cahier des charges § 6 ; écosystème le plus facile à reprendre ; séparation front statique / API pour la phase 2. |
| 15/12/2026 | Chemins relatifs (`base: './'`) plutôt que `base: '/ASSETWO/'`. | Le même build fonctionne sur GitHub Pages et à la racine d'un domaine OVH, sans dépendre du nom (et de la casse) du dépôt. |
| 15/12/2026 | PDF des rapports par CSS `@page` A4 + impression du navigateur (pas html2canvas + jsPDF). | Texte vectoriel et sélectionnable, fichiers légers, même gabarit réutilisable côté serveur (Chromium sans tête). À confirmer à l'étape 6. |
| 15/12/2026 | Prettier et ESLint ignorent `data/`, `docs/`, `reference/` et les fichiers Markdown. | Ne jamais reformater des contenus validés. |
| 15/12/2026 | Direction artistique « Plein champ » retenue par Fred (parmi Carnet de terrain, Plein champ, Lignes de terrain). Détails : `docs/08-design-system-motival.md` § 7. | Fred jugeait le premier rendu « banal » ; direction la plus marquée et la plus lisible sur téléphone (deux grandes zones à toucher). |
| 15/12/2026 | Polices Comfortaa et Nunito embarquées via `@fontsource` (sous-ensemble latin), plus de repli Fraunces. | RGPD (aucun appel à Google Fonts), fonctionnement hors connexion. |
| 15/12/2026 | Étape 2 : paramètres provisoires des calculs dans `data/normes.json` (versionnés : chaque résultat porte `version`), accords féminins dans `data/feminisation.json` (fusion des dictionnaires des prototypes, sans les entrées identiques au masculin). | Pouvoir remplacer les normes après étalonnage sans toucher au code ; traçabilité (AI Act). |
| 15/12/2026 | Les tests unitaires exécutent les fonctions `compute()` des prototypes (bac à sable Node) et comparent les résultats sur 5 graines par test. | Garantir que l'application calcule exactement comme les prototypes validés. |
| 15/12/2026 | Curseur stabilité / dynamisme borné 4-96 (spec docs/04) au lieu de 0-100 (prototype). | La spec prime ; le curseur reste visible aux extrémités. |
| 15/12/2026 | Générateur de suites : quand le prototype ne trouvait que 5 propositions (réponse petite, valeurs négatives écartées), on complète avec les entiers suivants. Les autres problèmes sont identiques au prototype. | La spec exige 6 propositions ; repéré par le test sur 1 000 graines. |
| 15/12/2026 | Un test de personnalité ou de motivations incomplet est refusé par le calcul, sauf demande explicite d'un calcul partiel (résultat marqué `complet: false`). | Éviter qu'un profil partiel soit lu comme un profil complet. |
| 15/12/2026 | Adéquation : si un test manque, les poids 40/35/25 sont renormalisés et le résultat est marqué « incomplet » ; un poste peut demander un trait « bas » (toute valeur autre que `h`). | Spec docs/07 ; le prototype supposait les trois tests présents. |
| 15/12/2026 | Étape 3 : les profils fictifs ne stockent pas des scores mais des **réponses brutes simulées** (graine fixe 11) aux trois tests, recalculées par le domaine comme une vraie passation. | Un seul chemin de calcul pour les vrais et les faux profils ; les rapports fonctionnent à l'identique. |
| 15/12/2026 | 20 candidats fictifs (12 du prototype + 8 métiers agricoles) et 3 postes types agricoles ajoutés (`data/adequation/postes-agricoles.json`, contenu à valider par Motival). Clients fictifs : Coopérative Terres d'Exemple, Commune de Val-Exemple, Exemple Services. | Prompt 3 et cœur de métier Motival (agrodistribution, conseil agricole). |
| 15/12/2026 | Données locales : un seul document JSON dans `localStorage` (`motival-profils:donnees:v1`), repli en mémoire si le stockage est bloqué ; rôle de démonstration à part. Réinitialisation en deux clics (confirmation). | Simple, exportable, remplaçable par l'API en phase 2 sans toucher aux écrans. |

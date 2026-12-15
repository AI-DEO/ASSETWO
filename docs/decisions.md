# Journal des décisions

Chaque choix d'interprétation ou d'architecture est noté ici, avec sa date et sa raison.

| Date | Décision | Raison |
|---|---|---|
| 15/12/2026 | Architecture : Vite + React + TypeScript en SPA, routage par `#`, domaine pur dans `src/domaine/` (voir `docs/architecture.md`). Alternative écartée pour l'instant : SvelteKit. | Critères du cahier des charges § 6 ; écosystème le plus facile à reprendre ; séparation front statique / API pour la phase 2. |
| 15/12/2026 | Chemins relatifs (`base: './'`) plutôt que `base: '/ASSETWO/'`. | Le même build fonctionne sur GitHub Pages et à la racine d'un domaine OVH, sans dépendre du nom (et de la casse) du dépôt. |
| 15/12/2026 | PDF des rapports par CSS `@page` A4 + impression du navigateur (pas html2canvas + jsPDF). | Texte vectoriel et sélectionnable, fichiers légers, même gabarit réutilisable côté serveur (Chromium sans tête). À confirmer à l'étape 6. |
| 15/12/2026 | Polices : en attendant l'étape 1, polices système (aucun appel à Google Fonts). | RGPD : polices à héberger localement. |
| 15/12/2026 | Prettier et ESLint ignorent `data/`, `docs/`, `reference/` et les fichiers Markdown. | Ne jamais reformater des contenus validés. |

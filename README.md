# Motival Profils (nom de code ASSETWO)

Application d'évaluation (personnalité, motivations, raisonnement) et d'aide au recrutement pour le **Réseau Motival**, ses membres et leurs clients.

> **Statut : étape 0 (squelette).** Le projet est en place (Vite + React + TypeScript, tests, publication GitHub Pages). Architecture : [`docs/architecture.md`](docs/architecture.md). Le développement avance étape par étape en suivant `docs/09-feuille-de-route.md`.

## Lancer le projet en local

```
npm install
npm run dev          # http://localhost:5173
npm run verifier     # formatage, lint, types, tests unitaires
npm run test:e2e     # tests Playwright (téléphone et bureau)
```

## Pour démarrer

1. Ouvrir ce dépôt dans Claude Code.
2. Coller le **Prompt 0** de [`docs/10-prompts-de-demarrage.md`](docs/10-prompts-de-demarrage.md).
3. Avancer étape par étape (une PR par étape).

## Contenu

| Dossier | Rôle |
|---|---|
| [`CLAUDE.md`](CLAUDE.md) | règles et contexte lus par Claude Code à chaque session |
| [`docs/`](docs/) | cahier des charges, specs des tests, rapports, espace recruteur, design system Motival, feuille de route, prompts |
| [`data/`](data/) | banques d’items, textes de rapports, postes types, profils fictifs (JSON) |
| [`reference/prototypes/`](reference/prototypes/) | sources des prototypes validés (logique de calcul de référence) |
| [`src/`](src/) | code de l'application (domaine pur, données, interface, rapports, styles) |
| [`tests/`](tests/) | tests unitaires (Vitest) et de bout en bout (Playwright) |

## Phases

1. **Prototype statique** sur GitHub Pages, profils fictifs uniquement (en cours).
2. **Production** : base de données, comptes, hébergement OVH en France, RGPD.
3. **Étalonnage et validation** scientifique (300-500 passations, psychométricien).

Les résultats sont une aide à la décision et ne remplacent jamais le jugement d'un professionnel.

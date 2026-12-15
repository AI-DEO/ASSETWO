# Prompts prêts à coller dans Claude Code

Ouvrir le dépôt dans Claude Code (application web claude.ai/code, application de bureau ou terminal), puis coller les prompts **un par un**, dans l'ordre. Attendre la PR de chaque étape, la relire (ou demander « explique-moi ce que tu as fait en termes simples »), puis la fusionner avant de passer à la suivante.

---

## Prompt 0 — Prise en main et architecture

```
Lis CLAUDE.md puis tous les fichiers de docs/ et survole data/ et reference/prototypes/.
Ensuite :
1. Résume-moi en 10 lignes ce que tu as compris du projet et pose-moi au maximum 5 questions s'il manque quelque chose d'important.
2. Rédige docs/architecture.md : ta recommandation d'architecture argumentée selon les critères de docs/01-cahier-des-charges.md (section 6), une alternative, et comment on passera de GitHub Pages à OVH en phase 2.
3. Crée le squelette du projet selon ta recommandation : TypeScript, lint, formatage, tests unitaires, tests Playwright, et un workflow GitHub Actions qui publie sur GitHub Pages à chaque fusion sur main.
4. Une page d'accueil minimale « Motival Profils — démonstration » avec le bandeau démo.
Ouvre une PR et explique-moi comment activer GitHub Pages dans les paramètres du dépôt.
```

## Prompt 1 — Design system Motival

```
Étape 1 de docs/09-feuille-de-route.md. Implémente le design system décrit dans docs/08-design-system-motival.md :
jetons CSS, polices hébergées localement (Comfortaa pour les titres, Nunito pour les textes), composants (boutons principal / contour / tertiaire, carte, champ, pastille de niveau, barre de progression, bandeau démo, en-tête avec le logo de public/brand/), et la page /design qui les montre tous.
Vérifie les contrastes AA. Fais des captures d'écran mobile (390 px) et bureau (1280 px) et joins-les à la PR.
```

## Prompt 2 — Calculs (domaine)

```
Étape 2 de la feuille de route. Écris les modules purs de calcul en TypeScript dans src/domaine/ (ou l'équivalent de ton architecture) :
personnalité (docs/03), motivations (docs/04), raisonnement + générateur de problèmes (docs/05), adéquation (docs/07), à partir des JSON de data/ et de la logique de reference/prototypes/.
Crée data/normes.json (paramètres provisoires) et data/feminisation.json (extrait des dictionnaires FEM des prototypes).
Tests unitaires : pour 5 jeux de réponses générés avec une graine fixe, vérifie que tes résultats sont identiques à ceux des fonctions compute() des prototypes (exécute-les dans les tests pour produire les valeurs attendues).
```

## Prompt 3 — Données et profils fictifs

```
Étape 3. Crée l'interface DataStore et son implémentation locale (localStorage + JSON) : personnes, passations (réponses brutes + résultats + versions), postes, campagnes, avis.
Génère de façon déterministe les candidats fictifs (data/candidats-fictifs.json + générateur à graine, cf. genCands du prototype recruteur), en ajoutant 8 profils de métiers du monde agricole.
Ajoute le sélecteur de rôle (Membre Motival / Client / Candidat) dans l'en-tête et un bouton « Réinitialiser la démonstration ».
```

## Prompt 4 — Expérience candidat (le plus important)

```
Étape 4, la priorité du projet. Lis attentivement docs/02-experience-candidat.md.
Construis le parcours candidat complet : accueil, identité, tableau de bord des 3 tests, consignes, test de personnalité, test de motivations, tutoriel et test de raisonnement adaptatif, pause / reprise, écrans de fin.
Mobile d'abord, clavier complet, transitions douces (désactivées si prefers-reduced-motion), mode grand texte.
Écris les tests Playwright qui passent les 3 tests de bout en bout sur un écran de 375 px.
Montre-moi des captures de chaque écran dans la PR. Propose-moi ensuite 3 idées pour rendre l'expérience encore plus agréable.
```

## Prompt 5 — Espace candidat

```
Étape 5. Construis l'espace candidat (profil croisé) décrit dans docs/06-rapports-et-espace-candidat.md, section « Espace candidat », avec data/profil-croise.json et la logique de reference/prototypes/profil-croise/app.js.
Graphiques en SVG : roue des styles, 3 anneaux, bulles des 15 talents, grille 10×10 Aisance × Envie avec ses 4 zones, curseur stabilité / dynamisme.
Textes adressés au candidat (« vous »).
```

## Prompt 6 — Rapports PDF

```
Étape 6. Construis les rapports 1 à 4 (docs/06) page par page au format A4, avec aperçu à l'écran et téléchargement PDF fidèle.
Commence par le rapport de personnalité complet, montre-le-moi, puis fais les trois autres sur le même gabarit.
Prévois la version candidat (sans questions d'entretien) pour le rapport de personnalité.
```

## Prompt 7 — Espace recruteur

```
Étape 7. Construis l'espace recruteur (docs/07) : postes (types, création depuis une annonce avec alerte sur les critères discriminatoires, édition), campagnes en colonnes avec glisser-déposer et menu « Déplacer vers », tri, filtres, étoiles et avis, refus avec aperçu d'e-mail, onglet Refusés, actions groupées, fiche candidat, comparaison de 2-3 candidats, vivier, export CSV anonymisable.
Aucune action ne doit rejeter automatiquement un candidat.
```

## Prompt 8 — Rapport d'adéquation et guide d'entretien

```
Étape 8. Construis le rapport 5 (adéquation à un poste) et le guide d'entretien imprimable (docs/06 et docs/07), accessibles depuis la fiche candidat.
```

## Prompts utiles à tout moment

- `Explique-moi simplement ce que fait ce code et comment le tester moi-même.`
- `Relis l'étape en cours avec un œil critique : bugs, accessibilité, respect de CLAUDE.md. Corrige ce qui doit l'être.`
- `Fais une capture d'écran de <écran> sur téléphone et sur ordinateur.`
- `Ajoute à docs/decisions.md la décision que nous venons de prendre : <décision>.`
- `Je veux montrer l'application à Motival demain : vérifie que la version en ligne fonctionne et liste ce qui n'est pas encore fait.`

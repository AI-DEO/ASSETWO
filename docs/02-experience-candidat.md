# Expérience candidat pendant les tests (priorité)

Le candidat est souvent stressé, pressé, sur téléphone, parfois peu à l'aise avec le numérique (salariés terrain, monde agricole). La qualité de son expérience conditionne la qualité des réponses et l'image de Motival et de ses clients. **C'est le chantier n° 1 de l'application.**

## Principes

1. **Rassurer avant de mesurer** : dire combien de temps ça prend, qu'il n'y a pas de bonne réponse (personnalité, motivations), qu'on peut faire une pause, qui verra les résultats et que le candidat les verra aussi.
2. **Une seule chose à l'écran à la fois** : la question, les choix, la progression. Rien d'autre (pas de menu, pas de pied de page pendant le test).
3. **Gros boutons, gros texte** : zones de tap ≥ 48 px, texte des affirmations ≥ 18 px sur mobile, contraste élevé.
4. **Rythme** : transitions courtes (150-250 ms) entre deux questions, désactivées si `prefers-reduced-motion`. Pas d'attente artificielle.
5. **Progression motivante** : barre de progression + paliers (« Plus que 20 paires », « Vous êtes à mi-parcours ») ; pas de compteur anxiogène sauf pour le raisonnement.
6. **Droit à l'erreur** : bouton « Revenir à la question précédente » (personnalité et motivations), sauvegarde automatique après chaque réponse, reprise exacte après fermeture.
7. **Clavier et accessibilité** : raccourcis (← / → / ↑ / ↓ ou 1-4), focus visible, annonce vocale de la question suivante (`aria-live`), alternative au glisser-déposer.
8. **Fin valorisante** : écran de fin avec un retour positif (2-3 phrases issues des banques de textes) et le prochain test proposé.

## Écran type d'un test

```
┌──────────────────────────────────────────────┐
│ Logo Motival     Personnalité · 24 / 70  [⏸] │  ← en-tête minimal, bouton Pause
│ ▓▓▓▓▓▓▓▓▓░░░░░░░░░░░░░░░░                    │  ← barre de progression (vert Motival)
│                                              │
│   Laquelle de ces deux phrases vous          │  ← consigne courte, toujours la même
│   ressemble le plus ?                        │
│                                              │
│   ┌──────────────────────────────────────┐   │
│   │  J'aime prendre en charge            │   │  ← carte A (tap / touche ←)
│   └──────────────────────────────────────┘   │
│   ┌──────────────────────────────────────┐   │
│   │  Je fais confiance aux autres        │   │  ← carte B (tap / touche →)
│   └──────────────────────────────────────┘   │
│                                              │
│      Les deux          Aucune des deux       │  ← choix secondaires, plus discrets
│                                              │
│   ← Question précédente                      │
└──────────────────────────────────────────────┘
```

Sur bureau, les cartes A et B sont côte à côte ; sur mobile, l'une sous l'autre.

## Par test

### Personnalité (70 paires, ~8 min)
- Choix : A, B, « Les deux », « Aucune des deux ». A et B sont les choix principaux (cartes larges) ; les deux autres sont des boutons texte plus discrets.
- Le temps de réponse est mesuré en silence (il sert au mode de réponse : réflexe / spontané / réfléchi) ; ne jamais l'afficher au candidat pendant le test.
- Consigne d'accueil : « Pour chaque paire, choisissez la phrase qui vous ressemble le plus dans votre vie professionnelle. Répondez spontanément, il n'y a pas de bonne réponse. »

### Motivations (90 comparaisons, ~10 min)
- Deux situations de travail ; échelle à 4 boutons : « Nettement A », « Plutôt A », « Plutôt B », « Nettement B ». Sur mobile, les 4 boutons sur une ligne sous les deux cartes, avec les cartes A et B colorées pour faire le lien.
- Consigne : « Quelle situation vous donnerait le plus envie de vous investir ? »
- Prévoir une **pause suggérée** à mi-parcours (45/90).

### Raisonnement (tutoriel + 12 problèmes, ~12 min)
- **Tutoriel obligatoire** de 4 exemples corrigés, sans chrono, avec explication de la règle après chaque réponse.
- Chaque problème : 60 s, chronomètre en barre qui se vide (pas de chiffres qui défilent), passe à l'orange à 15 s.
- Réponse par **glisser-déposer** de la figure dans la case vide **ou** par tap sur la figure puis « Valider » (les deux toujours possibles).
- Bouton « Passer » ; pas de retour en arrière (test adaptatif).
- Message d'accueil : « Les problèmes s'adaptent à vos réponses : il est normal de trouver certains difficiles. »
- Pas de pause pendant un problème ; pause possible entre deux problèmes.

## Ce qui doit être nettement mieux que les prototypes

- Charte Motival, illustrations sobres (pictos du monde agricole et du travail, pas de photos de personnes).
- Écrans d'accueil et de fin de chaque test (aujourd'hui sommaires).
- Tableau de bord des 3 tests avec reprise.
- Version mobile pensée d'abord (les prototypes ont été conçus pour bureau).
- Animations de transition et retour visuel au choix (la carte choisie s'illumine 150 ms).
- Mode « grand texte » (bouton A+ dans l'en-tête), à l'image du bouton « Confort + » du site Motival.

## Critères d'acceptation

- Un testeur peut passer les 3 tests sur un iPhone SE (375 × 667) sans zoomer ni scroller horizontalement.
- Le test de personnalité se passe entièrement au clavier.
- Fermer l'onglet au milieu d'un test puis revenir reprend à la même question.
- Les tests Playwright simulent un parcours complet des 3 tests et vérifient qu'un résultat est calculé.

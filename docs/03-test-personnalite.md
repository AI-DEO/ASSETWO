# Test de personnalité

Référence de logique : `reference/prototypes/personnalite/app.js` (fonction `compute`). Données : `data/personnalite/`.

## Modèle

- **20 traits** répartis en **5 familles** (fichier `data/personnalite/traits.json`, champ `f` = indice de famille) :
  - Leadership : Affirmation de soi (`aff`), Ambition (`amb`), Énergie (`ene`), Sociabilité (`soc`)
  - Relation aux autres : Confiance (`con`), Bienveillance (`bie`), Coopération (`coo`), Modestie (`mod`)
  - Créativité : Imagination (`ima`), Curiosité intellectuelle (`cur`), Goût du changement (`cha`), Sensibilité esthétique (`est`)
  - Rigueur : Organisation (`org`), Fiabilité (`fia`), Persévérance (`per`), Prudence (`pru`)
  - Équilibre : Sérénité (`ser`), Maîtrise de soi (`mai`), Assurance (`ass`), Résistance à la pression (`res`)
- Chaque trait correspond à une facette de l'IPIP-NEO-120 (correspondance dans `reference/prototypes/personnalite/gen.py`, variable `want`). Les facettes de névrosisme sont inversées pour devenir des traits d'équilibre.
- Les couleurs de familles dans les JSON (`c`) sont celles de l'ancienne charte : **les remplacer par la palette catégorielle Motival** (`08-design-system-motival.md`) au moment de l'affichage, sans modifier les JSON.

## Items et paires

- `data/personnalite/items-et-paires.json` :
  - `items[trait]` = 4 affirmations `[texte, sens]` (sens `+1` = l'affirmation va dans le sens du trait, `-1` = inverse).
  - `paires` = 70 paires `[traitA, indexItemA, traitB, indexItemB]`, déjà équilibrées : chaque trait apparaît 7 fois, jamais contre un trait de sa propre famille, ordre et côté déjà mélangés. **Garder cet ordre** (il fait partie de l'instrument).
- Réponse possible : `0` = A, `1` = B, `2` = les deux, `3` = aucune. On enregistre aussi le temps de réponse en ms (plafonné à 30 000).

## Calcul (à reproduire à l'identique, puis tester)

Pour chaque paire répondue :
- A est « choisi » si réponse ∈ {0, 2} ; B est « choisi » si réponse ∈ {1, 2}.
- `acc[traitA] += choisiA ? sensA : -sensA` ; idem pour B.

Puis pour chaque trait, avec `n` = nombre de paires où il apparaît :
- `score = arrondi(5,5 + 2 × (acc / n) / 0,45)`, borné entre 1 et 10.
- **Mode de réponse** du trait selon la médiane des temps : < 2 500 ms = « réflexe », > 6 000 ms = « réfléchi », sinon « spontané ».

> Ce sont des normes **provisoires** (centre 5,5 et dispersion 0,45 posés a priori). Les sortir dans `data/normes.json` pour pouvoir les remplacer après étalonnage.

Niveau d'un trait : 1-4 « Peu mobilisé », 5-6 « Mobilisable », 7-10 « Naturel » (indice 0, 1, 2 du tableau `t` de chaque trait pour choisir le texte).

## Indicateurs dérivés

- **Moyenne par famille** (radar par famille).
- **Style personnel** (9 styles, `rapports.json > styles`) :
  - `X = moy(soc, bie, con, coo) − moy(org, pru, cur, fia)` (orientation personnes ↔ tâches)
  - `Y = moy(aff, ene, amb) − moy(pru, mod)` (affirmation ↔ retenue)
  - si `√(X²+Y²) < 0,9` → style 8 « Polyvalent » ; sinon angle `atan2(X, Y)` en degrés ramené à 0-360, `style = arrondi(angle / 45) mod 8` → Pionnier, Animateur, Fédérateur, Médiateur, Pilier, Analyste, Organisateur, Bâtisseur.
- **15 talents** (`rapports.json > talents`, regroupés en 5 lignes : Entraîner, Coopérer, Concevoir, Réaliser, Tenir) : valeur = moyenne des traits listés dans `ids` ; niveau selon `niveaux_talents` (seuil minimal) : Signature ≥ 8,5 · Affirmé ≥ 7 · Disponible ≥ 5 · En devenir ≥ 3,5 · Peu présent.
- **8 alertes** (`rapports.json > alertes`) : valeur = moyenne des traits (`sens −1` → `11 − score`) ; niveau 2 si ≥ 8,5, niveau 1 si ≥ 7, sinon 0 (non affichée).
- **12 comportements clés** (`rapports.json > comportements_cles`) : matrice 2×2 croisant deux traits `x` et `y` ; « élevé » si score ≥ 6. Chaque matrice a 4 quadrants `q` avec titre, texte, 3 points forts, 3 points de vigilance.
- **3 thèmes** de lecture (`rapports.json > themes`) : Premières impressions, Façon de travailler, Gestion des émotions, chacun listant les traits à commenter.

## Sortie à exposer (contrat du module)

```ts
type ResultatPersonnalite = {
  version: string;                 // version items + normes + règles
  scores: Record<TraitId, number>; // 1..10
  modes: Record<TraitId, 'reflexe'|'spontane'|'reflechi'>;
  familles: number[];              // 5 moyennes
  style: { index: number; X: number; Y: number };
  talents: { nom: string; valeur: number; niveau: number }[];
  alertes: { nom: string; valeur: number; niveau: 0|1|2 }[];
  dureeTotaleMs: number;
};
```

## Tests unitaires minimum

- Toutes réponses « A » → scores attendus (figer un instantané calculé avec le prototype).
- Toutes réponses « Les deux » et toutes « Aucune » → scores symétriques.
- Cas limite : test incomplet → refus de calcul (ou calcul partiel marqué).
- Style : jeux de scores construits pour tomber sur chacun des 9 styles.

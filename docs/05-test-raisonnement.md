# Test de raisonnement (adaptatif)

Référence de logique : `reference/prototypes/raisonnement/gen.js` (générateur de problèmes) et `app.js` (déroulé, estimation, rapport). Textes : `data/raisonnement/textes.json`.

## Principe

- Problèmes **non verbaux, générés par programme** (aucune banque à copier, aucun item d'un éditeur) : on ne peut pas les « apprendre par cœur ».
- 2 types : **tableaux de figures 3×3** (une case vide, règles sur forme / nombre / remplissage / couleur) et **suites de nombres**. Alternance : 2 tableaux pour 1 suite (`kindOf(i) = i % 3 === 2 ? suite : tableau`).
- **5 niveaux de difficulté** : le nombre de règles qui varient augmente avec le niveau (`makeMatrix`, `makeSeries` dans `gen.js`). Chaque problème est entièrement défini par `(niveau, graine, type)` : on stocke la graine pour pouvoir le réafficher dans le corrigé.
- 6 propositions de réponse, une seule juste.

## Déroulé

1. **Tutoriel** : 4 exemples corrigés sans chrono (prototype : `phase = "tut"`).
2. **12 problèmes**, 60 s chacun, un à la fois, sans retour.
3. Premier problème au niveau 2 ; ensuite `niveau suivant = borne(1..5, arrondi(θ) + 3)` où θ est l'estimation courante.
4. Temps écoulé : si une réponse est placée, elle est validée ; sinon le problème compte comme passé.
5. Enregistrer pour chaque problème : niveau, type, graine, choix, juste/faux, temps (0,1 s), passé.

## Estimation (modèle de Rasch, estimation EAP)

- Difficulté des niveaux `b = [−2, −1, 0, 1, 2]`.
- Probabilité de réussite : `p = 1 / (1 + e^−(θ − b))`.
- θ = moyenne a posteriori sur une grille de −4 à 4 (pas de 0,1) avec un a priori normal standard : `θ = Σ t·L(t) / Σ L(t)`, `L(t) = e^(−t²/2) × Π p ou (1 − p)`.
- **Note 1-10** : `pc = Φ(θ / 1,1) × 100`, puis on cherche la tranche dans la répartition cumulée `[2, 4, 9, 15, 20, 20, 15, 9, 4, 2]` %.

> Paramètres provisoires (`b`, 1,1) à placer dans `data/normes.json`. Après étalonnage, les difficultés seront estimées par niveau et par type.

## Indicateurs dérivés

- **Précision** = justes / répondues ; **rapidité** = médiane des temps sur les répondues, convertie en 0-100 (`100 − (médiane − 8) / (45 − 8) × 100`).
- `rapide = médiane < 22 s`, `précis = précision ≥ 0,6`, `niveauHaut = note ≥ 6`.
- **Façon d'agir** (matrice rapidité × précision) : Approche éclair (rapide et précis), intuitive (rapide), méthodique (précis), prudente.
- **Style d'apprentissage** (matrice rythme × complexité) : autonome (niveau haut et rapide), par l'action (rapide), par la compréhension (niveau haut), guidé.
- **Prise de décision** : points d'appui / facteurs de risque selon précision, rapidité, niveau max réussi (≥ 4 / ≤ 2) et abandons (0 / ≥ 3). Règles exactes : `app.js`, fonction `renderReport`, variables `sup` et `risk`.
- Taux de réussite par type (tableaux / suites) et parcours adaptatif (graphique niveau par question).

## Sortie à exposer

```ts
type ResultatRaisonnement = {
  version: string;
  theta: number; note: number;        // 1..10
  precision: number; rapidite: number; medianeS: number;
  approche: 0|1|2|3; apprentissage: 0|1|2|3;
  journal: { niveau: number; type: 'm'|'s'; graine: number; choix: number; juste: boolean; tempsS: number; passe: boolean }[];
};
```

## Points d'attention pour l'application

- Le générateur utilise des couleurs de l'ancienne charte (anthracite, turquoise, orange) **avec leur nom dans les règles** (« la couleur »). Passer à 3 couleurs Motival bien distinctes même en niveaux de gris et pour les daltoniens (ex. bleu `#005CA2`, vert `#96BF0D`, gris foncé `#333333`) **et** garder une différence de motif (remplissage) : la couleur ne doit jamais être le seul indice dans les niveaux 1-2.
- Figures en SVG, taille minimale 56 px par case sur mobile.
- Glisser-déposer accessible : alternative clic + « Valider », clavier (flèches + Entrée).
- Tests unitaires : θ croissant avec le nombre de bonnes réponses ; note 5 ou 6 pour θ = 0 ; génération déterministe pour une graine donnée et une seule bonne réponse parmi les 6 propositions (tester 1 000 graines par niveau).

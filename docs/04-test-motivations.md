# Test de motivations

Référence de logique : `reference/prototypes/motivations/app.js` (fonction `compute`). Données : `data/motivations/`.

## Modèle

- **20 leviers** en **4 familles** (`data/motivations/leviers.json`, champ `f`) :
  - Ce qui l'attire (7) : Défi `def`, Création `cre`, Apprentissage `apr`, Variété `var`, Concret `res`, Contact humain `rel`, Analyse `ana`
  - Sa façon de travailler (3) : Autonomie `aut`, Coopération `col`, Rythme soutenu `act`
  - Le cadre qui lui convient (5) : Structure `str`, Stabilité `sec`, Reconnaissance `rec`, Rémunération `gai`, Équilibre de vie `equ`
  - Ce qui donne du sens (5) : Utilité `uti`, Valeurs `eth`, Performance `rei`, Influence `inf`, Appartenance `app`
- Chaque levier contient : `it` (5 situations de travail rédigées par nous), `t` (3 textes selon le niveau), `al` (alerte si levier très élevé), `q` (question d'entretien), `ok` (tâches à confier), `ko` (situations à limiter).

## Items et comparaisons

- `data/motivations/paires.json` : 90 comparaisons `[levierA, indexSituationA, levierB, indexSituationB]` (chaque situation utilisée une fois de chaque côté selon le générateur `reference/prototypes/motivations/gen.py`). Garder l'ordre.
- Réponse : `0` Nettement A · `1` Plutôt A · `2` Plutôt B · `3` Nettement B, + temps de réponse.

## Calcul (ipsatif)

- Poids des réponses `W = [2, 1, −1, −2]`.
- Pour chaque comparaison : `somme[A] += W[r]`, `somme[B] −= W[r]`, `n[A]++`, `n[B]++`.
- `score = arrondi(5,5 + (somme / n) × 2,6)`, borné 1-10.
- Les scores sont **relatifs à la personne** (on mesure ce qui compte le plus pour elle parmi les 20 leviers, pas une intensité comparée aux autres personnes). Le dire dans la page Méthode.
- Niveau : 1-4 « Moteur secondaire », 5-6 « Moteur d'appoint », 7-10 « Moteur principal ».
- Ordre des moteurs : score décroissant, puis famille.

## Indicateurs dérivés (`data/motivations/rapports.json`)

- **Fonction `part(valeurs)`** : répartit 100 % proportionnellement au **carré** des valeurs, arrondi, l'écart d'arrondi ajouté à la plus grande part.
- **9 activités** en 3 pôles (Réfléchir : Analyser, Concevoir, Planifier · Agir : Produire, Organiser, Entreprendre · Interagir : Accompagner, Convaincre, Coopérer) : valeur = moyenne des leviers `ids`, pourcentages par `part`, pôles = somme des pourcentages.
- **6 styles de management recherchés** (Délégatif, Cadrant, Participatif, Formateur, Stimulant, Inspirant) : moyenne des leviers (`sens −1` → `11 − score`), pourcentages par `part`. Chaque style a une description `d` et 3 pratiques `x`.
- **Culture d'entreprise** (6 pôles : Souplesse, Coopération, Performance, Bienveillance, Méthode, Émulation) : moyenne des leviers `ids`.
- **Stabilité vs dynamisme** : `stab = moy(sec, str, equ)`, `dyn = moy(act, var, def)` ; curseur = `50 + (dyn − stab) × 9`, borné 4-96.
- **Alertes** : leviers à 9 ou 10 → texte `al`. Si aucun, prendre les alertes des moteurs principaux.

## Sortie à exposer

```ts
type ResultatMotivations = {
  version: string;
  scores: Record<LevierId, number>;
  ordre: LevierId[];
  activites: { pct: number[]; poles: number[] };
  management: number[];      // 6 pourcentages
  culture: number[];         // 6 valeurs 1..10
  stabiliteDynamisme: number;
  dureeTotaleMs: number;
};
```

## Tests unitaires minimum

- Toutes réponses « Nettement A » → instantané des scores.
- `part([...])` somme toujours 100.
- Réponses aléatoires avec graine fixe → instantané complet.

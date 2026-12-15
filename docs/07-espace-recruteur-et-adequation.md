# Espace recruteur (membre Motival / client) et calcul d'adéquation

Références : `reference/prototypes/recruteur/app.js` (espace recruteur complet) et `reference/prototypes/adequation/app.js` (rapport d'adéquation). Données : `data/adequation/`, `data/candidats-fictifs.json`.

## 1. Modèle de poste

```ts
type Poste = {
  id: string; nom: string; description: string;
  client?: string;                         // entreprise cliente
  traits: Record<TraitId, 'h' | 'b'>;      // traits attendus hauts ('h') ou plutôt bas ('b'), 5 à 8 en général
  leviers: LevierId[];                     // 5 leviers que le poste offre
  raisonnement: number;                    // niveau attendu 1..10
  testsRequis: ('personnalite'|'motivations'|'raisonnement')[];
};
```

- **Postes types** fournis : `data/adequation/postes-types.json` (Agent d'accueil en mairie, Commercial en TPE, Assistant administratif, Chef d'équipe technique, Consultant formateur). **À compléter avec des postes du monde agricole** pour Motival : technico-commercial agrofourniture, conseiller agricole, responsable de dépôt / silo, manager d'équipe terrain, chargé de clientèle coopérative. Proposer leurs profils dans une PR dédiée, validée par Motival.
- **Création depuis une annonce collée** : détection de mots-clés → traits et leviers suggérés (`analyse-annonce.json > mots_cles`) ; détection des **critères discriminatoires** (âge, sexe, origine, situation de famille, apparence physique, religion) → alerte visible qui explique pourquoi ce critère est illégal ; l'utilisateur corrige.
- Édition manuelle : cases haut / bas / indifférent sur les 20 traits, choix de 5 leviers, curseur raisonnement.

## 2. Calcul d'adéquation (prototype, à reproduire puis tester)

- `cl(v)` borne entre 0 et 1.
- Pour chaque trait attendu : `f = cl((score − 2) / 6)` si attendu haut, `cl((9 − score) / 6)` si attendu bas.
- **Personnalité** `pFit = moyenne des f`.
- **Motivations** : `mk = moyenne de cl((score − 2) / 6)` sur les leviers offerts ; `offerts = (nombre des 5 premiers moteurs de la personne offerts par le poste) / 5` ; `mFit = 0,7 × mk + 0,3 × min(1, offerts × 1,6)`.
- **Raisonnement** : `bFit = 1` si note ≥ niveau attendu, sinon `cl(1 − (attendu − note) × 0,2)`.
- **Global** = moyenne pondérée **40 / 35 / 25** des parties disponibles (si un test manque, on renormalise les poids et on affiche « incomplet »).
- Bandes : ≥ 75 % « Adéquation forte », ≥ 55 % « Adéquation intermédiaire », sinon « Adéquation à approfondir ». **Jamais « inadapté » ni « à rejeter ».**
- Comportements clés à explorer en entretien : les 12 matrices sont classées par adéquation moyenne de leurs traits attendus ; on retient les 6 plus faibles (ou les plus pertinentes pour le poste). Questions et grilles : `postes-types.json > questions_par_comportement` (question, 3 signes rassurants, 3 signes d'alerte).

Poids et seuils → `data/normes.json` (configurables).

## 3. Écrans

### Postes
Liste en cartes (nom, client, nombre de candidats par colonne, meilleure adéquation), bouton « Nouveau poste » (type / annonce / vierge), « Modifier le modèle ».

### Campagne (colonnes)
- Colonnes par défaut : **Invités · À trier · Entretien RH · Entretien manager · Embauche** ; ajout / renommage / suppression d'étapes (jusqu'à 10).
- Glisser-déposer des cartes **et** menu « Déplacer vers… » (accessibilité, mobile).
- Carte candidat : avatar initiales, nom, % d'adéquation coloré, style, étoiles moyennes, badge « incomplet ».
- **Tri** : adéquation, date d'ajout, note ; **filtres** : complétude, note minimale, adéquation minimale, comportements clés.
- **Actions groupées** : déplacer, refuser, comparer, exporter.
- **Refus** : aperçu d'un e-mail personnalisable (rien n'est envoyé en phase 1) ; onglet « Refusés » avec possibilité de réintégrer.
- **Étoiles 1-5 + commentaire** par personne, visibles par tous les intervenants de la campagne, avec auteur et date.

### Fiche candidat (panneau latéral)
Anneaux (global + 3 parties), « Qui est Prénom ? » (style + portrait), traits clés du poste, moteurs principaux, raisonnement, questions d'entretien conseillées, liens vers les 5 rapports, historique des étapes, avis.

### Comparaison (2-3 candidats)
Colonnes côte à côte : anneaux, traits clés, moteurs, raisonnement, points de vigilance.

### Vivier
Tous les candidats avec leur meilleure adéquation sur l'ensemble des postes.

### Export
CSV (et XLSX si simple) : nom ou identifiant anonyme, colonne, scores, adéquations, note moyenne. Option « anonymiser » cochée par défaut.

## 4. Candidats fictifs

`data/candidats-fictifs.json` : 12 personnes (prénom, nom, genre, poste actuel). Scores générés de façon déterministe (générateur à graine, `genCands` du prototype) en orientant chaque profil vers un poste type, avec 1 candidat sans raisonnement et 1 sans motivations pour tester les cas incomplets. Ajouter 8 à 12 profils du monde agricole. Les profils fictifs doivent être **variés** (styles, niveaux, genres) et ne ressembler à aucune personne réelle.

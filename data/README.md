# Données

Banques de contenus **validées** extraites des prototypes (`reference/prototypes/`). Ne pas modifier un texte sans le signaler dans la PR.

| Fichier | Contenu |
|---|---|
| `personnalite/traits.json` | 5 familles, 20 traits (id, famille `f`, nom `n`, définition `d`, 3 textes de niveau `t`, talent `tal`, vigilances haut `vh` / bas `vl`) |
| `personnalite/items-et-paires.json` | 4 items IPIP par trait `[texte, sens]` + 70 paires `[traitA, itemA, traitB, itemB]` |
| `personnalite/rapports.json` | 3 thèmes, 9 styles, 15 talents (5 lignes, 5 niveaux), 8 alertes, 12 comportements clés (matrices 2×2) |
| `motivations/leviers.json` | 4 familles, 20 leviers (situations `it`, textes `t`, alerte `al`, question `q`, à confier `ok`, à limiter `ko`) |
| `motivations/paires.json` | 90 comparaisons `[levierA, situationA, levierB, situationB]` |
| `motivations/rapports.json` | 3 pôles, 9 activités, 6 styles de management, 6 pôles de culture |
| `raisonnement/textes.json` | façons d'agir, styles d'apprentissage, répartition des notes, difficultés |
| `adequation/postes-types.json` | 5 postes types + questions d'entretien par comportement clé (question, signes rassurants, signes d'alerte) |
| `adequation/analyse-annonce.json` | mots-clés d'annonce → traits / leviers ; critères discriminatoires |
| `profil-croise.json` | données de l'espace candidat (leviers par talent, zones, management adopté…) |
| `candidats-fictifs.json` | 12 personnes fictives |

Conventions : `{P}` = prénom, `{il}` / `{lui}` / `{le}` = accords selon le genre. Les couleurs `c` présentes dans certains fichiers viennent de l'ancienne charte : l'application les remplace par la palette Motival.

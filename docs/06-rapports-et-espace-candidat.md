# Les 5 rapports et l'espace candidat

Les rapports sont des **assemblages de textes validés** (banques de `data/`) choisis par des règles à partir des scores. Aucun texte n'est généré librement.

Références : fonctions `renderReport` / `renderCC` des prototypes dans `reference/prototypes/*/app.js`. Exemples d'origine (structure seulement, **ne rien copier**) : PDF d'exemple que Fred peut fournir à part ; ils ne sont pas dans le dépôt.

## Règles communes

- Format **A4 portrait**, une `<section class="page">` = une page imprimée, marges 15 mm, aucune coupure au milieu d'un bloc.
- **Couverture** : bandeau bleu Motival, logo, titre du rapport, prénom et nom, date de passation, mention « Prototype — scores non étalonnés ».
- **Page « Ce que contient ce rapport »** avec sommaire numéroté.
- Chaque page : titre de partie (pastille « Partie N »), titre, sous-titre ; pied de page « Prénom Nom · date » + numéro.
- **Page « Méthode »** à la fin : ce que mesure le test, comment le score est calculé, limites, sources (IPIP), mention de la décision humaine.
- Textes personnalisés avec `{P}` (prénom) et accords `{il}`, `{lui}`, `{le}` + dictionnaire de féminisation (`FEM` dans les prototypes, à extraire dans `data/feminisation.json`).
- Graphiques en SVG, lisibles en noir et blanc, avec `aria-label`.
- Bouton **« Télécharger le PDF »** : rendu fidèle (prototype : html2canvas + jsPDF ; mieux : CSS `@page` + impression, ou rendu serveur en phase 2). Nom de fichier : `Motival - <Rapport> - <Prénom Nom>.pdf`.
- Deux versions par rapport : **recruteur/consultant** (complète, avec questions d'entretien) et **candidat** (sans questions d'entretien ni alertes formulées pour le recruteur, ton adressé à la personne). À faire en phase 1 pour au moins le rapport de personnalité.

## Rapport 1 — Personnalité, analyse complète (~11 pages)

1. Couverture · 2. Sommaire
3. **Conditions de passation** : durée, nombre de réponses, répartition des modes de réponse (réflexe / spontané / réfléchi), cohérence.
4. **Style de personnalité** : roue des 9 styles, style dominant, 3 mots-clés, portrait (`styles[i].k`, `.p`).
5. **Profil radar** : 20 traits, arcs colorés par famille.
6. **Synthèse** : talents principaux et points de vigilance.
7. **Analyse approfondie** : les 3 thèmes (Premières impressions, Façon de travailler, Gestion des émotions) racontés à partir des textes de niveau des traits.
8. **Analyse par traits** : 20 barres groupées par famille, texte de niveau.
9. **Carte des talents** : 15 talents en 5 lignes (Entraîner, Coopérer, Concevoir, Réaliser, Tenir), 5 niveaux (Signature → Peu présent).
10. **Points d'alerte** : 8 facteurs de risque, jauges, seuls les niveaux 1-2 commentés.
11. Méthode.

## Rapport 2 — Comportements clés (~14 pages)

Couverture, sommaire, puis **12 matrices 2×2** (une par page ou deux par page) : axes = 2 traits, quadrant de la personne en surbrillance, titre du quadrant, portrait, 3 points forts, 3 points de vigilance. Données : `personnalite/rapports.json > comportements_cles`.

## Rapport 3 — Motivations (~13 pages)

1. Couverture · 2. Sommaire
3. **Moteurs principaux** : graphique polaire des 20 leviers par famille, top 5.
4. **Aperçu du profil** : curseur stabilité ↔ dynamisme, 3 pôles d'activités, style de management préféré, culture préférée.
5-6. **Leviers détaillés** par famille (barre + texte de niveau).
7. **Ce qui l'énergise** : 9 activités en 3 pôles (pourcentages).
8. **Le manager idéal** : 6 styles en pourcentage + pratiques.
9. **Pour que ça marche** : tâches à confier (`ok` des 5 premiers moteurs), situations à limiter (`ko`), points de vigilance (`al`).
10. **Culture d'entreprise** : 6 pôles.
11. **Questions d'entretien** sur les 5 moteurs principaux (`q`).
12. Méthode.

## Rapport 4 — Raisonnement (~9 pages)

Couverture, sommaire, **Potentiel** (note /10 + histogramme 2-4-9-15-20-20-15-9-4-2 % avec la tranche de la personne), **Conditions de passation** (rapidité, précision, parcours adaptatif), **Façon d'agir** (matrice 2×2), **Prise de décision** (points d'appui / risques + « En pratique »), **Style d'apprentissage** (matrice 2×2 + conseils), **Corrigé** (problèmes réaffichés depuis leur graine), Méthode. Textes : `data/raisonnement/textes.json`.

## Rapport 5 — Adéquation à un poste (~16 pages)

Voir `07-espace-recruteur-et-adequation.md` pour le calcul. Pages : couverture (poste + personne), sommaire, **synthèse** (anneau global + 3 anneaux personnalité / motivations / raisonnement), **radar** des 20 traits coloré selon le poste (traits attendus marqués), **traits clés par thème**, **points forts / à développer**, **motivations offertes par le poste vs moteurs**, **raisonnement vs niveau attendu**, **guide d'entretien** (6 comportements clés max, questions, cases « rassurant / alerte », note 1-4, zone de notes manuscrites), **questions motivations**, méthode.

## Espace candidat (profil croisé)

Référence : `reference/prototypes/profil-croise/` ; données : `data/profil-croise.json`.

Disposition (une page web, pas un PDF) :
1. **Bandeau** : prénom, poste visé, date, bouton « Mes rapports ».
2. **Colonne profil** (gauche sur bureau) : style personnel (roue), 3 mots-clés.
3. **Synthèse en 3 anneaux** : personnalité (familles), motivations (familles), raisonnement (note).
4. Trois grandes sections titrées **PROFIL**, **MOTEURS**, **LOGIQUE** :
   - PROFIL : 15 talents en **bulles** (taille et couleur = niveau) **ou** bascule vers la **grille 10×10 croisée** : axe vertical **Aisance** (moyenne des traits du talent), axe horizontal **Envie** (moyenne des leviers associés, `leviers_par_talent`). Quadrants (seuil 5,5) : **Forces motrices**, **Ressources mobilisables**, **Leviers de progression**, **Zones de vigilance**. Clic sur un talent = détail (deux notes + texte). Lecture par zone, points forts sur 3 thèmes, mots-clés.
   - MOTEURS : ce qui motive le plus / le moins, énergie (stabilité ↔ dynamisme), 3 activités préférées, environnement en mots-clés, management adopté (calculé depuis la personnalité, `management_adopte`) vs recherché (motivations), culture.
   - LOGIQUE : 3 cartes (façon d'aborder les tâches, prise de décision, apprentissage).
5. Onglet **Mes rapports** : liste des rapports partagés, aperçu et téléchargement PDF.

Ton : adressé à la personne (« vous »), valorisant, avec une phrase sur la façon d'utiliser ces résultats (conversation avec le consultant, pas un verdict).

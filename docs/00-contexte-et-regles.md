# Contexte et règles

## Pourquoi cette application

Le Réseau Motival accompagne les équipes terrain (technico-commerciaux, conseillers agricoles, managers) de l'agrodistribution, de l'agrofourniture et du conseil agricole. Ses consultants utilisent aujourd'hui des outils d'évaluation du marché pour le recrutement et le développement des personnes. L'objectif est de disposer d'un outil propre à Motival :

- maîtrisé (méthode, textes, données) ;
- adapté à ses clients (postes du monde agricole, TPE/PME, coopératives) ;
- simple à passer pour les candidats, et utile en entretien pour les consultants et les recruteurs.

## Ce qui a déjà été fait

Des prototypes fonctionnels ont été construits et validés pas à pas (voir `reference/prototypes/`) :

| Prototype | Contenu |
|---|---|
| `personnalite/` | 70 paires en choix forcé, 20 traits, rapport complet + 12 comportements clés |
| `motivations/` | 90 comparaisons, 20 leviers, rapport motivations |
| `raisonnement/` | tutoriel + 12 problèmes adaptatifs générés, rapport raisonnement |
| `adequation/` | 5 postes types, calcul d'adéquation, guide d'entretien |
| `profil-croise/` | espace candidat : synthèse 3 tests, talents croisés personnalité × motivations, onglet « Mes rapports » |
| `recruteur/` | postes, campagnes en colonnes, fiches candidats, comparaison, export, 12 candidats fictifs |

Limite des prototypes : ce sont des pages séparées qui ne partagent pas leurs données (on copie-colle les scores de l'une à l'autre), avec une charte provisoire. L'application doit tout réunir dans un seul outil, à la charte Motival, avec une expérience candidat beaucoup plus soignée.

## Étapes scientifiques (hors code, à garder en tête)

1. **Prototype** (en cours) : normes provisoires théoriques, scores « non étalonnés ».
2. **Étalonnage** : 300 à 500 passations réelles (avec consentement) pour calculer des normes (moyennes, écarts-types, percentiles) par test. L'application doit donc permettre de **remplacer les normes par un fichier de configuration** (`data/normes.json`) sans changer le code.
3. **Validation** par un psychométricien : fidélité (alpha, test-retest), validité, biais (sexe, âge). Prévoir l'export anonymisé des réponses brutes item par item.

## Règles détaillées

### Propriété intellectuelle
- Méthode et structure : libres (choix forcé, ipsatif, Rasch, matrices 2×2, rapports par pages).
- Interdit : items, textes, noms (SWIPE, DRIVE, BRAIN, Talent Cloud, noms des styles et des comportements de l'éditeur), charte, mises en page identiques, logos d'AssessFirst.
- Les noms utilisés chez nous (traits, leviers, styles « Pionnier, Animateur… », niveaux « Signature, Affirmé, Disponible, En devenir, Peu présent », zones « Forces motrices, Ressources mobilisables… ») sont les nôtres : les garder.
- Items de personnalité : IPIP-NEO-120 (domaine public), traduction française du paquet npm `@alheimsins/b5-johnson-120-ipip-neo-pi-r` (licence MIT), adaptée. Mentionner la source dans la page « Méthode » et dans un fichier `CREDITS.md`.

### RGPD (phase 2, à préparer)
- Base légale : intérêt légitime du recruteur ou consentement, à trancher avec Motival ; information claire avant le test.
- Le candidat voit ses propres résultats (espace candidat) : c'est un engagement de transparence, à conserver.
- Données minimales : prénom, nom, e-mail, genre grammatical (pour l'accord des textes, facultatif), réponses, horodatages.
- Durée de conservation configurable, suppression automatique, export et suppression à la demande.
- Rôles et cloisonnement : un client ne voit que ses candidats ; un membre Motival voit les clients qu'il accompagne.
- Hébergement OVH (France). Registre des traitements et analyse d'impact (AIPD) à faire avant la mise en production.

### AI Act et éthique
- Aucune décision automatique ; aucun tri éliminatoire par seuil.
- Expliquer au candidat ce que mesure chaque test, comment le score est calculé et ses limites.
- Traçabilité : version des items, des normes et des règles de calcul enregistrée avec chaque résultat.
- Alerte sur les critères discriminatoires dans les fiches de poste (déjà dans `reference/prototypes/recruteur/app.js`).
- Pas de système d'IA générative qui rédige un avis sur un candidat dans la phase 1. Si on en ajoute plus tard, il ne fait que reformuler des textes validés et reste relu par un humain.

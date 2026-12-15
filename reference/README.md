# Prototypes de référence

Sources des prototypes validés avec Fred (décembre 2026). Chaque dossier contient `shell.html` (HTML + CSS) et les scripts assemblés dans la page.

- **À utiliser pour** : la logique de calcul (`compute`), l'enchaînement des écrans, le contenu et l'ordre des pages de rapports.
- **À ne pas reprendre** : le style (ancienne charte AIDEO orange / turquoise), le code monolithique, le stockage par copier-coller des scores entre pages, les liens vers des pages claude.ai.

| Dossier | Prototype |
|---|---|
| `personnalite/` | test 70 paires + rapport complet + comportements clés (`gen.py` = construction des paires) |
| `motivations/` | test 90 comparaisons + rapport (`gen.py` = construction des paires) |
| `raisonnement/` | tutoriel + test adaptatif + rapport (`gen.js` = générateur de problèmes) |
| `adequation/` | rapport d'adéquation et guide d'entretien |
| `profil-croise/` | espace candidat (`prelude.js` = données personnalité et motivations embarquées) |
| `recruteur/` | espace recruteur de démonstration |

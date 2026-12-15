# Design system Motival

Relevé le 15/12/2026 sur https://www.motival.fr/ (variables globales du thème Elementor, styles calculés de la page d'accueil, logo). Les valeurs marquées **[Relevé]** viennent du site ; celles marquées **[Dérivé]** sont des déclinaisons proposées pour l'application (contrastes, états, graphiques) et sont à faire valider par Motival.

> **Logo** : repris du site (décision de Fred, 15/12/2026), dans `public/brand/` :
> - `logo-motival.png` : 408 × 404 px, fond transparent (pour l'en-tête et les rapports, sur fond blanc ou bleu très clair) ;
> - `logo-motival-fond-blanc.png` : 500 × 500 px, original sur fond blanc (couvertures, favicon à dériver).
> Ne pas redessiner ni recolorer le logo. Sur fond bleu foncé, le poser dans une pastille blanche. Taille minimale à l'écran : 40 px de haut.

## 1. Identité

- **Logo [Relevé]** : un grand « M » bleu dont une branche se termine par une feuille verte ; le mot « Réseau » écrit à la verticale le long du M ; « MOTIVAL » en capitales bleues dessous ; signature verte « Les consultants du monde agricole ».
- **Univers** : monde agricole, terrain, accompagnement humain. Ton professionnel, chaleureux, orienté action (« donner des clés pour s'adapter efficacement et surtout l'envie de faire »).
- **Style visuel** : fonds blancs, beaucoup d'air, cartes blanches à ombre douce, icônes pleines bleues, chiffres clés en vert, typographie arrondie (Comfortaa).

## 2. Couleurs

### Couleurs de marque

| Jeton | Valeur | Source | Usage |
|---|---|---|---|
| `--mv-bleu` | `#005CA2` | [Relevé] couleur primaire | titres, boutons principaux, icônes, liens, en-tête |
| `--mv-vert` | `#96BF0D` | [Relevé] couleur d'accent | chiffres clés, pictos, barres de progression, réussites. **Jamais pour du texte courant sur blanc** (contraste 2,2:1) |
| `--mv-gris` | `#54595F` | [Relevé] couleur secondaire | texte secondaire, légendes |
| `--mv-texte` | `#070707` | [Relevé] couleur de texte | (le site affiche surtout `#333333` pour le corps) |
| `--mv-corps` | `#333333` | [Relevé] | texte courant |
| `--mv-blanc` | `#FFFFFF` | [Relevé] | fonds |

### Déclinaisons pour l'application [Dérivé]

| Jeton | Valeur | Contraste sur blanc | Usage |
|---|---|---|---|
| `--mv-bleu-fonce` | `#003F70` | 10,8:1 | survol des boutons, titres de rapport, pied de page |
| `--mv-bleu-clair` | `#E6F0F8` | — | fonds de sections, cartes sélectionnées, bandeaux d'info |
| `--mv-vert-texte` | `#4F6B00` | 6,1:1 | texte ou chiffre vert lisible (niveaux « forts », messages de réussite) |
| `--mv-vert-clair` | `#F1F7DC` | — | fond des réussites, zones « forces » |
| `--mv-orange` | `#F16E00` | 3,0:1 | points de vigilance (pastilles, icônes, gros chiffres uniquement). Couleur aperçue sur le site, à confirmer |
| `--mv-orange-texte` | `#B85400` | 4,9:1 | texte de vigilance |
| `--mv-rouge` | `#A3271B` | 7,3:1 | erreurs de formulaire uniquement (jamais pour qualifier une personne) |
| `--mv-gris-100` | `#F5F6F7` | — | fond d'application, zones neutres |
| `--mv-gris-200` | `#E3E6E8` | — | bordures, grilles de graphiques |
| `--mv-gris-400` | `#9AA1A7` | — | éléments inactifs |

Couleurs du logo [Relevé dans l'image] : bleu `#1B5992` et vert `#A0C036`, légèrement différentes des couleurs du thème du site. L'application utilise les couleurs du thème (`#005CA2`, `#96BF0D`) pour l'interface et laisse le logo tel quel ; si Motival préfère aligner l'interface sur le logo, il suffit de changer les deux jetons.

Contrôles : blanc sur `--mv-bleu` = 6,9:1 (AA). Le texte des boutons verts doit être `--mv-texte` (9,4:1), pas blanc.

### Palette des graphiques [Dérivé]

Pour les 5 familles de personnalité, les 4 familles de motivations et les niveaux, partir de la marque :
- Séquentielle (niveaux 1 à 5, du plus marqué au moins marqué) : `#005CA2`, `#3D86C2`, `#96BF0D`, `#C5DC75`, `#D9DEE2`.
- Catégorielle (familles) : `#005CA2` (bleu), `#96BF0D` (vert), `#4F6B00` (vert foncé), `#F16E00` (orange), `#54595F` (gris), `#3D86C2` (bleu moyen).
- Positif / vigilance : `--mv-vert` / `--mv-orange`. Jamais de rouge pour décrire un trait de personnalité.
Toujours doubler la couleur par un libellé ou un motif (accessibilité daltonisme).

## 3. Typographie

| Rôle | Police | Taille / graisse | Source |
|---|---|---|---|
| Titres | **Comfortaa** (Google Fonts) | 30 px / 700 | [Relevé] typographie primaire |
| Sous-titres (h2) | Comfortaa | 19-20 px / 700, couleur `--mv-bleu` | [Relevé] |
| Accent | Comfortaa | 20 px / 500 | [Relevé] |
| Petits libellés | Comfortaa | 12 px / 400 | [Relevé] |
| Corps de texte | Comfortaa sur le site | 15-16 px / 400 | [Relevé] |

Recommandation [Dérivé] : Comfortaa est très arrondie et peu lisible en paragraphes longs ou dans les rapports PDF. Garder **Comfortaa pour les titres, boutons, chiffres et la marque**, et utiliser **Nunito** (arrondie, très lisible, Google Fonts, licence OFL) pour les textes longs, les consignes des tests et les rapports. À valider avec Motival ; si refus, Comfortaa partout avec un interligne de 1,6.

Échelle : 12 / 14 / 16 / 18 / 20 / 24 / 30 / 40 px. Interligne 1,5 (corps), 1,2 (titres).
Héberger les polices localement (pas d'appel à Google Fonts en production, RGPD).

## 4. Composants

- **Bouton principal [Relevé + Dérivé]** : fond `--mv-bleu`, texte blanc, Comfortaa 600, 15 px, **MAJUSCULES**, padding 15 px × 45 px (réduire à 14 × 28 sur mobile), rayon 3 px (relevé). Survol : `--mv-bleu-fonce`. Focus : anneau 3 px `--mv-vert`.
- **Bouton contour [Relevé]** : bordure 2 px, rayon 3 px, transparent (sur fond bleu : bordure et texte blancs ; sur fond blanc : bordure et texte bleus).
- **Bouton tertiaire [Dérivé]** : texte bleu souligné au survol, sans fond.
- **Carte [Relevé]** : fond blanc, ombre `0 0 20px -8px rgba(0,0,0,.2)`, pas de bordure, rayon 4-8 px, padding 24 px, icône bleue en haut, chiffre clé vert Comfortaa 700.
- **Navigation [Relevé]** : barre blanche, logo à gauche, liens Comfortaa 400 noir, élément actif sur fond gris très clair.
- **Champs de formulaire [Dérivé]** : bordure 1 px `--mv-gris-200`, rayon 4 px, hauteur 44 px minimum, focus bordure `--mv-bleu`.
- **Pastilles de niveau [Dérivé]** : arrondies (rayon 999 px), fond clair + texte foncé de la même teinte.
- **Bandeau démo [Dérivé]** : fond `--mv-bleu-clair`, texte `--mv-bleu-fonce` : « Démonstration — profils fictifs, scores non étalonnés ».

## 5. Mise en page

- Largeur de contenu max 1140 px (bureau), marges 16 px (mobile) / 32 px (bureau).
- Espacements sur une base de 8 px (8, 16, 24, 32, 48, 64).
- Rapports A4 : marges 15 mm, en-tête avec logo Motival et nom de la personne, pied de page avec date et numéro de page, couverture bleue `--mv-bleu` avec feuille verte en motif discret.

## 6. Jetons CSS de départ

```css
:root{
  --mv-bleu:#005CA2; --mv-bleu-fonce:#003F70; --mv-bleu-clair:#E6F0F8;
  --mv-vert:#96BF0D; --mv-vert-texte:#4F6B00; --mv-vert-clair:#F1F7DC;
  --mv-orange:#F16E00; --mv-orange-texte:#B85400; --mv-rouge:#A3271B;
  --mv-texte:#070707; --mv-corps:#333333; --mv-gris:#54595F;
  --mv-gris-100:#F5F6F7; --mv-gris-200:#E3E6E8; --mv-gris-400:#9AA1A7; --mv-blanc:#FFFFFF;
  --mv-police-titre:"Comfortaa",system-ui,sans-serif;
  --mv-police-texte:"Nunito","Comfortaa",system-ui,sans-serif;
  --mv-rayon-bouton:3px; --mv-rayon-carte:8px;
  --mv-ombre-carte:0 0 20px -8px rgba(0,0,0,.2);
}
```

Créer une page `/design` (non liée dans la navigation) qui montre tous les jetons et composants : elle sert de référence visuelle et de test de non-régression.

## 7. Direction artistique retenue : « Plein champ » (15/12/2026)

Choisie par Fred parmi trois pistes (maquettes : https://claude.ai/artifact/A5Sa8bESGC3b9Zau9pdwKV). Elle complète les sections précédentes ; en cas d'écart, cette section fait foi.

- **Aplats francs** : grandes zones de bleu `#005CA2`, de vert `#96BF0D` et de bleu clair `#E6F0F8`, sans dégradé ni ombre.
- **Typographie d'affiche** : Comfortaa 700 très grande pour les titres (46 → 80 px) et pour les phrases des tests (30 → 58 px) ; Nunito pour le texte courant. Polices hébergées avec l'application (`@fontsource`).
- **Chiffres géants** 1, 2, 3 pour les étapes (88 → 150 px).
- **Logo** toujours dans une pastille blanche sur fond bleu.
- **Motif** : une grande feuille (inspirée de la feuille du logo) en bleu moyen `#0A68B2`, à moitié hors cadre, uniquement sur fond bleu.
- **Bouton principal** vert à texte noir sur fond bleu ; bleu à texte blanc sur fond blanc. Majuscules, rayon 3 px.
- **Question de test** : écran coupé en deux, A sur fond bleu, B sur fond blanc, pastille verte « ou » sur la couture. Côte à côte sur ordinateur, l'un sous l'autre sur téléphone. La réponse choisie s'entoure de vert.
- **Progression** en 10 segments verts (plein / entamé / vide), sans compteur anxiogène.
- **Bandeau démo** : bande bleu foncé en haut de chaque écran, en petites capitales.
- Contrastes vérifiés automatiquement (`src/styles/contraste.ts` et ses tests) ; le vert sur bleu n'est permis que pour les très grands titres (3,2:1).
- Référence vivante : la page `#/design` de l'application.

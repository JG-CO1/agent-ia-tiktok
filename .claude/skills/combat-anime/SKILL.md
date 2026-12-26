---
name: combat-anime
description: À charger avant d'animer ou de retoucher une scène de combat (Niveau 99, Le Dernier Prénom) — grammaire d'un coup façon animé, rythme, caméra, impacts et contrôle image par image.
---

# Combat façon animé

Compléments : `game-feel` (secousse, arrêt sur impact, écrasement), `game-animation-principles`, `particle-system`,
`threejs-animation`. La direction de chaque série est dans `docs/`. Les exemples Godot/Unity de ces skills servent
d'idées : ici tout est en Remotion/three.js, piloté par le numéro d'image (jamais d'horloge ni de `Math.random` au rendu).

## Un coup qui compte, en 6 temps (à 30 i/s)
1. Préparation : 8 à 14 images, le corps recule à l'opposé du coup, la caméra se rapproche.
2. Départ : 2 à 3 images, très rapide, étirement et images rémanentes.
3. Impact : 2 à 5 images figées, flash léger, silhouettes lisibles.
4. Secousse : forte puis amortie sur 8 à 12 images.
5. Conséquence : le corps vole, le décor casse (sol, mur, débris qui restent ensuite).
6. Respiration : 10 à 20 images calmes, un regard, avant l'échange suivant.

## Mise en scène
- Alterner plan large (on comprend où sont les deux) et très gros plan (yeux, poing). Jamais trois plans au même cadrage.
- Un seul grand ralenti par combat, réservé au moment qui retourne le duel.
- Le nom du coup s'affiche en grand, une fois, sur l'image figée.
- Monter en puissance : chaque échange casse plus que le précédent.
- Pas de sang. Moins de trois grands flashs par seconde.

## Contrôle avant de livrer
Sortir une planche d'images autour de chaque impact (avant, pendant, après) : si on ne comprend pas qui frappe qui
sur les images fixes, refaire le cadrage.

## Page manga « BOUM » et ville de nuit mouillée (demandé par le propriétaire, 26 déc. 2026)

### Page manga à l'impact (le coup le plus fort seulement, 1 à 3 par épisode)
1. Sur l'image du contact : la scène gèle 2 à 3 images.
2. Coupe sur une « page » plein écran, fond crème `#F2EDE0`, encre noire, un seul accent de couleur au plus.
3. Au centre : le poing ou le visage en silhouette contrastée (matériau à 2 tons + contour noir épais).
4. Traits de vitesse : 60 à 100 triangles fins partant du point d'impact, longueurs et angles variés (graine fixe).
5. Éclats et fissures en noir ; trame de points dans les coins.
6. Mot « BOUM » (ou « CRAC », « VLAN ») énorme, gras, contour noir, incliné de 5 à 10° ; il entre de 130 % à 100 % en 3 images.
7. Durée totale 10 à 16 images à 30 i/s, secousse de caméra, coup de basse calé sur la première image, puis retour à la 3D avec débris.
Pas de clignotement noir/blanc répété (moins de 3 flashs par seconde).

### Ville de nuit sous la pluie
- Fond bleu froid (`#0B1440` à `#1B2C8F`), néons roses, cyan et jaunes avec halo (bloom, skill `threejs-postprocessing`).
- Sol mouillé : plan sombre très lisse, reflet des néons et des personnages (réflecteur, ou copie inversée et atténuée).
- Pluie : traits fins instanciés, inclinés, avec petites éclaboussures (skill `particle-system`).
- Héros en orange ou rouge, lumière de contour, contour noir façon cel-shading.
- Très gros plans sur les yeux avant le coup, contre-plongée pour le plus fort, gros chiffres lumineux.

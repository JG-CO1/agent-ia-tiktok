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

# Animation souple (essai du 27 décembre 2026)

Demande de Gabriel (27 déc., 13 h 09) : des combats longs aux mouvements plus humains et fluides, des personnages moins cubiques, des coups qu'on voit porter et encaisser. Les lots de Shorts gardent l'ancien moteur de blocs. Rien de tout ceci n'est validé tant que Gabriel n'a pas donné son accord.

**Retour de Gabriel sur le premier essai (27 déc., après-midi)** : plus d'impact sur la personne, on doit vraiment voir que ça fait mal ; et un style un peu plus proche des blocs de la chaîne, le premier essai s'en éloignait trop. D'où la version 2 : mêmes mouvements humains, corps en blocs, et tout le film tourné vers celui qui encaisse.

## Comment ça marche
1. **Le mouvement** (`scripts/mouvement/`, Python) part de vraies captures de boxe, de coups de pied, de course et d'esquive. `duel.py` les enchaîne sans saut, fait arriver chaque poing pile sur l'autre, puis simule le corps qui encaisse : la tête part, le ventre plie, les pieds glissent. Au dernier coup, le corps lâche pour de bon et tombe.
2. **Le combat cuit** (`video/public/mouvement/essai-souple.json`, 1,1 Mo) contient les 22 articulations des deux combattants, 120 fois par seconde.
3. **Les corps** (`video/histoire/blocs/conte/souple/persos.ts`) sont des blocs aux arêtes adoucies : tête cubique, buste et membres carrés, poings en cube. Le squelette les plie sans les casser aux coudes ni aux genoux.
4. **La douleur** (`combat.ts`, `Corps.tsx`, `visage.ts`) : le corps se creuse sous le poing, un point chaud s'ouvre à l'endroit du coup, l'air sort de l'autre côté du corps. Le visage passe de la surprise au cri, puis à la grimace, un œil fermé. Les traces restent jusqu'à la fin : joues rouges, tissu éraflé, sueur. Jamais de sang.
5. **Les conséquences** : il tombe à genoux en se tenant les côtes, elle décolle du sol et retombe sur le dos, et chacun met du temps à se relever.
6. **La caméra et le temps** : la caméra se place du côté où l'on voit le visage de celui qui prend le coup (`visages.ts` le mesure). Un arrêt à chaque coup, de plus en plus long, un seul vrai ralenti, une page « BOUM ».

## Commandes
```
python3 scripts/mouvement/essai_souple.py --cuire            # cuit le mouvement (10 s)
npx tsx scripts/mouvement/controle.ts                        # à-coups, corps qui se traversent, pieds sous le sol
npx tsx scripts/mouvement/visages.ts                         # voit-on le visage de celui qui encaisse ?
npx tsx scripts/mouvement/rendre.ts paquet <dossier>
npx tsx scripts/mouvement/rendre.ts images <paquet> <dossier> 0.4 1.36,3.1,14.32
npx tsx scripts/mouvement/rendre.ts plage <paquet> 0 311 <fichier.mp4> [échelle]   # 0.25 pour un essai rapide
python3 scripts/mouvement/eclats.py <fichier.mp4>            # part de l'écran qui clignote plus de 3 fois par seconde (limite 25 %)
npx tsx scripts/mouvement/instants.ts > histoires/sorties/essai-blocs/instants.json
python3 scripts/longue/son_souple.py <musique.mp3>           # la musique n'est pas dans le dépôt (il est public)
```

## Leçons de l'essai
- **L'arrêt sur image se tient au contact, pas après.** Une image de retard et le poing est déjà à 30 cm du visage.
- **La caméra recule dans le sens du coup, puis revient en s'amortissant.** Une secousse tirée au hasard fait clignoter les fenêtres et les néons sur près de la moitié de l'écran.
- **Un os ne tourne pas de plus d'un quart de tour sur lui-même** (`detors`), sinon la peau de l'épaule se déchire.
- **Deux coups en même temps** : écarter d'abord les corps (`ouvre`), sinon personne ne peut tendre le bras.

- **Un corps frappé recule et tourne, il ne se couche pas en arrière** (`cambre`) : sinon la tête bascule et le visage disparaît au moment où il doit parler.
- **L'étirement de vitesse ne touche jamais la tête**, et le point chaud reste léger sur un visage : il faut lire l'expression.
- **Les pieds se replantent après les contacts** : les bras se recalent une dernière fois ensuite.
- **Le corps touché s'éclaire à peine (0,14), il ne devient pas blanc** : un corps tout blanc cache la grimace. Sur le coup double, un seul jeu de rayons et une caméra qui bouge de haut en bas, sinon plus du quart de l'écran clignote.
- **La caméra recule quand le personnage se relève** (distance réglée sur la hauteur de la tête) : il reste entier dans le cadre.
- **Les draps du décor restent dans l'ombre** (`linge`, ton 0,6) : blancs, ils clignotaient à chaque mouvement de caméra et volaient l'œil aux personnages. Pas d'éclair sur les corps dans une rafale de coups serrés.
- **Mesurer les éclats sur le film assemblé**, pas seulement partie par partie : une seconde à cheval sur deux parties échappe au contrôle.

## Captures de mouvement : source et droits
Base de Carnegie Mellon University (mocap.cs.cmu.edu), version BVH de B. Hahne. Sa notice dit : « This data is free for use in research and commercial projects worldwide. » La base brute n'est pas dans le dépôt, seulement le combat cuit. Mention demandée par ses auteurs :
> The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

## Version 3 : plan de reprise (en pause depuis le 27 déc. 2026, 19 h 47)
Demande de Gabriel sur la version 2 : une aura qui se dégage des coups, plus de rapidité, des jambes vivantes, plus rien au-dessus des
têtes, musique et coups plus forts, drops calés sur les coups, décor plein qui casse quand il y a de la force. Rien n'est commencé dans le code.
1. **Tempo** : musique à 176 BPM, grille d'un demi-temps (0,1705 s), drops aux mesures 12, 28, 34 et 36. Accélérer entre les coups pour poser
   chaque impact sur la grille (dans `combat.ts`) ; arrêts sur impact plus courts ; musique coupée un demi-temps avant chaque gros coup, puis drop dessus.
2. **Jambes** : jeu de jambes calculé (bassin plus bas de 3 à 8 cm, pas alternés, pivots) dans `duel.py`, à la place de `plante` pendant la boxe ;
   plus de coups de pied (prises 135_04 à 3,12 / 4,86 / 6,77 s et 135_07 à 0,99 / 3,68 / 6,43 / 9,38 s).
3. **Aura** : coque colorée autour du membre qui frappe, anneau et éclat à l'impact, en continu (pas de clignotement).
4. **Noms** : retirer `noms` dans `PLANS` et `effets`.
5. **Décor** : toit rempli (caisses, conduits, antennes, lampes, guirlandes, distributeur) ; le coup de pied casse les caisses, l'uppercut fend la
   dalle, le double coup souffle les vitres, le K.-O. crève la citerne.
6. **Son** : coups plus forts (saturation douce), crêtes à −3 dBFS au plus. Sortie dans `histoires/sorties/essai-aura/`.

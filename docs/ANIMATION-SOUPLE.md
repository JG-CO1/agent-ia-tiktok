# Animation souple (essai du 27 décembre 2026)

Demande de Gabriel (27 déc., 13 h 09) : des combats longs aux mouvements plus humains et fluides, des personnages moins cubiques, des coups qu'on voit porter et encaisser. Les lots de Shorts gardent l'ancien moteur de blocs. Rien de tout ceci n'est validé tant que Gabriel n'a pas vu l'essai.

## Comment ça marche
1. **Le mouvement** (`scripts/mouvement/`, Python) part de vraies captures de boxe, de coups de pied, de course et d'esquive. `duel.py` les enchaîne sans saut, fait arriver chaque poing pile sur l'autre, puis simule le corps qui encaisse : la tête part, le ventre plie, les pieds glissent. Au dernier coup, le corps lâche pour de bon et tombe.
2. **Le combat cuit** (`video/public/mouvement/essai-souple.json`, 1,1 Mo) contient les 22 articulations des deux combattants, 120 fois par seconde.
3. **Les corps** (`video/histoire/blocs/conte/souple/`) sont sculptés en formes lisses et arrondies, puis pliés par le squelette sans casser aux coudes ni aux genoux. Têtes encore un peu carrées : c'est ce qui reste de l'esprit de la chaîne.
4. **Les visages** sont dessinés image par image : regard, sourcils, dents serrées, cri, yeux fermés à l'impact.
5. **La caméra et le temps** (`combat.ts`) : 20 plans, un arrêt bref à chaque coup, un seul ralenti, une page « BOUM ».

## Commandes
```
python3 scripts/mouvement/essai_souple.py --cuire            # cuit le mouvement (10 s)
npx tsx scripts/mouvement/controle.ts                        # à-coups, corps qui se traversent, pieds sous le sol
npx tsx scripts/mouvement/rendre.ts paquet <dossier>
npx tsx scripts/mouvement/rendre.ts images <paquet> <dossier> 0.4 1.36,3.1,14.32
npx tsx scripts/mouvement/rendre.ts plage <paquet> 0 311 <fichier.mp4> [échelle]   # 0.25 pour un essai rapide
python3 scripts/mouvement/eclats.py <fichier.mp4>            # part de l'écran qui clignote plus de 3 fois par seconde (limite 25 %)
npx tsx scripts/mouvement/instants.ts > histoires/sorties/essai-souple/instants.json
python3 scripts/longue/son_souple.py <musique.mp3>           # la musique n'est pas dans le dépôt (il est public)
```

## Leçons de l'essai
- **L'arrêt sur image se tient au contact, pas après.** Une image de retard et le poing est déjà à 30 cm du visage.
- **La caméra recule dans le sens du coup, puis revient en s'amortissant.** Une secousse tirée au hasard fait clignoter les fenêtres et les néons sur près de la moitié de l'écran.
- **Un os ne tourne pas de plus d'un quart de tour sur lui-même** (`detors`), sinon la peau de l'épaule se déchire.
- **Deux coups en même temps** : écarter d'abord les corps (`ouvre`), sinon personne ne peut tendre le bras.

## Captures de mouvement : source et droits
Base de Carnegie Mellon University (mocap.cs.cmu.edu), version BVH de B. Hahne. Sa notice dit : « This data is free for use in research and commercial projects worldwide. » La base brute n'est pas dans le dépôt, seulement le combat cuit. Mention demandée par ses auteurs :
> The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.

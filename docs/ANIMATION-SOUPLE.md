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

## Version 3 « aura » (27 déc. 2026, reprise à la demande de Gabriel)
**VALIDÉE par Gabriel le 27 décembre au soir : « Parfait le combat ! ». C'est le modèle à suivre pour tous les combats des vidéos longues.**
Sa demande : une aura qui se dégage des coups, plus de rapidité, des jambes qui bougent, plus rien au-dessus des têtes, musique et coups plus forts,
drops calés sur les coups, décor plein que les gros coups abîment.
1. **Tempo** (`combat.ts`, `RDV`) : funk à 176 à la minute ; chaque impact tombe sur un demi-temps (0,17 s), les gros sur le premier temps d'une mesure.
   Entre deux coups le mouvement est accéléré (de 1 à 1,8 fois) pour arriver à l'heure ; arrêts sur image de 0,03 à 0,15 s (0,4 s pour le dernier).
2. **Jambes** (`scripts/mouvement/jambes.py`, `c.danse(T0, T1)`) : bassin plus bas qui rebondit, petits pas alternés, pied avant qui claque avec le coup,
   talon arrière qui pivote, pas de rattrapage quand on encaisse. Deux coups de pied de plus dans la rafale.
3. **Aura** (`Aura.tsx`) : deux coques additives autour du corps, le membre qui part s'embrase 0,24 s avant le contact ; au contact un souffle s'ouvre
   dans le sens du coup, DERRIÈRE le corps touché (le visage reste lisible), et une couronne court au sol.
4. **Décor** (`terrain.ts`) : `meubles()` remplit le toit, `terrain()` casse, de plus en plus : cageots d'oranges, pots, dalles, bidons, cageots, verrière et
   ampoules, puis une tranchée jusqu'à la citerne. Tout ce qui est debout tremble à chaque coup.
5. **Son** (`scripts/longue/son_aura.py`) : la musique se tait un demi-temps avant chaque gros coup et repart pile dessus (mesures 12, 34, 36, 28).
   Sonie -11,5 LUFS, crêtes sous -3 dBFS. Sorties : `histoires/sorties/essai-aura/` (hors dépôt).

## Un adversaire rapide sur les corps en blocs (Rinto contre Brik, 29 déc. 2026, version 2, pas encore validée)
1. `scripts/rinto/mouvement_brik.py` compose l'attaquant avec les captures (`Combattant.joue`), puis convertit le squelette en canaux du personnage en blocs.
2. Un attaquant très grand frappe trop haut : au contact, tendre le bras et régler la HAUTEUR du poing, puis décaler tout le corps pour que le poing arrive au bon endroit (`VISE`).
3. Main posée sur un gant ou un torse : coller la main par cinématique inverse (`Piste.colle`) et vérifier avec `npx tsx scripts/rinto/combat.ts mesure x 0.2 1 <mesures>`.
4. Arrêt d'une main : l'attaquant se bloque net avec un tremblement, la musique se tait, le vent part derrière le héros, puis la phrase.

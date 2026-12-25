# Ordres de Gabriel du 23 décembre 2026 : améliorations tirées d'un reel de comparaison (à appliquer dès le prochain lot)

**PAUSE ANNULÉE par Gabriel le 23 déc. au soir : MODE CONTINU, en cours.** La section « SE CALMER APRÈS ZIDANE », à la fin, ne s'applique plus. Toutes les autres corrections du 23 décembre restent en vigueur.

Source : reel Instagram d'un autre créateur (sabodominik_, « Opus 5.5 vs Opus 5.6, même skill Roblox »), regardé image par image (environ 1 image par seconde, donc style et mise en scène seulement, pas de mesure de fluidité).
Ce que le reel fait bien : écran coupé en deux avec le même plan des deux côtés ; gros sous-titres blancs à contour noir, un mot à la fois ; faux champ de saisie qui tape le prompt ; ciel à nuages, profondeur de champ, foule en arrière-plan ; enseignes lisibles dans le décor (ex. « GRAVITY $0.01 / MINUTE ») ; personnage au premier plan, bras écartés, regard à l'écran.
Interdit de copier : ses personnages sont des personnages Roblox. Nous gardons nos blocs originaux, sans aucun élément Roblox, FiveM ou GTA, sans logo, aucun fait inventé.

## Les cinq points (h à l) : pour TOUS les lots à partir du lot 36 non encore rendu, et les longues
- (h) 1re image : un gros plan ou un plan serré dont le concept se lit SANS sous-titre (objet ou panneau + visage). Complète les ordres (c) et (e).
- (i) Enseignes et petits panneaux dans le décor qui racontent le gag ou la règle (texte original, court, lisible en 1 s, jamais de marque).
- (j) Extérieurs : ciel avec nuages, profondeur de champ (arrière-plan flou), lumière dramatique ; intérieurs : lampes et ombres marquées.
- (k) Foule ou figurants animés derrière le héros, qui réagissent au moment fort (tête qui tourne, bras levés). Aucune traversée : le détecteur de docs/PHYSIQUE-3D.md doit rester sans alerte grave.
- (l) Sous-titres : gros, un mot (ou deux) à la fois, blanc à contour noir épais, mot-clé jaune ou rouge, zone de sécurité (ni les 12 % du haut ni les 20 % du bas).

## Fluidité (à contrôler sur le MP4 livré, pas seulement à l'œil)
30 i/s constants, aucune image figée de plus de 1,5 s, aucune coupe sans mouvement de caméra ou de personnage autour, courbes d'accélération (pas de mouvements linéaires), pas de saut de caméra. Reporter les mesures dans controles.md comme d'habitude.

## VIDÉO TEST demandée par Gabriel (le 23 décembre 2026, « maintenant »)
Un seul Short TEST, non publiable, vertical 1080x1920, 20 à 30 s, une seule scène extérieure avec : plan serré d'ouverture lisible sans texte (h), 2 enseignes (i), ciel + flou (j), 6 figurants qui réagissent (k), sous-titres mot à mot (l), un effet spectaculaire calé sur un moment fort (d).
- Dossier : output/test-reel/ (VIDEO_TEST_REEL.mp4, controles.md, 2 images de contrôle). Ne pas le mélanger aux lots.
- Priorité basse : le rendre sans retarder le lot 36 ni la longue Ali (si la machine est surchargée, le faire entre deux lots). Voix : ElevenLabs si le quota le permet, sinon une voix locale suffit pour ce test (jamais pour un lot publiable).
- Pousser sur la branche et l'écrire dans output/plan-5-jours.md (ligne « Test reel »). L'agent de suivi l'enverra à Gabriel.

## CORRECTION DE GABRIEL (23 décembre 2026, après le lot 36) : PERSONNAGES ENTIERS DANS LE CADRE
Gabriel aime les zooms et les gros plans, mais à chaque fois des personnages ne rentrent pas entièrement dans l'image. C'est refusé. Cette correction PRIME sur « un gros plan ou plan serré sur trois » (ordre e) et sur le point (h) ci-dessus ; elle s'applique à tous les lots non rendus, aux longues et à la vidéo test.
- Règle de cadrage : dans la majorité des plans (au moins 2 plans sur 3), le ou les personnages qui parlent ou agissent sont VUS EN ENTIER, de la tête aux pieds, avec de l'air autour (marge d'au moins 5 % de chaque côté). Plan moyen ou plan d'ensemble par défaut.
- Gros plan (visage) : au plus 1 plan sur 4, court (1,5 s maximum), jamais le seul plan d'une scène, et seulement sur un moment fort (émotion, retournement). Pas de personnage coupé par le bord sauf si c'est voulu et que le visage reste entier.
- Zooms et mouvements de caméra : gardés. Un zoom avant doit partir d'un plan où les personnages sont entiers ; un zoom ou un travelling ne doit jamais couper un personnage qui parle. Au repos d'un plan, tous les personnages importants sont entiers dans le cadre.
- Plusieurs personnages dans une scène : cadrer pour les contenir tous (reculer la caméra), sinon alterner deux plans.
- Contrôle automatique à ajouter à `controler.py` : pour chaque plan, projeter dans l'image la boîte englobante de chaque personnage important (tête, pieds, mains, accessoire porté) et signaler tout personnage dépassant le cadre de sécurité (marge 3 % à gauche et à droite, 12 % en haut, 20 % en bas pour l'interface) pendant plus de 0,5 s. Alerte grave si le visage d'un personnage qui parle est coupé. Reporter dans controles.md : nombre de plans larges / moyens / gros plans, et la liste des plans fautifs. Objectif : zéro alerte grave avant livraison.
- Miniatures : le visage en gros plan reste permis (60 % du cadre), mais rien de coupé sur les yeux, le front ou la bouche.

## CORRECTION DE GABRIEL (23 décembre 2026) : LANGAGE FAMILIER DOSÉ, PAS EN SPAM
Le langage familier (ordre b du 22 décembre : « frérot », « gros », « le sang », « wesh », « c'est chaud », « j'te jure », « t'es sérieux ? ») doit tomber aux BONS MOMENTS, pas dans chaque phrase. Cette correction REMPLACE l'ordre (b) et s'applique à tous les lots non rendus, aux longues et à la vidéo test.
- Vidéo C (humour) : le récit reste en français parlé naturel. Une expression familière sert à souligner un moment précis : une réaction de surprise, la colère du héros qui pète un plomb, la chute, la question finale. Maximum 4 expressions familières dans tout le script (environ 1 phrase sur 6), jamais deux dans la même phrase, jamais le même mot familier plus de 2 fois dans la vidéo (pas de « frérot » à chaque ligne).
- Vidéos A et B (émotionnelles) : français parlé simple, chaleureux, sans argot. Au plus 1 expression familière dans tout le script, et seulement si elle sonne vrai dans la bouche du personnage. Pas de contractions à répétition (« d'la », « t'as », « j'te ») : quelques-unes pour le naturel, pas à chaque phrase. Le moment de bascule émotionnel se dit sobrement.
- Longues : aucun argot.
- Sous-titres : écrits comme c'est dit, donc mêmes règles. Voix ElevenLabs inchangées (jamais --local).
- Toujours interdit : insulte envers un groupe de personnes, gros mots lourds (démonétisation), fait inventé.
- Contrôle avant livraison : compter les expressions familières par script et le noter dans controles.md (« familier : n / max »). Si le maximum est dépassé, réécrire avant le rendu.

## CORRECTION DE GABRIEL (23 décembre 2026) : LES PREMIERS PLANS SONT INTRIGANTS, MAIS ON PEUT FAIRE MIEUX
Constat sur les 6 derniers Shorts (lots 35 et 36, premières secondes regardées à 0 s, 0,5 s, 1 s, 2 s) : le bandeau du haut (paradoxe en 2 à 5 mots : « ELLE TOURNE DEPUIS 3 ANS », « TOUS UN PIGEON, SAUF MOI ») et l'objet étrange donnent de la curiosité : à GARDER. Mais dans plusieurs vidéos (pigeon, « promis », sapin, « ça va ») le personnage reste posé, quasi immobile, face caméra pendant la 1re seconde et seul le sous-titre change : l'image ne raconte pas encore l'action. À appliquer aux lots non rendus, aux longues (accroche des 10 premières secondes) et à la vidéo test ; compatible avec la règle « personnages entiers » : le plan d'ouverture est un plan moyen où le personnage est entier ET où l'élément impossible est visible.
- Mouvement dès la 1re image : à 0,0 s quelque chose bouge déjà (personnage en pleine action, objet qui tombe ou qui tire, caméra qui avance). Jamais de pose figée de plus de 0,4 s au début. Pas de fondu d'ouverture.
- Commencer au milieu de l'action, par la conséquence : montrer l'événement impossible en cours (la corde qui tire le héros hors cadre, la pince qui attrape le frère, le pigeon qui se pose), puis revenir sur le « avant » dans le récit.
- Une question visuelle en deux temps : 0 à 1 s l'élément bizarre et visible ; 1 à 2,5 s un détail le précise (la caméra avance sur l'objet, une 2e chose apparaît ou un personnage réagit) ; la réponse ne vient JAMAIS avant 3 s. Le spectateur doit se demander « pourquoi ? » ou « qu'est-ce qui va arriver ? ».
- 2 à 3 coupes ou mouvements de caméra francs dans les 4 premières secondes (rythme ≤ 1,5 s par plan au début), avec un plan de plus en plus proche de l'enjeu (jamais un seul plan fixe).
- Son : un coup de bruitage calé sur le 1er mouvement à 0,0 s (impact, tirage de corde, clic de pince), jamais de silence ni de musique seule au début.
- Bandeau : le garder court (2 à 5 mots), contraste fort, ne pas répéter ses mots dans le sous-titre mot à mot au même moment ; si le bandeau dit le paradoxe, le sous-titre démarre sur le 1er mot parlé.
- Préparation (obligatoire, dans decoupage.md) : écrire 3 idées d'accroche pour les 3 premières secondes (image + mouvement + son + bandeau), choisir la meilleure en 2 lignes (plus de curiosité, plus de mouvement, plus lisible sans son), et la rendre. Pour la 1re image, vérifier qu'elle fait aussi une bonne miniature.
- Contrôle à ajouter à `controler.py` (rapport dans controles.md) : image à 0,0 / 0,5 / 1,0 / 2,0 s sauvegardées, écart entre l'image à 0,0 s et à 0,5 s HORS sous-titres (masquer la zone du bandeau et du sous-titre), nombre de coupes dans les 4 premières secondes. Si le décor et le personnage sont quasi identiques entre 0,0 s et 0,5 s, c'est une alerte : refaire l'ouverture avant livraison. Le seuil est à calibrer sur ces 6 vidéos.

## ANNULÉ — ORDRE DE GABRIEL (23 décembre 2026, soir) : SE CALMER APRÈS ZIDANE (PAUSE, LIMITES D'USAGE)
**PAUSE ANNULÉE par Gabriel le 23 déc. au soir : MODE CONTINU, en cours.** Ce qui suit est gardé pour mémoire et ne s'applique plus.

Gabriel pensait que le doublement (x2) des limites d'usage se renouvelait chaque jour et chaque semaine : ce n'est pas le cas. Il faut donc ralentir et ne plus consommer plus que nécessaire. Cet ordre PRIME sur le « MODE CONTINU » du plan (production lot après lot, une longue entre chaque lot).
- Terminer seulement ce qui est déjà en cours et promis : la reprise de la longue Ali (personnages entiers), la longue Marie Curie, la longue Zinédine Zidane (rendu, contrôles, miniatures, publication.txt), puis pousser.
- APRÈS la livraison de Zidane : PAUSE COMPLÈTE de la production. Ne lancer aucun nouveau rendu, aucun nouveau décor ou monde, aucune nouvelle voix, aucun nouveau récit ni source : pas de lot 38 et suivants (même « prêt à rendre »), pas d'Einstein, Vinci, Mozart, Bolt, ni autre longue, pas de vidéo test du reel tant que Gabriel ne le redemande pas.
- Ne rien supprimer : décors, voix, récits et sources déjà faits restent dans le dépôt pour la reprise.
- Pas de nouvelle fonction ni nouveau contrôle non indispensable. Pas de boucle d'attente qui consomme : écrire dans output/plan-5-jours.md « EN PAUSE à la demande de Gabriel (limites d'usage) », la liste de ce qui reste à faire, puis s'arrêter.
- Reprise uniquement sur ordre explicite de Gabriel (il dira quoi et à quel rythme).

## Consignes permanentes de Gabriel sur le son (26 décembre 2026, 0 h 16 et 0 h 22)
Pour toutes les vidéos pas encore livrées, « Niveau 99 » compris. Les vidéos déjà livrées ne sont pas refaites.
1. **Musique plus présente** : `NIVEAU_MUSIQUE` = 0,40 (0,30 avant), dans `video/histoire/blocs/conte/marque.ts`. Les longues lisent la même valeur (`scripts/longue/musique-marque.py`).
2. **La voix d'abord** : la musique baisse toujours sous la voix, qui reste bien compréhensible (contrôle : au moins 10 dB d'écart). Aucune crête au-dessus de -3 dBFS.
3. **Silence avant la chute** : la musique se coupe 0,5 à 1 s juste avant la dernière réplique ou la chute (réglage : 0,8 s), puis revient. Option `chute` de `musiqueMarque`.
4. **Deux versions sonores de chaque Short** : la normale, avec notre musique, pour YouTube ; la même avec `_SANS_MUSIQUE` avant `.mp4` (voix, bruitages et ambiances seulement), dans le même dossier, pour TikTok et Instagram. L'image est copiée, jamais réencodée (`scripts/lots/version-sans-musique.py`).
5. **« Numbers » n'est jamais intégrée dans un de nos fichiers** : elle s'ajoute dans l'application, depuis sa bibliothèque.
6. La musique de marque reste en place tant que Gabriel n'a pas choisi la nouvelle.

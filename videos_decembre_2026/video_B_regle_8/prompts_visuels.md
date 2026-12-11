# Direction visuelle — Règle n°8 de la ville : chaque regret devient un nuage qui te pleut dessus

Univers 100 % original en blocs 3D (Three.js via Remotion), construit par programmation : aucun générateur vidéo, aucune image ni modèle externe, aucun élément Roblox / FiveM / GTA, aucun logo ni marque.

## B — « Règle n°8 de la ville : chaque regret devient un nuage » (`regle-nuages`, monde `nuages`)
Identité visuelle : petite ville douce et pluvieuse, maisons à colombages pastel, pavés mouillés qui reflètent, réverbères, PARAPLUIES colorés partout ;
au-dessus de CHAQUE habitant flotte un petit nuage personnel (blocs gris arrondis) qui lui PLEUT dessus des objets miniatures. Palette : bleu-gris,
pastels (menthe, rose, jaune), puis or chaud au final. Aucun rapport visuel avec la ville labyrinthe du lot 19 ni avec la ville ensoleillée de Bakoutoubo.
Personnages : le narrateur (~19 ans, ciré jaune, capuche, cheveux châtains, visage très expressif) avec un ÉNORME nuage noir silencieux au-dessus de lui
(éclairs internes muets, il ne pleut jamais) ; le boulanger (tablier, toque) sous une pluie de pains brûlés ; la voisine (foulard) sous une pluie
d'enveloppes ; des enfants sous une pluie de bonbons emballés ; la vieille dame (S4, parapluie noir, petit chapeau) ; la MÈRE (~50 ans, cheveux mi-longs
grisonnants, gilet vert, douce) dans sa maison sur la colline.
Mécanique visuelle de la règle : la pluie de chaque nuage est faite d'OBJETS qui tombent et rebondissent (pas d'eau) ; les gens marchent sous des parapluies ;
quand le narrateur passe, les habitants changent de trottoir. S5 : son nuage s'étire au-dessus des toits en une longue TRAÎNÉE grise qu'il suit :
rues, PONT, COLLINE (trois lieux distincts). S6 : la traînée s'arrête au-dessus d'une maison isolée (jardin, barrière, lanterne) où tombe une pluie
continue de petits PAPIERS pliés. S7 : gros plans lisibles de papiers manuscrits « PARDON », « TU ME MANQUES », « JE REVIENS ». S8 : intérieur de la
maison : des CENTAINES de BOCAUX sur des étagères jusqu'au plafond, remplis de papiers, chacun avec une étiquette datée (« 14 MARS », « 2 JUIN »…) ; la mère,
à la fenêtre, déplie et lit un papier (souvenir/plan au présent). S9 : il frappe, elle ouvre, il dit « pardon, maman » ; le nuage ÉCLATE en lumière
(rayons dorés, fragments de nuage qui s'évaporent, ciel qui s'ouvre) ; ils s'enlacent.
Texte d'écran : S1 « RÈGLE N°8 » + « CHAQUE REGRET DEVIENT UN NUAGE » (accroche 0–3 s : des dizaines de petits nuages qui pleuvent des objets sur une rue,
et un nuage noir énorme qui entre dans le cadre) ; papiers de S7 ; étiquettes des bocaux ; fin : la question est affichée par le moteur.
`appel_abonne: true` : l'animation S'ABONNER du moteur démarre sur « Pas abonné ? La ville t'efface. Règle n°9, demain. » (≈ 70,5 s → 74,5 s) —
garder le bas-centre dégagé et un plan calme (la mère et le fils sur le seuil, ciel dégagé, au loin un panneau « RÈGLE N°9 »). Voir `conte/routes`.
Sons : pluie d'objets (petits chocs variés : pain, papier, bonbons), parapluies qui s'ouvrent, pas sur pavés mouillés, grondement sourd et muet du nuage noir
(très grave), vent, course, rivière sous le pont, porte en bois, bocaux qui tintent, éclat lumineux (carillon montant) en S9 ; « Numbers » discrète.
Émotion : le silence et l'orgueil après une dispute, l'amour d'une mère qui n'a jamais douté ; pas de mélodrame.

## Mode « cinéma » (obligatoire, lire `video/histoire/blocs/cinema.tsx` puis `conte/bakoutoubo/Decor.tsx` et `plans.ts`)
Vraies lumières (`SoleilCine` avec ombres, `AmbianceCine`, `EnvCine`, lampes ponctuelles), occlusion ambiante, bloom maîtrisé, légère profondeur
de champ et étalonnage par plan (`cine` dans les plans : `focus`, `flou`, `bloom`, `seuil`, `expo`, `chaud`, `vignette`…). Mettre `flou: 0` sur
les plans où un texte important est collé à la caméra. Chaque lieu a son éclairage motivé (lampes, écran, fenêtres, soleil). Les skills du dépôt
`.claude/skills/threejs-lighting`, `threejs-materials`, `threejs-postprocessing` et `remotion-markup` (3d.md, audio.md) s'appliquent.
Le rendu cinéma coûte ≈ 1,7 s par image : groupe tes instants de planche (une commande, plusieurs instants).

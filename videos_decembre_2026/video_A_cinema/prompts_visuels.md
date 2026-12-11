# Direction visuelle — Dans ce cinéma, l'écran garde un spectateur à chaque séance

Univers 100 % original en blocs 3D (Three.js via Remotion), construit par programmation : aucun générateur vidéo, aucune image ni modèle externe, aucun élément Roblox / FiveM / GTA, aucun logo ni marque.

## A — « Dans ce cinéma, l'écran garde un spectateur » (`cinema-ecran`, monde `projection`)
Identité visuelle : un vieux cinéma de quartier art déco, la nuit, beau et inquiétant — velours rouge sombre, dorures ternies, moquette à motifs,
appliques en éventail, enseigne lumineuse « CINÉMA L'ÉCLIPSE » (nom inventé), poussière dans le faisceau du projecteur. Palette : bordeaux, or vieilli,
bleu nuit, blanc froid de l'écran. Tous les espaces : hall d'entrée, GUICHET (billet « RANG F »), couloir aux affiches, salle (rangées de fauteuils
avec lettres de rang, « F » lisible), grand écran, CABINE du projectionniste (projecteur à bobines, hublot, registre).
Personnages : le narrateur (jeune homme ~20 ans, manteau gris-bleu, écharpe moutarde, très expressif) ; lui ENFANT à 7 ans (souvenir/flash-back,
même écharpe moutarde) ; son PÈRE (veste BLEUE bien reconnaissable, cheveux bruns, moustache) qui vieillit (cheveux gris à la fin) ; le projectionniste
(vieil homme, gilet, lunettes, cheveux blancs) ; la dame au parapluie ; l'ado ; quelques spectateurs inquiets.
Mécanique visuelle de la règle (compréhensible sans le son) : à la fin d'une séance, le FAISCEAU du projecteur s'arrête sur un spectateur ; il s'illumine
et se défait en particules qui remontent le faisceau jusqu'à l'écran ; son fauteuil reste vide (pop-corn qui tombe, siège qui se relève) ; il apparaît
dans le film. Le FILM à l'écran doit être un vrai décor 3D vu à travers l'écran (fenêtre ouverte sur une scène éclairée, couleurs désaturées/sépia),
pas une image plate : désert de western (la dame au parapluie au milieu des cow-boys), film de fusées (l'ado près d'une fusée), et en S8 un décor
de film où se tient le père âgé.
Textes d'écran : S1 accroche 0–3 s « L'ÉCRAN GARDE UN SPECTATEUR » (un fauteuil se vide déjà dans l'image) ; affiches du couloir avec titres inventés
(ex. « LE DERNIER SHÉRIF », « CAP SUR MARS », « LA VALSE DES OMBRES », « MINUIT À QUAI ») et, au fond de chaque affiche, l'homme en veste bleue qui
vieillit d'une affiche à l'autre ; S6 le registre lisible plein cadre : « SÉANCE DU 12 MARS — SPECTATEUR CHOISI : L'ENFANT DU RANG F », puis en S7 la
ligne manuscrite « REMPLACÉ PAR : SON PÈRE » ; S9 sous-titre de vieux film sur l'écran « VIS. » au moment du mot ; fin : la question est affichée par le moteur.
Scènes : S1 accroche ; S2 les disparus (western, film de fusées, fauteuils vides encore « chauds » : légère vapeur) et les spectateurs qui s'enfuient avant
le générique ; S3 le narrateur arrive devant le cinéma, flash-back : l'enfant et son père au guichet ; S4 le couloir des affiches (travelling lent) ;
S5 rang F, la lumière s'éteint, le faisceau glisse sur les visages et APPROCHE (tension, plans de plus en plus courts) ; S6 il court dans l'escalier jusqu'à
la cabine, le projectionniste ouvre le registre ; S7 révélation : flash-back doré du soir du 12 mars — le faisceau sur l'enfant, le père se lève, marche
vers la lumière et s'efface dans le faisceau à la place de son fils ; S8 retour en salle : sur l'écran le père aux cheveux gris le regarde ; le faisceau
revient vers le narrateur, le père lève la main et la lumière se détourne ; le père pose sa paume contre l'écran (l'image ondule, lumière), le narrateur
pose la sienne ; S9 « VIS. » ; il sort par le hall pendant que, derrière lui, le générique commence ; dernier plan : lui dans la rue, de face, apaisé.
Émotion sobre : pas de larmes à gros bouillons, pas d'horreur gore. `appel_abonne: false`.
Sons : bobine qui tourne (cliquetis du projecteur), ronronnement, pas sur moquette, fauteuils qui grincent/se relèvent, pop-corn qui tombe, aspiration
lumineuse (particules), murmures de salle, porte capitonnée, feuilles du registre, musique « Numbers » discrète (plus tendue en S5–S6, douce en S8–S9).

## Mode « cinéma » (obligatoire, lire `video/histoire/blocs/cinema.tsx` puis `conte/bakoutoubo/Decor.tsx` et `plans.ts`)
Vraies lumières (`SoleilCine` avec ombres, `AmbianceCine`, `EnvCine`, lampes ponctuelles), occlusion ambiante, bloom maîtrisé, légère profondeur
de champ et étalonnage par plan (`cine` dans les plans : `focus`, `flou`, `bloom`, `seuil`, `expo`, `chaud`, `vignette`…). Mettre `flou: 0` sur
les plans où un texte important est collé à la caméra. Chaque lieu a son éclairage motivé (lampes, écran, fenêtres, soleil). Les skills du dépôt
`.claude/skills/threejs-lighting`, `threejs-materials`, `threejs-postprocessing` et `remotion-markup` (3d.md, audio.md) s'appliquent.
Le rendu cinéma coûte ≈ 1,7 s par image : groupe tes instants de planche (une commande, plusieurs instants).

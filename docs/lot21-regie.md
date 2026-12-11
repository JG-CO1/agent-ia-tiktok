# Régie — lot 21 (vendredi 11 déc. 2026) : A cinéma · B règle n°8 · C le radar piéton

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits et les voix sont FAITS (ne pas les modifier) : `histoires/recits/<id>.json`, minutage réel `histoires/sorties/<id>/minutage.json`
(mots, scènes, répliques), mots indexés par scène : `npx tsx scripts/mots.ts <id>`. Chaque agent construit UN monde dans
`video/histoire/blocs/conte/<nom>/` et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Mondes de référence à lire d'abord |
|---|---|---|---|---|
| A | `cinema-ecran` | `projection` | 41 | `conte/bakoutoubo` (mode cinéma : lumières, ombres, réglages `cine` des plans ; contient aussi une salle de cinéma en S6), `conte/bibliotheque` (lot 19 A, récit émotionnel), `conte/hotel` |
| B | `regle-nuages` | `nuages` | 42 | `conte/bakoutoubo` (mode cinéma), `conte/routes` (lot 19 B : ville, appel d'abonnement), `conte/frontiere` |
| C | `humour-radar` | `radar` | 43 | `conte/bakoutoubo` (mode cinéma, humour, coups de zoom, sons), `conte/excuses` (lot 19 C : voix multiples, gag récurrent, texte d'écran, compteur), `conte/rococo` |

## Mode « cinéma » (obligatoire, lire `video/histoire/blocs/cinema.tsx` puis `conte/bakoutoubo/Decor.tsx` et `plans.ts`)
Vraies lumières (`SoleilCine` avec ombres, `AmbianceCine`, `EnvCine`, lampes ponctuelles), occlusion ambiante, bloom maîtrisé, légère profondeur
de champ et étalonnage par plan (`cine` dans les plans : `focus`, `flou`, `bloom`, `seuil`, `expo`, `chaud`, `vignette`…). Mettre `flou: 0` sur
les plans où un texte important est collé à la caméra. Chaque lieu a son éclairage motivé (lampes, écran, fenêtres, soleil). Les skills du dépôt
`.claude/skills/threejs-lighting`, `threejs-materials`, `threejs-postprocessing` et `remotion-markup` (3d.md, audio.md) s'appliquent.
Le rendu cinéma coûte ≈ 1,7 s par image : groupe tes instants de planche (une commande, plusieurs instants).

## Ce que chaque agent livre (mêmes fichiers que `conte/rococo/` ou `conte/bakoutoubo/`)
`monde.ts` (constantes, positions), `Decor.tsx` (export `Monde<Nom>`, `ciel<Nom>`), `objets.tsx`, `persos.tsx`, `poses.ts`,
`toile.ts` (textures canvas : visages, panneaux, pages, formulaires), `histoire.ts` (ce qui se passe à chaque instant, pur, sans DOM),
`plans.ts` (caméras calées sur les MOTS), `sons.ts` (musique « Numbers » + bruitages), `mise.ts` ; bruitages originaux :
`src/audio/synth-<nom>.ts` + `scripts/gen-sfx-<nom>.ts` → `video/public/sfx/<nom>/*.wav` et durées ajoutées (fusion, sans rien effacer)
dans `video/histoire/blocs/conte/numbers-durees.json` ; enregistrement dans `video/histoire/blocs/plans-registre.ts`,
`video/histoire/blocs/scenes.tsx` et `scripts/assembler-videos.ts` (`CIBLES` : `"<id>": { n, slug: "<id>", dossier: "<nom>" }`).
Ces trois fichiers et `numbers-durees.json` sont PARTAGÉS avec deux autres agents qui travaillent en même temps : n'y ajoute que TES
lignes, par petites modifications (Edit), relis le fichier juste avant, ne réordonne rien, ne supprime rien. Si `npx tsc --noEmit`
signale une erreur dans le dossier d'un AUTRE monde, ignore-la (travail en cours) ; seules tes erreurs comptent.

## Règles techniques (apprises sur les lots précédents) — à respecter strictement
- Lire `docs/CADRAGE-VIDEO.md` AVANT de placer les caméras : visages entiers entre 12 % et 62 % de la hauteur, pas de plan bas
  permanent, texte mesuré (≤ 86 % de la largeur, jamais coupé), rien d'important sous y = 1536, sous-titres du moteur à y = 1402.
- Temps = image : tout est fonction du temps de la vidéo (`T`), jamais d'horloge, de `useFrame`, de hasard non semé.
- Plans calés sur les MOTS : un plan démarre au mot [scène, mot] − 0,06 s ; plans < 0,7 s `continu`. Coupes fréquentes
  (un plan ≤ 4 s en général), alternance plans larges / moyens / gros plans / travellings ; jamais un personnage statique devant un fond fixe.
- Aucune surface coplanaire (décalage ≥ 0,3 u), panneaux ≥ 0,5 u des murs, jamais de caméra dans un mur ou derrière une face arrière.
- Avatars ≈ 3 u de haut (utiliser l'`Avatar` de `video/histoire/blocs/avatar.tsx`, visage en texture expressive comme `conte/rococo/persos.tsx`).
  Portées de caméra : duo 7–10 u, visage 4–6 u (champ vertical 30–40°).
- `histoire.ts` ne touche PAS au DOM (chargé par node pour les sons) ; ne pas importer `mise` dans du tsx.
- Texte d'écran 3D collé à la caméra : en 9:16 la largeur de l'écran à 1 u vaut `H × 9/16` ; un overlay dans un `<group position>` décalé
  se décale deux fois (compenser). Vérifier CHAQUE texte sur planche.
- Aucun logo, aucune marque, aucun élément reconnaissable de Roblox / FiveM / GTA ; pas d'image ni de son externes ; tout est procédural.
- Musique : « Numbers » (stems de `src/audio/synth-numbers.ts`, voir `conte/numbers.ts` et le `sons.ts` du monde de référence), ducking sous la voix ;
  pour C : TRÈS discrète sous les voix. Bruitages originaux synthétisés, crête ≤ −3 dBFS, les sons forts (klaxon, tampon) plafonnés à 0,3–0,5 de volume.
- Contrôle : `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts planche <id> <secondes|sNN|sNNpM> <nom>`
  (TOUJOURS sous `flock` : un seul rendu à la fois sur la machine, les deux autres agents l'utilisent aussi — sois patient, groupe tes instants en une
  commande), puis LIS les JPG `histoires/sorties/<id>/planche-*.jpg` et corrige ; après CHAQUE planche : `rm -rf /tmp/remotion-webpack-bundle-*`.
  `npx tsx scripts/histoire.ts plans <id>` liste les plans. Longueur totale = durée du minutage + `queue` du récit (ne pas la dépasser).
- Ne PAS lancer le rendu complet, ne PAS commiter ni pousser, ne PAS modifier les récits, les voix, les compteurs ni les autres mondes.
- Si le conteneur redémarre, reprends où tu en étais (les fichiers sont sur disque). Écris d'abord une version simple et complète de TOUS
  les fichiers (qui compile et se rend), puis améliore par planches : ne garde pas le câblage pour la fin.
- Rapport final court : fichiers, entrée assembleur, instants des événements clés, défauts corrigés, défauts restants, ce qui n'a pas été vérifié, et la liste HONNÊTE des skills `.claude/skills/*` que tu as réellement lus et appliqués.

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

## C — « LE RADAR PIÉTON : flashé à 14 km/h… en marchant 💀 » (`humour-radar`, monde `radar`)
Sketch comique, jamais triste. Identité visuelle : plein jour, ville urbaine stylisée aux couleurs vives : large TROTTOIR, route, passage piéton, arbres
cubiques, boutiques pastel (enseignes inventées : « PIZZA NONNA » → non, prendre un nom inventé sans marque : « PIZZERIA DU COIN »), banc, poubelles,
lampadaires, pigeons. Le RADAR PIÉTON : boîtier gris sur poteau, gros objectif, flash, afficheur LED qui montre la vitesse (« 14 km/h », « 2 km/h »,
« 0 km/h », « 22 km/h »), une fente qui CRACHE les contraventions, et un petit écran-visage pixel qui « parle » (bouche animée sur les répliques `radar`) ;
panneau rond de limitation inventé « PIÉTONS 10 ». VOITURE DE POLICE municipale cubique (blanche à bande bleue, gyrophare, texte « POLICE MUNICIPALE »,
aucune marque). Aucun élément Roblox/FiveM/GTA (ni interface, ni police de caractères, ni logo, ni radar de jeu).
Personnages : le POLICIER (uniforme bleu marine, casquette, moustache, carnet à souches, stylo, sifflet ; sérieux absolu, gestes administratifs) ;
le LIVREUR (blouson et casquette rouges, gros sac isotherme cubique sur le dos, boîte à pizza à la main ; expressions exagérées) ; passants et pigeons en gag de fond.
RUNNING GAG (cœur du sketch) : à chaque « Flash » → éclair blanc du radar + afficheur + le policier arrache un ticket et le COLLE sur le livreur (les tickets
s'accumulent sur lui : poitrine, dos, casquette, jusqu'à le couvrir) ; GROS PLAN lisible du ticket jaune : n°1 « EXCÈS DE VITESSE : 14 KM/H »,
n°2 « MARCHE SUSPECTE AU RALENTI », n°3 « DÉMARCHE NON HOMOLOGUÉE », n°4 « STATIONNEMENT GÊNANT », n°5 « REGARD INSISTANT ENVERS UN RADAR » ;
compteur « AMENDES : n » en haut de l'image qui s'incrémente. Évolution : 1) choc ; 2) marche au ralenti (mouvements très lents, afficheur « 2 km/h ») ;
3) petits pas de pingouin, des pigeons s'enfuient ; 4) immobile comme une statue, un pigeon se pose sur sa tête, afficheur « 0 km/h », le policier glisse
le ticket comme sous un essuie-glace (derrière l'oreille) ; 5) CRAQUAGE : très gros plan, rougeur, vapeur, il arrache les tickets, cri « STOP ! », et part
en courant. POURSUITE (S6) : travelling dynamique, sirène, il saute un banc, renverse une poubelle, la boîte à pizza vole, le policier siffle ; le radar
FLASHE le POLICIER : afficheur « 22 km/h », il freine net (dérapage sur les talons, poussière). S7 : le radar crache un ticket « AGENT MUNICIPAL :
EXCÈS DE VITESSE À PIED » ; le policier colle sur le radar sa contravention « DÉLATION DE COLLÈGUE » ; le radar flashe aussitôt et crache « COLLAGE
D'AFFICHE SUR RADAR » ; « Je vais demander ma mutation. Dans un bureau. Assis. » (silence comique, une feuille tombe). S8 : le livreur, couvert de tickets,
assis sur un banc au loin, mange la pizza et regarde la caméra pour la question finale.
Rythme : un gag visuel toutes les 5–10 s, coupes franches, petits coups de zoom sur les expressions (comme les « punch » de Bakoutoubo), réactions
exagérées. Texte d'écran : S1 titre « LE RADAR PIÉTON » (0–3 s) + afficheur « 14 km/h » ; tickets ; compteur.
Voix : `radar`, `policier`, `livreur` (bouches animées sur leurs répliques, voir `minutage.json` → `repliques[].qui`). Musique « Numbers » TRÈS discrète sous les voix.
Sons : bip du radar, FLASH (déclic + souffle électrique), impression du ticket (bzzt), arrachage de souche, collage (scotch), sifflet, sirène courte,
course, dérapage, poubelle renversée, pigeons, boîte à pizza qui tombe, « ding » comique de la mutation.

## Chronologies réelles (voix déjà générées)

### Chronologie réelle — `cinema-ecran` (durée voix 74.4 s, + queue 1.5 s)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 6.57 | Dans ce cinéma, à la fin de chaque séance, l'écran garde un spectateur. Son fauteuil se vide, et on le retrouve dans le film. |
| S2 Les disparus | 6.57 | 15.83 | La semaine dernière, une dame au parapluie est apparue dans un western. Un ado, dans un film de fusées. Leurs fauteuils étaient encore chauds. Depuis, personne ne reste jusqu'au générique. |
| S3 Mon père | 15.83 | 21.65 | Moi, je reviens pour mon père. Il a disparu ici quand j'avais sept ans. On m'a toujours dit qu'il était parti sans se retourner. |
| S4 Les affiches | 21.65 | 28.87 | Dans le couloir, les vieilles affiches. Au fond de chaque image, un homme en veste bleue. Toujours le même. Il vieillit d'affiche en affiche. |
| S5 La séance | 28.87 | 35.72 | Je m'assois rang F, la place que j'avais enfant. La lumière s'éteint. Le faisceau du projecteur glisse sur les visages. Il approche. |
| S6 La cabine | 35.72 | 43.43 | Je m'enfuis jusqu'à la cabine. Le projectionniste ouvre un vieux registre. Séance du douze mars. Spectateur choisi : l'enfant du rang F. |
| S7 La vérité | 43.43 | 54.76 | En dessous, une ligne : remplacé par son père. Ce soir-là, l'écran m'avait choisi. Papa s'est levé, il a marché vers la lumière, et il a pris ma place. Il n'est jamais parti. Il est resté pour que je grandisse. |
| S8 L'écran | 54.76 | 65.09 | Dans la salle, sur l'écran, mon père a les cheveux gris. Il me regarde. Le faisceau revient vers moi. Papa lève la main, et la lumière se détourne. Il pose sa paume contre l'image. Je pose la mienne. |
| S9 Le générique | 65.09 | 73.41 | Ses lèvres disent un seul mot : vis. Pour la première fois, je suis sorti avant le générique. Et toi, tu aurais pris la place de quelqu'un que tu aimes ? |

### Chronologie réelle — `regle-nuages` (durée voix 78.0 s, + queue 1.5 s)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 6.46 | Dans cette ville, chaque regret devient un petit nuage qui te suit partout et qui te pleut dessus. C'est la règle numéro huit. |
| S2 Les nuages | 6.46 | 16.39 | Le boulanger reçoit du pain brûlé sur la tête. Ma voisine, des lettres qu'elle n'a jamais envoyées. Les enfants, des bonbons volés. Ici, tout le monde marche sous un parapluie. |
| S3 Mon nuage | 16.39 | 25.20 | Moi, mon nuage ne pleut jamais. Il grossit. Depuis trois ans, il me suit, noir, énorme, silencieux. Les gens changent de trottoir quand je passe. |
| S4 L'avertissement | 25.20 | 30.91 | Une vieille dame m'arrête : « Un nuage qui ne pleut pas, petit, c'est qu'il pleut ailleurs. » Ailleurs ? Où ça ? |
| S5 La traînée | 30.91 | 39.39 | Je lève les yeux. Mon nuage s'étire au-dessus des toits, comme une longue traînée grise. Je la suis. Les rues, le pont, la colline. Je cours. |
| S6 La maison | 39.39 | 46.80 | Elle s'arrête au-dessus d'une maison. Celle de maman. Je ne lui parle plus depuis trois ans, depuis notre dispute. Dans son jardin, il pleut sans arrêt. |
| S7 La pluie | 46.80 | 54.09 | Il ne pleut pas de l'eau. Il pleut des petits papiers. Pardon. Tu me manques. Je reviens. Tous les mots que je n'ai jamais osé lui dire. |
| S8 Les bocaux | 54.09 | 64.17 | Et sur ses étagères, des centaines de bocaux. Elle les a tous ramassés, séchés, rangés. Avec une date. Elle n'a jamais cru que je l'avais oubliée. Chaque matin, elle lisait mes regrets. |
| S9 Le soleil | 64.17 | 77.04 | Je frappe. Elle ouvre. Je dis enfin : pardon, maman. Au-dessus de nous, le nuage éclate en soleil. Pas abonné ? La ville t'efface. Règle n°9, demain. Et toi, quel mot tomberait de ton nuage ? |

### Chronologie réelle — `humour-radar` (durée voix 84.8 s, + queue 1.3 s)

| scène | début | fin | qui | réplique |
|---|---|---|---|---|
| S1 Le flash | 0.22 | 2.05 | radar | Piéton en excès de vitesse. |
| S1 Le flash | 1.82 | 6.44 | policier | Halte ! Monsieur, mon radar vous a flashé à quatorze kilomètres-heure. Sur un trottoir. |
| S1 Le flash | 6.27 | 9.70 | livreur | Quoi ? Je livre une pizza, moi ! C'est une caméra cachée ? |
| S1 Le flash | 9.71 | 12.44 | policier | Non. C'est une contravention. Première amende. |
| S1 Le flash | 12.17 | 13.65 | livreur | Pour avoir marché ?! |
| S1 Le flash | 13.64 | 15.26 | policier | Pour avoir marché vite. |
| S2 Le ralenti | 15.66 | 19.58 | livreur | D'accord… je repars… tout… doucement… |
| S2 Le ralenti | 19.56 | 20.56 | radar | Flash. |
| S2 Le ralenti | 20.41 | 23.49 | policier | Marche suspecte au ralenti. Deuxième amende. |
| S2 Le ralenti | 23.28 | 25.05 | livreur | J'étais à deux à l'heure ! |
| S2 Le ralenti | 24.96 | 28.53 | policier | Justement. Vous bouchez le trottoir. Les escargots se plaignent. |
| S3 Les petits pas | 28.72 | 33.75 | livreur | Petits pas… petits pas… je suis un pingouin… je suis une plume… |
| S3 Les petits pas | 33.67 | 34.67 | radar | Flash. |
| S3 Les petits pas | 34.51 | 38.64 | policier | Démarche non homologuée. Troisième amende. Et vous faites peur aux pigeons. |
| S4 L'immobile | 38.69 | 42.55 | livreur | Bon. Je bouge plus. Je reste là. Comme une statue. |
| S4 L'immobile | 42.81 | 43.81 | radar | Flash. |
| S4 L'immobile | 43.65 | 46.66 | policier | Stationnement gênant sur trottoir. Quatrième amende. |
| S4 L'immobile | 46.36 | 49.03 | livreur | Je suis garé, moi ?! Je suis un piéton ! |
| S5 Le craquage | 49.12 | 52.28 | policier | Et une cinquième, pour regard insistant envers un radar. |
| S5 Le craquage | 52.12 | 57.99 | livreur | STOP ! J'en ai marre ! Je refuse de payer pour avoir des jambes ! Gardez vos papiers, moi je cours ! |
| S6 La poursuite | 57.99 | 60.45 | policier | Arrêtez-vous ! Au nom du code du trottoir ! |
| S6 La poursuite | 60.20 | 62.66 | livreur | Jamais ! Ma pizza refroidit ! |
| S6 La poursuite | 62.75 | 65.28 | radar | Excès de vitesse. Vingt-deux kilomètres-heure. |
| S6 La poursuite | 65.17 | 66.10 | policier | …Moi ? |
| S7 Le retournement | 66.02 | 69.18 | radar | Agent municipal. Excès de vitesse à pied. Amende. |
| S7 Le retournement | 69.08 | 73.14 | policier | Ah non. Toi, tu ne me flashes pas. Contravention pour délation de collègue. |
| S7 Le retournement | 73.02 | 75.48 | radar | Collage d'affiche sur radar. Amende. |
| S7 Le retournement | 75.56 | 79.06 | policier | …Je vais demander ma mutation. Dans un bureau. Assis. |
| S8 La pizza | 79.16 | 83.71 | livreur | Finalement, la pizza, je la mange ici. Et toi, tu aurais tenu combien d'amendes ? |

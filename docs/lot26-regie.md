# Régie — lot 26 (lundi 14 déc. 2026) : A le cimetière · B règle n°11 · C le permis de parler

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits sont FAITS (ne pas les modifier) :
- récits : `histoires/recits/<id>.json` ;
- minutage : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.

## ⚠️ MINUTAGE PROVISOIRE (important)
Le quota de la voix ElevenLabs du compte est épuisé jusqu'à ce soir (recharge ≈ 18 h UTC). Le minutage actuel est **ESTIMÉ** (voix muette,
`"provisoire": true` dans `minutage.json`) : les MOTS et leur découpage sont définitifs, mais leurs INSTANTS bougeront de ±10 % quand la vraie
voix sera générée. Donc :
- cale TOUS les plans, événements (`histoire.ts`) et sons (`sons.ts`) sur des repères **[scène, mot]** (indices), JAMAIS sur des secondes absolues
  écrites en dur. Les durées internes d'une action (ex. une chute de 0,6 s) peuvent rester en secondes ;
- la durée totale vient du minutage : ne l'écris pas en dur ;
- ne relance PAS la voix (pas d'appel ElevenLabs), ne modifie pas `minutage.json`.
Quand la vraie voix sera là, le chef de projet refera les planches ; tes plans doivent tenir sans retouche.

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Mondes de référence à lire d'abord |
|---|---|---|---|---|
| A | `cimetiere-cloches` | `cimetiere` | 52 | `conte/aeroport` (lot 25 A : cinéma, nuit, émotion), `conte/plage` (flash-back), `conte/poirville/plans.ts` (cadrage dézoomé : `large()`, `moyen()`) |
| B | `regle-plomb` | `plomb` | 53 | `conte/prenommere` (lot 25 B : ville, règle, appel d'abonnement en mode cinéma), `conte/fleurs`, `conte/poirville/plans.ts` |
| C | `humour-permis-parler` | `permisparler` | 54 | `conte/autoecole` (lot 25 C : humour plein jour, 2 voix, gag récurrent, habillage), `conte/commissariat` (policier, humour), `conte/poirville` |

## RÈGLE DE CADRAGE : DÉZOOMER (obligatoire, retour du propriétaire du 12/12/2026)
Lire la section « Règle de cadrage » de `histoires/style-montage-inspiration.md`. En résumé :
- **Caméra reculée** : on voit le décor entier (cimetière, rue, place) et le lieu se reconnaît sur chaque plan.
- **Majorité de plans larges et moyens** :
  - personnages EN PIED, de la tête aux pieds, avec environ 15 % d'air au-dessus de la tête et sous les pieds ;
  - jamais coupés aux genoux ni à la taille.
- **Gros plans** : au plus 1 plan sur 6, réservés à un gag ou à une émotion précise (un cri, des yeux qui comprennent, un écran de téléphone).
- **Sous-titres** : posés à y ≈ 1344 sur 1920 (≈ 70 % de la hauteur).
  - Visages entre y ≈ 450 et 1150.
  - Pieds à 65 % de la hauteur au plus. Au-delà de 72 %, ils passent derrière les sous-titres et le personnage paraît « coupé aux genoux ».
- **Repères** : `large()` et `moyen()` comme dans `conte/poirville/plans.ts` ; champ de 40 à 50°.
- **Rythme** : un nouveau plan toutes les 2 à 4 s (jamais plus de 4 s), coupes franches, alternance large / moyen / rare gros plan.
- **Mouvement** : jamais un diaporama. Les personnages MARCHENT, tournent la tête, conduisent, gesticulent et touchent les objets. Les figurants bougent aussi (respiration, tête, pas).

## Mode « cinéma » (obligatoire)
Lire `video/histoire/blocs/cinema.tsx`, puis `conte/bakoutoubo/Decor.tsx` et `plans.ts`.
- Vraies lumières : `SoleilCine` avec ombres, `AmbianceCine`, `EnvCine`, lampes ponctuelles. Chaque lieu a son éclairage motivé (néons, écrans, fenêtres, réverbères, soleil).
- Occlusion ambiante, bloom maîtrisé, légère profondeur de champ.
- Étalonnage par plan : `cine` dans les plans (`focus`, `flou`, `bloom`, `seuil`, `expo`, `chaud`, `vignette`…). Mettre `flou: 0` sur les plans où un texte important est collé à la caméra.
- Skills du dépôt qui s'appliquent : `.claude/skills/threejs-lighting`, `threejs-materials`, `threejs-postprocessing` et `remotion-markup` (3d.md, audio.md).
- Le rendu cinéma coûte ≈ 1,7 s par image : regroupe tes instants de planche dans une seule commande.

## Ce que chaque agent livre (mêmes fichiers que `conte/poirville/`)
- Dans le dossier du monde :
  - `monde.ts` (constantes, positions) ;
  - `Decor.tsx` (export `Monde<Nom>`, `ciel<Nom>`) ;
  - `objets.tsx`, `persos.tsx`, `poses.ts` ;
  - `toile.ts` (textures canvas : visages, panneaux, écrans) ;
  - `histoire.ts` (ce qui se passe à chaque instant ; pur, sans DOM) ;
  - `plans.ts` (caméras calées sur les MOTS) ;
  - `sons.ts` (musique « Numbers » + bruitages) ;
  - `mise.ts`.
- Bruitages originaux :
  - `src/audio/synth-<nom>.ts` + `scripts/gen-sfx-<nom>.ts` → `video/public/sfx/<nom>/*.wav` ;
  - durées ajoutées (fusion, sans rien effacer) dans `video/histoire/blocs/conte/numbers-durees.json`.
- Enregistrement dans `video/histoire/blocs/plans-registre.ts`, `video/histoire/blocs/scenes.tsx` et `scripts/assembler-videos.ts`
  (`CIBLES` : `"<id>": { n: "<n°>", slug: "<id>", dossier: "<nom>" }`).

Ces trois fichiers et `numbers-durees.json` sont PARTAGÉS avec deux autres agents qui travaillent en même temps :
- n'y ajoute que TES lignes, par petites modifications (Edit), après avoir relu le fichier juste avant ;
- ne réordonne rien, ne supprime rien ;
- si `npx tsc --noEmit -p .` signale une erreur dans le dossier d'un AUTRE monde, ignore-la (travail en cours) : seules tes erreurs comptent.

## Règles techniques (apprises sur les lots précédents) — à respecter strictement
- Lire `docs/CADRAGE-VIDEO.md` AVANT de placer les caméras.
  - Texte mesuré : ≤ 86 % de la largeur, jamais coupé.
  - Rien d'important sous y = 1536.
  - La règle de dézoom ci-dessus prime sur les anciennes portées de caméra.
- Temps = image : tout est fonction du temps de la vidéo (`T`). Jamais d'horloge, de `useFrame`, ni de hasard non semé.
- Plans calés sur les MOTS :
  - un plan démarre au mot [scène, mot] − 0,06 s ;
  - plans de moins de 0,7 s en `continu`.
- Géométrie :
  - aucune surface coplanaire (décalage ≥ 0,3 u) ;
  - panneaux à 0,5 u des murs au moins ;
  - jamais de caméra dans un mur ou derrière une face arrière.
  - Aucun aplat, poteau ou figurant ne doit boucher la caméra au premier plan.
- Personnages :
  - avatars d'environ 3 u de haut, faits avec l'`Avatar` de `video/histoire/blocs/avatar.tsx`, visage en texture expressive comme `conte/poirville/persos.tsx` ;
  - un personnage garde EXACTEMENT la même apparence d'un plan à l'autre (couleurs, coiffure, accessoires).
- `histoire.ts` ne touche PAS au DOM (il est chargé par node pour les sons). Ne pas importer `mise` dans du tsx.
- Texte d'écran 3D collé à la caméra :
  - en 9:16, la largeur de l'écran à 1 u vaut `H × 9/16` ;
  - un overlay placé dans un `<group position>` décalé se décale deux fois : compenser ;
  - vérifier CHAQUE texte sur planche.
- Contenu :
  - aucun logo, aucune marque (ni compagnie aérienne réelle, ni constructeur automobile), aucun élément reconnaissable de Roblox / FiveM / GTA, aucun HUD ni menu de jeu ;
  - pas d'image ni de son externes : tout est procédural.
- Musique « Numbers » :
  - stems de `src/audio/synth-numbers.ts` (voir `conte/numbers.ts` et le `sons.ts` du monde de référence), avec ducking sous la voix ;
  - jamais de silence complet : un coussin continu passe sous les respirations voulues.
- Bruitages originaux synthétisés : crête ≤ −3 dBFS ; les sons forts (klaxon, alarme, tampon, choc) plafonnés à 0,3–0,5 de volume.
- Contrôle (TOUJOURS sous `flock` : un seul rendu à la fois sur la machine, que les deux autres agents utilisent aussi) :
  - commande : `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts planche <id> <secondes|sNN|sNNpM> <nom>` ;
  - sois patient et regroupe tes instants dans une seule commande ;
  - LIS ensuite les JPG `histoires/sorties/<id>/planche-*.jpg` et corrige ;
  - après CHAQUE planche : `flock /tmp/rendu.lock rm -rf /tmp/remotion-webpack-bundle-*` ;
  - `npx tsx scripts/histoire.ts plans <id>` liste les plans.
  - Longueur totale = durée du minutage + `queue` du récit : ne pas la dépasser.
- Interdits :
  - ne PAS lancer le rendu complet ;
  - ne PAS commiter ni pousser ;
  - ne PAS modifier les récits, les voix, les compteurs ni les autres mondes.
- Méthode :
  - si le conteneur redémarre, reprends où tu en étais (les fichiers sont sur disque) ;
  - écris d'abord une version simple et complète de TOUS les fichiers, qui compile et se rend ;
  - améliore ensuite par planches : ne garde pas le câblage pour la fin.
  - Avant de finir, fais une planche de TOUS les plans (plusieurs commandes groupées si besoin) et vérifie la règle de dézoom sur chacun.
- Ne JAMAIS écrire « Studio Fantôme » nulle part (ni texte d'écran, ni panneau, ni commentaire visible).
- Rapport final court :
  - fichiers créés ;
  - entrée assembleur ;
  - instants des événements clés ;
  - nombre de plans et de gros plans ;
  - défauts corrigés, défauts restants, ce qui n'a pas été vérifié ;
  - la liste HONNÊTE des skills `.claude/skills/*` que tu as réellement lus et appliqués.


## A — « Dans ce cimetière, les morts peuvent refuser leur enterrement » (`cimetiere-cloches`, monde `cimetiere`)

Twist (ne jamais le dévoiler avant S6) : la mère du narrateur refuse son enterrement (sa cloche sonne, la terre se referme). La nuit, une
DEUXIÈME cloche lui répond : une tombe minuscule sans nom derrière la chapelle, datée du « 12 MARS », le jour de la naissance du narrateur.
Il avait un frère jumeau mort à la naissance. Quand il dit « j'ai un frère », les deux cloches se taisent et la terre accepte sa mère.
Émotion sobre et douce, jamais gore : pas de cadavre visible, pas de squelette, pas de zombie. Le cercueil reste fermé.

### Identité visuelle
Un vieux cimetière de village original, en low-poly, sur une colline : mélancolique mais BEAU, jamais horrifique.
- S1–S3 : fin d'après-midi gris-doré (ciel couvert, lumière rasante, feuillages d'automne roux) ;
- S4–S7 : NUIT bleue, brume basse au sol, lune, lampe torche du narrateur (cône de lumière réel), lanternes sur quelques tombes ;
- S8 : aube douce, rose et or, brume qui se lève.

Lieux à construire :
- l'ENTRÉE : grand portail en fer forgé entre deux piliers de pierre, arche « CIMETIÈRE DU VAL » (nom inventé), cyprès, mur d'enceinte ;
- les ALLÉES de gravier et les PIERRES TOMBALES variées (croix, stèles arrondies, petites chapelles familiales), herbes, feuilles mortes,
  arrosoirs, vases de fleurs, bancs ;
- la CHAPELLE de pierre au centre (vitrail rond coloré qui s'éclaire la nuit, porte en bois, petit clocher) ;
- le coin du FOSSOYEUR : cabane en bois, brouette, pelles, tas de terre ;
- au FOND, contre le vieux mur couvert de lierre, derrière la chapelle : la TOMBE MINUSCULE (stèle d'enfant, sans nom, une seule inscription
  « 12 MARS ») ;
- l'élément mystérieux propre à cette histoire : CHAQUE TOMBE A SA PETITE CLOCHE de bronze sur un petit arceau de fer forgé, reliée à la tombe
  par une chaînette. Quand un mort refuse, sa cloche se balance et sonne toute seule, avec une petite onde dorée visible.

### Mécanique visuelle du refus
La cloche sonne (balancement + onde dorée) → la TERRE de la fosse remonte d'un coup et se referme, en gros blocs de terre qui « remontent »
(animation inversée d'un pelletage), les fleurs du dessus sont projetées en l'air puis retombent. Le cercueil (bois clair, fermé, couronne
de fleurs) remonte à la surface et se repose à côté de la fosse.

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (~25 ans) : manteau noir long, écharpe gris clair, cheveux châtains en bataille ; la nuit, une lampe torche.
- **LE VIEUX FOSSOYEUR** (~70 ans) : salopette brune, chemise à carreaux verte, casquette de laine, grosse moustache blanche, pelle ;
  bienveillant, voûté.
- **La MÈRE** : on ne la voit que sur une PHOTO encadrée posée sur le cercueil (portrait dessiné en texture : femme souriante, cheveux
  bruns bouclés, foulard rouge) — et, au choix, comme silhouette lumineuse très douce, de dos, à l'aube en S8 (optionnel, sobre).
- **L'assemblée** de l'enterrement (S3) : 6 à 8 personnes en noir, parapluies fermés, qui reculent quand la terre remonte.
- **Habitants du cimetière** (S2) : une veuve qui attend, assise sur un banc, devant une tombe dont la cloche sonne ; un vieux monsieur
  qui arrose ; un chat noir qui passe (bonus).

### Scènes (instants : voir `npx tsx scripts/mots.ts cimetiere-cloches`)
- **S1, accroche 0–3 s.** Plan large impressionnant dès l'image 0 : le cimetière sur sa colline, des dizaines de petites cloches ;
  UNE cloche se met à sonner (onde dorée), puis la terre d'une fosse se referme toute seule. Panneau inventé lisible sur le portail :
  « ICI, LES MORTS PEUVENT REFUSER » (court, mesuré).
- **S2.** Travelling dans les allées : les cloches sur leurs arceaux, le fossoyeur qui explique en marchant (bouche qui bouge, geste vers les
  tombes) ; la veuve qui attend sur son banc près d'une tombe non refermée (« parfois une nuit, parfois un an » : un petit calendrier ou
  des bougies fondues).
- **S3, l'enterrement.** Plan large de l'assemblée, le cercueil descend avec des cordes. La cloche de la mère sonne. La TERRE remonte d'un coup,
  recrache les fleurs (gros effet, plan large). Les gens reculent.
- **S4.** « Trois fois » : montage rapide du fossoyeur qui creuse, la terre qui se referme, trois fois (le jour baisse à chaque fois).
  Puis la NUIT : le narrateur seul près de la tombe, lampe allumée ; une DEUXIÈME cloche sonne au loin (onde dorée au fond du cimetière,
  contre le mur).
- **S5.** Il suit le son avec sa lampe entre les tombes dans la brume (cône de lumière), contourne la chapelle (vitrail éclairé) ;
  découverte de la TOMBE MINUSCULE au pied du mur de lierre. Les deux cloches (celle de la mère au loin, celle-ci) sonnent EN ALTERNANCE,
  comme si elles se répondaient (plan large qui montre les deux).
- **S6, révélation.** Insert lisible de la pierre : « 12 MARS » (gros plan autorisé). Le fossoyeur est là, derrière lui, avec sa lanterne ;
  il baisse les yeux, enlève sa casquette ; plan moyen des deux.
- **S7.** Le narrateur, devant les deux tombes (cadre qui montre la petite tombe ET, plus loin, la tombe de sa mère), parle (« j'ai un frère »,
  bouche qui bouge). Les deux cloches s'arrêtent EN MÊME TEMPS (les ondes disparaissent, silence).
- **S8, aube.** La terre se referme doucement sur la tombe de la mère, d'elle-même, en douceur (pas violente). Le narrateur pose deux fleurs :
  une sur la tombe de sa mère, une sur la petite tombe. Plan large final du cimetière à l'aube, les cloches immobiles, la brume qui se lève.
  La question finale est affichée par le moteur. `appel_abonne: false`.

### Sons
- Vent dans les cyprès, feuilles mortes, gravier sous les pas, corbeaux lointains (S1–S3), grillons et chouette la nuit.
- Les CLOCHES : petit tintement de bronze clair (synthèse), la deuxième cloche un peu plus aiguë ; en S5 elles alternent.
- Terre qui remonte : grondement sourd + « flouff » de terre, fleurs qui retombent ; pelletage (S4).
- Lampe torche (clic), porte de chapelle qui grince.
- S7 : silence tendu sur coussin grave quand les cloches se taisent ; S8 : oiseaux du matin.

« Numbers » discrète : mélancolique, tendue en S4–S6, chaude et douce en S7–S8.

## B — « Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb » (`regle-plomb`, monde `plomb`)

Twist (ne pas le dévoiler avant S6) : dans cette ville, quand on est heureux, on s'envole ; tout le monde porte des chaussures de plomb.
La mère du narrateur porte les plus lourdes (semelles de fonte) et ne décolle jamais : il croit qu'elle n'est jamais heureuse. Quand il
enlève ses chaussures et s'envole sans pouvoir redescendre, elle délace ses semelles et monte plus vite et plus haut que tout le monde pour
le rattraper : elle était trop heureuse depuis sa naissance, et portait la fonte pour ne jamais s'envoler loin de lui.

### Identité visuelle
Une petite ville ORIGINALE, gaie et colorée, sans rapport avec les villes des lots précédents : maisons en couleurs pastel (menthe, corail,
jaune beurre, bleu ciel) aux toits ronds en tuiles, une grande PLACE avec une HORLOGE sur une tour, des lampadaires, des bancs en fer, des
fils électriques et des guirlandes entre les maisons, une boutique « CORDONNERIE — SEMELLES DE PLOMB » (enseigne inventée) avec des
chaussures grises en vitrine.
Palette : après-midi doré (S1–S3), crépuscule rose-violet pour la FÊTE (S4–S5, guirlandes d'ampoules, lanternes), puis la nuit étoilée
au-dessus des nuages (S6–S8).

### Mécanique visuelle de la règle (immédiatement compréhensible)
- Les chaussures de plomb : grosses chaussures GRIS MÉTAL, bien visibles, qui font « CLONK » à chaque pas ; les gens marchent lourdement.
- Quand quelqu'un rit ou sourit fort, il DÉCOLLE de quelques centimètres à quelques mètres, avec de petites étincelles dorées sous les
  pieds ; si quelqu'un a enlevé ses chaussures, il monte vite.
- S2 en exemples visuels : des enfants attachés à un banc par une corde pendant un anniversaire (ballons, gâteau) qui flottent comme des
  ballons ; des MARIÉS (robe blanche, costume) accrochés à un lampadaire par une corde, qui flottent au-dessus de la foule en riant ;
  un voisin qui éclate de rire et finit assis sur un toit, l'air surpris.
- Panneau inventé lisible : « RÈGLE N°11 : INTERDIT D'ENLEVER SES CHAUSSURES DE PLOMB ».

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (~12 ans) : sweat orange, short bleu, cheveux noirs bouclés, grosses chaussures de plomb grises ; S5–S8 : pieds nus
  (chaussettes rayées rouge et blanc).
- **SA MÈRE** (~40 ans) : robe vert sapin, gilet crème, cheveux auburn en chignon, et les chaussures les plus LOURDES de la ville :
  énormes sabots en FONTE noire, épais, avec des rivets, qui laissent des empreintes dans les pavés. Visage doux, souvent sourire retenu.
- **Les habitants** : mariés, enfants avec ballons, voisin moustachu en marcel, cordonnier, foule de la fête.

### Scènes (instants : voir `npx tsx scripts/mots.ts regle-plomb`)
- **S1, accroche 0–3 s.** Plan large de la place dès l'image 0 : des gens qui marchent lourdement, et UNE personne (un enfant qui rit)
  qui décolle et flotte jusqu'au premier étage avant que sa mère ne le rattrape par la cheville. Panneau « RÈGLE N°11 » lisible.
- **S2, marcher lourd.** Gros pieds gris qui font CLONK sur les pavés (plan au ras du sol, puis large). Anniversaire avec enfants attachés
  au banc ; mariés au lampadaire ; voisin qui rit et atterrit sur un toit (gag doux).
- **S3, la fonte.** La mère marche dans la rue avec ses sabots de fonte (empreintes dans les pavés). Insert des semelles (gros plan autorisé).
  Flash-back rapide de 2 anniversaires du narrateur (gâteau, bougies 7 et 10) : la mère reste collée au sol alors que les invités flottent.
- **S4, la fête.** Crépuscule, guirlandes, lanternes, musique : toute la ville flotte un peu (30 cm à 1 m) en dansant ; la mère, seule,
  reste au sol, au milieu, et regarde son fils. Le narrateur la regarde, triste (plan moyen).
- **S5, pieds nus.** Il délace ses chaussures et s'envole : plans larges qui le montrent monter au-dessus des toits, plus haut que
  l'HORLOGE de la tour, au milieu d'oiseaux ; il gesticule, ne peut plus redescendre ; la ville devient petite en dessous.
- **S6, elle s'envole.** En bas, la mère délace ses sabots de fonte (ils tombent lourdement). Elle décolle comme une fusée, avec une traînée
  d'étincelles dorées beaucoup plus forte que tout le monde, dépasse la foule, rejoint son fils et l'attrape dans ses bras juste sous les
  nuages (grand plan large, ciel violet et nuages roses).
- **S7.** Plan moyen des deux qui flottent enlacés ; elle sourit enfin vraiment (gros plan d'émotion autorisé), lui comprend.
- **S8.** Plan très large : la mère et le fils flottent ensemble au-dessus des toits ; en bas, toute la ville lève la tête.
- **S9, appel + question.** Pendant « Tu survivras à la règle n°12 ? Abonne-toi, rendez-vous demain. », l'ANIMATION D'ABONNEMENT du moteur
  joue (`appel_abonne: true`, voir `conte/prenommere`) : garder un plan calme, le bas-centre dégagé, et quelque part un panneau lisible
  « RÈGLE N°12 / DEMAIN ». Dernier plan large de la ville et des deux silhouettes dans le ciel pour la question finale.

### Sons
- CLONK métallique des pas (plus grave et plus fort pour la fonte de la mère), cloche de l'horloge, oiseaux, rires d'enfants (synthèse
  discrète), fanfare / accordéon léger de la fête (motif original simple), petit « fwip » d'envol avec scintillement, vent en altitude,
  sabots de fonte qui tombent (gros « BONG »), envol de la mère (souffle + scintillement fort).

« Numbers » discrète : légère et curieuse (S1–S3), un peu triste (S4), tendue (S5), lumineuse et ample (S6–S8).

## C — « Il faut un PERMIS POUR PARLER dans cette ville » (`humour-permis-parler`, monde `permisparler`)

### Ton et lieux
Sketch 100 % comique, jamais triste, en PLEIN JOUR, couleurs vives. Une seule grande RUE commerçante inventée « RUE DE LA PAROLE »
(et ses abords) :
- une BOULANGERIE (vitrine de baguettes, enseigne « BOULANGERIE »), un CAFÉ en terrasse, un fleuriste, un kiosque ;
- un passage piéton, des lampadaires, des arbres en pots, un banc (la mamie), des pigeons sur le trottoir ;
- un petit poste de police « POLICE DE LA PAROLE » (inventé, sans écusson réel) ;
- panneaux inventés : « ZONE DE PAROLE CONTRÔLÉE », « PERMIS DE PARLER OBLIGATOIRE » (lisibles, mesurés).

### Personnages (apparence identique d'un plan à l'autre)
- **LE POLICIER** (`policier`) : ~45 ans, uniforme bleu marine inventé (sans insigne réel), képi, grosse moustache noire, sourcils très
  expressifs, sifflet, gros CARNET À SOUCHES rouge et stylo. Trop sérieux : menton levé, doigt pointé, déchire les contraventions avec
  un geste sec. Il devient de plus en plus fou (yeux écarquillés, veine sur la tempe, il saute sur place, verbalise les arbres et les nuages).
- **LE COLLÈGUE** (`collegue`) : ~30 ans, même uniforme mais casquette, grand et maigre, lunettes, calme, gobelet de café ; à la fin, c'est
  LUI qui sort un carnet.
- **Le PASSANT** (`passant`) : jeune homme en sweat violet, écouteurs, très joyeux.
- **La MAMIE** (`mamie`) : cheveux blancs en chignon, gilet lavande, sac à main, lunettes ; elle tend la joue, puis reste bouche bée.
- **Le BOULANGER** (`boulanger`) : tablier blanc, toque, moustache, baguette à la main.
- **L'ENFANT** (`enfant`) : ~9 ans, casquette jaune, salopette verte ; il éternue, puis pose LA question qui fait craquer le policier.
- **Le PIGEON** gris (pas de voix, un « rou-rou » en bruitage) ; un **MIME** silencieux (marinière, visage blanc) pour « Silence non déclaré ».

### Contraventions VISIBLES (cœur du gag)
À chaque « Vous avez le permis pour dire ça ? » : plan moyen reconnaissable, le policier sort le carnet, écrit, DÉCHIRE et tend une
CONTRAVENTION (papier jaune-orange, texte lisible en gros : le montant « 150 € », « 300 € », « 500 € », « 800 € », « 900 € », « 1 000 € »,
« 2 000 € », « 3 000 € », « 4 000 € », et le motif court : « SALUTATION NON DÉCLARÉE », « QUESTION NON HOMOLOGUÉE », etc.). Les
contraventions restent COLLÉES sur les gens (sur le front de la mamie, sur la baguette, sur le pigeon, sur le mime…) : on les voit
s'accumuler. Le moteur affiche en plus en haut à droite le compteur « AMENDES : … € » (habillage déjà dans le récit).

### Progression (gag visuel toutes les 5 à 10 s)
- **S1 (0–3 s).** Plan large de la rue, le policier au milieu, bras croisés, devant le panneau « PERMIS DE PARLER OBLIGATOIRE » ; il
  pointe la caméra.
- **S2.** Le passant dit « Bonjour ! » en saluant de la main ; le policier surgit (zoom rapide), contravention 150 € collée sur le sweat.
- **S3.** La mamie « Ça va ? » → 300 € ; « Je ne sais pas… » → 500 € : la 2e contravention lui est collée sur le front, elle louche dessus.
- **S4.** Le boulanger tend une baguette → 800 € collée sur la baguette ; « Mais je vends du pain ! » → 900 €, la vitrine se couvre de papier.
- **S5.** L'enfant éternue « Atchoum ! » (gros éternuement, les feuilles d'un arbre tombent) → 1 000 €.
- **S6.** Le policier se calme : yeux fermés, respire, mains jointes (pose zen, petite musique douce)… un pigeon roucoule : il bondit,
  contravention collée sur le pigeon (2 000 €) qui s'envole avec. Puis le MIME, immobile et muet → « Silence non déclaré » 3 000 €.
- **S7.** Le collègue arrive avec deux cafés : « Chef, un café ? » → contravention sur le gobelet ; « Mais chef, c'est moi, votre
  collègue ! » → 4 000 € collée sur ses lunettes.
- **S8, craquage.** L'enfant, innocent, lui demande s'il a lui-même le permis. Le policier explose : il hurle dans toute la rue, distribue
  des contraventions partout en tournant sur lui-même : sur un ARBRE, un lampadaire, une voiture, et même il en lance vers les NUAGES
  (tempête de papiers jaunes, plan large).
- **S9, twist.** Le collègue arrive en courant avec un document officiel « PERMIS DE PARLER : SUPPRIMÉ » (gros tampon rouge, lisible).
  Le policier proteste… le collègue sort SON carnet et lui colle une contravention de 50 € sur le front (le policier s'immobilise, yeux qui
  louchent sur le papier).
- **S10, chute.** Le policier regarde la caméra et crie « MAIS QUI M'A DONNÉ CE CARNET ?! » (gros plan de gag autorisé). Le collègue,
  impassible, montre une affiche sur le mur : photo du policier souriant + « LOI DU PERMIS DE PARLER — PROPOSÉE PAR : LUI-MÊME — HIER ».
  Dernière réaction visuelle comique : le policier, bouche fermée, se colle lui-même une deuxième contravention… ou s'évanouit en arrière
  sur le banc, enseveli sous les contraventions qui retombent du ciel. L'enfant pose la question finale face caméra ; plan large final de
  la rue couverte de papiers jaunes.

### Musique et sons
« Numbers » plus rythmée mais TRÈS discrète sous les voix : tapis continu, jamais de silence complet.
Sons : sifflet, stylo qui gratte, papier déchiré (« ZRRIP ») et collé (« schlak ») à chaque contravention, « boing » de surprise,
éternuement + feuilles, roucoulement du pigeon, battements d'ailes, gong zen, tempête de papier, tampon « TCHAC », pas qui courent,
caisse enregistreuse « ka-ching » discrète sur les montants, petit « tadaa » ironique à la fin.

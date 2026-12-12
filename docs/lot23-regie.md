# Régie — lot 23 (samedi 12 déc. 2026) : A plage · B règle n°9 · C le commissariat des tickets

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits et les voix sont FAITS (ne pas les modifier) : `histoires/recits/<id>.json`, minutage réel `histoires/sorties/<id>/minutage.json`
(mots, scènes, répliques), mots indexés par scène : `npx tsx scripts/mots.ts <id>`. Chaque agent construit UN monde dans
`video/histoire/blocs/conte/<nom>/` et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Mondes de référence à lire d'abord |
|---|---|---|---|---|
| A | `plage-dos-mer` | `plage` | 44 | `conte/projection` (lot 21 A : mode cinéma, récit émotionnel), `conte/bakoutoubo` (mode cinéma, plein air ensoleillé), `conte/nuages` |
| B | `regle-fleurs` | `fleurs` | 45 | `conte/nuages` (lot 21 B : ville, règle, appel d'abonnement en mode cinéma), `conte/routes`, `conte/bakoutoubo` |
| C | `humour-commissariat` | `commissariat` | 46 | `conte/radar` (lot 21 C : humour, voix multiples, ticket en gros plan, compteur, sons), `conte/excuses` (guichet administratif, gag récurrent), `conte/bakoutoubo` |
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

- Ne JAMAIS écrire « Studio Fantôme » nulle part (ni texte d'écran, ni panneau, ni commentaire visible).

## A — « Dans ma ville, il est interdit de tourner le dos à la mer » (`plage-dos-mer`, monde `plage`)
Identité visuelle : une petite ville balnéaire au bord d'une grande plage, en fin d'après-midi qui glisse vers le COUCHER DE SOLEIL (S5–S8 : ciel orange
et rose, soleil bas sur l'horizon, reflets dorés sur l'eau). Éléments obligatoires : la MER (vagues animées, écume, ressac sur le sable mouillé qui
reflète), le SABLE, une rangée de CABANES de plage rayées (bleu/blanc, rouge/blanc…) dont les fenêtres ne donnent QUE côté mer, des ROCHERS noirs
au bout de la plage, une PROMENADE en bois/béton avec réverbères et un kiosque à glaces, et DERRIÈRE la ville une DUNE avec herbes, en haut de laquelle
se trouve une vieille cabane isolée (une fenêtre, une lampe). Palette : bleu océan, sable chaud, rayures pastel, puis or et corail au couchant.
Aucun rapport visuel avec les villes des lots précédents.
Mécanique visuelle de la règle (compréhensible sans le son) : TOUS les habitants sont tournés vers la mer, en permanence : le marchand de glaces sert à
reculons (dos au client, cornet tendu par-dessus l'épaule), les gens RENTRENT CHEZ EUX EN MARCHANT À RECULONS (petit rétroviseur au poignet), les
cabanes n'ont de fenêtres que face aux vagues ; un panneau inventé sur la promenade : pictogramme d'un bonhomme de dos barré + « NE TOURNEZ JAMAIS
LE DOS À LA MER ».
Personnages : le NARRATEUR (garçon ~12 ans, t-shirt jaune, short bleu, cheveux bruns en bataille, visage très expressif) ; la MÈRE (~40 ans, robe
bleu marine, gilet blanc, cheveux attachés, regard fixé sur l'horizon, assise sur les rochers noirs) ; le PÈRE (pêcheur, ~45 ans : en flash-back
S3 jeune, pull marin rayé, bonnet rouge, sur un petit bateau de pêche ; en S6–S8 plus vieux, BARBE BLANCHE, même bonnet rouge délavé, lampe-tempête
à la main) ; le marchand de glaces (tablier rose) ; habitants divers (enfants, couple, vieille dame) tous tournés vers la mer.
Indice préparé (essentiel au twist) : en S4, gros plan du REFLET dans l'eau où l'on voit une petite LUMIÈRE chaude qui s'allume derrière la ville
(sur la dune) ; elle doit être visible et intrigante, mais on ne voit jamais la dune avant S5–S6.
Scènes : S1 accroche 0–3 s : texte « INTERDIT DE TOURNER LE DOS À LA MER » + toute une plage de gens alignés face aux vagues, immobiles, un seul
enfant (le narrateur) qui jette un regard par-dessus l'épaule ; S2 démonstration (marchand à reculons, gens qui marchent en arrière avec rétroviseur,
cabanes, panneau) ; S3 le narrateur en colère contre la mer, flash-back : le bateau du père qui part vers une tempête (ciel sombre, vagues hautes), puis
la mère sur les rochers fixant l'horizon ; S4 le reflet et la petite lumière ; S5 sur la promenade, il SE RETOURNE (mouvement lent, plans de plus en
plus courts), les gens HURLENT (bouches grandes ouvertes, mains sur les joues), les VAGUES S'ARRÊTENT NET, figées en l'air (écume suspendue, silence) ;
S6 contrechamp : pour la première fois on voit la DUNE, la vieille cabane, la fenêtre, la lampe, un homme qui la tient ; S7 gros plan du père (barbe
blanche), flash-back : la nuit de la tempête, il remonte à pied par la dune, de dos à la mer, puis les soirs qui passent où il allume sa lampe ;
S8 le narrateur crie vers les rochers, la mère SE RETOURNE (premier contrechamp vers la ville), regard vers la dune, la famille se retrouve (le père
descend la dune, le narrateur court vers lui) ; derrière eux, les vagues RETOMBENT doucement ; d'autres habitants se retournent un à un ; dernier plan
large au couchant, la famille au milieu de la plage. Fin : la question est affichée par le moteur.
Émotion sobre, pas de mort à l'écran, pas de mélodrame. `appel_abonne: false`.
Sons : ressac et vagues (synthèse de bruit filtré), mouettes stylisées, vent léger, cris de la foule (S5), « coupure » des vagues (aspiration puis silence
tendu), grincement de la cabane, flamme de la lampe, tempête (flash-back), pas dans le sable, vague qui retombe douce (S8) ; « Numbers » discrète,
tendue en S5, douce en S7–S8.

## B — « Règle n°9 de la ville : chaque mensonge fait pousser une fleur sur ta tête » (`regle-fleurs`, monde `fleurs`)
Identité visuelle : une petite ville de printemps, jolie et légèrement étrange : rues en pente pavées, façades crème et terre cuite, volets verts,
balcons, une ÉCOLE avec une GRILLE en fer et une cour, la petite maison du narrateur (cuisine, chambre). Palette : vert tendre, crème, terre cuite,
et les FLEURS en touches vives (rouge, jaune, violet, blanc). Aucun rapport visuel avec la ville pluvieuse des nuages ni avec la ville labyrinthe.
Mécanique visuelle de la règle : quand quelqu'un ment, une FLEUR POUSSE sur sa tête en quelques images (tige qui sort, bouton qui s'ouvre, petit
« pop » + quelques pétales). Les habitants vivent avec : le DENTISTE (blouse blanche) avec une TULIPE rouge qui pousse quand il dit « ça ne fera pas mal »
(patient terrifié dans le fauteuil) ; les ÉLÈVES avec des PÂQUERETTES qui poussent sur leur tête quand ils rendent leur cahier ; le MAIRE (écharpe DORÉE inventée,
sans couleurs nationales) qui porte une HAIE entière taillée sur la tête ; personne n'a besoin de détecteur de mensonges.
Personnages : le NARRATEUR (garçon ~11 ans, sweat vert, crâne lisse : cheveux très courts, aucune fleur ; visage expressif) ; la MÈRE (~38 ans,
blouse de travail grise et tablier, visage fatigué mais doux, cache sa tête sous un IMMENSE CHAPEAU de paille à large bord) ; le dentiste, le maire,
des élèves moqueurs, des parents à la grille.
Indices préparés : S3 la mère se lève avant lui, ses MAINS ont de la terre (gros plan sur ses mains / un petit pot de terre sur la table).
Scènes : S1 accroche 0–3 s : « RÈGLE N°9 » + « CHAQUE MENSONGE FAIT POUSSER UNE FLEUR » et une fleur qui POUSSE en gros plan sur la tête de quelqu'un
au moment de « pop » ; S2 démonstration (dentiste/tulipe, élèves/pâquerettes, maire/haie) ; S3 le narrateur crâne lisse, la mère au chapeau, ses mains,
les élèves qui la pointent du doigt (« la jardinière ») ; S4 devant la grille de l'école, il ARRACHE le chapeau : toute l'école RECULE ; révélation :
sur la tête de la mère, un JARDIN entier (des centaines de fleurs, très beau, coloré) ; S5 gros plans lisibles de petites ÉTIQUETTES en carton sur les
tiges : « J'AI DÉJÀ MANGÉ », « JE NE SUIS PAS FATIGUÉE », « TON PÈRE RENTRE BIENTÔT », « TOUT VA BIEN, MON CŒUR » (une par plan, calées sur les mots) ;
S6 nuit bleutée, chambre du narrateur, réveil « 6:00 », la porte grince, la mère entre sur la pointe des pieds avec des CISEAUX DE JARDIN, se penche sur
l'oreiller ; S7 elle COUPE des petites fleurs sur la tête du narrateur endormi (il fait semblant de dormir, un œil entrouvert) ; puis dans la chambre
de la mère, un VASE qui DÉBORDE de petites fleurs ; S8 étiquettes de SES fleurs à lui dans le vase : « J'AI PAS PEUR », « JE L'AI PAS FAIT EXPRÈS »,
« PAPA ME MANQUE PAS » ; la mère et le fils, puis la mère remet son chapeau, il lui prend la main ; plan calme final.
`appel_abonne: true` : l'animation S'ABONNER du moteur démarre sur « Abonne-toi, sinon la ville t'oubliera. Règle n°10, demain. » (≈ 68,5 s → 72,5 s) —
garder le bas-centre dégagé et un plan calme (mère et fils dans la rue au matin, au loin un panneau « RÈGLE N°10 »). Voir `conte/nuages` et `conte/routes`.
Sons : « pop » de fleur qui pousse (petit pizzicato + froissement), fraise du dentiste (courte, comique), cour d'école, rires moqueurs, chapeau arraché
(froissement), « wouah » de foule qui recule, tic-tac du réveil, porte qui grince, pas feutrés, CLIC des ciseaux, eau du vase ; « Numbers » discrète.
Émotion : la honte d'un enfant, l'amour silencieux d'une mère qui ment pour le protéger ; pas de mélodrame.

## C — « LE COMMISSARIAT DES TICKETS » (`humour-commissariat`, monde `commissariat`)
Sketch comique, jamais triste, aucune mort. Identité visuelle : plein jour, un commissariat de quartier stylisé qui fonctionne comme une administration :
salle d'attente avec rangées de chaises en plastique orange, plantes vertes en pot, fontaine à eau, néons, affiches inventées (« UN TICKET, UN SOURIRE »,
« MERCI DE VOTRE PATIENCE »), GUICHET d'accueil derrière une vitre avec hygiaphone, tampons et piles de formulaires, un grand ÉCRAN D'APPEL rouge
qui affiche « N° 87 », et LA MACHINE À TICKETS (borne grise/bleue sur pied, gros bouton, fente qui crache le ticket, petit écran-visage pixel qui
« parle » sur les répliques `machine`). Façade extérieure (S1, très court) : bâtiment avec texte « COMMISSARIAT » (inventé, sans marque) et une voiture
de police cubique blanche à bande bleue. Aucun élément Roblox/FiveM/GTA (ni interface, ni police, ni logo).
Personnages : l'INSPECTEUR MARTIN (`policier` : costume gris, cravate dénouée, insigne, très sérieux puis de plus en plus rouge, veine qui gonfle,
vapeur aux oreilles en S5) ; l'AGENTE D'ACCUEIL (`accueil` : chignon, lunettes, cardigan beige, visage IMPASSIBLE, ne lève presque jamais les yeux,
tampon à la main) ; le BRAQUEUR (`braqueur` : cagoule rayée relevée sur le front, pull rayé noir et blanc, sac marqué « $ » (inventé), très POLI, assis
bien droit, livre à la main) ; le PAPY (`papy` : barbe très longue jusqu'aux genoux, toiles d'araignée sur son chapeau, ticket jauni) ; figurants qui
attendent (une dame avec un chat, un homme endormi).
RUNNING GAG (cœur du sketch) : à chaque réplique `machine`, gros plan de la machine : la fente CRACHE un ticket, puis GROS PLAN LISIBLE du ticket avec
le numéro et l'attente absurde, qui évolue : « N° 87 — ATTENTE : 3 H » ; « POLICE N° 1 — ATTENTE : UN MARDI » ; « N° 88 — ATTENTE : 2 JOURS » ;
« STYLO — ATTENTE : UNE RENTRÉE SCOLAIRE » ; « N° 1 — ATTENTE : UNE ÉCLIPSE TOTALE » ; « N° 1000 — ATTENTE : JUSQU'À LA RETRAITE » ;
« INSPECTEUR MARTIN — REÇU PAR VOUS-MÊME DANS 6 H ». L'écran d'appel rouge, lui, reste bloqué sur « N° 2 » (gag de fond).
Progression : S1 accroche 0–3 s : l'inspecteur entre en trombe (porte battante, papiers qui volent) en criant, titre « LE COMMISSARIAT DES TICKETS » ;
S1 il doit prendre un ticket pour ses propres renforts ; S2 le braqueur entre calmement, sac à la main, salue, prend un ticket, s'assoit et ouvre un livre ;
S3 l'inspecteur pointe le braqueur, l'agente lui tend un formulaire « B-12 » (épais, en trois exemplaires), gag du stylo noir ; S4 il essaie de passer devant :
le papy à la barbe interminable proteste, « RESQUILLE DÉTECTÉE » (gyrophare de la machine), retour au ticket n°1 ; S5 CRAQUAGE : très gros plan rouge,
vapeur, il renverse des chaises, une plante vole, il glisse sur l'eau de la fontaine (CHUTE ragdoll exagérée, il rebondit sur les chaises), la machine
crache une longue guirlande de tickets ; l'agente, impassible : « vous froissez la file d'attente » ; S6 dans la salle saccagée, le braqueur est
TOUJOURS ASSIS, ticket à la main, et lève poliment le doigt : il veut porter plainte contre lui-même ; l'agente tamponne ; l'inspecteur réalise que c'est
lui ; il doit prendre un ticket ; S7 l'inspecteur s'assoit à côté du braqueur, tous deux leur ticket à la main, sous l'écran « N° 2 » ; le braqueur regarde
la caméra pour la question finale.
Rythme : un gag visuel toutes les 5–10 s, coupes franches, petits coups de zoom sur les expressions (« punch » comme Bakoutoubo), réactions exagérées,
un compteur en haut de l'image « TICKETS : n » qui s'incrémente à chaque ticket. Voix : `policier`, `accueil`, `braqueur`, `machine`, `papy` (bouches
animées sur leurs répliques, voir `minutage.json` → `repliques[].qui`). Musique « Numbers » TRÈS discrète sous les voix, en tapis continu (pas de
silences complets, leçon du lot 21).
Sons : « ding-dong » d'appel, bip du bouton, IMPRESSION du ticket (bzzt mécanique), arrachage du ticket, tampon, porte battante, papiers qui volent,
chaises renversées, plante qui tombe, glissade + chute (boing comique), sirène courte de la machine (« resquille »), notification « pling », bruit de
fontaine, guirlande de tickets.

## Chronologies réelles (voix déjà générées)

### Chronologie réelle — `plage-dos-mer` (durée voix 73.2 s, + queue 1.5 s)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 4.61 | Dans ma ville, il est interdit de tourner le dos à la mer. Jamais. Même pas une seconde. |
| S2 Les habitants | 4.61 | 15.02 | Ici, les cabanes n'ont des fenêtres que côté vagues. Le marchand de glaces sert à reculons. On rentre chez soi en marchant en arrière. Parce que, dit la règle, la mer oublie ceux qui lui tournent le dos. |
| S3 Papa | 15.02 | 23.35 | Moi, la mer, je la déteste. Il y a sept ans, elle a pris le bateau de papa. Depuis, chaque soir, maman fixe l'horizon depuis les rochers noirs. |
| S4 La lumière | 23.35 | 30.91 | Moi, je regarde l'eau. Chaque soir, dans le reflet, une petite lumière s'allume derrière nous, sur la dune. Je n'ai jamais eu le droit de vérifier. |
| S5 Le geste | 30.91 | 39.20 | Ce soir, je craque. Sur la promenade, devant tout le monde, je me retourne. Dos à la mer. Les gens hurlent. Les vagues s'arrêtent net, suspendues dans l'air. |
| S6 La dune | 39.20 | 46.57 | Et pour la première fois, je vois ce qu'il y a derrière nous. La dune. Une vieille cabane. À sa fenêtre, une lampe. Et un homme qui la tient. |
| S7 Le retour | 46.57 | 58.76 | Papa. Plus vieux, la barbe blanche. La nuit de la tempête, il est rentré à pied, par la dune. Mais il avait tourné le dos à la mer : il n'avait plus le droit de redescendre. Alors chaque soir, il allumait sa lampe, en attendant que quelqu'un se retourne. |
| S8 Maman | 58.76 | 72.22 | Je crie : maman, retourne-toi ! Pour la première fois en sept ans, maman tourne le dos à la mer. Derrière nous, les vagues retombent, toutes douces. La mer ne nous a pas oubliés. Elle attendait qu'on regarde ailleurs. Et toi, pour qui tu te retournerais ? |

### Chronologie réelle — `regle-fleurs` (durée voix 76.3 s, + queue 1.5 s)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 6.54 | Règle n°9 de la ville : chaque mensonge fait pousser une fleur sur ta tête. Une seule petite phrase, et pop. |
| S2 Les habitants | 6.54 | 16.20 | Le dentiste a une tulipe : ça ne fera pas mal. Les élèves ont des pâquerettes : j'ai fait mes devoirs. Et le maire porte une haie entière. Ici, personne n'a besoin de détecteur de mensonges. |
| S3 Ma mère | 16.20 | 27.13 | Moi, mon crâne est tout lisse. Je n'ai jamais menti. Ma mère, elle, cache sa tête sous un immense chapeau. Chaque matin, elle se lève avant moi, les mains qui sentent la terre. À l'école, on l'appelle la jardinière. |
| S4 Le chapeau | 27.13 | 35.02 | J'ai honte. Ce matin, devant la grille, je lui arrache son chapeau. Toute l'école recule. Sur sa tête, il y a un jardin. Des centaines de fleurs. |
| S5 Les étiquettes | 35.02 | 43.87 | Et sur chaque tige, une petite étiquette. J'ai déjà mangé. Je ne suis pas fatiguée. Ton père rentre bientôt. Tout va bien, mon cœur. Tous ses mensonges. Tous pour moi. |
| S6 La nuit | 43.87 | 52.20 | Ce soir-là, je n'arrive pas à dormir. À six heures, ma porte grince. Maman entre sur la pointe des pieds, avec des ciseaux de jardin. Elle se penche sur mon oreiller. |
| S7 Les ciseaux | 52.20 | 62.72 | Et elle coupe. Une fleur. Deux. Trois. Mes mensonges. Depuis toujours, elle les coupe pendant que je dors, pour que personne ne se moque de moi. Dans sa chambre, il y a un vase. Il déborde. |
| S8 Le vase | 62.72 | 75.33 | Je n'ai pas peur. Je ne l'ai pas fait exprès. Papa ne me manque pas. Elle a gardé tous les miens. Elle a porté tous les siens. Abonne-toi, sinon la ville t'oubliera. Règle n°10, demain. Et toi, combien de fleurs pousseraient sur ta tête ? |

### Chronologie réelle — `humour-commissariat` (durée voix 77.3 s, + queue 1.3 s)

| scène | début | fin | qui | réplique |
|---|---|---|---|---|
| S1 L'urgence | 0.17 | 3.05 | policier | Vite ! Il me faut des renforts, il y a un braquage en face ! |
| S1 L'urgence | 2.91 | 4.12 | accueil | Prenez un ticket. |
| S1 L'urgence | 4.10 | 7.19 | machine | Ticket quatre-vingt-sept. Attente : trois heures. |
| S1 L'urgence | 6.92 | 9.38 | policier | Trois heures ?! Mais je suis la police ! |
| S1 L'urgence | 9.26 | 11.16 | accueil | Alors prenez un ticket police. |
| S1 L'urgence | 11.08 | 14.37 | machine | Ticket police numéro un. Attente : un mardi. |
| S2 Le braqueur | 14.51 | 17.39 | braqueur | Bonjour, excusez-moi. C'est pour un braquage. |
| S2 Le braqueur | 17.13 | 18.34 | accueil | Prenez un ticket. |
| S2 Le braqueur | 18.25 | 21.41 | machine | Ticket quatre-vingt-huit. Attente : deux jours. |
| S2 Le braqueur | 21.16 | 23.34 | braqueur | Très bien. J'ai apporté un livre. |
| S3 Le formulaire | 23.20 | 25.59 | policier | Mais c'est lui, le braqueur ! Arrêtez-le ! |
| S3 Le formulaire | 25.38 | 29.58 | accueil | Une arrestation ? Formulaire B-12, en trois exemplaires. Au stylo bleu. |
| S3 Le formulaire | 29.54 | 31.02 | policier | J'ai un stylo noir ! |
| S3 Le formulaire | 30.99 | 32.90 | accueil | Alors prenez un ticket stylo. |
| S3 Le formulaire | 32.88 | 35.90 | machine | Ticket stylo. Attente : une rentrée scolaire. |
| S4 La file | 35.71 | 37.75 | policier | Je passe devant, c'est une urgence ! |
| S4 La file | 37.56 | 40.64 | papy | Hé, doucement ! Moi, j'attends depuis l'an deux mille ! |
| S4 La file | 40.37 | 43.24 | accueil | Resquille détectée. Retour au ticket numéro un. |
| S4 La file | 43.23 | 46.38 | machine | Ticket un. Attente : une éclipse totale. |
| S5 Le craquage | 46.33 | 48.65 | policier | Ça suffit ! J'en ai marre de vos tickets ! |
| S5 Le craquage | 49.21 | 53.55 | machine | Usager agité. Ticket mille. Attente : jusqu'à la retraite. |
| S5 Le craquage | 53.26 | 55.44 | accueil | Monsieur, vous froissez la file d'attente. |
| S6 La plainte | 55.92 | 58.73 | braqueur | Pardon, monsieur l'agent. Je voudrais porter plainte. |
| S6 La plainte | 58.50 | 59.57 | policier | Contre qui ?! |
| S6 La plainte | 59.52 | 63.44 | braqueur | Contre moi. J'ai braqué une banque ce matin. Ça m'a beaucoup choqué. |
| S6 La plainte | 63.15 | 66.17 | accueil | Plainte contre soi-même : bureau de l'inspecteur Martin. |
| S6 La plainte | 66.13 | 68.17 | policier | Mais c'est moi, l'inspecteur Martin ! |
| S6 La plainte | 68.03 | 69.52 | accueil | Alors prenez un ticket. |
| S6 La plainte | 69.48 | 73.19 | machine | Ticket inspecteur Martin. Vous serez reçu par vous-même dans six heures. |
| S7 L'attente | 73.21 | 76.22 | braqueur | On a le temps. Et toi, tu aurais tenu combien de tickets ? |

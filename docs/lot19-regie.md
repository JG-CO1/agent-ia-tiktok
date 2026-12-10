# Régie — lot 19 (jeudi 10 déc. 2026) : A bibliothèque · B règle n°7 · C contrôle des excuses

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s. Les récits et les voix sont FAITS (ne pas les modifier) :
`histoires/recits/<id>.json`, minutage réel `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques),
mots indexés par scène : `npx tsx scripts/mots.ts <id>`. Chaque agent construit UN monde dans
`video/histoire/blocs/conte/<nom>/` et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Mondes de référence à lire d'abord |
|---|---|---|---|---|
| A | `bibliotheque-mots` | `bibliotheque` | 36 | `conte/immeuble` (lot 17 A), `conte/hotel`, `conte/photo` |
| B | `regle-route` | `routes` | 37 | `conte/frontiere` (lot 17 B, avec appel d'abonnement), `conte/toise`, `conte/rococo` (ville) |
| C | `humour-excuses` | `excuses` | 38 | `conte/rococo` (lot 18 : voix multiples, onomatopées, texte d'écran, sons), `conte/inventeur`, `conte/jereviens` |

## Ce que chaque agent livre (mêmes fichiers que `conte/rococo/`)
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
- Rapport final court : fichiers, entrée assembleur, instants des événements clés, défauts corrigés, défauts restants, ce qui n'a pas été vérifié.

## A — « Dans cette bibliothèque, chaque livre te vole un mot » (`bibliotheque-mots`, monde `bibliotheque`)
Identité visuelle : grande bibliothèque ancienne, haute et profonde, intime et mystérieuse — bois sombre, laiton, lampes vertes de lecture,
rayons de lumière dorée tombant de hautes fenêtres, poussière en suspension, étagères jusqu'au plafond, échelles roulantes, galerie, tapis rouge sombre,
tables de lecture. Palette : ambre, vert bouteille, brun, or. PAS une boutique, PAS un bureau de poste, PAS une école.
Personnages : le narrateur (garçon ~12 ans, pull moutarde, sac en bandoulière, visage très expressif), la bibliothécaire (âgée, chignon, lunettes rondes,
gilet vert, douce et grave, lanterne ou chariot de livres), 4–6 lecteurs silencieux (mains dans les poches, regards inquiets vers les étagères),
la mère (seulement en souvenir doré/silhouette lumineuse : au chevet d'un petit lit, un livre ouvert).
Mécanique visuelle de la règle (doit se comprendre sans le son) : à chaque livre ouvert, une PAGE se détache et s'envole, et un MOT écrit en lettres
lumineuses sort de la poitrine/tête du garçon, se défait lettre par lettre et s'éteint. Mots perdus (inventés, à l'écran) : 1) le surnom « P'TIT LOUP »,
2) l'expression de famille « À LA SOUPE, LES PIRATES ! », 3) le mot de sa mère « COURAGE » (les lettres s'effacent : « COUR… », « C… »).
Panneaux d'interdiction à l'entrée : « CHUCHOTEZ », « NE COUREZ PAS », « N'OUVREZ RIEN AU HASARD ».
Texte d'écran : S1 « CHAQUE LIVRE TE VOLE UN MOT » (accroche, 0–3 s, image intrigante : un livre s'ouvre seul, un mot s'en échappe et s'éteint) ;
S8 la dernière page, écriture manuscrite lisible plein cadre : « Si tu as oublié ma voix, regarde autour de toi. Tu as grandi dans toutes les histoires
que je t'ai racontées. » (calée sur la voix) ; fin : la question de clôture est affichée par le moteur.
Scènes : S1 accroche ; S2 hall, panneaux, lecteurs mains dans les poches ; S3 le garçon avance entre les rayons, souvenir doré de la mère qui lit au chevet ;
S4 premier livre : page qui s'envole, « P'TIT LOUP » s'efface, il porte la main à sa tête ; S5 accélération : 2ᵉ et 3ᵉ livres, mots qui s'effacent, la
bibliothèque s'assombrit, plans plus courts, il recule, respire vite, mais continue ; S6 tout au fond, sous un rayon de lumière, un vieux livre sans titre
sur un lutrin ; il l'ouvre : rien ne s'efface, les lignes tremblent (illisibles) ; la bibliothécaire s'approche ; S7 révélation : souvenir doré de la mère
qui ÉCRIT ce livre la nuit pendant que l'enfant dort ; S8 dernière page (texte ci-dessus) ; S9 il lève les yeux : TOUT AUTOUR, les livres s'ouvrent doucement et
leurs histoires prennent vie en silhouettes lumineuses (dragon, bateau de pirates, loup, étoiles) qui l'entourent, les mots perdus reviennent en lettres d'or vers lui
et forment sa silhouette ; il sourit, serre le livre ; lumière chaude. Émotion sobre, pas de larmes à gros bouillons, pas de mélodrame.
Sons : pas sur parquet, pages qui tournent, page qui s'envole, mot qui s'éteint (souffle cristallin descendant), chuchotements synthétiques, horloge lointaine,
lourde porte, plume qui gratte (S7), carillon doux montant (S9). `appel_abonne: false` (pas d'animation d'abonnement).

## B — « Règle n°7 de la ville : ne reprends jamais deux fois la même route » (`regle-route`, monde `routes`)
Identité visuelle : petite ville labyrinthe au crépuscule (ciel pêche → violet), rues pavées qui serpentent, passerelles, escaliers, canal, toits accessibles,
et surtout des PANNEAUX DIRECTIONNELS partout (flèches en bois peint sur poteaux) qui pivotent tout seuls. Palette : orange pêche, bleu-violet, craie blanche.
Aucun rapport visuel avec la ville plein jour de Rococo ni avec la « ligne bleue » du lot 17.
Personnages : le narrateur (jeune adulte ~17 ans, veste rouge brique, écharpe), lui enfant (~7 ans, cartable) et sa mère (manteau bleu, cheveux bruns, sourire
calme) dans les souvenirs, le boulanger (tablier, plateau de pains, marche sur les toits), la voisine (barque sur le canal), un vieil homme (canne) et une dame
(parapluie) qui le préviennent, des habitants qui prennent chacun un chemin différent.
Mécanique visuelle de la règle : derrière quelqu'un qui passe, le sol garde une trace lumineuse qui s'éteint et le chemin se « ferme » ; quand le narrateur revient
sur ses pas, les flèches pivotent (bruit de bois) et indiquent autre chose ; plus il insiste, plus la ville se défait : une boutique s'efface comme un dessin à la craie
(contours blancs qui tombent en poussière), les panneaux affichent « HIER », « AVANT », « TROP TARD ».
Texte d'écran : S1 « RÈGLE N°7 » + « NE REPRENDS JAMAIS DEUX FOIS LA MÊME ROUTE » (accroche 0–3 s : des dizaines de flèches pivotent en même temps) ;
panneaux « HIER », « AVANT », « TROP TARD » lisibles en S5 ; à la fin la question de clôture est affichée par le moteur.
Scènes : S1 accroche ; S2 la ville : boulanger sur les toits, voisine en barque, panneaux qui tournent quand un passant rebrousse chemin ; S3 souvenir chaud : l'enfant
et sa mère main dans la main à la sortie de l'école, le soir ; le narrateur serre les poings et repart en arrière ; S4 le vieil homme lui attrape le bras, la dame
secoue la tête ; il continue ; S5 tension : carrefours, flèches qui pivotent, boutique qui s'efface, panneaux étranges, il court (travelling, caméra à l'épaule) ;
S6 la rue de son enfance apparaît, intacte, dorée ; leur maison ; sur les murs et le sol, des TRAITS DE CRAIE : des dizaines de trajets différents dessinés comme
des plans, avec de petites dates ; S7 souvenirs en surimpression : la mère trace un nouveau chemin à la craie, puis fait exprès de tourner ailleurs, l'enfant rit,
un détour par le canal, par les toits, par la passerelle — chaque fois plus long ; S8 il pose la main sur le mur, puis LÂCHE, se retourne et repart par un chemin
NEUF ; derrière lui la silhouette lumineuse de sa mère marche un instant à ses côtés puis se fond dans les traces de pas ; les panneaux se remettent droits ;
S9 appel d'abonnement (voir ci-dessous) puis question finale.
`appel_abonne: true` : l'animation S'ABONNER du moteur démarre sur le mot « Abonne-toi » (S9) — garder le bas-centre de l'image dégagé et un plan calme
(le narrateur de dos qui s'éloigne dans une rue neuve, panneau « RÈGLE N°8 » au loin). Voir comment `conte/frontiere` a géré ce moment.
Sons : pas sur pavés, flèches de bois qui pivotent (clac-grincement), craie qui trace, boutique qui s'effrite (poussière), vent, cloche lointaine, eau du canal,
montée tendue en S5, apaisement lumineux en S6–S8. Émotion : le temps passé avec sa mère et le refus de grandir ; pas de mélodrame.

## C — « Le contrôle technique des excuses : il était juste en retard 💀 » (`humour-excuses`, monde `excuses`)
Sketch comique, jamais triste. Identité visuelle : plein jour, couleurs vives, bord de route ; un POSTE DE CONTRÔLE absurde et très administratif installé sur le
trottoir : guérite/bureau avec auvent rayé, panneau « CONTRÔLE TECHNIQUE DES EXCUSES », barrière levante, cônes, ORDINATEUR à gros écran cathodique, IMPRIMANTE qui
crache du papier, piles de FORMULAIRES, gros TAMPON à manche rouge et encreur, lampe gyrophare orange. La voiture du héros (petite citadine cubique jaune, aucune
marque) est arrêtée à la barrière. Décor de fond : route, feu tricolore (qui servira de « témoin »), immeubles pastel, arbres cubiques.
Personnages : l'AGENT municipal (uniforme gris-bleu, casquette, moustache, lunettes, calme absolu, ne cligne presque jamais, gestes précis et lents),
le HÉROS conducteur (sweat orange, cheveux en bataille, de plus en plus énervé : sourcils, bouche, rougeur, vapeur qui sort des oreilles), l'ORDINATEUR
(écran avec visage pixel neutre/voyants ; il « parle » à S7 : bouche pixel animée), quelques passants/une file de voitures qui s'allonge derrière (gag de fond).
RUNNING GAG (cœur du sketch) : à CHAQUE infraction l'agent abat le tampon sur un formulaire → bruit mécanique comique « KA-TCHONK », GROS PLAN sur le formulaire
où l'infraction apparaît en lettres rouges inclinées dans un cadre de tampon, puis réaction du héros (gros plan visage). Le gag ÉVOLUE : 1) tampon normal ;
2) tampon + l'imprimante sort une copie ; 3) deux coups ; 4) le tampon rebondit, la pile de formulaires grandit ; 5) tampon géant ; 6) rafale ultra-rapide, la pile
dépasse la tête du héros ; 7) (craquage) l'agent tamponne sans regarder ; dernier) il tamponne SON PROPRE dossier.
Textes des tampons (exacts, dans l'ordre des répliques de l'agent) : « EXCUSE PÉRIMÉE DEPUIS HIER », « MAUVAISE FOI SANS CLIGNOTANT », « MENSONGE EN ZONE 30 »,
« RETARD AGGRAVÉ PAR MAUVAISE FOI », « TENTATIVE DE JUSTIFICATION SANS PERMIS », « DÉFAUT D'ASSURANCE », « CRI NON HOMOLOGUÉ », et le dernier
« FUITE À PIED SANS JUSTIFICATION ». Chaque tampon tombe sur la FIN de la réplique correspondante de l'agent (voir chronologie).
Autres gags visuels (un toutes les 5–10 s) : S1 l'agent sort d'un coup une barrière/sifflet ; S2 un panneau « ARTICLE 12 » se déplie ; S3 bulle de pensée avec un chien
cubique qui mange un téléphone, puis la bulle éclate à « Non. » ; S4 le feu tricolore, très rouge, se penche et « regarde » le héros (témoin) ; S5 l'agent ouvre un
classeur « ASSURANCE EXCUSES » vide ; S6 CRAQUAGE : très gros plan, écran qui tremble, lettres « MAIS JE SUIS JUSTE EN RETARD ! » en grand, oiseaux qui s'envolent,
l'agent ne bouge pas d'un millimètre, casquette à peine décoiffée, silence comique ; S7 l'écran de l'ordinateur passe au vert « INNOCENT ✔ », confettis, l'imprimante sort
un CERTIFICAT OFFICIEL doré avec ruban ; le héros sourit, bras levés ; S8 il RETOURNE la feuille : au verso « FACTURE — 4 800 € — frais de contrôle des excuses » (gros
plan lisible), sa mâchoire tombe ; S9 il regarde la CAMÉRA (regard face, 0,6 s de silence), sort de la voiture et part à pied en laissant la portière ouverte ;
dernier plan : l'agent tamponne son propre dossier « FUITE À PIED SANS JUSTIFICATION », puis fin sèche (queue 1,3 s). Aucun passage émotionnel.
Texte d'écran : S1 titre « CONTRÔLE TECHNIQUE DES EXCUSES » (0–3 s) ; un compteur « INFRACTIONS : n » en haut qui s'incrémente à chaque tampon ; S8 « 4 800 € ».
Voix : `agent`, `heros`, `ordinateur` (bouches animées sur leurs répliques, voir `minutage.json` → `repliques[].qui`). Musique « Numbers » très discrète.
Sons : tampon (plusieurs variantes de plus en plus grosses), imprimante (bzzt-bzzt, papier), clavier, bip d'ordinateur, jingle « innocent », caisse enregistreuse
pour la facture, klaxon de la file derrière, sifflet, barrière, pop de bulle, oiseaux qui s'envolent, pas qui s'éloignent, portière. Ne recycle ni les dialogues ni la
mécanique de Rococo (pas de danse, pas de boys band).

## Chronologies réelles (voix déjà générées)

### Chronologie réelle — `bibliotheque-mots` (durée voix 82.5 s)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 5.50 | Dans cette bibliothèque, chaque livre que tu ouvres te fait oublier un mot que quelqu'un que tu aimes t'a appris. |
| S2 Les interdits | 5.50 | 14.43 | Ici, on chuchote. On ne court pas. Et surtout, on n'ouvre rien au hasard. Les lecteurs avancent les mains dans les poches, terrifiés par les étagères. |
| S3 Le livre de maman | 14.43 | 22.02 | Moi, je cherche un seul livre : celui que maman me lisait chaque soir, quand j'étais petit. Je ne connais plus son titre. Alors j'ouvre. |
| S4 Premier mot | 22.02 | 30.68 | Premier livre. Une page se détache et s'envole. Et mon surnom disparaît. Celui que maman me donnait. Je sais qu'il existait. Je ne l'entends plus. |
| S5 L'oubli | 30.68 | 41.65 | Deuxième livre : j'oublie l'expression qu'on criait à table, en famille. Troisième : le mot qu'elle répétait tout le temps. Il commençait par… je ne sais plus. J'ai peur. Mais je continue. |
| S6 Le livre illisible | 41.65 | 56.05 | Tout au fond, un ouvrage ancien, sans titre. Je l'ouvre. Cette fois, rien ne s'efface. Mais les lignes tremblent, impossibles à lire. La bibliothécaire s'approche : « Ce livre ne contient pas une histoire. Il contient toutes les phrases que ta mère t'a racontées. » |
| S7 Écrit par elle | 56.05 | 64.54 | « C'est elle qui l'a écrit, quand tu étais enfant. Pour que tu retrouves ses histoires, même quand elle ne serait plus là. » Mes mains tremblent. Je tourne jusqu'à la dernière page. |
| S8 La dernière page | 64.54 | 71.38 | Son écriture. « Si tu as oublié ma voix, regarde autour de toi. Tu as grandi dans toutes les histoires que je t'ai racontées. » |
| S9 Ce que je suis | 71.38 | 81.48 | Alors je comprends. Ces mots, je ne les ai pas perdus. Ils m'ont construit. Je suis fait de ses histoires. Et toi, quel mot d'une personne que tu aimes ne voudrais-tu jamais oublier ? |

### Chronologie réelle — `regle-route` (durée voix 71.4 s)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 5.57 | Dans cette ville, personne n'a le droit de reprendre deux fois exactement la même route. C'est la règle numéro sept. |
| S2 La ville | 5.57 | 14.65 | Depuis que je suis petit, les habitants changent de chemin chaque jour. Le boulanger passe par les toits. Ma voisine, par le canal. Et si tu reviens sur tes pas, les panneaux tournent tout seuls. |
| S3 Désobéir | 14.65 | 21.80 | Moi, je veux désobéir. Je veux retrouver la route que je prenais chaque soir avec maman, après l'école. Dans mes souvenirs, c'est toujours la même. |
| S4 Les avertissements | 21.80 | 27.65 | Un vieil homme m'attrape le bras : « Ne fais pas ça, petit. » Une dame : « Les rues n'aiment pas ça. » Je continue. |
| S5 Les rues changent | 27.65 | 37.35 | Premier carrefour déjà pris : les flèches pivotent. Deuxième : une boutique s'efface comme un dessin à la craie. Les panneaux indiquent maintenant « Hier », « Avant », « Trop tard ». Je cours. |
| S6 La rue | 37.35 | 46.46 | Et soudain, elle est là. La rue de mon enfance. Notre maison. Mais sur les murs, des traits de craie. Des dizaines de chemins. Tous différents. Tracés par maman. |
| S7 Les détours | 46.46 | 53.91 | Je croyais qu'elle obéissait à la règle. Non. Chaque soir, elle inventait un détour pour que notre trajet dure un peu plus longtemps. Elle savait que je grandissais. |
| S8 Hier | 53.91 | 64.17 | La règle n'empêche personne de rentrer chez soi. Elle empêche de s'enfermer dans hier. Moi, je refusais de grandir. Je n'ai pas besoin de cette rue pour la retrouver. Elle marche dans chacun de mes détours. |
| S9 L'appel | 64.17 | 70.44 | Tu survivras à la règle numéro huit ? Abonne-toi, rendez-vous demain. Et toi, quel chemin referais-tu une dernière fois ? |

### Chronologie réelle — `humour-excuses` (durée voix 86.7 s)

| scène | début | fin | qui | réplique |
|---|---|---|---|---|
| S1 Le contrôle | 0.24 | 5.88 | agent | Bonjour. Contrôle technique des excuses. Coupez le moteur, sortez vos justificatifs. Motif de votre retard ? |
| S1 Le contrôle | 5.99 | 9.22 | heros | Pardon ? Mes quoi ? Euh… j'ai raté mon réveil. |
| S1 Le contrôle | 9.42 | 11.38 | agent | Excuse périmée depuis hier. |
| S2 Le réveil | 11.93 | 14.49 | heros | Quoi ? Non mais… mon réveil n'a pas sonné ! |
| S2 Le réveil | 14.61 | 16.51 | agent | Mauvaise foi sans clignotant. |
| S2 Le réveil | 16.98 | 18.55 | heros | Ça existe, ça ?! |
| S2 Le réveil | 18.58 | 20.81 | agent | Depuis ce matin. Article douze. |
| S3 Le chien | 20.87 | 24.64 | heros | Bon. La vérité : mon chien a mangé mon téléphone. |
| S3 Le chien | 24.72 | 25.81 | agent | Vous avez un chien ? |
| S3 Le chien | 26.09 | 26.85 | heros | Non. |
| S3 Le chien | 26.93 | 28.09 | agent | Et un téléphone ? |
| S3 Le chien | 28.32 | 29.15 | heros | Oui. |
| S3 Le chien | 29.34 | 31.17 | agent | Mensonge en zone trente. |
| S4 Le feu rouge | 31.73 | 33.69 | heros | J'étais bloqué par un feu rouge ! |
| S4 Le feu rouge | 33.80 | 35.29 | agent | Pendant quarante minutes ? |
| S4 Le feu rouge | 35.37 | 37.46 | heros | Il était vraiment très rouge. |
| S4 Le feu rouge | 37.58 | 41.28 | agent | Retard aggravé par mauvaise foi. Et je retiens le feu comme témoin. |
| S5 Sans permis | 41.63 | 45.59 | heros | Attendez, je peux tout vous expliquer, en fait c'est une longue histoire… |
| S5 Sans permis | 45.76 | 49.52 | agent | Tentative de justification sans permis. Vos excuses, elles sont assurées ? |
| S5 Sans permis | 49.70 | 51.86 | heros | Mais personne n'assure ses excuses ! |
| S5 Sans permis | 51.90 | 53.26 | agent | Défaut d'assurance. |
| S6 Le craquage | 53.81 | 57.50 | heros | MAIS JE SUIS JUSTE EN RETARD ! VOUS AVEZ UN PROBLÈME AVEC LES EXCUSES OU QUOI ?! |
| S6 Le craquage | 58.12 | 59.62 | agent | Cri non homologué. |
| S7 L'ordinateur | 60.24 | 63.47 | ordinateur | Analyse terminée. Résultat : conducteur innocent. |
| S7 L'ordinateur | 63.60 | 68.56 | agent | Ah. C'est rare. Félicitations. Voici votre certificat officiel, tamponné par mes soins. |
| S7 L'ordinateur | 68.69 | 71.52 | heros | HA ! Je le savais ! Je vais l'encadrer ! |
| S8 La facture | 72.22 | 76.05 | heros | Quatre mille huit cents euros ?! Pour « frais de contrôle des excuses » ?! |
| S8 La facture | 76.26 | 79.49 | agent | Vous pouvez contester. Mais il vous faudra une excuse valable. |
| S9 La fuite | 80.05 | 82.68 | heros | Je rentre à pied. Ne me parlez plus jamais. |
| S9 La fuite | 83.47 | 85.63 | agent | Fuite à pied sans justification. |

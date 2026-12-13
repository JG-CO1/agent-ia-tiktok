# Régie — lot 25 (dimanche 13 déc. 2026) : A l'aéroport · B règle n°10 · C l'auto-école de l'enfer

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits et les voix sont FAITS (ne pas les modifier) :
- récits : `histoires/recits/<id>.json` ;
- minutage réel : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Mondes de référence à lire d'abord |
|---|---|---|---|---|
| A | `aeroport-annonce` | `aeroport` | 49 | `conte/plage` (lot 23 A : cinéma, récit émotionnel, flash-back), `conte/projection` (intérieur nocturne, écrans), `conte/poirville/plans.ts` (cadrage dézoomé : `large()`, `moyen()`) |
| B | `regle-prenom-mere` | `prenommere` | 50 | `conte/fleurs` (lot 23 B : ville, règle, appel d'abonnement en mode cinéma), `conte/plage` (coucher de soleil), `conte/poirville/plans.ts` |
| C | `humour-auto-ecole` | `autoecole` | 51 | `conte/poirville` (lot 24 E : habillage 2D, cadrage dézoomé, gags), `conte/commissariat` (humour, 2 voix, gag récurrent), `conte/bakoutoubo` (plein jour) |

## RÈGLE DE CADRAGE : DÉZOOMER (obligatoire, retour du propriétaire du 12/12/2026)
Lire la section « Règle de cadrage » de `histoires/style-montage-inspiration.md`. En résumé :
- **Caméra reculée** : on voit le décor entier (hall d'aéroport, rue, parking) et le lieu se reconnaît sur chaque plan.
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

## A — « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (`aeroport-annonce`, monde `aeroport`)

### Identité visuelle
Un grand aéroport international moderne, la NUIT :
- éclairages bleutés, néons blancs, grands panneaux lumineux ;
- IMMENSES BAIES VITRÉES derrière lesquelles on voit les pistes balisées (lignes de feux bleus et blancs) et des avions (low-poly, blancs, sans logo, compagnie inventée « AÉROLIGNES DU NORD » ou sans nom) qui roulent ou décollent ;
- atmosphère mystérieuse, contrastes forts : zones éclairées et grandes ombres.

Lieux à construire :
- le HALL DE DÉPART : comptoirs d'enregistrement avec tapis à bagages, files de poteaux à sangle, grand tableau « DÉPARTS » avec des vols inventés, haut-parleurs au plafond ;
- les PORTIQUES de sécurité (arches, tapis, bacs gris) ;
- un COULOIR VITRÉ (passerelle) vers le terminal 2, avec un tapis roulant ;
- la SALLE D'EMBARQUEMENT « PORTE 7 » : rangées de sièges, écran au-dessus du comptoir, vue sur un avion ;
- la CABINE DES ANNONCES : petite pièce vitrée en hauteur, avec un micro et une lampe, marquée « ANNONCES ».

Décors riches, jamais vides : plantes, chariots à bagages, valises, kiosque fermé, distributeur, écrans, figurants.

### Personnages (apparence identique d'un plan à l'autre)
- **LÉO, le narrateur** (~30 ans) :
  - long MANTEAU BLEU vif, bien visible dès le premier plan : c'est l'indice du twist, il doit se voir partout mais on ne le commente qu'en S8 ;
  - cheveux bruns courts, valise cabine grise ;
  - sac à dos avec un petit AVION EN PLASTIQUE rouge accroché en porte-clés (deuxième indice, visible en S2 et S10).
- **Les VOYAGEURS** (figurants qui BOUGENT) : ils dorment allongés sur les sièges, mangent, font la queue, regardent leur téléphone, poussent des chariots. Ils ne réagissent JAMAIS aux annonces.
- **Léo ENFANT** (6 ans) : PYJAMA ROUGE, cheveux bruns en bataille, tient le même avion en plastique rouge.
- **La MÈRE jeune** (~28 ans) : uniforme bleu marine de l'aéroport, foulard, casque-micro, cheveux châtains en chignon. Elle est dans la cabine des annonces.

### Mécanique visuelle des annonces
Une annonce se reconnaît sans le son :
- carillon « ding-dong » à 3 notes ;
- les haut-parleurs du plafond « vibrent » (petites ondes lumineuses) ;
- sur TOUS les écrans du hall s'affiche « PASSAGER LÉO — PRÉSENTEZ-VOUS PORTE 7 » (texte inventé, lisible, mesuré).

Personne d'autre ne lève la tête.

### Scènes (instants : chronologie réelle plus bas)
- **S1, accroche 0–3 s.** Grand plan large du hall de nuit, immense, avec les avions derrière les vitres. Grand panneau inventé, lisible dès 0,3 s : « NE RÉPONDEZ JAMAIS À UNE ANNONCE QUI PRONONCE VOTRE PRÉNOM ». Léo entre dans le hall avec sa valise. Le carillon sonne déjà au loin.
- **S2.** Léo à l'enregistrement : il tend son billet, l'écran du comptoir n'affiche pas son nom (« ***** »). Puis l'annonce : haut-parleurs, tous les écrans « PASSAGER LÉO — PORTE 7 ». Léo se fige.
- **S3.** Il traverse le couloir vitré vers le terminal 2 (travelling large, avions dehors), passe les portiques. Les écrans affichent encore « LÉO — PORTE 7 ». Autour de lui, des voyageurs endormis, qui mangent, en file : personne ne lève la tête. Plan large où Léo est le seul à regarder le plafond.
- **S4.** Il s'arrête net au milieu du hall. Gros plan d'émotion autorisé : il reconnaît la voix. Plan sur la cabine des annonces vide, en hauteur, lampe éteinte.
- **S5, souvenir.** Flash-back à l'étalonnage différent (plus chaud, grain, bords flous) : la même salle il y a vingt-quatre ans, un enfant en pyjama rouge qui marche seul entre les sièges. Puis, de DOS, un homme en long manteau bleu qui tient la main de l'enfant et s'éloigne vers la lumière. On ne voit JAMAIS son visage.
- **S6.**
  - Léo, face au haut-parleur, répond (bouche qui bouge) « Oui, c'est moi ».
  - Les LUMIÈRES s'éteignent rangée par rangée, du fond du hall jusqu'à lui (gros effet, plan large). Il ne reste que des veilleuses bleues et les feux de piste dehors.
  - Les voyageurs ont disparu.
- **S7, porte 7.**
  - Les écrans sont devenus anciens : tableau à palettes orange qui affiche « 13/12/2002 ».
  - Sous une rangée de sièges, l'ENFANT en pyjama rouge pleure (épaules qui tremblent) avec son avion rouge.
  - Gros plan sur l'avion de l'enfant, puis sur le même avion au porte-clés du sac de Léo.
- **S8.**
  - Léo baisse les yeux : plan sur le manteau BLEU (bien éclairé).
  - Il s'accroupit et tend la main ; l'enfant la prend.
  - Plan large : l'homme au manteau bleu et l'enfant marchent de dos dans le couloir sombre. C'est EXACTEMENT le cadre du flash-back de S5 (même composition, pour qu'on comprenne).
  - Ils arrivent sous la cabine « ANNONCES ». Derrière la vitre, la jeune mère se lève en pleurant, mains sur la bouche, et descend en courant.
- **S9.**
  - Léo se retourne : l'enfant a disparu, et les lumières se rallument d'un coup, rangée par rangée. Le présent revient, avec ses voyageurs.
  - Son téléphone vibre. GROS PLAN LISIBLE de l'écran : un message de « Maman » : « L'homme au manteau bleu avait tes yeux, tu sais. ❤️ ».
- **S10.** Léo, de dos devant la baie vitrée de la porte 7, regarde un avion décoller dans la nuit. Le petit avion rouge se balance à son sac. Plan final large et calme.
- **Fin** : la question est affichée par le moteur. `appel_abonne: false`.

### Sons
- Ambiance de grand hall réverbérant : murmure lointain, roulettes de valises, chariots.
- Carillon « ding-dong » à 3 notes avant chaque annonce, grésillement de haut-parleur.
- Réacteurs d'avion au loin, décollage en S10.
- Bips des portiques.
- Lumières qui s'éteignent : « clac » graves en cascade, puis silence tendu sur coussin grave ; rallumage en S9.
- Petit sanglot très doux (synthèse discrète, sinon rien) et pas dans le couloir.
- Vibration de téléphone.

« Numbers » discrète : tendue en S6–S7, chaude et douce en S8–S10.

Émotion sobre, pas de mélodrame, personne ne meurt : la mère est vivante et l'attend.

## B — « Règle n°10 de la ville : après le coucher du soleil, ne prononce jamais le prénom de ta mère » (`regle-prenom-mere`, monde `prenommere`)

### Identité visuelle
Une petite ville originale en low-poly, du COUCHER DE SOLEIL à la NUIT :
- rues en pente, maisons hautes et étroites aux toits sombres ;
- fenêtres aux lumières chaudes et jaunes, réverbères, zones d'ombre bleutées ;
- un CAFÉ avec terrasse et guirlande d'ampoules ;
- une vieille BIBLIOTHÈQUE (rayonnages, lampe verte) ;
- le VIEUX PONT de pierre sur une rivière, avec des lanternes ;
- la petite MAISON du narrateur (cuisine, commode aux tiroirs).

Palette : orange et rose au coucher du soleil (S1), puis bleu nuit et or des fenêtres. L'atmosphère devient plus étrange au fil de l'histoire.

Aucun rapport visuel avec les villes des lots précédents (ni Poirville, ni Bourg-les-Oui, ni la ville des fleurs).

### Mécanique visuelle de la règle
- **S1, coucher de soleil.** Le soleil disparaît derrière les toits ; une cloche sonne ; les réverbères s'allument.
- **Panneau inventé lisible** : « RÈGLE N°10 : APRÈS LE COUCHER DU SOLEIL, NE PRONONCEZ JAMAIS LE PRÉNOM DE VOTRE MÈRE ».
- **La conséquence, montrée sur un exemple** : un ado ouvre la bouche vers sa mère ; elle le regarde sans le reconnaître, avec un « ? » au-dessus de la tête, et passe son chemin.

### Personnages (apparence identique d'un plan à l'autre)
- **SACHA, le narrateur** (~28 ans) : veste vert sapin, écharpe moutarde, cheveux noirs courts, visage expressif.
- **ROSE âgée, sa mère** (~65 ans) :
  - chignon gris, lunettes rondes, cardigan beige ;
  - en S5–S9, longue CHEMISE DE NUIT blanche sous le cardigan.
- **ROSE jeune** (même visage, ~25 ans) : cheveux châtains détachés, robe jaune.
- **La vieille BIBLIOTHÉCAIRE** : châle violet, lunettes sur le nez.
- **Les habitants** (mères et enfants) :
  - une mère avec un tablier « LA PATRONNE » ;
  - une mère avec une couronne en papier (« MA REINE ») ;
  - une mère avec une louche (« MADAME SOUPE ») ;
  - des enfants qui tapotent DEUX FOIS sur leur cœur pour appeler leur mère, qui se retourne en souriant.

### Scènes (chronologie réelle plus bas)
- **S1, accroche 0–3 s.** Plan large de la ville au soleil couchant, puis le soleil disparaît. Panneau « RÈGLE N°10 », puis l'exemple de la conséquence.
- **S2, surnoms.**
  - Rue animée le soir. Démonstration des surnoms : tablier, couronne, louche.
  - Terrasse du café : un enfant tapote deux fois sur son cœur, et sa mère se retourne.
- **S3, bibliothèque.**
  - La bibliothécaire murmure à Sacha, adolescent (même tenue en plus jeune ou même Sacha, à ton choix, mais cohérent).
  - Image clé : sur le mur, l'ombre d'une mère derrière laquelle apparaît l'ombre de la jeune femme qu'elle était.
- **S4, maison.**
  - Le matin : Rose âgée reconnaît Sacha (sourire, main sur sa joue).
  - Le soir : elle ouvre et vide les tiroirs, perdue. Des post-it partout : « CLÉS », « SEL », « TON FILS = SACHA ».
- **S5, le pont.** Nuit : Sacha court dans les rues vides, puis la retrouve sur le vieux pont, en chemise de nuit, lanternes, rivière noire. Elle répète « qui je suis ? » (épaules voûtées, mains qui tremblent).
- **S6, le prénom.**
  - Sacha dit « Rose ». Sous-titre et instant forts.
  - TOUTES LES FENÊTRES du quartier s'allument une à une, en cascade : très grand plan large de la ville.
  - Rose se redresse, ses yeux brillent, son dos se déroule ; elle regarde Sacha poliment, comme un inconnu.
- **S7, le secret.**
  - Sur le pont, Rose âgée devient Rose JEUNE, dans un fondu lumineux doux (même place, même pose).
  - Flash-back chaud : une nuit, une très jeune fille en capuche dépose un couffin devant une porte et s'enfuit. Rose jeune ouvre, prend le bébé dans ses bras et sourit.
  - Petit carton brodé sur la couverture : « SACHA ».
- **S8.** Sacha bouleversé (gros plan d'émotion autorisé), puis plan moyen des deux sur le pont, Rose jeune et Sacha.
- **S9, chaque soir.**
  - Montage de soirs successifs sur le perron : Sacha murmure « Rose », Rose (âgée) sourit, lui prend la main ; ils regardent les fenêtres allumées.
  - Pendant « Deviens habitant de la ville : abonne-toi. Règle n°11, demain. », l'ANIMATION D'ABONNEMENT du moteur joue (`appel_abonne: true`, voir `conte/fleurs` et `conte/nuages`). Garder un plan calme, le bas-centre dégagé, et au loin un panneau « RÈGLE N°11 ».
  - Dernier plan large de la ville de nuit pour la question.

### Sons
- Cloche du soir au coucher du soleil.
- Grillons, rumeur du café, deux petits « toc-toc » de cœur (battements doux), chuchotement de la bibliothèque.
- Tiroirs, papier ; pas qui courent, rivière sous le pont, vent.
- Cascade de fenêtres qui s'allument (petits « clic » chauds en série) avec montée musicale.
- Grincement de porte (flash-back), petit gazouillis de bébé (très discret, synthèse).

« Numbers » discrète, mélancolique puis chaude.

Émotion sobre : une maladie de la mémoire, une adoption révélée, de l'amour. Personne ne meurt.

## C — « L'AUTO-ÉCOLE DE L'ENFER » (`humour-auto-ecole`, monde `autoecole`)

### Ton et lieux
Sketch 100 % comique, jamais triste, en PLEIN JOUR, couleurs vives. Lieux :
- l'AUTO-ÉCOLE « AUTO-ÉCOLE DU ROND-POINT » (inventée) : vitrine, enseigne, et à l'intérieur un « TABLEAU D'HONNEUR » de photos d'élèves presque toutes BARRÉES en rouge ;
- un PARKING avec marquages au sol, rangées de CÔNES orange, poubelles ;
- une RUE avec une voiture ROUGE et une voiture BLEUE garées (créneau) ;
- un grand ROND-POINT avec un îlot central fleuri, un banc où est assise une MAMIE, et un RADAR de vitesse sur poteau (boîtier gris inventé) ;
- un piste de SLALOM de cônes ;
- au loin, le bâtiment « CENTRE D'EXAMEN ».

Arbres, panneaux de signalisation (simples, génériques), lampadaires, passants qui bougent.

### LA VOITURE d'auto-école
Petite citadine ORIGINALE et cubique : blanche à bandes orange, panneau de toit triangulaire « AUTO-ÉCOLE », sans marque.
- Les roues tournent, la caisse se penche dans les virages et rebondit dans les chocs.
- Clignotants animés, feux stop.
- On voit les deux personnages à travers le pare-brise et les vitres.

### Personnages
- **LE MONITEUR** (`moniteur`) :
  - ~50 ans, lunettes de soleil, moustache, polo orange au logo inventé « ROND-POINT », planchette à pince, sifflet au cou ;
  - TRÈS confiant : torse bombé, menton levé, doigt pointé ;
  - mauvaise foi absolue : petit sourire satisfait sur sa phrase fétiche.
- **LE CANDIDAT** (`candidat`) :
  - ~20 ans, sweat jaune, casquette à l'envers, cheveux bouclés ;
  - sérieux au début, puis de plus en plus énervé : sourcils, veine sur la tempe, visage qui rougit ; il CRAQUE en S6 (bras levés, cri).
- **Figurants** : la mamie du rond-point (elle salue à chaque tour, puis tricote, puis lève une pancarte « 6 TOURS »), passants, conducteurs des autres voitures qui s'arrêtent.

### Gag récurrent (cœur du sketch)
À chaque « C'est exactement ce qu'il ne fallait pas faire. » :
- un plan identique et reconnaissable, en plan moyen sur le moniteur, satisfait, qui abaisse ses lunettes ;
- coup de « punch » léger ;
- l'autocollant « FAUTE n » du moteur apparaît.

Cinq occurrences : S2, S3, S4, S6, S8.

### Habillage 2D (déjà dans le récit, dessiné par le moteur, rien à coder)
- bandeau d'accroche « L'AUTO-ÉCOLE DE L'ENFER / 90 % DES ÉLÈVES ÉLIMINÉS » en S1 ;
- pastille « AUTO-ÉCOLE DU ROND-POINT · réussite garantie* » en haut à gauche ;
- autocollants FAUTE 1→5 en haut à droite ;
- sous-titres jaunes en groupes, mots géants ;
- confettis sur « recalé ».

Garde le haut de l'image (bandeau, pastille, autocollant) et le bas-centre (sous-titres) sans visage.

### Progression (gag visuel toutes les 5 à 10 s, chronologie réelle plus bas)
- **S1 (0–3 s).**
  - Plan large de l'auto-école et de la voiture ; le candidat monte.
  - Le moniteur, installé, annonce les 90 % ; insert du TABLEAU D'HONNEUR barré de rouge.
  - Réaction du candidat (« éliminé… ? »).
- **S2, les yeux fermés.**
  - Le candidat ferme les yeux (bien visible), la voiture zigzague sur le parking et fauche une rangée de POUBELLES qui volent.
  - Une peau de banane atterrit sur le pare-brise.
  - Silence de 0,8 s, puis « J'ai bien fait ? », puis la phrase fétiche (FAUTE 1).
- **S3, le créneau.**
  - Créneau raté de façon SPECTACULAIRE entre la rouge et la bleue : la voiture tourne sur elle-même à 360°, tamponne les deux voitures (alarmes qui clignotent) et finit de travers, deux roues sur le trottoir.
  - FAUTE 2.
  - Le moniteur gronde le RÉTROVISEUR (doigt pointé), puis le retourne contre le mur : « Toi, tu es puni. »
- **S4, le rond-point.**
  - Plan aérien large : la voiture tourne en rond, en accéléré, encore et encore.
  - La mamie sur le banc salue à chaque passage, puis lève sa pancarte « 6 TOURS ».
  - Le RADAR sur son poteau tourne sur lui-même, avec des yeux en spirale (« on donne le tournis aux radars »).
  - FAUTE 3.
- **S5, le cône.**
  - Slalom trop rapide : un cône s'envole en tournoyant et atterrit pile sur le TOIT de la voiture (plan large, puis plan moyen du toit).
  - « On est prioritaires » : les autres voitures pilent et s'écartent, comme pour une voiture de secours ; petit gag sonore de sirène ridicule.
- **S6, le craquage.**
  - Inserts rapides des gestes parfaits : clignotant qui clignote, regard au rétro, pied sur le frein. Puis FAUTE 4.
  - « Mais pourquoi ?! » ; le moniteur : « Parce que moi, je ne l'aurais jamais fait. »
  - CRAQUAGE : « Stop ! » : le candidat tire le frein à main, la voiture pile net, la planchette du moniteur s'envole, ses lunettes de travers.
- **S7, l'aveu.**
  - Silence comique de 0,8 s, le moniteur transpire (gouttes), regard fuyant.
  - Il ouvre la boîte à gants : une pile de feuilles « RECALÉ » (13 feuilles), un livre « CODE DE LA ROUTE — RÉVISIONS » et un calendrier « JEUDI : PERMIS (14e essai) ».
  - Le candidat bouche bée.
- **S8, la chute.**
  - Le moniteur sort un gros TAMPON et tamponne « RECALÉ » en rouge sur la feuille du candidat ; confettis ironiques du moteur.
  - Phrase fétiche finale (FAUTE 5).
  - Le candidat regarde la caméra pour la question finale.
  - Dernier plan large : la voiture de travers, le cône sur le toit, le moniteur fier.

### Musique et sons
« Numbers » plus rythmée (stems batterie + basse), mais TRÈS discrète sous les voix : tapis continu, jamais de silence complet.

Sons :
- portière ;
- moteur qui démarre ou cale ;
- crissement de pneus ;
- poubelles renversées ;
- « boing » ;
- alarmes de voitures (plafonnées) ;
- « ding » de clignotant ;
- passages dans le rond-point (whoosh) ;
- radar qui tourne (petit « bzzzz ») ;
- cône qui « ploc » sur le toit ;
- sirène ridicule ;
- frein à main ;
- papiers qui volent ;
- tampon « TCHAC » ;
- petite fanfare ironique sur les confettis.

## Chronologies réelles (voix déjà générées)

### Chronologie réelle — `aeroport-annonce` (durée totale 80.7 s, queue comprise)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 6.27 | Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom. Jamais. Même si la voix insiste. |
| S2 L'annonce | 6.27 | 15.87 | Cette nuit, je prends le dernier vol pour rejoindre ma famille. Je n'ai donné mon prénom à personne. Pourtant, les haut-parleurs grésillent : passager Léo, présentez-vous porte sept. |
| S3 Personne n'entend | 15.87 | 23.75 | Je change de terminal. Même voix. Léo, porte sept. Autour de moi, personne ne lève la tête. Personne n'entend. Sauf moi. |
| S4 La voix | 23.75 | 31.39 | Au troisième appel, je m'arrête net. Cette voix, je la connais. C'est celle de ma mère. Quand j'étais petit, c'est elle qui faisait les annonces ici. |
| S5 Le souvenir | 31.39 | 38.67 | À six ans, je me suis perdu dans cet aéroport. Toute une nuit. Un homme en manteau bleu m'a ramené jusqu'à elle. Je n'ai jamais vu son visage. |
| S6 Je réponds | 38.67 | 46.63 | Alors je fais ce qu'il ne faut jamais faire. Je réponds. Oui, c'est moi. Et les lumières du terminal s'éteignent, une à une. |
| S7 Porte sept | 46.63 | 55.07 | Porte sept, les écrans affichent une date d'il y a vingt-quatre ans. Sous les sièges, un petit garçon pleure, un avion en plastique dans la main. Mon avion. |
| S8 Le manteau | 55.07 | 64.55 | Je baisse les yeux sur mon manteau. Il est bleu. Je prends sa petite main et je le ramène jusqu'à la cabine des annonces. Derrière la vitre, une jeune femme se lève en pleurant. Maman. |
| S9 Le message | 64.55 | 73.15 | Quand je me retourne, l'enfant a disparu. Les lumières reviennent. Mon téléphone vibre. Maman, qui m'attend à l'arrivée : l'homme au manteau bleu avait tes yeux, tu sais. |
| S10 Pour l'enfant | 73.15 | 79.65 | Ici, les annonces ne t'appellent pas pour toi. Elles t'appellent pour l'enfant que tu étais. Et toi, tu aurais répondu ? |

### Chronologie réelle — `regle-prenom-mere` (durée totale 85.1 s, queue comprise)

| scène | début | fin | texte |
|---|---|---|---|
| S1 La règle | 0.00 | 9.15 | Règle n°10 de la ville : après le coucher du soleil, personne n'a le droit de prononcer le prénom de sa mère. Sinon, jusqu'au matin, elle ne se souvient plus de toi. |
| S2 Les surnoms | 9.15 | 19.31 | J'ai grandi ici. Je connais la règle par cœur. Le soir, les mères deviennent la patronne, ma reine, madame soupe. Pour appeler sa mère, on tapote deux fois sur son cœur. |
| S3 Le pourquoi | 19.31 | 29.79 | Personne ne sait d'où vient la règle. Un soir, la vieille bibliothécaire m'a murmuré : le prénom d'une mère, c'est la femme qu'elle était avant toi. Si tu l'appelles la nuit, c'est elle qui revient. |
| S4 Ma mère | 29.79 | 37.31 | Ma mère, elle, oublie déjà tout. Le matin, elle me reconnaît encore, parfois. Le soir, elle cherche son prénom dans les tiroirs. |
| S5 Le pont | 37.31 | 45.34 | Cette nuit, elle a disparu. Je la retrouve sur le vieux pont, en chemise de nuit, perdue. Elle répète : qui je suis ? Qui je suis ? |
| S6 Rose | 45.34 | 54.91 | Alors je brise la règle. Je dis son prénom. Rose. Toutes les fenêtres du quartier s'allument. Ma mère se redresse. Ses yeux brillent. Elle me regarde comme un inconnu. |
| S7 Le secret | 54.91 | 64.71 | Dans sa tête, elle a vingt-cinq ans. Elle me confie un secret : demain, une jeune fille va déposer un bébé devant sa porte. Elle l'élèvera comme le sien. Elle l'appellera Sacha. |
| S8 Sacha | 64.71 | 70.71 | Sacha, c'est moi. Personne ne me l'avait jamais dit. Son prénom gardait la seule femme qui s'en souvenait encore. |
| S9 Chaque soir | 70.71 | 84.05 | Depuis, chaque soir, je dis Rose. Elle ne me reconnaît pas. Mais elle se souvient qu'elle m'a choisi. Deviens habitant de la ville : abonne-toi. Règle n°11, demain. Et toi, tu aurais prononcé son prénom ? |

### Chronologie réelle — `humour-auto-ecole` (durée totale 87.0 s, queue comprise)

| scène | début | fin | qui | réplique |
|---|---|---|---|---|
| S1 L'accroche | 0.17 | 5.86 | moniteur | Bienvenue. Je suis le meilleur moniteur de France. J'ai éliminé quatre-vingt-dix pour cent de mes élèves. |
| S1 L'accroche | 5.31 | 8.36 | candidat | Éliminé… comment ça, éliminé ? |
| S1 L'accroche | 8.23 | 10.32 | moniteur | Recalés. Pour l'instant. |
| S2 Les yeux fermés | 10.06 | 12.39 | moniteur | Démarrez. Les yeux fermés. |
| S2 Les yeux fermés | 12.18 | 13.47 | candidat | Les yeux fermés ?! |
| S2 Les yeux fermés | 13.54 | 15.87 | moniteur | Un vrai pilote sent la route. |
| S2 Les yeux fermés | 16.18 | 17.31 | candidat | J'ai bien fait ? |
| S2 Les yeux fermés | 17.18 | 19.91 | moniteur | C'est exactement ce qu'il ne fallait pas faire. |
| S3 Le créneau | 19.59 | 22.48 | moniteur | Créneau. Entre la rouge et la bleue. |
| S3 Le créneau | 22.76 | 24.69 | candidat | Là… c'était bien ? |
| S3 Le créneau | 24.56 | 27.37 | moniteur | C'est exactement ce qu'il ne fallait pas faire. |
| S3 Le créneau | 27.06 | 30.35 | moniteur | C'est la faute du rétroviseur. Toi, tu es puni. |
| S4 L'itinéraire | 29.99 | 33.84 | moniteur | À droite. Encore à droite. Encore à droite. |
| S4 L'itinéraire | 33.44 | 36.09 | candidat | On tourne en rond depuis dix minutes ! |
| S4 L'itinéraire | 35.96 | 39.73 | moniteur | Itinéraire stratégique. On donne le tournis aux radars. |
| S4 L'itinéraire | 39.34 | 41.03 | candidat | Et là, j'ai bien fait ? |
| S4 L'itinéraire | 40.90 | 43.71 | moniteur | C'est exactement ce qu'il ne fallait pas faire. |
| S5 Le cône | 43.37 | 46.10 | moniteur | Slalom ! Plus vite ! Plus vite ! |
| S5 Le cône | 46.39 | 48.32 | candidat | Il y a un cône sur le toit. |
| S5 Le cône | 48.19 | 51.00 | moniteur | Parfait. Maintenant, on est prioritaires. |
| S6 Le craquage | 50.69 | 54.78 | candidat | Clignotant, rétro, frein. Sérieux, j'ai bien fait ? |
| S6 Le craquage | 54.65 | 57.30 | moniteur | C'est exactement ce qu'il ne fallait pas faire. |
| S6 Le craquage | 56.99 | 58.36 | candidat | Mais pourquoi ?! |
| S6 Le craquage | 58.23 | 60.56 | moniteur | Parce que moi, je ne l'aurais jamais fait. |
| S6 Le craquage | 60.46 | 63.43 | candidat | Stop ! Vous savez seulement conduire, vous ?! |
| S7 L'aveu | 63.90 | 68.71 | moniteur | Conduire… conduire… Disons que je m'entraîne. |
| S7 L'aveu | 68.23 | 69.60 | candidat | Vous vous entraînez ?! |
| S7 L'aveu | 69.47 | 74.44 | moniteur | Cette voiture, c'est pour réviser. Je repasse le permis jeudi. Quatorzième fois. |
| S8 Recalé | 73.95 | 76.52 | moniteur | Par contre, vous, vous êtes recalé. |
| S8 Recalé | 76.21 | 78.46 | candidat | Recalé ?! Mais pourquoi ?! |
| S8 Recalé | 78.33 | 83.30 | moniteur | Vous êtes monté avec quelqu'un qui n'a pas le permis. C'est exactement ce qu'il ne fallait pas faire. |
| S8 Recalé | 82.80 | 85.93 | candidat | Et toi, tu serais resté combien de temps dans cette voiture ? |

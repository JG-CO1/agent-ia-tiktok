# Régie — lot 30 (samedi 19 déc. 2026) : A le ferry de nuit (le chien noir) · B règle n°15 (les mèches blanches) · C le dernier de la file

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits ET les vraies voix ElevenLabs sont FAITS (ne rien modifier, ne relancer aucune voix) :
- récits : `histoires/recits/<id>.json` (les trois sont en `voix_multi` : chaque réplique a son `qui`) ;
- minutage RÉEL : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.
Cale plans, événements et sons sur des repères **[scène, mot]** (jamais des secondes en dur) : c'est plus robuste.

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` (un squelette qui compile y est déjà, et il est déjà inscrit
dans le moteur) et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Durée voix | Voix (qui) | Mondes de référence à lire d'abord |
|---|---|---|---|---|---|---|
| A | `ferry-chien` | `ferry` | 64 | 85,8 s | `narratrice` (Lina, 12 ans), `matelote`, `capitaine` | `conte/piscine` (lot 29 A : cinéma, nuit, eau, émotion), `conte/plage` (mer), `conte/train` (transport de nuit), `conte/poirville/plans.ts` |
| B | `regle-meches` | `meches` | 65 | 85,1 s | `narrateur` (12 ans), `sacha` (meilleur ami, 12 ans), `mesureuse` | `conte/arbres` (lot 29 B : ville, règle, appel d'abonnement en cinéma), `conte/bougies`, `conte/poirville/plans.ts` |
| C | `humour-dernier-file` | `file` | 66 | 78,7 s (6 voix) | `bernard` (le héros), `dore` (l'homme au ticket doré), `boulangere`, `agente` (mairie), `infirmiere`, `directrice` | `conte/poignees` (lot 29 C : humour, multi-voix, gags), `conte/entree` (« sauf moi »), `conte/commissariat` (tickets), `conte/poirville` |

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
- L'enregistrement dans `plans-registre.ts`, `scenes.tsx` et `scripts/assembler-videos.ts` est DÉJÀ FAIT par le chef de projet
  (squelettes dans ton dossier : garde les noms d'export `PLANS_<NOM>`, `Monde<Nom>`, `ciel<Nom>`, `sons<Nom>`, `preparer`).

Ces fichiers et `numbers-durees.json` sont PARTAGÉS avec deux autres agents qui travaillent en même temps :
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



## NOUVEAU (consignes permanentes du propriétaire, 18/12/2026) — SON RICHE ET SYNCHRONISÉ
- Chaque bruitage correspond à une action VISIBLE et tombe à l'image près (repères [scène, mot] + décalage en secondes interne à l'action).
- À prévoir systématiquement : ambiance continue du lieu, pas (matière du sol), portes, impacts, chutes, whooshes de transition sur les
  coupes fortes, battements de cœur dans la tension, montées de tension, SILENCES STRATÉGIQUES (coussin très bas, jamais de vide), et
  un STING musical (accord original synthétisé) pile au moment du twist ; pour l'humour : effets comiques calés sur les réactions.
- Mixage propre : la voix domine toujours (musique « Numbers » avec ducking, bruitages plafonnés), aucune crête > −3 dBFS.
- Vise au moins 18 à 25 bruitages originaux par vidéo (synthèse dans `src/audio/synth-<nom>.ts`), dont 2 à 3 nappes d'ambiance en boucle.


## NOUVEAU — IMAGE BRUTE DE LA MINIATURE (UNE SEULE par vidéo, décision du propriétaire du 19/12/2026)
Le propriétaire ne veut plus qu'UNE miniature par vidéo. Toi, tu fournis UNE IMAGE BRUTE (sans texte) ; le chef de projet pose le texte.
- Fichier : `histoires/sorties/<id>/mini-1.json` au format de `npx tsx scripts/histoire.ts miniature <id> <fichier.json>`
  (`{"nom": "1", "t": …, "cam": {"pos": […], "look": […], "fov": …}, "vignette": …}`), rendu une fois (sous `flock`) en
  `histoires/sorties/<id>/miniature-brut-1.png`, que tu OUVRES et corriges.
- UN seul gros visage / buste expressif (peur, choc, larmes ou fou rire) en plan SERRÉ qui remplit au moins 60 % du cadre, regard lisible,
  éclairage dramatique (contre-jour, couleur forte), fond simple mais reconnaissable (le décor secondaire dit où l'on est), ET l'élément de
  curiosité de la vidéo visible sans révéler le twist. Tu peux forcer l'expression et la pose pour l'image (paramètre `miniature` dans les
  props : le monde sait qu'il fait une miniature).
- Couleurs très saturées, fort contraste ; rien de coupé (tête, mains, objet), rien d'important collé aux bords ; laisse une bande calme
  pour le texte : soit en haut entre y = 250 et 650, soit en bas entre y = 1050 et 1500 (sur 1920) ; jamais d'élément important dans les
  12 % du haut ni les 20 % du bas.
- Les règles de dézoom de la vidéo ne s'appliquent PAS à la miniature (plan serré voulu).

## A — « Dans ce ferry de nuit, personne n'a le droit de toucher le chien noir » (`ferry-chien`, monde `ferry`)

Twist (ne JAMAIS le dévoiler avant S6–S7) : un CHIEN NOIR (vieux, museau gris, collier de cuir rouge usé avec une médaille ronde) monte
SEUL chaque soir sur le ferry de nuit vers l'île ; personne n'a le droit de le toucher. Lina (12 ans, narratrice) reprend ce ferry pour la
première fois depuis six ans : à six ans, elle est tombée à l'eau, la nuit, de ce ferry ; elle n'en garde aucun souvenir. Le chien la suit
partout. À minuit, en pleine mer, le ferry s'arrête, le chien court à la rambarde arrière et aboie UNE fois ; le capitaine fait balayer l'eau
au grand projecteur. Une vague, Lina glisse, le chien se jette sur elle et lui attrape la manche ; elle le touche : sur la médaille, écrit
au feutre d'une écriture d'enfant : « SI TU ME TROUVES, RAMÈNE-MOI À LINA » — son écriture. La matelote révèle : son chien PILOTE a sauté
derrière elle et l'a tenue hors de l'eau jusqu'au projecteur ; le courant l'a emporté, on l'a retrouvé sur l'île, et depuis il revient
chaque nuit, ici, pour qu'on éclaire la mer : il la cherche encore. Lina murmure « Pilote » : il remue la queue, n'aboie plus ; le
capitaine éteint le projecteur. Pas de parent, rien de surnaturel. Le BATEAU est le cœur de l'histoire (pont arrière, rambarde, projecteur,
coque, vagues, passerelle, corne de brume).

### Identité visuelle
Un FERRY de nuit ORIGINAL, en blocs, de taille moyenne (pas un paquebot) : coque blanche et bleu marine avec une bande rouge, nom inventé
sur la coque et sur une bouée : « LE PASSEUR DES ÎLES » ; deux ponts, cheminée, PASSERELLE vitrée éclairée en vert/ambre, GRAND PROJECTEUR
orientable sur le toit de la passerelle (faisceau volumétrique blanc-bleu sur l'eau), pont arrière avec rambarde blanche, bancs, bouées
orange, canots de sauvetage, conteneur/voitures au pont garage, lanternes jaunes, salon passagers vitré (sièges, distributeur).
- La MER la nuit : noire-bleue, houle, écume blanche le long de la coque, sillage, reflets de lune, embruns ; une île au loin avec un phare
  (point lumineux qui tourne) ; au départ (S1–S2) le QUAI du port, lampadaires orange, passerelle d'embarquement : le chien y monte seul.
- La GAMELLE du chien (inutile si trop chargé) et sa place à l'arrière, face au sillage.
- La MÉDAILLE : ronde, dorée, avec l'inscription au feutre noir sur une étiquette blanche « SI TU ME TROUVES, RAMÈNE-MOI À LINA » (lisible en
  gros plan, `flou: 0`).
Lumières : nuit bleue profonde, lune, lanternes chaudes du ferry, néons verts de la passerelle ; S5–S6 : faisceau du projecteur qui balaie,
tout le reste dans l'ombre (tension) ; S7 : flash-back d'il y a six ans en lumière froide et sourde (petite Lina de 6 ans en ciré jaune qui
tombe, Pilote jeune qui saute, le faisceau qui les trouve) — pas de violence, plans courts, émotion ; S8–S9 : projecteur qui s'éteint, lune,
lumière douce et chaude des lanternes.

### Personnages (apparence identique d'un plan à l'autre)
- **LINA** (12 ans) : ciré/parka jaune moutarde, bonnet bleu canard, cheveux noirs en deux tresses, sac à dos rouge ; visage expressif
  (peur de la mer au début, crispée sur la rambarde, puis choc, larmes, sourire final). Flash-back : petite Lina de 6 ans, ciré jaune.
- **PILOTE, le chien noir** : grand chien (≈ 1,3 u au garrot) en blocs, noir, museau gris (vieux), oreilles tombantes, queue qui remue
  (animée), collier rouge et médaille dorée ; il marche, s'assoit, tourne la tête, aboie (gueule qui s'ouvre), se jette, tient la manche.
  Flash-back : le même chien plus jeune, sans gris.
- **LA MATELOTE** (`matelote`, ~40 ans) : vareuse rayée bleu et blanc, gilet orange, bonnet rouge, cheveux roux courts, talkie-walkie.
- **LE CAPITAINE** (`capitaine`, ~60 ans) : barbe blanche, casquette de capitaine, caban bleu marine à boutons dorés, à la passerelle
  (main sur la manette du projecteur, micro).
- Quelques passagers (couple âgé, ouvrier en bleu de travail, étudiant avec casque audio) et 2 marins qui saluent le chien au départ.

### Scènes (instants : `npx tsx scripts/mots.ts ferry-chien`)
- **S1, accroche 0–3 s.** Image 0 forte : le quai de nuit, le ferry illuminé, et le CHIEN NOIR qui monte SEUL la passerelle d'embarquement ;
  deux marins s'écartent ; panneau inventé sur le quai : « FERRY DE NUIT — NE PAS TOUCHER LE CHIEN ». Corne de brume au départ.
- **S2.** Le ferry en mer (plan large extérieur, sillage) ; le chien s'assoit à l'arrière, face au sillage, immobile.
- **S3.** Lina monte à bord, se cramponne à la rambarde, regarde l'eau noire, recule (peur).
- **S4.** Le chien quitte sa place et la regarde ; il la suit partout sur le pont (elle se retourne : il est là) ; la matelote :
  « Ne le touche pas, petite ! » (elle tend le bras pour l'arrêter).
- **S5.** Minuit : les moteurs ralentissent, le ferry s'arrête en pleine mer ; le chien court à la rambarde et aboie ; à la passerelle, le
  capitaine : « Projecteur ! Éclairez l'eau ! » ; le faisceau balaie les vagues, les passagers se taisent (tension).
- **S6.** Une vague frappe la coque (gerbe d'eau sur le pont), Lina glisse vers la rambarde, le chien se jette et lui attrape la manche ;
  elle le touche ; GROS PLAN de la médaille « SI TU ME TROUVES, RAMÈNE-MOI À LINA » ; choc sur son visage (STING).
- **S7.** La matelote s'accroupit près d'elle et raconte ; flash-back d'il y a six ans (petite Lina en ciré jaune qui tombe, Pilote jeune
  qui saute, le faisceau qui les trouve, le chien emporté) ; puis le montage : le chien qui revient chaque nuit, seul, sur la passerelle.
- **S8.** « Pilote. » : le chien remue la queue, pose la tête contre elle ; à la passerelle, le capitaine éteint le projecteur : « Il a fini son
  service. » (silence stratégique avant « Pilote »).
- **S9.** Plan large final : le ferry repart vers l'île au phare, Lina assise à l'arrière, le bras autour du chien ; question finale.
  `appel_abonne: false`.

### Sons
Ambiance continue de ferry (ronronnement du moteur diesel en boucle, vagues contre la coque, vent marin, cordages, mouettes au port),
corne de brume au départ, pas sur le pont métallique (Lina) et griffes du chien, porte étanche, moteur qui ralentit puis se coupe
(minuit), aboiement UNIQUE (synthèse : souffle filtré + attaque, pas de voix humaine), clac du projecteur qui s'allume + bourdonnement,
vague qui frappe la coque (gros impact + éclaboussure), glissade, battement de cœur S5–S6, montée de tension, STING original sur « C'est
mon écriture », plongeon et remous étouffés dans le flash-back, clac du projecteur qui s'éteint, queue qui frappe le pont (petit tapotement),
cloche/phare lointain à la fin. « Numbers » discrète : mystérieuse (S1–S2), inquiète (S3–S4), tendue (S5–S6), tendre et ample (S7–S9).

### Miniature (image brute)
Gros plan de Lina (ciré jaune, tresses), yeux écarquillés, larmes, la gueule et le museau gris du chien noir tout près d'elle, éclairés par
le faisceau blanc-bleu du projecteur dans la nuit ; le collier rouge et la médaille visibles mais SANS le texte lisible (ne pas révéler).

## B — « Règle n°15 de la ville : quand tu as peur pour quelqu'un, une mèche de tes cheveux devient blanche » (`regle-meches`, monde `meches`)

Twist (ne pas le dévoiler avant S6) : règle n°15 : chaque fois que tu as peur pour quelqu'un, une MÈCHE de tes cheveux devient BLANCHE
(on la voit blanchir à l'image, d'un coup, avec une petite étincelle) ; quand ta tête est toute blanche, un BUS BLANC t'emmène à la
« MAISON DU CALME » (grande maison blanche sur la colline, au bout de la ville). Le narrateur (12 ans) n'a jamais eu une mèche blanche : il
saute des toits, traverse le lac gelé, dévale la colline à vélo. Son meilleur ami SACHA (12 ans) a les cheveux presque blancs ; à l'école on
l'appelle « le vieux ». La MESUREUSE (peigne d'argent, appareil à cadran) : « 99 % ». Le soir, le narrateur trouve le carnet de Sacha :
chaque mèche a une date et chaque date est une de SES bêtises (dessins : le toit, le lac, le vélo). Sacha n'avait pas peur de tout : il a
eu peur pour lui, à sa place. La nuit, le narrateur a peur pour Sacha : au matin, dans le miroir, sa PREMIÈRE MÈCHE BLANCHE. Devant le bus
blanc, la mesureuse repasse son peigne : « 98 % » : une mèche de Sacha est REDEVENUE BRUNE (on la voit se recolorer) — celle du toit : le
narrateur a promis de ne plus y monter. Pas de père, mère ni grand-père dans le twist. Émotion pudique, chaleureuse.

### Identité visuelle (doit être TRÈS différente de l'avenue des arbres du lot 29 et de la ville aux bougies du lot 28)
Une petite ville ORIGINALE au bord d'un LAC, en fin d'automne ensoleillé (ciel orangé l'après-midi, lumière rasante dorée, feuilles
mortes cuivre au sol) : maisons à colombages et toits de tuiles rouges/ardoise, ruelles pavées qui montent vers une COLLINE où trône la
MAISON DU CALME (blanche, volets blancs, calme, un peu inquiétante) ; le LAC (gelé en S3 : glace bleutée) avec un ponton ; une ÉCOLE en
briques avec une cour ; la place avec un panneau inventé lisible : « RÈGLE N°15 : UNE PEUR = UNE MÈCHE BLANCHE » ; le BUS BLANC aux vitres
teintées (inscription « MAISON DU CALME ») ; une affiche « RÈGLE N°16 / DEMAIN » sur un mur de la place pour la fin.
- Les habitants : cheveux de couleurs vives (bruns, noirs, roux, blonds) avec des MÈCHES BLANCHES nettes — les adultes en ont plusieurs, les
  enfants presque aucune ; c'est la signature visuelle de la ville, lisible sur les plans larges.
- La chambre de Sacha / le pupitre : le CARNET (couverture bleue) ouvert : pages avec dates et petits dessins (toit, lac, vélo) et une mèche
  blanche scotchée ; un MIROIR de salle de bain pour la mèche du narrateur (gros plan autorisé).
Lumière : après-midi doré (S1–S5), soir bleu-violet dans la chambre de Sacha (S6, lampe de bureau), nuit (S7, la fenêtre), petit matin froid
et doux au bus (S8). Couleurs chaudes et contrastées.

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (12 ans) : blouson en jean, sweat rouge à capuche, baskets blanches, cheveux noirs épais en bataille (AUCUNE mèche blanche
  jusqu'à S7, puis UNE mèche blanche nette sur le devant), pansement sur le genou ; casse-cou (grimpe, saute, roule à vélo BMX vert).
- **SACHA** (12 ans) : gilet beige, chemise à carreaux bleus, lunettes rondes, écharpe, cheveux presque ENTIÈREMENT blancs (une seule mèche
  brune restante au départ… au final, une mèche redevient brune : on en voit DEUX), visage inquiet, puis apaisé.
- **LA MESUREUSE** (`mesureuse`) : grande femme mince, long manteau blanc cassé, chignon gris argent, gants blancs, peigne d'argent géant qui
  brille, petit appareil à cadran et aiguille (pourcentages), carnet à pince.
- Habitants (adultes avec mèches blanches), élèves qui se moquent (« le vieux ! »), le chauffeur du bus blanc.

### Scènes (instants : `npx tsx scripts/mots.ts regle-meches`)
- **S1, accroche 0–3 s.** Image 0 : une femme sur la place a peur en voyant un enfant glisser sur des pavés : une MÈCHE de ses cheveux
  devient BLANCHE à l'image (étincelle) ; panneau « RÈGLE N°15 » ; plan large de la ville et de la colline.
- **S2.** Les adultes aux mèches blanches ; un vieux monsieur à la tête toute blanche monte dans le BUS BLANC qui part vers la Maison du Calme.
- **S3.** Le narrateur casse-cou : saute d'un toit sur un tas de feuilles, traverse le lac gelé, dévale la colline en BMX ; cheveux noirs.
- **S4.** Sacha (cheveux presque blancs) dans la cour, des élèves le montrent du doigt : « le vieux » ; sur un toit, le narrateur ; en bas,
  Sacha : « Arrête, s'il te plaît. Descends de là ! » (une mèche de plus blanchit sur Sacha à ce moment).
- **S5.** La mesureuse arrive (manteau blanc), passe le peigne d'argent dans les cheveux de Sacha, cadran : 99 % : « Encore une mèche… ».
- **S6.** Le soir, chambre de Sacha : le narrateur ouvre le CARNET (gros plan des pages : dates, toit, lac, vélo) ; il comprend ; Sacha à la
  porte : « Si tu tombes, qui aura peur pour toi ? » (STING sur « à cause de moi »).
- **S7.** La nuit, le narrateur à sa fenêtre, regarde la Maison du Calme éclairée sur la colline ; au matin, le MIROIR : sa première
  mèche blanche apparaît (gros plan autorisé).
- **S8, appel + question.** Devant le bus blanc, petit matin : la mesureuse repasse le peigne : 98 %, une mèche de Sacha redevient BRUNE
  (effet visible) ; le narrateur montre le toit et secoue la tête (promesse) ; le bus repart vide. Pendant « Pas abonné ? La ville t'efface.
  Règle n°16, demain. », l'ANIMATION D'ABONNEMENT du moteur joue (`appel_abonne: true`, voir `conte/arbres`) : plan calme, bas-centre dégagé,
  affiche « RÈGLE N°16 / DEMAIN » lisible. Dernier plan : les deux amis côte à côte, une mèche blanche chacun en commun, pour la question.

### Sons
Ambiance de petite ville au bord du lac (vent doux, feuilles mortes, clapotis, cloche d'école, oiseaux), « tchiing » cristallin à CHAQUE mèche
qui blanchit (signature), saut sur les feuilles (froissement + impact), craquement de la glace du lac, vélo (roue libre, freins, dérapage),
rires et moqueries d'élèves (synthèse sans mots), peigne d'argent (glissement métallique), cadran de l'appareil (tic-tic de l'aiguille + bip),
moteur du bus blanc et portes pneumatiques, pages du carnet, porte de chambre, battement de cœur S5–S6, montée de tension, STING original sur
« Ils sont blancs à cause de moi », silence (coussin seul) avant le miroir, « tchiing » inversé et chaud quand la mèche redevient brune,
carillon léger à la fin. « Numbers » discrète : curieuse (S1–S2), insouciante (S3), inquiète (S4–S5), suspendue (S6–S7), tendre (S8).

### Miniature (image brute)
Gros plan du narrateur face au miroir (ou face caméra), bouche ouverte de choc, une main dans ses cheveux noirs où brille UNE grande mèche
blanche, lumière dramatique (contre-jour doré ou lampe froide), la Maison du Calme floue au fond par la fenêtre (élément de curiosité).

## C — « Dans cette ville, tout le monde a un ticket coupe-file… sauf moi » (`humour-dernier-file`, monde `file`)

Sketch absurde, rythme rapide (un gag visuel toutes les 5–10 s), AUCUNE tristesse. À TICKETVILLE, tout le monde possède un TICKET DORÉ
coupe-file (rectangle doré brillant, étoile, ruban) — sauf BERNARD, toujours dernier. Running gag : « Pardon ! Ticket doré ! » + un
« DING » doré + quelqu'un (ou quelque chose) passe devant lui, chaque fois plus absurde, et chaque fois la FILE devant lui grandit.
- S1 Boulangerie : Bernard demande une baguette ; l'HOMME AU TICKET DORÉ (`dore`) le double ; la boulangère : « Ticket doré, priorité absolue !
  Monsieur Bernard, vous attendez. »
- S2 : « Bon. À moi ? » — le CHIEN (ticket dans la gueule) passe, puis une MOUETTE ; « Le chien aussi ?! Il ne sait même pas lire ! »
- S3 Mairie : « Je viens pour ma carte d'identité. » ; l'agente : « Ticket ? Non ? Alors le bébé passe avant vous. Et sa tétine aussi. » : un
  BÉBÉ en poussette (ticket doré accroché) glisse devant ; « Il n'a même pas de prénom ! Ni de dents ! »
- S4 Hôpital : Bernard avec une CASSEROLE coincée sur la tête : « C'est urgent ! » ; l'infirmière appelle « Monsieur Pigeon ? Ticket doré ?
  Cabinet numéro un ! Et ses quarante cousins ! » : un PIGEON au ticket doré, puis une NUÉE de pigeons entre ; « UN PIGEON ?! »
- S5 : « Allez, allez, allez… » ; un ESCARGOT au ticket doré traverse la salle d'attente à une lenteur infinie (accéléré comique, Bernard trépigne) ;
  l'homme au ticket doré REVIENT déguisé en MARIÉE (voile, bouquet) : « Re-pardon ! Ticket doré, édition limitée ! » ; « Encore vous ?! Déguisé
  en mariée ?! » ; « Et j'ai invité toute la noce ! » (toute une noce en file indienne passe devant).
- S6 Il craque : « Trois heures ! J'attends depuis trois heures pour une baguette ! MAIS QUI EST LE DERNIER DANS CETTE VILLE ?! » (cri, casserole
  qui saute, tout le monde le montre du doigt en même temps, zoom comique).
- S7 Centre administratif : « Je viens porter plainte ! » ; la DIRECTRICE (lunettes, chignon) : « Ah, monsieur Bernard ! On vous attendait.
  Félicitations : vous êtes notre nouveau guichet officiel. Priorité absolue ! » : un GUICHET se referme autour de lui (comptoir, vitre, tampon),
  un panneau lumineux s'allume au-dessus de sa tête « GUICHET HUMAIN — PRIORITÉ ABSOLUE » ; « Le quoi ? » ; TOUTE LA VILLE (boulangère, bébé,
  pigeons, escargot, mariée…) fait la queue DEVANT lui, tickets à la main ; l'homme au ticket doré : « Bonjour, guichet ! Une baguette, s'il vous plaît. »
- S8 La fuite : Bernard s'échappe du guichet en courant dans les rues, toute la ville le suit en file indienne avec ses tickets ; à la sortie
  de la ville (panneau « SORTIE DE TICKETVILLE »), une FILE immense et un distributeur ; l'agente : « Sortie de la ville ? Prenez un ticket ! Vous
  êtes le numéro neuf mille ! » (ticket « N° 9000 ») ; Bernard, à genoux : « Même pour partir, je dois attendre ?! » ; puis il se tourne vers la
  caméra pour la question (plan moyen). `appel_abonne: false`.

### Identité visuelle
TICKETVILLE : une petite ville de comédie très colorée et ensoleillée (ciel bleu franc, façades jaune citron, rose bonbon, vert menthe,
orange), quatre lieux reconnaissables d'un coup d'œil : la BOULANGERIE (vitrine de baguettes, enseigne « BOULANGERIE »), la MAIRIE (colonnes,
drapeau, horloge), l'HÔPITAL (croix verte, salle d'attente avec chaises en rang et écran « N° APPELÉ »), le CENTRE ADMINISTRATIF (grand
bâtiment gris-bleu, guichets, files à cordons). Partout : des DISTRIBUTEURS DE TICKETS dorés, des cordons de file, des panneaux « FILE
D'ATTENTE », des numéros lumineux. Le TICKET DORÉ est la signature : il BRILLE (scintillement, petite étoile) à chaque apparition.
Habillage du moteur déjà prévu dans le récit (accroche, lieu « TICKETVILLE », mots géants) : ne pas le dupliquer en 3D.

### Personnages (apparence identique d'un plan à l'autre)
- **BERNARD** (le héros) : petit, rond, chemise jaune à manches courtes, cravate bleue, pantalon marron, cheveux bruns avec une mèche rebelle,
  gros sourcils très expressifs ; au fil du sketch il se décompose (casserole sur la tête à partir de S4, cravate de travers, sueur, yeux
  exorbités au craquage, puis coincé dans le guichet).
- **L'HOMME AU TICKET DORÉ** (`dore`) : grand, mince, costume violet, moustache en guidon, haut-de-forme, ticket doré toujours brandi ; revient
  déguisé en mariée (robe blanche par-dessus le costume, voile, bouquet).
- **LA BOULANGÈRE** (`boulangere`) : tablier rose, chignon blond, bras croisés, baguette.
- **L'AGENTE DE MAIRIE** (`agente`) : tailleur vert, carré noir, grosses lunettes, tampon ; elle tient aussi le distributeur de la sortie (S8).
- **L'INFIRMIÈRE** (`infirmiere`) : blouse bleu clair, coiffe, presse-papiers.
- **LA DIRECTRICE** (`directrice`) : âgée, chignon blanc, tailleur bordeaux, collier de perles, sourire triomphal.
- Figurants-gags : le chien au ticket, la mouette, le bébé en poussette, Monsieur Pigeon et ses quarante cousins, l'escargot, la noce.

### Sons
Signature « DING » doré + scintillement à CHAQUE ticket doré, sonnette de porte de boulangerie, tampon de mairie, appel « bip-bop » de l'écran
d'hôpital, distributeur de tickets (crrr), roucoulements et battements d'ailes de pigeons, aboiement comique, cri de mouette, gazouillis de
bébé (sans mots), glissement très lent de l'escargot + « boing » quand Bernard trépigne, casserole (« bong » métallique quand il se cogne),
marche nuptiale ORIGINALE (synthèse, quelques notes), pas pressés, foule qui murmure (synthèse), whoosh comiques sur les zooms, roulement de
tambour avant le twist, fanfare courte sur « guichet officiel », sirène comique de fuite, trombone triste ORIGINAL sur « Même pour partir, je dois
attendre ?! ». « Numbers » TRÈS discrète sous les voix (consigne).

### Miniature (image brute)
Gros plan de Bernard, visage décomposé (bouche grande ouverte, sourcils au plafond, sueur), casserole sur la tête, un TICKET DORÉ brillant
brandi devant lui par une main qui passe (l'élément de curiosité), file colorée floue derrière.

# Régie — lot 27 (mardi 15 déc. 2026) : A le supermarché · B règle n°12 · C le lutin a pété un câble

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits ET les vraies voix ElevenLabs sont FAITS (ne rien modifier, ne relancer aucune voix) :
- récits : `histoires/recits/<id>.json` ;
- minutage RÉEL : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.
Cale quand même plans, événements et sons sur des repères **[scène, mot]** (jamais des secondes en dur) : c'est plus robuste.

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` (un squelette qui compile y est déjà, et il est déjà inscrit
dans le moteur) et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Durée voix | Mondes de référence à lire d'abord |
|---|---|---|---|---|---|
| A | `supermarche-caddie` | `supermarche` | 55 | 80,1 s | `conte/cimetiere` (lot 26 A : cinéma, émotion, structure de fichiers), `conte/aeroport` (grand intérieur éclairé), `conte/poirville/plans.ts` (`large()`, `moyen()`) |
| B | `regle-ombre` | `ombres` | 56 | 79,1 s | `conte/plomb` (lot 26 B : ville, règle, appel d'abonnement en mode cinéma), `conte/prenommere`, `conte/poirville/plans.ts` |
| C | `humour-lutin` | `lutin` | 57 | 81,0 s (3 voix) | `conte/permisparler` (lot 26 C : humour, voix multiples, gag récurrent, habillage, compteur), `conte/autoecole`, `conte/poirville` |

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



## A — « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (`supermarche-caddie`, monde `supermarche`)

Twist (ne jamais le dévoiler avant S6) : un vieux caddie rouillé NUMÉRO 7 suit le narrateur depuis toujours, alors qu'il n'a jamais
abandonné de caddie. Il essaie de le perdre, le caddie revient toujours et finit par le pousser à travers le magasin jusqu'à la CAISSE 7.
Une vieille caissière pose sa main sur la poignée : « c'est le caddie où je t'ai laissé ». Vingt-cinq ans plus tôt, jeune mère sans rien,
elle a déposé son bébé (le narrateur) dans ce caddie à l'entrée pour qu'une famille meilleure le trouve. Le caddie ne voulait pas revenir
vide ; elle tenait la caisse 7 depuis, pour être là au retour. Quand il pose sa main à côté de la sienne, le caddie s'arrête enfin.
Émotion sobre, jamais misérabiliste ; personne n'est ridiculisé.

### Identité visuelle
Un GRAND SUPERMARCHÉ de quartier original et crédible (nom inventé « MARCHÉ DU PONT », jamais de vraie enseigne) :
- façade vitrée, portes automatiques coulissantes, enseigne lumineuse, PARKING avec abris à caddies, colline derrière avec une route ;
- intérieur : longues allées de rayons (conserves colorées, paquets de céréales, bouteilles, fruits et légumes en cagettes, rayon
  boulangerie), étiquettes de prix, pancartes suspendues « FRUITS », « SURGELÉS », « ÉPICERIE » ; néons au plafond, sol carrelé brillant ;
- la CHAMBRE FROIDE (porte métallique, givre, lumière bleutée) ;
- une rangée de CAISSES numérotées (panneaux lumineux 1 à 8 au-dessus), tapis roulants ; la CAISSE 7 au bout, un peu à l'écart, éclairée
  par une seule lampe chaude, sans file d'attente.
Palette : jour (S1–S4, lumière blanche des néons, parking ensoleillé), SOIR après la fermeture (S5–S9 : magasin à moitié éteint, une rangée
de néons sur deux, reflets sur le carrelage, la lampe chaude de la caisse 7). Flash-back S7 : teinte sépia/dorée douce, 25 ans plus tôt.

### Le CADDIE n°7 (personnage à part entière)
Caddie métallique vieux et rouillé, une roue qui grince, grande plaque « 7 » sur la poignée (lisible), poignée rouge écaillée. Il se
déplace SEUL (petites embardées « vivantes », il s'arrête et repart comme un chien qui attend) ; quand il est pressé, il accélère et cogne
les talons du narrateur (petit sursaut du narrateur). Les autres caddies du magasin sont neufs et brillants : le 7 se reconnaît au premier
coup d'œil.

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (~25 ans) : blouson en jean, sweat moutarde, bonnet gris, sac de courses en toile ; visage expressif.
- **LA CAISSIÈRE** (~50–55 ans, « vieille » pour lui) : blouse de travail bordeaux avec badge sans nom lisible (ou « 7 »), cheveux gris
  courts, petites lunettes, mains qui tremblent ; regard qui reconnaît.
- **La JEUNE MÈRE** du flash-back (la même caissière 25 ans plus tôt) : même coupe mais cheveux bruns, manteau beige usé, écharpe ; elle
  pose un petit bébé emmailloté (couverture jaune) dans le caddie 7 neuf à l'entrée, l'embrasse sur le front et s'éloigne en se retournant.
- **LE VOISIN** (S2) : moustachu en robe de chambre, en pyjama devant sa porte la nuit, le caddie qui cogne contre sa porte.
- **Clients et figurants** : clients avec caddies neufs, un vigile, un employé qui range les rayons.

### Scènes (instants : voir `npx tsx scripts/mots.ts supermarche-caddie`)
- **S1, accroche 0–3 s.** Image 0 intrigante : sur le PARKING, un caddie abandonné qui roule SEUL et rejoint son propriétaire (un client
  qui charge sa voiture et sursaute) ; enseigne du supermarché visible. Panneau inventé lisible près de l'entrée : « UN CADDIE ABANDONNÉ
  REVIENT TOUJOURS » (court, mesuré).
- **S2.** Gag doux : la NUIT, le voisin en robe de chambre ouvre sa porte, un caddie cogne contre elle (bonk, bonk) ; plan large de la rue.
- **S3.** Le narrateur dans les allées, et derrière lui, à distance, le vieux caddie 7 qui le suit ; insert de la plaque « 7 » rouillée
  (gros plan autorisé) ; il se retourne, le caddie s'arrête net.
- **S4, le perdre.** Montage rapide : il l'enchaîne à un abri du parking (cadenas) ; il le pousse du haut de la colline (le caddie dévale) ;
  il l'enferme dans la chambre froide (givre) ; puis chaque matin le caddie l'attend devant les portes automatiques (plan large, portes qui
  s'ouvrent sur lui).
- **S5, escalade.** Le caddie accélère et lui cogne les talons. Le soir, magasin presque éteint : le caddie le POUSSE à travers tout le
  magasin (plans larges des allées qui défilent, rythme qui accélère), jusqu'à la caisse 7, seule allumée, sans personne dans la queue.
- **S6, la caissière.** Elle est assise à la caisse 7. Elle voit le caddie, se lève lentement, pose une main tremblante sur la poignée ;
  plan moyen des deux + caddie ; elle parle (bouche qui bouge).
- **S7, flash-back.** Teinte sépia douce : la jeune mère, 25 ans plus tôt, à l'entrée du même magasin (plus neuf), dépose le bébé dans le
  caddie 7 neuf et brillant, l'embrasse sur le front, part en se retournant. Retour au présent sur le narrateur qui comprend (gros plan
  d'émotion autorisé).
- **S8.** Plans des deux mains et du caddie. La caissière, derrière sa caisse, a vieilli là : on peut montrer en fondu enchaîné les
  saisons/années sur la caisse 7 (calendrier qui défile, décorations différentes), toujours elle, qui regarde l'entrée.
- **S9.** Il pose sa main à côté de la sienne sur la poignée ; la roue grinçante s'arrête, le caddie s'immobilise pour la première fois
  (plan moyen puis plan large final de la caisse 7 éclairée dans le magasin sombre). Question finale affichée par le moteur.
  `appel_abonne: false`.

### Sons
Bip de caisse, grincement de la roue du caddie 7 (motif reconnaissable à chaque apparition), roulement de roulettes sur carrelage et sur
bitume, portes automatiques (souffle), bourdonnement des néons, ambiance de magasin (annonces sans paroles = simple « ding-dong »),
cadenas et chaîne, caddie qui dévale (fracas métallique plafonné), porte de chambre froide (clac + souffle froid), bonk sur la porte du
voisin, cœur qui bat discret en S6.
« Numbers » discrète : curieuse (S1–S3), tendue (S4–S5), suspendue (S6), tendre et chaude (S7–S9).

## B — « Règle n°12 de la ville : chacun doit tenir son ombre en laisse » (`regle-ombre`, monde `ombres`)

Twist (ne pas le dévoiler avant S5–S7) : chacun tient son OMBRE en laisse ; au coucher du soleil les ombres s'allongent et tirent comme des
chiens ; une ombre échappée ne revient jamais. L'ombre du narrateur ne tire jamais, mais sa mère tient sa laisse avec lui chaque soir à deux
mains, et ELLE N'A PAS D'OMBRE. Le soir de la fête, la laisse casse ; l'ombre fuit à travers la ville ; dans une vitrine, il voit qu'elle a
des cheveux longs et une robe : ce n'est pas lui. L'ombre s'arrête aux pieds de sa mère, « exactement à sa place ». Il est né sans ombre ;
ici, la ville efface un enfant sans ombre ; le jour de sa naissance, sa mère lui a donné la sienne et vit depuis « à moitié effacée ». Elle
renoue la laisse à son poignet : « garde-la, moi, je t'ai ». Il marche désormais tout près d'elle pour que leur ombre les couvre tous les deux.

### Identité visuelle
Une ville ORIGINALE de canaux et de ponts, en briques ocre et rouges, toits pointus d'ardoise, volets turquoise, quais pavés, réverbères à
globe, une PLACE avec un cadran solaire géant au centre (horloge d'ombre) et des PIQUETS à anneaux sur les trottoirs pour attacher les
ombres, comme on attache des chiens. Lumière : soleil bas, très RASANT (S1–S4), qui fait de longues ombres nettes ; coucher orange puis
rouge (S2, S4 « au dernier rayon »), crépuscule bleu (S5–S6), nuit douce avec lampadaires (S7–S9).
Palette différente du lot 26 (pas pastel) : brique, cuivre, turquoise, ombres violettes.

### Mécanique visuelle de la règle (immédiatement compréhensible, c'est LE cœur visuel)
- Les OMBRES sont des silhouettes plates, noires et nettes, posées au sol (quad très légèrement décollé, ≥ 0,03 u, jamais coplanaire),
  qui ont la forme exacte de leur propriétaire (dérivée de sa silhouette), ET elles sont « vivantes » : elles bougent un peu
  indépendamment, se cabrent, tirent.
- Une LAISSE (fine corde rouge en tube) relie le poignet de chaque habitant au « cou » de son ombre au sol.
- Au coucher du soleil, les ombres s'ALLONGENT énormément et TIRENT : les vieux s'accrochent aux lampadaires, les enfants glissent sur les
  pavés tirés par leur ombre (gag doux, pas violent).
- Une ombre libre (S4–S6) court sur le sol, monte sur les murs, les toits, glisse sur l'eau du canal, passe sous le pont.
- La mère n'a PAS d'ombre : partout où la lumière tombe, elle seule n'en projette pas (à rendre très lisible : plan où tout le monde a son
  ombre sauf elle). En S7–S8 elle paraît « à moitié effacée » : légèrement translucide / pâle (avatar `fantome` léger ou opacité ~0,6),
  JAMAIS effrayante.
- Panneau inventé lisible : « RÈGLE N°12 : TIENS TON OMBRE EN LAISSE ».

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (~12–13 ans) : ciré jaune, pantalon gris, bottes vertes, cheveux roux courts ; laisse rouge au poignet droit.
- **SA MÈRE** (~40 ans) : longue robe bleu nuit, châle crème, CHEVEUX LONGS bruns détachés — sa silhouette (cheveux longs + robe) est
  exactement celle de l'ombre du narrateur. Pas d'ombre au sol. Visage doux, inquiet le soir.
- **L'OMBRE du narrateur** : silhouette de femme (cheveux longs, robe) — tant que le twist n'est pas révélé, on la montre surtout de loin,
  déformée par l'allongement du coucher, ou partiellement : la révélation nette est dans la VITRINE en S5 (reflet de l'ombre debout sur
  la vitrine éclairée, cheveux longs + robe, bien lisible, plan-clé ≥ 1,2 s).
- **Habitants** : vieux monsieur au chapeau accroché à un lampadaire, enfants traînés, marchande de fleurs, musiciens de la fête.

### Scènes (instants : voir `npx tsx scripts/mots.ts regle-ombre`)
- **S1, accroche 0–3 s.** Image 0 : la place au soleil rasant, des habitants qui promènent leurs OMBRES en laisse comme des chiens (une
  ombre qui tire, l'autre qui « renifle »). Panneau « RÈGLE N°12 » lisible.
- **S2, le coucher.** Les ombres s'allongent et tirent : vieux accrochés aux lampadaires, enfants traînés sur des rues entières (plans
  larges, gag doux).
- **S3, ma mère.** Le narrateur et sa mère sur le quai, au coucher : elle tient la laisse AVEC lui, à deux mains. Plan qui montre clairement
  qu'elle n'a pas d'ombre (tout le monde en a une, sauf elle). L'ombre du narrateur ne tire jamais : elle reste sagement collée à lui.
- **S4, la laisse casse.** Fête sur la place (guirlandes, lanternes, musiciens), le narrateur seul. Au dernier rayon (soleil qui disparaît
  derrière les toits), la laisse CASSE (petit claquement, bout de corde qui fouette), l'ombre s'arrache du trottoir et file.
- **S5, la poursuite.** Rythme rapide : l'ombre court sur les toits, le long du canal (reflet), sous le pont ; il court après. Plan-clé :
  dans une VITRINE éclairée, la silhouette entière de l'ombre : cheveux longs, robe. Ce n'est pas lui (gros plan de son visage qui comprend).
- **S6, à sa place.** Devant la maison (porte turquoise, lanterne) : l'ombre s'arrête aux pieds de la mère et s'allonge « exactement à sa
  place » (elle s'ajuste à sa silhouette, enfin la mère a une ombre). La mère s'agenouille.
- **S7, révélation.** Flash-back doux (teinte dorée) : une chambre d'hôpital ou de maison, un bébé dans un berceau SANS ombre sous la
  lampe ; la jeune mère détache son ombre du sol et la pose sous le bébé (geste lumineux). Retour : la mère, pâle, à moitié effacée.
- **S8.** Elle renoue la laisse au poignet du narrateur (gros plan des mains autorisé), lui dit « garde-la ». Puis plan large : ils marchent
  côte à côte, collés, et UNE SEULE ombre les couvre tous les deux.
- **S9, appel + question.** Pendant « Pas abonné ? La ville t'efface. Règle n°13, demain. », l'ANIMATION D'ABONNEMENT du moteur joue
  (`appel_abonne: true`, voir `conte/plomb`) : garder un plan calme, le bas-centre dégagé, et un panneau lisible « RÈGLE N°13 / DEMAIN »
  (affiche sur un mur ou panneau de quai). Option : sur « La ville t'efface », un figurant sans ombre au loin qui s'efface en fondu (court,
  doux). Dernier plan large de la ville de nuit et des deux silhouettes avec leur ombre unique pour la question finale.

### Sons
Pavés, petits « grrr » feutrés et frottements soyeux pour les ombres qui tirent (synthèse douce, pas de cri d'animal réel), claquement de
la laisse qui casse, vent, eau du canal, cloche de la place, accordéon/fanfare originale simple de la fête, pas qui courent, « fwish »
quand l'ombre passe d'une surface à l'autre, souffle lumineux au flash-back, cœur discret en S5.
« Numbers » discrète : curieuse (S1–S2), inquiète (S3), urgente (S4–S5), suspendue (S6), tendre et ample (S7–S9).

## C — « Le lutin a pété un câble » (`humour-lutin`, monde `lutin`) — HUMOUR, 3 voix : `heros`, `lutin`, `pere_noel`

Le scénario est IMPOSÉ par le propriétaire : respecter l'ordre des gags et le retournement. Les répliques sont dans le récit (avec `qui`) et
le minutage (`repliques`). Sketch 100 % comique, jamais triste, chaleureux, Noël.

### Lieu
Une MAISON DE NOËL chaleureuse, originale, en blocs : maison à colombages sous la neige (extérieur visible par les fenêtres : neige qui tombe,
jardin, traîneau en S7–S8), intérieur en coupe ou en pièces ouvertes, bien éclairé (lumière chaude, guirlandes lumineuses, sapin décoré,
cheminée avec bûches, chaussettes accrochées) :
- la CUISINE (plafond d'où pendent des DIZAINES de cuillères et fourchettes suspendues à des fils ; plan de travail ; FRIGO NOUÉ d'un énorme
  ruban rouge avec nœud ; étagère de boîtes de céréales et des céréales TRIÉES en petits tas parfaitement alignés par couleur) ;
- la CHAMBRE / DRESSING (armoire dont tous les vêtements sont emballés en paquets-cadeaux, avec étiquettes ; chaussettes avec carte « JOYEUX
  PIED ! » lisible) ;
- le SALON (la CHAISE emballée en cadeau avec un énorme nœud et une étiquette « 1 AN — NE PAS OUVRIR AVANT MINUIT » ; un PARCOURS DE
  GUIRLANDES tendues entre les murs, homologué, avec un panneau « PARCOURS HOMOLOGUÉ » et une banderole d'arrivée ; la porte des TOILETTES
  au bout, papier toilette emballé avec étiquette « N°001 ») ;
- l'ENTRÉE / JARDIN : porte d'entrée, neige, le TRAÎNEAU rouge du Père Noël (S7), puis EMBALLÉ en cadeau géant avec un nœud de travers (S8).
Plein « jour d'hiver » lumineux + lumières chaudes intérieures ; couleurs vives (rouge, vert, or, blanc).

### Personnages (apparence identique d'un plan à l'autre)
- **LE HÉROS** (`heros`) : ~30 ans, personnage cubique en pyjama rayé bleu et blanc, chaussons, cheveux en pétard ; réactions faciales et
  physiques TRÈS exagérées (yeux énormes, bouche grande ouverte, bras au ciel, tombe sur les fesses). S8 : il porte un BONNET VERT de lutin à
  grelot.
- **LE LUTIN** (`lutin`) : petit (échelle ~0,65), costume vert et rouge impeccable, bonnet pointu à grelot, oreilles pointues, chaussures
  recourbées, mètre ruban et presse-papiers ; une petite CLOCHE dorée à la main qu'il secoue (DING !) à chaque « SURPRISE ! » ; sourire
  fier, sourcils très expressifs ; il apparaît d'un coup (pop, étincelles dorées) aux endroits les plus inattendus (dans l'armoire, sous la
  table, au plafond parmi les cuillères).
- **LE PÈRE NOËL** (`pere_noel`) : grand, manteau rouge, ceinture noire, grande barbe blanche, rire « Ho ho ho », bienveillant ; apparaît
  par la porte d'entrée en S7 avec de la neige derrière lui (pas de logo, pas de marque).
- **Le CHAT** (S6) : un chat orange emballé dans un paquet-cadeau avec un double nœud, seule la tête qui dépasse, l'air content ; la
  GRAND-MÈRE (S6) : une mamie emballée jusqu'au cou dans du papier cadeau, assise dans un fauteuil, qui sourit et fait coucou (gag bref).
Les personnages parlent : bouche qui bouge selon `repliques` (voir `conte/permisparler`).

### Gag récurrent : la CLOCHE et « SURPRISE ! »
À chaque « SURPRISE ! » : DING de cloche, pop du lutin avec étincelles dorées, coup de zoom comique. Le moteur affiche déjà en haut à droite
le compteur « SURPRISES » (habillage du récit : 1, 2, 3, STOP, 4). En S6, le lutin commence « SURPRI… » et le héros lui ARRACHE la cloche
(gros plan de gag autorisé). En S8, c'est le HÉROS qui crie « SURPRISE ! » en secouant la cloche.

### Scènes et timing (les instants exacts viennent de `npx tsx scripts/mots.ts humour-lutin`)
- **S1 (0–9 s).** Image 0 : le héros en pyjama dans la cuisine, le lutin qui POP derrière lui avec sa cloche ; « SURPRISE ! » : la caméra
  lève les yeux vers le plafond couvert de couverts suspendus. « Pourquoi mes couverts ont déménagé ? » ; le lutin, fier : « Rangement
  vertical. »
- **S2 (9–20 s).** Il ouvre l'armoire : vêtements EMBALLÉS. « Dressing prêt à offrir ! » (le lutin sort de l'armoire). Les chaussettes ont
  une carte « JOYEUX PIED ! » (insert lisible).
- **S3 (20–29 s).** Il s'assoit : la chaise est un cadeau, elle se dérobe (ou s'enfonce dans le papier), DING « SURPRISE ! », il TOMBE sur
  les fesses (gag physique). Étiquette « NE PAS OUVRIR AVANT MINUIT » lisible.
- **S4 (29–39 s).** Pressé (il se tient le ventre, jambes croisées), il traverse le salon dans le PARCOURS DE GUIRLANDES : il se retrouve
  SUSPENDU, emmêlé dans les guirlandes lumineuses, le lutin chronomètre ; « Parcours homologué ! ». Le papier toilette emballé et numéroté.
- **S5 (39–50 s).** Cuisine : céréales triées en rangées parfaites (le lutin à la pince à épiler), FRIGO NOUÉ d'un ruban géant. « C'EST
  TOI, LE DÉSORDRE ! » : le héros explose (veine, bras au ciel, cheveux dressés).
- **S6 (50–62 s).** Le lutin lève sa cloche (« SURPRI… ») : le héros la lui PREND (gros plan). « FINI, LES SURPRISES ! ». Le lutin,
  outré, sort une lettre de démission, menton levé : « Je démissionne… ». « Tu as emballé mon chat, et ma grand-mère ! » : gags du chat et
  de la mamie emballés. Le lutin part par la porte, la tête haute.
- **S7 (62–71 s).** La porte s'ouvre : le PÈRE NOËL (neige, rire « Ho ho ho ! »). Il pose la main sur l'épaule du héros : « Tu le
  remplaces ? » — « Moi ? » (gros yeux). « Tu as pris sa cloche. Chez nous, ça vaut contrat. »
- **S8 (71–81 s).** Le héros en BONNET VERT crie « SURPRISE ! » (DING), dehors dans la neige : le TRAÎNEAU est EMBALLÉ en cadeau géant
  (plan large). Le Père Noël, bouche bée : « Il est… emballé ? » — « Prêt à offrir ! ». Le LUTIN revient (pop) et critique le nœud,
  mètre ruban à la main : « Le nœud est de travers ! » (le nœud est visiblement de travers). Le héros pose la question finale face caméra.

### Musique et sons
« Numbers » TRÈS discrète sous les voix (ducking fort), tapis continu, jamais de silence complet (pas de jingle connu, pas de chanson de
Noël existante). Sons synthétisés : DING de cloche (le son-signature, clair, toujours le même), pop + scintillement d'apparition, froissement
de papier cadeau, ruban qui se serre (« zzzip »), cliquetis des couverts suspendus, chute sur les fesses (boum feutré + ressort), guirlandes
qui s'emmêlent, frigo qui « grince » sous le nœud, rire de Père Noël = sa voix (pas de son), clochettes de traîneau originales, vent de
neige, porte, petit « tadaa » final ironique.

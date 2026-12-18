# Régie — lot 28 (jeudi 17 déc. 2026) : A le musée des cœurs · B règle n°13 (les bougies) · C la musique d'entrée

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
| A | `musee-coeur` | `musee` | 58 | 75,5 s | `conte/supermarche` (lot 27 A : cinéma, émotion, grand intérieur, flash-back), `conte/cimetiere`, `conte/poirville/plans.ts` (`large()`, `moyen()`) |
| B | `regle-bougie` | `bougies` | 59 | 73,2 s | `conte/ombres` (lot 27 B : ville, règle, nuit, appel d'abonnement en mode cinéma), `conte/plomb`, `conte/poirville/plans.ts` |
| C | `humour-musique-entree` | `entree` | 60 | 86,6 s (8 voix) | `conte/lutin` (lot 27 C : humour, voix multiples, gag récurrent, habillage, compteur), `conte/permisparler`, `conte/poirville` |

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




## A — « Dans ce musée, on expose le battement de cœur de chaque visiteur » (`musee-coeur`, monde `musee`)

Twist (ne jamais le dévoiler avant S6–S7) : dans ce musée, la main posée à l'entrée enregistre le battement de cœur du visiteur, qui
rejoint la grande salle où des milliers de cœurs lumineux battent dans le noir ; deux cœurs identiques, c'est interdit. Quand le narrateur
(19 ans) pose la main, toutes les alarmes hurlent : son cœur est DÉJÀ exposé, vitrine 214, enregistré il y a 19 ans, celui de Théo, 8 ans.
La nuit, il revient : la vitrine bat plus fort à son approche, toute la salle se met à battre avec elle. La gardienne de nuit est là, main
posée sur le verre, comme chaque soir depuis 19 ans. Elle voit la cicatrice sur sa poitrine (il l'a depuis qu'il est bébé) et pleure :
Théo était son fils, mort dans un accident à 8 ans ; elle a accepté que son cœur sauve un bébé inconnu : le narrateur. Elle a gardé le
battement ici en espérant qu'un jour l'alarme sonne. Elle pose la main sur sa poitrine et entend son fils. Émotion sobre, jamais morbide :
aucun organe réaliste, aucune opération montrée, aucun sang.

### Identité visuelle
Un GRAND MUSÉE original (nom inventé « MUSÉE DES BATTEMENTS », jamais de vrai musée) :
- HALL d'entrée monumental : colonnes, sol de marbre en damier, grand escalier, verrière ; au centre la BORNE : une plaque de verre
  lumineuse où l'on pose la main (contour de main dessiné, ligne de lumière qui balaie). Panneau inventé lisible :
  « DEUX CŒURS IDENTIQUES : INTERDIT » (court, mesuré).
- La GRANDE SALLE DES CŒURS (le cœur visuel de la vidéo) : immense salle sombre, des milliers de petites VITRINES de verre sur des
  étagères, des colonnes et des balcons à plusieurs niveaux ; dans chacune, un CŒUR LUMINEUX stylisé (forme de cœur en blocs, rouge
  rubis, PAS anatomique) qui pulse, chacun à son rythme ; étiquettes numérotées. Quand un nouveau cœur arrive, une petite lueur vole
  de la borne jusqu'à sa vitrine.
- La VITRINE 214 : sur un socle à part, éclairée d'un cône de lumière, étiquette lisible « 214 — THÉO, 8 ANS » (insert, gros plan
  autorisé) ; son cœur bat plus fort quand le narrateur approche.
- Autres salles pour varier les plans : galerie de TABLEAUX originaux (paysages et portraits abstraits en blocs, cadres dorés, aucun
  tableau célèbre), sculptures abstraites en décor, long COULOIR à tapis rouge, banquettes de velours, cordons rouges.
- ALARME : gyrophares rouges, volets lumineux, panneau « ALERTE : CŒUR EN DOUBLE », gardiens qui accourent (S3).
Palette : jour (S1–S3 : lumière blanche de la verrière, marbre clair, éclat rouge des cœurs), NUIT (S4–S9 : salle sombre seulement
éclairée par les cœurs, rayons de lune par la verrière, lampe torche). Flash-back S7 : teinte sépia/dorée douce, 19 ans plus tôt.

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (19 ans) : sweat zippé bleu pétrole, jean, baskets blanches, cheveux noirs bouclés courts ; en S6 le haut du sweat
  est ouvert et on voit une fine CICATRICE verticale claire au milieu de la poitrine, sur un t-shirt à col en V (sobre, lisible de loin).
- **LA GARDIENNE DE NUIT** (~50 ans) : uniforme bleu marine, badge doré, cheveux gris en chignon, lampe torche ; visage doux et
  fatigué, mains qui tremblent.
- **Flash-back S7** : la même femme 19 ans plus tôt (cheveux bruns, manteau beige) qui tient la main de **THÉO** (8 ans, pull rouge,
  casquette jaune, sourire) ; puis un couloir d'hôpital doux et lumineux : une infirmière, une COUVEUSE avec un BÉBÉ ; une petite lumière
  en forme de cœur passe de la silhouette dorée de Théo jusqu'au bébé (métaphore douce, jamais médicale).
- **Gardiens** (S3), visiteurs, un guide avec un groupe, figurants qui marchent et regardent les vitrines.

### Scènes (instants : voir `npx tsx scripts/mots.ts musee-coeur`)
- **S1, accroche 0–3 s.** Image 0 intrigante : la GRANDE SALLE DES CŒURS (plan large), des milliers de cœurs qui pulsent dans le noir,
  un visiteur au premier plan regarde. Puis le panneau « DEUX CŒURS IDENTIQUES : INTERDIT ».
- **S2.** Hall : une visiteuse pose la main sur la borne, ligne de lumière, une lueur vole jusqu'à la grande salle et allume une vitrine.
- **S3.** Le narrateur pose la main : TOUTES les alarmes (gyrophares, panneau « ALERTE »), les gardiens accourent ; la vitrine 214 s'allume
  seule dans la salle ; insert de l'étiquette « 214 — THÉO, 8 ANS ».
- **S4.** On l'escorte dehors (plan large du hall). La NUIT : il revient (porte de service, lampe de poche), avance dans la salle ; la
  vitrine 214 bat plus fort à chaque pas ; puis TOUTES les lumières de la salle battent avec elle (vague de lumière rouge, moment fort).
- **S5.** Plan large : la gardienne de nuit devant la vitrine, la main sur le verre ; il s'arrête derrière elle.
- **S6.** Elle se retourne ; plan moyen des deux ; elle voit la cicatrice (insert sobre autorisé) ; elle pleure (larmes, mains à la bouche).
- **S7.** Flash-back sépia : elle et Théo qui marchent main dans la main devant le musée ; puis le couloir d'hôpital, la lumière en forme
  de cœur qui va jusqu'au bébé dans la couveuse ; retour au présent sur le visage du narrateur qui comprend (gros plan d'émotion autorisé).
- **S8.** Elle, seule, chaque nuit, devant la vitrine 214 : fondus enchaînés des années (lune/saisons par la verrière, elle qui vieillit
  un peu), elle qui regarde l'alarme éteinte.
- **S9.** Elle pose la main sur sa poitrine : la vitrine 214 et sa poitrine pulsent EN MÊME TEMPS (même lumière) ; plan moyen puis plan
  large final de la salle sombre avec les deux silhouettes. Question finale affichée par le moteur. `appel_abonne: false`.

### Sons
Battements de cœur (un tapis de milliers de battements doux et décalés dans la grande salle ; le battement de la 214 reconnaissable,
plus présent), alarme plafonnée (0,3–0,4), pas qui résonnent sur le marbre, cordon/porte, clic de lampe torche, verre qu'on touche,
souffle de lumière quand un cœur vole, bip doux d'hôpital lointain dans le flash-back, silence stratégique (coussin seul) juste avant
« Moi. » en S7.
« Numbers » discrète : mystérieuse (S1–S2), alarme/tension (S3–S4), suspendue (S5–S6), tendre et ample (S7–S9).

## B — « Règle n°13 de la ville : une bougie par habitant devant sa porte » (`regle-bougie`, monde `bougies`)

Twist (ne pas le dévoiler avant S7) : chaque soir, on allume une bougie par habitant devant sa porte ; une bougie de trop, et les
VEILLEURS viennent la souffler. Le narrateur et sa mère sont deux, mais elle en allume TROIS, et la troisième flamme se penche toujours
vers lui. Les voisins chuchotent, les veilleurs frappent trois soirs de suite. Le soir de ses 12 ans, il a honte et souffle lui-même la
troisième flamme : un froid terrible, comme si quelqu'un lâchait sa main. Sa mère sort en courant, la rallume à genoux dans la neige et
avoue : ils étaient JUMEAUX, sa sœur n'a vécu qu'une minute et pendant cette minute elle a tenu son doigt. Depuis 12 ans, la mère allume
sa bougie pour que la ville ne l'oublie pas, et la flamme se penche vers lui parce que sa sœur ne l'a jamais lâché. Ce soir, c'est lui
qui allume les trois bougies. Doux, jamais effrayant ; les veilleurs sont stricts mais pas des monstres.

### Identité visuelle
Une petite ville ORIGINALE de montagne en hiver : rues en pente pavées et enneigées, maisons de pierre grise et de bois aux portes de
couleurs vives (rouge, jaune, vert), toits lourds de neige, escaliers, une fontaine gelée sur une petite place, une tour à horloge.
Devant CHAQUE porte, des BOUGIES dans des photophores de verre posés sur le seuil : à la nuit tombée, toute la rue scintille de centaines
de flammes (c'est LA signature visuelle). Panneau inventé lisible sur la place : « RÈGLE N°13 : UNE BOUGIE PAR HABITANT ».
- La MAISON du narrateur : porte bleu clair, numéro « 12 », lanterne, TROIS photophores sur la marche.
- La TROISIÈME FLAMME : elle se PENCHE vers le narrateur où qu'il soit (elle suit ses déplacements comme une boussole) ; c'est le détail
  qu'on doit comprendre en un coup d'œil (plans où il bouge et la flamme le suit).
- Les VEILLEURS : grandes silhouettes en longs manteaux gris anthracite, chapeaux ronds à large bord, écharpes, une lanterne à la
  ceinture, un long ÉTEIGNOIR de laiton (perche avec une petite cloche au bout) et un grand registre où ils cochent les flammes.
Lumière : crépuscule bleu (S1–S2), nuit bleu profond éclairée par les flammes chaudes (S3–S6, S8–S9), neige qui tombe doucement.
Flash-back S7 : chambre de maternité dorée et douce.

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (11–12 ans) : bonnet jaune moutarde, manteau vert sapin, écharpe rayée rouge et blanc, moufles grises, bottes.
- **SA MÈRE** (~40 ans) : manteau de laine rouge brique, longue tresse châtain, mitaines, visage doux et inquiet.
- **LES VEILLEURS** (2 ou 3) : voir ci-dessus, toujours identiques.
- **Les VOISINS** : visages derrière les rideaux (lumière chaude), une voisine qui chuchote à une autre sur un seuil.
- **Flash-back S7** : la mère plus jeune dans un lit de maternité, DEUX bébés dans un même berceau (couvertures jaune et rose) ; la
  minuscule main de la petite sœur qui serre le doigt du petit frère (insert, gros plan autorisé) ; une petite horloge au mur.

### Scènes (instants : voir `npx tsx scripts/mots.ts regle-bougie`)
- **S1, accroche 0–3 s.** Image 0 : une rue entière qui scintille de bougies devant chaque porte ; un veilleur souffle d'un coup une
  bougie en trop avec son éteignoir (petit nuage de fumée) ; panneau « RÈGLE N°13 » lisible.
- **S2.** Les veilleurs remontent la rue, comptent les flammes, cochent le registre, maison par maison (plans larges).
- **S3.** Devant chez eux : la mère allume trois bougies ; plan qui montre clairement « deux personnes, trois flammes » ; la troisième
  flamme se penche vers lui et le suit quand il bouge.
- **S4.** Voisins derrière les rideaux ; les veilleurs frappent à la porte (trois soirs : fondus nuit/neige) ; la mère rallume la bougie,
  mains tremblantes.
- **S5.** Son anniversaire (gâteau avec 12 bougies à la fenêtre, guirlande « 12 ANS ») ; il sort, a honte, souffle la troisième flamme :
  souffle de givre bleu qui court sur la neige, il regarde sa main vide (gros plan autorisé), frisson.
- **S6.** La mère sort en courant (porte qui s'ouvre, lumière chaude), s'agenouille dans la neige et rallume la bougie ; la flamme se
  penche de nouveau vers lui.
- **S7.** Flash-back doré : maternité, deux bébés, la petite main qui tient le doigt ; horloge ; douceur. Retour : la mère et lui à
  genoux devant les trois bougies.
- **S8.** Montage doux des années : chaque soir la mère allume la bougie, l'enfant grandit (bébé dans ses bras, enfant de 5 ans, 12 ans),
  la flamme se penche toujours vers lui.
- **S9, appel + question.** Il allume lui-même les trois bougies. Pendant « Deviens habitant de la ville : abonne-toi. Règle n°14,
  demain. », l'ANIMATION D'ABONNEMENT du moteur joue (`appel_abonne: true`, voir `conte/ombres` et `conte/plomb`) : garder un plan calme,
  le bas-centre dégagé, et un panneau lisible « RÈGLE N°14 / DEMAIN » (affiche sur un mur de la place). Dernier plan large de la rue
  scintillante, la troisième flamme penchée vers lui, pour la question finale.

### Sons
Crépitement doux des flammes, pas dans la neige, vent d'hiver léger, cloche de la tour (heure), petit « tinc » de l'éteignoir et
« pfff » de la flamme soufflée, coups à la porte (plafonnés), chuchotements (souffles sans paroles), rafale de froid givrant en S5,
porte qui s'ouvre, souffle lumineux et petite boîte à musique originale dans le flash-back, cœur discret en S6.
« Numbers » discrète : curieuse (S1–S2), inquiète (S3–S4), froide et tendue (S5), suspendue (S6), tendre et ample (S7–S9).

## C — « Tout le monde a une musique d'entrée… sauf moi ! » (`humour-musique-entree`, monde `entree`) — HUMOUR, 8 voix

Voix : `heros`, `policier`, `boulanger`, `maire`, `vendeuse`, `serveur`, `cliente`, `habitant`. Sketch 100 % comique, jamais triste.
Les répliques sont dans le récit (avec `qui`) et le minutage (`repliques`). Les PAUSES entre répliques (1 à 1,7 s) sont faites pour les
MUSIQUES D'ENTRÉE et le BRUIT D'IMPRIMANTE : chaque musique/bruit doit tomber EXACTEMENT dans ces trous (repères [scène, mot]).

### Concept
Dans la ville de « BOURG-FANFARE » (nom inventé), quand quelqu'un ENTRE quelque part, une enceinte municipale au-dessus de la porte joue
SA musique d'entrée : policier = fanfare de super-héros, boulanger = riff de guitare rockstar, maire = orchestre complet. Le héros, lui,
déclenche TOUJOURS le même bruit d'IMPRIMANTE EN PANNE (« krrr… tac-tac-tac… biiip »), de plus en plus ridicule (magasin → restaurant
→ mairie → entrée spectaculaire). Il craque, force la console sonore municipale et appuie sur le bouton « HÉROS » : musique épique…
mais le lendemain, TOUTE la ville a son bruit d'imprimante : tout le monde marche, danse et se bagarre en rythme. Dernière réplique :
« Bon… au moins maintenant, tout le monde est comme moi. » puis la question.

### Lieu (une seule ville, plusieurs entrées)
Rue principale colorée et ensoleillée, façades en blocs aux couleurs vives, auvents rayés, pavés, lampadaires, arbres ronds :
- la PLACE (fontaine, kiosque, pigeons en blocs) ;
- l'ÉPICERIE « ÉPICERIE BOUM » (comptoir, caisse, rayons colorés) ;
- le RESTAURANT « CHEZ TONTON » (nappes à carreaux rouges, tables avec clients, assiettes) ;
- la MAIRIE (escalier, colonnes, horloge, drapeau inventé, grande porte, hall avec tapis rouge) ;
- la BOULANGERIE (vitrine pleine de croissants et de baguettes) ;
- la SALLE DE LA CONSOLE SONORE MUNICIPALE (S7, la nuit) : énorme table de mixage avec des dizaines de curseurs lumineux, des écrans
  avec des noms d'habitants, et un gros bouton rouge « HÉROS » sous un capot de verre.
Au-dessus de CHAQUE porte, une ENCEINTE MUNICIPALE (haut-parleur rétro en blocs, avec une petite lumière). Aucun logo, aucune marque.

### Gag visuel ET sonore (le cœur de la vidéo)
- Musique d'une star : une BANDEROLE lumineuse s'affiche au-dessus de la porte (« ♪ SUPER-HÉROS », « ♪ ROCKSTAR », « ♪ ORCHESTRE »),
  avec l'effet qui va avec : cape qui flotte et vent (policier), projecteurs et fumée de concert (boulanger), tapis rouge et confettis
  (maire). Les gens applaudissent.
- Le héros : la banderole affiche « ♪ IMPRIMANTE EN PANNE » avec un voyant d'erreur clignotant, et l'enceinte CRACHE des FEUILLES de
  papier. ESCALADE : magasin = une feuille qui lui tombe sur la tête ; restaurant = des feuilles dans les assiettes et un bourrage
  (voyant rouge) ; mairie = « PLUS D'ENCRE » et une cartouche qui lui tombe dessus ; entrée du siècle (fumée, lunettes noires, cape
  violette, il ouvre grand les portes de la place) = une AVALANCHE de papier qui l'ensevelit jusqu'au cou.
- S7 : clic sur « HÉROS » → musique ÉPIQUE, lumière dorée, cape qui flotte : « ENFIN ! ».
- S8 : le héros entre sur la place avec sa musique épique (banderole « ♪ ÉPIQUE »)… puis le policier entre : « ♪ IMPRIMANTE EN PANNE »,
  le boulanger sort, ses croissants font bip, le maire furieux ; puis TOUTE LA VILLE fait la « danse de l'imprimante » (mouvements
  saccadés en rythme : tac-tac-tac, biiip), même une bagarre de baguettes devant la boulangerie EN RYTHME ; pluie de feuilles. Le héros,
  satisfait, lunettes noires, dit sa dernière réplique puis la question face caméra.
- Le moteur affiche en haut à droite le compteur « IMPRIMANTE » (habillage : 1, 2, 3, 4, TOUS).

### Personnages (apparence identique d'un plan à l'autre)
- **LE HÉROS** (`heros`, ~30 ans) : chemise à carreaux orange, jean, baskets rouges, lunettes rondes, cheveux bruns en épi ; réactions
  TRÈS exagérées. À partir de S6 : cape violette et lunettes noires.
- **LE POLICIER** (`policier`) : uniforme bleu, casquette, grosse moustache, insigne inventé (étoile), pose de super-héros.
- **LE BOULANGER** (`boulanger`) : tablier et toque blancs, avant-bras pleins de farine, attitude de rockstar.
- **LE MAIRE** (`maire`) : costume gris, écharpe dorée en bandoulière, ventre rond, petites lunettes.
- **LA VENDEUSE** (`vendeuse`, épicerie) : gilet vert, chignon, crayon sur l'oreille.
- **LE SERVEUR** (`serveur`) : gilet noir, nœud papillon, plateau.
- **LA CLIENTE** (`cliente`, restaurant) : vieille dame au chapeau à fleurs.
- **L'HABITANT** (`habitant`, S6) : jeune, casquette, téléphone à la main.
Figurants nombreux qui bougent ; tous dansent en S8. Bouches qui bougent selon `repliques` (voir `conte/lutin` / `conte/permisparler`).

### Scènes et timing (instants exacts : `npx tsx scripts/mots.ts humour-musique-entree`)
- **S1 (0–10 s).** Image 0 forte : le policier qui entre sur la place sous sa musique de super-héros (cape de vent, banderole) pendant que
  le titre s'affiche ; « Police municipale, bonjour à tous ! ».
- **S2 (10–21 s).** Boulanger rockstar (projecteurs, fumée) puis maire et son orchestre (tapis rouge, confettis).
- **S3 (21–30 s).** « Et moi ? » : il entre dans l'épicerie → imprimante n°1, feuille sur la tête ; la vendeuse : « vous voulez votre
  ticket ? » ; « C'est MA musique ! » (gros plan de gag autorisé).
- **S4 (30–38 s).** Restaurant : il entre sur la pointe des pieds → imprimante n°2 : feuilles dans les assiettes, bourrage ; serveur et
  cliente.
- **S5 (38–46 s).** Mairie : élan, il court → imprimante n°3 : « PLUS D'ENCRE », cartouche sur la tête ; le maire.
- **S6 (46–58 s).** Entrée du siècle (fumée, lunettes, cape) → imprimante n°4 : avalanche de papier ; l'habitant filme ; le héros craque :
  « MAIS POURQUOI… SAUF MOI ?! » (bras au ciel, cheveux dressés, feuilles qui volent).
- **S7 (58–66 s).** Nuit : salle de la console, il soulève le capot, CLIC sur « HÉROS » ; musique épique, lumière dorée ; « ENFIN ! ».
- **S8 (66–86 s).** Place au matin : entrée épique, puis policier/boulanger/maire avec l'imprimante, toute la ville danse et se bagarre en
  rythme, pluie de papier ; dernière réplique ; question face caméra, la danse continue derrière.

### Musique et sons
« Numbers » TRÈS discrète sous les voix (ducking fort), tapis continu, jamais de silence complet. Musiques d'entrée ORIGINALES
synthétisées (courtes, 1 à 1,5 s, plafonnées) : fanfare de cuivres héroïque, riff de guitare saturée, montée d'orchestre, musique épique
(chœur synthétique + tambours). Le BRUIT D'IMPRIMANTE est le son-signature : TOUJOURS le même motif reconnaissable (moteur qui force,
« tac-tac-tac », bip d'erreur), de plus en plus long/cassé à chaque fois ; en S8, il devient le RYTHME de toute la ville (boucle courte,
pas de musique existante). Bruitages : feuilles qui volent, papier qui s'écrase, cartouche « bonk », porte, pas, applaudissements
(synthèse de claquements), confettis, clic du bouton, croissants « bip ».

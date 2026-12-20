# Régie — lot 31 (dimanche 20 déc. 2026) : A la forêt qui retient tout (la grand-mère) · B règle n°16 (les maisons qui marchent) · C le permis de s'asseoir

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits ET les vraies voix ElevenLabs sont FAITS (ne rien modifier, ne relancer aucune voix) :
- récits : `histoires/recits/<id>.json` (les trois sont en `voix_multi` : chaque réplique a son `qui`) ;
- minutage RÉEL : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.
Cale plans, événements et sons sur des repères **[scène, mot]** (jamais des secondes en dur) : c'est plus robuste.

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` (un squelette qui compile y est déjà, et il est déjà inscrit
dans le moteur) et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Durée (minutage) | Voix (qui) | Mondes de référence à lire d'abord |
|---|---|---|---|---|---|---|
| A | `foret-chene` | `foret` | 67 | 88,2 s | `narratrice` (Margot, 12 ans), `grandmere`, `hetre` (voix d'homme gardée par le hêtre), `bucheron` | `conte/ferry` (lot 30 A : cinéma, nuit, émotion), `conte/arbres` (arbres en blocs), `conte/cimetiere` (nuit, lampe), `conte/poirville/plans.ts` |
| B | `regle-maisons` | `maisons` | 68 | 86,0 s | `narrateur` (12 ans), `inspectrice` (cadastre), `oncle` (Jo) | `conte/meches` (lot 30 B : ville, règle, appel d'abonnement en cinéma), `conte/arbres`, `conte/poirville/plans.ts` |
| C | `humour-permis-assis` | `assise` | 69 | 86,7 s (4 voix) | `lucien` (le héros), `inspectrice` (municipale), `mamie`, `passant` | `conte/file` (lot 30 C : humour, multi-voix, gags), `conte/poignees`, `conte/commissariat` (tampons) ; `conte/permisparler` UNIQUEMENT pour NE PAS lui ressembler |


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
  - `sons.ts` (musique de marque + bruitages) ;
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
- Musique de MARQUE (validée le 20/12/2026, remplace « Numbers ») :
  - un seul appel `musiqueMarque(c, "melancolique" | "rapide", courbe, { duck })` de `conte/marque.ts` (boucles
    `video/public/musique/marque-*-boucle.wav`, synthèse `src/audio/synth-marque.ts`) ; « melancolique » pour A et B, « rapide » pour C ;
  - jamais de silence complet : la `courbe` garde un coussin (≥ 0,25) sous les respirations voulues.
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
- Mixage propre : la voix domine toujours (musique de marque avec ducking, bruitages plafonnés), aucune crête > −3 dBFS.
- Vise au moins 18 à 25 bruitages originaux par vidéo (synthèse dans `src/audio/synth-<nom>.ts`), dont 2 à 3 nappes d'ambiance en boucle.



## NOUVEAU (consigne permanente du 20/12/2026) — NIVEAU DE LA MUSIQUE
La musique de fond passe par le gain linéaire `NIVEAU_MUSIQUE` (0,30) exporté par `conte/numbers.ts`, appliqué automatiquement par
`musiqueMarque()` (`conte/marque.ts`). Depuis le lot 31, c'est la musique de MARQUE (validée le 20/12/2026) qui remplace les stems
« Numbers » : UNE seule piste par vidéo, version « melancolique » (A, B, vidéos longues) ou « rapide » (humour). Aucun autre pad ni
accent musical en dehors d'elle. Les voix restent nettement au-dessus. Les stings du twist sont des
bruitages (synth-<nom>), pas des stems.

## NOUVEAU — IMAGE BRUTE DE LA MINIATURE (UNE SEULE par vidéo)
Toi, tu fournis UNE IMAGE BRUTE (sans texte) ; le chef de projet pose le texte.
- Fichier : `histoires/sorties/<id>/mini-1.json` au format de `npx tsx scripts/histoire.ts miniature <id> <fichier.json>`
  (`{"nom": "1", "t": …, "cam": {"pos": […], "look": […], "fov": …}, "vignette": …}`), rendu une fois (sous `flock`) en
  `histoires/sorties/<id>/miniature-brut-1.png`, que tu OUVRES et corriges.
- UN seul gros visage / buste expressif en plan SERRÉ qui remplit au moins 60 % du cadre, regard lisible, éclairage dramatique, fond
  simple mais reconnaissable, ET l'élément de curiosité visible sans révéler le twist. Tu peux forcer l'expression et la pose pour l'image.
- Couleurs très saturées, fort contraste ; rien de coupé, rien d'important collé aux bords ; laisse une bande calme pour le texte : soit en
  haut entre y = 250 et 650, soit en bas entre y = 1050 et 1500 (sur 1920) ; jamais d'élément important dans les 12 % du haut ni les 20 % du bas.
- Les règles de dézoom de la vidéo ne s'appliquent PAS à la miniature (plan serré voulu).

## A — « Dans cette forêt, il est interdit de parler à voix haute » (`foret-chene`, monde `foret`)

Twist (ne JAMAIS le dévoiler avant S6) : dans cette forêt, il est interdit de parler à voix haute, parce que les ARBRES RETIENNENT tout ce
qu'on dit ; en posant l'oreille contre une écorce, on entend les voix d'autrefois. Margot (12 ans, narratrice) est en vacances chez sa
GRAND-MÈRE, qui depuis un an oublie son prénom. Les bûcherons peignent une CROIX ROUGE sur le GRAND CHÊNE au cœur de la forêt : abattu
demain. La nuit, Margot pose l'oreille contre le chêne et entend la voix de sa grand-mère, il y a trois ans : « Garde-la pour moi. Elle
s'appelle Margot. » Chaque semaine, la grand-mère est venue tout confier au chêne pour qu'il s'en souvienne à sa place. Le lendemain,
devant les bûcherons, la grand-mère pose l'oreille contre le chêne et dit enfin : « Margot. » Le chêne n'est pas abattu. Rien d'effrayant :
mystère doux, émotion, pas de mère. LA FORÊT est le cœur de l'histoire et doit être présente dans presque tous les plans.

### Identité visuelle
Une grande FORÊT ORIGINALE en blocs, dense et magnifique : bouleaux blancs tachés de noir, sapins sombres, hêtres aux troncs gris lisses,
fougères, mousses, champignons, rochers, un ruisseau avec un petit pont de bois, sentiers de terre, troncs couchés ; lumière qui passe
entre les branches (rayons volumétriques, poussières qui flottent) ; quelques lucioles la nuit.
- Le GRAND CHÊNE au centre : énorme, tronc noueux et creux (une cavité sombre), racines qui sortent du sol, branches immenses, au milieu
  d'une clairière ; une CROIX ROUGE peinte dessus à partir de S5 ; un petit banc de bois au pied (celui où la grand-mère venait).
- Signature visuelle de la règle : quand quelqu'un pose l'oreille contre une écorce, des ONDES lumineuses douces (anneaux dorés/verts)
  sortent de l'écorce et la voix « remonte » ; et sur un panneau de bois inventé à l'entrée : « FORÊT DU MURMURE — ICI, ON CHUCHOTE ».
- Le hameau de la grand-mère à la lisière (une maison de pierre, volets verts, jardin, chaise à bascule) ; un camion/tracteur de
  bûcherons, des tronçonneuses posées, des rubans de chantier, des bûches empilées.
- Flash-back S6 : la grand-mère il y a trois ans, assise sur le banc au pied du chêne, la main sur l'écorce, qui parle (lumière d'automne).
Lumières : matin doré et brumeux (S1–S3), après-midi vert et calme (S4), lumière grise et froide avec la croix rouge (S5), NUIT bleue
avec la lampe torche de Margot et des lucioles (S6), lever de soleil rose-doré dans la clairière (S7).

### Personnages (apparence identique d'un plan à l'autre)
- **MARGOT** (12 ans) : imperméable vert sapin, bottes jaunes, bonnet orange, cheveux châtains en queue de cheval, lampe torche (S6) ;
  visage expressif (curiosité, tristesse, choc, larmes, sourire).
- **LA GRAND-MÈRE** (`grandmere`, ~80 ans) : cardigan violet, jupe longue grise, foulard fleuri, cheveux blancs en chignon, lunettes,
  canne ; regard perdu (elle ne reconnaît pas Margot), larmes en S5, puis reconnaissance bouleversante en S7.
- **LE BÛCHERON** (`bucheron`) : chemise à carreaux rouges, casque orange à visière, barbe noire, bombe de peinture rouge ; + 2 collègues.
- Dans les voix d'autrefois (S3) : silhouettes translucides, dorées et brèves près des arbres (un chasseur qui éternue, un enfant qui
  compte, un jeune homme à genoux qui demande Juliette en mariage) ; puis Juliette âgée (manteau bleu) qui écoute le hêtre.
- Quelques villageois qui chuchotent (mains devant la bouche).

### Scènes (instants : `npx tsx scripts/mots.ts foret-chene`)
- **S1, accroche 0–3 s.** Image 0 forte : la forêt immense au lever du jour, un randonneur qui ouvre la bouche pour crier, tous les arbres
  se « penchent » vers lui (branches qui bougent) et il se tait, main devant la bouche ; le panneau « FORÊT DU MURMURE ».
- **S2.** Margot arrive au hameau ; villageois qui chuchotent sous les branches ; une femme pose l'oreille contre une écorce (ondes).
- **S3.** Démonstrations : Margot pose l'oreille sur le bouleau (silhouette du chasseur qui éternue), le sapin (enfant qui compte), le
  vieux hêtre (jeune homme à genoux, « Juliette, veux-tu m'épouser ? »), puis Juliette âgée qui vient écouter, sourire ému.
- **S4.** La maison de la grand-mère : elle regarde Margot sans la reconnaître : « Vous êtes la nouvelle voisine ? » ; matin/soir.
- **S5.** La clairière, le grand chêne, les bûcherons peignent la croix rouge ; le bûcheron : « Il est creux. Demain, on l'abat. » ;
  à la maison, la grand-mère pleure à la fenêtre qui donne sur la forêt (silence stratégique).
- **S6.** La nuit, Margot court dans la forêt (lampe, lucioles), oreille contre le chêne : ondes, la voix de la grand-mère ; flash-back
  (grand-mère sur le banc, main sur l'écorce, trois ans plus tôt) ; STING sur « Elle s'appelle Margot » ; Margot en larmes.
- **S7.** Lever du soleil, les bûcherons et leurs tronçonneuses ; Margot amène sa grand-mère au chêne ; elle pose l'oreille, se tourne :
  « Margot. » (silence avant) ; les bûcherons rangent leurs scies, effacent la croix ; plan large final : Margot assise au pied du chêne,
  la main sur l'écorce, qui lui raconte, la grand-mère à côté ; question finale. `appel_abonne: false`.

### Sons
Ambiance continue de forêt (vent dans les feuilles en boucle, oiseaux, insectes/grillons, ruisseau), chuchotements (souffles sans mots),
pas sur les feuilles et la terre, branches qui craquent, ONDES de l'écorce (scintillement grave et doux, signature à chaque oreille
posée), éternuement lointain (synthèse, sans mot), porte de la maison, horloge de la cuisine, pluie fine/vent froid en S5, bombe de
peinture (psssht), tronçonneuse au repos puis éteinte, chouette et grillons la nuit, course essoufflée sur les feuilles, battement de
cœur S6, montée de tension, STING original (accord chaud) sur « Elle s'appelle Margot », SILENCE (coussin très bas) avant « Margot. »
en S7, oiseaux du matin, carillon/vent doux à la fin. Musique de marque « melancolique » au gain 0,30 : entrée douce, coussin sous les silences de S6–S7, ample à la fin.

### Miniature (image brute)
Gros plan de Margot, la joue et l'oreille collées contre l'écorce noueuse du grand chêne, yeux écarquillés et pleins de larmes, ondes
dorées qui sortent de l'écorce, lampe torche, nuit bleue et lucioles ; la croix rouge visible sur le tronc ; aucune voix révélée.

## B — « Règle n°16 de la ville : chaque nuit, ta maison marche vers celui que tu aimes le plus » (`regle-maisons`, monde `maisons`)

Twist (ne pas le dévoiler avant S6) : règle n°16 : chaque nuit, ta MAISON fait un pas vers la personne que tu aimes le plus. Le matin,
tout le monde regarde où sa maison a dormi : la boulangère collée au facteur, le maire devant la pâtisserie, la maison de monsieur Joseph
devant la tombe de sa femme. Le narrateur (12 ans) dit qu'il n'aime personne : sa maison n'a jamais bougé. Mardi, elle se lève sur ses
fondations et traverse la rue ; chaque nuit un peu plus loin, vers la LIGNE BLANCHE au bout de la ville. L'inspectrice du cadastre : si
elle franchit la ligne, elle ne revient jamais et la ville vous oublie. Papa cloue les portes, elle avance quand même. Jeudi, elle franchit
la ligne et s'arrête devant une CABANE éclairée : l'ONCLE JO, parti il y a quatre ans après une dispute avec papa ; sur sa table, quatre
cartes d'anniversaire jamais envoyées. Le lendemain, papa vient à pied ; la nuit suivante, la cabane de l'oncle fait un pas vers eux.
Pas de mère dans le twist. Émotion chaleureuse, pudique.

### Identité visuelle (TRÈS différente du lac d'automne du lot 30 et de l'avenue des arbres du lot 29)
Une petite ville ORIGINALE de collines en HIVER sans neige au sol (ou neige légère), maisons hautes et étroites aux couleurs vives
(bleu canard, rouge brique, jaune moutarde, vert menthe) avec de grands toits pointus et cheminées qui fument ; les MAISONS ONT DES
JAMBES : quand elles marchent la nuit, quatre grosses pattes de pierre/bois sortent des fondations (pas lourds, poussière, vaisselle qui
tremble), sinon elles sont posées normalement. Traces de pas énormes dans la rue au matin (signature visuelle). Une place avec un
panneau inventé lisible « RÈGLE N°16 : TA MAISON SAIT QUI TU AIMES » ; la boulangerie, le bureau de poste, la pâtisserie (vitrine), la
mairie, le petit cimetière avec un portail en fer forgé.
- La LIGNE BLANCHE peinte sur la route au bout de la ville, avec un panneau « FIN DE LA VILLE — AU-DELÀ, ON VOUS OUBLIE » ; au-delà, une
  lande grise et vide, et une CABANE de bois isolée avec une fenêtre jaune chaude, une cheminée, un vieux vélo rouge appuyé contre le mur.
- La maison du narrateur : bleu canard, porte jaune, fenêtre de sa chambre sous le toit ; planches clouées sur les portes (S5).
- L'intérieur de la cabane : table en bois, lampe, quatre cartes d'anniversaire en éventail (enveloppes avec son prénom écrit, le
  prénom peut rester illisible), photos du narrateur petit sur un vélo.
- Une affiche « RÈGLE N°17 / DEMAIN » sur un mur de la place pour la fin.
Lumière : matin froid et lumineux (S1–S3), crépuscule rose (S4), nuits bleues avec lune et réverbères (S4–S6 marches nocturnes), cabane
dorée et chaude (S6), petit matin doux et ensoleillé (S7).

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (12 ans) : doudoune orange, bonnet gris à pompon, écharpe rayée, jean, baskets, cheveux bruns bouclés ; casque de vélo
  accroché au sac ; visage fermé (« je n'aime personne ») puis paniqué, puis ému aux larmes.
- **PAPA** (rôle muet) : grand, barbe courte, pull marron, marteau et planches (S5), puis marche à pied vers la cabane (S7).
- **L'ONCLE JO** (`oncle`, ~40 ans) : ressemble à papa (même nez, même barbe) mais cheveux plus longs, pull vert, veste de travail,
  sourire doux, yeux humides.
- **L'INSPECTRICE DU CADASTRE** (`inspectrice`) : manteau gris strict, chapeau, grand mètre ruban, carnet, lunettes ; un drone/une lunette
  d'arpenteur ; voix et pose autoritaires.
- **MONSIEUR JOSEPH** (vieil homme, chapeau, canne) devant la tombe de sa femme ; la BOULANGÈRE (tablier) et le FACTEUR (sacoche) qui se
  sourient, maisons collées ; le MAIRE (écharpe rouge et or) devant la pâtisserie.

### Scènes (instants : `npx tsx scripts/mots.ts regle-maisons`)
- **S1, accroche 0–3 s.** Image 0 : la nuit, une maison entière se lève sur ses pattes et fait UN PAS dans la rue (poussière, fenêtres qui
  vibrent) ; panneau « RÈGLE N°16 » ; plan large de la ville.
- **S2.** Le matin : traces de pas géantes ; la boulangerie collée à la poste (la boulangère et le facteur gênés et ravis) ; la maison du
  maire plantée devant la vitrine de la pâtisserie (gag).
- **S3.** Monsieur Joseph sort de sa maison arrivée devant le portail du cimetière, pose une fleur sur la tombe (émotion pudique).
- **S4.** Le narrateur, bras croisés, devant sa maison immobile ; puis la nuit de mardi : la maison se lève (lui à la fenêtre, terrifié) et
  traverse la rue.
- **S5.** Montage des nuits : la maison marche toujours plus loin vers la ligne blanche ; l'inspectrice mesure la distance au mètre ruban :
  « Si votre maison franchit la ligne… » ; papa cloue des planches, la maison avance quand même.
- **S6.** Jeudi : la maison enjambe la ligne blanche (STING) et s'arrête devant la cabane ; la porte s'ouvre : l'oncle Jo : « Tu as grandi,
  bonhomme. » ; plans de la table aux quatre cartes ; photo du vélo.
- **S7, appel + question.** Souvenirs (flash-back lumineux : l'oncle qui lui apprend le vélo, à nager) ; le lendemain, papa arrive à pied,
  les deux frères se regardent ; la nuit suivante, la cabane se lève et fait un pas vers leur maison. Pendant « Abonne-toi, sinon la ville
  t'oubliera. Règle n°17, demain. », l'ANIMATION D'ABONNEMENT du moteur joue (`appel_abonne: true`, voir `conte/meches`) : plan calme,
  bas-centre dégagé, affiche « RÈGLE N°17 / DEMAIN » lisible. Dernier plan : les deux maisons côte à côte, le narrateur et son oncle sur le
  perron, pour la question.

### Sons
Ambiance de petite ville d'hiver (vent froid, cloches lointaines, oiseaux d'hiver, cheminées), PAS DE MAISON (impact grave et lourd,
craquement de bois, vaisselle et vitres qui tintent : signature à chaque pas), poussière qui retombe, boulangerie (clochette), vélo du
facteur, portail du cimetière qui grince, chant d'oiseau seul au cimetière, marteau et clous (S5), mètre ruban qui se déroule/claque, bip
de l'appareil de l'inspectrice, battement de cœur S5–S6, montée de tension, STING original au franchissement de la ligne, porte de la
cabane, feu de cheminée qui crépite, cartes qu'on déplie, SILENCE stratégique avant « Tu as grandi, bonhomme. », pas de papa sur la route,
carillon doux à la fin. Musique de marque « melancolique » au gain 0,30, coussin sous le silence de S6.

### Miniature (image brute)
Gros plan du narrateur (doudoune orange, bonnet à pompon) à la fenêtre de sa chambre, mains sur la vitre, bouche ouverte de terreur, et
derrière lui, à travers la fenêtre, la rue qui défile et les PATTES de la maison en plein pas ; nuit bleue, réverbère orange, ligne
blanche floue au loin.

## C — « Dans cette ville, tout le monde a le permis de s'asseoir… sauf moi » (`humour-permis-assis`, monde `assise`)

Sketch absurde, rythme rapide (un gag visuel toutes les 5–10 s), AUCUNE tristesse. À DEBOUT-LES-BAINS, il faut un PERMIS OFFICIEL pour
s'asseoir (une carte rose plastifiée avec une petite chaise dessinée). Tout le monde l'a et s'assoit partout avec bonheur (même le CHIEN,
assis sur une mini-chaise) — sauf LUCIEN. Running gag : l'INSPECTRICE MUNICIPALE abat son énorme TAMPON en criant « ASSISE NON CONFORME ! »
(gros tampon rouge qui s'imprime : sur un papier, sur la chaise, une fois sur le front de Lucien). Ne PAS ressembler au « permis de parler »
(lot 26 : rue, guichet, sifflet) : ici tout tourne autour des CHAISES.
- S1 Le banc (place) : Lucien épuisé, pieds qui fument (petites fumées), voit un banc ; l'inspectrice surgit : « Halte ! Permis de
  s'asseoir ? » ; « ASSISE NON CONFORME ! » (tampon sur le banc).
- S2 : autour, tout le monde est assis : terrasse de café, un monsieur, une dame, le chien sur sa mini-chaise, qui montrent leur carte rose ;
  un passant affalé dans un CANAPÉ posé au milieu du trottoir :
  « Permis catégorie canapé, mon vieux. » ; l'inspectrice montre la « PRÉFECTURE DE L'ASSISE », guichet 3.
- S3 Épreuve 1, la chaise invisible : Lucien en position assise contre rien, genoux qui tremblent de plus en plus, chronomètre géant ;
  « Mes genoux… font… du morse ! » ; il s'écroule ; tampon.
- S4 Épreuve 2, chaises musicales contre le CLUB DES MAMIES (4 mamies en survêtement fluo, bandeaux) : la musique s'arrête, une mamie lui
  fait une prise de catch (il vole) : « Pousse-toi, mon grand ! Quatre-vingt-douze ans, ceinture noire ! » ; tampon.
- S5 Épreuve 3, le tabouret à une patte en récitant l'alphabet à l'envers : il vacille, « Z… Y… X… euh… W… AÏE ! », chute ; tampon.
- S6 Il craque : « plus de chaises pour PERSONNE ! » : il arrache les chaises de la terrasse, les tabourets, un fauteuil, des poufs et les
  jette dans une BENNE géante (avalanche comique) ; puis s'assoit par terre, bras croisés, triomphant.
- S7 L'amende : l'inspectrice : « Stationnement assis non autorisé ! Amende : trois jours debout ! » (contravention qui sort d'un boîtier
  et se déroule sur un mètre) ; « Sur le TROTTOIR ?! » ; tampon sur son front.
- S8 Twist : « Et vous, madame ? Vous vous asseyez quand ? » — silence, elle baisse les yeux : « Jamais. Onze ans que j'attends mon
  permis. » (gros plan comique : ses jambes tremblent, compteur « 11 ANS DEBOUT » sur sa plaque) ; Lucien sort de la benne LA DERNIÈRE
  CHAISE de la ville et la lui tend ; elle s'assoit, extase (yeux fermés, soupir « Aaah… »), puis « Oh non. » : son propre tampon part
  tout seul / par réflexe, « ASSISE NON CONFORME ! » sur sa propre contravention ; Lucien : « Madame… vous venez de vous verbaliser
  vous-même. » ; puis Lucien face caméra pour la question (plan moyen). `appel_abonne: false`.

### Identité visuelle
DEBOUT-LES-BAINS : petite ville balnéaire de comédie, très colorée et ensoleillée (ciel bleu franc, façades turquoise, corail, jaune
citron, cabines de plage rayées au loin, palmiers en blocs), une PLACE avec le banc et une terrasse de café, la PRÉFECTURE DE L'ASSISE
(bâtiment rose bonbon à colonnes, enseigne inventée lisible « PRÉFECTURE DE L'ASSISE », intérieur : guichet 3, salle d'épreuves avec
chronomètre géant, ruban, cercle de chaises musicales, tabouret à une patte sur une estrade), une BENNE géante jaune. Partout : panneaux
« INTERDIT DE S'ASSEOIR SANS PERMIS », pictogrammes de chaise barrée, chaises de toutes les formes (signature). Habillage du moteur déjà
prévu dans le récit (accroche, lieu « DEBOUT-LES-BAINS », mots géants) : ne pas le dupliquer en 3D.

### Personnages (apparence identique d'un plan à l'autre)
- **LUCIEN** (le héros) : grand et maigre, chemise hawaïenne bleue à fleurs, short beige, sandales-chaussettes, sac à dos, casquette
  rouge, longs sourcils très expressifs, moustache fine ; se décompose au fil du sketch (sueur, casquette de travers, tampon rouge sur le
  front à partir de S7, yeux exorbités au craquage).
- **L'INSPECTRICE** (`inspectrice`) : grande, raide, uniforme municipal bleu marine à boutons dorés, képi, chignon serré noir, lunettes
  rectangulaires, rouge à lèvres, ÉNORME tampon (manche en bois, encre rouge) à la ceinture comme un pistolet, boîtier à contraventions ;
  jamais assise ; jambes qui tremblent discrètement (indice du twist), plaque « 11 ANS DEBOUT » visible seulement en S8.
- **LE CLUB DES MAMIES** (`mamie` = la cheffe) : 4 mamies en survêtement fluo (rose, vert, violet, orange), bandeaux, baskets, cheveux
  blancs/violets.
- **LE PASSANT** (`passant`) : moustachu en peignoir, affalé dans un canapé sur le trottoir, carte rose brandie.
- Figurants-gags : le chien sur sa mini-chaise, une famille sur un banc, des clients en terrasse, un pigeon sur un tabouret miniature.

### Sons
Signature « KA-CHONK » du TAMPON (impact sourd + petite résonance) à CHAQUE « ASSISE NON CONFORME ! », ambiance de station balnéaire
(mouettes, vagues lointaines, brouhaha de terrasse), pieds qui fument (pschitt), coup de sifflet de l'inspectrice, chaises qui raclent,
grincements de chaises, chronomètre géant (tic-tac accéléré), genoux qui tremblent (« boing » vibrant), chute (bruit mat + whoosh),
musique de chaises musicales ORIGINALE (quelques notes de manège qui s'arrêtent net), prise de catch (whoosh + impact + cloche de ring),
tabouret qui vacille (grincement) et chute, avalanche de chaises dans la benne (fracas métallique et bois, en rafale), contravention qui se
déroule (crrrrr de papier), roulement de tambour avant le twist, soupir d'extase (coussin doux), « tuuut » comique, petite fanfare finale.
Musique de marque « rapide » TRÈS discrète sous les voix, au gain 0,30.

### Miniature (image brute)
Gros plan de Lucien, visage décomposé (bouche grande ouverte, sourcils au plafond, sueur), TAMPON ROUGE « NON CONFORME » sur le front (le
seul texte autorisé de l'image), à moitié accroupi au-dessus d'une chaise qu'il n'a pas le droit de toucher, l'énorme tampon de
l'inspectrice qui arrive dans le cadre ; couleurs de plage saturées derrière.

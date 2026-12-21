# Régie — lot 32 (lundi 21 déc. 2026) : A la voix du télésiège n°9 (le papa) · B règle n°17 (le parapluie) · C la ville des bruitages humains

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
| A | `ski-telesiege9` | `telesiege` | 70 | 80,8 s | `narrateur` (Léo, 13 ans), `papa` (voix du haut-parleur puis dans la cabane) | `conte/foret` (lot 31 A : cinéma, nuit, émotion), `conte/ferry` (lot 30 A), `conte/poirville/plans.ts` |
| B | `regle-parapluie` | `parapluie` | 71 | 84,9 s | `narratrice` (Lila, 12 ans), `noe` (le grand frère, 17 ans) | `conte/maisons` (lot 31 B : ville, règle, appel d'abonnement en cinéma), `conte/meches` (lot 30 B), `conte/poirville/plans.ts` |
| C | `humour-bruitages` | `bruitages` | 72 | 89,0 s (4 voix) | `zoe` (l'héroïne), `gondole` (la dame à la porte), `gerard` (brosse à dents puis vélo), `pulpe` (la dame au mixeur) | `conte/assise` (lot 31 C : humour, multi-voix, gags, habillage), `conte/file` (lot 30 C), `conte/poignees` |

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


## A — « Dans cette station, si tu réponds à la voix du télésiège n°9, il s'arrête en plein ciel » (`ski-telesiege9`, monde `telesiege`)

Twist (ne JAMAIS le dévoiler avant S7) : dans cette station de ski, une VOIX parle aux skieurs par les petits haut-parleurs du
TÉLÉSIÈGE N°9 pendant la montée ; si on lui répond, le télésiège S'ARRÊTE EN PLEIN CIEL. Les moniteurs disent que c'est un vieil
enregistrement et ont collé un panneau « INTERDIT DE RÉPONDRE » sur chaque siège. Le PAPA de Léo (13 ans, narrateur) conduisait le 9 ;
il y a six ans, une AVALANCHE a tout recouvert là-haut, on ne l'a jamais retrouvé. À Léo seul, la voix dit « Tiens-toi bien, champion »
(le surnom que lui donnait son père). Le soir de la fermeture définitive du 9, dans le brouillard, Léo désobéit : « Papa ? C'est toi ? » ;
le télésiège s'arrête en plein ciel, silence, battement de cœur, puis la voix : « Léo ? ». Le siège repart ; en haut, dans la CABANE DE
CONTRÔLE, un homme devant le MICRO, et contre le pupitre une CANNE BLANCHE : c'est papa, vivant ; l'avalanche lui a pris la vue ; il
n'a pas voulu que son fils le voie ainsi et il est resté là-haut à guider les montées ; chaque fois que quelqu'un répondait, il arrêtait
tout pour écouter si c'était Léo. Ils redescendent ensemble sur le siège n°9 ; Léo lui dit « Tiens-toi bien, champion ». Émotion, pas
d'horreur. Pas de mère au centre.

EXIGENCE DE LA MISSION (à rendre ÉVIDENT à l'image en S7) : on VOIT (1) l'OBJET qui révèle la vérité — la CANNE BLANCHE contre le pupitre
(gros plan) ; (2) la VOIX matérialisée — le MICRO de la cabane (pied, grille, voyant rouge « EN LIGNE » ou une lampe rouge sans texte
anglais), le papa qui parle dedans, et les petits haut-parleurs du 9 qui s'animent (ondes) quand il parle ; (3) le LIEN : le papa (même
blouson orange de conducteur du 9 qu'en flash-back) se tourne vers Léo en disant « Léo ? » / sa réplique de S7.

### Identité visuelle
Une magnifique STATION DE SKI ORIGINALE en blocs : montagnes enneigées en arrière-plan (sommets en couches, falaises, sapins chargés de
neige), village alpin (chalets en bois aux toits blancs, fenêtres chaudes, cheminées qui fument, guirlandes lumineuses), pistes damées
éclairées par des mâts, canons à neige, filets orange, skieurs en blocs qui descendent (mouvement continu en fond), ambiance de FIN DE
JOURNÉE (ciel orange-rose puis bleu nuit), BROUILLARD léger qui monte en S5–S6.
- Le TÉLÉSIÈGE N°9, élément visuel récurrent et identifiable : grosse gare de départ en bois et métal avec un énorme « 9 » peint (jaune sur
  bleu), pylônes métalliques numérotés, câble, sièges biplaces rouges avec barre de sécurité, un petit haut-parleur gris sur le dossier de
  chaque siège, et l'autocollant « INTERDIT DE RÉPONDRE » (texte français) ; le siège n°9 porte un « 9 » sur le dossier.
- La CABANE DE CONTRÔLE au sommet : petite cabane de bois isolée dans le brouillard, fenêtre éclairée, intérieur chaud : pupitre de
  commande (boutons, levier, voyants), MICRO sur pied, radiateur, thermos, une photo de Léo enfant scotchée au mur, la CANNE BLANCHE.
- Flash-back S3 (lumière froide, désaturée) : papa en blouson orange de conducteur du 9 qui fait signe à Léo petit (7 ans) depuis la gare ;
  puis l'avalanche (vague de neige blanche qui dévale et recouvre la cabane du haut) ; panneau de recherche « DISPARU » sans photo réaliste.
Lumières : coucher de soleil doré (S1–S2), gris-bleu du souvenir (S3), fin d'après-midi rose (S4), brouillard bleu et lampes du télésiège
(S5–S6), intérieur ambré de la cabane avec le voyant rouge du micro (S7–S8), descente de nuit sous les étoiles avec les guirlandes du
village (S9).

### Personnages (apparence identique d'un plan à l'autre)
- **LÉO** (13 ans) : doudoune bleu électrique, bonnet rouge à pompon, cache-cou gris, gants noirs, snowboard ou skis jaunes ; visage
  expressif (nostalgie, peur, courage, choc, larmes, sourire).
- **PAPA** (~45 ans) : blouson orange de conducteur du 9 avec bandes réfléchissantes, bonnet gris, barbe, aujourd'hui des lunettes noires
  et une canne blanche (S7–S9) ; dans le flash-back, sans lunettes ni canne. Visage tendre.
- **2 MONITEURS** (combinaisons rouges à croix blanche — PAS de logo de marque) qui collent les panneaux et secouent la tête ;
  skieurs et figurants (couples, enfants) qui montent en silence sur le 9, l'air inquiet.

### Scènes (instants : `npx tsx scripts/mots.ts ski-telesiege9`)
- **S1, accroche 0–3 s.** Image 0 forte : le télésiège n°9 en contre-jour au coucher du soleil, un siège avec une skieuse qui ouvre la
  bouche pour répondre au haut-parleur → le télésiège s'arrête net, les sièges se balancent au-dessus du vide (« s'arrête en plein ciel »).
- **S2.** Les autres skieurs serrent les lèvres ; les moniteurs collent l'autocollant « INTERDIT DE RÉPONDRE » sur chaque siège.
- **S3.** Flash-back : papa au départ du 9 ; l'avalanche ; la cabane du haut recouverte ; Léo petit seul devant la gare.
- **S4.** Aujourd'hui : Léo monte seul sur le 9 (siège n°9) ; le haut-parleur s'anime : « Tiens-toi bien, champion. » ; Léo sourit.
- **S5.** Annonce « DERNIÈRE MONTÉE » (panneau à la gare, en français) ; brouillard qui monte, vent, câbles qui grincent ; « N'aie pas peur,
  champion. Garde la barre baissée. »
- **S6.** Léo serre la barre et répond « Papa ? C'est toi ? » → le télésiège s'arrête en plein ciel ; balancement ; SILENCE (coussin très bas),
  battement de cœur ; le haut-parleur grésille : « Léo ? ».
- **S7.** Le siège repart ; arrivée au sommet ; la cabane éclairée dans le brouillard ; intérieur : un homme de dos devant le micro ;
  gros plan sur la CANNE BLANCHE contre le pupitre ; il se tourne (lunettes noires, blouson orange) ; sa réplique ; STING sur « canne
  blanche » ou sur son visage.
- **S8.** Léo et papa face à face ; la main de Léo dans celle de papa ; la photo de Léo enfant au mur.
- **S9.** Descente de nuit : les deux sur le siège n°9, Léo tient la main de son père, le village illuminé en bas, la neige qui tombe ;
  plan large final du télésiège sous les étoiles ; question finale. `appel_abonne: false`.

### Sons
Ambiance continue de montagne (vent d'altitude en boucle, rafales), ronronnement et cliquetis du télésiège (passage des sièges sur les
poulies de pylône, « clac-clac » régulier), grincements du câble, balancement du siège qui grince à l'arrêt, freinage brusque du
télésiège (S1, S6), pas dans la neige (crissement), skis qui glissent au loin, souffle de neige de l'avalanche (grondement grave), petit
haut-parleur qui grésille avant chaque réplique de papa (souffle radio), cloche/annonce « dernière montée » (carillon court), porte de la
cabane, radiateur, battement de cœur S6, montée de tension, SILENCE stratégique (coussin très bas) avant « Léo ? », STING original (accord
chaud) en S7, neige qui tombe et carillon doux du village en S9. Musique de marque « melancolique » au gain 0,30.

### Miniature (image brute)
Gros plan de Léo sur le siège rouge du télésiège n°9 dans le brouillard, les mains crispées sur la barre, la bouche entrouverte comme
s'il allait répondre, yeux pleins de larmes, le petit haut-parleur du siège qui émet des ondes lumineuses ; le « 9 » visible ; papa NON montré.

## B — « Règle n°17 de la ville : personne n'a le droit de tenir son propre parapluie » (`regle-parapluie`, monde `parapluie`)

Twist (ne pas le dévoiler avant S7) : règle n°17 : personne n'a le droit de tenir son propre PARAPLUIE ; quelqu'un doit le tenir pour toi,
et si tu te RETOURNES pour voir qui, ton parapluie S'ENVOLE pour toujours. Quand il pleut, on marche par deux (le boulanger abrite la
fleuriste ; les jumeaux du numéro huit s'abritent l'un l'autre en tournant en rond). Depuis ses cinq ans, dès qu'il pleut, un PARAPLUIE
JAUNE s'ouvre au-dessus de Lila (12 ans, narratrice), avec un PANSEMENT qu'elle a collé dessus à cinq ans. Son grand frère NOÉ (17 ans)
est toujours trempé ; à l'école on l'appelle « l'éponge » ; elle a honte. Un soir de tempête, derrière elle, quelqu'un tousse ; elle se
retourne : c'est Noé, trempé, qui tient le manche du parapluie jaune ; « Fallait pas te retourner, Lila. » ; le parapluie s'envole. Depuis
sept ans, il marchait derrière elle. Elle ouvre son vieux parapluie noir et le tient au-dessus de son frère. Pas de mère au centre.

OBJET CENTRAL (exigence de la mission) : le PARAPLUIE JAUNE au PANSEMENT (pansement beige avec un petit cœur dessiné au feutre) : gros plan
en S3, puis il REVIENT au twist (S7 : la main de Noé sur son manche, gros plan, puis il s'envole dans la tempête).

### Identité visuelle (TRÈS différente des maisons du lot 31 et de la ville des mèches du lot 30)
Une petite VILLE PLUVIEUSE originale en blocs : rues pavées luisantes avec flaques qui reflètent les lumières, caniveaux qui ruissellent,
façades étroites colorées (bleu canard, ocre, rouge brique) aux auvents rayés, boulangerie, fleuriste avec seaux de fleurs, école avec
préau, arrêt de bus, lampadaires, gouttières qui débordent ; PARTOUT des duos sous des parapluies de toutes les couleurs (chacun tient celui
de l'autre). La pluie (traits fins éclairés) est presque permanente ; tempête en S5–S7 (rafales, pluie oblique, parapluies qui s'envolent
dans le ciel). Panneau inventé (français) : « RÈGLE N°17 : ON NE TIENT JAMAIS SON PROPRE PARAPLUIE ».
Lumières : gris argenté doux (S1–S2), matin pluvieux chaud près de la boulangerie (S3), cour d'école grise (S4), tempête bleu nuit avec
éclairs et lampadaires (S5–S7), éclaircie dorée sous la pluie fine (S8–S9), puis plan large final avec une lumière chaude.

### Personnages (apparence identique d'un plan à l'autre)
- **LILA** (12 ans) : ciré rouge cerise, bottes de pluie bleu marine, cartable vert, couettes brunes, toujours SÈCHE sous le parapluie jaune
  (sauf après S7) ; visage expressif (gêne, honte, peur, choc, larmes, tendresse).
- **NOÉ** (17 ans) : sweat à capuche gris anthracite TREMPÉ, jean foncé, baskets blanches boueuses, cheveux noirs collés, toujours des gouttes
  qui tombent de lui ; il marche TOUJOURS juste DERRIÈRE Lila, bras tendu (on ne voit sa main / sa silhouette qu'en flou, hors champ ou
  de dos, jamais clairement avant S7) ; en S4 on le voit seul de face, trempé, à l'école, moqué ; il tousse.
- Duos de figurants : le BOULANGER (tablier blanc, toque) qui tient le parapluie de la FLEURISTE (robe verte, bouquet) ; les JUMEAUX du
  numéro 8 (même pull à rayures) qui tournent en rond l'un sous le parapluie de l'autre ; élèves moqueurs à l'école (« l'éponge ») ;
  un passant qui se retourne et voit son parapluie s'envoler (S1, démonstration de la règle).

### Scènes (instants : `npx tsx scripts/mots.ts regle-parapluie`)
- **S1, accroche 0–3 s.** Image 0 forte : une rue sous la pluie où PERSONNE ne tient son propre parapluie (chacun tient celui de l'autre) ;
  un passant se retourne → son parapluie s'arrache et s'envole dans le ciel gris ; le panneau de la règle.
- **S2.** Les duos : boulanger/fleuriste, les jumeaux qui tournent en rond (gag doux).
- **S3.** Lila qui marche, un parapluie jaune au-dessus d'elle, tenu par une main qu'on ne voit pas (cadre serré sur Lila) ; GROS PLAN sur
  le pansement au cœur dessiné ; flash très bref : Lila à cinq ans qui colle le pansement.
- **S4.** L'école : Noé arrive trempé, les élèves rient « l'éponge », Lila détourne le regard et fait semblant de ne pas le connaître.
- **S5.** Mardi soir : tempête ; parapluies qui s'envolent partout ; le parapluie jaune tremble mais tient.
- **S6.** Toux derrière elle (gros plan sur l'oreille / le visage de Lila qui comprend) ; silence stratégique.
- **S7.** Elle se retourne lentement : Noé, cheveux collés, mains bleues de froid, le manche jaune dans le poing (GROS PLAN sur la main et le
  pansement) ; « Fallait pas te retourner, Lila. » ; STING ; le parapluie jaune s'arrache et s'envole dans l'orage.
- **S8.** Flash-backs rapides : Noé qui marche derrière elle sous la pluie, à 10 ans, à 14 ans, aujourd'hui (même parapluie jaune).
- **S9.** Lila ouvre le vieux parapluie NOIR de Noé et le tient (bras levé, sur la pointe des pieds) au-dessus de son grand frère ; ils
  rentrent ensemble ; la pluie devient dorée ; au loin, le parapluie jaune minuscule dans le ciel.
- **S10.** Appel d'abonnement (`appel_abonne: true`, comme `conte/maisons` : « Deviens habitant de la ville : abonne-toi. Règle n°18,
  demain. ») puis plan large final de la rue sous la pluie et question finale.

### Sons
Ambiance continue de pluie (boucle, deux intensités : pluie fine / tempête), gouttes sur la toile des parapluies (tambourinement), pas dans
les flaques (plic-ploc, éclaboussures), gouttières qui débordent, ouverture d'un parapluie (« floup » + clic), parapluie arraché par le
vent (claquement de toile + whoosh qui monte), rafales, tonnerre lointain et éclairs, cloche de l'école, rires des élèves (souffles
rythmés, sans mots), toux de Noé (synthèse, sans mot), battement de cœur S6–S7, silence stratégique avant qu'elle se retourne, STING
original au twist, pluie qui s'adoucit et oiseaux en S9. Musique de marque « melancolique » au gain 0,30.

### Miniature (image brute)
Gros plan de Lila sous la pluie battante, ciré rouge, sous le parapluie JAUNE au pansement, la tête à moitié tournée vers l'arrière, yeux
écarquillés, une main mouillée floue sur le manche derrière elle (mystère), éclair dans le ciel ; Noé NON reconnaissable.

## C — « Dans ma ville, chaque objet exige son bruit humain… » (`humour-bruitages`, monde `bruitages`)

Sketch d'humour absurde, très rythmé, aucune tristesse, aucune morale, AUCUN humour d'autorité (ni police, amende, radar, excuses,
auto-école, commissariat, inspectrice, préfecture, permis, administration). Règle : dans la ville de CLIC-SUR-CLAC, chacun imite À LA
BOUCHE le bruit de chaque objet qu'il utilise ; tout le monde le fait naturellement, sauf ZOÉ (l'héroïne), qui veut vivre normalement.
L'habillage (bandeau d'accroche, pastille de lieu « CLIC-SUR-CLAC — ici, chaque objet a sa voix », mots géants « STOP », « COURSE »,
« ESSORAGE », zoom punch) est déjà dans le récit, comme `conte/assise`.

### Identité visuelle
Une petite ville de dessin animé en blocs, saturée et ensoleillée : place carrée avec fontaine, façades pastel (menthe, framboise, citron),
balcons fleuris, boulangerie, cuisine ouverte avec grande fenêtre (Madame Pulpe), une piste cyclable en damier, lampadaires ronds,
poussette ; bulles de BRUITAGE visibles (onomatopées dessinées en blocs/texte 3D qui sortent de la bouche des habitants : « VRRR »,
« GRIIIC », « CLAC », « VROOOM », « BRRRANG », « DING », « BZZZ ») — c'est la signature visuelle de la règle.
Rythme : cuts rapides, zooms comiques, réactions exagérées ; un gag visuel toutes les 5 à 10 s.

### Personnages (apparence identique d'un plan à l'autre)
- **ZOÉ** (`zoe`, ~25 ans) : salopette jaune moutarde, tee-shirt rayé bleu et blanc, baskets rouges, chignon roux en ananas, grandes
  lunettes rondes ; visages : blasée, incrédule, exaspérée, furieuse (yeux rouges, veine), hurlement (bouche ÉNORME), puis cheffe
  d'orchestre résignée avec un FOUET de cuisine comme baguette.
- **GÉRARD** (`gerard`, ~40 ans) : marcel blanc, short de cycliste violet, bandeau éponge, grosse moustache ; brosse à dents à la fenêtre
  (S1) puis vélo de course rouge sur lequel il pédale à deux à l'heure en mimant le pilote (S4).
- **MADAME GONDOLE** (`gondole`, ~60 ans) : robe à fleurs fuchsia, bigoudis, chaussons ; elle ouvre sa porte neuve (bleu ciel) en faisant
  « GRIIIC… CLAC ! » avec tout le corps.
- **MADAME PULPE** (`pulpe`, ~75 ans) : tablier vert pomme, cheveux blancs en choucroute, lunettes, mixeur géant ; un CHAT orange qui
  décolle quand elle mixe, vitres qui tremblent.
- Figurants : le boulanger et son grille-pain (« DING »), un homme-lampadaire (« BZZZ »), un BÉBÉ en poussette qui imite son hochet,
  passants qui font les bruits de leurs objets (sac, clés, parapluie) ; tous participent au CONCERT final.

### Scènes (instants : `npx tsx scripts/mots.ts humour-bruitages`)
- **S1, hook 0–3 s.** Gérard à sa fenêtre, brosse à dents MANUELLE, qui fait « VRRRRR » à pleine voix, bulle « VRRR » ; Zoé en bas, blasée.
- **S2.** Zoé face caméra au milieu de la place, autour d'elle chacun fait le bruit de son objet ; « Sauf moi » : elle croise les bras.
- **S3, gag 1 (porte).** Madame Gondole ouvre sa porte en faisant « Griiiic… Clac ! » avec des grimaces ; Zoé incrédule ; « Justement…
  Elle compte sur moi. Une porte sans bruit, c'est une porte triste » (elle caresse sa porte).
- **S4, gag 2 (vélo).** Gérard en vélo de course, moteur à la bouche, change de « vitesse » (« KRRRK »), dépassé par un escargot / une
  poussette ; « Un vélo de COURSE ! » (mot géant) ; « Virage ! Iiiiiih ! » il se penche comme en moto à 2 km/h.
- **S5, gag 3 (mixeur).** Madame Pulpe à sa fenêtre : « BRRRRAAAANG ! » ; les vitres vibrent, le chat orange décolle, une fleur perd ses
  pétales ; « Une banane très résistante. Je la mixe depuis mardi. »
- **S6, escalade.** Montage rapide : boulanger + grille-pain « DING », lampadaire « BZZZ », le bébé et son hochet.
- **S7, craquage.** Zoé au centre de la place : « Stop ! » (mot géant), elle gesticule ; ils répondent tous en petit (« Griiic. » « Vroom. »
  « Brrr. ») ; « Vous le faites exprès ? » « Non. Avec passion. » ; ZOOM sur Zoé, elle HURLE « Aaaaaah ! » (bouche énorme, cheveux qui
  se dressent, pigeons qui s'envolent, vitres qui vibrent).
- **S8, twist.** Silence total (coussin très bas, 1,4 s) ; tout le monde la fixe ; « C'était quoi, cet objet ? » ; « Le plus beau bruit de ma
  vie… » ; « Encore ! Encore ! » ; « Et là, toute la ville a hurlé avec moi. Même les portes. » : tous hurlent en chœur, les PORTES de
  la rue s'ouvrent et se ferment en rythme, le mixeur, le vélo.
- **S9, cheffe d'orchestre.** Zoé sur la fontaine, fouet de cuisine en baguette, dirige le concert (portes, vélos) ; « Zoé ! Tu nous fais la
  machine à laver ? » ; Zoé, résignée, regard caméra : « … Essorage. » ; toute la ville tourne sur elle-même comme un tambour de
  machine ; plan large final absurde ; question finale. `appel_abonne: false`.

### Sons
Ambiance de place ensoleillée (fontaine, oiseaux, brouhaha léger), pas sur les pavés, porte neuve (vrai clic discret de serrure SOUS le
« griiic » humain), pédalier de vélo qui cliquette, sonnette, mixeur (moteur discret sous la voix), vitres qui vibrent, miaulement
synthétique du chat qui décolle (sans mot), « ding » de grille-pain, bourdonnement de lampadaire, hochet, pigeons qui s'envolent, whooshes
de cut et zooms comiques (boing, swish), disque rayé au silence (S8), cymbale/coup de grosse caisse comique sur le hurlement, PORTES qui
claquent EN RYTHME pendant le concert final, essorage de machine à laver (grondement tournant) à la fin. Les bruitages réels restent
SOUS les bruitages humains (ce sont les humains qui font le bruit). Musique de marque « rapide » au gain 0,30, très discrète, coussin bas
pendant le silence de S8.

### Miniature (image brute)
Gros plan de Zoé qui HURLE (bouche énorme, yeux fous, chignon qui se dresse, lunettes de travers), avec autour d'elle des bulles
d'onomatopées (« VROOM », « GRIIIC », « BRRRANG ») et en fond flou Madame Pulpe et son mixeur, couleurs saturées.

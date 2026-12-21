# Régie — lot 33 : A la patinoire (la petite sœur) · B règle n°18 (la chaise vide, l'oncle) · C les commentateurs sportifs

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les récits).
Les récits ET les vraies voix ElevenLabs sont FAITS et vérifiés (ne rien modifier, ne relancer aucune voix) :
- récits : `histoires/recits/<id>.json` (`voix_multi` : chaque réplique a son `qui`) ;
- minutage RÉEL : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.
Cale plans, événements et sons sur des repères **[scène, mot]** (jamais des secondes en dur).

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` (squelette qui compile déjà là, déjà inscrit dans le moteur) et
ne touche pas aux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° | Durée | Voix (qui) | Mondes de référence à lire d'abord |
|---|---|---|---|---|---|---|
| A | `patinoire-trace` | `patinoire` | 73 | 76,4 s | `narratrice` (Jade, 15 ans), `lou` (petite sœur, 10 ans) | `conte/telesiege` (lot 32 A : cinéma, neige, émotion), `conte/piscine` (grand hall sportif de nuit), `conte/poirville/plans.ts` |
| B | `regle-chaise` | `chaise` | 74 | 76,9 s | `narrateur` (Sacha, 13 ans), `basile` (l'« oncle ») | `conte/parapluie` (lot 32 B : ville, règle, appel d'abonnement), `conte/maisons`, `conte/poirville/plans.ts` |
| C | `humour-commentateurs` | `commentateurs` | 75 | 83,2 s | `norbert` (héros), `jacky` et `brigitte` (commentateurs), `clemence` (voisine) | `conte/bruitages` (lot 32 C : humour, bulles, habillage), `conte/assise` |

## Règle de cadrage (dézoom)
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

## LEÇONS DU LOT 32 (à appliquer dès le départ)
- **Plan de révélation testé en premier.** Après la première version complète, fais une planche des 3 ou 4 instants du twist : le visage de
  la personne révélée doit être ÉCLAIRÉ, de face ou de trois-quarts, et jamais caché par la tête du héros. Exposition 1,3–1,6 s'il fait nuit.
- **Économie** : le quota de rendu et d'usage est compté. Regroupe les instants (12 à 16 par commande), vise 4 à 6 planches au total, ne
  refais une planche que pour vérifier une vraie correction. N'explore pas d'autres mondes que les deux ou trois cités en référence.
- Un NaN dans une instance fait disparaître tout le lot d'instances : garde des valeurs finies partout.
- Adultes ≈ 2,6–3 u : plan en pied ≈ 9–10 u de distance au champ 44–46 ; buste ≈ 3–4 u.
- La lisibilité prime : même la nuit, on distingue visages, décor et objet central sur un petit écran de téléphone.

## A — « Dans cette patinoire, si tu patines seule, une deuxième trace apparaît à côté de la tienne » (`patinoire-trace`, monde `patinoire`)

Twist (ne JAMAIS le dévoiler avant S7) : dans cette patinoire, si l'on patine seule, une DEUXIÈME TRACE apparaît pendant la nuit à côté de la
sienne ; le gardien interdit de la suivre. Jade (15 ans, narratrice) patine seule le soir ; au matin, DEUX LIGNES FINES très serrées longent sa
trace. Avant, elle patinait main dans la main avec sa petite sœur LOU ; elles sont tombées l'hiver dernier ; Lou est en fauteuil et ferme sa
porte quand on parle de patinoire. Un soir Jade suit les deux lignes ; la lumière s'éteint ; des lames. Quelqu'un tourne dans le noir, assis
sur une CHAISE DE CUISINE JAUNE dont les pieds portent des lames de patins : c'est Lou, qui s'entraînait chaque nuit dans les traces de sa
sœur pour la rattraper ; le gardien lui ouvrait et l'interdiction gardait son secret. Fin : main dans la main, deux traces côte à côte.
Ton : mystérieux puis tendre et LUMINEUX. Lou est forte, fière, drôle : jamais de pitié, jamais de chute violente (la chute de S3 est
brève, pudique, sans blessure visible). Pas de mère.

OBJET CENTRAL : les **DEUX LIGNES** gravées dans la glace (gros plan en S2, suivies en S5) puis la **CHAISE JAUNE À LAMES** (gros plan en S7).

### Identité visuelle
Une PATINOIRE ORIGINALE couverte, en blocs : grande glace bleu pâle luisante (reflets doux), balustrades blanches et rouges, gradins en
bois, charpente avec guirlandes d'ampoules, grandes baies vitrées par où entrent la lune et la neige qui tombe dehors, tableau d'affichage
éteint, cabine de patins à louer, petite SURFACEUSE (machine à lisser) orange, pancarte en français « INTERDIT DE SUIVRE LA DEUXIÈME TRACE ».
Les traces sont des sillons clairs légèrement lumineux qui se dessinent en temps réel (celle de Jade : une courbe simple de patin ; l'autre :
deux lignes parallèles fines), visibles aussi en plan de dessus (superbe : utiliser 3 ou 4 plongées).
Lumières : ampoules chaudes + glace bleue (S1–S2) ; souvenir doré et vif (S3) ; couloir de maison gris-bleu, fente de lumière sous la porte
(S4) ; patinoire du soir, lampes qui s'éteignent rangée par rangée (S5–S6) ; clair de lune argenté puis projecteur doux sur Lou (S7–S8) ;
matin doré et rose qui entre par les baies (S9).

### Personnages (apparence identique d'un plan à l'autre)
- **JADE** (15 ans) : gros pull rouge framboise à col roulé, legging noir, patins blancs, longue queue-de-cheval noire, écharpe crème.
- **LOU** (10 ans) : anorak turquoise, bonnet jaune à deux pompons, deux petites nattes noires, moufles rouges ; à la maison un fauteuil roulant
  violet décoré d'autocollants étoiles ; sur la glace, assise sur la CHAISE DE CUISINE JAUNE à lames, une ceinture à la taille, deux petits
  bâtons pour se pousser. Avant S7 on ne la reconnaît jamais sur la glace. Dans le souvenir S3 : debout, patins, même bonnet.
- **LE GARDIEN** (~60 ans) : casquette marron, moustache grise, trousseau de clés, gilet matelassé vert, conduit la surfaceuse ; tendre.

### Scènes (instants : `npx tsx scripts/mots.ts patinoire-trace`)
- **S1, accroche 0–3 s.** Image 0 forte : plongée, Jade seule au milieu d'une immense glace bleue ; derrière elle, à côté de sa trace, une
  DEUXIÈME trace se dessine TOUTE SEULE. Elle se retourne : personne. Pancarte d'interdiction ; le gardien secoue la tête.
- **S2.** Soir : elle patine seule, arabesques. Matin : la même glace, et les deux lignes ; elle s'accroupit, GROS PLAN sur les deux lignes.
- **S3.** Souvenir : les deux sœurs main dans la main, rires ; les mains qui se lâchent ; elles glissent assises ; Jade se relève, tend la main.
- **S4.** Maison : couloir ; le fauteuil violet ; la porte se ferme doucement ; Jade seule devant.
- **S5.** Elle pose ses patins dans les deux lignes et les suit : virages, traces de chute (étoile dans la glace), reprise.
- **S6.** Les rangées de lampes s'éteignent (clac, clac, clac) ; noir bleuté ; bruit de lames ; Jade se fige.
- **S7, twist.** Une silhouette assise passe dans un rayon de lune ; gros plan sur les LAMES vissées aux pieds de la chaise jaune ; la
  silhouette tourne, freine : Lou, visage éclairé, essoufflée, fière, un peu vexée ; STING ; sa réplique.
- **S8.** Montage doux : le gardien lui ouvre la porte de nuit ; Lou tombe, remonte, recommence (2 ou 3 images brèves) ; les deux lignes qui
  épousent la trace de Jade ; retour sur les deux visages.
- **S9.** Main dans la main, elles tournent ensemble ; plongée du matin doré : deux traces côte à côte qui dessinent une grande boucle ;
  plan large final, le gardien qui a arrêté sa machine et regarde ; question. `appel_abonne: false`.

### Sons
Ambiance de patinoire vide (réverbération, souffle froid, bourdonnement des lampes), glisse des patins, crissement des virages, gravure
de la deuxième trace (fin « criii » cristallin), glace qui craque au loin, trousseau de clés, surfaceuse, porte qui se ferme, rires étouffés du
souvenir, glissade douce, interrupteurs qui claquent rangée par rangée, lames dans le noir (deux tons proches), battement de cœur S6,
SILENCE stratégique avant S7, STING chaud au twist, freinage de lames, bâtons sur la glace, oiseaux et clocher au matin. Musique « melancolique ».

### Miniature (image brute)
Gros plan de Jade, yeux écarquillés, haleine blanche, tête à demi tournée, et au sol juste derrière elle les deux lignes qui brillent ;
lumière froide et contre-jour chaud. Lou et la chaise NON montrées.

## B — « Règle n°18 de la ville : garde une chaise vide… qui s'y assoit devient de ta famille » (`regle-chaise`, monde `chaise`)

Twist (ne pas le dévoiler avant S6–S7) : chaque maison garde une CHAISE VIDE, peinte en BLEU, à sa table ; si quelqu'un s'y assoit, il devient
de la famille pour toujours. Chez Sacha (13 ans, narrateur) et son oncle BASILE, il n'y a que deux chaises MARRON. « Elle est où, notre chaise
vide ? — Elle est prise. » Dispute ; Sacha se lève, sa chaise TOMBE, un ÉCLAT de peinture marron saute : dessous, c'est BLEU. La chaise vide,
c'était la sienne. Il avait trois ans, il neigeait, la porte était ouverte, il s'est assis. Basile n'est pas son oncle ; il avait repeint la
chaise pour qu'il ne se sente jamais un invité. Fin : une troisième chaise, bleue, peinte à deux. Ton chaleureux, drôle au début. Pas de mère.

OBJET CENTRAL : la CHAISE de Sacha (marron, dossier à trois barreaux, un barreau gravé d'une petite étoile). Gros plan en S4, puis l'ÉCLAT BLEU
en S6 (gros plan net, très lisible, la couleur doit sauter aux yeux), puis la chaise bleue neuve en S9.

### Identité visuelle (TRÈS différente de la ville pluvieuse du lot 32)
Un bourg de montagne chaleureux en blocs, début d'hiver ensoleillé : maisons aux grandes baies vitrées ouvertes sur leur SALLE À MANGER (on voit
chaque table et sa chaise bleue vide, éclairée comme un petit trésor), boîtes aux lettres avec les prénoms de la famille, place avec
sapin, boulangerie, école. Panneau inventé : « RÈGLE N°18 : UNE CHAISE VIDE À CHAQUE TABLE ». Quand quelqu'un s'assoit sur une chaise bleue,
son prénom S'ÉCRIT TOUT SEUL sur la boîte aux lettres (petit effet lumineux doré : signature visuelle de la règle).
La maison de Basile : atelier-cuisine en bois, outils au mur, horloges réparées, établi, poêle, table ronde, deux chaises marron.
Lumières : matin doré (S1–S3) ; cuisine ambrée (S4) ; soir bleu dehors / lampe dure dedans pour la dispute (S5–S6) ; souvenir enneigé, porte
ouverte, lumière chaude sur la neige (S7) ; matin clair (S9) ; place illuminée au crépuscule (S10).

### Personnages (apparence identique d'un plan à l'autre)
- **SACHA** (13 ans) : sweat vert bouteille, jean, baskets blanches, cheveux châtain bouclés en bataille, taches de rousseur. À TROIS ANS (S7) :
  petite combinaison de neige jaune, bonnet à oreilles, mêmes boucles.
- **BASILE** (~58 ans) : grand, large, barbe poivre et sel, bretelles marron sur chemise à carreaux bleus et blancs, crayon sur l'oreille,
  mains tachées de peinture. Même tenue dans le souvenir, barbe brune.
- **LA BOULANGÈRE** (tablier rose, chignon) et **LE FACTEUR** (veste bleue, sacoche, moustache) ; élèves ; familles attablées.

### Scènes (instants : `npx tsx scripts/mots.ts regle-chaise`)
- **S1, accroche 0–3 s.** Image 0 forte : une rue entière de baies vitrées, à chaque table une chaise bleue vide qui brille ; un voyageur
  s'assoit sur l'une d'elles → toute la famille se fige, puis l'acclame ; son prénom s'écrit sur la boîte aux lettres.
- **S2, gag doux.** La boulangère s'assoit pour refaire son lacet, le facteur la regarde bouche bée ; coupe : dix Noëls, pulls assortis.
- **S3.** On peint des chaises en bleu ; travelling devant les maisons ; la dernière, celle de Basile : pas de bleu.
- **S4.** Cuisine-atelier ; les deux chaises marron ; Basile répare une horloge ; question ; « Elle est prise. » sans lever les yeux.
- **S5.** École (moqueries brèves) ; puis la dispute, Sacha debout, Basile immobile, blessé.
- **S6, twist.** La chaise bascule AU RALENTI, choc, éclat qui vole ; SILENCE ; gros plan : du BLEU sous le marron. STING sur « bleu ».
- **S7.** Sacha gratte, tout le dossier est bleu ; Basile s'assoit par terre à côté de lui ; souvenir : la neige, la porte ouverte, le petit
  en combinaison jaune grimpe sur la chaise bleue ; Basile, louche à la main, stupéfait ; le prénom « SACHA » s'écrit sur la boîte.
- **S8.** Basile repeint la chaise en marron pendant que le petit dort ; retour au présent, ils se regardent ; il lui pose la main sur l'épaule.
- **S9.** Matin : ils peignent ensemble une troisième chaise bleue, du bleu sur le nez ; trois chaises à table.
- **S10.** Appel d'abonnement (`appel_abonne: true`, comme `conte/parapluie`), puis plan large de la rue au crépuscule, la chaise bleue vide
  dans leur baie vitrée ; question.

### Sons
Ambiance de bourg d'hiver, feu du poêle qui crépite, tic-tac de plusieurs horloges, chaise que l'on tire, lacet, « ding » doré du prénom qui
s'écrit, pinceau sur le bois, pas sur le plancher, cloche d'école, moqueries (souffles sans mots), choc de la chaise, éclat de peinture qui
rebondit, SILENCE (les horloges s'arrêtent), STING chaud, grattement, vent et neige du souvenir, louche dans la marmite, petits pas, grelots
au crépuscule. Musique « melancolique ».

### Miniature (image brute)
Gros plan de Sacha, bouche bée, larmes aux yeux, tenant devant lui le haut de la chaise marron dont un large éclat laisse voir du BLEU vif
presque lumineux. Fond cuisine flou ambré. Basile NON montré.

## C — « Dans ma ville, deux commentateurs sportifs commentent toute ma vie… » (`humour-commentateurs`, monde `commentateurs`)

Sketch d'humour absurde, très rythmé, sans tristesse ni morale, AUCUN humour d'autorité (ni police, amende, radar, excuses, auto-école, permis,
administration). À DIRECT-LES-BAINS, JACKY et BRIGITTE suivent NORBERT partout avec leur table de commentateurs et commentent sa vie comme
une finale. L'habillage (accroche, pastille de lieu, mots géants « TARTINE », « STOP », « DEDANS », zoom punch) est déjà dans le récit.

### Identité visuelle
Ville pastel de dessin animé traitée comme un STADE : la table des commentateurs (deux micros à bonnette, casques, écran « EN DIRECT ») surgit
PARTOUT : au pied du lit, sur le frigo, sur le toit de l'abribus, dans la baignoire, dans un buisson, dans la poubelle (c'est LE gag visuel :
chaque plan, une cachette plus absurde). Petits éléments de retransmission ORIGINAUX (bandeau « NORBERT 0 – TARTINE 1 », « NORBERT 0 – BUS 14 »,
incrustation « RALENTI », flèches de tactique dessinées à la craie, public de voisins en gradins aux fenêtres, ola). Aucun logo de chaîne ni club.

### Personnages (apparence identique d'un plan à l'autre)
- **NORBERT** (~28 ans, le HÉROS) : pyjama rayé bleu ciel en S1–S3, puis polo orange, bermuda beige, chaussettes dépareillées, épi rebelle ;
  visages : blasé, humilié, amoureux transi, furieux, bouleversé, ravi.
- **JACKY** (~50 ans) : veste de plateau rouge vif, cravate jaune, moustache, casque-micro ; HURLE, debout sur la table, transpire.
- **BRIGITTE** (~50 ans) : tailleur violet, brushing blond géant, fiches et stylo, casque-micro ; analyse avec un sérieux total.
- **CLÉMENCE** (~27 ans) : robe verte à pois, cheveux roux courts, arrosoir ; un micro caché dans l'arrosoir (S8).
- Figurants : voisins-supporters aux fenêtres (écharpes orange), un chien avec une corne de brume, un chauffeur de bus impassible.

### Scènes (instants : `npx tsx scripts/mots.ts humour-commentateurs`)
- **S1, hook 0–3 s.** TRÈS gros plan de l'œil de Norbert qui s'ouvre ; contrechamp : la table des commentateurs au pied de son lit.
- **S2.** Norbert face caméra dans la rue, eux derrière lui en triporteur ; les voisins font la ola ; « Sauf moi ».
- **S3, gag 1.** Table sur le frigo ; la TARTINE tombe au ralenti (mot géant) ; côté beurre ; « ralenti » : la scène rejouée au ralenti avec
  flèches de tactique ; score.
- **S4, gag 2.** Table sur le toit de l'abribus ; course ; le bus démarre sous son nez ; score 14 ; « On reste neutres ».
- **S5, gag 3.** Porte des toilettes (porte fermée, rien de gênant) : leurs têtes dépassent au-dessus ; chuchotements.
- **S6, gag 4.** Clémence arrose ses fleurs ; Norbert transpire (gouttes-fontaines) ; eux dans le buisson ; « BUS » ; public consterné.
- **S7, craquage.** « STOP ! » (mot géant) ; tout se fige ; ils posent leurs micros et partent, dos voûtés, avec leur table ; rue vide, vent,
  feuille qui roule ; le lancer du papier : longue parabole au ralenti ; DEDANS ; silence ridicule, un criquet.
- **S8, twist.** « ET IL LA MET DEDANS ! » : Clémence debout sur le muret, micro sorti de l'arrosoir ; Norbert se retourne ; Jacky et Brigitte
  jaillissent de la POUBELLE ; confettis ; toute la rue explose de joie.
- **S9.** Norbert et Clémence à la table des commentateurs, vestes assorties ; Jacky descend un escalier, rate la marche (chute de dessin animé,
  inoffensive, coussin) ; ralenti ; question ; plan large final, stade de voisins. `appel_abonne: false`.

### Sons
Public de stade synthétisé (murmure, « ooooh », explosion de joie), corne de brume, sifflet, jingle de ralenti (whoosh inversé), grille-pain, tartine
« splotch », pas de course, bus (portes, moteur, klaxon lointain), chasse d'eau comique, arrosoir, gouttes, disque rayé au STOP, micros posés
« poc », vent et criquet, papier qui vole puis « toc » dans la poubelle, couvercle, confettis, chute dans l'escalier + coussin. Musique « rapide »,
coussin très bas dans le silence de S7.

### Miniature (image brute)
Gros plan de Norbert, visage consterné et yeux exorbités, la tartine côté beurre collée sur la joue, et deux micros à bonnette tendus vers sa
bouche depuis les bords ; Jacky hurlant, flou, derrière. Couleurs saturées.

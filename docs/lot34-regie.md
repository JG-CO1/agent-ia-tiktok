# Régie — lot 34 : A le phare (le meilleur ami, la tante) · B règle n°19 (les rires, le petit frère) · C la ville des phrases jamais finies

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
| A | `phare-dix-secondes` | `phare` | 76 | 85,5 s | `narrateur` (Malo, 13 ans), `rose` (sa tante, gardienne) | `conte/telesiege` (lot 32 A : cinéma, émotion), `conte/ferry` (mer de nuit), `conte/poirville/plans.ts` |
| B | `regle-rires` | `rires` | 77 | 85,9 s | `narratrice` (Nina, 13 ans), `tom` (petit frère, 6 ans) | `conte/chaise` (lot 33 B : intérieurs et bourg), `conte/parapluie` (règle, appel d'abonnement), `conte/poirville/plans.ts` |
| C | `humour-phrases` | `phrases` | 78 | 87,9 s | `margot` (héroïne), `gontran` (boulanger), `huguette` (tatie), `steeve` | `conte/commentateurs` (lot 33 C), `conte/bruitages` (lot 32 C : bulles, habillage) |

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
- Contrôle : TOUJOURS par `scripts/sous-verrou.sh`, qui prend le verrou commun et nettoie derrière lui (un seul rendu à la fois sur la machine) :
  - planche : `scripts/sous-verrou.sh planche <id> <secondes|sNN|sNNpM> <nom>` (12 à 16 instants groupés) ; miniature : `scripts/sous-verrou.sh miniature <id> <fichier.json>` ;
  - les rendus complets du lot 33 tournent en même temps : l'attente du verrou peut durer 10 à 30 minutes. Lance donc TOUJOURS ces commandes en
    arrière-plan (délai de 2 h) et continue d'écrire en attendant ; jamais plus d'UNE commande en attente par agent ;
  - n'efface JAMAIS toi-même `/tmp/remotion-webpack-bundle-*`, et ne termine pas ton travail avec une commande encore en attente ;
  - tes fichiers sont compilés aussi par les rendus en cours : n'écris jamais d'`import` vers un fichier qui n'existe pas encore (crée d'abord le
    fichier importé), et garde à tout instant une version qui compile ;
  - LIS ensuite les JPG `histoires/sorties/<id>/planche-*.jpg` et corrige ;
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
  (`{"nom": "1", "t": …, "cam": {"pos": […], "look": […], "fov": …}, "vignette": …}`), rendu une fois (par `scripts/sous-verrou.sh`) en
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

## A — « Dans ce phare, la lumière s'éteint dix secondes chaque nuit… interdit de demander pourquoi » (`phare-dix-secondes`, monde `phare`)

Twist (ne JAMAIS le dévoiler avant S7) : chaque nuit à 22 h, le phare s'éteint dix secondes ; interdit de demander pourquoi. La gardienne est
ROSE, la tante de MALO (13 ans, narrateur). Malo et son meilleur ami YANIS se faisaient signe avec deux LAMPES DE POCHE ROUGES : trois éclairs,
« je suis là ». Yanis a déménagé de l'autre côté de la baie ; Malo se croit oublié, a jeté sa lampe dans un tiroir et interdit son prénom.
Un soir, dans le noir, il monte et crie « Pourquoi tu fais ça ? » ; Rose : « Retourne-toi, Malo. » : de l'autre côté de l'eau, une minuscule
lumière rouge, un éclair, deux, trois. La lampe de Yanis est trop faible quand le phare est allumé ; depuis un an, Rose éteint un phare entier
pour qu'il la voie. Il répond. Depuis, le phare s'éteint vingt secondes : dix pour lui, dix pour moi. Fin JOYEUSE. Personne ne meurt, aucun
naufrage, pas de mère.

OBJET CENTRAL : la LAMPE DE POCHE ROUGE (deux initiales gravées « M + Y ») : gros plan en S4, jetée au tiroir en S5, la lumière jumelle en S7,
Malo la reprend en S9.

### Identité visuelle
Une côte ORIGINALE en blocs, superbe : PHARE rayé blanc et bleu nuit sur un rocher, escalier en colimaçon, grande lentille dorée qui tourne,
balcon circulaire, petite maison accolée, port de pêche (barques, casiers, filets), large BAIE noire et étoilée, et loin en face une ligne de
collines avec quelques maisons. Le FAISCEAU du phare (cône volumétrique doré qui balaie la mer) est la signature : quand il s'éteint, la
nuit devient bleu profond et les étoiles et leurs reflets apparaissent (image magnifique, JAMAIS un écran noir : tout reste lisible).
Un grand compte à rebours discret peut être montré par une horloge de marine en laiton (22 h 00) ; pas de chiffres géants.
Lumières : faisceau or / nuit bleue (S1–S2), intérieur ambré du phare (S3), souvenir au crépuscule rose avec deux lampes rouges (S4), jour gris de
pluie et camion de déménagement (S5), bleu profond étoilé (S6–S7), visages éclairés de rouge doux (S7–S8), nuit dorée joyeuse (S9).

### Personnages (apparence identique d'un plan à l'autre)
- **MALO** (13 ans) : ciré JAUNE ouvert sur marinière, pantalon bleu, bottes blanches, cheveux noirs en épis.
- **ROSE** (~50 ans) : gros pull torsadé bleu marine, foulard rouge, cheveux gris-blond en longue tresse, salopette ; regard malicieux et tendre.
- **YANIS** (13 ans) : sweat rouge, cheveux bruns très bouclés, sac à dos bleu ; vu en S4 et S5, puis tout petit de l'autre côté de l'eau en S8–S9.
- **LES PÊCHEURS** (bonnets, barbes, cirés) qui retiennent leur souffle et comptent sur leurs doigts (touche d'humour).

### Scènes (instants : `npx tsx scripts/mots.ts phare-dix-secondes`)
- **S1, accroche 0–3 s.** Image 0 forte : le phare et son faisceau doré au-dessus de la mer ; il S'ÉTEINT net sur « s'éteint » ; panneau « INTERDIT DE
  DEMANDER POURQUOI » à la porte du phare.
- **S2.** 22 h à l'horloge ; les pêcheurs sur le quai retiennent leur souffle, comptent sur leurs doigts ; le faisceau revient ; ils reprennent
  comme si de rien n'était.
- **S3.** Rose dans la lanterne, chiffon sur la lentille ; Malo l'interroge du regard ; « Un jour, tu regarderas du bon côté. »
- **S4.** Souvenir : Malo sur un rocher, Yanis sur l'autre rive du petit port ; GROS PLAN lampe rouge ; trois éclairs, trois éclairs en réponse.
- **S5.** Le camion de déménagement ; Yanis à la vitre ; un an qui passe (calendrier de feuilles) ; la lampe jetée au tiroir ; Malo se bouche les
  oreilles quand Rose ouvre la bouche.
- **S6.** Le phare s'éteint ; Malo grimpe l'escalier en colimaçon ; dos à la mer, face à Rose, il crie ; elle tend le doigt derrière lui.
- **S7, twist.** Il se retourne ; la baie immense, bleue ; SILENCE ; un point ROUGE : un éclair (STING), deux, trois ; gros plan de ses yeux où la
  lumière rouge se reflète.
- **S8.** Démonstration claire : phare allumé, on ne voit rien de l'autre rive ; phare éteint, la petite lampe apparaît. De l'autre côté,
  Yanis chaque nuit sur sa colline (pluie, neige, été). Rose, la main sur l'interrupteur géant, qui regarde Malo du coin de l'œil.
- **S9.** Malo dévale, ouvre le tiroir, remonte ; trois éclairs rouges ; en face, la lampe s'agite comme une folle ; les pêcheurs lancent leurs
  bonnets ; plan large final : le phare éteint entre deux petites lumières rouges qui se répondent. Question. `appel_abonne: false`.

### Sons
Mer calme en boucle, vent, mécanisme du phare qui tourne (ronron de laiton), extinction (grand « clonk » + souffle qui descend), rallumage (montée +
« clonk »), horloge de marine, respiration retenue des pêcheurs, pas dans l'escalier métallique, tiroir, camion, clic-clic de la lampe de poche
(trois éclairs = trois notes, le MÊME motif en S4, S7, S9), corne de brume lointaine et douce, battement de cœur S6, SILENCE avant S7, STING chaud,
mouettes, cris de joie étouffés des pêcheurs. Musique « melancolique ».

### Miniature (image brute)
Gros plan de Malo en ciré jaune, bouche ouverte, visage éclairé d'un côté en or et de l'autre en ROUGE mystérieux, le phare ÉTEINT derrière lui dans la
nuit bleue. La lampe et Yanis NON montrés.

## B — « Règle n°19 de la ville : interdit d'allumer une lampe… ici, seuls les rires éclairent » (`regle-rires`, monde `rires`)

Twist (ne pas le dévoiler avant S7) : dans la ville, aucune lampe : seuls les RIRES éclairent les maisons. Chez NINA (13 ans, narratrice), la lumière
c'était PAPI et son LIVRE DE CENT BLAGUES. Papi est mort au printemps ; plus personne ne rit ; pourtant chaque nuit une petite lumière tremble
sous le plancher. Nina descend à la cave : un rire qui n'a pas envie de rire. C'est TOM, son petit frère de six ans, qui se FORCE à rire tout seul,
le livre sur les genoux, les joues pleines de larmes, pour qu'il ne fasse pas noir. Elle lit une blague, ils ne la comprennent pas, et éclatent
d'un VRAI rire qui éclaire toute la ville. Ton : drôle, puis serré, puis éclatant. Pas de mère (papa seulement, en silhouette tendre).

OBJET CENTRAL : le LIVRE DE BLAGUES (couverture jaune usée, « 100 BLAGUES » écrit à la main, une moustache dessinée) : gros plan en S3, REVIENT en S7.

### Identité visuelle (TRÈS différente du bourg du lot 33)
Une ville de CRÉPUSCULE éternel en blocs, ruelles en pente, toits pointus violets et bleus, linge aux fenêtres. AUCUNE lampe : les réverbères sont
décoratifs, sans ampoule. La lumière sort des GENS : à chaque rire, une bouffée de lumière dorée part de la bouche et remplit la pièce, les
fenêtres s'allument de l'intérieur (signature visuelle). Rire faible = lueur orangée tremblante ; vrai rire = or éclatant qui déborde dans la rue.
Panneau : « RÈGLE N°19 : INTERDIT D'ALLUMER UNE LAMPE ». Même dans l'ombre, tout reste lisible (ciel mauve, rebords clairs).
Lumières : crépuscule mauve + fenêtres or (S1–S2), salon explosant d'or (S3), maison bleue et éteinte (S4), rais orangés entre les lattes du
plancher (S5), escalier de cave (S6), lueur chétive sur le visage de Tom (S7–S8), montée jusqu'à l'or total (S9), ville entière illuminée (S10).

### Personnages (apparence identique d'un plan à l'autre)
- **NINA** (13 ans) : robe de chambre bleu nuit à étoiles sur pyjama blanc (nuit), pull corail et jupe-salopette en jean (jour), carré brun, frange.
- **TOM** (6 ans, TRÈS petit) : pyjama vert à dinosaures (dessin original), cheveux blonds en pétard, une dent en moins, chaussettes trop grandes.
- **PAPI** (S3) : gilet moutarde, nœud papillon rouge, crâne rond, grosses lunettes, rire énorme. **PAPA** : chemise bleue, épaules basses.
- **LA BOULANGÈRE et SON MARI** (qui fait l'idiot avec une baguette), **LES JUMEAUX DU 8**, **MONSIEUR FERNAND** (chapeau, sinistre, mange sa soupe à
  tâtons : cuillère dans l'oreille).

### Scènes (instants : `npx tsx scripts/mots.ts regle-rires`)
- **S1, accroche 0–3 s.** Image 0 forte : ruelle sombre ; quelqu'un éclate de rire à une fenêtre et TOUTE la maison s'illumine d'or ; puis une deuxième,
  une troisième. Un homme approche la main d'un interrupteur condamné par une croix en bois ; panneau.
- **S2, gags.** Boulangerie en plein jour ; jumeaux qui se chatouillent au-dessus de leurs cahiers ; monsieur Fernand à tâtons dans le noir.
- **S3.** Papi lit, gros plan sur le livre ; toute la famille pliée de rire ; la lumière déborde dans la rue.
- **S4.** Le fauteuil vide de papi, son livre posé dessus ; la lumière s'éteint ; trois silhouettes à table dans le bleu.
- **S5.** Nuit ; Nina dans son lit ; rais de lumière tremblants entre les lattes ; le livre a DISPARU du fauteuil (indice discret).
- **S6.** L'escalier de la cave ; la lueur sous la porte ; le rire forcé ; main sur la poignée.
- **S7, twist.** Porte ouverte ; Tom minuscule sur une caisse, le livre, il rit et pleure ; lueur de sa bouche ; STING ; sa réplique, face caméra.
- **S8.** Montage : Tom qui descend chaque nuit en chaussettes, s'endort sur le livre, se secoue et recommence.
- **S9.** Nina s'assoit contre lui, lit ; « J'ai pas compris. » ; ils se regardent, pouffent, explosent : l'or monte par l'escalier, traverse la
  maison, réveille papa qui rit aussi, puis TOUTE la ville s'illumine fenêtre après fenêtre ; monsieur Fernand découvre qu'il mangeait du savon.
- **S10.** Appel d'abonnement (`appel_abonne: true`, comme `conte/parapluie`), puis plan large final de la ville d'or ; question.

### Sons
Crépuscule (grillons, vent dans le linge), RIRES synthétisés variés SANS mots (grave, aigu, gloussement, fou rire), lumière qui s'allume (« fwoom »
chaleureux et grelots), qui s'éteint (souffle descendant), baguette, chatouilles, cuillère, pages du livre, horloge, lattes qui grincent, pas dans
l'escalier, poignée, reniflement, rire forcé de Tom (chétif, sous la voix), SILENCE avant la porte, STING, montée lumineuse en cascade (S9).
Musique « melancolique ».

### Miniature (image brute)
Gros plan de Nina dans le noir, regard effrayé vers le bas, visage éclairé PAR EN DESSOUS par des rais dorés qui sortent d'entre les lattes du
plancher. Tom et le livre NON montrés.

## C — « Dans ma ville, personne ne finit jamais ses phrases… sauf moi » (`humour-phrases`, monde `phrases`)

Sketch d'humour absurde très rythmé, sans tristesse ni morale, AUCUN humour d'autorité (ni police, amende, radar, excuses, auto-école, permis,
administration). À POINT-DE-SUSPENSION, personne ne finit ses phrases, sauf MARGOT. **INDICE CACHÉ, essentiel pour la revoyure** : à CHAQUE
phrase terminée à voix haute (surtout par Margot, mais aussi « Bonne journée ! », « Ça fait du bien. », « Jamais ça. »), un élément du décor DISPARAÎT derrière elle
dans un petit « pouf » de fumée (arbre, lampadaire, statue, maison, clocher…), sans que personne le commente. La ville se vide peu à peu ; en S8
il ne reste qu'un champ. Prévois la liste ordonnée des disparitions dans `histoire.ts` et respecte la continuité d'un plan à l'autre.
L'habillage (accroche, pastille de lieu, mots géants « TROU », « STOP », « POINT », zoom punch) est déjà dans le récit.

### Identité visuelle
Ville de livre d'images, couleurs franches (corail, turquoise, jaune citron), rues dessinées comme des lignes de cahier, bancs en forme de virgule,
fontaine en trois boules (les trois points), bulles de dialogue 3D qui se terminent par « … » et retombent au sol. Enseignes inachevées
(« BOULANGE », « COIFF », « ÉPICE ») : drôle et cohérent.

### Personnages (apparence identique d'un plan à l'autre)
- **MARGOT** (~26 ans, l'HÉROÏNE) : combinaison rouge tomate, tee-shirt blanc, foulard à pois dans des cheveux noirs très courts, boucles d'oreilles en
  forme de POINT ; visages : patiente, inquiète, à bout, volcanique, horrifiée, faussement innocente.
- **GONTRAN** (~50 ans, boulanger) : énorme, toque, tablier farineux, moustache en guidon.
- **TATIE HUGUETTE** (~75 ans) : robe jaune canari, lunettes papillon, moufles de four.
- **STEEVE** (~28 ans) : chemise hawaïenne, bouquet, sourire niais.
- Figurants : passants qui laissent leurs gestes en plan aussi (un lacet à moitié noué, un peintre qui s'arrête au milieu du mur).

### Scènes (instants : `npx tsx scripts/mots.ts humour-phrases`)
- **S1, hook 0–3 s.** Gontran agite les bras : « Attention au… » ; Margot se retourne : « Au quoi ? » ; elle tombe dans un trou d'eau (SPLASH) ; sa tête
  dépasse : « Au TROU ! » (mot géant).
- **S2.** Margot trempée face caméra ; derrière elle un premier « pouf » : un arbre disparaît ; « Sauf moi ».
- **S3, gag 1.** Boulangerie : la baguette ; elle hésite, croque : ses cheveux triplent de volume, ou ses joues virent au bleu ; « AVEC QUOI, GONTRAN ? »
- **S4, gag 2.** Cuisine de tatie : la tarte ; elle claque la porte du four → BOUM (noir de suie, yeux qui clignent) ; « Ah oui. Jamais ça. »
- **S5, gag 3.** Steeve à genoux, violons, pétales ; « Voilà. Ça fait du bien. » ; il s'en va, soulagé ; Margot, pétales sur la tête.
- **S6.** Cinéma « LE RETOUR DU » ; pont coupé en deux, panneau « DANGER, NE PAS » ; le roman dont la dernière page est vide ; le docteur qui tapote l’épaule de Margot, radio à la main, et s’en va.
- **S7, craquage.** « STOP ! » ; à chaque mot (« Sujet ! Verbe ! Complément ! POINT ! ») un bâtiment disparaît derrière elle ; leurs réponses
  inachevées ; hurlement.
- **S8, twist.** Gontran, à contrecœur, finit sa phrase ; tension ; POUF : sa boulangerie disparaît, la baguette lui reste en main ; travelling
  arrière : il n'y a PLUS DE VILLE, un champ et quatre personnes ; Margot comprend ; flash-back éclair des « poufs » qu'on n'avait pas remarqués.
- **S9.** « C'est moi qui… » : tout le monde l'applaudit ; la boulangerie REVIENT d'un « pop » ; Steeve et elle, phrases en suspens ; la question finale
  elle-même n'est pas finie : Margot, face caméra, se bouche la bouche, clin d'œil. `appel_abonne: false`.

### Sons
Place ensoleillée, « pouf » (TOUJOURS le même, discret puis de plus en plus fort), trois petites notes montantes suspendues à chaque « … » (gimmick), splash,
baguette croustillante, cheveux qui poussent (boing), four, BOUM de dessin animé, violon ridicule qui s'arrête net, pétales, vent dans le champ
vide, criquet, disque rayé, flash-back en rafale de poufs, « pop » du retour, applaudissements. Musique « rapide », coussin très bas en S8.

### Miniature (image brute)
Gros plan de Margot, folle de rage, bouche grande ouverte, veine au front, une bulle de dialogue blanche contenant seulement « … » près de son visage ; derrière,
la moitié d'une maison est en train de disparaître en fumée. Couleurs saturées.

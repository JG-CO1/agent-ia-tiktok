# « Dos à la mer », l'histoire complète (longue de hit L1) : régie

Version longue du Short le plus vu de la chaîne (`plage-dos-mer`, monde `conte/plage/`). Récit `histoires/recits/longue-mer.json` : **ne le modifie jamais**. Environ 9 min, 1920×1080, 30 i/s, rendu cinéma, sous-titres mot par mot en bas.
**La voix n'est pas encore enregistrée** : `histoires/sorties/longue-mer/minutage.json` est ESTIMÉ (`"estime": true`). Les secondes changeront, les indices des mots non. Donc : **aucune seconde écrite en dur, jamais** ; tout se cale sur `t(d, scène, mot)`, et un geste s'étire ou se resserre avec la phrase.

Un seul monde `video/histoire/blocs/conte/longuemer/`, coupé en 6 lieux. `histoire.ts` (table `TEMPS`) dit quel passage et quel lieu sont à l'image, mot par mot.
Un agent écrit d'abord le socle (`commun.ts`, `temps.ts`, `histoire.ts`, `def.ts`, `Decor.tsx`, `plans.ts`, `mise.ts`, `physique.ts`, `toile.ts`) et le lieu `promenade`. Les autres écrivent chacun UN lieu : `lieux/<lieu>/{lieu.ts, plans.ts, sons.ts}` (+ `toile.ts`, `decor*.ts`, `jeu.ts`), sans toucher au socle ni aux autres lieux (besoin d'un changement : dis-le dans ton rapport).

## À lire, dans cet ordre, et rien de plus
1. `docs/PHYSIQUE-3D.md` ; 2. cette page ; 3. `docs/sportif-ali-regie.md`, sections « Contrat d'un lieu », « Image », « Machine partagée et contrôle » (remplace `ali` par `longuemer`, `sportif-ali` par `longue-mer`) ; 4. `docs/ORDRES-REEL-23-DEC.md` (points h à l, corrections 1 et 3), qui l'emporte sur toute demande de gros plan ; 5. `npx tsx scripts/mots.ts longue-mer` ; 6. `conte/plage/{monde,persos,toile,poses}.ts` : l'univers du hit ; 7. un lieu réussi pour la forme : `conte/curie/lieux/cabane/`.
Bruitages : `src/audio/synth-longuemer-<lieu>.ts` → `video/public/sfx/longuemer-<lieu>/`.

## Le spectateur du hit doit la reconnaître
- **Même géographie que le Short** (`conte/plage/monde.ts`) : la mer vers −z, la plage, le mur, la promenade, les maisons, la rue qui monte vers la dune, la vieille cabane au sommet, les rochers noirs à l'ouest, le kiosque à glaces, les cabanes rayées. On ajoute des quartiers, on ne déplace rien.
- **Mêmes personnages** (`conte/plage/persos.ts`) : le narrateur (t-shirt jaune, short bleu, cheveux en bataille ; 5 ans au chapitre 2, 12 ans ensuite), la mère (robe bleu marine, gilet blanc, cheveux attachés), le père (pull marin rayé, bonnet rouge ; barbe blanche et bonnet délavé sept ans après), le marchand de glaces (tablier rose, calot blanc).
- **Nouveaux** : **madame Perle** (la plus vieille, châle, lunettes rondes, deux aiguilles, une écharpe rayée qui n'en finit pas), **Lou** (12 ans, salopette corail, deux tresses, bottes jaunes), **le facteur** (sacoche, casquette bleue, toujours un peu mouillé).
- Les trois images du Short reviennent, plus fortes : tous de dos face à la mer ; les vagues suspendues ; la cabane et sa lampe.

## Les cinq fils rouges (à montrer tôt, sans insister, et à payer à la fin)
1. **Trois coups de lampe** (chap. 2, 3, 4, 5) : même rythme, même jaune chaud `#FFC24A`, partout. C'est LE signe du film.
2. **L'œil peint, plus gros que l'autre** : sur la proue du bateau jaune (chap. 2), puis sur la planche au-dessus de la porte de la cabane (chap. 5).
3. **L'écharpe oubliée** : sur le ponton (chap. 2), dans les mains de maman sur les rochers (chap. 3), au cou de papa (chap. 6).
4. **Deux tasses** (chap. 3), une tasse qui tombe, puis **trois tasses** (chap. 6).
5. **Derrière, il n'y a rien à voir** : murs aveugles, dos sans fenêtre. Aux chapitres 1 à 4, la caméra ne montre JAMAIS la dune ni la cabane : si on regarde vers l'intérieur des terres, un mur, la brume ou le bord du cadre les cache. La lueur jaune, elle, peut frôler un toit une demi-seconde.

## Règles d'image propres à ce film
- **Orientation** : jusqu'au mot « retourné » (scène 6 de l'écran, indice 5, mot 53), tout le monde fait face à la mer, toujours, même à table, même pour parler : on se parle côte à côte, on tend les choses par-dessus l'épaule, on recule pour rentrer. Un figurant tourné vers la ville serait une faute.
- La caméra, elle, peut être côté mer et montrer les visages.
- Couleurs : jour laiteux et pastel (chap. 1), or du souvenir (chap. 2), bleu-noir puis gris plat (chap. 3), heure bleue et reflet jaune (chap. 4), nuit de lampions (chap. 5), aube rose qui vient de DERRIÈRE la ville (chap. 6).
- La mer est un personnage : elle respire, elle grogne, elle s'arrête, elle s'excuse. Jamais de monstre, jamais de noyade, jamais de corps.
- Personne ne meurt, personne n'est humilié ; le facteur se relève toujours en saluant.
- Personnages entiers dans 2 plans sur 3 au moins ; en 16:9, mets deux ou trois personnes dans la largeur plutôt qu'un visage.

## Répartition et direction (scène = indice de `mots.ts`)

### `promenade` : ouverture (scène 0) et chapitre 1 (scène 1, mots 0 à 122, 140 à 231) (≈ 40 plans)
- **Image 0** : la vague géante, arrêtée en l'air au-dessus de la promenade, énorme, immobile ; tout le reste bouge : gouttes suspendues que la caméra traverse, lampions qui se balancent, vingt personnes qui hurlent les mains sur la tête ; au centre, de face, le garçon, dos à la mer, qui regarde par-dessus notre épaule. « Tous ces gens qui hurlent » : travelling le long des visages. « Regardé derrière moi » : son visage ; on ne voit PAS ce qu'il voit : seulement une lueur jaune sur sa joue. Le carton-titre se pose sur la vague figée.
- **La ville** : grande vue aérienne qui descend : cinq cents façades du même côté, comme des tournesols. Bancs, cabanes, un chien museau aux vagues, puis trois chiens alignés, puis un chat qui triche et ferme les yeux (gag). « Fais le tour d'une maison » : la caméra fait le tour en un seul mouvement : façade fleurie, côté, et derrière un mur blanc, lisse, avec juste une ombre de chat.
- Le marchand : un seul plan de profil : la cliente de dos, le cornet qui arrive par-dessus l'épaule, la boule qui penche, rattrapée. Enseigne « GLACES », et sous l'enseigne « SERVICE À RECULONS ».
- L'école : la classe entière face à une immense vitre, la maîtresse écrit à la craie sur la vitre, « 7 × 8 = 56 », une mouette passe dans le 8.
- **SPECTACULAIRE : la grande marche arrière** : deux cents personnes qui reculent ensemble dans la rue, au soleil couchant, en se saluant de la main, comme un ballet vu d'en haut ; les pas tombent en rythme.
- Le rétroviseur : poignets alignés, clic clic clic, les pieds dans le miroir ; un doigt baisse celui d'un enfant qui le levait trop haut. Panneau « INTERDIT DE TOURNER LE DOS À LA MER » (une silhouette barrée).
- **La table du soir** : une longue table, douze dîneurs tous du même côté, épaule contre épaule, la mer par la fenêtre ; le plat passe de main en main. « Et derrière nous, y'a quoi ? » : la caméra glisse derrière les chaises : douze dos, un mur, l'ombre ; elle s'arrête avant de se retourner.

### `place` : le facteur et madame Perle : chapitre 1 (scène 1, mots 123 à 195) ; chapitre 4 (scène 4, mots 56 à 87 et 170 à 197) ; fin (scène 6, mots 137 à 155 et 178 à 207) (≈ 26 plans)
- La petite place du port, sa fontaine ronde, la boîte aux lettres, le banc de madame Perle face au large, les bateaux de pêche.
- « Onze fois » : le facteur recule, plouf ; trois saisons, trois angles, la même fontaine ; un canard en plastique l'attend. Compteur peint sur la margelle : « 11 ».
- L'écharpe de madame Perle : on part de ses aiguilles et on suit la laine : autour du banc, du lampadaire, d'un bateau, tout le port, et retour à ses pieds. « La mer oublie ceux qui lui tournent le dos » : elle parle sans lever les yeux, les aiguilles s'arrêtent sur « dos ».
- Chapitre 4 : le garçon demande ; trois boules de glace au ralenti, splash ; le facteur, re-plouf (« 12 » sur la margelle). Madame Perle : ses mains qui tremblent, une maille qui file ; derrière ses lunettes, un reflet jaune.
- Fin : elle pose son ouvrage, se lève, se retourne la première ; son écharpe tourne avec elle comme une vague. Puis les façades arrière : on perce des fenêtres, volets neufs, rires ; le marchand se retourne et sert de face, étonné d'avoir des clients avec des yeux ; le facteur marche enfin en avant, fier, regarde un oiseau, plouf.

### `ponton` : chapitre 2 (scène 2, entière) et la nuit de la tempête, chapitre 3 (scène 3, mots 0 à 58) (≈ 36 plans)
- Le ponton de bois, le petit bateau jaune, son œil peint, les rochers noirs à la sortie, la maison avec la fenêtre du garçon à l'étage, la lampe de poche sur le rebord.
- Le garçon a 5 ans, il peint l'œil trop gros, langue tirée, papa accroupi à côté, du jaune sur le nez.
- Matin : le bateau part, maman court sur les planches, l'écharpe à la main ; il revient à la rame, tout content : le bisou. Trois matins, trois lumières, même geste : on comprend qu'il le fait exprès.
- **Trois coups** : nuit d'été, le bateau passe les rochers : un, deux, trois ; à la fenêtre, un, deux, trois. Champ, contrechamp, puis les deux lumières dans le même grand plan. « Tant que tu vois ma lampe » : papa, à genoux devant lui, la lampe entre eux.
- Le dimanche : à trois dans la barque ; maman chante faux, les mouettes s'en vont l'une après l'autre, la dernière met une aile sur sa tête. Papa garde les yeux sur les vagues, même en souriant. « Quelque chose de plus important que la mer » : son regard glisse une seconde vers son fils, et revient.
- **SPECTACULAIRE : la tempête** : le ciel se ferme comme un couvercle ; les bateaux rentrent un par un, il les compte sur ses doigts, sur la vitre embuée ; la place du bateau jaune reste vide. Trois coups dans le noir ; un éclair montre une mer immense ; rien. La nuit passe sur son visage ; la lampe faiblit, tremble, s'éteint dans sa main.

### `rochers` : chapitre 3 (scène 3, mots 59 à 225) et chapitre 6 (scène 6, mots 0 à 136) (≈ 44 plans)
- Matin plat, sans une vague ; une rame sur le sable, et ses traces. La ville descend en silence, alignée au bord de l'eau. Madame Perle pose ses aiguilles : le petit bruit s'entend partout.
- Maman prend l'écharpe au portemanteau, monte sur les rochers noirs. **Les soirs qui passent** : même cadre, douze lumières, elle ne bouge pas ; le ciel, la neige, les mouettes, le garçon qui grandit à côté d'elle bougent (sept marques sur le rocher).
- **Les deux tasses** : la vapeur de la première, la vapeur de la deuxième qui s'éteint toute seule. Neige sur ses épaules ; le garçon lui met son propre bonnet. « Même pas pour moi » : il tend la main derrière elle, elle la sent, elle ne se tourne pas ; sa main à elle recule et serre la sienne.
- Chapitre 6 : la mer arrêtée tout autour d'elle, les rochers comme une île dans un tableau. Elle secoue la tête, les yeux fermés. **« J'ai oublié mon écharpe ! »** : ses yeux s'ouvrent. La tasse tombe au ralenti, se casse, une goutte reste en l'air avec les autres. **SPECTACULAIRE : elle se retourne** : un seul plan, la caméra tourne avec elle, la mer figée sort du cadre et la ville, la dune, la lampe entrent une par une ; et lui, tout petit, en haut.
- Papa descend : un pas, tout le monde regarde les vagues, deux, trois ; silence ; elles retombent toutes douces, viennent toucher ses pieds et repartent. L'écharpe. Le bisou de plus. Le garçon se glisse entre eux.

### `flaque` : chapitre 4 (scène 4, mots 0 à 55, 88 à 169, 198 à 248) (≈ 30 plans)
- La plage à marée basse, l'heure bleue, des flaques comme des miroirs ; au loin, minuscule, maman sur les rochers.
- La lueur : un point jaune dans l'eau, entre le reflet d'un nuage et celui de ses propres genoux ; un crabe passe dessus. Trois soirs, trois flaques, la même lumière.
- Lou arrive à reculons, s'assoit côte à côte avec lui, partage son goûter par-dessus l'épaule. « Et si c'était quelqu'un ? » : ils regardent tous les deux l'eau, jamais derrière.
- **SPECTACULAIRE : le rétroviseur** : le poignet se lève, centimètre par centimètre ; dans le miroir : les pieds, le sable, les toits, le début d'une dune ; la mer grogne, tout le sable tremble, une seule vague traverse la plage comme un doigt et casse le miroir, sans mouiller le garçon. Le silence d'après.
- « Regarde. Compte ! » : Lou à plat ventre, menton au ras de l'eau, ses doigts qui comptent. Un, deux, trois : l'eau s'allume trois fois ; plus rien ; encore trois. Le visage du garçon éclairé d'en bas ; il sort de sa poche la vieille lampe. Il ne respire plus : la flaque devient lisse.

### `dune` : chapitre 5 (scène 5, mots 37 à 321) (≈ 48 plans) ; l'aube et la fin (scène 6, mots 156 à 177 et 208 à 256) (≈ 14 plans) ; la fête, chapitre 5 (scène 5, mots 0 à 36), se joue sur la promenade du socle
- **La fête de la mer** : promenade de nuit, lampions, fanfare dos à la ville, guirlandes, banderole « FÊTE DE LA MER ». Lou lui prend la main. « Vas-y ».
- **SPECTACULAIRE, le cœur du film : il se retourne.** Tour complet, lent, la caméra avec lui ; les cris, le cornet lâché, les lampions ; puis plus un bruit. La mer se fige : la vague géante de l'image 0, vue cette fois jusqu'au bout. « Pour la première fois de ma vie » : la rue, les murs aveugles, le bout de la rue, et la dune qui monte, bleue, avec une petite lumière.
- La cabane, par morceaux, au rythme de la voix : la planche jaune, l'œil peint (le même, reconnaissable), la fenêtre, la lampe, la main, l'homme. Le garçon répond : trois coups, la lampe marche à peine. L'homme ne bouge plus. Il sort.
- La course : toute la rue, puis la dune, le sable qui se dérobe, travelling latéral ; **le bond dans ses bras, exactement comme à 5 ans** (fondu avec le même geste sur le ponton).
- Le récit de papa, dans la cabane, tous les deux assis côte à côte : la nuit de la tempête (le bateau cassé sur l'autre versant, lui debout, trempé) ; le chemin vers la maison ; il se retourne, sans hésiter. Puis : un pas vers la ville, et l'eau monte dans la rue, jusqu'aux portes ; il recule, elle redescend. Sept hivers derrière la même fenêtre ; en bas, tout petit, une femme et deux tasses. Il crie, les vagues couvrent sa voix ; alors la lampe.
- **L'aube** : la ville réveillée, tout le monde de l'autre côté des maisons pour la première fois ; le soleil sort de derrière la dune, l'ombre des toits se retire de la plage ; deux cents visages éclairés de face.
- **Dernière image** (10 s de queue, à tenir vivante) : les rochers noirs, trois tasses qui fument, trois silhouettes de dos ; le garçon se retourne vers nous et allume sa lampe : un coup, deux coups, trois coups.

## Miniatures (16:9 et verticales)
1. émotion : le garçon de face, terrifié, dos à la vague géante arrêtée, « NE TE RETOURNE PAS ». 2. mystère : la cabane sur la dune, la lampe, une silhouette, « QUI EST LÀ ? ».

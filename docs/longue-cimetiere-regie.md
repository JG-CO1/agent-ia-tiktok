# « Le cimetière des cloches », l'histoire complète (longue de hit L2) : régie

Version longue du Short `cimetiere-cloches` (monde `conte/cimetiere/`). Récit `histoires/recits/longue-cimetiere.json` : **ne le modifie jamais**. Environ 8 min, 1920×1080, 30 i/s, rendu cinéma, sous-titres mot par mot en bas.
**La voix est enregistrée** (25 décembre 2026, 485 s) : `minutage.json` est le vrai. Aucune seconde écrite en dur : tout se cale sur `t(d, scène, mot)`.

Un seul monde `video/histoire/blocs/conte/longuecimetiere/`, coupé en 5 lieux, même organisation que `docs/longue-mer-regie.md` (socle écrit par un premier agent avec le lieu `colline`, puis un agent par lieu ; mêmes lectures, mêmes contrats, remplace `longuemer` par `longuecimetiere` et `longue-mer` par `longue-cimetiere` ; l'univers du hit à relire est `conte/cimetiere/{monde,persos,toile,poses}`).
Bruitages : `src/audio/synth-longuecimetiere-<lieu>.ts` → `video/public/sfx/longuecimetiere-<lieu>/`.

## Le spectateur du hit doit la reconnaître
- **Même géographie** (`conte/cimetiere/monde.ts`) : la colline, le mur de pierre, l'arche « CIMETIÈRE DU VAL », l'allée centrale, la chapelle et son vitrail, la cabane du fossoyeur, la tombe de la mère à l'est, la tombe minuscule derrière la chapelle, contre le mur de lierre. Chaque tombe a sa cloche de bronze.
- **Mêmes personnages** (`conte/cimetiere/persos.tsx`) : le narrateur (25 ans, long manteau noir, écharpe gris clair ; enfant de 5 à 10 ans au chapitre 2, même écharpe trop longue), monsieur Armand (salopette brune, chemise verte, casquette, grosse moustache blanche, pelle), la dame du banc (châle noir, chignon gris), l'assemblée, le chat noir.
- **Nouvelle à l'image** : maman vivante, au chapitre 2 : robe jaune citron, tablier, cheveux châtains relevés, le même rire que son fils ; toujours un détail en double sur elle (deux barrettes, deux boutons du même côté, deux tasses).
- **Pudeur** : cercueil toujours FERMÉ ; aucun corps, aucun squelette, aucune image d'accouchement ni de bébé mort. L'enfant perdu se dit par des objets (moufles, cuillère, pierre) et par une place vide à côté du narrateur. Rien d'effrayant : la nuit est bleue et douce, les cloches sont chaudes.

## Les cinq fils rouges (posés au chapitre 2, payés ensuite)
1. **La part de trop** : trois parts de gâteau au citron, la troisième avec une petite cuillère (chap. 2) ; la petite cuillère sur la tombe (chap. 4) ; trois parts encore (chap. 6).
2. **Les deux paires de moufles** (chap. 2) ; la rangée de moufles, de la plus petite à la plus grande, sur la pierre (chap. 4).
3. **La berceuse** : quatre notes qui montent (sol, la, si, ré), toujours coupées ; la suite (do, si, la, sol) jouée par la petite cloche. Mêmes notes partout : boîte à musique au chapitre 2, bronze ensuite ; aucune voix chantée ajoutée. À la fin, la phrase entière, une seule fois.
4. **La terre sous les chaussures du dimanche** (chap. 2), puis sous les siennes (chap. 6).
5. **La dame du banc** (chap. 1), qu'on revoit endormie (chap. 4), puis libérée (chap. 6).

## Le signe de l'image
Une cloche qui sonne envoie une onde dorée très fine dans l'air (comme dans le Short). Deux cloches qui se répondent : deux ondes qui se croisent. Quand elles se taisent, les ondes se posent au sol comme de la neige.
**La météo de l'enterrement (décision du 26 décembre 2026)** : l'ouverture montre la TROISIÈME fois, sous un ciel gris orage ; au chapitre 3, le ciel se ferme donc à chaque refus : première fois, grand beau temps ; deuxième, soleil bas et nuages qui arrivent ; troisième, exactement le gris orage de l'ouverture (même fosse, même cadre). Le soir retombe ensuite.
Lumière : ouverture gris orage ; chapitre 1, fin d'après-midi dorée ; chapitre 2, cuisine jaune citron ; chapitre 3, grand beau temps presque injuste, puis soir ; chapitre 4, nuit bleue et brume ; chapitre 5, lanterne contre nuit ; chapitre 6, aube rose, puis hiver blanc.

## Répartition et direction (scène = indice de `mots.ts`)

### `colline` : ouverture (scène 0) ; chapitre 1 entier (scène 1) (≈ 36 plans)
- **Image 0** : à ras de terre : la fosse, la terre qui remonte d'un coup et crache des fleurs blanches vers nous, elles volent ; au-dessus, la cloche qui se balance toute seule ; personne ne la touche. Contrechamp : trente personnes en noir, un pas en arrière, ensemble. « Le fossoyeur enlève sa casquette » : lui, entier, la terre qui fume autour de ses bottes. Le carton-titre se pose sur la cloche.
- La colline : on monte du village jusqu'à l'arche en un seul mouvement ; cent cloches dans le vent, muettes. Coupe : le même endroit, une seule sonne.
- « La terre remonte » : la mécanique, claire : la cloche, l'onde, la terre qui se soulève comme une pâte. Monsieur Armand attend, assis sur sa brouette, avec un sandwich.
- **Les trois refus**, trois petites comédies de dix secondes, une couleur chacune : *le boulanger* (la cloche s'affole, la femme en tablier fouille, retourne le sabot, la recette tombe ; elle mord dans la brioche, la cloche s'arrête net) ; *la cocotte* (deux voisines, une cocotte rouge énorme portée à deux mains jusqu'à la tombe, posée ; silence) ; *le vieux Lucien* (deux silhouettes d'hommes : un frère qui monte la colline, s'arrête, redescend, remonte, sous la pluie, le soleil, la nuit ; enfin il pose la main sur la pierre).
- La dame du banc : même cadre, quatre saisons, son calendrier qui s'épaissit ; elle essaie tout : des fleurs, une partition, un poisson rouge, une danse. La cloche sonne toujours.
- La règle : un enfant tend la main vers une cloche, celle d'Armand la retient, doucement. Panneau « ON N'ARRÊTE PAS UNE CLOCHE AVEC LA MAIN ».

### `maison` : chapitre 2 (scène 2) ; les fouilles du chapitre 3 (scène 3, mots 98 à 175) ; le gâteau et la question (scène 6, mots 156 à 231) (≈ 40 plans)
- La petite maison juste sous le mur du cimetière : cuisine citron, table ronde, trois chaises (jamais deux : la troisième est toujours tirée), fenêtre d'où l'on voit l'arche et les cloches.
- Maman remplit l'image : elle rit, chante, fait tout en trop. Les moufles : elle en tricote une paire rouge, puis une deuxième identique ; l'enfant met les quatre, deux par main (gag).
- **L'anniversaire** : le gâteau, cinq bougies ; trois parts. Même cadre à 5, 7 et 9 ans : l'enfant grandit, la troisième part est toujours là, avec sa petite cuillère. Le lendemain : l'assiette vide, propre, une trace de terre sur le carrelage.
- La berceuse : la chambre, le mobile au plafond ; quatre notes, elle s'arrête la bouche ouverte ; il attend la suite ; elle éteint.
- Le dimanche : elle passe la porte, son manteau, un petit paquet sous le bras ; elle revient ; gros plan : la terre sous les chaussures ; il la regarde, il ne demande pas.
- **SPECTACULAIRE : les fouilles** : un seul long plan qui traverse la maison pendant qu'il cherche ; les objets s'envolent des tiroirs, livres, lettres, étiquettes « CONFITURE DE FRAISES », le vase bleu recollé (et le chat noir, innocent, qui le fixe) ; à chaque idée il court à la fenêtre : la cloche sonne. À la fin il est assis au milieu, tout petit.
- Fin : le gâteau, trois parts, seul à table ; puis la neige ; il chante devant la fenêtre ; « Y'a peut-être quelque chose qu'on a jamais osé te dire » : il pousse vers nous la troisième part, avec la petite cuillère. Dernière image à tenir vivante (10 s de queue) : la bougie, la neige, la colline, les cloches muettes.

### `enterrement` : chapitre 3 (scène 3, mots 0 à 97 et 176 à 203) ; l'aube (scène 6, mots 0 à 39) (≈ 26 plans)
- Le grand beau temps, tout le village, des parapluies fermés. Le cercueil fermé descend, les cordes glissent, les fleurs. La cloche frémit avant de sonner : tout le monde la regarde.
- **SPECTACULAIRE : les trois fois** : même cadre, le soleil qui descend et les nuages qui se referment entre chaque (voir la météo plus haut) ; il creuse, elle se referme, de plus en plus vite ; la troisième, la terre rend aussi la pelle. Monsieur Armand rit presque, puis il voit le visage du fils.
- Le soir : la file qui redescend avec les lanternes, et lui, assis par terre, à côté du cercueil, comme sur le bord d'un lit.
- L'aube (chapitre 6) : rose et or ; la terre se referme toute seule, brin par brin, comme on borde quelqu'un ; une fleur pousse au milieu. La dame du banc au premier plan, qui regarde.

### `nuit` : chapitre 4 entier (scène 4) ; chapitre 5 (scène 5) (≈ 52 plans)
- Minuit, brume au ras des tombes, la lampe torche posée. La cloche de maman, quatre notes ; il lève la tête ; ses lèvres bougent : il connaît.
- « Une autre cloche a répondu » : plan très large, tout le cimetière bleu : une onde dorée ici… et une autre, toute petite, là-bas.
- **SPECTACULAIRE : la marche** : un seul plan long derrière lui, la lampe ouvre la brume ; la grande allée, la dame endormie sur son banc (il remonte son châle), la chapelle ; il passe derrière, la brume s'écarte.
- La tombe minuscule : l'herbe bien coupée, une petite cloche grande comme une main qui sonne. Les objets un par un, dans le rond de lumière : les fleurs jaunes, la petite cuillère, puis les moufles : la lampe glisse, et la rangée s'allonge. Il sort les siennes de sa poche.
- La mousse, le doigt, « 12 MARS ». Son visage.
- Chapitre 5 : la lanterne d'Armand, ses pas, la casquette. « Un seul a respiré » : il ne nous regarde pas ; plan large, les deux hommes et la petite pierre, longtemps. « J'étais juste à moitié » : il est assis à gauche du cadre ; à droite, exactement la même place, vide, et la lumière qui y tombe.
- « Chaque année, à ton anniversaire » : retour très bref dans la cuisine : maman, le gâteau, elle ouvre la bouche, le regarde, referme la bouche et sourit.
- « Tous les dimanches » : maman, assise dans l'herbe, qui raconte avec les mains (vue de dos ou de loin), les saisons ; elle pose les moufles neuves.
- **LE MOMENT VRAI** : les deux cloches de plus en plus fort, de part et d'autre de la chapelle, les ondes qui se croisent ; la caméra tourne autour de lui, au milieu. « J'ai un frère. » : tout s'arrête sur le mot ; les deux ondes se posent ensemble. Deux secondes et demie de silence (avec un souffle de vent).

### `retour` : chapitre 6 (scène 6, mots 40 à 155) (≈ 16 plans)
- La dame du banc : sa main dans la sienne, elle se tourne vers la pierre, elle demande. Sa cloche s'arrête au milieu d'un balancement. Elle rit et pleure ; elle court (à sa façon) vers le village : une porte, une femme qui ouvre, avec les mêmes yeux que le mari sur la photo.
- La petite pierre : un prénom gravé, que la main du narrateur cache (on ne le lit pas, il est à lui). Les dimanches : il raconte sa semaine avec les mains, comme maman ; Armand passe avec sa brouette, soulève sa casquette aux trois.
- Les chaussures pleines de terre sur le paillasson. Quelqu'un lui demande ; il sourit.

## Miniatures (16:9 et verticales)
1. émotion : le narrateur à genoux, la lampe sur la petite pierre « 12 MARS », « MA DATE ». 2. mystère : la terre qui recrache les fleurs, la cloche qui sonne seule, « ELLE REFUSE ».

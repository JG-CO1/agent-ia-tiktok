# « Ne lui parle jamais », l'histoire complète (longue de hit L6) : régie

Version longue du Short `regle-statue` (règle n°3, monde `conte/statue/`, deuxième vidéo la plus vue de la chaîne). Récit `histoires/recits/longue-statue.json` : **ne le modifie jamais**. Environ 9 min 30, 1920×1080, 30 i/s, rendu cinéma, sous-titres mot par mot en bas.
**La voix est enregistrée** (25 décembre 2026, 549 s) : `minutage.json` est le vrai. Aucune seconde écrite en dur, tout se cale sur `t(d, scène, mot)` (indices ci-dessous à vérifier avec `npx tsx scripts/mots.ts longue-statue`).
Un seul monde `video/histoire/blocs/conte/longuestatue/`, coupé en 5 lieux, même organisation et mêmes contrats que `docs/longue-mer-regie.md` (remplace `longuemer` par `longuestatue`, `longue-mer` par `longue-statue`). Univers du hit à relire : `conte/statue/{monde,histoire,objets,statue,rig,Decor}`. Le Short date du lot 12 : on garde ses lieux, ses couleurs et ses personnages, refaits au niveau actuel (rendu cinéma, matières, trois profondeurs, vie de fond). Bruitages `longuestatue-<lieu>`.

## Ce que le spectateur du hit doit reconnaître
- La place d'automne au crépuscule violet : pavés, feuilles rousses, façades crème et vert d'eau, lampadaires jaunes, horloge, le banc de bois, le grand panneau « RÈGLE N°3 : NE PAS PARLER À LA STATUE ».
- **La statue** : femme de pierre verte et moussue, chignon, longue robe, les deux bras ouverts, sur son socle. Elle bouge comme de la pierre : peu, lourdement, avec des craquements et de la poussière ; une fine lueur dorée passe dans ses fissures quand elle parle.
- **Milo**, 10 ans : manteau bleu marine, bonnet moutarde, et la **grande écharpe lavande de sa mère**, bien trop longue. **Maman** (souvenirs) : long manteau prune, chignon, la même écharpe lavande, un peu plus pâle à chaque scène.
- Nouveaux : **papa** (grand, épaules tombantes, tablier de cuisine, éponge jaune à la main), **Zélie** (10 ans, deux couettes, imperméable rouge, baskets qui clignotent, elle court toujours), **madame Roussel** (70 ans, trousseau de clés, châle gris, lampe tempête ; sévère, jamais méchante), **le boulanger** (rond, farine jusqu'aux sourcils), Monique et leurs trois enfants (figurants récurrents), monsieur Bastien et sa perruque.

## Les fils rouges (posés puis payés)
1. **Le lacet** : au chapitre 2, on voit maman se baisser devant la statue, de dos, trois soirs de suite ; ses bottines sont dans l'image, jamais montrées de près. Au chapitre 4, le même plan revu : la fermeture éclair, en gros. On doit se dire « on l'avait sous les yeux ».
2. **La lavande** : l'écharpe, les sachets (tiroirs, manteau, chaussures), la fleur séchée dans le cahier, le sachet dans la main de pierre.
3. **Le doigt fermé** : au chapitre 3, un seul doigt se referme « comme pour attraper quelque chose » ; au chapitre 5, la main s'ouvre : il gardait le sachet.
4. **Les assiettes propres** : papa de dos à l'évier (2), l'éponge (3), « va t'asseoir à côté de lui » (5), une vraie vaisselle sale à deux (6).
5. **La date** : au chapitre 1, la plaque de la règle n°3 est bien plus neuve que les autres (bleu vif, aucune mousse). Personne ne le dit avant la dernière phrase du chapitre.
6. **La corde** : madame Roussel la pose (3), Milo passe dessous (4), madame Roussel la défait (6).

## Pudeur
Maman était malade : on ne montre ni hôpital, ni lit, ni départ. Seulement : elle marche moins vite, sa place reste vide, l'écharpe change d'épaules. La statue n'est pas maman, et on le sent : c'est une pierre qui garde des mots avec soin. Aucune apparition, aucun fantôme. Personne n'est méchant : la ville a peur, papa a mal. Après chaque phrase de la scène 5, on laisse respirer.

## Répartition et direction (scène = indice de `mots.ts`)
### `jour` : chapitre 1 (scène 1), la place en plein jour (≈ 34 plans)
- Les plaques bleues au coin des rues, une ville bien rangée ; la foule qui traverse la place sur la pointe des pieds, doigt sur la bouche ; un chien qui marche sur ses griffes.
- La statue « apprend » (mots 59 à 81) : un enfant chuchote à l'autre bout de la place, elle a déjà l'oreille tournée.
- La perruque (82 à 109) : marché, silence, la voix de pierre, cent têtes qui se tournent, le vent fait le reste.
- **SPECTACULAIRE 1 : le secret du boulanger** (110 à 150) : la nuit, il chuchote ; le jour, la phrase sort de la statue en lettres de lumière, rebondit de façade en façade, traverse toute la ville et entre par la fenêtre de Monique. Coupe : le mariage. Coupe : trois enfants, même tablier.
- « Un truc bizarre » (173 à 215) : la rangée de plaques ; la n°3, trop neuve. La caméra s'arrête dessus, sans insister. Milo passe devant sans la voir.
### `soir` : chapitre 2, mots 72 à 152 ; chapitre 3, mots 0 à 203 ; chapitre 4, mots 0 à 55 (≈ 56 plans)
- **Dix minutes** (2, 72 à 152) : même cadre, trois soirs, trois lumières : au premier plan Milo et son pain au chocolat devant la vitrine ; tout au fond, minuscule et nette, maman baissée devant la statue, le visage levé. Il ne regarde jamais. Nous, si.
- Chapitre 3 : la pluie, le banc, « Bonsoir » ; puis semaine après semaine, le banc se couvre de feuilles, puis de givre ; il est toujours là. Le doigt (76 à 102) : gros plan de pierre, un grain de poussière tombe.
- Zélie surgit de derrière la fontaine, une miette de goûter au coin de la bouche ; la tête de pierre qui se penche (129 à 154).
- « Maman me manque » (162) : ses lèvres, sa voix à lui ; toutes les fenêtres de la place s'allument d'un coup, une ligne de carrés jaunes qui fait le tour. Madame Roussel et sa lampe.
- La corde, le drap (204 à 219) : au matin, la statue devient une grande forme blanche.
- Chapitre 4 (0 à 55) : la nuit, le drap qui respire avec le vent ; Milo passe sous la corde. « Mange ta soupe, mon grand » : le drap bouge à l'endroit de la bouche. Contrechamp : l'écharpe lavande, ses yeux. Silence.
### `maison` : chapitre 2, mots 0 à 71 et 153 à 230 ; chapitre 3, mots 220 à 259 ; chapitre 4, mots 156 à 207 ; chapitre 6, mots 185 à 212 (≈ 42 plans)
- La cuisine à trois : la soupière qui fume, trois bols, les sachets de lavande partout (l'un tombe d'une chaussure). Milo cache la soupe dans la plante ; la plante est magnifique.
- « Elle a marché moins vite » (153 à 191) : sur le même trottoir, trois saisons ; la main de maman, puis celle de papa. Le crochet de l'entrée : le manteau prune, puis seulement l'écharpe, puis l'écharpe sur Milo.
- Les assiettes propres (207 à 230) : papa de dos, la pile brillante, la lumière du robinet ; Milo à table, deux bols.
- « On ne parle pas à une pierre » : face à face, l'éponge qui goutte. « Alors je parle à qui ? » Il ouvre le robinet : le bruit couvre tout.
- **Les bottines** (4, 170 à 207) : le placard, la lumière dessus, la fermeture éclair qui brille. Retour éclair des trois soirs du chapitre 2, sous l'autre angle : maman, les lèvres qui bougent, les mains immobiles.
### `ville` : chapitre 4, mots 56 à 155 et 208 à 291 (≈ 30 plans)
- Chez Zélie : en chaussettes sur le paillasson ; elle réfléchit en marchant au plafond de son lit superposé.
- La petite salle du cahier : poussière dorée, un livre plus grand qu'eux, ils tournent les pages à deux, à pleins bras ; la page quarante-deux ; la fleur violette glisse et se pose sur la main de Milo.
- Le boulanger : la vitrine donne sur la place ; il dessine un rond dans la buée : dans le rond, un an de soirs défile (pluie, feuilles, neige), et toujours une petite silhouette prune.
- La phrase de Zélie (264 à 284) : montrée sur la vitrine avec des petits pains : beaucoup de voix, tout se mélange ; une seule voix, tout devient clair.
### `nuit` : ouverture (scène 0) ; chapitre 5 (scène 5) ; chapitre 6, mots 0 à 184 et 213 à 247 (≈ 58 plans)
- **Image 0** : la statue tombe à genoux : le sol saute, les pigeons éclatent, la main de pierre descend vers la caméra et s'arrête au-dessus d'un petit bonnet moutarde. Carton-titre gravé dans le socle.
- Chapitre 5 : le drap qui glisse ; « Maman ? » ; la lueur dorée monte dans les fissures.
- **SPECTACULAIRE 2 : un an de soirs** (98 à 214) : à chaque « Ça, c'est pour… », la place change autour d'eux sans coupe : bougies de dix ans dans les fenêtres ; l'orage qui s'arrête au bout de trois ; une fille qui passe et « bonjour » écrit dans la buée ; Milo de dos, fâché, et la statue qui attend ; puis papa, minuscule, par la fenêtre de la cuisine. À chaque fois, au même endroit, maman, en transparence dans le souvenir, dix minutes, le visage levé.
- « Et moi, j'étais au coin » (236 à 245) : le contrechamp exact du chapitre 2 : du côté de maman, on voit enfin ce qu'elle regardait en parlant : lui, au loin, et son pain au chocolat.
- **LE MOMENT VRAI** (246 à 277) : les bras qui s'ouvrent, la pierre et le petit garçon ; la main ; le sachet.
- Chapitre 6 : papa, manteau sur pyjama, pantoufles ; « ton écharpe » ; il s'assoit ; ils rient ; les fenêtres se rallument, cette fois une par une, doucement.
- Madame Roussel, la corde qu'elle enroule sur son bras ; elle s'assoit à l'autre bout du banc.
- La craie de Zélie sur la plaque : « ON L'ÉCOUTE. » Puis les soirs : le banc à deux, puis à trois, puis plein.
- Dernière image à tenir vivante (10 s de queue) : la place au crépuscule, la statue de nouveau debout, bras ouverts, l'écharpe lavande autour du cou ; Milo et papa de dos sur le banc, un bol de soupe chacun, les feuilles qui tombent, une fenêtre qui s'allume.

## Miniatures (16:9 et verticales)
1. émotion : Milo, larmes aux yeux et sourire, l'immense main de pierre sur son bonnet, « SA VOIX… ». 2. mystère : la statue sous le drap, deux yeux dorés qui se devinent, la corde devant, « NE LUI PARLE PAS ».

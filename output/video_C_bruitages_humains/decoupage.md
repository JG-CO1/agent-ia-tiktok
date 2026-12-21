# Découpage scène par scène — « Dans ma ville, chaque objet exige son bruit humain… » (C)

- **Minutage** : vraies voix ElevenLabs (`minutage.json`). Quatre voix distinctes : Zoé, l'héroïne (voix féminine « Adina », jeune et énergique), Madame Gondole (voix féminine « Audrey »), Madame Pulpe (voix féminine âgée « Grandma Clo »), Gérard (voix d'homme « Maxime »). Les trois personnages féminins ont trois voix féminines différentes. Durée du minutage 89,0 s.
- **Structure** : 9 scènes, 56 plans (0,7 à 2,7 s, un plan toutes les 1,6 s en moyenne), 204 mots prononcés. Sketch absurde à CLIC-SUR-CLAC, où chacun imite à la bouche le bruit de chaque objet qu'il utilise : tout le monde le fait, sauf Zoé. Gags : la brosse à dents manuelle (hook), la porte neuve qui « grince » (Gondole), le vélo « de course » au pas (Gérard), la banane mixée depuis mardi (Pulpe, le chat en orbite), le grille-pain, le lampadaire, le bébé. Zoé craque et hurle ; son cri devient le plus beau bruit de la ville ; toute la ville (et les portes) l'imite ; Zoé finit cheffe d'orchestre au fouet de cuisine. Dernière réplique : « … Essorage. » puis la question finale.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma ». Monde 3D en blocs 100 % procédural (Remotion + Three.js, son FFmpeg). Aucun logo, aucun élément d'un jeu existant, aucun humour d'autorité.

**Décor commun.** CLIC-SUR-CLAC : place carrée ensoleillée avec fontaine, façades pastel (menthe, framboise, citron), balcons fleuris, boulangerie, cuisine ouverte de Madame Pulpe, piste cyclable en damier, lampadaires ronds. Bulles d'onomatopées en blocs (« VRRR », « GRIIIC », « CLAC », « VROOOM », « BRRRANG », « DING », « BZZZ ») qui sortent de la bouche des habitants : la signature visuelle de la règle. Pastille de lieu « CLIC-SUR-CLAC — ici, chaque objet a sa voix ».

**Personnages.** Zoé (salopette moutarde, tee-shirt rayé, chignon roux, grandes lunettes rondes), Gérard (marcel, cuissard violet, bandeau, moustache, vélo rouge), Madame Gondole (robe fuchsia, bigoudis, porte bleu ciel), Madame Pulpe (tablier vert pomme, chignon blanc, mixeur géant, chat orange), le boulanger, le monsieur du lampadaire (polo orange, casquette rose), le bébé et sa poussette, des passants.

**Son commun.** Musique de marque originale, version rapide, gain 0,30, très discrète sous les voix. 23 bruitages synthétisés en local (`video/public/sfx/bruitages/`, dont 3 boucles : ambiance de place, fontaine, essorage) ; les vrais bruits des objets restent SOUS les bruitages humains des voix.

## Scène 1 — La brosse · 0,00 → 4,63 s (4,6 s) · 8 mots

> **gerard** (0,09 s) : Vrrrrrrrrrrrrr !  
> **zoe** (1,93 s) : Gérard. C'est une brosse à dents manuelle.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s0p1 | 0,00 s | 1,87 s | « Vrrrrrrr ! » Gérard se brosse les dents au balcon en faisant le moteur ; Zoé en bas, sur la place |
| s0p2 | 1,87 s | 1,29 s | « Gérard. » Zoé, bras croisés, le regard levé vers le balcon |
| s0p3 | 3,16 s | 1,41 s | « C'est une brosse à dents manuelle. » Gérard, la brosse en l'air, bulle « VRRR » (gros plan) |

- **Son** : ambiance de place, fontaine ; « Vrrr » de la voix de Gérard ; petit tintement de bulle quand l'onomatopée apparaît.
- **Transition** : ouverture directe sur le gag (aucun écran d'introduction), coupe franche.
- **Accroche (0–3 s)** : la brosse à dents MANUELLE qui « vrombit » : le concept est compris en une image.

## Scène 2 — Sauf moi · 4,63 → 9,50 s (4,9 s) · 16 mots

> **zoe** (4,63 s) : Dans ma ville, chaque objet exige son bruit humain. Tout le monde le fait. Sauf moi.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s1p1 | 4,57 s | 1,46 s | « Dans ma ville… » CLIC-SUR-CLAC : la place pastel, la fontaine ; Zoé au milieu, les passants autour |
| s1p2 | 6,03 s | 1,43 s | « …chaque objet exige son bruit humain. » Les passants : clés « CLING », parapluie « FLOP », sac « ZIIIP » |
| s1p3 | 7,45 s | 1,98 s | « Tout le monde le fait. Sauf moi. » Zoé, boudeuse, entre les passants bruyants |

- **Son** : passants (clés, parapluie, sac) en bruitages humains, pas sur les pavés.
- **Transition** : coupe sur le large de la place, puis plan moyen sur Zoé bras croisés.

## Scène 3 — La porte · 9,50 → 20,77 s (11,3 s) · 29 mots

> **gondole** (9,50 s) : Bonjour Zoé ! Griiiiiiiiiic… Clac !  
> **zoe** (12,66 s) : Madame Gondole, votre porte est neuve. Elle ne grince pas.  
> **gondole** (15,83 s) : Justement, ma chérie. Elle compte sur moi. Une porte sans bruit, c'est une porte triste.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s2p1 | 9,44 s | 1,18 s | « Bonjour Zoé ! » Madame Gondole (bigoudis, pantoufles) devant sa maison framboise |
| s2p2 | 10,62 s | 1,98 s | « Griiiiiic… Clac ! » Elle ouvre sa PORTE NEUVE en grinçant elle-même, puis la claque |
| s2p3 | 12,60 s | 1,25 s | « Madame Gondole, votre porte est neuve. » Zoé, sourcil levé |
| s2p4 | 13,85 s | 1,91 s | « …elle ne grince pas. » La porte bleu ciel, flambant neuve ; Gondole et Zoé |
| s2p5 | 15,77 s | 1,25 s | « Justement, ma chérie. » Gondole, main sur le cœur |
| s2p6 | 17,02 s | 1,11 s | « Elle compte sur moi. » Elle CARESSE sa porte (gros plan) |
| s2p7 | 18,13 s | 2,57 s | « Une porte sans bruit, c'est une porte triste. » Les deux, en pied, devant la porte |

- **Son** : vrai clic discret de serrure SOUS le « griiic » de Gondole, claquement à 12,0 s, whoosh de coupe.
- **Transition** : coupes franches champ / contrechamp, gros plan sur la caresse de la porte.
- **Gag 1** : la porte neuve qui « grince » par la bouche de sa propriétaire.

## Scène 4 — Le vélo · 20,77 → 32,10 s (11,3 s) · 21 mots

> **gerard** (20,77 s) : Vroooooom ! Vraoum ! Troisième ! Krrrk ! Vroooooooom !  
> **zoe** (25,39 s) : Gérard, tu roules à deux à l'heure. C'est un vélo !  
> **gerard** (28,37 s) : Un vélo de COURSE !  
> **gerard** (29,87 s) : Virage ! Iiiiiiiiiiiiih !  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s3p1 | 20,71 s | 1,90 s | « Vroooooom ! » Gérard (débardeur, cuissard violet) sur son vélo rouge… au pas ; Zoé sur le trottoir |
| s3p2 | 22,61 s | 1,34 s | « Troisième ! Krrrk ! » Gérard passe une vitesse avec la bouche |
| s3p3 | 23,95 s | 1,38 s | « Vroooooooom ! » Une poussette le double sur la piste en damier |
| s3p4 | 25,33 s | 1,99 s | « Gérard, tu roules à deux à l'heure. » Zoé marche à côté du vélo, sans effort |
| s3p5 | 27,33 s | 0,99 s | « C'est un vélo ! » Gérard, outré |
| s3p6 | 28,31 s | 1,50 s | « Un vélo de COURSE ! » Contre-plongée héroïque… à deux à l'heure |
| s3p7 | 29,81 s | 2,23 s | « Virage ! Iiiiiiih ! » Il contourne un cône en hurlant le crissement de pneus |

- **Son** : cliquetis du pédalier, « krrrk » de vitesse (23,5 s), sonnette, poussette qui double, crissement humain au virage (29,9 s).
- **Transition** : travelling latéral au pas du vélo, contre-plongée « héroïque » sur « COURSE » (mot géant).
- **Gag 2** : le vélo « de course » qui roule à deux à l'heure.

## Scène 5 — Le mixeur · 32,10 → 43,04 s (10,9 s) · 23 mots

> **pulpe** (32,10 s) : Un petit smoothie, Zoé ? Brrrrrraaaaaaaaaaaaaanng !  
> **zoe** (35,50 s) : Les vitres ! Le chat ! Madame Pulpe, c'est UNE banane !  
> **pulpe** (39,29 s) : Une banane très résistante. Je la mixe depuis mardi.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s4p1 | 32,04 s | 1,62 s | « Un petit smoothie, Zoé ? » La cuisine ouverte de Madame Pulpe (tablier vert, chignon blanc), le mixeur géant |
| s4p2 | 33,66 s | 2,05 s | « Brrrrraaaaaanng ! » Pulpe imite le mixeur, les vitres vibrent, la fleur perd ses pétales |
| s4p3 | 35,71 s | 0,97 s | « Les vitres ! » Toutes les fenêtres de la façade tremblent |
| s4p4 | 36,69 s | 0,72 s | « Le chat ! » Le chat orange, hérissé, en orbite au-dessus de l'auvent (gros plan) |
| s4p5 | 37,41 s | 1,82 s | « Madame Pulpe, c'est UNE banane ! » Zoé et Pulpe de part et d'autre du comptoir |
| s4p6 | 39,23 s | 1,95 s | « Une banane très résistante. » La banane tourne, INTACTE, dans le mixeur (gros plan) |
| s4p7 | 41,18 s | 1,81 s | « Je la mixe depuis mardi. » Pulpe, fière, la main sur le mixeur |

- **Son** : moteur de mixeur discret sous le « brrraang » (33,7 → 35,2 s), vitres qui vibrent, miaulement synthétique du chat qui décolle (34,5 s), pétales.
- **Transition** : zoom comique sur les vitres puis sur le chat en orbite (gros plan), gros plan sur la banane intacte.
- **Gag 3** : la banane « très résistante » mixée depuis mardi ; le chat retombe à 41,4 s.

## Scène 6 — Toute la ville · 43,04 → 50,28 s (7,2 s) · 19 mots

> **zoe** (43,04 s) : Et ça continue. Le grille-pain du boulanger fait ding. Le lampadaire fait bzzz. Même le bébé imite son hochet.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s5p1 | 42,98 s | 1,18 s | « Et ça continue. » Zoé traverse la place ; Gérard pédale au fond, toujours au pas |
| s5p2 | 44,17 s | 2,16 s | « Le grille-pain du boulanger fait ding. » Le boulanger, toque blanche : « DING ! », le toast saute |
| s5p3 | 46,32 s | 1,95 s | « Le lampadaire fait bzzz. » Un monsieur sous le lampadaire qui grésille : « BZZZ » |
| s5p4 | 48,27 s | 1,95 s | « Même le bébé imite son hochet. » Le bébé dans sa poussette : « TCHIKA-TCHIKA » |

- **Son** : « ding » de grille-pain (45,5 s), bourdonnement de lampadaire (47,3 s), hochet (49,3 s).
- **Transition** : montage rapide d'escalade, un plan par objet.
- **Escalade** : toute la ville fait les bruits : boulanger, lampadaire, bébé.

## Scène 7 — Le craquage · 50,28 → 66,36 s (16,1 s) · 32 mots

> **zoe** (50,28 s) : Stop ! Arrêtez les bruits ! Une porte, ça ne fait rien ! Un vélo, ça ne fait rien ! Une banane, ça se tait !  
> **gondole** (56,90 s) : Griiic.  
> **gerard** (58,11 s) : Vroom.  
> **pulpe** (59,19 s) : Brrr.  
> **zoe** (60,43 s) : Vous le faites exprès ?  
> **gerard** (61,68 s) : Non. Avec passion.  
> **zoe** (63,47 s) : Aaaaaaaaaaaaaaaaaaaaah !  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s6p1 | 50,22 s | 1,88 s | « Stop ! Arrêtez les bruits ! » Zoé, poings serrés, devant toute la ville réunie |
| s6p2 | 52,10 s | 1,51 s | « Une porte, ça ne fait rien ! » Zoé se tourne vers Madame Gondole |
| s6p3 | 53,60 s | 1,72 s | « Un vélo, ça ne fait rien ! » …vers Gérard (contrechamp) |
| s6p4 | 55,32 s | 1,52 s | « Une banane, ça se tait ! » …vers Madame Pulpe |
| s6p5 | 56,84 s | 1,22 s | « Griiic. » Gondole, timide, répond quand même |
| s6p6 | 58,05 s | 1,08 s | « Vroom. » Gérard aussi |
| s6p7 | 59,13 s | 1,23 s | « Brrr. » Et Pulpe |
| s6p8 | 60,37 s | 1,25 s | « Vous le faites exprès ? » Zoé, de face, la veine qui bat (contrechamp depuis la foule) |
| s6p9 | 61,62 s | 1,79 s | « Non. Avec passion. » Gérard, digne, par-dessus l'épaule de Zoé |
| s6p10 | 63,41 s | 1,39 s | « Aaaaaaaaaah ! » Zoé HURLE : coup de zoom sur sa bouche, chignon dressé, lunettes de travers (gros plan) |
| s6p11 | 64,80 s | 1,50 s | « ! » Souffle : la foule plaquée, les pigeons s'envolent, les vitres tremblent… puis SILENCE |

- **Son** : « Stop ! » (mot géant), petites réponses des habitants, cymbale / grosse caisse comique et souffle sur le HURLEMENT (63,5 → 64,7 s), envol des pigeons (63,7 s), disque rayé puis SILENCE stratégique (64,8 → 66,4 s).
- **Transition** : champs / contrechamps de plus en plus serrés, coup de zoom « punch » sur la bouche de Zoé, plan de souffle sur la foule.
- **Craquage** : Zoé demande d'arrêter, tout le monde continue, elle hurle.

## Scène 8 — Le plus beau bruit · 66,36 → 76,22 s (9,9 s) · 25 mots

> **gerard** (66,36 s) : C'était quoi, cet objet ?  
> **gondole** (67,80 s) : Le plus beau bruit de ma vie…  
> **pulpe** (69,89 s) : Encore ! Encore !  
> **zoe** (72,18 s) : Et là, toute la ville a hurlé avec moi. Même les portes.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s7p1 | 66,30 s | 1,44 s | « C'était quoi, cet objet ? » Gérard, sonné, la moustache ébouriffée |
| s7p2 | 67,74 s | 2,09 s | « Le plus beau bruit de ma vie… » Madame Gondole, aux anges (yeux en cœur) |
| s7p3 | 69,83 s | 2,30 s | « Encore ! Encore ! » Madame Pulpe sautille, le chignon qui tremble |
| s7p4 | 72,12 s | 1,53 s | « Et là, toute la ville… » Zoé, de face, gênée et fière |
| s7p5 | 73,65 s | 1,18 s | « …a hurlé avec moi. » Le CHŒUR : toute la ville hurle, bouches grandes ouvertes |
| s7p6 | 74,84 s | 1,32 s | « Même les portes. » Les portes de la place s'ouvrent et claquent toutes seules : CLAC ! CLAC ! |

- **Son** : silence (coussin très bas) puis chœur de toute la ville (73,7 s), portes qui claquent en rythme dès 74,8 s.
- **Transition** : plans de réaction (Gérard sonné, Gondole yeux en cœur, Pulpe qui sautille), puis large sur le chœur.
- **Chute (twist)** : à 66,3 s : le hurlement est « le plus beau bruit » de la ville ; à 73,7 s tout le monde l'imite, même les portes.

## Scène 9 — La cheffe · 76,22 → 88,25 s (12,0 s) · 31 mots

> **zoe** (76,22 s) : Bon. Les portes, à mon signal. Les vélos, avec moi. Et… maintenant !  
> **pulpe** (81,68 s) : Zoé ! Tu nous fais la machine à laver ?  
> **zoe** (84,03 s) : … Essorage.  
> **zoe** (85,45 s) : Et toi, c'est quoi l'objet que tu imiterais le mieux ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| s8p1 | 76,16 s | 1,25 s | « Bon. » Zoé grimpe sur le socle de la fontaine, le fouet à la main |
| s8p2 | 77,41 s | 0,90 s | « Les portes, à mon signal. » Contrechamp : la foule, et les portes du sud qui claquent au geste du fouet |
| s8p3 | 78,31 s | 1,53 s | « Les vélos, avec moi. » Les cyclistes tournent autour de la fontaine, Gérard en tête |
| s8p4 | 79,84 s | 1,77 s | « Et… maintenant ! » LE CONCERT : Zoé cheffe d'orchestre au fouet, les portes claquent en rythme |
| s8p5 | 81,62 s | 2,35 s | « Zoé ! Tu nous fais la machine à laver ? » Madame Pulpe, aux anges |
| s8p6 | 83,97 s | 1,43 s | « … Essorage. » Zoé, impassible… puis TOUT se met à tourner (gros plan) |
| s8p7 | 85,39 s | 0,93 s | « Et toi… » La place entière tourne comme un tambour |
| s8p8 | 86,32 s | 2,73 s | « …c'est quoi l'objet que tu imiterais le mieux ? » Grand plan final en orbite rapide : la ville-machine à laver |

- **Son** : coups de fouet de la cheffe (78,0 / 79,3 / 80,6 s), portes en rythme toutes les 0,48 s, essorage tournant (84,5 s), musique rapide qui remonte pour la fin.
- **Transition** : Zoé grimpe sur la fontaine, contrechamp sur la foule, plan final en orbite rapide : la ville-machine à laver.
- **Image finale** : Zoé cheffe d'orchestre au fouet ; « … Essorage. » ; toute la place tourne comme un tambour ; question finale.

## Surcouches communes

SOUS-TITRES : incrustés, énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, calés mot à mot sur les voix ; mots-clés en rouge et mots géants (« STOP », « COURSE », « ESSORAGE ») ; centrés à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. HABILLAGE : bandeau d'accroche « DANS MA VILLE, CHAQUE OBJET EXIGE SON BRUIT HUMAIN… », pastille de lieu « CLIC-SUR-CLAC — ici, chaque objet a sa voix ». Fichier séparé : sous_titres.srt.

---

## Annexe — Storyboard — DANS MA VILLE, CHAQUE OBJET EXIGE SON BRUIT HUMAIN…

Durée totale : 89.0 s · 56 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — La brosse  (00:00.00 → 00:04.63)

> Vrrrrrrrrrrrrr ! Gérard. C'est une brosse à dents manuelle.

### s0p1 · 00:00.00 → 00:01.87 (1.9 s)

- **Texte prononcé** : Vrrrrrrrrrrrrr !
- **Description** : « Vrrrrrrr ! » Gérard se brosse les dents au balcon en faisant le moteur ; Zoé en bas, sur la place
- **Sous-titres affichés** : VRRRRRRRRRRRRR !

### s0p2 · 00:01.87 → 00:03.16 (1.3 s)

- **Texte prononcé** : Gérard. C'est une
- **Description** : « Gérard. » Zoé, bras croisés, le regard levé vers le balcon
- **Sous-titres affichés** : GÉRARD · C'EST · UNE

### s0p3 · 00:03.16 → 00:04.57 (1.4 s)

- **Texte prononcé** : brosse à dents manuelle.
- **Description** : « C'est une brosse à dents manuelle. » Gérard, la brosse en l'air, bulle « VRRR » (gros plan)
- **Sous-titres affichés** : BROSSE · À · DENTS · MANUELLE

## Scène 2 — Sauf moi  (00:04.63 → 00:09.50)

> Dans ma ville, chaque objet exige son bruit humain. Tout le monde le fait. Sauf moi.

### s1p1 · 00:04.57 → 00:06.03 (1.5 s)

- **Texte prononcé** : Dans ma ville, chaque objet
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DANS · MA · VILLE · CHAQUE · OBJET
- **Effets sonores et musique** : —

### s1p2 · 00:06.03 → 00:07.45 (1.4 s)

- **Texte prononcé** : exige son bruit humain.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : EXIGE · SON · BRUIT · HUMAIN
- **Effets sonores et musique** : —

### s1p3 · 00:07.45 → 00:09.44 (2.0 s)

- **Texte prononcé** : Tout le monde le fait. Sauf moi.
- **Description** : « Tout le monde le fait. Sauf moi. » Zoé, boudeuse, entre les passants bruyants
- **Sous-titres affichés** : TOUT · LE · MONDE · LE · FAIT · SAUF · MOI

## Scène 3 — La porte  (00:09.50 → 00:20.77)

> Bonjour Zoé ! Griiiiiiiiiic… Clac ! Madame Gondole, votre porte est neuve. Elle ne grince pas. Justement, ma chérie. Elle compte sur moi. Une porte sans bruit, c'est une porte triste.

### s2p1 · 00:09.44 → 00:10.62 (1.2 s)

- **Texte prononcé** : Bonjour Zoé !
- **Description** : « Bonjour Zoé ! » Madame Gondole (bigoudis, pantoufles) devant sa maison framboise
- **Sous-titres affichés** : BONJOUR · ZOÉ !

### s2p2 · 00:10.62 → 00:12.60 (2.0 s)

- **Texte prononcé** : Griiiiiiiiiic… Clac !
- **Description** : « Griiiiiic… Clac ! » Elle ouvre sa PORTE NEUVE en grinçant elle-même, puis la claque
- **Sous-titres affichés** : GRIIIIIIIIIIC · CLAC !

### s2p3 · 00:12.60 → 00:13.85 (1.3 s)

- **Texte prononcé** : Madame Gondole, votre
- **Description** : « Madame Gondole, votre porte est neuve. » Zoé, sourcil levé
- **Sous-titres affichés** : MADAME · GONDOLE · VOTRE

### s2p4 · 00:13.85 → 00:15.77 (1.9 s)

- **Texte prononcé** : porte est neuve. Elle ne grince pas.
- **Description** : « …elle ne grince pas. » La porte bleu ciel, flambant neuve ; Gondole et Zoé
- **Sous-titres affichés** : PORTE · EST · NEUVE · ELLE · NE · GRINCE · PAS

### s2p5 · 00:15.77 → 00:17.02 (1.3 s)

- **Texte prononcé** : Justement, ma chérie.
- **Description** : « Justement, ma chérie. » Gondole, main sur le cœur
- **Sous-titres affichés** : JUSTEMENT · MA · CHÉRIE

### s2p6 · 00:17.02 → 00:18.13 (1.1 s)

- **Texte prononcé** : Elle compte sur moi.
- **Description** : « Elle compte sur moi. » Elle CARESSE sa porte (gros plan)
- **Sous-titres affichés** : ELLE · COMPTE · SUR · MOI

### s2p7 · 00:18.13 → 00:20.71 (2.6 s)

- **Texte prononcé** : Une porte sans bruit, c'est une porte triste.
- **Description** : « Une porte sans bruit, c'est une porte triste. » Les deux, en pied, devant la porte
- **Sous-titres affichés** : UNE · PORTE · SANS · BRUIT · C'EST · UNE · PORTE · TRISTE

## Scène 4 — Le vélo  (00:20.77 → 00:32.10)

> Vroooooom ! Vraoum ! Troisième ! Krrrk ! Vroooooooom ! Gérard, tu roules à deux à l'heure. C'est un vélo ! Un vélo de COURSE ! Virage ! Iiiiiiiiiiiiih !

### s3p1 · 00:20.71 → 00:22.61 (1.9 s)

- **Texte prononcé** : Vroooooom ! Vraoum !
- **Description** : « Vroooooom ! » Gérard (débardeur, cuissard violet) sur son vélo rouge… au pas ; Zoé sur le trottoir
- **Sous-titres affichés** : VROOOOOOM ! · VRAOUM !

### s3p2 · 00:22.61 → 00:23.95 (1.3 s)

- **Texte prononcé** : Troisième ! Krrrk
- **Description** : « Troisième ! Krrrk ! » Gérard passe une vitesse avec la bouche
- **Sous-titres affichés** : TROISIÈME ! · KRRRK !

### s3p3 · 00:23.95 → 00:25.33 (1.4 s)

- **Texte prononcé** : ! Vroooooooom !
- **Description** : « Vroooooooom ! » Une poussette le double sur la piste en damier
- **Sous-titres affichés** : VROOOOOOOOM !

### s3p4 · 00:25.33 → 00:27.33 (2.0 s)

- **Texte prononcé** : Gérard, tu roules à deux à l'heure.
- **Description** : « Gérard, tu roules à deux à l'heure. » Zoé marche à côté du vélo, sans effort
- **Sous-titres affichés** : GÉRARD · TU · ROULES · À · DEUX · À · L'HEURE

### s3p5 · 00:27.33 → 00:28.31 (1.0 s)

- **Texte prononcé** : C'est un vélo !
- **Description** : « C'est un vélo ! » Gérard, outré
- **Sous-titres affichés** : C'EST · UN · VÉLO !

### s3p6 · 00:28.31 → 00:29.81 (1.5 s)

- **Texte prononcé** : Un vélo de COURSE !
- **Description** : « Un vélo de COURSE ! » Contre-plongée héroïque… à deux à l'heure
- **Sous-titres affichés** : UN · VÉLO · DE · COURSE !

### s3p7 · 00:29.81 → 00:32.04 (2.2 s)

- **Texte prononcé** : Virage ! Iiiiiiiiiiiiih !
- **Description** : « Virage ! Iiiiiiih ! » Il contourne un cône en hurlant le crissement de pneus
- **Sous-titres affichés** : VIRAGE ! · IIIIIIIIIIIIIH !

## Scène 5 — Le mixeur  (00:32.10 → 00:43.04)

> Un petit smoothie, Zoé ? Brrrrrraaaaaaaaaaaaaanng ! Les vitres ! Le chat ! Madame Pulpe, c'est UNE banane ! Une banane très résistante. Je la mixe depuis mardi.

### s4p1 · 00:32.04 → 00:33.66 (1.6 s)

- **Texte prononcé** : Un petit smoothie, Zoé ?
- **Description** : « Un petit smoothie, Zoé ? » La cuisine ouverte de Madame Pulpe (tablier vert, chignon blanc), le mixeur géant
- **Sous-titres affichés** : UN · PETIT · SMOOTHIE · ZOÉ ?

### s4p2 · 00:33.66 → 00:35.71 (2.1 s)

- **Texte prononcé** : Brrrrrraaaaaaaaaaaaaanng ! Les
- **Description** : « Brrrrraaaaaanng ! » Pulpe imite le mixeur, les vitres vibrent, la fleur perd ses pétales
- **Sous-titres affichés** : BRRRRRRAAAAAAAAAAAAAANNG ! · LES

### s4p3 · 00:35.71 → 00:36.69 (1.0 s)

- **Texte prononcé** : vitres ! Le
- **Description** : « Les vitres ! » Toutes les fenêtres de la façade tremblent
- **Sous-titres affichés** : VITRES ! · LE

### s4p4 · 00:36.69 → 00:37.41 (0.7 s)

- **Texte prononcé** : chat !
- **Description** : « Le chat ! » Le chat orange, hérissé, en orbite au-dessus de l'auvent (gros plan)
- **Sous-titres affichés** : CHAT !

### s4p5 · 00:37.41 → 00:39.23 (1.8 s)

- **Texte prononcé** : Madame Pulpe, c'est UNE banane !
- **Description** : « Madame Pulpe, c'est UNE banane ! » Zoé et Pulpe de part et d'autre du comptoir
- **Sous-titres affichés** : MADAME · PULPE · C'EST · UNE · BANANE !

### s4p6 · 00:39.23 → 00:41.18 (1.9 s)

- **Texte prononcé** : Une banane très résistante.
- **Description** : « Une banane très résistante. » La banane tourne, INTACTE, dans le mixeur (gros plan)
- **Sous-titres affichés** : UNE · BANANE · TRÈS · RÉSISTANTE

### s4p7 · 00:41.18 → 00:42.98 (1.8 s)

- **Texte prononcé** : Je la mixe depuis mardi.
- **Description** : « Je la mixe depuis mardi. » Pulpe, fière, la main sur le mixeur
- **Sous-titres affichés** : JE · LA · MIXE · DEPUIS · MARDI

## Scène 6 — Toute la ville  (00:43.04 → 00:50.28)

> Et ça continue. Le grille-pain du boulanger fait ding. Le lampadaire fait bzzz. Même le bébé imite son hochet.

### s5p1 · 00:42.98 → 00:44.17 (1.2 s)

- **Texte prononcé** : Et ça continue.
- **Description** : « Et ça continue. » Zoé traverse la place ; Gérard pédale au fond, toujours au pas
- **Sous-titres affichés** : ET · ÇA · CONTINUE

### s5p2 · 00:44.17 → 00:46.32 (2.2 s)

- **Texte prononcé** : Le grille-pain du boulanger fait ding.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · GRILLE-PAIN · DU · BOULANGER · FAIT · DING
- **Effets sonores et musique** : —

### s5p3 · 00:46.32 → 00:48.27 (1.9 s)

- **Texte prononcé** : Le lampadaire fait bzzz.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · LAMPADAIRE · FAIT · BZZZ
- **Effets sonores et musique** : —

### s5p4 · 00:48.27 → 00:50.22 (1.9 s)

- **Texte prononcé** : Même le bébé imite son hochet.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MÊME · LE · BÉBÉ · IMITE · SON · HOCHET
- **Effets sonores et musique** : —

## Scène 7 — Le craquage  (00:50.28 → 01:06.36)

> Stop ! Arrêtez les bruits ! Une porte, ça ne fait rien ! Un vélo, ça ne fait rien ! Une banane, ça se tait ! Griiic. Vroom. Brrr. Vous le faites exprès ? Non. Avec passion. Aaaaaaaaaaaaaaaaaaaaah !

### s6p1 · 00:50.22 → 00:52.10 (1.9 s)

- **Texte prononcé** : Stop ! Arrêtez les bruits !
- **Description** : « Stop ! Arrêtez les bruits ! » Zoé, poings serrés, devant toute la ville réunie
- **Sous-titres affichés** : STOP ! · ARRÊTEZ · LES · BRUITS !

### s6p2 · 00:52.10 → 00:53.60 (1.5 s)

- **Texte prononcé** : Une porte, ça ne fait rien
- **Description** : « Une porte, ça ne fait rien ! » Zoé se tourne vers Madame Gondole
- **Sous-titres affichés** : UNE · PORTE · ÇA · NE · FAIT · RIEN !

### s6p3 · 00:53.60 → 00:55.32 (1.7 s)

- **Texte prononcé** : ! Un vélo, ça ne fait rien !
- **Description** : « Un vélo, ça ne fait rien ! » …vers Gérard (contrechamp)
- **Sous-titres affichés** : UN · VÉLO · ÇA · NE · FAIT · RIEN !

### s6p4 · 00:55.32 → 00:56.84 (1.5 s)

- **Texte prononcé** : Une banane, ça se tait !
- **Description** : « Une banane, ça se tait ! » …vers Madame Pulpe
- **Sous-titres affichés** : UNE · BANANE · ÇA · SE · TAIT !

### s6p5 · 00:56.84 → 00:58.05 (1.2 s)

- **Texte prononcé** : Griiic.
- **Description** : « Griiic. » Gondole, timide, répond quand même
- **Sous-titres affichés** : GRIIIC

### s6p6 · 00:58.05 → 00:59.13 (1.1 s)

- **Texte prononcé** : Vroom.
- **Description** : « Vroom. » Gérard aussi
- **Sous-titres affichés** : VROOM

### s6p7 · 00:59.13 → 01:00.37 (1.2 s)

- **Texte prononcé** : Brrr.
- **Description** : « Brrr. » Et Pulpe
- **Sous-titres affichés** : BRRR

### s6p8 · 01:00.37 → 01:01.62 (1.3 s)

- **Texte prononcé** : Vous le faites exprès ?
- **Description** : « Vous le faites exprès ? » Zoé, de face, la veine qui bat (contrechamp depuis la foule)
- **Sous-titres affichés** : VOUS · LE · FAITES · EXPRÈS ?

### s6p9 · 01:01.62 → 01:03.41 (1.8 s)

- **Texte prononcé** : Non. Avec passion.
- **Description** : « Non. Avec passion. » Gérard, digne, par-dessus l'épaule de Zoé
- **Sous-titres affichés** : NON · AVEC · PASSION

### s6p10 · 01:03.41 → 01:04.80 (1.4 s)

- **Texte prononcé** : Aaaaaaaaaaaaaaaaaaaaah
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : AAAAAAAAAAAAAAAAAAAAAH !
- **Effets sonores et musique** : —

### s6p11 · 01:04.80 → 01:06.30 (1.5 s)

- **Texte prononcé** : !
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : —
- **Effets sonores et musique** : —

## Scène 8 — Le plus beau bruit  (01:06.36 → 01:16.22)

> C'était quoi, cet objet ? Le plus beau bruit de ma vie… Encore ! Encore ! Et là, toute la ville a hurlé avec moi. Même les portes.

### s7p1 · 01:06.30 → 01:07.74 (1.4 s)

- **Texte prononcé** : C'était quoi, cet objet ?
- **Description** : « C'était quoi, cet objet ? » Gérard, sonné, la moustache ébouriffée
- **Sous-titres affichés** : C'ÉTAIT · QUOI · CET · OBJET ?

### s7p2 · 01:07.74 → 01:09.83 (2.1 s)

- **Texte prononcé** : Le plus beau bruit de ma vie…
- **Description** : « Le plus beau bruit de ma vie… » Madame Gondole, aux anges (yeux en cœur)
- **Sous-titres affichés** : LE · PLUS · BEAU · BRUIT · DE · MA · VIE

### s7p3 · 01:09.83 → 01:12.12 (2.3 s)

- **Texte prononcé** : Encore ! Encore !
- **Description** : « Encore ! Encore ! » Madame Pulpe sautille, le chignon qui tremble
- **Sous-titres affichés** : ENCORE ! · ENCORE !

### s7p4 · 01:12.12 → 01:13.65 (1.5 s)

- **Texte prononcé** : Et là, toute la ville a
- **Description** : « Et là, toute la ville… » Zoé, de face, gênée et fière
- **Sous-titres affichés** : ET · LÀ · TOUTE · LA · VILLE · A

### s7p5 · 01:13.65 → 01:14.84 (1.2 s)

- **Texte prononcé** : hurlé avec moi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : HURLÉ · AVEC · MOI
- **Effets sonores et musique** : —

### s7p6 · 01:14.84 → 01:16.16 (1.3 s)

- **Texte prononcé** : Même les portes.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MÊME · LES · PORTES
- **Effets sonores et musique** : —

## Scène 9 — La cheffe  (01:16.22 → 01:28.25)

> Bon. Les portes, à mon signal. Les vélos, avec moi. Et… maintenant ! Zoé ! Tu nous fais la machine à laver ? … Essorage. Et toi, c'est quoi l'objet que tu imiterais le mieux ?

### s8p1 · 01:16.16 → 01:17.41 (1.3 s)

- **Texte prononcé** : Bon. Les portes,
- **Description** : « Bon. » Zoé grimpe sur le socle de la fontaine, le fouet à la main
- **Sous-titres affichés** : BON · LES · PORTES

### s8p2 · 01:17.41 → 01:18.31 (0.9 s)

- **Texte prononcé** : à mon signal.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : À · MON · SIGNAL
- **Effets sonores et musique** : —

### s8p3 · 01:18.31 → 01:19.84 (1.5 s)

- **Texte prononcé** : Les vélos, avec moi.
- **Description** : « Les vélos, avec moi. » Les cyclistes tournent autour de la fontaine, Gérard en tête
- **Sous-titres affichés** : LES · VÉLOS · AVEC · MOI

### s8p4 · 01:19.84 → 01:21.62 (1.8 s)

- **Texte prononcé** : Et… maintenant !
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · MAINTENANT !
- **Effets sonores et musique** : —

### s8p5 · 01:21.62 → 01:23.97 (2.3 s)

- **Texte prononcé** : Zoé ! Tu nous fais la machine à laver ?
- **Description** : « Zoé ! Tu nous fais la machine à laver ? » Madame Pulpe, aux anges
- **Sous-titres affichés** : ZOÉ ! · TU · NOUS · FAIS · LA · MACHINE · À · LAVER ?

### s8p6 · 01:23.97 → 01:25.39 (1.4 s)

- **Texte prononcé** : … Essorage.
- **Description** : « … Essorage. » Zoé, impassible… puis TOUT se met à tourner (gros plan)
- **Sous-titres affichés** : ESSORAGE

### s8p7 · 01:25.39 → 01:26.32 (0.9 s)

- **Texte prononcé** : Et toi, c'est quoi
- **Description** : « Et toi… » La place entière tourne comme un tambour
- **Sous-titres affichés** : ET · TOI · C'EST · QUOI

### s8p8 · 01:26.32 → 01:29.05 (2.7 s)

- **Texte prononcé** : l'objet que tu imiterais le mieux ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : L'OBJET · QUE · TU · IMITERAIS · LE · MIEUX ?
- **Effets sonores et musique** : —

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et toi, c'est quoi l'objet que tu imiterais le mieux ? »

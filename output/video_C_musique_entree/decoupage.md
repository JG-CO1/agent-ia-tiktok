# Découpage scène par scène — « Tout le monde a une musique d'entrée… sauf moi ! » (C)

- **Minutage** : vraies voix ElevenLabs (`minutage.json`), 8 voix (le héros et 7 habitants), 28 répliques assemblées. Durée totale 86,6 s (85,6 s de voix + queue).
- **Structure** : 8 scènes, 39 plans, 184 mots (dialogues, 8 voix). Gag récurrent : à chaque entrée du héros, l'enceinte au-dessus de la porte joue le BRUIT D'IMPRIMANTE EN PANNE (4 fois, de plus en plus fort), puis le héros pirate la console sonore municipale et toute la ville passe en imprimante. Dernière phrase du héros : « Bon… au moins maintenant, tout le monde est comme moi. » ; question finale : « Et vous, ce serait quoi, votre musique d'entrée ? ». Pas d'animation d'abonnement.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma ». Monde 3D en blocs, 100 % procédural (Remotion + Three.js, son FFmpeg), sans logo, sans personnage connu ni élément de jeu existant.

**Décor commun.** Une petite ville inventée, « BOURG-FANFARE, ville en musique » : la porte de la ville aux grilles dorées, avec au-dessus de chaque porte une enceinte en bois et une banderole qui annonce la musique de celui qui entre (« ROCKSTAR », « ORCHESTRE », « IMPRIMANTE EN PANNE », « PLUS D'ENCRE », « ÉPIQUE ») ; la boulangerie, l'épicerie au carrelage en damier, le restaurant, le hall de la mairie au tapis rouge, la cellule à barreaux, la salle de la console sonore municipale la nuit (écrans « SERVEUR » / « MOI »).
- Autocollant calendrier en haut à droite : « IMPRIMANTE » 1, 2, 3, 4 puis « TOUS ».

**Personnages.** Le héros (chemise à carreaux orange, lunettes rondes, mèche), le policier municipal, le boulanger, le maire à l'écharpe, la vendeuse de l'épicerie, le serveur, une cliente, un habitant, et la foule de la ville.

**Son commun.** Musique originale « Numbers » (version majeure), très discrète sous les voix, avec un coussin continu et une ambiance (place, intérieur, nuit). 28 bruitages synthétisés (`video/public/sfx/entree/`) : fanfare, riff de guitare, orchestre, musique épique, 4 variantes du bruit d'imprimante en panne et sa boucle de danse, bourrage de papier, tas de papier, cartouche qui tombe (« bonk »), clic, levier, applaudissements, confettis, cape, fumée, porte, pas.

**Sous-titres.** Énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, mots-clés en rouge, calés mot à mot sur les voix, centrés en bas (y ≈ 1344) ; les 20 % du bas restent libres.

---

## Scène 1 — Musique d'entrée · 0,00 → 10,27 s (10,2 s) · 26 mots

> **heros** : Dans ma ville, dès que tu entres quelque part, ta musique d'entrée se déclenche.  
> **policier** : Police municipale, bonjour à tous !  
> **heros** : Le policier : musique de super-héros.

| Plan | Début | Durée | Image |
|---|---|---|---|
| s0p1 | 0,00 s | 2,51 s | « Dans ma ville… » BOURG-FANFARE, plan d'ensemble en grue : la place, l'arche, le héros au premier plan qui nous présente sa ville |
| s0p2 | 2,51 s | 2,62 s | « …ta musique d'entrée se déclenche. » L'arche : l'enceinte municipale, la banderole qui s'allume « ♪ SUPER-HÉROS », le policier passe les grilles |
| s0p3 | 5,13 s | 2,18 s | « Police municipale, bonjour à tous ! » Le policier en cape rouge, poitrine en avant, la foule applaudit |
| s0p4 | 7,31 s | 2,90 s | « Le policier : musique de super-héros. » Le héros, bras croisés, jaloux, au premier plan ; le policier salue sous sa banderole |

## Scène 2 — Les stars · 10,27 → 21,44 s (11,1 s) · 21 mots

> **heros** : Le boulanger : guitare de rockstar.  
> **boulanger** : Qui veut des croissants ?!  
> **heros** : Le maire : un orchestre complet.  
> **maire** : Merci, merci, restez assis.

| Plan | Début | Durée | Image |
|---|---|---|---|
| s1p1 | 10,21 s | 1,92 s | « Le boulanger : guitare de rockstar. » La boulangerie, la foule qui attend devant la porte |
| s1p2 | 12,13 s | 3,34 s | RIFF : la porte s'ouvre en grand, fumée, projecteurs, le boulanger glisse à genoux, guitare-baguette ; « Qui veut des croissants ?! » |
| s1p3 | 15,47 s | 3,66 s | « Le maire : un orchestre complet. » Le hall : la grande porte s'ouvre, confettis, le maire avance sur le tapis rouge |
| s1p4 | 19,13 s | 2,25 s | « Merci, merci, restez assis. » Le maire, modeste ; le public se lève, se rassoit… et se relève |

## Scène 3 — Le magasin · 21,44 → 30,04 s (8,6 s) · 22 mots

> **heros** : Et moi ? J'entre dans le magasin…  
> **vendeuse** : Euh… vous voulez votre ticket ?  
> **heros** : C'est pas un ticket ! C'est MA musique !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s2p1 | 21,38 s | 0,88 s | « Et moi ? » Devant l'épicerie, le héros se désigne, plein d'espoir |
| s2p2 | 22,26 s | 2,64 s | « J'entre dans le magasin… » Il entre, fier… l'enceinte fait le BRUIT D'IMPRIMANTE EN PANNE, une feuille plane et se pose sur sa tête |
| s2p3 | 24,90 s | 2,26 s | « Euh… vous voulez votre ticket ? » La vendeuse se penche par-dessus le comptoir ; lui, la feuille sur la tête |
| s2p4 | 27,16 s | 2,82 s | GROS PLAN (gag) « C'est pas un ticket ! C'est MA musique ! » Il explose, rouge, la feuille tremble |

## Scène 4 — Le restaurant · 30,04 → 37,95 s (7,9 s) · 14 mots

> **heros** : Au restaurant, j'entre tout doucement.  
> **serveur** : Bourrage papier, table quatre !  
> **cliente** : Éteignez-le et rallumez-le !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s3p1 | 29,98 s | 3,88 s | « Au restaurant, j'entre tout doucement. » Sur la pointe des pieds… BOURRAGE : les feuilles volent dans les assiettes |
| s3p2 | 33,86 s | 2,18 s | « Bourrage papier, table quatre ! » Le serveur brandit la feuille ; la cliente du 4, une feuille dans son assiette |
| s3p3 | 36,04 s | 1,86 s | « Éteignez-le et rallumez-le ! » La cliente agite sa fourchette ; le serveur appuie sur le nez du héros : éteint… rallumé |

## Scène 5 — La mairie · 37,95 → 46,09 s (8,1 s) · 21 mots

> **heros** : À la mairie, je prends de l'élan…  
> **maire** : Monsieur… vous êtes en panne d'encre ?  
> **heros** : Je ne suis pas une imprimante !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s4p1 | 37,89 s | 1,44 s | « À la mairie, je prends de l'élan… » Sur la place, en position de sprinter devant le perron… il s'élance |
| s4p2 | 39,33 s | 2,36 s | « …de l'élan… » Il déboule dans le hall : IMPRIMANTE, « PLUS D'ENCRE », la cartouche tombe — BONK — sur sa tête |
| s4p3 | 41,69 s | 2,39 s | « Monsieur… vous êtes en panne d'encre ? » Le maire, faussement poli ; le héros, la cartouche sur la tête |
| s4p4 | 44,09 s | 1,94 s | « Je ne suis pas une imprimante ! » Il bondit de rage, la cartouche saute ; le public pouffe |

## Scène 6 — L'entrée du siècle · 46,09 → 57,74 s (11,6 s) · 28 mots

> **heros** : Alors j'ai préparé l'entrée du siècle. Fumée. Lunettes noires. Cape.  
> **habitant** : Il imprime quoi, là ?  
> **heros** : MAIS POURQUOI TOUT LE MONDE A UNE MUSIQUE DE STAR SAUF MOI ?!

| Plan | Début | Durée | Image |
|---|---|---|---|
| s5p1 | 46,03 s | 2,80 s | « Alors j'ai préparé l'entrée du siècle. » La place : foule devant l'arche aux grilles fermées |
| s5p2 | 48,83 s | 2,00 s | « Fumée. Lunettes noires. » Derrière les grilles, la fumée monte ; il chausse ses lunettes noires |
| s5p3 | 50,83 s | 2,26 s | « Cape. » Les grilles s'ouvrent, cape violette au vent… IMPRIMANTE : l'enceinte géante crache une AVALANCHE de papier |
| s5p4 | 53,09 s | 1,37 s | « Il imprime quoi, là ? » Un habitant filme avec son téléphone, pince-sans-rire ; le tas de papier derrière |
| s5p5 | 54,46 s | 2,16 s | « MAIS POURQUOI TOUT LE MONDE A UNE MUSIQUE DE STAR… » Il jaillit du tas, explosion de feuilles |
| s5p6 | 56,62 s | 1,06 s | GROS PLAN (gag) « …SAUF MOI ?! » Le cri, lunettes de travers, feuilles qui retombent |

## Scène 7 — La console · 57,74 → 65,86 s (8,1 s) · 16 mots

> **heros** : Cette nuit-là, j'ai forcé la console sonore municipale. Un seul bouton : héros. Clic.  
> **heros** : ENFIN !

| Plan | Début | Durée | Image |
|---|---|---|---|
| s6p1 | 57,68 s | 3,28 s | « Cette nuit-là, j'ai forcé la console sonore municipale. » Il se faufile, lampe torche, puis force le panneau au pied-de-biche |
| s6p2 | 60,96 s | 1,80 s | GROS PLAN (gag) « Un seul bouton : héros. » Il soulève le capot de verre du gros bouton rouge « HÉROS » |
| s6p3 | 62,76 s | 1,82 s | « Clic. » Les écrans basculent : tout le monde passe en IMPRIMANTE, lui en ÉPIQUE — lumière dorée |
| s6p4 | 64,58 s | 1,22 s | « ENFIN ! » Face à nous dans la lumière dorée, cape au vent, il saute, poing levé |

## Scène 8 — Toute la ville · 65,86 → 85,80 s (19,9 s) · 60 mots

> **heros** : Le lendemain, j'entre sur la place : musique épique !  
> **policier** : Hé ! C'est quoi, ce bruit ?!  
> **boulanger** : Mes croissants font bip !  
> **maire** : Qui a touché à la console ?!  
> **heros** : Toute la ville danse en rythme. Même la bagarre devant la boulangerie.  
> **heros** : Bon… au moins maintenant, tout le monde est comme moi.  
> **heros** : Et vous, ce serait quoi, votre musique d'entrée ?

| Plan | Début | Durée | Image |
|---|---|---|---|
| s7p1 | 65,80 s | 2,32 s | « Le lendemain, j'entre sur la place : » Il passe l'arche, cape au vent, sûr de lui |
| s7p2 | 68,12 s | 2,62 s | « musique épique ! » Pose de star sous la banderole ÉPIQUE… puis l'IMPRIMANTE retentit : pour le policier ! |
| s7p3 | 70,74 s | 1,64 s | « Hé ! C'est quoi, ce bruit ?! » Le policier, une feuille sur la casquette |
| s7p4 | 72,39 s | 1,70 s | « Mes croissants font bip ! » Le boulanger, son plateau de croissants qui clignotent et bipent |
| s7p5 | 74,09 s | 1,66 s | « Qui a touché à la console ?! » Le maire sur le perron, furieux, sous l'enceinte qui imprime |
| s7p6 | 75,75 s | 1,92 s | « Toute la ville danse en rythme. » Grand plan d'ensemble : toute la place danse la DANSE DE L'IMPRIMANTE sous une pluie de papier |
| s7p7 | 77,67 s | 1,94 s | « Même la bagarre devant la boulangerie. » Le boulanger et son voisin se battent à la baguette… en rythme |
| s7p8 | 79,61 s | 3,23 s | « Bon… au moins maintenant, tout le monde est comme moi. » Le héros, ravi, au milieu de la foule… puis il danse avec eux |
| s7p9 | 82,84 s | 1,52 s | « Et vous, ce serait quoi, votre musique d'entrée ? » Face à nous, il hoche la tête en rythme, la main tendue |
| s7p10 | 84,36 s | 2,24 s | « …votre musique d'entrée ? » On s'éloigne : toute BOURG-FANFARE danse sous la pluie de papier, jusqu'au noir |

## Surcouches communes

SOUS-TITRES : incrustés, énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, calés mot à mot sur les voix ; mots-clés en rouge (« IMPRIMANTE », « PANNE », « TICKET »…) et mots géants ; centrés à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. HABILLAGE : bandeau d'accroche « TOUT LE MONDE A UNE MUSIQUE D'ENTRÉE… SAUF MOI », pastille de lieu « BOURG-FANFARE », compteur « IMPRIMANTE » (1, 2, 3, 4, TOUS). Fichier séparé : sous_titres.srt.

---

## Annexe — Storyboard — TOUT LE MONDE A UNE MUSIQUE D'ENTRÉE… SAUF MOI

Durée totale : 86.6 s · 39 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — Musique d'entrée  (00:00.00 → 00:10.27)

> Dans ma ville, dès que tu entres quelque part, ta musique d'entrée se déclenche. Police municipale, bonjour à tous ! Le policier : musique de super-héros.

### s0p1 · 00:00.00 → 00:02.51 (2.5 s)

- **Texte prononcé** : Dans ma ville, dès que tu entres quelque part,
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DANS · MA · VILLE · DÈS · QUE · TU · ENTRES · QUELQUE · PART
- **Effets sonores et musique** : —

### s0p2 · 00:02.51 → 00:05.13 (2.6 s)

- **Texte prononcé** : ta musique d'entrée se déclenche.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : TA · MUSIQUE · D'ENTRÉE · SE · DÉCLENCHE
- **Effets sonores et musique** : —

### s0p3 · 00:05.13 → 00:07.31 (2.2 s)

- **Texte prononcé** : Police municipale, bonjour à tous !
- **Description** : « Police municipale, bonjour à tous ! » Le policier en cape rouge, poitrine en avant, la foule applaudit
- **Sous-titres affichés** : POLICE · MUNICIPALE · BONJOUR · À · TOUS !

### s0p4 · 00:07.31 → 00:10.21 (2.9 s)

- **Texte prononcé** : Le policier : musique de super-héros.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · POLICIER · MUSIQUE · DE · SUPER-HÉROS
- **Effets sonores et musique** : —

## Scène 2 — Les stars  (00:10.27 → 00:21.44)

> Le boulanger : guitare de rockstar. Qui veut des croissants ?! Le maire : un orchestre complet. Merci, merci, restez assis.

### s1p1 · 00:10.21 → 00:12.13 (1.9 s)

- **Texte prononcé** : Le boulanger : guitare de
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · BOULANGER · GUITARE · DE
- **Effets sonores et musique** : —

### s1p2 · 00:12.13 → 00:15.47 (3.3 s)

- **Texte prononcé** : rockstar. Qui veut des croissants ?!
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ROCKSTAR · QUI · VEUT · DES · CROISSANTS ?!
- **Effets sonores et musique** : —

### s1p3 · 00:15.47 → 00:19.13 (3.7 s)

- **Texte prononcé** : Le maire : un orchestre complet.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · MAIRE · UN · ORCHESTRE · COMPLET
- **Effets sonores et musique** : —

### s1p4 · 00:19.13 → 00:21.38 (2.3 s)

- **Texte prononcé** : Merci, merci, restez assis.
- **Description** : « Merci, merci, restez assis. » Le maire, modeste ; le public se lève, se rassoit… et se relève
- **Sous-titres affichés** : MERCI · MERCI · RESTEZ · ASSIS

## Scène 3 — Le magasin  (00:21.44 → 00:30.04)

> Et moi ? J'entre dans le magasin… Euh… vous voulez votre ticket ? C'est pas un ticket ! C'est MA musique !

### s2p1 · 00:21.38 → 00:22.26 (0.9 s)

- **Texte prononcé** : Et moi ?
- **Description** : « Et moi ? » Devant l'épicerie, le héros se désigne, plein d'espoir
- **Sous-titres affichés** : ET · MOI ?

### s2p2 · 00:22.26 → 00:24.90 (2.6 s)

- **Texte prononcé** : J'entre dans le magasin…
- **Description** : « J'entre dans le magasin… » Il entre, fier… l'enceinte fait le BRUIT D'IMPRIMANTE EN PANNE, une feuille plane et se pose sur sa tête
- **Sous-titres affichés** : J'ENTRE · DANS · LE · MAGASIN

### s2p3 · 00:24.90 → 00:27.16 (2.3 s)

- **Texte prononcé** : Euh… vous voulez votre ticket ?
- **Description** : « Euh… vous voulez votre ticket ? » La vendeuse se penche par-dessus le comptoir ; lui, la feuille sur la tête
- **Sous-titres affichés** : EUH · VOUS · VOULEZ · VOTRE · TICKET ?

### s2p4 · 00:27.16 → 00:29.98 (2.8 s)

- **Texte prononcé** : C'est pas un ticket ! C'est MA musique !
- **Description** : GROS PLAN (gag) « C'est pas un ticket ! C'est MA musique ! » Il explose, rouge, la feuille tremble
- **Sous-titres affichés** : C'EST · PAS · UN · TICKET ! · C'EST · MA · MUSIQUE !

## Scène 4 — Le restaurant  (00:30.04 → 00:37.95)

> Au restaurant, j'entre tout doucement. Bourrage papier, table quatre ! Éteignez-le et rallumez-le !

### s3p1 · 00:29.98 → 00:33.86 (3.9 s)

- **Texte prononcé** : Au restaurant, j'entre tout doucement.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : AU · RESTAURANT · J'ENTRE · TOUT · DOUCEMENT
- **Effets sonores et musique** : —

### s3p2 · 00:33.86 → 00:36.04 (2.2 s)

- **Texte prononcé** : Bourrage papier, table quatre !
- **Description** : « Bourrage papier, table quatre ! » Le serveur brandit la feuille ; la cliente du 4, une feuille dans son assiette
- **Sous-titres affichés** : BOURRAGE · PAPIER · TABLE · QUATRE !

### s3p3 · 00:36.04 → 00:37.89 (1.9 s)

- **Texte prononcé** : Éteignez-le et rallumez-le !
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ÉTEIGNEZ-LE · ET · RALLUMEZ-LE !
- **Effets sonores et musique** : —

## Scène 5 — La mairie  (00:37.95 → 00:46.09)

> À la mairie, je prends de l'élan… Monsieur… vous êtes en panne d'encre ? Je ne suis pas une imprimante !

### s4p1 · 00:37.89 → 00:39.33 (1.4 s)

- **Texte prononcé** : À la mairie, je prends de
- **Description** : « À la mairie, je prends de l'élan… » Sur la place, en position de sprinter devant le perron… il s'élance
- **Sous-titres affichés** : À · LA · MAIRIE · JE · PRENDS · DE

### s4p2 · 00:39.33 → 00:41.69 (2.4 s)

- **Texte prononcé** : l'élan…
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : L'ÉLAN
- **Effets sonores et musique** : —

### s4p3 · 00:41.69 → 00:44.09 (2.4 s)

- **Texte prononcé** : Monsieur… vous êtes en panne d'encre ?
- **Description** : « Monsieur… vous êtes en panne d'encre ? » Le maire, faussement poli ; le héros, la cartouche sur la tête
- **Sous-titres affichés** : MONSIEUR · VOUS · ÊTES · EN · PANNE · D'ENCRE ?

### s4p4 · 00:44.09 → 00:46.03 (1.9 s)

- **Texte prononcé** : Je ne suis pas une imprimante !
- **Description** : « Je ne suis pas une imprimante ! » Il bondit de rage, la cartouche saute ; le public pouffe
- **Sous-titres affichés** : JE · NE · SUIS · PAS · UNE · IMPRIMANTE !

## Scène 6 — L'entrée du siècle  (00:46.09 → 00:57.74)

> Alors j'ai préparé l'entrée du siècle. Fumée. Lunettes noires. Cape. Il imprime quoi, là ? MAIS POURQUOI TOUT LE MONDE A UNE MUSIQUE DE STAR SAUF MOI ?!

### s5p1 · 00:46.03 → 00:48.83 (2.8 s)

- **Texte prononcé** : Alors j'ai préparé l'entrée du siècle.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ALORS · J'AI · PRÉPARÉ · L'ENTRÉE · DU · SIÈCLE
- **Effets sonores et musique** : —

### s5p2 · 00:48.83 → 00:50.83 (2.0 s)

- **Texte prononcé** : Fumée. Lunettes noires.
- **Description** : « Fumée. Lunettes noires. » Derrière les grilles, la fumée monte ; il chausse ses lunettes noires
- **Sous-titres affichés** : FUMÉE · LUNETTES · NOIRES

### s5p3 · 00:50.83 → 00:53.09 (2.3 s)

- **Texte prononcé** : Cape.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CAPE
- **Effets sonores et musique** : —

### s5p4 · 00:53.09 → 00:54.46 (1.4 s)

- **Texte prononcé** : Il imprime quoi, là ?
- **Description** : « Il imprime quoi, là ? » Un habitant filme avec son téléphone, pince-sans-rire ; le tas de papier derrière
- **Sous-titres affichés** : IL · IMPRIME · QUOI · LÀ ?

### s5p5 · 00:54.46 → 00:56.62 (2.2 s)

- **Texte prononcé** : MAIS POURQUOI TOUT LE MONDE A UNE MUSIQUE DE STAR
- **Description** : « MAIS POURQUOI TOUT LE MONDE A UNE MUSIQUE DE STAR… » Il jaillit du tas, explosion de feuilles
- **Sous-titres affichés** : MAIS · POURQUOI · TOUT · LE · MONDE · A · UNE · MUSIQUE · DE · STAR

### s5p6 · 00:56.62 → 00:57.68 (1.1 s)

- **Texte prononcé** : SAUF MOI ?!
- **Description** : GROS PLAN (gag) « …SAUF MOI ?! » Le cri, lunettes de travers, feuilles qui retombent
- **Sous-titres affichés** : SAUF · MOI ?!

## Scène 7 — La console  (00:57.74 → 01:05.86)

> Cette nuit-là, j'ai forcé la console sonore municipale. Un seul bouton : héros. Clic. ENFIN !

### s6p1 · 00:57.68 → 01:00.96 (3.3 s)

- **Texte prononcé** : Cette nuit-là, j'ai forcé la console sonore municipale.
- **Description** : « Cette nuit-là, j'ai forcé la console sonore municipale. » Il se faufile, lampe torche, puis force le panneau au pied-de-biche
- **Sous-titres affichés** : CETTE · NUIT-LÀ · J'AI · FORCÉ · LA · CONSOLE · SONORE · MUNICIPALE

### s6p2 · 01:00.96 → 01:02.76 (1.8 s)

- **Texte prononcé** : Un seul bouton : héros.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UN · SEUL · BOUTON · HÉROS
- **Effets sonores et musique** : —

### s6p3 · 01:02.76 → 01:04.58 (1.8 s)

- **Texte prononcé** : Clic.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CLIC
- **Effets sonores et musique** : —

### s6p4 · 01:04.58 → 01:05.80 (1.2 s)

- **Texte prononcé** : ENFIN !
- **Description** : « ENFIN ! » Face à nous dans la lumière dorée, cape au vent, il saute, poing levé
- **Sous-titres affichés** : ENFIN !

## Scène 8 — Toute la ville  (01:05.86 → 01:25.80)

> Le lendemain, j'entre sur la place : musique épique ! Hé ! C'est quoi, ce bruit ?! Mes croissants font bip ! Qui a touché à la console ?! Toute la ville danse en rythme. Même la bagarre devant la boulangerie. Bon… au moins maintenant, tout le monde est comme moi. Et vous, ce serait quoi, votre musique d'entrée ?

### s7p1 · 01:05.80 → 01:08.12 (2.3 s)

- **Texte prononcé** : Le lendemain, j'entre sur la place :
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · LENDEMAIN · J'ENTRE · SUR · LA · PLACE
- **Effets sonores et musique** : —

### s7p2 · 01:08.12 → 01:10.74 (2.6 s)

- **Texte prononcé** : musique épique !
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MUSIQUE · ÉPIQUE !
- **Effets sonores et musique** : —

### s7p3 · 01:10.74 → 01:12.39 (1.6 s)

- **Texte prononcé** : Hé ! C'est quoi, ce bruit ?!
- **Description** : « Hé ! C'est quoi, ce bruit ?! » Le policier, une feuille sur la casquette
- **Sous-titres affichés** : HÉ ! · C'EST · QUOI · CE · BRUIT ?!

### s7p4 · 01:12.39 → 01:14.09 (1.7 s)

- **Texte prononcé** : Mes croissants font bip !
- **Description** : « Mes croissants font bip ! » Le boulanger, son plateau de croissants qui clignotent et bipent
- **Sous-titres affichés** : MES · CROISSANTS · FONT · BIP !

### s7p5 · 01:14.09 → 01:15.75 (1.7 s)

- **Texte prononcé** : Qui a touché à la console ?!
- **Description** : « Qui a touché à la console ?! » Le maire sur le perron, furieux, sous l'enceinte qui imprime
- **Sous-titres affichés** : QUI · A · TOUCHÉ · À · LA · CONSOLE ?!

### s7p6 · 01:15.75 → 01:17.67 (1.9 s)

- **Texte prononcé** : Toute la ville danse en rythme.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : TOUTE · LA · VILLE · DANSE · EN · RYTHME
- **Effets sonores et musique** : —

### s7p7 · 01:17.67 → 01:19.61 (1.9 s)

- **Texte prononcé** : Même la bagarre devant la boulangerie.
- **Description** : « Même la bagarre devant la boulangerie. » Le boulanger et son voisin se battent à la baguette… en rythme
- **Sous-titres affichés** : MÊME · LA · BAGARRE · DEVANT · LA · BOULANGERIE

### s7p8 · 01:19.61 → 01:22.84 (3.2 s)

- **Texte prononcé** : Bon… au moins maintenant, tout le monde est comme moi.
- **Description** : « Bon… au moins maintenant, tout le monde est comme moi. » Le héros, ravi, au milieu de la foule… puis il danse avec eux
- **Sous-titres affichés** : BON · AU · MOINS · MAINTENANT · TOUT · LE · MONDE · EST · COMME · MOI

### s7p9 · 01:22.84 → 01:24.36 (1.5 s)

- **Texte prononcé** : Et vous, ce serait quoi, votre
- **Description** : « Et vous, ce serait quoi, votre musique d'entrée ? » Face à nous, il hoche la tête en rythme, la main tendue
- **Sous-titres affichés** : ET · VOUS · CE · SERAIT · QUOI · VOTRE

### s7p10 · 01:24.36 → 01:26.60 (2.2 s)

- **Texte prononcé** : musique d'entrée ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MUSIQUE · D'ENTRÉE ?
- **Effets sonores et musique** : —

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et vous, ce serait quoi, votre musique d'entrée ? »

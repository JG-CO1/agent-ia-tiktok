# Découpage scène par scène — « Dans cette horlogerie, on n'achète pas l'heure… on VEND la sienne ⏰ » (A)

- **Minutage** : vraies voix ElevenLabs (`minutage.json`), durée 83,81 s, 3 voix distincte(s) : elias, horloger, tom.
- **Structure** : 13 scènes, 39 plans, 230 mots prononcés.
- **Histoire** : Elias (13 ans, narrateur) découvre une horlogerie où l'on vend ses heures : l'horloger les sort de la poitrine comme une montre qui brille et les met en bocal, dix euros l'heure d'ennui, on ne la vivra jamais. Il vend la queue à la cantine, les devoirs, et surtout ses dimanches après-midi, quand il garde son petit frère Tom (6 ans) qui veut jouer aux petites voitures. En trois mois, il a sa console. Mais quelqu'un achète toutes ses heures. Le lundi, il se cache : la porte s'ouvre, personne, puis deux petites mains sur le comptoir : « C'est combien, une heure avec mon frère ? » Tom a cassé sa tirelire ; sous son lit, douze bocaux vides, et dedans il y avait un grand frère doré, transparent, qui jouait avec lui. Elias ramène tout. Une heure ne se rend pas, mais il reste un bocal fermé : ils l'ouvrent ensemble. Aucun mort, pas de mère.
- **Son** : musique de marque originale, version mélancolique, sous les voix ; 67 bruitages synthétisés en local, placés 162 fois sur les gestes et les mots.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma », monde 3D en blocs 100 % procédural (Remotion + Three.js, son FFmpeg). Aucun logo, aucun élément d'un jeu existant.

## L'ouverture : trois idées pour les 3 premières secondes

| Idée | Image | Mouvement | Son | Bandeau |
|---|---|---|---|---|
| 1 (gardée) | un vieil horloger tire de la poitrine d'un garçon une montre faite de lumière, au bout de sa chaîne | la chaîne se déroule d'un coup, dix pièces roulent en sens inverse sur le comptoir, le bocal claque | chaîne qui file et tintement à 0,0 s, pièces | 10 € L'HEURE ?! |
| 2 | un mur de bocaux où flottent des petites lumières, chacune avec une date écrite | une échelle à roulettes passe à toute vitesse devant | roulettes, verre qui tinte | CE SONT DES HEURES |
| 3 | deux petites mains posent un bocal doré sur un comptoir trop haut | le bocal glisse, on ne voit pas l'enfant | verre sur le bois | QUI ACHÈTE ÇA ? |

**Pourquoi ce choix** : on voit le marché entier (la lumière contre les pièces) sans un mot, et on se demande tout de suite ce qu'il vient de perdre.

## Scène 1 — Dix euros · 0,00 → 2,82 s (2,8 s) · 6 mots

> **elias** (0,11 s) : J'ai vendu mon dimanche. Dix euros.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| ouvre | 0,00 s | 0,81 s | l'horloger tire de sa poitrine une montre de lumière ; dix pièces roulent vers lui |
| claque | 0,81 s | 1,95 s | le bocal claque, l'étiquette : DIMANCHE 15 H |

- **Son** : boutique à 0,0 s, file à 0,0 s, roule à 0,1 s, piece 1 à 0,2 s, piece 2 à 0,3 s, piece 3 à 0,5 s, piece 1 à 0,6 s, claque à 0,9 s, etiquette à 1,1 s, piece 1 à 1,9 s, piece 2 à 1,9 s, piece 3 à 2,0 s, piece 1 à 2,0 s, piece 2 à 2,1 s, piece 3 à 2,1 s, piece 1 à 2,2 s, piece 2 à 2,2 s, piece 3 à 2,2 s, piece 1 à 2,3 s.
- **Transition** : coupe franche.

## Scène 2 — Le bocal · 2,82 → 8,28 s (5,5 s) · 20 mots

> **elias** (2,82 s) : Le monsieur me l'a sorti de la poitrine, comme une montre. Ça brillait. Et il l'a rangé dans un bocal.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| sort | 2,76 s | 2,63 s | le geste entier : la montre sort du cœur au bout de sa chaîne |
| brille | 5,39 s | 0,99 s | ça brillait : l'or sur les deux visages |
| range | 6,38 s | 1,84 s | elle descend dans le bocal |

- **Son** : tire à 3,7 s, file à 4,4 s, brille à 5,4 s, piece 2 à 5,9 s, plonge à 6,9 s, couvercle à 7,7 s, boutique à 8,0 s, boutique à 8,0 s, rue à 8,0 s.
- **Transition** : coupe franche.

## Scène 3 — L'horlogerie · 8,28 → 17,67 s (9,4 s) · 26 mots

> **elias** (8,28 s) : Dans ma rue, y'a une horlogerie bizarre. Là-bas, t'achètes pas l'heure. Tu vends la tienne.  
> **horloger** (13,66 s) : Une heure d'ennui ? Dix euros. Et tu ne la vivras jamais.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| rue | 8,22 s | 2,29 s | « Dans ma rue » : l'enseigne |
| mur | 10,51 s | 3,10 s | le mur d'heures ; en bas, le garçon et l'horloger |
| ennui | 13,60 s | 2,13 s | « Une heure d'ennui ? Dix euros. » |
| jamais | 15,73 s | 1,88 s | « Et tu ne la vivras jamais. » |

- **Son** : tock à 8,3 s, manche à 8,7 s, grue à 10,5 s, echelle à 10,6 s, brille à 10,9 s, tock à 12,9 s, couvercle à 13,8 s, tape à 14,2 s, billet à 14,9 s, boutique à 16,0 s, boutique à 16,0 s, pluie à 16,0 s, cantine à 16,0 s, faiblit à 16,5 s.
- **Transition** : coupe franche.

## Scène 4 — Je vends tout · 17,67 → 23,69 s (6,0 s) · 15 mots

> **elias** (17,67 s) : Alors j'ai tout vendu. La queue à la cantine. Les devoirs. Et surtout, les dimanches.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| alors | 17,61 s | 1,75 s | trois montres d'un coup |
| cantine | 19,36 s | 1,30 s | il cligne : la queue a disparu |
| devoirs | 20,66 s | 1,14 s | il cligne : 20/20 |
| dimanches | 21,80 s | 1,83 s | douze dimanches, un par un, sur l'étagère |

- **Son** : trois à 18,3 s, piece 1 à 18,5 s, cligne à 19,9 s, plateau à 20,1 s, manche à 20,7 s, cligne à 21,1 s, juste à 21,3 s, bocal 1 à 22,0 s, bocal 2 à 22,1 s, bocal 3 à 22,2 s, bocal 4 à 22,3 s, bocal 1 à 22,4 s, bocal 2 à 22,5 s, bocal 3 à 22,6 s, bocal 4 à 22,7 s, bocal 1 à 22,8 s, bocal 2 à 22,9 s, bocal 3 à 23,0 s, bocal 4 à 23,1 s.
- **Transition** : coupe franche.

## Scène 5 — Les petites voitures · 23,69 → 29,40 s (5,7 s) · 20 mots

> **elias** (23,69 s) : Parce que le dimanche, je garde mon petit frère. Et lui, il veut jouer aux petites voitures. Pendant DEUX heures.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| garde | 23,63 s | 2,25 s | Tom tourne autour de lui, voiture en l'air |
| veut | 25,88 s | 2,07 s | la petite voiture monte le long du bras, jusqu'à la joue |
| deux | 27,95 s | 1,40 s | DEUX heures : elle roule au plafond du lit |

- **Son** : trotte 1 à 23,8 s, pluie à 23,9 s, rue à 23,9 s, trotte 2 à 23,9 s, roulette 2 à 23,9 s, trotte 1 à 24,1 s, trotte 2 à 24,3 s, trotte 1 à 24,4 s, trotte 2 à 24,6 s, trotte 1 à 24,7 s, trotte 2 à 24,9 s, trotte 1 à 25,1 s, soupir à 25,2 s, trotte 2 à 25,2 s, trotte 1 à 25,4 s, trotte 2 à 25,5 s, trotte 1 à 25,7 s, trotte 2 à 25,9 s, roulette 1 à 26,1 s, joue à 27,2 s, roulette 2 à 27,8 s, grince à 28,0 s, roulette 1 à 28,1 s, roulette 2 à 28,7 s.
- **Transition** : coupe franche.

## Scène 6 — Déjà lundi · 29,40 → 35,08 s (5,7 s) · 16 mots

> **elias** (29,40 s) : Là, je vendais, je clignais des yeux, et c'était lundi. En trois mois, j'avais ma console.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| cligne | 29,34 s | 2,40 s | il tend le bocal, il ferme les yeux |
| lundi | 31,74 s | 1,03 s | c'était lundi : même pose, même cadre |
| console | 32,77 s | 2,25 s | sa console ; Tom, tout seul, le regarde |

- **Son** : manche à 29,6 s, manche à 30,3 s, cligne à 31,6 s, sonnerie à 31,8 s, boutique à 31,9 s, pluie à 31,9 s, rue à 31,9 s, bips à 32,9 s, roulette 2 à 33,7 s, bips à 34,4 s.
- **Transition** : coupe franche.

## Scène 7 — L'étagère · 35,08 → 43,57 s (8,5 s) · 21 mots

> **elias** (35,08 s) : Et puis un jour, je vois l'étagère. Vide. Quelqu'un achète mes heures ?  
> **horloger** (39,82 s) : Toutes. Toujours le même client. Il vient le lundi.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| etagere | 35,02 s | 2,36 s | le même cadre : l'étagère est vide |
| vide | 37,38 s | 2,38 s | douze ronds dans la poussière |
| toutes | 39,76 s | 3,75 s | « Toujours le même client. Il vient le lundi. » |

- **Son** : pas 1 à 35,4 s, pas 2 à 35,7 s, pas 1 à 36,0 s, vide à 37,5 s, doigt à 38,0 s, doigt à 39,1 s, boutique à 39,9 s, tape à 40,0 s, tock à 41,5 s, tock à 42,7 s.
- **Transition** : coupe franche.

## Scène 8 — Caché · 43,57 → 47,59 s (4,0 s) · 11 mots

> **elias** (43,57 s) : Qui paierait pour mon ennui ? Le lundi, je me suis caché.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| qui | 43,51 s | 1,68 s | qui paierait pour mon ennui ? |
| cache | 45,19 s | 2,34 s | derrière le balancier : son œil, au rythme |

- **Son** : couvercle à 43,6 s, faiblit à 44,2 s, balancier à 45,3 s, tock à 45,7 s, balancier à 45,9 s, tock à 46,7 s, balancier à 46,9 s.
- **Transition** : coupe franche.

## Scène 9 — Deux petites mains · 47,59 → 56,64 s (9,0 s) · 20 mots

> **elias** (47,59 s) : La porte s'ouvre. Personne. Et là, deux petites mains, sur le comptoir.  
> **tom** (53,08 s) : Bonjour. C'est combien, une heure avec mon frère ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| porte | 47,53 s | 2,21 s | la porte s'ouvre à hauteur d'adulte : personne |
| mains | 49,74 s | 3,28 s | deux petites mains, une voiture verte, des centimes |
| bonjour | 53,02 s | 2,02 s | « C'est combien, une heure avec… » |
| contre | 55,04 s | 1,54 s | « … mon frère ? » : Elias derrière le balancier |

- **Son** : tock à 47,7 s, boutique à 47,9 s, rue à 47,9 s, porte à 48,1 s, clochette à 48,2 s, main 1 à 50,7 s, main 2 à 51,0 s, jouet à 51,7 s, centime 1 à 52,4 s, centime 2 à 52,6 s, manche à 53,1 s, balancier à 55,0 s, coeur à 55,5 s, boutique à 55,9 s, pluie à 55,9 s, coeur à 56,5 s.
- **Transition** : coupe franche.

## Scène 10 — La tirelire · 56,64 → 61,70 s (5,1 s) · 13 mots

> **elias** (56,64 s) : Il avait cassé sa tirelire. Et sous son lit, y'avait douze bocaux. Vides.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| tirelire | 56,58 s | 1,75 s | il a cassé sa tirelire |
| sousLit | 58,33 s | 1,26 s | sous son lit : douze bocaux vides |
| effet | 59,59 s | 3,09 s | le frère de lumière : il joue, il rit, il pâlit ; Tom reste seul |

- **Son** : piece 3 à 56,8 s, cochon à 57,3 s, couette à 58,3 s, verres à 58,7 s, pop à 59,8 s, roulette 1 à 60,2 s, rires à 60,3 s, palit à 61,5 s.
- **Transition** : coupe franche.

## Scène 11 — Ça se rend pas · 61,70 → 70,94 s (9,2 s) · 26 mots

> **elias** (61,70 s) : J'ai tout ramené. La console, les billets, tout.  
> **horloger** (65,15 s) : Une heure, ça ne se rend pas. Mais il en reste une. Il la gardait pour son anniversaire.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| ramene | 62,67 s | 2,42 s | la console, les billets, tout |
| rend | 65,09 s | 3,31 s | « Une heure, ça ne se rend pas. Mais il en reste une. » |
| anniv | 68,41 s | 2,48 s | « Il la gardait pour son anniversaire. » |

- **Son** : seul à 62,4 s, pose à 63,0 s, liasse à 63,7 s, boutique à 63,8 s, pluie à 63,8 s, piece 1 à 64,0 s, soupir à 65,2 s, dernier à 67,3 s, couvercle à 68,1 s, brille à 68,9 s, coeur à 70,0 s.
- **Transition** : coupe franche.

## Scène 12 — Dimanche, quinze heures · 70,94 → 79,57 s (8,6 s) · 26 mots

> **elias** (70,94 s) : On l'a ouverte ensemble. La pluie sur la vitre. Le tapis. Les petites voitures. On a joué deux heures. Et j'ai pas vu le temps passer.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| ouverte | 70,88 s | 1,37 s | on l'a ouverte ensemble : les deux Elias se rejoignent |
| pluie | 72,25 s | 3,73 s | la pluie sur la vitre, soudain belle ; puis le tapis, les petites voitures |
| joue | 75,99 s | 1,33 s | on a joué deux heures |
| temps | 77,32 s | 2,19 s | les aiguilles filent, la nuit tombe, personne ne regarde |

- **Son** : ouvre à 71,3 s, pluie à 71,8 s, uni à 71,8 s, brille à 72,5 s, roulette 1 à 74,0 s, roulette 2 à 74,8 s, fete à 76,0 s, joue à 76,5 s, aiguilles à 77,3 s, rires à 77,6 s.
- **Transition** : coupe franche.

## Scène 13 — La question · 79,57 → 82,81 s (3,2 s) · 10 mots

> **elias** (79,57 s) : Et toi, ton heure préférée, tu la donnerais à qui ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| question | 79,51 s | 4,30 s | les deux frères ; la voiture verte roule jusqu'à nous |

- **Son** : pluie à 79,8 s, question à 79,9 s, roulette 1 à 80,1 s, jouet à 81,1 s, tock à 82,7 s.
- **Transition** : coupe franche.

## Surcouches communes

SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous_titres.srt.

---

## Annexe — Storyboard — DANS CETTE HORLOGERIE, ON N'ACHÈTE PAS L'HEURE… ON VEND LA SIENNE ⏰

Durée totale : 83.8 s · 39 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — Dix euros  (00:00.00 → 00:02.82)

> J'ai vendu mon dimanche. Dix euros.

### ouvre · 00:00.00 → 00:00.81 (0.8 s)

- **Texte prononcé** : J'ai vendu mon
- **Description** : l'horloger tire de sa poitrine une montre de lumière ; dix pièces roulent vers lui
- **Sous-titres affichés** : J'AI · VENDU · MON

### claque · 00:00.81 → 00:02.76 (2.0 s)

- **Texte prononcé** : dimanche. Dix euros.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DIMANCHE · DIX · EUROS
- **Effets sonores et musique** : —

## Scène 2 — Le bocal  (00:02.82 → 00:08.28)

> Le monsieur me l'a sorti de la poitrine, comme une montre. Ça brillait. Et il l'a rangé dans un bocal.

### sort · 00:02.76 → 00:05.39 (2.6 s)

- **Texte prononcé** : Le monsieur me l'a sorti de la poitrine, comme une montre.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · MONSIEUR · ME · L'A · SORTI · DE · LA · POITRINE · COMME · UNE · MONTRE
- **Effets sonores et musique** : —

### brille · 00:05.39 → 00:06.38 (1.0 s)

- **Texte prononcé** : Ça brillait.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ÇA · BRILLAIT
- **Effets sonores et musique** : —

### range · 00:06.38 → 00:08.22 (1.8 s)

- **Texte prononcé** : Et il l'a rangé dans un bocal.
- **Description** : elle descend dans le bocal
- **Sous-titres affichés** : ET · IL · L'A · RANGÉ · DANS · UN · BOCAL

## Scène 3 — L'horlogerie  (00:08.28 → 00:17.67)

> Dans ma rue, y'a une horlogerie bizarre. Là-bas, t'achètes pas l'heure. Tu vends la tienne. Une heure d'ennui ? Dix euros. Et tu ne la vivras jamais.

### rue · 00:08.22 → 00:10.51 (2.3 s)

- **Texte prononcé** : Dans ma rue, y'a une horlogerie bizarre.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DANS · MA · RUE · Y'A · UNE · HORLOGERIE · BIZARRE
- **Effets sonores et musique** : —

### mur · 00:10.51 → 00:13.60 (3.1 s)

- **Texte prononcé** : Là-bas, t'achètes pas l'heure. Tu vends la tienne.
- **Description** : le mur d'heures ; en bas, le garçon et l'horloger
- **Sous-titres affichés** : LÀ-BAS · T'ACHÈTES · PAS · L'HEURE · TU · VENDS · LA · TIENNE

### ennui · 00:13.60 → 00:15.73 (2.1 s)

- **Texte prononcé** : Une heure d'ennui ? Dix euros.
- **Description** : « Une heure d'ennui ? Dix euros. »
- **Sous-titres affichés** : UNE · HEURE · D'ENNUI ? · DIX · EUROS

### jamais · 00:15.73 → 00:17.61 (1.9 s)

- **Texte prononcé** : Et tu ne la vivras jamais.
- **Description** : « Et tu ne la vivras jamais. »
- **Sous-titres affichés** : ET · TU · NE · LA · VIVRAS · JAMAIS

## Scène 4 — Je vends tout  (00:17.67 → 00:23.69)

> Alors j'ai tout vendu. La queue à la cantine. Les devoirs. Et surtout, les dimanches.

### alors · 00:17.61 → 00:19.36 (1.8 s)

- **Texte prononcé** : Alors j'ai tout vendu.
- **Description** : trois montres d'un coup
- **Sous-titres affichés** : ALORS · J'AI · TOUT · VENDU

### cantine · 00:19.36 → 00:20.66 (1.3 s)

- **Texte prononcé** : La queue à la cantine.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LA · QUEUE · À · LA · CANTINE
- **Effets sonores et musique** : —

### devoirs · 00:20.66 → 00:21.80 (1.1 s)

- **Texte prononcé** : Les devoirs. Et
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LES · DEVOIRS · ET
- **Effets sonores et musique** : —

### dimanches · 00:21.80 → 00:23.63 (1.8 s)

- **Texte prononcé** : surtout, les dimanches.
- **Description** : douze dimanches, un par un, sur l'étagère
- **Sous-titres affichés** : SURTOUT · LES · DIMANCHES

## Scène 5 — Les petites voitures  (00:23.69 → 00:29.40)

> Parce que le dimanche, je garde mon petit frère. Et lui, il veut jouer aux petites voitures. Pendant DEUX heures.

### garde · 00:23.63 → 00:25.88 (2.2 s)

- **Texte prononcé** : Parce que le dimanche, je garde mon petit frère.
- **Description** : Tom tourne autour de lui, voiture en l'air
- **Sous-titres affichés** : PARCE · QUE · LE · DIMANCHE · JE · GARDE · MON · PETIT · FRÈRE

### veut · 00:25.88 → 00:27.95 (2.1 s)

- **Texte prononcé** : Et lui, il veut jouer aux petites voitures.
- **Description** : la petite voiture monte le long du bras, jusqu'à la joue
- **Sous-titres affichés** : ET · LUI · IL · VEUT · JOUER · AUX · PETITES · VOITURES

### deux · 00:27.95 → 00:29.34 (1.4 s)

- **Texte prononcé** : Pendant DEUX heures.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : PENDANT · DEUX · HEURES
- **Effets sonores et musique** : —

## Scène 6 — Déjà lundi  (00:29.40 → 00:35.08)

> Là, je vendais, je clignais des yeux, et c'était lundi. En trois mois, j'avais ma console.

### cligne · 00:29.34 → 00:31.74 (2.4 s)

- **Texte prononcé** : Là, je vendais, je clignais des yeux,
- **Description** : il tend le bocal, il ferme les yeux
- **Sous-titres affichés** : LÀ · JE · VENDAIS · JE · CLIGNAIS · DES · YEUX

### lundi · 00:31.74 → 00:32.77 (1.0 s)

- **Texte prononcé** : et c'était lundi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · C'ÉTAIT · LUNDI
- **Effets sonores et musique** : —

### console · 00:32.77 → 00:35.02 (2.2 s)

- **Texte prononcé** : En trois mois, j'avais ma console.
- **Description** : sa console ; Tom, tout seul, le regarde
- **Sous-titres affichés** : EN · TROIS · MOIS · J'AVAIS · MA · CONSOLE

## Scène 7 — L'étagère  (00:35.08 → 00:43.57)

> Et puis un jour, je vois l'étagère. Vide. Quelqu'un achète mes heures ? Toutes. Toujours le même client. Il vient le lundi.

### etagere · 00:35.02 → 00:37.38 (2.4 s)

- **Texte prononcé** : Et puis un jour, je vois l'étagère.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · PUIS · UN · JOUR · JE · VOIS · L'ÉTAGÈRE
- **Effets sonores et musique** : —

### vide · 00:37.38 → 00:39.76 (2.4 s)

- **Texte prononcé** : Vide. Quelqu'un achète mes heures ?
- **Description** : douze ronds dans la poussière
- **Sous-titres affichés** : VIDE · QUELQU'UN · ACHÈTE · MES · HEURES ?

### toutes · 00:39.76 → 00:43.51 (3.8 s)

- **Texte prononcé** : Toutes. Toujours le même client. Il vient le lundi.
- **Description** : « Toujours le même client. Il vient le lundi. »
- **Sous-titres affichés** : TOUTES · TOUJOURS · LE · MÊME · CLIENT · IL · VIENT · LE · LUNDI

## Scène 8 — Caché  (00:43.57 → 00:47.59)

> Qui paierait pour mon ennui ? Le lundi, je me suis caché.

### qui · 00:43.51 → 00:45.19 (1.7 s)

- **Texte prononcé** : Qui paierait pour mon ennui ?
- **Description** : qui paierait pour mon ennui ?
- **Sous-titres affichés** : QUI · PAIERAIT · POUR · MON · ENNUI ?

### cache · 00:45.19 → 00:47.53 (2.3 s)

- **Texte prononcé** : Le lundi, je me suis caché.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · LUNDI · JE · ME · SUIS · CACHÉ
- **Effets sonores et musique** : —

## Scène 9 — Deux petites mains  (00:47.59 → 00:56.64)

> La porte s'ouvre. Personne. Et là, deux petites mains, sur le comptoir. Bonjour. C'est combien, une heure avec mon frère ?

### porte · 00:47.53 → 00:49.74 (2.2 s)

- **Texte prononcé** : La porte s'ouvre. Personne.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LA · PORTE · S'OUVRE · PERSONNE
- **Effets sonores et musique** : —

### mains · 00:49.74 → 00:53.02 (3.3 s)

- **Texte prononcé** : Et là, deux petites mains, sur le comptoir.
- **Description** : deux petites mains, une voiture verte, des centimes
- **Sous-titres affichés** : ET · LÀ · DEUX · PETITES · MAINS · SUR · LE · COMPTOIR

### bonjour · 00:53.02 → 00:55.04 (2.0 s)

- **Texte prononcé** : Bonjour. C'est combien, une heure
- **Description** : « C'est combien, une heure avec… »
- **Sous-titres affichés** : BONJOUR · C'EST · COMBIEN · UNE · HEURE

### contre · 00:55.04 → 00:56.58 (1.5 s)

- **Texte prononcé** : avec mon frère ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : AVEC · MON · FRÈRE ?
- **Effets sonores et musique** : —

## Scène 10 — La tirelire  (00:56.64 → 01:01.70)

> Il avait cassé sa tirelire. Et sous son lit, y'avait douze bocaux. Vides.

### tirelire · 00:56.58 → 00:58.33 (1.8 s)

- **Texte prononcé** : Il avait cassé sa tirelire.
- **Description** : il a cassé sa tirelire
- **Sous-titres affichés** : IL · AVAIT · CASSÉ · SA · TIRELIRE

### sousLit · 00:58.33 → 00:59.59 (1.3 s)

- **Texte prononcé** : Et sous son lit, y'avait
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · SOUS · SON · LIT · Y'AVAIT
- **Effets sonores et musique** : —

### effet · 00:59.59 → 01:02.67 (3.1 s)

- **Texte prononcé** : douze bocaux. Vides. J'ai tout ramené.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DOUZE · BOCAUX · VIDES · J'AI · TOUT · RAMENÉ
- **Effets sonores et musique** : —

## Scène 11 — Ça se rend pas  (01:01.70 → 01:10.94)

> J'ai tout ramené. La console, les billets, tout. Une heure, ça ne se rend pas. Mais il en reste une. Il la gardait pour son anniversaire.

### ramene · 01:02.67 → 01:05.09 (2.4 s)

- **Texte prononcé** : La console, les billets, tout.
- **Description** : la console, les billets, tout
- **Sous-titres affichés** : LA · CONSOLE · LES · BILLETS · TOUT

### rend · 01:05.09 → 01:08.41 (3.3 s)

- **Texte prononcé** : Une heure, ça ne se rend pas. Mais il en reste une.
- **Description** : « Une heure, ça ne se rend pas. Mais il en reste une. »
- **Sous-titres affichés** : UNE · HEURE · ÇA · NE · SE · REND · PAS · MAIS · IL · EN · RESTE · UNE

### anniv · 01:08.41 → 01:10.88 (2.5 s)

- **Texte prononcé** : Il la gardait pour son anniversaire.
- **Description** : « Il la gardait pour son anniversaire. »
- **Sous-titres affichés** : IL · LA · GARDAIT · POUR · SON · ANNIVERSAIRE

## Scène 12 — Dimanche, quinze heures  (01:10.94 → 01:19.57)

> On l'a ouverte ensemble. La pluie sur la vitre. Le tapis. Les petites voitures. On a joué deux heures. Et j'ai pas vu le temps passer.

### ouverte · 01:10.88 → 01:12.25 (1.4 s)

- **Texte prononcé** : On l'a ouverte ensemble.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ON · L'A · OUVERTE · ENSEMBLE
- **Effets sonores et musique** : —

### pluie · 01:12.25 → 01:15.99 (3.7 s)

- **Texte prononcé** : La pluie sur la vitre. Le tapis. Les petites voitures.
- **Description** : la pluie sur la vitre, soudain belle ; puis le tapis, les petites voitures
- **Sous-titres affichés** : LA · PLUIE · SUR · LA · VITRE · LE · TAPIS · LES · PETITES · VOITURES

### joue · 01:15.99 → 01:17.32 (1.3 s)

- **Texte prononcé** : On a joué deux heures.
- **Description** : on a joué deux heures
- **Sous-titres affichés** : ON · A · JOUÉ · DEUX · HEURES

### temps · 01:17.32 → 01:19.51 (2.2 s)

- **Texte prononcé** : Et j'ai pas vu le temps passer.
- **Description** : les aiguilles filent, la nuit tombe, personne ne regarde
- **Sous-titres affichés** : ET · J'AI · PAS · VU · LE · TEMPS · PASSER

## Scène 13 — La question  (01:19.57 → 01:22.81)

> Et toi, ton heure préférée, tu la donnerais à qui ?

### question · 01:19.51 → 01:23.81 (4.3 s)

- **Texte prononcé** : Et toi, ton heure préférée, tu la donnerais à qui ?
- **Description** : les deux frères ; la voiture verte roule jusqu'à nous
- **Sous-titres affichés** : ET · TOI · TON · HEURE · PRÉFÉRÉE · TU · LA · DONNERAIS · À · QUI ?

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et toi, ton heure préférée, tu la donnerais à qui ? »

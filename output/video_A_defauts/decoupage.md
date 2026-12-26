# Découpage scène par scène — « Sur ce marché, on vend ses DÉFAUTS… et quelqu'un a acheté le mien 🧦 » (A)

- **Minutage** : vraies voix ElevenLabs (`minutage.json`), durée 74,24 s, 3 voix distincte(s) : marchand, margot, pere.
- **Structure** : 14 scènes, 42 plans, 170 mots prononcés.
- **Histoire** : Margot (12 ans, narratrice) renverse les verres, rate les marches, fait tomber le premier rang sur la photo de classe. Dans son village, le dimanche, il y a un marché où les gens vendent leurs défauts : une colère qui siffle, un retard, une timidité cachée derrière son étiquette. Elle vend sa maladresse, une petite chose à deux pieds gauches, pour trois pièces. Le lendemain, elle est parfaite : zéro verre cassé, zéro tache. Mais son père a toujours gardé une main derrière elle, au cas où ; et ce soir-là, sa main ne sait plus quoi faire. Elle court la racheter : trop tard. « Vendue. Un monsieur. Il a donné sa montre. » Elle rentre : cling. Son père est assis par terre, au milieu de sept assiettes cassées, la petite chose dans les bras. « Je voulais pas qu'elle parte chez des gens. » Elle la reprend, fait un pas, trébuche ; il la rattrape. Les défauts sont de petites créatures touchantes, jamais un handicap ni un trait physique ; personne n'est moqué.
- **Son** : musique de marque originale, version mélancolique, sous les voix ; 68 bruitages synthétisés en local, placés 179 fois sur les gestes et les mots.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma », monde 3D en blocs 100 % procédural (Remotion + Three.js, son FFmpeg). Aucun logo, aucun élément d'un jeu existant.

## L'ouverture : trois idées pour les 3 premières secondes

| Idée | Image | Mouvement | Son | Bandeau |
|---|---|---|---|---|
| 1 (gardée) | un marchand arrache une petite créature jaune à deux pieds gauches de la chaussure d'une fille | elle s'étire comme un élastique, lâche, fait trois pirouettes et tombe dans un panier ; trois pièces atterrissent dans la main de la fille | élastique qui claque à 0,0 s, plop dans l'osier, pièces | IL PREND QUOI ?! |
| 2 | un étal de marché où des créatures de laine portent chacune une étiquette ; la bleue se cache derrière la sienne | l'étiquette descend d'un doigt, deux yeux, elle remonte aussitôt | sifflet de bouilloire, réveil | ELLE EST TIMIDE |
| 3 | une pile d'assiettes tombe et s'arrête à un centimètre du sol | une main d'adulte arrive toute seule par le bord | cling suspendu | RATTRAPÉE ? |

**Pourquoi ce choix** : on voit un défaut avant de savoir que c'en est un : la petite chose est drôle, elle fait coucou, et on regrette déjà la vente.

## Scène 1 — Trois pièces · 0,00 → 3,20 s (3,2 s) · 7 mots

> **margot** (0,11 s) : J'ai vendu mon pire défaut. Trois pièces.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| tire | 0,00 s | 1,19 s | le marchand tire sur la petite chose accrochée à la chaussure de Margot : elle s'étire, elle lâche, trois pirouettes, le panier |
| pieces | 1,19 s | 1,95 s | trois pièces tombent dans la main de Margot ; la quatrième roule |

- **Son** : marche à 0,0 s, marche à 0,0 s, chemin à 0,0 s, tend à 0,0 s, clac à 0,4 s, vrille à 0,5 s, plop à 1,0 s, couic 1 à 1,2 s, piece 1 à 1,4 s, piece 2 à 1,6 s, piece 3 à 1,8 s, roule à 2,3 s.
- **Transition** : coupe franche.

## Scène 2 — Deux pieds gauches · 3,20 → 7,95 s (4,7 s) · 12 mots

> **margot** (3,20 s) : Ma maladresse. Elle a deux pieds gauches. Et elle me suivait partout.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| coucou | 3,14 s | 1,30 s | elle se relève dans le panier, l'étiquette au cou, et nous salue |
| gauches | 4,44 s | 1,49 s | deux pieds gauches, un G sur chaque chaussure : trois pas, et par terre |
| suivait | 5,92 s | 1,96 s | le bout du muret : elle marche sur les lacets de Margot ; la main du père est déjà là |

- **Son** : osier à 3,2 s, releve à 3,3 s, couic 3 à 3,5 s, rire 1 à 3,9 s, patatras à 5,3 s, releve à 5,9 s, pas 1 à 6,2 s, lacet à 6,5 s, pas 2 à 6,5 s, trebuche à 6,9 s, patatras à 7,0 s, main à 7,2 s, rire 1 à 7,6 s.
- **Transition** : coupe franche.

## Scène 3 — Le marché · 7,95 → 16,60 s (8,7 s) · 20 mots

> **margot** (7,95 s) : Le dimanche, dans mon village, les gens vendent leurs défauts. Une colère. Un retard. Une timidité, cachée derrière son étiquette.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| marche | 7,89 s | 1,90 s | le marché aux défauts : fanions, ballons, étals rayés ; ils arrivent tous les trois |
| etals | 9,79 s | 1,60 s | les gens vendent leurs défauts : la gourmandise, le bavardage, la paresse |
| colere | 11,39 s | 1,07 s | une colère : une bouilloire qui siffle et secoue ses casseroles ; un monsieur la caresse, elle ronronne |
| retard | 12,46 s | 0,99 s | un retard : l'escargot au réveil arrive après sa propre étiquette |
| timidite | 13,45 s | 3,10 s | une timidité, cachée derrière son étiquette : elle la baisse d'un doigt, nous voit, la remonte |

- **Son** : marche à 8,0 s, chemin à 8,0 s, pas 1 à 8,0 s, pas 2 à 8,4 s, patatras à 8,6 s, pas 1 à 8,8 s, pas 2 à 9,2 s, pas 1 à 9,5 s, etiquette à 9,9 s, couic 2 à 10,3 s, bouilloire à 11,4 s, casseroles à 11,4 s, ronron à 12,0 s, etiquette à 12,5 s, ventouse à 12,7 s, reveil à 13,3 s, chut à 14,4 s, couic 1 à 15,2 s, etiquette à 15,4 s, marche à 16,0 s, marche à 16,0 s, cuisine à 16,0 s.
- **Transition** : coupe franche.

## Scène 4 — Le premier rang · 16,60 → 22,79 s (6,2 s) · 21 mots

> **margot** (16,60 s) : Moi, je renverse les verres. Je rate les marches. Sur la photo de classe, j'ai fait tomber tout le premier rang.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| verre | 16,54 s | 1,83 s | un verre : le bras trop long passe, l'eau part ; la main du père n'a pas bougé |
| marches | 18,37 s | 1,22 s | une marche ratée ; la petite chose dévale l'escalier en boule |
| photo | 19,59 s | 3,14 s | la photo de classe : tout le premier rang tombe comme des dominos ; l'éclair part exactement là |

- **Son** : verre tombe à 17,5 s, eau à 17,6 s, boule à 18,5 s, glisse à 18,8 s, main à 19,0 s, patatras à 20,6 s, domino 1 à 21,0 s, domino 2 à 21,1 s, domino 1 à 21,2 s, domino 2 à 21,2 s, domino 1 à 21,3 s, flash à 22,1 s.
- **Transition** : coupe franche.

## Scène 5 — Pas reprise · 22,79 → 27,52 s (4,7 s) · 8 mots

> **marchand** (22,79 s) : Vous êtes sûre ? Ni repris, ni échangé.  
> **margot** (26,28 s) : Sûre.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| sure | 22,73 s | 1,30 s | « Vous êtes sûre ? » : le marchand hausse un sourcil |
| ni | 24,03 s | 2,19 s | « Ni repris, ni échangé. » : il montre le panneau ; dans le panier, elle lève les yeux, sans comprendre |
| part | 26,22 s | 1,24 s | « Sûre. » : elle part sans se retourner ; la petite veut la suivre, la ficelle de l'étiquette la retient |

- **Son** : sourcil à 23,2 s, marche à 23,9 s, cuisine à 23,9 s, panneau à 24,4 s, couic 2 à 25,1 s, releve à 26,5 s, pas 1 à 26,8 s, ficelle à 26,9 s, pas 2 à 27,1 s, couic 2 à 27,1 s, pas 1 à 27,4 s.
- **Transition** : coupe franche.

## Scène 6 — Parfaite · 27,52 → 33,50 s (6,0 s) · 11 mots

> **margot** (27,52 s) : Le lendemain, j'étais parfaite. Zéro verre. Zéro tache. Zéro marche ratée.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| parfaite | 27,46 s | 2,21 s | le lendemain : elle marche droit dans un couloir d'équerre |
| zverre | 29,67 s | 0,95 s | zéro verre : posé au millimètre |
| ztache | 30,62 s | 1,10 s | zéro tache : la goutte n'atteint jamais la nappe |
| zmarche | 31,72 s | 1,71 s | zéro marche ratée |

- **Son** : pas net à 27,7 s, pas net à 27,9 s, pas net à 28,2 s, pas net à 28,4 s, pas net à 28,7 s, pas net à 28,9 s, parfait à 29,0 s, pas net à 29,2 s, pas net à 29,4 s, tink à 30,1 s, goutte à 30,8 s, tink à 31,1 s, pas net à 31,8 s, chemin à 31,9 s, cuisine à 31,9 s, cuisine à 31,9 s, pas net à 32,1 s, pas net à 32,3 s, pas net à 32,6 s, parfait à 32,6 s, pas net à 32,9 s, pas net à 33,1 s.
- **Transition** : coupe franche.

## Scène 7 — Sa main · 33,50 → 42,11 s (8,6 s) · 23 mots

> **margot** (33,50 s) : Mon père, lui, il a toujours gardé une main derrière moi. Au cas où. Ce soir-là… sa main, elle savait plus quoi faire.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| petite | 33,44 s | 1,26 s | à quatre ans, sur un muret : la main de son père, ouverte derrière son dos |
| huit | 34,70 s | 0,91 s | à huit ans : la même main |
| douze | 35,61 s | 1,18 s | à douze ans : la même main |
| cas | 36,79 s | 1,14 s | « au cas où » : elle vacille, la main s'approche, elle se redresse |
| soir | 37,93 s | 1,30 s | ce soir-là : elle met la table sans une hésitation ; la main est ouverte dans le vide |
| poche | 39,23 s | 2,82 s | il regarde sa main, et la range dans sa poche |

- **Son** : main à 33,6 s, patatras à 33,8 s, main à 34,8 s, patatras à 35,2 s, main à 35,9 s, patatras à 36,3 s, trebuche à 36,9 s, couic 1 à 37,2 s, tink à 38,9 s, vide à 39,5 s, cuisine à 39,9 s, nuit à 39,9 s, poche à 40,7 s.
- **Transition** : coupe franche.

## Scène 8 — Plus personne · 42,11 → 44,28 s (2,2 s) · 4 mots

> **margot** (42,11 s) : Plus personne me rattrapait.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| personne | 42,05 s | 2,17 s | le couloir, elle seule, toute droite, vue de loin |

- **Son** : musique et ambiance de la scène d'avant.
- **Transition** : coupe franche.

## Scène 9 — Vendue · 44,28 → 51,06 s (6,8 s) · 15 mots

> **margot** (44,28 s) : Alors j'ai couru la racheter.  
> **marchand** (46,58 s) : Trop tard. Vendue. Un monsieur. Il a donné sa montre.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| court | 44,22 s | 2,30 s | elle court entre les étals qu'on replie |
| panier | 46,52 s | 1,75 s | « Trop tard. Vendue. » : le panier vide, l'étiquette rouge |
| monsieur | 48,28 s | 1,45 s | « Un monsieur. » : grand comme ça |
| montre | 49,72 s | 1,28 s | « sa montre. » : c'est celle de son père |

- **Son** : pas 1 à 44,4 s, pas 2 à 44,5 s, plie à 44,5 s, pas 1 à 44,7 s, pas 2 à 44,9 s, pas 1 à 45,0 s, etoffe à 45,0 s, pas 2 à 45,2 s, pas 1 à 45,4 s, plie à 45,4 s, pas 2 à 45,6 s, pas 1 à 45,7 s, pas 2 à 45,9 s, pas 1 à 46,1 s, pas 2 à 46,2 s, pas 1 à 46,4 s, pas 2 à 46,6 s, osier à 47,5 s, cuisine à 47,9 s, nuit à 47,9 s, etoffe à 48,4 s, etoffe à 49,5 s, tictac à 49,7 s.
- **Transition** : coupe franche.

## Scène 10 — Cling · 51,06 → 55,84 s (4,8 s) · 9 mots

> **margot** (51,06 s) : Je suis rentrée. Dans la cuisine, ça faisait… cling.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| rentre | 51,00 s | 1,14 s | elle rentre en courant ; tout au bout du couloir, la nuit à la fenêtre |
| filet | 52,14 s | 1,03 s | la porte de la cuisine : un filet de lumière |
| cling | 53,17 s | 2,61 s | une assiette sort en roulant, tourne sur sa tranche, se couche : cling |

- **Son** : pas 1 à 51,1 s, pas 2 à 51,3 s, pas 1 à 51,4 s, pas 2 à 51,6 s, pas 1 à 51,7 s, pas 2 à 51,9 s, pas 1 à 52,1 s, pas 1 à 52,3 s, pas 2 à 52,6 s, pas 1 à 52,8 s, grince à 52,8 s, roulette à 53,0 s, tourne à 53,6 s, cling à 54,8 s.
- **Transition** : coupe franche.

## Scène 11 — Sept assiettes · 55,84 → 60,97 s (5,1 s) · 11 mots

> **margot** (55,84 s) : Mon père. Assis par terre. Au milieu de sept assiettes cassées.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| ouvre | 55,78 s | 1,14 s | elle pousse la porte |
| effet | 56,92 s | 3,98 s | tout ralentit : son père par terre au milieu des tessons suspendus ; la huitième assiette monte et lui revient dans la main, entière |

- **Son** : grince à 55,8 s, cuisine à 55,9 s, nuit à 55,9 s, montee à 56,1 s, tesson 1 à 56,4 s, suspens à 57,1 s, tessons à 57,1 s, assiette à 57,1 s, rire 1 à 57,5 s, assiette à 59,2 s, attrape à 60,2 s, tesson 2 à 60,3 s, tesson 3 à 60,5 s.
- **Transition** : coupe franche.

## Scène 12 — Chez des gens · 60,97 → 64,74 s (3,8 s) · 11 mots

> **pere** (60,97 s) : Je voulais pas qu'elle parte chez des gens.  
> **pere** (63,06 s) : C'est la tienne.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| gens | 60,91 s | 2,10 s | « Je voulais pas qu'elle parte chez des gens. » : de face, un peu honteux |
| tienne | 63,00 s | 1,68 s | « C'est la tienne. » : il la tend à deux mains |

- **Son** : etoffe à 61,1 s, couic 1 à 62,0 s, etoffe à 63,1 s, couic 3 à 63,5 s, marche à 63,8 s, cuisine à 63,8 s.
- **Transition** : coupe franche.

## Scène 13 — Un pas · 64,74 → 70,22 s (5,5 s) · 10 mots

> **margot** (64,74 s) : Je l'ai reprise. J'ai fait un pas.  
> **margot** (68,18 s) : Il m'a rattrapée.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| reprise | 64,68 s | 1,30 s | elle la serre contre elle |
| pas | 65,97 s | 2,15 s | un seul pas : ses deux pieds s'emmêlent ; tout s'arrête presque |
| rattrape | 68,12 s | 2,04 s | la main arrive exactement là où elle a toujours été |

- **Son** : etoffe à 64,9 s, serre à 65,2 s, rire 2 à 65,6 s, pas 1 à 66,4 s, trebuche à 66,7 s, rattrape à 68,0 s, rire 1 à 68,9 s, rire 2 à 69,3 s.
- **Transition** : coupe franche.

## Scène 14 — La question · 70,22 → 73,24 s (3,0 s) · 8 mots

> **margot** (70,22 s) : Et toi, ton défaut, il manquerait à qui ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| question | 70,16 s | 4,07 s | le dimanche d'après, tous les trois ; elle trébuche, ils la soulèvent, et nous regardent |

- **Son** : pas 1 à 70,5 s, pas 2 à 70,8 s, patatras à 71,1 s, pas 1 à 71,1 s, pas 2 à 71,5 s, marche à 71,8 s, souleve à 71,8 s, rire 1 à 72,2 s, question à 72,4 s, applaudis à 72,7 s.
- **Transition** : coupe franche.

## Surcouches communes

SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous_titres.srt.

---

## Annexe — Storyboard — SUR CE MARCHÉ, ON VEND SES DÉFAUTS… ET QUELQU'UN A ACHETÉ LE MIEN 🧦

Durée totale : 74.2 s · 42 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — Trois pièces  (00:00.00 → 00:03.20)

> J'ai vendu mon pire défaut. Trois pièces.

### tire · 00:00.00 → 00:01.19 (1.2 s)

- **Texte prononcé** : J'ai vendu mon pire
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : J'AI · VENDU · MON · PIRE
- **Effets sonores et musique** : —

### pieces · 00:01.19 → 00:03.14 (2.0 s)

- **Texte prononcé** : défaut. Trois pièces.
- **Description** : trois pièces tombent dans la main de Margot ; la quatrième roule
- **Sous-titres affichés** : DÉFAUT · TROIS · PIÈCES

## Scène 2 — Deux pieds gauches  (00:03.20 → 00:07.95)

> Ma maladresse. Elle a deux pieds gauches. Et elle me suivait partout.

### coucou · 00:03.14 → 00:04.44 (1.3 s)

- **Texte prononcé** : Ma maladresse.
- **Description** : elle se relève dans le panier, l'étiquette au cou, et nous salue
- **Sous-titres affichés** : MA · MALADRESSE

### gauches · 00:04.44 → 00:05.92 (1.5 s)

- **Texte prononcé** : Elle a deux pieds gauches.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ELLE · A · DEUX · PIEDS · GAUCHES
- **Effets sonores et musique** : —

### suivait · 00:05.92 → 00:07.89 (2.0 s)

- **Texte prononcé** : Et elle me suivait partout.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · ELLE · ME · SUIVAIT · PARTOUT
- **Effets sonores et musique** : —

## Scène 3 — Le marché  (00:07.95 → 00:16.60)

> Le dimanche, dans mon village, les gens vendent leurs défauts. Une colère. Un retard. Une timidité, cachée derrière son étiquette.

### marche · 00:07.89 → 00:09.79 (1.9 s)

- **Texte prononcé** : Le dimanche, dans mon village,
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · DIMANCHE · DANS · MON · VILLAGE
- **Effets sonores et musique** : —

### etals · 00:09.79 → 00:11.39 (1.6 s)

- **Texte prononcé** : les gens vendent leurs défauts.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LES · GENS · VENDENT · LEURS · DÉFAUTS
- **Effets sonores et musique** : —

### colere · 00:11.39 → 00:12.46 (1.1 s)

- **Texte prononcé** : Une colère.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UNE · COLÈRE
- **Effets sonores et musique** : —

### retard · 00:12.46 → 00:13.45 (1.0 s)

- **Texte prononcé** : Un retard.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UN · RETARD
- **Effets sonores et musique** : —

### timidite · 00:13.45 → 00:16.54 (3.1 s)

- **Texte prononcé** : Une timidité, cachée derrière son étiquette.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UNE · TIMIDITÉ · CACHÉE · DERRIÈRE · SON · ÉTIQUETTE
- **Effets sonores et musique** : —

## Scène 4 — Le premier rang  (00:16.60 → 00:22.79)

> Moi, je renverse les verres. Je rate les marches. Sur la photo de classe, j'ai fait tomber tout le premier rang.

### verre · 00:16.54 → 00:18.37 (1.8 s)

- **Texte prononcé** : Moi, je renverse les verres.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MOI · JE · RENVERSE · LES · VERRES
- **Effets sonores et musique** : —

### marches · 00:18.37 → 00:19.59 (1.2 s)

- **Texte prononcé** : Je rate les marches.
- **Description** : une marche ratée ; la petite chose dévale l'escalier en boule
- **Sous-titres affichés** : JE · RATE · LES · MARCHES

### photo · 00:19.59 → 00:22.73 (3.1 s)

- **Texte prononcé** : Sur la photo de classe, j'ai fait tomber tout le premier rang.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SUR · LA · PHOTO · DE · CLASSE · J'AI · FAIT · TOMBER · TOUT · LE · PREMIER · RANG
- **Effets sonores et musique** : —

## Scène 5 — Pas reprise  (00:22.79 → 00:27.52)

> Vous êtes sûre ? Ni repris, ni échangé. Sûre.

### sure · 00:22.73 → 00:24.03 (1.3 s)

- **Texte prononcé** : Vous êtes sûre ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : VOUS · ÊTES · SÛRE ?
- **Effets sonores et musique** : —

### ni · 00:24.03 → 00:26.22 (2.2 s)

- **Texte prononcé** : Ni repris, ni échangé.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : NI · REPRIS · NI · ÉCHANGÉ
- **Effets sonores et musique** : —

### part · 00:26.22 → 00:27.46 (1.2 s)

- **Texte prononcé** : Sûre.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SÛRE
- **Effets sonores et musique** : —

## Scène 6 — Parfaite  (00:27.52 → 00:33.50)

> Le lendemain, j'étais parfaite. Zéro verre. Zéro tache. Zéro marche ratée.

### parfaite · 00:27.46 → 00:29.67 (2.2 s)

- **Texte prononcé** : Le lendemain, j'étais parfaite.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · LENDEMAIN · J'ÉTAIS · PARFAITE
- **Effets sonores et musique** : —

### zverre · 00:29.67 → 00:30.62 (1.0 s)

- **Texte prononcé** : Zéro verre.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ZÉRO · VERRE
- **Effets sonores et musique** : —

### ztache · 00:30.62 → 00:31.72 (1.1 s)

- **Texte prononcé** : Zéro tache.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ZÉRO · TACHE
- **Effets sonores et musique** : —

### zmarche · 00:31.72 → 00:33.44 (1.7 s)

- **Texte prononcé** : Zéro marche ratée.
- **Description** : zéro marche ratée
- **Sous-titres affichés** : ZÉRO · MARCHE · RATÉE

## Scène 7 — Sa main  (00:33.50 → 00:42.11)

> Mon père, lui, il a toujours gardé une main derrière moi. Au cas où. Ce soir-là… sa main, elle savait plus quoi faire.

### petite · 00:33.44 → 00:34.70 (1.3 s)

- **Texte prononcé** : Mon père, lui,
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MON · PÈRE · LUI
- **Effets sonores et musique** : —

### huit · 00:34.70 → 00:35.61 (0.9 s)

- **Texte prononcé** : il a toujours gardé
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · A · TOUJOURS · GARDÉ
- **Effets sonores et musique** : —

### douze · 00:35.61 → 00:36.79 (1.2 s)

- **Texte prononcé** : une main derrière moi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UNE · MAIN · DERRIÈRE · MOI
- **Effets sonores et musique** : —

### cas · 00:36.79 → 00:37.93 (1.1 s)

- **Texte prononcé** : Au cas où.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : AU · CAS · OÙ
- **Effets sonores et musique** : —

### soir · 00:37.93 → 00:39.23 (1.3 s)

- **Texte prononcé** : Ce soir-là…
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CE · SOIR-LÀ
- **Effets sonores et musique** : —

### poche · 00:39.23 → 00:42.05 (2.8 s)

- **Texte prononcé** : sa main, elle savait plus quoi faire.
- **Description** : il regarde sa main, et la range dans sa poche
- **Sous-titres affichés** : SA · MAIN · ELLE · SAVAIT · PLUS · QUOI · FAIRE

## Scène 8 — Plus personne  (00:42.11 → 00:44.28)

> Plus personne me rattrapait.

### personne · 00:42.05 → 00:44.22 (2.2 s)

- **Texte prononcé** : Plus personne me rattrapait.
- **Description** : le couloir, elle seule, toute droite, vue de loin
- **Sous-titres affichés** : PLUS · PERSONNE · ME · RATTRAPAIT

## Scène 9 — Vendue  (00:44.28 → 00:51.06)

> Alors j'ai couru la racheter. Trop tard. Vendue. Un monsieur. Il a donné sa montre.

### court · 00:44.22 → 00:46.52 (2.3 s)

- **Texte prononcé** : Alors j'ai couru la racheter.
- **Description** : elle court entre les étals qu'on replie
- **Sous-titres affichés** : ALORS · J'AI · COURU · LA · RACHETER

### panier · 00:46.52 → 00:48.28 (1.8 s)

- **Texte prononcé** : Trop tard. Vendue.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : TROP · TARD · VENDUE
- **Effets sonores et musique** : —

### monsieur · 00:48.28 → 00:49.72 (1.4 s)

- **Texte prononcé** : Un monsieur. Il a donné
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UN · MONSIEUR · IL · A · DONNÉ
- **Effets sonores et musique** : —

### montre · 00:49.72 → 00:51.00 (1.3 s)

- **Texte prononcé** : sa montre.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SA · MONTRE
- **Effets sonores et musique** : —

## Scène 10 — Cling  (00:51.06 → 00:55.84)

> Je suis rentrée. Dans la cuisine, ça faisait… cling.

### rentre · 00:51.00 → 00:52.14 (1.1 s)

- **Texte prononcé** : Je suis rentrée.
- **Description** : elle rentre en courant ; tout au bout du couloir, la nuit à la fenêtre
- **Sous-titres affichés** : JE · SUIS · RENTRÉE

### filet · 00:52.14 → 00:53.17 (1.0 s)

- **Texte prononcé** : Dans la cuisine,
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DANS · LA · CUISINE
- **Effets sonores et musique** : —

### cling · 00:53.17 → 00:55.78 (2.6 s)

- **Texte prononcé** : ça faisait… cling.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ÇA · FAISAIT · CLING
- **Effets sonores et musique** : —

## Scène 11 — Sept assiettes  (00:55.84 → 01:00.97)

> Mon père. Assis par terre. Au milieu de sept assiettes cassées.

### ouvre · 00:55.78 → 00:56.92 (1.1 s)

- **Texte prononcé** : Mon père.
- **Description** : elle pousse la porte
- **Sous-titres affichés** : MON · PÈRE

### effet · 00:56.92 → 01:00.91 (4.0 s)

- **Texte prononcé** : Assis par terre. Au milieu de sept assiettes cassées.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ASSIS · PAR · TERRE · AU · MILIEU · DE · SEPT · ASSIETTES · CASSÉES
- **Effets sonores et musique** : —

## Scène 12 — Chez des gens  (01:00.97 → 01:04.74)

> Je voulais pas qu'elle parte chez des gens. C'est la tienne.

### gens · 01:00.91 → 01:03.00 (2.1 s)

- **Texte prononcé** : Je voulais pas qu'elle parte chez des gens.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : JE · VOULAIS · PAS · QU'ELLE · PARTE · CHEZ · DES · GENS
- **Effets sonores et musique** : —

### tienne · 01:03.00 → 01:04.68 (1.7 s)

- **Texte prononcé** : C'est la tienne.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : C'EST · LA · TIENNE
- **Effets sonores et musique** : —

## Scène 13 — Un pas  (01:04.74 → 01:10.22)

> Je l'ai reprise. J'ai fait un pas. Il m'a rattrapée.

### reprise · 01:04.68 → 01:05.97 (1.3 s)

- **Texte prononcé** : Je l'ai reprise.
- **Description** : elle la serre contre elle
- **Sous-titres affichés** : JE · L'AI · REPRISE

### pas · 01:05.97 → 01:08.12 (2.2 s)

- **Texte prononcé** : J'ai fait un pas.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : J'AI · FAIT · UN · PAS
- **Effets sonores et musique** : —

### rattrape · 01:08.12 → 01:10.16 (2.0 s)

- **Texte prononcé** : Il m'a rattrapée.
- **Description** : la main arrive exactement là où elle a toujours été
- **Sous-titres affichés** : IL · M'A · RATTRAPÉE

## Scène 14 — La question  (01:10.22 → 01:13.24)

> Et toi, ton défaut, il manquerait à qui ?

### question · 01:10.16 → 01:14.24 (4.1 s)

- **Texte prononcé** : Et toi, ton défaut, il manquerait à qui ?
- **Description** : le dimanche d'après, tous les trois ; elle trébuche, ils la soulèvent, et nous regardent
- **Sous-titres affichés** : ET · TOI · TON · DÉFAUT · IL · MANQUERAIT · À · QUI ?

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et toi, ton défaut, il manquerait à qui ? »

# Découpage scène par scène — « Dans cette salle d'arcade, une partie coûte un SOUVENIR… j'ai payé avec le mauvais 🕹️ » (A)

- **Minutage** : vraies voix ElevenLabs (`minutage.json`), durée 75,86 s, 2 voix distincte(s) : come, nael.
- **Structure** : 13 scènes, 40 plans, 190 mots prononcés.
- **Histoire** : Côme (12 ans, narrateur) joue dans une salle d'arcade où une partie coûte un souvenir : on pose la main sur la vitre, la machine avale. Au début, des petits : un mardi, un contrôle de maths, le goût des brocolis. Il joue bien, il approche du record. L'écran demande « UN PLUS GROS ? » ; il appuie sur OUI. Record battu, lumières partout. À côté de lui, un garçon crie son nom. « On se connaît ? » Le garçon, Naël, regarde l'écran : dessus, deux petits dans une cabane. Il a compris avant lui. « C'est pas grave. Bouge pas. » Il s'assoit, pose sa main, joue très mal pendant une heure. Et tout revient à Côme : la cabane, les genoux écorchés, six ans, tous les jours, eux deux. « Naël ! » Naël se retourne, sourit poliment : « On se connaît ? » Pour lui rendre ses souvenirs, il a payé avec les siens. Alors Côme tend la main : « Salut. Moi, c'est Côme. T'aimes les cabanes ? » Aucune mise d'argent, aucun jeu existant ; oublier n'est jamais une maladie ici.
- **Son** : musique de marque originale, version mélancolique, sous les voix ; 74 bruitages synthétisés en local, placés 161 fois sur les gestes et les mots.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma », monde 3D en blocs 100 % procédural (Remotion + Three.js, son FFmpeg). Aucun logo, aucun élément d'un jeu existant.

## L'ouverture : trois idées pour les 3 premières secondes

| Idée | Image | Mouvement | Son | Bandeau |
|---|---|---|---|---|
| 1 (gardée) | une borne d'arcade aspire une petite boule de lumière qui sort de la main d'un garçon ; dedans, on voit une scène minuscule | la boule s'étire comme un chewing-gum, claque, file dans la fente ; le garçon se gratte la tête | aspiration à 0,0 s, claquement, jingle de borne | ELLE A MANGÉ QUOI ?! |
| 2 | un garçon saute de joie à côté d'un autre qui le regarde comme un inconnu | confettis de lumière, le sourire du premier tombe d'un coup | fanfare qui déraille | C'EST QUI, LUI ? |
| 3 | un écran d'arcade montre deux petits dans une cabane ; un pixel après l'autre, l'un des deux s'efface | les pixels tombent comme du sable dans la fente à souvenirs | pixels qui dégringolent | IL S'EFFACE |

**Pourquoi ce choix** : on voit un souvenir se faire avaler avant de savoir que c'en est un, et le garçon a déjà oublié ce que c'était : la question est posée des deux côtés de l'écran.

## Scène 1 — Lequel ? · 0,00 → 3,97 s (4,0 s) · 9 mots

> **come** (0,11 s) : J'ai payé avec un souvenir. Lequel ? Je sais plus.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| gomme | 0,00 s | 0,89 s | un bout d'anniversaire s'étire entre sa main et la borne comme un chewing-gum, claque, disparaît |
| mache | 0,89 s | 0,99 s | la borne mâche ; ses lampes montent et descendent |
| cherche | 1,88 s | 2,03 s | il se gratte la tête : quel souvenir ? il ne trouve pas |

- **Son** : salle à 0,0 s, borne à 0,0 s, etire à 0,0 s, claque à 0,5 s, gloup à 0,8 s, miam à 0,9 s, gratte à 2,2 s, coucou à 2,9 s, bof à 3,1 s, neon à 3,9 s.
- **Transition** : coupe franche.

## Scène 2 — La salle · 3,97 → 10,46 s (6,5 s) · 23 mots

> **come** (3,97 s) : En bas de chez moi, y'a une salle d'arcade. Elle prend pas les pièces. Tu poses ta main, et elle avale un souvenir.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| escalier | 3,91 s | 2,32 s | l'escalier qui descend, l'enseigne ; du jour en haut, des néons en bas |
| non | 6,23 s | 1,41 s | elle ne veut pas de pièces : la borne fait non, puis lui montre la vitre |
| trois | 7,64 s | 2,76 s | trois mains sur trois vitres, trois petites lumières qui partent |

- **Son** : marche 1 à 3,9 s, marche 2 à 4,2 s, marche 1 à 4,4 s, marche 2 à 4,7 s, marche 1 à 4,9 s, marche 2 à 5,1 s, marche 1 à 5,4 s, marche 2 à 5,6 s, marche 1 à 5,9 s, marche 2 à 6,1 s, nonnon à 6,3 s, neon à 7,3 s, paume à 7,9 s, salle à 8,0 s, paume à 8,3 s, paume à 8,6 s, boule 1 à 9,0 s, vol à 9,1 s, boule 2 à 9,2 s, vol à 9,2 s, boule 3 à 9,5 s, vol à 9,6 s, gloup à 10,1 s.
- **Transition** : coupe franche.

## Scène 3 — Des petits · 10,46 → 17,75 s (7,3 s) · 18 mots

> **come** (10,46 s) : Au début, j'en donnais des petits. Un mardi. Un contrôle de maths. Le goût des brocolis. Bon débarras.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| petits | 10,40 s | 2,21 s | au début : une petite boule pâle quitte sa main |
| mardi | 12,61 s | 0,91 s | un mardi : un parapluie, un arrêt de bus |
| maths | 13,52 s | 1,30 s | un contrôle de maths : quatre sur vingt |
| brocoli | 14,82 s | 1,52 s | le goût des brocolis |
| debarras | 16,34 s | 1,34 s | bon débarras : il lui dit au revoir, elle rote un peu de lumière |

- **Son** : boule 2 à 10,8 s, vol à 10,9 s, gloup à 11,9 s, pluie à 12,7 s, vol à 13,3 s, boule 3 à 13,4 s, papier à 13,6 s, vol à 14,5 s, boule 2 à 14,6 s, beurk à 14,9 s, salle à 16,0 s, borne à 16,0 s, vol à 16,0 s, boule 1 à 16,0 s, coucou à 16,4 s, gloup à 16,6 s, rot à 17,3 s.
- **Transition** : coupe franche.

## Scène 4 — Le record · 17,75 → 23,38 s (5,6 s) · 16 mots

> **come** (17,75 s) : Et je jouais bien. J'étais tout près du record. Alors l'écran a demandé : un plus gros ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| joue | 17,69 s | 1,22 s | le record est là, tout près ; à la borne d'à côté, un garçon joue |
| score | 18,91 s | 1,60 s | le score grimpe, plus que quelques points |
| demande | 20,51 s | 2,82 s | tout s'arrête ; elle se penche : « UN PLUS GROS ? » |

- **Son** : manette 1 à 17,7 s, manette 2 à 18,1 s, bip 3 à 18,2 s, bouton à 18,4 s, manette 2 à 18,7 s, bip 1 à 18,8 s, manette 1 à 19,1 s, bouton à 19,4 s, bip 2 à 19,4 s, manette 1 à 19,7 s, manette 2 à 20,0 s, bip 3 à 20,1 s, bouton à 20,4 s, fige à 20,6 s, penche à 20,9 s, demande à 22,2 s.
- **Transition** : coupe franche.

## Scène 5 — Oui · 23,38 → 25,29 s (1,9 s) · 4 mots

> **come** (23,38 s) : J'ai appuyé sur oui.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| doigt | 23,32 s | 0,76 s | le doigt hésite entre NON et OUI, et appuie |
| oui | 24,09 s | 1,14 s | une boule dorée, énorme, éclaire tout le plafond ; il ne la regarde pas, il regarde le score |

- **Son** : doigt à 23,5 s, oui à 23,9 s, salle à 23,9 s, borne à 23,9 s, geante à 24,0 s, gobe à 25,1 s.
- **Transition** : coupe franche.

## Scène 6 — Battu · 25,29 → 33,06 s (7,8 s) · 19 mots

> **come** (25,29 s) : Record battu ! Des lumières partout ! Et à côté de moi, un garçon a crié mon nom.  
> **come** (31,37 s) : On se connaît ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| battu | 25,23 s | 1,47 s | record battu : il saute |
| lumieres | 26,70 s | 1,47 s | des lumières partout, des confettis |
| crie | 28,17 s | 3,13 s | le garçon d'à côté accourt, lui prend l'épaule, crie son nom |
| inconnu | 31,31 s | 1,70 s | tout le son tombe : « On se connaît ? » |

- **Son** : victoire à 25,3 s, confettis à 25,5 s, saut à 25,9 s, reception à 26,5 s, neon à 26,8 s, rires à 27,0 s, confettis à 27,4 s, pas 1 à 28,2 s, pas 2 à 28,5 s, pas 1 à 28,7 s, pas 2 à 29,0 s, epaule à 29,6 s, rires à 30,0 s, pivote à 30,4 s, coupe à 31,2 s, salle à 31,9 s.
- **Transition** : coupe franche.

## Scène 7 — La cabane · 33,06 → 40,58 s (7,5 s) · 20 mots

> **come** (33,06 s) : Il a pas ri. Il a regardé l'écran. Dessus, y'avait deux petits, dans une cabane. Il a compris avant moi.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| pasri | 33,00 s | 1,37 s | le visage du garçon : le sourire tombe |
| regarde | 34,37 s | 1,14 s | il regarde l'écran : deux petits, un seau sur la tête, une cabane |
| pixels | 35,51 s | 3,05 s | pixel après pixel, la cabane file dans la fente |
| compris | 38,56 s | 1,96 s | il regarde Côme : il a compris avant lui |

- **Son** : bof à 33,4 s, souvenir à 34,1 s, pixels à 35,0 s, gloup à 38,4 s, pansement à 39,1 s, salle à 39,9 s, borne à 39,9 s.
- **Transition** : coupe franche.

## Scène 8 — Bouge pas · 40,58 → 48,20 s (7,6 s) · 21 mots

> **nael** (40,58 s) : C'est pas grave. Bouge pas.  
> **come** (42,58 s) : Il s'est assis. Il a posé sa main. Il a joué une heure. Il était nul.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| bouge | 40,52 s | 2,00 s | « C'est pas grave. Bouge pas. » |
| assis | 42,52 s | 2,51 s | il s'assoit devant la borne, remonte sa manche, pose la main |
| h1 | 45,04 s | 1,41 s | une heure, image 1 : une boule dorée de plus, un sourire de moins |
| h3 | 46,45 s | 1,70 s | une heure, image 3 : une boule dorée de plus, un sourire de moins |

- **Son** : epaule à 40,7 s, pas 1 à 42,6 s, pas 2 à 42,8 s, tabouret à 43,4 s, manche à 43,7 s, paume à 44,2 s, dore à 44,6 s, gloup à 45,0 s, horloge à 45,0 s, dore à 45,1 s, perdu 1 à 45,1 s, gloup à 45,5 s, horloge à 45,6 s, perdu 2 à 45,7 s, dore à 45,7 s, gloup à 46,3 s, horloge à 46,4 s, dore à 46,5 s, perdu 3 à 46,5 s, gloup à 46,8 s, horloge à 46,9 s, perdu 4 à 47,0 s, dore à 47,1 s, gloup à 47,6 s, montee à 47,8 s, salle à 47,9 s, salle à 47,9 s, borne à 47,9 s.
- **Transition** : coupe franche.

## Scène 9 — Tout revient · 48,20 → 57,10 s (8,9 s) · 20 mots

> **come** (48,20 s) : Et d'un coup, tout est revenu. La cabane. Les genoux écorchés. Six ans, tous les jours, lui et moi.  
> **come** (55,52 s) : Naël !  

| Plan | Début | Durée | Image |
|---|---|---|---|
| tousse | 48,14 s | 0,99 s | la borne cale, tousse… |
| effet | 49,13 s | 3,70 s | …et rend tout : des centaines de lucioles dorées tournent autour de lui, le plafond les double |
| poitrine | 52,83 s | 2,63 s | elles entrent dans sa poitrine, une par une |
| nael | 55,46 s | 1,58 s | « Naël ! » |

- **Son** : cale à 48,2 s, toux 1 à 48,5 s, toux 2 à 48,7 s, toux 3 à 49,0 s, jaillit à 49,1 s, lucioles à 49,6 s, poitrine à 52,9 s, vol à 53,0 s, vol à 54,8 s, saut à 55,5 s, pas 1 à 55,6 s, pas 2 à 55,8 s, salle à 55,9 s, pas 1 à 56,1 s.
- **Transition** : coupe franche.

## Scène 10 — Poliment · 57,10 → 62,62 s (5,5 s) · 10 mots

> **come** (57,10 s) : Il s'est retourné. Il a souri. Poliment.  
> **nael** (60,83 s) : On se connaît ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| retourne | 57,04 s | 3,73 s | il se retourne, il sourit : un gentil sourire d'inconnu ; derrière lui, l'écran s'éteint |
| connait | 60,77 s | 1,79 s | « On se connaît ? » |

- **Son** : pivote à 57,3 s, reception à 57,8 s, eteint à 59,6 s.
- **Transition** : coupe franche.

## Scène 11 — Les siens · 62,62 → 66,77 s (4,2 s) · 11 mots

> **come** (62,62 s) : Pour me rendre mes souvenirs, il avait payé avec les siens.  

| Plan | Début | Durée | Image |
|---|---|---|---|
| paye | 62,56 s | 1,68 s | on revoit sa main sur la vitre |
| sien | 64,24 s | 1,10 s | Côme regarde le pansement de l'autre… |
| pansements | 65,34 s | 1,37 s | …puis le sien : le même |

- **Son** : paume à 63,1 s, dore à 63,3 s, salle à 63,8 s, jardin à 63,8 s, pansement à 64,5 s, pansement à 65,3 s.
- **Transition** : coupe franche.

## Scène 12 — Salut · 66,77 → 71,84 s (5,1 s) · 12 mots

> **come** (66,77 s) : Alors j'ai tendu la main. Salut. Moi, c'est Côme. T'aimes les cabanes ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| tend | 66,71 s | 3,28 s | il s'essuie les yeux, il tend la main |
| cabanes | 69,99 s | 1,79 s | « T'aimes les cabanes ? » Sous la borne, une dernière petite boule s'allume |

- **Son** : renifle à 66,8 s, manche à 66,8 s, vol à 67,6 s, poignee à 69,5 s, roule à 70,2 s, allume à 70,5 s.
- **Transition** : coupe franche.

## Scène 13 — La question · 71,84 → 74,86 s (3,0 s) · 7 mots

> **come** (71,84 s) : Et toi, quel souvenir tu donnerais jamais ?  

| Plan | Début | Durée | Image |
|---|---|---|---|
| jardin | 71,78 s | 4,07 s | le jardin, soleil bas : eux deux, un seau sur la tête, une planche de travers |

- **Son** : jardin à 71,8 s, marteau 1 à 71,9 s, marteau 2 à 72,4 s, marteau 1 à 72,9 s, marteau 2 à 73,5 s, planche à 73,8 s, rires à 74,2 s, question à 74,2 s, allume à 74,9 s.
- **Transition** : coupe franche.

## Surcouches communes

SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous_titres.srt.

---

## Annexe — Storyboard — DANS CETTE SALLE D'ARCADE, UNE PARTIE COÛTE UN SOUVENIR… J'AI PAYÉ AVEC LE MAUVAIS 🕹️

Durée totale : 75.9 s · 40 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — Lequel ?  (00:00.00 → 00:03.97)

> J'ai payé avec un souvenir. Lequel ? Je sais plus.

### gomme · 00:00.00 → 00:00.89 (0.9 s)

- **Texte prononcé** : J'ai payé avec
- **Description** : un bout d'anniversaire s'étire entre sa main et la borne comme un chewing-gum, claque, disparaît
- **Sous-titres affichés** : J'AI · PAYÉ · AVEC

### mache · 00:00.89 → 00:01.88 (1.0 s)

- **Texte prononcé** : un souvenir.
- **Description** : la borne mâche ; ses lampes montent et descendent
- **Sous-titres affichés** : UN · SOUVENIR

### cherche · 00:01.88 → 00:03.91 (2.0 s)

- **Texte prononcé** : Lequel ? Je sais plus.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LEQUEL ? · JE · SAIS · PLUS
- **Effets sonores et musique** : —

## Scène 2 — La salle  (00:03.97 → 00:10.46)

> En bas de chez moi, y'a une salle d'arcade. Elle prend pas les pièces. Tu poses ta main, et elle avale un souvenir.

### escalier · 00:03.91 → 00:06.23 (2.3 s)

- **Texte prononcé** : En bas de chez moi, y'a une salle d'arcade.
- **Description** : l'escalier qui descend, l'enseigne ; du jour en haut, des néons en bas
- **Sous-titres affichés** : EN · BAS · DE · CHEZ · MOI · Y'A · UNE · SALLE · D'ARCADE

### non · 00:06.23 → 00:07.64 (1.4 s)

- **Texte prononcé** : Elle prend pas les pièces.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ELLE · PREND · PAS · LES · PIÈCES
- **Effets sonores et musique** : —

### trois · 00:07.64 → 00:10.40 (2.8 s)

- **Texte prononcé** : Tu poses ta main, et elle avale un souvenir.
- **Description** : trois mains sur trois vitres, trois petites lumières qui partent
- **Sous-titres affichés** : TU · POSES · TA · MAIN · ET · ELLE · AVALE · UN · SOUVENIR

## Scène 3 — Des petits  (00:10.46 → 00:17.75)

> Au début, j'en donnais des petits. Un mardi. Un contrôle de maths. Le goût des brocolis. Bon débarras.

### petits · 00:10.40 → 00:12.61 (2.2 s)

- **Texte prononcé** : Au début, j'en donnais des petits.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : AU · DÉBUT · J'EN · DONNAIS · DES · PETITS
- **Effets sonores et musique** : —

### mardi · 00:12.61 → 00:13.52 (0.9 s)

- **Texte prononcé** : Un mardi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UN · MARDI
- **Effets sonores et musique** : —

### maths · 00:13.52 → 00:14.82 (1.3 s)

- **Texte prononcé** : Un contrôle de maths.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UN · CONTRÔLE · DE · MATHS
- **Effets sonores et musique** : —

### brocoli · 00:14.82 → 00:16.34 (1.5 s)

- **Texte prononcé** : Le goût des brocolis.
- **Description** : le goût des brocolis
- **Sous-titres affichés** : LE · GOÛT · DES · BROCOLIS

### debarras · 00:16.34 → 00:17.69 (1.3 s)

- **Texte prononcé** : Bon débarras.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : BON · DÉBARRAS
- **Effets sonores et musique** : —

## Scène 4 — Le record  (00:17.75 → 00:23.38)

> Et je jouais bien. J'étais tout près du record. Alors l'écran a demandé : un plus gros ?

### joue · 00:17.69 → 00:18.91 (1.2 s)

- **Texte prononcé** : Et je jouais bien.
- **Description** : le record est là, tout près ; à la borne d'à côté, un garçon joue
- **Sous-titres affichés** : ET · JE · JOUAIS · BIEN

### score · 00:18.91 → 00:20.51 (1.6 s)

- **Texte prononcé** : J'étais tout près du record.
- **Description** : le score grimpe, plus que quelques points
- **Sous-titres affichés** : J'ÉTAIS · TOUT · PRÈS · DU · RECORD

### demande · 00:20.51 → 00:23.32 (2.8 s)

- **Texte prononcé** : Alors l'écran a demandé : un plus gros ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ALORS · L'ÉCRAN · A · DEMANDÉ · UN · PLUS · GROS ?
- **Effets sonores et musique** : —

## Scène 5 — Oui  (00:23.38 → 00:25.29)

> J'ai appuyé sur oui.

### doigt · 00:23.32 → 00:24.09 (0.8 s)

- **Texte prononcé** : J'ai appuyé
- **Description** : le doigt hésite entre NON et OUI, et appuie
- **Sous-titres affichés** : J'AI · APPUYÉ

### oui · 00:24.09 → 00:25.23 (1.1 s)

- **Texte prononcé** : sur oui.
- **Description** : une boule dorée, énorme, éclaire tout le plafond ; il ne la regarde pas, il regarde le score
- **Sous-titres affichés** : SUR · OUI

## Scène 6 — Battu  (00:25.29 → 00:33.06)

> Record battu ! Des lumières partout ! Et à côté de moi, un garçon a crié mon nom. On se connaît ?

### battu · 00:25.23 → 00:26.70 (1.5 s)

- **Texte prononcé** : Record battu !
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : RECORD · BATTU !
- **Effets sonores et musique** : —

### lumieres · 00:26.70 → 00:28.17 (1.5 s)

- **Texte prononcé** : Des lumières partout
- **Description** : des lumières partout, des confettis
- **Sous-titres affichés** : DES · LUMIÈRES · PARTOUT !

### crie · 00:28.17 → 00:31.31 (3.1 s)

- **Texte prononcé** : ! Et à côté de moi, un garçon a crié mon nom.
- **Description** : le garçon d'à côté accourt, lui prend l'épaule, crie son nom
- **Sous-titres affichés** : ET · À · CÔTÉ · DE · MOI · UN · GARÇON · A · CRIÉ · MON · NOM

### inconnu · 00:31.31 → 00:33.00 (1.7 s)

- **Texte prononcé** : On se connaît ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ON · SE · CONNAÎT ?
- **Effets sonores et musique** : —

## Scène 7 — La cabane  (00:33.06 → 00:40.58)

> Il a pas ri. Il a regardé l'écran. Dessus, y'avait deux petits, dans une cabane. Il a compris avant moi.

### pasri · 00:33.00 → 00:34.37 (1.4 s)

- **Texte prononcé** : Il a pas ri. Il a
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · A · PAS · RI · IL · A
- **Effets sonores et musique** : —

### regarde · 00:34.37 → 00:35.51 (1.1 s)

- **Texte prononcé** : regardé l'écran.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : REGARDÉ · L'ÉCRAN
- **Effets sonores et musique** : —

### pixels · 00:35.51 → 00:38.56 (3.0 s)

- **Texte prononcé** : Dessus, y'avait deux petits, dans une cabane.
- **Description** : pixel après pixel, la cabane file dans la fente
- **Sous-titres affichés** : DESSUS · Y'AVAIT · DEUX · PETITS · DANS · UNE · CABANE

### compris · 00:38.56 → 00:40.52 (2.0 s)

- **Texte prononcé** : Il a compris avant moi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · A · COMPRIS · AVANT · MOI
- **Effets sonores et musique** : —

## Scène 8 — Bouge pas  (00:40.58 → 00:48.20)

> C'est pas grave. Bouge pas. Il s'est assis. Il a posé sa main. Il a joué une heure. Il était nul.

### bouge · 00:40.52 → 00:42.52 (2.0 s)

- **Texte prononcé** : C'est pas grave. Bouge pas.
- **Description** : « C'est pas grave. Bouge pas. »
- **Sous-titres affichés** : C'EST · PAS · GRAVE · BOUGE · PAS

### assis · 00:42.52 → 00:45.04 (2.5 s)

- **Texte prononcé** : Il s'est assis. Il a posé sa main.
- **Description** : il s'assoit devant la borne, remonte sa manche, pose la main
- **Sous-titres affichés** : IL · S'EST · ASSIS · IL · A · POSÉ · SA · MAIN

### h1 · 00:45.04 → 00:46.45 (1.4 s)

- **Texte prononcé** : Il a joué une heure.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · A · JOUÉ · UNE · HEURE
- **Effets sonores et musique** : —

### h3 · 00:46.45 → 00:48.14 (1.7 s)

- **Texte prononcé** : Il était nul.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · ÉTAIT · NUL
- **Effets sonores et musique** : —

## Scène 9 — Tout revient  (00:48.20 → 00:57.10)

> Et d'un coup, tout est revenu. La cabane. Les genoux écorchés. Six ans, tous les jours, lui et moi. Naël !

### tousse · 00:48.14 → 00:49.13 (1.0 s)

- **Texte prononcé** : Et d'un coup,
- **Description** : la borne cale, tousse…
- **Sous-titres affichés** : ET · D'UN · COUP

### effet · 00:49.13 → 00:52.83 (3.7 s)

- **Texte prononcé** : tout est revenu. La cabane. Les genoux écorchés.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : TOUT · EST · REVENU · LA · CABANE · LES · GENOUX · ÉCORCHÉS
- **Effets sonores et musique** : —

### poitrine · 00:52.83 → 00:55.46 (2.6 s)

- **Texte prononcé** : Six ans, tous les jours, lui et moi.
- **Description** : elles entrent dans sa poitrine, une par une
- **Sous-titres affichés** : SIX · ANS · TOUS · LES · JOURS · LUI · ET · MOI

### nael · 00:55.46 → 00:57.04 (1.6 s)

- **Texte prononcé** : Naël !
- **Description** : « Naël ! »
- **Sous-titres affichés** : NAËL !

## Scène 10 — Poliment  (00:57.10 → 01:02.62)

> Il s'est retourné. Il a souri. Poliment. On se connaît ?

### retourne · 00:57.04 → 01:00.77 (3.7 s)

- **Texte prononcé** : Il s'est retourné. Il a souri. Poliment.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · S'EST · RETOURNÉ · IL · A · SOURI · POLIMENT
- **Effets sonores et musique** : —

### connait · 01:00.77 → 01:02.56 (1.8 s)

- **Texte prononcé** : On se connaît ?
- **Description** : « On se connaît ? »
- **Sous-titres affichés** : ON · SE · CONNAÎT ?

## Scène 11 — Les siens  (01:02.62 → 01:06.77)

> Pour me rendre mes souvenirs, il avait payé avec les siens.

### paye · 01:02.56 → 01:04.24 (1.7 s)

- **Texte prononcé** : Pour me rendre mes souvenirs,
- **Description** : on revoit sa main sur la vitre
- **Sous-titres affichés** : POUR · ME · RENDRE · MES · SOUVENIRS

### sien · 01:04.24 → 01:05.34 (1.1 s)

- **Texte prononcé** : il avait payé avec les
- **Description** : Côme regarde le pansement de l'autre…
- **Sous-titres affichés** : IL · AVAIT · PAYÉ · AVEC · LES

### pansements · 01:05.34 → 01:06.71 (1.4 s)

- **Texte prononcé** : siens.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SIENS
- **Effets sonores et musique** : —

## Scène 12 — Salut  (01:06.77 → 01:11.84)

> Alors j'ai tendu la main. Salut. Moi, c'est Côme. T'aimes les cabanes ?

### tend · 01:06.71 → 01:09.99 (3.3 s)

- **Texte prononcé** : Alors j'ai tendu la main. Salut. Moi, c'est Côme.
- **Description** : il s'essuie les yeux, il tend la main
- **Sous-titres affichés** : ALORS · J'AI · TENDU · LA · MAIN · SALUT · MOI · C'EST · CÔME

### cabanes · 01:09.99 → 01:11.78 (1.8 s)

- **Texte prononcé** : T'aimes les cabanes ?
- **Description** : « T'aimes les cabanes ? » Sous la borne, une dernière petite boule s'allume
- **Sous-titres affichés** : T'AIMES · LES · CABANES ?

## Scène 13 — La question  (01:11.84 → 01:14.86)

> Et toi, quel souvenir tu donnerais jamais ?

### jardin · 01:11.78 → 01:15.86 (4.1 s)

- **Texte prononcé** : Et toi, quel souvenir tu donnerais jamais ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · TOI · QUEL · SOUVENIR · TU · DONNERAIS · JAMAIS ?
- **Effets sonores et musique** : —

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et toi, quel souvenir tu donnerais jamais ? »

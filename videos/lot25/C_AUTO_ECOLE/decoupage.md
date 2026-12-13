# Découpage scène par scène — « L'auto-école de l'enfer » (C)

Minutage : la vraie voix (`minutage.json`). Durée totale : 87,0 s. 8 scènes, 49 plans, 218 mots de dialogue, 32 répliques.
Rendu : 1080×1920 à 30 i/s, monde 3D en blocs (Three.js dans Remotion), sans aucun logo, aucune marque réelle ni élément de jeu existant (ni HUD, ni minimap).

**Décor commun.** Une petite ville en blocs, ciel bleu et nuages, immeubles aux façades pastel, arbres cubiques et lampadaires. Cinq lieux :
- la rue de l'auto-école : façade crème, grand bandeau orange « AUTO-ÉCOLE DU ROND-POINT — réussite garantie* », vitrine avec le TABLEAU D'HONNEUR ;
- le parking du « MAGASIN » : places tracées, panneau P, cônes, poubelles colorées ;
- une rue commerçante où sont garées une voiture rouge et une voiture bleue ;
- le rond-point : îlot fleuri à bordure rouge et blanche, radar sur poteau au centre, la mamie sur son banc ;
- une grande avenue (ligne jaune, piste de cônes) qui mène au « CENTRE D'EXAMEN » (bâtiment blanc, enseigne bleue).

La voiture-école est blanche à bandes orange, avec un panneau de toit bleu « AUTO-ÉCOLE », le lettrage « AUTO-ÉCOLE DU ROND-POINT » sur le flanc et une plaque inventée « AE-123-RP ». Elle roule vraiment : roues qui tournent, caisse qui penche et rebondit, clignotant orange, feux stop rouges avec halo. Les autres voitures portent des plaques inventées « XY-…-ZZ ».

**Personnages.**
- Moniteur : polo orange, badge, lunettes de soleil, moustache, planchette. Il est assis à la place passager.
- Candidat : casquette rouge, t-shirt jaune, barbe. Il est au volant.
- La mamie : gilet violet, cheveux blancs, lunettes.

**Voix (ElevenLabs), une par personnage :**
- moniteur : voix `OKpKhTrwN6S16IfQTHzZ`, vitesse 1,1, stabilité 0,5, style 0,5, hauteur 0,95 ;
- candidat : voix `3Tp5mYhT9wrfnry9pzvV`, vitesse 1,1, stabilité 0,4, style 0,5.

**Son commun.**
- Musique originale « Numbers » (stems synthétisés du dépôt), très discrète, au niveau 0,2 et baissée sous les voix (ducking 0,65) :
  - « ticks » de batterie et basse en continu ;
  - arpège lent, remplacé par l'arpège rapide pendant le rond-point et le cône ;
  - coussin (pad) et ambiance de ville en boucle en continu, jamais coupés : il n'y a jamais de silence total.
- Deux silences comiques coupent seulement les ticks, la basse et les arpèges :
  - de 15,75 à 16,26 s, avant « J'ai bien fait ? » ;
  - de 63,4 à 65,4 s, pendant « Conduire… conduire… ».
- Bruitages synthétisés (`video/public/sfx/autoecole/`, sans aucune voix), calés sur les mots et les événements de l'histoire. Les sons forts sont plafonnés : alarme 0,3 ; sirène 0,32 ; crissement et fanfare 0,34 ; choc, poubelles et frein à main 0,42 ; tampon 0,46.

**Habillage 2D.**
- Pastille de lieu en haut à gauche pendant toute la vidéo : « AUTO-ÉCOLE DU ROND-POINT », avec « réussite garantie* » en dessous.
- Bandeau d'accroche de 0 à environ 10,2 s : « L'AUTO-ÉCOLE DE L'ENFER » sur fond rouge, puis « 90 % DES ÉLÈVES ÉLIMINÉS » avec ÉLIMINÉS en rouge. Il s'efface sur « Démarrez ».
- Pastille-calendrier « FAUTE n » en haut à droite. Elle arrive sur le « C'est » de chaque « C'est exactement… » :
  - FAUTE 1 à 17,2 s ;
  - FAUTE 2 à 24,6 s ;
  - FAUTE 3 à 40,9 s ;
  - FAUTE 4 à 54,7 s ;
  - FAUTE 5 à 80,8 s.
- Confettis pendant 2,5 s sur « recalé » (75,8 s).

**Sous-titres.** Par groupes de mots, gros, en majuscules, avec un contour noir. Les mots-clés sont en rouge (ÉLIMINÉ, RECALÉS, EXACTEMENT, STOP !, RECALÉ ?!). Ils sont placés à y = 1344, soit 70 % de la hauteur, sous les visages. Les visages restent hors de la pastille, du calendrier FAUTE, du bandeau d'accroche et des sous-titres.

**Plan fétiche (5 fois, toujours identique).** Plan moyen sur le moniteur, par la vitre passager. Il baisse ses lunettes de soleil sur « C'est exactement ce qu'il ne fallait pas faire », avec un léger zoom avant sur « exactement ». Il revient aux scènes 2, 3, 4, 6 et 8.

**Gros plans et inserts.** 6 sur 49 plans, soit moins d'1 sur 6 :
- l'insert du tableau d'honneur ;
- le gros plan du candidat qui ferme les yeux ;
- l'insert du clignotant ;
- l'insert de la boîte à gants ;
- l'insert du tampon ;
- le gros plan final du candidat.

---

## Scène 1 — L'accroche · 0,00 → 10,00 s (10,0 s) · 23 mots
- **Répliques** :
  - moniteur : « Bienvenue. Je suis le meilleur moniteur de France. J'ai éliminé quatre-vingt-dix pour cent de mes élèves. »
  - candidat : « Éliminé… comment ça, éliminé ? »
  - moniteur : « Recalés. Pour l'instant. »
- **Personnages** : le moniteur et le candidat.
- **Décor** : la rue de l'auto-école, avec la façade, le bandeau orange, la vitrine et la voiture garée devant.
- **Action** :
  - le candidat arrive à pied le long de la voiture ;
  - le moniteur, déjà installé, sourit à travers le pare-brise ;
  - le TABLEAU D'HONNEUR : 12 photos d'élèves barrées d'une croix rouge, plus une case « ? » ;
  - le candidat, au volant, écarquille les yeux ;
  - « Recalés » : le moniteur, satisfait, à côté du candidat inquiet.
- **Caméra** :
  - plan large fixe sur la façade ;
  - plan moyen de face, à travers le pare-brise ;
  - INSERT sur le tableau d'honneur, avec une lente avancée ;
  - plan moyen du candidat de trois quarts avant, côté conducteur ;
  - plan moyen des deux à travers le pare-brise.
- **Effets visuels** : bandeau d'accroche ; « ÉLIMINÉ » et « RECALÉS » en rouge dans les sous-titres.
- **Transitions** : coupes franches calées sur les mots (5 plans).
- **Son** :
  - pas du candidat ;
  - deux portières (2,6 s et 3,7 s) ;
  - « boing » sur « éliminé » (5,4 s) ;
  - entrée des ticks, de la basse et de l'arpège lent de « Numbers », sur le coussin et l'ambiance de ville.

## Scène 2 — Les yeux fermés · 10,00 → 19,53 s (9,5 s) · 24 mots
- **Répliques** :
  - moniteur : « Démarrez. Les yeux fermés. »
  - candidat : « Les yeux fermés ?! »
  - moniteur : « Un vrai pilote sent la route. »
  - candidat : « J'ai bien fait ? »
  - moniteur : « C'est exactement ce qu'il ne fallait pas faire. »
- **Personnages** : le moniteur et le candidat.
- **Décor** : le parking du MAGASIN : places tracées, panneau P, cônes, poubelles colorées, une voiture bleue et une camionnette garées.
- **Action** :
  - la voiture au départ ;
  - le candidat, les yeux ronds, puis les yeux fermés ;
  - la voiture zigzague, fauche les poubelles, qui volent (15,1 s), et roule sur une peau de banane ;
  - arrêt net (15,65 s) : la peau de banane est collée sur le pare-brise ;
  - FÉTICHE 1.
- **Caméra** :
  - plan large de trois quarts sur la voiture au départ ;
  - GROS PLAN du candidat à travers le pare-brise ;
  - plan large qui accompagne les zigzags ;
  - plan moyen de face sur la voiture arrêtée ;
  - fétiche.
  - En tout, 5 plans dont 1 gros plan.
- **Effets visuels** : le bandeau d'accroche s'efface ; la caisse penche dans les virages ; FAUTE 1 (17,2 s).
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - démarreur, puis moteur (14,0 s) ;
  - crissement ;
  - fracas de poubelles (15,1 s) ;
  - « boing » sur la banane ;
  - crissement d'arrêt ;
  - premier silence comique (ticks, basse et arpège coupés de 15,75 à 16,26 s ; le coussin et la ville restent) avant « J'ai bien fait ? ».

## Scène 3 — Le créneau · 19,53 → 29,93 s (10,4 s) · 27 mots
- **Répliques** :
  - moniteur : « Créneau. Entre la rouge et la bleue. »
  - candidat : « Là… c'était bien ? »
  - moniteur : « C'est exactement ce qu'il ne fallait pas faire. »
  - moniteur : « C'est la faute du rétroviseur. Toi, tu es puni. »
- **Personnages** : le moniteur et le candidat.
- **Décor** : la rue commerçante aux façades rose, mauve et vert, avec la voiture rouge et la voiture bleue garées.
- **Action** :
  - la voiture arrive et s'arrête à hauteur de la place ;
  - marche arrière (22,15 s), puis tête-à-queue à 360° (22,6 → 23,8 s) : elle tamponne la bleue (22,9 s) puis la rouge (23,3 s) ;
  - elle finit de travers entre les deux ;
  - FÉTICHE 2 ;
  - le moniteur gronde le rétroviseur, le doigt pointé, puis le retourne : « Toi, tu es puni. »
- **Caméra** :
  - plan large depuis le trottoir ;
  - plongée verticale sur le tête-à-queue ;
  - plan large bas, de trois quarts avant ;
  - fétiche ;
  - deux plans moyens côté passager, depuis l'extérieur.
  - En tout, 6 plans.
- **Effets visuels** : la caisse tourne et rebondit ; FAUTE 2 (24,6 s).
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - moteur ;
  - « ding » du clignotant toutes les 0,625 s jusqu'à 22,0 s ;
  - crissement du tête-à-queue ;
  - deux chocs (22,9 s et 23,3 s) ;
  - alarmes des deux voitures (plafonnées à 0,3) ;
  - « boing » et calage du moteur en fin de tête-à-queue ;
  - « ploc » du rétroviseur retourné (29,7 s).

## Scène 4 — L'itinéraire · 29,93 → 43,31 s (13,4 s) · 36 mots
- **Répliques** :
  - moniteur : « À droite. Encore à droite. Encore à droite. »
  - candidat : « On tourne en rond depuis dix minutes ! »
  - moniteur : « Itinéraire stratégique. On donne le tournis aux radars. »
  - candidat : « Et là, j'ai bien fait ? »
  - moniteur : « C'est exactement ce qu'il ne fallait pas faire. »
- **Personnages** : le moniteur, le candidat et la mamie sur son banc.
- **Décor** : le rond-point, avec l'îlot fleuri, le radar au centre, le banc et le lampadaire.
- **Action** :
  - la voiture tourne en rond, un tour toutes les 1,85 s ;
  - la mamie salue ;
  - le candidat s'énerve, de plus en plus rouge ;
  - la mamie tricote ;
  - le radar : ses yeux ronds deviennent des spirales ;
  - la mamie lève sa pancarte « 6 TOURS » ;
  - FÉTICHE 3.
- **Caméra** :
  - vue aérienne du rond-point ;
  - plan moyen de la mamie depuis l'îlot, en légère plongée : le toit de la voiture passe au premier plan au début du plan ;
  - plan moyen de face sur la voiture, qui tourne avec elle ;
  - plan moyen de la mamie qui tricote, avec le même passage du toit au début ;
  - plan moyen sur le radar ;
  - plan moyen de la mamie à la pancarte ;
  - fétiche.
  - En tout, 7 plans.
- **Effets visuels** : yeux du radar animés (ronds, puis spirales) ; FAUTE 3 (40,9 s).
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - l'arpège rapide de « Numbers » remplace l'arpège lent ;
  - « whoosh » à chaque passage de la voiture ;
  - « bzz » du radar toutes les 2,2 s ;
  - « boing » sur « tournis » (38,4 s).

## Scène 5 — Le cône · 43,31 → 50,63 s (7,3 s) · 18 mots
- **Répliques** :
  - moniteur : « Slalom ! Plus vite ! Plus vite ! »
  - candidat : « Il y a un cône sur le toit. »
  - moniteur : « Parfait. Maintenant, on est prioritaires. »
- **Personnages** : le moniteur et le candidat ; des conducteurs dans les autres voitures.
- **Décor** : la grande avenue, avec les immeubles colorés, les arbres, la ligne jaune et la piste de cônes.
- **Action** :
  - slalom trop rapide entre les cônes ;
  - la voiture percute un cône (45,1 s), qui s'envole en tournoyant et atterrit debout sur le toit (45,9 s), à côté du panneau AUTO-ÉCOLE ;
  - « on est prioritaires » : les autres voitures (une grise, une verte au conducteur ébahi) s'écartent.
- **Caméra** :
  - plan large en plongée sur le slalom ;
  - plan large depuis le trottoir, qui suit le cône jusqu'au toit ;
  - plan moyen du toit avec les deux occupants ;
  - plan large de l'avenue.
  - En tout, 4 plans.
- **Effets visuels** : le cône tournoie en vol ; la caisse penche dans le slalom.
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - moteur ;
  - « whoosh » avant l'impact ;
  - crissement ;
  - « boing » à l'impact (45,1 s) ;
  - « ploc » sur le toit (45,9 s) ;
  - sirène et crissement sur « Maintenant » (49,2 s).

## Scène 6 — Le craquage · 50,63 → 63,84 s (13,2 s) · 31 mots
- **Répliques** :
  - candidat : « Clignotant, rétro, frein. Sérieux, j'ai bien fait ? »
  - moniteur : « C'est exactement ce qu'il ne fallait pas faire. »
  - candidat : « Mais pourquoi ?! »
  - moniteur : « Parce que moi, je ne l'aurais jamais fait. »
  - candidat : « Stop ! Vous savez seulement conduire, vous ?! »
- **Personnages** : le moniteur et le candidat.
- **Décor** : l'avenue, puis l'arrivée devant le CENTRE D'EXAMEN.
- **Action** :
  - le clignotant orange clignote ;
  - coup d'œil au rétroviseur ;
  - freinage : les feux stop s'allument en rouge ;
  - FÉTICHE 4 ;
  - le candidat, rouge, les bras levés ;
  - le moniteur, sûr de lui ;
  - « Stop ! » : le candidat tire le frein à main (60,6 s), la voiture pile net et pivote ;
  - la planchette du moniteur s'envole (60,7 s) et retombe sur le capot (62,0 s).
- **Caméra** :
  - INSERT sur le clignotant, côté conducteur ;
  - plan moyen sur le candidat, côté conducteur ;
  - plan moyen arrière sur les feux stop ;
  - plan moyen de face ;
  - fétiche ;
  - plan moyen sur le candidat ;
  - plan moyen de face sur le moniteur ;
  - plan large de la voiture qui pile devant le centre d'examen ;
  - plan moyen de face, plus large, avec la planchette sur le capot.
  - En tout, 9 plans dont 1 insert.
- **Effets visuels** : clignotant lumineux ; feux stop avec halo rouge ; « STOP ! » géant en rouge ; FAUTE 4 (54,7 s).
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - « ding » du clignotant de 50,8 à 53,3 s ;
  - léger crissement au freinage ;
  - moteur ;
  - frein à main (60,55 s), puis long crissement ;
  - papiers de la planchette (60,7 s) ;
  - « ploc » sur le capot (62,0 s).

## Scène 7 — L'aveu · 63,84 → 73,89 s (10,1 s) · 21 mots
- **Répliques** :
  - moniteur : « Conduire… conduire… Disons que je m'entraîne. »
  - candidat : « Vous vous entraînez ?! »
  - moniteur : « Cette voiture, c'est pour réviser. Je repasse le permis jeudi. Quatorzième fois. »
- **Personnages** : le moniteur, le candidat et un passant devant le centre d'examen.
- **Décor** : devant le CENTRE D'EXAMEN, avec le bâtiment blanc et la grande enseigne bleue.
- **Action** :
  - le moniteur transpire, le regard fuyant ;
  - la voiture est de travers devant le centre, le cône sur le toit ;
  - le candidat reste bouche bée ;
  - le moniteur se penche et ouvre la boîte à gants (70,2 s). Dedans :
    - la pile de feuilles « RECALÉ » ;
    - le livre « CODE DE LA ROUTE — RÉVISIONS » ;
    - le calendrier « JEUDI : PERMIS (14e essai) » ;
  - les deux à travers le pare-brise.
- **Caméra** :
  - plan moyen de face ;
  - plan large de la voiture et du centre d'examen ;
  - plan moyen sur le candidat, côté conducteur ;
  - plan moyen de trois quarts avant, côté passager ;
  - INSERT sur la boîte à gants ;
  - plan moyen de face.
  - En tout, 6 plans dont 1 insert.
- **Effets visuels** : goutte de sueur du moniteur ; textes lisibles du livre et du calendrier.
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - second silence comique (ticks, basse et arpège coupés de 63,4 à 65,4 s ; le coussin et la ville restent) ;
  - papiers à l'ouverture de la boîte à gants (70,2 s) ;
  - « boing » sur « Quatorzième » (73,2 s).

## Scène 8 — Recalé · 73,89 → 86,98 s (13,1 s) · 38 mots
- **Répliques** :
  - moniteur : « Par contre, vous, vous êtes recalé. »
  - candidat : « Recalé ?! Mais pourquoi ?! »
  - moniteur : « Vous êtes monté avec quelqu'un qui n'a pas le permis. C'est exactement ce qu'il ne fallait pas faire. »
  - candidat : « Et toi, tu serais resté combien de temps dans cette voiture ? »
- **Personnages** : le moniteur et le candidat.
- **Décor** : la voiture arrêtée devant le CENTRE D'EXAMEN.
- **Action** :
  - la feuille d'examen est posée sur le tableau de bord ;
  - TCHAC (75,9 s) : le tampon s'abat sur la feuille « ÉPREUVE PRATIQUE » et laisse « RECALÉ » en rouge, avec des confettis ;
  - le candidat, furieux ;
  - le moniteur fait la leçon ;
  - FÉTICHE 5 ;
  - le candidat nous regarde ;
  - final : le moniteur, sorti de la voiture, se tient devant le capot, l'air fier. La voiture est de travers, le cône sur le toit, et le centre d'examen derrière.
- **Caméra** :
  - plan moyen à travers le pare-brise ;
  - INSERT sur le tampon ;
  - plan moyen sur le candidat ;
  - plan moyen des deux ;
  - fétiche ;
  - GROS PLAN du candidat face caméra ;
  - plan large final avec un lent recul.
  - En tout, 7 plans dont 1 insert et 1 gros plan.
- **Effets visuels** : confettis pendant 2,5 s ; « RECALÉ ?! » et « EXACTEMENT » en rouge ; FAUTE 5 (80,8 s) ; la dernière réplique s'affiche en entier sur le plan final.
- **Transitions** : coupes franches sur la parole ; le plan final tient jusqu'à la fin.
- **Son** :
  - coup de tampon (75,85 s) ;
  - petite fanfare (76,0 s) ;
  - portière quand le moniteur sort (84,2 s) ;
  - la musique et l'ambiance s'éteignent en douceur à la toute fin.

## Surcouches communes

SOUS-TITRES : incrustés, énormes, 1 à 3 mots à la fois, jaunes à contour noir épais, calés mot à mot sur la voix ; mots-clés en rouge (« EXACTEMENT », « RECALÉ »…) et mots géants ; centrés à 70 % de la hauteur, les 20 % du bas restent libres pour l'interface TikTok / Shorts. HABILLAGE : bandeau d'accroche, pastille de lieu, autocollants « FAUTE 1 → 5 ». Fichier séparé : sous-titres.srt.

---

## Annexe — Storyboard — L'AUTO-ÉCOLE DE L'ENFER

Durée totale : 87.0 s · 49 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — L'accroche  (00:00.00 → 00:10.06)

> Bienvenue. Je suis le meilleur moniteur de France. J'ai éliminé quatre-vingt-dix pour cent de mes élèves. Éliminé… comment ça, éliminé ? Recalés. Pour l'instant.

### s0p1 · 00:00.00 → 00:01.87 (1.9 s)

- **Texte prononcé** : Bienvenue. Je suis le meilleur
- **Description** : « Bienvenue. » La façade orange, l'enseigne, la voiture garée ; le candidat arrive à pied
- **Sous-titres affichés** : BIENVENUE · JE · SUIS · LE · MEILLEUR

### s0p2 · 00:01.87 → 00:03.11 (1.2 s)

- **Texte prononcé** : moniteur de France.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MONITEUR · DE · FRANCE
- **Effets sonores et musique** : —

### s0p3 · 00:03.11 → 00:05.25 (2.1 s)

- **Texte prononcé** : J'ai éliminé quatre-vingt-dix pour cent de mes élèves.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : J'AI · ÉLIMINÉ · QUATRE-VINGT-DIX · POUR · CENT · DE · MES · ÉLÈVES
- **Effets sonores et musique** : —

### s0p4 · 00:05.25 → 00:08.17 (2.9 s)

- **Texte prononcé** : Éliminé… comment ça, éliminé ?
- **Description** : « Éliminé… comment ça, éliminé ? » Le candidat au volant, côté rue, inquiet
- **Sous-titres affichés** : ÉLIMINÉ · COMMENT · ÇA · ÉLIMINÉ ?

### s0p5 · 00:08.17 → 00:10.00 (1.8 s)

- **Texte prononcé** : Recalés. Pour l'instant.
- **Description** : « Recalés. Pour l'instant. » Les deux à travers le pare-brise
- **Sous-titres affichés** : RECALÉS · POUR · L'INSTANT

## Scène 2 — Les yeux fermés  (00:10.06 → 00:19.59)

> Démarrez. Les yeux fermés. Les yeux fermés ?! Un vrai pilote sent la route. J'ai bien fait ? C'est exactement ce qu'il ne fallait pas faire.

### s1p1 · 00:10.00 → 00:12.12 (2.1 s)

- **Texte prononcé** : Démarrez. Les yeux fermés.
- **Description** : « Démarrez. Les yeux fermés. » Le parking, la voiture au départ, les poubelles alignées plus loin
- **Sous-titres affichés** : DÉMARREZ · LES · YEUX · FERMÉS

### s1p2 · 00:12.12 → 00:14.52 (2.4 s)

- **Texte prononcé** : Les yeux fermés ?! Un vrai pilote
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LES · YEUX · FERMÉS ?! · UN · VRAI · PILOTE
- **Effets sonores et musique** : —

### s1p3 · 00:14.52 → 00:16.12 (1.6 s)

- **Texte prononcé** : sent la route.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SENT · LA · ROUTE
- **Effets sonores et musique** : —

### s1p4 · 00:16.12 → 00:17.12 (1.0 s)

- **Texte prononcé** : J'ai bien fait ?
- **Description** : « J'ai bien fait ? » La voiture arrêtée, la peau de banane sur le pare-brise
- **Sous-titres affichés** : J'AI · BIEN · FAIT ?

### s1p5 · 00:17.12 → 00:19.53 (2.4 s)

- **Texte prononcé** : C'est exactement ce qu'il ne fallait pas faire.
- **Description** : « C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 1
- **Sous-titres affichés** : C'EST · EXACTEMENT · CE · QU'IL · NE · FALLAIT · PAS · FAIRE

## Scène 3 — Le créneau  (00:19.59 → 00:29.99)

> Créneau. Entre la rouge et la bleue. Là… c'était bien ? C'est exactement ce qu'il ne fallait pas faire. C'est la faute du rétroviseur. Toi, tu es puni.

### s2p1 · 00:19.53 → 00:21.69 (2.2 s)

- **Texte prononcé** : Créneau. Entre la rouge et la
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CRÉNEAU · ENTRE · LA · ROUGE · ET · LA
- **Effets sonores et musique** : —

### s2p2 · 00:21.69 → 00:23.66 (2.0 s)

- **Texte prononcé** : bleue. Là…
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : BLEUE · LÀ
- **Effets sonores et musique** : —

### s2p3 · 00:23.66 → 00:24.50 (0.8 s)

- **Texte prononcé** : c'était bien ?
- **Description** : « …c'était bien ? » La voiture de travers, deux roues sur le trottoir, alarmes
- **Sous-titres affichés** : C'ÉTAIT · BIEN ?

### s2p4 · 00:24.50 → 00:27.00 (2.5 s)

- **Texte prononcé** : C'est exactement ce qu'il ne fallait pas faire.
- **Description** : « C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 2
- **Sous-titres affichés** : C'EST · EXACTEMENT · CE · QU'IL · NE · FALLAIT · PAS · FAIRE

### s2p5 · 00:27.00 → 00:28.60 (1.6 s)

- **Texte prononcé** : C'est la faute du rétroviseur.
- **Description** : « C'est la faute du rétroviseur. » Le moniteur gronde le rétroviseur, doigt pointé
- **Sous-titres affichés** : C'EST · LA · FAUTE · DU · RÉTROVISEUR

### s2p6 · 00:28.60 → 00:29.93 (1.3 s)

- **Texte prononcé** : Toi, tu es puni.
- **Description** : « Toi, tu es puni. » Il retourne le rétroviseur contre la portière
- **Sous-titres affichés** : TOI · TU · ES · PUNI

## Scène 4 — L'itinéraire  (00:29.99 → 00:43.37)

> À droite. Encore à droite. Encore à droite. On tourne en rond depuis dix minutes ! Itinéraire stratégique. On donne le tournis aux radars. Et là, j'ai bien fait ? C'est exactement ce qu'il ne fallait pas faire.

### s3p1 · 00:29.93 → 00:32.33 (2.4 s)

- **Texte prononcé** : À droite. Encore à droite.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : À · DROITE · ENCORE · À · DROITE
- **Effets sonores et musique** : —

### s3p2 · 00:32.33 → 00:33.38 (1.1 s)

- **Texte prononcé** : Encore à droite.
- **Description** : « Encore à droite. » La mamie sur son banc salue la voiture qui passe
- **Sous-titres affichés** : ENCORE · À · DROITE

### s3p3 · 00:33.38 → 00:35.90 (2.5 s)

- **Texte prononcé** : On tourne en rond depuis dix minutes !
- **Description** : « On tourne en rond depuis dix minutes ! » Le candidat, de plus en plus énervé, caméra qui tourne avec la voiture
- **Sous-titres affichés** : ON · TOURNE · EN · ROND · DEPUIS · DIX · MINUTES !

### s3p4 · 00:35.90 → 00:37.66 (1.8 s)

- **Texte prononcé** : Itinéraire stratégique.
- **Description** : « Itinéraire stratégique. » Deux tours plus tard, la mamie tricote
- **Sous-titres affichés** : ITINÉRAIRE · STRATÉGIQUE

### s3p5 · 00:37.66 → 00:39.28 (1.6 s)

- **Texte prononcé** : On donne le tournis aux radars.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ON · DONNE · LE · TOURNIS · AUX · RADARS
- **Effets sonores et musique** : —

### s3p6 · 00:39.28 → 00:40.84 (1.6 s)

- **Texte prononcé** : Et là, j'ai bien fait ?
- **Description** : « Et là, j'ai bien fait ? » La mamie lève sa pancarte « 6 TOURS »
- **Sous-titres affichés** : ET · LÀ · J'AI · BIEN · FAIT ?

### s3p7 · 00:40.84 → 00:43.31 (2.5 s)

- **Texte prononcé** : C'est exactement ce qu'il ne fallait pas faire.
- **Description** : « C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 3
- **Sous-titres affichés** : C'EST · EXACTEMENT · CE · QU'IL · NE · FALLAIT · PAS · FAIRE

## Scène 5 — Le cône  (00:43.37 → 00:50.69)

> Slalom ! Plus vite ! Plus vite ! Il y a un cône sur le toit. Parfait. Maintenant, on est prioritaires.

### s4p1 · 00:43.31 → 00:44.94 (1.6 s)

- **Texte prononcé** : Slalom ! Plus vite !
- **Description** : « Slalom ! Plus vite ! » La piste de cônes, la voiture zigzague trop vite
- **Sous-titres affichés** : SLALOM ! · PLUS · VITE !

### s4p2 · 00:44.94 → 00:46.33 (1.4 s)

- **Texte prononcé** : Plus vite !
- **Description** : « Plus vite ! » Un cône s'envole en tournoyant… et atterrit sur le toit
- **Sous-titres affichés** : PLUS · VITE !

### s4p3 · 00:46.33 → 00:48.97 (2.6 s)

- **Texte prononcé** : Il y a un cône sur le toit. Parfait.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : IL · Y · A · UN · CÔNE · SUR · LE · TOIT · PARFAIT
- **Effets sonores et musique** : —

### s4p4 · 00:48.97 → 00:50.63 (1.7 s)

- **Texte prononcé** : Maintenant, on est prioritaires.
- **Description** : « Maintenant, on est prioritaires. » Les autres voitures pilent et s'écartent ; le cône clignote comme un gyrophare
- **Sous-titres affichés** : MAINTENANT · ON · EST · PRIORITAIRES

## Scène 6 — Le craquage  (00:50.69 → 01:03.90)

> Clignotant, rétro, frein. Sérieux, j'ai bien fait ? C'est exactement ce qu'il ne fallait pas faire. Mais pourquoi ?! Parce que moi, je ne l'aurais jamais fait. Stop ! Vous savez seulement conduire, vous ?!

### s5p1 · 00:50.63 → 00:51.59 (1.0 s)

- **Texte prononcé** : Clignotant,
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CLIGNOTANT
- **Effets sonores et musique** : —

### s5p2 · 00:51.59 → 00:52.47 (0.9 s)

- **Texte prononcé** : rétro,
- **Description** : « rétro, » Le candidat jette un œil au rétroviseur
- **Sous-titres affichés** : RÉTRO

### s5p3 · 00:52.47 → 00:53.19 (0.7 s)

- **Texte prononcé** : frein.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : FREIN
- **Effets sonores et musique** : —

### s5p4 · 00:53.19 → 00:54.59 (1.4 s)

- **Texte prononcé** : Sérieux, j'ai bien fait ?
- **Description** : « Sérieux, j'ai bien fait ? » Les deux à travers le pare-brise
- **Sous-titres affichés** : SÉRIEUX · J'AI · BIEN · FAIT ?

### s5p5 · 00:54.59 → 00:56.93 (2.3 s)

- **Texte prononcé** : C'est exactement ce qu'il ne fallait pas faire.
- **Description** : « C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 4
- **Sous-titres affichés** : C'EST · EXACTEMENT · CE · QU'IL · NE · FALLAIT · PAS · FAIRE

### s5p6 · 00:56.93 → 00:58.17 (1.2 s)

- **Texte prononcé** : Mais pourquoi ?!
- **Description** : « Mais pourquoi ?! » Le candidat, rouge, les mains sur la tête
- **Sous-titres affichés** : MAIS · POURQUOI ?!

### s5p7 · 00:58.17 → 01:00.40 (2.2 s)

- **Texte prononcé** : Parce que moi, je ne l'aurais jamais fait.
- **Description** : « Parce que moi, je ne l'aurais jamais fait. » Le moniteur, index levé, sûr de lui
- **Sous-titres affichés** : PARCE · QUE · MOI · JE · NE · L'AURAIS · JAMAIS · FAIT

### s5p8 · 01:00.40 → 01:01.30 (0.9 s)

- **Texte prononcé** : Stop !
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : STOP !
- **Effets sonores et musique** : —

### s5p9 · 01:01.30 → 01:03.84 (2.5 s)

- **Texte prononcé** : Vous savez seulement conduire, vous ?!
- **Description** : « Vous savez seulement conduire, vous ?! » Lunettes de travers ; la planchette s'envole et retombe sur le capot
- **Sous-titres affichés** : VOUS · SAVEZ · SEULEMENT · CONDUIRE · VOUS ?!

## Scène 7 — L'aveu  (01:03.90 → 01:13.95)

> Conduire… conduire… Disons que je m'entraîne. Vous vous entraînez ?! Cette voiture, c'est pour réviser. Je repasse le permis jeudi. Quatorzième fois.

### s6p1 · 01:03.84 → 01:06.56 (2.7 s)

- **Texte prononcé** : Conduire… conduire…
- **Description** : « Conduire… conduire… » Le moniteur transpire, regard fuyant
- **Sous-titres affichés** : CONDUIRE · CONDUIRE

### s6p2 · 01:06.56 → 01:08.17 (1.6 s)

- **Texte prononcé** : Disons que je m'entraîne.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DISONS · QUE · JE · M'ENTRAÎNE
- **Effets sonores et musique** : —

### s6p3 · 01:08.17 → 01:09.41 (1.2 s)

- **Texte prononcé** : Vous vous entraînez ?!
- **Description** : « Vous vous entraînez ?! » Le candidat, bouche bée
- **Sous-titres affichés** : VOUS · VOUS · ENTRAÎNEZ ?!

### s6p4 · 01:09.41 → 01:11.37 (2.0 s)

- **Texte prononcé** : Cette voiture, c'est pour réviser.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CETTE · VOITURE · C'EST · POUR · RÉVISER
- **Effets sonores et musique** : —

### s6p5 · 01:11.37 → 01:12.97 (1.6 s)

- **Texte prononcé** : Je repasse le permis jeudi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : JE · REPASSE · LE · PERMIS · JEUDI
- **Effets sonores et musique** : —

### s6p6 · 01:12.97 → 01:13.89 (0.9 s)

- **Texte prononcé** : Quatorzième fois.
- **Description** : « Quatorzième fois. » Les deux à travers le pare-brise
- **Sous-titres affichés** : QUATORZIÈME · FOIS

## Scène 8 — Recalé  (01:13.95 → 01:26.18)

> Par contre, vous, vous êtes recalé. Recalé ?! Mais pourquoi ?! Vous êtes monté avec quelqu'un qui n'a pas le permis. C'est exactement ce qu'il ne fallait pas faire. Et toi, tu serais resté combien de temps dans cette voiture ?

### s7p1 · 01:13.89 → 01:15.41 (1.5 s)

- **Texte prononcé** : Par contre, vous, vous
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : PAR · CONTRE · VOUS · VOUS
- **Effets sonores et musique** : —

### s7p2 · 01:15.41 → 01:17.19 (1.8 s)

- **Texte prononcé** : êtes recalé. Recalé ?!
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ÊTES · RECALÉ · RECALÉ ?!
- **Effets sonores et musique** : —

### s7p3 · 01:17.19 → 01:18.27 (1.1 s)

- **Texte prononcé** : Mais pourquoi ?!
- **Description** : « Recalé ?! Mais pourquoi ?! » Le candidat furieux
- **Sous-titres affichés** : MAIS · POURQUOI ?!

### s7p4 · 01:18.27 → 01:20.75 (2.5 s)

- **Texte prononcé** : Vous êtes monté avec quelqu'un qui n'a pas le permis.
- **Description** : « Vous êtes monté avec quelqu'un qui n'a pas le permis. » Les deux à travers le pare-brise
- **Sous-titres affichés** : VOUS · ÊTES · MONTÉ · AVEC · QUELQU'UN · QUI · N'A · PAS · LE · PERMIS

### s7p5 · 01:20.75 → 01:22.74 (2.0 s)

- **Texte prononcé** : C'est exactement ce qu'il ne fallait pas faire.
- **Description** : « C'est exactement ce qu'il ne fallait pas faire. » FÉTICHE 5
- **Sous-titres affichés** : C'EST · EXACTEMENT · CE · QU'IL · NE · FALLAIT · PAS · FAIRE

### s7p6 · 01:22.74 → 01:24.10 (1.4 s)

- **Texte prononcé** : Et toi, tu serais resté
- **Description** : « Et toi, tu serais resté… » Le candidat nous regarde
- **Sous-titres affichés** : ET · TOI · TU · SERAIS · RESTÉ

### s7p7 · 01:24.10 → 01:26.98 (2.9 s)

- **Texte prononcé** : combien de temps dans cette voiture ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : COMBIEN · DE · TEMPS · DANS · CETTE · VOITURE ?
- **Effets sonores et musique** : —

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et toi, tu serais resté combien de temps dans cette voiture ? »

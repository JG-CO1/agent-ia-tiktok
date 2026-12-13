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

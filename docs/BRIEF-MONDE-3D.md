# Fabriquer le monde 3D d'un Short (consigne commune, lots 35 et suivants)

> **Ouverture : plus de « Dans cette ville… » / « Dans ma ville… ». Hook propre à l'histoire, caméra très large puis de plus en plus près, comme un drone** (consigne de Gabriel, 28 déc. 2026 : `docs/OUVERTURE-HOOK-ET-CAMERA.md`). Elle prime sur ce qui suit.

Le récit (`histoires/recits/<id>.json`) et la voix (`histoires/sorties/<id>/minutage.json`) existent déjà : **ne les modifie jamais**. Tu écris l'image, les plans, le son et les miniatures brutes.

## À lire, dans cet ordre, et rien de plus
1. `docs/PHYSIQUE-3D.md` ; 2. le récit et `npx tsx scripts/mots.ts <id>` (indices des mots) ; 3. `video/histoire/blocs/conte/atelierdemo/` (modèle complet) ;
4. `video/histoire/blocs/conte/atelier/{Scene.tsx,temps.ts,decors.ts,persos.tsx,dessin.tsx}` et `../physique/mouvement.ts` (tes outils) ; 5. `conte/rires/sons.ts` + `src/audio/synth-rires.ts` (modèle de son).

## Fichiers à livrer (dossier `video/histoire/blocs/conte/<monde>/`)
- `histoire.ts` : `DECOUPE` ([plan, scène, mot]…), `horloge(DECOUPE)`, événements nommés (`E(d)`), trajets, positions. Pur, sans DOM.
- `def.ts` : la `DefMonde` (acteurs, lieu, fixe, mobile, effets, lumiere, accroche). `Decor.tsx`, `physique.ts`, `mise.ts` : trois fichiers d'une ligne, comme la démo.
- `plans.ts` : `PLANS_<MONDE>` ; `sons.ts` : `sons<Monde>` ; `src/audio/synth-<monde>.ts` : bruitages synthétisés dans `video/public/sfx/<monde>/`.
- Déclarer le monde dans `plans-registre.ts`, `scenes.tsx` (`mise_en_scene`) et `scripts/assembler-videos.ts`. D'autres agents éditent ces trois fichiers en même temps : ajoute SEULEMENT tes lignes avec de petites modifications ciblées, relis juste avant.
- `histoires/sorties/<id>/mini-1.json` et `mini-2.json` (`{"nom":"1","t":…,"cam":{pos,look,fov},"vignette":0.3}`) : 1 = émotion en gros plan, 2 = l'objet mystérieux ou le gag. Sujet au centre, place libre pour 2 à 4 mots entre 12 % et 30 % du haut.

## Règles d'image
- **Image 0 = la chose impossible EN TRAIN de se passer**, comprise sans lire, action déjà lancée (pas de fondu, pas de plan d'ensemble calme). L'accroche incrustée (`accroche`, 2 à 5 mots) reste 1,5 s au plus, hors du visage.
- Un plan toutes les 2 à 4 s (22 à 32 plans), coupes sur les mots. **Un plan sur trois en gros plan** (visage ou objet qui remplit l'écran, fond flou). Le reste : larges et moyens, personnages en pied, décor lisible. Jamais deux plans de suite avec le même cadre.
- Visages entre 15 % et 60 % de la hauteur : les sous-titres occupent la bande y ≈ 62 à 78 % (centre 1344 px). Rien d'important dessous.
- **Trois profondeurs** dans chaque plan : avant-plan flou, action nette, fond vivant. Au moins 3 détails de vie par lieu. Lumière différente selon l'émotion (chaud / froid / contre-jour), jamais de visage noir ni brûlé.
- **Un effet spectaculaire** à l'instant indiqué dans la direction du récit : c'est le clou de la vidéo, il occupe tout l'écran, avec réaction des corps (recul, bras devant le visage).
- Jeu d'acteur : anticipation, regard AVANT le geste, respiration, réaction de celui qui écoute. Bouche animée seulement quand le personnage parle à l'image, toujours avec `dit` (jamais un mouvement automatique écrit à la main). La bouche bouge en même temps que les mots (Gabriel, 28 déc.) : dès que la voix est prête, `python3 scripts/bouche.py <voix seule> <minutage.json>`, puis la même commande avec `juge` à la fin. À refaire à chaque changement de voix ; ne pas rendre si `juge` refuse. Le narrateur en voix off ne parle pas à l'écran.
- Aucun logo, aucune marque, aucun jeu existant. Textes affichés en français correct, lisibles, peu nombreux.
- Physique : `npx tsx scripts/controle-physique.ts <id>` doit finir à **0 grave** ; les moyennes : regarde chacune et corrige ce qui se voit.

## Défauts déjà vus sur les lots 35 et Ali (à éviter d'emblée)
- Une main, une corde, une clé ou une chaîne qui passe DEVANT un visage ou devant un texte important ; un pouce qui traverse une feuille (tenir par le bord).
- L'objet clé de l'image 0 à moitié caché : il doit se lire en une demi-seconde, sans texte.
- Début ou fin de plan de dos, bras coupé au bord du cadre, personnage qui n'est pas encore entré quand le plan commence.
- Yeux fermés (clignement) sur la question finale ou sur une image de miniature.
- Deux volumes qui s'interpénètrent en dents de scie : une seule coque, ou une bande qui couvre le raccord.
- Vraie nuit trop noire : garde toujours une lumière sur le visage qui joue.
- **Profil vide** : yeux et bouche ne sont dessinés que sur la face avant de la tête. Au-delà de 55° de cet axe, on ne voit plus personne : la caméra reste à moins de 55° du visage qui parle ou qui écoute, ou bien il tourne la tête vers nous. Dans un dialogue ou un câlin, au moins un visage lisible.
- Un bras, un dos ou un accessoire flou au premier plan : un quart de l'image au plus. Le même premier plan (branche, guirlande) ne revient pas dans deux plans et ne cache jamais un panneau à lire.
- Bouche en gros plan sous y = 1230 : elle touche le sous-titre. Remonter le visage.
- Un objet important (tirelire, clé, pièce) se voit en entier, avec la main qui le tient.
- **Jamais un doigt seul dressé au milieu d'un poing** : ça se lit comme un geste grossier (vidéo pour toute la famille). Pour montrer du doigt : index au BORD du poing (côté pouce), pointé VERS quelque chose, trois doigts repliés visibles, pouce couché. Modèle : `indexPointe` dans `conte/garantie/objets.ts`.
- Un bloc plus fin que son chanfrein ressort en épine blanche (doigts, tranches) : chanfrein ≤ un tiers du plus petit côté.
- Une lampe allumée ou un objet lumineux à moins d'un tiers d'image d'un visage le brûle : la décaler, ou baisser son intensité. Un mot à lire (panneau, étiquette, plaque) reste entier, hors de la bande des sous-titres, avec de l'air autour.
- `cine.contraste` et `cine.sat` sont des MULTIPLICATEURS autour de 1 (0,08 = brouillard gris).
- Planche en arrière-plan : `timeout: 7200000` dans l'outil Bash, sinon la file d'attente la coupe à 30 minutes.
- « Une image en travaux » : si toutes les vignettes sont la même image, c'est l'outil ; relance.

## Règles de son
- `musiqueMarque(c, "melancolique"|"rapide", courbeMarque(fin, creux), { duck: 0.5 })` : un seul appel, creux avant la révélation. Voix toujours au-dessus. Volume 0,40 (réglé dans `marque.ts`, n'y touche pas) ; ajoute `chute: <début de la réplique qui frappe>` : la musique se coupe 0,8 s juste avant, puis revient (sans l'option : avant la dernière phrase). La musique ne passe QUE par `musiqueMarque` : une seconde version de chaque Short est livrée sans elle, elle doit tenir debout avec la voix, les bruitages et les ambiances seuls.
- Au moins 45 bruitages calés sur les gestes visibles (pas réels = `suit` donne les poses des pieds), 2 à 4 ambiances en boucle, une montée + un silence avant l'effet. Aucun mot dans les bruitages.

## Machine partagée
- Un seul rendu à la fois : TOUJOURS `scripts/sous-verrou.sh planche <id> <secondes,…> <nom>` (préfixes `ECHELLE=0.4 PAR_PAGE=12 COLONNES=6`), lancé en arrière-plan, sans `timeout` (l'attente du verrou compte dedans). Chargement ≈ 10 s, puis quelques secondes par image. Le verrou est partagé avec d'autres agents : attends ton tour, ne tue rien, ne supprime aucun fichier que tu n'as pas créé.
- Pas de rendu vidéo complet, pas de git, pas d'appel ElevenLabs, pas d'accès réseau. Fichiers temporaires dans le dossier que l'on te donne.
- **Types : `bash scripts/types.sh conte/<ton monde>`, jamais `npx tsc` directement** (un seul à la fois, incrémental ; plusieurs tsc complets font déborder la mémoire). N'importe jamais un fichier avant de l'avoir écrit : un import cassé bloque les planches de tout le monde.
- Ordre conseillé : histoire + def + plans → types → détecteur → planche 12 images → corrections → planche des 24-32 plans (une image au milieu de chaque) → corrections → son → miniatures.
- Vérifie VRAIMENT chaque planche en l'ouvrant : visage caché, objet illisible, personnage de dos, trou noir, texte coupé, bras dans un corps, pieds en l'air. Corrige, puis re-contrôle.

## Rapport final (court)
Nombre de plans, résultat du détecteur, planches regardées, ce qui reste imparfait. Dis franchement ce qui n'est pas vérifié.

> **Planches rapides (23 déc., 02 h 02)** : toute la planche se calcule dans une seule page, à la définition utile : quatre fois plus vite, mêmes images. Regroupe 12 à 24 instants par planche. `PLANCHE_LENTE=1` garde l'ancienne méthode.

> **Croquis sans attente (23 déc., 11 h)** : `npx tsx scripts/croquis.ts <id> <s,s,…> <fichier.jpg> [colonnes]` dessine n'importe quel instant en une demi-seconde, sans navigateur ni verrou.
> On y juge : cadre exact, qui cache qui, bras et jambes, objets coupés, bande des sous-titres (assombrie : aucun visage dedans), échelle, lumière approchée. On n'y voit pas les vraies textures, les visages dessinés, le flou ni les reflets.
> Méthode : tous les plans en croquis d'abord (4 instants par plan : début, tiers, deux tiers, fin), corrections, croquis encore ; puis UNE planche réelle (≤ 24 images) pour la lumière, la matière et les visages ; corrections ; fini.
>
> **Deux pièges de plus** : (1) une boîte très longue et très fine (70 u × 0,012) qui traverse le plan de la caméra peut noircir des pixels : tronçons ≤ 6 u, épaisseur ≥ 0,05. (2) La lumière d'appoint suit la distance de visée : caméra qui vise loin avec un visage tout près = visage brûlé ; vise plus court.

**Boîtes trop fines, contrôle commun** : `npx tsx scripts/minces.ts <id> [rapport, 150] [--debut s] [--fin s]` liste celles qui traversent le plan de la caméra. Coupe d'abord les plus longues (plus de 10 u) : tronçons de 5 u, épaisseur 0,06 enfoncée dans le sol.

## Ordres du 23 décembre (reel de comparaison) : pour chaque lot et chaque longue non encore rendus
Détail et origine : `docs/ORDRES-REEL-23-DEC.md`. À vérifier plan par plan avant le rapport final.
- **(h) Première image** : plan MOYEN, le personnage ENTIER et l'objet impossible bien visible ; compris sans sous-titre.
- **(i) Enseignes et petits panneaux** dans le décor, qui racontent le gag ou la règle : au moins **deux par vidéo**, texte original de 1 à 4 mots, lisible en une seconde (haut de l'écran ou côté, jamais sous les sous-titres, jamais coupé), jamais une marque ni un prix réel. Le texte complète la voix, il ne la répète pas.
- **(j) Extérieurs** : ciel avec nuages, fond flou, lumière dramatique (contre-jour, soleil bas, projecteur). **Intérieurs** : lampes visibles, ombres marquées.
- **(k) Figurants animés** derrière le héros quand le lieu s'y prête (rue, place, magasin, salle) : 4 à 10, occupés à quelque chose, qui **réagissent au moment fort** (têtes qui tournent, bras levés, recul), chacun avec un petit décalage. Aucune traversée : 0 grave. Une scène intime (nuit, chambre, secret) reste intime : pas de foule qui casse l'émotion ; mets alors la réaction dans un animal, une fenêtre qui s'allume, un objet.
- **(l) Sous-titres** : le moteur s'en charge (un ou deux mots à la fois). Garde la bande libre : Shorts y ≈ 1230 à 1460 ; longues y ≈ 870 à 1010.
- **Fluidité** : aucune image figée plus de 1,5 s (la caméra ou un corps bouge toujours un peu), aucun mouvement linéaire (accélération et freinage partout), pas de saut de caméra au milieu d'un plan.

## Corrections du 23 décembre au soir (elles priment sur tout ce qui précède)
1. **Personnages entiers dans le cadre.** Au moins deux plans sur trois montrent ceux qui parlent ou agissent de la tête aux pieds, avec un peu d'air. Gros plan : un sur quatre au plus, 1,5 s au plus, jamais seul dans sa scène, seulement sur un moment fort. Zoom avant : il part d'un cadre où tout le monde est entier.
   - Écris tes plans normalement (la place de caméra, le mouvement, ce qu'on doit voir), puis lance `npx tsx scripts/recadrer.ts <id>` : il recule, décale et vise tout seul, et écrit `video/histoire/blocs/cadrages/<id>.json`. Ensuite `npx tsx scripts/controle-cadrage.ts <id>` (0 grave, « OBJECTIF ATTEINT »), puis `controle-physique.ts` et `croquis.ts` (les trois voient la caméra recadrée).
   - Plans « SANS SOLUTION » ou abîmés : règle-les à la main dans ce fichier (`r` recul, `c` côté, `h` hauteur, `l` lacet : positif = la caméra regarde à droite, `t` tangage, `k` ouverture du champ) avec `"main": true` ; l'outil n'y touche plus.
   - **Héros qui n'est pas un acteur** (animal, statue, objet qui parle) : déclare-le dans `DEF.sujets` (boîtes tête, bassin, reste ; exemple : `conte/cravate/patate.ts`), sinon l'outil ne le voit pas et peut le sortir de l'image. Un élément dessiné à part (composant R3F) n'apparaît pas dans les croquis : contrôle ces plans sur une vraie planche.
2. **Premiers plans.** Quelque chose bouge dès l'image 0 (geste en cours, objet qui tombe, caméra qui avance) ; jamais de pose figée plus de 0,4 s ; on commence par la conséquence, au milieu de l'action. De 0 à 1 s : l'élément bizarre ; de 1 à 2,5 s : un détail qui le précise ; la réponse jamais avant 3 s. Deux ou trois coupes ou mouvements francs dans les 4 premières secondes. Un bruitage calé à 0,0 s.
   - **Mesure** (Shorts et ouverture des longues) : `npx tsx scripts/croquis.ts <id> 0,0.5 /tmp/b.jpg 2 270` puis `python3 scripts/cadrage/bouge.py /tmp/b.jpg` : au moins 55 % de l'image doit changer entre 0 et 0,5 s. Méthode qui marche (lot 37) : le héros finit un geste ample, un objet bascule, et la caméra recule ou avance franchement pendant 0,6 à 0,8 s en partant d'un cadre où il est déjà entier.
3. **Langage dosé** (texte, enseignes et sous-titres) : C : 4 expressions familières au plus ; A et B : 1 au plus ; longues : aucune. Les voix sont déjà enregistrées : ne change aucun texte, signale seulement ce qui dépasse.
   Des mots marqués `muet` dans `minutage.json` ont été retirés de la voix : ils servent encore de repères (indices inchangés), mais la bouche doit rester fermée et rien ne doit être calé sur leur sens.
4. **Longues : recadrages rangés dans le lieu.** Plusieurs lieux partagent la même vidéo, donc le même fichier `cadrages/<id>.json` : deux personnes qui y écrivent s'effacent l'une l'autre. Une fois tes réglages bons, déplace-les dans `lieux/<lieu>/cadres.ts` et applique-les dans `plans.ts` (`export const PLANS = recadrer(ECRITS, CADRES)`, exemple : `conte/zidane/lieux/castellane/`), puis retire TES clés du fichier partagé (sinon le réglage s'applique deux fois : `Longue.tsx` lit aussi ce fichier depuis le 23 décembre, 18 h 55).
   Les identifiants de plans doivent être uniques dans toute la vidéo : préfixe propre à ton lieu.
5. **Plans vides** : `python3 scripts/cadrage/vides.py <id>` repère une caméra coincée derrière un mur ou dans un meuble, que `controle-cadrage.ts` ne voit pas. À passer avant le rapport final.
6. **Le recadrage automatique ne sait pas de quoi parle la voix** : il garde les corps entiers, mais peut sortir du cadre le tableau, l'enseigne, le reflet ou l'objet que la phrase nomme (25 plans sur 159 dans Ali). Compare avant et après, plan par plan, et remets à la main (`"main": true`) ceux qui perdent leur sujet : le plus souvent, le cadre d'origine avec un champ plus ouvert (`k` 1,15 à 1,4, tout le reste à 0) garde l'objet ET le corps entier. Feuilles à relire : `python3 scripts/cadrage/avant-apres.py <id> - <dossier>` (caméra écrite au-dessus, recadrée en dessous), ou avec la vidéo muette déjà rendue à la place du tiret.
7. **Jamais plus de 3 flashs par seconde** (personnes photosensibles ; vise 2) : éclairs d'appareil photo, stroboscopes, orages, écrans qui clignotent. Garde le rythme dans les déclics et le mouvement, pas dans la lumière. Mesuré sur le MP4 par `scripts/lots/clignote.py`, qui refuse la livraison au-dessus.
8. **Aucun visage brûlé par la lumière.** L'éclairage doux (`appoint`) suit la caméra : si elle recule beaucoup ou vise loin, il peut tomber sur un visage du
   premier plan. Le moteur le plafonne pour les acteurs, pas pour les héros déclarés dans `sujets` (chat, objet qui parle). Avant de rendre :
   `npx tsx scripts/controle-lumiere.ts <id>` ; un plan signalé « sujet, non plafonné » où ce héros est à l'image demande de baisser `appoint` dans ce plan.

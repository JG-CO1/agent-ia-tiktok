# Découpage scène par scène — « Règle n°10 de la ville : après le coucher du soleil, ne prononce jamais le prénom de ta mère » (B)

- **Minutage** : vraie voix (`minutage.json`, mots recalés de −0,13 s). Durée totale 85,1 s, queue de 1,5 s comprise.
- **Structure** : 9 scènes, 37 plans, 264 mots de narration à la première personne (Sacha). Chaque plan démarre sur un mot de la voix (0,06 s avant).
- **Phrase d'appel** : « Deviens habitant de la ville : abonne-toi. Règle n°11, demain. », placée juste avant la question finale et comptée dans les 264 mots.
- **Voix** : la voix déjà générée du récit (`histoires/regle-prenom-mere.mp3`), non modifiée.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma » (étalonnage, bloom, vignette, grain, profondeur de champ). Monde 3D en blocs (Three.js dans Remotion), sans aucun logo ni élément de jeu existant.

**Décor commun.** Une petite ville inventée sur une colline, du coucher de soleil à la nuit :
- la rue en pente bordée de maisons hautes et étroites (pignons à gradins, volets, fenêtres jaunes), le clocher en haut ;
- la place pavée, avec le panneau émaillé « RÈGLE N°10 » au bord du quai ;
- le café « CAFÉ DU PONT », sa terrasse et sa guirlande d'ampoules ;
- le vieux pont de pierre bombé, ses six lanternes, la rivière noire ;
- la maison de Sacha (perron de trois marches) ; à l'intérieur, la cuisine et la commode aux tiroirs ;
- la vieille bibliothèque (rayonnages, lampe verte, mur nu des ombres, hautes fenêtres au clair de lune).

Orange et rose au coucher du soleil (S1), bleu du soir (S2), bleu nuit et or des fenêtres (S5–S9), souvenir chaud (S7).

**Son commun.**
- Musique originale « Numbers », discrète et baissée sous la voix, jamais de silence :
  - nappe mineure et arpège léger jusqu'au pont ;
  - cordes à partir de la bibliothèque ;
  - nappe sourde et tension la nuit (S5) ;
  - fondu vers la nappe et les cordes majeures sur « Rose » et la cascade ;
  - arpège majeur au souvenir, le thème sur les soirs du perron.
- Ambiances en boucle : vent, grillons, rumeur du café, rivière.
- Bruitages synthétisés (`video/public/sfx/prenommere/`), calés sur les mots réels : cloche du soir, pas qui courent, deux « toc » sur le cœur, chuchotement, tiroirs, papier, « clic » chauds de la cascade avec une montée, scintillement, porte qui grince, petit gazouillis de bébé.

**Sous-titres.** Le mot dit, en gros, blanc cerné de noir, à y = 1344 px (70 % de la hauteur). Mots-clés en jaune : prénom, mère, Rose, Sacha, secret, bébé, choisi, soleil. Mots-clés en rouge : interdit, brise, disparu, jamais. La question finale s'affiche en entier à la fin.

**Animation d'abonnement.** Pendant l'appel (plans s9p4 et s9p5, 76,77 → 81,49 s), l'animation du moteur joue en bas à gauche, au-dessus des sous-titres :
- bouton « S'ABONNER » cliqué par le curseur ;
- puis « ✓ ABONNÉ », la cloche et « J'AIME ».

Le bas-centre de l'image ne montre que les pavés de la rue.

---

## Scène 1 — La règle · 0 → 9,15 s (9,2 s) · 32 mots
- **Texte** : « Règle n°10 de la ville : après le coucher du soleil, personne n'a le droit de prononcer le prénom de sa mère. Sinon, jusqu'au matin, elle ne se souvient plus de toi. »
- **Personnages** : un ado en sweat rouge, sa mère, des passants.
- **Décor** : la ville au soleil couchant vue de la rive sud, puis la place.
- **Action** :
  - le soleil, encore visible au-dessus des toits, disparaît derrière la colline (2,7 s) ;
  - la cloche du clocher se balance ;
  - les réverbères s'allument en remontant la rue (3,0 → 4,7 s) ;
  - le panneau « RÈGLE N°10 » (« Règlement de la ville / Règle n°10 / Après le coucher du soleil, ne prononcez jamais le prénom de votre mère ») ;
  - « Sinon » (6,2 s) : l'ado appelle sa mère, la bouche ouverte, le bras tendu ;
  - elle le regarde sans le reconnaître, un « ? » au-dessus de la tête (6,8 → 8,9 s), puis passe son chemin.
- **Caméra** : 3 plans larges ou moyens.
  - s1p1 (0 → 3,37 s) : grand plan de la ville en pente, du quai sud, lente montée.
  - s1p2 (3,37 → 6,05 s) : le panneau, de face, la rivière derrière.
  - s1p3 (6,05 → 9,09 s) : plan moyen fixe de la place depuis la tête du pont, l'ado et sa mère en pied.
- **Effets visuels** :
  - accroche « RÈGLE N°10 / APRÈS LE COUCHER DU SOLEIL, NE PRONONCE JAMAIS LE PRÉNOM DE TA MÈRE » en haut de l'image, de 0,05 à 3,3 s, en fondu ;
  - passage du ciel orange au rose puis au bleu, lumière directe qui s'éteint ;
  - bulle « ? ».
- **Transitions** : coupes franches sur la parole.
- **Son** :
  - cloche du soir à 2,77 s, puis un second coup plus faible à 5,12 s ;
  - pas de course de l'ado ;
  - vent, rivière, puis grillons et rumeur du café qui montent après le coucher.

## Scène 2 — Les surnoms · 9,15 → 19,31 s (10,2 s) · 31 mots
- **Texte** : « J'ai grandi ici. Je connais la règle par cœur. Le soir, les mères deviennent la patronne, ma reine, madame soupe. Pour appeler sa mère, on tapote deux fois sur son cœur. »
- **Personnages** :
  - Sacha adulte : veste vert sapin, écharpe moutarde, cheveux noirs ;
  - trois mères avec leurs enfants ;
  - à la terrasse du café, un enfant et sa mère ;
  - des clients attablés.
- **Décor** : le vieux pont au crépuscule, le bas de la rue, la terrasse du café sous la guirlande allumée.
- **Action** :
  - Sacha traverse le pont en souriant et s'arrête à la tête du pont ;
  - chaque enfant appelle sa mère par son surnom :
    - tablier « LA PATRONNE » (13,8 s) ;
    - couronne de papier « MA REINE » (14,7 s) ;
    - « MADAME SOUPE », louche en main (15,3 s) ;
  - chaque mère se tourne vers son enfant en riant ;
  - à la terrasse, l'enfant pose la main sur son cœur et tapote deux fois (17,8 et 18,1 s) ;
  - sa mère, qui essuyait une table, se retourne en souriant (18,2 → 18,7 s).
- **Caméra** : 4 plans.
  - s2p1 (9,09 → 11,77 s) : Sacha en pied, suivi de face sur le pont.
  - s2p2 (11,77 → 13,41 s) : plan large du bas de la rue.
  - s2p3 (13,41 → 16,13 s) : travelling latéral le long des trois mères, en pied.
  - s2p4 (16,13 → 19,25 s) : plan moyen de la terrasse.
- **Effets visuels** : guirlande d'ampoules et réverbères avec halo, environ 60 % des fenêtres allumées.
- **Transitions** : coupes franches ; le travelling glisse d'une mère à l'autre sur chaque surnom.
- **Son** :
  - pas de Sacha ;
  - rumeur du café qui monte ;
  - deux « toc » doux à 17,81 et 18,05 s ;
  - arpège léger.

## Scène 3 — Le pourquoi · 19,31 → 29,79 s (10,5 s) · 35 mots
- **Texte** : « Personne ne sait d'où vient la règle. Un soir, la vieille bibliothécaire m'a murmuré : le prénom d'une mère, c'est la femme qu'elle était avant toi. Si tu l'appelles la nuit, c'est elle qui revient. »
- **Personnages** : Sacha adolescent (même tenue, plus petit), assis ; la vieille bibliothécaire (châle violet, lunettes).
- **Décor** : la bibliothèque le soir, les rayonnages, la lampe verte sur la table de lecture, le mur nu.
- **Action** :
  - Sacha lit sous la lampe ;
  - la bibliothécaire sort des rayonnages et vient se pencher à son oreille (« murmuré », 23,0 s) ;
  - sur le mur nu apparaît l'ombre d'une mère en chignon (dès 23,7 s) ;
  - de derrière elle sort l'ombre plus mince d'une jeune femme, cheveux détachés, bras levé (25,4 → 26,8 s) ;
  - « Si tu l'appelles la nuit… » : Sacha, les yeux ronds ; elle pose un doigt sur sa bouche.
- **Caméra** : 4 plans.
  - s3p1 (19,25 → 21,01 s) : plan large de la salle.
  - s3p2 (21,01 → 23,73 s) : plan moyen des deux.
  - s3p3 (23,73 → 27,01 s) : plongée par-dessus leurs épaules vers le mur des ombres.
  - s3p4 (27,01 → 29,73 s) : contrechamp depuis le mur, les deux visages.
- **Effets visuels** : ombres projetées en fondu, clair de lune bleu aux fenêtres, lampe verte chaude.
- **Transitions** : coupes franches.
- **Son** :
  - chuchotement à 22,89 s, puis à 27,10 s jusqu'à « revient » ;
  - cordes qui entrent ;
  - ni grillons ni café dans la salle.

## Scène 4 — Ma mère · 29,79 → 37,31 s (7,5 s) · 22 mots
- **Texte** : « Ma mère, elle, oublie déjà tout. Le matin, elle me reconnaît encore, parfois. Le soir, elle cherche son prénom dans les tiroirs. »
- **Personnages** : Rose âgée (chignon gris, lunettes rondes, cardigan beige), Sacha adulte.
- **Décor** : la maison. La cuisine au matin, couverte de post-it (dont « SEL » et « THÉ » sur les placards). Le soir, la commode, avec « TON FILS = SACHA » sur le miroir et « CLÉS » au mur.
- **Action** :
  - Rose, une tasse à la main, perdue au milieu des post-it ;
  - Sacha entre (31,3 s) ;
  - elle le reconnaît (33,0 s), sourit et pose la main sur sa joue ;
  - le soir (34,5 s), de dos, elle ouvre les quatre tiroirs l'un après l'autre ;
  - les papiers volent et tombent au sol.
- **Caméra** : 3 plans moyens, personnages en pied.
  - s4p1 (29,73 → 31,97 s) : la cuisine en diagonale.
  - s4p2 (31,97 → 34,49 s) : les deux de face.
  - s4p3 (34,49 → 37,25 s) : Rose de dos, la commode et le miroir.
- **Effets visuels** : lumière chaude du matin, puis lumière du soir plus froide.
- **Transitions** : coupes franches.
- **Son** :
  - quatre tiroirs (34,38 / 34,83 / 35,28 / 35,73 s) ;
  - papier à 34,68 et 35,78 s ;
  - cordes.

## Scène 5 — Le pont · 37,31 → 45,34 s (8,0 s) · 28 mots
- **Texte** : « Cette nuit, elle a disparu. Je la retrouve sur le vieux pont, en chemise de nuit, perdue. Elle répète : qui je suis ? Qui je suis ? »
- **Personnages** : Sacha ; Rose âgée en longue chemise de nuit blanche sous le cardigan.
- **Décor** : la place de nuit, la maison porte ouverte, le pont et ses lanternes, la rivière noire, la ville presque éteinte.
- **Action** :
  - la porte de la maison est ouverte sur la lumière de l'intérieur ;
  - Sacha regarde autour de lui sur le perron, puis court vers le pont (dès 39,1 s) ;
  - Rose, voûtée au milieu du pont, les mains qui tremblent, répète « qui je suis ? » (43,5 et 44,4 s) ;
  - Sacha s'approche et s'arrête face à elle (44,8 s).
- **Caméra** : 3 plans.
  - s5p1 (37,25 → 40,21 s) : plan large de la place vers le perron.
  - s5p2 (40,21 → 42,33 s) : Rose seule en pied sur le pont, en plongée depuis la rivière.
  - s5p3 (42,33 → 45,28 s) : plan à deux de profil, en légère plongée.
- **Effets visuels** : nuit bleue, halos des lanternes, fenêtres presque toutes éteintes.
- **Transitions** : coupes franches.
- **Son** :
  - pas de course à partir de 39,12 s, puis pas plus lents ;
  - rivière ;
  - nappe sourde et tension.

## Scène 6 — Rose · 45,34 → 54,91 s (9,6 s) · 29 mots
- **Texte** : « Alors je brise la règle. Je dis son prénom. Rose. Toutes les fenêtres du quartier s'allument. Ma mère se redresse. Ses yeux brillent. Elle me regarde comme un inconnu. »
- **Personnages** : Sacha, Rose âgée.
- **Décor** : le pont, puis toute la ville vue de très loin.
- **Action** :
  - Sacha lui tend la main (47,2 s) et dit « Rose » (48,5 s), une larme ;
  - toutes les fenêtres s'allument en cascade, du pont vers le haut de la colline (49,4 → ≈ 51 s) ;
  - Rose se redresse, son dos se déroule (51,1 → 51,7 s) ;
  - ses yeux brillent derrière ses lunettes (52,2 → 54,3 s) ;
  - elle le regarde poliment, comme un inconnu (53,3 s).
- **Caméra** : 6 plans, dont 2 gros plans.
  - s6p1 (45,28 → 48,29 s) : plan à deux.
  - **GROS PLAN** s6p2 (48,29 → 49,17 s) : Sacha sur « Rose. ».
  - s6p3 (49,17 → 50,97 s) : très grand plan large de la ville et de la colline, du dessus de la rivière.
  - s6p4 (50,97 → 52,09 s) : Rose en pied.
  - **GROS PLAN** s6p5 (52,09 → 53,12 s) : les yeux de Rose.
  - s6p6 (53,12 → 54,85 s) : plan à deux de profil.
- **Effets visuels** :
  - cascade de fenêtres, chacune avec un bref éclat ;
  - éclat dans les yeux ;
  - après la cascade, l'ambiance se réchauffe (or des fenêtres).
- **Transitions** : coupes franches ; la cascade sur un plan unique.
- **Son** :
  - montée à 49,11 s ;
  - 22 « clic » chauds de 49,46 à ≈ 50,9 s ;
  - fondu croisé de la nappe mineure vers la nappe et les cordes majeures.

## Scène 7 — Le secret · 54,91 → 64,71 s (9,8 s) · 32 mots
- **Texte** : « Dans sa tête, elle a vingt-cinq ans. Elle me confie un secret : demain, une jeune fille va déposer un bébé devant sa porte. Elle l'élèvera comme le sien. Elle l'appellera Sacha. »
- **Personnages** :
  - Rose âgée, puis Rose jeune (cheveux châtains détachés, robe jaune) ;
  - Sacha ;
  - dans le souvenir, une très jeune fille en capuche noire et Rose jeune.
- **Décor** : le pont, puis le souvenir chaud devant la porte de la maison, de nuit.
- **Action** :
  - fondu lumineux doux : Rose âgée devient Rose jeune, même place, même pose (55,6 → 56,3 s), avec un halo et des particules ;
  - Rose jeune se penche et lui murmure à l'oreille (57,0 s) ;
  - souvenir (dès 58,4 s) : la jeune fille arrive de l'ouest, le couffin dans les bras, le pose sur le perron (60,2 s) et s'enfuit ;
  - la porte s'ouvre (61,3 s) ; Rose jeune s'accroupit, prend le bébé et sourit ;
  - insert sur le petit carton brodé « SACHA » posé sur la couverture.
- **Caméra** : 5 plans.
  - s7p1 (54,85 → 56,81 s) : Rose en pied.
  - s7p2 (56,81 → 58,37 s) : plan à deux.
  - s7p3 (58,37 → 61,49 s) : plan large fixe du perron.
  - s7p4 (61,49 → 62,97 s) : plan moyen de Rose jeune sur le perron.
  - **GROS PLAN** s7p5 (62,97 → 64,65 s) : insert sur le carton « SACHA ».
- **Effets visuels** :
  - éclair doux au pic du fondu (« vingt », 56,1 s) ;
  - étalonnage « souvenir » chaud et grainé, légère teinte orangée ;
  - lumière chaude de la porte ouverte.
- **Transitions** : coupes franches ; le souvenir commence sur « demain » (58,37 s).
- **Son** :
  - scintillement à 55,33 s ;
  - pas feutrés de la jeune fille ;
  - porte qui grince à 61,27 s ;
  - petit gazouillis de bébé à 62,23 s ;
  - arpège majeur.

## Scène 8 — Sacha · 64,71 → 70,71 s (6,0 s) · 19 mots
- **Texte** : « Sacha, c'est moi. Personne ne me l'avait jamais dit. Son prénom gardait la seule femme qui s'en souvenait encore. »
- **Personnages** : Sacha bouleversé (larmes), Rose jeune.
- **Décor** : le pont, la ville allumée.
- **Action** :
  - Sacha pleure ;
  - Rose jeune le regarde avec douceur, sur le pont.
- **Caméra** : 3 plans, dont 1 gros plan.
  - **GROS PLAN** s8p1 (64,65 → 66,21 s) : Sacha.
  - s8p2 (66,21 → 67,73 s) : plan moyen des deux en pied sur le pont.
  - s8p3 (67,73 → 70,65 s) : plan large du pont, des lanternes et de la ville allumée, depuis la rive.
- **Effets visuels** : or des fenêtres, halos des lanternes.
- **Transitions** : coupes franches.
- **Son** : rivière ; cordes et nappe majeures.

## Scène 9 — Chaque soir · 70,71 → 85,05 s (14,3 s, dont 1 s de fin) · 36 mots
- **Texte** : « Depuis, chaque soir, je dis Rose. Elle ne me reconnaît pas. Mais elle se souvient qu'elle m'a choisi. Deviens habitant de la ville : abonne-toi. Règle n°11, demain. Et toi, tu aurais prononcé son prénom ? »
- **Personnages** : Rose âgée et Sacha, assis côte à côte sur le perron.
- **Décor** :
  - le perron de la maison, plusieurs soirs de suite ;
  - la rue qui monte vers le clocher ;
  - le panneau « RÈGLE N°11 / DEMAIN » en haut de la rue ;
  - la ville de nuit.
- **Action** :
  - montage de soirs : Sacha dit « Rose » (73,0 s), elle sourit ;
  - un autre soir, elle lui prend la main (75,1 s) ;
  - ils lèvent les yeux vers les fenêtres en souriant (« choisi », 76,1 s) ;
  - appel (76,77 → 81,49 s) : plans calmes de la rue vide ;
  - question finale (81,49 s), dans la voix et à l'écran.
- **Caméra** : 6 plans.
  - s9p1 (70,65 → 72,13 s) : plan large du perron.
  - s9p2 (72,13 → 74,73 s) : plan à deux assis, de face.
  - s9p3 (74,73 → 76,77 s) : contre-plongée des deux.
  - s9p4 (76,77 → 79,33 s) : plan calme de la rue en pente vers le clocher ; bas-centre dégagé, pavés seuls.
  - s9p5 (79,33 → 81,49 s) : le panneau « RÈGLE N°11 / DEMAIN » au loin, en haut de la rue.
  - s9p6 (81,49 → 85,05 s) : plan large final de la ville de nuit, la caméra s'élève au-dessus de la rivière.
- **Effets visuels** : animation d'abonnement pendant l'appel ; question finale affichée en entier ; toutes les fenêtres allumées.
- **Transitions** : coupes franches, puis montée finale de la caméra.
- **Son** : grillons, vent, le thème de « Numbers », nappe majeure jusqu'au fondu de fin.

## Surcouches communes

SOUS-TITRES : incrustés, gros, blanc à contour noir épais, 2 lignes au maximum, mots-clés colorés en jaune ou en rouge, centrés à 70 % de la hauteur ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous-titres.srt.

ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : à partir de 1:18.5, calée sur la phrase « Deviens habitant de la ville : abonne-toi. Règle n°11, demain. » (9 mots), juste avant la question finale. Un bouton « S'ABONNER » apparaît, un curseur clique, le bouton devient « ABONNÉ », puis un pouce et une cloche s'animent.

---

## Annexe — Storyboard — RÈGLE N°10 DE LA VILLE : APRÈS LE COUCHER DU SOLEIL, NE PRONONCE JAMAIS LE PRÉNOM DE TA MÈRE

Durée totale : 85.1 s · 37 plans · voix ElevenLabs, minutage mot à mot.

## Scène 1 — La règle  (00:00.00 → 00:09.15)

> Règle n°10 de la ville : après le coucher du soleil, personne n'a le droit de prononcer le prénom de sa mère. Sinon, jusqu'au matin, elle ne se souvient plus de toi.

### s1p1 · 00:00.00 → 00:03.37 (3.4 s)

- **Texte prononcé** : Règle n°10 de la ville : après le coucher du soleil,
- **Description** : La ville sur sa colline au soleil couchant, vue de la rive sud ; « RÈGLE N°10… » ; le soleil passe derrière la colline, la cloche, les réverbères s'allument
- **Sous-titres affichés** : RÈGLE · N°10 · DE · LA · VILLE · APRÈS · LE · COUCHER · DU · SOLEIL

### s1p2 · 00:03.37 → 00:06.05 (2.7 s)

- **Texte prononcé** : personne n'a le droit de prononcer le prénom de sa mère.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : PERSONNE · N'A · LE · DROIT · DE · PRONONCER · LE · PRÉNOM · DE · SA · MÈRE
- **Effets sonores et musique** : —

### s1p3 · 00:06.05 → 00:09.09 (3.0 s)

- **Texte prononcé** : Sinon, jusqu'au matin, elle ne se souvient plus de toi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SINON · JUSQU'AU · MATIN · ELLE · NE · SE · SOUVIENT · PLUS · DE · TOI
- **Effets sonores et musique** : —

## Scène 2 — Les surnoms  (00:09.15 → 00:19.31)

> J'ai grandi ici. Je connais la règle par cœur. Le soir, les mères deviennent la patronne, ma reine, madame soupe. Pour appeler sa mère, on tapote deux fois sur son cœur.

### s2p1 · 00:09.09 → 00:11.77 (2.7 s)

- **Texte prononcé** : J'ai grandi ici. Je connais la règle par cœur.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : J'AI · GRANDI · ICI · JE · CONNAIS · LA · RÈGLE · PAR · CŒUR
- **Effets sonores et musique** : —

### s2p2 · 00:11.77 → 00:13.41 (1.6 s)

- **Texte prononcé** : Le soir, les mères deviennent
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · SOIR · LES · MÈRES · DEVIENNENT
- **Effets sonores et musique** : —

### s2p3 · 00:13.41 → 00:16.13 (2.7 s)

- **Texte prononcé** : la patronne, ma reine, madame soupe.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LA · PATRONNE · MA · REINE · MADAME · SOUPE
- **Effets sonores et musique** : —

### s2p4 · 00:16.13 → 00:19.25 (3.1 s)

- **Texte prononcé** : Pour appeler sa mère, on tapote deux fois sur son cœur.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : POUR · APPELER · SA · MÈRE · ON · TAPOTE · DEUX · FOIS · SUR · SON · CŒUR
- **Effets sonores et musique** : —

## Scène 3 — Le pourquoi  (00:19.31 → 00:29.79)

> Personne ne sait d'où vient la règle. Un soir, la vieille bibliothécaire m'a murmuré : le prénom d'une mère, c'est la femme qu'elle était avant toi. Si tu l'appelles la nuit, c'est elle qui revient.

### s3p1 · 00:19.25 → 00:21.01 (1.8 s)

- **Texte prononcé** : Personne ne sait d'où vient la règle.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : PERSONNE · NE · SAIT · D'OÙ · VIENT · LA · RÈGLE
- **Effets sonores et musique** : —

### s3p2 · 00:21.01 → 00:23.73 (2.7 s)

- **Texte prononcé** : Un soir, la vieille bibliothécaire m'a murmuré
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : UN · SOIR · LA · VIEILLE · BIBLIOTHÉCAIRE · M'A · MURMURÉ
- **Effets sonores et musique** : —

### s3p3 · 00:23.73 → 00:27.01 (3.3 s)

- **Texte prononcé** : : le prénom d'une mère, c'est la femme qu'elle était avant toi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · PRÉNOM · D'UNE · MÈRE · C'EST · LA · FEMME · QU'ELLE · ÉTAIT · AVANT · TOI
- **Effets sonores et musique** : —

### s3p4 · 00:27.01 → 00:29.73 (2.7 s)

- **Texte prononcé** : Si tu l'appelles la nuit, c'est elle qui revient.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SI · TU · L'APPELLES · LA · NUIT · C'EST · ELLE · QUI · REVIENT
- **Effets sonores et musique** : —

## Scène 4 — Ma mère  (00:29.79 → 00:37.31)

> Ma mère, elle, oublie déjà tout. Le matin, elle me reconnaît encore, parfois. Le soir, elle cherche son prénom dans les tiroirs.

### s4p1 · 00:29.73 → 00:31.97 (2.2 s)

- **Texte prononcé** : Ma mère, elle, oublie déjà tout.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MA · MÈRE · ELLE · OUBLIE · DÉJÀ · TOUT
- **Effets sonores et musique** : —

### s4p2 · 00:31.97 → 00:34.49 (2.5 s)

- **Texte prononcé** : Le matin, elle me reconnaît encore, parfois.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · MATIN · ELLE · ME · RECONNAÎT · ENCORE · PARFOIS
- **Effets sonores et musique** : —

### s4p3 · 00:34.49 → 00:37.25 (2.8 s)

- **Texte prononcé** : Le soir, elle cherche son prénom dans les tiroirs.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : LE · SOIR · ELLE · CHERCHE · SON · PRÉNOM · DANS · LES · TIROIRS
- **Effets sonores et musique** : —

## Scène 5 — Le pont  (00:37.31 → 00:45.34)

> Cette nuit, elle a disparu. Je la retrouve sur le vieux pont, en chemise de nuit, perdue. Elle répète : qui je suis ? Qui je suis ?

### s5p1 · 00:37.25 → 00:40.21 (3.0 s)

- **Texte prononcé** : Cette nuit, elle a disparu. Je la retrouve sur le vieux
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : CETTE · NUIT · ELLE · A · DISPARU · JE · LA · RETROUVE · SUR · LE · VIEUX
- **Effets sonores et musique** : —

### s5p2 · 00:40.21 → 00:42.33 (2.1 s)

- **Texte prononcé** : pont, en chemise de nuit, perdue.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : PONT · EN · CHEMISE · DE · NUIT · PERDUE
- **Effets sonores et musique** : —

### s5p3 · 00:42.33 → 00:45.28 (2.9 s)

- **Texte prononcé** : Elle répète : qui je suis ? Qui je suis ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ELLE · RÉPÈTE · QUI · JE · SUIS ? · QUI · JE · SUIS ?
- **Effets sonores et musique** : —

## Scène 6 — Rose  (00:45.34 → 00:54.91)

> Alors je brise la règle. Je dis son prénom. Rose. Toutes les fenêtres du quartier s'allument. Ma mère se redresse. Ses yeux brillent. Elle me regarde comme un inconnu.

### s6p1 · 00:45.28 → 00:48.29 (3.0 s)

- **Texte prononcé** : Alors je brise la règle. Je dis son prénom.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ALORS · JE · BRISE · LA · RÈGLE · JE · DIS · SON · PRÉNOM
- **Effets sonores et musique** : —

### s6p2 · 00:48.29 → 00:49.17 (0.9 s)

- **Texte prononcé** : Rose.
- **Description** : « Rose. » (gros plan)
- **Sous-titres affichés** : ROSE

### s6p3 · 00:49.17 → 00:50.97 (1.8 s)

- **Texte prononcé** : Toutes les fenêtres du quartier s'allument.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : TOUTES · LES · FENÊTRES · DU · QUARTIER · S'ALLUMENT
- **Effets sonores et musique** : —

### s6p4 · 00:50.97 → 00:52.09 (1.1 s)

- **Texte prononcé** : Ma mère se redresse.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MA · MÈRE · SE · REDRESSE
- **Effets sonores et musique** : —

### s6p5 · 00:52.09 → 00:53.12 (1.0 s)

- **Texte prononcé** : Ses yeux brillent.
- **Description** : « Ses yeux brillent » (gros plan)
- **Sous-titres affichés** : SES · YEUX · BRILLENT

### s6p6 · 00:53.12 → 00:54.85 (1.7 s)

- **Texte prononcé** : Elle me regarde comme un inconnu.
- **Description** : « Elle me regarde comme un inconnu »
- **Sous-titres affichés** : ELLE · ME · REGARDE · COMME · UN · INCONNU

## Scène 7 — Le secret  (00:54.91 → 01:04.71)

> Dans sa tête, elle a vingt-cinq ans. Elle me confie un secret : demain, une jeune fille va déposer un bébé devant sa porte. Elle l'élèvera comme le sien. Elle l'appellera Sacha.

### s7p1 · 00:54.85 → 00:56.81 (2.0 s)

- **Texte prononcé** : Dans sa tête, elle a vingt-cinq ans.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DANS · SA · TÊTE · ELLE · A · VINGT-CINQ · ANS
- **Effets sonores et musique** : —

### s7p2 · 00:56.81 → 00:58.37 (1.6 s)

- **Texte prononcé** : Elle me confie un secret :
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ELLE · ME · CONFIE · UN · SECRET
- **Effets sonores et musique** : —

### s7p3 · 00:58.37 → 01:01.49 (3.1 s)

- **Texte prononcé** : demain, une jeune fille va déposer un bébé devant sa porte.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DEMAIN · UNE · JEUNE · FILLE · VA · DÉPOSER · UN · BÉBÉ · DEVANT · SA · PORTE
- **Effets sonores et musique** : —

### s7p4 · 01:01.49 → 01:02.97 (1.5 s)

- **Texte prononcé** : Elle l'élèvera comme le sien.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ELLE · L'ÉLÈVERA · COMME · LE · SIEN
- **Effets sonores et musique** : —

### s7p5 · 01:02.97 → 01:04.65 (1.7 s)

- **Texte prononcé** : Elle l'appellera Sacha.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ELLE · L'APPELLERA · SACHA
- **Effets sonores et musique** : —

## Scène 8 — Sacha  (01:04.71 → 01:10.71)

> Sacha, c'est moi. Personne ne me l'avait jamais dit. Son prénom gardait la seule femme qui s'en souvenait encore.

### s8p1 · 01:04.65 → 01:06.21 (1.6 s)

- **Texte prononcé** : Sacha, c'est moi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SACHA · C'EST · MOI
- **Effets sonores et musique** : —

### s8p2 · 01:06.21 → 01:07.73 (1.5 s)

- **Texte prononcé** : Personne ne me l'avait jamais dit.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : PERSONNE · NE · ME · L'AVAIT · JAMAIS · DIT
- **Effets sonores et musique** : —

### s8p3 · 01:07.73 → 01:10.65 (2.9 s)

- **Texte prononcé** : Son prénom gardait la seule femme qui s'en souvenait encore.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : SON · PRÉNOM · GARDAIT · LA · SEULE · FEMME · QUI · S'EN · SOUVENAIT · ENCORE
- **Effets sonores et musique** : —

## Scène 9 — Chaque soir  (01:10.71 → 01:24.05)

> Depuis, chaque soir, je dis Rose. Elle ne me reconnaît pas. Mais elle se souvient qu'elle m'a choisi. Deviens habitant de la ville : abonne-toi. Règle n°11, demain. Et toi, tu aurais prononcé son prénom ?

### s9p1 · 01:10.65 → 01:12.13 (1.5 s)

- **Texte prononcé** : Depuis, chaque soir,
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DEPUIS · CHAQUE · SOIR
- **Effets sonores et musique** : —

### s9p2 · 01:12.13 → 01:14.73 (2.6 s)

- **Texte prononcé** : je dis Rose. Elle ne me reconnaît pas.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : JE · DIS · ROSE · ELLE · NE · ME · RECONNAÎT · PAS
- **Effets sonores et musique** : —

### s9p3 · 01:14.73 → 01:16.77 (2.0 s)

- **Texte prononcé** : Mais elle se souvient qu'elle m'a choisi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : MAIS · ELLE · SE · SOUVIENT · QU'ELLE · M'A · CHOISI
- **Effets sonores et musique** : —

### s9p4 · 01:16.77 → 01:19.33 (2.6 s)

- **Texte prononcé** : Deviens habitant de la ville : abonne-toi.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : DEVIENS · HABITANT · DE · LA · VILLE · ABONNE-TOI
- **Effets sonores et musique** : —

### s9p5 · 01:19.33 → 01:21.49 (2.2 s)

- **Texte prononcé** : Règle n°11, demain.
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : RÈGLE · N°11 · DEMAIN
- **Effets sonores et musique** : —

### s9p6 · 01:21.49 → 01:25.05 (3.6 s)

- **Texte prononcé** : Et toi, tu aurais prononcé son prénom ?
- **Décor** : —
- **Personnages** : —
- **Actions et expressions** : —
- **Mouvement de caméra** : —
- **Éclairage** : —
- **Effets visuels** : —
- **Sous-titres affichés** : ET · TOI · TU · AURAIS · PRONONCÉ · SON · PRÉNOM ?
- **Effets sonores et musique** : —

## Carte finale

Après la dernière parole, fondu au noir puis la question s'affiche : « Et toi, tu aurais prononcé son prénom ? »

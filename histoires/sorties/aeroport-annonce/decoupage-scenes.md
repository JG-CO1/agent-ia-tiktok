# Découpage scène par scène — « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom » (A)

- **Minutage** : vraie voix (`minutage.json`). Durée totale 80,7 s, dont 1,5 s de queue après la dernière phrase (79,65 s).
- **Structure** : 10 scènes, 37 plans, 257 mots de narration à la première personne (Léo, adulte).
- **Voix** : voix narrateur déjà générée (`voix.mp3`), non modifiée ; décalage des mots −0,13 s.
- **Rendu** : 1080×1920 à 30 i/s, mode « cinéma » (ombres, profondeur de champ, bloom, étalonnage par plan). Monde 3D en blocs (Three.js dans Remotion), sans aucun logo, ni compagnie aérienne réelle, ni élément de jeu existant.

**Décor commun.** Un aéroport de nuit, sans nom :
- Terminal 1 : grand hall, baies vitrées sur la piste, comptoirs d'enregistrement avec écrans clients, file d'attente à potelets, rangées de sièges, bandeau de la règle « NE RÉPONDEZ JAMAIS À UNE ANNONCE QUI PRONONCE VOTRE PRÉNOM » au-dessus du hall, grand tableau des départs, haut-parleurs ronds au plafond ;
- contrôle de sûreté (portiques, tapis), puis un couloir vitré avec tapis roulant ;
- Terminal 2 : piliers, rampes lumineuses au plafond rangée par rangée, rangées de sièges, porte 7 avec son écran à palettes et sa baie, un avion au poste ;
- la cabine des annonces vitrée, en hauteur, avec sa lampe, son palier et son escalier ;
- dehors : la piste et le ciel de nuit, des avions aux feux clignotants.

Trois lumières : le présent (froid, néons blancs), le souvenir de 2002 (chaud, voile doré sur les bords, grain), et le terminal éteint (bleu nuit, clair de lune par les baies).

**Son commun.**
- Musique originale « Numbers », discrète sous la voix :
  - nappe et basse, tic-tac (S1–S4) ;
  - cordes pour le souvenir (S5) ;
  - tension quand les lumières s'éteignent (S6–S7) ;
  - nappe majeure, cordes majeures et thème pour la fin (S8–S10).
- Rumeur de hall en boucle (basse pendant le souvenir, coupée dans le noir), réacteurs au loin, coussin de vent dans le noir.
- Bruitages synthétisés pour ce monde (`video/public/sfx/aeroport/`), calés sur les mots : carillon d'annonce à trois notes suivi d'un grésillement, roulettes de valise, bip du portique, décollages, « clac » des rampes qui s'éteignent, ronronnement du retour du courant, pas, sanglots, vibration du téléphone.

**Sous-titres.** Gros, blanc à contour noir, mots-clés en jaune (prénom, annonce, voix, mère, maman, manteau, bleu, sept, enfant) ou en rouge (jamais, réponds, disparu), 2 lignes au maximum, à 70 % de la hauteur (y 1344).

---

## Scène 1 — La règle · 0,00 → 6,27 s (6,3 s) · 19 mots
- **Texte** : « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom. Jamais. Même si la voix insiste. »
- **Personnages** : Léo (manteau bleu, sac à dos, valise à roulettes, petit avion rouge accroché au sac), des voyageurs, les agents d'enregistrement.
- **Décor** : le hall du terminal 1 de nuit, les comptoirs « ENREGISTREMENT », le tableau des départs, le bandeau de la règle.
- **Action** : Léo traverse le hall avec sa valise et passe sous le bandeau « NE RÉPONDEZ JAMAIS À UNE ANNONCE QUI PRONONCE VOTRE PRÉNOM », puis s'éloigne vers la file.
- **Caméra** : 2 plans. Plan d'ensemble légèrement en contre-plongée qui garde le bandeau lisible au-dessus de Léo de dos, lent travelling avant (0,00) ; puis caméra qui suit Léo de dos à hauteur d'épaule, le manteau bleu et le porte-clés avion bien visibles (3,97).
- **Effets visuels** : étalonnage froid du présent, léger bloom sur les néons, vignette douce.
- **Transitions** : coupe franche à 3,97 s, puis à 6,21 s.
- **Son** : carillon d'annonce à trois notes à 0,40 s puis grésillement, roulettes de valise, un décollage lointain à 3,0 s, rumeur du hall, nappe et basse de « Numbers ».

## Scène 2 — L'annonce · 6,27 → 15,87 s (9,6 s) · 28 mots
- **Texte** : « Cette nuit, je prends le dernier vol pour rejoindre ma famille. Je n'ai donné mon prénom à personne. Pourtant, les haut-parleurs grésillent : passager Léo, présentez-vous porte sept. »
- **Personnages** : Léo, les agents d'enregistrement, des voyageurs dans la file.
- **Décor** : le hall, la file à potelets, le comptoir avec son écran client « PASSAGER : ***** », les haut-parleurs ronds du plafond, le tableau des départs.
- **Action** :
  - Léo rejoint le comptoir ;
  - au comptoir, l'écran client n'affiche que des étoiles à la place du nom ;
  - les haut-parleurs du plafond grésillent ;
  - le tableau des départs bascule sur « PASSAGER LÉO / PRÉSENTEZ-VOUS PORTE 7 » (à partir de 13,44 s, sur « passager »).
- **Caméra** : 4 plans. Plan large en plongée sur le hall et les comptoirs (6,21) ; plan moyen de Léo au comptoir, l'écran « ***** » lisible (9,29) ; plan large vers les comptoirs depuis l'autre bout du hall (11,17) ; plan large frontal sur le tableau « PASSAGER LÉO / PRÉSENTEZ-VOUS PORTE 7 » au-dessus du bandeau, Léo en pied au comptoir dessous (13,25).
- **Effets visuels** : ondes blanches autour des haut-parleurs pendant l'annonce ; les lignes de vols du tableau remplacées par l'annonce.
- **Transitions** : coupes franches sur la parole.
- **Son** : carillon à 12,41 s puis grésillement sur « grésillent », rumeur du hall, nappe mineure.

## Scène 3 — Personne n'entend · 15,87 → 23,75 s (7,9 s) · 21 mots
- **Texte** : « Je change de terminal. Même voix. Léo, porte sept. Autour de moi, personne ne lève la tête. Personne n'entend. Sauf moi. »
- **Personnages** : Léo, des voyageurs avec valises et chariots, qui ne lèvent jamais la tête.
- **Décor** : le portique de sûreté, le couloir vitré avec tapis roulant, puis le terminal 2 (piliers, rangées de sièges, enseignes « PORTES 5 À 8 », « PORTE 7 », baies sur les avions).
- **Action** : Léo passe le portique, suit le couloir vitré, arrive au terminal 2 ; l'écran de la porte 7 affiche lui aussi « PASSAGER LÉO / PRÉSENTEZ-VOUS PORTE 7 » ; autour de lui les voyageurs marchent sans réagir ; lui seul a entendu.
- **Caméra** : 4 plans. Plan moyen de face dans le portique (15,81) ; plan moyen de face qui recule devant Léo, debout sur le tapis roulant du couloir vitré (17,09) ; plan large en plongée sur le terminal 2 et la porte 7, Léo parmi les voyageurs (19,49) ; plan moyen de face, Léo entre les voyageurs, inquiet (21,89).
- **Effets visuels** : aucun ; le malaise vient des voyageurs indifférents.
- **Transitions** : coupes franches.
- **Son** : bip du portique à 16,55 s, carillon à 16,73 s puis grésillement, roulettes.

## Scène 4 — La voix · 23,75 → 31,39 s (7,6 s) · 26 mots
- **Texte** : « Au troisième appel, je m'arrête net. Cette voix, je la connais. C'est celle de ma mère. Quand j'étais petit, c'est elle qui faisait les annonces ici. »
- **Personnages** : Léo, des voyageurs.
- **Décor** : le terminal 2 ; au bout de l'allée, la cabine des annonces vitrée en hauteur, avec son enseigne « ANNONCES », son escalier, lampe éteinte.
- **Action** : au troisième carillon, Léo s'arrête net au milieu de l'allée (25,52 s, sur « net ») ; il reconnaît la voix ; la cabine est vide ; il la regarde de loin.
- **Caméra** : 4 plans. Plan moyen-large de dos, Léo arrêté entre les voyageurs et les chariots (23,69) ; **gros plan** de son visage, bouche ouverte (25,93) ; plan en contre-plongée sur la cabine vide (27,54) ; plan moyen de dos, Léo face à la cabine au bout de l'allée (28,64).
- **Effets visuels** : la cabine reste dans la pénombre, lampe éteinte.
- **Transitions** : coupes franches.
- **Son** : carillon à 23,93 s, coup de basse sur « net », roulettes qui s'arrêtent.

## Scène 5 — Le souvenir · 31,39 → 38,67 s (7,3 s) · 28 mots
- **Texte** : « À six ans, je me suis perdu dans cet aéroport. Toute une nuit. Un homme en manteau bleu m'a ramené jusqu'à elle. Je n'ai jamais vu son visage. »
- **Personnages** : Léo enfant (pyjama rouge, petit avion rouge en plastique à la main), l'homme au manteau bleu, toujours de dos.
- **Décor** : le même terminal 2 il y a vingt-quatre ans, désert, la cabine des annonces allumée au bout de l'allée.
- **Action** : l'enfant erre seul entre les sièges ; l'homme au manteau bleu lui prend la main et l'emmène vers la cabine ; on ne voit jamais son visage.
- **Caméra** : 3 plans. Plan moyen de face sur l'enfant seul dans l'allée (31,33) ; **le cadre de référence** : plan de dos, fixe, l'homme au manteau bleu et l'enfant main dans la main qui s'éloignent vers la cabine (34,77) ; plan large de dos sur les deux qui s'éloignent (36,89).
- **Effets visuels** : étalonnage chaud et doré, voile lumineux sur les bords de l'image, grain plus fort : c'est un souvenir.
- **Transitions** : coupe franche à 31,33 s ; le changement de lumière encadre le souvenir, retour au présent froid à 38,61 s.
- **Son** : cordes de « Numbers », rumeur du hall très basse, petits pas de l'enfant puis pas de l'homme.

## Scène 6 — Je réponds · 38,67 → 46,63 s (8,0 s) · 23 mots
- **Texte** : « Alors je fais ce qu'il ne faut jamais faire. Je réponds. Oui, c'est moi. Et les lumières du terminal s'éteignent, une à une. »
- **Personnages** : Léo, des voyageurs (ils disparaissent avec la lumière de leur rangée).
- **Décor** : le terminal 2, un pilier avec haut-parleur, le café, les portes 5 à 8, les rampes de lumière du plafond rangée par rangée.
- **Action** : Léo se tourne vers le haut-parleur du pilier et répond « Oui, c'est moi » ; à partir de 43,91 s, les rampes s'éteignent une rangée après l'autre, du fond du terminal (côté cabine) vers la caméra, jusqu'à 46,43 s.
- **Caméra** : 3 plans. Plan moyen de dos face au pilier et à son haut-parleur (38,61) ; plan moyen de face, Léo qui répond (41,49) ; **plan large** dans l'axe du terminal, Léo en pied, petit, au milieu des sièges, les rangées du plafond au-dessus de lui pour voir la vague d'extinction (43,53).
- **Effets visuels** : ondes autour du haut-parleur du pilier ; extinction rangée par rangée ; le terminal passe au bleu nuit, clair de lune par les baies.
- **Transitions** : coupes franches ; la lumière change à l'intérieur du dernier plan.
- **Son** : carillon à 39,05 s, montée de la tension, un « clac » par rangée qui s'éteint (de 43,91 à 46,43 s), souffle grave à 46,23 s ; la rumeur du hall se coupe, un souffle de vent prend le relais.

## Scène 7 — Porte sept · 46,63 → 55,07 s (8,4 s) · 28 mots
- **Texte** : « Porte sept, les écrans affichent une date d'il y a vingt-quatre ans. Sous les sièges, un petit garçon pleure, un avion en plastique dans la main. Mon avion. »
- **Personnages** : Léo, le petit garçon (lui-même enfant).
- **Décor** : la porte 7 dans le noir, son écran à palettes, la baie sur la piste et l'avion au poste, les rangées de sièges.
- **Action** : Léo arrive à la porte 7 ; l'écran affiche « PORTE 7 » et « 13/12/2002 » ; sous les sièges, le petit garçon pleure, l'avion rouge en plastique dans la main ; le même avion pend au sac de Léo.
- **Caméra** : 5 plans. Plan moyen de dos, Léo devant la porte 7 et l'avion (46,57) ; plan sur l'écran à palettes, lisible, Léo en pied dessous (47,65) ; plan bas au ras des sièges sur l'enfant (50,09) ; **gros plan** de l'enfant et de l'avion dans sa main (52,29) ; **gros plan** du porte-clés avion sur le sac de Léo (54,05).
- **Effets visuels** : palettes jaune orangé sur fond noir ; lumière bleue de nuit, une lueur froide près de l'enfant.
- **Transitions** : coupes franches ; les deux gros plans se répondent (le même avion).
- **Son** : pas de Léo dans le noir, sanglots très doux sur « pleure », tension qui retombe.

## Scène 8 — Le manteau · 55,07 → 64,55 s (9,5 s) · 35 mots
- **Texte** : « Je baisse les yeux sur mon manteau. Il est bleu. Je prends sa petite main et je le ramène jusqu'à la cabine des annonces. Derrière la vitre, une jeune femme se lève en pleurant. Maman. »
- **Personnages** : Léo, l'enfant, la mère jeune (dans la cabine).
- **Décor** : la porte 7, l'allée du terminal 2 dans le noir, la cabine des annonces allumée, sa lampe, son escalier.
- **Action** : Léo baisse les yeux sur son manteau bleu ; il prend la main de l'enfant ; ils remontent l'allée vers la cabine ; derrière la vitre, la jeune femme se lève et descend l'escalier en courant.
- **Caméra** : 5 plans. Plan moyen de Léo qui regarde son manteau (55,01) ; plan moyen en plongée par-dessus l'enfant, Léo de face, ému, qui lui tend la main (57,49) ; **le même cadre qu'en S5** (58,61), à l'identique : de dos, l'homme au manteau bleu et l'enfant vers la cabine, c'est Léo ; plan moyen sous la cabine allumée (60,97) ; plan large vers la cabine, Léo et l'enfant de dos en pied, la mère en haut derrière la vitre puis qui sort sur le palier (62,69).
- **Effets visuels** : la lampe de la cabine fait un halo chaud dans le noir bleu.
- **Transitions** : coupes franches ; le cadre répété fait la révélation.
- **Son** : nappe majeure et cordes majeures, pas de Léo et de l'enfant, sanglot doux sur « pleurant », pas de la mère qui court.

## Scène 9 — Le message · 64,55 → 73,15 s (8,6 s) · 28 mots
- **Texte** : « Quand je me retourne, l'enfant a disparu. Les lumières reviennent. Mon téléphone vibre. Maman, qui m'attend à l'arrivée : l'homme au manteau bleu avait tes yeux, tu sais. »
- **Personnages** : Léo seul, puis les voyageurs qui reviennent avec la lumière.
- **Décor** : sous la cabine des annonces, le terminal 2 qui se rallume.
- **Action** :
  - Léo se retourne : il ne reste qu'une poussière de lumière là où était l'enfant ;
  - les rampes se rallument rangée par rangée de 67,14 à 68,04 s et les voyageurs réapparaissent ;
  - son téléphone vibre ;
  - message de « Maman », « à l'arrivée » : « L'homme au manteau bleu avait tes yeux, tu sais. » (à partir de 69,36 s).
- **Caméra** : 4 plans. Plan moyen de Léo qui se retourne (64,49) ; plan large dans l'axe du terminal vers la cabine, Léo en pied, seul dessous : le noir bleu bascule en pleine lumière quand les rampes du plafond se rallument (66,73) ; plan moyen de face, téléphone en main (68,09) ; **gros plan** du téléphone, le message lisible pendant 3,9 s (69,17).
- **Effets visuels** : poussière lumineuse à la place de l'enfant ; retour de l'étalonnage du présent.
- **Transitions** : coupes franches.
- **Son** : ronronnement du courant qui revient (trois fois en cascade), retour de la rumeur du hall, vibration du téléphone à 68,62 s, thème de « Numbers » sur « Maman ».

## Scène 10 — Pour l'enfant · 73,15 → 79,65 s (6,5 s, queue jusqu'à 80,7 s) · 21 mots
- **Texte** : « Ici, les annonces ne t'appellent pas pour toi. Elles t'appellent pour l'enfant que tu étais. Et toi, tu aurais répondu ? »
- **Personnages** : Léo.
- **Décor** : la porte 7 et sa baie sur la piste de nuit, ses feux, l'avion du dernier vol.
- **Action** : Léo, de dos, regarde la piste par la baie ; le petit avion rouge se balance à son sac ; à la fin, l'avion du dernier vol décolle derrière la baie.
- **Caméra** : 3 plans. Plan moyen de dos devant la baie (73,09) ; plan moyen de dos, le porte-clés avion au premier plan du sac (75,37) ; plan large final, Léo en pied, petit, devant la baie et l'avion qui décolle, lent mouvement latéral (77,49).
- **Effets visuels** : feux de piste et feux clignotants de l'avion dans la nuit.
- **Transitions** : coupes franches ; dernier plan tenu jusqu'à la fin.
- **Son** : décollage à 72,78 s, réacteurs, nappe majeure, cordes et thème qui s'éteignent doucement sur la queue.

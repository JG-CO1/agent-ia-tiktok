# « Niveau 99 » : mise en scène du film et de ses Shorts

Texte, personnages et consignes de Gabriel : `docs/NIVEAU-99-FILM.md` (il fait foi). Ici : comment on le MONTRE. Une seule fabrique de décors, deux cadrages.

| Vidéo | Récit | Format | Images |
|---|---|---|---|
| Film | `longue-niveau99` | 1920x1080 | ses 5 scènes : 0 = avant le carton, 1 à 4 = les chapitres |
| Short 1 | `niveau99-ep1` | 1080x1920, 88 s, sa propre voix | lieux `maison`, `borne`, `rue` |
| Shorts 2, 3, 4 | extraits du film | 1080x1920 | mêmes gestes, mêmes instants que le film, caméras verticales |

## 1. La loi du film : la couleur, c'est la mémoire
- **Plus le niveau monte, plus la couleur s'en va.** `vide(n)` va de 0 (niveau 0) à 1 (niveau 99) : habits, peau et cheveux perdent leur couleur, la petite lumière des yeux s'éteint, le corps devient raide. Nino au niveau 0 est la tache jaune la plus vive de l'image ; à 97 son jaune n'est presque plus qu'un gris chaud. On doit VOIR ce qu'il perd sans le lire.
- **Quand on rend un souvenir, la couleur revient**, en onde, depuis la main qui reçoit.
- **Le rouge n'existe qu'une fois** : l'écharpe. Aucun autre rouge nulle part (ni voiture, ni brique, ni braise, ni bouton, ni bouche criarde) : braises et lampes ambre, tomates des pâtes remplacées par du beurre et du basilic, briques en pierre ocre ou bleutée. Mesuré au rendu.
- **L'or n'existe que pour la dernière bille.** Les billes ordinaires sont blanc-bleuté.
- **Ni sang, ni arme, ni corps à terre.** Mourir = le chiffre clignote trois fois (lentement, 3 flashs par seconde au plus), sa lumière s'éteint, la couleur quitte le corps du haut vers le bas, il reste debout.
- **Jamais trop sombre** : le film sera vu sur une télé. La nuit est bleue et lisible, une source chaude dans chaque plan, visages éclairés.

## 2. Les objets qui reviennent (une seule fonction chacun, dans le socle)
- **Le chiffre** : des nombres en volume, blanc ivoire lumineux, halo bleu clair, qui flottent au-dessus de la tête et se tournent vers la caméra. Très lisibles : jamais coupés par le bord, jamais cachés par un mur, une porte, le bandeau ou le sous-titre. Il change comme un compteur à rouleau. Celui de Nino : 0, puis 1, 9, 41, 97, 98.
- **La bille** : verre lumineux de la taille d'une mandarine ; on devine une petite scène dedans (silhouettes en ombre). Elle sort de la paume, tourne une fois, s'envole ; le ciel de la ville est plein de petites lumières bleutées : les souvenirs que tout le monde a donnés.
- **La bille dorée** : plus grosse, elle RESPIRE (un battement lent, 0,5 par seconde). Dedans, une toute petite silhouette jaune. On la devine dès le chapitre 1, on la comprend au chapitre 4.
- **Les cent souvenirs** : à un moment, le torse de quelqu'un devient transparent : cent billes rangées, une dorée tout en bas, qui tient les autres.
- **La Borne** : colonne de pierre claire, haute comme un adulte, une main creusée dedans, un cadran de verre qui affiche « +1 ». Belle et ancienne, pas un distributeur.
- **L'écharpe rouge** : tricot d'enfant maladroit, un seul tour de cou trop serré, deux bouts qui n'arrivent même pas à la poitrine. Une petite étiquette cousue au bout, toujours vue de dos ; au chapitre 4, elle se retourne : « LOU ».
- **Le poing** : même cadre à chaque fois (deux poings au centre, un grand et un petit, l'un attend, l'autre arrive). Il revient six fois : le soir (chap. 1), sous la pluie, devant la photo (vide), le 99 (chap. 3 et 4), le petit lit, et à la fin vers la caméra.
- **La photo** : Elio et Nino, au dos ou dessous « ELIO & MINUS ». Après la Borne, le second nom s'est effacé : « ELIO &          ». Au chapitre 3, il n'y a plus aucun nom.
- **La tour** : on la voit au bout de TOUTES les rues dès le premier plan de ville, elle touche les nuages ; dans ses fenêtres, de bas en haut : 20, 40, 60, puis une seule lumière.

## 3. Les personnages (allure fixe, dans `commun.ts`)
- **Nino**, 11 ans : cheveux bruns en bataille, sweat à capuche jaune vif, jean retroussé, baskets blanches, une dent de travers dans le sourire. Échelle 0,72.
- **Elio**, grand frère, 19 ans : mêmes cheveux, même nez, veste bleu nuit, manches relevées, niveau 61 (couleurs un peu passées), sourire rare et doux. Échelle 1,02.
- **Le 99** : immense (échelle 1,75, il se courbe pour passer une porte), long manteau gris jusqu'aux chevilles, col relevé, visage jeune et vide, cernes, cheveux cendrés en mèche. `taille(n)` le fait rapetisser de 99 à 0 au chapitre 4 : à 0, un garçon de vingt ans, échelle 1,0, le manteau trop grand pour lui, les couleurs revenues. Ce n'est jamais un monstre : ses gestes sont lents, presque polis.
- **Le boulanger**, 30 : large, tablier blanc, moustache, un vrai four à pain en briques OCRE sanglé sur le dos, braise ambre, cheminée qui fume.
- **La voisine**, 44 : petite dame en robe de chambre mauve à chaussons ; son fils, 6 ans, bonnet vert à pompon, niveau 0.
- **Bako**, 20 : énorme, en débardeur marron, bosses et pansements partout, sourire d'enfant ; il se cogne et ne le remarque pas.
- **Le 40** : grand, sec, manteau de cuir brun, un bandeau remonté sur le front, visage qui ne fixe jamais personne ; il frappe l'air au moindre mouvement (mains nues).
- **La 60** : haute, manteau bleu pétrole de gardienne, cheveux blancs tirés, un vieux téléphone à cadran au bout d'un cordon autour du cou.
- **La mère de Nino** : la quarantaine, chignon défait, pull à grosses mailles vert d'eau ; on ne l'entend jamais.
- **La ville** : douze habitants avec leur chiffre, chacun un tour de force tranquille (un frigo sous le bras, une fontaine portée comme un sac, un saut par-dessus un toit) et l'air de chercher quelque chose.

## 4. Règles d'image
- `docs/ORDRES-REEL-23-DEC.md` fait foi : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, chiffre compris ; un gros plan sur quatre au plus, 1,5 s au plus.
- **Film** : un plan nouveau toutes les 3 à 5 s, une relance toutes les 30 s au moins (révélation, chute, changement de lieu ou de lumière) ; sous-titres en bas : rien d'important sous 80 % de la hauteur. Les silences du texte sont des moments de jeu : quelque chose de petit y vit (une fourchette qui tourne encore, une goutte, une respiration).
- **Shorts** : un plan toutes les 2 à 3,5 s ; sous-titres vers 73 % de la hauteur, visages et chiffres au-dessus de y = 1230 ; rien d'important dans les 12 % du haut ni les 20 % du bas.
- **Chaque décor marche dans les deux cadrages** : plafonds hauts ou ouverts, murs derrière la caméra escamotables, profondeur en largeur ET en hauteur. Jamais un décor refait pour le vertical : seule la caméra change.
- Deux panneaux d'histoire au moins par décor, en français correct. Aucun logo, aucune marque, aucun élément de Roblox, FiveM ou GTA.
- Aucun chiffre en secondes : tout se cale sur les mots, par les repères nommés de `histoire.ts`.

## 5. Les lieux, passage par passage
### `maison` (petit appartement au rez-de-chaussée, cuisine ouverte, porte d'entrée au fond, au centre ; chambre à gauche)
Table ronde à nappe claire qui tombe assez bas pour cacher un enfant ; lampe basse ; la fenêtre donne sur la rue et la tour ; toises au mur avec « NINO 0 » et « ELIO 61 » ; panneau brodé « ICI ON SE SOUVIENT ».
- **ouverture** (film et Short) : image 0 en plein mouvement : la porte s'ouvre d'un coup, le vent entre, la lampe se balance, les serviettes volent ; Elio de dos, 61, tout petit face au 99 plié dans l'encadrement ; les deux chiffres se font face. Puis de face Elio, puis le 99 qui se redresse, son chiffre monte dans l'image. « Quatre secondes » : les quatre images-éclairs du combat, sans le résoudre. « Niveau zéro » : sous la table, Nino et son gros 0. Le carton « NIVEAU 99 » se pose sur la silhouette dans la porte.
- **poing** : le soir, bord du lit, Elio en chaussettes tend le poing, Nino arrive en courant et saute pour l'atteindre ; la photo « ELIO & MINUS » au mur, bien lisible.
- **doree** : sur le toit ou à la fenêtre, Elio ouvre sa main : la bille dorée éclaire les deux visages ; Nino se penche, son reflet jaune se superpose exactement à la petite silhouette dedans (indice, sans insister).
- **pates** : la fourchette s'arrête, les fils des pâtes tournent encore ; Toc. Toc. Toc. (l'eau du verre tremble) ; dehors les réverbères s'éteignent un par un en venant vers la maison ; Elio change de visage.
- **manteau** : vu de sous la table : des chaussures immenses, le bas du manteau ; on remonte lentement ; l'écharpe ; puis le 99. Dans le film, il parle : la bille dorée luit à travers la poitrine d'Elio, le 99 la regarde comme on regarde une fenêtre allumée.
- **quatre** : un chronomètre discret « 0:01 » à « 0:04 » (autre dessin que les niveaux). 1 : Elio frappe, l'air fait une onde, les meubles s'envolent, les vitres vibrent. 2 : le 99 n'a pas bougé, une mèche bouge à peine, tout ce qui volait retombe autour de lui. 3 : la bille dorée sort d'Elio toute seule. 4 : la main se referme dessus, il fait gris. Elio reste debout, le poing encore tendu, les yeux tournés vers la table.
- **pleure** : vu de sous la table : le 99 s'agenouille, il est si grand qu'il doit poser la joue près du sol ; sa main avance, s'arrête à dix centimètres de Nino, tremble ; dans son autre poing fermé la bille dorée brille plus fort ; une larme ; il la touche, la regarde sur son doigt (film : « C'est quoi, ça ? »). Il part à reculons, se cogne à la porte, laisse la nuit entrer.
- **photo** : même cadre que « poing », le côté d'Elio est vide. Le nom s'est effacé sur la photo. Nino tend le poing. Il cherche. Au fond, flou, Elio éteint, debout, quelqu'un a posé une couverture sur ses épaules.
- **mere** (film, chap. 3) : matin, Nino descend, 41, jaune passé ; une femme en pull vert d'eau laisse tomber un bol, pleure, ouvre les bras ; il la contourne poliment, comme une inconnue.
- **toi** (Short) : regard caméra, silence, le poing vers nous, puis la fenêtre derrière lui : la tour, une lumière s'allume, un « 20 ».

### `rue` (la rue en pente douce entre la maison et la place ; la boulangerie, chez la voisine, l'école, la tour au bout)
Panneaux : « UN SOUVENIR = UN NIVEAU », « ÉCOLE », « BOULANGERIE DEPUIS… » (la suite a été oubliée), « NE DONNEZ RIEN À PERSONNE ».
- **ville** : grand plan qui descend du ciel plein de lumières vers la rue ; douze habitants, douze chiffres, douze prouesses ; Nino passe au milieu, le seul 0, la seule couleur vive.
- **boulanger** : il marche, le four fume dans son dos, il sort un pain, le sent, ne comprend pas ce qu'il sent ; Nino le regarde ; il croque : rien.
- **voisine** : elle soulève une voiture d'une main pour ramasser un ballon ; son fils lui dit bonjour ; elle s'accroupit, gentille, polie : « comment tu t'appelles ? » ; le petit sourire du fils tombe un peu. Le même geste trois matins de suite (même cadre, le bonnet change).
- **vide** : Nino face caméra, la rue derrière lui se décolore par vagues ; à « sauvegarde », il nous tend une petite bille : elle porte une étiquette « SAUVEGARDE ».
- **zero** : la cour, un cercle d'enfants avec des petits chiffres, un gros « 0 » à la craie sur son cartable ; Elio l'attend à la grille.
- **lendemain** : toute la rue devant la maison, des chiffres énormes ; Nino demande ; les têtes baissées, plan sur trente paires de chaussures ; la voisine montre la tour : 20, 40, 60 s'allument l'un après l'autre.
- **depuis** (fin du film) : matin clair, les couleurs reviennent de porte en porte ; la voisine crie le prénom de son fils (sans son), il court ; le boulanger croque son pain et pleure de rire ; sur la place, Elio éteint, debout, le poing tendu : les enfants le tapent en passant.
- **reponds** (fin du film) : le soir, Nino, le poing tendu vers la caméra, trois secondes de silence. Il attend vraiment.

### `borne` (la place ronde, la Borne au centre, vieux mur de pierre, école en face, ciel des oubliés)
- **regle** : une dame pose la main, la bille sort, tourne, s'envole ; « +1 », le rouleau monte, un banc craque sous son doigt ; elle cherche le prénom du chien qu'elle tient en laisse.
- **cent** : le torse transparent, cent billes, la dorée au fond ; quelqu'un donne une bille à un autre : son chiffre descend, il le regrette, tout le monde recule d'un pas.
- **premier** : Nino pose la main, trop petite pour l'empreinte ; la bille sort, il a le temps de voir dedans.
- **pluie** : on entre dans la bille : l'école sous la pluie, un petit Nino de six ans sous l'auvent ; Elio (quatorze ans) arrive en courant, trempé, un petit ciré jaune à la main avec une étiquette « MINUS » ; il tend le poing. Le mot s'efface de l'étiquette pendant que la bille s'éloigne.
- **non** : retour : Nino saute pour rattraper la bille, ses doigts la touchent, elle passe ; « +1 », le 0 devient 1.
- **mur** (effet) : il serre le poing : l'onde part de ses pieds, le mur se fend du sol au ciel, la fissure dessine presque un éclair, un pan glisse, la poussière est dorée par le soir ; il sourit… puis il regarde sa main.
- **neuf** (chap. 2) : trois jours en un seul mouvement de caméra qui tourne autour de la Borne : le jour, la nuit, le vélo, la cuisine de la grand-mère, maman qui chante au bord du lit (aucun son de sa voix : le son s'éteint) ; 1, 3, 6, 9.
- **encore** (chap. 3) : même mouvement, mais il ne regarde plus les billes ; son jaune s'en va ; 41.
- **cent-un** (fin du film) : nuit, la place vide, la Borne s'allume toute seule ; toutes les lumières du ciel penchent vers elle ; le cadran cherche… « 100 ». Noir.

### `bako` (la tour vue d'en bas, l'escalier, puis le premier étage : une halle immense, sol de pierre fissuré, à moitié ouverte sur le vide et les nuages)
- **tour** : contre-plongée qui monte, monte, les nuages, encore la tour. Panneau : « 1er ÉTAGE : FRAPPEZ FORT ».
- **neuf-face-a-vingt** : Bako entre en se cognant au linteau, sans s'en apercevoir, il rit ; Nino a l'air d'un moustique.
- **coups** : le vent des coups suffit : Nino vole, roule, se relève deux fois (jamais de choc visible sur son corps ; il glisse, la poussière fait le reste) ; la voix d'Elio : tout ralentit, un souvenir bleu passe.
- **compris** : trois bosses, trois cognes, trois sourires ; le bord ; la fissure.
- **chute** : il frappe, le sol s'ouvre en étoile ; ses yeux s'arrondissent ; il tombe… Nino l'attrape. Un enfant qui tient un géant au-dessus des nuages : LE plan du chapitre.
- **peur** : assis tous les deux au bord, pieds dans le vide, le géant regarde ses mains trembler ; « son petit frère » : le vent, les deux silhouettes, la tour au-dessus.

### `etages` (deuxième étage : la galerie aux cent cadres vides ; troisième étage : le palier au téléphone)
- **quarante** : il frappe un rideau, une mouche, son ombre ; les cadres au mur n'ont plus de visages ; Nino décroche un grand miroir et avance caché derrière ; le 40 s'arrête, penche la tête, le reflet aussi ; il pose la main sur la vitre. En partant, il est encore là.
- **soixante** : trois chutes en trois plans (même cadre, de plus en plus près) ; le téléphone sonne, la lumière du cadran bat ; Nino décroche ; elle écoute sans comprendre, ses genoux plient ; sa main, elle, serre le combiné.
- **qui** : elle demande le nom. Trois secondes : Nino ouvre la bouche. Rien. Le vent dans l'escalier.
- **grand** : la photo dans ses deux mains : plus aucun nom, le grand est devenu une silhouette grise.

### `sommet` (dernier étage : une chambre d'enfant immense et vide, un lit trop petit, des dessins effacés aux murs, le ciel par le toit ouvert)
- **porte** : 97, presque sans couleur, pousse la porte ; le 99 assis sur le petit lit se lève, se lève encore ; il s'approche ; Nino serre les poings ; le poing tendu.
- **reponse** : même cadre que tous les poings, 97 et 99 au-dessus. « Né prêt » : le premier jaune revient sur sa manche.
- **bille** : la main s'ouvre ; la dorée respire ; on voit enfin la petite silhouette : c'est lui.
- **frapper** : le poing de Nino chargé d'air, la chambre tremble ; il pourrait ; il baisse le bras ; il regarde l'écharpe.
- **donner** : il ouvre sa main, donne ; 97 → 98 et 99 → 98 ensemble, dans le même plan.
- **tous** : la porte s'ouvre : Bako, le 40, la 60, le boulanger, la voisine, toute la rue ; les billes traversent la chambre comme des lucioles ; 90, 60, 30, 10 : il rapetisse, le manteau s'affaisse, la couleur monte (effet du chapitre).
- **lou** : à zéro, un garçon de vingt ans ; il serre l'écharpe ; l'étiquette se retourne ; il pleure, il sait pourquoi. Bako lui pose la main sur l'épaule.
- **lit** : dans la bille : une petite chambre du soir, vue depuis un berceau ; Elio, huit ans, yeux énormes, pose son poing contre une main minuscule.
- **pas-pret** : l'aube sur les nuages, Nino tient la bille contre lui, il redevient jaune ; il ne sourit pas.

## 6. Le son
Musique originale du studio, « melancolique », volume 0,40 (consigne permanente du 26 décembre 2026), coupée net au premier « Toc », de retour à la Borne dans le film, et dès que le 99 se baisse dans le Short n°1 (30 s sans musique, c'est trop pour un Short) ; coupée aussi 0,8 s juste avant la chute de chaque Short et de chaque chapitre du film ; un seul motif de quatre notes pour le poing (Né prêt), qui manque quand il manque la réponse. Un son par objet : la bille (verre frotté), le rouleau (clic de bois), la Borne (note grave). Silence vrai pendant les silences du texte. Aucun mot dans les bruitages, aucune musique du commerce.

## 7. Ouvertures (trois idées écrites avant de rendre)
Short 1 : (1, gardée) la porte s'ouvre d'un coup, 61 face à 99, bandeau « 61 CONTRE 99 » ; (2) sous la table, quatre jambes, deux chiffres reflétés dans le carrelage ; (3) la sonnette, vue de l'intérieur, qui sonne toute seule.
Film : la même porte, sans bandeau, en largeur : le salon entier, les deux chiffres aux deux bords de l'image.

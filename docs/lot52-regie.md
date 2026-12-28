# Lot 52 (9 janvier 2027) : direction des trois vidéos

> **Ouverture : plus de « Dans cette ville… » / « Dans ma ville… ». Hook propre à l'histoire, caméra très large puis de plus en plus près, comme un drone** (consigne de Gabriel, 28 déc. 2026 : `docs/OUVERTURE-HOOK-ET-CAMERA.md`). Elle prime sur ce qui suit.

Lis d'abord `docs/BRIEF-MONDE-3D.md` (contrat commun), `docs/MISSION-MONDE-3D.md`, `docs/ORDRES-REEL-23-DEC.md`, les rappels en tête de `docs/lot47-regie.md` et de `docs/lot49-regie.md`, puis la section de TA vidéo. Aucun logo, aucune marque.
Voix : à générer après la recharge ElevenLabs. Avant cela, minutage estimé (`python3 scripts/longue/estimer.py <id>`) : rien en secondes en dur, tout sur `mot(scène, k)`.
Un bras montré seul sort toujours du bord du cadre. La caméra ne traverse ni mur, ni meuble, ni borne (`controle-camera.ts` avant de rendre).

## A — `arcade-souvenir` (monde `arcade`, dossier `conte/arcade/`)
**Lieux** : 1) la salle d'arcade : sous-sol bas et profond, moquette à étoiles, une vingtaine de bornes inventées (aucun jeu existant, aucun personnage connu : à l'écran, seulement des formes, des chiffres, des petits blocs), néons violets et turquoise, plafond en miroir, enseigne « SALLE D'ARCADE », panneau « 1 PARTIE = 1 SOUVENIR » ; 2) le jardin et la cabane (souvenir : soleil bas, planches de travers, deux seaux en guise de casques).
**Acteurs** : Côme (12 ans, narrateur, cheveux noirs courts, veste de survêtement vert menthe, un vieux pansement au coude) ; Naël (12 ans, boucles châtain, sweat orange trop grand, **le même pansement au même coude**) ; quelques joueurs au fond, chacun absorbé par son écran.
**La star : la borne.** Haute, ronde, un seul grand œil d'écran, une fente lumineuse qui sourit à peine ; pas méchante, gourmande. Les **souvenirs** sont des boules de lumière grosses comme une balle, avec une scène minuscule qui bouge dedans : blanc pâle pour les petits, dorées pour les grands.
**Jamais d'argent, jamais de mise, jamais de gain à emporter** : on joue pour le score. Oublier n'est pas une maladie : ce qui est mangé manque, et on peut le rendre.
- Image 0 : la boule s'étire entre la main de Côme et la fente comme un chewing-gum, claque, disparaît ; on a eu le temps d'y voir un bout de gâteau d'anniversaire. 2e plan (1,2 s) : la borne mâche, ses lampes montent et descendent. 3e : Côme se gratte la tête, cherche, ne trouve pas. Bandeau « ELLE A MANGÉ QUOI ?! ».
- « La salle » : on descend l'escalier avec lui ; trois mains se posent sur trois vitres, trois petites lumières partent.
- « Des petits » : trois boules en trois coupes : un mardi (parapluie, arrêt de bus), une copie de maths, un brocoli ; il agite la main : au revoir.
- « Le record » : ses mains volent sur les manettes, le score grimpe sur son visage ; Naël, à la borne d'à côté, l'encourage : **on le voit dès ce plan**, au deuxième regard seulement. L'écran s'arrête : « UN PLUS GROS ? », « OUI », « NON ».
- « Oui » : le doigt au-dessus du bouton ; la boule qui sort est dorée, énorme, elle éclaire tout le plafond en miroir. Il ne la regarde pas : il regarde le score.
- « Battu » : confettis de lumière, chiffres géants, Naël saute, lui prend l'épaule. Côme se retourne. Tout le son tombe. « On se connaît ? »
- « La cabane » : le visage de Naël éclairé par l'écran ; dans l'écran, deux petits avec des seaux sur la tête, dans une cabane ; un pixel après l'autre, l'image file vers la fente. Il regarde l'écran, il regarde Côme, il a compris.
- « Bouge pas » : il s'assoit, remonte sa manche (le pansement), pose sa main. Une heure en quatre images : il perd, il perd, il perd, il s'accroche ; à chaque partie, une boule dorée quitte sa main à lui, et il sourit un peu moins.
- **EFFET : « tout revient »** : la borne cale, tousse, et rend tout : des centaines de boules dorées jaillissent de la fente et tournent autour de Côme comme des lucioles, chacune avec eux deux dedans (la cabane, un vélo, un fou rire en classe, une flaque), le plafond en miroir les double ; elles entrent dans sa poitrine une par une. 4 s, le plan le plus fort.
- « Poliment » : plan moyen à deux, entiers. Naël se retourne, gentil sourire d'inconnu. La lumière de l'écran derrière lui s'éteint.
- « Les siens » : on revoit la main de Naël sur la vitre, en une seconde ; Côme regarde le pansement de Naël, puis le sien. Plus de musique.
- « Salut » : il s'essuie les yeux, tend la main. Naël hésite, la serre. Au sol, une dernière petite boule a roulé sous la borne ; elle s'allume.
- Question : le jardin, soleil bas ; les deux clouent une planche de travers, un seau sur la tête chacun.
**Musique** « melancolique », coupée net sur « On se connaît ? » (les deux fois). Miniatures : 1 = Côme, fier et perdu, la boule dorée étirée entre sa main et la borne (« J'AI OUBLIÉ QUI ? ») ; 2 = la borne de face, œil allumé, une boule dorée dans la fente avec deux petites silhouettes dedans (« ELLE MANGE TOUT »). Ne montre jamais le visage de Naël sur les miniatures.

## B — `regle-pas` (monde `pas`, dossier `conte/pas/`)
**L'élément aimé du public : la mer** (première vidéo de la chaîne). Même bord de mer que `regle-mer` et `plage-dos-mer` dans l'esprit (grande plage, digue, maisons claires, phare au loin), un décor à elle : marée basse du matin, sable doré mouillé qui reflète le ciel, brume rose, dunes, cabines rayées ; l'école au bout de la plage, porte bleue.
**Acteurs** : Lison (12 ans, narratrice ; 7 ans dans les souvenirs : même frange rousse, ciré jaune, cartable vert plus grand qu'elle), Ruben (19 ans, très grand, bonnet gris, manteau de travail bleu, cernes discrets, mains dans les poches), le facteur (sacoche, moustache), quelques habitants qui marchent en évitant les traces des autres.
**La star : les pas.** Les traces restent pour toujours : la mer s'ouvre en deux autour de chacune. Celles de Ruben sont immenses et très serrées ; **à côté, à moitié effacées par le reflet, des toutes petites** : visibles dès le premier plan pour qui regarde, montrées seulement à « à côté ».
**Panneau** « RÈGLE N°37 » : deux semelles barrées ; dessous « CE SONT LES SIENS ».
- Image 0 : la vague fonce, se fend autour d'une empreinte géante, puis d'une autre ; la caméra glisse au ras du sable entre deux petits murs d'eau. 2e plan (1,1 s) : deux pieds nus d'enfant s'arrêtent pile devant la première. 3e : de haut, toute la plage : un chemin de pas qui coupe la mer en deux. Bandeau « ELLE FAIT LE TOUR ?! ».
- « Règle n°37 » : les gens zigzaguent sur la plage comme dans un jeu de marelle ; un monsieur pose un orteil dans la trace d'une dame, éclate en sanglots, retire l'orteil, plus rien.
- « Le facteur » : le toit, il est à quatre pattes sur le faîte, la sacoche au cou ; un vrai chat le regarde, consterné.
- « Quarante-sept » : souvenir : la petite et le géant sur la plage du matin, elle trottine devant ; la cloche de l'école sonne au loin.
- « Avance » : elle tire sur sa manche à deux mains, il se laisse tirer.
- « Septembre » : le quai du bus, une main levée derrière la vitre ; puis la plage, vide, et ses pas.
- « Le premier » : elle ôte ses chaussures, les pose bien droites ; son pied descend dans l'empreinte, dix fois trop grande. Silence, juste la mer.
- « Sommeil » : la lumière bascule en bleu nuit autour d'elle ; à sa place, on voit ce qu'il a vu : des néons d'entrepôt, une horloge à cinq heures, la plage qui tangue. Elle bâille, sa main sur sa joue. Retour au jour.
- « Minuscules » : de haut : l'empreinte, énorme ; la suivante, presque collée.
- **EFFET : « à côté »** : la mer se retire d'un coup jusqu'à l'horizon ; sur tout le sable découvert, à côté des grands pas, les petits s'allument un par un, dorés, deux par deux, jusqu'à l'école ; en lumière, le grand et la petite marchent côte à côte, il raccourcit ses jambes, il compte. 4 s, le plan le plus fort.
- « Le dernier » : devant la porte bleue, deux empreintes très profondes, l'eau de pluie dedans reflète la porte. Souvenir en une seconde : il attend, bien après la cloche.
- « Trop vite » : ce matin : elle marche à grands pas, cartable au dos ; la voix ; elle s'arrête ; derrière elle, loin, une immense silhouette, un sac de voyage. On ne voit son visage qu'à lui, souriant.
- « Des petits pas » : elle l'attend, puis ils repartent : c'est elle qui raccourcit ses pas. Deux secondes sans voix.
- Question : de dos, côte à côte, la mer s'ouvre devant eux ; derrière, quatre traces toutes neuves.
**Appel à s'abonner** : le bouton est dessiné dans le sable du bout du pied, une vague en fait le tour. **Musique** « melancolique », silence sur « Il me l'a jamais dit ». Miniatures : 1 = Lison, bouche ouverte, son petit pied au-dessus d'une empreinte géante (« C'EST INTERDIT ! ») ; 2 = la mer coupée en deux par un chemin de pas, vue de haut (« LA MER REFUSE »).

## C — `humour-pouce` (monde `pouce`, dossier `conte/pouce/`)
**Lieux** : un salon (canapé corail moelleux avec la forme d'Ambre déjà creusée dedans, plaid, plante verte pas arrosée) ; dehors : un petit parc sous un grand ciel, un arbre magnifique, un banc, un marchand de glaces ; l'entrée de l'appartement.
**Acteurs** : Ambre (14 ans, héroïne, cheveux noirs très longs, sweat lilas, chaussettes à pois), Milan (9 ans, lunettes rondes, pyjama à dinosaures, très calme), et les démissionnaires.
**Les stars** : le **pouce** (haut comme un verre, casque de chantier, moustache, petite valise, accent de vieux contremaître) ; l'**index** (droit comme un i, nœud papillon, un contrat plus long que lui) ; les **jambes** (celles d'Ambre, ses chaussettes à pois : elles parlent par les genoux, toujours en train de sautiller) ; la **bouche** (une valise rose, elle ne dit rien : normal). Dessin animé pur : aucune blessure, rien de coupé : là où le pouce était, un petit panneau « POSTE À POURVOIR » sur la main. Aucun rapport avec un handicap ; on se moque du téléphone, jamais d'un corps.
- Image 0 : le pouce descend du téléphone comme d'un camion, jette son badge, remet son casque, valise à la main. 2e plan (1,1 s) : l'écran continue de défiler tout seul une seconde, puis freine et s'arrête. 3e : Ambre regarde sa main, puis nous. Bandeau « IL VA OÙ ?! ».
- « Quatorze kilomètres » : il déroule derrière lui une carte du trajet qui fait tout le tour du salon ; à « marathonien », il s'éponge le front.
- « Le contrat » : l'index déplie son contrat, il cherche, il cherche, il montre une ligne ; il se replie.
- « Le nez » : boing, boing ; un cœur géant sort de l'écran ; Ambre devient toute rouge jusqu'aux chaussettes. « J'ai lancé le téléphone » : il traverse la pièce, atterrit dans la plante, qui a l'air contente.
- « Libres » : les deux jambes lèvent la main comme à l'école ; Ambre se penche pour les regarder par-dessus ses genoux.
- « Le programme » : elles se lèvent, le canapé garde la forme d'Ambre ; un tableau à feuilles, « PAGE 1 : DEHORS ».
- **EFFET : « dehors »** : la porte s'ouvre, la lumière avale l'écran, et la caméra monte d'un seul mouvement avec les feuilles : l'arbre, les oiseaux, tout le parc, le ciel qui n'en finit pas ; Ambre passe la main dans l'air comme pour vérifier que c'est pas un écran ; deux doigts qui essaient de zoomer sur un nuage. 4 s, le plan le plus fort.
- « La glace » : le banc : le pouce, lunettes de soleil, serviette sur l'épaule, tient un cornet plus grand que lui avec une immense fierté.
- « On a signé » : une minuscule table, une poignée de main compliquée ; dimanche : le pouce, levé, dans dix situations ridicules en trois secondes.
- « Ta bouche » : Milan, sans lever le nez de son livre.
- « La valise » : Ambre veut répondre : aucun son ; ses yeux descendent ; la bouche est à la porte, valise rose, un petit signe d'adieu. Milan lui tend un stylo.
- Question : Milan seul sur le canapé, les pieds qui touchent pas le sol, enfin tranquille ; derrière lui, Ambre mime une très longue phrase.
**Musique** « rapide », qui freine avec l'écran au 2e plan et s'arrête net quand la bouche est à la porte. Miniatures : 1 = Ambre, yeux ronds, sa main ouverte avec le petit panneau, le pouce qui s'en va au premier plan (« IL DÉMISSIONNE ! ») ; 2 = le pouce en lunettes de soleil avec sa glace géante (« MON POUCE »).

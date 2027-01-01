# Refonte des Shorts 1 à 58 (accord de Gabriel, 1er janvier 2027 : « Refais les 58 films »)
Ses mots : « les plans, ils sont nuls… les premiers plans, mais des trucs gros… on se déplace en vue drone vers un truc qui est immense… Les gens, ils sont intrigués : pourquoi il y a ça ici ? … c'est tout lisse, c'est tout pâle, il y a plus d'animation… tu reprends tout… il faut surprendre. » Miniatures : « des points d'exclamation, des points d'interrogation, des flèches rouges, des ronds qui entourent, des miniatures absolument what the fuck, qui choquent ».

**On garde** : voix, textes, minutage, sous-titres, bruitages utiles, écran de fin, personnages (ils plaisent). Aucun crédit dépensé.
**On refait** : premiers plans, caméras, décors, vie du décor, miniatures. Ce fichier remplace `PREMIERS-PLANS.md` pour les films 1 à 58.

## Retour de Gabriel sur le premier film du nouveau moteur (1er janvier, 18 h 40) : LA règle qui prime
« C'est mieux, mais c'est pas assez immersif. On voit que des plans un peu de près de un personnage à chaque fois. Il faut qu'il y ait une mise en scène à chaque fois. Sur les couleurs, sur la vivacité, c'est beaucoup mieux. »
- **Une mise en scène, pas un portrait.** Pour chaque plan, écrire d'abord : qui fait quoi, où, et qu'est-ce qui CHANGE entre la première et la dernière image (quelqu'un arrive, une porte s'ouvre, la foule se retourne, une lumière s'allume, un objet tombe).
- **Trois profondeurs** : quelque chose tout près de l'objectif (épaule, rideau, barreaux, passants, feuillage), le sujet, une vie derrière.
- **Un personnage seul de près : au plus 1 plan sur 5**, pour les émotions fortes. Le reste : plans larges, à deux ou plus, par-dessus l'épaule, à travers une fenêtre, vus du dessus, coupe de maison, ombre géante.
- **La caméra raconte** : elle part d'un endroit et arrive ailleurs ; elle suit, traverse, découvre, s'envole. `groupe` et `zoom` seuls ne suffisent pas : écrire le trajet avec `tr` ou `drone`.
- **Une image folle par scène.** Contrôler le début, le milieu et la fin des plans longs : si les trois images se ressemblent, le plan est à refaire.

Exemples à copier, dans `s001/plans.ts` : la caméra descend de l'échelle jusqu'aux rieurs (3), part du visage de celui qui crie et monte vers la lune (4), tombe avec la lettre devant la foule (9), lit par-dessus l'épaule puis découvre la fenêtre de l'hôpital (9, mot 7), regarde la rue depuis le dos de papi et sa lampe s'éteint (11, mot 4), part des chaussures sous le lit, qui reviennent à la fin (10 et 18). `foule` tourne les passants vers l'action. À l'écran, +x est à gauche quand on filme vers +z. Jamais de passant collé à l'objectif, de voiture sur un héros, ni d'objet devant un visage.

## Règles de la refonte
1. **Ouverture (0 à 9 s)** : la chose immense du tableau est visible dès l'image 1 et occupe plus de la moitié de la hauteur, avec quelqu'un de minuscule à côté pour l'échelle. Le drone part de très loin, à toute vitesse, au ras de quelque chose (toits, vagues, foule), frôle deux ou trois obstacles sans les traverser, puis plonge jusqu'au héros. Un virage penché au moins. Jamais un simple zoom.
2. **Chaque plan a une idée** : premier plan, sujet, fond lointain. Interdit : sujet au milieu devant un mur nu. Alterner contre-plongée, plongée, travelling qui suit, objet au premier plan, reflet, échelle minuscule contre immense. Aucun plan fixe.
3. **Décor plein et vivant** : couleurs franches, ombres nettes, matières visibles. Toujours trois choses qui bougent derrière l'action (foule, circulation, oiseaux, linge, fumée, feuilles, enseignes, pluie).
4. **Une surprise visuelle toutes les 8 à 10 s**, pas seulement au début.
5. La révélation reste cachée jusqu'à sa phrase, à l'ouverture comme dans la miniature.
6. **Miniature** : visage énorme et choqué, chose immense derrière, au moins un `?!`, et toujours une flèche rouge ou un rond rouge (les deux si c'est lisible) sur le détail bizarre. Titre de 2 à 4 mots, zones sûres respectées, aucun visage caché.

## Le modèle : `s001/plans.ts` (à lire en entier avant d'écrire) et la boîte `refonte/cite.ts`
Ne jamais modifier `moteur/`. Ce qui sert à plusieurs films va dans `refonte/` : `cite.ts` est partagé (ne pas le changer, seulement l'utiliser) ; chaque lot range ses propres aides dans `refonte/lot-X.ts`.
- `cite(M, x, { z0, z1, lum, haut, sol })` dans `decor` : grande ville serrée, avenue le long de z (chaussée de 11 m, trottoirs, façades à ±9,3 m), vitrines, enseignes néon, marquises, sol aux reflets colorés. `haut(dx, z)` impose une hauteur, `null` = rien ici (place, chose géante), `undefined` = au hasard. Poser la ville loin des lieux du moteur : x = 2000.
- `vie(M, x, z, { l, autos, gens, linge, sansRoute })` à chaque plan de rue : circulation, passants, lampadaires, linge, oiseaux, vapeur.
- `rue([x, 0, z])` : lumière de face et deux contre-jours colorés sur un groupe. `luneGeante`, `surLune`, `haute` (échelle lisible de loin).
- Maillage propre : `new H3.Mesh(plein(geometrie), M.mats.pl)` avec les attributs `aC` (couleur) et `aE` (lueur, rugosité), comme `luneGeante`.
- Limites : 46 000 blocs fixes, 16 000 sphères, 6 000 cylindres, 60 dalles seulement (les petites choses au sol vont dans `b`). Une façade ne reçoit que les fenêtres visibles.

Le moteur commun a été enrichi (sols mouillés qui reflètent, pièces habillées, caméra de biais, `halo`, `rayon`, `megaville`…) : mode d’emploi à la fin de GUIDE.md.

Ce que le film 1 a appris :
- L'image 1 doit déjà remplir le cadre : champ serré (fov 45 à 50) au départ, puis on l'ouvre à 75-78 pendant la plongée (effet de vitesse), et on referme sur le héros.
- Le héros est visible au plus tard à 2,7 s. Aucune image vide entre le décor et lui.
- Après l'arrivée, on tourne autour de lui pour voir derrière lui le monde d'où l'on vient.
- Tout sol, mur ou ciel nu sur plus d'un tiers de l'image est un défaut : baisser la caméra, mettre quelque chose au premier plan, remplir le fond.
- Une pièce (chambre, cuisine, classe) se remplit dans `decor` : dessins au mur, guirlande lumineuse, tapis vif, fenêtre avec vue, objets qui racontent l'histoire.
- La flèche ou le rond de la miniature ne touche ni le visage ni le titre ; le visage énorme est d'un côté, la chose immense de l'autre.

## Chose immense, trajet du drone, miniature
| n° | Ouverture | Miniature : l1 / l2, repère rouge |
|---|---|---|
| 001 | Une lune énorme touche les toits de la ville ; une échelle de cent mètres posée dessus, la petite tout en haut avec son arrosoir. Drone entre les immeubles puis le long de l'échelle | ELLE ARROSE / LA LUNE ?! flèche vers l'eau |
| 002 | Un tourbillon de milliers de voitures, sur plusieurs étages d'autoroute, s'enroule autour d'une seule porte éclairée. Plongée en spirale dans le tourbillon | POURQUOI / UNE PORTE ?! rond sur la porte |
| 003 | Une cuisine haute comme une cathédrale, un frigo de la taille d'un immeuble, bras croisés, lumière sacrée ; l'homme minuscule à genoux. Drone au ras du carrelage | LE FRIGO / EST FÂCHÉ ?! flèche |
| 004 | La coque rouillée d'un paquebot, immense, domine le quai ; devant, une petite fille tient la manche d'un manteau debout tout seul, deux fois plus grand qu'elle. Drone le long de la coque | IL N'Y A / PERSONNE ?! rond dans le col |
| 005 | Un phare géant planté dans les dunes, des bateaux échoués à ses pieds, son rayon balaie le sable. Drone de dune en dune | UN PHARE / ICI ?! flèche |
| 006 | Un cadre photo grand comme un immeuble au bout d'une chambre démesurée ; dedans, l'homme court vers nous. Drone droit dans le cadre, arrêt au verre | IL S'EST / RAPPROCHÉ ?! rond sur l'homme |
| 007 | Une vague haute comme une montagne, debout, immobile, au bout de la route ; trois mille personnes en sortent avec des seaux. Drone au-dessus de la file, à contre-sens | ILS VOLENT / LA MER ?! flèche |
| 008 | Une montagne de goûters et de parapluies, plus haute que l'école ; au pied, le robot rouillé, une seule boîte en main. Drone par-dessus la montagne puis plongée | IL ATTEND / QUI ?! rond |
| 009 | Un chien énorme conduit une voiture trop petite, la tête sort par le toit ; douze files de voitures s'arrêtent. Drone au ras des toits de voitures | LE CHIEN / CONDUIT ?! flèche |
| 010 | Une tour de 312 gâteaux, bougies allumées, dépasse les maisons. Drone en colimaçon du sommet jusqu'à la dame en bas | 312 / GÂTEAUX ?! rond |
| 011 | Rue brûlante, air qui tremble ; un bonhomme de neige haut comme les maisons sous une forêt de parasols. Drone entre les parasols | IL NEIGE / EN JUILLET ?! flèche |
| 012 | Un arbre colossal, large comme un immeuble, au milieu d'une forêt noire ; sur le tronc, un téléphone rouge qui clignote. Drone entre les troncs | NE RÉPONDS / PAS !! rond sur le téléphone |
| 013 | Un nuage d'orage grand comme une ville s'allume de l'intérieur, trois fois ; dessous, un garçon minuscule sur un toit, lampe levée. Drone qui redescend le rayon de la lampe | QUI LUI / RÉPOND ?! flèche vers le nuage |
| 014 | Un tableau noir haut comme un immeuble, la maîtresse sur une échelle ; des centaines de bureaux vides jusqu'à l'horizon. Drone au ras des bureaux | IL N'Y A / PERSONNE ?! rond |
| 015 | Un lit géant au centre d'un stade comble ; sur l'oreiller, un homme en pyjama minuscule. Drone des gradins à l'oreiller | IL DORT / EN FINALE ?! flèche |
| 016 | Une boîte aux lettres rouge, haute comme un phare, sort des vagues ; un enfant nage vers elle, une lettre entre les dents. Drone au ras de l'eau | UNE BOÎTE / DANS LA MER ?! flèche |
| 017 | Une écharpe rouge large comme une autoroute passe sur les toits, sous le pont, autour des tours. Drone qui la suit comme une piste | 10 KM / D'ÉCHARPE ?! flèche |
| 018 | Une salle de musée sans plafond visible, statues hautes de trois étages ; l'une tourne la tête. Le gardien minuscule avec sa lampe. Drone entre les jambes des statues | ELLE A / BOUGÉ ?! rond sur les yeux |
| 019 | Une main plus grande que le quartier sort des nuages et se pose sur une maison. Drone entre les doigts | À QUI EST / CETTE MAIN ?! flèche |
| 020 | La ficelle monte le long des gratte-ciel, traverse les nuages ; tout en haut, un petit garçon. Drone qui remonte la ficelle à toute vitesse | IL S'ENVOLE ?! / flèche vers le garçon |
| 021 | À l'intérieur d'un placard profond comme une caverne, des falaises de boîtes de biscuits ; au fond, une lampe et une vieille dame. Drone entre les falaises | 40 ANS / LÀ-DEDANS ?! rond |
| 022 | Un cratère lumineux plus large que le quartier, maisons penchées autour ; au centre, une étoile grelotte. Drone qui suit la traînée de feu jusqu'au fond | ELLE EST / TOMBÉE ?! flèche |
| 023 | Une horloge géante au-dessus de la ville, l'enfant accroché à l'aiguille. Drone dans les rues, puis montée verticale le long de la tour | IL BLOQUE / L'HEURE ?! rond sur l'enfant |
| 024 | Une maison dont le toit est soulevé par une tour de chaussettes pliées, rangées par couleur ; un bras vert géant en pose une de plus. Drone le long de la tour | QUI A FAIT / ÇA ?! flèche vers le bras |
| 025 | Un opéra immense et noir, des balcons sur vingt étages, tout est vide ; un seul rond de lumière. Drone qui tombe du lustre jusqu'au violon | IL JOUE POUR / PERSONNE ?! rond |
| 026 | Un feu rouge haut comme une tour, cent voitures arrêtées ; à sa base, un chien, patte sur le bouton. Drone au ras des toits de voitures | QUI LUI A / APPRIS ?! flèche |
| 027 | Une ombre haute comme les immeubles se décolle des façades, valise à la main, et s'en va ; l'homme hurle en bas. Drone le long de l'ombre | SON OMBRE / LE QUITTE ?! flèche |
| 028 | Un chapeau vu de dessus remplit l'écran comme une soucoupe au-dessus de la ville ; la caméra passe dessous : il n'y a personne, et cinq cents passants s'écartent | IL N'Y A / PERSONNE ?! rond sous le chapeau |
| 029 | Des étagères de bocaux lumineux hautes comme des gratte-ciel ; dans chacun, une scène qui bouge. Drone entre les rayons jusqu'au comptoir | NE VENDS / PAS ÇA ?! flèche vers un bocal |
| 030 | Une colline hérissée de pierres hautes comme des tours, couvertes de milliers de bâtons ; au sommet, un homme et sa barbe qui descend la pente. Drone entre les pierres | NE LUI / PARLE PAS !! rond |
| 031 | Une avalanche de lettres dévale toute la rue, plus haute que les maisons ; le facteur court devant, une seule enveloppe en main. Drone qui recule devant la vague | 20 ANS / DE RETARD ?! flèche |
| 032 | Une façade d'hôpital vertigineuse, comme une falaise ; un clown minuscule y grimpe, une grappe énorme de ballons au dos. Drone qui tombe le long du mur et se redresse | IL ENTRE / PAR OÙ ?! flèche |
| 033 | Vue du ciel : une main géante sort par le toit de l'école. Drone qui suit le bras, entre par le trou et trouve le vieux monsieur sur sa petite chaise | C'EST QUOI / CETTE MAIN ?! flèche |
| 034 | Un frère en carton haut de trois étages dévale la colline dans un caddie, un petit garçon pousse derrière. Drone de face puis demi-tour | IL EST EN / CARTON ?! flèche |
| 035 | Un arbre plus haut que la ville, chargé de milliers de chaussures. Drone entre les branches, une paire tombe avec nous jusqu'au sol | L'ARBRE / À CHAUSSURES ?! rond |
| 036 | Un chat grand comme une maison assis sur les toits ; face à lui, une toile géante montre exactement la même scène. Drone du chat à la toile, puis au peintre | IL L'A PEINT / HIER ?! flèche vers le chat |
| 037 | Un mur de briques haut comme une falaise coupe la ville en deux jusqu'à l'horizon ; une seule brique bouge. Drone sur la crête puis chute à pic | QUI VOLE / LE MUR ?! rond sur la brique |
| 038 | Un fil de téléphone monte de poteau en poteau jusqu'aux étoiles ; en bas, une seule fenêtre allumée. Drone qui redescend le fil jusqu'à l'enfant | QUI LUI / PARLE ?! flèche vers le combiné |
| 039 | Un gratte-ciel au-dessus des nuages ; une voiture en équilibre sur le bord, roues dans le vide. Drone qui monte toute la façade | COMMENT / IL A FAIT ?! rond sur la voiture |
| 040 | Un nuage noir grand comme la ville, en entonnoir, et une seule colonne de pluie sur un petit garçon ; soleil partout ailleurs. Drone à travers le nuage puis plongée | IL PLEUT / QUE SUR LUI ?! flèche |
| 041 | Une baleine plus grande que le port pose la tête sur le quai, maisons minuscules autour. Drone le long du corps, de la queue à l'œil | ELLE ATTEND / QUI ?! rond sur la dame |
| 042 | Un escalier vu à hauteur d'enfant : douze marches hautes comme des falaises, bougies ; tout en bas, une marche respire. Drone qui saute de marche en marche | NE COMPTE / PAS !! rond sur la treizième |
| 043 | Un arc d'arrivée géant, un stade comble, trois cents coureurs qui déferlent comme une vague ; un garçon assis à un mètre de la ligne. Drone au-dessus de la vague | IL REFUSE / DE GAGNER ?! flèche vers la ligne |
| 044 | Un gouffre entre deux immeubles couverts de pions d'échecs géants ; deux enfants face à face tout en haut. Drone qui remonte le gouffre | ILS JOUENT / AVEC QUI ?! flèche |
| 045 | Un dinosaure de vingt mètres, la tête passée par le toit d'une petite maison, pompiers et fanfare sur les murs ; dedans, un enfant dort. Drone par le trou du toit | IL DORT / ENCORE ?! flèche |
| 046 | Un nounours grand comme un camion sur une table d'opération, le chirurgien sur une échelle, du coton qui tombe comme de la neige. Drone entre les lampes | IL OPÈRE / QUOI ?! rond |
| 047 | Une gare immense comme une cathédrale, envahie d'arbres, sans rails ; une dame et sa valise. Drone sous la verrière, entre les branches | 30 ANS / DE RETARD ?! flèche |
| 048 | Un puits sans fond dont les parois sont des milliers de portes ; un homme en ouvre une. Drone en chute libre qui s'arrête devant lui | C'EST LUI ?! / rond sur l'enfant |
| 049 | Un soleil énorme, endormi, posé derrière le village, plus haut que la montagne ; une petite fille sur un toit avec un tambour. Drone de la montagne au tambour | LE SOLEIL / DORT ?! flèche |
| 050 | Un pigeon haut comme un immeuble, assis jambes croisées sur un banc, jette du pain ; vingt humains courent à ses pieds. Drone entre les miettes qui tombent | QUI NOURRIT / QUI ?! flèche |
| 051 | Une soucoupe plus large que la ville cache le soleil au-dessus de la mairie ; une file de mamies, et au milieu un extraterrestre avec son ticket. Drone sous la soucoupe | IL A PRIS / UN TICKET ?! rond sur le ticket |
| 052 | Un immeuble maigre et interminable, seul, des milliers de cartons ouverts et vides empilés autour. Drone en colimaçon jusqu'au livreur | C'EST / VIDE ?! flèche dans le colis |
| 053 | Un arbre géant avec une écharpe géante, une poche de perfusion grande comme un château d'eau, cent bougies autour. Drone autour du tronc | L'ARBRE / EST MALADE ?! flèche |
| 054 | Toute une ville penche, tours comprises, et les gens sont accrochés aux lampadaires. Drone qui bascule avec la rue | ACCROCHE- / TOI !! flèche vers le ciel |
| 055 | Une porte haute comme une falaise, entrouverte, retenue par un homme minuscule couvert de neige ; foule et tentes. Drone par l'ouverture | IL TIENT / DEPUIS 3 JOURS ?! rond |
| 056 | Un maillot numéro 12 plus grand que la tribune, un projecteur sur un rond d'herbe vide, toute l'équipe le regarde. Drone qui suit le ballon | ILS JOUENT / AVEC QUI ?! rond sur le vide |
| 057 | Une baleine saute derrière la falaise, immense ; le photographe, lunettes noires et canne blanche, vise sans la voir. Drone autour de la baleine puis face à l'objectif | IL EST / AVEUGLE ?! flèche |
| 058 | Un manoir sur un rocher ; sur ses murs, l'ombre d'un bébé haute de dix étages ; dans une chambre, un fantôme sous le lit, au téléphone. Drone par la fenêtre | LE FANTÔME / A PEUR ?! flèche vers l'ombre |

**Attention aux raccords** : la taille géante vaut pour tout le film quand l'histoire le permet (chien 009, pigeon 050, main 019, écharpe 017, arbre 035 et 053, baleine 041). Sinon (002, 008, 014, 033, 042, 056), c'est la vision d'ouverture et la suite reprend l'échelle normale.

## Organisation
1. L'autre session améliore le moteur commun (`claude/shorts-films-59-100`) : ville dense, néons, sol mouillé, matières. Ne pas toucher `moteur/` ici.
2. Dès qu'il est poussé : le récupérer, refaire d'abord le film 001 comme modèle, puis les autres par lots.
3. Chaque film refait : enlever `livre` et `vu`, `vues.py`, `relire.py`, acceptation, file de calcul, lot envoyé. Les anciens films restent dans l'historique git.

## Style : en attente du choix de Gabriel (1er janvier, 19 h 34 UTC)
Gabriel, à la voix, dans l'autre session, après le film 60 : « Attends, attends, j'ai créé des serveurs qui soient plus Roblox. Ils sont encore plus Roblox que ça. Là, on est plus trop dans le Roblox, tu vois? »
Trois styles proposés : A (actuel), B (décor en blocs), C (décor et personnages en blocs). Réglage `BLOC=0, 1 ou 2` au lancement de `rendre.mjs`, sur la branche `claude/shorts-films-59-100`, pas encore repris ici. Essayé sur les films 1, 18 et 31 : rien ne casse, sauf des chaussures blanches mal dessinées en style C (film 31, image 1400).
La file de rendu est arrêtée jusqu'au choix. La mise en scène des films continue, elle ne dépend pas du style.

### Suite (19 h 41 UTC) : style D
Gabriel, à la voix : « Tu regardes les shorts les plus connus, genre Roblox comme nous, tu vois? Et tu t'inspires des décors. » L'autre session en a tiré le style D (`BLOC=3`, maintenant par défaut dans `rendre.mjs`, moteur repris ici) : personnages en six blocs, visage à plat, décor de jouet en matières propres. Essayé sur les films 1, 18 et 31 : tout fonctionne. Validé par Gabriel le 1er janvier à 19 h 45 UTC, par écrit : « Oui, style D partout ». Les bras sont épais : vérifier qu'ils ne cachent ni visage ni objet (mains au visage : épaule à -1,15 au plus).

## Voix : sons pris deux fois aux jonctions (corrigé le 1er janvier 2027, 22 h UTC)
`voix.py` gardait une marge de coupe trop longue : le même petit son s'entendait à la fin d'une phrase et au début de la suivante (212 fois sur les 58 films, 0 après réparation). Réparé sans nouvelle voix par `outils/recolle.py`, mesuré par `outils/begaie.py`, puis bouche recalée. Ces trois outils viennent de la branche des films 59 à 100.
Après chaque rendu : `outils/uni.py NNN` cherche les images bouchées (film 5 : une dune devant la caméra pendant 0,4 s, corrigé avec `outils/greffe.sh`, qui remplace un plan sans refaire tout le film). `outils/remix.sh NNN` refait seulement le son.

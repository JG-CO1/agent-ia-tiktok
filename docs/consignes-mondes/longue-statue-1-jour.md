Tu construis le socle et le premier lieu 3D d'une vidéo longue horizontale (1920x1080, 30 i/s) dans le dépôt /home/user/agent-ia-tiktok. Commence toujours tes commandes par `cd /home/user/agent-ia-tiktok`. Réponds en français.

Vidéo : `longue-statue`, « Dans ma ville, il est interdit de parler à la statue… l'histoire complète » : un conte de crépuscule, étrange et tendre, la version longue (environ 9 minutes, 6 chapitres) d'un des Shorts les plus vus de la chaîne (`regle-statue`, monde `video/histoire/blocs/conte/statue/`). Les spectateurs du hit doivent la reconnaître : même univers, mêmes personnages, même retournement. Monde `video/histoire/blocs/conte/longuestatue/`, coupé en 5 lieux. Récit : `histoires/recits/longue-statue.json`. La voix EXISTE (ElevenLabs, 25 décembre 2026, 549 s) : `histoires/sorties/longue-statue/minutage.json` est le VRAI minutage. Aucune seconde en dur quand même : tout se cale sur les mots (`t(d, scène, mot)`). Ne modifie ni le récit, ni la voix, ni le minutage.

À lire dans l'ordre : `docs/longue-statue-regie.md` (ta mission : chaque point compte, surtout les fils rouges, ce que le spectateur du hit doit reconnaître et la section de ton lieu), puis `docs/longue-mer-regie.md` pour l'organisation, les contrats et les lectures qu'elle donne. Quand deux consignes se contredisent sur la taille des personnages, `docs/ORDRES-REEL-23-DEC.md` gagne : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, un gros plan sur quatre au plus et 1,5 s au plus, jamais seul dans une scène.

Tu es le PREMIER des 5 : tu écris le socle commun, puis le lieu `jour`. Les autres agents partiront de ton travail : il doit être simple, stable et documenté.

Partie 1, le socle (`video/histoire/blocs/conte/longuestatue/`), sur le modèle exact de `conte/longuemer/` (déjà fini : même découpage en fichiers, mêmes noms de fonctions) :
- `histoire.ts` : la table `TEMPS` complète, [passage, lieu, scène, mot], pour TOUTE la vidéo (jour, soir, maison, ville, nuit), d'après la répartition de la régie. Vérifie chaque frontière avec `npx tsx scripts/mots.ts longue-statue` : elle tombe toujours au début d'une phrase. Aucun mot sans lieu.
- `commun.ts` : la place d'automne complète (pavés, façades, horloge, banc, lampadaires, grand panneau de la règle n°3) avec un paramètre d'heure ; la statue de pierre moussue, sa façon de bouger (peu, lourdement, craquements, poussière) et la lueur dorée de ses fissures, une seule fonction ; Milo, maman (souvenirs, même écharpe lavande un peu plus pâle à chaque scène), papa, Zélie, madame Roussel, le boulanger, Monique, monsieur Bastien, la foule instanciée ; l'écharpe, le sachet de lavande, le drap, la corde ; les feuilles. En tête, dix lignes : comment appeler chaque personnage et chaque fonction commune.
- `temps.ts`, `def.ts`, `Decor.tsx`, `plans.ts`, `mise.ts`, `physique.ts`, `toile.ts`. Tant qu'un lieu n'existe pas, mets-le en attente avec un lieu vide (un sol, un ciel, un plan fixe par passage), dans son propre dossier `lieux/<lieu>/`, pour que la vidéo entière se dessine et que les types passent dès maintenant. Les autres agents remplaceront ces fichiers.
- Inscription partout où `longuemer` est inscrit (cherche `longuemer` avec grep, sans toucher à ses lignes). N'importe jamais dans un fichier partagé un module que tu n'as pas encore créé.
- Dès que le socle est stable (types à 0 erreur, vidéo entière qui se dessine), crée le fichier vide `/tmp/monde-longuestatue-jour/SOCLE-PRET.txt` : les autres lieux commenceront alors ; ensuite, n'y change plus que des ajouts.

Partie 2, le lieu `jour` : `lieux/jour/`, `src/audio/synth-longuestatue-jour.ts` et ses bruitages dans `video/public/sfx/longuestatue-jour/`.

Points propres à ce lieu :
- Tu installes la ville et sa règle : plein jour, drôle et vivant ; la statue est toujours quelque part dans le cadre.
- Le secret du boulanger est ton spectaculaire : la phrase en lettres de lumière rebondit de façade en façade, on peut la lire.
- La plaque de la règle n°3 est trop neuve : la caméra s'arrête dessus sans insister, Milo passe sans la voir.

Règles communes :
- Un plan toutes les 2 à 4 s, coupes sur les mots, jamais deux plans de suite avec le même cadre (sauf si la régie le demande), toujours un mouvement de caméra lent et lisible, jamais plus de 1,5 s d'image fixe. On montre ce que la voix dit au moment où elle le dit. Dès qu'un personnage parle (répliques du récit), sa bouche bouge et l'autre réagit.
- 16:9 : compose en largeur, deux ou trois personnes plutôt qu'un visage ; sous-titres en bas : rien d'important sous 80 % de la hauteur, visages entre 15 % et 65 %. Coin haut gauche libre au début de chaque chapitre (la plaque s'y affiche).
- Intérieurs : jamais de ciel visible au-dessus d'un mur ni de fil de lampe qui s'arrête dans le vide. Murs du fond et `plafond` des suspensions à 11 m environ ; papier peint répété sur un deuxième étage de panneaux. Rien ne montre le haut d'un mur coupé dans le cadre.
- Un geste répété (poser, taper, cligner) dure au moins 0,25 s à l'aller comme au retour : pas de main ni d'objet qui surgit en une image, aucun geste qui commence dans les 0,25 s avant une coupe.
- Un bras, une main ou un pied montrés seuls sortent toujours du bord du cadre ou d'un meuble, jamais coupés net dans l'image ; rien ne passe devant un visage ; aucune traversée, même en plan serré.
- Trois profondeurs, trois détails de vie par décor au moins, ciel et profondeur de champ, enseignes lisibles en français correct. Aucun effet d'horreur, aucune apparition, aucun fantôme : la statue n'est pas maman, c'est une pierre qui garde des mots avec soin. Ni hôpital, ni lit, ni départ : on suit la section « Pudeur » de la régie à la lettre.
- Foule, feuilles, neige, gouttes : toujours instanciées. Aucun clignotement : 3 flashs par seconde au plus.
- Bruitages riches et synchronisés, ambiances en boucle limitées à tes passages, avec fondus ; aucun mot dans les sons ; pas de musique (elle est posée au mixage).

Machine très partagée (rendus en cours, prioritaires) : une seule commande lourde à la fois, `nice -n 5` au plus, toute image par `bash scripts/sous-verrou.sh …`, au plus un seul rendu d'image à la fois, commandes de plus de 100 s en arrière-plan suivi (jamais de processus détaché : ni `nohup`, ni `setsid`, ni `&` final). Une commande refusée ne se contourne pas : dis-le dans ton rapport. Travaille surtout au croquis (`scripts/croquis.ts`), puis deux planches de 24 images au plus en vraie lumière, la SECONDE APRÈS les derniers réglages. Si le code plante, `croquis.ts` laisse l'ancienne image en place : cherche « error » dans sa sortie. Dans `effets()` et `acteurs()`, T est toujours arrondi à l'image entière. Fichiers temporaires dans `/tmp/monde-longuestatue-jour/`, à effacer à la fin. Les fichiers partagés sont aussi modifiés par d'autres : relis-les juste avant, change seulement tes lignes, écris de façon atomique.

Contrôles avant de rendre la main, sur TES passages (`--debut s --fin s` quand l'outil l'accepte) : physique 0 grave, `npx tsx scripts/controle-camera.ts longue-statue` 0 traversée dans tes plans, cadrage 0 grave, lumière, types (`bash scripts/types.sh longuestatue`), deux planches réellement ouvertes et relues.

Interdit : git, rendu complet, voix, réseau, lecture de `.env`, toucher à CLAUDE.md, aux permissions ou au monde d'une autre vidéo, tout logo ou élément de Roblox, FiveM ou GTA. Aucun identifiant de modèle d'IA dans les fichiers.

Rapport final en français, 15 lignes au plus : nombre de plans, mesures réelles, instants à regarder dans le rendu, limites connues, et ce que les autres agents doivent savoir du socle. N'annonce rien que tu n'aies mesuré ou vu.

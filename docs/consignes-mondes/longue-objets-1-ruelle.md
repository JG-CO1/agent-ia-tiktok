Tu construis le socle et le premier lieu 3D d'une vidéo longue horizontale (1920x1080, 30 i/s) dans le dépôt /home/user/agent-ia-tiktok. Commence toujours tes commandes par `cd /home/user/agent-ia-tiktok`. Réponds en français.

Vidéo : `longue-objets`, « Dans cette ville, tout ce qu'on trouve devient à soi… l'histoire complète » : un conte familial, drôle puis bouleversant, la version longue (environ 8 minutes, 6 chapitres) d'un des Shorts les plus vus de la chaîne (`objets-trouves`, monde `video/histoire/blocs/conte/objetstrouves/`). Les spectateurs du hit doivent la reconnaître : même univers, mêmes personnages, même retournement. Monde `video/histoire/blocs/conte/longueobjets/`, coupé en 5 lieux. Récit : `histoires/recits/longue-objets.json`. La voix n'est pas encore enregistrée : `histoires/sorties/longue-objets/minutage.json` est ESTIMÉ et sera remplacé par le vrai. Aucune seconde en dur quand même : tout se cale sur les mots (`t(d, scène, mot)`). Ne modifie ni le récit, ni la voix, ni le minutage.

À lire dans l'ordre : `docs/longue-objets-regie.md` (ta mission : chaque point compte, surtout les fils rouges, ce que le spectateur du hit doit reconnaître et la section de ton lieu), puis `docs/longue-mer-regie.md` pour l'organisation, les contrats et les lectures qu'elle donne. Quand deux consignes se contredisent sur la taille des personnages, `docs/ORDRES-REEL-23-DEC.md` gagne : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, un gros plan sur quatre au plus et 1,5 s au plus, jamais seul dans une scène.

Tu es le PREMIER des 5 : tu écris le socle commun, puis le lieu `ruelle`. Les autres agents partiront de ton travail : il doit être simple, stable et documenté.

Partie 1, le socle (`video/histoire/blocs/conte/longueobjets/`), sur le modèle exact de `conte/longuemer/` (déjà fini : même découpage en fichiers, mêmes noms de fonctions) :
- `histoire.ts` : la table `TEMPS` complète, [passage, lieu, scène, mot], pour TOUTE la vidéo (ruelle, rue, maison, marche, nuit), d'après la répartition de la régie. Vérifie chaque frontière avec `npx tsx scripts/mots.ts longue-objets` : elle tombe toujours au début d'une phrase. Aucun mot sans lieu.
- `commun.ts` : Sacha (12 ans, et bébé), papa Basile, le vieux monsieur Simon, Nina, monsieur Paul (un objet en moins à chaque passage), la foule de la ville ; le geste du ramassage et la petite étincelle dorée « trouvé », une seule fonction ; l'étiquette « TROUVÉ PAR » ; la montre à gousset ; le panier d'osier et la couverture verte ; les objets qui débordent, instanciés ; la rue d'automne ; la couleur du film, un seul réglage de 0 à 1 (couleurs, puis gris et sépia où seules la montre et, à peine, la couverture verte restent colorées), et la lumière qui se rallume volet par volet. En tête, dix lignes : comment appeler chaque personnage et chaque fonction commune.
- `temps.ts`, `def.ts`, `Decor.tsx`, `plans.ts`, `mise.ts`, `physique.ts`, `toile.ts`. Tant qu'un lieu n'existe pas, mets-le en attente avec un lieu vide (un sol, un ciel, un plan fixe par passage), dans son propre dossier `lieux/<lieu>/`, pour que la vidéo entière se dessine et que les types passent dès maintenant. Les autres agents remplaceront ces fichiers.
- Inscription partout où `longuemer` est inscrit (cherche `longuemer` avec grep, sans toucher à ses lignes). N'importe jamais dans un fichier partagé un module que tu n'as pas encore créé.
- Dès que le socle est stable (types à 0 erreur, vidéo entière qui se dessine), crée le fichier vide `/tmp/monde-longueobjets-ruelle/SOCLE-PRET.txt` : les autres lieux commenceront alors ; ensuite, n'y change plus que des ajouts.

Partie 2, le lieu `ruelle` : `lieux/ruelle/`, `src/audio/synth-longueobjets-ruelle.ts` et ses bruitages dans `video/public/sfx/longueobjets-ruelle/`.

Points propres à ce lieu :
- C'est l'ouverture du film : elle décide si on reste. La main se ferme sur la montre et l'onde avale les couleurs : ça se comprend sans texte.
- Le vieux monsieur et la montre : garde les gestes du Short, c'est par eux qu'on reconnaît l'histoire.

Règles communes :
- Un plan toutes les 2 à 4 s, coupes sur les mots, jamais deux plans de suite avec le même cadre (sauf si la régie le demande), toujours un mouvement de caméra lent et lisible, jamais plus de 1,5 s d'image fixe. On montre ce que la voix dit au moment où elle le dit. Dès qu'un personnage parle (répliques du récit), sa bouche bouge et l'autre réagit.
- 16:9 : compose en largeur, deux ou trois personnes plutôt qu'un visage ; sous-titres en bas : rien d'important sous 80 % de la hauteur, visages entre 15 % et 65 %. Coin haut gauche libre au début de chaque chapitre (la plaque s'y affiche).
- Un geste répété (poser, taper, cligner) dure au moins 0,25 s à l'aller comme au retour : pas de main ni d'objet qui surgit en une image, aucun geste qui commence dans les 0,25 s avant une coupe.
- Un bras, une main ou un pied montrés seuls sortent toujours du bord du cadre ou d'un meuble, jamais coupés net dans l'image ; rien ne passe devant un visage ; aucune traversée, même en plan serré.
- Trois profondeurs, trois détails de vie par décor au moins, ciel et profondeur de champ, enseignes lisibles en français correct. L'enfant n'a pas été abandonné, personne n'est un méchant, le bébé va toujours bien ; ni police, ni tribunal : on suit la section « Pudeur » de la régie à la lettre.
- Foule, feuilles, neige, gouttes : toujours instanciées. Aucun clignotement : 3 flashs par seconde au plus.
- Bruitages riches et synchronisés, ambiances en boucle limitées à tes passages, avec fondus ; aucun mot dans les sons ; pas de musique (elle est posée au mixage).

Machine très partagée (rendus en cours, prioritaires) : une seule commande lourde à la fois, `nice -n 5` au plus, toute image par `bash scripts/sous-verrou.sh …`, au plus un seul rendu d'image à la fois, commandes de plus de 100 s en arrière-plan suivi (jamais de processus détaché : ni `nohup`, ni `setsid`, ni `&` final). Une commande refusée ne se contourne pas : dis-le dans ton rapport. Travaille surtout au croquis (`scripts/croquis.ts`), puis deux planches de 24 images au plus en vraie lumière, la SECONDE APRÈS les derniers réglages. Si le code plante, `croquis.ts` laisse l'ancienne image en place : cherche « error » dans sa sortie. Dans `effets()` et `acteurs()`, T est toujours arrondi à l'image entière. Fichiers temporaires dans `/tmp/monde-longueobjets-ruelle/`, à effacer à la fin. Les fichiers partagés sont aussi modifiés par d'autres : relis-les juste avant, change seulement tes lignes, écris de façon atomique.

Contrôles avant de rendre la main, sur TES passages (`--debut s --fin s` quand l'outil l'accepte) : physique 0 grave, `npx tsx scripts/controle-camera.ts longue-objets` 0 traversée dans tes plans, cadrage 0 grave, lumière, types (`bash scripts/types.sh longueobjets`), deux planches réellement ouvertes et relues.

Interdit : git, rendu complet, voix, réseau, lecture de `.env`, toucher à CLAUDE.md, aux permissions ou au monde d'une autre vidéo, tout logo ou élément de Roblox, FiveM ou GTA. Aucun identifiant de modèle d'IA dans les fichiers.

Rapport final en français, 15 lignes au plus : nombre de plans, mesures réelles, instants à regarder dans le rendu, limites connues, et ce que les autres agents doivent savoir du socle. N'annonce rien que tu n'aies mesuré ou vu.

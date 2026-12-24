Tu construis un lieu 3D (`ponton`) d'une vidéo longue horizontale (1920x1080, 30 i/s) dans le dépôt /home/user/agent-ia-tiktok. Commence toujours tes commandes par `cd /home/user/agent-ia-tiktok`. Réponds en français.

Vidéo : `longue-mer`, « Dans ma ville, il est interdit de tourner le dos à la mer… l'histoire complète » : la version longue (environ 9 minutes, 6 chapitres) du Short le plus vu de la chaîne (`plage-dos-mer`, monde `video/histoire/blocs/conte/plage/`). Les spectateurs du hit doivent la reconnaître : même ville, mêmes personnages, même retournement. Monde `video/histoire/blocs/conte/longuemer/`, coupé en 6 lieux. Récit : `histoires/recits/longue-mer.json`. La voix n'existe PAS encore (crédits en attente) : `histoires/sorties/longue-mer/minutage.json` est ESTIMÉ et sera remplacé par le vrai. Donc AUCUNE seconde en dur : tout se cale sur les mots (`t(d, scène, mot)`), et chaque plan doit rester juste si une phrase dure 20 % de plus ou de moins. Ne modifie ni le récit ni le minutage.

À lire dans l'ordre : `docs/longue-mer-regie.md` (ta mission : chaque point compte, et surtout « Les cinq fils rouges », « Règles d'image propres à ce film » et la section de ton lieu), puis les documents qu'elle cite, dans l'ordre qu'elle donne. Quand deux consignes se contredisent sur la taille des personnages, `docs/ORDRES-REEL-23-DEC.md` gagne : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, un gros plan sur quatre au plus et 1,5 s au plus, jamais seul dans une scène.

Le socle et le lieu `promenade` existent déjà (`conte/longuemer/`) : lis d'abord l'en-tête de `commun.ts`, puis `histoire.ts`. Tu écris UNIQUEMENT le lieu `ponton` : `video/histoire/blocs/conte/longuemer/lieux/ponton/` (il contient un lieu vide en attente : remplace-le), `src/audio/synth-longuemer-ponton.ts` et ses bruitages dans `video/public/sfx/longuemer-ponton/`. Tu ne touches ni au socle ni aux autres lieux ; besoin d'un changement ou d'un personnage de plus : dis-le dans ton rapport, et fais-le chez toi en attendant.

Points propres à ce lieu :
- Le geste du bisou revient trois fois, exactement le même (même cadre, trois lumières) : il sera répété à la fin du film dans les bras de papa. Écris-le dans une seule fonction de pose, exportée, pour que le lieu `dune` la reprenne.
- L'œil peint : trop gros, avec une coulure de peinture ; c'est la fonction du socle, ne la redessine pas.
- Les trois coups de lampe du bateau et de la fenêtre dans le MÊME grand plan, une fois au moins.
- La tempête : le ciel se ferme comme un couvercle, les bateaux rentrent un par un, comptés sur la vitre embuée ; la place vide du bateau jaune est le plan le plus fort. Éclairs rares et doux (3 flashs par seconde au plus, mesurés). Jamais un bateau qui coule à l'image.
- L'écharpe oubliée reste sur la planche du ponton : dernier plan du chapitre 2, sans insister.

Règles communes :
- Un plan toutes les 2 à 4 s, coupes sur les mots, jamais deux plans de suite avec le même cadre, toujours un mouvement de caméra lent et lisible, jamais plus de 1,5 s d'image fixe. On montre ce que la voix dit au moment où elle le dit. Dès qu'un personnage parle (répliques du récit), sa bouche bouge et l'autre réagit.
- 16:9 : compose en largeur, deux ou trois personnes plutôt qu'un visage ; sous-titres en bas : rien d'important sous 80 % de la hauteur, visages entre 15 % et 65 %. Coin haut gauche libre au début de chaque chapitre (la plaque s'y affiche).
- Un bras, une main ou un pied montrés seuls sortent toujours du bord du cadre ou d'un meuble, jamais coupés net dans l'image ; rien ne passe devant un visage ; aucune traversée, même en plan serré.
- Trois profondeurs, trois détails de vie par décor au moins, ciel et profondeur de champ, enseignes lisibles en français correct. La mer n'est jamais un monstre ; ni noyade, ni corps, ni mort.
- Cubes, gouttes, foule : toujours instanciés. Aucun clignotement : 3 flashs par seconde au plus.
- Bruitages riches et synchronisés, ambiances en boucle limitées à tes passages, avec fondus ; aucun mot dans les sons ; pas de musique (elle est posée au mixage).

Machine très partagée (rendus en cours, prioritaires) : une seule commande lourde à la fois, `nice -n 5` au plus, toute image par `bash scripts/sous-verrou.sh …`, au plus un seul rendu d'image à la fois, commandes de plus de 100 s en arrière-plan suivi (jamais de processus détaché). Travaille surtout au croquis (`scripts/croquis.ts`), puis deux planches de 24 images au plus en vraie lumière, la SECONDE APRÈS les derniers réglages. Si le code plante, `croquis.ts` laisse l'ancienne image en place : cherche « error » dans sa sortie. Dans `effets()` et `acteurs()`, T est toujours arrondi à l'image entière. Fichiers temporaires dans `/tmp/monde-longuemer-ponton/`, à effacer à la fin. Les fichiers partagés sont aussi modifiés par d'autres : relis-les juste avant, change seulement tes lignes, écris de façon atomique.

Contrôles avant de rendre la main, sur TES passages (`--debut s --fin s` quand l'outil l'accepte) : physique 0 grave, `npx tsx scripts/controle-camera.ts longue-mer` 0 traversée dans tes plans, cadrage 0 grave, lumière, types (`bash scripts/types.sh longuemer`), deux planches réellement ouvertes et relues.

Interdit : git, rendu complet, voix, réseau, lecture de `.env`, toucher à CLAUDE.md, aux permissions ou au monde d'une autre vidéo, tout logo ou élément de Roblox, FiveM ou GTA. Aucun identifiant de modèle d'IA dans les fichiers.

Rapport final en français, 15 lignes au plus : nombre de plans, mesures réelles, instants à regarder dans le rendu, limites connues. N'annonce rien que tu n'aies mesuré ou vu.

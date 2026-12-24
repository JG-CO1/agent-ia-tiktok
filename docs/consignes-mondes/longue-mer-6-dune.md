Tu construis un lieu 3D (`dune`) d'une vidéo longue horizontale (1920x1080, 30 i/s) dans le dépôt /home/user/agent-ia-tiktok. Commence toujours tes commandes par `cd /home/user/agent-ia-tiktok`. Réponds en français.

Vidéo : `longue-mer`, « Dans ma ville, il est interdit de tourner le dos à la mer… l'histoire complète » : la version longue (environ 9 minutes, 6 chapitres) du Short le plus vu de la chaîne (`plage-dos-mer`, monde `video/histoire/blocs/conte/plage/`). Les spectateurs du hit doivent la reconnaître : même ville, mêmes personnages, même retournement. Monde `video/histoire/blocs/conte/longuemer/`, coupé en 6 lieux. Récit : `histoires/recits/longue-mer.json`. La voix n'existe PAS encore (crédits en attente) : `histoires/sorties/longue-mer/minutage.json` est ESTIMÉ et sera remplacé par le vrai. Donc AUCUNE seconde en dur : tout se cale sur les mots (`t(d, scène, mot)`), et chaque plan doit rester juste si une phrase dure 20 % de plus ou de moins. Ne modifie ni le récit ni le minutage.

À lire dans l'ordre : `docs/longue-mer-regie.md` (ta mission : chaque point compte, et surtout « Les cinq fils rouges », « Règles d'image propres à ce film » et la section de ton lieu), puis les documents qu'elle cite, dans l'ordre qu'elle donne. Quand deux consignes se contredisent sur la taille des personnages, `docs/ORDRES-REEL-23-DEC.md` gagne : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, un gros plan sur quatre au plus et 1,5 s au plus, jamais seul dans une scène.

Le socle et le lieu `promenade` existent déjà (`conte/longuemer/`) : lis d'abord l'en-tête de `commun.ts`, puis `histoire.ts`. Tu écris UNIQUEMENT le lieu `dune` : `video/histoire/blocs/conte/longuemer/lieux/dune/` (il contient un lieu vide en attente : remplace-le), `src/audio/synth-longuemer-dune.ts` et ses bruitages dans `video/public/sfx/longuemer-dune/`. Tu ne touches ni au socle ni aux autres lieux ; besoin d'un changement ou d'un personnage de plus : dis-le dans ton rapport, et fais-le chez toi en attendant.

Points propres à ce lieu :
- LE CŒUR DU FILM : il se retourne. Tour complet, lent, la caméra avec lui, la vague de l'image 0 vue cette fois jusqu'au bout, puis plus un bruit. Répète ce plan au croquis toutes les 0,2 s : aucune traversée, son visage lisible du début à la fin. L'image de la vague doit raccorder avec l'ouverture (`lieux/promenade/`).
- La cabane se découvre au rythme de la voix : planche jaune, œil peint, fenêtre, lampe, main, homme.
- La course finit par le bond dans ses bras, exactement le geste du ponton (reprends la pose exportée par `lieux/ponton/`), entiers tous les deux dans le cadre.
- Le récit de papa : la tempête et l'eau dans la rue se montrent par des images simples ; jamais de danger de mort à l'écran ; l'eau s'arrête aux portes et redescend. Sept hivers derrière la même fenêtre, un seul cadre.
- L'aube : le soleil sort de DERRIÈRE la ville, deux cents visages éclairés de face, l'ombre des toits qui se retire de la plage.
- Dernière image, dix secondes à tenir vivantes : trois tasses, trois silhouettes de dos, le garçon se retourne vers nous et allume sa lampe : un, deux, trois coups. La question finale s'affiche : laisse de la place.
- Deux images brutes de miniatures en 16:9, ouvertes par toi : 1. le garçon de face, terrifié, dos à la vague géante arrêtée ; 2. la cabane sur la dune, la lampe, une silhouette. Visages en grand, place pour un texte de deux lignes, et un sujet qui tient aussi dans un recadrage vertical.

Règles communes :
- Un plan toutes les 2 à 4 s, coupes sur les mots, jamais deux plans de suite avec le même cadre, toujours un mouvement de caméra lent et lisible, jamais plus de 1,5 s d'image fixe. On montre ce que la voix dit au moment où elle le dit. Dès qu'un personnage parle (répliques du récit), sa bouche bouge et l'autre réagit.
- 16:9 : compose en largeur, deux ou trois personnes plutôt qu'un visage ; sous-titres en bas : rien d'important sous 80 % de la hauteur, visages entre 15 % et 65 %. Coin haut gauche libre au début de chaque chapitre (la plaque s'y affiche).
- Un bras, une main ou un pied montrés seuls sortent toujours du bord du cadre ou d'un meuble, jamais coupés net dans l'image ; rien ne passe devant un visage ; aucune traversée, même en plan serré.
- Trois profondeurs, trois détails de vie par décor au moins, ciel et profondeur de champ, enseignes lisibles en français correct. La mer n'est jamais un monstre ; ni noyade, ni corps, ni mort.
- Cubes, gouttes, foule : toujours instanciés. Aucun clignotement : 3 flashs par seconde au plus.
- Bruitages riches et synchronisés, ambiances en boucle limitées à tes passages, avec fondus ; aucun mot dans les sons ; pas de musique (elle est posée au mixage).

Machine très partagée (rendus en cours, prioritaires) : une seule commande lourde à la fois, `nice -n 5` au plus, toute image par `bash scripts/sous-verrou.sh …`, au plus un seul rendu d'image à la fois, commandes de plus de 100 s en arrière-plan suivi (jamais de processus détaché). Travaille surtout au croquis (`scripts/croquis.ts`), puis deux planches de 24 images au plus en vraie lumière, la SECONDE APRÈS les derniers réglages. Si le code plante, `croquis.ts` laisse l'ancienne image en place : cherche « error » dans sa sortie. Dans `effets()` et `acteurs()`, T est toujours arrondi à l'image entière. Fichiers temporaires dans `/tmp/monde-longuemer-dune/`, à effacer à la fin. Les fichiers partagés sont aussi modifiés par d'autres : relis-les juste avant, change seulement tes lignes, écris de façon atomique.

Contrôles avant de rendre la main, sur TES passages (`--debut s --fin s` quand l'outil l'accepte) : physique 0 grave, `npx tsx scripts/controle-camera.ts longue-mer` 0 traversée dans tes plans, cadrage 0 grave, lumière, types (`bash scripts/types.sh longuemer`), deux planches réellement ouvertes et relues.

Interdit : git, rendu complet, voix, réseau, lecture de `.env`, toucher à CLAUDE.md, aux permissions ou au monde d'une autre vidéo, tout logo ou élément de Roblox, FiveM ou GTA. Aucun identifiant de modèle d'IA dans les fichiers.

Rapport final en français, 15 lignes au plus : nombre de plans, mesures réelles, instants à regarder dans le rendu, limites connues, et un texte de 2 à 4 mots pour chaque miniature. N'annonce rien que tu n'aies mesuré ou vu.

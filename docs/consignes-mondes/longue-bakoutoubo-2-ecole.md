Tu construis un lieu 3D (`ecole`) d'une vidéo longue horizontale (1920x1080, 30 i/s) dans le dépôt /home/user/agent-ia-tiktok. Commence toujours tes commandes par `cd /home/user/agent-ia-tiktok`. Réponds en français.

Vidéo : `longue-bakoutoubo`, « Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi 😂 l'histoire complète » : une comédie absurde et tendre, la version longue (environ 9 minutes, 6 chapitres) d'un des Shorts les plus vus de la chaîne (`humour-bakoutoubo-son`, monde `video/histoire/blocs/conte/bakoutoubo/`). Les spectateurs du hit doivent la reconnaître : même univers, mêmes personnages, même retournement. Monde `video/histoire/blocs/conte/longuebakoutoubo/`, coupé en 5 lieux. Récit : `histoires/recits/longue-bakoutoubo.json`. La voix EXISTE (ElevenLabs, 25 décembre 2026, 565 s) : `histoires/sorties/longue-bakoutoubo/minutage.json` est le VRAI minutage. Aucune seconde en dur quand même : tout se cale sur les mots (`t(d, scène, mot)`). Ne modifie ni le récit, ni la voix, ni le minutage.

À lire dans l'ordre : `docs/longue-bakoutoubo-regie.md` (ta mission : chaque point compte, surtout les fils rouges, ce que le spectateur du hit doit reconnaître et la section de ton lieu), puis `docs/longue-mer-regie.md` pour l'organisation, les contrats et les lectures qu'elle donne. Quand deux consignes se contredisent sur la taille des personnages, `docs/ORDRES-REEL-23-DEC.md` gagne : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, un gros plan sur quatre au plus et 1,5 s au plus, jamais seul dans une scène.

Le socle existe déjà (`conte/longuebakoutoubo/`) : lis d'abord l'en-tête de `commun.ts`, puis `histoire.ts`. Tu écris UNIQUEMENT le lieu `ecole` : `video/histoire/blocs/conte/longuebakoutoubo/lieux/ecole/` (il contient un lieu vide en attente : remplace-le), `src/audio/synth-longuebakoutoubo-ecole.ts` et ses bruitages dans `video/public/sfx/longuebakoutoubo-ecole/`. Tu ne touches ni au socle ni aux autres lieux ; besoin d'un changement ou d'un personnage de plus : dis-le dans ton rapport, et fais-le chez toi en attendant.

Points propres à ce lieu :
- Tu poses la mécanique du rire : un gag par plan, un temps d'arrêt après chaque chute.
- Le contrôle et le tableau : 27 élèves dans le cadre, une seule addition fausse, lisible.
- La fin répond au début : mêmes cadres, le nouveau est à son tour le seul en couleur froide.

Règles communes :
- Un plan toutes les 2 à 4 s, coupes sur les mots, jamais deux plans de suite avec le même cadre (sauf si la régie le demande), toujours un mouvement de caméra lent et lisible, jamais plus de 1,5 s d'image fixe. On montre ce que la voix dit au moment où elle le dit. Dès qu'un personnage parle (répliques du récit), sa bouche bouge et l'autre réagit.
- 16:9 : compose en largeur, deux ou trois personnes plutôt qu'un visage ; sous-titres en bas : rien d'important sous 80 % de la hauteur, visages entre 15 % et 65 %. Coin haut gauche libre au début de chaque chapitre (la plaque s'y affiche).
- Intérieurs : jamais de ciel visible au-dessus d'un mur ni de fil de lampe qui s'arrête dans le vide. Murs du fond et `plafond` des suspensions à 11 m environ ; papier peint répété sur un deuxième étage de panneaux. Rien ne montre le haut d'un mur coupé dans le cadre.
- Un geste répété (poser, taper, cligner) dure au moins 0,25 s à l'aller comme au retour : pas de main ni d'objet qui surgit en une image, aucun geste qui commence dans les 0,25 s avant une coupe.
- Un bras, une main ou un pied montrés seuls sortent toujours du bord du cadre ou d'un meuble, jamais coupés net dans l'image ; rien ne passe devant un visage ; aucune traversée, même en plan serré.
- Trois profondeurs, trois détails de vie par décor au moins, ciel et profondeur de champ, enseignes lisibles en français correct. Jamais une moquerie d'un peuple, d'un accent ou d'un vrai prénom : « Bakoutoubo » est un nom inventé, le ridicule est toujours pour la situation. Croix d'hôpital VERTE. Son vrai prénom n'est ni entendu, ni lisible.
- Foule, feuilles, neige, gouttes : toujours instanciées. Aucun clignotement : 3 flashs par seconde au plus.
- Bruitages riches et synchronisés, ambiances en boucle limitées à tes passages, avec fondus ; aucun mot dans les sons ; pas de musique (elle est posée au mixage).

Machine très partagée (rendus en cours, prioritaires) : une seule commande lourde à la fois, `nice -n 5` au plus, toute image par `bash scripts/sous-verrou.sh …`, au plus un seul rendu d'image à la fois, commandes de plus de 100 s en arrière-plan suivi (jamais de processus détaché : ni `nohup`, ni `setsid`, ni `&` final). Une commande refusée ne se contourne pas : dis-le dans ton rapport. Travaille surtout au croquis (`scripts/croquis.ts`), puis deux planches de 24 images au plus en vraie lumière, la SECONDE APRÈS les derniers réglages. Si le code plante, `croquis.ts` laisse l'ancienne image en place : cherche « error » dans sa sortie. Dans `effets()` et `acteurs()`, T est toujours arrondi à l'image entière. Fichiers temporaires dans `/tmp/monde-longuebakoutoubo-ecole/`, à effacer à la fin. Les fichiers partagés sont aussi modifiés par d'autres : relis-les juste avant, change seulement tes lignes, écris de façon atomique.

Contrôles avant de rendre la main, sur TES passages (`--debut s --fin s` quand l'outil l'accepte) : physique 0 grave, `npx tsx scripts/controle-camera.ts longue-bakoutoubo` 0 traversée dans tes plans, cadrage 0 grave, lumière, types (`bash scripts/types.sh longuebakoutoubo`), deux planches réellement ouvertes et relues.

Interdit : git, rendu complet, voix, réseau, lecture de `.env`, toucher à CLAUDE.md, aux permissions ou au monde d'une autre vidéo, tout logo ou élément de Roblox, FiveM ou GTA. Aucun identifiant de modèle d'IA dans les fichiers.

Rapport final en français, 15 lignes au plus : nombre de plans, mesures réelles, instants à regarder dans le rendu, limites connues. N'annonce rien que tu n'aies mesuré ou vu.

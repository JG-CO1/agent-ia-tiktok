# Relève (28 décembre 2026)

À lire en premier dans une session neuve. Branche de travail : `claude/gifted-mendel-tvisys` (elle n'a pas d'ancêtre commun avec `main` : lire les fichiers de `main` avec `git show origin/main:<chemin>`, ne pas fusionner). Répondre en français. **Ne rien publier sans l'accord de Gabriel.**

**Shorts Sunblock Studio : nouvelles règles de Gabriel du 31 décembre dans `docs/REGLES-SHORTS-2027.md` (elles priment), avec 3 idées qui attendent son choix. Rinto et Maël iront sur une autre chaîne.**
**Essai Blender terminé et envoyé (`output/essai-blender/`) : 26 s de calcul par image mesurées, contre 1,7 s avec le moteur actuel ; un Short d'une minute demanderait environ 10 h ici. Il faut alléger la scène avant d'en faire 3 par jour.** Images de l'épisode 1 de Rinto relancées le 31 décembre avec la voix de l'acteur B.
**Gabriel adore l'essai Blender (31 décembre : « tout est trop bien ») : il devient l'ouverture de l'épisode 1 de Rinto, avec sa voix et le prénom bipé (`scripts/blender/voix_intro.py`, `output/essai-blender/OUVERTURE_RINTO.mp4`, envoyée).** Reste à la coller devant l'épisode : elle est à 24 images par seconde, l'épisode à 30 ; refaire l'ouverture à 30 (600 images, environ 4 h) pour éviter les saccades. Voix : 272 crédits dépensés sur les 400 accordés. Clone partiel : ne jamais lancer `git grep` sur tout le dépôt, il télécharge tout et remplit le disque.

## Où on en est
| Travail | État |
|---|---|
| Film « la mer » (Short 3D, 2 min 32) | **Version 6 terminée et envoyée le 28 décembre** : ouverture en drone de course (extrait validé : « Excellent »), le reste est celui de la version 4 validée. Livraison prête dans `output/video_S_mer/` (2 vidéos, 2 miniatures, titre, descriptions). **Accord de Gabriel donné le 28 décembre** (titre, description, miniature 1) : à programmer par l'agent de publication. Pas encore en ligne. Gabriel : « Cette vidéo, on laisse comme ça » |
| « Le géant qui porte le ciel » (Short 3D, 2 min 08) | **Fabriqué le 28 décembre** après l'accord de Gabriel sur l'idée, livré dans `output/video_S_geant/` (2 vidéos, 2 miniatures, titre, descriptions, sous-titres). **Gabriel la garde telle quelle, avec la miniature 1** (« Nan refait pas, passe à la suivante », 28 déc.). **Accord donné pour la mise en ligne**, par l'agent de publication ; pas encore en ligne. Décor et plans : `video/ciel/`, scripts : `scripts/ciel/` (`rendre.ts`, `tranches.sh`, `son.py`, `recaler.py`, `sauts.py`), voix : `histoires/voix/monde-ciel/`. À chaque nouvelle prise ElevenLabs : `eleven.ts`, puis `recaler.py`, puis `voix.py` (sinon des fins de phrase sont mal coupées) |
| **Rinto, série en 4 épisodes** (scénario de Gabriel, 29 décembre, remplace « La seule qui connaît son prénom », abandonné) | Look de Rinto validé. Règle : le chiffre = combien de gens connaissent ton prénom, moins il y en a, plus on est fort ; de nuit, chiffre seul en néon. **Ép. 1 « Le dessin »** : texte et 5 images dans `output/rinto/episode1/`, avec le combat contre Brik réutilisé tel quel ; accord de Gabriel pour les voix reçu le 29 décembre (1 500 crédits au plus, environ 520 dépensés) ; voix dans `histoires/voix/rinto-ep1/`, minutage `scripts/rinto/pose_ep1.py`, mise en scène `video/rinto/ep1.ts` (rendu : `EP=1 npx tsx scripts/rinto/combat.ts plage …`), son `scripts/rinto/son_ep1.py`. Première version (skatepark et banc) refusée par Gabriel le 29 décembre : « le décor est nul », il veut une vraie ville. **Version dans la ville, validée (lieux, texte, voix) le 29 décembre au soir** : 10 scènes (avenue, glacier, dimanche avec le père, appartement, école, marché, toits, repaire de Brik, retour, papier), 1 min 37. Livrée dans `output/rinto/episode1_ville/` (deux versions sonores, deux miniatures, sous-titres, publication.txt). Six voix neuves : 139 crédits. Ville : `video/rinto/ville.ts`, lieux : `video/rinto/lieux.ts`, montage : `video/rinto/ep1.ts`. **Rien de publié : attendre son avis avant de publier et avant les épisodes 2 à 4.** Épisodes 2 à 4 : pas de voix sans son accord. **Ép. 2** : soirée calme à la maison, un homme au compteur 0 arrive et tue la sœur, hors champ, sans sang ni arme ; Rinto tombe à 0 ; noir. **Ép. 3** : il le traque et le combat. **Ép. 4** (libre) : Rinto part à la dérive, Brik trouve le morceau du dessin avec le prénom, le crie (bip), Rinto revient, compteur 1, Brik devient son seul ami. Rien de publié avant qu'il l'ait vu. Personnages : `video/rinto/persos.ts` (`lila`, `papa`) ; images : `npx tsx scripts/rinto/images.ts <dossier> e1,e2,e3,e4,e5` **Voix (Gabriel, 29 déc. au soir) : Rinto très calme et SÛR DE LUI, « un aura farmer », jamais traînant (précisé après écoute), tous les autres très humains, une émotion précise par réplique ; intentions déjà écrites dans `scripts/rinto/voix_combat.py`, accord de Gabriel pour les refaire (1 500 crédits au plus, 1 408 dépensés).** Prises retenues dans `histoires/voix/rinto-v2/`, posées par `pose_ep1.py` et `pose_voix.py` (accord « Mettre ces voix » pour Lila et Brik ; Rinto refait ensuite, `_leo_5`, `_leo_6`, `_leo_d`) ; « Y avait la queue » est devenu « Ma glace a même pas fondu ». **Acteur de Rinto CHOISI par Gabriel le 30 déc. : « Acteur B » = Adrien (`TTtB1x9U8PF0Vgf20IAP`, `adrien` dans `voix_combat.py`), très grave, calme, sûr de lui ; Léo et trois autres sont refusés. Prises retenues : `*_adrien_5` et `*_adrien_d` (répétitions coupées), posées ; bouches contrôlées, sous-titres et son (`rinto2/son2`) recalés. Écoute : `output/rinto/voix_v2/RINTO_VOIX_ACTEUR_B.mp4`. 206 crédits dépensés sur les 400 accordés ce jour-là. Ne pas cloner ni imiter la voix d'une vraie personne.** Essai Blender : relancer `essai.py` avec la même commande, il reprend où il s'est arrêté. **Reste à refaire les images de l'épisode (4 files, environ 1 h 20), après l'essai Blender.** |
| Rinto contre Brik (scène de combat, 18 s, à part) | Demandée par Gabriel le 29 décembre, avec « notre phonk en fond ». **Version 2** après son retour (« hyper lent », adversaire plus fort, ralentis plus propres, glace qui tombait à côté, petites phrases d'aura pour Rinto seulement : « Beaucoup trop lent. » en arrêtant une patate d'une main). Livrée dans `output/rinto/combat/` (avec musique, et `_SANS_MUSIQUE`). **Version 3** : « il faut qu'il parle » : six répliques avec de vraies voix (`scripts/rinto/voix_combat.py`, `scripts/rinto/pose_voix.py`), bouches calées, phrases toujours écrites à l'écran. **Rien de publié, attendre son avis.** Code : `scripts/rinto/mouvement_brik.py` (vrais mouvements de boxe posés sur Brik, `video/rinto/brik.json`), `video/rinto/combat.ts` (chorégraphie en mesures de la funk), `video/rinto/anim.ts`, `scripts/rinto/combat.ts` (rendu ; le mode `mesure` donne la position des mains, des gants et des têtes), `scripts/rinto/son_combat.py` (son, le MP3 n'est pas dans le dépôt). |
| Style des combats | Essai v3 validé (« Parfait le combat ! ») : aura, rapide, jambes vivantes, drops sur les coups, décor qui casse, rien au-dessus des têtes. Modèle pour toutes les vidéos longues de combat |
| « Le Dernier Prénom » | Feu vert de Gabriel le 28 décembre. **Épisode 1 proposé** dans `output/dernier-prenom-ep1/` (5 accroches, déroulé, 4 images dans le style v3). Attend son accord et la musique funk ; ensuite un extrait du duel de 15 à 20 s, puis l'épisode |
| Shorts | Livrés jusqu'au 8 janvier (lot 51). Lots 52 à 54 en pause jusqu'après le 3 janvier |
| « Niveau 99 » | Fini, ne plus y toucher |

## Nouvelle vidéo : l'ordre à suivre
1. Proposer l'idée, 5 accroches, le texte et 3 ou 4 images. **S'arrêter et attendre son accord.**
2. Ensuite seulement : la voix, puis le rendu complet, les contrôles, l'envoi.
3. Ne pas refaire ce qui est validé. Garder tous les contrôles.

## Consignes en vigueur
- **Ouverture** (`docs/OUVERTURE-HOOK-ET-CAMERA.md`), pour absolument toutes les vidéos : plus de « Dans cette ville… » ni « Dans ma ville… » ; un hook propre à l'histoire ; caméra « drone de course » (validée : « Excellent »).
- **Voix** : Hugo, la voix par défaut de `config/chaine.json`. Jamais aiguë. Aucun achat de crédits.
- **Bouche** : La bouche bouge en même temps que les mots (Gabriel, 28 déc.) : dès que la voix est prête, `python3 scripts/bouche.py <voix seule> <minutage.json>`, puis la même commande avec `juge` à la fin. À refaire à chaque changement de voix ; ne pas rendre si `juge` refuse.
- **Son** : deux versions de chaque Short, avec musique et `_SANS_MUSIQUE` ; la voix 10 dB au-dessus de la musique ; crêtes à -3 dBFS au plus.
- **Images** : personnages entiers, gros plans 1 sur 4 au plus ; fichiers sous 100 Mo ; 3 éclairs par seconde au plus.
- **Histoires et combats** : `git show origin/main:docs/REGLES-SCENARIO-COMBATS.md`, `docs/ORDRES-REEL-23-DEC.md`, skill `combat-anime`.
- La funk des combats ne va jamais seule dans le dépôt (il est public). Si elle manque, la redemander à Gabriel.

## Fichiers utiles
- Format « monde impossible » : `docs/MONDE-IMPOSSIBLE.md` (commandes comprises), skill `recette-mondes-impossibles` (mise à jour envoyée à Gabriel, à enregistrer sur son compte ; sinon elle dit encore « Dans cette ville… » : suivre les guides du dépôt), moteur `video/mer/`, scripts `scripts/mer/`.
- Film de la mer : `histoires/monde-mer/` (texte, minutage), `histoires/voix/monde-mer/` (voix : à recopier dans le dossier donné à `eleven.ts`, rien n'est alors refacturé).
- « Le Dernier Prénom » : `docs/DERNIER-PRENOM-SCENARIO.md`, `histoires/recits/longue-prenom.json`, `histoires/voix/longue-prenom/`.
- Plan des lots : `output/plan-5-jours.md`.
- **Pas dans le dépôt** : les images du film de la mer et ses anciennes versions (la version finale est dans `output/video_S_mer/`). Tout redessiner prend environ 45 minutes.

## Ce qui reste, dans l'ordre
1. Film de la mer : tout est prêt dans `output/video_S_mer/publication.txt`, accord donné le 28 décembre, reste la mise en ligne par l'agent de publication. Prochaine vidéo « monde impossible » : une session neuve prépare les propositions (idée, accroches, texte, images).
2. « Le Dernier Prénom », s'il donne son feu vert : épisode 1 d'abord, combat contre Minuit dans le style v3, et les 4 premières phrases à récrire (plus de « Dans cette ville… »).
3. Après le 3 janvier : lots 52, 53 et 54, avec la nouvelle ouverture.
4. À lui demander : 9 titres des Shorts déjà livrés pour le 3 au 8 janvier contiennent encore « Dans ma ville… ».

## Retour de Gabriel sur « Le géant » (28 décembre)
« C'est pas mal mais ça reprend exactement la même recette que la mer, il faut des petits changements quand même, genre la ville, le perso, les plans… c'est bien mais peut mieux faire. »
- **Pour chaque nouveau « monde impossible » : changer la ville, l'heure et les couleurs, la forme des personnages et la façon de filmer.** Réutiliser le moteur, pas le décor.
- Décision finale : la version 1 du géant est gardée, on ne la refait pas. La remarque vaut pour les vidéos suivantes.
- Il a choisi la **miniature 1** (« Il porte le ciel »).
- Univers 2 dessiné (bourg en gradins au soleil couchant, nouveaux personnages) : images dans `output/monde-ciel/univers-2/`, code `video/ciel/village.ts`, `persos2.ts`, `essai.ts`, commande `npx tsx scripts/ciel/essai.ts <dossier> 1 a,b,c,d`. **Réservé à une prochaine histoire** (Gabriel ne veut pas refaire le géant).
- « Passe à la suivante et oublie pas le truc du combat » (28 déc.) : la suite doit tenir compte du combat (style v3 « aura »).

- **Dernier Prénom, extrait du duel (28 déc.)** : `output/dernier-prenom-ep1/extrait_duel_SANS_MUSIQUE.mp4` envoyé à Gabriel, on attend son avis avant l'épisode entier ; la funk manque toujours.

- **Gabriel, 29 déc. 2026** : décors jamais vides (trois épaisseurs derrière le combat, des gens, des objets qui cassent) ; aucun ralenti visible ; déplacements par téléportation, à garder dans le même plan pour qu'on les voie.
- Extrait du duel v2 envoyé le 29 déc., avis attendu ; la funk manque toujours.

- **Gabriel, 29 déc. (suite)** : celui qui prend un coup doit être projeté, plié, décollé, jamais intact ; effet manga = l'image elle-même passe en BD à l'impact (`souple/Manga.ts`), jamais une page blanche ; Minuit = `spectre`, Maël = `maelF`.

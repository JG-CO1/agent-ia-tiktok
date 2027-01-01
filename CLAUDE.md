# Qui Est Devant ? : studio vidéo (nom de travail : Gros Écart)

Chaîne faceless de comparaisons en 3D (TikTok, YouTube Shorts, Instagram). Slogan : « On compare tout. En 3D. »
Chaîne YouTube : « Qui Est Devant ? » (@QuiEstDevant), hashtag #quiestdevant. Jamais sur histoire-roblox.
Propriétaire : Gabriel, non technique. Lui parler en français simple et court.
Cette branche `gros-ecart` est indépendante du reste du dépôt : ne jamais la fusionner, ne jamais toucher aux autres branches.

## Règles non négociables
1. **Zéro chiffre inventé.** Chaque chiffre dit ou affiché vient de `episodes/<id>/data.json` (source, adresse, date, unité). Une recherche web = 2 sources concordantes.
2. **Durée 65 à 80 s** (jamais sous 62), 1080x1920, 30 i/s.
3. **Jamais deux vidéos qui se ressemblent** : YouTube coupe la monétisation des chaînes faites au même moule. Par rapport aux 5 derniers épisodes (`journal.csv`), changer au moins 3 éléments : monde 3D, mouvement de caméra, structure du récit, palette du décor, type de comparaison. Chaque vidéo explique le **pourquoi**.
4. **Voix ElevenLabs** (accord de Gabriel, 23 déc. 2026 ; la voix locale est REFUSÉE) : `leo` et `adina`, une vidéo sur deux. Environ 1 200 crédits par vidéo, pris sur l'abonnement partagé avec ses autres chaînes : une seule prise par épisode. Son en synthèse, 3D en code, rien d'autre de payant sans accord.
5. Aucun logo, marque, personnage protégé, visage réel, musique connue. Aucune moquerie d'un peuple.
6. Ne jamais dire « c'est prêt » sans `controle.py` au vert ET la planche regardée.

## Le niveau exigé par Gabriel (22 déc. 2026)
La première version de l'épisode 1 (`src/ep001/Scene.tsx` : fond jaune plat, deux cubes immobiles) a été REFUSÉE : « on se fait chier », « à dormir debout ». Ne jamais refaire ça. Le modèle, c'est la version « cinéma » : `src/ep001/Duel.tsx`, `debut.tsx`, `suite.tsx`.
- **Une action violente dans la première demi-seconde** (chute, explosion, choc), déjà en cours à l'image 1.
- **Un plan toutes les 1,5 à 3 secondes**, caméra toujours en mouvement, un effet fort par plan.
- **Deux personnages qui s'affrontent** (`src/lib/perso.tsx` : bras, jambes, visage), jamais des graphiques qui montent.
- **Décor complet** : ciel, ville ou paysage en profondeur, sol qui reflète, brume, particules, lumières contrastées (`src/lib/cine.tsx`, caméra dans `src/lib/plan.tsx`).
- Couleurs qui changent d'un acte à l'autre. Musique rapide, bruitage sur chaque choc, silence avant le plus gros.
- Une seule histoire par vidéo, avec un retournement. Pas de liste, pas de cours.

## Le hook (les gens partent trop tôt, c'est le point faible connu)
- Image 1 : déjà belle, déjà une tension, comprise sans le son. Aucun logo, aucune intro.
- 0-2 s : un fait qui choque, 7 mots à l'écran maximum. 2-6 s : une question dont la réponse arrive à la fin.
- Écrire 10 hooks aux mécaniques différentes, garder le meilleur. Interdits : « Arrête de scroller », « Tu ne vas pas y croire », « Salut », « Aujourd'hui on va voir ».
- Du nouveau toutes les 3 à 5 s. Coupe de musique juste avant le grand moment. La dernière phrase relance la première (boucle), et le décor revient à l'image 1.

## Le langage
Un pote de 20 ans, malin et drôle. Tutoiement, phrases de 12 mots maximum, « y'en a », « c'est pas ». Une expression jeune toutes les 10 s maximum. Pas de « wesh », pas de gros mots, pas de mème périmé. Écrire les nombres comme on les dit.

## La marque
Jaune #FFC400, encre #171A26, rouge #FF4524, crème #FFF3D6. Police : `public/police.woff2`. Mascotte : `PetitRouge`, présent dans chaque vidéo, il réagit (regard, bouche, sourcils, sursaut).

## Fabriquer un épisode
0. `bash tools/installe.sh` (session neuve).
1. Sujet : premier « à faire » de `sujets.md`. Numéro : dernier de `journal.csv` + 1.
2. `episodes/<id>/data.json`, puis `script.json` (voir ep001). `[1945.|Mille neuf cent quarante-cinq.]` = affiché | prononcé. Alterner Léo (homme) et Adina (femme).
3. Voix : `python3 tools/voix-demande.py <id> leo` (GitHub fabrique l'audio en 1 min, la clé reste chez GitHub), puis `python3 tools/voix-importe.py <id>` : donne la durée et cale chaque mot (`gap=0.06` pour rallonger un peu). Compter environ 1 150 à 1 250 lettres pour 62 à 72 s. `tools/voix.py` (voix locale gratuite) ne sert qu'aux brouillons. Si les crédits manquent, le dire à Gabriel au lieu de livrer la voix locale.
4. `src/<id>/Scene.tsx` : **nouveau décor**, avec les briques de `src/lib` (ajouter les nouvelles briques utiles dans `src/lib`). Tout se cale sur la voix avec `deb/fin/mot`. Déclarer dans `src/Root.tsx`. `npm run types`.
5. `. tools/navigateur.sh; export NAV; node tools/images.mjs <id> essai1 auto 0.33` (2 images par plan, un seul navigateur, 1 à 3 min) ou une liste d'images `"0 60 …"` ; `python3 tools/mots.py <id>` avant. Les REGARDER, corriger. Mettre une image par moment fort et par coupe.
6. `episodes/<id>/son.json` puis `python3 tools/son.py <id>` puis `python3 tools/controle.py <id> --son`.
7. `bash tools/rendu.sh <id> v1` en arrière-plan (8 à 20 min). Reprend tout seul après une coupure.
8. `src/<id>/Mini.tsx` + `bash tools/miniature.sh <id>` : **une seule** miniature 1080x1920, moins de 2 Mo, 2 à 4 mots énormes, rien d'important dans les 12 % du haut ni les 20 % du bas.
9. `python3 tools/controle.py <id>` + regarder 12 images tirées de la vraie vidéo.
10. `episodes/<id>/bio.txt` : titre (100 caractères maximum), description (accroche, question, source, « Voix de synthèse »), 5 hashtags, commentaire à épingler.
11. Ligne dans `journal.csv`, sujet coché dans `sujets.md`, commit et push sur `gros-ecart` seulement.

## Le studio (depuis les épisodes 2 à 5)
- **Montage** : `src/lib/film.tsx`. `film(voix, ({deb})=>[[instant, plan, "segment", recul, inclinaison]…], premierPlan, hud?)`. `recul` 1,3 = caméra 30 % plus loin (presque toujours utile en vertical, viser 1,2 à 1,6) ; `inclinaison` négative = sujet plus haut à l'écran. Modèles : `src/ep002` (argent), `ep003` (course), `ep004` (arène), `ep005` (plongée avec jauge).
- **Personnages** : `perso.tsx` (`theme` rouge, nuit, or, bleu, gris ; `acc` chapeau, barbe, lunettes, masque, casque, bandeau), `betes.tsx` (chat, lévrier, guépard, lion, hippo, croco, chien, mammouth, requin, moustique, serpent, faucon, baudroie, poisson pâle).
- **Décors et objets** : `objets.tsx` (billets, pièces, piles, tour, maisons, colonnes, 1 000 cubes), `espace.tsx` (avion, bolide, station, capsule, sonde, Terre, stade, savane, nuages), `abysse.tsx` (eau, fosse, épave, méduse, poids, sac, montagne, déchets, jauge). Ne pas reprendre le même monde deux fois de suite.
- Fond et brume d'une scène : `<Ambiance>` (cine.tsx), jamais `attach="background"` (reste noir).
- Voix trop courte de 1 ou 2 s : `python3 tools/pause.py <id> segment=0.25 …`, sans refaire la voix. Un script de 14 segments courts fait 48 s : il en faut 16 à 18 pour passer 62 s.
- « Ton chat ? » se prononce mal (« chatte ») : écrire « Et le chat ? ». Toujours lire la ligne « À RÉÉCOUTER ».
- Plusieurs rendus : `bash tools/file.sh "ep003 v1" "ep004 v1"` les enchaîne.
- Miniatures : `src/lib/affiche.tsx` + `src/minis/index.tsx` (grand visage en haut, 2 à 4 mots au milieu, victime en bas).

## Rythme voulu (26 déc. 2026, remplace tout ce qui précède)
**Depuis le 1er janv. 2027 : un seul passage par semaine, le dimanche matin.** Il fabrique la longue et ses shorts pour toute la semaine ; Gabriel les poste au fil des jours. Livrer avec un jour de publication conseillé par vidéo.
Gabriel : « de nouvelles vidéos que du format long et après tu découpes shorts ». Donc :
- **Plus aucun short fabriqué seul.** On fabrique une longue NEUVE (16:9, 5 à 10 min), puis on découpe les shorts dedans.
- Neuve = sujet, script et mondes 3D jamais utilisés. Ne plus assembler d'anciens épisodes (la longue001 était un assemblage).
- Écrire la longue en chapitres de 65 à 80 s. Chaque chapitre a son hook, sa chute et se comprend tout seul : un chapitre = un short.
- Short = le même chapitre, même voix et même son (aucun crédit en plus), rendu en 1080x1920. Jamais un simple recadrage du 16:9. Chaque short a sa miniature et sa bio.
- Les règles des shorts (durée, hook, contrôle) restent valables pour chaque découpe.
- Une seule longue en chantier à la fois. Idées : VIDEOS-LONGUES.md.
Crédits de voix : lire le reste avec `{"n":…,"liste":true}` dans `voix/demande.json` (compter 1,1 crédit par lettre ; remise à zéro le 14 janvier 2027).

## Vidéo longue (16:9, 1920x1080, 5 à 10 min)
- Modèle : `longue001`, « L'ascenseur aux 5 duels » : quiz, 5 étages, chrono de 3 s, score sur 5, dernier étage verrouillé montré dès le début.
- Les scènes s'adaptent toutes seules au format large (`film.tsx`, `ecran.tsx`, `Duel.tsx` : `width>height`). Un épisode vertical rendu en `<id>-large` est donc réutilisable tel quel.
- Fabriquer : passages `episodes/liensNNN` (voix, `pause.py` pour les temps de réponse, `son.py`), `episodes/longueNNN/plan.json`, `python3 tools/longue.py longueNNN` (son, voix.json, montage.json), `src/longueNNN/index.tsx`, `controle.py longueNNN --son`, `rendu.sh longueNNN v1` (environ 3 h 30 pour 7 min).
- Une longue toute neuve = 8 000 à 9 000. Ne pas réutiliser deux fois les mêmes épisodes.
- Miniature 1920x1080, texte à droite, rien en bas à droite. Bio avec chapitres.

## Ranger sur le Mac de Gabriel (demande du 23 déc. 2026, à CHAQUE vidéo)
Dossier `/Users/gabrielturgot/Movies/Qui Est Devant/NN Sujet court/` avec `Video.mp4`, `Miniature.jpg`, `Titre et bio.txt`. Envoyer d'abord la vidéo avec SendUserFile, puis `device_commit_files` : la vidéo par son `file_uuid`, la miniature et le texte par `/mnt/user-data/outputs/`. Vérifier avec `device_list_dir`. `device_bash` est lent, inutile ici. Noms de dossiers : lettres, chiffres, espaces seulement.

## Publier sur YouTube (accord du 23 déc. 2026 pour les épisodes 1 et 2 ; demander pour les suivants)
- Accès séparé de la chaîne Roblox, limité à « envoyer » et « lire » (ni modifier ni supprimer). `tools/youtube.mjs` refuse toute autre chaîne que @quiestdevant.
- Première fois : `{"action":"lien"}` dans `youtube/demande.json`, Gabriel ouvre `youtube/lien.json`, autorise lui-même, copie l'adresse 127.0.0.1 ; puis `tools/youtube-code.mjs`, commit, push.
- Un épisode : `python3 tools/youtube-fiche.py ep00N`, vidéo découpée dans `youtube/envoi/` (`split -b 45M -d …mp4 youtube/envoi/ep00N.mp4.` + `ep00N.jpg`), push ; puis `{"action":"publier","episodes":["ep00N"]}`, push. Résultat dans `youtube/publie.json`. Les morceaux partent tout seuls après l'envoi.
- Commentaire épinglé : à la main dans son Chrome (l'accès ne le permet pas). Une ou deux vidéos par jour au maximum.

## Monter la 3D avant la voix
`python3 tools/voix-estime.py ep007` écrit un minutage estimé (`"estime":true`) sans fabriquer de voix. `voix-importe.py` le remplace ensuite. Ne jamais lancer un rendu final sur un minutage estimé. Longue en chantier : `episodes/longueNNN/ETAT.md`.
Décor de l'usine (ep007) : `src/lib/usine.tsx` (5 teintes, engrenages, cœur-machine, compteur à chiffres, roue, tapis, presse, frigo, compteur de pouls `Pouls`) ; souris et éléphant dans `betes.tsx`.
Décor du quartier (ep008) : `src/lib/quartier.tsx` (lumières `JOURS` : midi, matin, dore, labo, nuit, automne, hiver ; clôture, niche, barbecue, basket, fusée, hélice d'ADN, marches de l'âge, porte, skate, gâteau, tableau, calendrier). Bêtes `labrador`, `chiot`, `papi`, `chihuahua` ; `tete={…}` accroche un accessoire à la tête (cravate, lunettes, toque, casque, moustache).
Décor de la mare (ep006) : `src/lib/mare.tsx` (heure du jour de 0 à 1, éphémère, larve, truite, nuée, cœur, chronomètre).

## Rendre une longue et ses shorts (28 déc. 2026, méthode à suivre)
1. Un épisode par chapitre + `liensNNN`. `python3 tools/plans.py ep009 0.2` (puis 0.8) donne une image par plan à regarder, à passer à `images.mjs`, en vertical ET en `-large`.
2. Images : `tools/passage.sh v1 ep006-large …` en DEUX files en même temps (un seul cœur sert par file). Environ 0,8 à 1,4 s par image : compter 7 h pour une longue de 8 min + 7 shorts. Les programmes s'arrêtent si la conversation se termine : attendre avec des `sleep`.
3. `tools/longue.py`, puis `tools/longue-assemble.py longueNNN v1` (40 min si le rendu tourne à côté), puis `tools/controle.py`. Envoi limité à 400 Mo.
4. `tools/short.sh ep006 v1` finit chaque short. Copies : garder l'image, refaire l'audio en 192k au moins (160k fait dépasser la crête).
Décors neufs : `village.tsx` (saisons, `Mamie`), `banquise.tsx` (`Groenland`), `cretes.tsx` (`Pin`, `Souche`), `lagon.tsx` (`Meduse2`), `cubes.tsx` (`Boites` : des centaines de cubes en une pièce), bougies dans `src/liens002`.

## Longue 3, « le bruit » (LIVRÉE le 31 déc. 2026)
Bilan : `episodes/longue003/ETAT.md`. Décors neufs : `silence.tsx` (`Chambre` 5 teintes, `PorteLourde`, `Couloir`, `Oreille`, `Voix3D` ondes de voix, `Cadran` à décibels = fil rouge des six chapitres), `western.tsx` (`FarWest` 4 teintes, `Crevette`, `Pince`, `PetitPoisson`, `BulleG`, `Stetson`, `Facade`, `Cactus`).

Autres décors : `tribunes.tsx` (grand stade, foule), `noir.tsx` (`Sonar` : décor en points allumé par les clics, cachalot, calamar, fusée), `pasdetir.tsx` (aube, panache, trombes d'eau), `volcan.tsx` (mer, volcan, navire, île, `TerreOnde`, baromètre). Raccourcis : `regie.tsx` (`cam`, `T3`).
Outils neufs : `tools/montage.py` écrit `index.tsx` depuis une liste courte ; `tools/partition.py` écrit `son.json` depuis `partition.txt` (bruitages `clic` et `coeur` en plus).

## Longue 4, « six épreuves contre les animaux » (EN CHANTIER, commencée le 1er janv. 2027)
Avancement : `episodes/longue004/ETAT.md`. Décors neufs : `bousier.tsx` (`Prairie` 3 teintes, `Galerie` de terre vue de côté, `Boulevard` 2 teintes, `Bousier`, `Bus`, `Bouse`), `canopee.tsx` (`Canopee` 3 teintes, `Cercope`, `ArcSaut`, `Mousse`, `Toits`, `Catapulte`, `Chapiteau`, `Puce`, et `Score` = le panneau de score commun aux six épreuves), `migration.tsx` (`Large` 3 heures du jour, `Barge`, `Alaska`, `Plage`, `Cabine` d'avion, `Auto`, `SiegeA`).

## Pièges déjà réglés
- `NAV` ne survit pas d'une commande à l'autre : refaire `. tools/navigateur.sh; export NAV` dans la même commande que `images.mjs`, sinon il essaie de télécharger un navigateur et échoue.
- Nombre en fin de phrase : mettre le point DANS les crochets (`[400.|Quatre cents.]`), sinon le sous-titre affiche « 400 . ».
- Bête vue de profil en vertical : recul 1,4 à 1,6, sinon la tête sort du cadre.
- Personnage qui saute très haut : faire suivre la caméra (position calculée à chaque image), pas deux clés de `cam`.
- Jamais de titre 3D blanc sur ciel clair ni sur jaune : rouge, ou encre.
- Session redémarrée pendant un rendu : les morceaux finis restent. Effacer les dossiers `verrou` et `.paquet-p*`, relancer `passage.sh`.
- Finir un short pendant que deux rendus tournent prend 8 à 10 min : le lancer en arrière-plan.
- Longue de 7 min 48 et 6 shorts : environ 3 h 30 de rendu avec deux files.
- Regarder aussi la TOUTE fin de chaque plan (95 %) : un titre peut sortir du cadre quand la caméra avance.
- Mur de décor : au moins 44 de large, sinon on voit ses bords en 16:9.
- `Voix3D` face à la caméra cache le personnage : l'orienter de côté.
- `Texte3D` n'a que les majuscules, les chiffres et quelques signes : ni minuscule, ni `/`, ni `:`, ni `*` (ils deviennent « ? »). Écrire « 20 DB » ; pour « KM/H », passer par `noms` (texte à plat).
- `images.mjs` est très bavard : envoyer sa sortie dans un fichier et ne garder que les lignes ERREURS, Error et sorties/.
- Lancer `python3 tools/mots.py <id>` AVANT les images : un mot introuvable arrête tout le rendu.
- Morceau de rendu refait et recollé avec ffmpeg : ajouter `-video_track_timescale 90000`, sinon la vidéo double de durée.
- Rochers ou arbres tirés au sort : jamais devant la caméra (forcer z négatif).
- `LatheGeometry` : donner les points du bas vers le haut, sinon la forme est éclairée à l'envers.
- Pastille du haut + grand nombre 3D : écrire le nombre sur UNE ligne (« 42 ANS », hauteur 0,98) et vers y=4,3, sinon ils se chevauchent en vertical.
- Début de plan trop serré sur une bête : la tête est coupée en vertical. Commencer à 6 m au moins et regarder une image à 20 % ET à 80 % de chaque plan.
- Un segment de plus de 3 s se coupe en deux plans : `[mot("seg","mot")-0.08,pX2,"seg",…]` dans `index.tsx` (voir ep008).
- Grand mur : ne pas prendre `P g="cube"` (coins très arrondis quand il est grand), utiliser un `<boxGeometry>`.
- Décor de plein jour : `vignette:0.55`, sinon les coins sont trop sombres.
- Recherche web : WebSearch ne rend que des titres et des liens, et WebFetch refuse une adresse qui n'est pas sortie d'une recherche (refus = 5 min perdues et un appel compté). Donc 1 recherche puis 2 pages ouvertes par sujet : 15 appels = 5 sujets, pas plus.
- `mots.py` répondait « ok » sans rien lire dès qu'un plan avait un recul de caméra : réparé le 27 déc., il affiche le nombre de plans lus.
- `mot("arrête")` ne trouve pas « s'arrête » : écrire le mot avec son apostrophe.
- Compteur en haut de l'écran (`Pouls`, `Minuteur`) : garder les titres 3D nettement dessous en vertical, et jamais de texte rouge sur décor rouge.
- `Artifice` proche de la caméra jaunit toute l'image : le mettre à z=-6 ou plus loin, v=4.
- Image 0 : pas de `flash` ni de flou `zoom` fort à t=0, sinon la première image est blanche. Faire démarrer les gerbes avant 0 (`t+0.42`).
- Yeux fermés : `Oeil` avec `cligne=1` laisse un trait blanc bizarre, dessiner une paupière à la place (voir `Ephemere`).
- Erreur React 300 au rendu (pas visible sur les images seules) : un `use…()` placé après un `return null` ou dans un `?:`. Toujours appeler les hooks en haut du composant.
- Rendu long : la commande s'arrête au bout de 2 h, relancer la même ligne, elle reprend. Copie de livraison d'une longue : 6 600k (363 Mo pour 7 min, limite 400 Mo sur le Mac), environ 25 min.
- Crête du son au-dessus de -0,9 dB après encodage : refaire seulement l'audio avec `alimiter=limit=0.74:level=false`, AAC 256k, image copiée.
- Couleurs : pour juger une image tirée de la vidéo, l'extraire en PNG (en JPG, ffmpeg fausse le jaune).
- Deux étiquettes voisines se chevauchent vite : écarter avec le 2e argument de `lab()`.
- Le rendu « cinéma » prend environ 30 minutes (0,8 s par image) : le lancer en arrière-plan.
- Lumière : si l'image devient blanche ou toute jaune, baisser les `Halo`, `pointLight` et `bloom` avant tout le reste.
- Texte 3D : 4 chiffres = hauteur 1,3 à 2 maximum, sinon il est coupé en vertical. Pour corriger un passage : nouveau dossier `v2`, y copier les morceaux bons, relancer `rendu.sh <id> v2`.
- Animation : tout se calcule à partir du temps `t` de `useCurrentFrame()`. `useFrame` seulement pour dessiner (voir `cine.tsx`), jamais pour animer. Pas de CSS animé ou `Math.random` (utiliser `random("graine")`).
- `flat` sur `ThreeCanvas`, sinon le jaune devient terne. Sol = `shadowMaterial` sur fond CSS : les deux couleurs restent identiques.
- Texte lié à un objet : `projette()`, jamais une position fixe.
- En vertical, tout ce qui est large déborde : mettre en profondeur, reculer la caméra.
- Haut de l'image : source à 168, année de 210 à 480. Étiquettes sous 620. Sous-titres à 1330. Garder les visages entre 620 et 1300.
- `sourcil` positif = triste, négatif = décidé.
- Ne pas effacer les anciens essais : utiliser un nouveau nom (`essai2`, `v2`).

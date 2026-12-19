# Rapport de production — lot 29 (18 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts et TikTok. Images 3D fabriquées en local (Remotion + Three.js), montage et contrôles avec FFmpeg, voix ElevenLabs (aucune voix locale), bruitages synthétisés par programmation, musique « Numbers » très discrète sous les voix. Aucun générateur vidéo externe, aucun extrait téléchargé, aucun logo ni élément de Roblox, FiveM ou GTA, aucune interface de jeu. Personnages et décors originaux.

Compteur de règles : 13 → **14** (`histoires/compteur-regles.txt`). La vidéo C n'y touche pas.

## Les trois vidéos

| | A — émotion | B — règle n°14 | C — humour |
|---|---|---|---|
| Dossier | `output/video_A_piscine/` | `output/video_B_regle_14/` | `output/video_C_poignees_de_main/` |
| Titre | Dans cette piscine, personne ne nage dans le couloir 6 après la fermeture… sauf mon grand-père (94/100) | Règle n°14 de la ville : un arbre par habitant… si ton arbre meurt, tu dois partir (82/100) | Dans cette ville, la police contrôle les poignées de main… CLAC-BIP ! 🤝🚨😂 (73/100) |
| Durée | 85,2 s | 83,8 s | 87,3 s |
| Mots | 241 (narration) | 229 (narration) | 205 (dialogues, 8 voix) |
| Taille | 69,2 Mo | 59,2 Mo | 80,6 Mo |
| Question finale (dite en dernier) | Et toi, quel prénom tu écrirais au fond de l'eau ? | Et toi, tu donnerais une branche de ton arbre à qui ? | Et vous, vous m'auriez serré la main comment ? |
| Hashtags | #Shorts #Piscine #Storytime #GrandPere #InThisTown | #Shorts #Regle14 #InThisTown #Storytime #Papa | #Shorts #Humour #Sketch #PoigneeDeMain #Police |
| Miniature 1 (émotion) | « IL M'A OUBLIÉE » | « IL M'A TOUT DONNÉ » | « POIGNÉE NON CONFORME » |
| Miniature 2 (mystère / gag) | « LE COULOIR INTERDIT » | « SON ARBRE VA MOURIR » | « UN BONJOUR, UNE AMENDE » |

Chaque dossier contient : `video_finale.mp4`, `script.txt` (texte intégral), `decoupage.md` (découpage plan par plan), `scenes.json`, `sous_titres.srt`, `publication.txt` (titre + BIO + question + 5 hashtags), `description.txt`, `hashtags.txt`, `controles.md` (contrôles détaillés), `miniature.jpg`, `miniature_b.jpg`, `src/` (récit, minutage, sous-titres, sources).
Copies de montage : `videos/video-61-piscine-couloir6/`, `videos/video-62-regle-arbre/`, `videos/video-63-humour-poignees/` (final.mp4, assets, audio/README.txt). Voix et bruitages : `output/lot29_commun/audio/`. Commandes de reproduction : `output/lot29_commun/rendu.sh`.

## Fidélisation

- **B** : « Tu survivras à la règle n°15 ? Abonne-toi, rendez-vous demain. » est dit et affiché (75,8–79,1 s) sur l'affiche « RÈGLE N°15 / DEMAIN » avec l'animation S'ABONNER, juste avant la question finale, qui reste la dernière phrase. La BIO ajoute « Règle n°15 demain : abonne-toi pour devenir habitant de la ville. »
- **A** : la BIO ajoute « Règle n°15 de la ville demain sur la chaîne. »
- **BIO** des trois : 2 phrases d'accroche, la question, puis 5 hashtags, #Shorts en premier.

## Contrôle qualité technique (sur les fichiers finaux)

Outils : ffprobe, décodage complet, blackdetect, freezedetect, silencedetect, ebur128 (crête vraie), 2 planches contact de 30 images par vidéo, images clés en pleine résolution, comparaison mot affiché / minutage de la voix.

| | A | B | C |
|---|---|---|---|
| Format | 1080×1920, 30 i/s | 1080×1920, 30 i/s | 1080×1920, 30 i/s |
| Codecs | H.264 High + AAC LC 48 kHz stéréo | idem | idem |
| Décodage complet | sans erreur | sans erreur | sans erreur |
| Images noires / figées > 1,5 s | aucune | aucune | aucune |
| Silence > 0,3 s sous −45 dB | aucun | aucun | aucun |
| Intensité intégrée | −16,4 LUFS | −16,5 LUFS | −16,5 LUFS |
| Crête vraie | −3,7 dBFS | −4,2 dBFS | −3,9 dBFS |
| Voix (médiane pendant les mots) | −16,4 dB | −17,6 dB | −16,9 dB |
| Sous-titres synchronisés | oui | oui (9 instants) | oui (7 instants) |

Les miniatures font toutes 1080×1920, moins de 2 Mo (0,58 à 0,84 Mo). Chacune a été ouverte et vérifiée : visage ou élément mystère net, texte de 2 à 4 mots en blanc ou jaune avec contour noir, hors des 12 % du haut et des 20 % du bas, rien de coupé.

## Voix ElevenLabs (une voix distincte par personnage)

- **A** : narratrice Inès « Jeanne » (féminine), maître-nageuse « Sarah » (féminine, différente), Papi Jo « Zion Aquila » (homme âgé).
- **B** : narrateur « Ecto - Hugo », papa « David », inspectrice « Clara Dupont » (féminine).
- **C** : 8 voix. Lola « Adina », l'appareil « Audrey » et mamie « Grandma Clo » ont chacune une voix féminine différente ; les voix d'homme sont « Hugo-Serious », « Ecto-Leo », « Ecto-Jeunot », « Maxime » et « Ecto-Raphael ».
- Aucune maman dans le lot 29, comme demandé.

## Problèmes trouvés et corrigés

1. **B, plan 70–74 s** : au premier rendu, le père se tenait devant l'échelle et masquait le fils qui grimpe, sa tête remplissant le premier plan. Je l'ai déplacé à droite de l'échelle (`video/histoire/blocs/conte/arbres/histoire.ts`, scène 8), puis j'ai refait le rendu et le contrôle complet de B. Vérifié en pleine résolution à 70,2, 71,2, 72,0 et 73,0 s.
2. **`audio/README.txt`** des vidéos à plusieurs voix : il annonçait « voix d'homme ». Le générateur (`scripts/assembler-videos.ts`) liste maintenant les voix par personnage. J'ai corrigé les fichiers de A, C et de la vidéo C du lot 28.
3. **C, en-tête du découpage** : la durée affichée (88,6 s) ne correspondait pas au fichier final (87,3 s). C'est corrigé et le découpage a été regénéré.
4. **Miniatures** :
   - B n°2 : un premier recadrage coupait le fils et l'érable ; un cadrage plus large a été refait.
   - C n°2, première version : texte posé sur le gag, visages petits. La deuxième version coupait le visage du policier au bord. J'ai refait l'image brute avec un champ plus large (`histoires/sorties/humour-poignees/mini-2c.json`) et vérifié que tout est entier.
   - Plusieurs textes trop longs ne tenaient pas dans la zone sûre : je les ai coupés en lignes ou raccourcis.

## Limites connues (non bloquantes)

- Aucune voix ni aucun mixage n'a été écouté par un humain. Les contrôles du son sont des mesures (niveaux, silences, crêtes, minutage).
- **A** : dans le souvenir doré (57 s), un ouvrier est vu de dos et coupé en bas du cadre ; à 60 s, Papi Jo nageant sous la surface est une silhouette très stylisée.
- **B** :
  - les visages des scènes de nuit sont assez sombres, et il y a un reflet dans la cuisine (39,5 s) ;
  - à 72–74 s, le fils est vu de trois quarts dos pendant la greffe ;
  - à 70,2 s, la tête du père est grande au premier plan, mais elle ne cache plus le fils.
- **C** :
  - sur la première image, un policier est coupé au bord gauche et le sujet principal est petit (l'accroche tient au titre affiché) ;
  - à 73,2 s, l'inspecteur et Lola sont vus de dos, avec un reflet de soleil ;
  - la question entière réapparaît en fondu à la dernière seconde.

## Lot 28 : miniatures refaites (règle permanente)

Deux variantes chacune, sans sous-titre secondaire (`scripts/miniatures/lot28_v2.py`) :
- **A** (`output/video_A_musee/`) : « C'ÉTAIT MON FILS » / « MON CŒUR EST EXPOSÉ » (vitrine 214).
- **B** (`output/video_B_regle_13/`) : « TROIS BOUGIES ?! » / « LA BOUGIE EN TROP ».
- **C** (`output/video_C_musique_entree/`) : « SAUF MOI ?! » / « J'AI PIRATÉ LA VILLE ».

**Note honnête sur le lot 28 C** : ses rôles féminins (vendeuse, cliente) ont été doublés avec la voix d'homme « Ecto - Kenzy ». Cela ne respecte pas la règle permanente « une voix féminine distincte pour chaque personnage féminin », arrivée avec le lot 29. La vidéo n'a pas été refaite : il faudrait regénérer ses voix, puis refaire le rendu.

## Non fait, volontairement

- Aucune publication en ligne.
- Aucune vidéo longue lancée : elle attend votre envoi.

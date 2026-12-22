# Rapport de production — lot 32 (lundi 21 décembre 2026)

Trois Shorts verticaux pour YouTube Shorts et TikTok, faits en local :
- images 3D en Remotion + Three.js (mode « cinéma ») ;
- montage et contrôles avec FFmpeg ;
- voix ElevenLabs uniquement, aucune voix locale ; chaque personnage féminin a sa propre voix féminine ;
- bruitages synthétisés par programmation (26 sons pour A, 25 pour B, 23 pour C) ;
- **musique de marque** originale (elle remplace « Numbers ») : version mélancolique pour A et B, version rapide et très discrète pour C, au gain 0,30, toujours sous les voix.

Aucun générateur vidéo, aucun extrait téléchargé, aucun son ni image externe. Aucun logo ni élément de Roblox, FiveM ou GTA, aucune interface de jeu. Personnages et décors originaux. Rien n'a été publié en ligne.

Compteur de règles : 16 → **17** (`histoires/compteur-regles.txt`), par la vidéo B seule. La vidéo C n'y touche pas : le compteur humour reste à 6.

## Les trois vidéos

| | A — émotion (station de ski) | B — règle n°17 | C — humour |
|---|---|---|---|
| MP4 | `output/video_A_station_ski/VIDEO_A_STATION_SKI_TELESIEGE_9.mp4` | `output/video_B_regle_17/VIDEO_B_REGLE_17.mp4` | `output/video_C_bruitages_humains/VIDEO_C_BRUITAGES_HUMAINS.mp4` |
| Titre | Dans cette station, si tu réponds à la voix du télésiège n°9, il s'arrête en plein ciel (87/100) | Règle n°17 de la ville : personne n'a le droit de tenir son propre parapluie (76/100) | Dans ma ville, chaque objet exige son bruit humain… (51/100) |
| Durée réelle | 80,8 s (2424 images) | 84,9 s (2548 images) | 89,1 s (2672 images) |
| Mots dits | 246 (narrateur à la 1re personne, 2 voix) | 231 (narratrice à la 1re personne, 2 voix) | 204 (dialogues, 4 voix) |
| Voix | Léo « Kenzy », papa « Raphael » (voix d'homme) | Lila « Jeanne » (féminine), Noé « Hugo » | Zoé « Adina », Mme Gondole « Audrey », Mme Pulpe « Grandma Clo » (trois féminines distinctes), Gérard « Maxime » |
| Plans | 40 (3 gros plans) | 41 (3 gros plans) | 56 (6 gros plans) |
| Format | 1080×1920, 30 i/s, H.264 + AAC, 69,3 Mo | 1080×1920, 30 i/s, H.264 + AAC, 91,0 Mo | 1080×1920, 30 i/s, H.264 + AAC, 76,6 Mo |
| Twist / chute | papa, disparu dans l'avalanche, est vivant et aveugle au micro de la cabane (canne blanche en gros plan) | c'est son grand frère Noé qui tient le parapluie jaune depuis sept ans | Zoé hurle : son cri devient le plus beau bruit de la ville |
| Question finale | Et toi, tu aurais répondu à la voix ? | Et toi, qui tient ton parapluie depuis toujours ? | Et toi, c'est quoi l'objet que tu imiterais le mieux ? |
| Hashtags | #Shorts #Storytime #Papa #Ski #Telesiege #InThisTown | #Shorts #Regle17 #InThisTown #Storytime #GrandFrere #Famille | #Shorts #Humour #Sketch #Absurde #Bruitage #SaufMoi |
| Miniature (une seule, 1080×1920) | « NE RÉPONDS PAS » (0,62 Mo) | « QUI LE TIENT ? » (0,64 Mo) | « SAUF MOI » (0,73 Mo) |
| Musique | marque, mélancolique, 0,30 | marque, mélancolique, 0,30 | marque, rapide, 0,30 |

BIO : A finit par « Règle n°18 de la ville demain sur la chaîne. » ; B par « Règle n°18 demain : abonne-toi pour devenir habitant de la ville. » ; l'appel parlé de B (« Deviens habitant de la ville : abonne-toi. Règle n°18, demain. ») vient juste avant la question finale.

Chaque dossier contient : la vidéo, `miniature.jpg`, `script.txt`, `description.txt`, `hashtags.txt`, `publication.txt` (titre + BIO), `sous_titres.srt`, `scenes.json`, `decoupage.md`, `controles.md` et `src/` (récit, minutage, sous-titres, sources). Copies de montage : `videos/video-70-ski-telesiege9/`, `videos/video-71-regle-parapluie/`, `videos/video-72-humour-bruitages/`.

## Contrôles réels (sur les MP4 livrés)

Pour chaque vidéo (détail dans `controles.md`) :
- ffprobe : durée, 1080×1920, 30/1 i/s, H.264 + AAC ; nombre d'images exactement égal à la durée du minutage × 30 ;
- décodage complet sans erreur ; aucune image noire (blackdetect), aucune image figée (freezedetect), aucun silence anormal (silencedetect) ;
- volume : A −16,6 LUFS, B −16,5 LUFS, C −16,6 LUFS ; crêtes entre −3,4 et −3,7 dBFS ;
- synchronisation : corrélation de la piste de voix avec le mixage final au début, au milieu et à la fin : décalage constant de 5 ms ;
- voix : transcription ElevenLabs (scribe_v1) de chaque piste avant rendu : texte, prononciation et attribution corrects ;
- revue visuelle d'une planche de 24 images par vidéo, de la première à la dernière seconde : accroche, sous-titres, twist visible, appel d'abonnement (B), question finale ;
- les trois vidéos sont distinctes (station de ski enneigée, ville pluvieuse, place pastel ensoleillée ; histoires, personnages et voix différents).

## Problèmes rencontrés et corrections

- **B, première idée abandonnée** : « un mur grandit entre deux personnes qui cessent de se parler » répétait la vidéo « mur du silence » du lot 4. Récit remplacé par la règle du parapluie (crédits de voix de la première version perdus).
- **C trop longue** (95,7 s) : une phrase retirée et débit accéléré à 1,15 → 89,1 s.
- **B, révélation illisible** : sur l'image de test, Noé était sombre et caché derrière la tête de Lila. Caméra déplacée deux fois (vérifié sur images de test) avant le rendu complet : Noé est maintenant de trois-quarts face.
- **Rendu par tranches** : la plage d'images de Remotion inclut sa borne de fin, chaque tranche avait donc une image de trop (doublon au raccord) et la dernière dépassait la durée. Corrigé dans `rendu.sh` (fin exclusive) ; les tranches déjà rendues de C ont été ramenées à 300 images au collage, sans nouveau rendu.
- **Bases de temps** différentes entre tranches réencodées et copiées (durée lue : 521 s) → base 90000 imposée, vidéo recollée.
- **Assembleur** : il exigeait 5 hashtags ; le lot 32 demande #Shorts + 5 → règle élargie à 6 quand le premier est #Shorts.

## Limites connues (acceptées)

- A : en S8 les mains jointes sont sous le cadre ; deux plans de brouillard très pâles (voulu) ; un câble au premier plan sur quelques plans.
- B : plans de tempête sombres avec fenêtres très lumineuses ; gros plan du poing sombre ; Lila légèrement coupée à gauche sur deux plans de souvenir.
- C : le sous-titre du cri « AAAA… » déborde des bords à 64–65 s ; quelques bulles d'onomatopées coupées au bord ; figurants qui traversent le premier plan.
- Le mixage n'a pas été écouté par une oreille humaine : seules les mesures ci-dessus ont été faites.

## Correction du 22/12/2026 (vidéos B et C)

Images parasites aux coupes supprimées : 4 dans B, 8 dans C. Dans C, la fin (à partir de 80 s) a maintenant le même codage de couleur que
le reste. Son, textes, miniatures et vidéo A inchangés. Détail dans les `controles.md` de B et de C.

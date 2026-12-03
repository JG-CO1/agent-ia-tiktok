# Rapport de production — lot 7 « Dans cette ville… »

Trois vidéos verticales 1080×1920, fabriquées 100 % en local (Remotion + Three.js, voix Piper hors ligne, sons synthétisés), sans générateur externe.

## Fichiers réellement générés

- `output/video_01_danse/metadata.md` (1 Ko)
- `output/video_01_danse/publication.txt` (0 Ko)
- `output/video_01_danse/script.md` (3 Ko)
- `output/video_01_danse/storyboard.md` (34 Ko)
- `output/video_01_danse/video.mp4` (71805 Ko)
- `output/video_02_naissances/metadata.md` (1 Ko)
- `output/video_02_naissances/publication.txt` (0 Ko)
- `output/video_02_naissances/script.md` (3 Ko)
- `output/video_02_naissances/storyboard.md` (33 Ko)
- `output/video_02_naissances/video.mp4` (40346 Ko)
- `output/video_03_nourriture/metadata.md` (1 Ko)
- `output/video_03_nourriture/publication.txt` (0 Ko)
- `output/video_03_nourriture/script.md` (3 Ko)
- `output/video_03_nourriture/storyboard.md` (32 Ko)
- `output/video_03_nourriture/video.mp4` (27715 Ko)
- `output/production_report.md` (ce fichier)

## Durées, mots, format

| Vidéo | Durée | Mots | Format | Poids |
|---|---|---|---|---|
| `video_01_danse` — La ville où personne ne peut arrêter de danser | 58.0 s | 179 | 1080×1920, 30 i/s, h264 + aac | 73.5 Mo |
| `video_02_naissances` — La ville où tous les bébés naissent le même jour | 57.5 s | 180 | 1080×1920, 30 i/s, h264 + aac | 41.3 Mo |
| `video_03_nourriture` — La ville où manger est interdit | 56.0 s | 182 | 1080×1920, 30 i/s, h264 + aac | 28.4 Mo |

## Titres, descriptions, hashtags

### video_01_danse — La ville où personne ne peut arrêter de danser

- **Titre** (89/100 car.) : Dans cette ville, personne ne peut arrêter de danser… et une silhouette géante nous copie
- **Description (BIO)** : Ici, s'arrêter de danser est impossible : même en dormant, nos jambes continuent. Une silhouette noire imite chacun de nos gestes, et chaque nuit elle devient plus précise. Et toi, quand tu danses devant ton miroir, qui imite qui ?
- **Hashtags (5)** : #InThisTown #Danse #TwistFinal #Suspense #Storytime  (la BIO commence ses hashtags par #Shorts)
- **Twist** : La silhouette géante ne copie pas les habitants : ce sont eux qui la copient. La ville est le reflet d'une danseuse réelle, vue dans un miroir géant (sa droite est leur gauche) ; quand elle se blesse et s'arrête, toute la ville s'arrête.

### video_02_naissances — La ville où tous les bébés naissent le même jour

- **Titre** (85/100 car.) : Dans cette ville, tous les bébés naissent le même jour… et tous les vieux ont disparu
- **Description (BIO)** : Cette nuit, quarante-sept bébés sont nés à la même minute, et aucun ne pleurait. Au même moment, tous les anciens de la ville se sont volatilisés, et l'horloge de la mairie tourne à l'envers. Et toi, si tu pouvais tout recommencer sans aucun souvenir, tu accepterais ?
- **Hashtags (5)** : #InThisTown #Bebes #Mystere #TwistFinal #Storytime  (la BIO commence ses hashtags par #Shorts)
- **Twist** : Les bébés ne sont pas nouveaux : ce sont les anciens de la ville que l'horloge rembobine tous ensemble jusqu'à zéro. Le bébé qui porte les lunettes de sa grand-mère murmure sa phrase fétiche ; à l'aube elle ne se souvient plus de rien.

### video_03_nourriture — La ville où manger est interdit

- **Titre** (81/100 car.) : Dans cette ville, manger est interdit… parce que chaque bouchée avale un souvenir
- **Description (BIO)** : Ici, la police contrôle nos assiettes et nous ne vivons que de gélules grises. J'ai croqué une pomme volée, et le visage de mon père a quitté ma tête, comme une bulle d'or. Et toi, si manger te faisait oublier ceux que tu aimes, mangerais-tu quand même ?
- **Hashtags (5)** : #InThisTown #Interdit #TwistFinal #Emotion #Storytime  (la BIO commence ses hashtags par #Shorts)
- **Twist** : Chaque bouchée de vraie nourriture avale un souvenir. La femme de ménage au sourire vide du commissariat est la mère de la narratrice : elle a mangé le dernier pain pour la sauver et l'a oubliée.

## Problèmes rencontrés et corrections

- **Durée des voix** : les premiers essais Piper dépassaient 60 s (64,7 / 65,3 / 63,2 s). Corrigé en réglant le débit de la voix locale (`length_scale` 0,9, pauses plus courtes), en accélérant légèrement la piste (atempo 1,08) et en resserrant les textes : 58,0 / 57,4 / 56,0 s, toutes sous 60 s.
- **Rendu** : un rendu à la fois (concurrence 1, verrou `flock`), car deux rendus Remotion en parallèle corrompent des images. Aucune image noire ni figée, aucune image corrompue dans les trois exports finaux (les 3 images « suspectes » du détecteur ont été vérifiées visuellement : fausses alertes).
- **Fichier lourd** : `video_01_danse/video.mp4` pèse 70 Mo (décor disco très détaillé). Il reste dans les limites de TikTok et YouTube Shorts, mais GitHub avertit au-delà de 50 Mo.
- **Défauts visuels mineurs connus** (non bloquants, listés par les agents de production) : mains en cubes (pomme, gélule), ville « figée » de la danse peu différente d'une ville qui danse (le gel passe par la teinte, les confettis suspendus et le silence), gros plans de visages de bébés peu expressifs, cheville bandée très abstraite.
- **Sons** : tous synthétisés localement (aucune banque externe) ; niveaux contrôlés à la mesure (pic ≤ −1,9 dBFS, ≈ −16 LUFS) mais non écoutés par une oreille humaine : à valider à l'écoute avant publication.
- **Publication** : rien n'a été publié. Le jeton YouTube enregistré correspond à une autre chaîne et TikTok refuse le jeton actuel (scope non autorisé) ; il faut reconnecter les comptes avant toute publication.

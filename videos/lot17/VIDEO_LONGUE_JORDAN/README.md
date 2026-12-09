# La vie de Michael Jordan racontée façon Roblox — vidéo longue n°1 (série sportifs)

## Fichiers
| Fichier | Contenu |
|---|---|
| `video_finale.mp4` | vidéo finale (identique à `video_final.mp4`, nom donné dans le brief) |
| `miniature.jpg` | miniature 1280×720, texte « IL A TOUT DOMINÉ » (identique à `thumbnail.jpg`) |
| `script.txt` | narration complète, 7 scènes (introduction + 6 chapitres) |
| `sources.txt` | 44 faits, sources consultées, extraits confirmants, date de consultation (2026-12-09), limites |
| `storyboard.txt` | storyboard minuté : 153 plans, texte prononcé, décor, caméra, lumière, effets, sous-titres, sons |
| `publication.txt`, `description.txt` | titre, description avec chapitres horodatés, question, 5 hashtags |

## Contrôles techniques (ffprobe / ffmpeg sur `video_finale.mp4`)
- Durée 511,9 s (8 min 32 s) ; 15 357 images ; 1920×1080 ; 30 i/s ; H.264 High yuv420p (≈ 1,19 Mb/s) + AAC LC 44,1 kHz stéréo (≈ 191 kb/s) ; 89,1 Mo (encodage 2 passes pour rester sous la limite de 100 Mo de GitHub).
- Audio présent sur toute la durée (volume moyen −19,7 dB, crête −3,8 dB ; mixage normalisé à −16 LUFS avant encodage) ; seul silence > 3 s : la queue finale (≈ 4,3 s).
- Aucune séquence noire (blackdetect 0,5 s) ; aucune erreur d'encodage.
- Planche contact sur toute la vidéo (1 image / 16 s) relue : six chapitres présents, sous-titres cohérents avec la narration, carte finale « Quel est son moment le plus impressionnant ? 1982 · 1995 · 1998 » complète.
- Narration : 1296 mots, voix masculine française ElevenLabs (voix du projet), synchronisation mot à mot issue du minutage réel de la voix.

## Fabrication (100 % locale, aucun générateur d'images/vidéo externe)
Remotion + React Three.js (composition `Longue`, mise en scène `sportif`), FFmpeg ; récit `histoires/recits/sportif-jordan.json`, régie `docs/sportif-jordan-regie.md`,
scripts `scripts/longue/` (voix, sons, musique « Numbers » discrète, mixage, rendu en 7 segments, assemblage, encodage), miniature `scripts/miniatures/lot17_jordan.py`.

## Limites honnêtes
- La voix est une voix de synthèse (ElevenLabs) ; c'est indiqué dans la description.
- Le son n'a pas été écouté par une personne : il a été contrôlé par mesures (volume, silences) et par construction (ducking, normalisation). Une écoute avant publication reste recommandée.
- Les prononciations de quelques noms (ex. noms anglais) sont réglées par un lexique, sans écoute humaine.
- Les faits ont été lus via des pages consultées par curl (l'outil WebFetch était en échec DNS) ; la page USA Basketball consultée est limitée, ce que `sources.txt` précise. Les chiffres incertains ont été exclus.
- Personnages en blocs stylisés sans ressemblance réaliste ; aucun logo, écusson, maillot officiel ni photo ; les noms d'équipes n'apparaissent qu'en texte.
- Rien n'a été publié : la publication reste à faire par le propriétaire du compte YouTube.

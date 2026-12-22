# Contrôles réels — VIDEO_C_COMMENTATEURS.mp4 (22/12/2026)

Mesures faites sur le MP4 livré (`output/video_C_commentateurs/VIDEO_C_COMMENTATEURS.mp4`) avec `python3 scripts/lots/controler.py 33 humour-commentateurs`.

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2495 images (attendu 2495), 83,17 s ; AAC 48 kHz stéréo ; 83,8 Mo |
| Décodage complet | aucune erreur |
| blackdetect (0,3 s) / freezedetect (1,5 s) / silencedetect | aucune image noire, aucune image figée, aucun silence |
| Loudness (EBU R128) | −16,7 LUFS intégrés, LRA 4,4 LU, crête −4,0 dBFS |
| Synchronisation voix | corrélation piste voix / mixage à 3 s, 41,6 s et 74,2 s : décalage constant de 5 ms (0,94–0,97) |
| Coupes | 55 coupes sur 55 détectées à l'instant prévu ; plan le plus long 2,5 s |
| Images-flash | 0 après réparation : les images 91, 316, 955, 1037, 1077 et 2207 (saut de pose une image avant la coupe) ont été remplacées par la précédente |
| Voix (STT sur les répliques, avant rendu) | texte et attribution corrects |
| Revue visuelle | une image de chacun des 56 plans |

Défauts mineurs acceptés : Jacky passe derrière le tableau des scores au début de la tartine et du bus ; Jacky ou Brigitte coupés par le bord du cadre dans la cuisine ;
211 mots (la limite de 90 s passe avant le minimum de mots en humour). Le mixage a été contrôlé par mesures ; il n'a pas été écouté par une personne.

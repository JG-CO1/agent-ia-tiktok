# Contrôles réels — VIDEO_A_PHARE_DIX_SECONDES.mp4 (22/12/2026)

Mesures faites sur le MP4 livré (`output/video_A_phare/VIDEO_A_PHARE_DIX_SECONDES.mp4`) avec `python3 scripts/lots/controler.py 34 phare-dix-secondes`.

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2566 images (attendu 2566), 85,53 s ; AAC 48 kHz stéréo |
| Décodage complet | aucune erreur ; même format de couleur du début à la fin |
| blackdetect (0,3 s) / freezedetect (1,5 s) / silencedetect | aucune image noire, aucune image figée, aucun silence |
| Loudness (EBU R128) | −16,4 LUFS intégrés, LRA 2,9 LU, crête −3,2 dBFS |
| Synchronisation voix | corrélation piste voix / mixage à 3 s, 42,8 s et 76,5 s : décalage constant de 5 ms (0,92–0,97) |
| Coupes | 47 coupes sur 48 détectées automatiquement, aucune hors plan ; plan le plus long 4,0 s (la question finale) |
| Images-flash | 1 image signalée (1983, 66,1 s), regardée : la lampe de Yanis finit de s'éteindre à la coupe, ce n'est pas un défaut |
| Revue visuelle | une image de chacun des 49 plans et deux images et demie par seconde sur toute la durée |

**Un passage refait avant livraison.** À « Dix pour lui » (79 s), le bras de Rose dépassait seul au bord gauche de l'image : Rose n'est plus dans ce plan.
Images 2376–2407 rendues de nouveau et recollées ; le reste de l'image est inchangé.

Défaut mineur accepté : un reflet doré assez vif sur l'épaule de Malo dans la lanterne (vers 20–23 s). Le mixage a été contrôlé par mesures ; il n'a pas été écouté par une personne.

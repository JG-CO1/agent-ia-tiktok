# Contrôles réels — VIDEO_A_PATINOIRE_DEUXIEME_TRACE.mp4 (22/12/2026)

Mesures faites sur le MP4 livré (`output/video_A_patinoire/VIDEO_A_PATINOIRE_DEUXIEME_TRACE.mp4`) avec `python3 scripts/lots/controler.py 33 patinoire-trace`.

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2291 images (attendu 2291), 76,37 s ; AAC 48 kHz stéréo |
| Décodage complet | aucune erreur ; même format de couleur du début à la fin |
| blackdetect (0,3 s) / freezedetect (1,5 s) / silencedetect | aucune image noire, aucune image figée, aucun silence |
| Loudness (EBU R128) | −16,5 LUFS intégrés, LRA 2,4 LU, crête −4,3 dBFS |
| Synchronisation voix | corrélation piste voix / mixage à 3 s, 38,2 s et 67,4 s : décalage constant de 5 ms (0,92–0,96) |
| Coupes | 38 coupes sur 38 détectées à l'instant prévu ; plan le plus long 3,8 s (la question finale) |
| Images-flash | 0 |
| Voix (STT sur les répliques, avant rendu) | texte et attribution corrects |
| Revue visuelle | une image de chacun des 39 plans, deux images par seconde de 50 s à la fin, et les deux passages refaits image par image |

**Deux passages refaits avant livraison.** À « j'ai désobéi » (35 s), Jade traversait la lampe d'appoint et son visage disparaissait dans un halo pendant une
demi-seconde : la lampe recule maintenant devant elle. À la sortie de l'ombre (54,5 s), le visage de Lou apparaissait après son corps : il arrive maintenant deux images plus tôt.
Images 1000–1080 et 1625–1655 rendues de nouveau et recollées.

Défauts mineurs acceptés : jambes sombres en haut du gros plan des lames (53 s) ; le doigt sur les lèvres du gardien ressemble à un poing (61 s) ; Jade passe une demi-seconde
devant Lou (58 s). Le mixage a été contrôlé par mesures ; il n'a pas été écouté par une personne.

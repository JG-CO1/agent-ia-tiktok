# Contrôles réels — VIDEO_B_REGLE_19.mp4 (22/12/2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_19/VIDEO_B_REGLE_19.mp4`) avec `python3 scripts/lots/controler.py 34 regle-rires`.

| Contrôle | Résultat |
|---|---|
| ffprobe | H.264 1080×1920, 30/1 i/s, 2577 images (attendu 2577), 85,90 s ; AAC 48 kHz stéréo ; 83,7 Mo |
| Décodage complet | aucune erreur |
| blackdetect (0,3 s) / freezedetect (1,5 s) / silencedetect | aucune image noire, aucune image figée, aucun silence |
| Loudness (EBU R128) | −16,5 LUFS intégrés, LRA 2,8 LU, crête −3,9 dBFS |
| Synchronisation voix | corrélation piste voix / mixage à 3 s, 42,9 s et 76,9 s : décalage constant de 5 ms (0,96–0,97) |
| Coupes | 45 coupes sur 46 détectées automatiquement ; 2 sauts à l'intérieur des plans (12,4 s et 72,7 s), regardés : la lumière qui jaillit avec un rire (voulu) |
| Images-flash | 0 |
| Revue visuelle | une image de chacun des 47 plans, deux images et demie par seconde sur toute la durée, et vingt instants agrandis |
| Publication | titre 85/100 caractères ; #Shorts + 5 hashtags ; appel à l'abonnement juste avant la question finale ; compteur de règles 18 → 19 |

Aucune retouche n'a été nécessaire après le rendu.

Défauts mineurs acceptés : la lumière du plancher fait une tache très claire sur le bas du pyjama de Nina vers 33–36 s ; le sous-titre passe sur le mot « BLAGUES »
du livre dans le gros plan de Tom (51–54 s) ; la question écrite de la dernière seconde couvre les pieds de la famille et presque tout le corps de Tom.
Le mixage a été contrôlé par mesures ; il n'a pas été écouté par une personne.

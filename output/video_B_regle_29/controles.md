# Contrôles réels — VIDEO_B_REGLE_29.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_29/VIDEO_B_REGLE_29.mp4`, 79,4 Mo) avec `python3 scripts/lots/controler.py 44 regle-retourne`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2398 images (attendu 2398), 79,93 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 3,2 LU, crête −3,7 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,96) ; à 40,0 s : décalage 5,0 ms (corrélation 0,93) ; à 70,9 s : décalage 5,0 ms (corrélation 0,93) |
| Coupes | 45/45 coupes prévues retrouvées automatiquement ; plan le plus long : 3,7 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-retourne (retourne) : 2398 images, 0 grave(s), 3 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 44 plans sur 46 avec les personnages entiers (96 %, il en faut 67) ; 44 plans larges ou moyens, 2 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : seconde à 17,66 s (lila coupé (gauche, 0.6 s)), joue à 23,55 s (petite coupé (bas et gauche et droite, 1.1 s)), jsais à 37,34 s (lila coupé (bas et droite, 0.9 s)) |
| Ouverture | entre 0,0 et 0,5 s, 68 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,2 s, 2,01 s, 3,17 s ; son à 0,0 s : -29,0 dB ; aucune alerte |
| Langage | familier : 0 / 1 |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- De 17,7 à 18,3 s, Lila est coupée par le bord gauche du cadre.
- Vers 23,5 s, un plan rapproché voulu d'une seconde sur la petite Zoé : ses bras et ses jambes sortent du cadre, son visage reste entier.
- Vers 9,8 s, le facteur glisse légèrement en se retournant.
- Des pétales de glycine passent parfois devant les personnages.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

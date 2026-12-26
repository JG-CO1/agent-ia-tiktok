# Contrôles réels — VIDEO_C_AVIS.mp4 (26 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_C_avis/VIDEO_C_AVIS.mp4`, 75,9 Mo) avec `python3 scripts/lots/controler.py 50 humour-avis`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2150 images (attendu 2150), 71,67 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,7 LUFS intégrés, LRA 3,5 LU, crête −3,6 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,95) ; à 35,8 s : décalage 5,0 ms (corrélation 0,90) ; à 62,6 s : décalage 5,0 ms (corrélation 0,92) |
| Coupes | 34/35 coupes prévues retrouvées automatiquement ; plan le plus long : 4,5 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | humour-avis (avis) : 2150 images, 0 grave(s), 0 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 36 plans sur 36 avec les personnages entiers (100 %, il en faut 67) ; 36 plans larges ou moyens, 0 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : s2p1 à 3,15 s (mere coupé (bas et droite, 1.0 s) ; maya coupé (bas et gauche, 1.0 s)) |
| Ouverture | entre 0,0 et 0,5 s, 84 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 0,96 s, 2,07 s, 3,15 s ; son à 0,0 s : -22,5 dB ; aucune alerte |
| Langage | familier : 1 / 4 (frérot) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- À 3,2 s, le plan part de la photo de la chambre puis recule : Maya et sa mère sont coupées par les bords pendant une seconde, puis entières.
- De 46,5 à 50,6 s, la musique s'arrête exprès pendant que la cuisine s'éteint et que les cinq étoiles s'allument.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

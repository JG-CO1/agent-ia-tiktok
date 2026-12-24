# Contrôles réels — VIDEO_A_METRO_PETIT_DEJ.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_metro/VIDEO_A_METRO_PETIT_DEJ.mp4`, 70,8 Mo) avec `python3 scripts/lots/controler.py 39 metro-petit-dej`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2379 images (attendu 2379), 79,30 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,4 LUFS intégrés, LRA 3,7 LU, crête −4,1 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,97) ; à 39,6 s : décalage 5,0 ms (corrélation 0,95) ; à 70,3 s : décalage 5,0 ms (corrélation 0,92) |
| Coupes | 31/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,8 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,07 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 2,9 s, 10,97 s, 11,87 s |
| Clignotement (personnes photosensibles) | 1,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | metro-petit-dej (metro) : 2379 images, 0 grave(s), 5 moyenne(s), 16 légère(s) |
| Personnages entiers dans le cadre | 25 plans sur 29 avec les personnages entiers (86 %, il en faut 67) ; 25 plans larges ou moyens, 4 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : mot à 13,32 s (jade coupé (bas et gauche, 1.1 s)), lit à 16,17 s (papa coupé (bas et gauche et droite, 1.2 s)), rame à 18,2 s (mamie coupé (droite, 1.8 s) ; journal hors zone sûre (0.6 s)), pere à 28,41 s (papa hors zone sûre (0.9 s) ; jade coupé (bas et droite, 0.9 s)), pfiou à 32,05 s (jade hors zone sûre (0.7 s) ; journal hors zone sûre (1.0 s) ; mamie coupé (gauche, 2.1 s)), matins à 34,16 s (mamie coupé (droite, 1.9 s) ; journal coupé (gauche, 1.9 s)), duo à 36,02 s (mamie coupé (gauche, 0.9 s) ; journal coupé (droite, 1.7 s) ; bebe coupé (gauche, 0.9 s)), moustache à 40,36 s (papa coupé (bas et droite, 0.8 s)), wagon à 42,12 s (papa coupé (gauche, 3.3 s) ; journal coupé (droite, 3.3 s) ; livreur coupé (droite, 3.3 s) ; musicien coupé (gauche, 1.2 s)), lundi à 45,43 s (mamie coupé (gauche, 1.1 s) ; journal coupé (droite, 4.8 s) ; livreur coupé (droite, 4.8 s) ; bebe coupé (gauche, 0.6 s)), front à 50,21 s (jade coupé (gauche et droite, 1.2 s) ; etudiante coupé (gauche, 2.9 s) ; livreur coupé (droite, 2.9 s)), mercredi à 53,18 s (journal coupé (droite, 0.9 s)), arret à 56,36 s (mamie coupé (gauche, 3.3 s) ; journal coupé (droite, 3.3 s)), voix à 59,61 s (jade hors zone sûre (0.7 s) ; mamie coupé (gauche, 1.8 s) ; etudiante coupé (gauche, 0.6 s) ; livreur coupé (droite, 1.2 s) ; col1 coupé (droite, 0.8 s)), reveil à 62,16 s (mamie coupé (gauche, 0.9 s) ; journal coupé (gauche, 0.9 s) ; col1 coupé (gauche, 1.1 s)), lui à 65,03 s (etudiante coupé (droite, 1.0 s) ; livreur coupé (droite, 1.2 s) ; col1 coupé (droite, 2.3 s) ; jade coupé (bas et droite, 0.6 s) ; papa hors zone sûre (1.6 s)), bols à 72,21 s (papa coupé (gauche, 1.2 s) ; jade coupé (droite, 1.2 s)), question à 74,79 s (jade hors zone sûre (2.3 s) ; musicien coupé (droite, 4.5 s) ; col1 coupé (droite, 4.5 s)) |
| Ouverture | entre 0,0 et 0,5 s, 73 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,02 s, 2,44 s, 3,93 s ; son à 0,0 s : -38,9 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- à 66,3 s, l'étreinte de Jade et de son père sautait d'une pose à l'autre en une seule image : le geste passe maintenant de l'élan à l'étreinte sur huit images (146 images recalculées, le reste et le son inchangés)
- les 32 plans ont été relus sur trois planches : les deux portes, la table dressée dans la rame, le panneau « OUVERT » et le mot « Tu m'manques » sont lisibles
- les neuf changements brusques signalés ont été regardés image par image : des lampes et des guirlandes qui s'allument d'un coup, et deux coupes franches

**Défauts mineurs acceptés.**

- quatre plans coupent une partie d'un corps (13,3 s et 16,2 s, une seconde chacun, notamment), aucun visage coupé
- cinq contacts moyens et seize légers relevés par le détecteur de physique, aucun grave

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

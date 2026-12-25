# Contrôles réels — VIDEO_B_REGLE_31.mp4 (25 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_31/VIDEO_B_REGLE_31.mp4`, 78,1 Mo) avec `python3 scripts/lots/controler.py 46 regle-masque`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2595 images (attendu 2595), 86,50 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 2,9 LU, crête −3,9 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,96) ; à 43,2 s : décalage 5,0 ms (corrélation 0,92) ; à 77,5 s : décalage 5,0 ms (corrélation 0,93) |
| Coupes | 49/49 coupes prévues retrouvées automatiquement ; plan le plus long : 3,9 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-masque (masque31) : 2595 images, 0 grave(s), 3 moyenne(s), 4 légère(s) |
| Personnages entiers dans le cadre | 47 plans sur 49 avec les personnages entiers (96 %, il en faut 67) ; 47 plans larges ou moyens, 2 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : pose à 0 s (lina coupé (bas et droite, 1.1 s)), jamais à 8,14 s (papi coupé (gauche, 1.1 s) ; lina coupé (droite, 0.6 s)), reine à 11,92 s (copine1 coupé (gauche, 0.6 s) ; copine2 coupé (droite, 1.2 s)), moque à 13,37 s (eleve0 hors zone sûre (1.6 s) ; eleve1 coupé (droite, 1.6 s)), droles à 18,4 s (lina hors zone sûre (1.0 s) ; copine2 coupé (droite, 0.8 s)), dedans à 36,76 s (lina coupé (bas, 1.0 s)), peur1 à 42,86 s (lina hors zone sûre (0.9 s) ; copine2 coupé (droite, 0.6 s)), peur2 à 44,33 s (jade hors zone sûre (1.3 s) ; copine1 coupé (bas et droite, 1.3 s) ; copine2 coupé (bas et gauche, 0.9 s)) |
| Ouverture | entre 0,0 et 0,5 s, 59 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,65 s, 3,34 s ; son à 0,0 s : -32,8 dB ; aucune alerte |
| Langage | familier : 0 / 1 |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- Durée 86,5 s, au-dessus de la cible de 1 min 15 à 1 min 20 (dans la limite de 90 s).
- Dans quelques plans de groupe, une personne au bord du cadre est un peu coupée, 1,6 s au plus ; tous les personnages qui parlent restent entiers.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

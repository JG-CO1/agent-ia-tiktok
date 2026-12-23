# Contrôles réels — VIDEO_B_REGLE_22.mp4 (25 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_22/VIDEO_B_REGLE_22.mp4`, 97,9 Mo) avec `python3 scripts/lots/controler.py 37 regle-fenetre`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2283 images (attendu 2283), 76,16 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 3,1 LU, crête −3,5 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,97) ; à 38,0 s : décalage 5,0 ms (corrélation 0,86) ; à 67,1 s : décalage 5,0 ms (corrélation 0,92) |
| Coupes | 31/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,2 s |
| Images-flash | aucune |
| Fluidité | CADENCE IRRÉGULIÈRE (33,33 à 49,0 ms) ; plus long passage presque immobile : 0,03 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-fenetre (fenetre) : 2283 images, 0 grave(s), 3 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 20 plans sur 23 avec les personnages entiers (87 %, il en faut 67) ; 20 plans larges ou moyens, 1 plans resserrés, 2 gros plans ; 0 alerte grave ; à noter : chut à 27,18 s (gros plan de 2.7 s (1,5 au plus)), suit à 29,87 s (nino coupé (gauche, 0.8 s)), dehors à 50,94 s (mamie coupé (gauche, 2.6 s)), courant à 57,61 s (nino hors zone sûre (0.6 s) ; mamie coupé (gauche, 1.0 s)) |
| Ouverture | entre 0,0 et 0,5 s, 64 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,64 s, 3,5 s ; son à 0,0 s : -38,5 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- premier rendu refusé à la relecture : entre 47,7 et 50,9 s, la lumière qui suit la caméra effaçait le visage de Nino ; le moteur a été corrigé et ces plans ont été recalculés, puis revérifiés sur les images finales
- les planches des 32 plans et l'ouverture ont été relues : l'œil de la statue se comprend sans texte dès la première image

**Défauts mineurs acceptés.**

- trois contacts moyens relevés par le détecteur de physique (7,4 s, 51,7 s et 58,6 s, de une à quatre images chacun), aucun grave
- le plan des deux yeux à la fenêtre (27,2 s) dure 2,7 s en cadre serré, et Mamie touche le bord gauche du cadre à 50,9 s
- dans la première seconde, le bandeau « ELLE ME REGARDE » et le sous-titre « REGARDÉ » se suivent de près

Le mixage a été contrôlé par mesures et par transcription automatique ; il n'a pas été écouté par une personne.

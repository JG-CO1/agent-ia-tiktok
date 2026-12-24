# Contrôles réels — VIDEO_A_CABINE_JUMEAU.mp4 (26 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_cabine/VIDEO_A_CABINE_JUMEAU.mp4`, 67,8 Mo) avec `python3 scripts/lots/controler.py 38 cabine-jumeau`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2251 images (attendu 2251), 75,03 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,5 LUFS intégrés, LRA 3,4 LU, crête −3,9 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,97) ; à 37,5 s : décalage 5,0 ms (corrélation 0,95) ; à 66,0 s : décalage 5,0 ms (corrélation 0,91) |
| Coupes | 31/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,4 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,47 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 5,63 s, 6,1 s, 22,03 s, 24,6 s, 26,6 s, 34,53 s, 34,87 s, 35,23 s, 35,93 s, 36,27 s, 38,9 s, 41,6 s |
| Clignotement (personnes photosensibles) | 2,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | cabine-jumeau (cabine) : 2251 images, 0 grave(s), 1 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 29 plans sur 30 avec les personnages entiers (97 %, il en faut 67) ; 29 plans larges ou moyens, 0 plans resserrés, 1 gros plans ; 0 alerte grave ; à noter : deux à 1,55 s (leo coupé (bas et droite, 2.0 s)), bornes à 9 s (leo coupé (gauche, 2.1 s)), sous à 47,29 s (leo coupé (haut et gauche, 2.9 s) ; enzo coupé (droite, 4.4 s)), memeGare à 63,8 s (papa coupé (gauche, 1.2 s) ; maman hors zone sûre (1.4 s) ; leo hors zone sûre (1.2 s) ; enzo hors zone sûre (1.2 s)), quatre à 66,49 s (papa coupé (gauche, 1.2 s) ; maman coupé (droite, 3.2 s) ; leo coupé (droite, 1.0 s) ; enzo coupé (droite, 1.6 s)) |
| Ouverture | entre 0,0 et 0,5 s, 49 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,55 s, 3,51 s ; son à 0,0 s : -31,8 dB ; ouverture trop posée : 49 % de l'image seulement a changé entre 0,0 et 0,5 s (55 % voulus) |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- les planches des 32 plans ont été relues : les deux frères, la bande de photos, les papiers « RE-TOUR-NE-TOI » et les parents restent lisibles
- les changements brusques signalés ont été regardés image par image (15 instants) : ce sont des coupes franches ou les éclairs de l'appareil photo, sans image parasite

**Défauts mineurs acceptés.**

- ouverture : 49 % de l'image change entre 0,0 et 0,5 s, sous l'objectif de 55 % ; la bande de photos descend et Léo sursaute dès la première image, avec deux coupes avant 4 s
- un contact moyen relevé par le détecteur de physique, aucun grave
- sur cinq plans, une partie d'un corps sort du cadre (Léo à 1,6 s et 9,0 s, les jumeaux à 47,3 s pour les chaussures sous le rideau, la famille à 63,8 s et 66,5 s serrée dans la cabine)
- sur la photo de famille, les pompons des bonnets passent devant la bouche des parents pendant une seconde

Le mixage a été contrôlé par mesures (pas de transcription automatique : crédits de voix réservés) ; il n'a pas été écouté par une personne.

# Contrôles réels — VIDEO_C_PASSER.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_C_passer/VIDEO_C_PASSER.mp4`, 75,7 Mo) avec `python3 scripts/lots/controler.py 45 humour-passer`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2411 images (attendu 2411), 80,37 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 4,1 LU, crête −3,6 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,96) ; à 40,2 s : décalage 5,0 ms (corrélation 0,98) ; à 71,4 s : décalage 5,0 ms (corrélation 0,93) |
| Coupes | 43/44 coupes prévues retrouvées automatiquement ; plan le plus long : 3,4 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,03 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | humour-passer (passer) : 2411 images, 0 grave(s), 4 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 41 plans sur 45 avec les personnages entiers (91 %, il en faut 67) ; 41 plans larges ou moyens, 4 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : s1p1 à 0 s (tante coupé (gauche, 1.4 s)), s1p3 à 2,3 s (tante coupé (gauche, 1.9 s) ; rayan coupé (droite, 1.1 s)), s1p4 à 4,12 s (tante coupé (gauche, 0.8 s)), s2p1 à 8,27 s (tante coupé (gauche, 1.1 s)), s2p3 à 10,58 s (tante coupé (gauche, 1.3 s) ; rayan hors zone sûre (1.3 s)), s8p2 à 49,71 s (papy coupé (bas et gauche et droite, 1.3 s)), s8p4 à 52,56 s (rayan coupé (bas et droite, 1.1 s)) |
| Ouverture | entre 0,0 et 0,5 s, 81 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,34 s, 2,3 s ; son à 0,0 s : -23,2 dB ; aucune alerte |
| Langage | familier : 4 / 4 (j'te jure, wesh, frère, frérot) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- Vers 17,1 s, deux passants de la rue sont coupés par les bords pendant le recul de la caméra.
- Les panneaux « JARDIN PUBLIC » et « CHEZ PAPY » sont coupés par le bord dans quelques plans.
- Au dernier plan, l'épaule de Rayan cache une partie d'Inès.
- À « collants », le plan part des jambes et remonte jusqu'au visage : la tête sort du cadre un court instant, c'est le gag.

Le mixage a été contrôlé par mesures (pas de transcription automatique : crédits de voix réservés) ; il n'a pas été écouté par une personne.

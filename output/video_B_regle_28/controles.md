# Contrôles réels — VIDEO_B_REGLE_28.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_28/VIDEO_B_REGLE_28.mp4`, 72,8 Mo) avec `python3 scripts/lots/controler.py 43 regle-floue`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2288 images (attendu 2288), 76,27 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,8 LUFS intégrés, LRA 4,8 LU, crête −3,1 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,95) ; à 38,1 s : décalage 5,0 ms (corrélation 0,77) ; à 67,3 s : décalage 5,0 ms (corrélation 0,90) |
| Coupes | 32/34 coupes prévues retrouvées automatiquement ; plan le plus long : 4,7 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,77 s (jusqu'à 64,17 s) ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-floue (floue) : 2288 images, 0 grave(s), 1 moyenne(s), 1 légère(s) |
| Personnages entiers dans le cadre | 26 plans sur 30 avec les personnages entiers (87 %, il en faut 67) ; 26 plans larges ou moyens, 3 plans resserrés, 1 gros plans ; 0 alerte grave ; à noter : s5p3 à 30,69 s (sacha coupé (bas et droite, 1.7 s)), s6p1 à 32,36 s (mere coupé (gauche, 0.7 s) ; sacha coupé (droite, 0.9 s)), s11p1 à 60,8 s (mere coupé (bas, 3.3 s)), s11p2 à 64,18 s (mere coupé (bas et droite, 1.8 s)) |
| Ouverture | entre 0,0 et 0,5 s, 75 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,82 s, 3,87 s ; son à 0,0 s : -25,0 dB ; aucune alerte |
| Langage | familier : 1 / 1 (frère) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- De 60,8 à 66 s, la photo de maman et le plan suivant la coupent en bas : c'est voulu, on regarde son visage enfin net.
- De 30,7 à 33,1 s, deux plans serrés sur Sacha et sa mère : les visages restent entiers, sauf la mère floue, coupée à gauche pendant 0,7 s.
- La photo ratée reste 3,3 s à l'écran, avec un zoom lent : c'est le gag, on a le temps de le lire.
- À 53,7 s, l'image devient blanche pendant deux images : c'est le flash de l'appareil, une seule fois.
- Dans la cuisine, le plafond au-dessus de la lampe est très clair de 46 à 55 s.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

# Contrôles réels — VIDEO_A_VETO_UNE_MINUTE.mp4 (25 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_veto/VIDEO_A_VETO_UNE_MINUTE.mp4`, 79,5 Mo) avec `python3 scripts/lots/controler.py 48 veto-une-minute`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2391 images (attendu 2391), 79,70 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 4,4 LU, crête −3,6 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,98) ; à 39,8 s : décalage 5,0 ms (corrélation 0,85) ; à 70,7 s : décalage 5,0 ms (corrélation 0,93) |
| Coupes | 36/37 coupes prévues retrouvées automatiquement ; plan le plus long : 4,1 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,2 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | veto-une-minute (veto) : 2391 images, 0 grave(s), 0 moyenne(s), 1 légère(s) |
| Personnages entiers dans le cadre | 34 plans sur 35 avec les personnages entiers (97 %, il en faut 67) ; 34 plans larges ou moyens, 0 plans resserrés, 1 gros plans ; 0 alerte grave ; à noter : s8p1 à 37,47 s (chiot coupé (gauche, 0.6 s)), s8p5 à 43,6 s (petit coupé (haut et gauche, 0.6 s)), s10p1 à 52,13 s (nino coupé (gauche, 1.2 s) ; biscotte coupé (droite, 1.2 s)) |
| Ouverture | entre 0,0 et 0,5 s, 84 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,5 s, 2,26 s, 3,91 s ; son à 0,0 s : -20,5 dB ; aucune alerte |
| Langage | familier : 0 / 1 |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- Contrôlée du premier coup : aucun passage à refaire.

**Défauts mineurs acceptés.**

- À 52,1 s, Nino et Biscotte sont coupés au bord pendant 1,2 s : gros plan voulu sur le sablier qui se vide.
- À 37,5 s et 43,6 s, le chiot puis le petit Nino sont coupés 0,6 s au bord du cadre.
- Plusieurs plans de la clinique et du couloir laissent une large bande de sol sous les personnages.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

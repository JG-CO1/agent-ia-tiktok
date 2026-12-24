# Contrôles réels — VIDEO_A_MUR_BALLON.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_mur/VIDEO_A_MUR_BALLON.mp4`, 72,8 Mo) avec `python3 scripts/lots/controler.py 40 mur-ballon`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2367 images (attendu 2367), 78,90 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −17,1 LUFS intégrés, LRA 5,0 LU, crête −1,8 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,95) ; à 39,4 s : décalage 5,0 ms (corrélation 0,92) ; à 69,9 s : décalage 5,0 ms (corrélation 0,94) |
| Coupes | 38/38 coupes prévues retrouvées automatiquement ; plan le plus long : 4,1 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,73 s (jusqu'à 28,47 s) ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 37,67 s |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | mur-ballon (mur) : 2367 images, 0 grave(s), 3 moyenne(s), 1 légère(s) |
| Personnages entiers dans le cadre | 37 plans sur 39 avec les personnages entiers (95 %, il en faut 67) ; 37 plans larges ou moyens, 1 plans resserrés, 1 gros plans ; 0 alerte grave ; à noter : traces à 45,5 s (adam coupé (droite, 0.6 s) ; rosa coupé (gauche, 0.7 s)), moi à 62,58 s (adam coupé (bas et gauche et droite, 1.3 s)) |
| Ouverture | entre 0,0 et 0,5 s, 68 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,0 s, 2,33 s, 3,93 s ; son à 0,0 s : -27,6 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- la question finale se coupait sur trois lignes, le « ? » tout seul : elle tient maintenant sur deux lignes équilibrées (3,5 dernières secondes recalculées, le reste et le son inchangés)
- les 39 plans ont été relus sur quatre planches : le ballon qui revient de derrière le mur, la rustine, les traces de roues dans l'herbe et le mur qui explose se comprennent sans le son
- les quatre changements brusques signalés ont été regardés image par image : le ballon qui se dégonfle, un réverbère qui baisse, la photo de 1968 qui prend ses couleurs et le mur qui explose

**Défauts mineurs acceptés.**

- à 67,9 s, au moment de l'impact, la peinture du but et le score disparaissent du mur en une image, juste avant que les briques s'envolent
- un seul gros plan, sur le visage d'Adam (62,6 s)
- trois contacts moyens et un léger relevés par le détecteur de physique, aucun grave

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

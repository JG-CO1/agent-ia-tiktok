# Contrôles réels — VIDEO_A_CHAT_CRAVATE.mp4 (25 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_chat/VIDEO_A_CHAT_CRAVATE.mp4`, 66,3 Mo) avec `python3 scripts/lots/controler.py 37 chat-cravate`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2130 images (attendu 2130), 71,00 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 2,2 LU, crête −3,8 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,97) ; à 35,5 s : décalage 5,0 ms (corrélation 0,94) ; à 62,0 s : décalage 5,0 ms (corrélation 0,94) |
| Coupes | 31/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,2 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,43 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 8,43 s, 9,13 s, 12,5 s, 39,37 s, 39,9 s, 40,57 s, 40,97 s, 41,43 s, 65,47 s |
| Clignotement (personnes photosensibles) | 2,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | chat-cravate (cravate) : 2130 images, 0 grave(s), 2 moyenne(s), 3 légère(s) |
| Personnages entiers dans le cadre | 29 plans sur 31 avec les personnages entiers (94 %, il en faut 67) ; 29 plans larges ou moyens, 2 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : retard à 33,38 s (albert coupé (bas, 1.3 s)), chaton à 44,06 s (marcel coupé (bas et droite, 2.9 s) ; chaton coupé (bas, 0.9 s)), laisse à 64,28 s (jade coupé (gauche, 0.9 s)), question à 66,82 s (jade coupé (gauche, 4.1 s) ; patate coupé (droite, 4.1 s)) |
| Ouverture | entre 0,0 et 0,5 s, 76 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 2,33 s, 3,21 s ; son à 0,0 s : -33,8 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- les planches des 32 plans ont été relues : chat, cravate, visages et mots restent lisibles
- les images qui s'enchaînent vite (il dort, il mange, il s'ennuie ; les quatre saisons des deux amis) ont été relues image par image : ce sont des coupes voulues, sans image parasite

**Défauts mineurs acceptés.**

- deux contacts moyens relevés par le détecteur de physique, aucun grave
- dans quatre plans, une partie d'un corps sort du cadre (Albert à 33,4 s, Marcel à 44,1 s quand la caméra descend vers le chaton caché à ses pieds, ce qui est voulu, Jade à 64,3 s et 66,8 s)

Le mixage a été contrôlé par mesures et par transcription automatique ; il n'a pas été écouté par une personne.

# Contrôles réels — VIDEO_A_BUS_FENETRE.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_bus/VIDEO_A_BUS_FENETRE.mp4`, 87,3 Mo) avec `python3 scripts/lots/controler.py 42 bus-fenetre`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2140 images (attendu 2140), 71,33 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,7 LUFS intégrés, LRA 4,2 LU, crête −3,5 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,95) ; à 35,7 s : décalage 5,0 ms (corrélation 0,91) ; à 62,3 s : décalage 5,0 ms (corrélation 0,93) |
| Coupes | 30/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,6 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 20,43 s |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | bus-fenetre (bus) : 2140 images, 0 grave(s), 3 moyenne(s), 2 légère(s) |
| Personnages entiers dans le cadre | 31 plans sur 31 avec les personnages entiers (100 %, il en faut 67) ; 31 plans larges ou moyens, 0 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : arret à 3,02 s (papa coupé (gauche, 0.6 s)) |
| Ouverture | entre 0,0 et 0,5 s, 74 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,23 s, 3,02 s ; son à 0,0 s : -26,0 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- À 13,2 s, un pied glisse très légèrement pendant qu'Ilyan se retourne.
- De 24 à 25,7 s, ses jambes sont cachées par le rebord de la fenêtre : on le voit depuis l'intérieur du bus, c'est voulu.
- De 62 à 67 s, l'enseigne « COUCOU ILYAN » est en partie cachée par la fenêtre, puis lisible en entier.
- De 63,6 à 63,8 s, les mains levées des copains passent tout près des têtes.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

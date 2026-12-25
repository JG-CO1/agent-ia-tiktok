# Contrôles réels — VIDEO_B_REGLE_32.mp4 (25 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_32/VIDEO_B_REGLE_32.mp4`, 62,2 Mo) avec `python3 scripts/lots/controler.py 47 regle-vu`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2180 images (attendu 2180), 72,67 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −17,1 LUFS intégrés, LRA 4,4 LU, crête −3,1 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,95) ; à 36,3 s : décalage 5,0 ms (corrélation 0,89) ; à 63,7 s : décalage 5,0 ms (corrélation 0,91) |
| Coupes | 32/35 coupes prévues retrouvées automatiquement ; plan le plus long : 4,4 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,07 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-vu (vu) : 2180 images, 0 grave(s), 0 moyenne(s), 1 légère(s) |
| Personnages entiers dans le cadre | 33 plans sur 34 avec les personnages entiers (97 %, il en faut 67) ; 33 plans larges ou moyens, 1 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : pasUne à 52,17 s (samir coupé (bas et gauche et droite, 1.1 s)) |
| Ouverture | entre 0,0 et 0,5 s, 74 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 0,77 s, 2,49 s, 3,71 s ; son à 0,0 s : -19,0 dB ; aucune alerte |
| Langage | familier : 0 / 1 |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- Mur de la salle de bains rehaussé avant le rendu : on aurait vu le ciel au-dessus du carrelage.

**Défauts mineurs acceptés.**

- L'affiche « RÈGLE N°32 » de l'abribus est en partie cachée ; elle se lit en entier au début.
- Pendant une seconde, le bouton « S'ABONNER » passe devant la hanche de Samir.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

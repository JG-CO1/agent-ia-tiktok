# Contrôles réels — VIDEO_TEST_REEL.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/test-reel/VIDEO_TEST_REEL.mp4`, 28,7 Mo) avec `python3 scripts/lots/controler.py test test-reel`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 788 images (attendu 788), 26,27 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −15,8 LUFS intégrés, LRA 5,5 LU, crête −2,6 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 0,0 ms (corrélation 0,96) ; à 13,1 s : décalage 0,0 ms (corrélation 0,94) ; à 17,2 s : décalage 0,0 ms (corrélation 0,32) |
| Coupes | 11/11 coupes prévues retrouvées automatiquement ; plan le plus long : 3,3 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 11,8 s, 19,83 s, 21,87 s |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | test-reel (nuageloue) : 1845 images, 0 grave(s), 0 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 12 plans sur 14 avec les personnages entiers (86 %, il en faut 67) ; 12 plans larges ou moyens, 2 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : s4p1+ à 11,77 s (nuage coupé (haut et gauche et droite, 1.4 s)), s7p1+ à 21,83 s (lina coupé (bas et gauche, 1.1 s) ; nuage coupé (droite, 1.1 s)) |
| Ouverture | entre 0,0 et 0,5 s, 64 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,57 s, 2,82 s ; son à 0,0 s : -23,1 dB ; aucune alerte |
| Langage | familier : 1 / 1 (frérot) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- Vidéo d'essai, non publiable : 26 s seulement, sans miniature ni texte de publication.
- La question finale écrite ne reste qu'une seconde à l'écran.
- Le nuage est coupé par les bords pendant le très gros plan de la lèvre (1,4 s), exprès ; Lina est coupée aux genoux 1,1 s vers 22 s.
- Les « changements brusques » relevés à 11,8 s, 19,83 s et 21,87 s sont des recadrages voulus au milieu d'un plan, regardés image par image.

Le mixage a été contrôlé par mesures (pas de transcription automatique : crédits de voix réservés) ; il n'a pas été écouté par une personne.

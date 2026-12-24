# Contrôles réels — VIDEO_B_REGLE_23.mp4 (26 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_23/VIDEO_B_REGLE_23.mp4`, 97,7 Mo) avec `python3 scripts/lots/controler.py 38 regle-pull`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2260 images (attendu 2260), 75,33 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 2,9 LU, crête −3,2 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,96) ; à 37,7 s : décalage 5,0 ms (corrélation 0,94) ; à 66,3 s : décalage 5,0 ms (corrélation 0,92) |
| Coupes | 30/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,3 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 23,43 s, 40,43 s, 55,07 s |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-pull (pull) : 2260 images, 0 grave(s), 0 moyenne(s), 2 légère(s) |
| Personnages entiers dans le cadre | 29 plans sur 32 avec les personnages entiers (91 %, il en faut 67) ; 29 plans larges ou moyens, 3 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : miroir à 17,44 s (lou coupé (droite, 2.5 s)), ticket+ à 40,42 s (pull coupé (gauche et droite, 1.4 s)), pourquoi à 41,82 s (lou coupé (bas et gauche et droite, 1.3 s)), comprend+ à 55,06 s (lou coupé (bas, 1.1 s) ; pull coupé (bas et droite, 1.1 s)) |
| Ouverture | entre 0,0 et 0,5 s, 17 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,9 s, 3,48 s ; son à 0,0 s : -36,1 dB ; ouverture trop posée : 17 % de l'image seulement a changé entre 0,0 et 0,5 s (55 % voulus) |
| Langage | familier : 1 / 1 (frère) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- ouverture refaite après le premier contrôle : 17 % de l'image seulement bougeait entre 0,0 et 0,5 s ; la caméra plonge maintenant vers Lou et le pull dès l'image 0, avec un souffle de vent à 0,0 s (les 57 premières images et le son ont été recalculés, le reste est inchangé)
- les 32 plans ont été relus sur planche : le pull, le ticket de bus, le panneau de la règle et l'appel de papa sont lisibles
- les trois changements brusques signalés ont été regardés image par image : un éclair de l'orage derrière papa à 23,4 s, deux coupes franches qui resserrent la même action à 40,4 s et 55,1 s

**Défauts mineurs acceptés.**

- quatre plans coupent une partie d'un corps (17,4 s devant la glace, 40,4 s le ticket, 41,8 s et 55,1 s les gros plans de Lou), aucun visage coupé
- deux contacts légers relevés par le détecteur de physique, aucun grave

Le mixage a été contrôlé par mesures (pas de transcription automatique : crédits de voix réservés) ; il n'a pas été écouté par une personne.

# Contrôles réels — VIDEO_C_SOUSTITRES.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_C_soustitres/VIDEO_C_SOUSTITRES.mp4`, 67,0 Mo) avec `python3 scripts/lots/controler.py 41 humour-soustitres`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 1887 images (attendu 1887), 62,90 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −17,2 LUFS intégrés, LRA 6,0 LU, crête −3,7 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,92) ; à 31,4 s : décalage 5,0 ms (corrélation 0,80) ; à 53,9 s : décalage 5,0 ms (corrélation 0,90) |
| Coupes | 37/37 coupes prévues retrouvées automatiquement ; plan le plus long : 2,8 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 52,93 s, 54,4 s |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | humour-soustitres (soustitres) : 1887 images, 0 grave(s), 1 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 36 plans sur 38 avec les personnages entiers (95 %, il en faut 67) ; 36 plans larges ou moyens, 0 plans resserrés, 2 gros plans ; 0 alerte grave |
| Ouverture | entre 0,0 et 0,5 s, 63 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,22 s, 2,96 s ; son à 0,0 s : -29,3 dB ; aucune alerte |
| Langage | familier : 4 / 4 (wesh, chef, frérot, gros) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- un claquement d'une milliseconde, créé par l'encodeur audio à 26,4 s, a été supprimé : le son est réencodé à un débit plus élevé, et l'assemblage mesure désormais la crête à chaque fois
- les 38 plans ont été relus sur cinq planches ; les changements brusques signalés (2,2, 52,9 et 54,4 s) ont été regardés image par image : ce sont des coupes et un geste voulus

**Défauts mineurs acceptés.**

- la barre « DANS LONGTEMPS » est en partie cachée par des cheveux à 26 s
- à 0,5 s et à 13,2 s, les mains cachent exprès une partie de la barre
- deux gros plans sur les yeux coupent le front : c'est voulu

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

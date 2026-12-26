# Contrôles réels — VIDEO_B_REGLE_35.mp4 (26 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_35/VIDEO_B_REGLE_35.mp4`, 82,3 Mo) avec `python3 scripts/lots/controler.py 50 regle-gant`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2629 images (attendu 2629), 87,63 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 2,8 LU, crête −3,5 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,96) ; à 43,8 s : décalage 5,0 ms (corrélation 0,93) ; à 78,6 s : décalage 5,0 ms (corrélation 0,89) |
| Coupes | 37/38 coupes prévues retrouvées automatiquement ; plan le plus long : 3,9 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,17 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-gant (gant) : 2629 images, 0 grave(s), 0 moyenne(s), 2 légère(s) |
| Personnages entiers dans le cadre | 38 plans sur 38 avec les personnages entiers (100 %, il en faut 67) ; 38 plans larges ou moyens, 0 plans resserrés, 0 gros plans ; 0 alerte grave |
| Ouverture | entre 0,0 et 0,5 s, 66 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,04 s, 2,03 s, 2,84 s ; son à 0,0 s : -21,3 dB ; aucune alerte |
| Langage | familier : 0 / 1 |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- À 49,6 s, au changement de plan, les lunettes de papi revenaient d'un coup sur son nez et le gant disparaissait de sa main : la pose continue maintenant jusqu'à ce que la cuisine soit éteinte (111 images refaites, le reste de l'image et le son sont inchangés).

**Défauts mineurs acceptés.**

- À 50 s, la cuisine s'éteint avant que la foire s'allume : l'image est presque noire pendant deux images, c'est l'effet voulu.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

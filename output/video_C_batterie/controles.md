# Contrôles réels — VIDEO_C_BATTERIE.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_C_batterie/VIDEO_C_BATTERIE.mp4`, 90,9 Mo) avec `python3 scripts/lots/controler.py 42 humour-batterie`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2425 images (attendu 2425), 80,83 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,7 LUFS intégrés, LRA 5,4 LU, crête −2,6 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,92) ; à 40,4 s : décalage 5,0 ms (corrélation 0,94) ; à 71,8 s : décalage 5,0 ms (corrélation 0,96) |
| Coupes | 34/34 coupes prévues retrouvées automatiquement ; plan le plus long : 4,3 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,13 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 65,67 s, 66,2 s |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | humour-batterie (batterie) : 2425 images, 0 grave(s), 9 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 35 plans sur 35 avec les personnages entiers (100 %, il en faut 67) ; 35 plans larges ou moyens, 0 plans resserrés, 0 gros plans ; 0 alerte grave |
| Ouverture | entre 0,0 et 0,5 s, 70 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 0,74 s, 1,49 s, 3,05 s ; son à 0,0 s : -17,6 dB ; aucune alerte |
| Langage | familier : 3 / 4 (chef, frère, frérot) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- Fichier ramené de 100 à 91 Mo pour GitHub (fidélité mesurée : 0,987 sur 1), puis entièrement recontrôlé.

**Défauts mineurs acceptés.**

- À 3,4 s, le haut du panneau « ICI, DORMIR = CHARGER » sort du cadre pendant une demi-seconde, puis il se lit en entier.
- De 11,5 à 19 s, l'ardoise du café (« SIESTE + 40 % ») est rognée à droite dans une partie des plans.
- À 47,4 s, Tata passe derrière la tête de Jade pendant sa danse : c'est voulu, elle traverse tout le salon.
- 9 alertes moyennes de physique : des invités serrés qui se frôlent et une main au bord de la table à 65,1 s, juste avant l'écran noir.
- De 65,3 à 66,2 s, l'écran noir à la batterie rouge est l'extinction de Jade, pas un défaut.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

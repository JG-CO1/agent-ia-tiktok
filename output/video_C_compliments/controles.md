# Contrôles réels — VIDEO_C_COMPLIMENTS.mp4 (26 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_C_compliments/VIDEO_C_COMPLIMENTS.mp4`, 63,8 Mo) avec `python3 scripts/lots/controler.py 38 humour-compliments`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2219 images (attendu 2219), 73,97 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,8 LUFS intégrés, LRA 4,4 LU, crête −3,8 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,91) ; à 37,0 s : décalage 5,0 ms (corrélation 0,94) ; à 65,0 s : décalage 5,0 ms (corrélation 0,94) |
| Coupes | 30/31 coupes prévues retrouvées automatiquement ; plan le plus long : 4,4 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,03 s ; du mouvement autour de toutes les coupes ; changements brusques à revoir : 58,5 s |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | humour-compliments (compliments) : 2219 images, 0 grave(s), 1 moyenne(s), 2 légère(s) |
| Personnages entiers dans le cadre | 30 plans sur 33 avec les personnages entiers (91 %, il en faut 67) ; 30 plans larges ou moyens, 0 plans resserrés, 3 gros plans ; 0 alerte grave ; à noter : s4p1 à 19,93 s (lina coupé (droite, 2.9 s)), s6p1 à 37,32 s (proprio coupé (droite, 3.0 s)), s7p2 à 51,4 s (lina coupé (bas et gauche, 0.6 s)) |
| Ouverture | entre 0,0 et 0,5 s, 79 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,78 s, 3,42 s ; son à 0,0 s : -27,8 dB ; aucune alerte |
| Langage | familier : 4 / 4 (chef, mec, ouf) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- ouverture refaite après le premier contrôle : 16 % seulement de l'image bougeait entre 0,0 et 0,5 s ; la caméra fonce maintenant vers le crâne-miroir dès l'image 0 (les 103 premières images ont été recalculées)
- bandeau d'ouverture changé en « ELLE MENT ?! » : l'ancien répétait à l'écran les mots que la voix disait au même moment
- six plans recadrés après lecture de la planche (25,7 s, 37,3 s, 46,5 s, 59,9 s, 62,6 s et 69,7 s) : la caméra reculait derrière la vitrine ou le mur, un montant passait devant les visages ; elle reste maintenant dans la pièce, et la question finale montre les trois personnages en clair
- dans l'avalanche, le plan de la machine (61,2 à 61,8 s) a été élargi : le visage de Dédé n'est plus coupé pendant qu'il parle
- cinq passages recalculés puis recollés (24,3 à 27,2 s, 37,3 à 41,8 s, 46,5 à 48,1 s, 59,9 à 65,4 s et 69,7 s à la fin) : un premier recollage figeait l'image après 24 s, il a été vu à la relecture et refait ; la cadence de toute la vidéo est maintenant vérifiée par un contrôle automatique

**Défauts mineurs acceptés.**

- sur quatre plans, une partie d'un corps sort du cadre (Lina à 19,9 s, 37,3 s et 51,4 s, Dédé et Rose à 25,7 s, la propriétaire derrière sa porte à 37,3 s), aucun visage coupé
- un contact moyen relevé par le détecteur de physique (la main de la propriétaire dans l'épaisseur de la porte, une image à 40,1 s), aucun grave
- à 58,5 s, une coupe franche resserre la même action (l'aveu de Dédé) sans changer d'axe : c'est voulu, l'image n'a aucun défaut

Le mixage a été contrôlé par mesures (pas de transcription automatique : crédits de voix réservés) ; il n'a pas été écouté par une personne.

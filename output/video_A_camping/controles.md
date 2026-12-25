# Contrôles réels — VIDEO_A_CAMPING_OMBRES.mp4 (25 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_camping/VIDEO_A_CAMPING_OMBRES.mp4`, 58,4 Mo) avec `python3 scripts/lots/controler.py 49 camping-ombres`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2340 images (attendu 2340), 78,00 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,8 LUFS intégrés, LRA 3,0 LU, crête −3,9 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,97) ; à 39,0 s : décalage 5,0 ms (corrélation 0,89) ; à 69,0 s : décalage 5,0 ms (corrélation 0,92) |
| Coupes | 35/39 coupes prévues retrouvées automatiquement ; plan le plus long : 3,5 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | camping-ombres (camping) : 2340 images, 0 grave(s), 0 moyenne(s), 1 légère(s) |
| Personnages entiers dans le cadre | 39 plans sur 39 avec les personnages entiers (100 %, il en faut 67) ; 39 plans larges ou moyens, 0 plans resserrés, 0 gros plans ; 0 alerte grave |
| Ouverture | entre 0,0 et 0,5 s, 53 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,15 s, 2,33 s, 3,45 s ; son à 0,0 s : -19,2 dB ; ouverture trop posée : 53 % de l'image seulement a changé entre 0,0 et 0,5 s (55 % voulus) |
| Langage | familier : 0 / 1 |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- Avant le rendu : la grande scène des ombres (50,8-54,3 s) recadrée, l'ombre géante et le panneau étaient coupés au bord ; lumière des pins adoucie.

**Défauts mineurs acceptés.**

- Ouverture mesurée à 53 % d'image changée en une demi-seconde, pour 55 % voulus.
- Entre 0,6 et 1,2 s, Alma reste immobile : seuls la caméra et le halo de la lampe bougent.
- De 51 à 54 s, le bas de l'image est une grande pelouse semée d'objets, et Alma est petite dans le cadre.
- Plusieurs plans devant la tente se ressemblent : c'est la même place, vue à des distances différentes.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

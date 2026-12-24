# Contrôles réels — VIDEO_A_COIFFEUR_PAPI.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_A_coiffeur/VIDEO_A_COIFFEUR_PAPI.mp4`, 73,2 Mo) avec `python3 scripts/lots/controler.py 43 coiffeur-papi`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2332 images (attendu 2332), 77,73 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,4 LUFS intégrés, LRA 3,1 LU, crête −4,0 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,95) ; à 38,9 s : décalage 5,0 ms (corrélation 0,96) ; à 68,7 s : décalage 5,0 ms (corrélation 0,93) |
| Coupes | 36/37 coupes prévues retrouvées automatiquement ; plan le plus long : 4,2 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,07 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 1,0 flash(s) par seconde au pire, limite 3 |
| Physique 3D | coiffeur-papi (coiffeur) : 2332 images, 0 grave(s), 4 moyenne(s), 0 légère(s) |
| Personnages entiers dans le cadre | 35 plans sur 37 avec les personnages entiers (95 %, il en faut 67) ; 35 plans larges ou moyens, 2 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : s1p3 à 2,56 s (papi coupé (bas et droite, 1.6 s) ; mireille coupé (haut et gauche, 1.6 s)), s5p3 à 24,21 s (papi coupé (bas, 1.0 s) ; mireille coupé (haut et gauche, 1.0 s)) |
| Ouverture | entre 0,0 et 0,5 s, 78 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,57 s, 2,56 s ; son à 0,0 s : -24,1 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Défauts mineurs acceptés.**

- De 2,6 à 4,1 s et de 24,2 à 25,2 s, deux plans serrés coupent le chignon de Mireille en haut et le fauteuil en bas : les visages restent entiers.
- À 30,8 s, la main de la narratrice frôle le montant de la porte du salon.
- De 20,5 à 22 s, la buée sur la vitre passe devant son manteau, jamais devant son visage : c'est voulu.
- À 65,1 et 65,8 s, papi et son double jeune se touchent pendant la danse.
- De 67,6 à 69,4 s, dans le petit immeuble en coupe, Mireille est assise contre son voisin.
- Le plus long moment sans bruitage dure 2,7 s, à 58,5 s : seulement la musique et les voix.

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

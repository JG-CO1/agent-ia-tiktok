# Contrôles réels — VIDEO_B_REGLE_25.mp4 (24 décembre 2026)

Mesures faites sur le MP4 livré (`output/video_B_regle_25/VIDEO_B_REGLE_25.mp4`, 68,4 Mo) avec `python3 scripts/lots/controler.py 40 regle-mer`.

| Contrôle | Résultat |
|---|---|
| Format | H264 1080×1920, 30/1 i/s, 2312 images (attendu 2312), 77,07 s ; AAC 48 kHz, 2 canaux |
| Décodage complet | aucune erreur |
| Images noires (0,3 s) / figées (1,5 s) / silences (1,2 s) | aucune image noire ; aucune image figée ; aucun silence |
| Volume (EBU R128) | −16,6 LUFS intégrés, LRA 3,2 LU, crête −3,5 dBFS |
| Synchronisation voix / mixage | à 3,0 s : décalage 5,0 ms (corrélation 0,96) ; à 38,5 s : décalage 5,0 ms (corrélation 0,91) ; à 68,0 s : décalage 5,0 ms (corrélation 0,95) |
| Coupes | 33/33 coupes prévues retrouvées automatiquement ; plan le plus long : 4,6 s |
| Images-flash | aucune |
| Fluidité | cadence constante de 30 i/s ; plus long passage presque immobile : 0,0 s ; du mouvement autour de toutes les coupes ; aucun saut au milieu d'un plan |
| Clignotement (personnes photosensibles) | 0,5 flash(s) par seconde au pire, limite 3 |
| Physique 3D | regle-mer (maree) : 2312 images, 0 grave(s), 0 moyenne(s), 3 légère(s) |
| Personnages entiers dans le cadre | 32 plans sur 32 avec les personnages entiers (100 %, il en faut 67) ; 32 plans larges ou moyens, 0 plans resserrés, 0 gros plans ; 0 alerte grave ; à noter : ecriture à 44,63 s (lila coupé (bas et gauche et droite, 1.3 s)) |
| Ouverture | entre 0,0 et 0,5 s, 82 % de l'image a changé (hors bandeau et sous-titres) ; coupes avant 4 s : 1,05 s, 1,86 s, 3,56 s ; son à 0,0 s : -24,7 dB ; aucune alerte |
| Langage | familier : 1 / 1 (j'te jure) |
| Revue visuelle | 24 images réparties et une image de chaque plan, regardées |

**Corrections faites avant la livraison.**

- la question finale s'affichait trop petite : elle est maintenant en grandes lettres, sur trois lignes équilibrées (4,6 dernières secondes recalculées, le reste et le son inchangés)
- les 34 plans ont été relus sur trois planches : la mer qui sonne à la porte, la goutte qui reste, la bouteille et la lettre, la mer qui s'écarte et la grand-mère dans son fauteuil se comprennent sans le son
- aucun changement brusque signalé ; les 33 coupes prévues sont toutes retrouvées

**Défauts mineurs acceptés.**

- dans le plan de la lettre (44,6 s), Lila n'est montrée que par ses mains, exprès : la lettre remplit le cadre
- trois contacts légers relevés par le détecteur de physique, aucun moyen ni grave

Le mixage a été contrôlé par mesures et transcription automatique ; il n'a pas été écouté par une personne.

# Contrôle physique des lots 33 et 34 (rapport seulement)

Passage du nouveau détecteur (`npx tsx scripts/controle-physique.ts <id>`) sur les six vidéos déjà livrées, image par image, le 22 décembre 2026. Aucune de ces vidéos n'a été modifiée : corriger demanderait de refaire le rendu complet (environ 2 h par vidéo), ce qui n'est pas « rapide ».

Douze alertes de types différents ont été comparées à l'image réelle du MP4. La majorité montre bien le défaut signalé (bras qui se croisent dans un corps voisin, surtout). Quatre ne le confirment pas : Margot dans le trou (34 C) est un gag voulu, Jade et Lou (33 A) se tiennent la main exprès, et sur deux gros plans (Tom à 53 s en 34 B, la dame à 32,9 s en 34 C) le défaut n'est pas visible à l'image. Les chiffres du tableau sont donc un maximum, pas un compte exact de défauts visibles.

| Vidéo | Images | Graves | Moyennes | Personnages l'un dans l'autre | Corps ou membre dans un solide | Marche qui patine | Pieds sous le sol ou en l'air |
|---|---|---|---|---|---|---|---|
| 33 A `patinoire-trace` | 2291 | 6 | 27 | 6 | 0 | 0 | 0 |
| 33 B `regle-chaise` | 2308 | 46 | 75 | 24 | 4 | 15 | 3 |
| 33 C `humour-commentateurs` | 2495 | 139 | 70 | 91 | 22 | 10 | 12 |
| 34 A `phare-dix-secondes` | 2566 | 35 | 6 | 21 | 0 | 8 | 6 |
| 34 B `regle-rires` | 2577 | 42 | 37 | 4 | 15 | 11 | 11 |
| 34 C `humour-phrases` | 2640 | 45 | 43 | 15 | 6 | 14 | 5 |

## Ce que cela montre

1. **Les pieds glissaient au sol dans presque toutes les marches** : 66 s de patinage visible ou hors champ en tout sur les six vidéos. Une partie venait du moteur (le genou se pliait à contretemps, pendant que la jambe reculait). Cette partie est corrigée à la source : la même mesure tombe à 34 s. Le reste vient de pas trop courts ou trop longs pour la vitesse ; les nouveaux mondes utilisent une marche où chaque pied reste posé au sol pendant l'appui.
2. **Les bras des voisins se croisaient** quand deux personnages étaient à moins de 1,35 u l'un de l'autre (pêcheurs du port, jumeaux, tablées). Les nouveaux mondes écartent les gens avant de poser les gestes.
3. **Les pieds s'enfonçaient dans les marches** : les escaliers étaient suivis comme une pente. Les nouveaux mondes posent chaque pied sur sa marche.
4. **Certains gens assis flottaient** au-dessus de leur siège (caisse, fauteuil). Les nouveaux mondes calculent l'assise à partir de la hauteur du siège.

Limites : seuls les décors fixes de ces anciens mondes sont lus (une porte ou une chaise qui bouge n'y figure pas), et une alerte dit « la géométrie se traverse », pas « ça se voit beaucoup ».

## Lot 33 A — `patinoire-trace`

| Alerte grave | Personnages | Nombre | Max | À partir de (s) | Où |
|---|---|---|---|---|---|
| personnage dans personnage | jade + lou | 6 | 0.28 | 17.8, 20.2, 22.6, 68.5, 70.2, 72.6 | avantD/avantG |

## Lot 33 B — `regle-chaise`

| Alerte grave | Personnages | Nombre | Max | À partir de (s) | Où |
|---|---|---|---|---|---|
| personnage dans personnage | f3-0 + f3-1 | 7 | 0.42 | 2.3, 4.5, 5.7, 7.1, 16.0, 17.6, 74.1 | brasG/brasD |
| personnage dans personnage | f3-1 + f3-2 | 6 | 0.20 | 4.6, 5.7, 16.0, 17.6, 74.1, 76.3 | mainG/avantD |
| patinage | sacha | 4 | 2.28 | 22.1, 26.5, 36.3, 44.9 | 0.8 u/s |
| patinage | voy | 2 | 1.92 | 0.5, 2.8 | 1.6 u/s |
| patinage | w2 | 2 | 0.82 | 8.7, 9.7 | 0.8 u/s |
| corps dans un solide | boul | 2 | 0.25 | 11.7, 11.9 | torse / solide |
| personnage dans personnage | f1-0 + f1-1 | 2 | 0.40 | 18.7, 74.1 | brasG/brasD |
| personnage dans personnage | f1-1 + f1-2 | 2 | 0.21 | 19.0, 74.1 | mainG/brasD |
| patinage | basile | 2 | 2.48 | 26.5, 44.9 | 1.4 u/s |
| patinage | petit | 2 | 1.29 | 53.1, 54.1 | 3.3 u/s |
| patinage | w1 | 1 | 0.91 | 8.9 | 1.5 u/s |
| patinage | boul | 1 | 1.67 | 10.3 | 2.7 u/s |
| membre dans un solide | boul | 1 | 0.31 | 11.4 | avantG / solide |
| patinage | distrait | 1 | 1.27 | 18.5 | 0.9 u/s |
| pieds sous le sol | sacha | 1 | 0.34 | 44.7 |  |
| corps dans un solide | basile | 1 | 0.24 | 44.8 | torse / solide |
| pieds sous le sol | basile | 1 | 0.40 | 49.5 |  |
| pieds sous le sol | petit | 1 | 0.26 | 57.7 |  |
| personnage dans personnage | basile + sacha | 1 | 0.39 | 61.3 | avantG/brasD |
| personnage dans personnage | f0-0 + f0-1 | 1 | 0.40 | 74.1 | brasG/brasD |
| personnage dans personnage | f0-1 + f0-2 | 1 | 0.20 | 74.1 | mainG/brasD |
| personnage dans personnage | f4-0 + f4-1 | 1 | 0.40 | 74.1 | brasG/brasD |

## Lot 33 C — `humour-commentateurs`

_471 alertes écartées : les commentateurs et les spectateurs sont posés sur une cabine et des gradins mobiles que l'adaptateur des anciens mondes ne lit pas._

| Alerte grave | Personnages | Nombre | Max | À partir de (s) | Où |
|---|---|---|---|---|---|
| personnage dans personnage | brigitte + jacky | 21 | 0.43 | 1.4, 3.1, 5.9, 7.9, 10.5, 17.1, 25.1, 27.7… | avantG/avantD |
| corps dans un solide | brigitte | 8 | 0.46 | 40.7, 40.9, 42.8, 44.5, 46.3, 47.6, 49.3, 50.5 | tete / solide |
| personnage dans personnage | trib16 + trib17 | 8 | 0.33 | 72.1, 75.4, 77.1, 79.2, 80.4, 81.2, 81.6, 82.8 | brasG/brasD |
| corps dans un solide | jacky | 7 | 0.68 | 40.7, 40.9, 42.8, 44.5, 47.6, 49.3, 50.5 | tete / solide |
| personnage dans personnage | trib10 + trib9 | 7 | 0.33 | 72.1, 75.4, 77.1, 79.2, 80.2, 81.5, 82.7 | brasG/brasD |
| personnage dans personnage | trib12 + trib13 | 7 | 0.33 | 72.1, 75.4, 77.1, 79.2, 80.2, 81.5, 82.7 | brasG/brasD |
| personnage dans personnage | trib15 + trib16 | 7 | 0.33 | 72.1, 75.4, 77.1, 79.2, 80.2, 81.5, 82.7 | brasG/brasD |
| pieds sous le sol | jacky | 7 | 0.42 | 73.6, 74.0, 74.6, 75.2, 75.4, 75.7, 77.1 |  |
| patinage | norbert | 6 | 2.78 | 6.4, 8.4, 24.1, 25.6, 27.1, 39.6 | 1.2 u/s |
| personnage dans personnage | clemence + norbert | 6 | 0.45 | 66.2, 67.6, 68.6, 72.1, 79.2, 81.2 | brasD/brasG |
| personnage dans personnage | rue1 + rue2 | 6 | 0.27 | 68.6, 69.0, 69.4, 69.8, 70.2, 70.7 | avantG/avantD |
| personnage dans personnage | trib10 + trib11 | 6 | 0.33 | 72.1, 79.2, 80.4, 81.2, 81.6, 82.8 | brasG/brasD |
| personnage dans personnage | trib13 + trib14 | 6 | 0.33 | 72.1, 79.2, 80.4, 81.2, 81.6, 82.8 | brasG/brasD |
| pieds sous le sol | norbert | 5 | 0.41 | 15.2, 15.9, 16.7, 21.7, 56.4 |  |
| corps dans un solide | norbert | 4 | 0.18 | 15.6, 15.9, 16.7, 22.3 | torse / solide |
| membre dans un solide | norbert | 3 | 0.33 | 0.0, 1.4, 4.6 | tibiaG / solide |
| personnage dans personnage | rue0 + rue1 | 3 | 0.18 | 69.4, 69.8, 70.2 | avantG/avantD |
| patinage | jacky | 3 | 1.66 | 74.1, 75.9, 77.6 | 0.9 u/s |
| personnage dans personnage | trib1 + trib2 | 3 | 0.32 | 81.2, 81.7, 82.9 | brasG/brasD |
| personnage dans personnage | trib4 + trib5 | 3 | 0.32 | 81.2, 81.7, 82.9 | brasG/brasD |
| personnage dans personnage | trib7 + trib8 | 3 | 0.32 | 81.2, 81.7, 82.9 | brasG/brasD |
| téléportation | norbert | 2 | 1.57 | 27.7, 30.1 |  |

## Lot 34 A — `phare-dix-secondes`

| Alerte grave | Personnages | Nombre | Max | À partir de (s) | Où |
|---|---|---|---|---|---|
| patinage | malo | 7 | 2.26 | 25.6, 35.1, 45.1, 46.1, 47.3, 72.1, 73.4 | 4.0 u/s |
| personnage dans personnage | pe1 + pe2 | 6 | 0.42 | 6.1, 7.6, 8.9, 10.8, 11.8, 77.2 | avantD/avantG |
| personnage dans personnage | pe2 + pe3 | 6 | 0.41 | 6.1, 7.6, 8.9, 10.8, 11.8, 77.2 | avantD/avantG |
| personnage dans personnage | pe0 + pe1 | 5 | 0.42 | 6.1, 8.9, 10.8, 11.8, 77.2 | avantD/avantG |
| pieds sous le sol | malo | 5 | 0.26 | 43.3, 44.3, 45.9, 46.5, 72.9 |  |
| personnage dans personnage | malo + rose | 3 | 0.33 | 61.0, 62.4, 72.0 | brasG/avantD |
| personnage dans personnage | malo + yanis | 1 | 0.34 | 25.1 | mainG/torse |
| patinage | yanis | 1 | 1.39 | 25.6 | 1.6 u/s |
| en l'air sans saut | yanis | 1 | 0.95 | 35.1 |  |

## Lot 34 B — `regle-rires`

| Alerte grave | Personnages | Nombre | Max | À partir de (s) | Où |
|---|---|---|---|---|---|
| pieds sous le sol | nina | 9 | 0.45 | 38.1, 38.4, 38.9, 39.4, 39.7, 40.4, 73.3, 73.9… |  |
| membre dans un solide | nina | 6 | 0.42 | 63.9, 68.2, 69.8, 72.2, 73.2, 82.0 | tibiaD / solide |
| patinage | pr1 | 4 | 0.99 | 0.6, 1.8, 4.7, 6.0 | 1.0 u/s |
| membre dans un solide | papi | 4 | 0.35 | 16.2, 18.5, 20.3, 21.2 | tibiaG / solide |
| patinage | nina | 4 | 1.47 | 37.0, 38.4, 46.4, 64.1 | 0.8 u/s |
| corps dans un solide | papa | 3 | 0.30 | 31.6, 61.6, 73.2 | tete / solide |
| personnage dans personnage | j0 + j1 | 2 | 0.31 | 9.9, 11.5 | avantG/avantD |
| personnage dans personnage | nina + papa | 2 | 0.19 | 26.3, 82.5 | mainG/avantD |
| pieds sous le sol | tom | 2 | 0.37 | 26.3, 58.6 |  |
| membre dans un solide | pr1 | 1 | 0.52 | 0.8 | avantD / solide |
| patinage | lun | 1 | 0.80 | 9.1 | 1.4 u/s |
| membre dans un solide | papa | 1 | 0.38 | 20.3 | mainD / solide |
| patinage | pr3 | 1 | 0.93 | 29.0 | 1.1 u/s |
| patinage | tom | 1 | 0.92 | 58.8 | 1.9 u/s |
| téléportation | papa | 1 | 1.81 | 73.7 |  |

## Lot 34 C — `humour-phrases`

| Alerte grave | Personnages | Nombre | Max | À partir de (s) | Où |
|---|---|---|---|---|---|
| personnage dans personnage | file1 + file2 | 11 | 0.41 | 27.8, 29.9, 33.2, 35.0, 36.9, 38.4, 50.0, 50.8… | brasG/brasD |
| patinage | pass0 | 6 | 2.45 | 0.5, 4.0, 5.3, 7.3, 10.2, 11.2 | 0.8 u/s |
| patinage | margot | 3 | 1.72 | 0.5, 2.4, 73.1 | 1.9 u/s |
| corps dans un solide | margot | 3 | 0.47 | 2.7, 3.5, 4.8 | torse / solide |
| patinage | pass5 | 3 | 2.45 | 6.3, 9.6, 87.3 | 0.7 u/s |
| corps dans un solide | nageur | 3 | 0.86 | 31.7, 35.0, 50.0 | torse / solide |
| personnage dans personnage | gontran + huguette | 3 | 0.34 | 66.1, 66.4, 78.8 | mainD/brasG |
| téléportation | margot | 3 | 23.24 | 72.8, 73.1, 73.3 |  |
| en l'air sans saut | margot | 2 | 9.00 | 4.3, 5.6 |  |
| en l'air sans saut | nageur | 2 | 9.00 | 32.5, 35.8 |  |
| pieds sous le sol | steeve | 1 | 0.40 | 33.2 |  |
| patinage | steeve | 1 | 1.98 | 34.9 | 0.7 u/s |
| patinage | docteur | 1 | 4.66 | 49.3 | 0.7 u/s |
| téléportation | steeve | 1 | 5.18 | 73.3 |  |
| personnage dans personnage | lacet + steeve | 1 | 0.51 | 86.8 | torse/brasD |
| téléportation | pass5 | 1 | 1.65 | 86.8 |  |

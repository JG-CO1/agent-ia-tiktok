# Reprendre après la pause du 23 décembre 2026

Ordre de Gabriel : pause complète après la longue Zidane. Rien ici n'est à lancer sans sa demande. État laissé par chaque fabrication, tel que rapporté le 23 décembre au soir (croquis = dessin rapide, pas une image réelle).

Règle de reprise d'un monde : types (`bash scripts/types.sh conte/<monde>`), physique, cadrage, lumière, `scripts/cadrage/vides.py`, ouverture (`scripts/cadrage/bouge.py`), puis deux planches réelles de 24 images à ouvrir et corriger, puis les deux miniatures.

## Prêts à rendre (mondes finis et contrôlés)
- **Lot 38** : `cabine-jumeau`, `regle-pull`, `humour-compliments` (`RENDER_PARALLELE=5 bash scripts/rendu-lot.sh 38`). À regarder au rendu : cabine 0–4, 22,5–26, 31–37, 54,2–57,5, 59–61, 63,8, 66,5–70 s ; règle 0–2, 8,7, 40,4, 47–48, 55,1–58,3, 63–64 s.
- **Lot 39** : `regle-lits` et `humour-hoquet` ; le métro (`metro-petit-dej`) est plus bas.
- **Vidéo test** `test-reel` (26 s, non publiable) : `bash scripts/rendu-lot.sh test test-reel` ; à livrer dans `output/test-reel/`.

## Lot 40
- **`mur-ballon`** (monde `mur`, 39 plans, 222 sons) : complet. **Physique à refaire** : le dernier passage donnait 1 alerte grave (patinage à 12,0 s, plan `compte`), la ligne en cause a été annulée sans relancer. Refaire aussi cadrage, lumière, `vides.py`, puis la 2e planche : `planche mur-ballon 0.5,1.8,8.2,10.0,17.3,21.15,28.9,31.5,34.0,41.6,44.0,50.5,55.6,59.3,60.3,61.6,63.2,66.0,67.7,68.9,70.2,72.2,73.9,78.0 mur2`. Défauts connus : pieds un peu sous le sol à 4,1, 11,7 et 67,5 s ; l'étoile de la rustine presque invisible (31,5 et 55,6 s).
- **`regle-mer`** (monde `maree`, 34 plans, 180 sons) : complet, physique 0 grave, cadrage 31 sur 32. **Aucune image réelle vue.** Couper en morceaux de 6 u au plus les boîtes trop fines (`eaux.ts:33`, `effets.ts:137`) ; revoir `serre` (65,7–67,9 s) et `doigt` (1,1–1,7 s) ; planches `maree-1` (0.1,0.9,1.4,2.9,4.8,8.4,9.9,11.2,14.2,16.0,19.3,20.8,22.3,25.2,27.5,33.2,36.6,40.6,43.4,45.4,51.2,55.6,57.6,60.0) et `maree-2` (47,49.5,54,56.2,62.5,65.1,67.3,69.2,71.6,74.6,76). Défauts : mer coupée au bord (`part`, `serre`, `demain`), client coupé 21,4–22,9 s, trop d'eau vide 11,8–17 s, coquillage au bord de la miniature 1.
- **`humour-objets`** (monde `objets`, 35 plans, 70 bruitages) : complet, cadrage 35 sur 35. **Aucune image réelle vue.** Refaire physique et types ; planche `a` : 0,0.4,1.7,2.6,4.8,6.2,8.6,12.4,14.4,17.2,18.6,21.2,23.6,26.7,27.6,28.6,29.8,33,36.6,39.9,43.3,55.6,59.6,63.3. Défauts : ardoise cachée par le bras du frigo (1,2–2,9 s), mot de la porte en partie caché (14–15 s), œil du canapé caché (39–40 s), débris devant les yeux du frigo (55,6 s), lampe dans la zone de texte de la miniature 1.

## Lot 41
- **`planetarium-mamie`** (monde `planetarium`, 32 plans, environ 155 bruitages) : complet, physique 0 grave, cadrage 31 sur 31, ouverture 65 % ; contrôles à repasser (caméras retouchées après). **Aucune image réelle vue.** Planche `monde-1` : 0,2.2,3.9,5.7,7.6,10.2,13,14.9,18.9,21.9,23.6,25.8,28.3,33,36,42,46.8,50.5,52.2,55,59.3,62.6,65.5,67.5. Défauts : visage de mamie caché par l'échelle (11–12 s, un peu à 3 s), bras coupés à `mayaOu`, deux spectateurs qui se touchent (`point`, `effet`, `enBas`), panneau « ON RÉPARE LE CIEL » coupé au bord (`trois`).
- **`regle-telephone`** (monde `combine`, 33 plans, 137 bruitages) : écrit, **pas livrable, aucune image réelle vue**. Refaire types, physique, cadrage, ouverture ; passer `vides.py`, lumière et `minces.ts` ; première planche : 0,2.4,3.6,4.9,5.9,8,10.6,15.6,18.9,21.9,24.5,27,30.8,38.6,39.5,42.5,47,49.5,52.4,62.5,69.3,71.5,73.8,80.5. Défauts : personnages un peu coupés à `sonne`, `la`, `question`, `bonjour` ; tête devant le combiné à `mange` ; sol vide en bas de plusieurs plans.
- **`humour-soustitres`** (monde `soustitres`, n° 99) : pas commencé, voix et régie faites (`docs/lot41-regie.md`).

## Ensuite
- Lots 42 à 44 : voix et régies faites, décors à faire. Lot 45 : textes et direction écrits, voix après le 14 janvier 2027 (quota ElevenLabs).
- Longues Einstein, Léonard, Mozart, Bolt, Serena : voix, faits vérifiés, outils 3D et régies faits, décors à faire. Pelé : récit et faits prêts, voix après le 14 janvier. Walt Disney, Federer, Kobe Bryant : à écrire.

# Cadrage des vidéos Roblox en blocs (Remotion + Three.js)

Règles tirées de nos défauts récents (plans trop bas, texte coupé sur les bords, visages rognés, texte de plaque débordant
d'une texture) et recoupées avec les skills `remotion-best-practices` / `remotion-markup` (texte : `measuring-text.md`,
`fitText`) et `threejs-animation` / `threejs-react-three-fiber` / `threejs-materials` / `threejs-lighting`
(voir `docs/SKILLS-EXTERNES.md`). **À relire avant chaque rendu.**

## Les deux formats
| Format | Taille | Zone utile | À éviter |
|---|---|---|---|
| Short | 1080×1920 (9:16), 30 fps | x 60–1020 ; y 120–1500 (les 20 % du bas = interface de l'app) ; sous-titres à y ≈ 1402 | rien d'important sous y = 1536 |
| Longue | 1920×1080 (16:9), 30 fps | marge de 5 % de chaque côté (≈ 96 × 54 px) | texte à moins de 96 px d'un bord |

## Personnages et caméra
1. **Visage entier visible** : la tête d'un personnage au premier plan occupe **entre 12 % et 62 % de la hauteur** de l'image
   (Short) et reste au-dessus des sous-titres. Jamais de visage rogné par un bord, y compris pendant un zoom : vérifier
   l'image la plus serrée du mouvement, pas seulement la première.
2. **Pas de plan bas permanent** : une caméra sous la taille du personnage montre le ciel et coupe le visage. Hauteur de caméra
   par défaut = hauteur des yeux (≈ 1,6 u avec un avatar de 2 u) ; contre-plongée seulement 1–2 s, avec le visage entier.
3. **Cadre d'un groupe** : cadrer d'abord le personnage le plus à l'extérieur, puis reculer ; ne jamais laisser un danseur
   couper en deux contre un bord.
4. **Temps = frame** : toute animation (poses, danse, caméra, mixer) est une fonction de `useCurrentFrame()` / `fps`. Pas de
   `Timer`, `Clock`, `requestAnimationFrame`, `useFrame` ni `setAnimationLoop` : ils ne sont pas déterministes au rendu.
   Pour un `AnimationMixer`, appeler `mixer.setTime(frame / fps)` ; poser les os/rotations **après** la mise à jour du mixer.
5. **Modèles clonés** : `SkeletonUtils.clone` (jamais `model.clone()`), un mixer par copie.
6. **Aucun chargement distant** (CDN, polices, HDR, `drei Environment preset`, `Text` troika) : textures canvas du dépôt
   (`toile.ts`), matcaps locaux, `delayRender` / `continueRender` si un fichier local est asynchrone.

## Texte
1. **Texte 3D sur texture** (plaques, panneaux, cartes) : mesurer, ne pas deviner. Largeur de texte ≤ 90 % de la largeur du canvas
   de la texture ; la taille de police se déduit de la mesure (`measureText`) ou d'un test de débordement, pas d'un chiffre
   fixe (défaut Jordan : police 176 sur un canvas de 2048 coupée → 112).
2. **Texte d'écran** (titres, mots-clés, sous-titres) : `fitText` / mesure de la largeur ; marge latérale ≥ 60 px (Short) ;
   deux lignes plutôt qu'une police minuscule ; mots forts (ROCOCO, POLICE…) mis en évidence, pas surdimensionnés.
3. **Objets accrochés à la caméra** : un overlay « caméra » décalé dans un `<group position>` se décale deux fois ; déplacer
   la caméra et la cible de l'inverse du décalage (voir `trophees/Decor.tsx`).

## Matière et lumière (rendu clair en plein jour)
- `MeshToon` / matcap / `MeshLambert` pour le style blocs ; `colorSpace = SRGBColorSpace` sur les textures de couleur,
  `NearestFilter` pour les textures pixel.
- Un seul `DirectionalLight` + `HemisphereLight` ; ombre : `mapSize` 2048, frustum serré sur l'action, `normalBias` plutôt
  que `bias` trop grand ; `shadow.needsUpdate` pour figer les ombres statiques.
- Blocs répétés : `InstancedMesh` / `mergeGeometries` ; `matrixAutoUpdate = false` sur le décor fixe.
- Post-traitement : seulement des effets déterministes (bloom, SMAA, contour) ; **pas** `FilmPass` ni `GlitchPass` (aléatoires
  d'une image à l'autre) ; `OutputPass` en dernier.

## Contrôle avant de livrer (planches)
Regarder les images aux instants les plus serrés et aux changements de plan : visage entier, texte entier, sous-titres lisibles,
rien d'important dans les 20 % du bas, aucun « trou » dans le décor. Une seule exception à cette liste = on corrige et on refait
la planche (règle absolue n° 5 : jamais de vidéo défectueuse).

# Physique 3D et décors (obligatoire depuis le lot 35)

Ordre de Gabriel, 22 décembre 2026 : plus aucun personnage qui traverse un autre, un mur ou un meuble ; pieds posés, mains qui touchent, décors riches.
Une vidéo avec une alerte **grave** ne sort pas (`scripts/lots/controler.py` refuse).

## 1. Lancer le détecteur
```bash
npx tsx scripts/controle-physique.ts <id>
```
Options : `--debut s --fin s` (un passage), `--tout` (alertes légères), `--md f.md`. Résultat aussi dans `histoires/sorties/<id>/physique.json`.
Il relit CHAQUE image (temps = image, sans écran) : corps en 15 boîtes orientées par personnage, solides du décor, caméra du plan. Quelques secondes par vidéo.

| Alerte | Seuil | Gravité (à l'écran, ≥ 3 images) |
|---|---|---|
| personnage dans personnage | > 0,15 u (0,32 u si contact voulu : `etat.touche`) | grave |
| personnages trop serrés | capsules qui se mordent | moyen |
| corps dans un solide | > 0,15 u | grave |
| bras, main ou jambe dans un solide | > 0,17 u | moyen, grave au-delà de 0,3 u |
| pieds sous le sol | > 0,12 u | moyen, grave au-delà de 0,2 u |
| pieds en l'air (sauf `etat.enLair`) | > 0,16 u | moyen, grave au-delà de 0,3 u |
| assis dans le vide | écart à l'assise > 0,16 u | moyen |
| patinage | pied d'appui à plus de 0,6 u/s | grave |
| téléportation | > 0,7 u par image dans un même plan | grave |
| volte-face instantanée | demi-tour en une image | moyen |
| main qui ne touche pas l'objet saisi (`prises`) | > 0,16 u | moyen, grave au-delà de 0,35 u |
| caméra dans un personnage | contact | grave |
| caméra dans un solide | contact | moyen |

Hors champ ou figurant de fond (`fond`) : jamais grave. Un gag voulu se déclare (`etat.enLair`, `etat.touche`, `etat.glisse`), il ne se cache pas.

## 2. Écrire un monde qui passe (dossier `video/histoire/blocs/conte/<monde>/`)
Modèle complet et rendu : `atelierdemo/` (récit `atelier-demo`). Un monde = une définition PURE :
- `def.ts` : `DefMonde` (`atelier/Scene.tsx`) : `acteurs(d,T)`, `lieu(d,T)`, `fixe(ou)`, `mobile(d,T,ou)` (objets solides qui bougent), `effets(…)` (particules, avant-plan), `lumiere(…)`, `accroche`.
- `Decor.tsx` : `creerMonde(DEF)` ; `physique.ts` : `physiqueDe(DEF)` (le détecteur lit EXACTEMENT ce qui est dessiné) ; `mise.ts` : `preparerAtelier`.
- `histoire.ts` : `horloge(DECOUPE)` (`atelier/temps.ts`) ; tout est calé sur les mots.

### Bouger (`physique/mouvement.ts`)
- **Marcher** : `trajet(points, t0, vitesse, { ryFin })` puis `suit(trajet, T, ech, sol)` → `{ p, ry, pose }`. Pas cadencés sur la vitesse, pied posé = pied fixe, chevilles à plat, bassin souple, arrêt pieds joints. Jamais de `p` déplacé à la main avec une pose de marche.
- **Contourner** : `route(a, b, obstacles(solides, y, rayon))` donne les points ; `ecarte(gens, 1)` garde 1 u entre les personnages ; `enFile` dans un couloir ; se croiser en s'écartant.
- **Porte** : `porte(T, [[t0, t1]])` = ouverture 0..1, ouverte AVANT le passage.
- **S'asseoir** : siège à `ASSISE(ech)`, pose `assisSur(T, hauteur, ech)`, `posture: "assis"`.
- **Tenir, pousser, toucher** : `saisir(p, ry, ech, pose, { g, d })` amène la paume sur le point ; déclarer la prise dans `prises`.
- **Vivre** : `regarde` (la tête suit l'interlocuteur ou l'objet), `respire`, `flechit` (impact), `bond` (anticipation puis réception), `lancer`, `choc` (recul de celui qui est touché), `accompagne`.
- Distances utiles : deux adultes face à face ≥ 1,3 u ; côte à côte ≥ 1,5 u (épaules : 1,8 u de large bras compris) ; un câlin se déclare `touche: [id]`.

### Décorer (`atelier/decors.ts`, `atelier/dessin.tsx`)
- Matières calculées : `tissu` et `cuir` cousus, `laine` tricotée, `bois`, `parquet`, `brique`, `pierre`, `pave`, `carrelage`, `beton`, `platre` sali en bas, `herbe`, `neige`, `tole` rouillée, `metal`, `verre`. Arêtes arrondies partout.
- Chaque plan a **trois profondeurs** : un objet flou devant (`devant(cam, u, v, dist)`), l'action nette, un fond vivant.
- Au moins trois détails de vie par lieu : affiche scotchée, câble qui pend, tasse qui fume, cartons, plante qui bouge, poussière dans un rai de lumière, feuilles, vapeur, figurants qui marchent (`figurant: true`) et s'écartent.
- Effet spectaculaire : `eclats` (verre, assiettes, confettis : balistique, rebond, morceaux qui RESTENT au sol), `gouttes`, `pluie` + `impacts`, `neige`, `feuilles`.
- Nommer les solides (`nom`), `nom: false` pour un détail traversable, `nom: "~coussin"` pour un objet souple.

## 3. Contrôler en vrai
Détecteur d'abord, puis planche rendue (`scripts/sous-verrou.sh planche <id> …`) : tsc ne prouve rien sur l'image.

# Ordres de Gabriel sur les images (1er janvier 2027, soir)

Après avoir vu les films 59 à 68 : les personnages sont bien, mais les plans sont nuls, les décors lisses, pâles et vides, sans animation.

1. **Refaire toutes les vidéos**, en gardant tous les dialogues et toutes les voix (budget voix épuisé : aucun crédit).
2. **Premier plan** : vue drone qui fonce vers une chose **immense**, qui intrigue (« pourquoi il y a ça ici ? »).
3. **Décors refaits** : matières, lumières, objets, foule, mouvement partout.
4. **Miniatures** : « !! », « ?! », flèches rouges, ronds rouges, image qui choque.

Référence de qualité : « La mer descendue du ciel » et « Le géant qui porte le ciel » (`output/video_S_mer`, `output/video_S_geant`).

## Ce que le moteur fait maintenant
- `moteur/grand.ts` : `megaville`, `vie` (voitures, foule), `enseigne`, `porteGeante`, `halo`, `rayon`, ambiances `NUITV` et `SOIRV`.
- Ambiance : `mouille` (sol qui reflète), `nuit` (fenêtres allumées), `cine` (contraste). Matières `m` : 7 façade, 8 papier peint, 9 pavés, 10 plafond.
- `zoom` et `groupe` filment de biais, tournent et floutent le fond. `{ droit: true }` garde la caméra exactement où on la pose (pour `zoom`).
- Modèle : `s060/plans.ts` (ouverture en trois plans, miniature).

À faire valider par Gabriel sur le film témoin n° 60 avant de refaire les autres.

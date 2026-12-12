# Sources de « Règle n°9 de la ville : chaque mensonge fait pousser une fleur sur ta tête »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/fleurs/Decor.tsx`
- `video/histoire/blocs/conte/fleurs/decors.ts`
- `video/histoire/blocs/conte/fleurs/histoire.ts`
- `video/histoire/blocs/conte/fleurs/mise.ts`
- `video/histoire/blocs/conte/fleurs/monde.ts`
- `video/histoire/blocs/conte/fleurs/objets.tsx`
- `video/histoire/blocs/conte/fleurs/persos.tsx`
- `video/histoire/blocs/conte/fleurs/plans.ts`
- `video/histoire/blocs/conte/fleurs/poses.ts`
- `video/histoire/blocs/conte/fleurs/sons.ts`
- `video/histoire/blocs/conte/fleurs/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-fleurs.ts`
- `scripts/gen-sfx-fleurs.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot23.ts`

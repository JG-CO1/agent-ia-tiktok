# Sources de « Dans ce cimetière, les morts peuvent refuser leur enterrement… ma mère a refusé le sien »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/cimetiere/Decor.tsx`
- `video/histoire/blocs/conte/cimetiere/decors.ts`
- `video/histoire/blocs/conte/cimetiere/histoire.ts`
- `video/histoire/blocs/conte/cimetiere/mise.ts`
- `video/histoire/blocs/conte/cimetiere/monde.ts`
- `video/histoire/blocs/conte/cimetiere/objets.tsx`
- `video/histoire/blocs/conte/cimetiere/persos.tsx`
- `video/histoire/blocs/conte/cimetiere/plans.ts`
- `video/histoire/blocs/conte/cimetiere/poses.ts`
- `video/histoire/blocs/conte/cimetiere/sons.ts`
- `video/histoire/blocs/conte/cimetiere/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-cimetiere.ts`
- `scripts/gen-sfx-cimetiere.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement) et `video/histoire/Habillage.tsx` (habillage 2D de C)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot26.ts`

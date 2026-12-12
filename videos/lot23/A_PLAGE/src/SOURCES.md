# Sources de « Dans ma ville, il est interdit de tourner le dos à la mer… alors je me suis retourné »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/plage/Decor.tsx`
- `video/histoire/blocs/conte/plage/decors.ts`
- `video/histoire/blocs/conte/plage/histoire.ts`
- `video/histoire/blocs/conte/plage/mise.ts`
- `video/histoire/blocs/conte/plage/monde.ts`
- `video/histoire/blocs/conte/plage/objets.tsx`
- `video/histoire/blocs/conte/plage/persos.ts`
- `video/histoire/blocs/conte/plage/plans.ts`
- `video/histoire/blocs/conte/plage/poses.ts`
- `video/histoire/blocs/conte/plage/sons.ts`
- `video/histoire/blocs/conte/plage/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-plage.ts`
- `scripts/gen-sfx-plage.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot23.ts`

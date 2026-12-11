# Sources de « Règle n°8 de la ville : chaque regret devient un nuage qui te pleut dessus »

Le code n'est pas dupliqué ici : il vit dans le moteur commun du dépôt. Ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/nuages/Decor.tsx`
- `video/histoire/blocs/conte/nuages/decors.ts`
- `video/histoire/blocs/conte/nuages/histoire.ts`
- `video/histoire/blocs/conte/nuages/mise.ts`
- `video/histoire/blocs/conte/nuages/monde.ts`
- `video/histoire/blocs/conte/nuages/objets.tsx`
- `video/histoire/blocs/conte/nuages/persos.tsx`
- `video/histoire/blocs/conte/nuages/plans.ts`
- `video/histoire/blocs/conte/nuages/poses.ts`
- `video/histoire/blocs/conte/nuages/sons.ts`
- `video/histoire/blocs/conte/nuages/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-nuages.ts`
- `scripts/gen-sfx-nuages.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)
- `video/histoire/blocs/cinema.tsx` (mode de rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts` (voix, minutage, planches, rendu), `scripts/assembler-videos.ts` (assemblage), `scripts/sortie-lot21.ts` (ce dossier)

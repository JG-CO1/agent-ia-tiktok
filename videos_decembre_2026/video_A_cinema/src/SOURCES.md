# Sources de « Dans ce cinéma, l'écran garde un spectateur à chaque séance »

Le code n'est pas dupliqué ici : il vit dans le moteur commun du dépôt. Ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/projection/Decor.tsx`
- `video/histoire/blocs/conte/projection/histoire.ts`
- `video/histoire/blocs/conte/projection/mise.ts`
- `video/histoire/blocs/conte/projection/monde.ts`
- `video/histoire/blocs/conte/projection/objets.tsx`
- `video/histoire/blocs/conte/projection/persos.ts`
- `video/histoire/blocs/conte/projection/plans.ts`
- `video/histoire/blocs/conte/projection/poses.ts`
- `video/histoire/blocs/conte/projection/sons.ts`
- `video/histoire/blocs/conte/projection/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-projection.ts`
- `scripts/gen-sfx-projection.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)
- `video/histoire/blocs/cinema.tsx` (mode de rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts` (voix, minutage, planches, rendu), `scripts/assembler-videos.ts` (assemblage), `scripts/sortie-lot21.ts` (ce dossier)

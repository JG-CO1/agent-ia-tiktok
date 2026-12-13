# Sources de « Règle n°10 de la ville : après le coucher du soleil, ne prononce jamais le prénom de ta mère »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/prenommere/Decor.tsx`
- `video/histoire/blocs/conte/prenommere/decors.ts`
- `video/histoire/blocs/conte/prenommere/histoire.ts`
- `video/histoire/blocs/conte/prenommere/mise.ts`
- `video/histoire/blocs/conte/prenommere/monde.ts`
- `video/histoire/blocs/conte/prenommere/objets.tsx`
- `video/histoire/blocs/conte/prenommere/persos.tsx`
- `video/histoire/blocs/conte/prenommere/plans.ts`
- `video/histoire/blocs/conte/prenommere/poses.ts`
- `video/histoire/blocs/conte/prenommere/sons.ts`
- `video/histoire/blocs/conte/prenommere/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-prenommere.ts`
- `scripts/gen-sfx-prenommere.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement) et `video/histoire/Habillage.tsx` (habillage 2D de C)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot25.ts`

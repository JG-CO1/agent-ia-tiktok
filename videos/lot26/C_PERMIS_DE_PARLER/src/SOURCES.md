# Sources de « Il faut un PERMIS POUR PARLER dans cette ville… 150 € pour un « bonjour » 💀 »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/permisparler/Decor.tsx`
- `video/histoire/blocs/conte/permisparler/histoire.ts`
- `video/histoire/blocs/conte/permisparler/mise.ts`
- `video/histoire/blocs/conte/permisparler/monde.ts`
- `video/histoire/blocs/conte/permisparler/objets.tsx`
- `video/histoire/blocs/conte/permisparler/persos.ts`
- `video/histoire/blocs/conte/permisparler/plans.ts`
- `video/histoire/blocs/conte/permisparler/poses.ts`
- `video/histoire/blocs/conte/permisparler/sons.ts`
- `video/histoire/blocs/conte/permisparler/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-permisparler.ts`
- `scripts/gen-sfx-permisparler.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement) et `video/histoire/Habillage.tsx` (habillage 2D de C)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot26.ts`

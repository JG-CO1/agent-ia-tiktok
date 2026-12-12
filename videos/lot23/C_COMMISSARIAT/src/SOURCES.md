# Sources de « LE COMMISSARIAT DES TICKETS : même pour un braquage, il faut prendre un ticket 🎟️💀 »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/commissariat/Decor.tsx`
- `video/histoire/blocs/conte/commissariat/histoire.ts`
- `video/histoire/blocs/conte/commissariat/mise.ts`
- `video/histoire/blocs/conte/commissariat/monde.ts`
- `video/histoire/blocs/conte/commissariat/objets.tsx`
- `video/histoire/blocs/conte/commissariat/persos.ts`
- `video/histoire/blocs/conte/commissariat/plans.ts`
- `video/histoire/blocs/conte/commissariat/poses.ts`
- `video/histoire/blocs/conte/commissariat/sons.ts`
- `video/histoire/blocs/conte/commissariat/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-commissariat.ts`
- `scripts/gen-sfx-commissariat.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot23.ts`

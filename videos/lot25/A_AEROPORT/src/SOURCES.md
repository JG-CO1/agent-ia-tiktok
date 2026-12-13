# Sources de « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom… j'ai répondu »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/aeroport/Decor.tsx`
- `video/histoire/blocs/conte/aeroport/decors.ts`
- `video/histoire/blocs/conte/aeroport/histoire.ts`
- `video/histoire/blocs/conte/aeroport/mise.ts`
- `video/histoire/blocs/conte/aeroport/monde.ts`
- `video/histoire/blocs/conte/aeroport/objets.tsx`
- `video/histoire/blocs/conte/aeroport/persos.tsx`
- `video/histoire/blocs/conte/aeroport/plans.ts`
- `video/histoire/blocs/conte/aeroport/poses.ts`
- `video/histoire/blocs/conte/aeroport/sons.ts`
- `video/histoire/blocs/conte/aeroport/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-aeroport.ts`
- `scripts/gen-sfx-aeroport.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement) et `video/histoire/Habillage.tsx` (habillage 2D de C)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot25.ts`

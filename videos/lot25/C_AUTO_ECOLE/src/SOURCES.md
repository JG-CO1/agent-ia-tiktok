# Sources de « L'AUTO-ÉCOLE DE L'ENFER : mon moniteur a éliminé 90 % de ses élèves… et il n'a pas le permis 🚗💀 »

Le code vit dans le moteur commun du dépôt ; ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/autoecole/Decor.tsx`
- `video/histoire/blocs/conte/autoecole/histoire.ts`
- `video/histoire/blocs/conte/autoecole/mise.ts`
- `video/histoire/blocs/conte/autoecole/monde.ts`
- `video/histoire/blocs/conte/autoecole/objets.tsx`
- `video/histoire/blocs/conte/autoecole/persos.ts`
- `video/histoire/blocs/conte/autoecole/plans.ts`
- `video/histoire/blocs/conte/autoecole/poses.ts`
- `video/histoire/blocs/conte/autoecole/sons.ts`
- `video/histoire/blocs/conte/autoecole/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-autoecole.ts`
- `scripts/gen-sfx-autoecole.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement) et `video/histoire/Habillage.tsx` (habillage 2D de C)
- `video/histoire/blocs/cinema.tsx` (rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts`, `scripts/assembler-videos.ts`, `scripts/sortie-lot25.ts`

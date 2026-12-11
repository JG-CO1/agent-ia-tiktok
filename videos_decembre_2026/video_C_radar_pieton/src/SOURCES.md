# Sources de « LE RADAR PIÉTON : flashé à 14 km/h… en marchant 💀 »

Le code n'est pas dupliqué ici : il vit dans le moteur commun du dépôt. Ce dossier garde le récit, le minutage réel de la voix et les sous-titres.

## Monde 3D (décors, personnages, objets, plans caméra, sons)
- `video/histoire/blocs/conte/radar/Decor.tsx`
- `video/histoire/blocs/conte/radar/histoire.ts`
- `video/histoire/blocs/conte/radar/mise.ts`
- `video/histoire/blocs/conte/radar/monde.ts`
- `video/histoire/blocs/conte/radar/objets.tsx`
- `video/histoire/blocs/conte/radar/persos.ts`
- `video/histoire/blocs/conte/radar/plans.ts`
- `video/histoire/blocs/conte/radar/poses.ts`
- `video/histoire/blocs/conte/radar/sons.ts`
- `video/histoire/blocs/conte/radar/toile.ts`

## Bruitages originaux (synthèse locale)
- `src/audio/synth-radar.ts`
- `scripts/gen-sfx-radar.ts`

## Moteur commun
- `video/histoire/Blocs.tsx` (composition verticale, sous-titres, appel d'abonnement)
- `video/histoire/blocs/cinema.tsx` (mode de rendu cinéma : lumières, ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage)
- `video/histoire/blocs/avatar.tsx` (personnages en blocs)
- `src/audio/synth-numbers.ts` (musique de fond « Numbers », composition locale)
- `scripts/histoire.ts` (voix, minutage, planches, rendu), `scripts/assembler-videos.ts` (assemblage), `scripts/sortie-lot21.ts` (ce dossier)

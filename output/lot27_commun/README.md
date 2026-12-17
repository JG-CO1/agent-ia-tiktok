# Lot 27 — dossier commun

Tout est produit en local (Remotion + Three.js en mode « cinéma », FFmpeg). Seules les voix viennent d'ElevenLabs (voix habituelle de la chaîne, à la demande du propriétaire). Aucun générateur vidéo, aucune image ni son externe, aucun logo, aucun élément Roblox / FiveM / GTA.

## Contenu
- `audio/voix_*.mp3` : pistes de voix de chaque vidéo (ElevenLabs).
- `audio/sfx/<monde>/*.wav` : bruitages originaux synthétisés en local (générateurs `src/audio/synth-<monde>.ts`).
- `rendu.sh` : commandes de rendu, d'assemblage et de livraison, dans l'ordre.

## Composants réutilisables (dans le dépôt)
- `video/histoire/Blocs.tsx` : composition verticale 1080×1920, sous-titres mot à mot, animation d'abonnement.
- `video/histoire/Habillage.tsx` : habillage 2D (bandeau d'accroche, pastille de lieu, compteur, mots géants).
- `video/histoire/blocs/cinema.tsx` : rendu cinéma (lumières à ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage).
- `video/histoire/blocs/avatar.tsx`, `video/histoire/blocs/geo.ts`, `video/histoire/blocs/textures.ts` : personnages cubiques, géométrie et visages expressifs.
- `video/histoire/blocs/conte/{lib.tsx,cam.ts,poses.ts,sonslib.ts,numbers.ts}` : socle des mondes (caméra, poses, sons, musique « Numbers »).
- Mondes du lot : `video/histoire/blocs/conte/supermarche/`, `ombres/`, `lutin/`.
- `src/audio/synth-numbers.ts` : musique de fond « Numbers », composée localement.
- `scripts/histoire.ts` (voix, plans, planches, rendu), `scripts/assembler-videos.ts`, `scripts/sortie-lot27.ts`, `scripts/miniatures/lot27.py`.

Régie (direction artistique, cadrage, scènes) : `docs/lot27-regie.md`.

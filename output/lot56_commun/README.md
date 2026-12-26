# Lot 56 — dossier commun

Tout est produit en local (Remotion + Three.js en mode « cinéma », FFmpeg). Seules les voix viennent d'ElevenLabs (une voix distincte par personnage ; chaque personnage féminin a une voix féminine ElevenLabs). Aucun générateur vidéo, aucune image ni son externe, aucun logo, aucun élément Roblox / FiveM / GTA.

## Contenu
- `audio/voix_*.mp3` : pistes de voix de chaque vidéo (ElevenLabs).
- `audio/sfx/<monde>/*.wav` : bruitages originaux synthétisés en local (générateurs `src/audio/synth-<monde>.ts`). Les trois cris de Gaston viennent d’une voix créée avec ElevenLabs, sans modèle ni imitation.
- `rendu.sh` : commandes de rendu, d'assemblage et de livraison, dans l'ordre.
- `production_report.md` : rapport de production du lot (contrôles, corrections, limites) ; `scripts_complets.md` : les trois scripts complets.

## Composants réutilisables (dans le dépôt)
- `video/histoire/Blocs.tsx` : composition verticale 1080×1920, sous-titres mot à mot, animation d'abonnement.
- `video/histoire/Habillage.tsx` : habillage 2D (bandeau d'accroche, pastille de lieu, compteur, mots géants).
- `video/histoire/blocs/cinema.tsx` : rendu cinéma (lumières à ombres, occlusion ambiante, bloom, profondeur de champ, étalonnage).
- `video/histoire/blocs/avatar.tsx`, `video/histoire/blocs/geo.ts`, `video/histoire/blocs/textures.ts` : personnages cubiques, géométrie et visages expressifs.
- `video/histoire/blocs/conte/{lib.tsx,cam.ts,poses.ts,sonslib.ts,numbers.ts,marque.ts}` : socle des mondes (caméra, poses, sons, musique de marque).
- Mondes du lot : `video/histoire/blocs/conte/lionceau/`.
- `src/audio/synth-marque.ts` + `scripts/gen-musique-marque.ts` : musique de MARQUE originale (version mélancolique pour A et B, rapide pour C), composée localement, au gain 0,40 (0,30 jusqu'au lot 49), coupée 0,8 s juste avant la chute.
- `scripts/histoire.ts` (voix, plans, planches, rendu), `scripts/assembler-videos.ts`, `scripts/sortie-lot.ts`, `scripts/rendu-lot.sh`, `scripts/lots/`, `scripts/miniatures/`.

Régie (direction artistique, cadrage, scènes) : `docs/lot56-regie.md`.

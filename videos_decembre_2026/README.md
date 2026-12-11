# Vidéos de décembre 2026 — lot 21 (vendredi 11 déc.)

Trois Shorts verticaux 1080×1920, 30 i/s, H.264 + AAC, 60 à 90 s, fabriqués 100 % en local (Remotion, Three.js, FFmpeg ; voix ElevenLabs). Rien n'est publié par ce dossier.

## Vidéo A — Dans ce cinéma, l'écran garde un spectateur à chaque séance

- Dossier : `video_A_cinema/` · durée 74.5 s · 251 mots
- Relancer le rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu cinema-ecran
npx tsx scripts/assembler-videos.ts cinema-ecran
npx tsx scripts/sortie-lot21.ts cinema-ecran
```

## Vidéo B — Règle n°8 de la ville : chaque regret devient un nuage qui te pleut dessus

- Dossier : `video_B_regle_8/` · durée 78.1 s · 240 mots
- Relancer le rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-nuages
npx tsx scripts/assembler-videos.ts regle-nuages
npx tsx scripts/sortie-lot21.ts regle-nuages
```

## Vidéo C — LE RADAR PIÉTON : flashé à 14 km/h… en marchant 💀

- Dossier : `video_C_radar_pieton/` · durée 84.8 s · 209 mots
- Relancer le rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-radar
npx tsx scripts/assembler-videos.ts humour-radar
npx tsx scripts/sortie-lot21.ts humour-radar
```

Voix (à refaire seulement si le texte change) : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix <id>`. Un seul rendu à la fois (concurrence 1, sous `flock`). Régie : `docs/lot21-regie.md`.

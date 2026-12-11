# video_B_regle_8 — Règle n°8 de la ville : chaque regret devient un nuage qui te pleut dessus

Durée : 78.1 s · 240 mots · 1080×1920 (9:16), 30 i/s, H.264 + AAC · rendu 3D « cinéma » (Remotion + Three.js), voix ElevenLabs (narrateur masculin), musique de fond « Numbers » (composition locale), bruitages synthétisés.
Règle n°8 de la ville : `histoires/compteur-regles.txt` = 8 (la prochaine sera la n°9). La phrase d'appel (« Pas abonné ? La ville t'efface. Règle n°9, demain. ») précède la question finale, qui reste la dernière phrase.

Fichiers : `render.mp4` (vidéo finale), `script.md`, `scenes.md` (découpage plan par plan), `description.txt`, `publication.txt` (titre + BIO), `prompts_visuels.md`, `sous-titres.srt`, `miniature.jpg`, `src/`, `audio/`.

## Contrôles

Mesurés le 2026-12-11 sur le fichier final (ffprobe, FFmpeg volumedetect/ebur128/silencedetect/blackdetect/freezedetect).

- `render.mp4` : 1080×1920 (9:16), 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 78,08 s (2342 images), 74,5 Mo. Sonie intégrée −17,2 LUFS, LRA 3,1 LU, crête −4,1 dBFS. Aucun silence (> 0,6 s sous −50 dB), aucune image noire, aucune image figée (> 1,2 s).
- Musique de fond : « Numbers » (musique originale du dépôt, stems de `src/audio/synth-numbers.ts`), discrète sous la voix.
- Planches contact relues (une image toutes les 1,5 s sur tout le film) : carton « RÈGLE N°8 — CHAQUE REGRET DEVIENT UN NUAGE » lisible dès l'image 0, panneau du règlement de la ville, habitants sous leurs nuages et parapluies, le nuage du fils qui grossit, papiers « JE REVIENS », étagères de bocaux datés, bocal « 14 MARS », ouverture de la porte et étreinte. Fidélisation : « Pas abonné ? La ville t'efface. Règle n°9, demain. » prononcé juste avant la question finale, avec l'animation S'ABONNER → ABONNÉ, cloche et J'AIME (≈ 70,5–74 s) et le panneau « RÈGLE N°9 DEMAIN ». Question finale en sous-titre à la fin. Sous-titres un mot à la fois, lisibles, sans faute.
- Défauts mineurs restants : à 21 s (« ÉNORME ») l'image est surtout le dessous sombre du nuage ; à 37,5 s le dos jaune du ciré occupe le premier plan ; l'étirement du nuage (scène 5) se lit moins bien que le reste.
- Miniature `miniature.jpg` : 1080×1920, 0,66 Mo, le fils lève les yeux bouche ouverte, texte « IL PLEUT » / « DES REGRETS » (rendu 3D brut du moteur à 47,1 s + `scripts/miniatures/lot21_nuages.py`).
- Limites : la voix et le mixage n'ont pas été écoutés par un humain ; le film n'a été relu qu'en images fixes.

## Reproduire

```bash
ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix regle-nuages
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-nuages
npx tsx scripts/assembler-videos.ts regle-nuages
npx tsx scripts/sortie-lot21.ts regle-nuages
```

Rien n'est publié par ce dossier (aucune publication simulée).

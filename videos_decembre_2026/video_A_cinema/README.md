# video_A_cinema — Dans ce cinéma, l'écran garde un spectateur à chaque séance

Durée : 74.5 s · 251 mots · 1080×1920 (9:16), 30 i/s, H.264 + AAC · rendu 3D « cinéma » (Remotion + Three.js), voix ElevenLabs (narrateur masculin), musique de fond « Numbers » (composition locale), bruitages synthétisés.
Histoire complète (pas une règle numérotée) ; sa BIO annonce la règle n°9 de la ville. Elle ne touche à aucun compteur.

Fichiers : `render.mp4` (vidéo finale), `script.md`, `scenes.md` (découpage plan par plan), `description.txt`, `publication.txt` (titre + BIO), `prompts_visuels.md`, `sous-titres.srt`, `miniature.jpg`, `src/`, `audio/`.

## Contrôles

Mesurés le 2026-12-11 sur le fichier final (ffprobe, FFmpeg volumedetect/ebur128/silencedetect/blackdetect/freezedetect).

- `render.mp4` : 1080×1920 (9:16), 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 74,45 s (2233 images), 42,5 Mo. Sonie intégrée −17,2 LUFS, LRA 2,5 LU, crête −3,7 dBFS. Aucun silence (> 0,6 s sous −50 dB), aucune image noire, aucune image figée (> 1,2 s).
- Musique de fond : « Numbers » (musique originale du dépôt, stems de `src/audio/synth-numbers.ts`), discrète sous la voix.
- Planches contact relues (une image toutes les 1,5 s sur tout le film, puis 66,2–67,8 s image par image) : titre lisible dès l'image 0, la dame aspirée par le faisceau puis présente dans le western, façade « CINÉMA L'ÉCLIPSE », affiches, registre lisible (« SÉANCE DU 12 MARS — SPECTATEUR CHOISI : L'ENFANT DU RANG F » puis « REMPLACÉ PAR : SON PÈRE »), père vieilli dans le film, « VIS. » affiché à 66,9 s avec le mot prononcé, générique « FIN », question finale en sous-titre à la fin. Sous-titres un mot à la fois, lisibles, sans faute.
- Défauts mineurs restants : le plan « SEPT » (≈ 18 s) est très serré ; un plan à 30 s (« J'AVAIS ») cadre surtout une épaule ; quelques gros plans serrés.
- Miniature `miniature.jpg` : 1080×1920, 0,58 Mo, visage inquiet du fils dans la salle, texte « IL A PRIS » / « MA PLACE » (rendu 3D brut du moteur à 42,0 s + `scripts/miniatures/lot21_cinema.py`).
- Limites : la voix et le mixage n'ont pas été écoutés par un humain ; le film n'a été relu qu'en images fixes.

## Reproduire

```bash
ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix cinema-ecran
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu cinema-ecran
npx tsx scripts/assembler-videos.ts cinema-ecran
npx tsx scripts/sortie-lot21.ts cinema-ecran
```

Rien n'est publié par ce dossier (aucune publication simulée).

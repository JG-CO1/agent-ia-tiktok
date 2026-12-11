# video_C_radar_pieton — LE RADAR PIÉTON : flashé à 14 km/h… en marchant 💀

Durée : 84.8 s · 209 mots · 1080×1920 (9:16), 30 i/s, H.264 + AAC · rendu 3D « cinéma » (Remotion + Three.js), voix ElevenLabs (3 personnages), musique de fond « Numbers » (composition locale, très discrète sous les voix), bruitages synthétisés.
Sketch humoristique n°5 : `histoires/compteur-humour.txt` = 5 ; le compteur de règles n'est pas touché.

Fichiers : `render.mp4` (vidéo finale), `script.md`, `scenes.md` (découpage plan par plan), `description.txt`, `publication.txt` (titre + BIO), `prompts_visuels.md`, `sous-titres.srt`, `miniature.jpg`, `src/`, `audio/`.

## Contrôles

Mesurés le 2026-12-11 sur le fichier final (ffprobe, FFmpeg volumedetect/ebur128/silencedetect/blackdetect/freezedetect).

- `render.mp4` : 1080×1920 (9:16), 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 84,80 s (2544 images), 64,2 Mo. Sonie intégrée −16,5 LUFS, LRA 4,5 LU, crête −3,8 dBFS. Aucune image noire, aucune image figée (> 1,2 s).
- Son : le premier mixage laissait 5 silences totaux de 0,7 à 0,9 s (sous −50 dB) sur les pauses comiques entre répliques. Correction : nappe « Numbers » continue très basse (coupée seulement sur « STOP ! »), piste son rendue seule par le moteur (`RENDER_AUDIO_SEUL`) puis remise sous l'image sans réencodage vidéo. Il reste une pause de 0,68 s (78,6–79,3 s, juste avant « Finalement ») entre −59 et −53 dB : la musique y est encore présente, très bas (creux naturel de la nappe).
- Musique de fond : « Numbers » (musique originale du dépôt, stems de `src/audio/synth-numbers.ts`), très discrète sous les voix ; trois voix (livreur, agent, radar).
- Planches contact relues (une image toutes les 1,5 s sur tout le film) : titre « LE RADAR PIÉTON » dès l'image 0, radar « 14 km/h », compteur « AMENDES » qui monte de 0 à 8, contraventions collées sur le livreur (« EXCÈS DE VITESSE : 14 KM/H », « DÉMARCHE NON HOMOLOGUÉE », « STATIONNEMENT GÊNANT »), ralenti à 2 km/h, pingouin, statue à 0 km/h, craquage, poursuite, retournement (l'agent flashé à 22 km/h, « DÉLATION DE COLLÈGUE », « COLLAGE D'AFFICHE »), chute sur le banc avec la pizza, question finale « ET TOI, TU AURAIS TENU COMBIEN D'AMENDES ? ». Sous-titres un mot à la fois, lisibles, sans faute.
- Défauts mineurs restants : l'accroche (0–1,8 s) montre le livreur et le flash mais pas encore le radar ; à 37,5 s (« PIGEONS ») on voit surtout le dos de l'agent ; à 70,5 s le bras de l'agent cache une partie de son visage.
- Miniature `miniature.jpg` : 1080×1920, 0,80 Mo, le livreur couvert d'amendes hurle, texte « FLASHÉ » / « À PIED ! » (rendu 3D brut du moteur à 47,1 s + `scripts/miniatures/lot21_radar.py`).
- Limites : les voix et le mixage n'ont pas été écoutés par un humain ; le film n'a été relu qu'en images fixes.

## Reproduire

```bash
ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-radar
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-radar
npx tsx scripts/assembler-videos.ts humour-radar
npx tsx scripts/sortie-lot21.ts humour-radar
```

Rien n'est publié par ce dossier (aucune publication simulée).

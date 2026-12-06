# Lot 11 — vidéo longue du dimanche (YouTube 16:9)

| Dossier | Titre | Durée | Format |
|---|---|---|---|
| `VIDEO_LONGUE_DIMANCHE` | 10 règles de la ville qui ont mal tourné (de la moins terrible à la pire) | 9 min 54,7 s | 1920×1080, 30 i/s, H.264 (1,1 Mb/s, 2 passes) + AAC 128 kb/s, 92 Mo |

Contenu du dossier : `video_finale.mp4`, `miniature.jpg` (1280×720), `publication.txt` (titre, BIO, hashtags, « Shorts liés »), `script.txt`, `storyboard.txt`.
Rien n'est publié (publication à la main : le jeton YouTube du dépôt pointe vers une autre chaîne, garde-fou actif).

## Fabrication (100 % locale)
- Les 10 histoires sont reprises des Shorts déjà rendus (`videos/video-NN-*/final.mp4`, voix et sous-titres incrustés) : placées au centre d'un cadre 16:9
  (fond flouté du même plan, panneaux « RÈGLE N° » à gauche et la règle à droite). On retire seulement la question finale de chaque Short ; elle est reprise une seule fois, à la fin.
- Narrateur de liaison (intro, 10 cartes de compte à rebours, outro) : voix locale Piper (`scripts/longue-dimanche/narration.py`), sous-titres mot à mot.
- Cartes animées : Pillow + numpy → FFmpeg (`build.py`) ; assemblage et mixage : `assembler.py` ; miniature : `miniature.py` ; textes : `textes.py`.
- Musique « Numbers » (`src/audio/synth-numbers.ts`) : lit continu, plein sur l'intro, les cartes et l'outro, très discret sous les histoires (qui gardent leur propre partition).
- Ordre (n°10 → n°1) = classement éditorial, aucun chiffre ni statistique inventés.

## Reproduire
```bash
bash scripts/installer-tts-local.sh && npx tsx scripts/gen-sfx-numbers.ts
W=/chemin/de/travail
.venv-piper/bin/python scripts/longue-dimanche/narration.py $W
python3 scripts/longue-dimanche/build.py $W tout
python3 scripts/longue-dimanche/assembler.py $W videos/lot11/VIDEO_LONGUE_DIMANCHE/video_finale.mp4
python3 scripts/longue-dimanche/textes.py $W videos/lot11/VIDEO_LONGUE_DIMANCHE
python3 scripts/longue-dimanche/miniature.py   # voir l'en-tête du script pour le rendu brut
```

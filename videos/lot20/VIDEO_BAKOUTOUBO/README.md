# Lot 20 — VIDEO_BAKOUTOUBO (vidéo extra, hors série : aucun compteur modifié)

Titre (64 car.) : Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi 😂
Dialogues : 230 mots, 8 scènes · 1080×1920, 30 i/s, H.264 + AAC · 100 % local (Remotion, Three.js, FFmpeg) · décors et personnages en blocs 3D originaux · musique de fond « Numbers » (composition locale) très discrète.
- `video_finale.mp4` (88.5 s) : le son original fourni est joué à chaque « Bakoutoubo » (voix de synthèse coupée à ces instants).
- `video_finale_voix_synthese.mp4` (87.2 s) : la voix de synthèse dit « Bakoutoubo ».
- `timecodes-bakoutoubo.txt` : toutes les occurrences, les 8 balises [SON], la commande unique et ses réglages.
SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais ; « BAKOUTOUBO » en JAUNE avec rebond et halo à chaque occurrence, « STOP » en rouge ; centrés à 73 % de la hauteur, les 20 % du bas restent libres pour l'interface. Fichier séparé : sous-titres.srt.

## Contrôles
Mesurés le 2026-12-11 sur les fichiers finaux (ffprobe, FFmpeg volumedetect/ebur128/silencedetect/blackdetect/freezedetect).

- `video_finale.mp4` (son original) : 1080×1920, 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 88,53 s (2656 images), 62,7 Mo. Sonie intégrée −16,4 LUFS, LRA 2,6 LU, crête −2,7 dBFS. Aucun silence (> 0,6 s sous −50 dB), aucune image noire, aucune image figée (> 1,2 s).
- Son original dans le mixage : présent aux 21 occurrences, calé au même décalage (+5 ms) partout, corrélation avec le fichier fourni ≥ 0,99 (écart dû à l'encodage AAC et à la musique très basse dessous), gain 0,84 à chaque fois, niveau −15,8 dB RMS (voix ≈ −18,6 dB RMS par mot) ; fichier source inchangé (sha256 dd5ca451…b255e6). Aucun clic isolé aux raccords : les plus grands sauts d'échantillon aux bords sont dans la plage des sauts voisins de la voix.
- `video_finale_voix_synthese.mp4` : 1080×1920, 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 87,17 s (2615 images), 61,6 Mo. Sonie intégrée −16,4 LUFS, LRA 3,8 LU, crête −2,3 dBFS. Aucun silence, aucune image noire, aucune image figée.
- Planches contact relues (film entier des deux versions et les 21 occurrences de la version son) : 8 décors distincts, héros turquoise et blond toujours différent des Bakoutoubo, sous-titres un mot à la fois sans faute, « BAKOUTOUBO » en jaune à chaque occurrence, « STOP ! » en rouge, question finale affichée à la fin.
- Miniature : 1080×1920, 0,72 Mo, visage du héros qui crie, texte « BAKOUTOUBO » (jaune) et « SAUF MOI ! ».
- Limites : les voix et les raccords n'ont pas été écoutés par un humain ; le film n'a été relu qu'en images fixes.

## Reproduire
Voix : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-bakoutoubo`. Version voix de synthèse : `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-bakoutoubo`, `npx tsx scripts/assembler-videos.ts humour-bakoutoubo`, `npx tsx scripts/sortie-bakoutoubo.ts`. Version son original : `npx tsx scripts/bakoutoubo-vrai-son.ts`. Monde : `video/histoire/blocs/conte/bakoutoubo/` ; mode cinéma : `video/histoire/blocs/cinema.tsx`.
Rien n'est publié par ce dossier (aucune publication simulée).

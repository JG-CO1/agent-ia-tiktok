# Lot 20 — VIDEO_BAKOUTOUBO (vidéo extra, hors série : aucun compteur modifié)

Titre (64 car.) : Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi 😂
Dialogues : 230 mots, 8 scènes · 1080×1920, 30 i/s, H.264 + AAC · 100 % local (Remotion, Three.js, FFmpeg) · décors et personnages en blocs 3D originaux · musique de fond « Numbers » (composition locale) très discrète.
- `video_finale.mp4` (88.5 s) : le son original fourni est joué à chaque « Bakoutoubo » (voix de synthèse coupée à ces instants).
- `timecodes-bakoutoubo.txt` : toutes les occurrences, les 8 balises [SON], la commande unique et ses réglages.
SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais ; « BAKOUTOUBO » en JAUNE avec rebond et halo à chaque occurrence, « STOP » en rouge ; centrés à 73 % de la hauteur, les 20 % du bas restent libres pour l'interface. Fichier séparé : sous-titres.srt.

## Contrôles
(contrôle qualité non encore consigné)

## Reproduire
Voix : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-bakoutoubo`. Version voix de synthèse : `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-bakoutoubo`, `npx tsx scripts/assembler-videos.ts humour-bakoutoubo`, `npx tsx scripts/sortie-bakoutoubo.ts`. Version son original : `npx tsx scripts/bakoutoubo-vrai-son.ts`. Monde : `video/histoire/blocs/conte/bakoutoubo/` ; mode cinéma : `video/histoire/blocs/cinema.tsx`.
Rien n'est publié par ce dossier (aucune publication simulée).

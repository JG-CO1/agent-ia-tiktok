# Lot 17 — vidéo bonus humoristique « Je reviens »

Titre (48 car.) : Dans cette ville, dire JE REVIENS est interdit 😂
Durée : 85.7 s · Dialogue : 202 mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » très discrète (composition locale) · 6 voix ElevenLabs (une par personnage, voix du compte, hauteur et rythme réglés par personnage) · personnages, décors et accessoires 100 % procéduraux (Remotion + Three.js), bruitages synthétisés localement.
Vidéo bonus : elle ne touche ni au compteur de règles (`histoires/compteur-regles.txt`) ni aux vidéos A et B du lot 17. Pas d'animation S'ABONNER (non demandée : le script d'origine est conservé tel quel).
Reproduire : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-je-reviens` (voix par réplique : `scripts/voix-multi.ts`), puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-je-reviens`, `npx tsx scripts/assembler-videos.ts humour-je-reviens`, `npx tsx scripts/sortie-humour.ts`.
Rien n'est publié par ce dossier (aucune publication simulée).

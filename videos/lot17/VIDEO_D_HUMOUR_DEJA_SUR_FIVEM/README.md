# Lot 17 — vidéo bonus humoristique « Déjà sur FiveM »

Titre (48 car.) : Dans cette ville, TOUT existait déjà sur FiveM 💀
Durée : 85.0 s · Dialogue : 203 mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » très discrète (composition locale) · 6 voix ElevenLabs (héros, maire, joueur et 3 habitants, voix du compte, hauteur et rythme réglés par personnage) · personnages, décors et accessoires 100 % procéduraux (Remotion + Three.js), bruitages synthétisés localement.
Vidéo bonus : elle ne touche ni au compteur de règles (`histoires/compteur-regles.txt`) ni aux vidéos A, B et C du lot 17. Le mot « FiveM » n'est que dit et sous-titré : aucun logo, interface ni élément de jeu à l'image. Pas d'animation S'ABONNER (non demandée).
Reproduire : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-deja-sur-fivem` (voix par réplique : `scripts/voix-multi.ts`), puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-deja-sur-fivem`, `npx tsx scripts/assembler-videos.ts humour-deja-sur-fivem`, `npx tsx scripts/sortie-humour-fivem.ts`.
Rien n'est publié par ce dossier (aucune publication simulée).

# Lot 19 — VIDEO_A_BIBLIOTHEQUE

Titre (52 car.) : Dans cette bibliothèque, chaque livre te vole un mot
Durée : 82.5 s · Narration : 254 mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » (composition locale par programmation) · voix off ElevenLabs, personnages, décors et bruitages 100 % procéduraux (Remotion + Three.js, synthèse locale).
Cette vidéo n'est pas une règle numérotée ; sa BIO annonce la règle n°8 de la ville. Elle ne touche à aucun compteur.
SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais (mots forts en couleur), centrés à 73 % de la hauteur (zone 68–78 %) ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous-titres.srt.

## Contrôles
Contrôles faits sur le fichier final (10 déc. 2026) :
- ffprobe : 1080×1920, 30 i/s, H.264 High, AAC LC 48 kHz stéréo, 82,5 s, 57 Mo.
- Image : aucun passage noir détecté (blackdetect 0,3 s) ; 2 planches contact (1 image toutes les 3 s) et 8 images clés relues : titre d'accroche, panneaux « CHUCHOTEZ », « NE COUREZ PAS », « N'OUVREZ RIEN AU HASARD », mots volés (« P'TIT LOUP », « À LA SOUPE, LES PIRATES ! », « COURAGE ») entiers, dernière page manuscrite lisible, visages entiers, question finale affichée.
- Son : piste présente, volume moyen −21,2 dB, crête −3,0 dB, aucun silence de plus de 0,8 s.
- Sous-titres : mot affiché comparé au minutage de la voix sur 7 instants (1,5 – 25,9 – 33,0 – 52,5 – 70,9 – 73,5 – 80,5 s) : concordants.
- Miniature : 1080×1920, 0,79 Mo, textes dans la zone sûre.
Limites connues : la voix (synthèse ElevenLabs) et le mixage n'ont pas été écoutés par un humain ; les répliques de la bibliothécaire et de la mère sont dites par le narrateur (le compte n'a pas de voix française féminine) ; le bord du pupitre traverse le bas de trois plans au lutrin ; le final est très lumineux (le dragon blanc se détache peu).

## Reproduire
`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix bibliotheque-mots`, puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu bibliotheque-mots`, `npx tsx scripts/assembler-videos.ts bibliotheque-mots`, `npx tsx scripts/sortie-lot19.ts bibliotheque-mots`. Récit : `histoires/recits/bibliotheque-mots.json` ; monde : `video/histoire/blocs/conte/` ; régie : `docs/lot19-regie.md`.
Rien n'est publié par ce dossier (aucune publication simulée).

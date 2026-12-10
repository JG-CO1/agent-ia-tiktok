# Lot 19 — VIDEO_B_REGLE7

Titre (66 car.) : Règle n°7 de la ville : ne reprends jamais deux fois la même route
Durée : 71.5 s · Narration : 238 mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » (composition locale par programmation) · voix off ElevenLabs, personnages, décors et bruitages 100 % procéduraux (Remotion + Three.js, synthèse locale).
Règle n°7 de la ville : `histoires/compteur-regles.txt` passé à 7 (la prochaine sera la n°8). La phrase d'appel (« Tu survivras à la règle numéro huit ? Abonne-toi, rendez-vous demain. ») précède la question finale, qui reste la dernière phrase.
SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais (mots forts en couleur), centrés à 73 % de la hauteur (zone 68–78 %) ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous-titres.srt.
ANIMATION D'APPEL (dessinée par programmation, sans logo ni icône de plateforme) : de 1:05.8 à 1:08.8 (3.0 s), calée sur la phrase « Tu survivras à la règle numéro huit ? Abonne-toi, rendez-vous demain. » (10 mots), juste avant la question finale. Un bouton « S'ABONNER » apparaît, un curseur clique, le bouton devient « ABONNÉ », puis un pouce et une cloche s'animent.

## Contrôles
Contrôles faits sur le fichier final (10 déc. 2026) :
- ffprobe : 1080×1920, 30 i/s, H.264 High, AAC LC 48 kHz stéréo, 71,5 s, 57 Mo.
- Image : aucun passage noir détecté (blackdetect 0,3 s) ; 2 planches contact (1 image toutes les 3 s) et 8 images clés relues : titre d'accroche et panneau « RÈGLE N°7 — NE REPRENDS JAMAIS DEUX FOIS LA MÊME ROUTE », flèches, « ÉCOLE », panneaux « HIER » et « TROP TARD », trajets à la craie datés sur le mur, mère lumineuse à côté du narrateur, portique « RÈGLE N°8 — DEMAIN », bouton « S'ABONNER » puis « ABONNÉ » avec la cloche, question finale affichée ; visages entiers.
- Son : piste présente, volume moyen −21,1 dB, crête −4,3 dB, aucun silence de plus de 0,8 s.
- Sous-titres : mot affiché comparé au minutage de la voix sur 8 instants (23,0 – 35,7 – 42,5 – 62,6 – 66,2 – 67,6 – 69,4 – 70,6 s) : concordants ; « ABONNE-TOI » s'affiche au moment où le bouton apparaît (66,2 s).
- Miniature : 1080×1920, 0,79 Mo, textes dans la zone sûre.
Limites connues : la voix (synthèse ElevenLabs) et le mixage n'ont pas été écoutés par un humain ; les répliques du vieux et de la mère sont dites par le narrateur (le compte n'a pas de voix française féminine) ; pendant le panoramique filé vers 35 s les panneaux sont coupés environ 0,2 s ; quelques poteaux passent devant des étiquettes de flèches.

## Reproduire
`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix regle-route`, puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-route`, `npx tsx scripts/assembler-videos.ts regle-route`, `npx tsx scripts/sortie-lot19.ts regle-route`. Récit : `histoires/recits/regle-route.json` ; monde : `video/histoire/blocs/conte/` ; régie : `docs/lot19-regie.md`.
Rien n'est publié par ce dossier (aucune publication simulée).

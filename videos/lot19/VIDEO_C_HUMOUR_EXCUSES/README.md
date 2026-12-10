# Lot 19 — VIDEO_C_HUMOUR_EXCUSES

Titre (62 car.) : Le contrôle technique des excuses : il était juste en retard 💀
Durée : 86.7 s · Dialogues : 201 mots · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » (composition locale par programmation, très discrète sous les voix) · 3 voix ElevenLabs (agent, conducteur, ordinateur), personnages, décors et bruitages 100 % procéduraux (Remotion + Three.js, synthèse locale).
Sketch humoristique n°4 : `histoires/compteur-humour.txt` passé à 4 ; le compteur de règles n'est pas touché.
SOUS-TITRES : incrustés, un mot à la fois, gros, blanc à contour noir épais (mots forts en couleur), centrés à 73 % de la hauteur (zone 68–78 %) ; les 20 % du bas restent libres pour l'interface TikTok / Shorts. Fichier séparé : sous-titres.srt.

## Contrôles
Contrôles faits sur le fichier final (10 déc. 2026) :
- ffprobe : 1080×1920, 30 i/s, H.264 High, AAC LC 48 kHz stéréo, 86,7 s, 36 Mo.
- Image : aucun passage noir détecté (blackdetect 0,3 s) ; 2 planches contact (1 image toutes les 3 s) et 8 images clés relues : enseigne « CONTRÔLE TECHNIQUE DES EXCUSES », compteur « INFRACTIONS : 0 → 8 », tampons lisibles (« EXCUSE PÉRIMÉE DEPUIS HIER », « MENSONGE EN ZONE 30 », « TENTATIVE DE JUSTIFICATION SANS PERMIS »…), cri « MAIS JE SUIS JUSTE EN RETARD ! », écran « INNOCENT ✔ », certificat, « FACTURE — 4 800 € — frais de contrôle des excuses », regard caméra, départ à pied, dernier tampon « FUITE À PIED SANS JUSTIFICATION » sur le dossier de l'agent.
- Son : piste présente, volume moyen −20,4 dB, crête −2,9 dB, aucun silence de plus de 0,8 s ; trois voix distinctes (agent, conducteur, ordinateur), aucune réplique ne se chevauche dans le minutage.
- Sous-titres : mot affiché comparé au minutage des voix sur 7 instants (11,6 – 47,9 – 55,0 – 62,9 – 72,3 – 79,5 – 85,8 s) : concordants.
- Miniature : 1080×1920, 0,70 Mo, texte dans la zone sûre.
Limites connues : les voix (synthèse ElevenLabs), le niveau de la musique sous les voix et le mixage n'ont pas été écoutés par un humain ; le dernier tampon reste 1,2 s à l'écran ; la tête de l'agent est hors champ dans les gros plans du formulaire ; personnages petits sur deux plans larges brefs (vers 61,7 et 68,2 s).

## Reproduire
`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-excuses`, puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-excuses`, `npx tsx scripts/assembler-videos.ts humour-excuses`, `npx tsx scripts/sortie-lot19.ts humour-excuses`. Récit : `histoires/recits/humour-excuses.json` ; monde : `video/histoire/blocs/conte/` ; régie : `docs/lot19-regie.md`.
Rien n'est publié par ce dossier (aucune publication simulée).

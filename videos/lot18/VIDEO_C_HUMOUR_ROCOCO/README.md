# Lot 18 — Short humoristique « Rococo » (inspiré de la trend d'Adkin)

Titre (57 car.) : Il voulait juste être normal… puis il est devenu Rococo 💀
Durée : 84.50 s · 170 mots de dialogue et de voix off · 1080×1920, 30 i/s, H.264 + AAC · musique de fond « Numbers » très discrète (composition locale) · 6 voix ElevenLabs (voix off, héros, ami, policier, policier en pause, livreur ; voix du compte, hauteur et rythme réglés par personnage) · personnages, décors et accessoires 100 % procéduraux (Remotion + Three.js), bruitages synthétisés localement.

## Emplacements pour le son officiel (à ajouter À LA MAIN dans TikTok ou YouTube Shorts)

Cette vidéo ne contient **aucun extrait, aucune imitation et aucune reprise** de la chanson « Rococo » d'Adkin. La vidéo se comprend entièrement sans elle (voix off, dialogues, bruitages). Les 4 fenêtres ci-dessous sont **totalement silencieuses** (ni voix, ni musique de fond, ni bruitage) : la voix off a été calée pour les laisser libres (contrôlé par code sur le minutage réel).

| n | Timecode de MA vidéo | Durée | Repère vocal dans le morceau original | Texte à l'écran | Mouvement visuel |
|---|---|---|---|---|---|
| 1 | 00:12–00:14 | 2 s | « D'humeur rococo » | « IL A CHANGÉ DE PERSONNALITÉ » | zoom rapide, pose de superstar du héros, caméra qui se rapproche |
| 2 | 00:32–00:34 | 2 s | « Vas-y, vas-y, ose » | « RECRUTEMENT DU GROUPE » | les trois recrues rejoignent la formation (le livreur garde son colis) |
| 3 | 00:51–00:53 | 2 s | « Strike a pose » | « LE NOUVEAU BOYS BAND DE LA VILLE » | pose collective synchronisée, caméra basse, zoom arrière |
| 4 | 01:17–01:19 | 2 s | « Strike a pose » | « LE PIRE, C'EST QUE C'ÉTAIT LE LEADER » | gros plan sur le policier, pose spectaculaire, zoom brutal |

**Important** : les timecodes ci-dessus sont ceux de MA vidéo. Les secondes exactes du passage dans le morceau original ne sont PAS indiquées (elles ne sont pas connues ici) : elles doivent être **vérifiées manuellement avec le son officiel**, en s'aidant uniquement du repère vocal court. Chaque fenêtre dure 2 s (limite : 1 à 3 s) ; seuls de très courts fragments sont cités comme repères.

## Contrôles
- Fenêtres sans voix : vérifié sur `minutage.json` (aucune réplique ne chevauche 00:12–00:14, 00:32–00:34, 00:51–00:53, 01:17–01:19).
- Fenêtres mesurées sur le MP4 final (ffmpeg `volumedetect`, 2 s chacune) : −91 dB moyen et max, soit silence numérique, dans les 4 fenêtres ; juste avant chaque fenêtre le son est audible (≈ −20 dB moyen).
- Vidéo : ffprobe 1080×1920, 30 i/s, H.264 High + AAC LC 48 kHz stéréo, 84,50 s ; volume moyen −21 dB, crête −3,5 dB ; aucune image noire (blackdetect 0,3 s) ; planches de contrôle relues (visages entiers, textes d'écran dans les marges, texte final « La police est officiellement d'humeur Rococo. » affiché en entier, coupe brutale sur l'ami « J'aurais dû rester chez moi. »).
- Limites honnêtes : voix de synthèse (ElevenLabs), jamais écoutée par un humain ; prononciations et mixage vérifiés par le code et les niveaux, pas à l'oreille ; plans larges (leçon de danse, formation) avec des personnages petits (≈ 15–25 % de la hauteur) car le format est vertical ; au gros plan du policier (≈ 77–79 s) la tête approche le bord gauche ; vidéo non publiée.
- Miniature : `miniature.jpg` 1080×1920 (image 3D rendue localement + texte « NORMAL ? NON. / ROCOCO !!! ») ; régénération : `scripts/miniatures/lot18_rococo.py`.
- Rendu 100 % local ; aucun logo (ni Roblox, ni de marque) à l'image ; « Lidl » n'est que prononcé ; aucun contenu protégé.
- Rien n'est publié par ce dossier (aucune publication simulée) ; la bio/description/hashtags sont dans `publication.txt`.

## Reproduire
`ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-rococo` (voix par réplique : `scripts/voix-multi.ts`), puis `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-rococo`, `npx tsx scripts/assembler-videos.ts humour-rococo`, `npx tsx scripts/sortie-humour-rococo.ts`. Source du monde : `video/histoire/blocs/conte/rococo/`, régie : `docs/humour-rococo-regie.md`, récit : `histoires/recits/humour-rococo.json`.

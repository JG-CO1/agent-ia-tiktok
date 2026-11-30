# Lot 6 — « Dans cette ville… » (3 shorts, style In This Town)

Chaîne cible : YouTube **histoire-roblox** · TikTok **@tryhowww**. « In This Town » n'est qu'un style/hashtag.
**Rien n'est publié** : le jeton YouTube du dépôt pointe encore vers une autre chaîne (garde-fou actif) et TikTok n'est pas autorisé.

| Dossier | Sujet | Durée | Titre (≤ 100 car.) |
|---|---|---|---|
| `VIDEO_01_ARGENT` | chaque prénom prononcé rapporte de l'argent ; le prénom prend vie et prend la place | 55,7 s | 87 |
| `VIDEO_02_PHONK` | chaque bruit devient du phonk ; le cowbell mène à une porte blanche (hôpital) | 56,1 s | 73 |
| `VIDEO_03_CRAQUEMENTS` | faire craquer ses doigts est interdit ; la statue de la place apprend | 58,2 s | 89 |

Chaque dossier : `video_finale.mp4`, `script.txt` (narration, découpage minuté, twist, question), `storyboard.txt`
(plan par plan : décor | personnages | action | caméra | lumière | effets | son), `publication.txt` (titre + BIO à placer
sous la vidéo : 2 phrases d'accroche, une question, `#Shorts` puis exactement 5 hashtags).

## Vérifications (ffprobe, ffmpeg ebur128/blackdetect/freezedetect, détecteur d'images corrompues, synchro hors ligne)
- 1080×1920, 30 i/s, H.264 + AAC, durées < 60 s, ≈ −15 LUFS, crête ≤ −0,6 dBFS (limiteur sur la piste audio).
- Aucune image figée ; seul noir : la fin voulue de la vidéo 1 (0,37 s). Images suspectes inspectées une à une : fausses alertes (animation rapide) ou trait fin d'une seule image (vidéo 1, image 727).
- Synchro sous-titres/sons ↔ voix : écart médian ≈ 0,01 s, max 0,18 s.
- 100 % local : voix Piper (siwis, minutage exact), décors/personnages en blocs 3D (Remotion + Three.js), musique et bruitages synthétisés (`src/audio/synth-*.ts`). Aucun logo ni asset Roblox, aucun générateur externe.

## Réserves connues (honnêtes)
- Les sons n'ont pas été écoutés par un humain : niveaux contrôlés par analyse, calage par le code.
- Vidéo 1 : Léo translucide un peu délavé, sourire de l'homme-lettres fixe, quelques pièces au premier plan masquent brièvement le sujet.
- Vidéo 2 : plan du médecin court (1 s) ; pas de grain/aberration chromatique.
- Vidéo 3 : mains en blocs grossières ; plan du plafond sombre, animé par la fissure.

## Reproduire
`npx tsx scripts/histoire.ts voix <id>` → `RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts rendu <id>` (un seul rendu à la fois)
→ `npx tsx scripts/assembler-videos.ts <id>` → `npx tsx scripts/sortie-lot6.ts <id>` avec `<id>` ∈ `prenom-vivant`, `bruits-phonk`, `statue-craque`.

# Lot 23 — samedi 12 décembre 2026 : 3 Shorts (YouTube Shorts + TikTok)

Vidéos verticales 1080×1920 (9:16), 30 i/s, H.264 + AAC, 60 à 90 s, fabriquées 100 % en local (Remotion + Three.js en mode « cinéma », FFmpeg ; voix ElevenLabs ; musique de fond « Numbers » composée localement ; bruitages synthétisés). Aucun générateur vidéo externe, aucun logo ni élément Roblox / FiveM / GTA. Rien n'est publié par ce dossier.

## Structure

```
videos/lot23/
├── README.md
├── VIDEO_A_PLAGE.mp4
├── VIDEO_B_REGLE_9.mp4
├── VIDEO_C_COMMISSARIAT.mp4
├── A_PLAGE/ · B_REGLE_9/ · C_COMMISSARIAT/
│   ├── script.txt             (texte intégral + scène par scène minuté)
│   ├── titre_description.txt  (titre ≤ 100 caractères + description courte + question)
│   ├── hashtags.txt           (exactement 5 hashtags)
│   ├── decoupage.md           (découpage scène par scène + annexe plan par plan)
│   ├── publication.txt        (titre + BIO prête à coller)
│   ├── miniature.jpg          (1080×1920, < 2 Mo)
│   ├── sous-titres.srt
│   └── src/                   (récit, minutage réel, sous-titres, SOURCES.md)
```

## Vidéo A — Dans ma ville, il est interdit de tourner le dos à la mer… alors je me suis retourné

- Fichier : `VIDEO_A_PLAGE.mp4` · pas encore rendue · 259 mots · récit `histoires/recits/plage-dos-mer.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu plage-dos-mer
npx tsx scripts/assembler-videos.ts plage-dos-mer
npx tsx scripts/sortie-lot23.ts plage-dos-mer
```

(contrôle qualité non encore consigné)

## Vidéo B — Règle n°9 de la ville : chaque mensonge fait pousser une fleur sur ta tête

- Fichier : `VIDEO_B_REGLE_9.mp4` · pas encore rendue · 261 mots · récit `histoires/recits/regle-fleurs.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-fleurs
npx tsx scripts/assembler-videos.ts regle-fleurs
npx tsx scripts/sortie-lot23.ts regle-fleurs
```

(contrôle qualité non encore consigné)

## Vidéo C — LE COMMISSARIAT DES TICKETS : même pour un braquage, il faut prendre un ticket 🎟️💀

- Fichier : `VIDEO_C_COMMISSARIAT.mp4` · durée 77.31 s · 48.7 Mo · 200 mots · récit `histoires/recits/humour-commissariat.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-commissariat
npx tsx scripts/assembler-videos.ts humour-commissariat
npx tsx scripts/sortie-lot23.ts humour-commissariat
```

### Contrôle qualité réel (vidéo C — commissariat)

Contrôles faits sur le MP4 livré, avec FFmpeg et ffprobe et à l'œil sur des planches contact.

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC 48 kHz stéréo, 48,7 Mo |
| Durée | 77,31 s (2 319 images) : dans 60–90 s |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −16,7 LUFS intégrés, LRA 4,8 LU, crête −4,1 dBFS |
| Accroche 0–3 s | course, porte claquée, papiers qui volent, titre et « BRAQUAGE » en sous-titre |
| Sous-titres | gros, lisibles, 2 lignes max, mots-clés en jaune, calés mot à mot sur la vraie voix (vérifié à 14–17 s : « BONJOUR », « EXCUSEZ-MOI », « BRAQUAGE ») |
| Personnages | inspecteur, agente, braqueur, papy et machine identiques d'un plan à l'autre (planche de 21 images) |
| Gag récurrent | 7 tickets lisibles en gros plan, compteur « TICKETS » de 1 à 37 |
| Fin | question finale « Et toi, tu aurais tenu combien de tickets ? » à l'écran et dans la voix |

**Problèmes trouvés et corrigés après le premier rendu :**
1. **Musique « Numbers » presque inaudible.**
   - Les pauses comiques tombaient à −63 dB : 6 trous de silence de 0,4 à 0,7 s.
   - Correctif : le coussin continu a été remonté dans `sons.ts`, puis seule la piste son a été rendue à nouveau (`RENDER_AUDIO_SEUL`).
   - Les pauses sont maintenant vers −40 dB, la musique reste environ 20 dB sous les voix, et il n'y a plus aucun silence.
2. **Plan s2p1 (« Bonjour, excusez-moi »).**
   - La caméra visait un point fixe, et le braqueur sortait du cadre : il ne restait qu'un mur vide pendant environ 0,7 s.
   - Correctif : la caméra suit maintenant le braqueur.
   - Les images 425 à 490 ont été rendues à nouveau (`RENDER_RANGE`), recollées, puis vérifiées image par image autour des deux raccords.

**Défauts mineurs restants (assumés) :**
- Les contrechamps vus depuis la cabine du guichet sont serrés.
- En s1p3, l'inspecteur traverse le champ (gag gardé).

## Compteurs

- `histoires/compteur-regles.txt` = 9 (B est la règle n°9 ; la prochaine sera la n°10).
- `histoires/compteur-humour.txt` = 6 (C est le sketch n°6).

## Reproduire depuis zéro

Voix (à refaire seulement si le texte change) : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix <id>`. Un seul rendu à la fois (concurrence 1, sous `flock`). Miniatures : `python3 scripts/miniatures/lot23.py`. Régie (direction artistique et chronologies) : `docs/lot23-regie.md`.

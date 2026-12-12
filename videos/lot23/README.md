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

- Fichier : `VIDEO_A_PLAGE.mp4` · durée 73.24 s · 38.6 Mo · 259 mots · récit `histoires/recits/plage-dos-mer.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu plage-dos-mer
npx tsx scripts/assembler-videos.ts plage-dos-mer
npx tsx scripts/sortie-lot23.ts plage-dos-mer
```

### Contrôle qualité réel (vidéo A — plage)

Contrôles faits sur le MP4 livré, avec FFmpeg et ffprobe et à l'œil sur des planches contact.

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC 48 kHz stéréo |
| Durée | 73,24 s : dans 60–90 s |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | un seul, 41,81–42,13 s (0,32 s), voulu (voir plus bas) |
| Sonie (EBU R128) | −17,2 LUFS intégrés, LRA 4,6 LU, crête −3,4 dBFS |
| Accroche 0–3 s | « INTERDIT DE TOURNER LE DOS À LA MER » en sous-titre dès 0,4 s, panneau sur la plage |
| Décors demandés | mer, vagues, sable, cabines de plage, rochers, promenade, coucher de soleil (planche de 24 images) |
| Sous-titres | gros, lisibles, 2 lignes max, mots-clés en jaune et rouge, calés mot à mot sur la vraie voix |
| Personnages | narratrice, mère, père âgé à la lampe : identiques d'un plan à l'autre |
| Fin | question finale « Et toi, pour qui tu te retournerais ? » à l'écran (73,1 s) et dans la voix |

**Problème trouvé et corrigé après le premier rendu :**
1. **Plan s3p3 (« Elle a pris le bateau », 18,3–18,7 s).**
   - Une vague éclairée par l'éclair passait devant l'objectif, placé à 2,6 m : l'image devenait presque blanche et cachait le bateau.
   - Correctif : la caméra monte à 6,2 m et regarde vers le bas.
   - Les images 545 à 590 ont été rendues à nouveau (`RENDER_RANGE`), recollées, puis vérifiées autour des deux raccords.

**Silence voulu :** à 41,8 s, juste après « derrière nous. », les vagues se figent et la musique est coupée net. Il reste 0,32 s de silence avant « La dune. ». C'est un effet de tension, pas un trou.

**Défauts mineurs restants (assumés) :**
- Contre-jour fort sur la mère (19,8–21 s).
- Plan du reflet dans la flaque (26,4–28,9 s) : vu à l'envers, assez abstrait, avec la chaussure de la narratrice en haut.
- Plan de foule (36,4 s) chargé.

## Vidéo B — Règle n°9 de la ville : chaque mensonge fait pousser une fleur sur ta tête

- Fichier : `VIDEO_B_REGLE_9.mp4` · durée 76.33 s · 84.1 Mo · 261 mots · récit `histoires/recits/regle-fleurs.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-fleurs
npx tsx scripts/assembler-videos.ts regle-fleurs
npx tsx scripts/sortie-lot23.ts regle-fleurs
```

### Contrôle qualité réel (vidéo B — règle n°9)

Contrôles faits sur le MP4 livré, avec FFmpeg et ffprobe et à l'œil sur des planches contact.

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC 48 kHz stéréo, 84,1 Mo |
| Durée | 76,33 s : dans 60–90 s |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun (après correction, voir plus bas) |
| Sonie (EBU R128) | −17,4 LUFS intégrés, LRA 3,7 LU, crête −4,4 dBFS |
| Accroche 0–3 s | titre « RÈGLE N°9 — CHAQUE MENSONGE FAIT POUSSER UNE FLEUR » dès 0,3 s, fleur qui éclot sur la tête du monsieur à 3 s |
| Sous-titres | gros, lisibles, mot à mot, mots-clés en jaune et rouge (« ARRACHE », « JARDIN », « CISEAUX », « VASE »), calés sur la vraie voix |
| Personnages | narrateur, mère (chapeau de paille puis jardin de fleurs-étiquettes), habitants : identiques d'un plan à l'autre (planches de 40 images) |
| Scène des ciseaux (52–56 s) | trois fleurs coupées, une par « clac », sur « Une fleur. Deux. Trois. » ; clics des ciseaux dans le son |
| Appel à s'abonner | « Abonne-toi, sinon la ville t'oubliera. Règle n°10, demain. » à 68,6 s, animation S'ABONNER → ABONNÉ → cloche → J'AIME, panneau « RÈGLE N°10 DEMAIN » |
| Fin | question finale « Et toi, combien de fleurs pousseraient sur ta tête ? » dans la voix (dernière phrase) et à l'écran jusqu'à la fin |

**Problème trouvé et corrigé après le premier rendu :**
1. **Musique « Numbers » qui disparaissait entre deux phrases.**
   - 4 trous de silence d'environ 0,3 s (18,8 s, 43,6 s, 55,0 s, 59,9 s), mesurés à −56 à −69 dB.
   - Correctif : un coussin musical continu, à niveau propre, a été ajouté dans `fleurs/sons.ts`. Il est majeur au jour, mineur de l'école à la nuit, puis majeur pour le vase, avec des fondus croisés.
   - Seule la piste son a été rendue à nouveau (`RENDER_AUDIO_SEUL`), puis remontée sur l'image sans réencodage.
   - Les pauses sont maintenant entre −41 et −44 dB, environ 20 dB sous la voix, et il n'y a plus aucun silence.

**Défauts mineurs restants (assumés) :**
- Pendant les « clacs », les ciseaux ne se voient qu'en partie (une pointe sombre) ; on les voit nettement en gros plan à 50 s.
- La question finale à l'écran est écrite plus petit que les sous-titres. C'est le carton de fin habituel.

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

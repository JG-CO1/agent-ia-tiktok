# Lot 26 — lundi 14 décembre 2026 : 3 Shorts (YouTube Shorts + TikTok)

Vidéos verticales 1080×1920 (9:16), 30 i/s, H.264 + AAC, 60 à 90 s, fabriquées 100 % en local (Remotion + Three.js en mode « cinéma », FFmpeg ; voix ElevenLabs ; musique de fond « Numbers » composée localement ; bruitages synthétisés). Cadrage dézoomé : plans larges et moyens, personnages en pied, gros plans réservés aux gags et aux émotions clés. Aucun générateur vidéo externe, aucun logo ni élément Roblox / FiveM / GTA. Rien n'est publié par ce dossier.

## Structure

```
videos/lot26/
├── README.md
├── video_A_cimetiere.mp4
├── video_B_regle_11.mp4
├── video_C_permis_de_parler.mp4
├── A_CIMETIERE/ · B_REGLE_11/ · C_PERMIS_DE_PARLER/
│   ├── script.txt             (texte intégral + scène par scène minuté)
│   ├── titre_description.txt  (titre ≤ 100 caractères + description courte + question)
│   ├── hashtags.txt           (exactement 5 hashtags)
│   ├── decoupage.md           (découpage scène par scène + annexe plan par plan)
│   ├── publication.txt        (titre + BIO prête à coller)
│   ├── miniature.jpg          (1080×1920, < 2 Mo)
│   ├── sous-titres.srt
│   └── src/                   (récit, minutage réel, sous-titres, SOURCES.md)
```

## Vidéo A — Dans ce cimetière, les morts peuvent refuser leur enterrement… ma mère a refusé le sien

- Fichier : `video_A_cimetiere.mp4` · durée 76.91 s · 49.4 Mo · 239 mots · récit `histoires/recits/cimetiere-cloches.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu cimetiere-cloches
npx tsx scripts/assembler-videos.ts cimetiere-cloches
npx tsx scripts/sortie-lot26.ts cimetiere-cloches
```

### Contrôle qualité réel (vidéo A, « Dans ce cimetière, les morts peuvent refuser leur enterrement… ma mère a refusé le sien »)

Contrôles faits sur le MP4 livré :
- FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,6 s sur toute la durée) ;
- planche serrée autour du seul plan douteux (24,6–37 s) ;
- avant le rendu complet, sur les planches des 39 plans (agent du monde, puis relecture).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 49,4 Mo |
| Durée | 76,9 s (dans 60–90 s), 239 mots, voix ElevenLabs d'homme jamais accélérée |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −16,9 LUFS intégrés, LRA 3,0 LU, crête −3,4 dBFS |
| Accroche 0–1 s | Portail du cimetière et panneau « ICI, LES MORTS PEUVENT REFUSER » lisible ; la règle est dite dans la première phrase. |
| Sous-titres | 1 mot à la fois, blanc à contour noir épais, centrés en bas, calés sur la vraie voix ; mots-clés en jaune (CIMETIÈRE, CLOCHE, MÈRE, TERRE) ou en rouge (JAMAIS). Lisibles sur toutes les images de la planche, y compris la nuit. |
| Histoire lisible à l'image | cloches qui sonnent avec leur onde dorée, enterrement (assemblée, cercueil, photo de la mère), terre qui remonte et fleurs recrachées, nuit à la lampe torche, tombe minuscule « 12 MARS », fossoyeur à la lanterne, aube et plan de grue final. |
| Fin | La question « Et toi, tu aurais voulu savoir ? » est dite et affichée en dernier. |
| Rythme | 39 plans pour 76,9 s : un nouveau plan toutes les 2 s en moyenne (0,7 à 4 s) |
| Son | Musique « Numbers » discrète sous la voix ; 16 bruitages originaux (cloches, vent, grillons, chouette, pelle, terre, gravier, porte). Pas de saturation. |

**Cadrage dézoomé.** Plans larges ou moyens, personnages en pied dans la grande majorité des plans ; 2 gros plans (la pierre « 12 MARS », le visage sur « frère ») et un insert sur une cloche.

**Défauts restants (mineurs, non bloquants)**
- 25,6–27,3 s (« Elle recrache les fleurs ») : contre-plongée voulue sur les fleurs projetées vers le ciel ; le ciel occupe une grande partie de l'image et un arbre est coupé au bord droit.
- Quelques plans de nuit en amorce de dos (le narrateur de dos au premier plan) et un plan où le fossoyeur est coupé au bord gauche (≈ 64,5 s).
- Écoute : le mixage n'a pas pu être écouté au casque dans cet environnement ; il est vérifié par mesures (sonie, crêtes, absence de silence) et par la liste des sons calés sur les mots.

## Vidéo B — Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb… les gens heureux s'envolent

- Fichier : `video_B_regle_11.mp4` · durée 70.27 s · 70.9 Mo · 227 mots · récit `histoires/recits/regle-plomb.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-plomb
npx tsx scripts/assembler-videos.ts regle-plomb
npx tsx scripts/sortie-lot26.ts regle-plomb
```

### Contrôle qualité réel (vidéo B, « Règle n°11 de la ville : interdit d'enlever ses chaussures de plomb… les gens heureux s'envolent »)

Contrôles faits sur le MP4 livré :
- FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,3 s sur toute la durée) ;
- avant le rendu complet, sur les planches des 33 plans (agent du monde, versions v5 à v8, puis relecture).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 70,9 Mo |
| Durée | 70,3 s (dans 60–90 s), 227 mots, voix ElevenLabs d'homme jamais accélérée |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −16,6 LUFS intégrés, LRA 2,3 LU, crête −4,1 dBFS |
| Accroche 0–1 s | Titre « RÈGLE N°11 — INTERDIT D'ENLEVER SES CHAUSSURES DE PLOMB » sur la place ; un enfant qui rit décolle et sa mère le rattrape. |
| Sous-titres | 1 mot à la fois, blanc à contour noir épais, centrés en bas, calés sur la vraie voix ; mots-clés en jaune (FONTE, CHAUSSURES). Lisibles sur toutes les images de la planche, de jour comme de nuit. |
| Histoire lisible à l'image | panneau de la règle, chaussures grises, envols dorés (enfants, voisin sur un toit), sabots de fonte de la mère, fête au crépuscule où tout le monde flotte sauf elle, le narrateur qui s'envole au-dessus des toits, la mère qui délace ses sabots et monte plus vite que tout le monde, l'étreinte dans le ciel, la ville qui lève la tête. |
| Fidélisation | « Tu survivras à la règle n°12 ? Abonne-toi, rendez-vous demain. » juste avant la question finale, avec l'animation S'ABONNER et le panneau « RÈGLE N°12 — DEMAIN » lisible. |
| Fin | La question « Et toi, tu enlèverais tes chaussures ? » est dite et affichée en dernier. |
| Rythme | 33 plans pour 70,3 s : un nouveau plan toutes les 2,1 s en moyenne (1,1 à 4,2 s) |
| Son | Musique « Numbers » discrète sous la voix ; 15 bruitages originaux (pas lourds, sabots de fonte, rires, envols, scintillement, cloche, accordéon, foule, oiseaux, vent). Pas de saturation. |

**Cadrage dézoomé.** Place, rue et toits visibles sur la grande majorité des plans ; personnages en pied ou en plan moyen ; 2 gros plans (les semelles, le sourire de la mère).

**Défauts restants (mineurs, non bloquants)**
- ≈ 45 s : quand la mère se penche pour délacer ses sabots, son chignon remplit un moment le haut de l'image.
- ≈ 52 s et ≈ 57 s : l'étreinte dans le ciel est filmée de près ; on voit surtout les dos et les têtes, les visages un instant seulement.
- Écoute : le mixage n'a pas pu être écouté au casque dans cet environnement ; il est vérifié par mesures (sonie, crêtes, absence de silence) et par la liste des sons calés sur les mots.

## Vidéo C — Il faut un PERMIS POUR PARLER dans cette ville… 150 € pour un « bonjour » 💀

- Fichier : `video_C_permis_de_parler.mp4` · durée 76.78 s · 52.6 Mo · 207 mots · récit `histoires/recits/humour-permis-parler.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-permis-parler
npx tsx scripts/assembler-videos.ts humour-permis-parler
npx tsx scripts/sortie-lot26.ts humour-permis-parler
```

### Contrôle qualité réel (vidéo C, « Il faut un PERMIS POUR PARLER dans cette ville… 150 € pour un « bonjour » 💀 »)

Contrôles faits sur le MP4 livré :
- FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,6 s sur toute la durée) ;
- planche serrée du compteur d'amendes (27, 59, 78 s) après sa correction ;
- avant le rendu complet, sur les planches des plans (agent du monde, puis relecture).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 52,6 Mo |
| Durée | 76,8 s (dans 60–90 s), 207 mots, 28 répliques ElevenLabs à plusieurs voix (policier, passant, mamie, boulanger, enfant, collègue), jamais accélérées |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −16,3 LUFS intégrés, LRA 4,9 LU, crête −3,5 dBFS |
| Accroche 0–1 s | « IL FAUT UN PERMIS / POUR PARLER DANS CETTE VILLE » à l'écran, panneau « PERMIS DE PARLER OBLIGATOIRE », l'agent planté sur le trottoir. |
| Gag récurrent | « Vous avez le permis pour dire ça ? » suivi d'une amende disproportionnée et visible (papier jaune collé : 150 €, 300 € « QUESTION NON HOMOLOGUÉE », boulanger, éternuement, pigeon, mime, café du collègue) ; compteur « TOTAL € » de 150 à 12 650 en haut à droite : un gag toutes les 5 à 10 s. |
| Retournement | Il promet de rester calme, rechute (pigeon, mime) ; l'enfant lui demande s'il a le permis → il craque ; le collègue annonce que le permis est supprimé (document officiel) ; il se prend 50 € (compteur « LUI 50 € ») ; « MAIS QUI M'A DONNÉ CE CARNET ?! » → « Vous-même. Vous avez créé la loi hier. » avec l'affiche « LOI DU PERMIS DE PARLER — PROPOSÉE PAR : LUI-MÊME — HIER » ; il s'évanouit. |
| Personnages secondaires | passant, mamie, boulanger, mime, enfant, collègue (6). |
| Sous-titres | Par groupes de mots, blanc ou jaune à contour noir épais, mots-clés en rouge (INTERDIT, CALME…), centrés en bas, calés sur les vraies voix ; lisibles sur toutes les images de la planche. |
| Fin | La question « Et toi, ta première contravention, ce serait pour quelle phrase ? » est dite (par l'enfant) et affichée en dernier, sur le plan d'ensemble de la rue couverte de contraventions. |
| Rythme | 48 plans pour 76,8 s : un nouveau plan toutes les 1,6 s en moyenne (0,8 à 3,2 s) |
| Son | Musique « Numbers » très discrète sous les voix ; 21 bruitages originaux (sifflet, stylo, carnet, tampon, caisse, gong, boing, chute, tempête de papiers, pas, ailes). Pas de saturation. |

**Défaut corrigé avant le rendu.** Le compteur d'amendes coupait le montant en deux (« 1 » dans l'en-tête rouge, « 750 € » en dessous) : en-tête explicite « TOTAL € » et montant entier, vérifié sur planche.

**Défauts restants (mineurs, non bloquants)**
- ≈ 56,7 s : une voiture passe en gros au premier plan pendant la course de l'agent.
- Quelques plans où un lampadaire frôle un personnage au bord de l'image.
- Écoute : le mixage n'a pas pu être écouté au casque dans cet environnement ; il est vérifié par mesures (sonie, crêtes, absence de silence) et par la liste des sons et des répliques calés sur les mots.

## Compteurs

- `histoires/compteur-regles.txt` = 11 (B est la règle n°11 ; la prochaine sera la n°12).
- `histoires/compteur-humour.txt` = 6, non modifié (la consigne du lot ne demandait pas de le changer).

## Reproduire depuis zéro

Voix (à refaire seulement si le texte change) : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix <id>`. Un seul rendu à la fois (concurrence 1, sous `flock`). Les voix ne sont jamais accélérées après coup (`acceleration: 1`). Miniatures : `python3 scripts/miniatures/lot26.py`. Régie (direction artistique, règle de cadrage dézoomé et chronologies) : `docs/lot26-regie.md`.

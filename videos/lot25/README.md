# Lot 25 — dimanche 13 décembre 2026 : 3 Shorts (YouTube Shorts + TikTok)

Vidéos verticales 1080×1920 (9:16), 30 i/s, H.264 + AAC, 60 à 90 s, fabriquées 100 % en local (Remotion + Three.js en mode « cinéma », FFmpeg ; voix ElevenLabs ; musique de fond « Numbers » composée localement ; bruitages synthétisés). Cadrage dézoomé : plans larges et moyens, personnages en pied, gros plans réservés aux gags et aux émotions clés. Aucun générateur vidéo externe, aucun logo ni élément Roblox / FiveM / GTA. Rien n'est publié par ce dossier.

## Structure

```
videos/lot25/
├── README.md
├── VIDEO_A_AEROPORT.mp4
├── VIDEO_B_REGLE_10.mp4
├── VIDEO_C_AUTO_ECOLE.mp4
├── A_AEROPORT/ · B_REGLE_10/ · C_AUTO_ECOLE/
│   ├── script.txt             (texte intégral + scène par scène minuté)
│   ├── titre_description.txt  (titre ≤ 100 caractères + description courte + question)
│   ├── hashtags.txt           (exactement 5 hashtags)
│   ├── decoupage.md           (découpage scène par scène + annexe plan par plan)
│   ├── publication.txt        (titre + BIO prête à coller)
│   ├── miniature.jpg          (1080×1920, < 2 Mo)
│   ├── sous-titres.srt
│   └── src/                   (récit, minutage réel, sous-titres, SOURCES.md)
```

## Vidéo A — Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom… j'ai répondu

- Fichier : `VIDEO_A_AEROPORT.mp4` · durée 80.68 s · 42.9 Mo · 254 mots · récit `histoires/recits/aeroport-annonce.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu aeroport-annonce
npx tsx scripts/assembler-videos.ts aeroport-annonce
npx tsx scripts/sortie-lot25.ts aeroport-annonce
```

### Contrôle qualité réel (vidéo A, « Dans cet aéroport, ne réponds jamais à une annonce qui prononce ton prénom »)

Contrôles faits sur le MP4 livré :
- FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,9 s sur toute la durée) ;
- planches serrées autour des défauts trouvés ;
- avant le rendu complet, sur les planches des 37 plans (planches v3, v4 et v5).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 42,9 Mo |
| Durée | 80,7 s (dans 60–90 s), 254 mots, voix jamais accélérée |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −17,2 LUFS intégrés, LRA 3,1 LU, crête −3,9 dBFS |
| Accroche 0–1 s | Hall de nuit, Léo et son manteau bleu sous le panneau « NE RÉPONDEZ JAMAIS À UNE ANNONCE QUI PRONONCE VOTRE PRÉNOM ». La première phrase est dite dès la première seconde. |
| Annonces | Elles sont rapportées par le narrateur (aucune voix féminine artificielle). Elles s'affichent sur les écrans : « PASSAGER LÉO / PRÉSENTEZ-VOUS PORTE 7 », puis « PORTE 7 / 13/12/2002 ». Carillons et grésillements des haut-parleurs. |
| Sous-titres | 1 mot à la fois, blanc à contour noir, à environ 70 % de la hauteur, calés mot à mot sur la vraie voix. Mots clés en jaune (PRÉNOM, SEPT, MANTEAU, MAMAN) ou en rouge (JAMAIS, RÉPONDS, DISPARU). Lisibles sur toutes les images de la planche. |
| Fin | Le message « Maman : L'homme au manteau bleu avait tes yeux, tu sais. » est lisible à l'écran (≈ 69,4–73,1 s). Puis le décollage, et la question finale « Et toi, tu aurais répondu ? », dite et affichée. |
| Rythme | 37 plans pour 80,7 s : un nouveau plan toutes les 2,2 s en moyenne |
| Son | La musique « Numbers » reste discrète sous la voix. 13 sons : carillons, grésillements, arrêt net, extinction rangée par rangée, retour des lumières, vibration du téléphone, décollage. |

**Cadrage dézoomé, vérifié sur la planche contact**
- Le terminal se lit sur la grande majorité des plans : comptoirs d'enregistrement, tableau des départs, portique, salle d'embarquement porte 7 avec les avions derrière les baies, cabine des annonces.
- Léo est filmé en pied ou en plan moyen.
- 4 gros plans sur 37, soit environ 1 sur 9, réservés aux moments clés :
  - la reconnaissance de la voix ;
  - l'enfant sous les sièges ;
  - le petit avion en plastique ;
  - le message de Maman.

**Défauts trouvés et corrigés**
1. **Passant qui traversait l'image (vidéo complète, ≈ 68,1–68,5 s).** Au début du plan s9p3 (« Mon téléphone vibre »), un passant en violet passait devant la caméra, restée à hauteur d'homme. L'image était entièrement violette pendant environ 12 images. La caméra a été montée (3,6 au lieu de 1,7) et rapprochée. Le plan a été rendu à nouveau seul (images 2040 à 2079), puis raccordé à l'image près sans toucher au son, et contrôlé image par image.
2. **Défauts vus sur les planches avant le rendu complet** (corrigés par l'agent du monde) :
   - pieds sous les sous-titres ;
   - bandeau et reflets sur le tableau ;
   - agent de sûreté qui bouchait un plan ;
   - rambarde qui cachait Léo ;
   - caméra placée à l'intérieur d'un pilier ;
   - plans trop sombres ;
   - feux d'avions trop forts.

**Défauts mineurs restants (assumés)**
- s2p1 : aucun avion n'est visible par les baies.
- s7p4 : la tête de l'enfant est coupée en haut (gros plan).
- s8p4 : la mère n'est pas visible derrière la vitre. Elle apparaît au plan suivant.
- Le retour des lumières (≈ 67 s) se lit comme un passage du noir au plein jour, sans vague nette.
- s10p3 : le décollage est petit dans le cadre.

## Vidéo B — Règle n°10 de la ville : après le coucher du soleil, ne prononce jamais le prénom de ta mère

- Fichier : `VIDEO_B_REGLE_10.mp4` · durée 85.08 s · 57.2 Mo · 256 mots · récit `histoires/recits/regle-prenom-mere.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu regle-prenom-mere
npx tsx scripts/assembler-videos.ts regle-prenom-mere
npx tsx scripts/sortie-lot25.ts regle-prenom-mere
```

### Contrôle qualité réel (vidéo B, « Règle n°10 de la ville »)

J'ai contrôlé le MP4 livré de trois façons :
- avec FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,9 s, sur toute la durée) ;
- avant le rendu complet, sur les planches des 37 plans (3 images par plan, plus deux planches de reprise pour les 6 plans recadrés).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 57,2 Mo |
| Durée | 85,1 s (dans la plage 60–90 s), 256 mots, voix jamais accélérée |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect`, d = 0,1) | aucune |
| Images figées (`freezedetect`, d = 1,5) | aucune |
| Silences (`silencedetect`, −45 dB, 0,3 s) | aucun |
| Sonie (EBU R128) | −16,8 LUFS intégrés, LRA 3,4 LU, crête −3,0 dBFS |
| Accroche 0–3 s | Le texte « RÈGLE N°10 / APRÈS LE COUCHER DU SOLEIL, NE PRONONCE JAMAIS LE PRÉNOM DE TA MÈRE » s'affiche sur la ville au coucher du soleil. Le panneau « RÈGLEMENT DE LA VILLE · RÈGLE N°10 » apparaît ensuite sur le quai. |
| Sous-titres | 1 mot à la fois, blanc à contour noir, à environ 70 % de la hauteur, calés mot à mot sur la vraie voix. Les mots clés sont en jaune (MÈRE, PRÉNOM, ROSE, SACHA, CHOISI), et DISPARU est en rouge. Ils restent lisibles sur toutes les images de la planche. |
| Fidélisation | La phrase « Deviens habitant de la ville : abonne-toi. Règle n°11, demain. » est dite juste avant la question finale. Les boutons S'ABONNER → ABONNÉ, la cloche et J'AIME s'animent (≈ 76,8–81,5 s). Le panneau « RÈGLE N°11 / DEMAIN » est lisible dans la rue. |
| Fin | La question finale « Et toi, tu aurais prononcé son prénom ? » est la dernière phrase. Elle est dite sur un plan large de la ville de nuit. |
| Rythme | 37 plans pour 85,1 s, soit un nouveau plan toutes les 2,3 s en moyenne |
| Son | La musique « Numbers » reste discrète sous la voix. 20 sons sont calés sur les événements : cloche du couchant, lampadaires, tapotements sur le cœur, tiroirs, cascade des fenêtres, porte et berceau du souvenir. |

**Cadrage dézoomé, vérifié sur la planche contact**
- La ville se lit sur la grande majorité des plans : la rue en pente et son beffroi, le quai et son panneau, le café et sa guirlande, le pont, la maison et la bibliothèque.
- Les personnages sont en pied ou en plan moyen.
- Il y a 4 gros plans sur 37, soit environ 1 sur 9, tous réservés aux moments clés :
  - Sacha sur « Rose » ;
  - les yeux brillants de Rose ;
  - l'insert de la carte « SACHA » ;
  - les larmes de Sacha.

**Défauts trouvés et corrigés avant le rendu complet**
1. **Le panneau « RÈGLE N°10 », un banc et les poteaux de la guirlande bouchaient des plans.** Le panneau a été déplacé sur le quai, le banc retiré et les poteaux déplacés.
2. **Les caméras étaient trop proches.** Elles ont été reculées.
3. **Les personnages flottaient dans la maison.** Leurs trajets suivaient la pente de la ville : les pieds sont maintenant posés au sol.
4. **La pièce était trop petite pour filmer en pied.** Elle a été agrandie.
5. **Sur le pont, la rambarde et les lanternes masquaient les personnages.** La rambarde a été abaissée, les lanternes déplacées et les caméras montées.
6. **La lumière de la porte saturait l'image en S5 et S7.** Elle a été baissée.

**Défauts mineurs restants (assumés)**
- Sur les plans du pont, la moitié basse de l'image est le flanc sombre du pont.
- s2p4 (café) : la guirlande est très lumineuse, et l'enfant est vu de dos.
- s6p2 : la main de Rose entre par le bord gauche à la fin du plan (≈ 49,1 s).
- Quelques halos de lanternes sont forts près des visages.

## Vidéo C — L'AUTO-ÉCOLE DE L'ENFER : mon moniteur a éliminé 90 % de ses élèves… et il n'a pas le permis 🚗💀

- Fichier : `VIDEO_C_AUTO_ECOLE.mp4` · durée 87.02 s · 59.4 Mo · 218 mots · récit `histoires/recits/humour-auto-ecole.json`

Commandes de rendu :

```bash
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-auto-ecole
npx tsx scripts/assembler-videos.ts humour-auto-ecole
npx tsx scripts/sortie-lot25.ts humour-auto-ecole
```

### Contrôle qualité réel (vidéo C, « L'AUTO-ÉCOLE DE L'ENFER »)

Contrôles faits sur le MP4 livré :
- avec FFmpeg et ffprobe ;
- à l'œil, sur une planche contact de 30 images (une toutes les 2,9 s sur toute la durée) ;
- sur des planches serrées des répliques fétiches (4 images par seconde) ;
- avant le rendu complet, sur les planches des 49 plans (v3 complète, v4, puis deux planches de recadrage du plan fétiche).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s ; AAC LC 48 kHz stéréo ; 59,4 Mo |
| Durée | 87,0 s (dans 60–90 s) |
| Texte | 218 mots, 32 répliques |
| Voix | deux voix ElevenLabs : moniteur (Raphael), candidat (Hugo) ; jamais accélérées après coup |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun. Pendant les silences comiques, la nappe et l'ambiance restent présentes. |
| Sonie (EBU R128) | −16,5 LUFS intégrés, LRA 4,5 LU, crête −3,2 dBFS |
| Accroche 0–1 s | Bandeau « L'AUTO-ÉCOLE DE L'ENFER / 90 % DES ÉLÈVES ÉLIMINÉS » sur la façade de l'auto-école, puis le tableau d'honneur aux photos barrées |
| Habillage | Pastille de lieu « AUTO-ÉCOLE DU ROND-POINT · réussite garantie* » du début à la fin. Compteur FAUTE 1 → 5, qui rebondit sur chaque « C'est exactement ce qu'il ne fallait pas faire. » |
| Sous-titres | Groupes de 1 à 3 mots, jaunes à contour noir, à environ 70 % de la hauteur, calés mot à mot. EXACTEMENT et RECALÉ apparaissent en rouge géant. |
| Réplique fétiche | Dite 5 fois (≈ 17,8 / 25,2 / 41,4 / 55,3 / 81,3 s), toujours sur le même plan moyen par la vitre passager, pendant que le moniteur baisse ses lunettes |
| Musique | « Numbers », très discrète sous les voix |
| Rythme | 49 plans pour 87,0 s : un nouveau plan toutes les 1,8 s, et un gag toutes les 5 à 10 s |
| Gags | poubelles fauchées et peau de banane ; créneau en tête-à-queue ; tours du rond-point avec la mamie et sa pancarte « 6 TOURS » ; radar aux yeux en spirale ; cône sur le toit ; frein à main et planchette qui s'envole ; boîte à gants (livre et calendrier) ; tampon « RECALÉ » et confettis ; le moniteur n'a pas le permis |
| Fin | Le moniteur dit une dernière fois « C’est exactement ce qu’il ne fallait pas faire. », puis la question finale « Et toi, tu serais resté combien de temps dans cette voiture ? » est dite et affichée en dernier. |
| Règle d'honneur | Pas d'insulte. Personne n'est moqué pour son physique. La blague porte sur l'absurdité du moniteur. |

**Cadrage dézoomé, vérifié sur la planche contact**
- La ville se lit sur la grande majorité des plans : façade de l'auto-école, parking, avenue, rond-point fleuri, centre d'examen.
- La voiture est filmée entière ou en plan moyen, avec les deux personnages visibles.
- 6 gros plans ou inserts sur 49, soit environ 1 sur 8, tous de gag : tableau d'honneur, candidat « yeux fermés », clignotant, boîte à gants, tampon, candidat final.

**Défauts trouvés et corrigés**
1. **Plan fétiche : sous-titres collés au lettrage de la portière.**
   - Défaut (planche v3) : sur les 5 répliques fétiches, les sous-titres jaunes tombaient sur le lettrage orange « AUTO-ÉCOLE DU ROND-POINT » de la portière, et se lisaient mal.
   - Correction : le plan a été recadré (le moniteur plus bas dans l'image, champ un peu plus large). Le lettrage passe sous les sous-titres, qui s'affichent maintenant sur la vitre et le buste du moniteur.
   - Vérification : planche de contrôle, puis vidéo complète.
2. **Défauts vus sur les planches avant le rendu complet**, corrigés par l'agent du monde :
   - caméras dans les immeubles ou dans une autre voiture ;
   - plans moyens trop serrés ;
   - mamie vue de dos ;
   - arbres et toit qui masquaient la voiture ;
   - texte de la feuille d'examen à l'envers ;
   - feux stop orange ;
   - reflets du pare-brise sur les visages.

**Défauts mineurs restants (assumés)**
- Pendant une partie de la réplique fétiche, le haut des sous-titres touche le menton du moniteur. Les yeux, les lunettes et le sourire restent visibles.
- s6p5 : la pile de feuilles RECALÉ n'est que partiellement visible.
- s4p2 : un arbre entre dans le cadre à droite en fin de plan.
- Certains plans durent moins de 2 s (rythme de sketch).

## Compteurs

- `histoires/compteur-regles.txt` = 10 (B est la règle n°10 ; la prochaine sera la n°11).
- `histoires/compteur-humour.txt` = 6, non modifié (la consigne du lot ne demandait pas de le changer).

## Reproduire depuis zéro

Voix (à refaire seulement si le texte change) : `ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix <id>`. Un seul rendu à la fois (concurrence 1, sous `flock`). Les voix ne sont jamais accélérées après coup (`acceleration: 1`). Miniatures : `python3 scripts/miniatures/lot25.py`. Régie (direction artistique, règle de cadrage dézoomé et chronologies) : `docs/lot25-regie.md`.

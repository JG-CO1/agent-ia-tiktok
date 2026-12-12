# Lot 24 — VIDEO D : « Interdit de dire non » (style ville à règle)

Sketch humour vertical 1080×1920, 30 i/s, H.264 + AAC, 80.6 s, 218 mots, fabriqué 100 % en local (Remotion + Three.js en mode « cinéma », FFmpeg ; voix ElevenLabs ; musique « Numbers » composée localement ; bruitages synthétisés). Concept, ville, noms, personnages et gags originaux ; personnages en blocs originaux ; aucun logo. Rien n'est publié par ce dossier.

Recette de montage suivie : `histoires/style-montage-inspiration.md`.

## Fichiers

```
VIDEO_D_STYLE_VILLE/
├── VIDEO_D_STYLE_VILLE.mp4
├── script.txt             (texte intégral + répliques minutées)
├── publication.txt        (titre ≤ 100 caractères + BIO + 5 hashtags)
├── titre_description.txt  · hashtags.txt
├── decoupage.md           (scène par scène + annexe plan par plan)
├── miniature.jpg          (1080×1920, < 2 Mo)
├── planche_contact.jpg    (24 images de la vidéo livrée)
├── sous-titres.srt
└── src/                   (récit, minutage réel, sous-titres, SOURCES.md)
```

## Refaire la vidéo

```bash
ELEVENLABS_API_KEY=dummy NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts voix humour-bourg-oui   # seulement si le texte change
flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts rendu humour-bourg-oui
npx tsx scripts/assembler-videos.ts humour-bourg-oui
npx tsx scripts/sortie-lot24d.ts
python3 scripts/miniatures/lot24_bourgoui.py
```

### Contrôle qualité réel (vidéo D, « Dans cette ville, il est interdit de dire NON »)

Contrôles faits sur le MP4 livré : avec FFmpeg et ffprobe, puis à l'œil sur des planches contact (30 images sur toute la durée, puis 16 images autour des plans douteux).

| Contrôle | Résultat |
|---|---|
| Format | H.264 High, 1080×1920, 30 i/s, AAC LC 48 kHz stéréo, 57,1 Mo |
| Durée | 80,58 s (dans 60–90 s) |
| Décodage complet (`ffmpeg -f null`) | aucune erreur |
| Images noires (`blackdetect` d=0,1) | aucune |
| Images figées (`freezedetect` d=1,5) | aucune |
| Silences (`silencedetect` −45 dB, 0,3 s) | aucun : la coupure de musique avant « Silence. » (≈ 55,4–59 s) garde le vent et l'ambiance au-dessus de −45 dB |
| Sonie (EBU R128) | −16,5 LUFS intégrés, LRA 3,6 LU, crête −3,6 dBFS |
| Accroche 0–1 s | bandeau rouge et blanc « DANS CETTE VILLE… / IL EST INTERDIT DE DIRE **NON** » dès 0,3 s, prononcé dès la première seconde ; panneau « UNE SEULE RÈGLE : ICI, ON DIT OUI. Signé, Le maire » ; maire en écharpe tricolore derrière le pupitre MAIRIE, plan fixe puis zoom |
| Pastille de lieu | « BOURG-LES-OUI · ville officielle du oui » en haut à gauche, du début à la fin |
| Calendrier | JOUR 1 → JOUR 5, avec un rebond à chaque changement (le JOUR 5 reste affiché jusqu'à la fin, voulu) |
| Sous-titres | 1 à 3 mots, jaunes, contour noir épais, à environ 70 % de la hauteur, calés mot à mot sur la vraie voix ; « NON », « INTERDIT », « SILENCE » en rouge, « MAIRE » en blanc |
| Rythme | 67 plans pour 80,6 s, soit un nouveau plan toutes les 1,2 s en moyenne ; coup de zoom sur la chute de chaque phrase |
| Effets | pluie de billets (34–36 s, portefeuille qui s'envole), confettis (fête du radis 41–43 s, nouveau maire 72–74 s), chèvre mignonne au pire moment, foule qui réagit en chœur, silence avant la chute |
| Fin | question finale « Et toi, tu aurais tenu combien de jours sans dire non ? » dans la voix (dernière phrase) et à l'écran |

**Problèmes trouvés et corrigés après le premier rendu**
1. **Plan s3p4 (31,2–32,2 s, « …toute la ville ? »).** Pendant le panoramique, un grand aplat vert (le bord de l'auvent du café) passait devant la caméra.
   - Correctif : panoramique raccourci et caméra plus haute.
2. **Plan s6p7 (62,5–64,7 s, « Chaque année, on me demande si je reste maire… »).** Le maire était vu de dos ou de profil, tête baissée : la recherche automatique d'angle contournait Malo et tournait la caméra.
   - Correctif : nouvelle option `fixe` pour les gros plans (`bourgoui/plans.ts`), et angle 3/4 face, en contre-plongée légère. On lit maintenant le visage las et l'écharpe.

Pour ces deux corrections :
- seuls les deux fragments ont été rendus à nouveau (images 930–970 et 1872–1944) et recollés à leur place, sur la bande son d'origine ;
- les raccords ont été vérifiés image par image (l'image 1940 est identique avant et après).

**Défauts mineurs restants (assumés)**
- La foule synthétique sonne un peu artificielle dans les chœurs.
- Quelques plans sont de 3/4 plutôt que de face (lisibles).
- Le portefeuille ailé est petit à l'image ; il est porté par les billets et le sous-titre.

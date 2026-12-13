# La vie de Lionel Messi racontée façon Roblox — vidéo longue n°3 (série sportifs)

Titre de publication : « La vie de Lionel Messi racontée en Roblox ⚽ » (45 caractères). **Rien n'a été publié.**

## Fichiers
| Fichier | Contenu |
|---|---|
| `video_finale.mp4` | vidéo finale 1920×1080, 30 i/s, H.264 + AAC, 8 min 51 s |
| `miniature.jpg` | miniature 1280×720 (171 Ko), texte « DE ROSARIO AU SOMMET » : l'enfant sur le terrain de Rosario à gauche, le ballon au centre, l'adulte bras levés avec la coupe dorée à droite, stade or et bleu profond |
| `script.txt` | narration complète (introduction + 6 chapitres), horodatée, 1483 mots |
| `sources.txt` | 44 faits, chacun relié à une page réellement consultée le 2026-12-13 avec un extrait vérifié mot pour mot ; faits écartés ; pages inexploitables |
| `storyboard.txt` | storyboard minuté : 113 plans (texte prononcé, décor, personnages, action, caméra, lumière, effets, son) |
| `publication.txt` | titre, description, chapitres horodatés, Shorts du jour, 5 hashtags, commentaire épinglé suggéré |
| `README.md` | ce document |

## Contrôles techniques réels (ffprobe / ffmpeg sur `video_finale.mp4`)
- Durée 530,57 s (8 min 51 s, cible 8 min 50 s) ; 15 917 images ; 1920×1080 ; 30 i/s ; H.264 High yuv420p (≈ 1,20 Mb/s) + AAC LC 44,1 kHz
  stéréo (≈ 192 kb/s) ; 92,7 Mo (encodage 2 passes pour rester sous la limite de 100 Mo de GitHub). Décodage complet sans erreur.
- Son : −15,8 LUFS intégrés, plage dynamique 3,1 LU, volume max −4,2 dB, volume moyen −19,5 dB. Aucun silence de plus de 0,6 s sous −50 dB.
  Au mixage, pendant la voix : voix −16,6 dB RMS, musique −34,7 dB, bruitages −25,0 dB (musique discrète, atténuée sous chaque mot).
- Noir (`blackdetect`, ≥ 0,1 s) : uniquement les transitions entre chapitres (0,1 à 0,23 s à 109,5 / 181,8 / 269,9 / 342,3 / 443,4 s),
  la toute première image et la dernière image du fondu final. Aucune séquence noire anormale. Aucune image figée (> 2,5 s, `freezedetect`).
- Planches contact relues sur toute la vidéo (1 image / 6 s) : sous-titres de 1 à 2 lignes lisibles en bas de l'image et calés mot à mot sur la
  voix ; cartons ROSARIO — ARGENTINE, DÉCEMBRE 2000, 1ER MAI 2005, BRÉSIL 2014, SANTIAGO 2015, 2018, WEMBLEY — JUIN 2022, QATAR 2022,
  COPA AMÉRICA 2024, 6 DÉCEMBRE 2025, 2026 présents ; tableau de score de la finale 2022 qui change au bon mot ; fin : retour sur le terrain
  de terre de Rosario, « UNE HISTOIRE. UN BALLON. UNE LÉGENDE. », fondu au noir.
- Narration : voix masculine française (ElevenLabs), à la troisième personne ; fin de la voix à 518,6 s.
- Chapitres (début réel des scènes) : 00:00, 00:44, 01:50, 03:02, 04:31, 05:43, 07:24.
- Aucune mention du nom de la chaîne dans les livrables, le récit ni les textes à l'image.

## Fabrication (100 % locale, aucun générateur d'images ou de vidéo externe)
Remotion + React Three.js (composition `Longue`, ensemble de mise en scène `messi` : 8 lieux 3D en blocs dans
`video/histoire/blocs/conte/messi/lieux/`, 113 plans avec caméra en mouvement), FFmpeg. Le ballon (`commun/ballon.tsx`) est le fil
conducteur visuel. Palettes : Rosario jaune chaud, enfance vert doux, Barcelone bleu/rouge, épreuves gris-pluie, Coupe du monde or, héritage
coucher de soleil. Récit `histoires/recits/sportif-messi.json`, régie `docs/sportif-messi-regie.md`, sources vérifiées par
`scripts/sportifs/sources-messi.py`, bruitages synthétisés en local (`scripts/gen-sfx-messi-*.ts`), musique `scripts/longue/musique-messi.py`,
mixage `scripts/longue/mixage.py`, rendu en 7 segments `scripts/longue/rendre.ts`, assemblage et encodage `scripts/longue/assembler.sh` +
`encoder-livraison.sh` (2 passes), miniature `scripts/miniatures/lot25_messi.py`.

## Corrections et choix à signaler
- **Faits de 2026 retirés** : « 100 buts avec l'Inter Miami » (non trouvé dans les pages consultées) et « prolongation jusqu'en 2028 »
  (une seule source, non confirmée) ne sont **pas** dits. Les seuls faits de 2026 conservés sont confirmés par deux pages consultées :
  sixième Coupe du monde à 39 ans, finale perdue face à l'Espagne, fin de carrière internationale après 208 matchs et 126 buts.
- Autres faits écartés (liste complète dans `sources.txt`) : injections « dans les jambes », fracture de 2006, rôle en finale de Ligue des
  champions 2006, prénoms des parents (coquille dans la source), titre de meilleur joueur de la Copa América 2021 (sources divergentes).
- Pendant la vérification, le grand écran de score de la finale 2022 était coupé en haut de l'image : un bandeau de score fixe a été ajouté,
  qui change exactement au mot prononcé (1–2 contre l'Arabie saoudite, puis 1–0, 2–0, 2–1, 2–2 à la 80e, 3–2 et 3–3 en prolongation, tirs au but).
- Finale de Wembley 2022 : Messi n'a pas marqué ; le but est illustré par un coéquipier anonyme.
- **Musique « Numbers »** : composition originale du projet, arrangée pour ce documentaire et mixée discrètement (fondus, atténuation sous la
  voix, respiration avant la séance de tirs au but et le titre de 2021). **Aucune substitution.**

## Limites honnêtes
- La voix est une voix de synthèse (ElevenLabs, voix masculine française du projet).
- Le son n'a pas été écouté par une personne : il a été contrôlé par mesures (volume intégré, crêtes, silences, niveaux voix/musique/bruitages)
  et par construction. Une écoute avant publication reste recommandée, notamment la prononciation des noms espagnols.
- Plusieurs sites étaient inaccessibles depuis la session : uefa.com et olympics.com (connexion interrompue), fifa.com (pages sans texte),
  messi.com, intermiamicf.com, francefootball.fr, ballondor.com (hôtes non autorisés). Seules les pages listées dans `sources.txt` sont citées.
- Petites faiblesses visuelles connues : quelques personnages petits dans certains plans larges, un figurant qui entre par le bas de l'image
  dans deux plans du chapitre 3, la coupe partiellement masquée dans un plan de Miami, un fleuve (et non l'océan) dans un plan de Rosario.
- Personnages en blocs stylisés sans ressemblance réaliste ; aucun logo, écusson, maillot officiel, photo, personnage Roblox officiel ni
  extrait de match. Aucune citation ni dialogue attribué à une personne réelle.
- Rien n'a été publié : la mise en ligne reste à faire par le propriétaire de la chaîne.

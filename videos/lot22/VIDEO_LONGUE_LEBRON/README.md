# La vie de LeBron James racontée façon Roblox — vidéo longue n°2 (série sportifs)

Titre de publication : « LeBron James : du petit garçon d'Akron à la légende de la NBA 🏀 » (63 caractères). **Rien n'a été publié.**

## Fichiers (les deux jeux de noms demandés sont fournis, copies identiques)
| Fichier | Copie identique | Contenu |
|---|---|---|
| `video_finale.mp4` | `final_video.mp4` | vidéo finale 1920×1080, 30 i/s, H.264 + AAC |
| `miniature.jpg` | `thumbnail.jpg` | miniature 1280×720, texte « DE ZÉRO À LÉGENDE » |
| `script.txt` | `narration_complete.txt` | narration complète, 7 scènes (introduction + 6 chapitres), horodatée |
| `description.txt` | — | titre, description, chapitres horodatés, Shorts du jour, 5 hashtags |
| `publication.txt` | — | fiche de publication : titre, description, hashtags, miniature, commentaire épinglé |
| `sources.txt` | — | 41 faits, 65 extraits vérifiés mot pour mot, pages réellement consultées (2026-12-11), faits écartés, pages inexploitables |
| `storyboard.txt` | — | storyboard minuté : 141 plans (texte prononcé, décor, caméra, lumière, effets, sous-titres, sons) |
| `README.md` | `README.txt` | ce document |

## Contrôles techniques réels (ffprobe / ffmpeg sur `video_finale.mp4`)
- Durée 519,07 s (8 min 39 s) ; 15 572 images ; 1920×1080 ; 30 i/s ; H.264 High yuv420p (≈ 1,25 Mb/s) + AAC LC 44,1 kHz stéréo (≈ 192 kb/s) ;
  93,8 Mo (encodage 2 passes pour rester sous la limite de 100 Mo de GitHub). Décodage complet sans erreur.
- Son : −16,0 LUFS intégrés, plage dynamique 3,4 LU, crête vraie −4,2 dBFS ; volume moyen −19,7 dB. Aucun silence de plus de 0,6 s sous −50 dB.
  Au mixage, pendant la voix : voix −16,7 dB RMS, musique −34,3 dB, bruitages −27,3 dB (musique discrète).
- Noir : seulement le fondu de 0,5 s entre les chapitres 4 et 5 (332,1 → 332,6 s) et le fondu final (518,5 → 519,0 s). Aucune image figée (> 2,5 s).
- Planches contact relues sur toute la vidéo (1 image / 6 s), plus des planches resserrées sur tous les cartons de dates et sur le chapitre 6 re-rendu :
  7 parties (introduction + 6 chapitres), sous-titres de 1 à 2 lignes bien lisibles en bas de l'image et calés mot à mot sur la voix ; cartons
  AKRON — OHIO, 2003 — NBA DRAFT, 2012 CHAMPION, 2016 — RETOUR À LA MAISON, 2023 — HISTOIRE, 2024 — PARIS présents ; fin : ballon, caméra qui
  s'élève au-dessus d'Akron, « L'HISTOIRE DU GARÇON D'AKRON », fondu au noir.
- Narration : 1416 mots, voix masculine française (ElevenLabs), à la troisième personne ; fin de la voix à 510,1 s.
- Chapitres (début réel des scènes) : 00:00, 00:40, 01:50, 02:57, 04:16, 05:33, 06:45.
- Miniature : 1280×720, 144 Ko.

## Fabrication (100 % locale, aucun générateur d'images ou de vidéo externe)
Remotion + React Three.js (composition `Longue`, ensemble de mise en scène `lebron` : 9 lieux 3D en blocs dans
`video/histoire/blocs/conte/lebron/lieux/`), FFmpeg. Récit `histoires/recits/sportif-lebron.json`, régie `docs/sportif-lebron-regie.md`,
sources vérifiées par `scripts/sportifs/sources-lebron.py`, bruitages synthétisés en local (`scripts/gen-sfx-lebron-*.ts`),
musique `scripts/longue/musique-lebron.py`, mixage `scripts/longue/mixage.py`, rendu en 7 segments `scripts/longue/rendre.ts`,
assemblage et encodage `scripts/longue/assembler.sh` + `encoder-livraison.sh` (2 passes), miniature `scripts/miniatures/lot22_lebron.py`.

## Corrections et choix à signaler
- **Date du record de 40 000 points** : le brief indiquait le 3 mars 2024. La page NBA.com consultée donne « March 2, 2024 » (le 3 mars n'est que
  la date de mise à jour de l'article). La vidéo dit donc **2 mars 2024** (voir `sources.txt`, fait 39).
- **Musique « Numbers »** : c'est la composition originale du projet (stems synthétisés par `src/audio/synth-numbers.ts`), arrangée pour ce
  documentaire et mixée discrètement sous la voix. **Aucune substitution.**
- Pendant la vérification du rendu, deux défauts d'affichage ont été trouvés puis corrigés et re-rendus : le carton « 2018 — LOS ANGELES »
  était coupé à droite, et le carton « 2 MARS 2024 » masquait la marque « 40 000 » pendant environ 1,5 s.
- Série de 2013 : seule l'issue en 7 matchs et les matchs 6 et 7 gagnés par Miami sont sourcés ; les cinq premiers matchs sont donc
  représentés par des pastilles neutres.
- Contexte daté : selon Biography.com (mise à jour du 24/07/2026), il a rejoint les Philadelphia 76ers en juillet 2026. La vidéo s'arrête en 2024
  et ne présente pas sa carrière comme terminée.

## Limites honnêtes
- La voix est une voix de synthèse (ElevenLabs, voix masculine française du projet) ; c'est indiqué dans la description.
- Le son n'a pas été écouté par une personne : il a été contrôlé par mesures (volume intégré, crêtes, silences, niveaux voix/musique/bruitages)
  et par construction. Une écoute avant publication reste recommandée, notamment la prononciation de quelques noms anglais.
- Plusieurs sites étaient bloqués par le réseau de la session (Britannica, Basketball Reference, Sports Illustrated, Wikipedia, LA Times,
  Olympics.com, fondation LeBron James) : seuls NBA.com, Biography.com et Team USA ont été cités ; les faits non confirmés ont été écartés.
- Personnages en blocs stylisés sans ressemblance réaliste ; aucun logo, écusson, maillot officiel, photo ni extrait de match ; les noms
  d'équipes n'apparaissent qu'en texte. Aucune citation ni dialogue attribué à une personne réelle.
- Rien n'a été publié : la mise en ligne reste à faire par le propriétaire de la chaîne.

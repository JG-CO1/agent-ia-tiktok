# La vie de Cristiano Ronaldo racontée façon Roblox — vidéo longue n°4 (série sportifs)

Titre de publication : « Cristiano Ronaldo : De Madère à la légende | Sa vie racontée façon Roblox » (73 caractères). **Rien n'a été publié.**

## Fichiers
| Fichier | Contenu |
|---|---|
| `video_finale.mp4` | vidéo finale 1920×1080, 30 i/s, H.264 + AAC, 8 min 35 s |
| `miniature.jpg` | miniature 1280×720 (195 Ko), texte « DE MADÈRE À LA LÉGENDE » : Ronaldo adulte en blocs en gros plan dans un stade plein à droite, Funchal au couchant à gauche |
| `script.txt` | narration complète (introduction + 6 chapitres), horodatée, durées, notes de narration, adaptations ; 1402 mots |
| `sources.txt` | 45 faits reliés à des pages réellement consultées le 2026-12-21 (74 extraits, dont 47 vérifiés mot pour mot par script) ; faits retirés ; pages inexploitables ; statistiques arrêtées au 20 décembre 2026 |
| `storyboard.txt` | 119 plans : chapitre, durée, texte prononcé, décor, personnages, action, caméra, lumière, animation et textes à l'écran, sous-titres, bruitages, musique |
| `publication.txt` | titre, description, étapes de carrière, chapitres aux durées réelles, Shorts du jour (titres exacts du lot 31), question, 5 hashtags |
| `README.md` | ce document |

## Contrôles réels (sur `video_finale.mp4`)
- ffprobe : 515,10 s ; 15 453 images ; 1920×1080 ; 30 i/s ; H.264 High (≈ 1,22 Mb/s, encodage 2 passes) + AAC LC 44,1 kHz stéréo (≈ 192 kb/s) ;
  91,7 Mo (sous la limite de 100 Mo de GitHub). Décodage complet sans erreur.
- Son : −15,9 LUFS intégrés, plage dynamique 3,3 LU, crête −4,2 dBFS (aucun écrêtage). Aucun silence > 0,6 s sous −50 dB.
  Pendant la voix (mixage) : voix −16,4 dBFS RMS, musique −25,6, bruitages −25,2 : la voix reste au-dessus.
- Noir (`blackdetect` ≥ 0,1 s) : 343,4 s et 419,6 s (transitions de chapitres, 0,13 et 0,17 s) et le fondu final. Aucune image figée (> 2,5 s).
- Planches contact relues (une image toutes les 8 s, de 2 à 506 s) : intro (stade, cinq sphères, tunnel), enfance à Madère, Sporting
  (14 AOÛT 2002, Inter), Manchester (16 AOÛT 2003, banc de 2005, trois coupes, Moscou 2008, 6-5 aux tirs au but), Real Madrid
  (6 JUILLET 2009, 61 BUTS, Ballons d'Or, quatre coupes), Euro 2016 (blessure, 109', 1-0), Ligue des nations, Juventus (Coupe d'Italie,
  meilleur buteur de Serie A), retour à Manchester (31 AOÛT 2021), Al-Nassr (30 DÉCEMBRE 2022), 2026 (six Coupes du monde, 234 · 146,
  900 buts, 16 DÉCEMBRE 2026, 991), conclusion à Madère, carton « UNE ÎLE. UN BALLON. UNE LÉGENDE. ». Sous-titres français en blanc gras
  contour sombre, 2 lignes maximum, en bas de l'image, mots clés en jaune.
- Synchronisation : transcription ElevenLabs (scribe) de la piste finale comparée au minutage des sous-titres : 1334 mots appariés sur 1395,
  écart médian −0,003 s, 95 % des écarts < 0,021 s. Les mots non appariés sont tous des nombres que la transcription écrit en chiffres
  (« 451 », « 2007 à 2008 ») ou des homophones (« début » / « débuts ») : aucune erreur de prononciation relevée.
  Contrôle local d'attaques (`scripts/verifier-synchro.py`) : écart médian 0,056 s, p95 0,198 s.
- Narration : voix féminine française ElevenLabs « Sarah » (la vidéo longue précédente, Messi, avait une voix d'homme), 3e personne.

## Fabrication (locale, sauf la voix ElevenLabs)
Remotion + React Three.js (composition `Longue`, ensemble `ronaldo` : 8 lieux 3D en blocs dans `video/histoire/blocs/conte/ronaldo/lieux/`
— légende, Madère, Lisbonne, Manchester, Madrid, Portugal, Turin, Riyad —, 119 plans), FFmpeg. Le ballon est le fil conducteur visuel.
Récit `histoires/recits/sportif-ronaldo.json`, régie `docs/sportif-ronaldo-regie.md`, sources vérifiées par `scripts/sportifs/sources-ronaldo.py`,
bruitages synthétisés en local (`scripts/gen-sfx-ronaldo-*.ts`, calés sur les mots par `scripts/longue/sons.ts`), musique de marque mélancolique à gain 0,30
(`scripts/longue/musique-ronaldo.py`), mixage `scripts/longue/mixage.py`, rendu en 7 segments `scripts/longue/rendre.ts`, assemblage et encodage
`scripts/longue/assembler.sh` + `encoder-livraison.sh` (2 passes), miniature `scripts/miniatures/lot31_ronaldo.py`,
script et publication `scripts/sportifs/livrables-ronaldo.py`.

## Corrections et choix à signaler
- Date corrigée : la Saudi Pro League situe le doublé contre Al Fayha « on Wednesday night », soit le 16 décembre 2026 (page publiée le 17).
  La première version de la narration disait « 17 décembre » : la scène 6 a été resynthétisée (≈ 1 400 caractères ElevenLabs).
- Faits du brief retirés faute de confirmation : quartier Santo António, club Andorinha, départ « à 11 ans », match « amical » de 2003 ;
  cuisse corrigée en GAUCHE (Reuters) ; Ligue des nations 2025 non dite (rôle de Ronaldo non précisé par la page lue).
- Le tableau des tirs au but de la finale 2008 montre l'ordre des réussites et des échecs (MU : 3e tir manqué ; Chelsea : 5e et 7e tirs
  manqués). Ce détail visuel correspond au déroulé connu de la séance, mais la page UEFA citée ne donne que le score (6-5) : il n'est pas sourcé.
- Le bruitage « serpillière » (scène 1) manquait dans le générateur de l'agent : il a été synthétisé à la main (bruit rose filtré, 0,7 s).
- Plans un peu courts : s00pA09 (2,55 s) et s04pD09 (2,40 s). Les compteurs (234/146, 900, 990/991) défilent avant d'atteindre leur valeur finale.
- Indépendance : aucune affiliation avec Cristiano Ronaldo, ses clubs, sa sélection, une fédération, une marque ou Roblox ; aucun logo, maillot
  officiel, numéro, photo, image de match ni visage réaliste ; aucune citation ni dialogue prêté à une personne réelle.

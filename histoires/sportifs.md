# Série « La vie de … racontée façon Roblox » — ordre des sportifs

Format : documentaire YouTube 16:9 (1920×1080, 30 i/s), 8 à 10 minutes, narration française, 6 chapitres, personnages en blocs stylisés.
Règles d'honneur (vraies personnes) : faits réels et vérifiables uniquement (sources listées dans `sources.txt` de chaque vidéo), aucune citation ni dialogue inventés,
aucun chiffre incertain, aucun logo / marque / écusson / maillot officiel / photo / extrait de match, personnages en blocs, rendu 100 % local.
Moteur : composition `Longue` (mise en scène `sportif` ; LeBron : ensemble `lebron` ; Messi : ensemble `messi` ; Ronaldo : ensemble `ronaldo` ; un dossier par lieu), récit `histoires/recits/sportif-<nom>.json`, régie `docs/sportif-<nom>-regie.md`.

| N° | Sportif | Statut | Dossier |
|---|---|---|---|
| 1 | Michael Jordan | **fait** | `videos/lot17/VIDEO_LONGUE_JORDAN/` |
| 2 | LeBron James | **fait** | `videos/lot22/VIDEO_LONGUE_LEBRON/` |
| 3 | Lionel Messi | **fait** | `videos/lot25/VIDEO_LONGUE_MESSI/` |
| 4 | Cristiano Ronaldo | **fait** | `videos/lot31/VIDEO_LONGUE_RONALDO/` |
| 5 | Muhammad Ali | décors et sons finis, rendu en cours | `videos/lot35/VIDEO_LONGUE_ALI/` |
| 6 | Marie Curie | voix, sources, décors et sons finis, rendu à venir | `videos/lot36/VIDEO_LONGUE_CURIE/` |
| 7 | Zinédine Zidane | voix et sources faites, décors en cours | `videos/lot37/VIDEO_LONGUE_ZIDANE/` |
| 8 | Albert Einstein | voix et sources faites | `videos/lot38/VIDEO_LONGUE_EINSTEIN/` |
| 9 | Léonard de Vinci | voix et sources faites | `videos/lot39/VIDEO_LONGUE_LEONARD/` |
| 10 | Mozart | voix, sources et régie faites | `videos/lot40/VIDEO_LONGUE_MOZART/` |
| 11 | Usain Bolt | voix, sources et régie faites | `videos/lot41/VIDEO_LONGUE_BOLT/` |
| 12 | Serena Williams | voix, sources et régie faites | `videos/lot42/VIDEO_LONGUE_SERENA/` |
| 13 | Walt Disney | à faire | |
| 14 | Pelé | récit et 42 faits vérifiés prêts, voix après la recharge ElevenLabs | |
| 15 | Roger Federer | à faire | |
| 16 | Kobe Bryant | à faire | |
| suite | Maradona, Mike Tyson, Tiger Woods, Michael Phelps… | à faire | |

Depuis le n° 5 (ordre de Gabriel du 22 décembre 2026) : sportifs ET personnalités, une longue entre deux lots de Shorts, narration orale (« comme on parle »), ouverture à froid de 10 à 25 s puis titre,
moteur `conte/atelier` (un dossier par personne et par lieu), 2 miniatures 1280×720 + 2 verticales 1080×1920, 6 instants de coupe dans `publication.txt`.
Commandes : `scripts/rendu-longue.sh <id>` (image), `scripts/longue/sons.ts` + `mixage.py` (son), `scripts/longue/assembler.sh`, `scripts/longue/livrables.py <id> <dossier>`.

### N° 4 — Cristiano Ronaldo (fait le 2026-12-21)
- Sujet / angle : « De Madère à la légende » ; titre « Cristiano Ronaldo : De Madère à la légende | Sa vie racontée façon Roblox ».
- Durée réelle : 8 min 35 s (515,1 s), 1920×1080, 30 i/s, H.264 + AAC, 91,7 Mo ; miniature 1280×720 (195 Ko).
- Dossier : `videos/lot31/VIDEO_LONGUE_RONALDO/` (video_finale.mp4, script.txt, sources.txt, storyboard.txt, publication.txt, miniature.jpg, README.md).
- Statut : livré, non publié. Narration voix de femme ElevenLabs (Sarah), musique de marque mélancolique (gain 0,30), 119 plans, 8 lieux 3D.
- Faits principaux : né le 5 février 1985 à Funchal ; Sporting (2001) ; Manchester United (2003, trois titres de champion, Ligue des champions 2008) ;
  Real Madrid (2009–2018, 451 buts en 438 matchs, quatre Ligues des champions, Ballons d'Or 2013, 2014, 2016, 2017) ; Euro 2016 ;
  Juventus ; retour à Manchester (2021) ; Al-Nassr (2022) ; 234 sélections et 146 buts ; 991 buts après le doublé du 16 décembre 2026
  (statistiques arrêtées au 20 décembre 2026, voir sources.txt).

## Méthode pour chaque épisode
1. Rechercher et lire des pages réelles (sites officiels, Hall of Fame, fédérations, universités, encyclopédies) ; ne retenir que les faits confirmés par au moins une source consultée ; exclure l'incertain.
2. Écrire le récit (1200–1500 mots, 7 scènes : introduction + 6 chapitres) sans dialogue ni citation inventés, puis `sources.txt` (fait, source, URL, information confirmante, date de consultation).
3. Voix, minutage, lieux 3D en blocs (tenues par période dans `conte/sportif/cast.ts`, sans numéro ni inscription), musique de marque (version mélancolique, `musiqueMarque()`, gain 0,30, voix toujours au-dessus ; plus de « Numbers »), bruitages riches synchronisés, rendu par segments, contrôle (planches, son, sous-titres), miniature 1280×720.

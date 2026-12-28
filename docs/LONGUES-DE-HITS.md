# Longues de hits (ordre de Gabriel du 24 décembre 2026)

> **Ouverture : plus de « Dans cette ville… » / « Dans ma ville… ». Hook propre à l'histoire, caméra très large puis de plus en plus près, comme un drone** (consigne de Gabriel, 28 déc. 2026 : `docs/OUVERTURE-HOOK-ET-CAMERA.md`). Elle prime sur ce qui suit.

Le format sportif et personnalités est arrêté (Ronaldo : 109 vues). Les vidéos longues reprennent désormais **nos meilleurs Shorts en version longue**.
La production des lots continue sans changement ; une longue de hit entre chaque lot.

## Règles
1. **Aucune nouvelle longue sportif ou personnalité.** Rien n'est supprimé (récits, voix, décors, sources). **Ordre plus récent du 24 décembre** : Muhammad Ali, Zinédine Zidane, puis Marie Curie sont terminés AVANT les longues de hits, car leurs voix existent déjà et ne coûtent aucun crédit.
2. **Format** : 8 à 10 min, 16:9 1920x1080, 30 i/s, H.264 + AAC.
3. **Même histoire, même univers, mêmes personnages, même narrateur et même voix que le Short.** Le retournement ne change pas : il est montré en entier et plus fort. On ajoute de la matière : scènes, personnages secondaires, détails du lieu, bruitages, musique « Numbers ».
4. **Six chapitres** : le décor et les règles de la ville ; la vie d'avant ; l'engrenage ; l'enquête ou l'escalade ; le moment vrai ; l'après et la question finale. Humour : gags qui montent, craquage du héros, chute drôle.
5. **Ouverture à froid** de 10 à 15 s sur le moment le plus fort, avant le titre ; mouvement dès 0,0 s ; première phrase choc de 12 mots au plus.
6. Toutes les autres règles restent : personnages entiers, langage familier dosé, enseignes lisibles, ciel et profondeur de champ, physique sans alerte grave, voix ElevenLabs (jamais `--local`), voix féminines pour les personnages féminins, bruitages riches, aucun logo ni élément Roblox, FiveM ou GTA. Ce sont des fictions : rien d'inventé sur de vraies personnes.
7. **Livrables** dans `videos/<lot>/VIDEO_LONGUE_<NOM>/` : `video_finale.mp4`, `script.txt`, `storyboard.txt`, `miniature.jpg` et `miniature_b.jpg` (1280x720, 2 à 4 mots) et leurs versions verticales 1080x1920, `publication.txt` (titre de 100 caractères au plus, du style « Dans ma ville, il est interdit de… l'histoire complète », description avec chapitres horodatés, 5 hashtags, renvoi vers le Short d'origine, 6 instants de coupe), `controles.md`. Commit et push dès que c'est fini et contrôlé.
- **Son (consignes du 26 décembre 2026)** : musique de marque à 0,40, posée par `scripts/longue/musique-marque.py <id> --chute …`, baissée sous la voix, coupée 0,8 s juste avant la chute ; aucune crête au-dessus de -3 dBFS.

## Ordre
| N° | Short d'origine | Vues annoncées par Gabriel (24 déc.) | Récit d'origine |
|---|---|---|---|
| L1 | Interdit de tourner le dos à la mer | 72 966 | `plage-dos-mer` |
| L2 | Le cimetière où les morts refusent leur enterrement | 40 227 | `cimetiere-cloches` |
| L3 | Tout le monde s'appelle Bakoutoubo… sauf moi | 40 735 | `humour-bakoutoubo-son` |
| L4 | Les masques qui changent | 36 k | `masques` |
| L5 | Tout ce qu'on trouve devient à soi | 25 k | `objets-trouves` |
| L6 | On ne parle jamais à la statue de la place (règle n°3) | 59 431 (relevé du 22 déc.) | `regle-statue` |
| suite | le mur qui cachait maman, les règles les plus vues, puis les hits des lots récents | | `mur-silence`… |

Remarque : au relevé du 22 décembre, la statue (règle n°3) était à 59 431 vues, soit la deuxième vidéo de la chaîne.

## Avancement
- **L1** : texte écrit, mise en scène écrite (`docs/longue-mer-regie.md`, six lieux), minutage réel ; **voix faite et transcrite le 25 décembre 2026 (8 min 48)**, consignes des décors écrites (`docs/consignes-mondes/longue-*`) ; restent les décors et le rendu.
- **L2** : texte écrit (`histoires/recits/longue-cimetiere.json`), mise en scène écrite (`docs/longue-cimetiere-regie.md`, cinq lieux), minutage réel ; **voix faite et transcrite le 25 décembre 2026 (8 min 05)**, consignes des décors écrites (`docs/consignes-mondes/longue-*`) ; restent les décors et le rendu.
- **L3** : texte écrit (`histoires/recits/longue-bakoutoubo.json`, environ 9 min 30) ; la voix dit « Bakoutoubo » elle-même, sans le son de tendance (risque de réclamation de droits sur une vidéo longue) ; mise en scène écrite (`docs/longue-bakoutoubo-regie.md`) ; **voix faite et transcrite le 25 décembre 2026 (9 min 25)**, consignes des décors écrites (`docs/consignes-mondes/longue-*`) ; restent les décors et le rendu.
- **L4** : texte écrit (`histoires/recits/longue-masques.json`, environ 8 min 15) ; mise en scène écrite (`docs/longue-masques-regie.md`) ; **voix faite et transcrite le 25 décembre 2026 (8 min 08)**, consignes des décors écrites (`docs/consignes-mondes/longue-*`) ; restent les décors et le rendu.
- **L5** : texte écrit (`histoires/recits/longue-objets.json`, environ 8 min 25) ; mise en scène écrite (`docs/longue-objets-regie.md`) ; **voix faite et transcrite le 25 décembre 2026 (8 min 14)**, consignes des décors écrites (`docs/consignes-mondes/longue-*`) ; restent les décors et le rendu.
- **L6** : texte écrit (`histoires/recits/longue-statue.json`, environ 9 min 30, 6 chapitres, 3 voix féminines), mise en scène écrite (`docs/longue-statue-regie.md`, cinq lieux) ; **voix faite et transcrite le 25 décembre 2026 (9 min 08)**, consignes des décors écrites (`docs/consignes-mondes/longue-*`) ; restent les décors et le rendu.

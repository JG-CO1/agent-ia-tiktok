# Niveau 99, le film complet, version 2 : contrôles réels (26 décembre 2026)

Mesures faites sur les fichiers livrés, puis relecture à l'œil. **Rien n'est publié : Gabriel regarde d'abord.** La version 1 est toujours dans `output/video_LONGUE_niveau99`, sans changement.

## Film : `video_finale.mp4`
- 1920×1080, 30 images par seconde, H.264, son AAC stéréo ; 12 min 34,5 s, 22 635 images sur 22 635 attendues, 100,4 Mo.
- Décodage complet : aucune erreur, cadence régulière du début à la fin ; aucune image figée, aucun silence imprévu.
- Clignotement : 2,0 flashs par seconde au pire (3 au maximum).
- Noir : seulement la dernière seconde, après le fondu sur le « 100 » (voulu).

## Son
- Voix ElevenLabs : 601 caractères ajoutés en un seul passage (1 000 crédits au maximum). Aucune autre voix refaite.
- Musique des combats (changée le 26 décembre au soir, à la demande de Gabriel) : la funk « Impacto Mandalão », créée et fournie par Gabriel, 176 battements par minute, sur l'ouverture et les cinq combats. La basse entre sur le premier vrai coup de chaque combat ; elle s'arrête aux silences voulus (l'instant avant le grand coup, le poing qui s'arrête).
- Sous une voix, la funk passe étouffée et plus basse, puis se rouvre dès que la voix s'arrête.
- Scènes calmes, main attrapée (Bako), poing tendu (Cendre) et « 100 » de la fin : musique originale du studio, inchangée. Hors des combats, le nouveau son a été comparé à l'ancien sur 99 passages : aucun changement audible (0,1 dB d'écart médian).
- L'image n'a pas été touchée : piste vidéo copiée, identique à l'octet près (empreinte comparée sur les cinq fichiers). Le MP3 de la funk n'est pas dans le dépôt.
- Niveau moyen −16,4 LUFS, crête −3,1 dBFS (−3 au maximum). 1 673 bruitages placés.
- Voix et image : 0 ms de décalage sur 5 points de mesure. Pendant la voix, la musique est 10,9 dB en dessous et les bruitages 14 dB en dessous.

## Image
- 405 plans, 404 coupes retrouvées sur 404 ; plan le plus long : 7,5 s (le regard caméra de la fin, voulu).
- Caméra : 0 traversée de décor, 1 objectif très proche d'un objet (combat d'Elio, au contact, voulu).
- Cadrage : 389 plans avec un personnage, 265 où il est entier, 35 gros plans (9 %) ; 0 alerte grave, 122 moyennes, 21 légères (combats au contact).
- Tout le film relu sur des planches, une image toutes les 2 secondes ; les 44 arrêts sur image des cinq combats (coups et cartons de nom) regardés avant, pendant et après ; les 10 raccords entre morceaux regardés un par un.

## Corrigé avant la livraison
- 11 images isolées, au bord d'un plan, montraient une pose du plan voisin ou un objet juste devant l'objectif (par exemple à 0:16, 5:26, 7:12 et 9:42) : remplacées par leur voisine.
- Première image de la partie 2 : elle appartenait encore à la scène d'avant.

## Limites connues
- Le contrôle de physique affiche 122 alertes graves, 118 moyennes et 44 légères. 117 des graves tombent dans les combats : ce sont les corps qui se cognent, volent et cassent le décor, comme demandé. Les 5 autres sont à l'entraînement (5:01 à 5:06 : le poing dans le mur, les chutes à genoux).
- Une quarantaine de secondes de combat où un gros bruitage passe au-dessus d'un mot (par exemple à 0:38 et 2:13). Les sous-titres donnent toujours la phrase.
- Le « 21 » de Bako passe devant des pancartes vers 11:20 ; le « 0 » de Nino sort du cadre vers 3:30.
- La musique a été mesurée, pas écoutée : c'est à l'oreille qu'il faut la juger.

## Les 4 parties (16:9)
| Fichier | Durée | Images | Niveau | Crête |
|---|---|---|---|---|
| `partie_1.mp4` | 4 min 43 | 8 483 | −16,5 LUFS | −5,3 dBFS |
| `partie_2.mp4` | 2 min 11 | 3 944 | −16,2 LUFS | −5,3 dBFS |
| `partie_3.mp4` | 2 min 05 | 3 753 | −16,3 LUFS | −5,6 dBFS |
| `partie_4.mp4` | 3 min 35 | 6 455 | −16,7 LUFS | −3,8 dBFS |

Chaque partie commence et finit sur son plan : premières et dernières images regardées. Les quatre parties relues en entier : aucune erreur.

## Livrables
- Titre, bio, chapitres horodatés, titre et bio des 4 parties : `publication.txt` ; `script.txt`, `storyboard.md`, `sous_titres.srt`.
- Miniatures ouvertes et vérifiées : `miniature.jpg` (le grand combat dans les nuages) et `miniature_b.jpg` (1280×720), `miniature_verticale.jpg` et `miniature_verticale_b.jpg` (1080×1920).
- Les cinq essais de combat (`essai_combat_*.mp4`, avec l'ancienne musique) et `planche_tenues.jpg`.

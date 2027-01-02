# Test : le film 87 « Le bouton rouge » dans le vrai Roblox Studio

Demandé par Gabriel le 2 janvier 2027 : refaire un Short avec Roblox Studio, puis comparer avec notre moteur.
À exécuter par une session Claude Code **sur l'ordinateur de Gabriel** (Roblox Studio ouvert et visible). Français simple et court avec lui.

## Ce qu'on fait
Seulement les **10,2 premières secondes** (phrases 1 à 3). Même voix, même histoire, même format que le film existant. Une seule chose change : l'image.
Ne pas faire le film entier avant que Gabriel ait choisi.

## Fichiers
- `voix.mp3` : la voix (film entier, garder 0 à 10,2 s). `words.json` : chaque mot et son temps.
- Film de comparaison : `videos/shorts-janvier-2027/087_LE_BOUTON_ROUGE/LE_BOUTON_ROUGE.mp4`.
- Méthode : `.claude/skills/roblox-in-this-town/` (`pipeline.md` 1 à 4 et 8, `troubleshooting.md`, `world_and_light.md`).

## Étapes
1. Vérifier la connexion à Studio (réglages de l'Assistant, « MCP Servers ») avec `list_roblox_studios`, puis `return 1+1`. Python 3.10+ et ffmpeg présents.
   Travailler dans une place **neuve et vide**, jamais dans Monstroville ni une autre place de Gabriel.
   Gabriel règle à la main `StarterPlayer > AvatarJointUpgrade` sur Disabled.
2. Un seul lieu : un désert, un bouton rouge géant (sur un socle à bandes jaunes et noires), une chaise, une pancarte « NE JAMAIS APPUYER ».
   Le gardien : vieux monsieur R6, moustache blanche dessinée sur le visage, chapeau de paille, veste bordeaux.
3. Plans calés sur les mots :

| Temps | Voix | Image |
|---|---|---|
| 0,0 - 2,4 | Au milieu du désert, il y a un bouton rouge. | Drone vers le bouton immense. Le gardien est net et visible avant 1,5 s, minuscule à côté puis de plus en plus gros |
| 2,4 - 5,8 | Et un homme, assis à côté. Depuis trente ans. | La caméra arrive sur lui, assis, il salue |
| 5,8 - 8,7 | Sur la pancarte, il est écrit : ne jamais appuyer. | La pancarte, lisible, le gardien devant qui fait non de la tête |
| 8,7 - 10,2 | Et toi, tu aurais tenu combien de temps ? | Il regarde le bouton, sa main avance, il se retient |

4. Une planche de 8 images d'essai, corriger, puis rendre 307 images (30 images/s), 1080x1920, sous-titres mot à mot, son à -15 LUFS.
5. Montrer à Gabriel : la version Studio, puis les deux côte à côte (à gauche notre moteur, à droite Studio), même son :
   `ffmpeg -i LE_BOUTON_ROUGE.mp4 -i studio.mp4 -t 10.2 -filter_complex "[0:v]scale=540:960[a];[1:v]scale=540:960[b];[a][b]hstack" -map 0:a comparaison.mp4`
   Donner aussi le temps réel de fabrication des deux.

## Interdits
Rien publier, rien acheter (aucun Robux), aucun crédit, rien téléverser sur Roblox sans l'accord de Gabriel, ne jamais lire `.env`.
Tout modèle du Creator Store : gratuit seulement, retirer tous ses scripts avant usage. Aucune marque ni personnage connu.
Ne pas annoncer un résultat non regardé.

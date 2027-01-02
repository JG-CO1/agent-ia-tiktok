# Le Dernier Prénom : le film (les six épisodes à la suite)

Demandé par Gabriel le 2 janvier 2027 : « un condensé de tous les épisodes pour en faire une longue vidéo ». **Non publié : rien ne sort sans son accord.**

- Durée : 10 min 06. Format vertical 1080 × 1920, comme les épisodes. Aucune image refaite.
- Montage : les six épisodes dans l'ordre, un fondu au noir entre deux épisodes, le titre de chaque épisode affiché à son début.
- Son : −17,6 LUFS, crête −3,9 dBFS.
- Le fichier pèse 386 Mo : trop lourd pour le dépôt (limite 100 Mo). Il se refabrique en 9 minutes :
  `python3 scripts/longue/film_prenom.py <sortie.mp4> output/dernier-prenom-film`
- `chapitres.txt` : les chapitres à coller dans la description YouTube.
- L'épisode 6 du film est la version validée par Gabriel le 2 janvier 2027.
- Miniatures (demandées par Gabriel le 2 janvier 2027) : `miniature.jpg` (verticale, 1080 × 1920) et `miniature_large.jpg` (horizontale, 1920 × 1080, pour la vignette YouTube d'une vidéo longue). Texte « 100 JOURS !!? » : vrai, Minuit donne cent jours à Maël. Image : le face-à-face de l'épisode 6 sous la lune rouge. Elles se refont avec `scripts/miniatures/putaclic.py <dossier des images brutes> film`.

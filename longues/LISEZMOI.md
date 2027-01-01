# Vidéos longues « Et si tu vivais dans… » (Sunblock Studio)

16:9, 8 minutes maximum, une par jour. Cette partie du dépôt fabrique ; elle ne publie rien.

## Pourquoi pas Blender
Mesuré ici (4 cœurs, pas de carte graphique) : Cycles 1080p 12 à 13 s par image, soit environ 40 h pour 8 minutes ; EEVEE 720p 5 s, environ 16 h.
Le moteur de ce dossier : 1 à 2 s par image en 1080p, 2 à 3 h pour un film. Les gestes des personnages viennent de Blender (`moteur/gestes.json`, bibliothèque Quaternius CC0).

## Fabriquer un épisode (depuis `longues/`)
`MODULES` = un dossier node_modules avec `three@0.170` et `esbuild`. Python : numpy, scipy, pillow.
1. `epNN/texte.txt` (à partir de l'épisode 5), `python outils/texte.py epNN` : il écrit `texte.json` (phrases, voix, silences) et `texte_a_lire.md`, puis `python outils/voix.py epNN estime` : minutage provisoire, gratuit.
2. `epNN/monde.ts` (décor, personnages) et `epNN/plans.ts` (un plan = une phrase et un mot : si la voix change, l'image suit).
3. `node outils/rendre.mjs epNN images <dossier> 0.25 <n,n>` et `python outils/planche.py` pour regarder ; `images … -1,-2` pour les miniatures.
4. **Accord de Gabriel**, puis `ACCORD=oui NODE_USE_ENV_PROXY=1 node outils/eleven.mjs epNN` (sans ACCORD, le coût maximal seulement ; mesuré sur l'épisode 1 : 5 638 caractères ont coûté environ 2 500 crédits).
5. `VITESSE=1.0 python outils/voix.py epNN pose epNN/sorties/prise.wav epNN/sorties/mots.json`, puis `python outils/bouche.py epNN/sorties/voix.wav epNN/minutage.json ecrit`, et `juge` : ne pas rendre s'il refuse.
6. `python epNN/son.py`, puis `bash outils/film.sh epNN` (4 morceaux à la fois ; relancer reprend où ça s'est arrêté), assemblage, contrôles.

## Pièges connus
- Pas de biseau sur un bloc immense : forme `d` (dalle), sinon une ligne blanche traverse l'image.
- Regarder deux images par plan : une caméra dans un mur ne se voit pas dans le code.
- Le narrateur dit « tu » sans jamais dire qui : relire chaque phrase pour que le retournement reste honnête.

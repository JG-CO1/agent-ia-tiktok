# Mission de la deuxième machine : films des Shorts 59 à 100

Gabriel a demandé une deuxième session pour aller plus vite. La première machine fait les films 1 à 58, celle-ci les films **59 à 100**. Les images sont déjà relues et acceptées, les voix sont faites : il reste à calculer les films, les contrôler et les livrer.

## Mise en route
1. À la racine : `npm ci` ; `pip install numpy scipy pillow` si besoin ; `ffmpeg` et Chromium (Playwright de la machine) doivent répondre.
2. Dans `shorts/` : pour chaque n° de 059 à 100, créer `sNNN/sorties/`, y décoder la voix (`ffmpeg -i voix/sNNN.flac -c:a pcm_s16le sNNN/sorties/voix.wav`) et créer le fichier vide `sNNN/vu`.
3. Lancer `bash outils/file.sh 59 100` en tâche de fond suivie (délai maximal 7200000 ms). La file s'arrête seule après 115 min : la relancer jusqu'au bout. Une seule file à la fois (4 processeurs). Chaque film fini donne un dossier dans `videos/shorts-janvier-2027/` et une ligne « LIVRÉ ».

## À chaque lot de 5 films
- Contrôle : pour chaque film, une planche `fps=1/2.4` du début à la fin et une planche `fps=8` des 3 premières secondes, réunies en une seule image et regardées. Défaut visible (personnage coupé, objet qui traverse, image figée, bouche ouverte dans un silence) : corriger `plans.ts` en suivant `GUIDE.md`, puis recalculer. Le n° 83 montre de la peinture rouge : vérifier qu'on lit bien de la peinture, pas du sang.
- Livraison à Gabriel avec SendUserFile : les 5 vidéos avec musique, les 5 miniatures, et un fichier texte qui réunit les `publication.txt`. Noms en `NNN-TITRE`.
- Commit et push sur la branche de cette session seulement : `git add` des dossiers `videos/shorts-janvier-2027/NNN_*` livrés et des `plans.ts` corrigés. Jamais de push forcé, aucune pull request.

## Règles
- Ne rien publier, ne rien acheter, n'utiliser aucun crédit (ni ElevenLabs, ni Higgsfield). Ne pas refaire les voix.
- Ne pas toucher aux n° 1 à 58, au moteur, ni à la branche `claude/gifted-mendel-tvisys`.
- Français simple et court, sans jargon. Économiser les tokens : pas de sous-agent, pas de relecture inutile, ne pas attendre en boucle (la tâche de fond prévient).
- Espace disque limité : surveiller `df`. Un film pèse environ 45 Mo, deux versions par film.
- Ne jamais annoncer un film comme prêt sans l'avoir vu sur sa planche ; dire ce qui n'a pas été vérifié.

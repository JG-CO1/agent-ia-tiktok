# Studio Fantôme — consignes pour Claude Code

Média francophone automatisé (TikTok + YouTube Shorts) sur l'écosystème Claude, présenté par **Ecto**,
un fantôme robot 3D orange. Ce dépôt contient un CLI déterministe (`npm run fm -- …`) et des Skills qui
portent le jugement éditorial. Lis `docs/ARCHITECTURE.md` pour la vue d'ensemble.

## Règles absolues (non négociables)
1. **Rien d'inventé.** Pas de fonctionnalité, de dépôt, de chiffre, de date ou de citation inventés.
   Chaque fait affiché ou prononcé est une `affirmation` reliée à une source ET à une `citation` copiée
   **mot pour mot** depuis cette source (langue d'origine). `fm verifier` le contrôle par code.
2. **Sources primaires d'abord** (annonces Anthropic, docs, changelog, dépôt GitHub lui-même).
   Une rumeur n'est jamais présentée comme un fait. Une nouveauté doit avoir une source datée < 21 jours.
3. **Pas de promesse de revenus irréaliste**, pas de « devenir riche », pas de chiffres de gains non sourcés.
4. **Indépendance** : jamais suggérer une affiliation à Anthropic, jamais utiliser leur logo ni la mascotte officielle.
5. **Jamais publier une vidéo défectueuse** pour tenir la cadence : mieux vaut 2 vidéos parfaites que 3 moyennes.
6. **Ne jamais simuler un succès** : un statut de publication vient toujours d'une réponse d'API.
7. **Secrets** : ne jamais lire `.env`, ne jamais afficher ni écrire une clé dans un fichier ou un log.

## Commandes du pipeline (dans l'ordre)
```
npm run fm -- veille                      # collecte des sujets -> data/veille/, data/backlog.json
npm run fm -- repo owner/nom              # faits GitHub réels (étoiles, licence, activité, SKILL.md)
npm run fm -- nouveau AAAA-MM-JJ <1|2|3> <slug>
npm run fm -- valider <id>                # schéma + règles éditoriales
npm run fm -- verifier <id>               # sources archivées + citations exactes + faits GitHub
#   -> sous-agent `verificateur` : contrôle du SENS, puis `fm verdict <id> <aN> ok|ko --note …`
npm run fm -- capture <id> <url> <nom.jpg> [--selecteur css]   # si une capture d'écran aide
npm run fm -- voix <id>                   # ElevenLabs (jamais --local pour une vidéo publiable)
#   (humain, hors production) voix-infos : modèles et voix du compte ; essai-voix : comparer voix et modèles
npm run fm -- rendu <id>                  # vidéo 1080x1920 + planche contact
npm run fm -- qc <id>                     # contrôle qualité ; puis revue visuelle de planche.jpg :
npm run fm -- qc <id> --visuel ok --note "…"   # (ou --visuel ko et corriger)
```
`revue`, `approuver`, `publier`, `stats` sont lancés par les workflows GitHub (identifiants de publication
non accessibles à l'agent de production).

## Mode automatique (GitHub Actions)
Les permissions sont celles de `.claude/settings.json` (+ `--allowedTools` du workflow), en mode « don't ask » :
- lire : Read, Glob, Grep (jamais `cat`) ; écrire : Write, Edit (dans `episodes/`, `data/`, lexique, prononciation) ;
- web : WebFetch, WebSearch (jamais `curl`) ; faits GitHub : `npm run fm -- repo owner/nom` ;
- shell : uniquement `npm run fm -- …` (et `ls`, `git status/diff/log`). `node`, `cat`, `curl` et les scripts sont
  refusés **par conception** (l'agent lit des pages web et dispose de clés) : ne pas s'arrêter sur un refus, utiliser
  l'outil prévu ci-dessus.

## Où sont les choses
- `src/schema/episode.ts` : le contrat `episode.json` (lire les commentaires des champs).
- `episodes/<id>/` : un dossier par vidéo (episode.json, voix.json, verification.json, qc.json, sources/).
- `data/backlog.json`, `data/historique.json`, `data/apprentissages.md` (à lire avant d'écrire un script).
- `config/chaine.json` (identité, créneaux, voix), `config/lexique.txt` (mots techniques acceptés).
- `video/` : moteur Remotion (scènes, Ecto). Ne pas modifier le personnage sans mettre à jour
  `docs/BIBLE-VISUELLE.md` puis regénérer les matcaps (`npm run matcaps`) et les planches (`npm run bible`).

## Moteur éditorial Studio Phantom (2026-11-26)
- Lire `STUDIO_PHANTOM_KNOWLEDGE.md` avant de produire ; le compléter après chaque vidéo. `STUDIO_PHANTOM_ANALYTICS.md` = performances réelles.
- `npm run fm -- idees <fichier.json>` classe ≥ 10 idées notées /100 ; `npm run fm -- hook "…" "…"` note des accroches /100 (aide au tri).
- Skills externes installées (texte pur, relues) : voir `docs/SKILLS-EXTERNES.md`. N'en installer aucune autre sans relecture complète
  (une skill est une consigne : pas de scripts, pas de commande réseau, pas de lecture de `.env`, pas de consigne commerciale).

## Skills
- `veille-claude` : trouver, vérifier et noter les sujets du jour.
- `ecrire-episode` : écrire un `episode.json` excellent et sourcé, puis le produire.
- `produire-journee` : orchestrer les 3 vidéos du jour de bout en bout.
- `radar-tendances` : Trend Radar (lundi et jeudi) ; `moteur-idees` : 10 idées /100, 5 hooks, script démonstration d'abord, packaging.
- `bilan-performances` : analyser les statistiques et mettre à jour `data/apprentissages.md`.
- `configurer-comptes` : une fois, dans une session locale `claude --chrome`, brancher comptes et clés avec le
  propriétaire (les valeurs secrètes ne passent jamais par la conversation : `.env` puis `fm secrets-github`).

## Ordres de Gabriel du 23 déc. 2026 (reel de comparaison)
- Lire `docs/ORDRES-REEL-23-DEC.md` : 5 améliorations (h à l) à appliquer dès le prochain lot non rendu et aux longues, contrôle de fluidité, et une vidéo test courte (`output/test-reel/`) à rendre entre deux lots. **Correction de Gabriel (23 déc.) : les personnages doivent rentrer ENTIERS dans le cadre (plans moyens par défaut, gros plans 1 sur 4 au plus), elle prime sur « plans plus serrés » ; contrôle de cadrage à ajouter.** **Langage familier DOSÉ (pas en spam) : 4 expressions maximum en C, 1 au plus en A et B, aucune dans les longues ; elle remplace l'ordre (b).** **Premiers plans : mouvement dès la 1re image, action en cours, question visuelle, 2 à 3 coupes en 4 s, 3 idées d'accroche écrites avant de rendre (voir le doc).** **PAUSE ordonnée par Gabriel (23 déc. soir, limites d'usage) : finir Ali, Curie et Zidane seulement, puis ne plus rien lancer (voir la fin du doc).**

## Ouverture de TOUTES les vidéos (Gabriel, 28 déc. 2026)
- Shorts, reels, longues, séries, sans exception : lire `docs/OUVERTURE-HOOK-ET-CAMERA.md`. Hook propre à l'histoire (jamais « Dans cette ville… »), puis caméra « drone de course » : très large, elle plonge vite et se rapproche jusqu'au héros en 8 à 9 secondes.
- **Bouche calée sur la voix**, dans toutes les vidéos : `scripts/bouche.py` après chaque voix, puis son contrôle `juge` avant tout rendu (la bouche suit le vrai son, fermée dans les silences).

## Le Dernier Prénom : la même construction à chaque épisode (Gabriel, 31 déc. 2026)
- Recette validée avec l'épisode 1, à garder pour tous : (1) première image = le moment le plus fort de la fin, déjà en cours ; (2) une question en une phrase, posée dans les 7 premières secondes ; (3) retour en arrière avec le carton « … plus tôt » ; (4) scènes courtes, un retournement et une entrée épique au milieu ; (5) on rejoint la première image ; (6) la réponse à la question seulement dans la dernière scène ; (7) dernière image = un nouveau mystère. Entre 1 min 40 et 2 min.
- Mouvements : gestes humains (`scripts/mouvement/acteur.py`), déjà validés. Modèle : `docs/DERNIER-PRENOM-EP1-V5.md`.
- **Combats et cadrage validés avec l'épisode 3 (« C'est parfait »), à garder pour la suite :** combats avec de vrais mouvements captés (`scripts/mouvement/combats_quatre.py`, moteur `duel.py`), corps qui s'envolent, décor qui casse, effet manga sur les plus gros coups, impact calé sur le son ; personnages entiers dans les plans moyens (`entier` dans `souple/outils.ts`, contrôle `scripts/mouvement/cadrage.mts`) ; rue vivante ; scintillement ≤ 25 % (`eclats.py`).
- **Orchestration (Gabriel, épisode 5, version 3, VALIDÉE le 1er janvier 2027 ; elle prime sur le retour en arrière et sur la durée ci-dessus) :** « trop long », « ça se coupe direct, on ne comprend rien ». 1 min 30 au plus ; l'histoire dans l'ordre ; environ 40 plans au plus, de longs plans qui suivent l'action ; on voit chaque personnage ARRIVER (par une porte, un escalier), jamais apparaître ; une ombre balaie l'image quand on change de lieu. Musique : 6 morceaux longs au plus, fondus entre eux, plus bas (−22 à −25 LUFS).
- **Premier plan (Gabriel) :** beau comme une affiche (lune géante, tour gothique, avenues de lumière, brume), jamais des cubes bleus sur du noir. Modèle : `panorama` dans `souple/etages.ts`.
- **Lieux (Gabriel, épisode 5) :** montrer d'abord où ils vont, puis changer souvent de lieu et de couleur (entrer, monter, traverser), jamais un épisode entier dans le même décor. Modèle : `souple/etages.ts`.
- Gabriel a demandé de lancer les épisodes suivants à la suite : lui envoyer chaque épisode terminé, rien n'est publié sans son accord.

## Miniatures « putaclic » (Gabriel, 1er janvier 2027)
- Pour TOUTES les miniatures : gros texte rouge en « !!? » (liseré blanc, contour noir), rond rouge, flèche rouge, image penchée et angle de caméra abusé (très grand angle, au ras du sol). Outil : `scripts/miniatures/putaclic.py`. Il remplace la règle « texte blanc ou jaune ». Le texte reste vrai : il montre quelque chose qui est dans la vidéo.

## Le Dernier Prénom : une musique de fond par scène (Gabriel, 1er janvier 2027)
- Chaque scène a sa musique, selon l'émotion : combat = la funk de Gabriel (sa basse tombe pile sur le premier gros coup) ; émotion = piano et cordes ; drôle = cordes pincées ; entraînement = musique motivante ; plus tension, mystère et espoir. Outil : `scripts/longue/ambiance.py` (découpage par épisode dans `scenes`). Elle se pose en dernier, sur la vidéo sans musique, sans refaire les images.
- La musique reste au moins 10 dB sous la voix. Le MP3 de la funk ne va jamais seul dans le dépôt.

# Le Dernier Prénom, épisode 1 : « Cent jours » (proposition du 28 décembre 2026)

**En attente de l'accord de Gabriel.** Aucune voix, aucun rendu vidéo, rien de publié. Remplace les premières secondes du scénario (`docs/DERNIER-PRENOM-SCENARIO.md`).

## Cinq accroches
1. **Ce soir, j'ai provoqué un homme qui n'a pas d'ombre.** (conseillée)
2. Un seul doigt. C'est tout ce qu'il a utilisé contre moi.
3. J'ai cent jours pour battre un homme que personne n'a touché.
4. Cet homme n'a pas d'ombre. Et moi, je l'ai appelé « le manteau ».
5. Il m'a mis douze coups. Le pire, c'est ce qu'a fait ma sœur.

## Titre
Il n'a pas d'ombre… et je l'ai provoqué (Le Dernier Prénom, épisode 1)

## Le déroulé (1 min 40, dont environ une minute de combat)
| Moment | On voit | On entend |
|---|---|---|
| Ouverture | Drone de course : du ciel, la caméra plonge dans la rue des Néons, frôle les enseignes et fond sur Minuit, seul dans son rond violet : rien au sol sous lui | MAËL : Ce soir, j'ai provoqué un homme qui n'a pas d'ombre. |
| La règle | Un homme tombe à genoux. Son prénom, écrit dans son ombre, s'éteint. L'ombre du gagnant rétrécit | MAËL : Ici, tu perds, on te prend ton prénom. Plus ton ombre est petite, plus t'es fort. |
| Maël et Elma | L'ombre de Maël couvre la façade, il en est fier. Elma fait l'oiseau avec ses mains | MAËL : T'as vu mon ombre ? ELMA : Ben justement. |
| Il arrive | *Ting.* Une file de gens gris derrière un manteau noir | ELMA : Il a pas d'ombre, lui. MAËL : Hé, le manteau ! |
| Combat 1 | Un seul doigt arrête son poing | (musique) |
| Combat 2 | Douze frappes à pleine vitesse. Minuit ne bouge pas les pieds | |
| Combat 3 | Une pichenette : Maël traverse la laverie, puis l'arrêt de tram. Page « BOUM » | |
| Combat 4 | Il se relève, il court sur le mur, uppercut : le chapeau s'envole. La seule touche du combat | |
| Combat 5 | LES DOUZE COUPS, un *ting* avant chacun, la rue s'ouvre un peu plus à chaque fois | |
| Le choix | Le gant descend vers l'ombre de Maël. Elma se met devant | ELMA : Prends le mien ! |
| Le prix | Le prénom d'Elma s'éteint, elle devient grise | MINUIT : Cent jours. MAËL : J'arrive, Elma ! |
| La suite | Un bol de nouilles se pose devant lui, l'horloge passe à 99 | MAMIE : T'as touché son chapeau. T'as mangé ? MAËL : La suite m'a fait mal. C'est sur la chaîne. |

## Ce qui change par rapport à l'ancien essai
- Corps, coups, aura et décor qui casse : le style du combat validé le 27 décembre (v3 « aura »).
- **Plus rien au-dessus des têtes : le prénom est écrit dans l'ombre, au sol.** Quand il s'éteint, on a perdu.
- Minuit refait : haut-de-forme, manteau doublé de violet, gants blancs, prénoms volés en médailles d'or, visage froid.

## Ce qu'il faut
- Une seule réplique à enregistrer (la première, environ 130 signes). Les autres voix de l'épisode sont prêtes.
- La musique funk « Impacto Mandalão » : elle n'est pas dans le dépôt (public), Gabriel doit la renvoyer.
- D'abord un extrait du duel de 15 à 20 s à lui montrer (sa règle), puis l'épisode entier.

Images : `npx tsx scripts/mouvement/rendre.ts paquet <p>` puis `npx tsx scripts/mouvement/episode1.ts <p> <dossier> 1 a,b,c,d` (personnages dans `souple/persos.ts`, scènes dans `souple/Episode1.tsx`). Captures de mouvement : dépôt public `una-dinosauria/cmu-mocap`, à cloner dans le dossier donné par `BASE_CMU`.

## Extrait du duel (28 déc. 2026), à valider par Gabriel
`extrait_duel_SANS_MUSIQUE.mp4` : version 3, 13 s, 1080×1920, 60 i/s, bruitages seuls. Tous les coups tombent déjà sur les demi-temps de la funk (176 à la minute) : il suffira de poser le MP3.
Chorégraphie `scripts/mouvement/duel_minuit.py`, scène `souple/duel.ts` et `DuelMinuit.tsx` (composition `DuelMinuit`, `COMPO=DuelMinuit` avec `rendre.ts`), son `scripts/longue/son_duel_minuit.py`.

**Retours de Gabriel (29 déc.)** : « les décors, c'est beaucoup trop vide » ; « plus d'énergie dans les déplacements, on voit le slow-mo, faut que ça se téléporte à la limite, faut que ça envoie ».
Appliqué : `souple/quartier.ts` (étal, taxi, passants, arbres, enseignes, métro aérien, laverie meublée ; tout tremble et casse), plus aucun ralenti, téléportations (`TELES`), coups devant et derrière, douzième coup tombé du ciel. À garder pour tout l'épisode.

**Retours de Gabriel, suite (29 déc.)** : les coups « n'ont aucun impact réel, il faut vraiment que ça tape » ; Minuit « est nul, faut un mec qui fasse peur » ; Maël « fin d'arc, un mec qui a de l'aura, cheveux et style un peu changés, un truc qui bouge » ; les effets manga « spawnent de nulle part, plus incrusté : à l'impact, l'image se transforme en mode BD ».
Appliqué : corps projetés, pliés, écrasés, Minuit compris ; `spectre()` et `maelF()` dans `souple/persos.ts` ; `souple/Manga.ts` (l'image bascule en BD depuis le point de contact, le mot est planté dans le décor). Plus jamais de page blanche. Limite tenue : 3 flashs par seconde au plus.

## Épisode 1 entier (29 déc. 2026)
Gabriel, sur l'extrait du duel v3 : « Exceptionnel ». L'épisode entier garde ce style. Durée : 1 min 00. **Rien n'est publié sans son accord.**

| Temps | Scène | Fichiers |
|---|---|---|
| 0 à 8,6 s | Drone vers Minuit, le prénom d'Hugo arraché, l'ombre d'Iris qui rétrécit | `souple/dialogues.ts` (S1) |
| 8,6 à 18,8 s | L'ombre de Maël, l'oiseau d'Elma, le ting, « MONSIEUR MINUIT » | S2 |
| 18,8 à 25,9 s | Le duel validé, jusqu'à l'uppercut | `souple/duel.ts` |
| 25,9 à 34,5 s | Deuxième phase : ils disparaissent, le taxi, la rafale de Maël | `souple/phase2.ts` |
| 34,5 à 40,0 s | Les Douze Coups | `souple/duel.ts` |
| 40,0 à 60,3 s | « Prends le mien ! », « Cent jours. », les nouilles, 100 puis 99 jours | S3 |

Fabrication : `scripts/mouvement/scenes_prenom.py --cuire` et `duel_minuit2.py --cuire` (poses), `scripts/longue/voix_prenom.py` (voix, puis `bouche.py` écrit et juge), `scripts/longue/son_prenom1.py` (bruitages, voix, funk), composition `EpisodeUn` avec `rendre.ts`.
La funk « Impacto Mandalão » a été fournie par Gabriel le 29 décembre. Elle ne va jamais seule dans le dépôt.

## Retour de Gabriel sur l'épisode entier (29 déc. 2026) : refusé comme épisode 1
« Il faut des émotions dans la voix, qu'il y ait un scénario » ; Maël doit crier quand sa sœur est emmenée ; le grand combat est « un boss final » ; à l'épisode 1, Maël n'est pas entraîné et tombe en un coup.
- `episode1_SANS_MUSIQUE.mp4` devient la matière du **duel final** de la série, plus l'épisode 1. Le look final de Maël est gardé pour ce moment.
- Nouveau scénario de la série : `docs/DERNIER-PRENOM-SCENARIO-V3.md` (6 épisodes). En attente de l'accord de Gabriel.
- Nouvel épisode 1 joué en audio, sans image : `episode1_volet_AUDIO.mp4` (`scripts/longue/audio_volet.py`, prises dans `histoires/voix/longue-prenom-v3/`). **Aucune image avant son accord sur l'histoire et les voix.**

## Scénario V4 validé, fin B (29 déc. 2026)
`docs/DERNIER-PRENOM-SCENARIO-V4.md`. L'audio de l'épisode 1 est refait dans ce sens (3 min 13) : `episode1_volet_AUDIO.mp4`, prises dans `histoires/voix/longue-prenom-v4/`. Prochaine étape après l'accord de Gabriel sur les voix : les images.

## Épisode 1 « Le volet » en images (29 déc. 2026), en attente de l'avis de Gabriel
`EPISODE_1_LE_VOLET.mp4` : 2 min 38 (version retouchée du 31 déc.), 1080×1920, 30 i/s. Voix validées par Gabriel (« très très bien »). Rien n'est publié.
- Poses : `BASE_CMU=<captures> python3 scripts/mouvement/scenes_volet.py --cuire`
- Son, voix seule et minutage : `scripts/longue/audio_volet.py <prises> <mixage.wav> <dossier>`, puis `scripts/bouche.py` (écrit, juge)
- Scènes : `souple/volet.ts`, composition `EpisodeVolet` (`COMPO=EpisodeVolet` avec `rendre.ts`)
- Visages : `larmes` et bouche `triste` dans `souple/visage.ts`

## Version retouchée (31 déc. 2026), en attente de l'avis de Gabriel
- Retours appliqués : plan final qui donne envie (l'ombre d'Elma ouvre les yeux), souvenir de la mère, Minuit annoncé, plus grand et plus grave, départ d'Elma refait, 2 min 38 au lieu de 3 min 13, écharpe immobile dans la chambre.
- **Mouvements validés par Gabriel** : vrais gestes humains lus par Blender (`scripts/blender/gestes.py`, bibliothèque CC0), posés par `scripts/mouvement/acteur.py`. À garder pour toute la série.
- Contrôles : corps qui ne se traversent pas (`scenes_volet.py`), 1 flash par seconde au plus, son à -17,5 LUFS et -3,6 dBFS.

## Nouvelle histoire (31 déc. 2026) : **épisode 1 validé par Gabriel**, publication pas encore demandée
Il a refusé l'ancienne : « mauvaise histoire », premier plan pas assez fort, pas de question tenue jusqu'à la fin, arrivée de Minuit pas assez épique. Scénario validé (« Vas-y go ») : `docs/DERNIER-PRENOM-EP1-V5.md`.
- `EPISODE_1_LE_VOLET.mp4` : 1 min 53. On ouvre sur la fin (le volet explose), retour en arrière, Minuit sort de l'ombre de Maël, la réponse arrive dans la dernière scène.
- Scènes : `souple/volet.ts` (CHUTE_A et OUV pour l'ouverture, R4 pour Minuit) ; retour en arrière et « Dix minutes plus tôt » : `EpisodeVolet.tsx` ; poses `r1 r2 souv r4 chute d2` ; son `scripts/longue/audio_volet.py`.
- 5 répliques neuves (80 à 84). Toutes les autres prises étaient déjà validées.

## Musiques de fond (1er janvier 2027)
Une musique par scène, demandée par Gabriel : `scripts/longue/ambiance.py 1`. Images identiques, voix au moins 11 dB au-dessus de la musique, −17,5 LUFS. La version sans musique est le fichier précédent dans l'historique git.

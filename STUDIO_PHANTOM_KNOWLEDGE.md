# Studio Phantom — base de connaissances permanente

Lire en début de production ; compléter après chaque vidéo. Chaque entrée : une ligne, datée, avec sa source. Pas de doublon.
Studio Phantom = Studio Fantôme (identité à l'écran inchangée : nom « Studio Fantôme », avatar Ecto, direction artistique et personnage identiques).

## Tendances détectées
- 2026-11-26 — Les **skills pour agents** (SKILL.md) explosent en nombre et en étoiles : `coreyhaines31/marketingskills` (plus de 62 000 étoiles), `ponytail` (plus de 199 000), `graphify` (plus de 153 000), `archify` (plus de 100 000), `caveman` (plus de 123 000) ; chiffres relevés par `fm repo` le 26/11. Phase : croissance / pic. Angle d'avance : démonstrations mesurées, pas des listes.
- 2026-11-23 → 26 — Claude Code sort une version par jour ou presque (2.1.327 → 2.1.332) ; sujets récurrents : hooks et confiance du dossier (2.1.329), `/tasks` (2.1.329), skills et commandes shell au chargement (2.1.332). Frein éditorial : la règle anti-doublon bloque une actu changelog si la source a déjà servi (< 60 jours).
- 2026-11-24 — Retrait annoncé de Claude Opus 4.5 (release notes). 2026-11-18 → 20 — introduction en bourse d'Anthropic (actu d'entreprise : faits seulement, aucun conseil financier).
- 2026-11-12 — Claude Managed Agents auto-hébergés ; 2026-11-09 — Claude Fable 5.2 (traités ; voir historique).
- Non lu faute d'accès public : X, TikTok, Instagram, Product Hunt (le radar ne lit que des pages publiques sans connexion).

## Meilleures idées en réserve (classement `data/idees/2026-11-26.json`)
1. Expérience « même tâche avec et sans ponytail » (G, 83) — voir `data/idees/2026-11-26-concepts.md`.
2. Reviewer de code `alibaba/open-code-review` (D, 78). 3. Audits de page de conversion avec le skill `cro` (B, 76,5).
4. `caveman` — réduire les réponses et sorties d'outils (E, 75). 5. `graphify` — dépôt en graphe interrogeable (E, 74). 6. `archify` — schéma interactif (E, 74).

- 2026-11-30 — `erkamyaman/safe-anything` (relecteur de sécurité en Rust, MIT, plus de 900 étoiles, créé le 22/11) et `paperclipai/paperclip` (orchestration d'équipes d'agents, plus de 118 000 étoiles) : traités le 03/12. Source : `fm repo` du 30/11.

## Hooks et ouvertures
- **2026-12-08 (décision du propriétaire)** : fin de « Arrête de scroller » (utilisée du 23/11 au 11/12). Constat : 43 vidéos plafonnées à 550-700 vues TikTok, % vu médian YouTube ≈ 50 % ; seule « animated-shorts » (résultat concret annoncé d'emblée) a fait 12 168 vues. Nouvelle règle : le résultat d'abord, à l'écran dès la 1re image, accroche ≤ 12 mots différente à chaque vidéo, vidéos de 25-30 s, sujets grand public, plus de sujets « nouvelle version ».
- Les accroches « nom Claude + changement concret » font les meilleures actus (Fable 5.2 : 586 vues TikTok ; managed agents : 679). Signal, n = 3 (22/11).
- Outil : `npm run fm -- hook "…"` note une accroche /100 ; elle ne prouve pas la vérité, qui reste contrôlée par `fm verifier`.
- Interdits : commencer par « Un… / Voici… / Et si… / Aujourd'hui… », hyperboles, promesse de gains, piège à clics.

## Formats éditoriaux
- Découverte (matin), business (midi), actu (soir), 30 à 40 s, une seule idée, une question orale en fin de vidéo.
- Style visuel : caméra virtuelle bornée, tableaux hissés à la corde par Ecto (calme / sec / en galérant), plongées d'Ecto sur 1 à 2 phrases percutantes, visage qui change toutes les ~2 s, un seul bruitage par tableau, intro sans bruitage.
- Idée de service (business) : toujours « idée à tester », jamais un revenu promis ; distinguer automatisable / humain / coûts / limites.

## Erreurs à éviter (vécues)
- Citation trop courte qui ne prouve pas le fait (affirmations a6/a9 du 25/11) : copier jusqu'au mot qui prouve (« Remotion », « faire un court »).
- Généraliser une portée (« Claude Desktop **et hôtes non interactifs** », 25/11) ; dire « cette semaine » pour un lundi qui suit un vendredi ; écrire « créé le … » sans preuve de date de création.
- Présenter comme nouveau ce qui ne l'est pas (« maintenant » doit rester vrai).
- Compter sur le MP4 d'un run interrompu : les MP4 et la voix ne sont pas versionnés → un épisode « rendu » sans fichier doit être refait.
- Plusieurs boucles de rendu en même temps : elles se marchent dessus ; une seule file.
- L'agent de production est refusé quand le crédit Claude est épuisé (25 et 26/11) : un épisode terminé doit pouvoir partir sans lui.
- TikTok brouillon : l'API n'accepte aucune légende ; la description est à coller (page des légendes).

- Business (03/12) : le contrôle du sens refuse « le coût reste à ta charge » et « un humain valide » quand le README ne les dit pas ; reprendre une phrase exacte du README (ex. « Declare intent. Agents work. You verify the output. »). Une citation coupée par un lien Markdown/HTML n'est pas « trouvée » : citer l'extrait après le lien.
- Boucles shell (`for …`) refusées en mode automatique : lancer chaque `npm run fm -- …` séparément. Le sous-agent `verificateur` n'a pas Bash dans ce mode : il faut quand même le lancer (il lit l'épisode et les sources, et rend ses verdicts dans son rapport) ; l'agent de production enregistre ensuite ces verdicts tels quels (`fm verdict`). Le contrôle du sens n'est jamais fait par l'auteur du script (pour les journées du 4 au 10/12 le sous-agent n'a pas été lancé : corrigé le 08/12).
- Production du 06/12 : la date du changelog (3 déc.) peut différer de la date npm (2 déc., UTC) ; citer la date du changelog, vérifier la version avec `api:npm`. `comparaison` attend des objets `{nom, points[]}` et l'`accroche` est limitée à 140 caractères. Un seul rendu à la fois : lancer les rendus en série.

- Production du 07/12 : la release note Claude Platform du 03/12 (provider Terraform, bêta) se cite mot pour mot depuis la page des release notes (apostrophe typographique « We’ve »). Colère > 45 % : raccourcir la scène « limite » plutôt que changer le ton. Lundi sans Trend Radar ni `fm idees` : à lancer d'abord si le temps le permet. Sujets neufs utilisés : PiBot (w01fb0ss/PiBot), gstack (garrytan/gstack, office-hours), provider Terraform.

- Relecture indépendante du 08/12 (vidéos du 8 au 10/12, aucun fait inventé) : la voix ne dit pas « une seule commande » quand le terminal en montre deux (Clipy : `/plugin marketplace add` puis `/plugin install`) ; pour un ajout du changelog, dire où il s'applique quand la source le précise (« Run in background » : sessions Desktop, cloud et Remote Control).

- Production du 17/12 : quota ElevenLabs épuisé (8 crédits restants, ~74 requis par épisode) : la voix s'arrête et aucun épisode n'est publiable ; vérifier le quota avant d'écrire une journée. Le vérificateur refuse « appli par appli » quand le README parle d'une liste finale, « sauvegarde » quand l'outil l'exige seulement, et un « Interdit » plus fort que « Do not use it ». Sujets neufs : Clean_your_phone, explainer-video, claude-multi-desktop.

- Production du 24/12 : le QC refuse une voix < 24 s (21,9 et 22,4 s à 73 et 71 mots) : viser ≥ 78 mots dès l'écriture. Le vérificateur refuse un ordre non sourcé (« puis »), « exacte » quand la source dit « can point at », « un humain vérifie » quand la source dit seulement « check in seconds ». Dépôts « *-mcp-kit » à étoiles identiques le jour de leur création : écartés. Sujets neufs : gamedev-craft, claude-watch-video, ReelCue (hook ep.1 : « Ton agent audite ton jeu en suivant le parcours d'un joueur. »).

- Production du 25/12 (faite le 22/12) : « bande-annonce » et « lancement » déclenchent la règle « nouveauté » de `fm valider` (dire « vidéo de démo ») ; citer le README via `raw.githubusercontent.com` (la page `tree/…` ne contient pas tout) ; Claude Duet n'est pas disponible en France ni dans l'EEE (centre d'aide, 22/12) : ne pas le proposer au public français ; `fm capture` a échoué (« reading 'type' ») sur un squelette vide. Sujets neufs : Cinetic, plugin small-business, Claude 3D Builds (annonce du 21/12).

- Production du 26/12 (faite le 23/12) : la plongée d'Ecto sur la 1re scène peut masquer un instant le résultat écrit à l'écran (« Sonnet 5.6 ») : à surveiller à la revue visuelle. Sujets neufs : Just Add Z, Immersive Section, Sonnet 5.6 par défaut en gratuit.

- Production du 27/12 (faite le 24/12) : le vérificateur refuse « étudie la vidéo » quand le README limite l'étude à une minute, et une citation tronquée qui ne contient pas le mot prouvé ; pour un skill, dire « installe ce skill » avant « colle un lien ». Liste : `etat` accepte seulement ok, non ou neutre. La fumée de la colère rend le titre de scène presque illisible. Sujets neufs : claude-copy-style, Claude Design (visuels pour un commerce), messages entre projets Claude (bêta).

- Production du 28/12 (faite le 25/12) : quota ElevenLabs de nouveau à 0, 3 épisodes vérifiés restés à l'étape `voix` (comme le 17/12) : à surveiller avant qu'il soit vide. Le vérificateur refuse une citation arrêtée avant le mot qui prouve (« until you tap » sans « Allow », « counts toward your plan » sans « usage limits », « Don't rely » perdu) et exige les plateformes à l'oral (« iPhone et Android »).
- Reprise du 28/12 (26/12) : quota ElevenLabs revenu, 3 épisodes publiables. 79 mots ont donné 23,6 s (sous le minimum de 24 s) : viser ≥ 82 mots. La plongée d'Ecto sur la 1re scène `comparaison` cache en partie le résultat écrit (widget, dictée).

- Production du 29/12 (faite le 26/12) : `fm capture` échoue toujours (« reading 'type' »), y compris sur une page GitHub. Le vérificateur refuse une citation qui omet le nom prouvé (« Katana »), « sous les cerisiers » pour « cherry blossoms », un prérequis partiel (Node oublié) et un titre qui généralise (« tes applis »). 81 mots ont donné 23,5 s : viser ≥ 84 mots. Sujets neufs : dotta-experiments, tâches en mode vocal, transfert de fichiers par les connecteurs.

## Résultats des expériences
- Montage dynamique + nouvelle ouverture : en cours, aucune conclusion (voir `STUDIO_PHANTOM_ANALYTICS.md`).
- Question orale de fin : en cours (commentaires à suivre).

## Nouveaux outils et skills intéressants
- Installés (relus, texte pur) : voir `docs/SKILLS-EXTERNES.md` — `viral-*`, `remotion-motion-graphics`, `social`, `copywriting`, `content-strategy`, `marketing-psychology`, `marketing-ideas`, `analytics`, `hook-anatomy`, `trend-radar`, `platform-fluency`, `read-the-room`, `content-autopsy`, `repurpose-engine`, `voice-matching`.
- Refusés : Melvynx/video-agent-skills et la partie vidéo/éditeur de scrollmark/social-skills (shell libre, clés dans `.env`, installateurs `curl | sh`).
- Outils maison : `fm idees`, `fm hook`, `fm veille`, `fm repo`, skills `radar-tendances` et `moteur-idees`.

## Enseignements des analytics
- Voir `STUDIO_PHANTOM_ANALYTICS.md` (relevé du 25/11) et `data/apprentissages.md`. Rien de conclu sur moins de 3 vidéos.

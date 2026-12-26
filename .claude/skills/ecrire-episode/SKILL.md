---
name: ecrire-episode
description: Écrit et produit un épisode de 25 à 30 s (episode.json) pour TikTok et YouTube Shorts à partir d'un sujet vérifié — angle, accroche, script, storyboard, sources avec citations exactes, textes de publication — puis enchaîne validation, vérification, voix, rendu et contrôle qualité. À utiliser pour toute nouvelle vidéo ou pour corriger une vidéo existante.
---

# Écrire et produire un épisode

## 0. Avant d'écrire
- Lire `data/apprentissages.md` (ce qui marche / ne marche pas) et les 10 dernières entrées de
  `data/historique.json` (ne pas répéter un angle ou une accroche récents).
- Ouvrir chaque source primaire (WebFetch). Pour un dépôt : `npm run fm -- repo owner/nom`.
  Relever les **phrases exactes** qui prouvent chaque fait : elles deviendront les `citation`.

## 1. Angle
Une seule idée forte, concrète, utile pour un francophone qui utilise (ou veut utiliser) Claude.
Formule : « [bénéfice concret] grâce à [outil / fonction] en [effort faible] ». Pas de liste fourre-tout.

## 2. Ouverture et accroche (les premières secondes) — la partie la plus importante
Le spectateur décide de rester ou de swiper en 1 à 2 secondes.

**Ligne du propriétaire du 2026-12-08 (toutes les vidéos publiées à partir du 12/12) — « le résultat d'abord » :**
Constat chiffré : 43 vidéos bloquées à 550-700 vues TikTok (le premier groupe de test décroche), la seule à 12 168 vues
annonçait d'emblée un résultat concret et impressionnant. Donc :
1. **Plus jamais** « Arrête de scroller », « Regarde ça », « Tu scrolles bêtement », « Mais heureusement, je suis là »
   (`fm valider` les bloque) : les abonnés reconnaissent la formule et swipent. **Chaque accroche est différente** des
   10 dernières (lire `data/historique.json`) : pas deux vidéos de suite avec le même début de phrase.
2. **La 1re phrase dit le résultat**, ≤ 12 mots (14 = refus), compréhensible par quelqu'un qui ne code pas :
   « Cette IA te fait un site complet pendant que tu dors. », « Claude a corrigé 300 photos floues en une commande. »
   Vraie et sourcée (jamais un résultat que la vidéo ne montre pas, jamais de gains promis).
3. **La 1re scène MONTRE le résultat dès la 1re image** : de préférence une `capture` du résultat réel (page, appli,
   rendu, sortie), sinon `comparaison` avant/après, `chiffre`, `terminal` ou `code` (types permis en 1re scène).
   Le type `accroche` (texte seul) ne sert plus que si aucun visuel du résultat n'existe ; jamais « ARRÊTE DE SCROLLER » à l'écran.
4. Scène 1 en ton `normal` (énergique, pas de cri) : la colère d'Ecto vient plus tard, jamais dans les 3 premières secondes.
5. La fiche du dépôt (`repo` : étoiles, licence) passe **à la fin**, en une scène courte, jamais en 2e scène.
- **Aucun bruitage pendant la colère** (retour du propriétaire : ni tension, ni grognement, ni fumée, ni crépitement) ; restent le soupir du calme, le « poof » des objets, le lancer et l'impact.
- **Aucune musique de fond** (`config/chaine.json > musique.fichier` = null).
- **Pas de blanc** : phrases courtes qui s'enchaînent, **pas de points de suspension**, pas de scène muette.
- « maintenant » doit rester vrai : nouveauté datée < 21 jours, ou capacité réellement disponible aujourd'hui.
  On n'annonce jamais un bénéfice que la vidéo ne donne pas : ce serait un piège à clics.

**Le bénéfice qui suit l'ouverture** est l'accroche du sujet : il doit **créer un manque** (curiosité, enjeu,
surprise) que seule la suite de la vidéo comble, et rester **vrai et sourcé** (pas de piège à clics).

**Méthode obligatoire, tous les jours (Trend Radar ou non, mode automatique compris) — elle porte sur `accroche`,
la 1re phrase qui dit le résultat :**
1. Écrire **5 accroches candidates** (≤ 12 mots chacune), chacune avec un levier différent (liste ci-dessous).
2. Les noter et les enregistrer en une commande :
   `npm run fm -- hook --episode <id> "<accroche 1>" "<accroche 2>" "<accroche 3>" "<accroche 4>" "<accroche 5>"`
   (écrit `episodes/<id>/accroches.json`). Juger aussi la *vérité* : chaque fait doit être sourcé.
3. Garder la meilleure dont chaque fait est prouvé, la copier dans `accroche` (et au début de la voix de la scène 1).
   Si ce n'est pas la mieux notée, dire pourquoi dans le bilan. Changer d'accroche plus tard = relancer `fm hook --episode`
   avec la nouvelle parmi les 5.
4. `fm valider` et `fm qc` **refusent** une vidéo (publiée à partir du 29/12/2026) sans ce fichier, avec moins de 5 candidates
   distinctes, ou dont l'accroche n'est pas parmi elles. Le bilan cite l'accroche retenue et les 4 autres.

**Leviers qui marchent :**
- Erreur / risque : « Tu fais sûrement cette erreur avec Claude Code. »
- Contre-intuitif : « Claude écrit du code… pour se piloter lui-même. »
- Résultat concret et chiffré : « Ce skill gratuit crée une landing page en une seule commande. » (si vérifiable)
- Secret / méconnu : « Presque personne n'utilise cette commande de Claude. »
- Avant / après : « Avant, 2 heures. Maintenant, une seule commande. »
- Interpellation ciblée : « Freelance ? Cette idée de service peut te rapporter des clients. »
- Boucle ouverte : « Le dernier point change tout. » (seulement si le dernier point est vraiment le plus fort)

**À bannir dans l'accroche du sujet** (trop mou, on swipe) : commencer par « Un… », « Une idée de… », « Et si… »,
« Voici… », « Aujourd'hui… », une simple définition, ou une phrase qui ne dit pas pourquoi ça me concerne.
Exemples à ne plus faire → version forte :
- « Un agent open source qui utilise ton iPhone comme toi. » → « Ton iPhone peut maintenant se servir tout seul. »
- « Un audit SEO pour un petit commerce, avec Claude Code. » → « Ce commerce perd des clients sur Google. Claude Code trouve pourquoi. »
- « Quatre modèles Claude portent désormais un filigrane de texte. » → « Ton texte écrit par Claude est maintenant repérable. »

**À l'écran :** la scène 1 montre le résultat (capture, avant/après, chiffre) ; la scène 2 explique comment on l'obtient.
Le visuel bouge dès la 1ʳᵉ seconde (pas d'écran fixe). Dans les 5 secondes qui suivent, la **promesse** dit ce qu'on
va gagner à rester (« En 30 secondes, je te montre comment. »).

## 2 bis. Personnalité d'Ecto (signature depuis 2026-11-27) — lire `docs/PERSONNALITE-ECTO.md`
Ecto parle comme un pote sans filtre : familier, provocateur, parfois vulgaire (« mon reuf », « frérot », « t'es sérieux ? »,
« TDC », « putain »), il engueule le spectateur… puis redevient adorable avec un accessoire de réconfort. Le contraste fait la
signature : **chaque vidéo** a au moins un accès de colère et un retour au calme, sauf sujet grave (alerte, sécurité) où on
reste `calme`/`normal`. Les faits, sources et citations restent identiques : seul le ton change.
- **Ouverture** : depuis le 2026-12-08, pas de colère en scène 1 (le résultat d'abord, voir §2). Le premier accès de colère arrive
  au milieu (une réaction sur un piège ou une erreur courante), suivi d'un retour au calme avec accessoire. Vidéo courte : 1 seule furie suffit.
- **Le ton de voix est PAR SCÈNE** (`ton` : normal | doux | enerve | furie, déduit de `fantome.colere` sinon) : un cri et le retour
  au calme sont donc dans deux scènes différentes. Une scène de cri = 1 à 2 phrases courtes en MAJUSCULES avec `?!`.
- **Accessoire** : `npm run fm -- accessoires` donne les moins utilisés ; en choisir un **différent des 3 dernières vidéos**, le
  donner au retour au calme (`"colere": "calme", "accessoire": "the"`), un seul à la fois, jamais deux fois dans la vidéo.
- **Lancer** (`temps_forts: [{"sur_mot": "FRÉROT", "lancer": "fissure"}]` dans une scène `furie` où il tient un objet lançable) :
  **la vitre casse 1 ou 2 fois par vidéo, jamais plus** (bonnet de Noël compris ; pas obligatoire dans toutes) ; `brise` (écran brisé) réservé aux grands moments.
- **Rythme** : ≤ 3 furies, ≤ 2 lancers (vitre cassée 1-2 fois max), colère ≤ 45 % de la narration, ≥ 30 % de narration calme (les explications se font calmes).
- **Insultes** : naturelles et variées, pas à chaque phrase ; visent un comportement (« débile », « imbécile »), **jamais** un handicap, une
  origine, une orientation ; pas de mots enfantins (« patate », « cornichon », « nouille », « zombie »). `fm valider` le contrôle.
- **Surnoms** (frérot, mon reuf, mon gars…) : **2 maximum par vidéo** (avertissement de `fm valider` au-delà) ; varier les formules d'adresse ou s'en passer.
- **Saison** : du 1er décembre au 6 janvier Ecto porte un bonnet de Père Noël (automatique ; `saison: "aucune"` le retire). Il le balance vers la caméra au premier
  vrai accès de furie (ou à la demande : `chapeau: "jette"` dans `fantome` / `temps_forts`) et le remet au calme suivant.
- Gros mots : dosés (un ou deux par vidéo) ; l'agent ne pousse pas plus fort que ce que `bilan-performances` montre accepté.

## 3. Script (la voix)
- Français oral, tutoiement, phrases courtes (≤ 12 mots), débit ≈ 2,75 mots/s : **66 à 88 mots** au total (vidéo de 25 à 30 s,
  `config/chaine.json > duree` 24-32 s, contrôlé par `fm valider` et `fm qc`).
- Structure : résultat montré (0-3 s) → comment on l'obtient (2-3 scènes) → limite honnête en une phrase → question de fin.
  Couper tout ce qui ne sert pas le résultat : pas de présentation de la licence ou des étoiles à l'oral sauf si c'est le point fort.
- Expliquer simplement (« en gros », une analogie), comme un expert passionné. Jamais condescendant sur le fond : Ecto insulte comme un pote (voir 2 bis), il ne rabaisse pas.
- Mettre *entre astérisques* 1 à 3 mots-clés par scène (ils s'affichent en orange dans les sous-titres).
- Interdits : « Bonjour à tous », « aujourd'hui on va voir », superlatifs en série, promesses de gains,
  fait non sourcé, anglicisme inutile (garder les termes d'usage : repo, skill, prompt, workflow).
- Prononciation : si un sigle ou un mot anglais risque d'être mal lu, l'ajouter à `config/prononciation.json`.

## 4. Storyboard (`scenes[]`)
4 à 6 scènes de 3 à 7 s ; une scène = un visuel + une ou deux phrases.

| type | usage | champs clés |
|---|---|---|
| accroche | en premier seulement s'il n'existe aucun visuel du résultat | titre, surligne, sur_titre |
| repo | présenter un dépôt GitHub | nom, description, etoiles/licence/langage/mis_a_jour **copiés de `fm repo`**, points |
| terminal | une commande réelle | lignes (cmd / sortie / succes / commentaire) — seulement des commandes de la doc |
| code | un fichier réel (SKILL.md, config) | fichier, code (extrait réel), surligner |
| etapes | une méthode en 2-4 étapes | etapes[].titre / detail / icone / sur_mot |
| liste | avantages, checklist | items[].texte / etat / sur_mot |
| comparaison | avant/après, X vs Y | gauche, droite |
| chiffre | un nombre marquant sourcé | valeur, suffixe, legende |
| citation | phrase officielle marquante | texte (traduction fidèle), auteur |
| capture | montrer la vraie page | image (via `fm capture`), zoom, surlignage |
| titre | chapitre / transition | titre, icone |
| cta | toujours en dernier | titre, sous_titre, action |

- `sur_mot` fait apparaître un élément quand le mot est prononcé : l'image suit la voix.
- `fantome` (facultatif, un réglage par défaut existe pour chaque type) : `position` (centre, bas,
  bas-gauche, bas-droite, haut-droite, gauche, droite), `expression` (neutre, joie, surprise, clin, reflexion,
  determine, triste, amour, malicieux, chargement), `geste` (repos, salut, explique, pointer-haut,
  pointer-gauche, pointer-droite, pointer-toi, pouce, reflexion, celebre, presente, tape, haussement).
- `temps_forts` : 1-2 réactions d'Ecto sur un mot précis, ex.
  `{ "sur_mot": "gratuit", "expression": "joie", "geste": "pouce", "son": "ding" }`.
- Positions supplémentaires d'Ecto : `gros-plan` (il se rapproche de la caméra, scènes pleines : accroche, titre, cta)
  et `recule` (il laisse la place au visuel). Sans consigne, le moteur varie lui-même sa position et le relance
  à mi-scène : ne surcharge pas `fantome` quand ce n'est pas utile.
- **Mise en scène automatique (rien à écrire)** : si la scène 1 est un tableau (comparaison, chiffre…), il est affiché en entier dès la 1re image et Ecto reste en bas ; si c'est une `accroche`, Ecto fonce vers la caméra sur le premier mot mis en valeur ; chaque tableau (repo, étapes, liste, citation, chiffre, capture, code, terminal) est
  hissé à la corde par Ecto depuis un côté, tantôt fluide, tantôt d'un coup sec, tantôt en galérant (sueur) ;
  un seul bruitage quand le tableau est en place ; son visage change tout seul environ toutes les 2 secondes.
- **Plongées vers la caméra** : sur 1 ou 2 phrases vraiment percutantes (hors scène 1), ajoute un temps fort
  `{ "sur_mot": "…", "position": "camera", "geste": "attrape", "expression": "determine" }`. Pas plus de 2.
- Expressions supplémentaires utilisables dans `fantome` / `temps_forts` : `effort`, `doute`, `rire`, `waouh`.
- `humeur_musicale` (champ de l'épisode) : `mysterieuse` (curiosité), `energique` (révélation, nouveauté, défaut),
  `inspirante` (idée business, progression), `legere` (humour, astuce simple), `tension` (enjeu, avertissement).
  La piste (originale, générée par nos soins) évolue : intro → arpège → pulsation → montée → retombée.
- Mots à mettre en valeur : entoure-les d'*astérisques* (1 à 3 par scène) ; ils déclenchent un punch-in de
  caméra et un petit « pop » sonore. La caméra (zooms, travellings, panoramiques, micro-secousses) est
  automatique, déterministe et bornée : rien à écrire.
- Transitions : `glisse` par défaut, `zoom` pour une révélation, `flash` pour un choc, `balayage` pour une liste.
- Icônes : noms Lucide en PascalCase (Rocket, Terminal, Sparkles, Zap, Bot, Brain, Workflow, Puzzle,
  ShieldCheck, Clock, Euro, TrendingUp, FileText, FolderGit2, Plug, Search, Wrench…).
- Textes à l'écran courts : ce sont des repères, la voix porte l'explication.

## 5. Sources et affirmations
- `sources[]` : URL exacte, titre, type (officielle / github / documentation / presse / communaute),
  `date_publication` (AAAA-MM-JJ) si connue, `consultee_le` (ISO).
- `affirmations[]` : TOUT fait vérifiable du script ou de l'écran (fonction, chiffre, date, nom de modèle,
  prix, licence, compatibilité) → `texte` (tel que dit en français), `source`, `citation` = copie
  **exacte** (8-300 caractères, langue d'origine, sans retouche). `statut` reste `a_verifier`.
- Nombres (étoiles, prix) : venant de la source ou de `fm repo` le jour même ; à l'oral arrondir vers le bas
  (« plus de 190 000 »).
- Preuves vérifiées en direct par le code (à la place d'une citation textuelle) :
  `api:github:owner/repo:etoiles>=190000` (aussi `forks`, `licence`, `archive`, `fichiers_skill`,
  `jours_depuis_activite`) et `api:npm:<paquet>@<version>:publie=AAAA-MM-JJ` pour dater une version
  (ex. `api:npm:@anthropic-ai/claude-code@2.1.323:publie=2026-11-12`). Source correspondante :
  `https://github.com/owner/repo` ou `https://registry.npmjs.org/<paquet>`.
- Une « nouveauté » se prouve par une date : `date_publication` sur la source + une affirmation datée.
- Une opinion n'est pas une affirmation ; une promesse d'effet (« ça te fait gagner 3 h ») en est une :
  la sourcer ou la retirer.

## 5 bis. Moteur Phantom (idées, hooks, packaging)
Le sujet vient du classement `fm idees` (skill `moteur-idees`, lundi et jeudi). L'accroche (1re phrase, le résultat) est choisie
**chaque jour** parmi 5 versions notées et enregistrées avec `npm run fm -- hook --episode <id> "…" ×5` (voir §2) ; seul un hook
dont **chaque fait est sourcé** peut être retenu.

## 6. Publication
- `titre` ≤ 70 caractères, promesse claire, sans clickbait mensonger.
- `description_tiktok` : 1-2 phrases + une question pour lancer les commentaires. C'est la description TikTok
  **et** Instagram : le code y ajoute la mention d'indépendance et les hashtags (ne pas les écrire ici).
- `description_youtube` : 2-4 phrases utiles (sources et mention d'indépendance ajoutées automatiquement).
- `hashtags` : 2 à 4 tags **précis du sujet**, du plus précis au moins précis (#claudecode, #anthropic, nom de
  l'outil…). Le code ajoute lui-même #claudeai #ia, le tag du format (#astuce, #business, #actu) et, sur TikTok,
  #apprendresurtiktok : 5 hashtags au plus par plateforme. Les légendes TikTok prêtes à copier sont publiées sur
  la page `docs/legendes.html` (un brouillon TikTok ne peut pas recevoir de légende par l'API).
- `commentaire_epingle` (facultatif, recommandé) : une question courte à épingler sous la vidéo, ex. « Quelle tâche tu ferais
  apprendre à un autre modèle ? ». Elle apparaît dans la fiche de revue et sur la page des légendes (aucune API ne l'épingle seule).

## 7. Production (corriger puis relancer à chaque échec)
0. `npm run fm -- hook --episode <id> "…" "…" "…" "…" "…"` (les 5 accroches, §2 ; sans elles `valider` refuse)
1. `npm run fm -- valider <id>`
2. `npm run fm -- verifier <id>`, puis déléguer au sous-agent **verificateur** ; appliquer ses corrections
   (puis `verifier` à nouveau si le texte a changé).
   Le contrôle du sens n'est jamais fait par l'auteur du script : lance toujours le sous-agent, même en mode
   automatique. Dans ce mode il n'a pas Bash : il rend ses verdicts dans son rapport, et c'est toi qui les
   enregistres tels quels (`npm run fm -- verdict <id> <aN> ok|ko --note "…"`), sans en changer un seul. Si le
   sous-agent ne peut vraiment pas être lancé, fais le contrôle toi-même et écris-le en tête du bilan
   (« contrôle du sens non indépendant »).
   Une affirmation ajoutée ou reformulée après son passage (script rallongé parce que la voix est trop courte,
   fait corrigé) lui est renvoyée avant tout `fm verdict` : tu n'enregistres jamais un verdict qu'il n'a pas rendu.
3. `npm run fm -- voix <id>`
4. `npm run fm -- rendu <id>`
5. `npm run fm -- qc <id>` ; puis lire `episodes/<id>/planche.jpg` et contrôler : textes lisibles et sans
   débordement, rien de coupé, Ecto bien placé, visuels cohérents avec la voix. **Zoomer** sur les sous-titres
   (recadrer la planche en pleine résolution) : un espace manquant autour du mot en couleur (« deressources. »)
   ne se voit pas en miniature.
   Enregistrer : `npm run fm -- qc <id> --visuel ok --note "…"` (ou `--visuel ko`, corriger, relancer).
6. Orthographe : corriger les fautes ; n'ajouter à `config/lexique.txt` que des mots corrects.
Trois itérations au maximum : au-delà, abandonner le sujet (noter pourquoi) plutôt que livrer une vidéo moyenne.

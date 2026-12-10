# Régie — lot 20 (vidéo extra) : « Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi 😂 »

Short vertical 1080×1920, 30 i/s, 60–90 s, sketch d'humour absurde, narrateur à la 1re personne, **jamais triste**.
Récit et voix FAITS (ne pas les modifier) : `histoires/recits/humour-bakoutoubo.json`, minutage réel
`histoires/sorties/humour-bakoutoubo/minutage.json` (mots, scènes, `repliques[]` avec `qui`, `debut`, `fin`, `mot0`, `mot1`).
Mots indexés par scène : `npx tsx scripts/mots.ts humour-bakoutoubo`. Monde : `video/histoire/blocs/conte/bakoutoubo/`
(`mise_en_scene: "bakoutoubo"`, assembleur n° 39). Un SQUELETTE d'essai existe déjà (Decor.tsx, plans.ts, sons.ts, mise.ts,
enregistrés dans `scenes.tsx`, `plans-registre.ts`, `assembler-videos.ts`) : il compile et se rend ; remplace-le par la vraie mise en scène.

## DEUX VERSIONS seront rendues avec le MÊME monde — tout doit être calé sur les MOTS
1. `humour-bakoutoubo` : la voix de synthèse dit « Bakoutoubo ».
2. `humour-bakoutoubo-son` (récit dérivé, `episode: "humour-bakoutoubo"`, généré par la régie principale pendant que tu travailles) :
   à CHAQUE « Bakoutoubo » la voix se tait et le son original fourni (`video/public/audio/bakoutoubo-original.mp3`, 0,82 s) est joué.
   Les mots sont les mêmes (mêmes indices), mais chaque « Bakoutoubo » dure 0,82 s : tous les instants se décalent.
   → AUCUN temps en secondes fixes : tout événement, plan, son part de `mot(scène, k)`, de la FIN d'un mot (`mots[i].fin`) ou d'une réplique
   (`rep.debut` / `rep.fin`). Vérifie tes planches sur les deux identifiants dès que le second existe (`ls histoires/sorties/humour-bakoutoubo-son/minutage.json`).
   Ne JAMAIS toucher au fichier son, ne jamais l'imiter ni fabriquer une voix.
Le moteur fait déjà, à chaque occurrence du mot : un coup de ZOOM de la vraie caméra (4,5 % ; 8,5 % + secousse sur les 8 balises [SON]) et le
sous-titre « BAKOUTOUBO » en jaune avec rebond et halo. Garde donc ~9 % de marge dans tes cadrages et NE refais PAS ce zoom dans tes plans ;
ajoute en revanche les RÉACTIONS (têtes qui se tournent, sourcils, sursaut du héros) sur ces mots.

## Mode « cinéma » (nouveau, obligatoire ici) — lis `video/histoire/blocs/cinema.tsx` en entier
Le récit porte `rendu: "cinema"` : vraies lumières, ombres portées, occlusion ambiante (GTAO), bloom, profondeur de champ, étalonnage,
tone mapping filmique. Conséquences :
- `Bloc` (de `avatar.tsx`) et `Avatar` deviennent des matériaux éclairés (`meshStandardMaterial`) qui projettent/reçoivent des ombres.
  Réglages de `Bloc` : `rug` (rugosité, défaut 0,8), `metal`, `lum` (émission ; > 1,2 = rayonne dans le bloom : néons, écrans, ampoules),
  `brut` (couleur pure non éclairée), `sansOmbre`. Les géométries fusionnées « à teinte cuite » des anciens mondes (`Zone`, `meshBasicMaterial vertexColors`)
  ne réagissent PAS à la lumière : ne les utilise pas pour le décor. Pour un gros décor, fusionne tes boîtes dans UNE géométrie par matériau
  (`BufferGeometryUtils.mergeGeometries`, couleur par sommet + `meshStandardMaterial vertexColors`, `castShadow receiveShadow`) ou utilise `instancedMesh`
  — pas des centaines de `<Bloc>` par décor.
- Lumières : `SoleilCine` (UNE seule lumière à ombres par décor, `zone` serrée sur ce que voit la caméra, `cible` au centre du décor),
  `AmbianceCine` (hémisphère), `EnvCine` (reflets de studio procéduraux), plus des `<pointLight>` / `<spotLight>` SANS ombre pour l'ambiance
  (intensités en candela : une ampoule à 3 u ≈ 10–30 ; au-delà tout brûle). Chaque décor a SON éclairage (couleur, direction, contraste).
- Textures canvas (visages, panneaux, affiches) : `colorSpace = SRGBColorSpace`, sur `meshStandardMaterial map` (éclairé) ; écrans/néons : `emissiveMap` + `emissive`.
  Les calques transparents sans écriture de profondeur sont ignorés par l'AO et le flou (c'est voulu) ; pas de grands halos en sprite : le bloom s'en charge.
- Réglages d'image par plan : champ `cine` de l'état du plan (`EtatConte.cine`, type `ReglageCine`) : `focus` (distance de mise au point en unités ;
  défaut = distance caméra → point visé : donne-le explicitement sur les gros plans = distance au visage), `flou` (0 = pas de profondeur de champ,
  OBLIGATOIRE quand un texte est collé à la caméra), `bloom`, `seuil`, `ao`, `expo`, `contraste`, `sat`, `chaud`, `ombres`, `lumieres`, `vignette`.
  Étalonne chaque décor (chaud/froid, contraste) pour que les 8 lieux se distinguent au premier coup d'œil. Bloom MAÎTRISÉ : seuls les émissifs rayonnent.
- Interdits du rendu hors-ligne : `useFrame`, horloge, `requestAnimationFrame`, hasard non semé, chargement distant, `EffectComposer` maison.
  Tout est fonction de `frame` / `T`. Ne modifie pas `cinema.tsx`, `Blocs.tsx`, `son-original.ts`, `scripts/histoire.ts`, `scripts/voix-multi.ts`
  (si un ajout moteur te paraît indispensable : ajout rétro-compatible minimal, et signale-le dans ton rapport).
- Coût mesuré : ≈ 2,1 s par image sur le squelette (rendu logiciel). Budget : rester sous ~3 s/image. Ne dessine QUE le décor de la scène en cours
  (+ transitions), une seule lumière à ombres, pas d'ombres de point/spot, carte d'ombre 2048, foules en avatars simplifiés/instanciés au loin.

## Skills à LIRE puis APPLIQUER avant de construire (exigence du commanditaire)
`.claude/skills/` : `threejs-lighting`, `threejs-materials`, `threejs-geometry`, `threejs-animation`, `threejs-postprocessing`, `threejs-performance`,
`threejs-react-three-fiber`, `remotion-best-practices`, `remotion-markup` (au moins `3d.md`, `audio.md`, `sfx.md`, `timing.md`, `text-highlights.md`),
`remotion-captions`, `remotion-motion-graphics`. Chaque fichier commence par une note d'adaptation au dépôt (rendu hors-ligne) : elle prime.
Dans ton rapport final, liste HONNÊTEMENT lesquels tu as réellement lus ET appliqués (et à quoi), et lesquels n'ont servi à rien.

## Règles techniques des lots précédents (toujours valables)
- Lire `docs/CADRAGE-VIDEO.md` avant de placer les caméras : visages entiers entre 12 % et 62 % de la hauteur, texte mesuré (≤ 86 % de la largeur,
  jamais coupé), rien d'important sous y = 1536, sous-titres du moteur à y = 1402 (un mot à la fois).
- Plans calés sur les MOTS (`P(id, titre, scène, mot, …)` : départ au mot − 0,06 s), coupes fréquentes (≤ 4 s en général), plans < 0,7 s `continu`.
  Alterner large / moyen / GROS PLANS SERRÉS sur les réactions / travellings ; caméra toujours un peu en mouvement (poussée, travelling, orbite lente).
- Avatars ≈ 3 u de haut (`Avatar` de `avatar.tsx`), visages expressifs en texture (voir `conte/excuses/persos.tsx` + `toile.ts` : yeux, sourcils, bouche,
  extras, bouches animées sur les répliques via `rep`). Portées : duo 7–10 u, visage 4–6 u (champ vertical 30–40°).
- Aucune surface coplanaire (décalage ≥ 0,3 u pour les grands plans, ≥ 0,01 pour les décalques), jamais de caméra dans un mur.
- `histoire.ts` est PUR (chargé par node pour les sons) : pas de DOM, pas d'import de tsx.
- Aucun logo, aucune marque, aucun élément reconnaissable de Roblox / FiveM / GTA, aucune croix rouge sur fond blanc (hôpital : croix verte ou bleue),
  aucun drapeau ou emblème réel, pas d'image ni de son externes : tout est procédural. Ne jamais écrire « Studio Fantôme ». Ne rien affirmer sur l'origine de la tendance.
- Musique « Numbers » (stems `src/audio/synth-numbers.ts`, voir `conte/numbers.ts` et `conte/excuses/sons.ts`) TRÈS discrète sous les voix.
  Bruitages originaux synthétisés : `src/audio/synth-bakoutoubo.ts` + `scripts/gen-sfx-bakoutoubo.ts` → `video/public/sfx/bakoutoubo/*.wav`, durées AJOUTÉES
  (sans rien effacer) dans `conte/numbers-durees.json`. Crête ≤ −3 dBFS, sons forts plafonnés à 0,3–0,5. Dans la version « son », le moteur baisse
  automatiquement musique et bruitages pendant le son original : place les bruitages de réaction APRÈS la fin du mot (`mots[i].fin`), jamais dessus.
- Contrôle : `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts planche <id> <secondes|sNN|sNNpM> <nom>`
  (TOUJOURS sous `flock` : la régie principale rend aussi ; groupe tes instants), LIS les JPG `histoires/sorties/<id>/planche-*.jpg`, corrige ;
  après chaque planche `rm -rf /tmp/remotion-webpack-bundle-*`. Image pleine résolution : `… scripts/histoire.ts image <id> <secondes>` (PNG dans le même dossier).
  `npx tsx scripts/histoire.ts plans <id>` liste les plans. `npx tsc --noEmit` doit passer.
- Ne PAS lancer le rendu complet, ne PAS commiter ni pousser, ne PAS toucher aux récits, aux voix, aux compteurs (`histoires/compteur-*.txt`) ni aux autres mondes.
- Si le conteneur redémarre, reprends (fichiers sur disque). Écris d'abord une version simple et complète de TOUS les fichiers (8 décors même pauvres,
  tous les plans, qui compile et se rend), puis améliore par planches. Fichiers attendus (comme `conte/excuses/`) : `monde.ts`, `Decor.tsx`
  (`MondeBakoutoubo`, `cielBakoutoubo`), `objets.tsx`, `persos.tsx`, `poses.ts`, `toile.ts`, `histoire.ts`, `plans.ts`, `sons.ts` (`sonsBakoutoubo`), `mise.ts` (`preparer`).
- Rapport final court : fichiers, instants-clés, skills réellement appliqués, temps mesuré par image, défauts corrigés, défauts restants, non vérifié.

## Direction artistique
**Le héros (« moi »)** : le SEUL personnage en couleurs froides — sweat à capuche turquoise vif, mèche blonde en bataille, sac à dos jaune, baskets blanches ;
visage très expressif, de plus en plus excédé (sourcils, bouche, joues rouges, vapeur). Reconnaissable en silhouette dans tous les plans.
**Les Bakoutoubo** : TOUS identiques — même coupe brune au carré, même pull orange-rouge, même badge blanc « BAKOUTOUBO » sur la poitrine, même grand sourire
serein, mêmes gestes synchronisés. Chaque rôle n'ajoute qu'UN accessoire : prof (lunettes rondes + cravate), coach (bandeau + sifflet), caissière (visière + tablier vert),
maire (écharpe de maire inventée violet/or + haut-de-forme), médecin (blouse blanche + stéthoscope), vendeur du cinéma (calot rayé + nœud papillon), hôtesse (foulard + petit chapeau),
pilote (casquette + épaulettes dorées). Même le hamster, le squelette et les portraits ont la coupe au carré et le badge.
**Le gag monte en absurdité** : 1 classe → 2 salle de sport + objet gravé → 3 le héros est rebaptisé de force + ticket → 4 dynastie de maires → 5 même le squelette
→ 6 le faux prénom ne marche pas, même le film → 7 tout l'aéroport, toutes les destinations → 8 il devient Bakoutoubo Premier. Un gag VISUEL toutes les 5–10 s.

### Les 8 décors (chacun sa palette, sa lumière, son étalonnage ; aucune ressemblance entre eux)
1. **ÉCOLE** — salle de classe, matin : soleil doré rasant par de grandes fenêtres (rais de lumière, ombres des croisées sur les pupitres), tableau vert où la liste d'appel
   répète 27 fois « BAKOUTOUBO », pupitres en bois, cage du hamster sur une étagère. Accroche 0–3 s : texte d'écran haut « TOUT LE MONDE S'APPELLE PAREIL… SAUF MOI »
   (collé caméra → `flou: 0`), le héros entre, 27 têtes identiques se tournent d'un bloc. « Bakoutoubo ? » : 27 mains se lèvent ensemble ; « PRÉSENT ! ». Gag : le hamster (coupe au carré, mini-badge) lève la patte.
2. **CLUB DE SPORT** — salle sombre anthracite, néons magenta et cyan au plafond et au ras des miroirs (bloom), sol caoutchouc, racks. Le coach hurle ; tous font des pompes
   parfaitement synchronisées, le héros à contretemps. Gag : gros plan sur l'haltère chromée (métal, reflets) gravée « BAKOUTOUBO » ; même la gourde et la serviette ont le badge.
3. **SUPERMARCHÉ** — blanc clinique, éclairage plafonnier froid légèrement vert, rayons colorés où TOUS les produits ont la même étiquette « BAKOUTOUBO », tapis de caisse,
   paquet de pâtes. Champ-contrechamp caissière/héros ; à « D'accord Bakoutoubo » elle lui colle un badge sur le sweat. Gag : le ticket sort de la caisse en très gros plan
   lisible « TOTAL 12,00 € — MERCI BAKOUTOUBO ».
4. **MAIRIE** — bureau solennel : boiseries sombres, tapis rouge, lampe de bureau chaude, lumière dorée par une haute fenêtre, poussière. Le maire derrière un bureau immense.
   Gag : travelling sur la plaque en laiton (métal brossé) « MAIRE BAKOUTOUBO — FILS DE BAKOUTOUBO — PETIT-FILS DE BAKOUTOUBO », puis le mur des portraits : la même tête, d'époque en époque (perruque, moustache, monocle).
5. **HÔPITAL** — salle d'attente bleu-vert très claire, lumière douce diffuse, croix VERTE lumineuse, rangées de chaises, squelette pédagogique dans un coin. Le médecin sort
   avec son bloc. « Bakoutoubo suivant ! » : toute la salle se lève d'un bloc… puis le squelette (coupe au carré, badge) se lève aussi. Gros plan : le héros, œil qui tique.
6. **CINÉMA** — hall de nuit : velours rouge, moquette sombre, guichet doré, marquise à ampoules chaudes qui clignotent en vague (bloom), odeur de pop-corn (machine lumineuse).
   Le héros, lunettes noires et fausse moustache, souffle « Kevin ». Le vendeur, sans lever les yeux, tend le billet. Gag : l'affiche géante rétroéclairée « BAKOUTOUBO, LE RETOUR »
   (un Bakoutoubo en héros d'action), et sur le billet imprimé : « BAKOUTOUBO — SALLE 4 ».
7. **AÉROPORT** — hall immense, lumière du jour bleutée par une verrière, sol brillant (reflets), tableau des départs à palettes dont TOUTES les lignes basculent sur « BAKOUTOUBO »,
   foule de voyageurs identiques. L'hôtesse au micro ; tout le hall hurle « BAKOUTOUBO ! » (tous tournés vers lui, bras levés). GAG VISUEL FORT, le plus gros de la vidéo : le héros pète
   un plomb — très gros plan, visage écarlate, vapeur, il hurle « STOP ! » (lettres rouges 3D géantes qui jaillissent), l'onde de choc fait voler valises et chapeaux, les palettes du tableau
   s'affolent… puis se remettent toutes sur « BAKOUTOUBO ». Silence d'une demi-seconde, un seul voyageur tousse.
8. **LE NOUVEAU MAIRE** — cabine d'avion au-dessus des nuages, coucher de soleil rose-or par les hublots (lumière la plus belle de la vidéo), le héros affalé, soulagé. Le pilote se
   retourne lentement depuis le cockpit. Sur « nouveau maire » : confettis dorés, l'écharpe violet/or et le haut-de-forme tombent sur le héros, tous les passagers (identiques) applaudissent.
   Sur « Bakoutoubo Premier » : très gros plan, un badge « BAKOUTOUBO Iᵉʳ » se colle sur son sweat ; regard caméra, mort intérieurement, coin de bouche qui tremble. Puis la question
   finale est affichée par le moteur (laisser le centre-bas dégagé, plan calme).

## Chronologie réelle (version voix de synthèse ; la version « son » décale tout de +0,1 à +0,4 s par occurrence)
Balises [SON] (début–fin du mot) : 4.40–4.90 S1 prof · 14.10–14.86 S2 coach · 27.04–27.67 S3 caissière · 37.92–38.68 S4 maire · 50.98–51.36 S5 médecin ·
59.45–60.15 S6 vendeur · 71.91–72.61 S7 chœur · 82.08–82.52 S8 pilote. Toutes les occurrences (21) : 4.40 14.10 18.35 23.90 25.43 27.04 30.56 37.92 40.43 41.57 42.96
46.93 50.98 59.45 63.34 68.86 70.69 71.91 74.63 79.47 82.08. (Fonctions prêtes : `balisesSon`, `occurrencesMot` de `video/histoire/blocs/son-original.ts`.)

| scène | début–fin | répliques (qui : texte) |
|---|---|---|
| S1 L'école | 0.00–11.92 | MOI 0.15–4.12 : Je viens d'arriver dans une ville normale. Premier jour d'école, le prof fait l'appel. · PROF 4.27–5.32 : Bakoutoubo ? [SON] · CHŒUR 5.49–6.42 : PRÉSENT ! · MOI 6.68–11.73 : Vingt-sept élèves, tous le même prénom. Même le hamster lève la patte. Je me dis : coïncidence. |
| S2 Le club de sport | 11.92–20.03 | MOI 11.92–13.80 : Je vais me défouler au club de sport. · COACH 13.97–15.85 : Bakoutoubo, cinquante pompes ! [SON] · CHŒUR 15.95–17.06 : OUI COACH ! · MOI 17.33–19.84 : Même l'haltère s'appelle Bakoutoubo. C'est gravé dessus. |
| S3 Le supermarché | 20.03–31.61 | MOI 20.03–22.54 : Au supermarché, je veux juste payer mes pâtes. · CAISSIÈRE 22.69–24.56 : Votre carte fidélité, Bakoutoubo ? · HÉROS 24.67–26.35 : Je ne suis pas Bakoutoubo ! · CAISSIÈRE 26.52–28.91 : D'accord Bakoutoubo, ça fera douze euros. [SON] · MOI 29.03–31.36 : Sur le ticket : merci Bakoutoubo. |
| S4 La mairie | 31.61–43.88 | MOI 31.61–33.93 : Il me faut des réponses. Je fonce à la mairie. · HÉROS 34.07–36.84 : Monsieur le maire, pourquoi tout le monde porte le même prénom ? · MAIRE 37.03–38.78 : Excellente question, Bakoutoubo. [SON] · MOI 39.03–43.69 : Sur sa plaque : maire Bakoutoubo, fils de Bakoutoubo, petit-fils de Bakoutoubo. |
| S5 L'hôpital | 43.88–55.12 | MOI 43.88–46.33 : J'ai mal à la tête. Direction l'hôpital. · MÉDECIN 46.48–48.35 : Alors Bakoutoubo, qu'est-ce qui ne va pas ? · HÉROS 48.49–49.92 : Je m'appelle pas comme ça ! · MÉDECIN 50.09–51.96 : Pardon. Bakoutoubo suivant ! [SON] · MOI 52.30–54.93 : Toute la salle d'attente se lève. Même le squelette. |
| S6 Le cinéma | 55.12–64.99 | MOI 55.12–57.25 : Au cinéma, je tente un faux prénom. · HÉROS 57.40–58.64 : Un billet pour Kevin. · VENDEUR 58.75–61.00 : Séance pour Bakoutoubo, salle quatre ! [SON] · HÉROS 61.19–62.31 : Comment vous savez ?! · MOI 62.41–64.80 : Le film ? Bakoutoubo, le retour. |
| S7 L'aéroport | 64.99–75.83 | MOI 64.99–69.66 : Je craque. Je quitte cette ville. À l'aéroport, toutes les destinations s'appellent Bakoutoubo. · HÔTESSE 69.80–71.55 : Dernier appel pour Bakoutoubo ! · CHŒUR 71.78–72.89 : BAKOUTOUBO ! [SON] · HÉROS 73.36–75.49 : STOP ! JE M'APPELLE PAS BAKOUTOUBO ! |
| S8 Le nouveau maire | 75.83–86.44 | MOI 75.83–77.84 : Dans l'avion, le pilote se retourne. · PILOTE 77.95–83.25 : Vous êtes le seul à ne pas vous appeler Bakoutoubo… parce que vous êtes le nouveau maire : Monsieur Bakoutoubo Premier. [SON] · MOI 83.59–86.17 : Et toi, tu aurais tenu combien de temps dans cette ville ? |

Durée totale rendue : minutage + `queue` (1,2 s) ≈ 87,1 s (version « son » : ≈ 90 s au plus ; ne rien ajouter après la question finale).
`moi` = narrateur (voix off : la bouche du héros ne bouge PAS) ; `heros` = le héros parle à l'image (bouche animée) ; les `choeur*` = tous les Bakoutoubo présents.

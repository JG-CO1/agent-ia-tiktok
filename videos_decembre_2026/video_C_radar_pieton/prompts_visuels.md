# Direction visuelle — LE RADAR PIÉTON : flashé à 14 km/h… en marchant 💀

Univers 100 % original en blocs 3D (Three.js via Remotion), construit par programmation : aucun générateur vidéo, aucune image ni modèle externe, aucun élément Roblox / FiveM / GTA, aucun logo ni marque.

## C — « LE RADAR PIÉTON : flashé à 14 km/h… en marchant 💀 » (`humour-radar`, monde `radar`)
Sketch comique, jamais triste. Identité visuelle : plein jour, ville urbaine stylisée aux couleurs vives : large TROTTOIR, route, passage piéton, arbres
cubiques, boutiques pastel (enseignes inventées : « PIZZA NONNA » → non, prendre un nom inventé sans marque : « PIZZERIA DU COIN »), banc, poubelles,
lampadaires, pigeons. Le RADAR PIÉTON : boîtier gris sur poteau, gros objectif, flash, afficheur LED qui montre la vitesse (« 14 km/h », « 2 km/h »,
« 0 km/h », « 22 km/h »), une fente qui CRACHE les contraventions, et un petit écran-visage pixel qui « parle » (bouche animée sur les répliques `radar`) ;
panneau rond de limitation inventé « PIÉTONS 10 ». VOITURE DE POLICE municipale cubique (blanche à bande bleue, gyrophare, texte « POLICE MUNICIPALE »,
aucune marque). Aucun élément Roblox/FiveM/GTA (ni interface, ni police de caractères, ni logo, ni radar de jeu).
Personnages : le POLICIER (uniforme bleu marine, casquette, moustache, carnet à souches, stylo, sifflet ; sérieux absolu, gestes administratifs) ;
le LIVREUR (blouson et casquette rouges, gros sac isotherme cubique sur le dos, boîte à pizza à la main ; expressions exagérées) ; passants et pigeons en gag de fond.
RUNNING GAG (cœur du sketch) : à chaque « Flash » → éclair blanc du radar + afficheur + le policier arrache un ticket et le COLLE sur le livreur (les tickets
s'accumulent sur lui : poitrine, dos, casquette, jusqu'à le couvrir) ; GROS PLAN lisible du ticket jaune : n°1 « EXCÈS DE VITESSE : 14 KM/H »,
n°2 « MARCHE SUSPECTE AU RALENTI », n°3 « DÉMARCHE NON HOMOLOGUÉE », n°4 « STATIONNEMENT GÊNANT », n°5 « REGARD INSISTANT ENVERS UN RADAR » ;
compteur « AMENDES : n » en haut de l'image qui s'incrémente. Évolution : 1) choc ; 2) marche au ralenti (mouvements très lents, afficheur « 2 km/h ») ;
3) petits pas de pingouin, des pigeons s'enfuient ; 4) immobile comme une statue, un pigeon se pose sur sa tête, afficheur « 0 km/h », le policier glisse
le ticket comme sous un essuie-glace (derrière l'oreille) ; 5) CRAQUAGE : très gros plan, rougeur, vapeur, il arrache les tickets, cri « STOP ! », et part
en courant. POURSUITE (S6) : travelling dynamique, sirène, il saute un banc, renverse une poubelle, la boîte à pizza vole, le policier siffle ; le radar
FLASHE le POLICIER : afficheur « 22 km/h », il freine net (dérapage sur les talons, poussière). S7 : le radar crache un ticket « AGENT MUNICIPAL :
EXCÈS DE VITESSE À PIED » ; le policier colle sur le radar sa contravention « DÉLATION DE COLLÈGUE » ; le radar flashe aussitôt et crache « COLLAGE
D'AFFICHE SUR RADAR » ; « Je vais demander ma mutation. Dans un bureau. Assis. » (silence comique, une feuille tombe). S8 : le livreur, couvert de tickets,
assis sur un banc au loin, mange la pizza et regarde la caméra pour la question finale.
Rythme : un gag visuel toutes les 5–10 s, coupes franches, petits coups de zoom sur les expressions (comme les « punch » de Bakoutoubo), réactions
exagérées. Texte d'écran : S1 titre « LE RADAR PIÉTON » (0–3 s) + afficheur « 14 km/h » ; tickets ; compteur.
Voix : `radar`, `policier`, `livreur` (bouches animées sur leurs répliques, voir `minutage.json` → `repliques[].qui`). Musique « Numbers » TRÈS discrète sous les voix.
Sons : bip du radar, FLASH (déclic + souffle électrique), impression du ticket (bzzt), arrachage de souche, collage (scotch), sifflet, sirène courte,
course, dérapage, poubelle renversée, pigeons, boîte à pizza qui tombe, « ding » comique de la mutation.

## Mode « cinéma » (obligatoire, lire `video/histoire/blocs/cinema.tsx` puis `conte/bakoutoubo/Decor.tsx` et `plans.ts`)
Vraies lumières (`SoleilCine` avec ombres, `AmbianceCine`, `EnvCine`, lampes ponctuelles), occlusion ambiante, bloom maîtrisé, légère profondeur
de champ et étalonnage par plan (`cine` dans les plans : `focus`, `flou`, `bloom`, `seuil`, `expo`, `chaud`, `vignette`…). Mettre `flou: 0` sur
les plans où un texte important est collé à la caméra. Chaque lieu a son éclairage motivé (lampes, écran, fenêtres, soleil). Les skills du dépôt
`.claude/skills/threejs-lighting`, `threejs-materials`, `threejs-postprocessing` et `remotion-markup` (3d.md, audio.md) s'appliquent.
Le rendu cinéma coûte ≈ 1,7 s par image : groupe tes instants de planche (une commande, plusieurs instants).

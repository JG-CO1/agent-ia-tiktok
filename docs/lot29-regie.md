# Régie — lot 29 (vendredi 18 déc. 2026) : A la piscine (couloir 6) · B règle n°14 (un arbre par habitant) · C la police des poignées de main

Trois Shorts verticaux 1080×1920, 30 i/s, 60–90 s, **en mode de rendu « cinéma »** (`"rendu": "cinema"` déjà posé dans les trois récits).
Les récits ET les vraies voix ElevenLabs sont FAITS (ne rien modifier, ne relancer aucune voix) :
- récits : `histoires/recits/<id>.json` (les trois sont en `voix_multi` : chaque réplique a son `qui`) ;
- minutage RÉEL : `histoires/sorties/<id>/minutage.json` (mots, scènes, répliques) ;
- mots indexés par scène : `npx tsx scripts/mots.ts <id>`.
Cale plans, événements et sons sur des repères **[scène, mot]** (jamais des secondes en dur) : c'est plus robuste.

Chaque agent construit UN monde dans `video/histoire/blocs/conte/<nom>/` (un squelette qui compile y est déjà, et il est déjà inscrit
dans le moteur) et ne touche pas aux deux autres.

| Vidéo | id du récit | `mise_en_scene` / dossier | n° assembleur | Durée voix | Voix (qui) | Mondes de référence à lire d'abord |
|---|---|---|---|---|---|---|
| A | `piscine-couloir6` | `piscine` | 61 | 85,2 s | `narratrice` (Inès, 12 ans), `maitre` (maître-nageuse), `papi` (Papi Jo) | `conte/musee` (lot 28 A : cinéma, grand intérieur de nuit, émotion), `conte/plage` (eau), `conte/supermarche`, `conte/poirville/plans.ts` |
| B | `regle-arbre` | `arbres` | 62 | 83,8 s | `narrateur` (12 ans), `papa`, `inspectrice` | `conte/bougies` (lot 28 B : ville, règle, appel d'abonnement en cinéma), `conte/ombres`, `conte/poirville/plans.ts` |
| C | `humour-poignees` | `poignees` | 63 | 87,3 s (8 voix) | `inspecteur`, `collegue` (Lola), `appareil`, `boulanger`, `sportif`, `mamie`, `voisin`, `maire` (+ un poissonnier muet) | `conte/entree` (lot 28 C : humour, 8 voix, gag récurrent, compteur d'habillage), `conte/lutin`, `conte/poirville` |

Lire la section « Règle de cadrage » de `histoires/style-montage-inspiration.md`. En résumé :
- **Caméra reculée** : on voit le décor entier (cimetière, rue, place) et le lieu se reconnaît sur chaque plan.
- **Majorité de plans larges et moyens** :
  - personnages EN PIED, de la tête aux pieds, avec environ 15 % d'air au-dessus de la tête et sous les pieds ;
  - jamais coupés aux genoux ni à la taille.
- **Gros plans** : au plus 1 plan sur 6, réservés à un gag ou à une émotion précise (un cri, des yeux qui comprennent, un écran de téléphone).
- **Sous-titres** : posés à y ≈ 1344 sur 1920 (≈ 70 % de la hauteur).
  - Visages entre y ≈ 450 et 1150.
  - Pieds à 65 % de la hauteur au plus. Au-delà de 72 %, ils passent derrière les sous-titres et le personnage paraît « coupé aux genoux ».
- **Repères** : `large()` et `moyen()` comme dans `conte/poirville/plans.ts` ; champ de 40 à 50°.
- **Rythme** : un nouveau plan toutes les 2 à 4 s (jamais plus de 4 s), coupes franches, alternance large / moyen / rare gros plan.
- **Mouvement** : jamais un diaporama. Les personnages MARCHENT, tournent la tête, conduisent, gesticulent et touchent les objets. Les figurants bougent aussi (respiration, tête, pas).

## Mode « cinéma » (obligatoire)
Lire `video/histoire/blocs/cinema.tsx`, puis `conte/bakoutoubo/Decor.tsx` et `plans.ts`.
- Vraies lumières : `SoleilCine` avec ombres, `AmbianceCine`, `EnvCine`, lampes ponctuelles. Chaque lieu a son éclairage motivé (néons, écrans, fenêtres, réverbères, soleil).
- Occlusion ambiante, bloom maîtrisé, légère profondeur de champ.
- Étalonnage par plan : `cine` dans les plans (`focus`, `flou`, `bloom`, `seuil`, `expo`, `chaud`, `vignette`…). Mettre `flou: 0` sur les plans où un texte important est collé à la caméra.
- Skills du dépôt qui s'appliquent : `.claude/skills/threejs-lighting`, `threejs-materials`, `threejs-postprocessing` et `remotion-markup` (3d.md, audio.md).
- Le rendu cinéma coûte ≈ 1,7 s par image : regroupe tes instants de planche dans une seule commande.

## Ce que chaque agent livre (mêmes fichiers que `conte/poirville/`)
- Dans le dossier du monde :
  - `monde.ts` (constantes, positions) ;
  - `Decor.tsx` (export `Monde<Nom>`, `ciel<Nom>`) ;
  - `objets.tsx`, `persos.tsx`, `poses.ts` ;
  - `toile.ts` (textures canvas : visages, panneaux, écrans) ;
  - `histoire.ts` (ce qui se passe à chaque instant ; pur, sans DOM) ;
  - `plans.ts` (caméras calées sur les MOTS) ;
  - `sons.ts` (musique « Numbers » + bruitages) ;
  - `mise.ts`.
- Bruitages originaux :
  - `src/audio/synth-<nom>.ts` + `scripts/gen-sfx-<nom>.ts` → `video/public/sfx/<nom>/*.wav` ;
  - durées ajoutées (fusion, sans rien effacer) dans `video/histoire/blocs/conte/numbers-durees.json`.
- L'enregistrement dans `plans-registre.ts`, `scenes.tsx` et `scripts/assembler-videos.ts` est DÉJÀ FAIT par le chef de projet
  (squelettes dans ton dossier : garde les noms d'export `PLANS_<NOM>`, `Monde<Nom>`, `ciel<Nom>`, `sons<Nom>`, `preparer`).

Ces fichiers et `numbers-durees.json` sont PARTAGÉS avec deux autres agents qui travaillent en même temps :
- n'y ajoute que TES lignes, par petites modifications (Edit), après avoir relu le fichier juste avant ;
- ne réordonne rien, ne supprime rien ;
- si `npx tsc --noEmit -p .` signale une erreur dans le dossier d'un AUTRE monde, ignore-la (travail en cours) : seules tes erreurs comptent.

## Règles techniques (apprises sur les lots précédents) — à respecter strictement
- Lire `docs/CADRAGE-VIDEO.md` AVANT de placer les caméras.
  - Texte mesuré : ≤ 86 % de la largeur, jamais coupé.
  - Rien d'important sous y = 1536.
  - La règle de dézoom ci-dessus prime sur les anciennes portées de caméra.
- Temps = image : tout est fonction du temps de la vidéo (`T`). Jamais d'horloge, de `useFrame`, ni de hasard non semé.
- Plans calés sur les MOTS :
  - un plan démarre au mot [scène, mot] − 0,06 s ;
  - plans de moins de 0,7 s en `continu`.
- Géométrie :
  - aucune surface coplanaire (décalage ≥ 0,3 u) ;
  - panneaux à 0,5 u des murs au moins ;
  - jamais de caméra dans un mur ou derrière une face arrière.
  - Aucun aplat, poteau ou figurant ne doit boucher la caméra au premier plan.
- Personnages :
  - avatars d'environ 3 u de haut, faits avec l'`Avatar` de `video/histoire/blocs/avatar.tsx`, visage en texture expressive comme `conte/poirville/persos.tsx` ;
  - un personnage garde EXACTEMENT la même apparence d'un plan à l'autre (couleurs, coiffure, accessoires).
- `histoire.ts` ne touche PAS au DOM (il est chargé par node pour les sons). Ne pas importer `mise` dans du tsx.
- Texte d'écran 3D collé à la caméra :
  - en 9:16, la largeur de l'écran à 1 u vaut `H × 9/16` ;
  - un overlay placé dans un `<group position>` décalé se décale deux fois : compenser ;
  - vérifier CHAQUE texte sur planche.
- Contenu :
  - aucun logo, aucune marque (ni compagnie aérienne réelle, ni constructeur automobile), aucun élément reconnaissable de Roblox / FiveM / GTA, aucun HUD ni menu de jeu ;
  - pas d'image ni de son externes : tout est procédural.
- Musique « Numbers » :
  - stems de `src/audio/synth-numbers.ts` (voir `conte/numbers.ts` et le `sons.ts` du monde de référence), avec ducking sous la voix ;
  - jamais de silence complet : un coussin continu passe sous les respirations voulues.
- Bruitages originaux synthétisés : crête ≤ −3 dBFS ; les sons forts (klaxon, alarme, tampon, choc) plafonnés à 0,3–0,5 de volume.
- Contrôle (TOUJOURS sous `flock` : un seul rendu à la fois sur la machine, que les deux autres agents utilisent aussi) :
  - commande : `flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts planche <id> <secondes|sNN|sNNpM> <nom>` ;
  - sois patient et regroupe tes instants dans une seule commande ;
  - LIS ensuite les JPG `histoires/sorties/<id>/planche-*.jpg` et corrige ;
  - après CHAQUE planche : `flock /tmp/rendu.lock rm -rf /tmp/remotion-webpack-bundle-*` ;
  - `npx tsx scripts/histoire.ts plans <id>` liste les plans.
  - Longueur totale = durée du minutage + `queue` du récit : ne pas la dépasser.
- Interdits :
  - ne PAS lancer le rendu complet ;
  - ne PAS commiter ni pousser ;
  - ne PAS modifier les récits, les voix, les compteurs ni les autres mondes.
- Méthode :
  - si le conteneur redémarre, reprends où tu en étais (les fichiers sont sur disque) ;
  - écris d'abord une version simple et complète de TOUS les fichiers, qui compile et se rend ;
  - améliore ensuite par planches : ne garde pas le câblage pour la fin.
  - Avant de finir, fais une planche de TOUS les plans (plusieurs commandes groupées si besoin) et vérifie la règle de dézoom sur chacun.
- Ne JAMAIS écrire « Studio Fantôme » nulle part (ni texte d'écran, ni panneau, ni commentaire visible).
- Rapport final court :
  - fichiers créés ;
  - entrée assembleur ;
  - instants des événements clés ;
  - nombre de plans et de gros plans ;
  - défauts corrigés, défauts restants, ce qui n'a pas été vérifié ;
  - la liste HONNÊTE des skills `.claude/skills/*` que tu as réellement lus et appliqués.



## NOUVEAU (consignes permanentes du propriétaire, 18/12/2026) — SON RICHE ET SYNCHRONISÉ
- Chaque bruitage correspond à une action VISIBLE et tombe à l'image près (repères [scène, mot] + décalage en secondes interne à l'action).
- À prévoir systématiquement : ambiance continue du lieu, pas (matière du sol), portes, impacts, chutes, whooshes de transition sur les
  coupes fortes, battements de cœur dans la tension, montées de tension, SILENCES STRATÉGIQUES (coussin très bas, jamais de vide), et
  un STING musical (accord original synthétisé) pile au moment du twist ; pour l'humour : effets comiques calés sur les réactions.
- Mixage propre : la voix domine toujours (musique « Numbers » avec ducking, bruitages plafonnés), aucune crête > −3 dBFS.
- Vise au moins 18 à 25 bruitages originaux par vidéo (synthèse dans `src/audio/synth-<nom>.ts`), dont 2 à 3 nappes d'ambiance en boucle.

## NOUVEAU — IMAGES BRUTES DES MINIATURES (2 variantes par vidéo)
Le propriétaire veut deux miniatures par vidéo. Toi, tu fournis les deux IMAGES BRUTES (sans texte) ; le chef de projet pose le texte.
- Fichiers : `histoires/sorties/<id>/mini-1.json` et `mini-2.json` au format de `npx tsx scripts/histoire.ts miniature <id> <fichier.json>`
  (`{"nom": "1", "t": …, "cam": {"pos": […], "look": […], "fov": …}, "vignette": …}`), rendus une fois (sous `flock`) en
  `histoires/sorties/<id>/miniature-brut-1.png` et `miniature-brut-2.png`, que tu OUVRES et corriges.
- Variante 1 = ÉMOTION : UN seul gros visage / buste expressif (peur, choc, larmes ou fou rire) en plan SERRÉ qui remplit au moins 60 %
  du cadre, regard lisible, éclairage dramatique (contre-jour, couleur forte), fond simple et propre (flou ou uni), aucun autre personnage
  qui gêne. Tu peux forcer l'expression et la pose pour l'image (paramètre `miniature` dans les props : le monde sait qu'il fait une miniature).
- Variante 2 = L'ÉLÉMENT MYSTÉRIEUX OU LE GAG : le personnage toujours bien visible et expressif, ET l'objet de la vidéo (A : le prénom au
  fond du couloir 6 ; B : la croix rouge sur l'arbre / l'érable rouge en plein hiver ; C : l'appareil CLAC-BIP qui flashe rouge) bien lisible.
- Couleurs très saturées, fort contraste ; rien de coupé (tête, mains, objet) ; laisse une bande calme pour le texte : soit en haut entre
  y = 250 et 650, soit en bas entre y = 1050 et 1500 (sur 1920) ; jamais d'élément important dans les 12 % du haut ni les 20 % du bas.
- Les règles de dézoom de la vidéo ne s'appliquent PAS aux miniatures (plan serré voulu).

## A — « Dans cette piscine, personne ne nage dans le couloir 6 après la fermeture… » (`piscine-couloir6`, monde `piscine`)

Twist (ne jamais le dévoiler avant S7) : dans cette piscine municipale, après la fermeture (20 h), tout s'éteint sauf le COULOIR 6, qui reste
éclairé toute la nuit, et personne n'a le droit d'y nager. Inès (12 ans, narratrice) a un grand-père, PAPI JO, ancien champion de natation,
qui oublie tout (il ne la reconnaît plus : « Bonjour, mademoiselle. ») mais part chaque soir à 20 h avec son vieux bonnet rouge. Elle se
cache dans les vestiaires et plonge dans le couloir 6 : sous l'eau, silence, le chronomètre du mur se lance seul, le tableau affiche
« 9 000 LONGUEURS », et la ligne noire du fond n'est pas droite : ce sont des LETTRES. Son prénom, « INÈS », écrit en carreaux noirs sur
25 m. La maître-nageuse surgit : « Sors de là ! C'est son couloir ! » et révèle : le jour de sa naissance, Papi Jo a fait écrire son
prénom au fond du bassin ; aujourd'hui il oublie tout sauf nager, alors toute la ville lui laisse ce couloir : à chaque longueur, il relit
son prénom. Papi Jo entre, plonge à côté d'elle, nage une longueur les yeux ouverts sur le prénom, sort la tête de l'eau : « Inès ? C'est
toi, ma puce ? ». La règle ne protège pas les nageurs : elle protège le souvenir d'Inès. **Ce n'est PAS un fantôme, rien de surnaturel**
(le chronomètre se lance par un capteur de mouvement : à montrer d'un détail, sans insister). Pas de maman dans l'histoire.

### Identité visuelle
Une grande PISCINE MUNICIPALE intérieure, originale (nom inventé sur le fronton intérieur : « PISCINE DES TILLEULS ») :
- bassin de 25 m à 8 couloirs, lignes d'eau à flotteurs rouges et blancs, plots de départ numérotés 1–8 (le « 6 » bien lisible), grande
  verrière/baies vitrées (nuit bleue dehors), gradins, plongeoir, horloge-chronomètre géante et TABLEAU D'AFFICHAGE lumineux au mur
  (« COULOIR 6 — 9 000 LONGUEURS » quand il s'allume), carrelage bleu, faïence blanche, lumières sous-marines ;
- au fond du couloir 6, la « ligne noire » : vue de près ce sont de grandes lettres en carreaux noirs « I N È S » répétées sur la longueur
  (vue de dessus en plan large plongeant = image spectaculaire) ;
- panneau inventé lisible à l'entrée du couloir : « COULOIR 6 : INTERDIT APRÈS LA FERMETURE » ;
- vestiaires (casiers métalliques colorés, bancs, carrelage), hall d'entrée avec tourniquet ; un trophée et une vieille photo de Papi Jo
  champion (en blocs) dans une vitrine du hall.
Lumières : jour/soir (S1–S3 : salle lumineuse, eau turquoise), NUIT (S4–S9 : tout est noir sauf le couloir 6, turquoise intense, reflets
ondulants au plafond, caustiques), flash-back S7 doux et doré (le chantier : deux ouvriers posent les carreaux du prénom, Papi Jo plus jeune
tient un bébé emmailloté au bord du bassin vide). Sous l'eau (S5, S6, S8) : bleu profond, bulles, rayons, son étouffé.

### Personnages (apparence identique d'un plan à l'autre)
- **INÈS** (12 ans) : maillot une pièce jaune soleil, bonnet de bain blanc, lunettes de natation sur le front ; avant de plonger : sweat
  violet à capuche, cheveux bruns en queue de cheval ; visage expressif (curiosité, peur, larmes de joie).
- **PAPI JO** (~78 ans) : grand, maigre, cheveux blancs, moustache blanche, VIEUX BONNET DE BAIN ROUGE, peignoir bleu marine, sac de
  sport ; regard perdu au début, lumineux à la fin ; il nage un crawl parfait.
- **LA MAÎTRE-NAGEUSE** (~45 ans, `maitre`) : polo rouge « MAÎTRE-NAGEUR », short, sifflet, cheveux courts gris, lampe torche la nuit.
- Nageurs et habitants (S1–S2, S7 : montage où la ville « laisse » le couloir : gardien qui ferme, voisins qui saluent Papi Jo).

### Scènes (instants : `npx tsx scripts/mots.ts piscine-couloir6`)
- **S1, accroche 0–3 s.** Image 0 spectaculaire : la piscine plongée dans le noir, SEUL le couloir 6 brille, turquoise, des ondulations
  à la surface sans personne ; panneau « COULOIR 6 : INTERDIT… » ; maîtres-nageurs qui évitent le couloir.
- **S2.** 20 h : coup de sifflet, la maître-nageuse fait sortir tout le monde ; les lumières s'éteignent par rangées (clac, clac, clac)
  sauf le couloir 6.
- **S3.** Le hall (trophée, photo de champion) ; Papi Jo assis, regard perdu : « Bonjour, mademoiselle. » (gros plan d'émotion sur Inès
  autorisé) ; puis Papi Jo qui part à 20 h avec son bonnet rouge, sac à l'épaule, sous les réverbères.
- **S4.** Nuit : Inès cachée dans un casier/derrière les bancs des vestiaires, lumière qui s'éteint ; elle avance au bord, PLONGE dans
  le couloir 6 (grande gerbe d'eau, plan large).
- **S5.** Sous l'eau : silence ; BIP, le chronomètre géant se lance, le tableau s'allume « COULOIR 6 — 9 000 LONGUEURS » ; la ligne noire
  ondule, se révèle en lettres.
- **S6.** Inès nage le long : I… N… È… S, puis vue plongeante sur tout le couloir où l'on lit « INÈS » ; elle sort la tête, choquée ;
  la porte claque, faisceau de lampe torche : la maître-nageuse : « Sors de là ! C'est son couloir ! ».
- **S7.** Révélation au bord du bassin (la maître-nageuse accroupie, Inès dans l'eau) ; flash-back doré (chantier, Papi Jo et le bébé) ;
  puis montage : Papi Jo qui nage seul chaque soir, la ville qui ferme les portes derrière lui, les longueurs qui défilent au tableau.
- **S8.** Papi Jo entre (bonnet rouge), plonge à côté d'elle ; sous l'eau, il nage les yeux ouverts sur le prénom ; il sort la tête :
  « Inès ? C'est toi, ma puce ? » (gros plan d'émotion autorisé ; silence stratégique juste avant).
- **S9.** Tous les deux nagent côte à côte dans le couloir 6, plan large final en plongée avec « INÈS » lumineux au fond ; question finale.
  `appel_abonne: false`.

### Sons
Ambiance de piscine (réverbération de halle, clapotis, filtration), sifflet, coupures de lumière par rangées (gros « clac » électriques),
pas mouillés sur le carrelage, porte de casier, plongeon (gerbe), passage SOUS l'eau (son étouffé + bulles, filtre passe-bas), bip du
chronomètre, cliquetis du tableau d'affichage, battement de cœur pendant la lecture des lettres, montée de tension, porte qui claque,
clic de lampe torche, STING original au début de la révélation (« Le jour de ta naissance »), nappe dorée du flash-back, remontée à la
surface (souffle), silence (coussin seul) avant « Inès ? C'est toi, ma puce ? ».
« Numbers » discrète : mystérieuse (S1–S2), mélancolique (S3), tendue (S4–S6), suspendue puis tendre et ample (S7–S9).

### Miniatures (images brutes)
1. Gros plan d'Inès, visage mouillé, yeux écarquillés et larmes, lunettes sur le front, éclairée par le turquoise du couloir 6 dans le noir.
2. Papi Jo (bonnet rouge) sous l'eau, yeux ouverts, au-dessus des grandes lettres « INÈS » du fond, bleu intense.

## B — « Règle n°14 de la ville : un arbre par habitant… » (`regle-arbre`, monde `arbres`)

Twist (ne pas le dévoiler avant S7) : règle n°14 : à ta naissance, on plante TON arbre devant ta maison ; si ton arbre meurt, tu dois
quitter la ville (les INSPECTRICES DES ARBRES tracent une croix rouge à la bombe, et le lendemain une valise attend devant la porte).
Devant la maison du narrateur (12 ans) : le CHÊNE immense de son père et son PETIT ÉRABLE, qui n'a jamais tenu debout seul (tuteurs, cordes).
Cet hiver, l'érable se couvre de feuilles rouges EN PLEIN HIVER, pendant que le chêne perd ses branches une à une ; papa tousse,
maigrit ; chaque nuit, une échelle cogne contre le chêne. L'inspectrice trace une croix rouge sur le chêne de papa. Cette nuit-là, le
fils le suit : papa scie une branche de son chêne et la GREFFE sur l'érable (ruban, ligature). Le fils est né trop tôt : son arbre n'avait
pas de racines ; depuis 12 ans, papa lui donne ses branches. Toutes les feuilles de l'érable sont les siennes. Ce soir, c'est le fils qui
monte à l'échelle et greffe une branche de son érable sur le chêne. Pas de maman dans l'histoire. Émotion pudique, jamais morbide.

### Identité visuelle (doit être TRÈS différente de la ville aux bougies du lot 28)
Une ville ORIGINALE de collines, en hiver SEC (gel blanc, givre sur l'herbe, ciel bleu froid le jour, pas de grosse neige) : l'« AVENUE
DES ARBRES », longue rue en pente de maisons de briques et de bois aux couleurs pastel ; devant CHAQUE maison, un ou plusieurs arbres
avec une PETITE PLAQUE (nom inventé et année) ; en hiver ce sont des silhouettes grises nues. LE SEUL arbre coloré de toute la ville est
l'érable du narrateur, rouge-orangé éclatant (c'est la signature visuelle, lisible en un coup d'œil sur les plans larges). Panneau inventé
lisible sur la place : « RÈGLE N°14 : UN ARBRE PAR HABITANT ». Une affiche « RÈGLE N°15 / DEMAIN » sur un mur de la place pour la fin.
- La MAISON n°12 du narrateur : façade vert sauge, porte jaune, fenêtre de la chambre à l'étage (d'où il voit l'échelle la nuit).
- Le CHÊNE de papa : énorme, mais de plus en plus dégarni (branches qui tombent pendant la vidéo, moignons), une ÉCHELLE de bois.
- L'ÉRABLE : petit, tenu par des tuteurs et des cordes ; on doit voir à partir de S7 les GREFFES (rubans/ligatures) où des branches de
  chêne ont été attachées, et que ses feuilles rouges viennent de là.
- Valises qui apparaissent devant les portes marquées d'une croix (une valise de cuir devant une maison voisine en S2).
Lumière : jour d'hiver froid et lumineux (S1–S4, S6), nuits bleu nuit éclairées par la lanterne de papa et les fenêtres (S5, S7, S8).
Flash-back S7 (doré, doux) : le père, 12 ans plus tôt, plante un minuscule érable sans racines, le tient droit de ses mains ; une
couveuse/berceau près de la fenêtre (le bébé né trop tôt), jamais d'hôpital dur.

### Personnages (apparence identique d'un plan à l'autre)
- **LE NARRATEUR** (12 ans) : duffle-coat bleu marine, écharpe orange, cheveux châtains en bataille, moufles marron.
- **PAPA** (~45 ans) : grand, barbe brune, chemise de bûcheron à carreaux rouges et noirs, gilet sans manches, bonnet gris ; au fil de la
  vidéo il maigrit (silhouette plus fine, joues creuses), tousse dans son poing ; lanterne et scie la nuit.
- **LES INSPECTRICES DES ARBRES** (2 femmes, la principale parle : `inspectrice`) : longs manteaux vert bouteille, chapeaux ronds, écharpes
  grises, porte-documents, BOMBE DE PEINTURE ROUGE, mètre-ruban, tampon « CONFORME ».
- Voisins aux fenêtres, une famille qui pose une valise, passants emmitouflés.

### Scènes (instants : `npx tsx scripts/mots.ts regle-arbre`)
- **S1, accroche 0–3 s.** Image 0 : l'avenue des arbres en plan large, tous gris, et une inspectrice qui trace d'un geste une grande CROIX
  ROUGE sur un arbre mort ; panneau « RÈGLE N°14 » ; plantation d'un arbre devant une maison (naissance) en contrepoint.
- **S2.** Les inspectrices remontent l'avenue, mesurent, tamponnent « CONFORME », croix rouge sur l'arbre 43 ; valise devant la porte.
- **S3.** La maison n°12 : le chêne immense et le petit érable à tuteurs ; papa et son fils devant (plan large).
- **S4.** L'érable se couvre de feuilles rouges en plein hiver (voisins étonnés) ; le chêne perd une branche (chute, impact, givre qui saute).
- **S5.** Papa tousse, maigrit (à table, au portail) ; la nuit, depuis la fenêtre de sa chambre, le fils voit la lanterne et l'échelle
  contre le chêne ; papa : « Va te coucher, fiston. Ce n'est rien. ».
- **S6.** L'inspectrice devant le chêne : « Arbre numéro douze… presque mort » ; CROIX ROUGE sur le chêne de papa (gros plan autorisé).
- **S7.** La nuit, le fils suit papa : papa sur l'échelle scie une branche de SON chêne, la ligature sur l'érable ; papa avoue (plan moyen
  des deux, lanterne) ; flash-back doré ; les feuilles de l'érable s'illuminent une à une : ce sont celles du chêne (STING).
- **S8, appel + question.** Le fils monte lui-même à l'échelle avec le sécateur et greffe une branche rouge de son érable sur le chêne ;
  un bourgeon éclot sur le chêne. Pendant « Tu survivras à la règle n°15 ? Abonne-toi, rendez-vous demain. », l'ANIMATION D'ABONNEMENT
  du moteur joue (`appel_abonne: true`, voir `conte/bougies` et `conte/ombres`) : plan calme, bas-centre dégagé, affiche « RÈGLE N°15 /
  DEMAIN » lisible. Dernier plan large : le chêne et l'érable liés par les greffes, père et fils dessous, pour la question finale.

### Sons
Vent d'hiver dans les branches nues (boucle), corbeaux lointains, pas qui craquent sur le givre, bombe de peinture (cliquetis de bille +
psscht), tampon, valise posée (thud), craquement puis chute d'une branche (impact lourd), feuilles qui bruissent (seul l'érable), toux
(synthèse douce, plafonnée), échelle qui cogne contre l'écorce, scie, ruban serré, porte et fenêtre, battement de cœur en S6–S7, montée de
tension, STING original sur « Tu es né trop tôt », petit « pop » doux du bourgeon, carillon léger à la fin.
« Numbers » discrète : curieuse (S1–S2), inquiète (S3–S5), froide et tendue (S6), suspendue puis tendre et ample (S7–S8).

### Miniatures (images brutes)
1. Gros plan du fils en larmes, levant les yeux, éclairé par la lanterne, l'érable rouge flou derrière lui.
2. Le chêne de papa avec la grande CROIX ROUGE fraîche, papa amaigri devant, regard inquiet, l'érable rouge vif à côté (seule couleur).

## C — « Dans cette ville, la police contrôle les poignées de main… CLAC-BIP ! » (`humour-poignees`, monde `poignees`)

Sketch absurde, rythme rapide (un gag visuel toutes les 5–10 s). À SALUVILLE, toute poignée de main doit être validée par la BRIGADE
DES POIGNÉES DE MAIN : l'INSPECTEUR BERTRAND (très sérieux) et sa collègue LOLA (brigadière, chaotique) contrôlent chaque salut avec un
APPAREIL qui mord la poignée : « CLAC-BIP ! POIGNÉE NON CONFORME ! » (voix féminine synthétique = l'appareil). Escalade : le boulanger
essaie à deux doigts (amende « un euro par doigt ! »), le sportif au coude (Lola fait la démonstration et décoiffe l'inspecteur), mamie
avec un gant de cuisine, le voisin et le maire à distance puis en sautant, le poissonnier avec un poisson… L'inspecteur craque :
« Plus personne ne se serre la main ! ». Twist : l'appareil était réglé sur « POIGNÉE DE PIED » (il refusait toutes les poignées normales) ;
l'appareil verbalise l'inspecteur lui-même (« Abus de contrôle ») ; le maire promeut Lola COMMANDANTE ; elle lui demande une poignée de main…
CLAC-BIP final, « Noooon ! ». Dernière réplique = question.

### Identité visuelle
La PLACE DE SALUVILLE, très ensoleillée, couleurs vives de comédie (ciel bleu franc, façades jaune, corail, menthe, lilas) :
- fontaine centrale, BOULANGERIE (vitrine de baguettes, enseigne « BOULANGERIE »), POISSONNERIE (étal de glace, poissons), MAIRIE avec
  drapeau et balcon, bancs, réverbères, pigeons ;
- une STATUE qui tend la main (personnage inventé en bronze) au centre : elle se fait verbaliser aussi (ticket collé dessus en S5) ;
- panneau inventé : « SALUVILLE — POIGNÉES DE MAIN SOUS CONTRÔLE » ; guérite/stand de la brigade avec gyrophare.
L'APPAREIL (signature visuelle, toujours identique) : gros boîtier JAUNE vif à poignée, avec deux mâchoires qui se referment (« CLAC »),
un écran qui flashe ROUGE « NON CONFORME », un voyant, et une fente qui imprime des tickets ; à chaque scène, le ticket est plus grand
(ticket normal → ruban qui s'enroule autour des gens → ruban qui recouvre la statue). En S7 l'écran montre « MODE : POIGNÉE DE PIED » avec
une icône de pied, puis un ticket « CONTRAVENTION : L'INSPECTEUR ».
Habillage du moteur déjà prévu dans le récit (accroche, lieu, compteur « AMENDES », mots géants) : ne pas le dupliquer en 3D.

### Personnages (apparence identique d'un plan à l'autre)
- **L'INSPECTEUR BERTRAND** : uniforme bleu marine à boutons dorés, képi, lunettes carrées, moustache fine, posture raide, carnet ; il se
  décompose au fil du sketch (képi de travers, cheveux en pétard après le coude, uniforme couvert de tickets, il s'effondre à genoux à la fin).
- **LOLA** (brigadière puis commandante) : uniforme bleu ciel, queue de cheval rousse, casquette, grands gestes, sourire ; en S7 le maire lui
  accroche un insigne doré « COMMANDANTE ».
- **L'APPAREIL** (voix féminine) : voir ci-dessus.
- **Habitants** : le BOULANGER (tablier blanc, toque, baguette), le SPORTIF (survêtement fluo, bandeau), MAMIE (chignon blanc, gilet rose,
  gant de cuisine à carreaux), le VOISIN (pull vert, très à distance), LE MAIRE (écharpe tricolore, petit et rond, saute), le POISSONNIER
  (tablier ciré jaune, bottes, poisson à la main), un chien.

### Scènes (instants : `npx tsx scripts/mots.ts humour-poignees`)
- **S1, accroche 0–3 s.** Image 0 : deux habitants se serrent la main sur la place, l'appareil jaune les mord en gros plan : flash rouge,
  CLAC-BIP. Présentation de la brigade (plan large de la place, inspecteur et Lola en position).
- **S2, deux doigts.** Le boulanger tend deux doigts ; CLAC-BIP ; ticket ; « Un euro par doigt ! » / « Deux euros ? C'est le prix d'une
  baguette ! » (il tend une baguette en paiement).
- **S3, le coude.** Le sportif tend le coude ; Lola fait la démonstration, son coude percute la tête de l'inspecteur, képi qui vole,
  cheveux en pétard : « Aïe ! Ma coiffure ! » ; CLAC-BIP.
- **S4, le gant.** Mamie arrive avec un gant de cuisine ; CLAC-BIP ; ruban de ticket ; sa réplique piquante.
- **S5, à distance.** Le voisin salue de très loin, le maire saute pour serrer la main ; tout le monde est verbalisé : « Les chiens aussi !
  La statue aussi ! » (ticket géant collé sur la statue, le chien avec un ticket).
- **S6, il craque.** Le poissonnier tend un poisson (gifle de poisson involontaire) ; l'inspecteur, couvert de tickets, hurle : « Plus
  personne ne se serre la main ! Plus jamais ! » ; place figée.
- **S7, le réglage.** Lola retourne l'appareil : écran « MODE : POIGNÉE DE PIED » (gros plan) ; « Hein ? Poignée de pied ? » ; l'appareil
  imprime « CONTRAVENTION : L'INSPECTEUR » ; le maire sur le balcon promeut Lola : insigne doré.
- **S8, commandante.** Lola tend la main : « serrez-moi la main » ; l'inspecteur hésite, serre ; CLAC-BIP final ; « Noooon ! »
  (inspecteur à genoux, ruban de tickets) ; Lola se tourne vers la caméra pour la question (plan moyen, souriante). `appel_abonne: false`.

### Sons
Signature CLAC (mâchoire mécanique) + BIP (deux tons) à CHAQUE contrôle, imprimante à tickets (crépitement), sifflet de police, fontaine
et pigeons (ambiance), « boing » du coude, gifle de poisson, envol de pigeons, rebond du maire, roulement de tambour léger avant le
twist, « ding » du réglage, foule qui s'exclame (synthèse), whoosh comiques sur les zooms, tampon de l'insigne, trombone triste ORIGINAL
(synthèse) sur « Noooon ! ». « Numbers » TRÈS discrète sous les voix (consigne).

### Miniatures (images brutes)
1. Gros plan de l'inspecteur Bertrand, choqué, yeux écarquillés, képi de travers, couvert de tickets, l'appareil flou au premier plan.
2. L'appareil jaune qui mord deux mains serrées, écran rouge « NON CONFORME », éclat rouge, Lola hilare derrière.

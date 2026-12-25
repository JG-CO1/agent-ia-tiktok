#!/usr/bin/env python3
"""Écrit les consignes des lieux 3D des longues de hits (docs/consignes-mondes/longue-<film>-<n>-<lieu>.md).
Un seul modèle pour tous : seuls changent le film, le lieu et ses points propres. La direction détaillée reste dans docs/longue-<film>-regie.md.
Usage : python3 scripts/longue/consignes.py [film…]
"""
import json
import os
import sys

FILMS = {
    "cimetiere": dict(short="cimetiere-cloches", univers="cimetiere", genre="un conte émouvant, nocturne et doux, jamais effrayant",
        socle="le cimetière entier et sa géographie (colline, mur, arche, allée, chapelle et vitrail, cabane, les deux tombes, cent cloches instanciées, le banc), avec un paramètre d'heure et de saison ; une cloche qui sonne et son onde dorée, `cloche(T, t0)`, la même partout ; les quatre notes de la berceuse et leur réponse ; la terre qui remonte et la terre qui se referme, une seule fonction de 0 à 1 ; le narrateur à 25 ans et de 5 à 10 ans, maman, monsieur Armand, la dame du banc, l'assemblée en noir, le chat ; la part de gâteau et sa petite cuillère, les moufles, la lampe torche, la lanterne",
        interdits="Cercueil toujours fermé ; aucun corps, aucun squelette, aucune image d'accouchement ni de bébé mort : l'enfant perdu se dit par des objets et par une place vide.",
        lieux=[("colline", ["C'est l'ouverture du film : elle décide si on reste. La terre qui rend les fleurs doit se comprendre en une seconde, sans texte.", "Les trois refus sont trois petites comédies : un cadre, une couleur et une chute chacun."]),
               ("maison", ["Trois chaises, jamais deux ; la troisième part de gâteau est visible dans tous les plans de table, sans que la caméra insiste.", "Le long plan des fouilles est ton spectaculaire : une seule caméra, aucune coupe, les objets volent sans traverser un meuble."]),
               ("enterrement", ["Même cadre pour les trois fois : seule la hauteur du soleil change, et la terre va plus vite à chaque reprise.", "Le grand beau temps est presque injuste : ciel franc, ombres nettes, parapluies fermés."]),
               ("nuit", ["C'est le cœur du film (chapitres 4 et 5) : bleu profond, brume basse, une seule source chaude à la fois. On doit toujours distinguer les visages.", "« J'ai un frère. » : tout s'arrête sur le mot, les deux ondes se posent ensemble, puis un vrai silence."]),
               ("retour", ["La dame du banc se libère : c'est le premier vrai rire du film, donne-lui deux plans.", "Le prénom gravé reste caché par la main du narrateur, à chaque image."])]),
    "bakoutoubo": dict(short="humour-bakoutoubo-son", univers="bakoutoubo", genre="une comédie absurde et tendre",
        socle="le héros turquoise, seul personnage aux couleurs froides ; le Bakoutoubo de base (coupe au carré brune, pull orange-rouge, badge, sourire serein) et tous ses rôles par UN accessoire ; la foule instanciée (jusqu'à 300) avec ses gestes d'ensemble : lever la main, applaudir, se pencher, faire chut ; la fille au carnet ; le squelette et le hamster à la coupe au carré ; le tapis rouge roulé puis déroulé, une seule fonction ; le trombone dans le buisson ; le monsieur au mètre ruban ; la banderole ; le badge vide",
        interdits="Jamais une moquerie d'un peuple, d'un accent ou d'un vrai prénom : « Bakoutoubo » est un nom inventé, le ridicule est toujours pour la situation. Croix d'hôpital VERTE. Son vrai prénom n'est ni entendu, ni lisible.",
        lieux=[("aeroport", ["C'est l'ouverture du film : trois cents personnes se lèvent d'un coup, vues du plafond, et on trouve le point turquoise en moins d'une seconde.", "Le tableau des départs claque pour de vrai : quarante lignes qui battent, puis le même mot partout."]),
               ("ecole", ["Tu poses la mécanique du rire : un gag par plan, un temps d'arrêt après chaque chute.", "Le contrôle et le tableau : 27 élèves dans le cadre, une seule addition fausse, lisible.", "La fin répond au début : mêmes cadres, le nouveau est à son tour le seul en couleur froide."]),
               ("ville", ["La montagne d'enfants est ton spectaculaire : quatre-vingts petits pulls qui s'assoient proprement les uns sur les autres, personne ne tombe ni n'a mal, aucun corps n'en traverse un autre.", "Le tapis roulé, le trombone et le monsieur au mètre ruban sont déjà là, au fond, sans que la caméra insiste."]),
               ("maison", ["La phrase de la mère : la caméra passe d'un visage à l'autre, exactement sur les mots, et s'arrête sur le frère.", "Le héros reste sincère pendant la demande en mariage : c'est ce sérieux qui fait rire."]),
               ("mairie", ["Le tapis rouge est ton spectaculaire : plan-séquence de profil, le tapis répond à ses talons à l'image près.", "Le moment vrai : le badge enfin écrit, 4 000 sourires, et sur SON visage quelque chose qui cède."])]),
    "masques": dict(short="masques", univers="masques", genre="un conte étrange et doux, jamais effrayant",
        socle="le masque de porcelaine et ses expressions (sourire, colère, mépris, tristesse), une seule fonction `masque(expression, k)` qui déforme vraiment la peinture ; le narrateur (cicatrice claire sur la main gauche), Léa, la boulangère, la fleuriste, Émile, Achille, la foule masquée instanciée, et leurs vrais visages, tous différents, pour la fin ; la Grande Lanterne et ses mille facettes, avec un état « allumée » par étages ; la neige ; la couleur du film, un seul réglage qui se vide de chapitre en chapitre puis revient",
        interdits="Aucun visage nu avant le chapitre 5, sauf le bébé. Aucun effet d'horreur, ni cri, ni sursaut. La dispute finale : aucun coup, aucune insulte. La chute d'Achille se voit de loin, sans douleur ni blessure.",
        lieux=[("rue", ["C'est l'ouverture du film : la vague des grimaces part du premier rang et file jusqu'au fond ; on comprend en deux secondes que c'est son regard qui commande.", "Toujours le trajet des yeux AVANT le changement : deux axes, très clairs."]),
               ("atelier", ["Les murs de sourires qui sèchent : trois profondeurs, un seul masque qui a déjà un sourcil froncé, flou, derrière Émile.", "Quand son masque bouge, la caméra ne montre pas ce qu'il devient : seulement les mains du garçon."]),
               ("lanterne", ["La boule de neige est ton spectaculaire : même scène que la fête, l'autre angle, une seule caméra qui la suit.", "Tous avaient vu : chaque masque tourné vers lui, l'un après l'autre, sans un bruit."]),
               ("vitrine", ["Un seul cadre, les deux Léa : celle qui sourit et celle qui pleure. Tiens-le, avec un mouvement de caméra très lent."]),
               ("place", ["Le premier visage nu est l'événement du film : la neige sur ses joues, puis « C'était moi. »", "Chaque visage de la ville est différent : nez, rides, taches de rousseur, dents de travers. La dernière image reste vivante dix secondes."])]),
    "objets": dict(short="objets-trouves", univers="objetstrouves", genre="un conte familial, drôle puis bouleversant",
        socle="Sacha (12 ans, et bébé), papa Basile, le vieux monsieur Simon, Nina, monsieur Paul (un objet en moins à chaque passage), la foule de la ville ; le geste du ramassage et la petite étincelle dorée « trouvé », une seule fonction ; l'étiquette « TROUVÉ PAR » ; la montre à gousset ; le panier d'osier et la couverture verte ; les objets qui débordent, instanciés ; la rue d'automne ; la couleur du film, un seul réglage de 0 à 1 (couleurs, puis gris et sépia où seules la montre et, à peine, la couverture verte restent colorées), et la lumière qui se rallume volet par volet",
        interdits="L'enfant n'a pas été abandonné, personne n'est un méchant, le bébé va toujours bien ; ni police, ni tribunal : on suit la section « Pudeur » de la régie à la lettre.",
        lieux=[("ruelle", ["C'est l'ouverture du film : elle décide si on reste. La main se ferme sur la montre et l'onde avale les couleurs : ça se comprend sans texte.", "Le vieux monsieur et la montre : garde les gestes du Short, c'est par eux qu'on reconnaît l'histoire."]),
               ("rue", ["La règle doit se comprendre en images : on perd, on trouve, c'est à soi. Monsieur Paul est le gag qui revient.", "La fin répond au début, au même endroit, avec le même cadre."]),
               ("maison", ["Le plus gros morceau du film, et le plus intime : papa Basile a des mains énormes et des gestes très doux.", "Au chapitre 5, la caméra se calme : plans plus longs, mais jamais une image fixe."]),
               ("marche", ["Dix secondes, vraies : le marché déborde de vie et la foule continue ; l'émotion vient du calme autour de Simon, pas du bruit. Seul endroit en couleurs du chapitre."]),
               ("nuit", ["Le retour des couleurs est ton spectaculaire : volet par volet, jusqu'au ciel, calé sur « tic, tac ».", "Les deux hommes se regardent, et Basile fait le premier pas : plan large, personne ne parle."])]),
    "statue": dict(short="regle-statue", univers="statue", genre="un conte de crépuscule, étrange et tendre",
        socle="la place d'automne complète (pavés, façades, horloge, banc, lampadaires, grand panneau de la règle n°3) avec un paramètre d'heure ; la statue de pierre moussue, sa façon de bouger (peu, lourdement, craquements, poussière) et la lueur dorée de ses fissures, une seule fonction ; Milo, maman (souvenirs, même écharpe lavande un peu plus pâle à chaque scène), papa, Zélie, madame Roussel, le boulanger, Monique, monsieur Bastien, la foule instanciée ; l'écharpe, le sachet de lavande, le drap, la corde ; les feuilles",
        interdits="Aucun effet d'horreur, aucune apparition, aucun fantôme : la statue n'est pas maman, c'est une pierre qui garde des mots avec soin. Ni hôpital, ni lit, ni départ : on suit la section « Pudeur » de la régie à la lettre.",
        lieux=[("jour", ["Tu installes la ville et sa règle : plein jour, drôle et vivant ; la statue est toujours quelque part dans le cadre.", "Le secret du boulanger est ton spectaculaire : la phrase en lettres de lumière rebondit de façade en façade, on peut la lire.", "La plaque de la règle n°3 est trop neuve : la caméra s'arrête dessus sans insister, Milo passe sans la voir."]),
               ("soir", ["Le plus gros morceau : le crépuscule violet du Short, même banc, mêmes cadres au début, puis on les dépasse.", "La statue bouge peu : chaque mouvement est un événement.", "Trois soirs, même cadre : maman, minuscule et nette, au fond. On la voit, Milo jamais."]),
               ("maison", ["Lumière chaude contre le violet de la rue : on voit la place par la fenêtre.", "Les bottines à fermeture éclair : c'est la révélation, un seul gros plan, puis les trois soirs revus sous l'autre angle."]),
               ("ville", ["Le rond dans la buée : un an de soirs défile dedans, et la petite silhouette prune y est toujours.", "La phrase de Zélie se comprend avec des petits pains, sans le son."]),
               ("nuit", ["Tu fais l'ouverture du film ET son sommet : à l'image 0, la statue tombe déjà à genoux ; au chapitre 5, le moment vrai, avec un vrai silence.", "Un an de soirs, sans aucune coupe : la place change autour d'eux.", "La dernière image reste vivante dix secondes."])]),
}

REGLES = """Règles communes :
- Un plan toutes les 2 à 4 s, coupes sur les mots, jamais deux plans de suite avec le même cadre (sauf si la régie le demande), toujours un mouvement de caméra lent et lisible, jamais plus de 1,5 s d'image fixe. On montre ce que la voix dit au moment où elle le dit. Dès qu'un personnage parle (répliques du récit), sa bouche bouge et l'autre réagit.
- 16:9 : compose en largeur, deux ou trois personnes plutôt qu'un visage ; sous-titres en bas : rien d'important sous 80 % de la hauteur, visages entre 15 % et 65 %. Coin haut gauche libre au début de chaque chapitre (la plaque s'y affiche).
- Intérieurs : jamais de ciel visible au-dessus d'un mur ni de fil de lampe qui s'arrête dans le vide. Murs du fond et `plafond` des suspensions à 11 m environ ; papier peint répété sur un deuxième étage de panneaux. Rien ne montre le haut d'un mur coupé dans le cadre.
- Un geste répété (poser, taper, cligner) dure au moins 0,25 s à l'aller comme au retour : pas de main ni d'objet qui surgit en une image, aucun geste qui commence dans les 0,25 s avant une coupe.
- Un bras, une main ou un pied montrés seuls sortent toujours du bord du cadre ou d'un meuble, jamais coupés net dans l'image ; rien ne passe devant un visage ; aucune traversée, même en plan serré.
- Trois profondeurs, trois détails de vie par décor au moins, ciel et profondeur de champ, enseignes lisibles en français correct. {interdits}
- Foule, feuilles, neige, gouttes : toujours instanciées. Aucun clignotement : 3 flashs par seconde au plus.
- Bruitages riches et synchronisés, ambiances en boucle limitées à tes passages, avec fondus ; aucun mot dans les sons ; pas de musique (elle est posée au mixage).

Machine très partagée (rendus en cours, prioritaires) : une seule commande lourde à la fois, `nice -n 5` au plus, toute image par `bash scripts/sous-verrou.sh …`, au plus un seul rendu d'image à la fois, commandes de plus de 100 s en arrière-plan suivi (jamais de processus détaché : ni `nohup`, ni `setsid`, ni `&` final). Une commande refusée ne se contourne pas : dis-le dans ton rapport. Travaille surtout au croquis (`scripts/croquis.ts`), puis deux planches de 24 images au plus en vraie lumière, la SECONDE APRÈS les derniers réglages. Si le code plante, `croquis.ts` laisse l'ancienne image en place : cherche « error » dans sa sortie. Dans `effets()` et `acteurs()`, T est toujours arrondi à l'image entière. Fichiers temporaires dans `/tmp/monde-longue{film}-{lieu}/`, à effacer à la fin. Les fichiers partagés sont aussi modifiés par d'autres : relis-les juste avant, change seulement tes lignes, écris de façon atomique.

Contrôles avant de rendre la main, sur TES passages (`--debut s --fin s` quand l'outil l'accepte) : physique 0 grave, `npx tsx scripts/controle-camera.ts longue-{film}` 0 traversée dans tes plans, cadrage 0 grave, lumière, types (`bash scripts/types.sh longue{film}`), deux planches réellement ouvertes et relues.

Interdit : git, rendu complet, voix, réseau, lecture de `.env`, toucher à CLAUDE.md, aux permissions ou au monde d'une autre vidéo, tout logo ou élément de Roblox, FiveM ou GTA. Aucun identifiant de modèle d'IA dans les fichiers.
"""


def ecrire(film):
    f = FILMS[film]
    recit = json.load(open(f"histoires/recits/longue-{film}.json"))
    minutage = f"histoires/sorties/longue-{film}/minutage.json"
    m = json.load(open(minutage))
    voix = (f"La voix EXISTE (ElevenLabs, 25 décembre 2026, {round(m['duree'])} s) : `{minutage}` est le VRAI minutage."
            if not m.get("estime") else f"La voix n'est pas encore enregistrée : `{minutage}` est ESTIMÉ et sera remplacé par le vrai.")
    premier, noms = f["lieux"][0][0], [n for n, _ in f["lieux"]]
    for k, (lieu, points) in enumerate(f["lieux"], 1):
        t = [f"Tu construis {'le socle et le premier lieu 3D' if k == 1 else f'un lieu 3D (`{lieu}`)'} d'une vidéo longue horizontale (1920x1080, 30 i/s) dans le dépôt /home/user/agent-ia-tiktok. Commence toujours tes commandes par `cd /home/user/agent-ia-tiktok`. Réponds en français.\n",
             f"Vidéo : `longue-{film}`, « {recit['titre']} » : {f['genre']}, la version longue (environ {round(m['duree'] / 60)} minutes, 6 chapitres) d'un des Shorts les plus vus de la chaîne (`{f['short']}`, monde `video/histoire/blocs/conte/{f['univers']}/`). Les spectateurs du hit doivent la reconnaître : même univers, mêmes personnages, même retournement. Monde `video/histoire/blocs/conte/longue{film}/`, coupé en {len(noms)} lieux. Récit : `histoires/recits/longue-{film}.json`. {voix} Aucune seconde en dur quand même : tout se cale sur les mots (`t(d, scène, mot)`). Ne modifie ni le récit, ni la voix, ni le minutage.\n",
             f"À lire dans l'ordre : `docs/longue-{film}-regie.md` (ta mission : chaque point compte, surtout les fils rouges, ce que le spectateur du hit doit reconnaître et la section de ton lieu), puis `docs/longue-mer-regie.md` pour l'organisation, les contrats et les lectures qu'elle donne. Quand deux consignes se contredisent sur la taille des personnages, `docs/ORDRES-REEL-23-DEC.md` gagne : personnages ENTIERS dans deux plans sur trois au moins, marge de 5 %, un gros plan sur quatre au plus et 1,5 s au plus, jamais seul dans une scène.\n"]
        if k == 1:
            t.append(f"""Tu es le PREMIER des {len(noms)} : tu écris le socle commun, puis le lieu `{lieu}`. Les autres agents partiront de ton travail : il doit être simple, stable et documenté.

Partie 1, le socle (`video/histoire/blocs/conte/longue{film}/`), sur le modèle exact de `conte/longuemer/` (déjà fini : même découpage en fichiers, mêmes noms de fonctions) :
- `histoire.ts` : la table `TEMPS` complète, [passage, lieu, scène, mot], pour TOUTE la vidéo ({', '.join(noms)}), d'après la répartition de la régie. Vérifie chaque frontière avec `npx tsx scripts/mots.ts longue-{film}` : elle tombe toujours au début d'une phrase. Aucun mot sans lieu.
- `commun.ts` : {f['socle']}. En tête, dix lignes : comment appeler chaque personnage et chaque fonction commune.
- `temps.ts`, `def.ts`, `Decor.tsx`, `plans.ts`, `mise.ts`, `physique.ts`, `toile.ts`. Tant qu'un lieu n'existe pas, mets-le en attente avec un lieu vide (un sol, un ciel, un plan fixe par passage), dans son propre dossier `lieux/<lieu>/`, pour que la vidéo entière se dessine et que les types passent dès maintenant. Les autres agents remplaceront ces fichiers.
- Inscription partout où `longuemer` est inscrit (cherche `longuemer` avec grep, sans toucher à ses lignes). N'importe jamais dans un fichier partagé un module que tu n'as pas encore créé.
- Dès que le socle est stable (types à 0 erreur, vidéo entière qui se dessine), crée le fichier vide `/tmp/monde-longue{film}-{lieu}/SOCLE-PRET.txt` : les autres lieux commenceront alors ; ensuite, n'y change plus que des ajouts.

Partie 2, le lieu `{lieu}` : `lieux/{lieu}/`, `src/audio/synth-longue{film}-{lieu}.ts` et ses bruitages dans `video/public/sfx/longue{film}-{lieu}/`.
""")
        else:
            t.append(f"Le socle existe déjà (`conte/longue{film}/`) : lis d'abord l'en-tête de `commun.ts`, puis `histoire.ts`. Tu écris UNIQUEMENT le lieu `{lieu}` : `video/histoire/blocs/conte/longue{film}/lieux/{lieu}/` (il contient un lieu vide en attente : remplace-le), `src/audio/synth-longue{film}-{lieu}.ts` et ses bruitages dans `video/public/sfx/longue{film}-{lieu}/`. Tu ne touches ni au socle ni aux autres lieux ; besoin d'un changement ou d'un personnage de plus : dis-le dans ton rapport, et fais-le chez toi en attendant.\n")
        t.append("Points propres à ce lieu :\n" + "\n".join(f"- {p}" for p in points) + "\n")
        t.append(REGLES.format(film=film, lieu=lieu, interdits=f["interdits"]))
        t.append(f"Rapport final en français, 15 lignes au plus : nombre de plans, mesures réelles, instants à regarder dans le rendu, limites connues{', et ce que les autres agents doivent savoir du socle' if k == 1 else ''}. N'annonce rien que tu n'aies mesuré ou vu.\n")
        p = f"docs/consignes-mondes/longue-{film}-{k}-{lieu}.md"
        open(p, "w").write("\n".join(t))
        print(p, "voix réelle" if not m.get("estime") else "minutage estimé")


for film in sys.argv[1:] or list(FILMS):
    ecrire(film)

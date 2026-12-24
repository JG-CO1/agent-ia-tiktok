"""Longue de hit L5 : « Dans cette ville, tout ce qu'on trouve dans la rue devient à soi », version complète du Short objets-trouves (même narrateur, Sacha ;
même retournement : la photo du bébé dans la montre, c'est lui, il est un « objet trouvé »). Fiction.
Indices posés puis payés : papa Basile ne ramasse jamais rien (1 → 5), « le jour où t'es arrivé » au lieu de « né » (2 → 5), l'étiquette dans la boîte (2 → 5),
le vieux monsieur qui regarde par terre depuis des années (2 → 4), la montre arrêtée à huit heures douze (3 → 4 → 6), le bracelet de Nina (2 → 6),
et la règle elle-même, retournée à la fin : « je vous ai trouvé dans la rue, donc vous êtes à moi ».   python3 scripts/lots/recit_longue_objets.py"""
import json
from pathlib import Path

M, H, N, B, S_, P = "moi", "heros", "nina", "basile", "simon", "voisine"
S = [
 ("Ouverture", [
  (M, "J'ai ramassé une montre. Et toute la rue a perdu ses couleurs. D'un coup. Comme une vieille photo. Derrière moi, quelqu'un s'est mis à pleurer. Un vieux monsieur. Il m'a dit : "
      "elle est à moi. Et j'ai refusé de la rendre. Parce que chez nous, y'a une règle. Et si j'avais su ce qu'y avait dans cette montre… je l'aurais laissée par terre.", .1)]),
 ("Chapitre 1 : La règle est la règle", [
  (M, "Dans cette ville, tout ce qu'on trouve dans la rue appartient à celui qui le ramasse. Tout. Une pièce, un parapluie, un piano. Tu le poses, tu te retournes, c'est fini. C'est plus à "
      "toi. C'est gravé sur la fontaine : trouvé, c'est gagné.", 4.4),
  (M, "Alors ici, les gens font attention. Les chapeaux, ils ont une ficelle. Les sacs, ils ont un cadenas. Monsieur Paul s'est penché pour refaire son lacet. Trente secondes. Quand il s'est "
      "relevé, son vélo avait un nouveau propriétaire. Et ses lunettes aussi.", .6),
  (P, "La règle est la règle, monsieur Paul ! Oh. Joli chapeau.", .4),
  (M, "Y'a même un chien qui a changé de maître six fois. Lui, il est ravi. Il a six gamelles. Et un jour, une dame a fait tomber sa glace. Trois personnes ont plongé.", .6),
  (M, "Moi, je m'appelle Sacha. J'ai douze ans. Et depuis toujours, je ramasse tout. Je suis le meilleur de la ville. J'ai l'œil. Une bille à cent mètres. Un bouton dans la neige. Ma "
      "chambre, c'est une montagne. Pour aller dormir, je prends une échelle. Trouvée.", .7)]),
 ("Chapitre 2 : Papa ne ramasse rien", [
  (M, "J'habite avec papa. Il s'appelle Basile, il répare des chaises. Il est grand comme une armoire, et il fait les meilleures crêpes du monde. Mais il a un truc bizarre. Lui, il ramasse "
      "jamais rien. Une fois, y'avait un billet par terre. Un grand, tout neuf. Il l'a enjambé.", 1.4),
  (H, "Papa ! T'as vu ce que t'as laissé ?!", .4),
  (B, "Moi, j'ai déjà trouvé ce qu'il me fallait.", .5),
  (M, "Et il m'a ébouriffé les cheveux. Et puis, y'a mon anniversaire. Les autres parents, ils disent : le jour où t'es né. Papa, il dit : le jour où t'es arrivé. Je croyais que c'était "
      "une façon de parler. Et en haut de son armoire, y'a une petite boîte. Fermée. C'est la seule chose de la maison que j'ai pas le droit d'ouvrir.", .7),
  (M, "Y'a aussi une rue où il veut jamais passer. La ruelle des Brocanteurs. Quand on arrive devant, il change de trottoir. Il me serre la main un peu plus fort. Et dans cette ruelle, y'a "
      "toujours le même vieux monsieur. Il marche tout doucement. Il regarde par terre. Tous les matins. Depuis des années. Je demande à papa ce qu'il cherche. Papa répond pas.", .7),
  (M, "Et puis y'a Nina. C'était ma meilleure amie. Un jour, dans la cour, j'ai trouvé un bracelet. Avec une petite étoile. Et Nina est arrivée en courant.", .7),
  (N, "Sacha ! C'est à moi ! C'est ma mamie qui me l'a donné. S'il te plaît.", .4),
  (H, "La règle est la règle.", .5),
  (M, "Elle a rien dit. Elle est partie. Depuis, elle me parle plus. Et le bracelet, je l'ai mis dans la montagne. Je sais même plus où.", .9)]),
 ("Chapitre 3 : La montre", [
  (M, "Et ce matin-là, je suis passé par la ruelle. Tout seul. Y'avait un truc qui brillait, entre deux pavés. Une montre. Une montre à gousset, avec une chaîne. Je me baisse. Je la prends. "
      "Et là, la rue se décolore. Le rouge des volets. Le bleu du ciel. Le vert de ma veste. Tout s'en va, comme de la peinture sous la pluie. Y'a plus que la montre qui brille.", 1.4),
  (M, "Elle est arrêtée. À huit heures douze. Je la secoue. Rien. Et je sens que quelqu'un me regarde. C'est lui. Le vieux monsieur. Pour une fois, il regarde pas par terre. Il me regarde, "
      "moi.", .8),
  (S_, "Cette montre est à moi. Rends-la-moi.", .7),
  (M, "Il a les larmes aux yeux. Et moi, j'ai un peu mal au ventre. Mais je l'ai toujours dit à tout le monde. Alors je le dis à lui.", .6),
  (H, "La règle est la règle.", .5),
  (M, "Il a pas crié. Il a hoché la tête, comme si cette phrase, il la connaissait par cœur. Et il est parti. J'ai couru jusqu'à la maison. J'ai mis la montre tout en haut de la montagne. "
      "Et les couleurs sont pas revenues.", .8)]),
 ("Chapitre 4 : Ce qu'il y avait dedans", [
  (M, "Trois jours. Trois jours en gris. Les crêpes étaient grises. Les gens, eux, ils voyaient rien. Y'avait que moi. J'ai tout essayé. J'ai frotté mes yeux. J'ai trouvé des lunettes. "
      "Rouges, normalement. J'ai même ramassé un arc-en-ciel. Enfin, un parapluie. Gris.", 1.4),
  (M, "Et la nuit, la montre faisait un bruit. Pas un tic-tac. Un tout petit bruit. Comme quelqu'un qui respire. J'ai essayé de l'ouvrir. Impossible. Alors le quatrième matin, je suis "
      "retourné dans la ruelle. Il était là. Je lui ai tendu la montre. Pas pour la rendre. Juste pour savoir.", .7),
  (H, "Pourquoi vous la cherchez depuis si longtemps ?", .5),
  (S_, "Ce n'est pas elle que je cherche.", .6),
  (M, "Il l'a ouverte, avec son pouce. D'un seul geste. Et dedans, y'avait une photo. Un bébé. Dans un panier en osier. Avec une couverture verte.", .9),
  (S_, "Je l'ai perdu dans cette ruelle, il y a douze ans. C'était jour de marché. Ma montre est tombée. J'ai posé le panier. Dix secondes, pour la ramasser. Quand je me suis relevé, le panier "
      "n'était plus là.", .7),
  (M, "Je regarde la montre. Huit heures douze.", .8),
  (S_, "Quelqu'un l'avait ramassé. Et la règle est la règle.", .7),
  (M, "Douze ans. Un panier en osier. Chez nous, y'en a un. Papa y range les pinces à linge. Et la couverture verte… je dors avec.", 1.4)]),
 ("Chapitre 5 : La petite boîte", [
  (M, "J'ai couru comme jamais. J'ai pris l'échelle. J'ai attrapé la boîte. Papa était dans l'encadrement de la porte. Il a rien dit. Il a posé sa chaise. Et il s'est assis dessus, tout "
      "doucement. J'ai ouvert. Dedans, y'avait une étiquette en carton. Celle qu'on met sur les choses qu'on ramasse. C'était son écriture.", 1.4),
  (M, "Trouvé par Basile. Ruelle des Brocanteurs. Huit heures douze.", 1.0),
  (M, "J'étais un objet trouvé.", 1.2),
  (B, "Tu pleurais. Y'avait plein de monde, et personne se baissait. Alors je t'ai pris dans mes bras. Et t'as arrêté de pleurer.", .8),
  (H, "Et lui ?", .6),
  (B, "Il est venu. Le lendemain. Il tenait à peine debout. Et moi, j'ai eu tellement peur de te perdre que je lui ai dit… la règle est la règle.", .7),
  (M, "Papa a mis ses mains sur son visage. Ses grandes mains.", .7),
  (B, "C'est la pire phrase que j'aie dite de ma vie. Depuis ce jour-là, j'ai plus jamais rien ramassé.", .6),
  (M, "Alors j'ai pensé au bracelet. À Nina. Au vieux monsieur, et à ses larmes. Moi aussi, cette phrase, je l'avais dite. À tout le monde. Tous les jours. Et je me suis vu, tout petit, "
      "dans un panier, avec quelqu'un qui dit : trouvé, c'est gagné.", 1.0)]),
 ("Chapitre 6 : Rendu par Sacha", [
  (M, "Je suis retourné dans la ruelle. Il faisait presque nuit. Il était assis par terre, contre le mur. Il cherchait plus. Il m'a dit que pendant douze ans, il m'avait regardé passer.", 1.6),
  (S_, "Tu riais. Tu tenais la main de ton papa. Je ne pouvais pas te reprendre, moi non plus. Alors j'ai attendu que ce soit toi qui me trouves.", .7),
  (M, "Je savais pas quoi faire. J'avais déjà un papa. Un seul, c'est la règle, non ? Et puis j'ai réfléchi. La règle, je la connais mieux que personne. Alors je me suis baissé. Et je l'ai "
      "pris par la main.", .9),
  (H, "Je vous ai trouvé dans la rue. Donc maintenant, vous êtes à moi. La règle est la règle.", .8),
  (M, "Il a ri. Il a pleuré. Les deux en même temps. Et dans ma poche, la montre a fait tic. Et puis tac. Et le vert de ma veste est revenu. Et le rouge. Et le bleu. Toute la rue s'est "
      "rallumée, volet par volet, jusqu'au ciel. Et au bout de la ruelle, y'avait papa Basile. Il était venu à pied. Sur le trottoir où il passait jamais.", 1.0),
  (M, "Le lendemain, j'ai descendu la montagne. Tout. Avec l'échelle. Ça a pris un mois. Le vélo de monsieur Paul. Ses lunettes. Quarante parapluies. Et tout au fond, un bracelet avec une "
      "petite étoile. J'ai frappé chez Nina.", 1.0),
  (N, "T'as mis le temps.", .6),
  (M, "Elle souriait. Et les autres ont fait pareil. Toute la ville s'est mise à rendre des trucs. Le chien, on lui a demandé son avis. Il a gardé les six maîtres. Et sur la fontaine, y'a "
      "quelqu'un qui a gravé une ligne, juste en dessous : trouvé, c'est gagné. Rendu, c'est mieux.", .8),
  (M, "Le dimanche, on est trois à table. Papa Basile fait les crêpes. Papa Simon remonte la montre. Et mon étiquette, je l'ai gardée. J'ai juste ajouté un mot. Trouvé. Deux fois.", 1.0),
  (M, "Et toi, si tu trouvais un enfant perdu, tu le rendrais ?", 1.2)]),
]
v = lambda i, **k: {"voice_id": i, **k}
r = {
 "mise_en_scene": "longueobjets", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-objets", "id": "longue-objets", "format": "longue",
 "titre": "Dans cette ville, tout ce qu'on trouve devient à soi… l'histoire complète",
 "carton_titre": ["TROUVÉ, C'EST GAGNÉ", "l'histoire complète"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 10.0, "decalage_mots": -0.13, "voix_multi": True, "short_origine": "objets-trouves",
 "premieres_phrases": ["J'ai ramassé une montre. Et toute la rue a perdu ses couleurs.", "Ici, si tu fais tomber ton chapeau, il est plus à toi.", "Mon papa a enjambé un billet. Et c'est à cause de moi.",
  "Monsieur Paul a refait son lacet. Il a perdu son vélo.", "Dans ma chambre, y'a une montagne. Et rien est à moi."],
 "voix_persos": {"moi": v("3Tp5mYhT9wrfnry9pzvV"), "heros": v("R89ZQJowZAEgiPNyC3dQ"), "nina": v("txtf1EDouKke753vN8SL"), "basile": v("5Qfm4RqcAer0xoyWtoHC"),
  "simon": v("fEtpdogpDkBrq53KdupV"), "voisine": v("McVZB9hVxVSk3Equu8EH", stabilite=.35, style=.6)},
 "mots_jaunes": ["règle", "montre", "trouvé", "Trouvé", "gagné", "Rendu", "étiquette", "bracelet", "Basile", "Simon", "couleurs"], "mots_rouges": ["perdu", "jamais", "refusé", "peur", "pleurais"],
 "scenes": [{"titre": t, "texte": " ".join(x[1] for x in rep), "repliques": [{"qui": q, "texte": x, "pause_avant": p} for q, x, p in rep]} for t, rep in S],
}
Path("histoires/recits/longue-objets.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
tot = sum(len(s["texte"]) for s in r["scenes"]); pauses = sum(x[2] for _, rep in S for x in rep)
print("signes", tot, [len(s["texte"]) for s in r["scenes"]], "| titre", len(r["titre"]), "| durée estimée", round(tot / 16.6 + pauses + r["queue"]), "s | crédits", round(tot * .44), "| répliques", sum(len(rep) for _, rep in S))

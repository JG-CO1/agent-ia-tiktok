"""
Récit de la vidéo longue n°12 (série « vies racontées en blocs ») : Serena Williams. Génère histoires/recits/sportif-serena.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-serena.py), aucune citation ni dialogue inventés, aucune polémique
(les disputes avec les arbitres et les affaires d'argent ne sont pas racontées ; la mort de Yetunde est dite en une phrase).
Scène 0 = ouverture à froid (elle gagne, et elle est pas toute seule sur le terrain), puis carton-titre pendant la pause avant la scène 1.
Fils conducteurs : LA BALLE USÉE (la vieille balle du début, jusqu'à la fin) et LA GRANDE SŒUR (Venus, toujours de l'autre côté du filet, ou juste à côté).
À VÉRIFIER AVANT LES VOIX : le passage 2026 (retour au Queen's, US Open avec Venus) n'est confirmé que par des extraits de recherche (WTA, ESPN, CBS, Yahoo) ; lire une page entière.
"""
import json
from pathlib import Path

PREMIERES = [
 "Elle gagne le plus grand match de sa vie. Et elle est pas toute seule sur le terrain.",  # RETENUE : vrai, énigme immédiate, une seule image (une petite lumière dans son ventre)
 "Pour devenir la meilleure du monde, elle doit battre sa grande sœur.",
 "Son père a appris le tennis dans un livre. Pour elle.",
 "Elle s'entraîne avec des vieilles balles qui rebondissent plus. C'est fait exprès.",
 "Elle entend des pétards à l'entraînement. C'est pas des pétards.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Elle gagne le plus grand match de sa vie. Et elle est pas toute seule sur le terrain. Regarde bien. Elle est enceinte ! De deux mois. Et le public, il en sait rien. "
  "Et en face d'elle, l'adversaire qu'elle vient de battre… c'est sa grande sœur. "
  "Elle, c'est Serena Williams."},
 {"titre": "Chapitre 1 : La télé", "pause_avant": 4.4, "texte":
  "Bon, cette histoire, elle commence avant elle. Avec son père. Richard. Un jour, il est chez lui, devant la télé. Y'a du tennis. Et le tennis, il s'en fout complètement. "
  "Sauf qu'à la fin, il voit la championne prendre son chèque. Quarante mille dollars. Et là, il se dit : mes filles, elles vont faire du tennis. "
  "Attends, y'a un petit problème. Il sait pas jouer ! Alors il achète des livres. Il regarde des vidéos. Il apprend tout seul. Pour leur apprendre après. "
  "Serena, elle naît le 26 septembre 1981, dans le Michigan. C'est la plus petite de la famille. Cinq sœurs ! Et juste au-dessus d'elle, y'a Venus. "
  "Et Venus, pour Serena, c'est tout. Elle copie tout. Sa couleur préférée ? La même que Venus. Son animal préféré ? Le même que Venus. Son rêve ? Le même que Venus. "
  "Le père, il commence avec Venus. Et la petite, elle traîne derrière, elle regarde, elle supplie : moi aussi, moi aussi ! "
  "Alors à trois ans, on lui donne une raquette. "
  "Elle est presque plus grande qu'elle."},
 {"titre": "Chapitre 2 : Compton", "texte":
  "La famille habite à Compton, en Californie. Et à cette époque, c'est chaud, Compton. Vraiment. "
  "Les terrains de tennis, ils ont des trous. Des fois, y'a même pas de filet. Et y'a des bandes, qui veulent pas partager. Le père, il se bat pour avoir le terrain. Il se fait casser des côtes. Il perd dix dents. Et il revient quand même. "
  "Ça dure deux ans. Et à la fin, il l'a, son terrain. Et tu sais quoi ? Y'a des gars des bandes qui se mettent à surveiller les petites. Pour que personne les embête. "
  "Les deux sœurs, elles commencent des fois à six heures du matin. Et le soir, après l'école, on remet ça. Des fois, faut renvoyer cinq cents balles avant de rentrer. "
  "Un jour, Serena entend des bruits. Paf, paf, paf. Elle croit que c'est des pétards. "
  "C'était pas des pétards. "
  "Et même avec tout ça, elle gagne. À neuf ans, elle a joué quarante-neuf matchs chez les petites. Elle en a perdu trois. "
  "Quarante-six victoires. Dans sa catégorie, celle des moins de dix ans, elle est numéro un. "
  "Et le père, il regarde ces terrains pourris, et il se dit : maintenant, il leur faut un vrai coach."},
 {"titre": "Chapitre 3 : La petite sœur", "texte":
  "1991. La famille part en Floride. Le coach, il s'appelle Rick Macci. Et ce qui le choque chez les deux sœurs, c'est qu'elles lâchent rien. Aucune balle. Jamais. "
  "Et le père, il a une technique bizarre. Il veut pas des balles neuves. Il prend les vieilles, les toutes pourries, celles qui rebondissent plus. Exprès ! Comme ça, faut courir plus vite, et plier les jambes. "
  "Alors imagine, le jour où on leur donne une vraie balle. "
  "Venus passe pro à quatorze ans. Et l'année d'après, devine. Serena aussi. À quatorze ans. "
  "Et tout le monde parle de qui ? De Venus. La star, c'est Venus. L'autre, c'est la petite sœur. "
  "En 1998, en Australie, elles jouent pour la première fois l'une contre l'autre, chez les grandes. Dix-sept ans contre seize ans. Et c'est Venus qui gagne. Normal. "
  "Et arrive 1999. Au printemps, à Paris, elles gagnent Roland-Garros en double. Ensemble. Trop belles. "
  "Et à la fin de l'été, c'est l'US Open, à New York. Un des quatre plus grands tournois du monde. Dans la famille, personne en a jamais gagné un, toute seule. Et tout le monde sait que la première, ça sera Venus. "
  "Bah non. "
  "C'est la petite. "
  "Dix-sept ans, et elle soulève la coupe ! Et dans les tribunes, y'a sa grande sœur, qui la regarde. Et elle sourit pas trop. Parce qu'elle l'adore, sa sœur. Mais la première, ça devait être elle. "
  "T'as déjà vécu ça ? T'es content pour quelqu'un, et t'as mal en même temps. "
  "Et Venus, elle aurait pu lui en vouloir. Elle fait l'inverse. Elle s'entraîne encore plus. Et l'année d'après, elle en gagne deux."},
 {"titre": "Chapitre 4 : Tout gagner, tout perdre", "texte":
  "2002. Écoute bien. Serena gagne Roland-Garros. En finale, elle bat Venus. Elle gagne Wimbledon. En finale, elle bat Venus. Elle gagne l'US Open. En finale… t'as compris. "
  "Et début 2003, elle gagne en Australie. Donc elle a les quatre coupes chez elle. En même temps ! Et comme c'est elle, elle invente même un nom pour ça : le Serena Slam. "
  "Elle a vingt et un ans. Elle est en haut du monde. "
  "Et tout s'arrête. "
  "D'abord, son genou. On l'opère. Et un mois après, en septembre, elle perd sa grande sœur, Yetunde. Tuée, à Los Angeles. "
  "Ça, y'a pas de coupe qui répare ça. "
  "Elle joue encore. Mais elle a plus envie. Elle est blessée, elle est vidée. Et en 2006, celle qui était numéro un, elle est cent trente-neuvième. "
  "Les gens disent : c'est fini, Serena. "
  "Alors elle part loin. En Afrique de l'Ouest. Et ce voyage, elle dit qu'il lui a changé la vie. Elle rentre avec un truc dans les yeux. Avec sa fierté. "
  "En 2008, elle gagne l'US Open. Et en 2009, elle est de nouveau numéro un. "
  "Et avec Venus, à deux, du même côté du filet ? Alors là, c'est simple. Quatorze grands tournois. Et trois médailles d'or aux Jeux olympiques. Tu mets les deux sœurs ensemble, et bon courage, frère."},
 {"titre": "Chapitre 5 : Vingt-trois", "texte":
  "2011. Elle arrive plus à respirer. À l'hôpital, on trouve un caillot de sang dans son poumon. C'est super grave. Pendant des mois, plus de tennis. Et on recommence : elle va arrêter, c'est sûr. "
  "Et en 2012, à Roland-Garros, elle perd au premier tour. Ça lui était jamais arrivé dans un grand tournoi. "
  "Sauf que Serena, quand tu lui dis que c'est fini, elle prend ça pour une blague. Le même été, elle gagne Wimbledon. Elle gagne les Jeux olympiques, toute seule. Et les Jeux olympiques encore, avec Venus. Et l'US Open derrière. Voilà. "
  "En 2015, elle gagne encore Roland-Garros. Malade ! Son vingtième grand titre. Et elle parle au public… en français. "
  "Cette année-là, elle est à deux matchs de gagner les quatre grands tournois la même année. Dans toute l'histoire, y'a que trois femmes qui l'ont fait. Deux matchs ! Et elle perd. Contre la quarante-troisième du monde. Personne comprend. Même pas les gens dans les tribunes. "
  "Le record, à l'époque moderne, c'est vingt-deux. Steffi Graf. Et plus elle s'approche, plus c'est dur. En 2016, elle perd une finale. Puis une autre. Elle raconte qu'elle en dort plus la nuit. Et à Wimbledon, ça y est. Vingt-deux. "
  "Il en manque une. Une seule. "
  "Janvier 2017. Finale en Australie. Et de l'autre côté du filet, qui c'est ? "
  "Venus. "
  "Leur première fois chez les grandes, c'était ici. Dix-neuf ans avant. "
  "Et la petite sœur gagne. Vingt-trois ! Et là, devant tout le monde, elle parle pas d'elle. Elle dit que sans Venus, elle en aurait pas vingt-trois. Elle en aurait même pas une. "
  "Et le reste, elle le racontera que plus tard. Ce jour-là, sur le terrain, elles étaient trois."},
 {"titre": "Chapitre 6 : La vieille balle", "texte":
  "Le 1er septembre 2017, la petite Olympia arrive. Et l'accouchement, il se passe mal. On l'opère en urgence. Et après, encore les caillots dans les poumons. Encore des opérations. Elle reste six semaines sans pouvoir se lever de son lit. "
  "La fille la plus forte du monde. Et elle peut même pas porter son bébé comme elle veut. "
  "Et devine ce qu'elle fait. Moins d'un an après, elle est en finale à Wimbledon. Et en finale à l'US Open. "
  "Elle les perd. L'année d'après, elle refait deux finales. Elle les perd aussi. Quatre finales. La vingt-quatrième coupe, elle l'aura pas. "
  "Mais des mamans, dans le monde entier, elles ont regardé ça. Et je crois qu'elles ont pas vu une fille qui perd. "
  "En 2022, à l'US Open, elle fait ses adieux. Un an plus tard, elle a une deuxième fille, Adira. Et avec sa fondation, elle fait construire des écoles. En Afrique, et en Jamaïque. "
  "Fin de l'histoire ? Bah non. T'as toujours pas compris comment elle marche. "
  "Juin 2026. Quarante-quatre ans. Deux enfants. Elle revient ! Et son premier match, en double, elle le gagne. "
  "Et en septembre, elle rejoue l'US Open. En double. Et à côté d'elle, y'a qui ? "
  "Venus. Quarante-six ans. Sa grande sœur. "
  "Elles jouent trois heures. Elles perdent de rien du tout, au bout du bout du dernier set. "
  "Et franchement ? On s'en fout du score. "
  "Parce qu'à Compton, les vieux terrains avec des trous, ils sont tout neufs, maintenant. Et ils portent leur nom. À toutes les deux. Et dans leur ancien quartier, elles ont ouvert un endroit pour aider les gens. Avec un nom dessus : Yetunde. "
  "Vingt-trois coupes, elle a. Et la plus grande chance de sa vie, c'était même pas une coupe. C'était d'avoir quelqu'un devant elle. Quelqu'un à rattraper. "
  "Alors dis-moi : toi, c'est qui, la personne que t'as toujours voulu rattraper ?"},
]

R = {
 "mise_en_scene": "serena", "rendu": "cinema", "sous_titres": "mots", "episode": "sportif-serena", "id": "sportif-serena", "format": "longue",
 "titre": "Elle gagne la finale… enceinte 🎾 Serena Williams, sa vie racontée en blocs",
 "carton_titre": ["SERENA WILLIAMS", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Serena": "Séréna", "Venus": "Vinus", "Compton": "Comptone", "Rick Macci": "Rik Matchi", "Yetunde": "Yétoundé", "Steffi Graf": "Chtéfi Graf", "Olympia": "Olimpia", "Adira": "Adira", "Serena Slam": "Séréna Slam", "US Open": "You Ess Opène", "Michigan": "Michigane"},
 "mots_jaunes": ["Serena", "Venus", "Richard", "Compton", "Wimbledon", "Roland-Garros", "Australie", "Floride", "raquette", "balle", "balles", "coupe", "coupes", "enceinte", "Yetunde", "Olympia", "Adira", "vingt-trois", "vingt-deux",
   "1981", "1991", "1998", "1999", "2002", "2003", "2006", "2008", "2009", "2011", "2012", "2015", "2016", "2017", "2022", "2026"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/sportif-serena/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/sportif-serena.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES), "titre", len(R["titre"]))

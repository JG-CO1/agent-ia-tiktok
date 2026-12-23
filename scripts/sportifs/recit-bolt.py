"""
Récit de la vidéo longue n°11 (série « vies racontées en blocs ») : Usain Bolt. Génère histoires/recits/sportif-bolt.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-bolt.py), aucune citation ni dialogue inventés, aucune polémique.
Scène 0 = ouverture à froid sur l'image impossible (un lacet défait qui claque au vent, et l'homme va plus vite que tout le monde), puis carton-titre pendant la pause avant la scène 1.
Fils conducteurs : LE LACET DÉFAIT (il réussit sans que tout soit parfait), L'ÉCLAIR (il le suit partout) et LES AUTRES (le frère, le coach, les coéquipiers), jusqu'à la question finale.
"""
import json
from pathlib import Path

PREMIERES = [
 "Il bat le record du monde avec un lacet défait.",  # RETENUE : vrai, absurde, et ça se voit en une image
 "L'homme le plus rapide du monde est tombé. À sa dernière course.",  # gardée pour la fin
 "La foudre est tombée pile quand il a gagné.",
 "Il a gagné les Jeux en mangeant des nuggets.",
 "Il freine avant l'arrivée. Et il bat quand même le record.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Il bat le record du monde avec un lacet défait. Et en plus, il freine avant la ligne ! Tranquille. Personne n'a jamais couru aussi vite que lui. Personne. "
  "Mais à sa toute dernière course, l'homme le plus rapide du monde… il a pas pu finir tout seul. "
  "Lui, c'est Usain Bolt."},
 {"titre": "Chapitre 1 : La rue", "pause_avant": 4.4, "texte":
  "Le 21 août 1986, à Trelawny, en Jamaïque, un petit garçon arrive. Usain. Son père, c'est Wellesley. Sa mère, c'est Jennifer. Il a un frère, Sadiki, et une sœur, Sherine. "
  "Et le petit Usain, il pense pas du tout à courir. Lui, son truc, c'est le cricket. Et le foot. Avec son frère, dans la rue, tout le temps. Il est fan de Manchester United, mais fan de ouf. "
  "Sauf qu'à l'école primaire, y'a un truc bizarre. À la course, personne le rattrape. À douze ans, c'est le plus rapide de toute l'école sur cent mètres. "
  "Lui, il s'en fout un peu. Il continue le cricket. "
  "Et c'est là que quelqu'un change toute sa vie. C'est même pas un prof de course. C'est son coach de cricket ! Il le regarde courir. Et il lui dit d'essayer l'athlétisme. "
  "Franchement, le gars, il aurait pu se taire. Garder son joueur. Bah non. Il l'a laissé partir. "
  "Alors Usain, il essaye. Et il tombe sur un vrai entraîneur : Pablo McNeil. Un ancien sprinteur. Un mec qui a fait les Jeux olympiques. "
  "En 2001, il fait les championnats des lycées. Deux cents mètres. Et il finit… deuxième. Médaille d'argent. "
  "Sa première médaille. Il a quatorze ans. Et derrière, ça va aller très, très vite."},
 {"titre": "Chapitre 2 : Quinze ans", "texte":
  "2002. Les championnats du monde juniors. Et cette année-là, devine où c'est ? À Kingston. En Jamaïque. Chez lui, frère ! "
  "Il a quinze ans. Y'a des gars plus vieux que lui sur la ligne. Et tout son pays le regarde. "
  "Le pistolet part. Deux cents mètres. "
  "Et il gagne. "
  "Quinze ans, champion du monde junior. Personne n'avait fait ça aussi jeune. Jamais. "
  "Et comme son nom de famille, en anglais, ça fait penser à la foudre, on lui trouve un surnom direct : Lightning Bolt. L'éclair. "
  "À partir de là, tout le monde le veut. En 2004, il passe pro. Et il fait un truc de malade : deux cents mètres en 19 secondes 93. C'est le premier junior de l'histoire à passer sous les vingt secondes. "
  "Alors on lui dit : va t'entraîner en Amérique. Là-bas, y'a tout. On insiste. On insiste encore. Et lui, il dit non. À chaque fois. Il veut rester chez lui. En Jamaïque. "
  "Et arrivent les Jeux olympiques d'Athènes. Ses premiers. Tout le monde attend l'éclair. "
  "Sauf qu'il a mal. À la cuisse, derrière. Il court quand même. "
  "Et il est éliminé. Au premier tour. "
  "Le gros espoir, là, celui dont tout le monde parlait ? Il rentre à la maison. Au bout d'une course."},
 {"titre": "Chapitre 3 : « Il est fainéant »", "texte":
  "Et après, c'est pas mieux. En 2005, en 2006, il est fort. Il est dans les cinq meilleurs du monde. Mais il se blesse. Il revient. Il se blesse encore. Il arrive pas à faire une seule saison en entier. "
  "Et les gens, ils commencent à parler. Ils disent qu'il est trop tranquille. Qu'il s'entraîne pas assez. Qu'il est fainéant. "
  "T'imagines ? T'as mal, tu fais ce que tu peux, et on te dit que t'es fainéant. "
  "Heureusement, y'a un nouveau coach qui arrive. Glen Mills. Et lui, il lâche pas l'affaire. "
  "Usain, il a une idée en tête : il veut courir le cent mètres. La course la plus courte, la plus dingue. Et le coach, il est pas chaud du tout. Pour lui, Usain, il est fait pour des courses plus longues. "
  "Faut dire que normalement, un sprinteur, c'est pas aussi grand. Lui, il fait un mètre quatre-vingt-quinze. C'est une armoire, le type. "
  "Mais Usain, il insiste. Et en 2007, il bat le record de Jamaïque du deux cents mètres. Un record qui tenait depuis plus de trente ans ! Et aux championnats du monde, à Osaka, il prend deux médailles d'argent. "
  "Deux fois deuxième. Et ça, ça lui met un déclic. Il se dit : bon. Maintenant, on rigole plus. Il se met à bosser, vraiment. "
  "Et on le laisse enfin courir son cent mètres. En Crète. C'est sa première course. Et il la gagne. En dix secondes zéro trois. "
  "Un gars qui a couru à côté de lui, il a raconté un truc de fou. Il avait l'impression que les genoux de Bolt, ils passaient au-dessus… de sa tête. "
  "Et le 31 mai 2008, à New York, c'est à peine sa cinquième course chez les grands. Neuf secondes soixante-douze. "
  "Record du monde. "
  "Sur la distance que son coach voulait pas qu'il coure."},
 {"titre": "Chapitre 4 : Le lacet", "texte":
  "Août 2008. Pékin. Les Jeux olympiques. "
  "Finale du cent mètres. Huit gars sur la ligne. Le monde entier devant la télé. Et lui, il a un lacet défait. "
  "Le pistolet part. "
  "Au début, ça va, ils sont tous ensemble. Et puis d'un coup, il se déplie. Ses jambes, elles font des pas de géant. Vingt centimètres de plus que les autres, à chaque pas. Et les autres, on dirait qu'ils reculent. "
  "Et là, il fait un truc que personne fait. Il est pas encore arrivé. Et il ralentit. Tranquille. Il fête sa victoire… avant la ligne ! "
  "Neuf secondes soixante-neuf. "
  "Record du monde. En freinant. Sans vent dans le dos. Avec un lacet défait. "
  "Mais gros… il aurait fait combien, s'il avait couru jusqu'au bout ? "
  "Et attends, c'est pas fini. Il gagne aussi le deux cents mètres. Record du monde. Et le relais. Record du monde. Trois courses, trois records. C'est le premier de l'histoire des Jeux à gagner le cent et le deux cents en battant les deux records. "
  "Et tu sais ce qu'il a raconté, après ? Que son secret, là-bas, c'était les nuggets. Des nuggets de poulet. J'te jure. "
  "Moi aussi, j'en mange, des nuggets. J'attends toujours mon record."},
 {"titre": "Chapitre 5 : La foudre", "texte":
  "Un an après. Jour pour jour. Le 16 août 2009. Berlin, les championnats du monde. "
  "Et cette fois, il freine pas. "
  "Neuf secondes cinquante-huit. "
  "D'habitude, un record du cent mètres, ça se bat d'un cheveu. Lui, il enlève onze centièmes d'un coup. Personne n'avait jamais fait un saut pareil, depuis qu'on chronomètre avec des machines. "
  "À un moment, il est à plus de quarante-quatre kilomètres à l'heure. À pied ! En ville, une voiture, elle a le droit d'aller à cinquante. "
  "Et à ces mêmes championnats, il fait le deux cents mètres. Dix-neuf secondes dix-neuf. Record aussi. "
  "Mais même l'éclair, il tombe. En 2011, il perd son titre mondial du cent mètres. On se dit : ça y est, c'est la fin. "
  "Bah non. À Londres, en 2012, y'a un autre Jamaïcain qui veut sa place. Yohan Blake. Son pote d'entraînement. Et Bolt, il gagne en neuf secondes soixante-trois. Record des Jeux. Et il gagne encore le deux cents. "
  "Et en 2013, il va rechercher son titre mondial. Finale du cent mètres. Il passe la ligne. Et au même moment, pile au même moment… y'a un éclair dans le ciel. Un vrai. "
  "T'inventes pas ça. Y'a la photo. "
  "2016, Rio. Ses derniers Jeux. Il gagne le cent mètres. Et c'est le premier de l'histoire à le gagner trois fois de suite. Il gagne le deux cents. Il gagne le relais. "
  "Trois Jeux, trois courses, neuf médailles d'or. Après, y'en a une qu'on lui a reprise, celle du premier relais. À cause d'un gars de l'équipe. Pas à cause de lui. "
  "Donc huit. Huit médailles d'or, le sang."},
 {"titre": "Chapitre 6 : La dernière ligne", "texte":
  "2017. Les championnats du monde. Il a trente ans. Et tout le monde le sent bien : c'est la fin. "
  "Le cent mètres. Tout le monde attend la belle fin. Comme dans un film. "
  "Il finit troisième. "
  "Il lui reste une course. La toute dernière. Le relais, avec ses potes. Il est le dernier à partir. On lui donne le témoin. Il accélère. "
  "Et sa jambe, elle lâche. "
  "L'homme le plus rapide du monde, il tombe. Au milieu de la piste. Les autres, ils sont déjà arrivés. Y'a plus rien à gagner. Il pourrait rester là. "
  "Et là, ses coéquipiers, ils viennent le chercher. Ils le relèvent. Et ils passent la ligne avec lui. En marchant. "
  "Sa course la plus lente. Et franchement… c'est peut-être la plus belle. "
  "Après, il arrête. Pour de vrai. Et il réalise son rêve de gosse : le foot ! En 2018, il s'entraîne avec un club, en Australie. Et il met deux buts, dans un match de préparation. Bon, ça va pas plus loin. Mais il a essayé. En 2020, il devient papa. Une petite fille. "
  "Et son record, neuf secondes cinquante-huit ? Il est toujours là. Depuis 2009. Ils ont tous essayé. Personne l'a eu. "
  "Mais tu sais ce que j'retiens, moi ? C'est pas le chrono. "
  "C'est le coach de cricket, qui l'a laissé partir. C'est Glen Mills, qui l'a pas lâché quand les autres disaient fainéant. C'est ses potes, qui sont revenus en arrière, pour le relever. "
  "Même l'éclair, il a pas fait ça tout seul. "
  "Et le lacet défait, là ? Ça veut dire un truc tout bête. T'as pas besoin que tout soit parfait pour y aller. Vas-y quand même. "
  "Alors dis-moi : toi, le jour où tu tombes, c'est qui qui revient te chercher ?"},
]

R = {
 "mise_en_scene": "bolt", "rendu": "cinema", "sous_titres": "mots", "episode": "sportif-bolt", "id": "sportif-bolt", "format": "longue",
 "titre": "Record du monde avec un lacet défait ⚡ Usain Bolt, sa vie racontée en blocs",
 "carton_titre": ["USAIN BOLT", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Usain": "Youssène", "Wellesley": "Ouèlzli", "Sadiki": "Sadiki", "Sherine": "Chérine", "Trelawny": "Tréloni", "McNeil": "Mac Nil", "Lightning Bolt": "Laïtning Bolt", "Yohan Blake": "Yohane Bleïk", "Glen Mills": "Glène Milz"},
 "mots_jaunes": ["Bolt", "Usain", "Jamaïque", "record", "records", "lacet", "éclair", "foudre", "relais", "Pékin", "Berlin", "Londres", "Rio", "Kingston", "Athènes", "Osaka", "cricket", "foot", "nuggets", "fainéant", "éliminé", "médaille", "médailles", "ligne",
   "1986", "2001", "2002", "2004", "2007", "2008", "2009", "2011", "2012", "2013", "2016", "2017", "2018", "2020"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/sportif-bolt/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/sportif-bolt.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES), "titre", len(R["titre"]))

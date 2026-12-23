"""
Récit de la vidéo longue n°5 (série sportifs) : Muhammad Ali. Génère histoires/recits/sportif-ali.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-ali.py), aucune citation ni dialogue inventés.
Scène 0 = ouverture à froid (10 à 15 s) sur le moment le plus fort de sa vie, puis carton-titre pendant la pause avant la scène 1.
"""
import json
from pathlib import Path

PREMIERES = [
 "Ce mec se laisse taper dessus. Exprès.",                                      # RETENUE : conséquence avant la cause, l'image la plus forte de sa vie
 "Un vélo volé. Dix ans plus tard, il est champion du monde.",
 "Il a tellement peur de l'avion qu'il embarque avec un parachute.",
 "Il a dit non. Une seule fois. On lui a tout pris.",
 "Sa main tremble, et c'est lui qu'on a choisi pour porter le feu.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Ce mec se laisse taper dessus. Exprès. En face, t'as le champion du monde : plus jeune, plus massif, jamais battu. "
  "Et lui, il reste dans les cordes… et il attend. Parce que c'est un piège. Ce mec, c'est Muhammad Ali. Et tout a commencé avec un vélo volé."},
 {"titre": "Chapitre 1 : Le vélo volé", "pause_avant": 4.4, "texte":
  "Louisville, dans le Kentucky. Le 17 janvier 1942, un bébé arrive. Son nom : Cassius Marcellus Clay Junior. Ouais, à l'époque, il s'appelle pas encore Muhammad Ali. "
  "Il grandit dans le sud des États-Unis, et là-bas, on sépare les Noirs et les Blancs. Le racisme, il se le prend en pleine face, tout petit. "
  "Et puis un jour, il a douze ans, et on lui vole son vélo. Son vélo ! Le gamin est fou de rage. Il va voir un policier, Joe Martin, et il lui dit qu'il veut mettre une raclée au voleur. "
  "Sauf que ce policier, coup de bol, il entraîne aussi des jeunes boxeurs, dans une salle du coin. Et d'après ce qu'on raconte, il lui répond un truc tout simple : avant de défier les gens, apprends déjà à te battre. "
  "Franchement, imagine. Pas de vélo volé… pas de Muhammad Ali. Le petit enfile les gants. Et la même année, en 1954, il gagne son tout premier combat amateur. C'est serré, les juges sont même pas tous d'accord. Mais c'est gagné. "
  "À l'école, par contre, c'est chaud. Il rêve en classe, et il boxe dans le vide dans les couloirs. Ses notes sont tellement nulles que des profs veulent pas lui donner son diplôme. "
  "Et là, c'est le directeur qui prend sa défense. Parce que lui, il a compris. Ce gamin-là, il ira loin. Très, très loin."},
 {"titre": "Chapitre 2 : L'or et le parachute", "texte":
  "1960. Cassius a dix-huit ans, et il gagne sa place pour les Jeux olympiques de Rome. Le rêve, quoi. Sauf qu'il y a un souci. Un gros souci. "
  "Le mec a peur de personne sur un ring… mais il a une peur bleue de l'avion. J'te jure. Un vol qui a trop secoué, et depuis, il veut plus jamais remonter dedans. Il est prêt à lâcher les Jeux ! "
  "Son entraîneur arrive à le convaincre. Et tu sais ce qu'il fait ? Il va dans un surplus de l'armée, il s'achète un parachute… et il monte dans l'avion avec ! "
  "À Rome, il serre des mains, il échange des pin's, il parle à tout le monde. On finit par le surnommer le maire du village olympique. "
  "Mais sur le ring, il rigole plus. Un mètre quatre-vingt-dix, et des jambes qui dansent. Il gagne ses trois premiers combats. En finale, il tombe sur un Polonais plus vieux, plus costaud, plus expérimenté. "
  "Le premier round, c'est mal barré. Mais au troisième… y'a plus qu'un seul boxeur sur le ring. Médaille d'or ! "
  "Il est tellement fier qu'il la garde sur lui partout. Dans les rues de New York. Au défilé, chez lui, à Louisville. Et puis il entre dans un restaurant, avec sa médaille. Et on refuse de le servir. Parce qu'il est noir. "
  "Champion olympique… et même pas le droit de manger là. Voilà à quoi ça ressemblait, l'époque."},
 {"titre": "Chapitre 3 : Le gamin qui parlait trop", "texte":
  "Cassius passe pro, et il enchaîne. Personne tient devant lui. Et surtout, il parle. Il parle, il parle, il parle ! Avant ses combats, il se vante, il répète que le plus grand, c'est lui. "
  "Il raconte aux journalistes qu'il flotte comme un papillon, et qu'il pique comme une abeille. Et en février 1964, il faut assumer. "
  "En face, c'est Sonny Liston, le champion du monde des poids lourds. Un monstre. Avant le combat, les gens le croient quasiment imbattable. Cassius, lui, il a vingt-deux ans. "
  "Le 25 février, à Miami, la cloche sonne. Et le gamin danse. Il tourne, il pique, il repart. Un round. Deux rounds. Trois rounds… "
  "Et au moment d'attaquer le septième, la cloche sonne… et Liston reste assis sur son tabouret. Il se relève pas. C'est fini ! "
  "Le gamin au vélo volé est champion du monde des poids lourds. Dix ans après ! Et le lendemain, il annonce qu'il a rejoint la Nation of Islam, un mouvement musulman. Et bientôt, il change même de nom. "
  "Cassius Clay, c'est terminé. Maintenant, il s'appelle Muhammad Ali."},
 {"titre": "Chapitre 4 : Celui qui a dit non", "texte":
  "1967. Les États-Unis sont en guerre au Vietnam. En avril, Ali est appelé à l'armée. Et il dit non. Il explique que sa religion lui interdit d'aller se battre là-bas. "
  "Et là, tout tombe d'un coup. On l'arrête. On lui enlève son titre de champion du monde. On lui enlève sa licence de boxe. Et en juin, il est condamné à cinq ans de prison. "
  "Il fait appel, donc il reste libre. Mais les combats pros, c'est mort. Pendant plus de trois ans. Trois ans, frère ! Et pas n'importe lesquels : les meilleures années d'un boxeur. "
  "Imagine : t'es le meilleur du monde, et on te ferme la porte. Lui, il lâche pas. À Chicago, il continue de s'entraîner, dans des petites salles, contre tous ceux qui veulent bien. "
  "Et le 26 octobre 1970, à Atlanta, la porte se rouvre. Il remonte sur un ring… et il gagne. "
  "Quelques mois plus tard, le 8 mars 1971, à New York, il affronte Joe Frazier. On appelle ça le combat du siècle. Ça dure quinze rounds. Et au quinzième, un crochet du gauche… et Ali est au tapis ! "
  "Il se relève direct. Mais les juges donnent la victoire à Frazier. Trente-et-une victoires, et voilà sa toute première défaite chez les pros. "
  "Sauf que trois mois après, en juin, il gagne un combat encore plus gros. La Cour suprême des États-Unis annule sa condamnation. C'est fini. Il peut boxer partout."},
 {"titre": "Chapitre 5 : Le piège de Kinshasa", "texte":
  "30 octobre 1974. Kinshasa, au Zaïre. Aujourd'hui, c'est la République démocratique du Congo. Tu te souviens du tout début ? Bah on y est. "
  "En face d'Ali, y'a George Foreman. Champion du monde, jamais battu, vingt-cinq ans, et des poings qui démolissent tout le monde. Ali, il en a trente-deux. Et pour une fois, c'est pas lui le favori. "
  "Et là, il fait un truc complètement dingue. Il s'adosse aux cordes. Il se protège. Et il laisse Foreman taper. Et taper. Et taper encore. "
  "Les cordes plient, et les coups glissent. Foreman balance tout ce qu'il a, dans tous les sens. Cette technique, elle a même un nom : le rope-a-dope. Huitième round. "
  "D'un coup, Ali sort des cordes. Gauche ! Droite ! Et Foreman s'écroule ! K.O. ! Sept ans après qu'on lui a tout pris, Muhammad Ali récupère sa couronne. "
  "Un an plus tard, aux Philippines, il retrouve Joe Frazier pour la troisième fois. Et là, c'est la guerre. Quatorze rounds. Les deux se donnent tout. Vraiment tout. "
  "Et avant le dernier round, l'entraîneur de Frazier dit stop : son boxeur y voit presque plus. Ali a gagné. Plus tard, il dira que de tout ce qu'il a connu, c'était ce qui ressemblait le plus à mourir. "
  "Et en 1978, il perd son titre contre Leon Spinks… et il le reprend sept mois après. Champion du monde des poids lourds pour la troisième fois. Personne l'avait fait avant lui."},
 {"titre": "Chapitre 6 : La flamme", "pause_avant": 1.9, "texte":
  "En 1981, il raccroche les gants. Le bilan ? Cinquante-six victoires, cinq défaites. Et puis en 1984, il l'annonce : il a la maladie de Parkinson. Petit à petit, son corps lui obéit moins. "
  "Il pourrait se cacher. Bah non. Il voyage, il aide, il soutient des associations pour les enfants malades. Et arrive le 19 juillet 1996. "
  "Atlanta. La cérémonie d'ouverture des Jeux olympiques. Il reste plus qu'une seule personne pour allumer le feu. Et cette personne, c'est lui. "
  "Muhammad Ali, avec sa maladie, debout devant le monde entier. Il lève la torche… et la vasque s'enflamme. Trente-six ans après l'or de Rome. "
  "Sa vieille médaille, il l'avait plus. Alors pendant ces Jeux, on lui en redonne une. En 1998, les Nations unies le nomment messager de la paix. "
  "Et en 2005, dans sa ville, à Louisville, il ouvre un centre à son nom. Pas juste un musée pour ses souvenirs, non. Un endroit pour donner envie aux gens de devenir la meilleure version d'eux-mêmes. "
  "Muhammad Ali est mort le 3 juin 2016. Il avait soixante-quatorze ans. Et pour lui dire au revoir, à Louisville, des dizaines de milliers de gens sont sortis dans la rue. Ils ont lancé des fleurs, ils ont crié son nom. "
  "Le cortège est passé devant sa maison d'enfance. Devant son lycée. Et devant une petite salle de boxe. La première. Celle où un gamin de douze ans était entré, un jour… parce qu'on lui avait volé son vélo. "
  "Alors dis-moi : toi, si demain on te prend un truc… t'en fais quoi ?"},
]

R = {
 "mise_en_scene": "ali", "rendu": "cinema", "episode": "sportif-ali", "id": "sportif-ali", "format": "longue",
 "titre": "On lui vole son vélo… il devient Muhammad Ali 🥊 Sa vie racontée en blocs",
 "carton_titre": ["MUHAMMAD ALI", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.95, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Louisville": "Louiville", "Liston": "Listonne", "Frazier": "Frézieur", "Foreman": "Formanne", "Kinshasa": "Kinchassa", "Joe": "Djo", "rope-a-dope": "rôpadôp", "Leon": "Léon", "Clay": "Klè", "George": "Djordje"},
 "mots_jaunes": ["Ali", "Muhammad", "Cassius", "vélo", "parachute", "or", "Médaille", "médaille", "champion", "Exprès", "piège", "non", "Rome", "Miami", "Kinshasa", "Atlanta", "Louisville", "Liston", "Frazier",
   "Foreman", "K.O", "rope-a-dope", "1942", "1954", "1960", "1964", "1967", "1970", "1971", "1974", "1978", "1981", "1984", "1996", "1998", "2005", "2016", "torche", "flamme", "Parkinson", "troisième"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/sportif-ali/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/sportif-ali.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES))

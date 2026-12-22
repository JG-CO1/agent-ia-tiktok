"""Récit de la longue Zinédine Zidane (vies racontées en blocs n°7). Chaque fait vient de sources.txt ; aucune citation inventée,
les paroles rapportées sont des paraphrases de propos publiés (FIFA.com, Real Madrid).  python3 scripts/lots/recit_zidane.py"""
import json
from pathlib import Path

S = [
 ("Ouverture", None,
  "Il a deux points faibles : la tête, et le pied gauche. C'est lui qui le dit. Bah écoute bien. La finale de la Coupe du monde, "
  "il la gagne… de la tête. Deux fois. Et la finale de la Ligue des champions, il la gagne… du pied gauche. Ce mec, c'est Zinédine "
  "Zidane. Et tout a commencé en bas d'un immeuble."),
 ("Chapitre 1 : La Coupe du monde d'en bas", 4.4,
  "Marseille. Le 23 juin 1972, un bébé arrive. Zinédine Yazid Zidane. Ses parents viennent d'Algérie, c'est une famille kabyle, cinq "
  "enfants, et lui, c'est le petit dernier. Ils habitent à La Castellane, un quartier où c'est pas facile tous les jours. Le foot, il "
  "l'apprend là, dans la rue. Un ballon, une dizaine de potes, et c'est parti. Et leur délire, c'est même pas de marquer. Leur délire, "
  "c'est le geste. Le truc que personne fait. Ils le bossent dans leur coin, encore et encore. Et ils le montrent aux autres que quand "
  "il est parfait. Pas avant ! Plus tard, il dira que l'essentiel de ce qu'il sait faire, il l'a appris là. Et comme tous les gamins, "
  "ils ont leur Coupe du monde à eux. Une Coupe du monde inventée, avec les copains du quartier. Retiens bien ça, ça va compter. Et puis "
  "un jour, il a quatorze ans, il est dans un stage de la fédé. Et y'a un recruteur de Cannes qui regarde. Il s'appelle Jean Varraud. Il "
  "voit un gamin qui est pas le plus costaud. Pas le plus rapide non plus. Et qui pense qu'à dribbler. Un joueur. Deux. Trois. Cinq. "
  "Six ! Le recruteur dira que ses pieds parlaient avec le ballon. Et voilà. Le petit fait son sac. Direction Cannes."),
 ("Chapitre 2 : Le seau et l'éponge", None,
  "Cannes. Il a quinze ans, il est loin de chez lui, et personne l'appelle Zizou. Là-bas, c'est Yazid. Il est logé dans une famille "
  "d'accueil. Un gentil gamin, avec une technique bien à lui pour les frites du mercredi : il les mange entre deux tranches de pain. "
  "J'te jure. Et de tous les jeunes que cette famille a hébergés, c'est le seul qui a gardé contact. Le seul. Par contre, sur le "
  "terrain, y'a un souci. Quand t'es trop fort, les autres te mettent des coups. Et lui, il les rend. Résultat : suspendu. Suspendu. "
  "Encore suspendu ! Alors son formateur, Guy Lacombe, il le prend à part. En gros, il lui explique : des coups, t'en prendras toute ta "
  "carrière, c'est comme ça quand on est doué comme toi. Si tu te venges à chaque fois, tu vas passer ta vie sur la touche, à regarder "
  "les autres. Et si t'as besoin de te défouler… bah nettoie le vestiaire. Et tu sais quoi ? Dès le lendemain, il le fait. Un seau, une "
  "éponge, et il frotte. Et après d'autres matchs, il recommence. Pendant toutes ses années à Cannes. Le futur meilleur joueur du monde, "
  "frère… il lave le vestiaire. Et ça paye. En 1989, il a dix-sept ans, et il joue son premier match en première division. Contre Nantes. "
  "Et son premier but ? Deux ans plus tard. Contre Nantes aussi. Les pauvres."),
 ("Chapitre 3 : Deux buts en deux minutes", None,
  "1992, il part à Bordeaux. Et là, les gens commencent à comprendre. Les roulettes. Les coups francs au millimètre. Les buts. Mais le "
  "vrai Zidane, il est pas devant les caméras. Un soir, dans le vestiaire, c'est le bazar, tout le monde se bouscule. Et lui, en plein "
  "milieu, il jongle. Tranquille. Juste avec le talon. Son entraîneur, Rolland Courbis, dira qu'il aurait pu passer la nuit à le regarder. "
  "Et arrive 1994. Son tout premier match avec les Bleus. Et en plus, c'est à Bordeaux, chez lui. Sauf que la République tchèque mène deux "
  "à zéro. C'est chaud. Alors le sélectionneur, Aimé Jacquet, fait rentrer le petit nouveau. Et là, le mec met deux buts. En deux "
  "minutes ! Deux partout ! Et devine comment. Un coup de tête… et une frappe du pied gauche. Ouais. Ses deux points faibles. Et c'est "
  "pas fini. Coupe d'Europe, avec Bordeaux, contre le Betis Séville. Il est à quarante mètres du but. Quarante mètres, gros ! Et il tente "
  "un lob. Direct. Du gauche. Et ça rentre ! Au tour d'après, ils prennent deux-zéro contre le grand Milan. Au retour ? Trois-zéro pour "
  "Bordeaux. La finale, ils la perdent, contre le Bayern Munich. Mais c'est trop tard : tout le monde a vu. Et en 1996, la Juventus de "
  "Turin vient le chercher. Et devine qui a soufflé son nom là-bas. Michel Platini."),
 ("Chapitre 4 : La tête", None,
  "Turin. Au début, il galère de ouf. La préparation physique est ultra dure, et tout le monde le compare à Platini. Son coach, Marcello "
  "Lippi, lui dit de rester tranquille, et de jouer comme il sait faire. Alors il joue. Deux fois champion d'Italie. Et des fois, le soir, "
  "vers onze heures, le coach sort du restaurant… et il tombe sur qui ? Sur Zidane. En train de taper le ballon avec des potes, dans un "
  "quartier. Pourquoi ? Parce que ça lui fait plaisir. C'est tout. Et puis arrive l'été 98. La Coupe du monde est en France, et le numéro "
  "dix, c'est lui. Au premier tour, il prend un carton rouge. Mais il revient. Et le 12 juillet, c'est la finale. Stade de France. Quatre-vingt "
  "mille personnes. En face, le Brésil, champion du monde en titre. Vingt-septième minute. Corner. Le ballon arrive, Zidane monte plus "
  "haut que tout le monde… de la tête… but ! Juste avant la mi-temps. Encore un corner. Il monte encore… de la tête… "
  "but ! Et ce soir-là, il le dit : la tête, ça a jamais été son truc. Mais là, il l'a réussie. Deux fois. À la fin, Petit met le "
  "troisième. Trois à zéro. La France est championne du monde ! Pour la première fois ! Presque vingt-trois millions de gens devant la télé. "
  "Et lui, tout en haut, à quoi il pense ? Aux copains du quartier. À leur Coupe du monde à eux. Il dit que, quelque part, il les "
  "représente. Cette année-là, il gagne le Ballon d'or. Et en 2000, rebelote. La France bat l'Italie. Championne d'Europe."),
 ("Chapitre 5 : Le pied gauche", None,
  "Mais y'a une coupe qui veut pas de lui. La Ligue des champions. 1997, il perd la finale. 1998, il perd la finale. Deux fois de suite ! "
  "Alors en 2001, il signe au Real Madrid. Et le prix, c'est du délire : c'est le transfert le plus cher du monde. Lui, le jour où il "
  "arrive, il dit un truc tout simple. La Ligue des champions, il veut la gagner. Et il veut la gagner ici. 15 mai 2002. Glasgow, en "
  "Écosse. On y est. La finale. Real Madrid contre Leverkusen. Un partout. Et on arrive à la fin de la première mi-temps. Sur la gauche, "
  "Roberto Carlos balance un ballon trop bizarre. Une cloche. Et elle monte. Et elle monte. Et elle monte… Et en dessous, y'a Zidane. Il "
  "la regarde. Il attend. Et elle tombe pile sur son pied gauche. Le mauvais. Volée… en pleine lucarne ! Oh là là. Deux à un. À la fin, "
  "les Allemands poussent, mais Casillas, le gardien, il arrête tout. C'est fini ! La coupe qui voulait pas de lui, il la tient dans ses "
  "mains. Et des années plus tard, en 2020, le magazine France Football choisit le plus beau but de l'histoire de la Ligue des champions. "
  "C'est lequel, à ton avis ? C'est celui-là. Le pied gauche, frère. Le pied gauche. Et en 2003, il est élu meilleur joueur du monde. "
  "Pour la troisième fois."),
 ("Chapitre 6 : Repartir de zéro", 1.9,
  "2006. Cette fois, c'est sa dernière année. Et à Madrid, pour ses adieux, quatre-vingt mille personnes viennent avec son maillot. Et un "
  "message : merci pour ta magie. Et ce soir-là, il marque. De la tête. Évidemment. L'été, la France va jusqu'en finale de la Coupe du "
  "monde. Il marque un penalty tout doux, une petite louche. Et puis il répond à une provocation, et c'est carton rouge. La France perd aux "
  "tirs au but. C'est son dernier match. C'est dur. Mais l'histoire, elle s'arrête pas là. Parce qu'il pourrait rester tranquille chez lui. "
  "Bah non. Il retourne en cours. Pour de vrai ! Il apprend le métier d'entraîneur, il passe ses diplômes. Et devine qui il retrouve à la "
  "formation. Guy Lacombe. Le monsieur du seau et de l'éponge ! Presque trente ans après. Et il repart de zéro. D'abord adjoint. Après, "
  "entraîneur de l'équipe réserve. Et en janvier 2016, on lui donne le grand Real Madrid. Cinq mois plus tard, il gagne la Ligue des "
  "champions. L'année d'après, il la regagne. Et l'année d'après… il la regagne encore ! Trois d'affilée. Aucun entraîneur avait fait ça "
  "avant lui. Et le 28 juillet 2026, la nouvelle tombe. Zinédine Zidane devient le sélectionneur de l'équipe de France. Il avait dit non à "
  "d'autres clubs, juste pour ça. Et ce jour-là, il parle d'un rêve qui se réalise. Tu te souviens du gamin qui s'inventait sa Coupe du "
  "monde, avec les copains du quartier ? Bah maintenant, les Bleus, c'est lui qui les choisit. Et ses deux points faibles, ils lui ont "
  "fait gagner deux finales. Alors dis-moi : toi, c'est quoi, ton point faible ?"),
]
r = {
 "mise_en_scene": "zidane", "rendu": "cinema", "episode": "sportif-zidane", "id": "sportif-zidane", "format": "longue",
 "titre": "Ses 2 points faibles lui ont fait gagner 2 finales ⚽ Zinédine Zidane, sa vie racontée en blocs",
 "carton_titre": ["ZINÉDINE ZIDANE", "sa vie, racontée en blocs"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": [
  "Il a deux points faibles : la tête, et le pied gauche.",
  "Le futur meilleur joueur du monde lave le vestiaire. Avec un seau.",
  "Sa première Coupe du monde, il l'a jouée en bas de chez lui.",
  "Ce ballon monte tellement haut que tout le monde arrête de respirer.",
  "Deux buts en deux minutes. Et c'est son tout premier match.",
 ],
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Varraud": "Varo", "Leverkusen": "Lévèrkouzène", "Casillas": "Cassiyasse", "Glasgow": "Glassgo", "Betis": "Bétisse",
  "Courbis": "Courbisse", "Juventus": "Youvènetousse", "Lippi": "Lipi", "Yazid": "Yazide", "Carlos": "Carlosse", "Bayern": "Bayèrne"},
 "mots_jaunes": ["Zidane", "Zinédine", "Zizou", "Yazid", "tête", "gauche", "points", "faibles", "faible", "Marseille", "Castellane", "Cannes",
  "Bordeaux", "Bleus", "Turin", "Madrid", "Glasgow", "Brésil", "geste", "seau", "éponge", "but", "Volée", "lucarne", "Lacombe", "Platini",
  "Jacquet", "1972", "1989", "1992", "1994", "1996", "98", "2000", "2001", "2002", "2003", "2006", "2016", "2020", "2026", "sélectionneur",
  "championne", "Ballon", "rêve", "magie", "copains"],
 "scenes": [dict({"titre": t, "texte": x}, **({"pause_avant": p} if p else {})) for t, p, x in S],
}
Path("histoires/recits/sportif-zidane.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
print("signes", sum(len(x) for _, _, x in S), [len(x) for _, _, x in S], "titre", len(r["titre"]))

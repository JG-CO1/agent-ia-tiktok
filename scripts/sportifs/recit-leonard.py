"""
Récit de la vidéo longue n°9 (série « vies racontées en blocs ») : Léonard de Vinci. Génère histoires/recits/vie-leonard.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-leonard.py), aucune citation ni dialogue inventés, aucune polémique.
Scène 0 = ouverture à froid sur l'image impossible (la Joconde sous le bras, il s'envole sur une machine sortie de son carnet), puis carton-titre pendant la pause avant la scène 1.
Fils conducteurs : le CARNET à la ceinture (les dessins sortent de la page et deviennent vrais) et « PAS FINI » (tout ce qu'il laisse en plan), jusqu'à la question finale.
"""
import json
from pathlib import Path

PREMIERES = [
 "Le tableau le plus connu du monde, il l'a jamais rendu.",  # RETENUE : on veut savoir pourquoi, et c'est la fin du film
 "Ce mec a dessiné un parachute. On l'a testé en l'an 2000.",
 "Il a passé douze ans sur un cheval. Et ils l'ont explosé.",
 "Pour trouver du boulot, il a presque oublié de dire qu'il peignait.",
 "Le plus grand génie du monde, il finissait presque jamais ses devoirs.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Le tableau le plus connu du monde, il l'a jamais rendu. Jamais ! Il se l'est gardé. Et dans son carnet, y'a cinq cents ans, il dessinait déjà un parachute, un char d'assaut et un robot. "
  "Lui, c'est Léonard de Vinci. Et son plus gros défaut, tu l'as peut-être aussi : il finissait presque jamais."},
 {"titre": "Chapitre 1 : Le gamin de Vinci", "pause_avant": 4.4, "texte":
  "Italie, la Toscane. Le 15 avril 1452, un bébé arrive dans une ferme, à côté d'un village qui s'appelle Vinci. De Vinci, c'est pas un nom de famille classe. C'est juste… d'où il vient. "
  "Son papa, il est notaire. Sa maman, Caterina, c'est une jeune paysanne. Et ils sont pas mariés. À cinq ans, il part vivre dans la maison de son père, avec ses grands-parents et son oncle. "
  "Et l'école ? Presque pas. On lui apprend à lire, à écrire, à compter. Et c'est tout. Le plus grand génie de l'histoire, frère… il a quasiment pas été à l'école. "
  "Mais il dessine. Tout le temps. Et ça se voit direct qu'il a un truc. "
  "Vers quatorze ans, on l'envoie à Florence, chez un grand artiste. Verrocchio. Et là-bas, on touche à tout. Le métal, le cuir, le bois, la peinture, la sculpture. Le gamin, il est au paradis. "
  "Et un jour, le maître peint un grand tableau. Il laisse Léonard faire un petit bout. Le décor, et un ange. Juste un ange. Sauf que l'ange… il est trop beau. Y'a un vieux livre qui raconte que le maître, il en a plus jamais touché un pinceau. Bon, les historiens, ils y croient pas trop. Mais l'histoire est restée. "
  "À vingt ans, c'est officiel : il est maître, lui aussi. Il a son atelier. En 1478, première commande rien qu'à lui, pour une chapelle. Trois ans après, deuxième commande, pour des moines. "
  "Et Léonard, il fait quoi ? Il quitte la ville. Et il finit ni l'une, ni l'autre. "
  "Retiens bien ça. Parce que ça va lui arriver… toute sa vie."},
 {"titre": "Chapitre 2 : La lettre", "texte":
  "1482. Le patron de Florence, Laurent de Médicis, il veut faire la paix avec Milan. Alors il demande à Léonard de fabriquer un cadeau. Une lyre. En argent ! Et Léonard, il part la livrer. "
  "Sauf qu'une fois là-bas, il se dit : je resterais bien, moi. Alors il écrit au futur duc, Ludovic Sforza. Une lettre pour avoir du boulot. Et dedans, il se vend. Mais pas comme peintre ! La peinture, il en parle à peine. Il se présente… comme ingénieur de guerre. "
  "Et son carnet, il fait peur. Un char, avec des lames de faux sur les côtés. Un tank, qu'on fait avancer à la manivelle. Une arbalète géante. Plus de vingt-quatre mètres de large, gros ! Et elle lance pas des flèches. Elle lance des rochers. "
  "Et pourtant, la guerre, il écrit lui-même qu'il aime pas ça. "
  "Et tu sais quoi ? Ça marche. Il est pris. Il va rester là-bas dix-sept ans. "
  "Et le duc, il lui demande un truc énorme. Un cheval. En bronze. Presque cinq mètres de haut. Pour rendre hommage au papa du duc. Léonard, il bosse dessus plus de douze ans. Il s'arrête, il reprend, il s'arrête, il reprend. Et enfin, il fait le modèle, en argile, grandeur nature. Y'a plus qu'à couler le bronze. "
  "Et là… c'est la guerre. Le bronze, on en a besoin. Pour faire des canons. "
  "En 1499, les Français prennent Milan. Et le cheval d'argile… ils tirent dessus. Jusqu'à ce qu'il en reste plus rien. Douze ans. "
  "Léonard, il prend ses affaires. Et il s'en va."},
 {"titre": "Chapitre 3 : Le mur", "texte":
  "Mais avant de partir, à Milan, il a laissé un truc sur un mur. "
  "Vers 1495, le duc lui demande de peindre la salle à manger des moines. Tout le mur du fond. La Cène. Le dernier repas de Jésus avec ses douze apôtres. Et Léonard, il choisit le pire moment. La seconde où Jésus leur dit : l'un de vous va me trahir. "
  "Et regarde les têtes ! Y'en a pas deux pareilles. Des choqués, des tristes, des mecs en colère. Et les mains, elles partent dans tous les sens. C'est comme une photo. Sauf que la photo, elle existe pas encore. "
  "Il met à peu près trois ans. Et pour une fois… il finit ! "
  "Oui mais voilà. Normalement, sur un mur, tu peins vite, quand c'est encore mouillé. Et lui, il teste sa technique à lui, sur le mur sec. Et le mur, il a pas aimé. La peinture, elle s'est mise à tomber. En petits bouts. Y'a même une réparation qui l'a encore plus abîmée. Aujourd'hui, c'est bon, on l'a sauvée. "
  "Et comment il fait pour dessiner les gens comme ça ? Bah il va voir à l'intérieur. Il étudie des vrais corps. Les os, les muscles, le cœur. Il fait parmi les premiers dessins du dedans de nous. "
  "Et en 1490, il dessine un bonhomme, les bras écartés, dans un carré et dans un rond. L'Homme de Vitruve. Tu l'as déjà vu, j'te jure. "
  "Parce que lui, l'art et la science, il voit pas la différence. Pour lui, c'est le même truc. Faut juste savoir regarder. "
  "Et tout ce qu'il regarde, il le note. Sur des petits papiers, qu'il coince dans sa ceinture. Des plantes, des pierres, de l'eau qui coule. Il va remplir des dizaines de carnets. "
  "Et dans ces carnets… y'a son plus grand rêve."},
 {"titre": "Chapitre 4 : Voler", "texte":
  "Voler. "
  "Il étudie les oiseaux. À fond. Il étudie même les chauves-souris. Et il dessine des ailes. En bois, énormes. Avec un mec attaché au milieu, qui doit les faire battre. "
  "Il dessine une sorte d'hélicoptère. Une grande vis, qui tourne dans l'air. Y'a deux gars qui courent en dessous, sur une plateforme, pour la faire tourner. Franchement… respect aux deux gars. "
  "Et il dessine un parachute. Une pyramide, avec des bâtons et du tissu. Et il note qu'avec ça, tu peux sauter de n'importe quelle hauteur, sans te faire mal. "
  "Il faut attendre presque trois cents ans pour que quelqu'un d'autre en fasse un vrai. "
  "Et le sien ? Personne l'essaie. Pendant cinq siècles. Et en l'an 2000, on le teste enfin. Pour de vrai. "
  "Et ça marche. "
  "En 1505, il commence carrément un cahier entier sur le vol des oiseaux. Et sa machine à ailes, il l'a finie, tu crois ? Non. Il en a jamais fait une qui marche. Les avions, ils arrivent quatre cents ans plus tard. "
  "Et attends, c'est pas fini. Il a aussi dessiné un robot. Un chevalier, avec des câbles et des engrenages dedans. En 2002, y'a un gars de la NASA, son métier c'est les robots. Il suit le dessin. Il le construit. "
  "Et le chevalier, il bouge. "
  "Cinq cents ans, il a attendu, le chevalier."},
 {"titre": "Chapitre 5 : Le sourire", "texte":
  "Il rentre à Florence. Il a la cinquantaine. Il fabrique une machine qui compte les distances, et avec ça, il dessine des cartes de fou. Il fait même des plans pour déplacer un fleuve. Un fleuve ! "
  "Et en 1503, on lui commande une bataille. Un mur géant, deux fois plus grand que la Cène. Il commence. La peinture tient pas. Au bout de deux ans… il laisse tomber. Encore. "
  "Mais cette année-là, y'a aussi un petit tableau. Une dame, assise, les mains posées. "
  "D'après un vieux livre, elle s'appelle Lisa. C'est la femme d'un marchand de soie. Y'a des historiens qui pensent que le mari, il voulait fêter un bébé. On est pas sûr à cent pour cent. "
  "Et elle sourit. Enfin… je crois. Regarde bien. Tu vois où il commence, le sourire ? Non. Parce qu'y a pas de trait. Il a tout fondu, comme de la fumée. Ça s'appelle le sfumato. Résultat, ça fait cinq cents ans qu'on se demande à quoi elle pense. "
  "Et le marchand, il l'a eue, sa peinture ? Bah non. "
  "Parce que pour Léonard, elle est pas finie. Elle est jamais finie. Il y a toujours un petit truc à refaire. Alors il la garde. Il change de ville, elle vient avec lui. Il change de pays, elle vient avec lui. Il va plus jamais la lâcher. "
  "La Joconde, gros. C'est un devoir pas rendu."},
 {"titre": "Chapitre 6 : Le lion", "pause_avant": 1.9, "texte":
  "1513. Il est à Rome. Il est logé au Vatican, il est payé tous les mois… mais on lui donne presque rien à faire. Il a plus de soixante ans. Alors il fait des maths. Il cherche des trucs. Il attend. "
  "Et y'a un nouveau roi, en France. François premier. Et lui, il le veut. Il lui propose un titre de fou : premier peintre, ingénieur et architecte du roi. "
  "Alors Léonard, il fait ses sacs. Avec Melzi, son élève, son ami. Et il part en France. Il reviendra jamais. Il s'installe à Amboise, au bord de la Loire, juste à côté du château. "
  "Et là, il fabrique un de ses derniers cadeaux. Un lion. Mécanique ! Le lion, il marche. Tout seul. Il s'arrête. Sa poitrine s'ouvre. Et dedans… y'a des fleurs. Des lys. "
  "Le mec qui dessinait des tanks, à la fin, il fait un lion qui offre des fleurs. "
  "Le 2 mai 1519, il s'éteint. À soixante-sept ans. Et jusqu'au bout, il aura travaillé. Ses affaires, c'est Melzi qui les garde. La Joconde, il la laisse à Salaï, un autre élève. Et pendant des siècles, on a retrouvé ses pages. Des milliers. "
  "Et des tableaux, tu sais combien il en a laissé ? Même pas vingt-quatre. "
  "Aujourd'hui, la Joconde, elle est à Paris, au Louvre. Derrière une vitre pare-balles. Et y'a des millions de gens, chaque année, qui font la queue pour la voir. "
  "Un tableau que lui, il trouvait pas fini. "
  "Donc si toi aussi t'as un dessin dans un tiroir, une chanson, un projet, un truc que t'as lâché en route… c'est peut-être pas raté. C'est peut-être juste pas fini. "
  "Alors dis-moi : c'est quoi, le truc que t'as commencé… et que t'as jamais fini ?"},
]

R = {
 "mise_en_scene": "leonard", "rendu": "cinema", "sous_titres": "mots", "episode": "vie-leonard", "id": "vie-leonard", "format": "longue",
 "titre": "La Joconde, il l'a jamais rendue 🎨 Léonard de Vinci, sa vie racontée en blocs",
 "carton_titre": ["LÉONARD DE VINCI", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Vinci": "Vinnchi", "Verrocchio": "Vérokio", "Caterina": "Catérina", "Sforza": "Sfortsa", "Melzi": "Meltsi", "sfumato": "sfoumato"},
 "mots_jaunes": ["Léonard", "Vinci", "Joconde", "Lisa", "carnet", "parachute", "robot", "chevalier", "hélicoptère", "Florence", "Milan", "Verrocchio", "ange", "lettre", "tank", "arbalète", "cheval", "bronze", "canons", "Cène", "mur", "corps", "voler",
   "Voler", "ailes", "oiseaux", "NASA", "sourire", "sfumato", "lion", "fleurs", "lys", "Louvre", "Melzi", "roi", "fini", "finie", "1452", "1478", "1482", "1490", "1495", "1499", "1503", "1505", "1513", "1519", "2000", "2002"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/vie-leonard/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/vie-leonard.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES), "titre", len(R["titre"]))

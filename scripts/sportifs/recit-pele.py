"""
Récit de la vidéo longue n°13 (série « vies racontées en blocs ») : Pelé. Génère histoires/recits/sportif-pele.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-pele.py), aucune citation ni dialogue inventés, aucune polémique.
Scène 0 = ouverture à froid (le père qui pleure, la promesse), puis carton-titre pendant la pause avant la scène 1.
Fils conducteurs : LA RADIO (celle de 1950 où son père pleure, celle de 1958 où il lui parle, celle de la fin) et LA CHAUSSETTE (son premier ballon).
Deux points sont dits comme incertains dans la narration elle-même : la trêve au Nigeria (dates et ampleur discutées) et le total de ses buts (matchs amicaux compris).
Voix : à générer après la recharge ElevenLabs du 14/01/2027 (voix d'homme différente de celles d'Ali, Zidane, Bolt et Léonard : Maxime).
"""
import json
from pathlib import Path

PREMIERES = [
 "Son père pleure. Alors il lui promet la Coupe du monde.",  # RETENUE : une conséquence énorme pour un petit chagrin, une seule image (un gamin pieds nus, une chaussette, un père en larmes)
 "Le but le plus célèbre de sa vie, il l'a pas marqué.",
 "Son premier ballon, c'était une chaussette.",
 "Un docteur a écrit : surtout, ce gamin, vous l'emmenez pas.",
 "Il finit sa carrière en jouant pour les deux équipes. Le même match.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Son père pleure. Alors il lui promet la Coupe du monde. Il a neuf ans. Il a pas de chaussures. Et son ballon, c'est une chaussette. "
  "Une promesse comme ça, tout le monde l'oublie. Même celui qui la fait. "
  "Lui, il va la tenir. Trois fois. "
  "Lui, c'est Pelé."},
 {"titre": "Chapitre 1 : La chaussette", "pause_avant": 4.4, "texte":
  "Bon. Brésil, 1940. Un bébé arrive dans une petite ville. Et l'électricité aussi, elle vient juste d'arriver dans la ville. Alors ses parents, ils l'appellent comme l'inventeur Thomas Edison. Edson. "
  "Et lui, il adore son prénom. Il trouve que ça fait sérieux. "
  "Sauf qu'à l'école, il arrive pas à dire le nom d'un gardien de but. Bilé. Il dit de travers. Et ses potes, ils se moquent, et ils se mettent à l'appeler Pelé. "
  "Et il déteste ça ! Un jour, il a même tapé un gars de sa classe à cause de ça. Deux jours d'exclusion. Pour le surnom le plus connu du monde. "
  "Chez lui, y'a pas d'argent. Son père, il est footballeur, mais dans des petits clubs. Ça paye rien. Alors un vrai ballon, t'oublies. Il prend une chaussette, il la remplit de vieux chiffons, et il joue dans la rue. Pieds nus. "
  "Avec ses copains, ils montent une équipe. Et comme personne a de chaussures, l'équipe, elle s'appelle… les Sans-Chaussures. "
  "Il cire les chaussures des autres. Il vend des cacahuètes devant le cinéma. Tout ça pour s'acheter un ballon. "
  "Et arrive juillet 1950. La Coupe du monde, elle est au Brésil. Dernier match, contre l'Uruguay. Le Brésil, il lui faut juste un match nul. Son père et ses potes, ils sont collés à la radio. Un zéro pour le Brésil ! C'est la fête ! Alors le petit, il sort jouer. Tranquille. "
  "Et quand il rentre… y'a plus un bruit. "
  "Le Brésil a perdu. Et son père pleure. C'est la première fois de sa vie qu'il voit son père pleurer. "
  "Il sait pas quoi dire. Alors il dit le premier truc qui lui passe par la tête : pleure pas, papa. Moi, je vais te la gagner, la Coupe du monde."},
 {"titre": "Chapitre 2 : Dix dollars", "texte":
  "Avant ce jour-là, il voulait être pilote d'avion. Après, c'est fini. C'est le foot. "
  "Il joue chez les petits de Bauru, sa ville. Et l'entraîneur, c'est pas n'importe qui : Waldemar de Brito, un ancien de l'équipe du Brésil. Il le regarde jouer. Et il comprend. "
  "Alors il va voir ses parents. Il leur dit de le laisser partir. Loin. Dans un vrai club, Santos. Il a quinze ans. "
  "Et devant l'entraîneur de Santos, de Brito, il lâche un truc énorme. Que ce gamin, ça va être le meilleur joueur du monde. "
  "L'autre, il rigole. Normal. "
  "Et là, il le voit s'entraîner. Une fois. Il rigole plus. Il le met direct dans l'équipe. Et pour son premier match, le petit, il marque. "
  "Son premier salaire ? Dix dollars par mois. Et avec, devine ce qu'il achète. Des chaussures ? Un ballon ? "
  "Une gazinière. Pour sa mère. "
  "Et le plus beau, c'est que dans leur ville, y'a même pas le gaz ! Elle marche pas, la gazinière. Mais franchement, qui s'en fout pas ? "
  "L'année d'après, il a seize ans, et c'est lui qui marque le plus de buts du championnat. "
  "Et le Brésil l'appelle."},
 {"titre": "Chapitre 3 : Le petit", "texte":
  "1958. La Coupe du monde, c'est en Suède. Il a dix-sept ans. Et là, y'a deux problèmes. "
  "Un : son genou. Il s'est blessé juste avant de partir. "
  "Deux : le psychologue de l'équipe. Il a fait passer des tests à tout le monde. Et sur Pelé, il écrit qu'il est trop gamin. Qu'il a pas l'esprit de combat. Qu'il faut pas l'emmener. "
  "L'entraîneur, il lit ça. Il hoche la tête. Et il lui répond, en résumé, qu'il y connaît rien au foot. Si le genou va bien, le petit, il joue. "
  "Et y'a un autre truc dingue. Le Brésil a oublié d'envoyer les numéros des maillots ! Du coup, on les donne au hasard. Le gardien, il se retrouve avec le trois. N'importe quoi. Et le petit remplaçant, il tombe sur… le dix. "
  "Le numéro dix. Le plus célèbre du monde, aujourd'hui. Au hasard. "
  "Les deux premiers matchs, il est sur le banc. Le troisième, il joue enfin. "
  "Et deux jours… non, attends. Deux jours après, c'est le quart de finale, contre le pays de Galles. Zéro à zéro. Ça passe pas. Et là, il est dos au but. Il contrôle de la poitrine, il se retourne, et boum. Au fond. "
  "Il court dans le filet, il ramasse le ballon. Et il l'embrasse. "
  "Plus jeune buteur de toute l'histoire de la Coupe du monde. Et il dira que ce but-là, c'était le plus important de sa vie. "
  "En demi-finale, contre la France, il en met trois. "
  "Et en finale, contre la Suède, chez elle, devant le roi, il en met deux. Le premier, il fait passer le ballon par-dessus un défenseur, et il le reprend sans le laisser tomber. T'imagines ? À dix-sept ans ! "
  "Cinq à deux. Après le dernier but, un joueur suédois, il dira qu'il avait même plus envie de le marquer. Il avait envie de l'applaudir. "
  "Le Brésil est champion du monde. Et lui, tout le monde fait la fête autour, et il pense qu'à un truc : faut que je le dise à mon père. "
  "Sauf qu'y a pas de téléphone. Il doit attendre. Des jours. Et il finit par lui parler… par radio. Une radio. Comme celle de 1950. "
  "Et quand il rentre, son père pleure encore. Mais cette fois, c'est de bonheur."},
 {"titre": "Chapitre 4 : Le trésor", "texte":
  "Maintenant, tout le monde le veut. Le Real Madrid. Manchester. L'Inter. La Juve. "
  "Et le Brésil a peur qu'il parte. Alors en 1961, le président du pays, il fait un truc qu'on fait pour les statues et les monuments. Il le déclare trésor national. "
  "Un trésor national ! Le gars, il a vingt ans ! "
  "En une seule année, en 1959, il a marqué cent vingt-sept buts avec son club. Relis dans ta tête. Cent vingt-sept. "
  "Et donc là, tu te dis : c'est bon, il va tout gagner, tranquille. "
  "Bah non. "
  "1962, Coupe du monde au Chili. Deuxième match. Il se blesse. C'est fini pour lui. Le Brésil va jusqu'au bout, et il gagne la coupe. Et lui, il a regardé. "
  "1966, en Angleterre. Les autres, ils ont compris le truc. Si tu peux pas l'arrêter, tu tapes dans les jambes. Contre la Bulgarie, il prend des coups. Son genou lâche. Contre le Portugal, il revient, il est même pas guéri. Et il en reprend encore. "
  "Le Brésil est éliminé. "
  "Et là, il est tellement triste qu'il décide un truc. L'équipe du Brésil, pour lui, c'est terminé. Plus jamais. "
  "Il a vingt-cinq ans. Et il a dit non."},
 {"titre": "Chapitre 5 : Celui qu'il a pas marqué", "texte":
  "Mais il continue avec Santos. Et partout où il passe, ça devient fou. "
  "Y'a même une histoire. Au Nigeria, à la fin des années soixante, c'est la guerre. Et on raconte que les deux camps, ils ont arrêté de se battre, quarante-huit heures, pour le voir jouer. Alors je suis honnête avec toi : aujourd'hui, y'a des gens qui disent que c'est pas si simple. Mais t'imagines ce qu'il faut être, pour qu'on raconte ça sur toi ? "
  "Et arrive le 19 novembre 1969. Il est tard. C'est au Maracanã, à Rio. Le stade où le Brésil avait perdu, en 1950. Le stade qui a fait pleurer son père. "
  "Pénalty. Il marque. Et c'est son millième but. Mille ! Le match, il s'arrête pendant vingt-cinq minutes, tellement c'est la folie. Et lui, avec tous les micros devant la bouche, il parle pas de lui. Il demande qu'on aide les enfants. "
  "Et cette année-là, il joue tellement bien qu'il change d'avis. Le Brésil, il y retourne. Mexique, 1970. "
  "Contre l'Angleterre, y'a un centre. Il saute. Il pique sa tête, vers le sol, à bout portant. Il crie déjà but ! "
  "Et le gardien, Gordon Banks, il plonge, et il la sort. Avec le pouce. "
  "Les gens dans les tribunes, ils étaient debout. Ils ont pas compris. Lui non plus. Et toute sa vie, on lui parlera de ça. Il a mis plus de mille buts. Et on lui parle de celui qu'il a pas mis. "
  "Mais la finale, elle est pour lui. Contre l'Italie. Dix-huitième minute, un ballon en l'air. Il monte. Il monte encore. Tête. But ! "
  "Et à la fin, il a le ballon devant le but. Il pourrait frapper. Il attend. Une seconde. Et il la glisse sur le côté, tranquille, pour son capitaine, qui arrive à fond. Quatre à un. "
  "Trois Coupes du monde. Y'a qu'un seul joueur dans toute l'histoire. Un seul. "
  "Il en avait promis une."},
 {"titre": "Chapitre 6 : Les deux maillots", "texte":
  "En 1974, il arrête. Pour de vrai. "
  "Sauf qu'à New York, y'a un club, le Cosmos. Et là-bas, le foot, tout le monde s'en fiche. Et ils ont une idée de fou : et si on allait chercher Pelé ? "
  "Ils le suivent partout. En Jamaïque. En Belgique. Pendant des années. Et en 1975, il dit oui. "
  "Son premier match, à la mi-temps, il regarde ses pieds. Et il panique. Ils sont verts ! Il croit qu'il a chopé une maladie ! "
  "En fait, la pelouse, elle était tellement moche qu'on l'avait peinte en vert. Pour la télé. "
  "Il retourne jouer. Et il marque. "
  "Et le 1er octobre 1977, c'est son tout dernier match. Soixante-dix-sept mille personnes. Dans les tribunes, y'a même Muhammad Ali. New York contre… Santos. Ses deux clubs. "
  "Alors il fait quoi ? Il joue la première mi-temps avec l'un. Et la deuxième avec l'autre. "
  "Voilà. Quand t'arrives pas à choisir, tu fais comme Pelé. "
  "Ses buts, on sait même plus trop les compter. Avec les matchs amicaux, y'en a plus de mille deux cents. "
  "Il est parti le 29 décembre 2022. Il avait quatre-vingt-deux ans. Et ce jour-là, le monde entier a allumé la télé, le téléphone, la radio. "
  "La radio. "
  "Celle où un papa avait pleuré, un jour. Et y'avait un petit, à côté, sans chaussures, qui savait pas quoi dire. "
  "Tu vois, des fois, on promet un truc juste pour consoler quelqu'un. Et ça te fait courir toute ta vie. "
  "Alors dis-moi : toi, c'est quoi, la promesse que t'as faite à quelqu'un que t'aimes ?"},
]

R = {
 "mise_en_scene": "pele", "rendu": "cinema", "sous_titres": "mots", "episode": "sportif-pele", "id": "sportif-pele", "format": "longue",
 "titre": "À 9 ans, il promet la Coupe du monde à son père ⚽ Pelé, sa vie racontée en blocs",
 "carton_titre": ["PELÉ", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Edson": "Édsonne", "Edison": "Édissone", "Bauru": "Ba-ourou", "Waldemar de Brito": "Valdémar dé Brito", "Santos": "Santosse", "Maracanã": "Maracana", "Gordon Banks": "Gordone Banks", "Cosmos": "Cosmosse", "Muhammad Ali": "Mohamède Ali"},
 "mots_jaunes": ["Pelé", "Edson", "chaussette", "promesse", "radio", "père", "Brésil", "Santos", "Maracanã", "Coupe", "coupe", "gazinière", "dix", "trésor", "Banks", "Suède", "Mexique", "Cosmos", "York", "millième", "Mille",
   "1940", "1950", "1958", "1959", "1961", "1962", "1966", "1969", "1970", "1974", "1975", "1977", "2022"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/sportif-pele/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/sportif-pele.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES), "titre", len(R["titre"]))

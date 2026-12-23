"""
Récit de la vidéo longue n°8 (série « vies racontées en blocs ») : Albert Einstein. Génère histoires/recits/vie-einstein.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-einstein.py), aucune citation ni dialogue inventés, aucune polémique.
Scène 0 = ouverture à froid sur l'image impossible (un ado qui court après un rayon de lumière), puis carton-titre pendant la pause avant la scène 1.
Fil conducteur : la BOUSSOLE offerte par son papa (une aiguille qui bouge toute seule) et le RAYON DE LUMIÈRE.
"""
import json
from pathlib import Path

PREMIERES = [
 "Ce gamin, il court après un rayon de lumière. Pour de vrai, dans sa tête.",  # RETENUE : image impossible, on veut savoir pourquoi
 "Sans ce mec, le GPS de ton téléphone, il se plante.",
 "Le cerveau le plus célèbre du monde, il mettait pas de chaussettes.",
 "Il a fallu que la Lune cache le Soleil pour savoir s'il avait raison.",
 "Ses derniers mots, y'a une seule personne qui les a entendus. Et elle les a pas compris.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Ce gamin, il court après un rayon de lumière. Dans sa tête. Juste pour voir ce que ça ferait. Et à cause de cette question… un jour, ton téléphone saura où t'es. "
  "Lui, c'est Albert Einstein. Et quand il était petit, ses parents pensaient qu'il avait un problème."},
 {"titre": "Chapitre 1 : La boussole", "pause_avant": 4.4, "texte":
  "Allemagne, la ville d'Ulm. Le 14 mars 1879, un bébé arrive. Albert. Et il parle pas. À deux ans, toujours presque rien. Ses parents flippent, ils l'emmènent chez le docteur. "
  "Et même quand il s'y met, il fait des pauses bizarres. La dame qui bosse à la maison, elle est pas tendre : pour elle, ce petit, il est un peu bête. "
  "Et puis il a cinq ans, et son papa lui file un cadeau. Une boussole. Y'a une aiguille, et l'aiguille, elle bouge. Toute seule ! Personne la touche. Tu tournes la boîte, elle revient. Lui, il est scotché. Y'a un truc invisible… qui pousse. Et ça, ça va plus jamais le lâcher. Retiens bien la boussole. "
  "À six ans, sa maman le met au violon. Et il devient fan de Mozart. "
  "Et l'école ? Alors, y'a une légende qui dit qu'il était nul en maths. C'est faux. Il était fort. Surtout en maths ! Son problème, c'est la façon dont on lui apprend. Ça le saoule. Lui, il veut comprendre. "
  "Du coup, il apprend à côté. Son oncle lui montre l'algèbre. Et toutes les semaines, y'a un étudiant qui vient manger à la maison, et qui lui ramène des livres de science. Et là, il se met à rêver de lumière. "
  "Mais un jour, la boîte de son père perd un gros contrat. Toute la famille part en Italie. Et lui, on le laisse à Munich. Tout seul. Pour finir l'école. "
  "Il tient pas. On raconte qu'il sort un mot du docteur… et il se casse. Il débarque chez ses parents, en Italie. Sans diplôme. Et eux, ils se disent : mais qu'est-ce qu'il va devenir ?"},
 {"titre": "Chapitre 2 : Le bureau", "texte":
  "Il vise une grande école, à Zurich, en Suisse. À l'examen d'entrée, en maths et en physique, il déchire tout. Mais on lui dit : finis d'abord le lycée. Bon. Il retourne au lycée. "
  "Et c'est par là, quand il est ado, que la question arrive. Si je cours après un rayon de lumière… et que je le rattrape… je vois quoi ? Et cette question, elle va le suivre pendant des années. "
  "Il finit par y entrer, dans son école. Et il rencontre une étudiante en physique, Mileva. Même dans leurs lettres, ils parlent de science. En 1903, ils se marient. "
  "Sauf qu'en cours, il venait pas souvent. Il préférait étudier tout seul. Et y'a des profs qui ont pas trop aimé. Résultat, quand il cherche une place à l'université… personne en veut. Personne ! "
  "Alors en 1902, il prend ce qu'on lui donne. Un petit poste, en Suisse, au bureau des brevets. Là où les gens déposent leurs inventions. Un bureau, une chaise, des papiers. Et dans sa tête… le rayon de lumière. "
  "Et arrive 1905. Il a vingt-six ans. Et cette année-là, il publie quatre articles dans un journal de physique. Un. Deux. Trois. Quatre. Et les quatre, ils changent la science. "
  "Dedans, il dit un truc de fou : le temps et l'espace, c'est lié. Le temps, il passe pas pareil pour tout le monde ! Et puis y'a une petite formule. E égale M C deux. Ça veut dire que dans un tout petit bout de matière… y'a une énergie de dingue. "
  "Aujourd'hui, on appelle ça l'année miracle. Et après ça, frère… il retourne au bureau."},
 {"titre": "Chapitre 3 : L'éclipse", "texte":
  "Mais y'a encore un truc qui le gratte. La gravité. Pourquoi ça tombe ? "
  "Et là, il a une idée complètement folle. Et si rien te tirait vers le bas ? Et si c'était l'espace… qui était tordu ? Imagine un drap bien tendu. Tu poses une grosse boule au milieu. Ça creuse. Et la petite bille à côté, elle roule vers la grosse. Bah pour lui, le Soleil, il fait ça. Il creuse l'espace. "
  "En novembre 1915, c'est bon. La relativité générale. Pour lui, c'est le sommet de tout son travail. "
  "Sauf qu'une idée comme ça, faut la prouver. Et si l'espace est tordu, alors même la lumière, elle doit tourner. Une étoile qui passe tout près du Soleil, on devrait la voir… décalée. Mais à côté du Soleil, tu vois rien, c'est trop fort ! À moins que… quelqu'un éteigne le Soleil. "
  "Une éclipse. "
  "Il y pense depuis 1911. Il cherche même de l'argent lui-même. En 1914, y'a un astronome qui est prêt à partir. Et là, c'est la guerre. Tout s'arrête. "
  "Et il attend. Cinq ans. "
  "29 mai 1919. Des Anglais sont partis au bout du monde. Une équipe sur une île, près de l'Afrique. L'autre au Brésil. La Lune passe devant le Soleil. Il fait nuit en plein jour. Ils ont cinq minutes, à peu près. Vite, vite, vite, les photos ! Sur des plaques de verre. "
  "Ils rentrent, ils mesurent, ils comparent. Et en septembre, Einstein reçoit un télégramme. "
  "Les étoiles… elles avaient bougé. Il avait raison. "
  "Et le plus fort, c'est que d'après quelqu'un qui était là, il était même pas surpris."},
 {"titre": "Chapitre 4 : La star", "texte":
  "6 novembre 1919. À Londres, on annonce les résultats. Juste devant un portrait de Newton. Jusque-là, le patron de la gravité, c'était lui. Le pauvre. "
  "Le lendemain, un grand journal anglais parle d'une révolution dans la science. Et d'un coup, le mec du bureau des brevets… c'est une star. "
  "États-Unis, France, Japon… les gens font la queue pour le voir. Un magazine raconte même qu'une dame s'est évanouie en le rencontrant. Pour un physicien, gros ! "
  "Et le prix Nobel, il l'a. Celui de 1921. Mais attention : pas pour la relativité ! À ce moment-là, y'en a encore qui trouvent ça louche. On le lui donne pour un autre travail, sur la lumière. Et dans son discours… il parle quand même de la relativité. J'te jure. "
  "Dans ces années-là, avec un copain, Leo Szilard, il invente aussi un frigo. Un frigo ! Avec une pompe où y'a rien qui bouge. Retiens ce copain, il va revenir. "
  "Et tu sais ce qui est beau ? C'est qu'il se plante aussi. Ses calculs, ils lui disent un truc bizarre : l'univers, il bouge. Soit il grandit, soit il rétrécit. Et lui, il y croit pas. Alors il rajoute un petit bout à son équation, pour que ça bouge plus. "
  "Et après, y'a un astronome, Edwin Hubble, qui regarde le ciel. Et l'univers… il grandit. L'équation avait raison. C'est Einstein qui avait pas osé la croire. "
  "Même lui, il s'est trompé. Donc toi, avec ton contrôle de maths… respire."},
 {"titre": "Chapitre 5 : La lettre", "texte":
  "Mais pendant ce temps-là, en Allemagne, ça devient très grave. Les nazis arrivent au pouvoir. Et Einstein, il est juif. "
  "Les Juifs ont plus le droit de travailler à l'université. Son travail à lui, on le salit. Et on veut carrément le tuer. "
  "Alors en 1933, il s'en va. Il s'installe en Amérique, à Princeton. Et il y restera jusqu'à la fin de sa vie. "
  "Et un jour de 1939, y'a quelqu'un qui vient le voir. Le copain du frigo. Szilard. Et là, c'est grave. Il lui explique qu'avec de l'uranium, on pourrait fabriquer une bombe. Énorme. Et que les nazis, ils y pensent peut-être déjà. "
  "Einstein, il déteste la guerre. Mais si Hitler l'a en premier… Alors le 2 août 1939, il envoie une lettre au président des États-Unis. Pour le prévenir. "
  "Et les Américains, ils vont la construire. Sans lui. L'armée lui fait pas confiance. "
  "En 1945, deux bombes tombent sur le Japon. Hiroshima. Nagasaki. Lui, il était pas au courant. "
  "Et cette lettre, elle va lui rester sur le cœur. Un an avant sa mort, il écrit à un ami que c'était la grande erreur de sa vie. "
  "Alors il fait ce qu'il peut. Avec Szilard, il monte un comité, pour qu'on arrête avec ces bombes. Et y'a un autre truc qu'il laisse pas passer, dans son nouveau pays : le racisme. En 1946, dans une université, il le dit devant tout le monde. C'est une maladie."},
 {"titre": "Chapitre 6 : La langue", "pause_avant": 1.9, "texte":
  "Et à la maison ? C'est un papy un peu à part. Déjà, il met pas de chaussettes. Pourquoi ? Parce que son gros orteil fait toujours un trou dedans. C'est lui qui l'explique, dans une lettre. Franchement… il a pas tort. "
  "Et il lui faut dix heures de sommeil. Plus la sieste ! On raconte même qu'il s'endormait avec une cuillère dans la main. Elle tombe, il se réveille. Pile au moment où viennent les idées. "
  "14 mars 1951. Il a soixante-douze ans. Il sort de sa fête d'anniversaire. Et y'a des photographes partout. On lui demande de sourire. Encore. Il a fait que ça toute la soirée, il en peut plus. Et là… il tire la langue. Clac. Et ça devient une des photos les plus connues du monde. Il l'a tellement aimée qu'il en a commandé, pour ses potes. "
  "Et il cherche encore. Une seule théorie, pour expliquer tout. Il la cherche jusqu'au bout. "
  "En avril 1955, on l'emmène à l'hôpital. On lui propose une opération, et il dit non. Il pense qu'il a fait sa part. Le 18 avril, juste avant de partir, il dit quelques mots. En allemand. Et l'infirmière, elle parle pas allemand. "
  "Ses derniers mots, personne les connaîtra jamais. "
  "Mais ses idées, elles se sont pas arrêtées. En 2018, des savants regardent une étoile passer à côté d'un trou noir géant. Et sa lumière, elle fait ce qu'il avait prévu. "
  "Et quand ton téléphone te dit : tourne à gauche… il se sert de la relativité. Une aiguille invisible, qui sait où t'es. Un peu comme une boussole. "
  "Le petit qui parlait pas. Le mec dont personne voulait. Il avait juste une question que tout le monde trouvait bizarre. "
  "Alors dis-moi : toi, c'est quoi la question que t'as jamais osé poser ?"},
]

R = {
 "mise_en_scene": "einstein", "rendu": "cinema", "sous_titres": "mots", "episode": "vie-einstein", "id": "vie-einstein", "format": "longue",
 "titre": "Ses parents pensaient qu'il avait un problème 🧭 Albert Einstein, sa vie racontée en blocs",
 "carton_titre": ["ALBERT EINSTEIN", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Einstein": "Aïnchtaïn", "Ulm": "Oulm", "Szilard": "Silard", "Mileva": "Miléva", "Talmud": "Talmoud", "Hubble": "Heubeul", "Princeton": "Prinnsteune"},
 "mots_jaunes": ["Albert", "Einstein", "boussole", "lumière", "rayon", "Mozart", "maths", "Zurich", "Mileva", "relativité", "éclipse", "Soleil", "Lune", "étoiles", "Newton", "Nobel", "frigo", "Szilard", "Hubble", "univers", "Princeton",
   "lettre", "racisme", "langue", "chaussettes", "cuillère", "téléphone", "question", "miracle", "1879", "1902", "1903", "1905", "1911", "1914", "1915", "1919", "1921", "1931", "1933", "1939", "1945", "1946", "1951", "1955", "2018"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/vie-einstein/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/vie-einstein.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES), "titre", len(R["titre"]))

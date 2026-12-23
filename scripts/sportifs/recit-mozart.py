"""
Récit de la vidéo longue n°10 (série « vies racontées en blocs ») : Wolfgang Amadeus Mozart. Génère histoires/recits/vie-mozart.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-mozart.py), aucune citation ni dialogue inventés, aucune polémique.
Scène 0 = ouverture à froid sur l'image impossible (toute une chapelle de musique qui entre dans la tête d'un gamin), puis carton-titre pendant la pause avant la scène 1.
Fils conducteurs : LES NOTES DE LUMIÈRE (la musique se voit : elle sort des gens et des instruments) et LA SŒUR, Nannerl, qu'on n'écoute plus, jusqu'à la question finale.
"""
import json
from pathlib import Path

PREMIERES = [
 "Il entend un morceau une seule fois. Il le recopie en entier.",  # RETENUE : l'exploit se voit, et l'écoute est le sujet du film
 "À cinq ans, toi, tu faisais quoi ? Lui, il composait.",
 "Son patron l'a viré. Pour de vrai. Et il s'appelait Mozart.",
 "Vingt-deux concerts en cinq semaines. Et il est mort fauché.",  # écartée : à la fin, il remboursait ses dettes
 "Le prodige de la famille, au début, c'était pas lui.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Il entend un morceau une seule fois. Il le recopie en entier. De tête ! Et c'est encore un ado. À cinq ans, il composait déjà. Et son dernier morceau, il a jamais pu le finir. "
  "Lui, c'est Mozart. Mais dans cette histoire, y'a quelqu'un dont on te parle jamais. C'est sa sœur."},
 {"titre": "Chapitre 1 : Nannerl", "pause_avant": 4.4, "texte":
  "Le 27 janvier 1756, à Salzbourg, en Autriche, un petit garçon arrive. Wolfgang. Chez lui, y'a de la musique du matin au soir. Son père, Léopold, il compose, il joue du violon, il bosse à la cour. "
  "Et y'a sa grande sœur. Maria Anna. Mais tout le monde l'appelle Nannerl. "
  "Et la première qui joue, dans la maison… c'est elle. À sept ans, son père lui apprend le clavier. Et dans la pièce, y'a un petit de trois ans qui regarde. Il dit rien. Il regarde. Et après, il fait pareil. "
  "Alors le père, il s'occupe des deux. C'est un bon prof. Il rend ça marrant. Mais avec lui, faut que ce soit parfait. "
  "Et le petit, il explose tout. À cinq ans, il invente sa première musique. Cinq ans ! Il joue du clavecin, du violon. Après, ce sera le piano, l'orgue, l'alto. "
  "En 1762, le père les emmène en tournée. Elle a onze ans, il en a six. D'abord la cour de Munich. Et après, Paris, Londres, La Haye, Zurich. Les deux gamins, on les invite dans les palais. À Londres, Wolfgang rencontre un des fils du grand Bach. Un vrai compositeur. Et ça, ça le marque. Fort. "
  "Bon, la vie de star, à l'époque, c'est pas du tout ce que tu crois. T'as pas d'avion. T'as des routes pourries, et des jours et des jours de voyage. T'attends qu'on t'invite. T'attends qu'on te paye. Et ils tombent malades, grave malades, plusieurs fois. "
  "Mais ils sont deux. Et ça, ça change tout."},
 {"titre": "Chapitre 2 : Une seule fois", "texte":
  "Et puis, décembre 1769. Le père prépare un nouveau voyage. L'Italie. Wolfgang, il a treize ans. Il monte dans la voiture. "
  "Et Nannerl… elle reste à la maison. "
  "Parce qu'elle a grandi. Et à l'époque, une fille, quand elle arrive à l'âge de se marier, elle a plus le droit de montrer son talent devant les gens. C'est comme ça. Elle a rien fait de mal. Elle joue super bien. Mais c'est fini. "
  "Lui, il continue. Et à Rome, il se passe un truc de fou. "
  "Il entre dans la chapelle Sixtine. Y'a un morceau qu'on chante là-bas, le Miserere. Et c'est pas une petite chanson, hein. Il l'écoute. Une fois. "
  "Il rentre. Il prend une plume. Et il écrit tout. Toutes les notes. De mémoire. Il est juste retourné vérifier. Il avait fait deux, trois petites erreurs. "
  "Franchement… moi, j'oublie pourquoi j'ai ouvert le frigo. "
  "Et pendant ce voyage, il écrit aussi un opéra entier, pour Milan. Et ils en redemandent. Il en fera deux autres. Un opéra, frère. Des chanteurs, un orchestre, des heures de musique. Et c'est toujours un ado. "
  "En 1773, il rentre chez lui. Il se dit : c'est bon, ma vie, elle commence. "
  "Bah non."},
 {"titre": "Chapitre 3 : Viré", "texte":
  "Parce qu'à Salzbourg, y'a un nouveau patron. L'archevêque Colloredo. Il donne un petit poste à Wolfgang, avec un petit salaire. Et Wolfgang, il étouffe. Il écrit des symphonies, des sérénades. Il se prend de passion pour le violon, il fait cinq concertos. Les cinq seuls de toute sa vie. Mais la ville est trop petite pour lui. Et il se plaint. Tout le temps. "
  "En 1777, il a vingt et un ans, il craque. Il part chercher mieux. Son père, l'archevêque lui interdit de partir. Alors c'est sa mère qui l'accompagne. "
  "Mannheim, Munich, Paris. À chaque fois, on lui dit peut-être. Et à chaque fois, c'est non. L'argent, il fond. Il est obligé de mettre ses affaires en gage, pour manger et pour voyager. "
  "Et le pire arrive. Pendant ce voyage, sa mère tombe malade. Elle meurt le 3 juillet 1778. "
  "Il rentre chez lui. Sans elle. Et il reprend un boulot… chez l'archevêque. Cette fois, il joue de l'orgue. Il écrit des messes. Et un nouvel opéra, pour Munich. "
  "En mars 1781, l'archevêque, il est à Vienne, et il le fait venir. Et là-bas, il le loge avec les domestiques. Et le jour où Mozart peut jouer devant l'empereur, pour la moitié de son salaire d'un an, gros ! L'autre, il lui dit : non. "
  "Alors là, ça part en dispute. Mozart, il veut démissionner. L'archevêque, il refuse. Et puis finalement, il accepte. Et Mozart, on le met dehors. Pour de vrai. On l'attrape, et on le sort. "
  "Il a vingt-cinq ans. Il a plus de patron, plus de salaire, plus rien. "
  "Et c'est la meilleure chose qui lui soit arrivée."},
 {"titre": "Chapitre 4 : La folie de Vienne", "texte":
  "Vienne. C'est là que tout se passe. Et Mozart, il fait un truc de dingue pour l'époque : il bosse à son compte. Il donne des cours, il vend ses partitions, il fait des concerts. "
  "Et il écrit un opéra : L'Enlèvement au sérail. Carton direct. Toute l'Europe connaît son nom. "
  "Et il est amoureux. Elle s'appelle Constance. Son père, il est pas d'accord. Mais alors pas du tout. Au début, Mozart, il lui écrit même qu'y a rien, qu'il va pas se marier. Et quelques mois après… il lui demande sa bénédiction. Ils se marient le 4 août 1782. Et le père, il finit par dire oui. "
  "Il se fait aussi un vrai ami. Haydn. Un autre géant. Des fois, ils jouent ensemble, comme ça, chez des gens. Et Mozart lui offre six quatuors. "
  "Avec Constance, ils auront six enfants. Y'en a que deux qui vont grandir. À l'époque, c'est ça aussi, la vie. Et en 1784, c'est la folie. Vingt-deux concerts. En cinq semaines ! Et quand y'a plus de théâtre libre, il s'en fout : il loue une salle dans un immeuble. Ou la salle de bal d'un restaurant. Et il joue. Des fois, il improvise. Et c'est plein. Tout le temps. Cette année-là, il commence même un cahier, avec la liste de tout ce qu'il écrit. Comme s'il savait. "
  "L'argent, il rentre. Et il ressort. Ils habitent un des immeubles les plus chics de Vienne. Ils ont des domestiques. Une école hyper chère pour le petit. "
  "Mozart, il joue pour les riches. Alors il veut vivre comme les riches. "
  "Sauf que les riches… eux, ils sont vraiment riches."},
 {"titre": "Chapitre 5 : Plus un rond", "texte":
  "Et ça commence à coincer. "
  "Pourtant, il sort ses plus grands trucs. Il rencontre un poète de Venise, Lorenzo Da Ponte. Lui, il écrit les mots, et Mozart, la musique. En 1786, Les Noces de Figaro. À Vienne, ça marche. À Prague, encore plus. L'année d'après, Don Giovanni. Un triomphe. Et dans les deux, le méchant, c'est un noble. Faut oser, quand même. Parce que les nobles… c'est eux qui le payent. "
  "Fin 1787, l'empereur lui donne enfin un poste. Compositeur de l'empereur ! Sauf que c'est à mi-temps, c'est pas bien payé, et on lui demande juste… de la musique pour danser. Pour les bals de l'année. T'as Mozart sous la main, et tu lui commandes la playlist de la soirée. "
  "Et là, c'est la guerre. Les riches, ils serrent les dents. Y'a moins de concerts. Alors il déménage, plus loin du centre. Et il emprunte à ses potes. Et dès qu'il gagne un peu, il rembourse. Et il réemprunte. "
  "Il part jouer à Leipzig, à Berlin, à Francfort. Il espère que ça va repartir. Et ça repart pas. Il écrit qu'il a des pensées noires. "
  "Et tu sais ce qu'il fait, dans ces années-là ? Il écrit ses trois dernières symphonies. Des monuments. "
  "Le mec, il a plus un rond, il va pas bien. Et il sort des trucs qu'on écoute encore deux cents ans après."},
 {"titre": "Chapitre 6 : Le morceau pas fini", "pause_avant": 1.9, "texte":
  "1791. Et d'un coup, ça revient. La Flûte enchantée. Un concerto pour clarinette, tu l'écoutes, tu pleures. Y'a des riches, en Hongrie et à Amsterdam, qui promettent de l'aider. Il rembourse une grosse partie de ses dettes. "
  "Et sur sa table, y'a un autre morceau. Un Requiem. Une messe pour les morts. Le 18 novembre, il dirige sa musique devant les gens. C'est la dernière fois. "
  "Deux jours après, il peut plus se lever. Sa femme est là. Et Sophie, la sœur de sa femme. Elles s'occupent de lui. Mais lui, il pense qu'à une chose : finir. "
  "Le 5 décembre 1791, il s'en va. Il a trente-cinq ans. Et le Requiem… il est pas fini. "
  "On raconte que Salieri, un autre compositeur, il l'a empoisonné. Tu l'as peut-être vu dans un film. Bah y'a aucune preuve. En vrai, ils se tiraient la bourre, ouais. Mais ils admiraient ce que faisait l'autre. Ils ont même travaillé sur un morceau ensemble. "
  "On raconte aussi qu'on l'a enterré comme un inconnu. En fait, à Vienne, à cette époque, c'était comme ça pour tout le monde, sauf pour les nobles. Et après, y'a eu des concerts pour lui. À Vienne, à Prague. Et c'était plein. "
  "Et depuis, ça s'est jamais arrêté. Même Beethoven, il s'en est inspiré. Là, maintenant, pendant que tu regardes cette vidéo, y'a sûrement quelqu'un, quelque part, qui joue du Mozart. "
  "Et Nannerl ? "
  "La petite fille qui jouait avant lui. Celle qu'il regardait, à trois ans, sans rien dire. Elle, on l'a plus laissée jouer devant les gens. Et ce qu'elle aurait pu faire… on le saura jamais. "
  "Donc si chez toi, y'a quelqu'un qui chante dans sa chambre, qui dessine, qui joue d'un truc, tout doucement, pour pas déranger… ouvre la porte. Et écoute. "
  "Alors dis-moi : c'est qui, chez toi, le talent que personne écoute ?"},
]

R = {
 "mise_en_scene": "mozart", "rendu": "cinema", "sous_titres": "mots", "episode": "vie-mozart", "id": "vie-mozart", "format": "longue",
 "titre": "Il l'entend une fois, il recopie tout 🎹 Mozart, sa vie racontée en blocs",
 "carton_titre": ["MOZART", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Nannerl": "Nannerle", "Haydn": "Aïdeun", "Colloredo": "Collorédo", "Miserere": "Mizéréré", "Salieri": "Saliéri", "Leipzig": "Laïpsig", "Mannheim": "Manaïm"},
 "mots_jaunes": ["Mozart", "Wolfgang", "Nannerl", "sœur", "Salzbourg", "Vienne", "Rome", "Miserere", "Sixtine", "opéra", "opéras", "Constance", "Haydn", "Figaro", "Giovanni", "symphonies", "Flûte", "Requiem", "clarinette", "piano", "violon", "clavier",
   "Prague", "Paris", "Londres", "empereur", "archevêque", "Salieri", "écoute", "talent", "1756", "1762", "1769", "1773", "1777", "1778", "1781", "1782", "1784", "1786", "1787", "1791"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/vie-mozart/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/vie-mozart.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES), "titre", len(R["titre"]))

"""
Récit de la vidéo longue n°6 (série « vies racontées en blocs ») : Marie Curie. Génère histoires/recits/vie-curie.json.
Style : oral et familier (consigne du 22/12/2026), faits exacts et sourcés (scripts/sportifs/sources-curie.py), aucune citation ni dialogue inventés, aucune polémique.
Scène 0 = ouverture à froid (≈ 15 s) sur l'image la plus forte de sa vie, puis carton-titre pendant la pause avant la scène 1.
Fil conducteur : le NOM qu'on n'avait pas écrit, et la petite LUMIÈRE du tube de radium.
"""
import json
from pathlib import Path

PREMIERES = [
 "Elle dort à côté d'un truc qui brille dans le noir.",                    # RETENUE : image impossible, on veut savoir ce que c'est
 "Ses cahiers, on peut toujours pas les ouvrir tranquille. Cent ans après.",
 "Deux prix Nobel. Et la première fois, on avait même pas écrit son nom.",
 "Elle a remué des tonnes de cailloux pour trouver une poussière.",
 "Elle allait en cours en cachette. Parce que c'était une fille.",
]

SCENES = [
 {"titre": "Ouverture", "texte":
  "Elle dort à côté d'un truc qui brille dans le noir. Elle trouve ça joli. Sauf que ce truc… il est en train de la rendre malade. "
  "Elle, c'est Marie Curie. Deux prix Nobel. Et la première fois, on avait même pas écrit son nom."},
 {"titre": "Chapitre 1 : L'école interdite", "pause_avant": 4.4, "texte":
  "Varsovie, le 7 novembre 1867. Un bébé arrive : Maria Skłodowska. C'est la petite dernière, après quatre frères et sœurs. Chez elle, papa et maman sont profs. Et la gamine, elle est curieuse de tout. "
  "Et puis elle a onze ans… et elle perd sa mère, de la tuberculose. Sa grande sœur aussi est partie, du typhus. Franchement, à onze ans, y'a de quoi tout lâcher. "
  "Elle, elle s'accroche. À l'école, elle est super forte. Sauf qu'au moment d'aller à l'université… c'est non. À Varsovie, l'université, c'est réservé aux garçons. "
  "Alors elle fait un truc de film. Elle va en cours… en cachette. Ça s'appelle l'université volante. Des cours secrets, pour apprendre quand même. "
  "Et avec sa sœur Bronia, elles ont le même rêve : partir étudier à l'étranger. Mais y'a pas d'argent. Alors elles passent un marché. Un vrai pacte de sœurs. Toi, tu pars étudier, et moi, je bosse pour te payer ça. Et après, on échange. "
  "Et elle tient parole. Pendant à peu près cinq ans, elle donne des cours, et elle est gouvernante. Et dès qu'elle a une minute, elle ouvre ses livres. De la physique, de la chimie, des maths. Toute seule. "
  "Cinq ans, c'est long. Mais en 1891… c'est enfin son tour. Elle fait sa valise. Direction Paris."},
 {"titre": "Chapitre 2 : Des tartines et des rayons", "texte":
  "À Paris, elle s'inscrit à la Sorbonne. Et petit à petit, Maria devient Marie. Elle a presque pas un rond. Elle mange des tartines de beurre, et elle boit du thé. Des fois, sa santé suit pas. Mais elle bosse. Elle bosse, elle bosse, elle bosse ! "
  "En 1893, elle décroche son diplôme de physique. Et l'année d'après, un deuxième. En maths. Tranquille. "
  "Et puis on lui demande d'étudier l'acier, et ses aimants. Pour ça, il lui faut un labo. Alors un collègue lui présente un physicien. Il s'appelle Pierre Curie. Et là… bah ils tombent amoureux. Le 26 juillet 1895, ils se marient. "
  "En 1897, leur première fille arrive : Irène. Retiens bien ce prénom. "
  "À cette époque, un physicien, Henri Becquerel, a remarqué un truc bizarre : l'uranium, il envoie des rayons. Tout seul. Et Marie, ça la rend dingue. Elle veut comprendre. "
  "Elle mesure, elle recommence, elle mesure encore. Elle change la forme de l'uranium, elle change tout. Et les rayons, eux, ils bougent pas ! Alors elle a une idée de génie : et si ça venait de l'intérieur ? De l'atome lui-même ? "
  "C'est énorme. Et comme y'a pas de mot pour ça, elle en trouve un. La radioactivité. Ouais, ce mot-là, c'est le sien. "
  "Et Pierre, quand il voit ça, il fait un truc très fort : il met ses propres recherches de côté… et il vient l'aider, elle."},
 {"titre": "Chapitre 3 : La cabane à patates", "texte":
  "Leur labo, faut que je t'explique. Un chimiste allemand super respecté vient le visiter. Et il croit que c'est une blague. J'te jure ! Il dit que ça ressemble à un mélange entre une écurie… et une cabane à patates. "
  "Le toit fuit. Y'a des courants d'air partout. Et c'est là-dedans que Marie passe ses journées, devant des chaudrons qui bouillent. Dedans, y'a un minerai : la pechblende. Et elle remue. Et elle remue. Des journées entières. Le soir, elle est cassée de fatigue. "
  "Au total, il en passe des tonnes entre ses mains. Des tonnes ! Pour trouver un truc que personne a jamais vu. "
  "Et en 1898… ça paye. Un élément tout neuf. Elle l'appelle le polonium. Pour la Pologne. Son pays. Et juste après, ils en repèrent un deuxième. Le radium. "
  "Sauf que le repérer, ça suffit pas. Faut le montrer. Alors elle y retourne. Les chaudrons, les courants d'air, la fatigue. Et en 1902, les Curie l'annoncent : ils en ont. Du radium pur. Un décigramme. Des tonnes de cailloux… pour une poussière. "
  "Mais quelle poussière ! Elle brille dans le noir. Elle chauffe toute seule. Pierre en garde dans sa poche, pour la montrer aux gens. Et Marie, le soir, elle en met à côté de son lit. Comme une veilleuse. Tu te souviens ? "
  "Et personne sait que c'est dangereux. Personne."},
 {"titre": "Chapitre 4 : Le nom oublié", "texte":
  "1903. À Paris, des membres de l'Académie des sciences écrivent une lettre en Suède. Pour le prix Nobel de physique. Dedans, y'a la radioactivité. Y'a Pierre Curie. Y'a Henri Becquerel. Et Marie ? Rien. Son nom, il y est même pas. "
  "Attends. Les chaudrons, c'était elle. Le mot radioactivité, c'était elle. Et y'a pas son nom ! "
  "Heureusement, en Suède, un prof de maths trouve ça abusé. Il s'appelle Gösta Mittag-Leffler, et il prévient Pierre. Et Pierre, il fait exactement ce qu'il faut : il écrit au comité, et il demande qu'on les regarde ensemble. Tous les deux. "
  "Et cette année-là… Marie Curie devient la première femme de l'histoire à recevoir un prix Nobel. "
  "Le radium, d'un coup, tout le monde en veut. Ils pourraient déposer un brevet, et gagner un paquet d'argent. Ils disent non. Leur méthode, ils la donnent à tout le monde. Alors qu'eux, ils ont à peine de quoi payer leurs cailloux. "
  "En 1904, leur deuxième fille arrive : Ève. Et puis, le 19 avril 1906, à Paris, Pierre traverse une rue. Il glisse… et il tombe sous une voiture à cheval. Il avait quarante-six ans. "
  "Marie perd son mari. Et son coéquipier. Et tu sais ce qu'elle fait ? Elle reprend le poste de Pierre, à la Sorbonne. Elle entre dans l'amphi, et elle fait cours. C'est la toute première femme prof de la Sorbonne."},
 {"titre": "Chapitre 5 : Seule au milieu des hommes", "texte":
  "1911. Marie se présente à l'Académie des sciences. Et là, ça part en vrille. Y'en a qui disent que la science, faut laisser ça aux hommes. Et d'autres, qu'elle a qu'à rentrer en Pologne. Et au vote… elle perd. De pas grand-chose. "
  "À l'automne, elle est à Bruxelles, au congrès Solvay. Les plus grands physiciens du monde, dans une seule pièce. Ils sont vingt-quatre. Et y'a qu'une seule femme. Elle. "
  "Y'a aussi un certain Albert Einstein. Et il est scotché par elle. Alors quand les journaux s'acharnent sur Marie, il lui écrit une lettre. En gros : ces bêtises-là, les lis même pas. "
  "Et au milieu de tout ça, y'a une nouvelle qui tombe. Deuxième prix Nobel ! De chimie, cette fois. Et pour elle toute seule. Dans son discours, elle partage quand même l'honneur avec Pierre. "
  "Deux prix Nobel, dans deux sciences différentes. Et aujourd'hui encore, c'est la seule personne à l'avoir fait. "
  "Et puis 1914. C'est la guerre. Marie met ses recherches en pause. Son radium, elle va le mettre à l'abri elle-même, dans le coffre d'une banque, à Bordeaux. "
  "Et elle a une idée. Pour enlever une balle, un chirurgien, faut qu'il voie où elle est. Alors elle met des appareils à rayons X… dans des voitures. Plus de vingt ! On les appelle les petites Curies. "
  "Et elle reste pas au bureau, hein. Elle forme des jeunes femmes, et elle prend le volant elle-même, pas loin des combats. Et sa fille Irène vient l'aider. "
  "À la fin, on estime que son matériel a peut-être sauvé un million de soldats. Un million."},
 {"titre": "Chapitre 6 : La lumière", "pause_avant": 1.9, "texte":
  "Après la guerre, y'a un truc complètement absurde. Un gramme de radium, ça coûte cent mille dollars. Et celle qui l'a découvert… elle peut pas se le payer. En 1921, elle part aux États-Unis, pour trouver de quoi continuer. Et elle regrette rien. Pour elle, le radium, il est à tout le monde. "
  "Mais ses mains tremblent. Ses doigts sont tout abîmés. Elle est fatiguée, tout le temps. Et elle fait pas le lien. Toutes ces années, avec des tubes de radium dans la poche de sa blouse… "
  "Marie Curie est morte le 4 juillet 1934. Une maladie du sang. Sûrement à cause des rayonnements. Elle avait soixante-six ans. "
  "Et un an plus tard, y'a un nouveau prix Nobel de chimie. Et dessus, à côté de son mari, y'a une femme. Irène Joliot-Curie. Sa fille. "
  "En 1995, Marie et Pierre entrent au Panthéon, à Paris. Et elle, c'est la première femme à y entrer pour son propre travail. Leurs tombes sont doublées de plomb. Parce que même là… ils sont encore radioactifs. "
  "Et ses cahiers ? Pareil. On peut toujours pas les ouvrir tranquille. Cent ans après, ils rayonnent encore. "
  "La petite fille qui avait pas le droit d'aller à l'université. La femme dont on avait même pas écrit le nom. Aujourd'hui… tout le monde le connaît. "
  "Alors dis-moi : toi, on t'a déjà dit que c'était pas pour toi… et tu l'as fait quand même ?"},
]

R = {
 "mise_en_scene": "curie", "rendu": "cinema", "sous_titres": "mots", "episode": "vie-curie", "id": "vie-curie", "format": "longue",
 "titre": "On avait même pas écrit son nom… elle devient Marie Curie ⚛️ Sa vie racontée en blocs",
 "carton_titre": ["MARIE CURIE", "sa vie, racontée en blocs"],
 "cloture": "", "contenu_ia": True, "fabrication": "locale", "duree_min": 0, "queue": 12.0, "ralentir": 0.97, "decalage_mots": -0.13,
 "premieres_phrases": PREMIERES,
 "voix": {"vitesse": 1.0, "stabilite": 0.42, "similarite": 0.8, "style": 0.4},
 "prononciation": {"Skłodowska": "Skouodofska", "Mittag-Leffler": "Mittagueléflère", "Gösta": "Yeusta", "Becquerel": "Bécrèle"},
 "mots_jaunes": ["Marie", "Curie", "Maria", "radium", "polonium", "radioactivité", "Nobel", "Pierre", "Irène", "Paris", "Varsovie", "Sorbonne", "brille", "veilleuse", "nom", "Einstein", "Panthéon", "première",
   "1867", "1891", "1893", "1895", "1897", "1898", "1902", "1903", "1904", "1906", "1911", "1914", "1921", "1934", "1995", "million", "rayons", "tonnes", "secrets", "cachette", "rayonnent"],
 "scenes": SCENES,
}
_m = Path("histoires/sorties/vie-curie/minutage.json")
if _m.exists() and '"muet"' in _m.read_text(): raise SystemExit("récit gardé : des mots ont été retirés de la voix après coup (scripts/lots/muet.py)")
Path("histoires/recits/vie-curie.json").write_text(json.dumps(R, ensure_ascii=False, indent=1), encoding="utf-8")
n = [len(s["texte"].split()) for s in SCENES]
print("mots", n, sum(n), "caractères", sum(len(s["texte"]) for s in SCENES))

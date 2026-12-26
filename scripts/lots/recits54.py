"""Récits du lot 54 (11 janvier : A la maternité où chaque bébé reçoit une lumière, C le cinéma où il est interdit de rire plus de 3 secondes) → histoires/recits/*.json.
Scripts du chef du 26 décembre 2026, gardés MOT POUR MOT (output/plan-5-jours.md) ; pas de script B, le compteur de règles ne bouge pas. Un seul passage de voix chacune."""
import json, re
from base_recit import V, recit

TAGS = ["#roblox", "#robloxfr"]
N, A, M = "sacha", "copain", "maman"
recit("maternite-lumiere", "maternite", "Dans cette maternité, chaque bébé naît avec une lumière… et la mienne ne s'est jamais éteinte",
 {"bio": ["Une lumière qui ne s'éteint jamais, ça veut dire quoi ?"], "question": "Dis-moi qui pense à toi 👇", "rappel": "",
  "hashtags": ["#Shorts", *TAGS, "#histoireroblox", "#inthistown", "#maman"]},
 [{"texte": "À la naissance, dans cette maternité, chaque bébé reçoit une petite lumière dans la main.", "gardee": True}, {"texte": "À la naissance, on reçoit une lumière dans la main… et la mienne ne s'est jamais éteinte."},
  {"texte": "Ici, ta lumière brille quand quelqu'un pense à toi… la mienne brille jour et nuit."}, {"texte": "Toutes les lumières de la ville clignotent. La mienne, jamais. Cette nuit, j'ai compris pourquoi."}, {"texte": "Trois heures du matin. Ma main éclaire tout mon plafond."}],
 "Sacha (11 ans, narrateur) : dans sa ville, chaque bébé reçoit à la maternité une petite lumière dans la main ; elle brille quand quelqu'un pense à lui. Celle des autres s'éteint à la récré, en cours, la nuit. La sienne, jamais, même à trois heures du matin. Une nuit, elle lui tire la main comme une laisse, dans les rues vides, jusqu'à la maternité : dans le couloir, une infirmière berce un bébé qui pleure. C'est sa mère, elle travaille de nuit depuis sa naissance. « Je pense à toi à chaque bébé que je berce. » Tout le couloir devient doré. Script du chef du 26 décembre 2026, texte gardé mot pour mot.",
 ["lumière", "brille", "suivie", "berçait", "mère", "pense", "doré", "souri"], ["éteinte", "éteint", "populaire", "bizarre", "vides", "pleurait"],
 {N: V("3Tp5mYhT9wrfnry9pzvV", 1.05, 0.37, 0.58), A: V("jsScnYkNNda9Q1NES5nn", 1.05, 0.34, 0.62), M: V("McVZB9hVxVSk3Equu8EH", 0.98, 0.42, 0.55)},
 [("La naissance", [(N, "À la naissance, dans cette maternité, chaque bébé reçoit une petite lumière dans la main.", 0.1)]),
  ("Elle brille", [(N, "Elle brille quand quelqu'un pense à lui. Et la mienne ne s'est jamais éteinte.", 0.35)]),
  ("La récré", [(N, "À l'école, les autres regardent leur main. Leur lumière s'éteint pendant la récré, pendant les cours, dès que tout le monde est occupé.", 0.5)]),
  ("Populaire", [(N, "Alors ils me demandent :", 0.35), (A, "T'es trop populaire, ou quoi ?", 0.2), (N, "Moi, je rigole. Je n'ai aucune réponse.", 0.5)]),
  ("Trois heures", [(N, "La nuit, c'est encore plus bizarre. À trois heures du matin, tout le quartier dort, toutes les lumières sont éteintes… sauf la mienne.", 0.5)]),
  ("La paume", [(N, "Elle éclaire mon plafond, elle me réchauffe la paume, comme si quelqu'un me serrait la main très fort.", 0.35)]),
  ("Mais qui", [(N, "Je me suis dit : il y a forcément quelqu'un qui pense à moi, là, maintenant. Mais qui ?", 0.45)]),
  ("La laisse", [(N, "Alors cette nuit, je l'ai suivie. Ma lumière tirait ma main, comme une laisse. Dans les rues vides, jusqu'à la maternité.", 0.6)]),
  ("Le couloir", [(N, "Dans le couloir, une infirmière berçait un bébé qui pleurait. C'était ma mère.", 0.6)]),
  ("De nuit", [(N, "Elle travaille de nuit depuis ma naissance. Elle m'a vu, elle a souri, et elle m'a dit :", 0.5)]),
  ("Chaque bébé", [(M, "Je pense à toi à chaque bébé que je berce. À chaque minute.", 0.9)]),
  ("Tout doré", [(N, "Ma lumière a brillé si fort que tout le couloir est devenu doré.", 0.9)]),
  ("La question", [(N, "Dis-moi en commentaire : qui pense à toi, même quand tu dors ?", 0.9)])], 1.05, False)

N = "basile"
recit("humour-cinema-rire", "cinerire", "Dans ce cinéma, il est interdit de rire plus de 3 secondes… et moi, je ris 10 secondes 😂",
 {"bio": ["Rire plus de 3 secondes ? Interdit."], "question": "Toi, tu tiens combien ? 😂", "rappel": "",
  "hashtags": ["#Shorts", *TAGS, "#humour", "#inthistown", "#histoireroblox"]},
 [{"texte": "Dans ce cinéma, il est interdit de rire plus de trois secondes.", "gardee": True}, {"texte": "Dans ce cinéma, rire plus de trois secondes est interdit : ton fauteuil te catapulte."},
  {"texte": "Moi, je suis né avec un rire de dix secondes… et ce soir, je vais voir une comédie."}, {"texte": "Un monsieur a ri trois secondes et demie. Il a fini dans le pop-corn."}, {"texte": "Je suis collé dans l'écran du cinéma. Et je ris encore."}],
 "Basile (12 ans, héros) : dans ce cinéma, rire plus de trois secondes est interdit ; après, le fauteuil se plie en deux et catapulte au plafond. Lui est né avec un rire de dix secondes. Il s'équipe (casque, genouillères, coussins), l'ouvreuse sort son chronomètre, le film commence : un pigeon tombe dans une soupe. Il décolle, traverse le plafond, retombe dans l'écran et y reste collé ; toute la salle se tait, et c'est lui, en géant, qui rit dix secondes entières. Le directeur met son fou rire dans la bande-annonce. Script du chef du 26 décembre 2026, texte gardé mot pour mot.",
 ["rire", "dix", "comédie", "pigeon", "soupe", "décolle", "bande-annonce", "écran"], ["interdit", "trois", "catapulte", "pouf", "tiens", "fini", "collé"],
 {N: V("xclXfpLYbMIBNgiHTm8S", 1.1, 0.32, 0.64)},
 [("Interdit", [(N, "Dans ce cinéma, il est interdit de rire plus de trois secondes.", 0.1)]),
  ("Sur la porte", [(N, "C'est écrit sur la porte, en gros, avec un petit chronomètre. Trois secondes, pas une de plus.", 0.35)]),
  ("Au plafond", [(N, "Après, ton fauteuil se plie en deux et te catapulte au plafond.", 0.35)]),
  ("Pouf", [(N, "Hier, un monsieur a ri trois secondes et demie : pouf, il a atterri dans le pop-corn.", 0.4)]),
  ("Dix", [(N, "Et moi, je suis né avec un rire qui dure dix secondes. Dix !", 0.5)]),
  ("La naissance", [(N, "Ma mère a gardé l'enregistrement de ma naissance : la sage-femme est sortie de la salle en pleurant de rire.", 0.35)]),
  ("Prêt", [(N, "Alors ce soir, je me prépare. Casque de vélo, genouillères, trois coussins, ceinture serrée. L'ouvreuse me regarde, elle sort son chronomètre.", 0.45)]),
  ("La comédie", [(N, "Le film commence. Une comédie. Évidemment.", 0.5)]),
  ("Trois blagues", [(N, "Première blague : je tiens. Deuxième blague : je me mords la main. Troisième blague : un pigeon tombe dans une soupe.", 0.45)]),
  ("Je décolle", [(N, "Là, c'est fini. Un, deux, trois… mon fauteuil se plie en deux, et je décolle !", 0.6)]),
  ("Collé", [(N, "Mais mon rire est tellement fort que je traverse le plafond, je retombe sur l'écran et je reste collé dedans.", 0.35)]),
  ("Silence", [(N, "Toute la salle se tait. Et sur l'écran géant, c'est moi qui continue à rire pendant dix secondes entières.", 0.7)]),
  ("Bande-annonce", [(N, "Le directeur a mis mon fou rire dans la bande-annonce.", 0.8)]),
  ("Et toi", [(N, "Et toi, tu tiens combien de secondes avant de craquer ? Dis-le en commentaire.", 0.7)])], 1.05, False)

# contrôle : le texte parlé est celui du chef, au mot près
plan = open("output/plan-5-jours.md", encoding="utf8").read(); nu = lambda t: re.sub(r"[«»\s]+", " ", t.replace("’", "'")).strip()
for i in ("maternite-lumiere", "humour-cinema-rire"):
    t = " ".join(q["texte"] for s in json.load(open(f"histoires/recits/{i}.json", encoding="utf8"))["scenes"] for q in s["repliques"])
    assert nu(t) in nu(plan), f"{i} : le texte n'est plus celui du chef"
print("textes identiques à ceux du chef")

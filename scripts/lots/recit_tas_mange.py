"""Short « T'as mangé ? » (demande de Gabriel du 26 décembre, docs/SHORT-MAMIE-TAS-MANGE.md) : le récit. Texte exact du document, environ 120 mots, de vrais silences (les `pause_avant`)."""
import json
from base_recit import V, recit

L, LD, M, MB, F, B = "leo", "leo_doux", "mamie", "mamie_bas", "facteur", "boulanger"
LEO, MAMIE = "jsScnYkNNda9Q1NES5nn", "EMuO6fFLrXKOryHzij6K"
recit("humour-tas-mange", "tasmange", "Dans ma ville, quand cette mamie te pose une question… tu t'envoles 👵🎈",
 {"bio": ["Dans ma ville, y'a une question qui te fait décoller.", "Réponds oui, réponds non, c'est pareil."],
  "question": "Et toi, ta mamie, elle te dit quoi à chaque fois ?", "rappel": "Abonne-toi, y'a de la place à table.",
  "hashtags": ["#Shorts", "#dansmaville", "#mamie", "#humour", "#roblox", "#pourtoi"]},
 [{"texte": "Dans ma ville, quand cette mamie te pose une question…", "gardee": True}, {"texte": "T'as mangé ? Surtout, réponds pas."}, {"texte": "Mon facteur vole. À cause d'une question."},
  {"texte": "Chez nous, une mamie, ça fait décoller."}, {"texte": "Si t'entends ses chaussons, cache-toi."}],
 "La phrase que disent toutes les mamies est une arme : « T'as mangé ? ». Le facteur dit non, quatorze assiettes tombent du ciel, il gonfle et s'envole ; le boulanger dit oui, « T'as mangé… que ça ? », il s'envole aussi. Tout le quartier flotte. On se cache quand on entend ses chaussons. Hier soir elle est entrée chez Léo ; sous la table, son ventre le trahit. En s'envolant il voit la table d'en haut : deux assiettes, celle de la mamie est vide. « Et toi, mamie… t'as mangé ? » Personne ne lui avait jamais demandé. Le quartier redescend. Le dimanche, tout le monde mange chez elle ; mais elle a une nouvelle question : « Et les amours ? ». Gonfler est doux et drôle, comme un ballon : aucune moquerie sur le corps.",
 ["mangé", "envoles", "ciel", "chaussons", "vide", "amours", "deux", "Personne"], [],
 {L: V(LEO, 1.06, 0.34, 0.6), LD: V(LEO, 0.98, 0.5, 0.42), M: V(MAMIE, 0.94, 0.42, 0.55), MB: V(MAMIE, 0.94, 0.42, 0.551), F: V("R89ZQJowZAEgiPNyC3dQ", 1.0, 0.36, 0.55), B: V("fEtpdogpDkBrq53KdupV", 1.1, 0.34, 0.62)},
 [("La question", [(L, "Dans ma ville, quand cette mamie te pose une question…", 0.1)]),
  ("T'as mangé ?", [(M, "T'as mangé ?", 0.35), (F, "Euh… non.", 0.75)]),
  ("Il s'envole", [(L, "…tu t'envoles.", 1.5)]),
  ("Pas de bonne réponse", [(L, "Et y'a pas de bonne réponse.", 0.7), (B, "Si si, j'ai mangé !", 0.3), (M, "T'as mangé… que ça ?", 0.45)]),
  ("Le ciel", [(L, "Tu vois le ciel ? C'est mon quartier.", 1.3)]),
  ("Les chaussons", [(L, "Alors quand on entend ses chaussons, on se cache.", 1.3)]),
  ("Le lampadaire", [(M, "T'as mangé ?", 6.75)]),
  ("Hier soir", [(L, "Hier soir, elle est entrée chez moi.", 1.75), (L, "Le frigo ? Elle l'ouvre toujours en premier.", 0.6), (L, "Alors, sous la table.", 0.6)]),
  ("Pas mangé", [(L, "Sauf que moi… j'avais pas mangé.", 1.4)]),
  ("Sous la nappe", [(MB, "T'as mangé ?", 6.5)]),
  ("Deux assiettes", [(LD, "Et là, j'ai vu la table. Y'avait deux assiettes.", 2.5), (LD, "La sienne était vide.", 0.6)]),
  ("Et toi, mamie ?", [(LD, "Et toi, mamie… t'as mangé ?", 1.5)]),
  ("Personne", [(LD, "Personne lui avait jamais demandé.", 2.3)]),
  ("Le dimanche", [(L, "Depuis, le dimanche, on mange tous chez elle.", 2.1), (L, "Mais elle a trouvé une nouvelle question.", 0.35)]),
  ("Et les amours ?", [(M, "Et les amours ?", 0.9)])], 1.0, False)
p = "histoires/recits/humour-tas-mange.json"
r = json.load(open(p))
r["cloture"], r["queue"], r["acceleration"] = "", 2.5, 1.06
json.dump(r, open(p, "w"), ensure_ascii=False, indent=2)

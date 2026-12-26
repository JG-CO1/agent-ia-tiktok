"""Short « Petit rugissement ? » (demande de Gabriel du 26 décembre, docs/SHORT-LIONCEAU.md) : le récit. Texte exact du document, de vrais silences (les `pause_avant`). « Petit rugissement ? » : toujours la même prise."""
import json
from base_recit import V, recit

L, LD, LP, G, F, P = "leo", "leo_doux", "leo_bas", "gaston", "facteur", "photographe"
LEO = "jsScnYkNNda9Q1NES5nn"
Q = "Petit rugissement ?"
recit("humour-lionceau", "lionceau", "Dans ma ville, quand ce gardien de zoo te pose une question… dis NON 🦁",
 {"bio": ["Il est gentil, il est poli, et il te demande juste un truc.", "Surtout, dis non."],
  "question": "Et toi, tu l'aurais laissé faire ?", "rappel": "Abonne-toi, et tiens bien tes cheveux.",
  "hashtags": ["#Shorts", "#lionceau", "#dansmaville", "#humour", "#roblox", "#pourtoi"]},
 [{"texte": "Dans ma ville, quand ce gardien de zoo te pose une question… dis non.", "gardee": True}, {"texte": "Petit rugissement ? Surtout, dis non."}, {"texte": "Regarde les cheveux des gens. C'est lui."},
  {"texte": "Il est gentil, il est poli. Cours."}, {"texte": "J'avais tenu onze ans. Jusqu'à la photo de classe."}],
 "Gaston, le gardien du zoo, est gentil, timide et très poli. Il demande juste : « Petit rugissement ? ». Son bébé lion, sur l'épaule, se bouche déjà les oreilles. Le facteur dit oui : onde de choc, toute la rue s'envole, ses cheveux restent à l'horizontale, et ça ne revient jamais en place. On se cache quand on entend ses bottes. Léo a tenu onze ans ; la veille de la photo de classe, il s'enferme dans l'armoire, casque sur la tête. Gaston est déjà dedans. Deux larmes, Léo cède : « Un tout petit. » Miaou. « C'est tout ? » Puis le toit se soulève. Le lendemain, toute la classe est coiffée pareil, grand sourire ; et le photographe a le malheur de demander d'où vient cette coiffure. Le rugissement est fabriqué par nous ; aucune vraie personne n'est montrée, nommée ni imitée.",
 ["gardien", "zoo", "non", "rugissement", "cheveux", "jamais", "cache", "photo", "petit"], [],
 {L: V(LEO, 1.06, 0.34, 0.6), LD: V(LEO, 1.0, 0.46, 0.46), LP: V(LEO, 0.98, 0.42, 0.55), G: {**V("5Qfm4RqcAer0xoyWtoHC", 0.92, 0.5, 0.45), "meme_prise": True}, F: V("R89ZQJowZAEgiPNyC3dQ", 1.04, 0.34, 0.6), P: V("OKpKhTrwN6S16IfQTHzZ", 1.04, 0.36, 0.58)},
 [("Le gardien du zoo", [(L, "Dans ma ville, quand ce gardien de zoo te pose une question… dis non.", 0.1)]),
  ("Petit rugissement ?", [(G, Q, 0.35), (F, "Oh, il est trop gentil ! Vas-y !", 0.3)]),
  ("Les cheveux", [(L, "Regarde les cheveux des gens.", 5.1), (L, "C'est lui.", 0.75), (L, "Et ça revient jamais en place.", 0.8)]),
  ("Les bottes", [(L, "Alors quand on entend ses bottes, on se cache.", 1.0)]),
  ("Hors champ", [(G, Q, 7.3)]),
  ("La photo de classe", [(LD, "Moi, j'avais tenu onze ans.", 4.4), (LD, "Et demain, c'est la photo de classe.", 0.5)]),
  ("Dans l'armoire", [(G, Q, 3.7), (LP, "Non. Non non non.", 0.8)]),
  ("Un tout petit", [(LP, "…Bon. Un tout petit.", 3.0)]),
  ("C'est tout ?", [(LP, "C'est tout ?", 4.5)]),
  ("La belle photo", [(L, "On n'a jamais eu une aussi belle photo.", 6.0)]),
  ("La coiffure", [(P, "C'est quoi, cette coiffure ?", 1.7), (G, Q, 0.45)])], 1.0, False)
p = "histoires/recits/humour-lionceau.json"
r = json.load(open(p))
r["cloture"], r["queue"], r["acceleration"] = "", 1.75, 1.06
r["scenes"][6]["repliques"][0]["gain"] = -6
json.dump(r, open(p, "w"), ensure_ascii=False, indent=2)

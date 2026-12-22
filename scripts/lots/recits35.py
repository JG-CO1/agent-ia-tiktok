"""Récits du lot 35 (A laverie, B règle n°20 « ça va », C le pigeon) → histoires/recits/*.json. Relancer après toute retouche du texte."""
import json
BASE = {"contenu_ia": True, "fabrication": "locale", "duree_min": 0, "decalage_mots": -0.13, "format": "blocs", "sous_titres_y": 1344, "rendu": "cinema", "voix_multi": True}
def recit(id_, monde, titre, pub, phrases, twist, jaunes, rouges, voix, scenes, acc, abo, pron=None):
    sc = [{"titre": t, "texte": " ".join(q[1] for q in rep), "repliques": [{"qui": q[0], "texte": q[1], "pause_avant": q[2]} for q in rep]} for t, rep in scenes]
    r = {**BASE, "mise_en_scene": monde, "episode": id_, "id": id_, "titre": titre.upper(), "publication": {"titre": titre, **pub},
         "premieres_phrases": phrases, "twist": twist, "cloture": sc[-1]["repliques"][-1]["texte"], "queue": 1.5, "mots_jaunes": jaunes, "mots_rouges": rouges,
         "voix_persos": voix, "appel_abonne": abo, "acceleration": acc, **({"prononciation": pron} if pron else {}), "scenes": sc}
    json.dump(r, open(f"histoires/recits/{id_}.json", "w"), ensure_ascii=False, indent=2)
    print(id_, sum(len(s["texte"].split()) for s in sc), "mots", len(sc), "scènes")
V = lambda i, v, st, sy, **k: {"voice_id": i, "vitesse": v, "stabilite": st, "style": sy, **k}

Z, P = "zoe", "papi"
recit("laverie-treize", "laverie", "Mon papi a enchaîné une machine à laver… et elle tourne depuis trois ans",
 {"bio": ["Mon papi a enchaîné une machine à laver, et elle tourne depuis trois ans sans s'arrêter.", "Hier soir j'ai chopé la clé, j'ai ouvert… et j'ai compris pourquoi il lui parlait tous les soirs."],
  "question": "Et toi, c'est quoi l'objet que t'as jamais pu jeter ?", "rappel": "Règle n°21 de la ville demain sur la chaîne.",
  "hashtags": ["#Shorts", "#Storytime", "#Papi", "#Mamie", "#Laverie", "#Emotion"]},
 [{"texte": "Mon papi a enchaîné une machine à laver.", "gardee": True}, {"texte": "J'ai ouvert la machine interdite. Elle tournait depuis trois ans."}, {"texte": "T'as déjà vu une machine à laver avec un cadenas ?"}, {"texte": "Si tu touches à la machine treize, mon papi pleure."}, {"texte": "Frère, mon papi parle à une machine à laver."}],
 "Papi tient la laverie du quartier : douze machines normales, et la TREIZE, enchaînée, qui tourne depuis trois ans et à qui il raconte sa journée. Zoé (13 ans, narratrice) vole la clé et ouvre : un raz-de-marée de mousse et de gouttes, puis le silence. C'est mamie qui l'avait lancée le matin où elle est partie : le dernier bouton qu'elle a touché ; il n'a jamais pu l'arrêter. Au fond du tambour : un PULL ROUGE tricoté pour Zoé, « beaucoup trop grand », avec son prénom. « T'inquiète. Elle va grandir. » Zoé l'enfile trempé : il lui va pile. La treize n'a plus de chaîne, mais papi lui raconte toujours sa journée, et Zoé aussi. Grand-parents, pas de mère.",
 ["papi", "machine", "treize", "pull", "mamie", "rouge", "pile", "grandir"], ["enchaîné", "cadenas", "personne", "flipper", "partie", "arrêter"],
 {Z: V("FvmvwvObRqIHojkEGh5N", 1.08, 0.4, 0.45), P: V("t2969wgUwHbBoVCZNHRU", 1.0, 0.42, 0.4)},
 [("La chaîne", [(Z, "Mon papi a enchaîné une machine à laver. Et elle tourne depuis trois ans. J'te jure.", 0.1)]),
  ("La treize", [(Z, "Il tient la laverie du quartier. Y'a douze machines normales. Et y'a la treize.", 0.35)]),
  ("Pas sur elle", [(Z, "La treize, personne la touche. Une fois, un client a posé son panier dessus. Papi a juste dit :", 0.35), (P, "Pas sur elle.", 0.3)]),
  ("Quelqu'un", [(Z, "Sur « elle ». Genre… c'est quelqu'un, quoi.", 0.4)]),
  ("Le soir", [(Z, "Et le soir, quand y'a plus personne, il s'assoit devant, et il lui raconte sa journée. Franchement, ça m'faisait flipper.", 0.4)]),
  ("La clé", [(Z, "Hier, j'en pouvais plus. J'ai chopé la clé dans sa veste. Clic. Et j'ai tiré.", 0.4)]),
  ("La vague", [(Z, "Frère… tout est sorti d'un coup.", 0.9)]),
  ("Le silence", [(Z, "Papi est arrivé en courant. Il m'a même pas engueulée. Il regardait la machine. Y'avait plus un bruit.", 0.7)]),
  ("Le bouton", [(P, "C'est ta mamie qui l'a lancée. Le matin où elle est partie. C'est le dernier bouton qu'elle a touché. J'ai jamais pu l'arrêter.", 0.6)]),
  ("Le truc rouge", [(Z, "J'me suis sentie trop bête. J'voulais tout refermer. Et là, au fond, j'ai vu un truc rouge.", 0.7)]),
  ("Le pull", [(Z, "Un pull. Avec mon prénom dessus. Trois ans d'machine, et même pas un trou.", 0.4)]),
  ("Trop grand", [(P, "Elle l'avait tricoté beaucoup trop grand. J'lui disais : mais il est immense ! Et elle rigolait. T'inquiète. Elle va grandir.", 0.5)]),
  ("Pile", [(Z, "J'l'ai enfilé, tout trempé. Il me va pile.", 0.6)]),
  ("Sans chaîne", [(Z, "La treize, elle a plus d'chaîne, maintenant. Papi y lave ses chemises. Mais le soir… il lui raconte toujours sa journée. Et moi aussi.", 0.7)]),
  ("La question", [(Z, "Et toi, c'est quoi l'objet que t'as jamais pu jeter ?", 0.5)])], 1.13, False)

N, S = "narrateur", "sami"
recit("regle-cava", "cava", "Dans ma ville, il est interdit de dire « ça va » si c'est faux… Règle n°20",
 {"bio": ["Dans ma ville, si tu dis « ça va » alors que c'est faux, tu te fissures pour de vrai.", "Mon grand frère, lui, n'a jamais une fissure… et un jour, j'ai tiré sur son gant."],
  "question": "Et toi, ça va ? Pour de vrai ?", "rappel": "Règle n°21 demain : abonne-toi pour devenir habitant de la ville.",
  "hashtags": ["#Shorts", "#Regle20", "#InThisTown", "#Storytime", "#GrandFrere", "#CaVa"]},
 [{"texte": "J'ai dit « ça va ». Et ma joue s'est fissurée.", "gardee": True}, {"texte": "Ici, si tu mens en disant « ça va », tu te casses."}, {"texte": "T'as déjà vu quelqu'un s'casser comme une assiette ?"}, {"texte": "Mon prof de maths tient avec des agrafes. J'te jure."}, {"texte": "Frère, y'a de la lumière qui sort de ma joue."}],
 "Règle n°20 : on ne dit pas « ça va » si c'est faux, sinon on se FISSURE comme de la porcelaine. La boulangère a l'oreille au scotch, le prof de maths tient avec des agrafes. Seul Sami, le grand frère de Noé (12 ans, narrateur), n'a aucune fissure : « Ça va, frérot. T'inquiète. » Mais il garde toujours ses GANTS. Noé tire dessus : dessous, du scotch et des morceaux. « Depuis qu'papa est plus là. Fallait bien qu'y'en ait un qui dise que ça va. » Noé dit la vérité et sa joue se referme ; Sami aussi, et toute la coque explose en mille morceaux : dessous, il est entier, et il pleure. Noé porte les gants, trop grands : « Mais ça va. » Et sa joue ne dit rien. Pas de mère.",
 ["Sami", "frère", "frérot", "vérité", "refermée", "Entier", "gants", "gant"], ["fissurée", "craques", "scotch", "agrafes", "cassé", "morceaux", "pété", "fissure"],
 {N: V("xclXfpLYbMIBNgiHTm8S", 1.06, 0.42, 0.42), S: V("5Qfm4RqcAer0xoyWtoHC", 1.02, 0.38, 0.5)},
 [("La joue", [(N, "J'ai dit « ça va ». Et ma joue s'est fissurée.", 0.1)]),
  ("Règle n°20", [(N, "C'est la règle n°20, dans ma ville. Tu dis pas « ça va » si c'est pas vrai. Sinon, tu craques. Genre, en vrai.", 0.4)]),
  ("Scotch et agrafes", [(N, "La boulangère, elle a l'oreille au scotch. Mon prof de maths, il tient avec des agrafes. Franchement, personne va bien, ici.", 0.35)]),
  ("Sami", [(N, "Sauf mon grand frère, Sami. Lui, pas une fissure.", 0.4), (S, "Ça va, frérot. T'inquiète.", 0.25), (N, "Il dit ça tous les jours. J'le trouvais trop fort.", 0.3)]),
  ("Les gants", [(N, "Par contre, il garde ses gants. Tout l'temps. Même en plein été. Même pour manger. Il me dit qu'c'est un style.", 0.4)]),
  ("Le scotch", [(N, "Mardi, pour rigoler, j'ai tiré sur un gant. Et dessous… y'avait du scotch. Que du scotch, et des morceaux.", 0.5)]),
  ("Depuis quand", [(N, "Sa main, son bras, son cou. Il était cassé de partout. Depuis quand ?", 0.6), (S, "Depuis qu'papa est plus là. Fallait bien qu'y'en ait un qui dise que ça va.", 0.6)]),
  ("La vérité", [(N, "J'savais pas quoi faire. Alors j'ai dit la vérité. Moi, ça va pas, Sami. Il me manque trop. Et ma joue… elle s'est refermée.", 0.6)]),
  ("Moi non plus", [(N, "Il m'a regardé. Il tremblait.", 0.5), (S, "Moi non plus, frérot. Ça va pas du tout.", 0.6)]),
  ("Mille morceaux", [(N, "Et là, tout a pété. Mille morceaux, dans toute la cuisine. Et dessous, y'avait mon frère. Entier. Qui pleurait.", 0.5)]),
  ("Trop grands", [(N, "Ses gants, c'est moi qui les ai, maintenant. Ils sont trois fois trop grands. Mais ça va. Et ma joue, elle a rien dit.", 0.7)]),
  ("Et toi", [(N, "Abonne-toi, et t'es d'la ville. Demain, règle n°21. Et toi, ça va ? Pour de vrai ?", 0.5)])], 1.11, True,
 {"n°20": "numéro-vingt", "n°21": "numéro-vingt-et-un"})

E, I, B, C, D = "enzo", "ines", "boulangere", "patron", "vendeur"
recit("humour-pigeon", "pigeon", "Dans ma ville, tout le monde a un pigeon sur la tête… sauf moi 🐦😂",
 {"bio": ["Dans ma ville, tout le monde a un pigeon sur la tête, et c'est lui qui décide de tout.", "Moi, j'en ai pas. Alors j'en ai acheté un, trois cents balles… et il a fait « coin »."],
  "question": "Et toi, frérot, c'est quoi ta pire arnaque ?", "rappel": "",
  "hashtags": ["#Shorts", "#Humour", "#Pigeon", "#Arnaque", "#Frerot", "#Drole"]},
 [{"texte": "Wesh… pourquoi vous avez tous un pigeon sur la tête ?!", "gardee": True}, {"texte": "Frérot, ton pigeon, il me regarde mal."}, {"texte": "J'me suis fait larguer par un pigeon. J'te jure."}, {"texte": "J'suis le seul d'la ville sans pigeon. C'est chaud."}, {"texte": "La boulangère, elle demande à son pigeon avant d'me servir."}],
 "Tout le monde a un pigeon sur la tête depuis la naissance, et c'est le pigeon qui décide de TOUT. Enzo (héros masculin) n'a que des cheveux. La boulangère demande à son pigeon : « Il dit qu't'as une tête à biscottes. » Le patron : « Ton pigeon, il a quel diplôme ? » Inès : « Jean-Claude, il te sent pas. » Enzo achète un « pigeon d'luxe, première main, jamais posé » à trois cents balles : il devient quelqu'un… et l'oiseau fait COIN. C'est un canard ; panique, tous les pigeons s'envolent dans une explosion de plumes. « Trois cents balles pour un canard… donc le pigeon, c'est moi. » Dernière image : Enzo perché sur la tête d'un géant : « Rou. » Aucun humour d'autorité, aucune moquerie d'un groupe.",
 ["pigeon", "TOUT", "Inès", "canard", "CANARD", "coin", "luxe"], ["non", "chaud", "Trois", "cents", "balles", "arnaque"],
 {E: V("R89ZQJowZAEgiPNyC3dQ", 1.12, 0.32, 0.62), I: V("txtf1EDouKke753vN8SL", 1.12, 0.35, 0.6), B: V("t8BrjWUT5Z23DLLBzbuY", 1.12, 0.35, 0.6), C: V("fEtpdogpDkBrq53KdupV", 1.12, 0.38, 0.55), D: V("OKpKhTrwN6S16IfQTHzZ", 1.12, 0.35, 0.6)},
 [("Le pigeon", [(E, "Wesh… pourquoi vous avez tous un pigeon sur la tête ?!", 0.05), (I, "Bah… pourquoi toi, t'en as PAS ?", 0.35)]),
  ("Que des cheveux", [(E, "Dans ma ville, tout le monde a un pigeon sur la tête. Et c'est lui qui décide de TOUT. Moi, j'ai rien. J'ai juste des ch'veux.", 0.3)]),
  ("La baguette", [(E, "Une baguette, s'te plaît !", 0.3), (B, "Attends, j'lui demande… Ah. Il dit non.", 0.2), (E, "Comment ça, il dit NON ?!", 0.35), (B, "Il dit qu't'as une tête à biscottes.", 0.25)]),
  ("Le diplôme", [(C, "Ton CV, il est lourd, frérot. Par contre, ton pigeon… il a quel diplôme ?", 0.45), (E, "J'ai pas d'pigeon.", 0.3), (C, "Ouh là. C'est chaud, ça.", 0.4)]),
  ("Jean-Claude", [(E, "Et avec Inès, on était bien. Tous les trois.", 0.4), (I, "T'es trop mignon. Mais Jean-Claude, il te sent pas.", 0.3), (E, "C'est QUI, Jean-Claude ?!", 0.3)]),
  ("Première main", [(E, "J'en pouvais plus, le sang. J'suis allé voir un mec, derrière le marché.", 0.6), (D, "Frérot. Pigeon d'luxe. Première main. Jamais posé. Trois cents balles.", 0.3), (E, "Trois CENTS ?! … Vas-y, donne.", 0.25)]),
  ("Quelqu'un", [(E, "Et là, j'te jure, j'étais quelqu'un. Les gens m'disaient bonjour. Inès m'a souri.", 0.4), (E, "Pourquoi il fait coin ?", 1.1)]),
  ("Le canard", [(I, "Gros… c'est un canard.", 0.4), (E, "Un QUOI ?!", 0.2), (I, "UN CANARD !", 0.2)]),
  ("Le pigeon, c'est moi", [(E, "Attends. Trois cents balles, pour un canard. Donc le pigeon… c'est moi.", 1.5)]),
  ("Rou", [(D, "Il est beau, hein ? Trois cents balles.", 0.7), (E, "Rou… rou.", 0.4)]),
  ("La question", [(E, "Et toi, frérot, c'est quoi ta pire arnaque ?", 0.5)])], 1.1, False)

"""Longue de hit L3 : « Tout le monde s'appelle Bakoutoubo… sauf moi », version complète du Short humour-bakoutoubo-son (même narrateur, même chute :
il est le nouveau maire, Monsieur Bakoutoubo Premier). Fiction, humour. La voix dit « Bakoutoubo » elle-même (pas de son de tendance dans une longue).
Indices posés puis payés : la banderole « on t'attendait » (1 → 6), le carnet et le tour d'épaules (1 → 4 → 6), le vouvoiement du coach (2 → 6),
Kevin (2 → 6), le tapis rouge et la fanfare dans le buisson (4 → 6), son vrai prénom jamais entendu (1 → 5 → 6).   python3 scripts/lots/recit_longue_bakoutoubo.py"""
import json
from pathlib import Path

M, H, P, CO, CA, V, BK, MM, MA, DO, HO, GP, PI, X, FO = "moi", "heros", "prof", "coach", "caissiere", "vendeur", "bakou", "mere", "maire", "docteure", "hotesse", "gps", "pilote", "choeur", "foot"
S = [
 ("Ouverture", [
  (M, "Trois cents personnes viennent de se lever. L'hôtesse a appelé un seul prénom.", .1),
  (X, "BAKOUTOUBO !", .3),
  (H, "STOP ! JE M'APPELLE PAS BAKOUTOUBO !", .4),
  (M, "Et là, tout l'aéroport se retourne. Et ils me sourient. Tous. Parce que dans cette ville, tout le monde s'appelle Bakoutoubo. Tout le monde. Sauf moi. Et c'est pas un hasard.", .6)]),
 ("Chapitre 1 : L'appel", [
  (M, "Ça commence un lundi. Je viens d'arriver dans une ville normale. Des maisons normales. Des arbres normaux. Juste une banderole, à l'entrée : bienvenue, on t'attendait. "
      "Je me dis : c'est gentil. J'aurais dû me méfier. Premier jour d'école, le prof fait l'appel.", 4.4),
  (P, "Bakoutoubo ?", .5), (X, "PRÉSENT !", .5),
  (M, "Vingt-sept élèves. Une seule réponse. Même le hamster lève la patte. Je me dis : coïncidence.", .7),
  (P, "Et toi, au fond ? Comment tu t'appelles ?", .5), (H, "Moi, c'est…", .4),
  (M, "La cloche sonne. Retiens bien ce moment. Parce que mon vrai prénom, dans cette histoire, personne va jamais me laisser le dire.", .8),
  (M, "À la récré, une fille s'assoit à côté de moi. Deux couettes, un carnet, un grand sourire.", .5),
  (BK, "Salut ! Moi, c'est Bakoutoubo. Mais mes amis m'appellent Bakoutoubo.", .4),
  (M, "Elle me regarde de la tête aux pieds, et elle écrit un truc dans son carnet. Je demande ce que c'est.", .5),
  (BK, "Rien. T'as de belles épaules.", .4),
  (M, "Bizarre. L'après-midi, c'est contrôle de maths. Vingt-sept copies. Vingt-sept fois le même prénom en haut. Alors le prof les rend au hasard. J'ai eu dix-neuf. J'avais rendu "
      "une feuille blanche. Et quand il dit : Bakoutoubo, au tableau… ils y vont tous. Vingt-sept craies. Une seule addition. Et elle est fausse.", .7)]),
 ("Chapitre 2 : Une semaine normale", [
  (M, "Bon. Je vais me défouler au club de sport.", 1.4),
  (CO, "Bakoutoubo, cinquante pompes !", .4), (X, "OUI COACH !", .5),
  (M, "Même l'haltère s'appelle Bakoutoubo. C'est gravé dessus. Le coach s'approche de moi. Il se penche. Et il murmure :", .6),
  (CO, "Vous, gardez vos forces.", .4),
  (M, "Vous ? Il vouvoie personne d'autre. Même pas l'haltère. Le lendemain, au supermarché, je veux juste payer mes pâtes.", .6),
  (CA, "Votre carte fidélité, Bakoutoubo ?", .4), (H, "Je ne suis pas Bakoutoubo !", .4), (CA, "D'accord Bakoutoubo, ça fera douze euros.", .4),
  (M, "Sur le ticket : merci Bakoutoubo. Et derrière moi, une dame a perdu son fils. La caissière prend le micro.", .7),
  (CA, "Le petit Bakoutoubo est attendu à l'accueil.", .4),
  (M, "Quatre-vingts enfants. En douze secondes. Ça fait une montagne. La dame a pris celui du dessus. Elle avait l'air contente. Lui aussi.", .7),
  (M, "Mercredi, y'a match. Bakoutoubo contre Bakoutoubo. Je plains le commentateur.", .6),
  (FO, "Bakoutoubo passe à Bakoutoubo ! Bakoutoubo déborde ! Il élimine Bakoutoubo ! Il est seul face à Bakoutoubo ! Et c'est le but ! But de Bakoutoubo !", .4),
  (M, "Les deux équipes ont fêté. Les deux équipes ont pleuré. Le gardien a eu les deux médailles.", .7),
  (M, "Et le samedi, au cinéma, je tente un faux prénom.", .6),
  (H, "Un billet pour Kevin.", .4), (V, "Séance pour Bakoutoubo, salle quatre !", .4), (H, "Comment vous savez ?!", .4),
  (M, "Le film ? Bakoutoubo, le retour. À la fin, y'a le générique. Il dure quarante minutes. Personne est parti. Ils cherchaient leur prénom. Et ils l'ont tous trouvé.", .5)]),
 ("Chapitre 3 : C'est dans le ton", [
  (M, "Au bout d'une semaine, y'a une question qui m'empêche de dormir : comment ils font ? Alors la fille au carnet m'invite chez elle. Dans le salon, y'a son père, sa mère, son "
      "frère, sa mamie et le poisson rouge. Et d'un coup, sa mère crie :", 1.4),
  (MM, "Bakoutoubo, va dire à Bakoutoubo que Bakoutoubo a mangé le goûter de Bakoutoubo !", .4),
  (M, "Et là, y'en a un seul qui se lève. Le bon. C'est le frère. Il va s'excuser. Auprès du poisson.", .7),
  (H, "Mais comment vous savez de qui vous parlez ?!", .5),
  (BK, "Ben, c'est dans le ton. Écoute. Bakoutoubo, c'est papa. Bakoutoubo, c'est mamie. Et Bakoutoubo, c'est : passe-moi le sel.", .4),
  (M, "J'ai rien entendu. C'était trois fois pareil. Mais je veux bien faire. Alors je me concentre. Je respire. Et je demande le sel.", .6),
  (H, "Bakoutoubo ?", .5),
  (M, "Plus personne parle. La mamie devient toute rouge. Apparemment, je viens de la demander en mariage. Elle a dit oui.", 1.0),
  (M, "Après ça, j'ai compris tout le système. Le facteur donne tout le courrier à la première maison, et la ville se débrouille. Dans les téléphones, y'a quatre mille contacts, et un "
      "seul prénom. Tous les magasins s'appellent chez Bakoutoubo. Même la boutique de prénoms pour bébés. Y'a qu'une page. Et tous les vendredis, c'est l'anniversaire de "
      "Bakoutoubo. Le gâteau a son propre escalier.", .8),
  (M, "Et sur la place, y'a un arbre. Avec un cœur gravé dessus. Bakoutoubo aime Bakoutoubo. Un seul arbre. Un seul cœur. Et ça marche pour tout le monde. Franchement… c'est presque beau.", .7)]),
 ("Chapitre 4 : L'enquête", [
  (M, "Mais moi, il me faut des réponses. Je fonce à la mairie.", 1.4),
  (H, "Monsieur le maire, pourquoi tout le monde porte le même prénom ?", .4), (MA, "Excellente question, Bakoutoubo.", .5),
  (M, "Sur sa plaque : maire Bakoutoubo, fils de Bakoutoubo, petit-fils de Bakoutoubo. Sauf que son bureau est bizarre. Y'a des cartons partout. Il a déjà décroché ses cadres. Et sur "
      "le grand fauteuil, y'a une étiquette : belles épaules, taille M.", .7),
  (H, "Vous partez ?", .4), (MA, "Moi ? Non, non, non. Enfin si. Vous l'aimez, ce fauteuil ?", .4),
  (M, "J'ai mal à la tête. Direction l'hôpital.", .7),
  (DO, "Alors Bakoutoubo, qu'est-ce qui ne va pas ?", .4), (H, "Je m'appelle pas comme ça !", .3), (DO, "Pardon. Bakoutoubo suivant !", .4),
  (M, "Toute la salle d'attente se lève. Même le squelette. Et dans le couloir, un monsieur me tourne autour avec un mètre ruban. Il me mesure la tête. Je lui demande pourquoi. Il me "
      "répond : pour rien. Et il part en courant. En criant un chiffre.", .7),
  (M, "Dehors, c'est pire. On m'applaudit quand je traverse la rue. Un tapis rouge me suit. Je m'arrête, il s'arrête. Je recule, il recule. Et derrière un buisson, y'a une fanfare. Je le "
      "sais, parce qu'un buisson, normalement, ça a pas de trombone.", .7),
  (M, "Je vais voir la fille au carnet. Cette fois, elle sourit plus.", .6),
  (BK, "Je peux pas te le dire. J'ai promis à Bakoutoubo.", .4), (H, "LEQUEL ?!", .3), (BK, "Ben… tous.", .6)]),
 ("Chapitre 5 : La fuite", [
  (M, "Cette nuit-là, je fais ma valise. Je saute dans un taxi. Le GPS s'allume.", 1.4),
  (GP, "Au rond-point, prenez la direction de Bakoutoubo.", .4),
  (M, "Je descends. En marche. Je continue à pied. Sur les panneaux : Bakoutoubo, Bakoutoubo-Plage, Bakoutoubo-les-Bains. Et j'arrive à l'aéroport. Sur le tableau, y'a quarante vols. Et "
      "quarante fois la même destination.", .6),
  (H, "Un billet pour n'importe où. Loin. Vite.", .5), (HO, "À quel nom ?", .4), (H, "Mon vrai nom ! Je m'appelle…", .4),
  (M, "Un avion décolle. On entend rien. Elle hoche la tête. Et elle écrit : Bakoutoubo.", 1.2),
  (HO, "Dernier appel pour Bakoutoubo !", .5), (X, "BAKOUTOUBO !", .5),
  (M, "Trois cents personnes. D'un coup. Et moi, je craque.", .6),
  (H, "STOP ! JE M'APPELLE PAS BAKOUTOUBO ! Vous pouvez pas tous vous appeler pareil ! Le hamster ! L'haltère ! LE SQUELETTE ! C'est qui, le squelette ?!", .5),
  (M, "Plus un bruit. Trois cents sourires. Et puis quelqu'un applaudit. Tout doucement. C'est la fille au carnet. Elle a les larmes aux yeux.", 1.0),
  (BK, "Il l'a dit. Devant tout le monde.", .5),
  (M, "Je comprends rien. Je cours dans l'avion. Je m'assois. J'attache ma ceinture. Je souffle. Ça y est, c'est fini. Sauf que l'avion est vide. Complètement vide. Et le pilote se retourne.", .7),
  (PI, "Vous êtes le seul à ne pas vous appeler Bakoutoubo… parce que vous êtes le nouveau maire : Monsieur Bakoutoubo Premier.", .7)]),
 ("Chapitre 6 : Bakoutoubo Premier", [
  (M, "L'avion a jamais décollé. Il a fait le tour de la piste, et il m'a ramené. Dehors, y'avait toute la ville. La fanfare était sortie du buisson. Et la fille au carnet m'a enfin tout "
      "expliqué.", 1.6),
  (BK, "À chaque fois qu'on vote, c'est Bakoutoubo qui gagne. Avec quatre mille voix ! Et on sait jamais lequel. La dernière fois, ils sont venus à quatre mille dans le bureau.", .5),
  (M, "Il leur fallait quelqu'un d'autre. Quelqu'un capable de crier, devant tout le monde, qu'il s'appelle pas Bakoutoubo. La banderole, c'était pour moi. Le coach qui me vouvoie, le tapis "
      "rouge, le fauteuil à ma taille : c'était pour moi. Depuis le premier jour. Ils m'attendaient.", .6),
  (M, "Sauf qu'y a une tradition. Le jour où tu deviens maire, la ville te fait un cadeau. Le plus beau qu'elle ait. Le seul, en fait. Elle te donne son prénom.", .7),
  (MA, "Félicitations… Bakoutoubo.", .7),
  (M, "J'ai regardé leurs têtes. Quatre mille personnes qui sourient. Et je me suis dit que personne, nulle part, m'avait jamais attendu comme ça. Alors j'ai dit : présent.", 1.2),
  (M, "Et j'ai pris ma première décision. À partir de demain, chacun choisit son prénom. Celui qu'il veut. En toute liberté. Ils ont applaudi toute la nuit. Et le lendemain matin, à l'école, "
      "le prof a ouvert un cahier tout neuf. Très ému. Et il a fait l'appel.", 1.0),
  (P, "Kevin ?", .8), (X, "PRÉSENT !", .6),
  (M, "Vingt-sept Kevin. Quatre mille dans toute la ville. Même le hamster.", 1.0),
  (M, "Et là, la porte s'ouvre. C'est un nouveau. Il arrive d'une ville normale. Il me demande pourquoi tout le monde s'appelle pareil. Je l'ai regardé de la tête aux pieds. Et j'ai ouvert un "
      "carnet.", 1.0),
  (H, "T'as de belles épaules, toi.", .6),
  (M, "Et toi, tu aurais tenu combien de temps dans cette ville ?", 1.2)]),
]
v = lambda i, **k: {"voice_id": i, **k}
r = {
 "mise_en_scene": "longuebakoutoubo", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-bakoutoubo", "id": "longue-bakoutoubo", "format": "longue",
 "titre": "Dans cette ville, tout le monde s'appelle Bakoutoubo… sauf moi 😂 l'histoire complète",
 "carton_titre": ["BAKOUTOUBO", "l'histoire complète"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
 "duree_min": 0, "queue": 10.0, "decalage_mots": -0.13, "voix_multi": True, "short_origine": "humour-bakoutoubo-son",
 "premieres_phrases": ["Trois cents personnes viennent de se lever. Pour un seul prénom.", "Même le squelette s'appelle Bakoutoubo.", "J'ai demandé le sel. Je suis fiancé avec une mamie.",
  "Vingt-sept élèves. Un seul prénom. Et un hamster.", "Un tapis rouge me suit depuis mardi."],
 "voix_persos": {
  "moi": v("3Tp5mYhT9wrfnry9pzvV", vitesse=1.05, stabilite=.45, style=.35), "heros": v("3Tp5mYhT9wrfnry9pzvV", vitesse=1.05, stabilite=.22, style=.75),
  "bakou": v("FvmvwvObRqIHojkEGh5N", vitesse=1.05, stabilite=.4, style=.5), "mere": v("McVZB9hVxVSk3Equu8EH", stabilite=.35, style=.6),
  "caissiere": v("glDtoWIoIgk38YbycCwG", stabilite=.6, style=.3), "docteure": v("t8BrjWUT5Z23DLLBzbuY", stabilite=.7, style=.2), "hotesse": v("WeAAwKYcS06VmXw086yZ", stabilite=.7, style=.3),
  "prof": v("OKpKhTrwN6S16IfQTHzZ", stabilite=.7, style=.2, hauteur=.95), "pilote": v("OKpKhTrwN6S16IfQTHzZ", stabilite=.75, style=.3, hauteur=.92),
  "coach": v("jsScnYkNNda9Q1NES5nn", vitesse=1.05, stabilite=.3, style=.7, hauteur=.9), "foot": v("jsScnYkNNda9Q1NES5nn", vitesse=1.15, stabilite=.2, style=.9),
  "maire": v("fEtpdogpDkBrq53KdupV", stabilite=.7, style=.3), "vendeur": v("R89ZQJowZAEgiPNyC3dQ", stabilite=.4, style=.5), "gps": v("txtf1EDouKke753vN8SL", stabilite=.9, style=0),
  "choeur": v("jsScnYkNNda9Q1NES5nn", vitesse=1.05, stabilite=.3, style=.7),
 },
 "mots_jaunes": ["Bakoutoubo", "Bakoutoubo-Plage", "Bakoutoubo-les-Bains", "BAKOUTOUBO", "Kevin", "PRÉSENT", "Premier", "prénom"], "mots_rouges": ["STOP", "LEQUEL", "SQUELETTE", "jamais"],
 "scenes": [{"titre": t, "texte": " ".join(x[1] for x in rep), "repliques": [{"qui": q, "texte": x, "pause_avant": p} for q, x, p in rep]} for t, rep in S],
}
Path("histoires/recits/longue-bakoutoubo.json").write_text(json.dumps(r, ensure_ascii=False, indent=1) + "\n", encoding="utf8")
tot = sum(len(s["texte"]) for s in r["scenes"]); pauses = sum(x[2] for _, rep in S for x in rep)
print("signes", tot, [len(s["texte"]) for s in r["scenes"]], "| titre", len(r["titre"]), "| durée estimée", round(tot / 16.6 + pauses + r["queue"]), "s | crédits", round(tot * .44), "| répliques", sum(len(rep) for _, rep in S))

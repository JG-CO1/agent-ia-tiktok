"""« Niveau 99 », le film (docs/NIVEAU-99-FILM.md, Gabriel, 25 décembre 2026) → histoires/recits/longue-niveau99.json.
Script MOT POUR MOT. Les niveaux sont écrits en chiffres (le sous-titre montre le nombre qui brille au-dessus des têtes), la voix les dit en lettres.
Scènes du moteur : 0 = ouverture avant le carton « NIVEAU 99 » ; 1 à 4 = les quatre chapitres. `ninod` = Nino qui parle dans la scène (bouche ouverte), `nino` = il raconte.
Lancer depuis la racine : python3 scripts/serie/recit_niveau99_film.py ; contrôle du texte : python3 scripts/serie/fidelite.py"""
import json, re

N, D, E, G, V, B, Q, S, K = "nino", "ninod", "elio", "n99", "voisine", "bako", "g40", "g60", "enfant"
LEO = {"voice_id": "jsScnYkNNda9Q1NES5nn", "vitesse": 1.04, "stabilite": 0.34, "style": 0.6, "hauteur": 1.08}  # la même voix que le Short n°1
KENZY = {"voice_id": "xclXfpLYbMIBNgiHTm8S", "vitesse": 0.95, "stabilite": 0.45, "style": 0.5}
VOIX = {
    N: LEO, D: LEO,
    E: {"voice_id": "OKpKhTrwN6S16IfQTHzZ", "vitesse": 1.0, "stabilite": 0.4, "style": 0.55},
    G: {**KENZY, "hauteur": 0.84},  # immense
    "n99z": KENZY,  # revenu à zéro : sa vraie voix, celle d'un garçon de vingt ans
    V: {"voice_id": "t8BrjWUT5Z23DLLBzbuY", "vitesse": 0.97, "stabilite": 0.5, "style": 0.4},
    B: {"voice_id": "fEtpdogpDkBrq53KdupV", "vitesse": 1.0, "stabilite": 0.36, "style": 0.6, "hauteur": 0.92},
    Q: {"voice_id": "5Qfm4RqcAer0xoyWtoHC", "vitesse": 0.95, "stabilite": 0.4, "style": 0.5, "hauteur": 0.9},
    S: {"voice_id": "WeAAwKYcS06VmXw086yZ", "vitesse": 0.96, "stabilite": 0.5, "style": 0.4},
    K: {"voice_id": "txtf1EDouKke753vN8SL", "vitesse": 1.0, "stabilite": 0.4, "style": 0.6, "hauteur": 1.2},
    "elioe": {"voice_id": "FvmvwvObRqIHojkEGh5N", "vitesse": 0.95, "stabilite": 0.4, "style": 0.55, "hauteur": 1.12},
}
SCENES = [
 ("Niveau 0", [
  (N, "Mon frère, il était niveau 61. Le plus fort du quartier. Hier soir, un mec a sonné chez nous. Au-dessus de sa tête, y'avait écrit : 99.", 0.1),
  (N, "Ça a duré quatre secondes.", 0.5), (N, "Et moi, j'suis niveau zéro.", 0.6)]),
 ("La ville où on donne ses souvenirs", [
  (N, "Dans ma ville, tout le monde a un chiffre au-dessus de la tête. C'est ton niveau. Pour monter, tu vas à la Borne, sur la place. Tu poses ta main, et tu donnes un souvenir. Un vrai. Il sort de ta main, comme une bille de lumière.", 3.4),
  (N, "Plus un.", 0.5),
  (N, "Des vrais souvenirs, t'en as 100. Et le dernier, il est doré. C'est lui qui te tient debout. On y touche pas. Et si quelqu'un te donne un des siens, tu descends. Alors ici, personne donne rien à personne.", 0.6),
  (N, "Le boulanger, il est niveau 30. Il porte son four sur le dos. Mais il sait plus pourquoi il aimait le pain.", 0.6),
  (N, "Ma voisine, niveau 44. Elle soulève une voiture d'une main. Tous les matins, son fils lui dit bonjour. Et tous les matins, elle lui demande comment il s'appelle.", 0.5),
  (N, "Plus t'es fort, plus t'es vide.", 0.7),
  (N, "Alors retiens bien tout ce que j'vais te raconter. Abonne-toi, t'es ma sauvegarde. Parce qu'à la fin, moi, j'vais oublier.", 0.5),
  (N, "J'ai onze ans, et j'ai jamais rien donné. J'y arrive pas. À l'école, ils m'appellent Zéro. Mon frère, lui, il m'appelait Minus. Mais c'était pas pareil. Tous les soirs, il me tendait son poing.", 0.8),
  (E, "T'es prêt, Minus ?", 0.5), (D, "Né prêt.", 0.45),
  (N, "Un soir, il m'a montré sa bille dorée. J'lui ai demandé c'qu'y avait dedans. Il a dit :", 0.9),
  (E, "Ce qui me rend fort. Et quand tu te bats, regarde pas ce que le mec a gagné. Regarde ce qu'il a perdu.", 0.4),
  (N, "Hier soir. On mangeait des pâtes.", 1.1), (N, "Toc. Toc. Toc.", 0.5),
  (N, "Toutes les lumières de la rue se sont éteintes. Et pour la première fois de ma vie, j'ai vu mon frère avoir peur.", 0.6),
  (E, "Minus. Sous la table. Et tu sors pas.", 0.5),
  (N, "Un long manteau gris. Et autour du cou, une écharpe rouge. Une écharpe d'enfant. Trop petite pour lui.", 0.9),
  (G, "La tienne, elle brille plus que les autres.", 0.9), (E, "Tu l'auras pas.", 0.6),
  (N, "Une seconde. Mon frère frappe.", 0.7), (N, "Deux. Le mec a pas bougé.", 0.4), (N, "Trois. La bille dorée sort d'Elio, toute seule.", 0.4), (N, "Quatre. Il referme sa main dessus.", 0.5),
  (N, "Mon frère est pas tombé. Il a pas crié. Son chiffre a clignoté. Et il s'est éteint. Debout. En regardant sous la table.", 0.7),
  (N, "Et là, le mec s'est baissé. Il m'a vu. Il a tendu sa main vers moi. J'ai fermé les yeux.", 2.1), (N, "Rien.", 0.9), (N, "J'ai rouvert. Sa main tremblait. Et il pleurait.", 0.6),
  (G, "C'est quoi, ça ?", 0.8),
  (N, "Il a touché sa joue. Il savait pas ce que c'était. Et il est parti.", 0.7), (N, "Il a tué mon frère en quatre secondes. Et moi, il a pas pu me toucher.", 0.9),
  (N, "Le lendemain, toute la rue était là. Que des gens forts. J'ai demandé : qui vient avec moi ?", 1.1), (N, "Ils ont regardé leurs pieds.", 0.7),
  (V, "Il vit dans la tour. Y'a trois gardiens. 20. 40. 60. Oublie, petit.", 0.6),
  (N, "Oublier. C'est marrant, comme conseil. Ici, c'est comme ça qu'on devient fort.", 0.7),
  (N, "Alors j'suis allé à la Borne. J'ai posé ma main. Une bille est sortie. Et juste avant qu'elle parte, j'ai vu ce qu'y avait dedans.", 0.8),
  (N, "Un jour de pluie. J'attends devant l'école. Quelqu'un arrive en courant, trempé. Il me tend son poing. Et il m'appelle comme ça pour la toute première fois.", 0.8),
  (D, "Non ! Pas celui-là !", 0.4), (N, "Plus un.", 0.9),
  (N, "J'ai serré le poing, et le mur a craqué. C'était trop bien. Et c'est ça qui m'a fait peur.", 0.7),
  (N, "J'suis rentré, j'ai pris sa photo, et j'ai voulu redire notre phrase.", 0.9), (N, "T'es prêt…", 0.7), (N, "T'es prêt…", 0.8), (N, "Il m'appelait comment ?", 1.0)]),
 ("Le gardien qui n'avait plus peur", [
  (N, "Pour battre un niveau 20, j'ai donné la voix de ma mère.", 1.6),
  (N, "En trois jours, j'suis monté à 9. J'ai donné mon premier vélo. L'odeur de chez ma grand-mère. La voix de maman, quand elle m'endort. À chaque fois, j'me disais : celui-là, j'en ai pas besoin.", 0.6),
  (N, "C'est comme ça que ça commence.", 0.6),
  (N, "La tour, elle touche les nuages. Premier étage. Bako, niveau 20. Il a jamais perdu.", 0.9),
  (B, "9 ? Ils m'envoient un 9 ?", 0.6),
  (N, "Il a tapé. J'ai volé contre le mur. J'me suis relevé. Il a retapé. Et là, dans ma tête, j'ai entendu mon frère.", 0.7), (E, "Regarde ce qu'il a perdu.", 0.5),
  (N, "Il avait des bosses partout. Il se cognait dans tout, et il s'en fichait. Et j'ai compris. Il avait donné sa première chute. Le mec, il savait plus qu'on pouvait tomber. Alors j'ai couru jusqu'au bord. Là où le sol est fissuré.", 0.7),
  (D, "Vas-y ! Tape plus fort !", 0.4),
  (N, "Il a tapé. Le sol s'est ouvert sous lui. Et dans ses yeux, j'ai vu qu'il comprenait pas.", 0.6), (N, "J'aurais pu le laisser.", 0.8), (N, "J'lui ai attrapé la main.", 0.8),
  (B, "Pourquoi tu fais ça ?", 1.0), (D, "J'sais pas. J'crois que quelqu'un m'a appris.", 0.8),
  (N, "Il s'est assis. Il a regardé ses mains. Elles tremblaient. Pour la première fois depuis des années, il avait eu peur.", 0.9),
  (B, "Tu sais, le 99, il est arrivé ici comme toi. Tout petit. Il voulait venger quelqu'un.", 0.8), (D, "Qui ?", 0.6), (B, "Son petit frère.", 0.9)]),
 ("Niveau 97", [
  (N, "Ce matin, une femme a pleuré en me voyant.", 1.8), (N, "Il paraît que c'est ma mère.", 0.8),
  (N, "J'suis niveau 41. J'compte plus ce que j'donne. J'pose la main, et ça sort. Plus un. Plus un. Plus un.", 0.9),
  (N, "Deuxième étage. Niveau 40. Il frappe tout ce qui bouge. Lui, il a donné les visages. Tous. Alors j'ai décroché un miroir, et j'l'ai mis devant lui. Il s'est arrêté. Il a demandé au mec dans le miroir :", 0.8),
  (Q, "T'es qui, toi ?", 0.6), (N, "Il attend encore la réponse.", 0.9),
  (N, "Troisième étage. Niveau 60. Elle m'a mis par terre trois fois. Autour du cou, elle a un téléphone. Il sonne. Il sonne tout le temps. Et elle décroche jamais.", 0.8),
  (D, "C'est qui ?", 0.6), (S, "Quelqu'un qui se trompe de numéro.", 0.6), (N, "Alors j'ai décroché.", 0.7), (K, "Maman ? Tu rentres quand ?", 0.8),
  (N, "Elle a pas reconnu la voix. Mais elle est tombée à genoux. Sa tête avait oublié. Pas le reste.", 1.1),
  (N, "J'avais gagné. J'allais monter. Et elle m'a demandé :", 0.9), (S, "Et toi, petit ? Il s'appelle comment, celui que tu venges ?", 0.5),
  (N, "Sur ma photo, y'a deux personnes. Y'a moi. Et y'a un grand.", 3.1),
  (N, "Niveau 97. Il me restait trois billes, et j'savais même plus pourquoi j'étais là. J'ai poussé la dernière porte.", 1.1),
  (N, "Le manteau gris. L'écharpe rouge. Il s'est levé. Il s'est approché. J'ai serré les poings. Et lui… il m'a tendu le sien.", 0.9), (G, "T'es prêt, Minus ?", 1.0)]),
 ("La bille dorée", [
  (N, "Et ma bouche, elle a répondu toute seule.", 1.3), (D, "Né prêt.", 0.7),
  (N, "Il a ouvert sa main. Dedans, y'avait une bille dorée. Elle brillait comme si elle respirait.", 0.9),
  (G, "Depuis que j'l'ai prise, j'entends cette phrase. Tous les soirs. Et j'vois un petit, en jaune. J'sais pas qui c'est. Mais j'ai peur qu'il lui arrive un truc.", 0.7),
  (N, "C'était moi.", 0.9), (N, "Le dernier souvenir de mon frère, celui qui le tenait debout… c'était moi. C'est pour ça que l'autre avait pas pu me toucher.", 0.6),
  (N, "J'avais 97 niveaux dans les bras. Un seul coup, et c'était fini. Mais si je frappe, la bille casse. Et mon frère, y'en a plus nulle part.", 0.9),
  (N, "Alors j'ai regardé ce qu'il avait perdu.", 0.9), (D, "L'écharpe. Elle est à qui ?", 0.7), (G, "J'sais plus.", 1.1),
  (N, "Il avait fait tout ça pour son petit frère. Et il savait même plus son prénom.", 0.8), (N, "C'était pas un monstre. C'était moi, dans dix ans.", 0.7),
  (N, "Alors j'ai ouvert ma main. Et j'lui ai donné une de mes billes. Moi, j'suis monté à 98. Et lui, il est descendu à 98. Pour la première fois, on était pareils.", 0.9),
  (N, "Derrière moi, la porte s'est ouverte. Bako. Le 40. La 60, avec son téléphone. Le boulanger. Ma voisine. Toute la rue. Et chacun a donné une bille.", 1.0),
  (N, "90. 60. 30. 10. Et à chaque bille, il devenait plus petit.", 0.6),
  (N, "À zéro, y'avait plus qu'un mec fatigué, avec une écharpe d'enfant. Il l'a serrée contre lui. Et il a dit un prénom.", 0.9), ("n99z", "Lou.", 1.1),
  (N, "Et il a pleuré. Mais cette fois, il savait pourquoi.", 1.2),
  (N, "Il m'a rendu la bille dorée. J'ai regardé dedans.", 1.2), (N, "J'ai une heure, peut-être deux. J'suis dans un petit lit. Et y'a un enfant qui me regarde, avec des yeux énormes. Il tend son poing, tout doucement, contre ma main.", 1.0),
  ("elioe", "T'es prêt, Minus ?", 0.9),
  (N, "Mon frère, il était pas fort parce qu'il avait tout donné. Il était fort parce qu'il avait gardé ça.", 1.4),
  (N, "Il reviendra pas. J'ai beau être né prêt… ça, j'étais pas prêt.", 1.2),
  (N, "Depuis, dans ma rue, on se rend nos souvenirs. Un par un. Ma voisine, ce matin, elle a appelé son fils par son prénom.", 1.1),
  (N, "Et moi, tous les soirs, j'tends mon poing dans le vide. Et toi, tu sais ce qu'il faut répondre.", 0.8),
  (N, "Sauf que cette nuit, la Borne s'est allumée toute seule. Y'avait personne devant. Et elle a affiché un chiffre qui existe pas.", 4.4)]),
]
NOMBRES = {"99": "quatre-vingt-dix-neuf", "98": "quatre-vingt-dix-huit", "97": "quatre-vingt-dix-sept", "61": "soixante-et-un", "44": "quarante-quatre", "41": "quarante-et-un", "100": "cent", "90": "quatre-vingt-dix", "60": "soixante", "40": "quarante", "30": "trente", "20": "vingt", "10": "dix", "9": "neuf"}

def dit(t):
    t = re.sub(r"\d+", lambda m: NOMBRES[m[0]], t)
    t = t.replace("Minus", "Minusse").replace("Plus un", "Plusse un").replace("brille plus que", "brille plusse que").replace("plus fort !", "plusse fort !")
    return t[0].upper() + t[1:]

def replique(q, t, p):
    r = {"qui": q, "texte": t}
    if dit(t) != t: r["dit"] = dit(t)
    return {**r, "pause_avant": p}

recit = {
    "mise_en_scene": "niveau99", "rendu": "cinema", "sous_titres": "mots", "episode": "longue-niveau99", "id": "longue-niveau99", "format": "longue",
    "titre": "Il a tué mon frère en 4 secondes… il est NIVEAU 99 (le film complet)", "carton_titre": ["NIVEAU 99"], "cloture": "", "contenu_ia": True, "fabrication": "locale",
    "duree_min": 480, "queue": 6.0, "decalage_mots": -0.13, "acceleration": 1.0, "voix_multi": True,
    "serie": {"nom": "Niveau 99", "publication": "NE PAS PUBLIER : Gabriel regarde le film d'abord"},
    "bio": ["Dans ma ville, pour devenir fort, tu donnes tes souvenirs. Mon frère était niveau 61. Celui qui a sonné chez nous était niveau 99. Moi, j'suis niveau 0, et j'vais monter jusqu'à lui. Le problème, c'est qu'à chaque niveau, j'oublie un bout de mon frère."],
    "question": "Et toi, tu donnerais quel souvenir pour gagner un niveau ?", "rappel": "Abonne-toi, t'es ma sauvegarde.",
    "hashtags": ["#Roblox", "#Niveau99", "#InThisTown", "#FilmComplet", "#Histoire"],
    "voix_persos": VOIX, "mots_jaunes": ["99", "98", "97", "61", "souvenir", "souvenirs", "Borne", "doré", "dorée", "sauvegarde", "Minus", "poing", "perdu", "Lou"], "mots_rouges": [],
    "scenes": [{"titre": t, "texte": " ".join(x[1] for x in R), "repliques": [replique(*x) for x in R]} for t, R in SCENES],
}
json.dump(recit, open("histoires/recits/longue-niveau99.json", "w"), ensure_ascii=False, indent=2)
dits = [r.get("dit", r["texte"]) for s in recit["scenes"] for r in s["repliques"]]
print(len(dits), "répliques,", sum(len(x.split()) for x in dits), "mots,", sum(map(len, dits)), "caractères")

"""Écrit video/histoire/blocs/conte/niveau99/histoire.ts : passages (lieu à l'image) et repères nommés (gestes) du film et du Short n°1, trouvés dans le texte des récits.
Chaque entrée = (nom, [lieu,] scène, « premiers mots de la phrase »[, n-ième occurrence]). Relancer après tout changement de récit."""
import json, os

def charge(i): return [" ".join(q["texte"] for q in s["repliques"]).split() for s in json.load(open(f"histoires/recits/{i}.json"))["scenes"]]
def trouve(S, sc, phrase, n=1):
    w, p = S[sc], phrase.split()
    for i in range(len(w) - len(p) + 1):
        if w[i:i + len(p)] == p:
            n -= 1
            if n == 0: return i
    raise SystemExit(f"introuvable, scène {sc} : {phrase}")

FILM = [  # passage, lieu, scène, début
 ("ouverture", "maison", 0, "Mon frère, il"), ("ville", "rue", 1, "Dans ma ville,"), ("regle", "borne", 1, "Pour monter, tu"), ("cent", "borne", 1, "Des vrais souvenirs,"),
 ("boulanger", "rue", 1, "Le boulanger, il"), ("voisine", "rue", 1, "Ma voisine, niveau"), ("vide", "rue", 1, "Plus t'es fort,"), ("zero", "rue", 1, "J'ai onze ans,"),
 ("poing", "maison", 1, "Tous les soirs,"), ("doree", "maison", 1, "Un soir, il"), ("pates", "maison", 1, "Hier soir. On"), ("manteau", "maison", 1, "Un long manteau"),
 ("quatre", "maison", 1, "Une seconde. Mon"), ("pleure", "maison", 1, "Et là, le"), ("lendemain", "rue", 1, "Le lendemain, toute"), ("premier", "borne", 1, "Alors j'suis allé"),
 ("pluie", "borne", 1, "Un jour de"), ("non", "borne", 1, "Non ! Pas"), ("mur", "borne", 1, "J'ai serré le"), ("photo", "maison", 1, "J'suis rentré, j'ai"),
 ("neuf", "borne", 2, "Pour battre un"), ("tour", "bako", 2, "La tour, elle"), ("coups", "bako", 2, "Il a tapé."), ("compris", "bako", 2, "Il avait des"), ("chute", "bako", 2, "Il a tapé. Le"), ("peur", "bako", 2, "Il s'est assis."),
 ("mere", "maison", 3, "Ce matin, une"), ("encore", "borne", 3, "J'suis niveau 41."), ("quarante", "etages", 3, "Deuxième étage. Niveau"), ("soixante", "etages", 3, "Troisième étage. Niveau"), ("qui", "etages", 3, "J'avais gagné. J'allais"),
 ("grand", "etages", 3, "Sur ma photo,"), ("porte", "sommet", 3, "Niveau 97. Il"),
 ("reponse", "sommet", 4, "Et ma bouche,"), ("bille", "sommet", 4, "Il a ouvert"), ("frapper", "sommet", 4, "J'avais 97 niveaux"), ("donner", "sommet", 4, "Alors j'ai ouvert"), ("tous", "sommet", 4, "Derrière moi, la"),
 ("lou", "sommet", 4, "À zéro, y'avait"), ("lit", "sommet", 4, "Il m'a rendu"), ("paspret", "sommet", 4, "Mon frère, il"), ("depuis", "rue", 4, "Depuis, dans ma"), ("reponds", "rue", 4, "Et moi, tous"), ("centun", "borne", 4, "Sauf que cette"),
]
EP1 = [
 ("ouverture", "maison", 0, "Mon frère était"), ("regle", "borne", 1, "Dans ma ville,"), ("boulanger", "rue", 2, "Le boulanger, il"), ("vide", "rue", 3, "Moi, j'suis niveau"), ("poing", "maison", 4, "Mon frère, il"),
 ("pates", "maison", 5, "Hier soir."), ("manteau", "maison", 6, "Un manteau gris."), ("quatre", "maison", 7, "Une seconde :"), ("pleure", "maison", 8, "Et là, il"), ("premier", "borne", 9, "Alors j'suis allé"),
 ("pluie", "borne", 9, "Un jour de"), ("non", "borne", 9, "Plus un."), ("mur", "borne", 10, "J'ai serré le"), ("photo", "maison", 11, "J'suis rentré. J'ai"), ("toi", "maison", 12, "Toi, t'étais là."),
]
# repère, film (scène, mots[, occurrence]), Short 1 (idem ou None)
REP = [
 ("sonne", (0, "un mec a"), (0, "Celui qui a")), ("n99", (0, "99."), (0, "99.")), ("eclair", (0, "Ça a duré"), (0, "Ça a duré")), ("zero0", (0, "niveau zéro."), None),
 ("main", (1, "Tu poses ta"), (1, "tu donnes tes")), ("sort", (1, "Il sort de"), (1, "souvenirs.")), ("plus1", (1, "Plus un."), (1, "un niveau.")),
 ("cent100", (1, "100. Et"), None), ("dore", (1, "il est doré."), None), ("tedonne", (1, "te donne un"), None), ("descends", (1, "tu descends."), None),
 ("four", (1, "son four sur"), (2, "son four sur")), ("pain", (1, "le pain."), (2, "le pain.")),
 ("voiture", (1, "Elle soulève une"), None), ("bonjour", (1, "son fils lui"), None), ("prenom", (1, "elle lui demande"), None),
 ("videmot", (1, "plus t'es vide."), None), ("sauvegarde", (1, "ma sauvegarde."), None), ("oublier", (1, "j'vais oublier."), (3, "J'arrive pas à")), ("ecole", (1, "À l'école, ils"), None), ("minus", (1, "il m'appelait Minus."), None),
 ("tend", (1, "il me tendait"), (4, "il me tendait")), ("pret", (1, "T'es prêt, Minus"), (4, "T'es prêt, Minus")), ("ne", (1, "Né prêt."), (4, "Né prêt.")),
 ("montre", (1, "il m'a montré"), None), ("rendfort", (1, "Ce qui me"), None), ("aperdu", (1, "Regarde ce qu'il"), None),
 ("toc1", (1, "Toc. Toc. Toc."), (5, "Toc. Toc. Toc.")), ("toc2", (1, "Toc.", 2), (5, "Toc.", 2)), ("toc3", (1, "Toc.", 3), (5, "Toc.", 3)), ("eteint", (1, "Toutes les lumières"), None), ("avoirpeur", (1, "avoir peur."), None),
 ("souslatable", (1, "Minus. Sous la"), (5, "Minus. Sous la")), ("gris", (1, "manteau gris. Et"), (6, "manteau gris.")), ("echarpe", (1, "une écharpe rouge."), (6, "Une écharpe d'enfant,")), ("petite", (1, "Trop petite pour"), (6, "trop petite pour")), ("vu99", (1, "La tienne, elle"), (6, "99.")),
 ("tienne", (1, "La tienne, elle"), None), ("auraspas", (1, "Tu l'auras pas."), None),
 ("un", (1, "Une seconde. Mon"), (7, "Une seconde :")), ("frappe", (1, "frère frappe."), (7, "frère frappe.")), ("deux", (1, "Deux. Le"), (7, "Deux :")), ("bouge", (1, "pas bougé."), (7, "bouge pas.")), ("trois", (1, "Trois. La"), (7, "Trois :")), ("prend", (1, "sort d'Elio, toute"), (7, "prend son dernier")),
 ("quatre4", (1, "Quatre. Il"), (7, "Quatre :")), ("referme", (1, "Il referme sa"), (7, "mon frère s'éteint.")), ("clignote", (1, "Son chiffre a"), (7, "s'éteint.")), ("mort", (1, "s'est éteint."), (7, "s'éteint.")), ("debout", (1, "Debout."), (7, "Debout.")),
 ("baisse", (1, "s'est baissé."), (8, "Et là, il")), ("vu", (1, "Il m'a vu."), (8, "vu.")), ("tendmain", (1, "Il a tendu"), (8, "Il a tendu")), ("ferme", (1, "J'ai fermé les"), None), ("rouvert", (1, "J'ai rouvert."), None), ("larme", (1, "il pleurait."), (8, "à pleurer.")),
 ("cestquoi", (1, "C'est quoi, ça"), None), ("joue", (1, "Il a touché"), (8, "Il savait même")), ("part", (1, "Et il est parti."), (8, "Il est parti.")), ("toucher", (1, "me toucher."), None),
 ("quivient", (1, "qui vient avec"), None), ("pieds", (1, "Ils ont regardé"), None), ("g20", (1, "20."), None), ("g40", (1, "40."), None), ("g60", (1, "60."), None),
 ("pose", (1, "J'ai posé ma"), (9, "J'ai donné mon")), ("sortie", (1, "Une bille est"), (9, "premier souvenir.")), ("arrive", (1, "Quelqu'un arrive en"), (9, "mon frère qui")), ("poingpluie", (1, "Il me tend"), (9, "à l'école.")), ("premierefois", (1, "toute première fois."), None),
 ("plusun", (1, "Plus un.", 2), (9, "Plus un.")), ("serre", (1, "J'ai serré le"), (10, "J'ai serré le")), ("craque", (1, "a craqué. C'était"), (10, "a craqué.")), ("n1", (1, "a craqué. C'était"), (10, "Niveau un.")), ("faitpeur", (1, "m'a fait peur."), None),
 ("prisphoto", (1, "j'ai pris sa"), (11, "J'ai pris sa")), ("poingvide", (1, "redire notre phrase."), (11, "J'ai tendu mon")), ("pret1", (1, "T'es prêt… T'es"), (11, "T'es prêt… T'es")), ("pret2", (1, "T'es prêt… Il"), (11, "T'es prêt… Il")), ("comment", (1, "Il m'appelait comment"), (11, "Il m'appelait comment,")),
 ("appelle", (1, "m'appelle comme"), None), ("jours", (2, "En trois jours,"), None), ("neuf9", (2, "9."), None), ("velo", (2, "J'ai donné mon"), None), ("mamie", (2, "L'odeur de"), None), ("maman", (2, "La voix de"), None), ("endort", (2, "m'endort."), None), ("chaque", (2, "À chaque fois,"), None), ("besoin", (2, "besoin."), None), ("commence", (2, "C'est comme ça"), None),
 ("n41", (3, "41."), None), ("compteplus", (3, "J'compte plus"), None), ("pose41", (3, "J'pose la"), None), ("plus41a", (3, "Plus un."), None), ("plus41b", (3, "Plus un.", 2), None), ("plus41c", (3, "Plus un.", 3), None),
 ("allumee", (4, "allumée toute"), None), ("personne", (4, "Y'avait personne"), None), ("affiche", (4, "Et elle a"), None), ("existepas", (4, "existe pas."), None),
 ("la", None, (12, "Toi, t'étais là.")), ("ecris", None, (12, "Écris-le-moi.")), ("lefilm", None, (12, "Le film entier")), ("abonne", (1, "Abonne-toi, t'es ma"), (12, "Abonne-toi, t'es ma")),
 # rue :
 ("geants", (1, "au-dessus de"), None), ("tonniveau", (1, "C'est ton niveau."), None), ("saitplus", (1, "Mais il sait"), (2, "mais il sait")), ("aimait", (1, "aimait le pain."), (2, "aimait le pain.")), ("matins", (1, "Tous les matins,"), None), ("nom", (1, "s'appelle."), None),
 ("retiens", (1, "Alors retiens bien"), None), ("parceque", (1, "Parce qu'à la"), None), ("rien0", (1, "jamais rien donné."), None), ("arrivepas", (1, "J'y arrive pas."), (3, "J'arrive pas à")), ("frere", (1, "Mon frère, lui,"), None), ("paspareil", (1, "Mais c'était pas"), None),
 ("demande", (1, "J'ai demandé"), None), ("gardiens", (1, "Y'a trois gardiens."), None), ("oubliepetit", (1, "Oublie, petit."), None), ("marrant", (1, "C'est marrant,"), None), ("ici", (1, "Ici, c'est"), None),
 ("unparun", (4, "Un par un."), None), ("voisinefin", (4, "Ma voisine, ce"), None), ("appelle4", (4, "appelé son fils"), None), ("prenom4", (4, "prénom.", 3), None), ("tends4", (4, "j'tends mon poing"), None), ("ettoi", (4, "Et toi, tu"), None), ("repondre", (4, "répondre."), None),
 # bako :
 ("btouche", (2, "touche"), None), ("bpanneau", (2, "Premier"), None), ("bbako", (2, "Bako,"), None), ("bvingt", (2, "20."), None), ("bjamais", (2, "Il"), None), ("bneuf", (2, "9"), None),
 ("benvoient", (2, "Ils"), None), ("bfinenvoient", (2, "? Il"), None), ("bcoup1", (2, "tapé."), None), ("bvole", (2, "volé"), None), ("bmur", (2, "mur."), None), ("breleve", (2, "J'me"), None),
 ("bcoup2", (2, "retapé."), None), ("bdansmatete", (2, "Et"), None), ("bentendu", (2, "j'ai entendu"), None), ("bregarde", (2, "Regarde"), None), ("bperdu", (2, "perdu. Il"), None), ("bbosses", (2, "bosses"), None),
 ("bcognait", (2, "Il se"), None), ("bcogne", (2, "cognait"), None), ("btout", (2, "tout,"), None), ("bfichait", (2, "fichait."), None), ("bjaicompris", (2, "Et j'ai"), None), ("bcompris2", (2, "compris."), None),
 ("bdonne", (2, "donné sa"), None), ("bpremiere", (2, "première"), None), ("bchute1", (2, "chute."), None), ("bsavait", (2, "Le"), None), ("btomber", (2, "tomber."), None), ("balors", (2, "Alors"), None),
 ("bcouru", (2, "couru"), None), ("bbord", (2, "bord."), None), ("bfissure", (2, "Là"), None), ("bfissure2", (2, "fissuré."), None), ("bvasy", (2, "Vas-y"), None), ("btapeplus", (2, "Tape"), None),
 ("bfort", (2, "fort"), None), ("btape", (2, "Il a", 4), None), ("btape2", (2, "tapé. Le"), None), ("bsol", (2, "Le sol"), None), ("bouvert", (2, "ouvert"), None), ("bdansses", (2, "Et dans"), None),
 ("byeux", (2, "yeux,"), None), ("bjaivu", (2, "j'ai vu"), None), ("bcomprenait", (2, "pas."), None), ("bjaurais", (2, "J'aurais"), None), ("blaisser", (2, "laisser."), None), ("bluiai", (2, "J'lui"), None),
 ("battrape", (2, "attrapé"), None), ("bmain", (2, "main."), None), ("bpourquoi", (2, "Pourquoi"), None), ("bfaisca", (2, "? J'sais"), None), ("bjsaispas", (2, "J'sais"), None), ("bquelquun", (2, "quelqu'un"), None),
 ("bappris", (2, "appris."), None), ("bassis", (2, "assis."), None), ("bsesmains", (2, "mains."), None), ("btremblaient", (2, "Elles"), None), ("btremblent", (2, "tremblaient."), None), ("bpremierefois", (2, "Pour la"), None),
 ("bpeur", (2, "peur."), None), ("btusais", (2, "Tu"), None), ("bcommetoi", (2, "comme toi."), None), ("btoi", (2, "toi."), None), ("btoutpetit", (2, "Tout"), None), ("bpetit", (2, "petit."), None),
 ("bvenger", (2, "venger"), None), ("bfinvenger", (2, "quelqu'un."), None), ("bqui", (2, "Qui"), None), ("bfinqui", (2, "? Son"), None), ("bsonpetit", (2, "Son"), None), ("bfrere", (2, "frère.", 2), None),
 # etages :
 ("e40", (3, "40."), None), ("efrappe", (3, "frappe tout"), None), ("ebouge", (3, "bouge."), None), ("elui", (3, "Lui, il"), None), ("evisages", (3, "visages."), None), ("etous", (3, "Tous."), None),
 ("ealors", (3, "Alors j'ai décroché un"), None), ("edecroche", (3, "décroché un"), None), ("emiroir", (3, "miroir,"), None), ("emis", (3, "mis devant"), None), ("edevant", (3, "devant lui."), None),
 ("earrete", (3, "Il s'est arrêté."), None), ("earrete2", (3, "arrêté."), None), ("edemande", (3, "Il a demandé"), None), ("emiroir2", (3, "miroir :"), None), ("etesqui", (3, "T'es qui,"), None),
 ("efintoi", (3, "? Il attend"), None), ("eattend", (3, "Il attend"), None), ("ereponse", (3, "réponse."), None), ("e60", (3, "60."), None), ("epar", (3, "Elle m'a mis"), None),
 ("eterre", (3, "terre"), None), ("etrois", (3, "trois fois."), None), ("eautour", (3, "Autour du"), None), ("etel", (3, "téléphone."), None), ("esonne", (3, "Il sonne."), None),
 ("esonne2", (3, "Il sonne tout"), None), ("etemps", (3, "temps."), None), ("ejamais0", (3, "Et elle décroche"), None), ("ejamais", (3, "jamais. C'est"), None), ("ecqui", (3, "C'est qui ?"), None),
 ("efincqui", (3, "? Quelqu'un"), None), ("equelquun", (3, "Quelqu'un qui"), None), ("enumero", (3, "numéro."), None), ("efinnumero", (3, "numéro."), None),
 ("ealors2", (3, "Alors j'ai décroché."), None), ("edecroche2", (3, "décroché. Maman"), None), ("emaman", (3, "Maman ?"), None), ("equand", (3, "quand ?"), None), ("efinquand", (3, "? Elle"), None),
 ("eelle", (3, "Elle a pas"), None), ("evoix", (3, "voix. Mais"), None), ("emais", (3, "Mais elle est"), None), ("etombee", (3, "tombée"), None), ("egenoux", (3, "genoux."), None),
 ("etete", (3, "Sa tête"), None), ("eoublie", (3, "oublié. Pas"), None), ("epasle", (3, "Pas le reste."), None), ("ereste", (3, "reste. J'avais"), None), ("egagne", (3, "gagné. J'allais"), None),
 ("emonter", (3, "J'allais monter."), None), ("eet", (3, "Et elle m'a demandé"), None), ("eettoi", (3, "Et toi, petit"), None), ("epetit", (3, "petit ?"), None),
 ("esappelle", (3, "Il s'appelle comment,"), None), ("ecelui", (3, "celui que tu"), None), ("evenges", (3, "venges ?"), None), ("esilence", (3, "? Sur"), None), ("ephoto", (3, "photo, y'a"), None),
 ("ydeux", (3, "deux personnes."), None), ("ymoi", (3, "Y'a moi."), None), ("ygrand", (3, "Et y'a un"), None), ("egrand", (3, "grand. Niveau"), None),
 # sommet :
 ("s97", (3, "Niveau 97."), None), ("strois", (3, "trois billes,"), None), ("spourquoi", (3, "pourquoi j'étais"), None), ("spousse", (3, "J'ai poussé la"), None), ("sporte", (3, "porte."), None), ("smanteau", (3, "Le manteau gris."), None), ("srouge", (3, "L'écharpe rouge."), None), ("sleve", (3, "Il s'est levé."), None), ("sapproche", (3, "Il s'est approché."), None), ("sserre", (3, "J'ai serré les"), None), ("setlui", (3, "Et lui…"), None), ("stendu", (3, "tendu le sien."), None), ("spret", (3, "T'es prêt, Minus"), None),
 ("srepondu", (4, "répondu toute"), None), ("sne", (4, "Né prêt."), None), ("souvre", (4, "Il a ouvert"), None), ("smain", (4, "main. Dedans,"), None), ("sdedans", (4, "Dedans, y'avait"), None), ("sbrillait", (4, "Elle brillait"), None), ("sdepuis", (4, "Depuis que"), None), ("ssoirs", (4, "Tous les soirs."), None), ("sjvois", (4, "Et j'vois"), None), ("sjaune", (4, "jaune. J'sais"), None), ("speur", (4, "Mais j'ai peur"), None), ("struc", (4, "truc."), None), ("scetait", (4, "C'était moi. Le"), None), ("sdernier", (4, "Le dernier souvenir"), None), ("sceluiqui", (4, "celui qui le"), None), ("scetaitmoi", (4, "c'était moi. C'est"), None), ("sautre", (4, "l'autre avait"), None), ("stoucher", (4, "toucher."), None), ("savais", (4, "J'avais 97 niveaux"), None), ("scoup", (4, "Un seul coup,"), None), ("sfini", (4, "fini."), None), ("smaissi", (4, "Mais si je"), None), ("scasse", (4, "casse."), None), ("sfrere", (4, "Et mon frère,"), None), ("spart", (4, "part. Alors"), None), ("sregarde", (4, "Alors j'ai regardé"), None), ("sperdu", (4, "perdu. L'écharpe."), None), ("sechq", (4, "L'écharpe. Elle"), None), ("sfinqui", (4, "? J'sais"), None), ("ssais", (4, "J'sais plus."), None), ("sfinsais", (4, "plus. Il"), None), ("sfait", (4, "Il avait fait"), None), ("ssavait", (4, "Et il savait"), None), ("sprenom", (4, "prénom. C'était"), None), ("smonstre", (4, "C'était pas un"), None), ("sdixans", (4, "C'était moi, dans"), None), ("sjouvre", (4, "Alors j'ai ouvert"), None), ("smamain", (4, "main. Et"), None), ("sdonne", (4, "donné une de"), None), ("smoi", (4, "Moi, j'suis"), None), ("smonte", (4, "monté à"), None), ("s98a", (4, "98. Et"), None), ("sdescendu", (4, "descendu à"), None), ("s98b", (4, "98. Pour"), None), ("spremiere", (4, "Pour la première"), None), ("spareils", (4, "pareils."), None), ("sderriere", (4, "Derrière moi, la"), None), ("souverte", (4, "ouverte. Bako."), None), ("sbako", (4, "Bako. Le"), None), ("s40", (4, "Le 40. La"), None), ("s60", (4, "La 60, avec"), None), ("sboulanger", (4, "Le boulanger. Ma"), None), ("svoisine", (4, "Ma voisine. Toute"), None), ("srue", (4, "Toute la rue."), None), ("schacun", (4, "Et chacun a"), None), ("sune", (4, "une bille. 90."), None), ("n90", (4, "90. 60."), None), ("n60", (4, "60. 30."), None), ("n30", (4, "30. 10."), None), ("n10", (4, "10. Et"), None), ("schaque", (4, "Et à chaque"), None), ("spetit", (4, "petit. À"), None), ("szero", (4, "À zéro, y'avait"), None), ("szero0", (4, "zéro, y'avait"), None), ("sfatigue", (4, "fatigué, avec"), None), ("sserree", (4, "Il l'a serrée"), None), ("sdit", (4, "Et il a dit"), None), ("slou", (4, "Lou."), None), ("spleure", (4, "Et il a pleuré."), None), ("scette", (4, "Mais cette fois,"), None), ("ssavait2", (4, "savait pourquoi."), None), ("srendu", (4, "Il m'a rendu"), None), ("sbille2", (4, "bille dorée. J'ai"), None), ("sdedans2", (4, "J'ai regardé dedans."), None), ("sheure", (4, "J'ai une heure,"), None), ("slit", (4, "J'suis dans un"), None), ("senfant", (4, "Et y'a un"), None), ("syeux", (4, "yeux énormes."), None), ("stend", (4, "Il tend son"), None), ("scontre", (4, "contre ma main."), None), ("spret2", (4, "T'es prêt, Minus"), None), ("sfinpret2", (4, "? Mon frère,"), None), ("smonfrere", (4, "Mon frère, il"), None), ("sdonne2", (4, "donné. Il"), None), ("sgarde", (4, "Il était fort"), None), ("sgarde2", (4, "gardé ça."), None), ("sreviendra", (4, "Il reviendra pas."), None), ("sbeau", (4, "J'ai beau être"), None), ("sca", (4, "ça, j'étais"), None), ("spaspret", (4, "prêt. Depuis,"), None),
]
F, S = charge("longue-niveau99"), charge("niveau99-ep1")
def bloc(nom, T, A):
    l = [f'  ["{n}", "{li}", {sc}, {trouve(A, sc, ph)}], // « {ph}… »' for n, li, sc, ph in T]
    for a, b in zip(T, T[1:]):
        assert (a[2], trouve(A, a[2], a[3])) < (b[2], trouve(A, b[2], b[3])), (a, b)
    assert trouve(A, 0, T[0][3]) == 0
    return f"export const {nom} = [\n" + "\n".join(l) + "\n] as const satisfies Temps;\n"
def rep(i, A): return "\n".join(f'  {n}: [{x[0]}, {trouve(A, *x)}],' for n, *c in REP if (x := c[i]))
os.makedirs("video/histoire/blocs/conte/niveau99", exist_ok=True)
open("video/histoire/blocs/conte/niveau99/histoire.ts", "w").write(f'''/**
 * NIVEAU 99 — LE TEMPS des vidéos (film et Short n°1). PUR. FICHIER ÉCRIT PAR `python3 scripts/serie/temps_niveau99.py` : ne pas le modifier à la main.
 * [passage, lieu, scène, mot] dans l'ordre du récit. Les mêmes noms désignent les mêmes gestes dans les deux vidéos.
 * REPERES : instants nommés [scène, mot] ; un geste s'écrit UNE fois, sur ces noms, et joue juste dans le film comme dans le Short (`r(d, "frappe")` dans temps.ts).
 */
import type {{ Temps }} from "../atelier/longue";

{bloc("TEMPS_FILM", FILM, F)}
{bloc("TEMPS_EP1", EP1, S)}
export const REPERES_FILM = {{
{rep(0, F)}
}} as const satisfies Record<string, readonly [number, number]>;
export const REPERES_EP1 = {{
{rep(1, S)}
}} as const satisfies Record<string, readonly [number, number]>;
export type Passage = (typeof TEMPS_FILM)[number][0] | (typeof TEMPS_EP1)[number][0];
export type Repere = keyof typeof REPERES_FILM | keyof typeof REPERES_EP1;
''')
print("film", len(FILM), "passages ;", "Short 1", len(EP1), "passages ;", len(REP), "repères")

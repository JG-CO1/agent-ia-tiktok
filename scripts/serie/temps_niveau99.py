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
 ("la", None, (12, "Toi, t'étais là.")), ("ecris", None, (12, "Écris-le-moi.")), ("lefilm", None, (12, "Le film entier")), ("abonne", (1, "Abonne-toi, t'es ma"), (12, "Abonne-toi, t'es ma")),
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

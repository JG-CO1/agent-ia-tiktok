"""Le Dernier Prénom, épisode 5 « Chez Minuit » : les combats contre les ombres (outils : coups.py, moteur : duel.py). Les adversaires n'ont pas de corps : ce sont des mannequins invisibles, l'image y dessine une ombre.
   BASE_CMU=<captures> python3 scripts/mouvement/combats_vitre.py course|seule|bond [--planche fichier.jpg]"""
from coups import *
Q = json.load(open(ICI + "paroles-vitre.json"))["reperes"]; duel.ECH.update(iris=.98); quoi = sys.argv[1]; z = lambda x: x - T0
COUP_ = [("poingD", "face", "14_02", 15.06, .26), ("piedD", "cotes", "135_07", .99, .34), ("poingG", "cotes", "14_01", 24.21, .24), ("poingD", "menton", "17_10", 18.06, .26), ("piedG", "cotes", "135_07", 3.68, .36), ("poingD", "ventre", "13_17", 18.53, .28), ("poingD", "face", "14_03", 12.02, .26)]
def enchaine(A, T_, X_, V_, choix, nom):
    """il surgit devant chaque ombre, déjà dans le geste ; V_ : vers où il frappe"""
    cs = []
    for i, (T, x, v, q) in enumerate(zip(T_, X_, V_, choix)):
        s = 1 if v == E else -1; K = Combattant(f"o{i}", (x + .9 * s, 0), v + np.pi, FIN); K.joue("14_02", [(0, 15.9), (2, 16.6)], vers=v + np.pi, ancre=(0, "bassin", (x + .9 * s, 0))); m, ou, cl, tc, av = COUP_[q]
        TELES.append([nom, round(T - av - .14, 4), round(T - av - .02, 4)]); A.joue(cl, [(T - av - .03, tc - av - .03), (T, tc), (T + .1, tc + .1)], vers=v, ancre=(T, "bassin", (x, 0)), coupe=True); coup(T, A, K, m, ou, cl, [(T - av, tc - av), (T, tc), (T + .45, tc + .45)], dir=v, force=1.9 + .1 * i, fondu=.1); cs.append(K)
    return cs
if quoi == "course":   # tout droit, de x = 16 à x = -2, une ombre tous les deux mètres
    T0 = Q["course"] - .3; FIN = Q["stop"] + .3 - T0; B = [z(x) for x in Q["briser"]]; X0 = [13.2, 11.0, 8.9, 6.6, 4.6, 2.6, .2, -1.9]; M = Combattant("mael", (17.0, 0), O, FIN); M.joue("105_26", [(0, 3.0), (B[0] - .5, 3.0 + 1.6 * B[0])], vers=O, ancre=(0, "bassin", (17.0, 0)))
    cs = [M, *enchaine(M, B, X0, [O] * 8, [0, 1, 2, 3, 4, 5, 6, 1], "mael")]; LIEU = (0, 0, -2.6)
if quoi == "seule":   # Iris, au milieu de la marée : un, deux, trois, puis le grand
    T0 = Q["stop"] - .3; FIN = Q["tour"] + .3 - T0; I3 = [z(x) for x in Q["coupsI"]]; q = z(Q["quatre"]); M = Combattant("iris", (0, 0), E, FIN); M.joue("14_01", [(0, 19.8), (I3[0], 20.6)], vers=E, ancre=(0, "bassin", (0, 0)))
    cs = [M, *enchaine(M, [*I3, q], [.4, -.6, .5, 0], [E, O, E, E], [1, 2, 3, 4], "iris")]; M.joue("14_02", [(q + .6, 15.9), (FIN, 16.6)], vers=E, fondu=.35); LIEU = (-4.2, 0, -2.6)
if quoi == "bond":   # dos à la vitre, il protège sa sœur
    T0 = Q["bond"] - .3; FIN = Q["submerge"] + .5 - T0; B = [z(x) for x in Q["bris2"]]; M = Combattant("mael", (0, 0), 0, FIN); M.joue("14_01", [(0, 20.6), (B[0], 21.4)], vers=E, ancre=(0, "bassin", (0, 0)))
    cs = [M, *enchaine(M, B, [.3, -.4, .3, -.3, .2], [E, O, E, O, E], [0, 2, 4, 3, 1], "mael")]; LIEU = (-12.5, 0, -4.3)
cuit(cs, LIEU, f"vitre-{quoi}", (), .1, FIN, {})

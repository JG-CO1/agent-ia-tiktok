"""Le Dernier Prénom, épisode 4 « Plus grande » : les quatre combats (outils communs : coups.py, moteur : duel.py).
   BASE_CMU=<captures> python3 scripts/mouvement/combats_grande.py sami|defile|ecrase|revanche [--planche fichier.jpg]
   T = seconde de l'épisode − T0. E : vers +x, O : vers −x."""
from coups import *
Q = json.load(open(ICI + "paroles-grande.json"))["reperes"]; duel.ECH.update(costaud=1.16, sami=.97, iris=.98, vert=.98, rose=1.1, jaune=.98); quoi = sys.argv[1]; z = lambda x: x - T0; pas = .1
POINGS = {"G": ("poingG", "14_01", 37.09), "D": ("poingD", "14_01", 37.41), "g": ("poingG", "14_01", 24.21), "d": ("poingD", "14_03", 12.02), "pied": ("piedD", "135_07", .99)}
def soul(c, T, h, a=.3, b=.25):
    """il saute : plus haut de h à l'instant T"""
    t = np.arange(c.N) * DT; k = lisse(1 - (T - t) / a) * (t <= T) + lisse(1 - (t - T) / b) * (t > T); c.H[:, 1] += h * k; c.pied[k > .03] = 0
if quoi == "sami":   # il attaque quatre fois ; Maël répond trois fois
    T0 = Q["passe"] - .3; FIN = Q["avale"] + .3 - T0; M = Combattant("mael", (-.60, 0), E, FIN); K = Combattant("sami", (.62, 0), O, FIN); A = [z(x) for x in Q["a1"]]; h1, h2, h3 = [z(x) for x in Q["k1"]]
    M.joue("14_01", [(0, 20.6), (FIN, 20.6 + FIN)], vers=E, ancre=(0, "bassin", (-.60, 0))); M.danse(A[0] - .5, h1 - .3, 2.8); K.joue("14_02", [(0, 15.8), (A[0] - .3, 15.8 + A[0] - .3)], vers=O, ancre=(0, "bassin", (.62, 0)))
    for T, k in zip(A, ("d", "g", "D", "pied")): rate(T, K, M, *POINGS[k], O, .26, .13, .12, d=(.05, .05, 0))
    for T, c_, g, b in zip(A, (28, -28, 26, 0), (2, 2, 4, 40), (.05, .04, .06, .42)): esquive(M, T, c_, g, b)
    K.joue("14_02", [(A[-1] + .2, 15.8), (h3, 15.8 + h3 - A[-1] - .2)], vers=O, fondu=.2, ancre=(h1, "bassin", (.62, 0)))
    u = coup(h1, M, K, "poingD", "ventre", "13_17", [(h1 - .28, 18.25), (h1, 18.53), (h1 + .12, 18.66)], dir=E, force=1.5, fondu=.14); K.recule(h1, (.14, 0), .08, .2); ventre(K, h1, u, 1.3); K.plie(h1, 40, .10, .06, .12, .16)
    u = coup(h2, M, K, "poingG", "face", "14_01", [(h2 - .22, 23.99), (h2, 24.21), (h2 + .08, 24.29)], dir=E, force=1.5, fondu=.12); K.recule(h2, (.12, 0), .08, .2); tete(K, h2, u, 1.2, v=.7)
    u = coup(h3, M, K, "poingD", "menton", "17_10", [(h3 - .28, 17.78), (h3, 18.06), (h3 + .3, 18.24), (h3 + .7, 18.6)], dir=E, force=2.6, fondu=.14); decolle(K, h3, h3 + .95, np.array([1., 0, -.1]), 4.4, 4.9, -.5)
    M.joue("14_02", [(h3 + .5, 15.9), (FIN, 15.9 + FIN - h3 - .5)], vers=E, fondu=.35); cs, LIEU = [M, K], (-13.2, 0, -2.4)
if quoi == "defile":   # quatre jours, quatre adversaires, un seul coup à chaque fois ; il arrive déjà dans le geste
    T0 = Q["defile"] - .3; FIN = Q["iris"] + .3 - T0; G_ = [z(x) for x in Q["g"]]; X0 = [0., 4.2, 8.4, 12.6]; noms = ["costaud", "vert", "rose", "jaune"]; M = Combattant("mael", (X0[0] - 2.4, 0), E, FIN); M.joue("14_02", [(0, 15.9), (1, 16.5)], vers=E, ancre=(0, "bassin", (X0[0] - 2.4, 0))); cs = [M]
    COUP_ = [("piedD", "cotes", "135_07", .99, .36, 5.0, 4.0), ("poingD", "menton", "17_10", 18.06, .28, 2.6, 5.6), ("poingD", "ventre", "13_17", 18.53, .30, 5.4, 3.0), ("piedG", "cotes", "135_07", 3.68, .40, 5.4, 4.0)]
    for i, (T, n, x) in enumerate(zip(G_, noms, X0)):
        K = Combattant(n, (x + .35, 0), O, FIN); K.joue("14_02", [(0, 15.9 + .3 * i), (T, 15.9 + .3 * i + min(T, 2.))], vers=O, ancre=(0, "bassin", (x + .35, 0))); m, ou, cl, tc, av, v, h = COUP_[i]
        TELES.append(["mael", round(T - av - .16, 4), round(T - av - .02, 4)]); M.joue(cl, [(T - av - .03, tc - av - .03), (T, tc), (T + .1, tc + .1)], vers=E, ancre=(T, "bassin", (x - .5, 0)), coupe=True)
        u = coup(T, M, K, m, ou, cl, [(T - av, tc - av), (T, tc), (T + .5, tc + .5)], dir=E, force=2.2 + .15 * i, fondu=.1); decolle(K, T, T + 1.3, np.array([1., 0, -.2 + .1 * i]), v, h, .4 - .8 * (i % 2)); cs.append(K)
        if i == 1: M.joue("105_26", [(T + .45, 3.0), (T + 1.5, 4.1)], vers=E, fondu=.35)
        else: M.joue("14_02", [(T + .5, 15.9), (T + 1.4, 16.8)], vers=E, fondu=.3)
    LIEU = (-16.6, 0, -2.4)
if quoi == "ecrase":   # Iris frappe ; il ne recule même pas ; son ombre ment, il ne la regarde plus ; il l'écrase
    T0 = Q["duel2"] - .3; FIN = Q["terre"] + .3 - T0; A = [z(x) for x in Q["a2"]]; c1, c2, c3 = [z(x) for x in Q["k2"]]; f = z(Q["feinte"]); M = Combattant("mael", (0, 0), E, FIN); S = Combattant("iris", (2.2, 0), O, FIN)
    M.joue("105_26", [(0, 3.0), (.01, 3.001), (c1 - .4, 3.15)], vers=E, ancre=(0, "bassin", (0, 0))); S.joue("14_01", [(0, 20.0), (A[0] - .2, 20.0 + A[0] - .2)], vers=O, ancre=(0, "bassin", (2.2, 0)))
    for i, (T, k, v) in enumerate(zip(A, ("D", "d", "pied", "D"), (O, E, O, E))):
        m, cl, tc = POINGS[k]; av = .30 if k == "pied" else .24; x = (.62 if m == "piedD" else .5) * (1 if v == O else -1); saute(S, T - av - .13, T - av, cl, tc - av, v, (x, 0)); S.joue(cl, [(T - av + .01, tc - av + .01), (T, tc), (T + .2, tc + .2)], vers=v, ancre=(T, "bassin", (x, 0)), fondu=.05)
    for T, c_, g, b in zip(A, (30, -26, 0, 28), (2, 8, 34, 4), (.03, .04, .34, .04)): esquive(M, T, c_, g, b)
    saute(S, A[3] + .25, A[3] + .40, "14_02", 16.0, O, (2.1, 0)); S.joue("14_02", [(A[3] + .41, 16.01), (f + .2, 16.01 + f - A[3])], vers=O, fondu=.1); saute(S, f + .3, c1 - .42, "14_02", 14.64, E, (-.95, 0)); S.joue("14_02", [(c1 - .41, 14.65), (c1 - .1, 14.96), (c1 + .2, 15.0)], vers=E, fondu=.05, ancre=(c1, "bassin", (-.72, 0)))
    u = coup(c1, M, S, "poingG", "ventre", "14_01", [(c1 - .24, 23.97), (c1, 24.21), (c1 + .1, 24.31)], dir=O, force=1.9, fondu=.14); S.recule(c1, (-.18, 0), .08, .2); ventre(S, c1, u, 1.5); S.plie(c1, 50, .08, .06, .22, .2)
    u = coup(c2, M, S, "poingD", "menton", "17_10", [(c2 - .28, 17.78), (c2, 18.06), (c2 + .2, 18.2)], dir=O, force=2.3, fondu=.14); decolle(S, c2, c2 + .95, np.array([-1., 0, 0]), 1.0, 5.6, .3)
    xs = S.xz(c3)[0]; TELES.append(["mael", round(c3 - .42, 4), round(c3 - .30, 4)]); M.joue("14_03", [(c3 - .32, 11.70), (c3, 12.02), (c3 + .3, 12.2)], vers=O, ancre=(c3, "bassin", (xs + .55, 0)), coupe=True)
    u = coup(c3, M, S, "poingD", "ventre", "14_03", [(c3 - .30, 11.72), (c3, 12.02), (c3 + .3, 12.2)], dir=O, force=3, fondu=.06); soul(M, c3, .75, .5, .3); decolle(S, c3, c3 + .9, np.array([-1., 0, 0]), 1.2, -2., .2)
    M.joue("14_02", [(c3 + .45, 15.9), (FIN, 16.6)], vers=O, fondu=.4); cs, LIEU = [M, S], (-11.6, 0, -2.4); print("  Iris tombe en x =", round(S.xz(c3 + .8)[0] - 11.6, 2), "Maël", round(M.xz(c3 + .8)[0] - 11.6, 2))
if quoi == "revanche":   # sans rien de volé : les deux à fond ; son poing s'arrête à un centimètre
    T0 = Q["rev"] - .3; FIN = Q["L17"] + .1 - T0; A = [z(x) for x in Q["a3"]]; k1, k2, k3 = [z(x) for x in Q["k3"]]; a = z(Q["arret"]); M = Combattant("mael", (-1.0, 0), E, FIN); S = Combattant("iris", (1.0, 0), O, FIN)
    M.joue("14_02", [(0, 15.8), (A[0] - .2, 15.8 + A[0] * .6)], vers=E, ancre=(0, "bassin", (-1.0, 0))); S.joue("14_02", [(0, 15.9), (A[0], 15.9 + A[0] * .6)], vers=O, ancre=(0, "bassin", (1.0, 0)))
    rate(A[0], S, M, *POINGS["D"], O, .26, .12, .12, d=(.05, .05, 0)); esquive(M, A[0], 30, 2, .05); rate(A[1], M, S, *POINGS["d"], E, .24, .12, .12, d=(-.05, .05, 0)); esquive(S, A[1], -28, 4, .05); rate(A[2], S, M, *POINGS["pied"], O, .28, .14, .12, d=(.05, .05, 0)); esquive(M, A[2], 0, 40, .42)
    u = coup(k1, M, S, "poingD", "ventre", "13_17", [(k1 - .28, 18.25), (k1, 18.53), (k1 + .12, 18.66)], dir=E, force=1.7, fondu=.14); S.recule(k1, (.25, 0), .1, .25); ventre(S, k1, u, 1.3); S.plie(k1, 38, .08, .06, .10, .16)
    rate(A[3], M, S, *POINGS["G"], E, .22, .1, .12, d=(-.05, .05, 0)); esquive(S, A[3], 28, 2, .04); rate(A[4], M, S, *POINGS["D"], E, .22, .1, .12, d=(-.05, .05, 0)); esquive(S, A[4], -28, 2, .04)
    u = coup(k2, S, M, "piedG", "cotes", "135_07", [(k2 - .40, 3.28), (k2, 3.68), (k2 + .5, 4.2)], dir=O, force=2.3, fondu=.12); M.recule(k2, (-2.1, 0), .22, .8); ventre(M, k2, u, 1.3, .5, v=.4); M.plie(k2, 40, .16, .08, .3, .3)
    M.joue("14_02", [(k2 + .35, 15.9), (A[5] - .4, 16.5)], vers=E, fondu=.3); S.joue("14_02", [(k2 + .5, 16.0), (A[5] - .4, 16.5)], vers=O, fondu=.3); xs = S.xz(A[5] - .45)[0]
    # il fonce : il disparaît, il est là
    saute(M, A[5] - .42, A[5] - .26, "14_03", 11.76, E, (xs - 1.0, 0)); rate(A[5], M, S, *POINGS["d"], E, .25, .12, .05, d=(-.05, .05, 0)); esquive(S, A[5], -28, 2, .05); rate(A[6], S, M, *POINGS["D"], O, .24, .1, .12, d=(.05, .05, 0)); esquive(M, A[6], 30, 2, .05); rate(A[7], S, M, *POINGS["pied"], O, .28, .14, .12, d=(.05, .05, 0)); esquive(M, A[7], 0, 42, .44)
    u = coup(k3, M, S, "poingG", "cotes", "14_01", [(k3 - .22, 23.99), (k3, 24.21), (k3 + .1, 24.31)], dir=E, force=2.0, fondu=.12); S.recule(k3, (1.5, 0), .2, .6); ventre(S, k3, u, 1.4, v=-.4); S.plie(k3, 42, .14, .07, .3, .3)
    S.joue("105_26", [(k3 + .45, 3.0), (FIN, 3.1)], vers=O, fondu=.3); xs = S.xz(a)[0]; saute(M, a - .62, a - .46, "14_02", 14.6, E, (xs - 1.25, 0))
    coup(a, M, S, "poingD", "face", "14_02", [(a - .45, 14.61), (a, 15.06), (a + .02, 15.062), (FIN, 15.07)], dir=E, force=0, decale=(-.015, 0, 0), fondu=.05, ik=5.0); cs, LIEU = [M, S], (-12.2, 0, -2.4); S.plie(a - .05, -7, .0, .1, 2.2, .4); print("  arrêt : Iris en x =", round(S.xz(a)[0] - 12.2, 2), "Maël", round(M.xz(a)[0] - 12.2, 2))
cuit(cs, LIEU, f"grande-{quoi}", (), pas, FIN, dict(costaud=1.16))

"""Le Dernier Prénom, épisode 3 « Quatre coups » : la mise en scène. Corps : acteur.py. Les temps viennent du son (paroles-quatre.json).
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_quatre.py [bande duels tete iris combat terre frere aube elma]   sort en erreur si une main ou une jambe traverse un corps
   Repère : les duels se jouent dans l'axe de la rue (x) ; cap 90 regarde +x, cap 0 regarde la caméra (+z), le mur est à z = −9,4."""
import json, os, sys
import numpy as np
from acteur import Acteur, controle, cuire, fenetre, FPS, DT, I, lisse, unit
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; Q = json.load(open(ici + "paroles-quatre.json"))["reperes"]; L = lambda k: Q["L" + k]; F = lambda k: Q["F" + k]; E = dict(mael=1.0, plume=.88, iris=.98, sami=.97, costaud=1.16, frere=.66, elma=.68)
DITS = json.load(open(ici + "../../../histoires/voix/longue-prenom-ep3/lignes.json")); veut = sys.argv[1:]; bon = True
def troupe(t0, t1, roles, marche=1.0): N = int((t1 - t0 + .5) * FPS); return {n: Acteur(n, N, sorted([(T - t0, d, a) for T, d, a in cles], key=lambda k: k[0]), E[n], parle=[(L(i) - t0, F(i) - t0) for i, q, _ in DITS if q == n and "L" + i in Q], marche=marche) for n, cles in roles.items()}
def fini(nom, t0, A, **k):
    global bon; print(nom); bon &= controle(list(A.values()), t0, k.pop("visible", None)); cuire(list(A.values()), f"{ici}quatre-{nom}.json", **k)
def bat(a, b, pas, k, x, v): return [(a + i * pas, {k: x + (v if i % 2 else -v)}, pas * .9) for i in range(int((b - a) / pas))]
oui = lambda n: not veut or n in veut
R = "repos"; GEN = dict(gen=1., bas=.485); BOL = dict(G=(.21, 1.08, .36)); DOS = dict(D=(-.15, 1.02, -.21)); GARDE = dict(G=(.17, 1.40, .32), D=(-.15, 1.36, .30)); MANGE = dict(D=(-.04, 1.50, .31))
def W(x, z, cap, lx=0., lz=0.): c, s = np.cos(np.radians(cap)), np.sin(np.radians(cap)); return dict(x=x + c * lx + s * lz, z=z - s * lx + c * lz)
def envole(M, T0, T1, v, vr=1.0):
    from duel import Combattant; from capture import J
    c = Combattant("mael", (0, 0), 0.0, M.N * DT); n = min(c.N, M.N); c.D[:n], c.H[:n] = M.Dm[:n], M.H[:n]; v = np.array(v, float); m = np.array([.42, .8, .42])
    c.vole(T0, T1, {a: v if a in ("bassin", "dos1", "dos2") else v * .86 if a == "torse" else v * m for a in ["crane", *J]}, vrille=vr); M.Dm[:n], M.H[:n] = c.D[:n], c.H[:n]; print("  il retombe en", M.H[-1].round(2))
def touche(A, g, B, os_, h, T, t0, u, f, ou, recule=.05):
    """le poing g de A arrive sur le point h de B à l'instant T"""
    i = int((T - t0) * FPS); C = B.point(os_, h)[i] - np.array(unit(np.array(u, float))) * recule; A.attrape(g, np.tile(C, (A.N, 1)), fenetre(A.t + t0, T, T + .05, .09)); return dict(T=round(T - t0, 4), qui=A.nom, sur=B.nom, m="poing" + g, ou=ou, p=[round(float(x), 3) for x in C], u=[round(float(x), 3) for x in unit(np.array(u, float))], force=f, touche=True)
def assaut(C, xa, z, cap, ec=1.10):
    """chaque coup : celui qui frappe depuis (xa, z) et celui qui n'est déjà plus là, à `ec` mètres devant lui"""
    M, P = [], []; d_ = W(xa, z, cap, 0, ec); xd, zd, cd = d_["x"], d_["z"], cap + 180
    for i, T in enumerate(C):
        d, s = (T - C[i - 1] if i else 1.0), (1 if i % 2 else -1); g = "G" if s > 0 else "D"; o = "D" if s > 0 else "G"; r = min(.17, d * .45); bas = i % 5 == 3; y = 1.16 if bas else 1.54
        M += [(T - .07, {g: (s * .27, 1.36, .08), o: (-s * .13, 1.38, .30), "tour": s * 24, "dos": 3, "bas": .09}, r), (T, {g: (s * .02, y, .64), "tour": -s * 26, "dos": 20 if bas else 13, "bas": .15, "tete": -4, **W(xa, z, cap, 0, .10)}, .07), (T + min(.16, d * .4), {"dos": 6, **W(xa, z, cap)}, .12)]
        e = [dict(cote=-24 * s, tete=0, **W(xd, zd, cd, -.10 * s)), dict(cote=22 * s, tour=16 * s, **W(xd, zd, cd, .13 * s)), dict(dos=-17, tete=10, **W(xd, zd, cd, 0, -.20)), dict(cote=13 * s, tour=-22 * s, **W(xd, zd, cd, .20 * s)), dict(bas=.46, dos=17, tete=-14, cote=6 * s)][i % 5]
        P += [(T - .015, e, min(.15, d * .5))]; su = C[i + 1] - T if i + 1 < len(C) else 2
        if su > .24: P += [(T + min(.34, su * .55), dict(cote=0, tour=0, dos=2, bas=0., tete=4, **W(xd, zd, cd)), min(.24, su * .4))]
    return M, P
# ================================================================== jour 74 : l'horloge, puis la bande
if oui("bande"):
    t0 = Q["passe"] - .4; b = Q["bande"]; BR = dict(G=(.26, 1.20, .42)); A = troupe(t0, Q["duel1"] + .3, {
        "mael": [(t0, dict(x=4.35, z=-6.75, cap=70, dos=14, tete=8, D=(-.10, 1.12, .40)), .01), (F("02") + .1, dict(D=R, dos=3, tete=2), .5), (L("04") - .1, dict(dos=11, G=(.26, 1.18, .44)), .35), (F("04") + .5, dict(G=R, dos=2), .5), (L("05") + 1.2, dict(tete=12, dos=5), .6)],
        "plume": [(t0, dict(x=5.55, z=-7.35, cap=-35, tete=14, **BR, D=(-.02, 1.22, .46)), .01), *[(b + .12 * i, dict(D=(.06 if i % 2 else -.02, 1.30 if i % 2 else 1.14, .48)), .11) for i in range(5)], (L("03") - .1, dict(G=(.24, 1.04, .34), **DOS, tete=4), .4), (L("05") - .5, dict(cap=-10), .5), (L("05") + .2, dict(cap=-30, tete=2), .4), (F("05") - .2, dict(tete=12, cap=10), .5)]}); fini("bande", t0, A)
# ================================================================== deux duels : il regarde l'ombre, il esquive, il touche
ZD = -4.0
if oui("duels"):
    t0 = Q["duel1"] - .4; k1, d2, h1, h2 = Q["k1"], Q["duel2"], Q["h1"], Q["h2"]
    m, p = assaut(Q["a1"], 14.0, ZD, -90, 1.16); A = troupe(t0, d2 + .2, {
        "costaud": [(t0, dict(**W(14.0, ZD, -90), cap=-90, **GARDE, bas=.10, dos=7), .01), *m, (k1 - .25, dict(D=(-.36, 1.34, -.04), tour=-26), .3), (k1 - .02, dict(tour=0, dos=14, D=(-.20, 1.30, .42)), .12)],
        "mael": [(t0, dict(**W(12.84, ZD, 90), cap=90, **GARDE, bas=.08, dos=6), .01), *p, (k1 - .16, dict(D=(-.28, 1.10, .02), tour=-26, bas=.24, dos=12, **W(12.84, ZD, 90)), .2), (k1, dict(D=(-.06, 1.22, .60), tour=28, bas=.10, **W(12.84, ZD, 90, 0, .16)), .08), (k1 + .7, dict(tour=0, D=R, G=R, dos=-4, bas=0., tete=-4), .5)]}, marche=0.)
    cp = [touche(A["mael"], "D", A["costaud"], "torse", [0, 1.22, .15], k1, t0, [1, .2, 0], 2.0, "ventre")]; envole(A["costaud"], k1 - t0, k1 - t0 + .9, [3.6, 2.4, -.4], .3); fini("duel1", t0, A, visible=lambda q, T: T < k1 - .02, coups=cp)
    t0 = d2 - .3; m, p = assaut(Q["a2"], 14.0, ZD, -90, 1.10); B = W(12.90, ZD, 90); A = troupe(t0, Q["tete"] + .2, {
        "sami": [(t0, dict(**W(14.0, ZD, -90), cap=-90, **GARDE, bas=.10, dos=7), .01), *m, (h1 - .02, dict(**GARDE, tour=0), .15), (h1 + .03, dict(tete=-20, dos=-8, tour=18), .05), (h2 - .05, dict(tete=0, dos=8, tour=0), .2)],
        "mael": [(t0, dict(**B, cap=90, **GARDE, bas=.08, dos=6), .01), *p, (h1 - .07, dict(G=(.27, 1.34, .06), tour=22, bas=.08, dos=4, cote=0, **B), .16), (h1, dict(G=(.04, 1.48, .60), tour=-24, dos=12, **W(12.90, ZD, 90, 0, .10)), .07), (h2 - .12, dict(G=(.18, 1.34, .28), D=(-.28, 1.12, .02), tour=-26, bas=.22), .2), (h2, dict(D=(-.04, 1.30, .60), tour=28, bas=.06, dos=8, **W(12.90, ZD, 90, 0, .22)), .08), (h2 + .7, dict(tour=0, D=(-.40, 1.96, .10), G=R, dos=-8, tete=-16, bas=0.), .5)]}, marche=0.)
    cp = [touche(A["mael"], "G", A["sami"], "tete", [.05, 1.78, .18], h1, t0, [1, .1, .1], 1.3, "joue"), touche(A["mael"], "D", A["sami"], "torse", [0, 1.28, .13], h2, t0, [1, .3, 0], 2.2, "ventre")]; envole(A["sami"], h2 - t0, h2 - t0 + .9, [4.2, 2.9, -.5], .4); fini("duel2", t0, A, visible=lambda q, T: T < h2 - .02, coups=cp)
# ================================================================== la grosse tête, sur le toit du taxi
TOIT = 1.50; XT, ZT = 10.6, -5.0; POING = dict(D=(-.46, 1.66, .16))
if oui("tete"):
    t0 = Q["tete"] - .4; a, z = L("07"), F("07"); A = troupe(t0, Q["iris"] + .3, {
        "mael": [(t0, dict(x=XT, z=ZT, cap=20, haut=TOIT, dos=-4, G=(.34, 1.10, .10), D=(-.34, 1.10, .10)), .01), (a - .1, dict(G=(.52, 1.62, .18), D=(-.52, 1.62, .18), dos=-9, tete=-12), .4), (a + 1.1, dict(**POING, G=(.22, 1.06, .16), tete=-6, dos=-3), .35), (a + 1.9, dict(D=(-.20, 1.30, .50), cap=35, dos=5), .3), (z, dict(D=(-.34, 1.06, .12), G=(.34, 1.06, .12), dos=-6, tete=-14), .5), (L("08") + .8, dict(cap=70, tete=14, regard=10), .5), (L("08") + 2.6, dict(tete=-4, dos=-2, cap=45, regard=0), .5)],
        "plume": [(t0, dict(x=12.45, z=-4.5, cap=-75, tete=-14, **BOL, **DOS), .01), (z + .3, dict(G=(.14, 1.16, .46)), .5), (L("08") - .1, dict(tete=-10), .3), (L("08") + 1.35, dict(D=(-.46, 1.14, .18)), .4), (L("08") + 1.9, dict(**MANGE, G=(.21, 1.10, .36), tete=-18), .5), (F("08") + .2, dict(D=(-.20, 1.10, .34), cap=-40, tete=4), .5)]}); fini("tete", t0, A)
# ================================================================== elle tombe du ciel
XI, ZI = 13.7, -4.0
if oui("iris"):
    t0 = Q["iris"] - .3; c, to, du = Q["court"], Q["tombe"], Q["duel"]; A = troupe(t0, du + .3, {
        "mael": [(t0, dict(x=XT, z=ZT, cap=45, haut=TOIT, dos=-3), .01), (Q["lampes"][0] + .3, dict(regard=40, tete=-10), .3), (Q["lampes"][2] + .2, dict(regard=-20, cap=60), .3), (c + .5, dict(regard=30, tete=-4, dos=6, cap=80), .4), (to - .5, dict(tete=-26, regard=0), .5), (to + .02, dict(tete=12, dos=9, cap=78), .18), (L("10") - .1, dict(tete=10, dos=12, G=(.34, 1.04, .12), D=(-.34, 1.04, .12)), .4), (L("11") + .5, dict(dos=3, tete=12), .4)],
        "iris": [(t0, dict(x=XI, z=ZI, cap=-70, haut=9.), .01), (to, dict(haut=0.), .36), (to + .03, dict(bas=.50, dos=30, tete=-4, G=(.20, .62, .34), D=(-.46, .92, -.10)), .05), (to + 1.05, dict(bas=0., dos=1, tete=-10, G=R, D=R), .6), (L("11") - .1, dict(D=(-.20, 1.42, .44)), .4), (F("11") + .1, dict(**GARDE, bas=.06, tete=-2), .4)]}, marche=0.); fini("iris", t0, A, visible=lambda q, T: T > to + .1 if q == "iris" else T > -1)
# ================================================================== quatre coups ; son ombre ment
XM = 14.9
if oui("combat"):
    t0 = Q["duel"] - .3; C, f = Q["coups"], Q["feintes"]; te, z = [], ZD; x = [XM, XM + .35, XM + .75, XM + .75]
    def saut(T, **d): te.append(["iris", round(T - .05 - t0, 3), round(T + .05 - t0, 3)]); return (T, d, .02)
    DEV = lambda i: dict(**W(x[i] - 1.35, z, 90), cap=90); c1, c2, c3, c4 = C; RGD = dict(G=(.17, 1.40, .32), D=(-.15, 1.36, .30), bas=.10, dos=6, tour=0, tete=0)
    arm = lambda g, y=1.36: {g: ((.27 if g == "G" else -.27), y, .04), "tour": 24 if g == "G" else -24, "bas": .14, "dos": 6}; coupe = lambda g, y=1.3: {g: ((.04 if g == "G" else -.04), y, .62), "tour": -24 if g == "G" else 24, "dos": 14}
    A = troupe(t0, Q["terre"] + .1, {
        "iris": [(t0, dict(**DEV(0), **RGD), .01), (f[0] + .2, dict(cote=8), .2), saut(c1 - .24, cote=0, **W(x[0], z, 0, 0, -.98), cap=0), (c1 - .10, arm("D"), .12), (c1, coupe("D", 1.24), .08), (c1 + .35, dict(**RGD), .2), saut(c1 + .55, **DEV(1)),
            (f[1] + .2, dict(cote=-8), .2), saut(c2 - .24, cote=0, **W(x[1], z, 180, 0, -.98), cap=180), (c2 - .10, arm("G"), .12), (c2, coupe("G", 1.20), .08), (c2 + .35, dict(**RGD), .2), saut(c2 + .55, **DEV(2)),
            (f[2] + .2, dict(bas=.16), .2), saut(c3 - .24, **W(x[2] + .98, z, -90), cap=-90), (c3 - .10, arm("D", 1.44), .12), (c3, coupe("D", 1.40), .08), (c3 + .35, dict(**RGD), .2), saut(c3 + .7, **W(x[3] - 1.9, z, 90), cap=90),
            (c3 + .95, dict(G=R, D=R, bas=0., dos=0), .25), (c4 - .5, dict(**W(x[3] - 1.12, z, 90)), 1.1), (c4 - .18, dict(D=(-.32, .96, -.06), tour=-34, bas=.34, dos=16), .32), (c4, dict(D=(-.04, 1.52, .54), tour=30, bas=.02, dos=-2), .09), (c4 + .12, dict(D=(-.10, 2.04, .34), dos=-8, tete=-8), .12), (c4 + 1.5, dict(D=(-.14, 1.92, .30), dos=-3, tete=2), .8)],
        "plume": [(t0, dict(x=12.9, z=-6.9, cap=55, tete=4, **BOL, **DOS), .01), (L("16") - .15, dict(dos=14, D=(-.30, 1.36, .40), tete=-4), .3), (F("16") + .4, dict(**DOS, dos=4), .5)],
        "mael": [(t0, dict(**W(x[0], z, -90), cap=-90, **GARDE, bas=.10, dos=7), .01), (f[0] + .45, dict(cap=-35, tete=14, tour=-10), .3), (c1, dict(tour=0), .1), (c1 + .05, dict(dos=26, cote=20, bas=.20, **W(x[1], z, -90)), .06), (c1 + .7, dict(cap=-90, dos=10, cote=0, bas=.10, tete=0), .5),
            (f[1] + .45, dict(cap=-145, tete=14, tour=10), .3), (c2 + .05, dict(dos=40, bas=.24, tete=16, G=(.14, 1.08, .34), D=(-.14, 1.06, .34), **W(x[2], z, -90)), .06), (c2 + 1.3, dict(cap=-90, dos=14, bas=.12, tour=0, tete=-4, **GARDE), .7),
            (f[2] + .45, dict(tete=16, D=(-.14, 1.20, .40)), .3), (c3 + .05, dict(dos=-16, tete=-26, bas=.10), .06), (c3 + .5, dict(gen=1., bas=.485, dos=46, tete=10, G=(.22, .62, .42), D=(-.22, .62, .42)), .4), (c4 - .75, dict(gen=0., bas=.06, dos=12, tete=-6, **GARDE), .8), (c4 - .12, dict(D=(-.20, 1.44, .40), dos=6), .2)]}, marche=0.)
    M, S_ = A["mael"], A["iris"]; cp = [touche(S_, "D", M, "torse", [-.16, 1.24, 0], c1, t0, [.35, .05, 1], 1.5, "cotes"), touche(S_, "G", M, "torse", [.0, 1.20, .12], c2, t0, [.3, .1, -1], 1.7, "ventre"), touche(S_, "D", M, "torse", [0, 1.40, -.13], c3, t0, [-1, -.1, 0], 1.8, "dos"), touche(S_, "D", M, "tete", [0, 1.68, .14], c4, t0, [.75, .6, 0], 3.0, "menton")]
    envole(M, c4 - t0, c4 - t0 + 1.15, [5.9, 3.4, 0], .45); cache = [(a + t0 - .03, b + t0 + .03) for _, a, b in te]; fini("combat", t0, A, visible=lambda q, T: (T < c4 - .02) & np.all([(T < a) | (T > b) for a, b in cache], 0), coups=cp, plus=dict(teles=te))
# ================================================================== à terre : elle pourrait la prendre
XL = 19.6
if oui("terre"):
    t0 = Q["terre"] - .3; p, r = Q["prend"], Q["recule"]; A = troupe(t0, Q["frere"] + .3, {
        "mael": [(t0, dict(x=XL, z=ZD, cap=-90, **GEN, dos=58, tete=10, G=(.24, .46, .50), D=(-.24, .46, .50)), .01), *bat(t0 + .4, L("17") - .7, .3, "dos", 54, 3), (L("17") - .1, dict(dos=30, tete=-18), .6), (F("17"), dict(G=(.44, .60, .22), D=(-.20, .60, .34), dos=20, tete=-12), .5), (L("18") + .8, dict(dos=12, tete=-20), .5), (F("18"), dict(dos=26, tete=8), .8)],
        "iris": [(t0, dict(x=XL - 3.4, z=ZD, cap=90, tete=10), .01), (L("17") + .2, dict(x=XL - 1.75), 2.4), (p + .55, dict(bas=.40, dos=38, D=(-.12, .52, .50), tete=8), .7), (r - .1, dict(D=(-.14, .72, .46)), .5), (r + .5, dict(bas=0., dos=2, D=R, tete=4), .6), (L("18") + 1.2, dict(regard=-20, tete=10), .6), (F("18") + .6, dict(cap=20, regard=0, tete=16), .7)]}); fini("terre", t0, A)
# ================================================================== la file grise : son frère
XF = 23.4
if oui("frere"):
    t0 = Q["frere"] - .3; ca = Q["capuche"]; A = troupe(t0, Q["aube"] + .2, {
        "mael": [(t0, dict(x=XL, z=ZD - .5, cap=80, **GEN, dos=18, tete=0), .01), (L("19") + .6, dict(dos=10, tete=-6), .8), (F("19") + .4, dict(tete=16, dos=26), .8)],
        "iris": [(t0, dict(x=XL + 1.5, z=ZD, cap=90), .01), (ca - .9, dict(x=XF - .74), 2.6), (ca - .2, dict(**GEN, dos=4, tete=2), .6), (ca + .15, dict(G=(.24, 1.36, .44), D=(-.24, 1.36, .44)), .4), (ca + .6, dict(G=(.22, 1.28, .46), D=(-.22, 1.28, .46)), .3), (L("19") + .1, dict(G=(.20, 1.06, .36), D=(-.20, 1.06, .36), tete=2), .5), (L("19") + 1.9, dict(cap=70, regard=-40, tete=4), .7), (F("19") + .6, dict(regard=0, cap=90, tete=18, dos=12), .7)],
        "frere": [(t0, dict(x=XF, z=ZD, cap=-90, tete=10), .01)]}); fini("frere", t0, A)
# ================================================================== l'aube : les seaux, sans un mot
if oui("aube"):
    t0 = Q["aube"] - .3; v = Q["voit"]; SE = dict(G=(.40, .84, .06), D=(-.40, .84, .06)); A = troupe(t0, Q["elma"] + .3, {
        "mael": [(t0, dict(x=-.6, z=-5.5, cap=90, dos=7, **SE, tete=0), .01), (Q["elma"] + .2, dict(x=6.4), Q["elma"] - Q["aube"] + .5), *bat(t0 + .2, Q["elma"], .47, "cote", 0, 1.6)],
        "plume": [(t0, dict(x=5.55, z=-8.05, cap=-20, **GEN, dos=8, tete=24, G=(.14, .74, .30), D=(-.14, .74, .30)), .01), (v, dict(tete=8, regard=-26), .7), (v + 1.5, dict(regard=6), 1.2)]}); fini("aube", t0, A)
# ================================================================== chez Minuit : elle compte
if oui("elma"):
    t0 = Q["elma"] - .3; tr, no = Q["trait"], Q["non"]; A = troupe(t0, Q["duree"] + .1, {
        "elma": [(t0, dict(x=.35, z=-.95, cap=160, tete=-8, D=(-.14, 1.50, .40)), .01), (tr, dict(D=(-.10, 1.84, .42), tete=-16), .5), (tr + .42, dict(D=(-.10, 1.42, .46), tete=-4), .4), (L("20") - .1, dict(D=(-.14, 1.16, .34), G=(.14, 1.16, .34), cap=-60, tete=-8), .6), (F("20") + .1, dict(tete=-12, dos=6), .4), (no + .9, dict(dos=-5, tete=-10, G=(.20, 1.30, .28), D=(-.20, 1.30, .28)), .4)]}); fini("elma", t0, A)
sys.exit(0 if bon else 1)

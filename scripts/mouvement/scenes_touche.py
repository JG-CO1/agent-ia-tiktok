"""Le Dernier Prénom, épisode 2 « Celui qu'on ne touche pas » : la mise en scène. Corps : acteur.py. Les temps viennent du son (paroles-touche.json).
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_touche.py [course pari rafale porte neige larmes nuit final fin]   sort en erreur si une main ou une jambe traverse un corps
   Repère : Plume est dos au mur (z = −9,4), il regarde +z ; Maël est devant lui et frappe vers −z."""
import json, os, sys
import numpy as np
from acteur import Acteur, controle, cuire, fenetre, FPS, DT, I, lisse, unit
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; Q = json.load(open(ici + "paroles-touche.json"))["reperes"]; L = lambda k: Q["L" + k]; F = lambda k: Q["F" + k]; E = dict(mael=1.0, minuit=1.06, maman=1.0, plume=.88)
DITS = json.load(open(ici + "../../../histoires/voix/longue-prenom-ep2/lignes.json")); veut = sys.argv[1:]; bon = True
def troupe(t0, t1, roles, marche=1.0): N = int((t1 - t0 + .5) * FPS); return {n: Acteur(n, N, [(T - t0, d, a) for T, d, a in cles], E[n], parle=[(L(i) - t0, F(i) - t0) for i, q, _ in DITS if q == n and "L" + i in Q], marche=marche) for n, cles in roles.items()}
def pts(a, p): return np.tile(np.array(p, float), (a.N, 1))
def fini(nom, t0, A, **k):
    global bon; print(nom); bon &= controle(list(A.values()), t0, k.pop("visible", None)); cuire(list(A.values()), f"{ici}touche-{nom}.json", **k)
def bat(a, b, pas, k, x, v): return [(a + i * pas, {k: x + (v if i % 2 else -v)}, pas * .9) for i in range(int((b - a) / pas))]
oui = lambda n: not veut or n in veut
R = "repos"; GEN = dict(gen=1., bas=.485); BOL = dict(G=(.21, 1.08, .36)); DOS = dict(D=(-.15, 1.02, -.21)); GARDE = dict(G=(.17, 1.40, .32), D=(-.15, 1.36, .30)); PX, PZ = 5.4, -7.6; MZ = -6.52
def envole(M, T0, T1, v, vr=1.0):
    from duel import Combattant; from capture import J
    c = Combattant("mael", (0, 0), 0.0, M.N * DT); n = min(c.N, M.N); c.D[:n], c.H[:n] = M.Dm[:n], M.H[:n]; v = np.array(v, float); m = np.array([.42, .8, .42])
    c.vole(T0, T1, {a: v if a in ("bassin", "dos1", "dos2") else v * .86 if a == "torse" else v * m for a in ["crane", *J]}, vrille=vr); M.Dm[:n], M.H[:n] = c.D[:n], c.H[:n]; print("  il retombe en", M.H[-1].round(2))
def echange(C, m0=0.0):
    """chaque coup : [instant] -> les clés de celui qui frappe et de celui qui n'est déjà plus là. Une main, l'autre ; tête, tête, corps ; il penche, il se baisse, il recule, il pivote."""
    M, P = [], []
    for i, T in enumerate(C):
        d, s = (T - C[i - 1] if i else 1.0), (1 if i % 2 else -1); g = "G" if s > 0 else "D"; o = "D" if s > 0 else "G"; r = min(.17, d * .45); bas = i % 5 == 3; y = 1.16 if bas else 1.54
        M += [(T - .07, {g: (s * .27, 1.36, .08), o: (-s * .13, 1.38, .30), "tour": s * 24, "dos": 3, "bas": .09}, r), (T, {g: (s * .02, y, .64), "tour": -s * 26, "dos": 13 if not bas else 20, "bas": .15, "z": MZ + m0 - .10, "tete": -4}, .07), (T + min(.16, d * .4), {"z": MZ + m0, "dos": 6}, .12)]
        k = i % 5; e = [dict(cote=-24 * s, x=PX - .10 * s, tete=0), dict(cote=22 * s, tour=16 * s, x=PX + .13 * s), dict(dos=-17, z=PZ - .20, tete=10), dict(cote=13 * s, x=PX + .20 * s, tour=-22 * s), dict(bas=.46, dos=17, tete=-14, cote=6 * s)][k]
        P += [(T - .015, e, min(.15, d * .5))]
        suite_ = C[i + 1] - T if i + 1 < len(C) else 2
        if suite_ > .24: P += [(T + min(.34, suite_ * .55), dict(cote=0, tour=0, dos=2, bas=0., x=PX, z=PZ, tete=4), min(.24, suite_ * .4))]
    return M, P
# ================================================================== jour 99 : il fonce, deux gris suffisent
if oui("course"):
    a, g1, g2, po = Q["passe"], Q["gris1"], Q["gris2"], Q["poub"]; t0 = a - .4
    A = troupe(t0, Q["plume"] + .3, {
        "mael": [(t0, dict(x=-2.4, z=-4.35, cap=90, dos=6), .01), (g1 - .02, dict(x=4.55), g1 - a + .1), (g1 - .20, dict(tete=-6, D=(-.30, 1.40, -.02), tour=-20), .3), (g1, dict(dos=44, tour=0, tete=20, bas=.16, G=(.14, 1.08, .34), D=(-.14, 1.06, .34)), .06), (g2 - .06, dict(dos=30), .3), (g2 + .02, dict(dos=-20, tete=-30), .05)],
        "minuit": [(t0, dict(x=5.50, z=-4.60, cap=-90), .01), (g1 - .24, dict(D=(-.36, 1.05, -.16), tour=-24), .25), (g1, dict(D=(-.04, 1.16, .60), tour=24, dos=18), .09), (g1 + .4, dict(D=R, tour=0, dos=2), .35)],
        "maman": [(t0, dict(x=5.36, z=-3.86, cap=-125), .01), (g2 - .24, dict(G=(.36, .92, -.10), tour=24, bas=.12), .25), (g2, dict(G=(.05, 1.42, .58), tour=-24, dos=10, bas=0.), .10), (g2 + .5, dict(G=R, tour=0), .4)]})
    M, B1, B2 = A["mael"], A["minuit"], A["maman"]; t = M.t + t0; cp = []
    for T, B, g, q, h, u, f in ((g1, B1, "D", "minuit", [0, 1.18, .12], [-1, .05, -.05], 1.5), (g2, B2, "G", "maman", [0, 1.50, .12], [-.45, .55, -.72], 2.5)):
        i = int((T - t0) * FPS); C = M.point("torse", h)[i] + np.array([.06, 0, 0]); B.attrape(g, np.tile(C, (B.N, 1)), fenetre(t, T, T + .04, .09)); cp.append(dict(T=round(T - t0, 4), qui=q, sur="mael", m="poing" + g, ou="ventre" if f < 2 else "cotes", p=[round(float(x), 3) for x in C], u=[round(float(x), 3) for x in unit(np.array(u))], force=f, touche=True))
    envole(M, g2 - t0, po - t0 + .1, [-1.9, 3.1, -4.9]); fini("course", t0, A, visible=lambda q, T: T < g2 - .02 if q == "mael" else T > -1, coups=cp)
# ================================================================== le pari
if oui("pari"):
    t0 = Q["plume"] - .4; A = troupe(t0, Q["rafale"] + .1, {
        "mael": [(t0, dict(x=3.35, z=-7.55, cap=60, **GEN, dos=38, tete=10), .01), (L("04") - .1, dict(tete=-10, dos=24), .5), (L("04") + .9, dict(G=(.28, .90, .40), dos=30), .5), (F("04"), dict(G=R, dos=20, tete=-16), .5), (L("06") - .05, dict(gen=0., bas=.04, dos=6, x=3.45, z=-7.2, cap=100), .55), (L("06") + .5, dict(D=(-.24, 1.42, .56), tour=16, tete=-2), .25), (F("06") + .2, dict(D=R, tour=0), .4), (L("07") + 2.0, dict(tete=4), .4), (F("07") + .1, dict(**GARDE, bas=.12, dos=9), .4)],
        "plume": [(t0, dict(x=4.72, z=-7.05, cap=-68, tete=16, **BOL, D=(-.10, 1.46, .30)), .01), (L("03") - .2, dict(D=(-.20, 1.10, .34)), .3), (L("03") + .6, dict(cote=5, tete=20, regard=-24), .4), (F("04") + .1, dict(cote=0, tete=12, D=(-.04, 1.50, .31)), .4), (L("05") + .6, dict(D=(-.22, 1.10, .36), regard=-8), .4), (L("05") + 2.0, dict(tete=18, dos=8), .5), (L("06"), dict(tete=0, dos=0, regard=0), .3), (F("06"), dict(D=(-.04, 1.50, .31), tete=4), .35), (L("07") + .1, dict(D=(-.24, 1.20, .40), tete=2), .3), (L("07") + 1.6, dict(D=(-.08, 1.52, .50)), .3), (F("07") - .5, dict(**DOS, dos=-3), .7)]}); fini("pari", t0, A)
# ================================================================== les vingt coups
if oui("rafale"):
    t0 = Q["rafale"] - .4; C = Q["coups"]; de = Q["dernier"]; m, p = echange(C)
    A = troupe(t0, Q["jours"] + .3, {
        "mael": sorted([(t0, dict(x=PX, z=MZ, cap=180, **GARDE, bas=.10, dos=7), .01), *m, (L("08") - .05, dict(**GARDE, tour=0, dos=0, tete=-8), .15), (de + .35, dict(tour=0), .3), (de + .8, dict(G=(.24, .72, .30), D=(-.24, .72, .30), dos=46, bas=.22, tete=6), .6), *bat(de + 1.0, Q["jours"], .28, "dos", 44, 3.5)], key=lambda k: k[0]),
        "plume": sorted([(t0, dict(x=PX, z=PZ, cap=0, tete=4, **BOL, **DOS), .01), *p, (Q["rafale"] + .80, dict(D=(-.46, 1.14, .18)), .22), (Q["rafale"] + .98, dict(D=(-.04, 1.50, .31)), .18), (Q["rafale"] + 1.42, dict(**DOS), .32), (F("08") + .62, dict(D=(-.04, 1.50, .31)), .32), (L("09") - .02, dict(**DOS), .25), (de + .36, dict(D=(-.46, 1.14, .18)), .28), (de + .62, dict(D=(-.04, 1.52, .31), G=(.12, 1.36, .30), tete=-10), .26), (L("10") - .1, dict(G=(.24, 1.02, .38), **DOS, tete=10), .3)], key=lambda k: k[0])}, marche=0.); fini("rafale", t0, A)
# ================================================================== les jours défilent : les seaux, la chute, la neige
j = Q["jours"]
if oui("porte"):
    t0 = j - .3; ch = j + 1.9; SE = dict(G=(.40, .84, .06), D=(-.40, .84, .06)); A = troupe(t0, j + 2.7, {
        "mael": [(t0, dict(x=1.2, z=-5.0, cap=90, dos=12, **SE, tete=-6), .01), (ch - .1, dict(x=3.5), 2.1), *bat(j, ch - .2, .3, "cote", 0, 3), (ch, dict(gen=1., bas=.49, dos=40, tete=10), .22), (ch + .14, dict(dos=66, G=(.25, .13, .54), D=(-.25, .13, .54)), .16)],
        "plume": [(t0, dict(x=4.9, z=-6.0, cap=-60, tete=8, **BOL, D=(-.04, 1.50, .31)), .01), (ch + .3, dict(tete=18, cap=-75), .4)]}); fini("porte", t0, A)
if oui("neige"):
    t0 = j + 2.4; m, p = echange([j + 4.0 + .26 * i for i in range(5)]); A = troupe(t0, Q["larmes"] + .3, {
        "mael": sorted([(t0, dict(x=PX, z=MZ, cap=180, **GARDE, bas=.10, dos=7), .01), (j + 3.0, dict(G=(.30, 1.0, .20), D=(-.30, 1.0, .20), dos=20, tete=14), .4), (j + 3.7, dict(**GARDE, dos=7, tete=-4), .4), *m], key=lambda k: k[0]), "plume": sorted([(t0, dict(x=PX, z=PZ, cap=0, tete=6, **BOL, D=(-.04, 1.50, .31)), .01), (j + 3.45, dict(D=(-.46, 1.14, .18)), .3), (j + 3.7, dict(**DOS), .25), *p], key=lambda k: k[0])}, marche=0.); fini("neige", t0, A)
# ================================================================== il craque ; l'écharpe d'Elma
if oui("larmes"):
    t0 = Q["larmes"] - .3; A = troupe(t0, Q["nuit"] + .3, {
        "mael": [(t0, dict(x=4.6, z=-6.2, cap=28, **GEN, dos=34, tete=14, G=(.08, .80, .30), D=(-.06, .72, .33)), .01), *bat(t0 + .3, F("11"), .27, "dos", 30, 3), (F("11") + .2, dict(tete=20), .5), (L("12") + 1.0, dict(tete=-12, dos=14, regard=-26), .8)],
        "plume": [(t0, dict(x=5.75, z=-6.75, cap=-24, tete=14, G=(.13, .98, .27), D=(-.13, .98, .27)), .01), (L("12") - .2, dict(cap=-52, tete=20, regard=-8), .7)]}); fini("larmes", t0, A)
# ================================================================== la nuit : il triche
if oui("nuit"):
    n, so = Q["nuit"], Q["sournois"]; t0 = n - .3; A = troupe(t0, Q["final"] + .2, {
        "mael": [(t0, dict(x=2.7, z=-6.9, cap=105, dos=20, bas=.16, tete=-8, G=(.26, 1.14, .34), D=(-.26, 1.14, .34)), .01), (so - .5, dict(x=4.62, z=-7.62, cap=112), 2.3), (so - .10, dict(D=(-.30, 1.36, -.06), tour=-22, bas=.30), .4), (so, dict(D=(-.02, 1.02, .62), tour=24, dos=26), .08), (so + .3, dict(tour=8), .2), (so + .9, dict(D=R, G=R, tour=0, dos=8, bas=.06, tete=6), .5), (L("14") - .2, dict(**GEN, dos=16, x=4.5, z=-7.35, cap=76, tete=20), .8), (L("14") + 2.0, dict(dos=30, tete=24), 1.0), *bat(L("14") + 2.4, F("14"), .3, "dos", 30, 2.4), (L("15") + .5, dict(dos=16, tete=-8), .7)],
        "plume": [(t0, dict(x=5.55, z=-8.05, cap=-20, **GEN, dos=6, tete=22, G=(.14, .74, .30), D=(-.14, .74, .30)), .01), (so - .02, dict(cote=-27, tete=16), .13), (so + .9, dict(cote=0, tete=20), .6), (L("14") + .4, dict(regard=-24, tete=14), .6), (L("15") - .1, dict(tete=2, regard=-34), .5), (L("15") + 1.0, dict(tete=10), .3)]}); fini("nuit", t0, A)
# ================================================================== jour 75 : trois coups dans le vide, le silence, et la manche
if oui("final"):
    f, si, so, pa, to, go, ma = (Q[k] for k in ("final", "silence", "souffle", "part", "touche", "goutte", "manche")); t0 = f - 1.0; m, p = echange([f - .54, f - .10, f + .35]); BRAS = dict(G=(.30, 1.24, .42))
    A = troupe(t0, Q["fin"] + .3, {
        "mael": sorted([(t0, dict(x=PX, z=MZ, cap=180, **GARDE, bas=.10, dos=7), .01), *m, (f + .9, dict(z=MZ + .42, tour=0, G=R, D=R, dos=10, bas=.03), .5), (si + .5, dict(dos=2, tete=8, bas=0.), .6), (so + .6, dict(dos=-5, tete=-8), .6), (so + 1.5, dict(dos=3, tete=6), .7), (pa + .05, dict(D=(-.30, 1.24, -.05), tour=-20, bas=.10, z=MZ + .36), .25), (to, dict(D=(-.10, 1.22, .62), tour=26, dos=12, z=MZ + .06), .13), (go - .3, dict(tour=18), .5), (L("17") + .5, dict(D=(-.22, 1.20, .30), G=(.22, 1.18, .30), tour=0, dos=0, tete=6), .5), (L("17") + 1.4, dict(G=(.40, 1.78, .16), D=(-.40, 1.78, .16), tete=-14, dos=-5), .35), (L("16"), dict(G=R, D=R, tete=2, dos=2), .6), (ma + .3, dict(tete=12, regard=-14), .5), (L("18") + 1.4, dict(dos=9, D=(-.10, 1.12, .40)), .5), (F("19"), dict(D=R, dos=2, tete=4), .4)], key=lambda k: k[0]),
        "plume": sorted([(t0, dict(x=PX, z=PZ, cap=0, tete=4, **BOL, **DOS), .01), *p, (f + 1.05, dict(G=(.12, 1.36, .30), tete=-10), .3), (si, dict(**BOL, tete=6), .4), (pa + .10, dict(regard=-34, tete=10), .16), (to - .01, dict(cote=-20, x=PX + .16, regard=-30), .17), (go - .5, dict(cote=-4, regard=-6, tete=16, x=PX + .06), .5), (L("17"), dict(regard=0, tete=6, cote=0), .5), (L("16") + .2, dict(D=(-.24, 1.16, .44)), .5), (L("16") + 1.6, dict(D=(-.16, .98, .46), tete=14), .4), (L("16") + 2.3, dict(D=(-.21, 1.02, .36)), .3), (F("16"), dict(tete=4), .5), (ma + .1, dict(**BRAS), .4), (L("19") - .1, dict(G=(.20, .96, .16), tete=8), .22), (L("19") + .6, dict(cap=140, tete=10), .7)], key=lambda k: k[0])}, marche=0.)
    M, P = A["mael"], A["plume"]; t = M.t + t0; i = int((to - t0) * FPS); C = P.point("avbG", [.60, 1.5, .10])[i]; M.attrape("D", np.tile(C + [0, .02, .05], (M.N, 1)), fenetre(t, to, to + .5, .10)); fini("final", t0, A)
# ================================================================== loin d'ici, il l'entend
if oui("fin"):
    E["minuit"] = 1.65; t0 = Q["fin"] - .3; A = troupe(t0, Q["duree"], {"minuit": [(t0, dict(x=24.5, z=-4.6, cap=-90, tete=24, dos=6), .01), (Q["L54"] - .1, dict(tete=24), .3), (Q["oeil"], dict(tete=-2, dos=0), .5)]}); fini("fin", t0, A)
sys.exit(0 if bon else 1)

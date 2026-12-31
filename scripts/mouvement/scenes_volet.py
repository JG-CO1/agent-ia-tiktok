"""Le Dernier Prénom, épisode 1 « Le volet » : la mise en scène. Corps : acteur.py. Les temps viennent du son (paroles-volet.json, « reperes »).
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_volet.py [r1 r2 souv r4 chute d2]   sort en erreur si une main ou une jambe traverse un corps"""
import json, os, sys
import numpy as np
from acteur import Acteur, controle, cuire, fenetre, FPS, DT, I, lisse, unit
from capture import REPOS
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; Q = json.load(open(ici + "paroles-volet.json"))["reperes"]; L = lambda k: Q["L" + k]; F = lambda k: Q["F" + k]; E = dict(mael=1.0, elma=.68, minuit=1.65, maman=.97, plume=.88); bon = True; veut = sys.argv[1:]
def troupe(t0, t1, roles): N = int((t1 - t0 + .5) * FPS); return {n: Acteur(n, N, [(T - t0, d, a) for T, d, a in cles], E[n], parle=[(L(i) - t0, F(i) - t0) for i, q, _ in DITS if q == n and "L" + i in Q]) for n, cles in roles.items()}
def pts(a, p): return np.tile(np.array(p, float), (a.N, 1))
def fini(nom, t0, A, **k):
    global bon; print(nom); bon &= controle(list(A.values()), t0, k.pop("visible", None)); cuire(list(A.values()), f"{ici}volet-{nom}.json", **k)
def bat(a, b, pas, k, x, v): return [(a + i * pas, {k: x + (v if i % 2 else -v)}, pas * .9) for i in range(int((b - a) / pas))]
DITS = json.load(open(ici + "../../../histoires/voix/longue-prenom-v4/lignes.json"))
def oui(n): return not veut or n in veut
R = "repos"; BASM = dict(G=(.09, .90, .44), D=(-.09, .90, .44)); POUCE = dict(G=(.09, 1.36, .44), D=(-.09, 1.36, .44))
# ================================================================== leurs deux ombres sur le mur
if oui("r1"):
    t0 = Q["dedans"] - .4; A = troupe(t0, Q["lit"], {
        "mael": [(t0, dict(x=-1.75, z=-1.55, cap=22, tete=4), .01), (L("46") + .3, dict(regard=26, tete=8), .5), (L("47") + .7, dict(D=(-.46, 1.60, .10), dos=-3, tete=0, regard=12), .45), (F("47") - .1, dict(D=R, dos=2, tete=8), .5), (L("49") + .2, dict(x=-.62, z=-1.18, cap=45), 1.0), (L("49") + .5, dict(bas=.20, dos=12), .6)],
        "elma": [(t0, dict(x=.42, z=-1.92, cap=-8, tete=-6), .01), (L("46") + .3, dict(regard=-30, tete=-12, D=(-.42, 1.32, .26)), .4), (F("46"), dict(D=R, tete=6, dos=5), .5), (L("47") + .9, dict(tete=-10, dos=1), .5), (L("49") + .3, dict(cap=-38, regard=-12, tete=-16), .5)]})
    M, e = A["mael"], A["elma"]; t = M.t + t0; M.attrape("G", e.point("clavG", [-.27, 1.63, .02]), fenetre(t, L("49") + .6, 99, .5)); fini("r1", t0, A)
# ================================================================== le lit, l'homme au chapeau, l'oiseau qui vole seul
LIT = dict(x=1.36, z=-1.98, cap=-14); GEN = dict(gen=1., bas=.485)
if oui("r2"):
    t0 = Q["lit"] - .4; v = Q["vole"]; A = troupe(t0, Q["ombre"] + .2, {
        "mael": [(t0, dict(x=.28, z=-.62, cap=52, dos=14, tete=4, G=(.22, .84, .44), D=(-.10, .82, .44)), .01), (F("02"), dict(dos=8, tete=6, G=R, D=R), .5), (L("04") + 1.2, dict(**GEN, dos=6, x=.42, z=-1.30), .8), (L("70") + 1.0, dict(tete=12), .7), (F("70") - .6, dict(tete=2, dos=2), .4), (L("71") + .3, dict(regard=-34, tete=8, dos=3), .4), (F("71") + .1, dict(regard=0, tete=6), .5), (L("50") + .9, dict(tete=-4, regard=-58, tour=-24), .5), (Q["fuite"] + .3, dict(regard=-70), .4)],
        "elma": [(t0, dict(**LIT, G=(.16, 1.06, .40), D=(-.16, 1.06, .40), tete=-6), .01), (L("04") - .1, dict(G=(.10, 1.16, .32), D=(-.10, 1.12, .34), cap=-38, tete=-12), .3), (L("04") + .6, dict(G=(.24, 1.04, .42), D=(-.24, 1.04, .42), tete=-4), .5), (L("70") + .3, dict(dos=9, tete=-2, cap=-30), .7), (F("70") - .8, dict(dos=15, tete=-6), .5), (F("71"), dict(dos=5, tete=-10, cap=-38), .5),
            (v + .2, dict(**POUCE, cap=2, dos=0, tete=-6), .5), *[(v + .4 + .22 * i, dict(G=(.17 if i % 2 else .08, 1.44, .44), D=(-.17 if i % 2 else -.08, 1.44, .44)), .2) for i in range(3)], (L("50") + .7, dict(G=(.22, 1.04, .40), D=(-.22, 1.04, .40)), .5), (L("50") + 1.5, dict(cap=-26, regard=-22, tete=-10), .6), (Q["fuite"] + .3, dict(regard=-40), .4)]}); fini("r2", t0, A)
# ================================================================== un souvenir : maman, le même lit, l'oiseau parfait
if oui("souv"):
    t0 = L("04") - .3; A = troupe(t0, L("04") + 3.4, {"maman": [(t0, dict(x=.10, z=-1.25, cap=8, **GEN, **BASM, tete=-6), .01), *[(t0 + .25 + .26 * i, dict(G=(.19 if i % 2 else .085, .93, .44), D=(-.19 if i % 2 else -.085, .93, .44)), .24) for i in range(13)], (t0 + 2.0, dict(regard=16, tete=2), .8)], "elma": [(t0, dict(**LIT, **POUCE, tete=-4), .01), *[(t0 + .3 + .26 * i, dict(G=(.16 if i % 2 else .085, 1.40, .44), D=(-.16 if i % 2 else -.085, 1.40, .44)), .24) for i in range(12)], (t0 + 1.7, dict(cap=-40, tete=-10), .6)]}); fini("souv", t0, A)
# ================================================================== il sort de l'ombre de Maël ; un seul coup
def envole(M, T0, T1, v, vr=1.0):
    """le corps quitte le sol à T0 et retombe à T1 : la physique du duel, à partir de sa pose. v : vitesse du tronc (m/s)"""
    from duel import Combattant; from capture import J
    c = Combattant("mael", (0, 0), 0.0, M.N * DT); n = min(c.N, M.N); c.D[:n], c.H[:n] = M.Dm[:n], M.H[:n]; v = np.array(v, float); m = np.array([.42, .8, .42])
    c.vole(T0, T1, {a: v if a in ("bassin", "dos1", "dos2") else v * .86 if a == "torse" else v * m for a in ["crane", *J]}, vrille=vr); M.Dm[:n], M.H[:n] = c.D[:n], c.H[:n]; print("  il retombe en", M.H[-1].round(2))
if oui("r4"):
    t0 = Q["ombre"] - .4; t1 = Q["volet"] + .3; o, ch, yx, ma, so, co = (Q[k] for k in ("ombre", "chapeau", "yeux", "main", "sort", "coup")); LARGE = dict(G=(.52, 1.18, .30), D=(-.52, 1.18, .30)); E = dict(E, minuit=1.28)
    A = troupe(t0, t1, {
        "mael": [(t0, dict(x=.42, z=-1.30, cap=52, **GEN, dos=6, regard=-70, tour=-24), .01), (L("81") - .1, dict(regard=0, tour=0, tete=2), .5), (F("81") - .1, dict(cap=-60, regard=-40, tete=-10), .7), (yx + .1, dict(cap=-118, regard=0), .5), (yx + .75, dict(gen=0, bas=.10, dos=4, x=.35, z=-.70), .6), (so + .5, dict(x=.10, z=-.25, tete=-16, dos=-4, G=(.30, 1.12, .30), D=(-.30, 1.12, .30)), .8), (L("82") + .5, dict(tete=-22), .6), (L("21") - .05, dict(x=-.55, z=.08, cap=-164), .6), (L("21") + .12, dict(**LARGE, tete=-12, dos=2, bas=.08), .3), *bat(L("21") + .5, co - .1, .10, "cote", 0, .8), (co, dict(dos=30), .06)],
        "elma": [(t0, dict(LIT, G=(.22, 1.04, .40), D=(-.22, 1.04, .40), cap=-26, regard=-40, tete=-10), .01), (L("81") + .2, dict(cap=-40, regard=-20, tete=-6), .5), (L("81") + 1.2, dict(D=(-.30, 1.24, .46)), .5), (yx, dict(cap=-52, regard=0, D=(-.12, 1.16, .34), G=(.12, 1.2, .34), dos=-6), .3), *bat(yx + .3, so + 1.0, .09, "cote", 0, 1.2), (so + 1.0, dict(dos=-12, tete=-16), .8), (L("21"), dict(cap=-44, dos=2), .5), (co + .1, dict(D=(-.30, 1.36, .40), dos=10), .2)],
        "minuit": [(t0, dict(x=-1.15, z=-4.6, cap=18, dos=0, bas=.25, G=(.26, 1.42, .66), D=(-.34, 1.55, .64)), .01), (ma + .2, dict(z=-3.22), .5), (ma + .75, dict(z=-3.12, G=(.48, 1.30, .62), D=(-.44, 1.62, .60)), .45), (so + .35, dict(z=-2.75, dos=40, tete=10), .9), (so + 1.25, dict(z=-1.70, dos=34, G=R, D=R), 1.0), (so + 2.1, dict(dos=4, bas=0., tete=22, cap=34, x=-1.05), .9), (L("82") + 1.8, dict(cap=62, tete=16), .8), (L("56") - .1, dict(cap=16, dos=14, tete=14), .6), (F("56") + .15, dict(cote=9, tete=10), .5), (co - .22, dict(D=(-.46, 1.36, -.14), tour=26, regard=-20, dos=8, cote=0), .45), (co + .02, dict(D=(-.20, 1.20, .62), tour=-22, z=-1.38), .11), (co + .7, dict(tour=0, dos=4), .4)]})
    M, N = A["mael"], A["minuit"]; t = M.t + t0; i = int((co - t0) * FPS); C = M.point("torse", [0, 1.20, .10]) + [-.03, 0, -.08]; N.attrape("D", np.tile(C[i], (N.N, 1)), fenetre(t, co, co + .03, .09)); u = unit(np.array([.18, .22, .95])); envole(M, co - t0, t1 - t0, [.8, 2.6, 6.6])
    fini("r4", t0, A, visible=lambda q, T: T < co - .02 if q == "mael" else T > so + .6 if q == "minuit" else T > -1, coups=[dict(T=round(co - t0, 4), qui="minuit", sur="mael", m="poingD", ou="cotes", p=[round(float(a), 3) for a in C[i]], u=[round(float(a), 3) for a in u], force=3.0, touche=True)]); E = dict(E, minuit=1.65)
if oui("chute"):
    v = Q["volet"]; t0 = v - .3; A = troupe(t0, v + 3.6, {"mael": [(t0, dict(x=7.75, z=-9.75, haut=.62, cap=141, dos=48, tete=20, bas=.10, G=(.34, 1.10, .50), D=(-.34, 1.10, .50)), .01)]}); envole(A["mael"], .3, 1.32, [-6.0, 2.8, 8.4]); fini("chute", t0, A, visible=lambda q, T: T < v - .1)
def tient(e, N, gn, gain=.96):
    """la main d'Elma tendue vers l'épaule de Minuit, à longueur de bras ; affiche l'écart qui reste à Minuit"""
    a = e.monde(e.P[:, I["brasG"]]); b = N.monde(N.P[:, I["bras" + gn]]); L = lambda A: A.e * (np.linalg.norm(REPOS[I["avbG"]] - REPOS[I["brasG"]]) + np.linalg.norm(REPOS[I["mainG"]] - REPOS[I["avbG"]]) + .085)
    d = np.linalg.norm(b - a, axis=1, keepdims=True); return a + (b - a) / d * np.minimum(L(e) * gain, d * .5)
def ecart(e, N, gn, w, t, nom):
    v = np.linalg.norm(e.main("G") - N.main(gn), axis=1); v = np.where(w > .98, v, 0); print(f"  {nom} : mains à {100 * v.max():.0f} cm au pire ({t[v.argmax()]:.1f} s), moyenne {100 * v[w > .98].mean():.0f}")
ZR = -4.35; EZ = .22; XN, ZN, XM = 8.38, -.1, .55
# ================================================================== la rue, après
if oui("d2"):
    t0 = Q["rue"] - .3; t1 = Q["duree"]; vi, se, bo, re, fi = Q["vide"], Q["seul"], Q["bol"], Q["retour"], Q["fin"]; SOL = dict(G=(.25, .13, .54), D=(-.25, .13, .54)); SER = dict(G=(.08, .80, .30), D=(-.06, .72, .33)); xm = 3.4
    A = troupe(t0, t1, {
        "mael": [(t0, dict(x=xm, z=ZR, cap=58, **GEN, dos=64, tete=-4, **SOL), .01), *bat(t0 + .5, L("57"), .36, "dos", 62, 3.5), (L("57") + .8, dict(tete=-34), .5), (L("57") + 2.2, dict(dos=42, G=(.27, .13, .42), tete=-30), .9), (Q["fond"] + .1, dict(dos=65, tete=-6, G=(.25, .13, .54)), .25), (L("59") + .6, dict(tete=-32), .7), (L("26") + .2, dict(dos=44, tete=-32), .8), (vi + .8, dict(dos=30, D=(-.30, 1.02, .48), tete=-20), .6), (L("27") + .3, dict(dos=20, tete=-16, x=xm + .1), .35), *bat(L("27") + .6, F("27") - .2, .27, "dos", 20, 4), (F("27") + .1, dict(dos=52, D=(-.10, .20, .62)), .5), (L("60") + 1.2, dict(dos=30, tete=-26, D=(-.14, .42, .46)), .7), (L("53") + .4, dict(tete=16, dos=30), .5), (F("53") + .2, dict(tete=-26), .5), (se + .1, dict(dos=22, **SER, tete=14, bas=.56), .7), *bat(se + .8, bo + .3, .29, "dos", 24, 2.6), (bo + 1.0, dict(dos=16, tete=6, cap=50), .7), (F("61"), dict(tete=-8), .5), (re + 1.0, dict(tete=16, cap=34, regard=-6), .6), (re + 3.0, dict(tete=8, D=(-.16, .62, .46)), .9)],
        "elma": [(t0, dict(x=7.72, z=ZR - .05, cap=-66, dos=6, D=(-.32, 1.20, .34)), .01), *bat(L("57"), F("57"), .22, "dos", 14, 4), (F("57") + .4, dict(dos=3, tete=6, D=(-.12, 1.14, .30)), .5), (L("52") + .5, dict(cap=48, tete=-20, regard=18, D=R), .6), (F("52") + .2, dict(cap=-58, regard=0, tete=-4, D=(-.12, 1.14, .30)), .55), (L("59") + 1.4, dict(tete=-22, regard=10), .5), (F("59") + .4, dict(tete=2, regard=0, cap=-38), .7), (vi - .2, dict(tete=8, G=(.05, 1.16, .32)), .5), (vi + .15, dict(x=7.52), .5), (vi + .5, dict(cap=84, D=R, tete=6), .6), (vi + 1.0, dict(z=ZR + EZ), .9), (L("60") - .1, dict(x=12.6), 6.2), (L("60") + .1, dict(cap=-74, tete=-8, D=(-.36, 1.40, .30)), .6), *[(L("60") + .6 + .3 * i, dict(D=(-.42 if i % 2 else -.26, 1.46, .28)), .28) for i in range(11)], (F("60") + .3, dict(cap=88, D=R, tete=10), .7), (fi - .5, dict(x=23.6), 21.4), (t1, dict(x=26.2), 3.1)],
        "minuit": [(t0, dict(x=XN, z=ZR + ZN, cap=-62, tete=10, dos=15), .01), (Q["fond"], dict(tete=20), .8), (L("59") + .5, dict(dos=24, tete=18, cap=-74), 1.0), (F("59") + .5, dict(dos=14, tete=6), .8), (vi + .7, dict(cap=90, tete=4), .9), (vi + 1.0, dict(z=ZR - .34), .9), (L("60") - .1, dict(x=12.6 + XM, dos=11), 6.15), (fi - .5, dict(x=23.6 + XM), 21.4), (t1, dict(x=26.2 + XM), 3.1)],
        "maman": [(t0, dict(x=10.35, z=ZR + .35, cap=-84, tete=16), .01), *[(L("52") + .9 + .28 * i, dict(G=(.17 if i % 2 else .08, 1.36, .44), D=(-.17 if i % 2 else -.08, 1.36, .44)), .26) for i in range(10)], (F("53"), dict(G=R, D=R), .7), (vi + .9, dict(cap=92), 1.0), (L("60") - .1, dict(x=15.3), 5.9), (fi - .5, dict(x=26.3), 21.5), (t1, dict(x=28.9), 3.1)],
        "plume": [(t0, dict(x=1.35, z=-6.6, cap=60), .01), (bo - .55, dict(x=4.55, z=-5.05, cap=36), 2.2), (bo - .1, dict(dos=34, bas=.20, G=(.16, .72, .52), D=(-.16, .72, .52)), .5), (bo + .55, dict(dos=4, bas=0., G=R, D=R, tete=14, cap=8, regard=-22), .6), (re + 1.3, dict(cap=-14, tete=20, dos=8, regard=-10), .7), (L("83") + 1.6, dict(tete=24, dos=14, bas=.08), 1.0)]})
    M, e, N = A["mael"], A["elma"], A["minuit"]; P = A["plume"]; t = M.t + t0
    # la main de Minuit tient la sienne, du premier au dernier plan
    av = lisse((t - vi - .3) / .3)[:, None]; h = tient(e, N, "G") * (1 - av) + tient(e, N, "D") * av; wg, wd = 1 - lisse((t - vi + .5) / .4), lisse((t - vi - .95) / .45); e.attrape("G", h, np.maximum(wg, wd)); N.attrape("G", h, wg); N.attrape("D", h, wd); ecart(e, N, "G", wg, t, "tenue"); ecart(e, N, "D", wd, t, "marche")
    print("  essai", XN, ZN, XM); fini("d2", t0, A, visible=lambda q, T: (T > bo - 2.4) if q == "plume" else (T > -1))
sys.exit(0 if bon else 1)

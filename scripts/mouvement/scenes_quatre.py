"""Le Dernier Prénom, épisode 3 « Quatre coups » : la mise en scène. Corps : acteur.py. Les temps viennent du son (paroles-quatre.json).
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_quatre.py [bande tete iris terre frere aube elma]   sort en erreur si une main ou une jambe traverse un corps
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
# ================================================================== jour 74 : l'horloge, puis la bande
if oui("bande"):
    t0 = Q["passe"] - .4; b = Q["bande"]; BR = dict(G=(.26, 1.20, .42)); A = troupe(t0, Q["duel1"] + .3, {
        "mael": [(t0, dict(x=4.35, z=-6.75, cap=70, dos=14, tete=8, D=(-.10, 1.12, .40)), .01), (F("02") + .1, dict(D=R, dos=3, tete=2), .5), (L("04") - .1, dict(dos=11, G=(.26, 1.18, .44)), .35), (F("04") + .5, dict(G=R, dos=2), .5), (L("05") + 1.2, dict(tete=12, dos=5), .6)],
        "plume": [(t0, dict(x=5.55, z=-7.35, cap=-35, tete=14, **BR, D=(-.02, 1.22, .46)), .01), *[(b + .12 * i, dict(D=(.06 if i % 2 else -.02, 1.30 if i % 2 else 1.14, .48)), .11) for i in range(5)], (L("03") - .1, dict(G=(.24, 1.04, .34), **DOS, tete=4), .4), (L("05") - .5, dict(cap=-10), .5), (L("05") + .2, dict(cap=-30, tete=2), .4), (F("05") - .2, dict(tete=12, cap=10), .5)]}); fini("bande", t0, A)
# (les deux duels et les quatre coups : combats_quatre.py, avec de vrais coups captés)
ZD = -4.0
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
# ================================================================== à terre : elle pourrait la prendre
XL = 21.46; ZD = -3.4
if oui("terre"):
    t0 = Q["terre"] - .3; p, r = Q["prend"], Q["recule"]; A = troupe(t0, Q["frere"] + .3, {
        "mael": [(t0, dict(x=XL, z=ZD, cap=-90, **GEN, dos=58, tete=10, G=(.24, .46, .50), D=(-.24, .46, .50)), .01), *bat(t0 + .4, L("17") - .7, .3, "dos", 54, 3), (L("17") - .1, dict(dos=30, tete=-18), .6), (F("17"), dict(G=(.44, .60, .22), D=(-.20, .60, .34), dos=20, tete=-12), .5), (L("18") + .8, dict(dos=12, tete=-20), .5), (F("18"), dict(dos=26, tete=8), .8)],
        "iris": [(t0, dict(x=XL - 3.4, z=ZD, cap=90, tete=10), .01), (L("17") + .2, dict(x=XL - 1.75), 2.4), (p + .55, dict(bas=.40, dos=38, D=(-.12, .52, .50), tete=8), .7), (r - .1, dict(D=(-.14, .72, .46)), .5), (r + .5, dict(bas=0., dos=2, D=R, tete=4), .6), (L("18") + 1.2, dict(regard=-20, tete=10), .6), (F("18") + .6, dict(cap=20, regard=0, tete=16), .7)]}); fini("terre", t0, A)
# ================================================================== la file grise : son frère
XF = 25.2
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

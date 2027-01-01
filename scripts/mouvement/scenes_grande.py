"""Le Dernier Prénom, épisode 4 « Plus grande » : la mise en scène (les combats sont dans combats_grande.py). Corps : acteur.py. Les temps viennent du son (paroles-grande.json).
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_grande.py [froid iris prend refus plume]   sort en erreur si une main ou une jambe traverse un corps
   Repère : cap 90 regarde +x, cap 0 regarde la caméra (+z), cap 180 regarde la façade."""
import json, os, sys
from acteur import Acteur, controle, cuire, FPS
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; Q = json.load(open(ici + "paroles-grande.json"))["reperes"]; L = lambda k: Q["L" + k]; F = lambda k: Q["F" + k]; E = dict(mael=1.0, plume=.88, iris=.98, sami=.97, petite=.62)
DITS = json.load(open(ici + "../../../histoires/voix/longue-prenom-ep4/lignes.json")); veut = sys.argv[1:]; bon = True
def troupe(t0, t1, roles, marche=1.0): N = int((t1 - t0 + .5) * FPS); return {n: Acteur(n, N, sorted([(T - t0, d, a) for T, d, a in cles], key=lambda k: k[0]), E[n], parle=[(L(i) - t0, F(i) - t0) for i, q, _ in DITS if q == n], marche=marche) for n, cles in roles.items()}
def fini(nom, t0, A, **k):
    global bon; print(nom); bon &= controle(list(A.values()), t0, k.pop("visible", None)); cuire(list(A.values()), f"{ici}grande-{nom}.json", **k)
oui = lambda n: not veut or n in veut
R = "repos"; GEN = dict(gen=1., bas=.485); BOL = dict(G=(.21, 1.08, .36)); DOS = dict(D=(-.15, 1.02, -.21)); GARDE = dict(G=(.17, 1.40, .32), D=(-.15, 1.36, .30)); Z = -2.6
# ================================================================== l'ombre de Sami glisse dans la sienne ; le goût
if oui("froid"):
    t0 = Q["avale"] - .3; g, c = Q["gris"], Q["craque"]; A = troupe(t0, Q["defile"] + .3, {
        "sami": [(t0, dict(x=-10.7, z=Z, cap=-85, **GEN, dos=30, tete=6), .01), (Q["avale"] + .6, dict(dos=18, tete=14), .5), (g + .3, dict(dos=26, tete=22, G=(.10, .86, .26), D=(-.10, .86, .26)), .6), (L("03") - .1, dict(D=(-.16, 1.20, .46), dos=14, tete=-10), .45), (F("03") + .3, dict(D=(-.10, .86, .26), G=(.10, .86, .26), dos=34, tete=26), .8)],
        "mael": [(t0, dict(x=-12.5, z=Z, cap=88, dos=3, tete=4), .01), (Q["avale"] + .3, dict(tete=18), .4), (Q["gout"] + .2, dict(D=(-.14, 1.24, .38), tete=18), .6), (c, dict(D=(-.20, 1.34, .36), dos=-6, tete=-4), .18), (L("04") + .2, dict(G=(.36, 1.02, .14)), .4), (F("04") + .2, dict(D=(-.34, 1.02, .14)), .5), (L("05") + .5, dict(cap=-75, tete=2), .5), (L("06") + .3, dict(D=(-.12, 1.20, .42), dos=6), .35), (F("06") + .3, dict(D=R, dos=2), .5), (L("07") + 1.2, dict(tete=16, regard=18), .5), (F("07") + .5, dict(tete=6, regard=0), .5)],
        "plume": [(t0, dict(x=-14.9, z=Z - .5, cap=72, tete=4, **BOL, **DOS), .01), (L("05") - .1, dict(D=(-.24, 1.18, .44), dos=8), .4), (F("05") + .4, dict(**DOS, dos=4), .5), (L("07") - .1, dict(tete=-6, dos=8), .4), (F("07") + .3, dict(tete=10), .5)]}); fini("froid", t0, A)
# ================================================================== jour 20 : elle atterrit devant lui
if oui("iris"):
    t0 = Q["iris"] - .3; to = Q["tombe"]; A = troupe(t0, Q["duel2"] + .3, {
        "mael": [(t0, dict(x=-11.6, z=-2.4, cap=40, tete=8), .01), (to + .05, dict(regard=20), .2), (to + .5, dict(cap=88, regard=0, tete=2), .5), (L("10") - .1, dict(tete=-8, dos=-4), .4)],
        "iris": [(t0, dict(x=-9.4, z=-2.4, cap=-88, haut=9.), .01), (to, dict(haut=0.), .36), (to + .03, dict(bas=.50, dos=30, tete=-4, G=(.20, .62, .34), D=(-.46, .92, -.10)), .05), (to + .65, dict(bas=0., dos=1, tete=0, G=R, D=R), .45), (L("09") + .1, dict(D=(-.18, 1.30, .46)), .4), (F("09") + .2, dict(D=R), .4), (F("10") + .25, dict(**GARDE, bas=.06), .35)]}, marche=0.); fini("iris", t0, A, visible=lambda q, T: T > to + .1 if q == "iris" else T > -1)
# ================================================================== « C'est pour Elma » : il se le répète, la main lui tremble
if oui("pour"):
    t0 = Q["pour"] - .3; a = L("21"); A = troupe(t0, Q["iris"] + .3, {
        "mael": [(t0, dict(x=-12.3, z=-2.4, cap=18, dos=8, tete=20, D=(-.12, 1.24, .38)), .01), *[(a + .1 + .09 * i, dict(D=(-.12 + (.012 if i % 2 else -.012), 1.24, .38)), .08) for i in range(14)], (a + 1.75, dict(D=(-.15, 1.34, .36), tete=2, dos=0), .3), (F("21") + .25, dict(D=R, tete=14, dos=6), .6)]}, marche=0.); fini("pour", t0, A)
# ================================================================== la main descend vers l'ombre d'Iris
XS = -9.3
if oui("prend"):
    t0 = Q["terre"] - .3; p = Q["prend"]; A = troupe(t0, Q["petite"] + .3, {
        "iris": [(t0, dict(x=-14.2, z=Z, cap=86, **GEN, dos=44, tete=4, G=(.24, .50, .44), D=(-.10, .96, .26)), .01), (L("11") - .2, dict(dos=18, tete=-16, G=(.10, .96, .26)), .6), (F("11") + .2, dict(dos=24, tete=-10), .5)],
        "mael": [(t0, dict(x=-12.7, z=Z, cap=-88, tete=8, dos=4), .01), (p + .5, dict(bas=.34, dos=34, tete=8, D=(-.14, .66, .52)), 1.0), (Q["petite"] + .3, dict(tete=-4), .3)],
        "sami": [(t0, dict(x=XS, z=Z - .7, cap=-70, dos=8, tete=16), .01)],
        "petite": [(t0, dict(x=-5.6, z=Z - .4, cap=-90), .01), (Q["petite"] + .1, dict(x=XS + .62, cap=-95), 1.5)]}); fini("prend", t0, A, visible=lambda q, T: T > Q["petite"] - 1.2 if q == "petite" else T > -1)
# ================================================================== « C'est vous qui avez fait ça ? » ; il rend tout, et ça lui fait mal
if oui("doute"):
    t0 = Q["petite"] - .3; P0 = Q["petite"]; g, v, po, ou, ge, r, f, rc = (Q[k] for k in ("geste", "voit", "poing", "ouvre", "genou", "rend", "frere", "recul")); RT = Q["retours"]; XP = XS - .58; SOL = dict(G=(.20, .46, .46), D=(-.20, .46, .46)); A = troupe(t0, Q["rev"] + .4, {
        "iris": [(t0, dict(x=-14.2, z=Z, cap=86, **GEN, dos=24, tete=-6, G=(.10, .96, .26), D=(-.10, .96, .26)), .01), (v + .8, dict(tete=-24), .6), (po + .5, dict(tete=-4), .6), (r + .3, dict(tete=4, dos=14), .4), (rc + .6, dict(gen=0., bas=0., dos=2, tete=4, G=R, D=R), .9)],
        "mael": [(t0, dict(x=-12.7, z=Z, cap=-88, bas=.34, dos=34, tete=2, D=(-.14, .66, .52)), .01), (P0 + .9, dict(bas=0., dos=4, D=R, cap=80, tete=10), .8), (F("30") + .1, dict(tete=14, x=-11.6), 1.6), (L("22") + .5, dict(D=(-.16, 1.10, .38), dos=6), .4), (F("22") + .2, dict(D=R, tete=16), .5), (Q["tombe2"] + .2, dict(tete=22, dos=10), .4), (v + .95, dict(cap=176, tete=-26, dos=-6), .8), (L("13") - .25, dict(tete=-16, dos=0), .5), (po + .5, dict(cap=62, tete=20, dos=8, D=(-.10, 1.22, .36)), .42), *[(po + .6 + .09 * i, dict(D=(-.10 + (.014 if i % 2 else -.014), 1.24, .36)), .08) for i in range(15)], (ou - .1, dict(tete=4, regard=16), .4), (ou + .35, dict(D=(-.24, .98, .30), dos=12, tete=18, regard=0), .5), (ge, dict(cap=84, **GEN, dos=34, tete=14, **SOL), .7), (r + .1, dict(dos=6, tete=-24, G=(.44, .74, .24), D=(-.44, .74, .24)), .25), *[q for T in RT for q in ((T - .42, dict(dos=40, tete=8), .07), (T - .10, dict(dos=14, tete=-10), .28))], (f + .5, dict(dos=58, tete=12, **SOL), .6), (rc + .3, dict(dos=46, tete=-10), .6), (rc + 1.6, dict(dos=60, tete=16), .7), (Q["rev"] - .1, dict(gen=0., bas=0., dos=8, tete=8, G=R, D=R, cap=-20), .8)],
        "sami": [(t0, dict(x=XS, z=Z - .7, cap=-70, dos=8, tete=16), .01), (g + .6, dict(D=(-.20, 1.02, .34)), .45), (Q["tombe2"], dict(D=R), .16), (RT[4] + .15, dict(tete=-4, dos=0, G=(.16, 1.14, .36), D=(-.16, 1.14, .36)), .4), (f + .55, dict(**GEN, cap=-96, G=(.36, 1.06, .30), D=(-.36, 1.06, .30), tete=10), .55), (rc + .1, dict(gen=0., bas=0., tete=0, G=R, D=R), .55), (rc + 1.0, dict(x=XS + .45, cap=-82, D=(-.46, .98, .10), G=(.34, 1.02, .18), tete=-2), .8)],
        "petite": [(t0, dict(x=XS + .9, z=Z - .1, cap=-92), .01), (P0 + .35, dict(x=XP, z=Z - .25, cap=-88), .75), (P0 + .7, dict(tete=-10, G=(.12, .96, .30), D=(-.12, .96, .30)), .4), (L("30") + 1.9, dict(tete=-14), .4), (F("30") + .9, dict(tete=-4), .5), (g + .3, dict(cap=72, tete=-16), .5), (g + .75, dict(G=(.16, 1.60, .36), D=(-.16, 1.60, .36)), .4), (Q["tombe2"] + .25, dict(G=(.12, 1.08, .30), D=(-.12, 1.08, .30), tete=14, dos=8), .35), (v + 1.2, dict(cap=-80, tete=-12, dos=0), .6), (RT[4] + .25, dict(cap=70, tete=-12, G=R, D=R), .4), (f + .55, dict(x=XS - .46, z=Z - .66, cap=88, G=(.26, 1.46, .38), D=(-.26, 1.46, .38)), .45), (rc + .2, dict(G=R, D=R), .4), (rc + .62, dict(x=XS - .15, z=Z - 1.42), .5), (rc + 1.15, dict(x=XS + 1.0, z=Z - 1.3, cap=-80, tete=-4), .5)]}); fini("doute", t0, A)
# ================================================================== « Garde-la. » Son ombre grandit toute seule
if oui("refus"):
    t0 = Q["L17"] - .3; pou, b = Q["pousse"], Q["bol"]; A = troupe(t0, Q["nuit"] + .2, {
        "mael": [(t0, dict(x=-11.95, z=-2.4, cap=88, D=(-.16, 1.34, .42)), .01), (L("17") + .2, dict(D=(-.16, 1.12, .44)), .5), (F("17") + .3, dict(D=R), .6), (pou + .5, dict(tete=20, cap=70), .5), (pou + 1.5, dict(tete=-18, cap=150), .8), (b + .1, dict(cap=-60, tete=6), .8), (L("18") + 1.6, dict(tete=18), .7), (L("19") - .1, dict(cap=80, tete=2), .6)],
        "iris": [(t0, dict(x=-10.85, z=-2.4, cap=-88, dos=-4, tete=-2), .01), (L("17") + 1.2, dict(dos=4, tete=14), .6), (pou + .6, dict(tete=-14, regard=-30), .6), (b, dict(tete=0, regard=0), .6), (L("19") - .2, dict(dos=6, D=(-.14, 1.16, .40)), .4), (F("19") + .3, dict(D=R), .4)],
        "plume": [(t0, dict(x=-15.6, z=-2.9, cap=90, tete=4, **BOL, **DOS), .01), (b + .1, dict(x=-13.25, z=-2.5, cap=62), 2.6), (b + .5, dict(G=(.16, 1.10, .50)), .4), (L("18") + 1.5, dict(tete=14, dos=8), .7)]}); fini("refus", t0, A)
# ================================================================== Plume, seul ; son ancienne ombre
if oui("plume"):
    t0 = Q["nuit"] - .3; ph, ch = Q["phare"], Q["chapeau"]; A = troupe(t0, Q["duree"] + .1, {
        "plume": [(t0, dict(x=-13.3, z=-3.7, cap=-62, tete=16, G=(.24, 1.02, .38), D=(-.10, 1.02, .46)), .01), *[(Q["nuit"] + .35 * i, dict(D=(-.24 if i % 2 else .0, 1.02, .46)), .33) for i in range(5)], (ph + .2, dict(G=R, D=R, tete=0, dos=6), .4), (ch + .5, dict(cap=-165, tete=-20), .7), (L("20") + .1, dict(tete=18, dos=14), .6)]}); fini("plume", t0, A)
sys.exit(0 if bon else 1)

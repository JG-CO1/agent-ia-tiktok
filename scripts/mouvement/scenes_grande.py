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
# ================================================================== la main descend ; la petite ; il lève les yeux ; il rend tout
if oui("prend"):
    t0 = Q["terre"] - .3; p, v, r, e, f = Q["prend"], Q["voit"], Q["rend"], Q["eclate"], Q["frere"]; XS = -9.3; A = troupe(t0, Q["rev"] + .4, {
        "iris": [(t0, dict(x=-14.2, z=Z, cap=86, **GEN, dos=44, tete=4, G=(.24, .50, .44), D=(-.10, .96, .26)), .01), (L("11") - .2, dict(dos=18, tete=-16, G=(.10, .96, .26)), .6), (F("11") + .2, dict(dos=24, tete=-10), .5), (Q["petite"] + .6, dict(regard=-10, tete=-4), .5), (r + .2, dict(regard=0, tete=-14, dos=10), .5), (f + .4, dict(gen=0., bas=0., dos=2, tete=0, G=R, D=R), .9)],
        "mael": [(t0, dict(x=-12.7, z=Z, cap=-88, tete=8, dos=4), .01), (p + .5, dict(bas=.34, dos=34, tete=8, D=(-.14, .66, .52)), 1.0), (Q["petite"] + .3, dict(tete=-4), .3), (L("12") + 1.1, dict(bas=0., dos=6, cap=60, D=(-.20, .96, .30), tete=8), .7), (v + .5, dict(cap=178, tete=-26, dos=-6, D=R), .7), (L("13") - .2, dict(tete=-20, dos=-2), .5), (F("13") + .15, dict(tete=8, dos=10), .3), (r + .12, dict(cap=20, G=(.62, 1.62, .10), D=(-.62, 1.62, .10), tete=-20, dos=-10), .3), (f - .3, dict(tete=-8, dos=-4), .8), (f + .5, dict(G=R, D=R, dos=12, tete=12, cap=40), .9), (Q["rev"], dict(cap=-88, dos=2, tete=2), .8)],
        "sami": [(t0, dict(x=XS, z=Z - .7, cap=-70, dos=8, tete=16), .01), (Q["retours"][4] + .15, dict(tete=-4, dos=0, G=(.16, 1.14, .36), D=(-.16, 1.14, .36)), .4), (f + .55, dict(cap=-90, **GEN, G=(.36, 1.06, .30), D=(-.36, 1.06, .30), tete=10), .6)],
        "petite": [(t0, dict(x=-5.6, z=Z - .4, cap=-90), .01), (Q["petite"] + .1, dict(x=XS + .62, cap=-95), 1.5), (Q["petite"] + .3, dict(G=(.20, 1.50, .40), D=(-.20, 1.50, .40), tete=-18), .3), *[(Q["petite"] + .45 + .16 * i, dict(dos=9 if i % 2 else -3), .15) for i in range(3)], (L("12") + 1.0, dict(x=XS - .55, z=Z + .15, cap=-92, dos=4, tete=-14, G=R, D=R), .9), (L("12") + 1.5, dict(G=(.24, 1.24, .38), D=(-.24, 1.24, .38), dos=8), .4), (F("12") + .5, dict(G=(.10, 1.40, .30), D=(-.10, 1.40, .30)), .5), (Q["retours"][4] + .2, dict(cap=70, tete=-10, G=R, D=R), .4), (f + .55, dict(x=XS - .44, z=Z - .62, cap=90, G=(.26, 1.46, .38), D=(-.26, 1.46, .38)), .5)]}); fini("prend", t0, A, visible=lambda q, T: T > Q["petite"] - 1.2 if q == "petite" else T > -1)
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

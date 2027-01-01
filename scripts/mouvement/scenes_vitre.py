"""Le Dernier Prénom, épisode 5 « Chez Minuit » : la mise en scène (les combats sont dans combats_vitre.py). Corps : acteur.py. Les temps viennent du son (paroles-vitre.json).
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_vitre.py [ouvre porte ville cadran promesse oiseau]   sort en erreur si une main ou une jambe traverse un corps
   Repère : cap 90 regarde +x, cap 0 regarde la caméra (+z), cap 180 regarde la façade. La vitre de la tour est à z = -6,2, x = -12,5."""
import json, os, sys
from acteur import Acteur, Marches, controle, cuire, FPS
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; Q = json.load(open(ici + "paroles-vitre.json"))["reperes"]; L = lambda k: Q["L" + k]; F = lambda k: Q["F" + k]; E = dict(mael=1.0, plume=.88, iris=.98, elma=.68, frere=.66, minuit=1.5)
DITS = json.load(open(ici + "../../../histoires/voix/longue-prenom-ep5/lignes.json")); veut = sys.argv[1:]; bon = True
def troupe(t0, t1, roles, marche=1.0, marches=None): N = int((t1 - t0 + .5) * FPS); return {n: Acteur(n, N, sorted([(T - t0, d, a) for T, d, a in cles], key=lambda k: k[0]), E[n], parle=[(L(i) - t0, F(i) - t0) for i, q, _ in DITS if q == n and "L" + i in Q], marche=marche, marches=marches) for n, cles in roles.items()}
def fini(nom, t0, A, **k):
    global bon; print(nom); bon &= controle(list(A.values()), t0, k.pop("visible", None)); cuire(list(A.values()), f"{ici}vitre-{nom}.json", **k)
oui = lambda n: not veut or n in veut
R = "repos"; GEN = dict(gen=1., bas=.485); BOL = dict(G=(.21, 1.08, .36)); DOS = dict(D=(-.15, 1.02, -.21)); XV = -12.5; VITRE = dict(G=(.24, 1.42, .44), D=(-.24, 1.42, .44)); ARME = dict(D=(-.34, 1.56, -.06), G=(.24, 1.36, .36)); PAF = dict(D=(-.10, 1.52, .56), G=(.22, 1.30, .28))
def frappe(T, force=1): return [(T - .26, dict(**ARME, tour=-26, dos=-4), .22), (T, dict(**PAF, tour=22, dos=12), .09), (T + .24, dict(D=(-.14, 1.44, .44), tour=6, dos=8), .18)]
def tape(a, b, pas=.27): return [(a + i * pas, dict(G=(.17, 1.52 if i % 2 else 1.34, .42), D=(-.17, 1.34 if i % 2 else 1.52, .42)), pas * .85) for i in range(int((b - a) / pas))]
# ================================================================== le pied de la tour : ils regardent là-haut depuis le début (on les voit du drone), puis ils entrent
if oui("porte"):
    t0 = -.3; p, v, e = Q["pied"], Q["volet"], Q["ville"] + .3; A = troupe(t0, e, {
        "iris": [(t0, dict(x=24.3, z=-3.3, cap=-84, tete=-26), .01), (L("02") - .1, dict(cap=35, tete=2, dos=6), .5), (L("02") + 1.9, dict(D=(-.16, 1.12, .40)), .4), (F("02") + .2, dict(D=R, cap=-90, dos=2, tete=-4), .5), (e, dict(x=20.9, z=-2.9), e - v - .7)],
        "mael": [(t0, dict(x=25.5, z=-2.2, cap=-84, tete=-28), .01), (L("02") + .1, dict(cap=-72, tete=2), .5), (F("02") + .3, dict(cap=-90, tete=-6), .5), (e, dict(x=22.2), e - v - .9)],
        "plume": [(t0, dict(x=27.6, z=-5.0, cap=-70, tete=-16, **BOL, **DOS), .01), (v + .6, dict(tete=2), .6)]}); fini("porte", t0, A)
# ================================================================== le hall : ne regarde pas leurs yeux
XF, ZF_ = 17.7, -3.25
if oui("ville"):
    t0 = Q["ville"] - .3; f, te, c = Q["frerot"], Q["tetes"], F("06") + .05; f1 = Q["monte"] + .3; A = troupe(t0, f1, {
        "iris": [(t0, dict(x=22.8, z=-2.55, cap=-90, bas=.05, dos=8, tete=6), .01), (f - .05, dict(x=XF + .32), f - Q["ville"] + .2), (f + .15, dict(dos=0, tete=-6), .15), (f + .7, dict(regard=34, tete=12), .5), (te + .25, dict(regard=-10, tete=-6), .2), (L("06") - .1, dict(cap=-40, regard=0, dos=8), .3), (c + .2, dict(cap=-90, dos=14), .25), (f1, dict(x=XF - 2.8), f1 - c)],
        "mael": [(t0, dict(x=24.3, z=-2.0, cap=-90, bas=.05, dos=8, tete=4), .01), (f + .3, dict(x=XF + 1.65), f - Q["ville"] + .6), (L("05") - .5, dict(regard=35), .4), (L("05") + .6, dict(regard=0, tete=14), .3), (te + .2, dict(tete=-6, dos=-2, bas=0., regard=-25), .2), (te + .8, dict(regard=25), .3), (c + .1, dict(regard=0, bas=.06, dos=14), .25), (f1, dict(x=XF - 1.5), f1 - c)],
        "frere": [(t0, dict(x=XF, z=ZF_, cap=-90, tete=10), .01), (f, dict(G=(.42, 1.30, .30), cap=-60), .25), (te + .1, dict(cap=10, tete=-22), .22), (c, dict(G=R), .3)]}, marche=1.); fini("ville", t0, A)
# ================================================================== l'escalier : tous les deux, les ombres derrière (les mêmes marches dans etages.ts)
if oui("monte"):
    t0 = Q["monte"] - .3; f = Q["palier"] + .3; C_ = dict(dos=15, tete=-8, cap=-90); A = troupe(t0, f, {
        "iris": [(t0, dict(x=6.6, z=-2.1, **C_), .01), (f, dict(x=-6.6), f - t0), (t0 + 2.3, dict(regard=28), .3), (t0 + 3.0, dict(regard=0), .3)],
        "mael": [(t0, dict(x=7.7, z=-3.0, **C_), .01), (f, dict(x=-5.5), f - t0), (t0 + 1.9, dict(regard=-30), .3), (t0 + 2.6, dict(regard=0), .3)]}, marche=0., marches=Marches(6., -1, .36, .2, 60)); fini("monte", t0, A)
# ================================================================== les rouages : elle s'arrête et se retourne, il hésite, il y va
if oui("palier"):
    t0 = Q["palier"] - .3; l, f = L("08"), Q["stop"] + .3; A = troupe(t0, f, {
        "iris": [(t0, dict(x=1.2, z=-2.6, cap=-90, dos=14), .01), (t0 + 1.3, dict(x=-3.4), 1.3), (l - .1, dict(cap=78, dos=6), .35), (l + .3, dict(G=(.24, 1.30, .36), D=(-.24, 1.30, .36)), .3)],
        "mael": [(t0, dict(x=2.5, z=-3.5, cap=-90, dos=14), .01), (t0 + 1.6, dict(x=-5.4), 1.6), (l + .1, dict(cap=60, dos=0), .4), (l + 1.0, dict(cap=-90, dos=14), .4), (f, dict(x=-10.2, z=-3.0), f - l - 1.0)]}, marche=1.); fini("palier", t0, A)
# ================================================================== dehors, tout en haut : il finit de monter seul
if oui("haut"):
    t0 = Q["haut"] - .3; f = Q["tour"] + .3; A = troupe(t0, f, {
        "mael": [(t0, dict(x=-7.2, z=-2.6, cap=90, dos=14, tete=-8), .01), (f, dict(x=6.9), f - t0), (t0 + 1.9, dict(regard=-34, tete=4), .3), (t0 + 2.6, dict(regard=0, tete=-12), .3)]}, marche=0., marches=Marches(-6., 1, .36, .2, 30)); fini("haut", t0, A)
# ================================================================== ce qu'elle raconte : Minuit ne peut pas prendre son ombre ; si Maël tombe, elle la donnera
if oui("toit"):
    t0 = L("12") + 1.0; b = L("13") + 1.3; A = troupe(t0, F("13") + .2, {
        "minuit": [(t0, dict(x=-1.75, z=0., cap=90, tete=14), .01), (t0 + 1.0, dict(D=(-.25, 1.05, .62), dos=20, tete=16), .9), (t0 + 2.1, dict(D=(-.42, 1.45, .20), dos=-6, tete=4), .18), (b, dict(D="repos", dos=4, tete=16), .6), (b + 1.3, dict(G=(.25, 1.15, .62), dos=14), .9)],
        "elma": [(t0, dict(x=1.0, z=.1, cap=-90, tete=-18), .01), (t0 + 1.0, dict(dos=-6, G=(.16, 1.2, .30), D=(-.16, 1.2, .30)), .6), (t0 + 2.3, dict(dos=4), .3), (b, dict(G=R, D=R, tete=6), .5), (b + 1.3, dict(D=(-.14, 1.35, .46), dos=6, tete=-10), .8)],
        "mael": [(t0, dict(x=1.95, z=1.0, cap=-90, **GEN, dos=46, tete=14, G=(.24, .62, .34), D=(-.24, .62, .34)), .01), (b + 1.5, dict(tete=-20, dos=34), .7)]}); fini("toit", t0, A)
# ================================================================== la vitre : elle court vers lui, elle s'arrête ; il frappe ; elle avoue
if oui("cadran"):
    t0 = Q["tour"] - .3; to, v1, v2, v3, v4, y, fr = (Q[k] for k in ("tour", "v1", "v2", "v3", "v4", "yeux", "front")); A = troupe(t0, Q["bond"] + .4, {
        "mael": [(t0, dict(x=-7.6, z=-3.6, cap=-110, dos=14, bas=.04), .01), (to + 1.5, dict(x=XV + .1, z=-5.64), 1.6), (to + 1.6, dict(cap=178, dos=4, bas=0., **VITRE, tete=6), .4), (L("10") + .6, dict(tete=14, dos=8), .5), (F("10") - .4, dict(tete=-2, dos=0, G=R, D=R), .4), *frappe(v1), *frappe(v2), *frappe(v3), *frappe(v4), (v4 + .7, dict(D=(-.20, 1.36, .44), G=(.22, 1.40, .44), tour=0, dos=22, tete=10), .5), (y + .4, dict(cap=130, dos=6, tete=-4, G=R), .4), (fr + .5, dict(cap=178, **VITRE, tete=16, dos=8), .5), (L("12") + 2.6, dict(tete=20), .5), (F("12") + .6, dict(tete=24, dos=14), .6), (F("13") - 1.1, dict(D=(-.22, 1.14, .40), dos=20), .7), (F("13") + .6, dict(D=(-.20, .96, .34), G=(.20, 1.10, .38), tete=28), .8)],
        "elma": [(t0, dict(x=XV + .5, z=-8.75, cap=150, tete=10), .01), (L("09") - .25, dict(cap=10, tete=-10), .35), (L("09") + 1.25, dict(x=XV, z=-6.99, cap=0), 1.1), (L("09") + 1.3, dict(**VITRE, tete=-18), .3), (L("10") - .1, dict(z=-7.25, G=(.16, 1.10, .30), D=(-.16, 1.10, .30), dos=-4, tete=-10), .5), (L("10") + 1.4, dict(z=-6.99, tete=-16), .3), *tape(L("10") + 1.5, v4 + .3), (v4 + .6, dict(G=(.18, 1.44, .42), D=(-.18, 1.44, .42), tete=-14), .3), (L("12") - .2, dict(dos=14, tete=10, z=-7.02), .7), (L("12") + 2.5, dict(tete=-14, dos=6), .5), (L("13") + .2, dict(tete=12, dos=14), .6), (L("13") + 1.6, dict(tete=-16, dos=6), .5), (F("13") - 1.2, dict(G=(.10, 1.20, .28), D=(-.10, 1.20, .28), tete=-6), .5), (F("13") + .2, dict(tete=18, dos=12), .6)]}); fini("cadran", t0, A)
# ================================================================== clac : Plume ; la promesse, la main contre la vitre
if oui("promesse"):
    t0 = Q["submerge"] + .3; b, pr, m1, m2 = Q["bol"], Q["promesse"], Q["main1"], Q["main2"]; A = troupe(t0, Q["seule"] + .3, {
        "mael": [(t0, dict(x=XV + .1, z=-5.3, cap=20, **GEN, dos=40, tete=10, G=(.24, 1.30, .30), D=(-.24, 1.30, .30)), .01), (b + .5, dict(dos=14, tete=-10, G=(.20, 1.02, .30), D=(-.20, 1.02, .30)), .5), (L("14") - .5, dict(gen=0., bas=0., dos=4, tete=-2, cap=40, G=R, D=R), .8), (L("14") + 2.4, dict(tete=6), .5), (F("14") + .3, dict(tete=14), .5), (pr + .5, dict(cap=178, z=-5.64, tete=12), .9), (m1, dict(D=(-.16, 1.34, .46)), .5), (L("15") + 1.9, dict(tete=8, dos=6), .5), (F("15") + .2, dict(dos=10, tete=16), .5)],
        "elma": [(t0, dict(x=XV, z=-6.99, cap=0, **VITRE, tete=-14), .01), (b + .8, dict(G=(.14, 1.14, .32), D=(-.14, 1.14, .32), tete=-6), .6), (pr + 1.0, dict(tete=-18), .5), (m2 + .1, dict(z=-6.72), 2.0), (m2, dict(G=(.14, 1.66, .44)), .5), (F("15") + .2, dict(tete=-12, dos=6), .5)],
        "plume": [(t0, dict(x=-5.0, z=-3.6, cap=-82, **BOL, **DOS), .01), (b - .55, dict(x=-9.9, z=-2.9), b - .75 - t0), (b - .25, dict(cap=-20), .4), (b, dict(dos=34, bas=.10, tete=4, G=(.16, .74, .50), D=(-.16, .74, .50)), .4), (b + .9, dict(dos=4, bas=0., tete=0, G=R, **DOS), .7), (L("14") - .2, dict(cap=-52), .5), (L("14") + 2.2, dict(tete=14), .5), (F("14") - .6, dict(tete=20, dos=10), .6), (pr + .4, dict(cap=-20, tete=6), .7)]}); fini("promesse", t0, A)
# ================================================================== elle fait l'oiseau ; ses mains s'arrêtent, pas lui
if oui("oiseau"):
    t0 = Q["seule"] - .3; ar = Q["arrete"]; A = troupe(t0, Q["duree"] + .1, {
        "elma": [(t0, dict(x=.55, z=-1.0, cap=-85, tete=-10, G=(.10, 1.46, .34), D=(-.10, 1.46, .34)), .01), *[(Q["seule"] + .5 + .21 * i, dict(G=(.20 if i % 2 else .10, 1.52 if i % 2 else 1.44, .34), D=(-.20 if i % 2 else -.10, 1.52 if i % 2 else 1.44, .34)), .19) for i in range(int((L("16") + .9 - Q["seule"] - .5) / .21))], (ar - .1, dict(G=(.14, 1.12, .32), D=(-.14, 1.12, .32)), .5), (ar + .9, dict(tete=-20, dos=-4), .5)]}); fini("oiseau", t0, A)
sys.exit(0 if bon else 1)

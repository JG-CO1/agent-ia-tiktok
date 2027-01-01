"""Le Dernier Prénom, épisode 3 : les trois combats, avec le moteur du duel validé (duel.py : vrais coups captés, corps qui encaissent, téléportations).
   BASE_CMU=<captures> python3 scripts/mouvement/combats_quatre.py duel1|duel2|combat [--planche fichier.jpg]
   T = seconde de l'épisode − T0. E : vers +x, O : vers −x. Iris frappe toujours du côté où son ombre n'est pas."""
import json, os, sys
import duel
from duel import *
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; Q = json.load(open(ici + "paroles-quatre.json"))["reperes"]; E, O = np.pi / 2, -np.pi / 2; duel.ECH.update(costaud=1.16, sami=.97, iris=.98); TELES, VIDES = [], []; quoi = sys.argv[1]
def tete(c, T, u, f, v=0.8, duree=0.5, haut=0.8): c.choc(T, {"crane": u * 13.5 * f + [0, haut, 0], "tete": u * 8.0 * f + [0, haut, 0], "cou": u * 5.2 * f, "torse": u * 3.4 * f, "dos2": u * 1.6 * f, "dos1": u * 0.8 * f, "mainG": [0, -2.5 * f, 0], "mainD": [0, -2.5 * f, 0]}, 0.86, duree, vrille=v * f, torsion=0.45 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 6.4 * f, "dos2": u * 7.4 * f, "bassin": u * 3.8 * f, "torse": u * 1.8 * f + [0, 0.8 * f, 0], "crane": -u * 4.6 * f + [0, -1.6 * f, 0], "tete": -u * 3.6 * f + [0, -1.2 * f, 0], "mainG": -u * 5.5 * f, "mainD": -u * 5.5 * f}, 0.82, duree, torsion=v)
def saute(c, A, Z, clip, tc, vers, xz):
    """il disparaît en A, il est là en Z, déjà dans le geste"""
    TELES.append([c.nom, round(A, 4), round(Z, 4)]); c.joue(clip, [(A + .02, tc - (Z - A - .02)), (Z, tc), (Z + 1.2, tc + 1.2)], vers=vers, ancre=(Z, "bassin", xz), coupe=True)
def rate(T, att, dfn, m, clip, tc, dir, av=.3, ap=.24, fondu=.16, d=(0, 0, 0)):
    """un vrai coup, de toutes ses forces, dans le vide"""
    coup(T, att, dfn, m, "face", clip, [(T - av, tc - av), (T, tc), (T + ap, tc + ap)], dir=dir, force=0, touche=False, ik=0, decale=d, fondu=fondu)
def decolle(c, T, T2, u, v, h, vr=0.0):
    """il quitte le sol : la tête part plus vite que les pieds"""
    Y_ = {"crane": 2.0, "tete": 1.8, "cou": 1.6, "torse": 1.4, "dos2": 1.22, "dos1": 1.1, "bassin": 1.0, "cuisse": .95, "jambe": .53, "pied": .09, "orteil": .03, "clav": 1.5, "bras": 1.4, "avb": 1.2, "main": 1.1}
    c.vole(T, T2, {a: u * v * (.62 + .36 * (Y_.get(a) or Y_[a[:-1]])) + [0, h, 0] for a in ["crane", *J]}, vrille=vr)
def esquive(c, T, cote=0, deg=4, bas=.05, recul=0.0, s=1):
    c.plie(T - .17, deg, bas, .15, .05, .2, cote=cote)
    if recul: c.recule(T - .14, (recul, 0), .07, .15)
GARDE = ("14_01", 19.8)
if quoi == "duel1":
    T0 = Q["duel1"] - .4; L = lambda k: Q[k] - T0; FIN = Q["duel2"] + .3 - T0; M = Combattant("mael", (-.62, 0), E, FIN); K = Combattant("costaud", (.66, 0), O, FIN); k1, k2 = L("k1"), L("k2")
    M.joue(*GARDE[:1], [(0, 19.8), (FIN, 19.8 + FIN)], vers=E, ancre=(0, "bassin", (-.62, 0))); M.danse(.1, k1 - .4); K.joue("14_02", [(0, 15.9), (1.2, 17.1)], vers=O, ancre=(0, "bassin", (.66, 0)))
    for T, (m, cl, tc), dx in zip([x - T0 for x in Q["a1"]], [("poingD", "14_03", 12.02), ("poingG", "14_01", 24.21), ("poingD", "14_02", 15.06)], (.06, .02, .06)): rate(T, K, M, m, cl, tc, O, .36, .26, d=(dx, .08, 0))
    K.joue("14_01", [(Q["a1"][2] - T0 + .3, 19.8), (k1, 20.7)], vers=O, fondu=.3)
    for T, c_, g, b in zip([x - T0 for x in Q["a1"]], (30, -30, 6), (4, 4, 34), (.06, .06, .34)): esquive(M, T, c_, g, b, -.05)
    u = coup(k1, M, K, "poingD", "ventre", "13_17", [(k1 - .30, 18.24), (k1, 18.53), (k1 + .14, 18.68)], dir=E, force=1.9, fondu=.16); K.recule(k1, (.16, 0), .08, .2); ventre(K, k1, u, 1.5); K.plie(k1, 46, .10, .06, .16, .2)
    u = coup(k2, M, K, "poingD", "menton", "17_10", [(k2 - .26, 17.78), (k2, 18.06), (k2 + .3, 18.24), (k2 + .7, 18.6)], dir=E, force=2.6, fondu=.14); decolle(K, k2, k2 + .95, np.array([1., 0, 0]), 4.6, 5.0, -.4)
    M.joue("14_02", [(k2 + .5, 15.9), (FIN, 15.9 + FIN - k2 - .5)], vers=E, fondu=.35); cs, LIEU = [M, K], (10.8, 0, -2.6)
if quoi == "duel2":
    T0 = Q["duel2"] - .3; L = lambda k: Q[k] - T0; FIN = Q["tete"] + .3 - T0; M = Combattant("mael", (-.60, 0), E, FIN); K = Combattant("sami", (.62, 0), O, FIN); h1, h2, h3 = L("h1"), L("h2"), L("h3"); A = [x - T0 for x in Q["a2"]]
    M.joue("14_01", [(0, 20.6), (FIN, 20.6 + FIN)], vers=E, ancre=(0, "bassin", (-.60, 0))); M.danse(.05, h1 - .3, 2.8); K.joue("14_01", [(0, 36.4), (.4, 36.8)], vers=O, ancre=(0, "bassin", (.62, 0)))
    for T, (m, cl, tc) in zip(A, [("poingG", "14_01", 37.09), ("poingD", "14_01", 37.41), ("poingG", "14_01", 24.21), ("poingD", "14_03", 12.02), ("poingG", "14_01", 37.09), ("piedD", "135_07", .99)]): rate(T, K, M, m, cl, tc, O, .26 if m[0] == "p" and m[2] == "i" else .24, .12, .12, d=(.05, .05, 0))
    for T, c_, g, b in zip(A, (28, -28, 24, -30, 28, 0), (2, 2, 4, 2, 4, 40), (.04, .04, .06, .04, .05, .42)): esquive(M, T, c_, g, b)
    K.joue("14_02", [(A[-1] + .2, 15.8), (h3, 15.8 + h3 - A[-1] - .2)], vers=O, fondu=.2, ancre=(h1, "bassin", (.62, 0)))
    u = coup(h1, M, K, "poingG", "cotes", "14_01", [(h1 - .22, 23.99), (h1, 24.21), (h1 + .07, 24.28)], dir=E, force=1.4, fondu=.12); K.recule(h1, (.12, 0), .08, .2); ventre(K, h1, u, 1.1, v=-.4); K.plie(h1, 24, .08, .06, .08, .16, cote=-16)
    u = coup(h2, M, K, "poingD", "face", "13_17", [(h2 - .2, 21.55), (h2, 21.75), (h2 + .08, 21.83)], dir=E, force=1.5, fondu=.12); K.recule(h2, (.14, 0), .08, .2); tete(K, h2, u, 1.2, v=-.75)
    u = coup(h3, M, K, "piedD", "cotes", "135_07", [(h3 - .36, .63), (h3, .99), (h3 + .5, 1.5), (h3 + 1.2, 2.2)], dir=E, force=2.6, fondu=.14); decolle(K, h3, h3 + .95, np.array([1., 0, -.16]), 4.6, 4.4, -.5)
    cs, LIEU = [M, K], (10.8, 0, -2.6)
if quoi == "combat":
    T0 = Q["duel"] - .3; z = lambda x: x - T0; FIN = Q["terre"] + .2 - T0; M = Combattant("mael", (12.0, 0), E, FIN); S = Combattant("iris", (14.6, 0), O, FIN); C, F_, L_, m1, m2, m3 = [z(x) for x in Q["coups"]], [z(x) for x in Q["feintes"]], [z(x) for x in Q["leurres"]], *[z(x) for x in Q["manques"]]; c1, c2, c3, c4 = C
    # il attaque le premier, trois fois ; elle n'est déjà plus là
    M.joue("14_01", [(0, 20.2), (m1, 20.2 + m1)], vers=E, ancre=(0, "bassin", (12.0, 0))); S.joue("105_26", [(0, 3.0), (.01, 3.001), (m1, 3.05)], vers=O, ancre=(0, "bassin", (14.6, 0)))
    def frappe_(T, x, m, cl, tc, v, av): saute(M, T - av - .14, T - av, cl, tc - av, v, (x, 0)); M.joue(cl, [(T - av + .01, tc - av + .01), (T, tc), (T + .3, tc + .3)], vers=v, ancre=(T, "bassin", (x + (.22 if v == E else -.22), 0)), fondu=.05)
    frappe_(m1, 13.4, "D", "14_01", 37.41, E, .26); saute(S, m1 - .07, m1 + .08, "14_02", 16.0, E, (12.3, 0)); frappe_(m2, 13.7, "D", "14_03", 12.02, O, .24); saute(S, m2 - .07, m2 + .08, "14_02", 16.2, O, (15.1, 0)); frappe_(m3, 14.0, "D", "135_07", .99, E, .30); saute(S, m3 - .07, m3 + .10, "14_02", 16.0, E, (11.5, 0))
    S.joue("14_02", [(m3 + .2, 16.0), (F_[0], 16.9)], vers=E, fondu=.2)
    # UN : l'ombre se lève à l'ouest ; il la crève ; elle est à l'est, le pied dans ses côtes ; il part dans les caisses
    M.joue("14_02", [(m3 + .34, 15.9), (L_[0] - .34, 16.8)], vers=O, fondu=.35, ancre=(L_[0] - .36, "bassin", (13.9, 0))); M.joue("14_03", [(L_[0] - .34, 11.68), (L_[0], 12.02), (L_[0] + .14, 12.16)], vers=O, fondu=.16, ancre=(L_[0], "bassin", (13.3, 0))); M.joue("14_02", [(L_[0] + .15, 15.9), (c1 + .1, 16.2)], vers=E, fondu=.26, ancre=(c1, "bassin", (13.3, 0)))
    saute(S, F_[0] + .22, c1 - .40, "135_07", .59, O, (14.75, 0)); u = coup(c1, S, M, "piedD", "cotes", "135_07", [(c1 - .38, .61), (c1, .99), (c1 + .5, 1.5), (c1 + 1.1, 2.1)], dir=O, force=2.2, fondu=.06); decolle(M, c1, c1 + .85, np.array([-1., 0, 0]), 4.5, 3.6, .5); x1 = M.xz(c1 + .85)[0]
    D1 = F_[1] - .15; M.joue("140_08", [(c1 + .85, 1.7), (c1 + 1.0, 2.3), (c1 + 1.3, 3.8), (D1, 5.25)], yaw=cap("140_08", 5.2, E), fondu=.25, dos=True); S.joue("14_01", [(c1 + 1.0, 19.8), (F_[1] + .3, 19.8 + F_[1] - c1 - .7)], vers=O, fondu=.4, ancre=(c1 + 1.5, "bassin", (x1 + 2.5, 0)))
    # DEUX : l'ombre se lève devant lui ; elle est dans son dos, le poing dans le ventre, il décolle sur place
    xa = x1 + .75; M.joue("14_02", [(L_[1] - .36, 14.7), (L_[1], 15.06), (L_[1] + .13, 15.19)], vers=E, fondu=.2, ancre=(L_[1], "bassin", (xa, 0))); M.joue("14_01", [(L_[1] + .15, 21.0), (c2 + .1, 21.4)], vers=O, fondu=.26, ancre=(c2, "bassin", (xa, 0)))
    saute(S, F_[1] + .22, c2 - .32, "13_17", 18.21, E, (xa - 1.05, 0)); u = coup(c2, S, M, "poingD", "ventre", "13_17", [(c2 - .31, 18.22), (c2, 18.53), (c2 + .16, 18.69), (c2 + .6, 19.1)], dir=E, force=2.3, fondu=.05); ventre(M, c2, u, 1.7); M.plie(c2, 62, .0, .05, .30, .3); M.recule(c2, (.55, 0), .2, .5); t = np.arange(M.N) * DT; q = np.clip((t - c2 - .02) / .56, 0, 1); M.H[:, 1] += .62 * 4 * q * (1 - q); M.pied[(t > c2) & (q < 1)] = 0
    M.joue("139_17", [(c2 + .50, 2.75), (c2 + 1.0, 3.1), (c2 + 2.4, 3.7), (F_[2], 4.9)], vers=E, fondu=.35); M.tient(c2 + .3, c2 + 2.6, "G", "ventre", .18); xb = xa + .6; S.joue("14_02", [(c2 + .7, 15.9), (c2 + 1.2, 16.4)], vers=E, fondu=.3); saute(S, c2 + 1.5, c2 + 1.66, "14_01", 19.9, O, (xb + 2.4, 0)); S.joue("14_01", [(c2 + 1.7, 19.95), (F_[2] + .3, 19.95 + F_[2] - c2 - 1.4)], vers=O, fondu=.1)
    # TROIS : encore l'ombre ; elle tourne sur elle-même, le talon dans la mâchoire, il racle toute la rue
    M.joue("14_03", [(L_[2] - .36, 29.47), (L_[2], 29.83), (L_[2] + .13, 29.96)], vers=E, fondu=.2, ancre=(L_[2], "bassin", (xb + .25, 0))); M.joue("14_01", [(L_[2] + .15, 21.0), (c3 + .1, 21.4)], vers=O, fondu=.26, ancre=(c3, "bassin", (xb + .25, 0)))
    saute(S, F_[2] + .22, c3 - .44, "135_07", 3.24, E, (xb - .95, 0)); u = coup(c3, S, M, "piedG", "cotes", "135_07", [(c3 - .42, 3.26), (c3, 3.68), (c3 + .5, 4.2), (c3 + .9, 4.6)], dir=E, force=2.5, fondu=.06); xc = 15.05; M.recule(c3, (xc - xb - .25, 0), .26, 1.1); ventre(M, c3, u, 1.5, .6, v=.5); M.plie(c3, 48, .24, .08, .5, .5, cote=10)
    M.joue("139_17", [(c3 + .24, 2.75), (c3 + .7, 3.0), (c4 - .75, 3.5), (c4 - .2, 4.4)], vers=O, fondu=.34); M.tient(c3 + .3, c4 - .9, "G", "cotes", .2); M.plie(c3 + 1.0, 14, .12, .3, 1.0, .5)
    # QUATRE : elle marche vers lui, sans se presser
    S.joue("105_26", [(c3 + .95, 3.0), (c4 - .55, 3.0 + c4 - c3 - 1.5)], vers=E, fondu=.4, ancre=(c4 - .6, "bassin", (xc - 1.7, 0))); M.joue("14_01", [(c4 - .62, 21.4), (c4 + .1, 22.1)], vers=O, fondu=.4, ancre=(c4, "bassin", (xc, 0)))
    u = coup(c4, S, M, "poingD", "menton", "17_10", [(c4 - .50, 17.58), (c4 - .22, 17.86), (c4, 18.06), (c4 + .35, 18.2), (c4 + 1.4, 18.6)], dir=E, force=3, fondu=.22); decolle(M, c4, c4 + 1.15, np.array([1., 0, 0]), 6.0, 4.3, .5); cs, LIEU = [M, S], (0, 0, -3.3)
    print("  repères : caisses", round(x1, 2), "deux", round(xa, 2), "trois", round(xb, 2), "il retombe", np.round(M.xz(c4 + 1.15), 2))
rep = {k: float(v) for k, v in {}.items()}; R = cuire(cs, place=LIEU)
vrais = [q for q in COUPS if q["force"] > 0]
for q in vrais: q["p"] = [round(float(x), 3) for x in q["p"]]; q["T"] = round(float(q["T"]), 4)
duel.COUPS[:] = vrais
o = {"fps": FPS, "os": J, "parents": PAR, "repos": REPOS.round(4).tolist(), "coups": vrais, "reperes": {}, "pistes": {}, "teles": TELES}
for n, (D, H) in R.items():
    q = quat(D)
    for i in range(1, len(q)): q[i] = np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])
    import base64; o["pistes"][n] = {"n": len(q), "q": base64.b64encode(np.clip(np.round(q * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(H * 1000).astype("<i2").tobytes()).decode()}
if quoi == "combat":   # Plume regarde, sur le trottoir : il est joué par acteur.py
    from acteur import Acteur
    l = lambda k: z(Q[k]); P = Acteur("plume", int((FIN + .1) * FPS), [(0, dict(x=15.4, z=-6.7, cap=-25, tete=4, G=(.21, 1.08, .36), D=(-.15, 1.02, -.21)), .01), (l("L16") - .15, dict(dos=14, D=(-.30, 1.36, .40), tete=-4), .3), (l("F16") + .4, dict(D=(-.15, 1.02, -.21), dos=4), .5)], .88, parle=[(l("L16"), l("F16"))]); q = quat(P.Dm)
    for i in range(1, len(q)): q[i] = np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])
    o["pistes"]["plume"] = {"n": len(q), "q": base64.b64encode(np.clip(np.round(q * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(P.H * 1000).astype("<i2").tobytes()).decode()}
json.dump(o, open(f"{ici}quatre-{quoi}.json", "w")); print("cuit :", quoi)
if "--planche" in sys.argv:
    import planche as pl; pl.COUL.update(costaud=((20, 150, 150), (0, 80, 80)), sami=((30, 160, 100), (0, 90, 50))); pl.ECHELLE = dict(costaud=1.16); pas = .1 if quoi != "combat" else .15
    pl.planche(R, list(np.arange(0, FIN, pas)), sys.argv[sys.argv.index("--planche") + 1], 12, marques=vrais)

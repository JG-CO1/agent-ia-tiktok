"""Le Dernier Prénom, épisode 6 : LE GRAND COMBAT, version 2 (Gabriel : « pas assez violent », « on ne suit pas », « la chute est molle »).
   Quatorze gros coups au lieu de trente-neuf : on voit qui frappe, d'où, et ce que ça casse. Ils se battent en tombant. Moteur : duel.py, outils : coups.py.
   BASE_CMU=<captures> python3 scripts/mouvement/combats_final.py toit|air|rouages [--planche fichier.jpg]
   b(n) : n demi-temps de la funk (176 à la minute) depuis le début du combat ; tous les coups tombent dessus. E : vers +x, O : vers −x."""
from coups import *
b = lambda n: n * 30 / 176
REP = dict(coup0=b(12), gifle=b(18), tour=b(23), retour=b(36), monte=b(40), ting=b(48), pied=b(52), air=b(56), a1=b(60), a2=b(64), a3=b(69), a4=b(75), rouages=b(81), leve=b(94), r=[b(97), b(101), b(105), b(109)], mega=b(115), roue=b(121), ting2=b(127), M=b(133), A=b(139), E=b(145), ko=b(149), fin=b(149) + 6.6)
duel.ECH["minuit"] = 1.32; quoi = sys.argv[1]; P_ = {"D": ("poingD", "14_01", 37.41, .24), "G": ("poingG", "14_01", 37.09, .24), "g": ("poingG", "14_01", 24.21, .24), "d": ("poingD", "14_03", 12.02, .26), "pied": ("piedD", "135_07", .99, .36), "ventre": ("poingD", "13_17", 18.53, .30), "menton": ("poingD", "17_10", 18.06, .28)}
def donne(T, a, d, k, ou, v, f, suite=.45, fondu=.14, decale=(0, 0, 0)):
    m, cl, tc, av = P_[k]; return coup(T, a, d, m, ou, cl, [(T - av, tc - av), (T, tc), (T + .1, tc + .1), (T + suite, tc + .1 + .6 * (suite - .1))], dir=v, force=f, fondu=fondu, decale=decale)
def garde(c, t0, t1, v, x=None, clip="14_02", tc=15.9, fondu=.35): c.joue(clip, [(t0, tc), (t1, tc + min(t1 - t0, 1.3))], vers=v, fondu=fondu, **(dict(ancre=(t0 + .3, "bassin", (x, 0))) if x is not None else {}))
def soul(c, T, h, a=.3, l=.25): t = np.arange(c.N) * DT; k = lisse(1 - (T - t) / a) * (t <= T) + lisse(1 - (t - T) / l) * (t > T); c.H[:, 1] += h * k; c.pied[k > .03] = 0
def releve(c, t0, t1, v): c.joue("140_08", [(t0, 1.7), (t0 + .15, 2.3), (t0 + .45 * (t1 - t0), 3.8), (t1, 5.25)], yaw=cap("140_08", 5.2, v), fondu=.25, dos=True)
def ecrit(noms, T0):
    """les repères (secondes du combat) et le zéro de la scène, lus par final.ts"""
    f = f"{ICI}final-{quoi}.json"; o = json.load(open(f)); o["reperes"] = {**{k: (v if isinstance(v, list) else round(v, 4)) for k, v in REP.items()}, "zero": T0, **noms}; json.dump(o, open(f, "w"))
if quoi == "toit":   # il charge ; son poing ne fait rien ; une gifle, il traverse une tour ; il revient : le ventre, le menton
    T0 = 0; FIN = REP["air"] + .3; c0, gi, re, mo = [REP[k] for k in ("coup0", "gifle", "retour", "monte")]; N = Combattant("minuit", (1.0, 0), O, FIN); M = Combattant("mael", (-6, 0), E, FIN)
    N.joue("105_26", [(0, 3.0), (.01, 3.001), (c0 + .5, 3.1)], vers=O, ancre=(0, "bassin", (1.0, 0))); M.joue("127_03", [(0, .95), (c0 - .26, 2.68)], vers=E, ancre=(c0 - .26, "bassin", (-.95, 0)))
    u = donne(c0, M, N, "d", "face", E, 2.4, .9); soul(M, c0, .62, .34, .3); tete(N, c0, u, .28, duree=.3)                     # il ne bouge pas
    u = donne(gi, N, M, "g", "face", O, 2.7, .8, .2); decolle(M, gi, gi + 1.05, np.array([-1., 0, 0]), 8.2, 3.9, .7); x1 = M.xz(gi + 1.05)[0]
    garde(N, gi + .8, re - .6, O); releve(M, gi + 1.15, re - .75, E); xn = N.xz(re)[0]
    saute(M, re - .62, re - .44, "13_17", 18.08, E, (xn - 1.0, 0)); u = donne(re, M, N, "ventre", "ventre", E, 2.5, .5, .06); ventre(N, re, u, 1.7); N.plie(re, 54, .12, .05, .3, .2); N.recule(re, (.45, 0), .1, .3)
    u = donne(mo, M, N, "menton", "menton", E, 3.0, .9, .14); soul(M, mo, .30, .26, .5); decolle(N, mo, mo + 1.05, np.array([1., 0, 0]), 2.6, 5.6, -.5); garde(M, mo + .9, FIN, E)
    saute(N, mo + .82, mo + .98, "14_02", 16.0, O, (M.xz(mo + 1)[0] + 3.3, 0)); N.joue("105_26", [(mo + .99, 3.0), (REP["pied"] - .3, 3.08), (FIN, 3.1)], vers=O, fondu=.12); N.plie(REP["pied"] - .1, 40, .34, .1, .2, .5)
    print("  repères : il s'écrase en x =", round(x1, 2), "; à la fin Maël", round(M.xz(FIN - .1)[0], 2), "Minuit", round(N.xz(FIN - .1)[0], 2)); cs, LIEU, noms = [M, N], (-15, 0, -1), dict(xtour=round(float(x1) - 15, 2))
if quoi == "air":   # ils tombent, et ils continuent
    T0 = REP["air"] - .2; z = lambda k: REP[k] - T0; FIN = z("rouages") + .3; a1, a2, a3, a4 = [z(k) for k in ("a1", "a2", "a3", "a4")]; M = Combattant("mael", (-1.0, 0), E, FIN); N = Combattant("minuit", (1.0, 0), O, FIN)
    M.joue("14_01", [(0, 20.6), (a1, 21.3)], vers=E, ancre=(0, "bassin", (-.75, 0))); N.joue("14_02", [(0, 15.9), (a1, 16.6)], vers=O, ancre=(0, "bassin", (.75, 0)))
    u = donne(a1, M, N, "D", "face", E, 2.0, .35); soul(M, a1, .6, .3, .3); tete(N, a1, u, 1.3); u = donne(a2, M, N, "pied", "cotes", E, 2.3, .5); ventre(N, a2, u, 1.6, v=.4); N.plie(a2, 30, 0, .05, .15, .2)
    u = donne(a3, N, M, "ventre", "ventre", O, 2.4, .5, .16); ventre(M, a3, u, 1.8); M.plie(a3, 60, 0, .05, .35, .3); u = donne(a4, N, M, "d", "face", O, 3.0, .8, .16); decolle(M, a4, a4 + .5, np.array([-1., 0, 0]), .9, 1.6, .6); cs, LIEU, noms = [M, N], (0, 0, 0), {}
if quoi == "rouages":   # il s'écrase ; il se relève en feu ; quatre coups, un cinquième ; et Minuit revient
    T0 = REP["rouages"] - .3; z = lambda x: x - T0; FIN = REP["fin"] + .2 - T0; M = Combattant("mael", (0, 0), E, FIN); N = Combattant("minuit", (3.6, 0), O, FIN); R_ = [z(x) for x in REP["r"]]; me, lm, la, le, ko = [z(REP[k]) for k in ("mega", "M", "A", "E", "ko")]
    M.joue("140_08", [(0, 2.2), (z(REP["leve"]) - 1.5, 2.45), (z(REP["leve"]) - .55, 3.8), (z(REP["leve"]), 5.25)], yaw=cap("140_08", 5.2, E), ancre=(0, "bassin", (0, 0))); N.joue("105_26", [(0, 3.0), (.01, 3.001), (R_[0], 3.15)], vers=O, ancre=(0, "bassin", (3.6, 0)))
    saute(M, R_[0] - .44, R_[0] - .28, "14_01", 23.93, E, (2.7, 0))
    for T, k, ou, f in zip(R_, ("g", "D", "pied", "ventre"), ("cotes", "face", "cotes", "ventre"), (1.9, 2.0, 2.3, 2.5)):
        u = donne(T, M, N, k, ou, E, f, .42, .12); N.recule(T, (.42, 0), .08, .2)
        if ou == "face": soul(M, T, .62, .26, .24); tete(N, T, u, 1.4, v=-.7)
        else: ventre(N, T, u, 1.5, v=.4 if k == "g" else 0); N.plie(T, 34 if k != "ventre" else 56, .08, .05, .14 if k != "ventre" else .5, .2)
    u = donne(me, M, N, "menton", "menton", E, 3.0, 1.0, .2); soul(M, me, .45, .3, .5); decolle(N, me, me + 1.02, np.array([1., 0, -.34]), 7.4, 3.9, -.6); xg = N.xz(me + 1.02); garde(M, me + 1.0, lm - .7, E); xm = M.xz(lm - .5)[0]
    # il est déjà là, sans une marque
    saute(N, lm - .62, lm - .44, "13_17", 18.08, O, (xm + 1.15, 0)); u = donne(lm, N, M, "ventre", "ventre", O, 2.6, .6, .06); ventre(M, lm, u, 2.0); M.plie(lm, 66, .0, .05, .4, .3); M.recule(lm, (-.5, 0), .2, .5); t = np.arange(M.N) * DT; q = np.clip((t - lm - .02) / .62, 0, 1); M.H[:, 1] += .85 * 4 * q * (1 - q); M.pied[(t > lm) & (q < 1)] = 0
    u = donne(la, N, M, "pied", "cotes", O, 2.7, .8, .2); decolle(M, la, la + .62, np.array([-1., 0, .05]), 5.2, 2.0, .5); xa = M.xz(la + .62)[0]; M.joue("139_17", [(la + .62, 2.75), (le - .1, 3.1)], vers=E, fondu=.3)
    saute(N, le - .66, le - .48, "135_07", .52, O, (xa + 1.25, 0)); u = donne(le, N, M, "pied", "ventre", O, 2.8, .5, .08); decolle(M, le, le + 1.3, np.array([-1., 0, 0]), .25, 7.0, .3)
    xk = M.xz(ko)[0]; TELES.append(["minuit", round(ko - .48, 4), round(ko - .33, 4)]); N.joue("14_03", [(ko - .32, 11.70), (ko, 12.02), (ko + .3, 12.2)], vers=O, ancre=(ko, "bassin", (xk + .8, 0)), coupe=True)
    u = coup(ko, N, M, "poingD", "nuque", "14_03", [(ko - .30, 11.72), (ko, 12.02), (ko + .3, 12.2)], dir=O, force=3.2, fondu=.06); hk = float(M.H[int(ko * FPS), 1]); soul(N, ko, max(0., (hk - 1.9) / 1.32 + .22), .5, .28); decolle(M, ko, ko + .9, np.array([-1., 0, 0]), .8, -8., .2); N.joue("105_26", [(ko + .5, 3.0), (FIN, 3.3)], vers=O, fondu=.5)
    print("  repères : roue", np.round(xg, 2), "; M", round(xm, 2), "A", round(xa, 2), "KO", round(xk, 2)); cs, LIEU, noms = [M, N], (-18, 0, -1), dict(roue_=REP["roue"], roue=[round(float(xg[0]) - 18, 2), round(float(xg[1]) - 1, 2)])
cuit(cs, LIEU, f"final-{quoi}", (), .17, FIN, dict(minuit=1.32)); ecrit(noms, T0)
if quoi == "air":   # toute la paire tourne sur elle-même en tombant ; au dernier coup, il part devant
    f = f"{ICI}final-air.json"; o = json.load(open(f)); n = o["pistes"]["mael"]["n"]; t = np.arange(n) * DT; th = np.radians(-28 * lisse(t / a1) + 388 * lisse((t - a1) / (a4 - a1))); c0 = np.array([0, 1.25])
    def pt(x, y, a): dx, dy = x, y - c0[1]; return dx * np.cos(a) - dy * np.sin(a), c0[1] + dx * np.sin(a) + dy * np.cos(a)
    for k, e in (("mael", 1.0), ("minuit", 1.32)):
        p = o["pistes"][k]; q = np.frombuffer(base64.b64decode(p["q"]), "<i2").reshape(n, 22, 4) / 32767; H = np.frombuffer(base64.b64decode(p["h"]), "<i2").reshape(n, 3) / 1000; r = np.stack([0 * th, 0 * th, np.sin(th / 2), np.cos(th / 2)], -1)[:, None]
        x1, y1, z1, w1 = np.moveaxis(r, -1, 0); x2, y2, z2, w2 = np.moveaxis(q, -1, 0); Q2 = np.stack([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2], -1)
        x, y = pt(H[:, 0], H[:, 1] * e, th); H2 = np.stack([x, y / e, H[:, 2]], 1); 
        if k == "mael": H2[:, 1] -= 13 * np.maximum(t - a4 - .12, 0) ** 1.6
        for i in range(1, n): Q2[i] = np.where((Q2[i] * Q2[i - 1]).sum(-1, keepdims=True) < 0, -Q2[i], Q2[i])
        o["pistes"][k] = {"n": n, "q": base64.b64encode(np.clip(np.round(Q2 * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(H2 * 1000).astype("<i2").tobytes()).decode()}
    for c in o["coups"]: a = float(np.interp(c["T"], t, th)); c["p"][0], c["p"][1] = [round(float(v), 3) for v in pt(c["p"][0], c["p"][1], a)]; ux, uy = c["u"][0], c["u"][1]; c["u"][0], c["u"][1] = round(float(ux * np.cos(a) - uy * np.sin(a)), 3), round(float(ux * np.sin(a) + uy * np.cos(a)), 3)
    json.dump(o, open(f, "w"))

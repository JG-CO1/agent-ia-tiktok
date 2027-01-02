"""Le Dernier Prénom, épisode 6 : LE GRAND COMBAT, version 3 (Gabriel : « on comprend rien », « plus d'émotions », « le boss final stylé », « des vrais coups », « des paroles »).
   Quatre temps : 1. il esquive les mains dans le dos, un doigt, un coup de pied ; 2. Maël le touche, alors il se bat vraiment : trois coups, le cadran casse ; 3. la chute, Elma crie, il se relève ;
   4. Minuit sort de la fumée et reprend le M, le A, le Ë. Moteur : duel.py, outils : coups.py.
   BASE_CMU=<captures> python3 scripts/mouvement/combats_final.py toit|air|rouages|trou|victoire [--planche fichier.jpg]
   b(n) : n demi-temps de la funk (176 à la minute) depuis le début du combat ; tous les coups tombent dessus. E : vers +x, O : vers −x."""
from coups import *
b = lambda n: n * 30 / 176
REP = dict(coup0=b(20), e=[b(24), b(26), b(28)], doigt=b(30), gifle=b(39), tour=b(44), retour=b(58), monte=b(62), ting=b(68), k1=b(72), k2=b(76), k3=b(80), air=b(84), rouages=b(98), leve=b(127), atk=b(131), r=[b(135), b(139), b(143), b(147)], mega=b(153), roue=b(159), ting2=b(167), M=b(175), A=b(181), E=b(187), ko=b(193), fin=b(193) + 5.4)
duel.ECH["minuit"] = 1.32; duel.ECH["elma"] = .68; quoi = sys.argv[1]; P_ = {"D": ("poingD", "14_01", 37.41, .24), "G": ("poingG", "14_01", 37.09, .24), "g": ("poingG", "14_01", 24.21, .24), "d": ("poingD", "14_03", 12.02, .26), "pied": ("piedD", "135_07", .99, .36), "face_": ("piedD", "135_04", 3.12, .4), "ventre": ("poingD", "13_17", 18.53, .30), "menton": ("poingD", "17_10", 18.06, .28)}
def donne(T, a, d, k, ou, v, f, suite=.45, fondu=.14, decale=(0, 0, 0)):
    m, cl, tc, av = P_[k]; return coup(T, a, d, m, ou, cl, [(T - av, tc - av), (T, tc), (T + .1, tc + .1), (T + suite, tc + .1 + .6 * (suite - .1))], dir=v, force=f, fondu=fondu, decale=decale)
def manque(T, att, dfn, k, Tref, v):
    """un vrai coup, là où la tête était : elle n'y est plus"""
    m, cl, tc, av = P_[k]; u = u2(v); ou = lambda t: grand(dfn.nom, np.array([dfn.xz(t)[0], 0, dfn.xz(t)[1]]), cible(dfn, t, "face", u)); rate(T, att, dfn, m, cl, tc, v, av=.2, ap=.13, fondu=.1, d=tuple(ou(Tref) - ou(T)))
def dans_le_vide(T, att, dfn, k, v, xt):
    """un vrai coup, de tout son corps, dont le poing finit en x = xt : l'autre n'y est plus"""
    m, cl, tc, av = P_[k]; u = u2(v); c = grand(dfn.nom, np.array([dfn.xz(T)[0], 0, dfn.xz(T)[1]]), cible(dfn, T, "face", u)); rate(T, att, dfn, m, cl, tc, v, av=.22, ap=.1, fondu=.1, d=(xt - c[0], 0, -c[2]))
def garde(c, t0, t1, v, x=None, clip="14_02", tc=15.9, fondu=.35): c.joue(clip, [(t0, tc), (t1, tc + min(t1 - t0, 1.3))], vers=v, fondu=fondu, **(dict(ancre=(t0 + .3, "bassin", (x, 0))) if x is not None else {}))
def soul(c, T, h, a=.3, l=.25): t = np.arange(c.N) * DT; k = lisse(1 - (T - t) / a) * (t <= T) + lisse(1 - (t - T) / l) * (t > T); c.H[:, 1] += h * k; c.pied[k > .03] = 0
def flotte(c, t0, t1, h):
    """il descend sans toucher terre, de h mètres, entre t0 et t1"""
    t = np.arange(c.N) * DT; k = 1 - lisse((t - t0) / (t1 - t0)); c.H[:, 1] += h * k; c.pied[k > .02] = 0
def releve(c, t0, t1, v): c.joue("140_08", [(t0, 1.7), (t0 + .15, 2.3), (t0 + .45 * (t1 - t0), 3.8), (t1, 5.25)], yaw=cap("140_08", 5.2, v), fondu=.25, dos=True)
def marteau(N, M, T, v):
    """il est déjà au-dessus : le poing sur la nuque, et l'autre s'écrase (N frappe M)"""
    ea, ed = duel.ECH.get(N.nom, 1.), duel.ECH.get(M.nom, 1.); xk, zk = M.xz(T); s = -1 if v == O else 1; TELES.append([N.nom, round(T - .48, 4), round(T - .33, 4)]); N.joue("14_03", [(T - .32, 11.70), (T, 12.02), (T + .3, 12.2)], vers=v, ancre=(T, "bassin", (xk - s * .8, zk)), coupe=True)
    u = coup(T, N, M, "poingD", "nuque", "14_03", [(T - .30, 11.72), (T, 12.02), (T + .3, 12.2)], dir=v, force=3.2, fondu=.06); hk = float(M.H[int(T * FPS), 1]); soul(N, T, max(0., ((hk + .9) * ed - 1.9 * ea) / ea + .22), .5, .28); decolle(M, T, T + .9, np.array([float(s), 0, 0]), .8, -8., .2); return xk
def ecrit(noms, T0):
    """les repères (secondes du combat) et le zéro de la scène, lus par final.ts"""
    f = f"{ICI}final-{quoi}.json"; o = json.load(open(f)); o["reperes"] = {**{k: (v if isinstance(v, list) else round(v, 4)) for k, v in REP.items()}, "zero": T0, **noms}; json.dump(o, open(f, "w"))
DG, DD = (.13, .97, -.2), (-.13, .97, -.2)   # les mains dans le dos
if quoi == "toit":   # 1. il court ; rien ; trois coups dans le vide ; un doigt ; un coup de pied, il traverse une tour. 2. il revient : le ventre, le menton ; alors Minuit se bat : le dos, le menton, et d'en haut
    T0 = 0; FIN = REP["air"] + .3; c0, dg, gi, re, mo, k1, k2, k3 = [REP[k] for k in ("coup0", "doigt", "gifle", "retour", "monte", "k1", "k2", "k3")]; e1, e2, e3 = REP["e"]
    N = Combattant("minuit", (1.0, 0), O, FIN); L = Combattant("elma", (6.2, -3.6), O, FIN)
    # trois coups, trois fois il n'est plus là : un pas derrière, puis dans le dos de Maël, puis devant lui, le doigt levé
    N.pose_cles([(-.5, dict(x=0), .01), (0, dict(G=DG, D=DD, tete=4), .3), (e1 - .02, dict(x=1.4), .03), (e2 - .02, dict(x=-.7, cap=180), .03), (e3 - .02, dict(x=1.5, cap=0), .03), (dg - .03, dict(G=(.05, 1.18, .52), tour=16, tete=8), .15)], O); TELES.extend([["minuit", round(e - .11, 4), round(e + .05, 4)] for e in (e1, e2, e3)])
    L.pose_cles([(0, dict(G=(.09, 1.16, .2), D=(-.09, 1.16, .2), tete=-4), .3), (gi + .3, dict(G=(.07, 1.5, .17), D=(-.07, 1.5, .17), dos=10, tete=-10), .25), (re - .2, dict(G=(.09, 1.2, .2), D=(-.09, 1.2, .2), dos=0), .5), (k3 + .1, dict(G=(.3, 1.5, .3), D=(-.3, 1.5, .3), dos=16, bas=.06), .2)], O)
    tr = c0 - .26 - 1.79; m_ = Combattant("mael", (0, 0), E, 5); m_.joue("127_03", [(tr, .95), (c0 - .26, 2.68)], vers=E, ancre=(c0 - .26, "bassin", (-.15, 0))); p0 = m_.xz(tr)
    M = Combattant("mael", p0, E, FIN); M.joue("14_01", [(0, 20.6), (tr, 20.6 + tr)], vers=E, ancre=(tr, "bassin", p0)); M.joue("127_03", [(tr, .95), (c0 - .26, 2.68)], vers=E, ancre=(c0 - .26, "bassin", (-.15, 0)))
    u = donne(c0, M, N, "d", "face", E, 2.4, .35); soul(M, c0, .62, .34, .3); tete(N, c0, u, .2, duree=.3)                     # il ne bouge pas
    for T, k, v, xt in ((e1, "d", E, .85), (e2, "D", E, 2.25), (e3, "g", O, .45)): dans_le_vide(T, M, N, k, v, xt)
    u = coup(dg, M, N, "poingD", "doigtG", "14_03", [(dg - .2, 11.82), (dg, 12.02), (gi - .1, 12.07)], dir=E, force=2.0, fondu=.1); M.choc(dg, {"torse": -u * 3, "crane": u * 5, "jambeG": -u * 5, "jambeD": -u * 4, "piedG": -u * 8, "piedD": -u * 6}, .7, .3)
    u = donne(gi, N, M, "face_", "ventre", O, 2.9, .7, .2); decolle(M, gi, gi + 1.05, np.array([-1., 0, 0]), 8.2, 3.9, .7); x1 = M.xz(gi + 1.05)[0]
    N.joue("105_26", [(gi + .75, 3.0), (re - .3, 3.25)], vers=O, fondu=.4); releve(M, gi + 1.15, re - .75, E); xn = N.xz(re)[0]
    saute(M, re - .62, re - .44, "13_17", 18.08, E, (xn - 1.0, 0)); u = donne(re, M, N, "ventre", "ventre", E, 2.5, .5, .06); ventre(N, re, u, 1.7); N.plie(re, 54, .12, .05, .3, .2); N.recule(re, (.45, 0), .1, .3)
    u = donne(mo, M, N, "menton", "menton", E, 3.0, .9, .14); soul(M, mo, .30, .26, .5); decolle(N, mo, mo + 1.05, np.array([1., 0, 0]), 2.6, 5.6, -.5); garde(M, mo + .9, FIN, E); xm, zm = M.xz(k1)
    # il disparaît en l'air. Derrière : le pied dans le dos. Devant : le menton. Au-dessus : le poing
    saute(N, mo + .7, k1 - .42, "135_04", 3.12 - .42, E, (xm - 1.5, zm)); u = donne(k1, N, M, "face_", "cotes", E, 2.6, .4, .06); ventre(M, k1, u, 1.7); M.plie(k1, -30, .0, .05, .2, .3); M.recule(k1, (1.1, 0), .12, .4); xm, zm = M.xz(k2)
    saute(N, k2 - .5, k2 - .36, "17_10", 18.06 - .36, O, (xm + 1.15, zm)); u = donne(k2, N, M, "menton", "menton", O, 2.8, .4, .06); decolle(M, k2, k2 + 1.3, np.array([-1., 0, 0]), .25, 7.0, .3)
    xk = marteau(N, M, k3, O); N.joue("105_26", [(k3 + .5, 3.0), (FIN, 3.3)], vers=O, fondu=.5)
    print("  repères : il s'écrase en x =", round(x1, 2), "; le cadran casse en x =", round(xk, 2)); cs, LIEU, noms = [M, N, L], (-15, 0, -1), dict(xtour=round(float(x1) - 15, 2), xcasse=round(float(xk) - 15, 2))
if quoi == "air":   # il tombe seul, sur le dos, une main vers la lumière
    T0 = REP["air"] - .2; FIN = REP["rouages"] - T0 + .3; M = Combattant("mael", (0, 0), E, FIN)
    M.pose_cles([(0, dict(G=(.3, 1.3, .3), D=(-.32, 1.1, .2), tete=-8, dos=-8, pli=.25), .3), (.8, dict(G=(.12, 1.62, .55), tete=-16, dos=-14, pli=.5), .6), (FIN - .5, dict(G=(.3, 1.2, .3), D=(-.3, 1.2, .3), dos=10, pli=.1), .5)], E); cs, LIEU, noms = [M], (0, 0, 0), {}
if quoi == "trou":   # Elma, au bord du trou, penchée sur le vide
    T0 = REP["rouages"]; FIN = 6; L = Combattant("elma", (0, 0), O, FIN); L.pose_cles([(0, dict(bas=.42, dos=38, tete=20, G=(.2, .5, .34), D=(-.2, .5, .34), gen=.5), .3), (1.2, dict(dos=46, G=(.24, .42, .4)), .5), (2.6, dict(dos=40, D=(-.1, .9, .3)), .6)], O); cs, LIEU, noms = [L], (json.load(open(f"{ICI}final-toit.json"))["reperes"]["xcasse"] + 4.5, 0, -1), {}
if quoi == "rouages":   # 3. le cratère ; Minuit descend sans toucher terre ; Elma crie ; il se relève en feu ; il lit son ombre ; quatre coups, un cinquième. 4. Minuit revient : M, A, Ë
    T0 = REP["rouages"] - .3; z = lambda x: x - T0; FIN = REP["fin"] + .2 - T0; M = Combattant("mael", (0, 0), E, FIN); N = Combattant("minuit", (3.9, 0), O, FIN); R_ = [z(x) for x in REP["r"]]; lv, at, me, lm, la, le, ko = [z(REP[k]) for k in ("leve", "atk", "mega", "M", "A", "E", "ko")]
    M.joue("140_08", [(0, 2.2), (lv - 1.5, 2.45), (lv - .55, 3.8), (lv, 5.25)], yaw=cap("140_08", 5.2, E), ancre=(0, "bassin", (0, 0))); garde(M, lv + .05, at + .3, E, clip="14_01", tc=20.6, fondu=.3)
    N.pose_cles([(-.5, dict(x=0), .01), (0, dict(G=DG, D=DD, tete=14), .3), (lv - .6, dict(tete=4, x=-.5), 2.2)], O); flotte(N, .5, 2.4, 4.2)
    # il frappe le premier : Maël a regardé son ombre
    xm = M.xz(at)[0]; saute(N, at - .5, at - .3, "14_03", 12.02 - .3, O, (xm + 1.25, 0)); manque(at, N, M, "d", at - .6, O); M.plie(at - .2, 44, .3, .14, .1, .22); M.recule(at - .16, (-.2, 0), .08, .2); xn = N.xz(R_[0])[0]
    for T, k, ou, f in zip(R_, ("g", "D", "pied", "ventre"), ("cotes", "face", "cotes", "ventre"), (1.9, 2.0, 2.3, 2.5)):
        u = donne(T, M, N, k, ou, E, f, .42, .12); N.recule(T, (.42, 0), .08, .2)
        if ou == "face": soul(M, T, .62, .26, .24); tete(N, T, u, 1.4, v=-.7)
        else: ventre(N, T, u, 1.5, v=.4 if k == "g" else 0); N.plie(T, 34 if k != "ventre" else 56, .08, .05, .14 if k != "ventre" else .5, .2)
    u = donne(me, M, N, "menton", "menton", E, 3.0, 1.0, .2); soul(M, me, .45, .3, .5); decolle(N, me, me + 1.02, np.array([1., 0, -.34]), 7.4, 3.9, -.6); xg = N.xz(me + 1.02); garde(M, me + 1.0, lm - .7, E); xm = M.xz(lm - .5)[0]
    # il est déjà là, sans une marque : le pied dans le ventre, le pied dans les côtes, le pied qui l'envoie en l'air, le poing
    saute(N, lm - .6, lm - .42, "135_04", 3.12 - .42, O, (xm + 1.5, 0)); u = donne(lm, N, M, "face_", "ventre", O, 2.6, .5, .06); ventre(M, lm, u, 2.0); M.plie(lm, 66, .0, .05, .4, .3); M.recule(lm, (-.5, 0), .2, .5); t = np.arange(M.N) * DT; q = np.clip((t - lm - .02) / .62, 0, 1); M.H[:, 1] += .85 * 4 * q * (1 - q); M.pied[(t > lm) & (q < 1)] = 0
    u = donne(la, N, M, "pied", "cotes", O, 2.7, .8, .2); decolle(M, la, la + .62, np.array([-1., 0, .05]), 5.2, 2.0, .5); xa = M.xz(la + .62)[0]; M.joue("139_17", [(la + .62, 2.75), (le - .1, 3.1)], vers=E, fondu=.3)
    saute(N, le - .66, le - .48, "135_07", .52, O, (xa + 1.25, 0)); u = donne(le, N, M, "pied", "ventre", O, 2.8, .5, .08); decolle(M, le, le + 1.3, np.array([-1., 0, 0]), .25, 7.0, .3)
    xk = marteau(N, M, ko, O); N.joue("105_26", [(ko + .5, 3.0), (FIN, 3.3)], vers=O, fondu=.5)
    print("  repères : roue", np.round(xg, 2), "; M", round(xm, 2), "A", round(xa, 2), "KO", round(xk, 2)); cs, LIEU, noms = [M, N], (-18, 0, -1), dict(roue_=REP["roue"], roue=[round(float(xg[0]) - 18, 2), round(float(xg[1]) - 1, 2)])
if quoi == "victoire":   # 5. Minuit tend la main vers l'ombre d'Elma ; l'oiseau ; son ombre géante se déchire ; Maël se relève, sans ombre ; et il gagne : cinq coups, d'en haut, et le dernier
    T0 = 0; h0 = 13.0; H_ = [h0 + b(4) * i for i in range(5)]; h5 = h0 + b(22); h6 = h0 + b(32); FIN = h6 + 3.8; VIC = dict(tiens=.2, attends=2.5, mains=3.3, oiseau=4.5, baisse=5.0, plonge=7.1, dechire=7.6, leve=9.4, regarde=9.3, tant=10.9, h=[round(x, 4) for x in H_], h5=round(h5, 4), h6=round(h6, 4), casse=round(h6 + .8, 4), vfin=round(FIN - .2, 4))
    M = Combattant("mael", (-.73, 0), E, FIN); N = Combattant("minuit", (.45, 0), O, FIN); L = Combattant("elma", (-3.6, 0), E, FIN); de = VIC["dechire"]; lv = VIC["leve"]
    N.pose_cles([(-.5, dict(x=0), .01), (0, dict(G=DG, D=DD, tete=12), .3), (.9, dict(G=(.1, 1.22, .56), tete=4), .6), (de + .1, dict(G=(.14, 1.25, .2), D=(-.14, 1.2, .2), dos=-22, bas=.1, x=.55, tete=-14), .16), (lv - .6, dict(dos=6, bas=0, G=DG, D=DD, tete=18), .9), (h0 - .8, dict(G=(.3, 1.3, .36), D=(-.3, 1.2, .36), dos=2, tete=2), .35)], O)
    L.pose_cles([(0, dict(G=(.09, 1.16, .2), D=(-.09, 1.16, .2), tete=-6), .3), (VIC["mains"], dict(G=(.13, 1.74, .3), D=(-.13, 1.74, .3), tete=-14, dos=-4), .45), (VIC["baisse"] + .4, dict(G=(.27, .86, .1), D=(-.27, .86, .1), tete=-12), .5), (de + .3, dict(G=(.09, 1.3, .2), D=(-.09, 1.3, .2), dos=4), .3), (h0 + .2, dict(G=(.2, 1.45, .3), D=(-.2, 1.45, .3), dos=8, tete=-4), .3), (VIC["casse"] + .3, dict(G=(.3, 1.8, .15), D=(-.3, 1.8, .15), dos=-4, tete=-10), .3)], E)
    M.joue("140_08", [(0, 2.2), (lv - 1.5, 2.45), (lv - .55, 3.8), (lv, 5.25)], yaw=cap("140_08", 5.2, E), ancre=(0, "bassin", (-.73, 0))); garde(M, lv + .05, h0 - .5, E, clip="14_01", tc=20.6, fondu=.3); xn = N.xz(h0)[0]
    saute(M, h0 - .52, h0 - .36, "13_17", 18.08, E, (xn - 1.0, 0))
    for T, k, ou, f in zip(H_[:4], ("ventre", "g", "D", "pied"), ("ventre", "cotes", "face", "cotes"), (2.5, 2.1, 2.3, 2.6)):
        u = donne(T, M, N, k, ou, E, f, .42, .06 if T == h0 else .12); N.recule(T, (.5, 0), .08, .2)
        if ou == "face": soul(M, T, .62, .26, .24); tete(N, T, u, 1.5, v=-.7)
        else: ventre(N, T, u, 1.6, v=.4 if k == "g" else 0); N.plie(T, 58 if k == "ventre" else 36, .1, .05, .3 if k == "ventre" else .14, .2)
    T = H_[4]; u = donne(T, M, N, "menton", "menton", E, 3.0, .5, .16); soul(M, T, .45, .3, .4); decolle(N, T, T + 1.3, np.array([1., 0, 0]), .25, 7.0, -.3)
    xk = marteau(M, N, h5, E); garde(M, h5 + .45, h6 - .5, E, clip="14_01", tc=20.6, fondu=.3); N.joue("140_08", [(h5 + .55, 2.6), (h6 - .3, 5.0), (h6 + .4, 5.3)], yaw=cap("140_08", 5.2, O), fondu=.25, dos=True)
    u = donne(h6, M, N, "d", "face", E, 3.4, 1.0, .2); soul(M, h6, .62, .3, .5); w = np.array([.26, 0, -1.]); decolle(N, h6, h6 + 1.0, w / np.linalg.norm(w), 15.5, 5.6, -.6); garde(M, h6 + 1.1, FIN, E, clip="14_01", tc=20.6, fondu=.5)
    print("  repères : il le rabat en x =", round(xk, 2), "; Minuit finit en", np.round(N.xz(h6 + 1.0), 2)); REP.update(VIC); cs, LIEU, noms = [M, N, L], (-18, 0, -1), dict(xsol=round(float(xk) - 18, 2))
cuit(cs, LIEU, f"final-{quoi}", (), .17, FIN, dict(minuit=1.32, elma=.68)); ecrit(noms, T0)
if quoi == "air":   # couché sur le dos dans le vide, la tête vers −x ; il roule un peu
    f = f"{ICI}final-air.json"; o = json.load(open(f)); p = o["pistes"]["mael"]; n = p["n"]; t = np.arange(n) * DT; th = np.radians(90 + 8 * np.sin(1.3 * t) + 42 * lisse((t - 1.45) / .45)); c0 = np.array([0, 1.0])
    q = np.frombuffer(base64.b64decode(p["q"]), "<i2").reshape(n, 22, 4) / 32767; H = np.frombuffer(base64.b64decode(p["h"]), "<i2").reshape(n, 3) / 1000; r = np.stack([0 * th, 0 * th, np.sin(th / 2), np.cos(th / 2)], -1)[:, None]
    x1, y1, z1, w1 = np.moveaxis(r, -1, 0); x2, y2, z2, w2 = np.moveaxis(q, -1, 0); Q2 = np.stack([w1 * x2 + x1 * w2 + y1 * z2 - z1 * y2, w1 * y2 - x1 * z2 + y1 * w2 + z1 * x2, w1 * z2 + x1 * y2 - y1 * x2 + z1 * w2, w1 * w2 - x1 * x2 - y1 * y2 - z1 * z2], -1)
    dx, dy = H[:, 0], H[:, 1] - c0[1]; H2 = np.stack([dx * np.cos(th) - dy * np.sin(th), 1.3 + dx * np.sin(th) + dy * np.cos(th), H[:, 2]], 1)
    for i in range(1, n): Q2[i] = np.where((Q2[i] * Q2[i - 1]).sum(-1, keepdims=True) < 0, -Q2[i], Q2[i])
    o["pistes"]["mael"] = {"n": n, "q": base64.b64encode(np.clip(np.round(Q2 * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(H2 * 1000).astype("<i2").tobytes()).decode()}; json.dump(o, open(f, "w"))

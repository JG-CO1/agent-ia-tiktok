#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 6 : le son du grand combat, version 3 (des paroles : toutes déjà enregistrées, histoires/voix/longue-prenom-ep6). Les coups et les repères viennent de final.ts (SONS_FINAL).
  audio_final.py <histoires/voix/longue-prenom-ep6> <mix.wav> <dossier> <coups.json>     puis ambiance.py 6 pour la funk
Un coup = l'air qui s'ouvre avant, un trou de silence, l'os, le ventre (40 à 90 Hz), le décor qui casse, puis la pièce qui résonne."""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
K = json.load(open(sys.argv[4])); R = K["reperes"]; [repere(n, u) for n, u in R.items() if not isinstance(u, list)]; coups = K["coups"]; REPERES.update(r0=R["r"][0], frappes=[c[0] for c in coups])
def parle_(u, prise, db, **k):
    global t; t = u; return dit(prise, 0, db, **k)
def passe(u, g=.7, p=0.0): pose(C.fuse(int(u * 77) % 90, .22, 300, 2200), u - .16, g, p); pose(balaye(.2, int(u * 13) % 90, lambda x: 900 - 3000 * x, .5), u - .05, .4 * g, -p)   # il disparaît, il est là
def impact(u, f, p, i):
    g = .55 + .24 * (f - 1.5); pose(balaye(.26, 60 + i, lambda x: 500 + 9000 * x * x * 9, .5), u - .27, .55 * g, -p); pose(C.coup_geant(30 + i % 9), u, 1.05 * g, p); pose(C.ventre(), u, 1.1 * g, p); pose(C.basse(.5 + .25 * f, 128, 34, .035, .16 + .07 * f, 2.6), u, 1.15 * g); pose(C.claque(80 + i, .05, 900, 6500, .012), u, .7 * g, p); pose(partiels(140 + 11 * i, .22, C.BOIS, .03), u, .5 * g, p)
    if f >= 2.4: pose(C.mur_geant(), u + .015, .5 * g); pose(salle(C.coup_geant(20 + i % 7), .55, 2.4, 2200, .3), u + .04, .45 * g)
    if f >= 2.9: pose(C.chute(), u + .08, .7); [pose(C.pierre((j + i) % 9), u + .1 + .06 * j, .5, -.6 + .2 * j) for j in range(7)]
def casse(u, g=1.0, p=0.0, n=9): caisses(u, .8 * g, p); pose(C.mur_geant(), u + .03, .7 * g, p); [pose(C.pierre(j % 9), u + .1 + .11 * j + .02 * (j % 3), .5 * g * .9 ** j, p - .4 + .1 * j) for j in range(n)]
# --- le cadran : « Cent jours. » ; il court ; rien ; trois coups dans le vide ; un doigt ; « Entraîne-toi. » ; le pied ; la tour
parle_(.25, "81_0", -16, pan=.15, jusque="jours"); parle_(1.5, "82_0", -13, pan=-.3)
[pose(pas(600 + i), 1.6 + .2 * i * (1 - .012 * i), .2 + .04 * i, -.5 + .06 * i) for i in range(9)]; pose(balaye(1.5, 20, lambda x: 160 + 500 * x / 1.5, .5), 1.8, .5)
for i, (u, f, s_, q) in enumerate(coups): impact(u, 1.7 if i == 0 else 1.5 if abs(u - R["doigt"]) < .05 else f, .3 * s_, i)
pose(partiels(62, 1.6, [(1, 1, 1), (2.1, .5, .6), (3.3, .3, .4)], .5), R["coup0"], .7)   # un bruit sourd : il n'a rien senti
[(vide(u, .7, .2 - .2 * i), passe(u - .05, .7, -.3 + .3 * i)) for i, u in enumerate(R["e"])]; pose(tinte(1568, 1.2), R["doigt"], .5, .1); parle_(R["doigt"] + .12, "83_0", -15, pan=.15, depuis="Entraîne", jusque="Entraîne")
casse(R["tour"] - .1, 1.1, -.4, 12); [pose(C.pierre((j * 2) % 9), R["tour"] + .9 + .17 * j, .3, -.5) for j in range(4)]; parle_(R["tour"] + .82, "84_0", -15, pan=.4, depuis="Maël")
# --- il revient ; Minuit se bat : il disparaît trois fois ; le cadran casse
pose(balaye(.9, 31, lambda x: 130 + 900 * x * x, .5), R["retour"] - 1.1, .7); ting(R["ting"], 1.0); [passe(R[k] - .42, .8, p) for k, p in (("k1", -.5), ("k2", .5), ("k3", 0))]
k = R["casse"]; casse(k, 1.2, 0, 12); [pose(verre(50 + i, 1.4 - .2 * i, 70), k + .02 + .07 * i, .7 - .1 * i, -.5 + .3 * i) for i in range(4)]; pose(C.basse(1.6, 80, 24, .05, .6, 2.4), k, 1.0)
# --- la chute : presque rien, l'air et son cœur
a, z_ = R["air"], R["rouages"]; d = z_ - a; pose(balaye(d, 44, lambda x: 300 + 500 * (x / d) ** 2, .5), a, .45); pose(balaye(d, 45, lambda x: 120 + 120 * x / d, .5), a, .6); [pose(coeur(), a + .25 + .8 * i, .8) for i in range(3)]; [pose(verre(60 + i, .6, 40), a + .3 + .5 * i, .18, -.6 + .4 * i) for i in range(4)]; pose(C.fuse(37, .5, 2400, 300), z_ - .5, .7)
# --- les rouages : le cratère ; Elma, de là-haut ; il se relève ; « Ton ombre bouge avant toi ! »
impact(z_, 3.2, 0, 15); casse(z_ + .03, 1.1, 0, 10); [pose(verre(70 + i, .8, 50), z_ + .5 + .23 * i, .25, -.5 + .25 * i) for i in range(5)]
parle_(z_ + 1.14, "85_0", -14, pan=.2, loin=.3, depuis="Maël", jusque="plaît"); [pose(coeur(), z_ + 1.3 + .95 * i, .6) for i in range(3)]
pose(balaye(1.6, 52, lambda x: 110 + 700 * (x / 1.6) ** 2, .5), R["leve"] - 1.4, .9); parle_(R["leve"] - .3, "86_0", -13, pan=-.2)
passe(R["atk"] - .4, .8, .4); vide(R["atk"], .8, .3); parle_(R["atk"] + .1, "87_0", -13, pan=-.2)
g = R["roue_"] - .1; casse(g, 1.2, .5, 12); pose(partiels(74, 3.2, [(1, 1, 1), (2.4, .8, .8), (3.9, .6, .6), (6.1, .4, .4)], .9), g, 1.1, .4); [pose(partiels(110 + 9 * i, .5, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .08), g + .35 + .3 * i, .5 * .8 ** i, .5 + .1 * i) for i in range(5)]
# --- Minuit revient : son ombre monte (un grondement), M, A, Ë, le dernier
ting(R["ting2"], 1.1); pose(C.basse(2.4, 46, 22, .5, 1.4, 2.0), R["ting2"] - .6, 1.0); pose(balaye(1.8, 58, lambda x: 90 + 160 * x, .5), R["ting2"] - .6, .5); [passe(R[k] - .5, .8, p) for k, p in (("M", .4), ("E", .2), ("ko", 0))]
for i, u in enumerate((R["M"], R["A"], R["E"])): pose(verre(40 + i, 1.1, 60), u + .06, .55, -.3 + .3 * i); pose(tinte(880 - 150 * i, 1.6), u + .06, .45)
ko = R["ko"]; casse(ko + .04, 1.1, 0, 9); [pose(coeur(), ko + 1.0 + .95 * i, .9) for i in range(5)]
parle_(ko + 1.35, "88_0", -16, pan=.1); dit("89_0", .7, -17, .1)
D = R["fin"]; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# le trou de silence juste avant chaque coup : c'est lui qui le rend énorme
for u, f, *_ in coups: X *= 1 - .8 * np.exp(-(((T - (u - .045)) / .026) ** 2))[:, None] * (T < u)[:, None]
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [0, R["coup0"], R["air"], R["leve"], ko, ko + .4, D - 1, D], [.9, .2, .5, .2, .4, 1.2, 1.0, 0]))[:, None]
X *= np.minimum(1, (D - T) / .5)[:, None]; sort(X, D)

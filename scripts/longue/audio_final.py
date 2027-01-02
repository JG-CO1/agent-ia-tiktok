#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 6 : le son du grand combat, version 2. Les coups et les repères viennent de final.ts (SONS_FINAL).
  audio_final.py <histoires/voix/longue-prenom-v4> <mix.wav> <dossier> <coups.json>     puis ambiance.py 6 pour la funk
Un coup = l'air qui s'ouvre avant, un trou de silence, l'os, le ventre (40 à 90 Hz), le décor qui casse, puis la pièce qui résonne."""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
K = json.load(open(sys.argv[4])); R = K["reperes"]; [repere(n, u) for n, u in R.items() if not isinstance(u, list)]; coups = K["coups"]; REPERES.update(r0=R["r"][0], frappes=[c[0] for c in coups])
def impact(u, f, p, i):
    g = .55 + .24 * (f - 1.5); pose(balaye(.26, 60 + i, lambda x: 500 + 9000 * x * x * 9, .5), u - .27, .55 * g, -p); pose(C.coup_geant(30 + i % 9), u, 1.05 * g, p); pose(C.ventre(), u, 1.1 * g, p); pose(C.basse(.5 + .25 * f, 128, 34, .035, .16 + .07 * f, 2.6), u, 1.15 * g); pose(C.claque(80 + i, .05, 900, 6500, .012), u, .7 * g, p); pose(partiels(140 + 11 * i, .22, C.BOIS, .03), u, .5 * g, p)
    if f >= 2.4: pose(C.mur_geant(), u + .015, .5 * g); pose(salle(C.coup_geant(20 + i % 7), .55, 2.4, 2200, .3), u + .04, .45 * g)
    if f >= 2.9: pose(C.chute(), u + .08, .7); [pose(C.pierre((j + i) % 9), u + .1 + .06 * j, .5, -.6 + .2 * j) for j in range(7)]
def casse(u, g=1.0, p=0.0, n=9): caisses(u, .8 * g, p); pose(C.mur_geant(), u + .03, .7 * g, p); [pose(C.pierre(j % 9), u + .1 + .11 * j + .02 * (j % 3), .5 * g * .9 ** j, p - .4 + .1 * j) for j in range(n)]
# --- le toit : il court ; rien ; la gifle ; la tour s'écroule sur lui ; il revient
[pose(pas(600 + i), .28 + .22 * i * (1 - .018 * i), .2 + .05 * i, -.4 + .05 * i) for i in range(8)]; pose(balaye(1.5, 20, lambda x: 160 + 500 * x / 1.5, .5), .5, .5)
for i, (u, f, s, q) in enumerate(coups): impact(u, 1.7 if i == 0 else f, .3 * s, i)
pose(partiels(62, 1.6, [(1, 1, 1), (2.1, .5, .6), (3.3, .3, .4)], .5), R["coup0"], .7)   # un bruit sourd : il n'a rien senti
casse(R["tour"] - .1, 1.1, -.4, 12); [pose(C.pierre((j * 2) % 9), R["tour"] + .9 + .17 * j, .3, -.5) for j in range(4)]; pose(balaye(.9, 31, lambda x: 130 + 900 * x * x, .5), R["retour"] - 1.1, .7)
ting(R["ting"], 1.0); casse(R["pied"] + .02, 1.1, 0, 10); pose(C.basse(1.6, 80, 24, .05, .6, 2.4), R["pied"], 1.0)
# --- la chute : l'air hurle, les poutres cassent
a, z_ = R["air"], R["rouages"]; d = z_ - a; pose(balaye(d, 44, lambda x: 420 + 1000 * (x / d) ** 2, .5), a, .8); pose(balaye(d, 45, lambda x: 120 + 180 * x / d, .5), a, .9); casse(R["a2"] + .08, .8, .2, 5); casse(R["a4"] + .32, .9, -.1, 5); pose(C.fuse(37, .5, 2400, 300), z_ - .5, .9)
# --- les rouages
impact(z_, 3.2, 0, 15); casse(z_ + .03, 1.1, 0, 10); pose(balaye(1.6, 52, lambda x: 110 + 700 * (x / 1.6) ** 2, .5), R["leve"] - 1.4, .9); [pose(pas(640 + i), R["r"][0] - .5 + .12 * i, .35) for i in range(3)]
g = R["roue_"] - .1; casse(g, 1.2, .5, 12); pose(partiels(74, 3.2, [(1, 1, 1), (2.4, .8, .8), (3.9, .6, .6), (6.1, .4, .4)], .9), g, 1.1, .4); [pose(partiels(110 + 9 * i, .5, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .08), g + .35 + .3 * i, .5 * .8 ** i, .5 + .1 * i) for i in range(5)]
ting(R["ting2"], 1.1); pose(C.basse(1.5, 50, 24, .3, .9, 2.0), R["ting2"] - .5, .9)
for i, u in enumerate((R["M"], R["A"], R["E"])): pose(verre(40 + i, 1.1, 60), u + .06, .55, -.3 + .3 * i); pose(tinte(880 - 150 * i, 1.6), u + .06, .45)
ko = R["ko"]; casse(ko + .04, 1.1, 0, 9); [pose(coeur(), ko + 1.0 + .95 * i, .9) for i in range(5)]
t = ko; dit("56_2", 1.35, -16, .1); dit("23_0", .7, -17, .1)
D = R["fin"]; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# le trou de silence juste avant chaque coup : c'est lui qui le rend énorme
for u, f, *_ in coups: X *= 1 - .8 * np.exp(-(((T - (u - .045)) / .026) ** 2))[:, None] * (T < u)[:, None]
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [0, R["coup0"], ko, ko + .4, D - 1, D], [.6, .2, .4, 1.2, 1.0, 0]))[:, None]
X *= np.minimum(1, (D - T) / .5)[:, None]; sort(X, D)

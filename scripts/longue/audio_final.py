#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 6 : le son du grand combat (les coups viennent de final.ts : SONS_FINAL).
  audio_final.py <histoires/voix/longue-prenom-v4> <mix.wav> <dossier> <coups.json>     puis ambiance.py 6 pour la funk"""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
K = json.load(open(sys.argv[4])); R = K["reperes"]; [repere(n, u) for n, u in R.items() if not isinstance(u, list)]; coups = K["coups"]; repere("coup0", coups[0][0])
pose(balaye(coups[0][0], 21, lambda x: 180 + 420 * x, .5), 0, .5); tambour(.3, coups[0][0] - .2, .34, .3)
for i, (u, f, s, q) in enumerate(coups):
    p = .25 * s
    if f >= 2.9: gros(u, 1.25, 0, i); pose(C.chute(), u + .1, .5)
    elif f >= 2: gros(u, .95, p, i)
    elif f >= 1.4: frappe(u, .72, p)
    else: clac(u, .55, p); vide(u, .4, p)
ting(R["ting"], .9)
# le toit cède : il craque, il s'ouvre ; l'air siffle ; ils touchent les rouages
ced, ch, ro = R["cede"], R["chute"], R["rouages"]; [pose(C.pierre(i % 9), ced + .09 * i, .55, -.6 + .15 * i) for i in range(9)]; pose(C.mur_geant(), ced, .8); pose(C.basse(1.4, 90, 26, .05, .5, 2.4), ced, .9); gros(ch - .08, 1.1, 0, 5); d = ro - ch; pose(balaye(d, 44, lambda x: 500 + 900 * (x / d) ** 2, .5), ch, 1.0); pose(balaye(d, 45, lambda x: 130 + 160 * x / d, .5), ch, .9); [pose(C.pierre((i * 2) % 9), ch + .3 + .33 * i, .25, .6 - .2 * i) for i in range(7)]; gros(ro, 1.2, 0, 6); caisses(ro + .05, .8)
# il s'écrase dans la roue, elle s'arrête ; il se relève en feu
caisses(R["roue"], .9, .3); pose(partiels(96, 2.4, [(1, 1, 1), (2.4, .7, .7), (3.9, .5, .5), (6.1, .3, .3)], .6), R["roue"], .9, .3); pose(balaye(1.3, 52, lambda x: 130 + 900 * x * x, .5), R["feu"], .9)
# les lettres s'arrachent
for i, u in enumerate(R["lettres"]): pose(verre(40 + i, 1.1, 60), u + .05, .6, -.3 + .3 * i); pose(tinte(880 - 150 * i, 1.6), u + .05, .5); pose(balaye(.8, 70 + i, lambda x: 900 - 700 * x, .5), u + .45, .5)
ko = R["ko"]; [pose(coeur(), ko + 1.0 + .95 * i, .9) for i in range(5)] if True else None
t = ko; dit("56_2", 1.35, -17, .1); dit("23_0", .7, -18, .1); repere("dit", t)
D = R["fin"]; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR; X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [0, coups[0][0], ced, ko, ko + .4, D - 1, D], [.6, .2, .6, .6, 1.2, 1.0, 0]))[:, None]
X *= np.minimum(1, (D - T) / .5)[:, None]; sort(X, D)

#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 5 « Chez Minuit » (docs/DERNIER-PRENOM-EP5-V1.md) : le son et le minutage.
  audio_vitre.py <histoires/voix/longue-prenom-ep5> <mix.wav> [dossier]"""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
def vitre(u, g=1.0): frappe(u, 1.1 * g); pose(partiels(74, 2.6, [(1, 1, 1), (2.76, .6, .8), (5.4, .35, .5), (8.9, .2, .3)], .9), u, .9 * g); pose(verre(31, .9, 24), u + .02, .5 * g, .3); pose(C.basse(1.2, 90, 32, .04, .4, 2.4), u, .9 * g)
def eclate(u, i, g=.8): frappe(u, .75 * g, .4 - .2 * (i % 5)); pose(verre(50 + i, .7, 40), u + .02, .45 * g, .4 - .2 * (i % 5)); pose(C.fuse(70 + i, .3, 300, 2600), u, .5 * g)
def regards(u, n=14, g=.3): [pose(tinte(620 + 90 * ((i * 5) % 7), .7), u + .06 * i, g * .5, -.8 + 1.6 * ((i * 3) % n) / n) for i in range(n)]; pose(bourdon(30, 3), u, g * 1.4)
# --- la fin d'abord : la vitre tient ; elle crie ; les yeux s'allument
# l'ouverture en drone : de très loin, le haut, le bas, puis tout en haut ; sa question par-dessus
pose(balaye(9.4, 39, lambda x: 260 + 420 * np.sin(np.pi * x) ** 2, .5), 0, .55); pose(C.basse(2.4, 46, 30, .3, 1.0, 1.8), 5.4, .7); t = 2.1; dit("01_0", 0, -18); ouvre = repere("ouvre", 9.2)
coup0 = repere("coup0", ouvre + .32); vitre(coup0); vitre(ouvre + 1.15, .8); regards(ouvre + 3.1, 14, .3); rew = repere("rew", ouvre + 4.7); passe = repere("passe", rew + 1.3)
# --- le pied de la tour : on la voit en entier, on sait où elle est
t = passe; pose(balaye(3.2, 40, lambda x: 900 - 760 * x, .5), passe, .8); pose(C.basse(1.6, 60, 30, .05, .5, 2.2), passe + 2.5, .8); dit("02_0", 3.1, -19, .2); dit("03_0", .35, -18, -.15); dit("04_0", .5, -19, -.3); volet = repere("volet", t + .8); pose(balaye(1.2, 41, lambda x: 130 + 120 * x, .5), volet, .9); [pose(partiels(120 + 17 * i, .25, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .05), volet + .12 * i, .3, .2) for i in range(9)]
# --- la ville sans lumière
ville = repere("ville", volet + 1.9); [pose(pas(910 + i), ville + .3 + .52 * i, .16, -.3 + .06 * i) for i in range(10)]; t = ville; dit("05_0", 3.4, -20, .15); frerot = repere("frerot", t + 1.7); pose(tissu(33, .3, 900), frerot, .5, .2); [pose(C.basse(.3, 58, 40, .03, .08, 1.8), frerot + .35 + .55 * i + d, .9 - .25 * (d > 0)) for i in range(3) for d in (0, .2)]
tetes = repere("tetes", frerot + 1.6); pose(balaye(.35, 44, lambda x: 400 + 900 * x, .5), tetes, .8); regards(tetes + .1, 18, .35); t = tetes + .95; dit("06_0", 0, -18, .2)
# --- l'escalier : ils montent, les ombres montent derrière
monte = repere("monte", t + .1); [pose(pas(1000 + i), monte + .17 * i, .30, .3 - .6 * (i % 2)) for i in range(28)]; [pose(pas(1040 + i), monte + .08 + .19 * i, .2, -.2) for i in range(25)]; pose(balaye(4.6, 45, lambda x: 120 + 500 * x, .5), monte, .7); tambour(monte, monte + 4.8, .32, .45)
# --- la galerie, puis les rouages, dans la maree
course = repere("course", monte + 4.8); [pose(pas(930 + i), course + .19 * i, .28, .3 - .6 * (i % 2)) for i in range(40)]; leve = repere("leve", course + .35); pose(balaye(.8, 46, lambda x: 120 + 700 * x, .5), leve, .8); B = [course + x for x in (1.15, 1.72, 2.25, 3.00, 4.75, 5.25, 6.10, 6.60)]; rouages = repere("rouages", B[3] + .5); [pose(partiels(150 + 30 * (i % 3), .3, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .05), rouages + .42 * i, .22, .5 - .5 * (i % 3)) for i in range(20)]; [eclate(u, i, .7 + .06 * i) for i, u in enumerate(B)]; stop = repere("stop", course + 7.5); tambour(course, stop, .27, .6); pose(balaye(.4, 47, lambda x: 1800 - 2600 * x, .5), stop, .5)
t = stop; a = dit("07_0", .45, -14, .1); M7 = [round(w[1], 3) for w in MOTS[-1]["mots"] if len(w[0]) > 1][:3]; I_ = [x + .22 for x in M7]; [gros(u, .8 + .1 * i, .3 - .3 * i, i) for i, u in enumerate(I_)]; [pose(verre(60 + i, .8, 50), u, .5) for i, u in enumerate(I_)]; t = max(t, I_[-1] + .25); dit("08_0", .25, -13, .1); maree = repere("quatre", t + .35); gros(maree, 1.25, 0, 3); pose(verre(66, 1.4, 80), maree, .8); tambour(stop, maree, .3, .6)
# --- la tour de l'horloge : la vitre
haut = repere("haut", maree + 1.7); [pose(pas(1100 + i), haut + .21 * i, .26, .2 - .4 * (i % 2)) for i in range(23)]; pose(balaye(5.0, 48, lambda x: 500 + 300 * np.sin(7 * x), .5), haut, .75)
tour = repere("tour", haut + 5.0); [pose(pas(960 + i), tour + .2 * i, .26, -.2) for i in range(7)]; t = tour; dit("09_0", 1.8, -15, .15, loin=.25); [pose(pas(980 + i), tour + 1.5 + .17 * i, .12, .5) for i in range(7)]; dit("10_0", .55, -14, .15, loin=.2); v1 = repere("v1", t + .3); vitre(v1, .8); t = v1 + .2; dit("11_0", .15, -13, -.1); v2 = repere("v2", t + .3); vitre(v2, 1.0); v3 = repere("v3", v2 + .55); vitre(v3, .8); v4 = repere("v4", v2 + 1.25); vitre(v4, 1.15)
yeux = repere("yeux", v4 + 1.2); regards(yeux, 18, .35)
# --- la réponse
front = repere("front", yeux + 1.1); t = front; dit("12_0", .9, -19, .1, loin=.12); dit("13_0", 1.0, -19, .1, loin=.12); bond = repere("bond", t + 1.5); pose(balaye(1.0, 49, lambda x: 150 + 1300 * x * x, .5), bond, 1.0); B2 = [bond + x for x in (1.10, 1.62, 2.20, 2.72, 3.45)]; [eclate(u, i + 3, .8 + .06 * i) for i, u in enumerate(B2)]; tambour(bond, B2[-1], .24, .65); submerge = repere("submerge", B2[-1] + .5); pose(balaye(1.0, 53, lambda x: 900 - 700 * x, .5), submerge - .2, .9); pose(C.chute(), submerge + .25, .6)
# --- clac : Plume
bol = repere("bol", submerge + 1.25); pose(partiels(780, .5, [(1, 1, 1), (2.3, .5, .5), (3.9, .3, .3)], .04), bol, 1.0); pose(C.basse(1.2, 70, 34, .03, .4, 2.2), bol, 1.0); pose(balaye(1.2, 50, lambda x: 1100 - 850 * x, .5), bol + .1, .5); t = bol + 1.5; dit("14_0", 0, -18, -.2)
# --- la promesse
promesse = repere("promesse", t + 1.2); main1 = repere("main1", promesse + 1.0); pose(partiels(300, .4, [(1, 1, 1), (2.7, .5, .5)], .05), main1, .35); main2 = repere("main2", promesse + 2.1); pose(partiels(400, .4, [(1, 1, 1), (2.7, .5, .5)], .05), main2, .3, .2); t = main2; dit("15_0", .5, -18, -.1)
# --- l'oiseau
seule = repere("seule", t + 1.5); battre = lambda u, g: pose(filtre(blanc(int(.13 * SR), int(u * 50)), 260, 1500) * np.hanning(int(.13 * SR)), u, g)
[battre(seule + .5 + .42 * i, .22) for i in range(6)]; t = seule + 2.3; dit("16_0", 0, -19, .1); arrete = repere("arrete", t + .45); [battre(arrete + .5 + .36 * i, .4 + .1 * i) for i in range(4)]; fin = repere("fin", arrete + 1.95); ting(fin, .9); pose(C.basse(2.2, 52, 26, .2, 1.0, 2.2), fin, 1.1); D = fin + 3.3; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- l'air : la pluie dehors, rien du tout chez Minuit ; un bourdon qui monte
e = np.interp(T, [0, .3, rew, passe, volet, volet + 1.2, D], [0, 0, 0, .6, .6, 0, 0])
for c in (0, 1): X[:, c] += pluie(D + .1, 60 + 9 * c, c)[:N] * e * .045
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [volet, ville, tetes, course, maree, tour, v4, front, bond, bol - .05, bol, promesse, seule, arrete, fin, D - .15, D], [0, .7, 1.2, 1.3, 1.2, .5, 1.0, .4, 1.2, 1.5, 0, 0, .3, .8, 1.1, 1.3, 0]))[:, None]
for a, b, N_ in ((front, bond, (174.6, 220, 261.6)), (promesse, arrete, (196, 246.9, 293.7, 392))): d = b - a + .8; x = sum(osc(d, q) * .05 for q in N_) * np.minimum(1, np.minimum(temps(d) / .9, (d - temps(d)) / .9)); pose(x, a - .2, .5)
r3 = lambda l: [round(float(x), 3) for x in l]
rembobine(rew, passe); REPERES.update(briser=r3(B), bris2=r3(B2), coupsI=r3(I_)); sort(X, D)

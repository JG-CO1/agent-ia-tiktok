#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 5 « Chez Minuit » (docs/DERNIER-PRENOM-EP5-V1.md) : le son et le minutage.
  audio_vitre.py <histoires/voix/longue-prenom-ep5> <mix.wav> [dossier]"""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
def vitre(u, g=1.0): frappe(u, 1.1 * g); pose(partiels(74, 2.6, [(1, 1, 1), (2.76, .6, .8), (5.4, .35, .5), (8.9, .2, .3)], .9), u, .9 * g); pose(verre(31, .9, 24), u + .02, .5 * g, .3); pose(C.basse(1.2, 90, 32, .04, .4, 2.4), u, .9 * g)
def eclate(u, i, g=.8): frappe(u, .75 * g, .4 - .2 * (i % 5)); pose(verre(50 + i, .7, 40), u + .02, .45 * g, .4 - .2 * (i % 5)); pose(C.fuse(70 + i, .3, 300, 2600), u, .5 * g)
def regards(u, n=14, g=.3): [pose(tinte(620 + 90 * ((i * 5) % 7), .7), u + .06 * i, g * .5, -.8 + 1.6 * ((i * 3) % n) / n) for i in range(n)]; pose(bourdon(30, 3), u, g * 1.4)
def passage(u): pose(balaye(.9, 61, lambda x: 300 + 900 * np.sin(np.pi * x / .9), .5), u - .45, .55)   # l'ombre qui balaie l'image quand on change de lieu
# Version 3 (Gabriel : « trop long », « il faut que ça soit orchestré ») : l'histoire dans l'ordre, sans retour en arrière, de longs plans.
# --- le drone : de très loin, le haut, le bas où ils attendent, puis tout en haut ; sa question par-dessus
pose(balaye(8.4, 39, lambda x: 260 + 420 * np.sin(np.pi * x / 8.4) ** 2, .5), 0, .5); pose(C.basse(2.4, 46, 30, .3, 1.0, 1.8), 4.6, .6); t = 1.5; dit("01_0", 0, -18)
# --- le pied de la tour : ils lèvent la tête, la porte s'ouvre, ils entrent
pied = repere("pied", 8.2); t = pied; dit("02_0", .9, -19, .2); volet = repere("volet", t + .25); pose(balaye(1.6, 41, lambda x: 130 + 120 * x, .5), volet, .9); [pose(partiels(120 + 17 * i, .25, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .05), volet + .15 * i, .22, .2) for i in range(9)]; [pose(pas(890 + i), volet + .9 + .36 * i, .2, .1 - .2 * (i % 2)) for i in range(5)]
# --- le hall : on entre derrière eux
ville = repere("ville", volet + 2.5); passage(ville); [pose(pas(910 + i), ville + .1 + .36 * i, .18, -.3 + .06 * i) for i in range(10)]; t = ville; dit("05_0", 1.5, -20, .15); frerot = repere("frerot", t + .9); pose(tissu(33, .3, 900), frerot, .5, .2); [pose(C.basse(.3, 58, 40, .03, .08, 1.8), frerot + .3 + .5 * i + d, .9 - .25 * (d > 0)) for i in range(2) for d in (0, .2)]
tetes = repere("tetes", frerot + 1.2); pose(balaye(.35, 44, lambda x: 400 + 900 * x, .5), tetes, .7); regards(tetes + .1, 14, .3); t = tetes + .95; dit("06_0", 0, -18, .2)
# --- l'escalier : ils montent, les ombres montent derrière
monte = repere("monte", t + .75); passage(monte); [pose(pas(1000 + i), monte - .6 + .17 * i, .30, .3 - .6 * (i % 2)) for i in range(30)]; [pose(pas(1040 + i), monte + .08 + .19 * i, .2, -.2) for i in range(23)]; pose(balaye(4.4, 45, lambda x: 120 + 500 * x / 4.4, .5), monte, .6); tambour(monte, monte + 4.4, .32, .35)
# --- les rouages : elle s'arrête, elle se retourne, il continue
palier = repere("palier", monte + 4.4); passage(palier); [pose(pas(1070 + i), palier + .18 * i, .26, .3 - .6 * (i % 2)) for i in range(8)]; [pose(partiels(150 + 30 * (i % 3), .3, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .05), palier + .42 * i, .16, .5 - .5 * (i % 3)) for i in range(20)]; t = palier; dit("08_0", 1.5, -13, .1); [pose(pas(1080 + i), t - .5 + .19 * i, .24, -.3) for i in range(8)]
stop = repere("stop", t + .9); t = stop; dit("07_0", .35, -14, .1); M7 = [round(w[1], 3) for w in MOTS[-1]["mots"] if len(w[0]) > 1][:3]; I_ = [x + .22 for x in M7]; [gros(u, .7 + .1 * i, .3 - .3 * i, i) for i, u in enumerate(I_)]; [pose(verre(60 + i, .8, 50), u, .45) for i, u in enumerate(I_)]; maree = repere("quatre", I_[-1] + 1.2); gros(maree, 1.15, 0, 3); pose(verre(66, 1.4, 80), maree, .7); tambour(stop, maree, .3, .5)
# --- dehors, il finit de monter seul
haut = repere("haut", maree + 1.5); passage(haut); [pose(pas(1100 + i), haut + .2 * i, .26, .2 - .4 * (i % 2)) for i in range(18)]; pose(balaye(3.9, 48, lambda x: 500 + 250 * np.sin(5 * x), .5), haut, .6)
# --- la chambre de l'horloge : la vitre
tour = repere("tour", haut + 3.8); passage(tour); [pose(pas(960 + i), tour + .2 * i, .26, -.2) for i in range(7)]; t = tour; dit("09_0", 1.7, -15, .15, loin=.25); [pose(pas(980 + i), tour + 1.5 + .17 * i, .12, .5) for i in range(7)]; dit("10_0", .5, -14, .15, loin=.2); v1 = repere("v1", t + .3); vitre(v1, .7); t = v1 + .2; dit("11_0", .1, -13, -.1); v2 = repere("v2", t + .25); vitre(v2, .9); v3 = repere("v3", v2 + .55); vitre(v3, .7); v4 = repere("v4", v2 + 1.2); vitre(v4, 1.0)
yeux = repere("yeux", v4 + .9); regards(yeux, 16, .3)
# --- la réponse, puis les ombres se referment sur lui
front = repere("front", yeux + 1.0); t = front; dit("12_0", .5, -19, .1, loin=.12); dit("13_0", .7, -19, .1, loin=.12); bond = repere("bond", t + .8); pose(balaye(1.0, 49, lambda x: 150 + 1300 * x * x, .5), bond, .8); B2 = [bond + x for x in (1.05, 1.75)]; [eclate(u, i + 3, .8 + .06 * i) for i, u in enumerate(B2)]; submerge = repere("submerge", B2[-1] + .55); pose(balaye(1.0, 53, lambda x: 900 - 700 * x, .5), submerge - .2, .8); pose(C.chute(), submerge + .25, .5)
# --- la porte s'ouvre : Plume entre, il pose son bol ; clac
bol = repere("bol", submerge + 2.3); pose(tinte(520, .9), bol - 1.5, .3, .4); [pose(pas(1130 + i), bol - 1.5 + .42 * i, .2, .5 - .1 * i) for i in range(4)]; pose(partiels(780, .5, [(1, 1, 1), (2.3, .5, .5), (3.9, .3, .3)], .04), bol, 1.0); pose(C.basse(1.2, 70, 34, .03, .4, 2.2), bol, .9); pose(balaye(1.2, 50, lambda x: 1100 - 850 * x, .5), bol + .1, .5); t = bol + 1.2; dit("14_0", 0, -18, -.2)
# --- la promesse
promesse = repere("promesse", t + .6); main1 = repere("main1", promesse + 1.0); pose(partiels(300, .4, [(1, 1, 1), (2.7, .5, .5)], .05), main1, .35); main2 = repere("main2", promesse + 1.8); pose(partiels(400, .4, [(1, 1, 1), (2.7, .5, .5)], .05), main2, .3, .2); t = main2; dit("15_0", .35, -18, -.1)
# --- l'oiseau
seule = repere("seule", t + 1.1); passage(seule); battre = lambda u, g: pose(filtre(blanc(int(.13 * SR), int(u * 50)), 260, 1500) * np.hanning(int(.13 * SR)), u, g)
[battre(seule + .4 + .42 * i, .22) for i in range(4)]; t = seule + 1.5; dit("16_0", 0, -19, .1); arrete = repere("arrete", t + .35); [battre(arrete + .5 + .36 * i, .4 + .1 * i) for i in range(4)]; fin = repere("fin", arrete + 1.7); ting(fin, .9); pose(C.basse(2.2, 52, 26, .2, 1.0, 2.2), fin, 1.0); D = fin + 2.4; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- l'air : la pluie dehors, rien du tout chez Minuit ; un bourdon qui monte
e = np.interp(T, [0, pied - .2, pied, ville, ville + .6, D], [0, 0, .6, .6, 0, 0])
for c in (0, 1): X[:, c] += pluie(D + .1, 60 + 9 * c, c)[:N] * e * .045
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [volet, ville, tetes, monte, maree, haut, tour, v4, front, bond, bol - .05, bol, promesse, seule, arrete, fin, D - 1, D], [0, .6, 1.0, 1.0, 1.0, .2, .4, .8, .3, 1.0, 1.2, 0, 0, .2, .6, .9, .7, 0]))[:, None]
for a, b, N_ in ((front, bond, (174.6, 220, 261.6)), (promesse, arrete, (196, 246.9, 293.7, 392))): d = b - a + .8; x = sum(osc(d, q) * .05 for q in N_) * np.minimum(1, np.minimum(temps(d) / .9, (d - temps(d)) / .9)); pose(x, a - .2, .5)
r3 = lambda l: [round(float(x), 3) for x in l]
REPERES.update(bris2=r3(B2), coupsI=r3(I_)); sort(X, D)

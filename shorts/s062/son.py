from bande import *
base(secret=("16", 0))
amb("oiseaux", 0, fin("3"), 1.3); amb("vent", 0, fin("3"), .6); amb("oiseaux", m("4"), fin("5"), 1.5); amb("pluie", m("6"), fin("6"), 1.1); amb("vent", m("7"), fin("7"), 1.4); amb("oiseaux", m("8"), fin("15"), .9); amb("dedans", m("16"), FE, .9)
souffle(.1, .4, 900, .11); [claque(.35 + .8 * i, .25, .07, (500, 3000), .02) for i in range(3)]; tinte(m("1", 9), 1175, .06); [claque(m("1", 11) + .3 * i, .2, .06, (300, 1800), .02) for i in range(3)]; rate(fin("2") - .1); claque(m("3", 3), .14, .08, (250, 1400), .02)
[claque(m("4") + .78 * i, .3, .07, (600, 3600), .02) for i in range(3)]; tinte(m("4", 12), 1568, .09); [claque(m("5") + .12 * i, .13, .03, (1800, 6000), .006) for i in range(12)]; souffle(m("5", 9), .7, 2400, .05); coeur(m("6"), 2, .25)
souffle(m("7"), .5, 600, .1); souffle(m("7", 5), .5, 1400, .08); pas(m("8"), 5, .3, .09); coeur(m("12"), 2, .24); cordes(m("12", 3), (440, 554.4, 659.3), .08, .08); [claque(m("14") + .17 * i, .17, .03, (1600, 6000), .006) for i in range(16)]; [tinte(m("14", 6) + .15 * i, 880 * 1.06 ** i, .05, .25) for i in range(6)]
claque(m("15"), .6, .09, (900, 6000), .012); boum(m("15") + .45, .14, .25, (160, 80)); grince(m("15") + .3, .8, .1); etincelles(m("16", 6), .05); tinte(m("16", 12), 1319, .08); papier(m("17") - .05, .12); papier(m("17", 9), .07); cordes(m("18") - .05, (523.3, 659.3, 784, 1046.5), .09, .1); etincelles(m("18", 5), .05)
souffle(0, 1.3, 500, .15); souffle(m("2", 1) - .05, .3, 900, .1); souffle(m("2", 2) - .05, .3, 1500, .1)
mixe()

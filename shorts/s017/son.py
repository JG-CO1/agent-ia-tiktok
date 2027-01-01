from bande import *
base(secret=("12", 10))
amb("foule", 0, fin("5"), .5); amb("oiseaux", 0, fin("5"), .8); amb("vent", m("6"), m("7", 8), 1.2); amb("dedans", m("7", 8), m("8", 9), .8); amb("foule", m("8", 9), fin("9"), .7); amb("vent", m("10") - .1, fin("13"), 2.4); amb("vent", m("14") - .2, FE, .9); amb("nuit", m("14"), FE, .6)
T_ = lambda a, n, p=.16, g=.055: [claque(a + p * i, .05, g, (1800, 5200), .02) for i in range(n)]
souffle(.02, .8, .14); T_(.1, 8); souffle(m("1", 6), .9, .12); souffle(m("1", 11), .7, .12); T_(m("2", 2), 9); T_(m("2", 9), 11, .09, .07); etincelles(m("2", 9) + .2, .05); souffle(m("3") + .5, 1.0, 700, .14); [voixbete(m("4", 1) + .25 * i, (420, 560), .12, .05, "sin", (200, 1200)) for i in range(4)]; T_(m("5"), 9); pas(m("6") + .1, 7, .42, .1)
tinte(m("7"), 988, .08); tinte(m("7") + .18, 1174.7, .08); coeur(m("7", 12), 2, .25); T_(m("8", 2), 9, .15, .08); souffle(m("8", 9), .8, .1); T_(m("9"), 4, .4); pas(m("9", 5), 4, .36, .1); grince(m("9", 6), .8, .04)
souffle(m("10"), 1.4, .2); T_(m("10", 5), 8, .2); pas(m("11"), 4, .5, .12); souffle(m("11", 3), 1.2, .18); boum(m("11", 11) + .15, .35, 1.0); coeur(m("12"), 2, .3); papier(m("12", 5), .2); tinte(m("12", 12), 784, .1); tinte(m("12", 14), 1046.5, .08); papier(m("13", 1), .25); souffle(m("13", 1) + .5, .9, 800, .16)
[tinte(m("13", 3) + .4 + .185 * i, 2093 if i % 2 else 1760, .09 - .004 * i) for i in range(14)]; [tinte(m("14") - .25 + .2 * i, 2093 if i % 2 else 1760, .05) for i in range(2)]; eau(m("14", 2), 1.4, .05, 900); cordes(fin("14") - .1, (293.7, 370, 440, 587.3), .14, .11, 1.6)
# la mise en scène : train sur le pont, voisins, avalanche du toit, pelotes, neige
[claque(m("1", 11) + .1 + .13 * i, .09, .07, (120, 900), .03, -.6 + .09 * i) for i in range(13)]; boum(m("1", 11) + .5, .16, 1.6, (70, 40)); [voixbete(m("4") + .2 + .3 * i, (300, 420), .14, .05, "sin", (200, 1200), .6 * (-1) ** i) for i in range(2)]; pas(m("5") + .4, 4, .28, .08)
souffle(m("7") + 1.25, .5, 500, .22); boum(m("7") + 1.45, .4, 1.1); souffle(m("7") + 1.7, .8, 1000, .14); [pas(m("7", 8) + .6 + .28 * i, 1, .3, .05, .5 - .2 * i) for i in range(5)]; boum(m("9", 5) + .1, .2, 1.6, (70, 34))
pas(m("11", 3), 4, .48, .06); souffle(m("11", 11) + .2, .7, 1100, .16); souffle(m("12", 7) + .3, .8, 900, .14); souffle(m("12", 10) + .2, .9, 1200, .2); amb("feu", m("14") - .1, FE, .8)
mixe()

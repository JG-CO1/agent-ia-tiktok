from bande import *
base(secret=("12", 9))
amb("foule", 0, fin("5"), .5); amb("oiseaux", 0, fin("5"), .8); amb("vent", m("6"), m("7", 8), 1.4); amb("dedans", m("7", 8), m("8", 9), .8); amb("foule", m("8", 9), fin("9"), .7); amb("vent", m("10") - .1, fin("13"), 2.4); amb("vent", m("14") - .2, FE, .9); amb("nuit", m("14"), FE, .6)
T_ = lambda a, n, p=.16, g=.055: [claque(a + p * i, .05, g, (1800, 5200), .02) for i in range(n)]
souffle(.02, .8, .14); T_(.1, 8); souffle(m("1", 6), .9, .12); souffle(m("1", 11), .7, .12); T_(m("2", 2), 12); papier(m("3", 5), .15); [voixbete(m("4", 1) + .25 * i, (420, 560), .12, .05, "sin", (200, 1200)) for i in range(4)]; T_(m("5"), 9); pas(m("6", 3), 5, .4, .1)
tinte(m("7"), 988, .08); tinte(m("7") + .18, 1174.7, .08); coeur(m("7", 12), 2, .25); T_(m("8", 2), 9, .15, .08); souffle(m("8", 9), .8, .1); T_(m("9"), 4, .4); pas(m("9", 5), 4, .36, .1); papier(m("9", 10), .15)
souffle(m("10"), 1.4, .2); T_(m("10", 5), 8, .2); pas(m("11"), 4, .5, .12); souffle(m("11", 3), 1.2, .18); boum(m("11", 11) + .15, .35, 1.0); coeur(m("12"), 2, .3); papier(m("12", 5), .2); tinte(m("12", 12), 784, .1); tinte(m("12", 14), 1046.5, .08); papier(m("13", 1), .25)
[tinte(m("13", 5) + .2 * i, 2093 if i % 2 else 1760, .09) for i in range(6)]; [tinte(m("14") - .25 + .2 * i, 2093 if i % 2 else 1760, .05) for i in range(2)]; eau(m("14", 2), 1.4, .05, 900); cordes(fin("14") - .1, (293.7, 370, 440, 587.3), .14, .11, 1.6)
mixe()

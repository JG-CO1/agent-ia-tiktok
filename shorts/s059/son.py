from bande import *
base(secret=("12", 0))
amb("dedans", 0, m("1", 11), 1); amb("foule", 0, m("1", 11), .8); amb("oiseaux", m("1", 11), fin("1"), 1.3); amb("foule", m("2"), fin("2"), 1.3); amb("dedans", m("3"), fin("6"), 1); amb("foule", m("6", 5), fin("7"), 1); amb("oiseaux", m("6", 5), fin("7"), .9); amb("dedans", m("8"), fin("9"), 1); amb("vent", m("10"), fin("10"), 1.6); amb("dedans", m("11"), FE, .7)
souffle(.15, .4, 900, .12); tinte(.3, 1568, .09); oh(.5, .07, 1, 380); tinte(m("1", 15), 1976, .08); souffle(m("2", 1), .35, 1000, .12); [claque(m("2", 4) + .33 * i, .18, .04, (400, 2200), .012) for i in range(4)]; [tinte(m("2", 9) + .3 * i, 2400, .05, .25) for i in range(3)]; tinte(m("3", 3), 880, .07)
cordes(m("4", 9), (440, 523.3, 659.3), .08, .08); amb("vent", m("4", 10), fin("4"), 1.5); [souffle(m("5", 7) + .35 * i, .25, 1700, .05, .4 * (-1) ** i) for i in range(6)]; [claque(m("7", 3) + .5 * i, .14, .05, (300, 1600), .015) for i in range(3)]; coeur(m("7", 5), 1, .22)
pas(m("8", 8), 4, .3, .09); grince(m("8", 10), .6, .05); [claque(m("9") + .35 * i, .16, .03, (1800, 6000), .005) for i in range(9)]; coeur(m("9", 6), 2, .3)
course(m("10"), m("10", 6), .13, 7); pas(m("10", 6), 5, .5, .1); grince(m("11") + .05, 1.0, .1); [souffle(m("12") + .17 * i, .2, 1900, .05, .6 * (-1) ** i) for i in range(14)]; etincelles(m("12", 3), .05); coeur(m("13", 1), 2, .2)
pas(m("14"), 4, .28, .09); [tinte(m("14", 6) + .1 * i, f, .07) for i, f in enumerate((1175, 1568))]; cordes(m("16"), (523.3, 659.3, 784, 1046.5), .09, .1); papier(m("16", 2), .06)
mixe()

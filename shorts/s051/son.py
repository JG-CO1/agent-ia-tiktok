from bande import *
base(secret=("14", 3))
amb("dedans", 0, fin("1"), 1.2); amb("foule", m("2"), m("2", 6), 1.6); amb("vent", m("3"), fin("3"), 1); amb("grondement", m("4"), fin("4"), .9); amb("dedans", m("5"), fin("8"), 1.2); amb("oiseaux", m("9"), fin("10"), 1); amb("grondement", m("11"), m("11", 6), .7); amb("vent", m("11", 6), fin("11"), 1); amb("dedans", m("12"), fin("16"), 1.2); amb("foule", m("18"), FE, 2)
papier(m("1", 9) + .1, .3); tinte(m("1", 12), 988, .1); boum(m("2", 2), .4, 1.2); oh(m("2", 3), .1, 1, 380); rate(m("2", 9), .1); monte(m("3", 8), 1.1); tinte(m("4", 5), 1318, .05); [claque(m("4", 6) + .17 * i, .1, .03, (1500, 5000), .006) for i in range(8)]
papier(m("7") + .1, .3); etincelles(m("7") + .35, .06); tinte(m("7", 3), 1568, .09); souffle(m("7", 4) + .15, .5, 1200, .12); papier(m("7", 7), .25); papier(m("8") + .5, .35); rate(m("8", 5), .12); course(m("9"), m("9", 5), .1, 6); claque(m("9", 6) + .45, .5, .15, (120, 2400), .05); cloche_(m("9", 9), 784, .09); pas(m("10"), 4, .42, .1); rate(m("10", 6), .12)
course(m("11"), m("11", 5), .08, 9); voixbete(m("11", 3), (700, 900, 760), .5, .05); souffle(m("11", 10), .6, 1500, .12); papier(m("12", 1), .2)
papier(m("12", 7), .3); [claque(m("12", 9) + .22 * i, .45, .08, (90, 1600), .03) for i in range(5)]; papier(m("13", 1), .3); coeur(m("13", 3), 2, .3); rate(m("16", 1), .08); monte(m("17") + .5, 1.3, (200, 2400), .2); souffle(m("17", 4) + .1, 1.3, 700, .2); oh(m("18"), .14, 1.2, 420); etincelles(m("18", 3)); eau(m("18", 4), .5, .06, 900); tinte(m("18", 5), 1568, .1)
mixe()

from bande import *
base(secret=("7", 0))
amb("dedans", 0, m("1", 7), 1.2); amb("vent", m("1", 7), fin("1"), 1.2); amb("dedans", m("2"), fin("2"), 1); amb("foule", m("3"), fin("3"), 1.4); amb("dedans", m("4"), fin("10"), 1); amb("vent", m("11"), fin("12"), 1.4); amb("foule", m("11", 12), fin("11"), .8); amb("dedans", m("13"), FE, 1.1); amb("grondement", m("15", 4), FE, .8)
[souffle(m("1", 8) + .5 * i, .4, 1600, .1) for i in range(4)]; eau(m("1", 14), .9, .2, 500); eau(m("1", 16), .7, .16, 600); grince(m("2", 2), .7, .09); etincelles(m("2", 7), .05); oh(m("3", 9), .09, 1.2); souffle(m("4", 1) + .3, 1.0, 1500, .25); etincelles(m("4", 6), .05)
souffle(m("5", 1), .4, 900, .12); tinte(m("5", 6), 784, .08); tinte(m("6", 1), 1318, .08); coeur(m("7", 2), 2, .3); pas(m("8", 1), 3, .3, .12); pas(m("8", 3), 4, .28, .07); claque(m("8", 6) + .1, .4, .12, (200, 1400)); claque(m("8", 6) + .25, .35, .12, (200, 1400)); gong(m("9"), 196, .1)
pas(m("12", 2), 7, .3, .1); [souffle(m("12", 7) + .33 * i, .3, 1700, .1) for i in range(5)]; [claque(m("12", 8) + .22 * i, .15, .1, (120, 700)) for i in range(5)]; [papier(m("13", 5) + .5 * i, .06) for i in range(6)]; gong(m("14", 1), 147, .1)
claque(m("15", 4), 1.0, .2, (90, 1500), .05); boum(m("15", 4), .5, 1.0); devant(m("15", 4)); grince(m("15", 6), .9, .09); coeur(m("16"), 3, .3); souffle(m("16", 3) + .1, .5, 3200, .08)
souffle(0, 1.5, 450, .15); souffle(m("1", 3) - .1, .8, 850, .12)
mixe()

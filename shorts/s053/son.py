from bande import *
base(secret=("14", 9))
amb("nuit", 0, fin("3"), 1.1); amb("feu", .2, fin("3"), .8); amb("oiseaux", m("4"), fin("5"), 1.1); amb("vent", m("5"), fin("5"), .9); amb("dedans", m("6"), fin("6"), 1); amb("vent", m("7"), fin("8"), .6); amb("vent", m("9"), fin("11"), 1.7); amb("oiseaux", m("12"), fin("14"), .8); amb("oiseaux", m("15"), FE, 1.2)
papier(m("1", 10), .12); coeur(m("1", 13), 1, .3); oh(m("2", 3), .05, 1.6, 240); coeur(m("3", 1), 2, .28); tinte(m("3", 8) + .3, 784, .06); tinte(m("4", 6), 1318, .08); [tinte(m("4", 8) + .28 * i, 784 * r, .06) for i, r in enumerate((1, 1.19, 1.5, 1.78, 2))]; papier(m("5", 9), .15); papier(m("5", 11), .12)
[tinte(m("6") + .9 * i, 1046, .05, .25) for i in range(3)]; eau(m("8", 3), .9, .12, 900); [claque(m("8", 5) + .13 * i, .18, .08, (80, 900), .03) for i in range(5)]; papier(m("8", 14), .15); etincelles(m("8", 14), .03)
claque(m("9", 4), .6, .12, (200, 3200), .02); boum(m("9", 4), .3, .8); claque(m("9", 6), .6, .12, (200, 3200), .02); boum(m("9", 7), .3, .8); tinte(m("10", 8), 659, .08, 1.8); coeur(m("11"), 2, .28)
papier(m("12", 5), .08); coeur(m("12", 9), 2, .25); cordes(m("13", 2), g=.1); etincelles(m("14", 9)); tinte(m("14", 10), 1568, .1); souffle(m("15", 3), 1.4, 500, .22); claque(m("15", 7), .45, .12, (90, 1500), .04); oh(m("16") - .3, .09, 1.2, 420); etincelles(m("16", 6), .05)
mixe()

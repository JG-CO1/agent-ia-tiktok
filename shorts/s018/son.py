from bande import *
base(secret=("13", 0))
amb("foule", 0, m("1", 10), .5); amb("nuit", m("1", 10), m("14", 4), .8); amb("dedans", 0, FE, 1); amb("grondement", m("1", 10), m("13"), .7); amb("vent", m("7"), fin("9"), .9); amb("oiseaux", m("14", 4), FE, 1); amb("foule", m("15"), FE, .5)
grince(.05, .35, .06); souffle(.3, .4, .12); claque(.83, .25, .14, (200, 1600), .03); boum(.85, .3, .9); tinte(m("1", 14), 1318.5, .09); boum(m("1", 16), .5, 1.4); [tinte(m("2") + .24 * i, 784 + 40 * i, .05) for i in range(9)]; claque(m("2", 5) - .05, .2, .12, (300, 2000), .03); coeur(m("2", 5), 2, .25)
souffle(m("3"), 1.4, .12); grince(m("4") + .05, 1.1, .06); tinte(m("4", 5), 1568, .07); souffle(m("4", 6) + .8, .7, 600, .18); tinte(m("4", 9), 1568, .07); souffle(m("5", 4), 1.2, .2); coeur(m("5", 9), 1, .25)
[boum(m("6") + .6 + .32 * i, .2, .5, (110, 50)) for i in range(4)]; grince(m("6") + .6, 1.1, .05); souffle(m("6", 6), .4, .14); coeur(m("7"), 4, .3); grince(m("7", 4), .8, .07); course(m("9"), m("9", 3), .1, 6); grince(m("9", 3), .5, .09); claque(m("9", 4) + .2, .4, .16, (100, 900), .05); boum(m("9", 7), .45, 1.3); grince(m("9", 7), .9, .06)
grince(m("10") + .68, 1.1, .08); boum(m("10") + 1.8, .22, .8); tinte(m("11", 7), 988, .09); coeur(m("12"), 3, .25); boum(m("13"), .4, 1.6); tinte(m("14", 3), 784, .08); grince(m("14", 1), .9, .04); etincelles(m("14", 5), .06); course(m("15") - .05, m("15") + 1.2, .09, 8); cordes(fin("15") - .1, (293.7, 370, 440, 587.3), .14, .11, 1.6)
# la mise en scène : yeux qui s'ouvrent, nacelle, souffle des géants, larme, doigt sur la plaque, clin d'œil
[claque(m("1", 10) + .3 + .085 * i, .07, .05, (900, 4200), .012, .5 * (-1) ** i) for i in range(9)]; boum(m("2") + 2.28, .4, .9, (120, 50)); [souffle(m("3") + .45 + .6 * i, .5, 900, .12, .6 * (-1) ** i) for i in range(2)]
grince(m("5"), 1.1, .06); papier(m("5", 4) + .4, .1); [souffle(m("8") + .5 + .85 * i, .9, 380, .16) for i in range(2)]; eau(m("9", 11) + .95, .6, .2, 400); pas(m("10") + 2.0, 3, .42, .09); pas(m("11", 3), 4, .34, .1)
[claque(m("13") + .15 + .3 * i, .05, .09, (1200, 4000), .03) for i in range(4)]; grince(m("14") + .9, .6, .05); souffle(m("14", 4) + .5, 1.0, 900, .12); grince(m("15", 3) + .85, .6, .05); tinte(m("15", 3) + 1.75, 1975, .08)
mixe()

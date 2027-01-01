from bande import *
base(secret=("16", 2))
amb("foule", 0, fin("15"), .7); amb("oiseaux", 0, fin("10"), .6); amb("dedans", m("17"), FE, 1)
amb("grondement", .1, 3.2, 1.0, .1, .8); [claque(m("1", 6) + .24 * i, .2, .04, (1500, 5000), .006) for i in range(6)]; [tinte(m("1", 11) + .3 * i, 1175, .05, .5) for i in range(2)]; amb("grondement", m("2"), fin("2"), .8, .1, .2)
voixbete(m("3", 1), (2300, 2500, 2300), .45, .1, "sin", (900, 5000)); grince(m("3") + .2, .55, .09); [grince(m("3", 5) + 1.25 * i, .35, .05) for i in range(2)]; claque(m("5") + .32, .2, .07, (400, 2600), .02); boum(m("5") + .9, .35, .8); claque(m("5") + .9, .28, .1, (300, 3000), .03); [claque(m("5") + 1.1 + .13 * i, .1, .05, (300, 1800), .015, .4 * (-1) ** i) for i in range(7)]
[papier(m("5", k), .22) for k in (7, 8, 9)]; cordes(m("6", 3), g=.08); souffle(m("7", 2), .5, 700, .12); rate(m("7", 9) + .2, .1); [voixbete(m("7", 16) + .3 * i, (420, 300), .16, .06, "scie", (700, 3000)) for i in range(4)]
course(m("11", 1), m("12") - .1, .09, 11); [voixbete(m("11", 2) + .25 * i, (380, 620, 300), .14, .1) for i in range(3)]; papier(m("12", 2), .2); tinte(m("13", 1), 1568, .07); gong(m("16", 2), 196, .1, 1.6); voixbete(fin("16") + .05, (620, 900, 700, 480), .38, .1, "scie", (600, 3200))
[claque(m("17") + a, .3, .07, (150, 1700), .03) for a in (.4, .85, 1.08, 1.22, 1.34, 1.46, 1.56, 1.66, 1.75, 1.91, 2.11, 2.31, 2.5, 2.7)]; papier(m("17", 4), .25); papier(m("17", 6), .25)
# mise en scène refaite : les actions des nouvelles images
[voixbete(m("1", 11) + .1 + .22 * i, (1500, 1900), .09, .05, "scie", (1200, 5000), .3 * (-1) ** i) for i in range(4)]; voixbete(m("2") + .8, (430, 430), .25, .05, "scie", (300, 1800), .5); grince(m("4") + .1, .9, .06); claque(m("7", 5) + .3, .16, .06, (400, 2400)); grince(m("12", 5) + .1, 1.3, .06); tinte(m("15") + .3, 1568, .07); [boum(m("15", 2) + .35 * i, .2, .4, (120, 55)) for i in range(3)]; souffle(m("15", 3) + .3, .5, 700, .12); souffle(m("16") + .15, .35, 1500, .18)
mixe()

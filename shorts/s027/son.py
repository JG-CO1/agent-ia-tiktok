from bande import *
base(secret=("14", 3))
amb("foule", 0, fin("1"), .6); amb("dedans", m("2"), fin("3"), 1); amb("foule", m("4"), fin("6"), 1); amb("dedans", m("7"), m("7", 7), 1); amb("eau", m("7", 7), fin("7"), 1.3); amb("dedans", m("8"), fin("8"), 1); amb("vent", m("9"), fin("9"), 1.2); amb("nuit", m("10"), fin("10"), .6); amb("oiseaux", m("11"), fin("11"), 1); amb("nuit", m("12"), FE, .6)
oh(.08, .2, 1.1, 430); [boum(.25 + .85 * i, .45, .8, (74, 32)) for i in range(3)]; boum(m("1", 6), .3, .5); papier(m("2", 3), .25); voixbete(m("3", 6), (500, 420, 640), .4, .07, "sin", (300, 3000))
[claque(m("4", 3) + .32 * i, .18, .22, (200, 1400), .08) for i in range(4)]; eau(m("5", 1), .5, .2, 500); eau(m("5", 2) + .2, .5, .16, 600); voixbete(m("5", 6) - .1, (260, 130), .3, .14, "scie", (120, 900)); claque(m("5", 6), .3, .12, (150, 900), .05); claque(m("5", 10), .5, .08, (300, 3000), .02); boum(m("5", 10), .35, .6)
[voixbete(m("6") + .02 + 1.05 * i, (170, 340, 210), .24, .09, "sin", (120, 1200)) for i in range(3)]; tinte(m("6", 5), 1318, .07); oh(m("6", 9), .2, 1.2, 480); oh(m("6", 11), .16, 1.0, 560); course(m("6", 12), m("6", 15) + .3, .08, 9)
claque(m("7", 6), .45, .09, (200, 2600), .02); rate(m("7", 13), .09); papier(m("8", 2), .22); tinte(m("8", 4), 1568, .09)
souffle(m("9", 4) + .3, .9, 1600, .22); souffle(m("9", 7), .5, 2200, .16); etincelles(m("9", 8), .07); voixbete(m("10", 1), (520, 400, 460, 340), 1.0, .1, "scie", (400, 2400)); [claque(m("10", 2) + .2 * i, .1, .06, (2500, 7000), .012) for i in range(7)]
[claque(m("11", 1) + .22 * i, .14, .1, (1500, 6000), .03) for i in range(8)]; etincelles(m("11", 6), .06); [tinte(m("12") + 1.2 + .28 * i, (988, 784)[i % 2], .11, 1.1) for i in range(4)]; pas(m("12") + 1.55, 2, .32, .08)
grince(m("13"), .8, .1); monte(m("13", 2), 1.0, (200, 900), .08); coeur(m("13", 6), 2, .18); rate(m("14", 3) + .55, .1); voixbete(m("15", 3) + .45, (300, 300), .1, .07, "scie", (300, 2000)); boum(m("16", 3), .3, .5); dinde(fin("16") + .15, .07)
# la mise en scène : la valise qui racle, elle gonfle, goéland, atterrissage dans la neige, avion de papier, lumière
souffle(1.4, 1.5, 500, .18); [claque(m("1", 5) + .15 + .34 * i, .15, .2, (200, 1300), .08) for i in range(4)]; souffle(m("5", 8) + .25, .5, 500, .24); [voixbete(m("8") + .1 + .16 * i, (1900, 1300, 1000), .15, .06, "scie", (900, 4200)) for i in range(2)]; claque(m("9", 4) + 1.05, .3, .2, (300, 2400), .06)
souffle(m("10", 2) + 2.75, .8, 1800, .12); claque(m("14") + .56, .3, .05, (200, 2400), .012); [claque(m("16") + .1 + .36 * i, .15, .22, (200, 1400), .08) for i in range(4)]
mixe()

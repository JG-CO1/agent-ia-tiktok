from bande import *
base(secret=("13", 0))
amb("nuit", .4, fin("5"), .8); amb("vent", 0, fin("3"), 1.2); amb("foule", m("7", 7), fin("7"), 1.3); amb("vent", m("8"), fin("9"), 1); amb("nuit", m("10"), FE, .8); amb("foule", m("12", 2), m("12", 8), 1.8)
voixbete(0, (1900, 500), .36, .09, "sin", (300, 3500)); boum(.35, .75, 1.6, (90, 28)); claque(.35, .5, .5, (80, 1400), .14); etincelles(.5); pas(m("1", 9) + .3, 3, .3, .08)
[claque(m("1", 10) + .09 * i, .1, .02, (2000, 6000), .004) for i in range(9)]; eau(m("2", 5), .5, .08, 900); papier(m("2", 8), .15); etincelles(m("3", 4), .04); souffle(m("5") + 1.0, .7, 500, .2); coeur(m("5", 1) + .5, 2, .2)
tinte(m("6", 5), 1318); etincelles(m("6", 9), .05); oh(m("7", 1), .07, 1.2, 360); voixbete(m("9", 2), (1700, 600), 1.0, .05, "sin", (300, 3500)); boum(m("9", 7) + .85, .3, .5); tinte(m("9", 11), 988); tinte(m("10") + .58, 1568, .1)
course(m("10", 2), m("10", 8), .1, 7); claque(m("10", 8) + .57, .5, .05, (1200, 6000), .01); course(m("11"), m("11", 3), .08, 7); [claque(m("11") + .12 + .42 * i, .4, .05, (1200, 6000), .01) for i in range(3)]; [claque(m("11", 3) + .07 + .13 * i, .3, .04, (1200, 6000), .01, .1 * (-1) ** i) for i in range(8)]; rate(m("11", 9), .1); boum(m("12"), .4, 1.2)
oh(m("13") - .1, .16, 1.5, 320); etincelles(m("13"), .07); coeur(m("14", 1), 2, .2); cordes(m("14", 6)); monte(m("14", 9) + .9, 1.1, (300, 2200), .12); etincelles(m("14", 9)); etincelles(m("16") + .2, .05); cordes(m("16", 3), (523.3, 659.3, 784, 1046.5), .09, .1)
# la mise en scène : glissade mimée, lampadaire, larme d'or, chat, gradins qui s'éteignent, têtes qui se lèvent
voixbete(m("4") + .15, (500, 1100, 400), .5, .05, "sin", (300, 2500)); claque(m("7", 14) + 1.2, .35, .2, (400, 2600), .06); tinte(m("7", 14) + 1.25, 620, .09, 1.2); tinte(m("8") + .95, 1760, .09); etincelles(m("8") + 1.15, .06)
voixbete(m("9", 10) + .95, (620, 820, 560), .35, .05, "sin", (400, 2500)); [boum(m("11", 7) + .1 + .2 * i, .16, .4, (110, 50)) for i in range(6)]; [tinte(m("12", 6) + .3 + .45 * i, (523, 587, 659, 784)[i], .05) for i in range(4)]; souffle(m("15") + .5, 1.2, 900, .1)
mixe()

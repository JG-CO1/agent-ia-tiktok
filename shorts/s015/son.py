from bande import *
base(secret=("15", 0))
amb("foule", 0, 1.2, .8, .1, .8); amb("oiseaux", 1.0, fin("3"), 1.2); amb("vent", 1.0, fin("5"), .8); amb("dedans", m("4", 3), m("4", 10), .8); amb("vent", m("6"), fin("9"), .7); amb("foule", m("10"), fin("11"), 2.2); amb("vent", m("12"), FE, .8)
ronfle = lambda a, g=.1: (voixbete(a, (70, 95, 80), .7, g, "scie", (80, 900)), voixbete(a + .85, (700, 420), .45, g * .35, "scie", (900, 3000)))
ronfle(m("1", 13)); ronfle(fin("1") - .5); ronfle(m("4", 2)); ronfle(m("4", 6)); ronfle(m("6", 3))
claque(m("3", 3), .2, .06, (900, 3200), .015); tinte(m("4", 4), 1318.5, .05); course(m("4", 10), m("5"), .08, 7); tinte(m("5", 4), 1568, .06); ronfle(m("5", 9), .06); eau(m("6", 4) + .05, .8, .18, 600); oh(m("6", 5), .05, 1.0, 340)
[voixbete(m("8") + .22 * i, (210 + 30 * (i % 2), 190 + 40 * (i % 3)), .24, .05, "scie", (300, 2200), .6 - .2 * i) for i in range(6)]; [claque(m("8", 7) + .25 + .2 * i, .25, .05, (1000, 3800), .012) for i in range(3)]
corde(m("9", 5), 700, .5, .12); voixbete(m("10"), (2300, 2500, 2300), .5, .1, "sin", (1500, 4000)); etincelles(m("10", 3)); pas(m("11"), 4, .38, .07); etincelles(m("11", 6), .05); cordes(m("11", 8), (392, 493.9, 587.3, 784), .22, .1)
course(m("12"), fin("12"), .1, 8); boum(m("13"), .3, .8); claque(m("13", 4), .35, .12, (200, 1800), .05); coeur(m("14", 1), 1, .3); voixbete(m("15") - .32, (2400, 2600, 2400), .3, .12, "sin", (1500, 4000)); rate(fin("15") + .15, .16)
# mise en scène refaite : les actions des nouvelles images
ronfle(1.1, .07); boum(m("2") + .1, .3, 1.2); etincelles(m("2") + .2, .05); [tinte(m("3") + .5 + .07 * i, 1568 if i % 2 else 1318, .05, .18) for i in range(9)]; monte(m("4") + .9, .9, (200, 1400), .14); [claque(m("4", 3) + .2 * i, .08, .05, (300, 2200)) for i in range(8)]; papier(m("4", 3) + .4, .1); amb("grondement", m("4", 10), m("5"), .7, .1, .2); etincelles(m("5", 4) + .05, .05)
[tinte(m("6") + .3 + .33 * i, 1976, .06, .15) for i in range(3)]; souffle(m("6", 3) + .25, .6, 900, .14); eau(m("6", 8), 1.0, .14, 500); [boum(m("8", 7) + .25 + .2 * i, .2, .4, (130, 60)) for i in range(3)]; boum(m("9", 5) + .1, .45, 1.8, (62, 28)); voixbete(m("10") + .2, (160, 620, 380, 700), .45, .14, "scie", (200, 2600)); souffle(m("10") + .3, .7, 1400, .18); [boum(m("10", 1) + .35 * i, .28, .9) for i in range(4)]
tinte(m("11") + .1, 1318, .08); [(voixbete(m("11", 8) + .24 * i, (f, f * 1.01), .22, .07, "scie", (300, 2600)), voixbete(m("11", 8) + .24 * i, (f * 1.25, f * 1.26), .22, .05, "scie", (300, 2600))) for i, f in enumerate((392, 392, 523, 659, 784))]; oh(m("12", 5), .12, 1.0, 380); oh(m("13") + .4, .08, .8, 420); boum(m("14") + .9, .35, 1.6, (58, 26)); pas(m("15") + .4, 3, .16, .08); ronfle(m("15") + 1.0, .1)
mixe()

from bande import *
base(secret=("13", 0))
amb("foule", 0, fin("4"), .7); amb("oiseaux", m("2"), fin("3"), .8); amb("vent", m("5"), fin("6"), .9); amb("nuit", m("5", 9), fin("7"), .6); amb("vent", m("8", 6), m("9"), 1.2); amb("vent", m("10"), fin("11"), 1.3); amb("dedans", m("12"), fin("12"), 1); amb("vent", m("13"), FE, .8)
claque(.12, .5, .08, (200, 2400), .02); tinte(.15, 988, .1); [voixbete(.5 + .28 * i, (392 + 60 * (i % 2), 385 + 60 * (i % 2)), .2, .08, "scie", (300, 2400), .4 * (-1) ** i) for i in range(3)]
pas(m("1", 11), 5, .3, .1); pas(m("2"), 6, .28, .1); etincelles(m("2", 9), .05); voixbete(m("3", 4), (420, 620), .22, .07, "sin", (300, 3000))
tinte(m("4", 4), 1318, .1); oh(m("4", 6), .12, 1.0, 360); [claque(m("4", 7) + d, .35, .05, (2000, 8000), .01) for d in (-.05, .37, .8, 1.2)]
pas(m("5"), 6, .38, .07); voixbete(m("5", 12), (520, 380), .45, .06, "sin", (300, 3000)); cordes(m("7", 9), g=.08); pas(m("7", 9), 4, .35, .08)
coeur(m("8", 1), 2, .2); pas(m("8", 6), 3, .36, .1); claque(m("8", 10) + .05, .4, .12, (900, 5000), .03); tinte(m("8", 10) + .25, 1976, .05); etincelles(m("9", 2), .05); pas(m("9"), 6, .4, .08)
[claque(m("11") + .28 * i, .25, .04, (1400, 5000), .008) for i in range(4)]; papier(m("11", 8) + .3, .14); papier(m("11", 8) + .75, .12); tinte(m("12", 3), 880, .07); tinte(m("12", 3) + .3, 880, .07)
coeur(m("13"), 2, .28); [claque(m("13", 3) + .45 * i, .2, .06, (150, 900), .02) for i in range(4)]; [claque(m("13", 8) + .13 * i, .26, .05, (150, 900), .02) for i in range(10)]; voixbete(m("13", 9), (500, 760), .16, .1, "scie", (400, 2600)); voixbete(m("13", 9) + .3, (520, 800), .16, .1, "scie", (400, 2600))
etincelles(m("14"), .06); cordes(m("14", 3), (523.3, 659.3, 784, 1046.5), .09, .1); pas(m("14", 3), 5, .4, .08)
# la mise en scène : les voitures rentrent, le trou et le piano, il se couche, les avis collés au mur, le feu passe au vert
[souffle(m("5") + .3 + .7 * i, .8, 420, .14, .5 * (-1) ** i) for i in range(3)]; grince(m("7", 9) + .5, .7, .06); souffle(m("10", 8) + .5, .8, 700, .12); [papier(m("12") + .05 + .3 * i, .1) for i in range(8)]; tinte(m("14") + .9, 988, .1); claque(m("14") + .88, .3, .05, (200, 2400), .015); souffle(m("13", 8) + .1, .7, 900, .14)
mixe()

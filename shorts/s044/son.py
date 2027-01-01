from bande import *
base(secret=("13", 7))
amb("nuit", 0, fin("2"), .8); amb("vent", 0, fin("2") + .3, 1.2); amb("dedans", m("3"), fin("3"), 1); amb("nuit", m("4"), fin("8"), .7); amb("pluie", m("9"), m("9", 3), 1.3); amb("vent", m("9", 3), m("10"), 1.3); amb("dedans", m("11"), FE, 1)
corde(.1, 880, 1.6, .12); [tinte(.3 + .35 * i, 1318 + 90 * i, .05) for i in range(6)]; etincelles(m("1", 9)); souffle(m("2", 7) + .5, 1.4, 350, .25); papier(m("4")); boum(m("4", 3) + .75, .6, .7); claque(m("4", 3) + .75, .3); papier(m("4", 6)); [tinte(m("7", 7) + .3 + .1 * i, 660 * 2 ** (i / 7), .04, .2) for i in range(7)]
tinte(m("5", 10), 740); claque(m("6", 3), .2, .05, (1500, 6000), .01); [voixbete(m("6", 6) + .17 * i, (620, 480), .1, .05, "sin", (300, 2500)) for i in range(6)]; rate(m("8", 4), .1); coeur(m("8", 2), 2, .2)
amb("grondement", m("10"), fin("10") + .3, 1.2); voixbete(m("10", 2), (180, 220, 160), 1.1, .07, "scie", (80, 900)); cordes(m("11"), (440, 349.2, 293.7), .3, .07, 2); claque(m("11", 7) + .67, .4, .05, (1200, 6000), .01)
[(boum(m("12", i), .5, .25, (130, 70)), claque(m("12", i), .6, .06, (200, 1600), .015)) for i in range(3)]; grince(m("13") + .2, .7, .12); pas(m("13", 9), 7, .24, .16); tinte(m("14", 8), 1568, .1); cordes(m("14", 9)); etincelles(m("14", 12), .05)
boum(m("15", 2) + 1.0, .6, .8); claque(m("15", 2) + 1.0, .45, .07, (400, 3500), .015); cordes(m("16"), (523.3, 659.3, 784, 1046.5), .09, .12); [voixbete(fin("16") + .1 + .17 * i, (700, 560), .1, .05, "sin", (300, 2500)) for i in range(5)]
# la mise en scène : chute du pion, géant qui se lève, tour qui glisse, oiseaux, cloche de verre, objets, rois qui tombent
claque(m("2", 7) + 1.55, .3, .08, (500, 3000), .015); monte(m("3") + 1.0, .8, (50, 130), .12); boum(m("3") + 1.0, .45, 1.4, (80, 34)); grince(m("4", 6) + .25, .55, .07); boum(m("4", 6) + .8, .35, .5)
[papier(m("5") + .5 + .12 * i, .08) for i in range(4)]; [tinte(m("5", 4) + .15 + .13 * i, 1500 + 230 * ((i * 3) % 5), .03, .15) for i in range(5)]; [voixbete(m("6") + .85 + .2 * i, (900 + 150 * i, 1100 + 150 * i), .16, .035, "sin", (500, 3000)) for i in range(3)]; [claque(m("6", 6) + .5 + .25 * i, .1, .04, (900, 4000), .01) for i in range(4)]
tinte(m("11") + 1.0, 1318, .08, 1.2); [souffle(m("13", 8) + .25 + .4 * i, .3, 1100, .12) for i in range(2)]; [claque(m("14") + 1.05 + .13 * i, .14, .05, (400, 2600), .01) for i in range(3)]; pas(m("15"), 4, .2, .1)
claque(m("16") + .52, .3, .1, (350, 2800), .02); souffle(m("16", 2) + .4, .5, 600, .2); boum(m("16", 2) + .55, .8, 1.3, (95, 36)); etincelles(m("16", 2) + .6, .06)
mixe()

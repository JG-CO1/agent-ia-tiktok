from bande import *
base(secret=("13", 7))
amb("nuit", 0, fin("2"), .8); amb("vent", 0, fin("2") + .3, 1.2); amb("dedans", m("3"), fin("3"), 1); amb("nuit", m("4"), fin("8"), .7); amb("pluie", m("9"), m("9", 3), 1.3); amb("vent", m("9", 3), m("10"), 1.3); amb("dedans", m("11"), FE, 1)
corde(.1, 880, 1.6, .12); [tinte(.3 + .35 * i, 1318 + 90 * i, .05) for i in range(6)]; etincelles(m("1", 9)); souffle(m("2", 7) + .5, 1.4, 350, .25); papier(m("4")); claque(m("4", 3), .15); papier(m("4", 6)); claque(m("7", 7), .12, .04, (1200, 5000), .008)
tinte(m("5", 10), 740); claque(m("6", 3), .2, .05, (1500, 6000), .01); [voixbete(m("6", 6) + .17 * i, (620, 480), .1, .05, "sin", (300, 2500)) for i in range(6)]; rate(m("8", 4), .1); coeur(m("8", 2), 2, .2)
amb("grondement", m("10"), fin("10") + .3, 1.2); voixbete(m("10", 2), (180, 220, 160), 1.1, .07, "scie", (80, 900)); cordes(m("11"), (440, 349.2, 293.7), .3, .07, 2); claque(m("11", 7) + .75, .4, .05, (1200, 6000), .01)
[(boum(m("12", i), .5, .25, (130, 70)), claque(m("12", i), .6, .06, (200, 1600), .015)) for i in range(3)]; grince(m("13") + .2, .7, .12); pas(m("13", 9), 7, .24, .16); tinte(m("14", 8), 1568, .1); cordes(m("14", 9)); etincelles(m("14", 12), .05)
claque(m("15", 5) + .35, .45, .07, (400, 3500), .015); cordes(m("16"), (523.3, 659.3, 784, 1046.5), .09, .12); [voixbete(fin("16") + .1 + .17 * i, (700, 560), .1, .05, "sin", (300, 2500)) for i in range(5)]
mixe()

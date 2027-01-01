from bande import *
base(secret=("12", 0))
amb("dedans", 0, FE, 1); amb("foule", m("4", 6), m("5", 6), 2.2)
# le violon : une petite phrase tenue, reprise plus bas selon la scène
AIR = (440, 523.3, 659.3, 587.3, 523.3, 493.9, 440, 392)
def violon(a, n=6, pas_=.42, g=.045, k=1.0):
    for i in range(n): voixbete(a + pas_ * i, (AIR[i % 8] * k, AIR[i % 8] * k * 1.006, AIR[i % 8] * k), pas_ * 1.15, g, "scie", (500, 3200), .12 * (-1) ** i)
violon(.05, 6, .42, .06); boum(.02, .35, 1.0); violon(m("2", 1), 4, .3, .05); [papier(m("2") + .67 + .12 * i, .22 - .05 * i) for i in range(4)]; violon(m("3"), 4, .42, .04)
coeur(m("5"), 2, .3); cordes(m("5", 5), (220, 261.6, 329.6)); rate(m("6", 9), .1); [tinte(m("6", 6) + .12 * i, 1400 - 130 * i, .05) for i in range(7)]
[voixbete(m("6", 12) + .17 * i, (330 + 60 * (i % 3), 260), .12, .05, "scie", (300, 2400), .5 * (-1) ** i) for i in range(8)]; boum(m("7"), .35, .9)
violon(m("9", 8), 4, .42, .045); violon(m("10"), 7, .48, .035, .5); violon(m("11") - .1, 2, .4, .045); souffle(m("11", 6), .8, 500, .1)
[claque(m("12") + .42 * i, .42, .09, (700, 4500), .018) for i in range(5)]; coeur(m("12", 3), 2, .35); [claque(m("13") + .3 * i, .3, .08, (700, 4500), .016) for i in range(6)]
papier(m("13", 7), .22); cordes(m("14", 1)); grince(m("14", 5), .7, .1); violon(m("14", 5), 4, .42, .03, 1); etincelles(m("15", 3)); cordes(m("15", 3) + .2, (523.3, 659.3, 784, 1046.5), .1, .12); pas(m("15"), 2, .3, .09)
# la mise en scène : rideau de vingt mètres, projecteur, étages qui s'éteignent, pluie de calendriers, lampes qui claquent
grince(m("1", 10) + .1, .4, .05); [tinte(m("3") + .9 + .17 * i, (880, 1047, 1319, 1175, 988)[i], .04, .5) for i in range(5)]; souffle(m("4") + 2.0, 1.2, 700, .2); souffle(m("5") + .8, 1.2, 500, .1); [claque(m("5", 5) + .5 + .07 * i, .07, .06, (300, 1800), .02, .5 * (-1) ** i) for i in range(7)]
[claque(m("9") + .2 + .27 * i, .2 - .015 * i, .09, (120, 900), .02) for i in range(7)]; [papier(m("10") + .1 + .25 * i, .09) for i in range(4)]; claque(m("12") + .75, .2, .05, (200, 2200), .01); claque(m("13") + .02, .3, .06, (200, 2200), .012); [claque(m("15", 3) + .35 + .13 * i, .07, .05, (600, 3600), .01, .4 * (-1) ** i) for i in range(9)]
mixe()

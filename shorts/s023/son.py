from bande import *
base(secret=("13", 0))
amb("vent", 0, fin("3"), 1.3); amb("foule", m("4"), m("5"), 2.4); amb("vent", m("5"), fin("7"), 1.1); amb("foule", m("8"), fin("9"), 1.2); amb("vent", m("10"), m("11"), 1.2); amb("foule", m("12"), FE, .5)
def tic(t, v=.25): claque(t, v, .04, (1500, 6000), .006); claque(t + .02, v * .6, .05, (300, 1500), .012)
souffle(.05, .9, 900, .3); [tic(.5 + i, .22) for i in range(int(fin("3")))]; grince(m("1", 12), .9, .13); grince(m("2"), .7, .12)
coeur(m("3"), 3, .35); rate(m("4", 3), .07); souffle(m("4", 5), .5, 2600, .18); claque(m("5"), .2, .05, (900, 3500)); tic(m("6") - .1, .4); coeur(m("7"), 3, .35); grince(m("7", 3), .9, .13); souffle(m("7", 3) + .5, .6, 1000, .14); boum(m("7", 7), .5, .5); tic(m("7", 7), .7)
amb("vent", m("8"), m("9"), .5); tinte(m("8", 5), 784, .08); tinte(m("8", 5) + .3, 659, .08); cordes(m("9"), (220, 261.6, 329.6)); souffle(m("10", 8) + .35, .7, 700, .3); tic(m("10", 8) + .75, .7); boum(m("10", 8) + 1.1, .4, .8); gong(m("11"), .75)
souffle(m("12"), 1.1, 1900, .35); voixbete(m("12"), (1250, 1250, 1180), .9, .07, "sin", (500, 4000)); [pas(m("13") + .05, 3, .36, .22)]; coeur(m("13", 4), 2, .3); cordes(m("15")); tinte(m("15", 7), 1318); etincelles(m("16")); cordes(m("16", 1), (523.3, 659.3, 784, 1046.5), .1, .12); oh(m("16", 2), .08, 1.4, 420)
# la mise en scène : rideaux des magasins, rouages qui forcent, vapeur, table qui s'étire, roues du train
[grince(m("2") + .7 + .5 * i, .4, .06) for i in range(2)]; grince(m("4", 7) + .1, .5, .09); claque(m("4", 7) + .65, .4, .2, (200, 2200), .05); [souffle(m("8") + .2 + .7 * i, .6, 2600, .14) for i in range(2)]; grince(m("9") + .3, 1.3, .05)
[claque(m("12") + .15 + .3 * i, .16, .12, (150, 1400), .03) for i in range(5)]; [claque(m("11") + .5 + .16 * i, .1, .04, (1500, 6000), .008) for i in range(6)]; tinte(m("5", 2) + .2, 1900, .03)
mixe()

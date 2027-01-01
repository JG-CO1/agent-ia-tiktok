from bande import *
base(secret=("15", 4))
amb("vent", 0, fin("9"), .8); amb("oiseaux", 0, 5.5, 1); amb("vent", m("2", 3), m("2", 6), 1.5, .2, .3); amb("foule", m("2", 6), fin("2") + .1, .8); amb("pluie", m("10"), m("10", 4), 2.2, .2, .3); amb("foule", m("12", 6), fin("12") + .2, 1.6, .2, .4); amb("vent", m("13"), fin("16"), 1)
grince(1.6, .6, .07); grince(m("2", 3) + .2, .5, .06); voixbete(m("5") - .3, (900, 1300), .1, .07, "sin", (500, 3000)); etincelles(m("6", 2)); pas(m("6", 5), 5, .32, .1); pas(m("6", 9), 5, .32, .1)
[claque(m("7", 8) + .4 * i, .35, .14, (120, 1400), .04) for i in range(3)]; souffle(m("9") + .2, 1.6, 300, .3); grince(m("10", 5), .7, .1); tinte(m("10", 12), 880)
[voixbete(m("11", 1) + .7 * i, (1250, 1250), .09, .08, "sin", (600, 3000)) for i in range(4)]; [cloche_(m("12", 3) + .28 * i, 880, .09, .9) for i in range(5)]; course(m("12", 6), fin("12") + .3, .08, 12)
pas(m("13", 3), 6, .42, .12); coeur(m("14"), 2); boum(m("14", 4), .4, .7, (110, 45)); papier(m("14", 4) + .15, .25); grince(m("17", 3), .3, .05); grince(m("17", 5), .3, .05); pas(m("17", 7) + .9, 5, .4, .12); etincelles(fin("17") - .3, .05)
mixe()

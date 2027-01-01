from bande import *
base(secret=("16", 0))
vide = lambda a, b: amb("vent", a, b, .8)
vide(0, fin("7")); amb("foule", m("8"), fin("9"), 1.4); amb("oiseaux", m("8"), fin("10"), 1); amb("foule", m("10"), fin("11"), .9); vide(m("12"), fin("16"))
gong(.05, .2); [cloche_(.25 + .42 * i, .09) for i in range(4)]; course(.9, 3.2, .1, 8); oh(.5, .05, .8, 420); tinte(m("1", 12), 1568, .08); tinte(m("2", 3), 2093, .06); [tinte(m("2", 6) + .13 * i, 2600 - 160 * i, .05, .3) for i in range(6)]; monte(m("3"), 1.8, g=.06); claque(m("4", 2), .2, .06, (300, 1800), .02)
grince(m("5", 1), .9, .05); tinte(m("5", 9), 1319, .07); souffle(m("6", 1), .3, 1600, .08); tinte(m("6", 2), 1760, .07); papier(m("6", 6), .09); souffle(m("7", 2), .5, 700, .1); pas(m("7", 9), 4, .3, .09); tinte(m("7", 17), 1568, .07)
boum(m("8") + .42, .25, .5, (110, 50)); claque(m("8") + .42, .4, .18, (700, 5200), .05); coeur(m("10", 1), 1, .22); pas(m("11"), 8, .36, .09); coeur(m("12", 2), 1, .22)
[cloche_(m("13") - .1 + .34 * i, .1) for i in range(5)]; gong(m("13") - .1, .2); pas(m("13", 6), 4, .4, .1); souffle(m("14", 2), .35, 900, .07); etincelles(m("14", 9), .06); coeur(m("15"), 2, .26); pas(m("15", 4), 4, .32, .1); cordes(m("16") - .1, (440, 554.4, 659.3, 880), .09, .1)
mixe()

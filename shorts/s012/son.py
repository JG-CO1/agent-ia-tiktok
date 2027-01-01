from bande import *
base(secret=("15", 0))
def sonne(a, d=.9, g=.07): [tinte(a + .05 * i, 1568 if i % 2 else 1318, g, .18) for i in range(int(d / .05))]
def tictac(a, n, e=.5, g=.12): [claque(a + e * i, g, .03, (1800, 6000), .006) for i in range(n)]
amb("nuit", 0, m("8", 5), 1.2); amb("nuit", m("11"), FE, 1.2); amb("vent", m("11"), m("15"), 1, .5, .3)
sonne(.05, .9); sonne(1.5, .9); sonne(m("1", 15), 1.1); tictac(m("2"), 2, .16, .1); sonne(m("2", 3) + .1, .7); sonne(m("3"), 1.0, .05); sonne(m("4"), .9, .06)
claque(m("4", 3) + .05, .2, .08, (800, 3500), .03); coeur(m("5", 1), 3, .2); claque(m("6", 3) + .25, .28, .1, (500, 3000), .03); pas(m("6", 5), 4, .34, .08); boum(m("7", 3), .6, 2.0, (72, 26)); boum(m("7", 6), .4, 1.6, (66, 26)); [claque(m("7", 3) + .05 + .18 * i, .2, .2, (120, 1400), .1) for i in range(8)]; oh(m("7", 7) + .1, .06, .6, 520)
pas(m("8", 1), 5, .2, .1); sonne(m("8", 2), .6, .05); amb("oiseaux", m("8", 5), fin("8") + .2, .9); boum(m("8", 5) + .9, .5, 1.2); amb("pluie", m("9"), m("9", 4), 1.8, .2, .2); [(boum(m("9", 5) + .55 * i, .3, .9), etincelles(m("9", 5) + .1 + .55 * i)) for i in range(2)]; etincelles(m("10", 6), .05); amb("foule", m("10", 8), fin("10"), .7, .1, .2)
tictac(m("13"), 4, .5, .12); claque(m("13", 4), .2, .08, (800, 3500), .03); coeur(m("14", 3), 4, .18); coeur(m("16") - .5, 2, .24); cloche_(m("16", 4), 523, .07); cloche_(fin("16") + .3, 392, .06)
# mise en scène refaite : les actions des nouvelles images
grince(m("2") + .1, 1.0, .06); grince(m("4", 3), .5, .06); gong(m("5", 4), 146.8, .12); grince(m("8", 5) + .35, .5, .12); claque(m("9") + .8, .22, .07, (400, 2600)); souffle(m("9") + .85, .4, 1300, .16); [boum(m("10", 5) + .3 + .6 * i, .2, .8) for i in range(2)]; grince(m("13", 3) + .3, .9, .06); souffle(m("14", 7) + .3, .9, 1700, .12)
mixe()

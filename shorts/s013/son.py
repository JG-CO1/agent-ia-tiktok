from bande import *
base(secret=("14", 12))
def tictac(a, n, e=.5, g=.12): [claque(a + e * i, g, .03, (1800, 6000), .006) for i in range(n)]
def clic(a, n=3, e=.36): [claque(a + e * i, .22, .04, (1500, 6000), .008) for i in range(n)]
def rep(a, n=3, e=.38): [tinte(a + e * i, 1760, .1, .9) for i in range(n)]
amb("nuit", 0, m("7"), 1); clic(.1, 1); clic(3.65, 3, .3); rep(m("1", 13) + .2, 3, .42); rep(m("2") + .05)
amb("grondement", m("4", 3), fin("5") + .1, .9, .5, .4); souffle(m("4", 6), 1.6, 500, .3); [tinte(m("4", 9) + .3 * i, 1200 + 300 * (i % 2), .03, .2) for i in range(6)]; clic(m("5", 3) + .35, 3, .4); etincelles(m("5", 12), .05); coeur(m("6", 6), 2, .2)
amb("pluie", m("7") - .1, m("11"), 2.6, .3, .4); amb("pluie", m("11"), m("13"), .9, .4, .8); boum(m("7") + .5, .6, 2.0, (70, 26)); boum(m("7") + 1.4, .5, 2.2, (60, 24)); clic(m("8") + .1, 3, .4); boum(m("8", 4) + .1, .25, 1.8, (50, 24)); clic(m("9") + .1, 3, .34); boum(m("9", 2), .5, 2.0, (64, 24))
claque(m("11", 7) + .5, .35, .08, (400, 5000), .01); tictac(m("12", 5), 3, .4, .1); amb("dedans", m("13"), FE, .7); [claque(m("13", 2) + .3 * i, .06, .04, (3000, 8000), .01) for i in range(5)]
rep(m("14", 10), 1); rep(m("14", 12), 1); rep(m("14", 14), 1); rep(m("14", 16), 1); coeur(m("14", 14) + .2, 2, .24); grince(m("15") - .05, .4, .08); papier(m("15", 9) + .5, .12); coeur(fin("15") + .1, 2, .2); etincelles(fin("15") + .5, .05)
# mise en scène refaite : les actions des nouvelles images
cloche_(m("5", 12), 523, .1); [tinte(m("6") + .1 + .36 * i, 1318 * (1, 1.19, 1.5)[i], .07, .7) for i in range(3)]; souffle(m("6", 5) + .6, 1.2, 600, .14); claque(m("10") + 1.4, .25, .08, (400, 2800)); souffle(m("10") + 1.55, .8, 800, .24); boum(m("12") + .05, .3, 1.4, (66, 26)); [tinte(m("12") + .1 + .17 * i, 1175 / 2 ** (i / 5), .045, .4) for i in range(7)]; boum(m("12", 5) + .5, .35, 1.8, (60, 24)); [tinte(m("13") + .55 + .5 * i, 988 / (1 + .2 * i), .06, .4) for i in range(2)]; amb("grondement", m("15", 3), m("15", 11), .7, .3, .4); [boum(m("15", 3) + .45 + .9 * i, .35, 1.6, (62, 24)) for i in range(2)]
mixe()

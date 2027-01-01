from bande import *
base(secret=("14", 4))
amb("foule", 0, fin("3"), .5); amb("oiseaux", 0, fin("4"), .6); amb("eau", m("4"), fin("5"), .7); amb("dedans", m("6"), fin("7"), .6)
amb("vent", m("8"), fin("13"), 1.3); amb("eau", m("10"), fin("16"), .7); amb("oiseaux", m("14", 4), FE + 1, .6)
pas(.3, 6, .5, .1); tinte(m("1", 11), 1046, .09); souffle(m("1", 11), .6, 500, .14)
pas(m("2"), 3, .5, .1); claque(m("2", 10), .2, .1, (200, 1400)); corde(m("3", 1), 349); cordes(m("4", 2), (349, 440, 523, 698)); cloche_(m("4", 6), 523, .1); souffle(m("5"), 1.0, 500, .14)
papier(m("6", 9), .15); coeur(m("7", 1), 2, .2); pas(m("8"), 5, .5, .11); [souffle(m("8", k), .8, 600, .2) for k in (6, 9, 11, 14)]
gong(m("10", 2), 110, .34, 2.6); gong(m("10", 2) + .05, 146.8, .2, 2.4); eau(m("11", 1), 1.4, .14); souffle(m("12"), .7, 700, .14); eau(m("12", 1), 1.2, .12, 600)
grince(m("13"), .6); pas(m("13"), 4, .28, .13); coeur(m("13", 4), 2, .26); souffle(m("14", 4), .6, 800, .2); etincelles(m("14", 4) + .3, .06)
souffle(m("15"), .5, 500, .12); cordes(m("16", 2), (349, 440, 523, 698, 880)); etincelles(fin("16") + .1, .05)
# mise en scène refaite : les actions des nouvelles images
mouette = lambda a, g=.05, p=0: voixbete(a, (1500, 2200, 1300), .35, g, "scie", (1200, 5000), p)
mouette(m("1", 11) + .2); [mouette(m("4", 6) + .5 * i, .04, .4 * (-1) ** i) for i in range(3)]; claque(m("2", 3) + .9, .08, .06, (900, 4000)); amb("grondement", m("5"), m("5", 5), 1, .3, .4); amb("pluie", m("5"), m("5", 5), 1.4, .3, .4); eau(m("5") + 1.5, 1.4, .26, 260); boum(m("5") + 1.55, .35, 1.4); eau(m("8", 11) + .9, 1.1, .2, 300); amb("grondement", m("10", 2), m("11", 10), .8, .3, .6); mouette(m("11", 6) + .3, .04); pas(m("13", 2), 3, .3, .08); mouette(m("16", 2) + .9, .04, .5)
mixe()

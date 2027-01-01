from bande import *
base(secret=("13", 5))
amb("eau", 0, fin("1") - 1.9, 1.2); amb("oiseaux", 0, 2.2, 1); amb("foule", m("1", 4), fin("3"), 1); amb("dedans", m("4"), fin("6"), 1); amb("eau", m("7"), m("7", 5), 1.4); amb("foule", m("7", 5), m("7", 7), 1.6); amb("oiseaux", m("7", 7), fin("7"), 1); amb("foule", m("8"), fin("9"), .8); amb("eau", m("10"), m("10", 6), 1); amb("dedans", m("10", 6), fin("11"), 1); amb("foule", m("12"), m("13", 4), 1.2); amb("dedans", m("13", 4), FE, .8)
def clic(a, g=.5): claque(a, g, .05, (1400, 7000), .008); claque(a + .07, g * .7, .05, (900, 5000), .01); tinte(a + .02, 2637, .04, .5)
clic(.06); clic(1.25, .4); oh(m("1", 6), .1, 1.1, 340); [souffle(m("2", 1) + .28 * i, .2, 1400, .05) for i in range(4)]; souffle(m("2", 5), .5, 900, .12); clic(m("2", 9) + .05, .7); tinte(m("3", 1), 1175, .08)
coeur(m("4", 1), 2, .25); souffle(m("4", 10), .5, 700, .12); pas(m("5"), 3, .18, .1); cordes(m("6", 3), (293.7, 349.2, 440), .09, .1)
clic(m("7") + .7, .5); clic(m("7", 5) + .55, .5); clic(m("7", 7) + .95, .5); etincelles(m("7", 9), .05); papier(m("8", 3), .2); tinte(m("9", 2), 1318, .08); papier(m("10", 7), .14)
[papier(m("11") + .28 * i, .12) for i in range(4)]; tinte(m("11", 5), 1760, .09, .3); tinte(m("11", 5) + .16, 1760, .09, .3); souffle(m("11", 8), .5, 700, .1); [souffle(m("12", 7) + .25 * i, .18, 1800, .06) for i in range(3)]
etincelles(m("13", 7), .06); coeur(fin("13") + .05, 1, .3); coeur(m("14", 1), 2, .25); course(m("16") - .35, m("16", 1), .12, 10); clic(m("16") + .34, .5); cordes(m("16", 3), (523.3, 659.3, 784, 1046.5), .09, .11)
mixe()

from bande import *
base(secret=("16", 4))
amb("nuit", 0, fin("10"), .8); amb("vent", 0, 9, 1); amb("pluie", m("7", 3), fin("8") + .1, 2.2); amb("dedans", m("15"), FE, 1)
eau(4.4, 1.2, .1, 900); eau(m("2", 5), 1.2, .1, 900); oh(m("3"), .05, .9, 340); tinte(m("6"), 1318.5)
pas(m("7"), 5, .24, .1); claque(m("8", 2), .5, .16, (200, 2000), .04); souffle(m("8", 4), .9, 500, .2); boum(m("8", 6), .35); papier(m("9", 3), .25); papier(m("9", 7), .2)
coeur(m("11", 6), 2); pas(m("13", 6), 5, .4, .12); [tinte(m("14") + .35 * i, 784 * r, .07, 1, .3 * (-1) ** i) for i, r in enumerate((1, 1.12, 1.26, 1.5, 1.68, 2))]
etincelles(m("16", 4) + .2); papier(m("17", 3), .25); souffle(m("17", 4), .5, 700, .12); etincelles(fin("18") - .2, .05)
mixe()

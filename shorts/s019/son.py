from bande import *
base(secret=("13", 0))
amb("nuit", 0, m("2", 7), 1); amb("vent", 0, m("2", 7), 1.1); amb("oiseaux", m("2", 7), fin("2"), 1); amb("dedans", m("3"), fin("3"), 1); amb("oiseaux", m("4"), fin("4"), .7); amb("nuit", m("5"), fin("10"), .9); amb("grondement", m("8"), fin("10"), .7); amb("dedans", m("11", 7), fin("11"), .9); amb("nuit", m("12"), FE, .8); amb("vent", m("5"), m("11"), .8)
souffle(.02, 1.5, .24); boum(.3, .45, 1.8); souffle(m("1", 8), 1.0, .2); boum(m("1", 11), .55, 1.8); grince(m("1", 13), .8, .06); coeur(m("2", 4), 3, .25); [voixbete(m("2", 7) + .2 * i, (900, 1200), .1, .04, "sin", (600, 3000)) for i in range(3)]; tinte(m("3", 9), 988, .08)
[claque(m("4") + .18 + .393 * i, .12, .2, (250, 1800), .03) for i in range(3)]; pas(m("4", 5), 4, .33, .12); [boum(m("5", 6) + .3 * i, .2, .5) for i in range(5)]; grince(m("6", 2), .5, .06); pas(m("6", 3), 3, .42, .08); [claque(m("6", 7) + .3 * i, .1, .07, (200, 1400), .03) for i in range(4)]
boum(m("8") + .4, .6, 2.0); souffle(m("8", 3), .8, .16); coeur(m("8", 4), 3, .3); eau(m("8", 9), .4, .05, 900); tinte(m("11", 8), 784, .1); tinte(m("11", 10), 988, .1); souffle(m("12"), 1.2, .1); etincelles(m("13", 1), .08); [tinte(m("14", 1) + .14 * i, 523.3 * 2 ** (i * 2 / 12), .06) for i in range(9)]; etincelles(m("14", 5), .05); cordes(fin("15") - .1, (293.7, 370, 440, 587.3), .14, .11, 1.6)
mixe()

from bande import *
base(secret=("14", 0))
amb("dedans", 0, fin("1"), .8); amb("vent", m("2"), fin("2") + .2, 2); amb("dedans", m("3"), fin("3"), .8); amb("nuit", m("4", 5), m("5"), 1.2); amb("dedans", m("5"), fin("8"), .8); amb("oiseaux", m("9"), fin("9"), 1); amb("vent", m("9"), fin("9"), 1); amb("dedans", m("10"), m("12", 5), .8); amb("nuit", m("12", 5), m("13"), 1); amb("dedans", m("13"), FE, 1)
papier(m("1", 11), .2); grince(m("2") + .3, .8, .07); grince(m("2") + 1.5, .8, .07); [claque(m("3") + a, .12, .05, (1200, 4000), .012) for a in (.3, .6, .9)]
[claque(m("4") + .1 + .38 * i, .3, .08, (200, 1800), .03) for i in range(5)]; pas(m("4", 5), 6, .42, .12); cloche_(m("4", 12), 523.3, .08)
grince(m("5", 1), .9, .12); boum(m("5", 6), .4, 1.4); oh(m("6"), .05, .9, 320); etincelles(m("6", 3)); pas(m("7"), 6, .33, .1); tinte(m("7", 7), 1318.5)
souffle(m("8"), .4, 2600, .12); claque(m("9", 2), .25, .1, (150, 1200), .04); claque(m("9", 4), .25, .1, (150, 1200), .04)
[claque(m("10", 7) + .22 * i, .08, .12, (1800, 5200), .04) for i in range(8)]; papier(m("11", 4), .3); papier(m("11", 7), .2); [claque(m("11", 9) + .09 * i, .09, .07, (900, 2600), .03) for i in range(6)]
etincelles(m("12", 4), .05); papier(m("12", 6), .28); pas(m("12", 9), 5, .36, .1); tinte(m("13", 4), 2093, .05); papier(m("13", 5), .2); coeur(m("13", 7), 2, .22); cordes(m("15", 5), pas=.1, g=.1)
mixe()

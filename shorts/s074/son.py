from bande import *
base(secret=("5", 4))
amb("dedans", 0, fin("3"), 1); amb("nuit", m("4"), fin("5"), 1); amb("dedans", m("6"), m("8"), 1); amb("oiseaux", m("8"), m("8", 8), 1); amb("vent", m("8", 8), m("9"), .8); amb("dedans", m("9"), m("9", 4), 1); amb("vent", m("9", 4), fin("9"), .8); amb("oiseaux", m("10"), m("10", 8), 1); amb("dedans", m("10", 8), fin("11"), 1); amb("dedans", m("12"), fin("12"), 1); amb("oiseaux", m("13"), m("13", 8), 1); amb("grondement", m("13"), FE, .7)
[papier(.1 + .5 * i, .13) for i in range(5)]; corde(.15, 147, 1.2, .1); papier(m("1", 9), .17); claque(m("1", 9) + .65, .3, .08, (200, 1800)); papier(m("2"), .14); [claque(m("2", 3) + .3 + .5 * i, .35, .07, (300, 2600)) for i in range(4)]; papier(m("3", 4), .09)
papier(m("4", 2), .12); [claque(m("4") + .45 * i, .1, .03, (1500, 5000)) for i in range(5)]; claque(m("4", 9) + .1, .28, .07, (300, 2600)); papier(m("4", 10), .15); claque(m("5", 3), .4, .06, (700, 4200)); oh(m("5", 5), .07, 1.0, 420); papier(m("6", 1), .1); coeur(m("6", 8), 3, .24); grince(m("7"), .6, .07)
monte(m("8"), 1.6, (200, 420), .04); tinte(m("9", 6), 659, .06); pas(m("10"), 6, .4, .1); tinte(m("10", 7), 1319, .07); [eau(m("10", 10) + .6 * i, .5, .07) for i in range(3)]; papier(m("11", 6), .18); claque(m("11", 11), .35, .1, (150, 1200))
[tinte(m("12", 2) + .09 * i, 1400 + 200 * (i % 2), .05) for i in range(6)]; claque(m("12", 7), .4, .1, (150, 1400)); [tinte(m("12", 9) + .09 * i, 1200 + 180 * (i % 2), .05) for i in range(6)]; souffle(m("13", 4), .5, 900, .12); pas(m("13", 4), 3, .35, .12); cordes(m("13", 17), (330, 415, 494, 659), .1, .1); etincelles(m("13", 18), .06)
papier(m("14"), .13); claque(m("14") + .4, .2, .1, (300, 2200)); tinte(m("14") + .85, 1568, .09); tinte(m("14") + 1.0, 1976, .07); cordes(m("15", 4), (262, 330, 392, 523, 659), .1, .12); etincelles(m("15", 7))
souffle(0, 1.5, 450, .15); souffle(m("1", 4) - .1, .8, 850, .12); [papier(.2 + .3 * i, .07) for i in range(6)]
mixe()

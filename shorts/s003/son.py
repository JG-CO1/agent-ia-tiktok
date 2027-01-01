from bande import *
base(secret=("14", 4))
amb("oiseaux", 0, m("3"), 1); amb("foule", 0, m("3"), .6); amb("dedans", m("3"), m("9", 4), 1); amb("oiseaux", m("9", 4), fin("12"), 1); amb("foule", m("10", 6), fin("12"), .8); amb("nuit", m("13"), FE, .6)
ouvre = lambda a, g=.2: (claque(a, g, .07, (200, 1800), .02), tinte(a + .06, 2093, .05, .5)); ferme = lambda a, g=.3: boum(a, g, .4, (130, 60))
oh(m("1", 6), .06, .8, 340); rate(m("2", 4), .1); ouvre(m("3", 2)); souffle(m("3", 6), .6, 1400, .08); ferme(m("3", 8) + .1)
pas(m("4", 3), 5, .3, .1); cordes(m("4", 7), (392, 466, 587), .05, .12); claque(m("5"), .25, .08, (300, 2000))
[(ouvre(m("6") + .26 * i, .12), ferme(m("6") + .26 * i + .13, .14)) for i in range(6)]; [(ouvre(m("6", 3) + .18 * i, .12), ferme(m("6", 3) + .18 * i + .09, .14)) for i in range(9)]
ouvre(m("7") + .1); tinte(m("7", 7), 2637, .1); gong(m("8", 2), 196, .14); papier(m("8", 5), .25); pas(m("9", 4), 6, .32, .16); ouvre(m("9", 8)); etincelles(m("9", 9), .06); course(m("10"), m("10", 5), .1); souffle(m("10", 6), .6, 700, .16); papier(m("10", 7), .15)
coeur(m("12", 1), 2); cordes(m("12", 5), (440, 554, 659, 880), .06, .16); oh(m("12", 6), .1, 1.3, 400); voixbete(m("12", 8), (700, 500, 620, 420), .7, .08, "scie", (500, 2600)); tinte(m("13", 4), 1318, .07); grince(m("14", 3), .6, .12); ferme(m("15", 1), .4); rate(fin("15") + .1, .1)
mixe()

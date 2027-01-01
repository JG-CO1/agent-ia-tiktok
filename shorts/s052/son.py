from bande import *
base(secret=("9", 6))
amb("dedans", 0, fin("1"), 1.1); amb("foule", m("2"), fin("2"), .9); amb("dedans", m("3"), m("9"), .9); amb("nuit", m("9"), fin("10"), .9); amb("oiseaux", m("11"), fin("11"), 1); amb("dedans", m("12"), FE, .9)
papier(.2, .25); pas(m("1", 3), 6, .36, .14); papier(m("1", 12), .25); [claque(m("2", 4) + .2 * i, .22, .06, (200, 1400), .03) for i in range(4)]; papier(m("2", 7), .2); grince(m("3", 3), 1.0, .09); papier(m("4", 6), .2); [claque(m("4", 7) + .4 * i, .2, .05, (120, 1200), .02) for i in range(4)]
tinte(m("5", 4), 1318, .06); rate(m("6", 2), .06); claque(m("7", 3), .35, .1, (100, 1200), .04); claque(m("7", 7), .35, .1, (100, 1200), .04); pas(m("8"), 5, .38, .16); eau(m("8", 3), .3, .06, 1200); claque(m("8", 7), .4, .15, (70, 900), .06)
papier(m("9", 3), .2); coeur(m("9", 6), 3, .32); papier(m("10", 1), .25); [claque(m("10", 4) + .5 * i, .12, .03, (1800, 5000), .006) for i in range(3)]; course(m("12"), m("12", 6), .09, 6); cloche_(m("12", 7), 1046, .14, 1.4); cloche_(m("12", 7) + .35, 830, .14, 1.8); grince(m("13"), .6, .08)
papier(m("15", 8), .3); etincelles(m("15", 9)); coeur(m("16"), 1, .25); cordes(m("16", 2)); etincelles(m("16", 5), .05)
mixe()

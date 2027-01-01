from bande import *
base(secret=("9", 6))
amb("vent", 0, fin("3"), 1); amb("oiseaux", m("4"), fin("6"), .8); amb("pluie", m("7"), m("7", 4), 1.3); amb("vent", m("7", 4), fin("7"), 2.2); amb("vent", m("8"), m("9"), .9); amb("nuit", m("9"), fin("9"), .9); amb("dedans", m("10"), fin("10"), .9); amb("oiseaux", m("11"), FE, 1)
papier(.2, .25); pas(m("1", 3), 6, .36, .14); papier(m("1", 10) + .2, .35); tinte(m("1", 14), 1760, .04); [claque(m("2") + .26 + .476 * i, .26, .07, (160, 1300), .03) for i in range(4)]; papier(m("2", 7), .2); souffle(m("3"), 2.0, 800, .12); papier(m("4", 6), .2); [papier(m("4", 7) + .28 * i, .12) for i in range(4)]
tinte(m("5", 4), 1318, .06); rate(m("6", 2), .06); souffle(m("6", 4), 1.2, 900, .14); claque(m("7", 3), .35, .1, (100, 1200), .04); claque(m("7", 7), .35, .1, (100, 1200), .04); eau(m("8"), 2.2, .1, 900); claque(m("8", 4) + .35, .45, .15, (70, 900), .06)
papier(m("9", 3), .2); coeur(m("9", 6), 3, .32); papier(m("10", 1), .25); [claque(m("10", 4) + .5 * i, .12, .03, (1800, 5000), .006) for i in range(3)]; course(m("12"), m("12", 6), .09, 6); cloche_(m("12", 7), 1046, .14, 1.4); cloche_(m("12", 7) + .35, 830, .14, 1.8); grince(m("13"), .6, .08)
papier(m("15", 5) + .2, .3); etincelles(m("15", 5) + .5); claque(m("16") + .72, .3, .09, (120, 1100), .04); coeur(m("16"), 1, .25); cordes(m("16", 2)); etincelles(m("16", 5), .05)
mixe()

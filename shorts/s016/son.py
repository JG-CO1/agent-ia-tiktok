from bande import *
base(secret=("13", 4))
amb("eau", 0, m("2", 6), 2.6); amb("oiseaux", 0, m("2", 6), .8); amb("dedans", m("2", 6), m("2", 11), .8); amb("grondement", m("2", 11), fin("2"), 1); amb("eau", m("3"), fin("3"), 2.4); amb("grondement", m("4"), m("4", 11), 1); amb("dedans", m("4", 11), fin("5"), .8); amb("eau", m("6"), fin("9"), 2); amb("nuit", m("7"), m("8", 4), .9); amb("nuit", m("9"), fin("9"), .9); amb("pluie", m("10") - .1, fin("10"), 2.4); amb("grondement", m("10"), m("10", 5), 1.6); amb("eau", m("10"), m("11", 4), 2); amb("dedans", m("11", 4), fin("11"), .8); amb("eau", m("12"), FE, 2.2); amb("oiseaux", m("12"), FE, .8)
eau(.9, .5, .12, 700); eau(1.9, .5, .1, 700); eau(m("1", 11), .5, .12, 700); papier(m("1", 13), .2); claque(m("1", 15) + .2, .25, .08, (300, 2000), .03); course(m("2"), m("2", 4), .08, 6)
[claque(m("2", 6) + .15 * i, .06, .07, (2000, 5200), .03) for i in range(6)]; eau(m("2", 12), .8, .08, 250); papier(m("3", 4), .25); tinte(m("3", 9), 1318.5, .08)
[voixbete(m("4", 1) + .7 * i, (300, 520), .12, .05, "sin", (200, 1200)) for i in range(4)]; papier(m("4", 11), .15); tinte(m("5", 2), 784, .09); tinte(m("5", 5), 988, .09); tinte(m("5", 7), 1174.7, .09); [papier(m("5", 9) + .3 * i, .1) for i in range(4)]
course(m("6", 1), m("6", 4), .07, 7); pas(m("7", 3), 3, .5, .12); eau(m("7", 5), .8, .12, 400); coeur(m("8") - .1, 1, .3); grince(m("8", 6), .4, .05); papier(m("9", 1), .25); coeur(m("9", 5), 3, .25)
boum(m("10") + .1, .45, 1.6); eau(m("10", 2), 1.1, .2, 300); [claque(m("11", 6) + .16 * i, .06, .07, (2000, 5200), .03) for i in range(7)]; papier(m("12", 1), .28); papier(m("13"), .12); etincelles(m("14", 1), .05); cordes(fin("14") - .1, (293.7, 370, 440, 587.3), .14, .11, 1.6)
mixe()

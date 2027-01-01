from bande import *
base(secret=("16", 0))
amb("foule", 0, 11, .8); amb("vent", m("4"), m("9"), .8); amb("grondement", m("4"), m("8", 4), 1); amb("nuit", m("9"), m("10"), .7); amb("vent", m("10"), fin("11"), 1.4); amb("pluie", m("12"), FE + 1, 2.2)
[voixbete(a, (430, 430), .22, .05, "scie", (300, 1800), p) for a, p in ((3.0, .5), (3.3, .5), (8.9, -.5))]
grince(m("2", 5) + .1, .35, .07); claque(m("2", 7) - .14, .25, .08, (400, 2600)); [souffle(a, .7, 500, .14, p) for a, p in ((m("3", 2), -.6), (m("3", 4), .6), (m("3", 6), -.5))]
boum(m("4", 7), .5, 1.6, (70, 28)); claque(m("4", 9), .4, .3, (100, 1200), .1); course(m("5"), m("5", 4)); boum(m("5", 7), .35); pas(m("7", 5), 5, .36, .14); tinte(m("7", 9), 1568, .1)
rate(m("8", 3), .08); pas(m("9", 1), 5, .36, .09); claque(m("9", 7) + .14, .25, .05, (900, 4000)); tinte(m("9", 7) + .18, 1046, .12); claque(m("11", 3), .25, .05, (900, 4000)); tinte(m("11", 3) + .05, 1046, .12); cordes(m("11", 3) + .15)
eau(m("12", 3), 1.2, .12, 700); pas(m("12", 6), 6, .36, .16, 0, True); boum(m("13", 3), .28, .5); tinte(m("13", 7), 1760, .1); claque(m("14", 1) + .1, .5, .05, (900, 4500)); claque(m("14", 1) + .35, .4, .08, (300, 1800)); grince(m("15") + .1, 1.0, .12)
papier(m("15", 8), .25); coeur(m("15", 10), 2); papier(m("16"), .22); etincelles(fin("16") + .1, .05)
# mise en scène refaite : les actions des nouvelles images
course(m("2"), m("2") + 1.1, .08, 7); [voixbete(m("3", 8) + .22 * i, (380, 620, 300), .13, .07) for i in range(2)]; [souffle(m("9", 9) + .15 + .3 * i, .4, 900, .12, .4 * (-1) ** i) for i in range(3)]; etincelles(m("14") + .72, .05); amb("foule", m("16", 2), FE, .7, .4, .6); etincelles(m("16", 2) + .2, .04)
mixe()

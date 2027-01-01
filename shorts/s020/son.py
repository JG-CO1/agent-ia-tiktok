from bande import *
base(secret=("13", 0))
amb("oiseaux", 0, fin("3"), .8); amb("foule", m("5"), fin("6"), .9); amb("vent", m("8"), fin("10"), 1.6); amb("foule", m("11"), m("12", 6), .8); amb("vent", m("12", 12), fin("15"), 1.4); amb("oiseaux", m("16"), FE, .8)
souffle(m("2", 3), .8, 700, .2); corde(m("2", 1), 330, .5, .12); oh(m("4", 3), .06, .8, 360); [voixbete(m("4") + .28 + .63 * i, (180, 330, 200), .22, .07, "sin", (120, 1200)) for i in range(3)]
[tinte(m("5", 8) + .5 * i, (784, 988, 1175)[i]) for i in range(3)]; course(m("5"), m("5", 8), .04, 5); coeur(m("6", 6), 2, .2)
boum(m("7") + .5, .4, .8); claque(m("7") + .52, .3, .2, (90, 900), .06); grince(m("7") + .6, .9, .06); [claque(m("7", 9) + .2 * i, .18, .05, (900, 4200), .01, .2 * (-1) ** i) for i in range(4)]
corde(m("8", 2), 220, .5, .14); claque(m("8", 4), .5, .08, (600, 5000), .02); corde(m("8", 4), 620, 1.2, .2); souffle(m("9", 1), 1.0, 600, .2); souffle(m("9", 3), .9, 700, .16); souffle(m("9", 6), .9, 800, .16)
course(m("12"), m("12", 5), .12, 7); [claque(m("12", 6) + .22 * i, .2, .05, (400, 2600), .015, .15 * (-1) ** i) for i in range(7)]; souffle(m("12", 13), .8, 900, .24); claque(m("13", 1), .3, .06, (500, 3600), .015); corde(m("13", 3), 523, 1.0, .15)
etincelles(m("14", 8), .06); voixbete(m("15", 3), (900, 300), 1.6, .07, "scie", (400, 1800)); boum(m("16") - .05, .6, 1.0); souffle(m("16"), .5, 1800, .2); papier(m("16") + .1, .2); etincelles(m("17", 1))
# la mise en scène : nuages, mouette, balance, oiseaux, baleine, ballons bousculés, étoiles
mouette = lambda a, g=.05: [voixbete(a + .16 * i, (1900, 1300, 1000), .15, g, "scie", (900, 4200)) for i in range(2)]
amb("vent", 0, m("2"), 1.1); souffle(1.5, 1.2, 600, .18); mouette(m("1", 9) + .65); grince(m("3") + .5, .9, .07); tinte(m("3") + 1.4, 1568, .05); pas(m("4", 5) + 1.0, 2, .18, .12); etincelles(m("4", 5) + 1.15, .04); [mouette(m("9", 2) + .25 + .3 * i, .04) for i in range(3)]
voixbete(m("10") + .5, (110, 180, 95), 1.3, .12, "sin", (60, 700)); souffle(m("11") + .25, .7, 700, .14); coeur(m("11") + .6, 1, .22); [claque(m("12") + .2 + .35 * i, .12, .09, (150, 1300), .03, .3 * (-1) ** i) for i in range(6)]; [tinte(m("16") + .45 + .2 * i, 1760 if i % 2 else 1480, .04, .4) for i in range(5)]; pas(m("17") + .9, 2, .2, .1)
mixe()

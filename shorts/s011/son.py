from bande import *
base(secret=("15", 4))
amb("oiseaux", 0, m("2", 7), 1.2); amb("nuit", m("2", 7), fin("2") + .1, 1.2, .2, .2); amb("oiseaux", m("3"), fin("10"), .8); amb("vent", m("7", 2), fin("7") + .2, 1.2, .3, .4); amb("foule", m("10"), fin("10") + .2, 1.2); amb("pluie", m("11") - .1, fin("11") + .1, 2.4, .2, .2); amb("oiseaux", m("12") + .5, FE, 1)
[eau(a, .3, .07, 900) for a in (1.0, 2.1, 3.4, 4.4)]; oh(m("4"), .05, .9, 340); papier(m("4", 7), .12); coeur(m("6", 2), 2, .2); cloche_(m("7", 3), 784, .06); souffle(m("7", 5), .8, 500, .12)
[tinte(m("8", 4) + .25 + .06 * i, 1900 + 230 * (i % 4), .05, .4, .3 * (-1) ** i) for i in range(14)]; grince(m("9") + .4, .7, .1); souffle(m("9", 3) + .3, 1.2, 2600, .2); amb("grondement", m("9", 6), fin("9"), .8, .1, .2); [tinte(m("9", 8) + .16 * i, f, .06, .6) for i, f in enumerate((1047, 1319, 1568, 1319))]
[souffle(m("10") + .15 + .2 * i, .35, 1000, .12, .4 * (-1) ** i) for i in range(7)]; boum(m("11") + .95, .5, 1.6, (70, 28)); boum(m("11", 6), .6, 1.8, (80, 26)); rate(m("11", 7), .1); eau(m("12", 4), .5, .1, 800); eau(m("13", 9) + .1, .3, .08, 1100); eau(m("14", 2), 1.4, .1, 700)
etincelles(m("15", 3), .07); etincelles(fin("16") - .2, .05)
# mise en scène refaite : les actions des nouvelles images
eau(m("3") + .88, 1.1, .24, 400); boum(m("3") + .88, .28, .7, (110, 45)); amb("foule", m("4"), m("4", 4), 1, .1, .3); amb("grondement", m("7", 2), m("7", 6), .6, .2, .3); etincelles(m("7", 6) + .85, .05); souffle(m("7", 6) + 1.1, .8, 1600, .14); souffle(m("9", 6) + .72, .5, 800, .2); boum(m("9", 6) + .72, .3, .7); [tinte(m("11", 5) + .55 + .09 * i, 1318 / 2 ** (i / 5), .045, .4) for i in range(7)]; souffle(m("14") + .8, 1.6, 600, .16); eau(m("14", 8) + .85, .5, .08, 900); etincelles(m("16") + .9, .05); [tinte(m("16", 7) + .2 + .12 * i, 784 * 2 ** (i / 7), .045, .6) for i in range(9)]
mixe()

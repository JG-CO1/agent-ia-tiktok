from bande import *
base(secret=("10", 0))
amb("nuit", 0, fin("1"), .9); amb("oiseaux", m("2"), m("5"), .9); amb("dedans", 0, FE, .8); amb("nuit", m("5"), FE, .7)
grince(.05, .6, .1); souffle(1.1, 1.8, 600, .2); [voixbete(1.9 + .9 * i, (150, 95), .5, .05, "scie", (80, 600)) for i in range(2)]; [papier(m("1", 8) + .15 + .55 * i, .16) for i in range(2)]; claque(m("1", 8) + .85, .22, .1, (120, 900), .02)
[tinte(m("2", 5) + .11 * i, 523 * r, .08) for i, r in enumerate((1, 1.125, 1.25, 1.333, 1.5, 1.667))]; rate(m("4", 1), .08); souffle(m("4", 5), .5, 900, .2)
cloche_(m("5", 6), 660, .25); [voixbete(m("5", 6) + .15 + .28 * i, (f, f * .97), .22, .1, "sin", (200, 2500)) for i, f in enumerate((784, 622))]; grince(m("5", 7), .9, .13); boum(m("5", 8) + .2, .5, .6); coeur(m("5", 9), 3, .35); monte(m("6"), 1.0, (200, 1400), .12); claque(m("6", 4), .5, .15, (120, 1500)); tinte(m("6", 6), 1318, .12); tinte(m("6", 6) + .12, 1568, .12)
oh(m("7", 5), .1, 1.0, 180); grince(m("8", 4), .5, .12); voixbete(m("8", 8), (260, 420, 640), .7, .06, "sin", (150, 2400)); souffle(m("9"), .9, 500, .35)
souffle(m("9", 2), 2.0, 1500, .22); voixbete(m("9", 2), (120, 128, 118, 126), 1.9, .06, "scie", (80, 900)); tinte(m("9", 5), 988, .07)
claque(m("10") + .38, .6, .05, (1200, 6000), .01); boum(m("10") + .42, .4, .4); oh(m("10") + .5, .12, .6, 260); rate(m("12", 2), .1); claque(m("13") + .9, .35, .15, (150, 1100), .03); grince(m("13", 9), .9, .12); souffle(m("13", 9), .9, 800, .2)
coeur(m("14"), 2, .25); tinte(m("14", 2), 700, .08); [voixbete(m("15", 8) + .1 * i, (f, f * 1.25), .4, .05, "sin", (200, 4000)) for i, f in enumerate((420, 620, 300))]; [tinte(m("15", 9) + .09 * i, 784 * r, .1) for i, r in enumerate((1, 1.26, 1.5, 2))]; dinde(m("15", 9) + .5, .7)
# la mise en scène : colonnes de chaussettes, empreintes, pas de danse, regard sous la jupe du lit
souffle(m("2") + .65, .6, 800, .16); boum(m("2") + .85, .3, .6); [claque(m("3") + .05 + .1 * i, .09, .07, (150, 1100), .025, -.4 + .16 * i) for i in range(6)]; [pas(m("9", 2) + .2 + .42 * i, 1, .4, .1, .4 * (-1) ** i) for i in range(4)]; souffle(m("14", 1) + .45, .3, 1400, .1)
mixe()

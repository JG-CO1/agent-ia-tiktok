from bande import *
base(secret=("12", 0))
amb("nuit", 0, fin("3"), .8); amb("dedans", 0, FE, 1); amb("oiseaux", m("4"), m("4", 5), .9); amb("foule", m("9"), m("9", 7), 2.4); amb("oiseaux", m("10"), FE, .5)
[claque(m("2", 7) + .22 * i, .2, .05, (1800, 7000), .008) for i in range(4)]; papier(m("2", 6), .15); grince(m("3"), 1.1, .1)
[tinte(m("4") + .5 * i, (1175, 988, 784)[i], .07) for i in range(3)]; voixbete(m("4", 5), (700, 940, 700, 940), 1.0, .05, "sin", (400, 2500)); claque(m("4", 9), .3, .25, (700, 4000), .06)
grince(m("5"), .6, .12); souffle(m("5", 8), .5, 3200, .22); claque(m("5", 11), .4, .15, (90, 900), .04); pas(m("5", 9), 4, .28, .06)
claque(m("6") + .95, .35, .08, (200, 1800)); claque(m("6") + 1.5, .35, .08, (200, 1800)); tinte(m("6", 13), 1760, .07)
coeur(m("7") + .6, 2, .2); etincelles(m("7", 4), .05); grince(m("8"), .3, .08); claque(m("8") + .1, .3, .12, (120, 1100), .04); etincelles(m("8") + .1, .06); tinte(m("8", 1), 1318)
oh(m("9", 3), .2, 1.4, 420); [tinte(m("9", 9) + .18 * i, 1397 if i % 2 else 1760, .07, .3) for i in range(5)]
[claque(m("10") + .5 + 1.1 * i, .36, .07, (200, 1500), .02) for i in range(2)]; [pas(m("10") + .2 + .55 * i, 1, .4, .09) for i in range(4)]; claque(m("10", 8) + .6, .5, .09, (160, 1600), .025); grince(m("11", 1), .8, .14); coeur(m("11", 4), 2, .3)
grince(m("12"), .4, .1); [tinte(m("13") + .06 * i, 1047 * r, .08) for i, r in enumerate((1, 1.25, 1.5, 2))]; rate(m("14", 1), .08); course(m("14", 2), m("14", 2) + 1.2, .11, 7); souffle(m("14", 2) + 1.4, .4, 1200, .12); claque(m("14", 2) + 1.66, .35, .16, (180, 1500), .05)
# la mise en scène : plongée entre les boîtes, lampe, échelle, petit train, coupes, boîtes qui tremblent
souffle(1.2, 1.6, 600, .16); claque(m("2") + .05, .16, .04, (1200, 4200), .008); voixbete(m("2") + 1.0, (620, 820, 560), .35, .05, "sin", (400, 2500)); [claque(m("2", 6) + .1 + .13 * i, .05, .05, (600, 2600), .015, .3 * (-1) ** i) for i in range(9)]; pas(m("4", 8) + .1, 3, .3, .1)
[claque(m("6", 7) + .12 * i, .07, .04, (400, 2200), .01, -.5 + .08 * i) for i in range(13)]; voixbete(m("6", 7) + .2, (880, 880, 830), .35, .05, "sin", (500, 3000)); [(tinte(m("9") + .42 + .42 * i, (1047, 1319, 1568)[i], .09), claque(m("9") + .42 + .42 * i, .14, .06, (300, 2000), .02)) for i in range(3)]
[claque(m("11", 3) + .1 + .12 * i, .06, .06, (250, 1600), .02, .5 * (-1) ** i) for i in range(14)]; etincelles(m("12") + .3, .05)
mixe()

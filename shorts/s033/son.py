from bande import *
base(secret=("15", 0))
amb("foule", 0, fin("3"), 1.1); amb("dedans", m("4"), fin("6"), 1); amb("foule", m("7"), fin("7"), 1.6); amb("oiseaux", m("7"), fin("7"), 1.2); amb("dedans", m("8"), fin("12"), 1); amb("foule", m("13", 2), fin("14"), 1.5); amb("dedans", m("15"), FE, 1)
oh(.25, .07, 1.0, 420); [souffle(.9 + .35 * i, .25, 1200, .06, .3 * (-1) ** i) for i in range(3)]; tinte(m("1", 15), 1318, .08); etincelles(m("2", 1), .04); voixbete(m("3", 4), (500, 900), .3, .07, "sin", (300, 3000)); tinte(m("4", 7), 1175, .08)
[claque(m("5") + .13 * i, .3, .04, (1500, 6000), .008) for i in range(9)]; voixbete(m("6", 3), (400, 700), .12, .1, "sin", (200, 3000)); voixbete(m("6", 5), (300, 200), .18, .1); grince(m("6", 9), .5, .06); tinte(m("6", 9), 740, .05)
cloche_(m("7", 2), 523, .1); cloche_(m("7", 5), 659, .1); etincelles(m("7", 7), .07); oh(m("7", 3), .07, 1, 380); [claque(m("8") + .5 * i, .35, .08, (300, 2400), .02) for i in range(3)]; [souffle(m("8", 5) + .38 * i, .35, 700, .12) for i in range(3)]; eau(m("8", 10), .5, .14, 800)
tinte(m("9", 6), 988, .06); pas(m("11", 2), 6, .36, .16); tinte(m("11", 12) + .2, 1568, .08); souffle(m("12"), .4, 1500, .12); gong(m("13") - .2, 165, .1); course(m("13", 5), fin("13"), .09, 10); [claque(m("13", 5) + .31 * i, .3, .05, (2500, 8000), .01, .4 * (-1) ** i) for i in range(8)]; claque(m("13", 9), .5, .15, (900, 6000), .04)
grince(m("14", 1), .6, .07); coeur(m("14", 3), 3, .28); rate(fin("15") + .1, .12); [claque(m("16", 1) + .25 * i, .3, .04, (1500, 6000), .008) for i in range(5)]; cloche_(fin("17") + .35, 880, .1, 1.6)
mixe()

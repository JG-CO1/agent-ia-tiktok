from bande import *
base(secret=("17", 2))
def toc(a, g=.5, grave=1.0, pan=0): claque(a, g, .07, (350 * grave, 1900 * grave), .014, pan); boum(a, g * .55, .35, (150 * grave, 70 * grave))
amb("dedans", 0, m("2"), 1); amb("oiseaux", m("2"), m("2", 9), 1.2); amb("dedans", m("3"), m("5", 12), 1); amb("nuit", m("5", 5), m("7"), .7); amb("grondement", m("6"), fin("7"), .5); amb("dedans", m("8"), fin("13"), 1.2); amb("nuit", m("14"), FE, 1)
[toc(a, .5) for a in (.12, .72, 1.32, 1.92, 2.52, 3.12)]; toc(3.72, .28); toc(4.45, .28); toc(m("3", 1), .35); toc(m("3", 4), .35)
devant(m("4") - .02); [toc(m("4", k) + .02, .8) for k in range(3)]; [toc(a, .75) for a in (11.05, 11.42, 11.75, 12.1)]; tinte(11.1, 2100, .05); tinte(11.8, 1900, .05); corde(11.45, 180, .6, .1)
tinte(m("5", 3), 1318); etincelles(m("5", 4), .05); papier(m("5", 7), .12)
[(souffle(a, .3, 700, .14), claque(a + .05, .22, .09, (200, 1300), .03)) for a in np.arange(m("5", 12), m("7") - .1, .52)]
claque(m("7") + .36, .5, .15, (200, 2600), .03); boum(m("7") + .36, .4, 1.0); etincelles(m("7", 3), .06); cordes(m("7", 8), g=.08); souffle(m("8", 1), .4, 1200, .12); tinte(m("8", 4), 988)
[toc(a, .35, 1.2) for a in (25.9, 26.8, 27.6, 28.3)]; rate(m("10", 7), .06); toc(m("10", 7) + .1, .3, .7); oh(m("11") - .2, .05, .6, 420); souffle(m("13", 1), .4, 900, .08)
[toc(a, .5, .7) for a in (m("13", 8), m("13", 9) + .05, m("13", 10) + .1, m("13", 10) + .5)]
pas(m("14", 1), 4, .28, .1); pas(m("14", 3), 5, .45, .05); etincelles(m("15", 7), .05); cordes(m("15", 9), (523.3, 659.3, 784, 1046.5), .1, .08); tinte(m("16", 1) + .2, 1318, .06); souffle(m("16", 4), .5, 800, .12)
devant(m("17") - .02); [toc(m("17", k) + .02, .85, 1.15) for k in range(3)]; etincelles(m("17", 2) + .25, .08); cordes(m("17", 2) + .3, (392, 523.3, 659.3, 784), .06, .1)
souffle(0, 1.6, 420, .18); souffle(m("1", 3), .9, 600, .12)
souffle(m("13", 8) + .1, 1.3, 500, .2); [toc(m("13", 9) + .13 * i, .22 - .012 * i, 1.3 - .05 * i, .6 * (-1) ** i) for i in range(13)]   # la plongée chez tous les voisins
mixe()

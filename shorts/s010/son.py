from bande import *
base(secret=("14", 4))
amb("oiseaux", 0, m("2", 4), 1); amb("dedans", m("2", 4), FE, .9)
[souffle(a, .6, 1500, .2) for a in (.85, 2.75, 4.1)]; boum(m("2"), .4, 1.0); tinte(m("2", 4) + .2, 2093, .08); [tinte(m("3") + .2 * i, 1175 * 2 ** (i / 12), .05, .4) for i in range(8)]
[souffle(m("4", 7) + .28 * i, .5, 1200, .08) for i in range(3)]; papier(m("5", 3), .15); etincelles(m("5", 11) + .2); cordes(m("6"), g=.1); claque(m("6") + .1, .25, .12, (600, 4000), .03)
coeur(m("8", 2), 2); [voixbete(m("9", 4) + .28 * i, (f, f * 1.02), .24, .05, "sin", (300, 2400)) for i, f in enumerate((392, 392, 440, 392, 523, 494))]; oh(m("9", 12), .05, .6, 420)
souffle(m("10", 6), .7, 1400, .2); tinte(m("10", 12) + .15, 2349, .1); tinte(m("10", 12) + 1.45, 2093, .07); papier(m("11", 2), .1); coeur(m("12", 2), 2, .22); coeur(fin("13") - .6, 2, .22)
etincelles(m("14", 5), .05); etincelles(fin("14") - .2, .05)
mixe()

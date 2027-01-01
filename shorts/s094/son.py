from bande import *
base(secret=("13", 2))
amb("dedans", 0, fin("13"), .9); amb("oiseaux", m("14", 2), FE, 1); amb("vent", m("9"), fin("10"), .7)
def sonnerie(a, g=.09): [cloche_(a + .07 * i, 1318 if i % 2 else 1568, g, .5) for i in range(8)]
sonnerie(.05, .05); [claque(.35 + .35 * i, .12, .03, (1500, 5000), .006) for i in range(6)]; voixbete(m("1", 10), (520, 430, 300), .7, .06, "sin", (300, 1800))
[claque(m("2") + .17 * i, .22, .03, (1800, 6000), .005) for i in range(8)]; tinte(m("2", 9), 1318); sonnerie(m("4") - .25, .07); claque(m("5") - .15, .35, .05, (700, 4000), .01); etincelles(m("5", 4), .05)
boum(m("6", 1), .25, .5, (110, 50)); papier(m("6", 3), .15); [claque(m("6", 6) + .2 * i, .2, .03, (1800, 6000), .005) for i in range(7)]; coeur(m("8", 6), 2, .2); grince(m("9", 1), .7, .05); coeur(m("10", 1), 2, .2)
[claque(m("11", 5) + .45 * i, .5, .06, (500, 3500), .012) for i in range(4)]; [tinte(m("11", 5) + .05 + .45 * i, 1175, .05, .4) for i in range(4)]; cordes(m("13", 6)); claque(m("13", 3), .2, .05, (2000, 6000), .01)
sonnerie(m("14", 3) - .1, .1); pas(m("14", 3) + .15, 3, .3, .1); etincelles(m("14", 9)); grince(m("15") - .05, .6, .07); course(m("15"), m("15", 1), .08, 7); [tinte(m("15", 5) + .12 * i, 1175, .07, .25) for i in range(4)]; cordes(m("15", 7) + .1, (523.3, 659.3, 784, 1046.5), .09, .1)
souffle(0, 1.6, 420, .15); [tinte(.05 + .09 * i, 1500 if i % 2 else 1750, .05) for i in range(8)]; souffle(m("1", 5) - .1, .6, 850, .1)
mixe()

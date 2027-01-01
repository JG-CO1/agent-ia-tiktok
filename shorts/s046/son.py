from bande import *
base(secret=("11", 9))
amb("dedans", 0, FE, 1); amb("nuit", m("3", 8), fin("3"), .6); amb("oiseaux", m("5"), fin("5") + .3, 1.6); amb("vent", m("9"), m("12"), .5)
[tinte(.2 + .62 * i, 1046, .05, .15) for i in range(8)]; [claque(.5 + .9 * i, .12, .03, (3000, 8000), .005) for i in range(4)]; cloche_(.15, 262, .1); [papier(a, .12) for a in (m("1", 15), m("1", 16))]; tinte(m("2", 2), 1318)
pas(m("3", 8), 5, .25, .14); [claque(m("3", 8) + .05 + .11 * i, .06, .03, (400, 2400), .008) for i in range(12)]; souffle(12.35, .5, 900, .14); [souffle(m("4", 1) + .35 * i, .2, 2500, .06) for i in range(3)]; claque(m("4", 6) + .2, .3, .05, (900, 5000), .01); tinte(m("4", 7), 1568); tinte(m("4", 12), 988, .06); etincelles(m("5", 3)); cordes(m("5", 9), (523.3, 659.3, 784), .1, .08)
grince(m("6", 1), .5, .07); pas(m("6", 5), 5, .4, .08); coeur(m("7"), 2, .18); [tinte(m("8", 1) + .5 * i, 880, .03, .15) for i in range(3)]; tinte(29.05, 1175, .05, .8); corde(m("9", 8), 293.7, 1.6, .1); cordes(m("9", 13), (440, 349.2, 293.7), .35, .06, 2)
course(34.42, 34.98, .08, 9); etincelles(34.95, .05); corde(m("11", 4), 349.2, 1.8, .08); etincelles(36.3, .035); coeur(m("12", 1), 2, .22); souffle(m("12", 6), .3, 1500, .08); tinte(m("12", 11), 1760, .05); [souffle(m("13") + .45 * i, .2, 2500, .06) for i in range(5)]; etincelles(m("13", 7), .05); [tinte(m("13", 8) + .2 * i, 1046, .035, .12) for i in range(7)]
cordes(m("14", 2), (392, 493.9, 587.3), .15, .08); etincelles(m("15", 3)); corde(m("16") + .5, 784, 1.4, .1); cordes(m("16", 3), (523.3, 659.3, 784, 1046.5), .1, .12, 2); coeur(m("16", 3) + .4, 2, .22)
mixe()

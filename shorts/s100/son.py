from bande import *
base(secret=("18", 1))
amb("dedans", 0, fin("5"), 1); amb("nuit", m("2"), fin("6"), .6); amb("oiseaux", m("6", 8), fin("7"), .9); amb("dedans", m("8", 8), fin("18"), 1); amb("feu", m("2", 1), m("2", 6), .7); amb("vent", m("12", 4), m("12", 13), 1); amb("oiseaux", m("17"), FE, 1)
def dechire(t, g=.3): [claque(t + .016 * i, g * (.6 + .08 * ((i * 7) % 5)), .03, (1800, 7500), .006) for i in range(14)]; papier(t + .2, g * .6)
def bip(t, g=.07): tinte(t, 988, g, .25)
dechire(.18, .5); dechire(1.22, .4); dechire(2.27, .35); [papier(.5 + .3 * i, .14) for i in range(8)]; dechire(m("1", 10) + .1, .3); voixbete(m("2", 2), (150, 90), .6, .1, "scie", (80, 900), -.3); claque(m("2", 8), .45, .1, (200, 1600), .03); papier(m("3", 2), .14); tinte(m("3", 4), 784, .07); claque(m("5"), .2, .08, (300, 2000), .03)
oh(m("6", 1), .16, .9, 420); voixbete(m("6", 3), (260, 190), .4, .07, "scie", (200, 1400), 0); course(m("6", 10), fin("6"), .16, 11); [papier(m("7") + .34 * i, .1) for i in range(6)]; [tinte(m("7") + .34 * i, 659 * 1.06 ** (2 * i), .07) for i in range(6)]
boum(m("8", 3) + .25, .6, 1.3, (80, 32)); papier(m("8", 3), .2); [voixbete(m("8", 4) + .36 * i, ((700, 720), (930, 950))[i % 2], .3, .08, "sinus", (500, 2500), -.4 + .25 * i) for i in range(4)]; [bip(m("8", 8) + 1.1 * i) for i in range(5)]; coeur(m("9", 5), 2, .25); papier(m("10", 6), .2); [bip(m("10") + 1.1 * i, .045) for i in range(7)]
pas(m("12", 6), 4, .3, .07); grince(m("12", 11), .9, .1); cordes(m("12", 11) + .3); claque(m("13", 1) + .25, .45, .1, (200, 1600), .03); [bip(m("13") + 1.1 * i, .045) for i in range(5)]; papier(m("17", 5), .18); papier(m("17", 7), .18); [bip(m("17") + .9 * i, .05) for i in range(4)]; cordes(m("18", 2), (523.3, 659.3, 784, 1046.5), .09, .1); etincelles(fin("18"), .05)
souffle(0, 1.7, 420, .16); [papier(.05 + .12 * i, .12) for i in range(9)]; souffle(m("1", 5) - .1, .6, 850, .1)
mixe()

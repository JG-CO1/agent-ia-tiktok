from bande import *
base(secret=("15", 1))
amb("foule", 0, fin("6"), .3); amb("oiseaux", 0, fin("6"), .7); amb("vent", m("7"), fin("7"), 1.1); amb("pluie", m("7", 7), fin("7"), 1.3); amb("dedans", m("9"), fin("11"), 1); amb("foule", m("12"), fin("12"), .3); amb("dedans", m("13"), m("14", 2), .8)
def claps(a, b, g=.3, n=7, pan=0): [claque(a + i / n + .012 * ((i * 37) % 5), g * (.8 + .05 * ((i * 13) % 5)), .06, (900, 3600), .012, pan) for i in range(int((b - a) * n))]
def ovation(a, b, g=.5): amb("foule", a, b, g * 1.6); [claque(a + (b - a) * ((i * .618) % 1), g * .22, .05, (900 + 90 * (i % 7), 4200), .01, .8 * (-1) ** i) for i in range(int((b - a) * 34))]
claps(.05, 2.7, .42); claps(m("1", 9), fin("1"), .34); claps(m("2"), m("2", 5), .26); boum(m("2", 5), .25, 1.2, (80, 50)); claps(m("2", 7), fin("2"), .26); voixbete(m("2", 10), (420, 360), .22, .08, "sinus", (300, 1500), .2); tinte(m("3", 9), 784, .07); claps(m("4", 1) - .1, m("4", 1) + .05, .2); tinte(m("4", 6), 1568, .09); tinte(m("4", 6) + .12, 1760, .07)
claps(m("6", 6), fin("6"), .2); cordes(m("6", 12)); claque(m("7", 2), .4, .1, (200, 1500), .03); pas(m("9"), 5, .2, .13); coeur(m("9", 8), 2, .2); [souffle(m("11") + .75 * i, .5, 1400, .08, .3 * (-1) ** i) for i in range(3)]
tinte(m("12", 6), 1319, .14); tinte(m("12", 6) + .25, 1047, .14); [tinte(m("12", 7) + .28 * i, (1319, 1047, 1175, 1397, 988)[i], .11) for i in range(5)]; course(m("12", 7), fin("12"), .1, 9)
ovation(m("13", 2), m("14", 2) + .2, .28); pas(m("14"), 3, .4, .08); claque(m("14", 2) + .1, .4, .1, (200, 1500), .03); ovation(m("14", 3), m("16") - .1, .8); ovation(m("16"), fin("17"), .3); ovation(fin("17"), FE + .2, .9); cordes(m("15", 1)); cordes(m("17", 2), (523.3, 659.3, 784, 1046.5), .09, .1)
souffle(0, 1.7, 420, .15); [(claque(a, .4, .2, (150, 2600), .02), boum(a, .35, .5, (80, 36))) for a in (.02, .48, .97, 1.45)]; souffle(m("1", 4) - .1, .6, 850, .1)
mixe()

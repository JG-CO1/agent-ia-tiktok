from bande import *
base(secret=("15", 1))
amb("dedans", 0, fin("3"), 1); amb("pluie", m("4"), m("4", 5), 1.6); amb("dedans", m("4", 5), fin("15"), 1); amb("oiseaux", m("11"), fin("11"), .8); amb("oiseaux", m("13"), fin("15"), .7)
def ronfle(t, v=.1): voixbete(t, (110, 82), .7, v, "scie", (80, 700), .2)
def plainte(t, v=.1): voixbete(t, (880, 620), .55, v, "sinus", (400, 2400), 0)
ronfle(.25, .14); ronfle(1.6, .11); ronfle(m("2", 2), .12); papier(m("2", 10), .14); tinte(m("3", 4), 784, .07); plainte(m("4", 9), .1); plainte(m("4", 11), .09); plainte(m("5", 1), .1); plainte(m("5", 4), .07); cordes(m("6", 3))
pas(m("7", 5), 2, .35, .1); claque(m("7", 10), .25, .1, (300, 2200), .03); plainte(m("7", 14), .1); plainte(m("8", 3) + .3, .08); pas(m("9", 2), 4, .42, .1); voixbete(m("10", 2), (170, 130), .5, .09, "scie", (150, 1200), .2); boum(m("10", 12), .3, .5, (110, 50))
[claque(m("11", 6) + .25 * i, .25, .05, (900, 3500), .015) for i in range(3)]; [tinte(m("12", 4 + i), f, .12) for i, f in enumerate((523, 659, 784, 1047))]; etincelles(m("12", 10), .04); pas(m("13", 2), 6, .36, .11); cordes(m("13", 9)); cordes(m("15", 1), (523.3, 659.3, 784, 1046.5), .09, .1); voixbete(fin("15") + .1, (520, 430), .16, .09, "scie", (300, 2200), 0)
mixe()

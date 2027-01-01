from bande import *
base(secret=("15", 0))
amb("foule", 0, fin("1"), .8); amb("dedans", m("4"), fin("5"), 1); amb("dedans", m("13") - .2, m("15"), 1)
rug = lambda a, g=.2, d=1.1: voixbete(a, (70, 190, 120, 60), d, g, "scie", (60, 1100))
def fanf(a, b, g=.07):
    for i in range(int((b - a) / .21)): claque(a + .21 * i, g * 2.2 if i % 2 == 0 else g * 1.3, .07, (70, 900) if i % 2 == 0 else (2500, 8000), .02); corde(a + .21 * i, (392, 494, 587, 494, 440, 523)[i % 6], .2, g)
fanf(.05, fin("1")); rug(.35); rug(m("1", 10), .24); [tinte(m("2") + .25 * i, 1900, .06, .15) for i in range(7)]; fanf(m("3"), fin("3"), .05); rug(m("3", 4), .16)
tinte(m("4", 1), 1046); cordes(m("5"), (523.3, 659.3, 784), .14, .05); [tinte(m("6") + .3 * i, 1500, .05, .2) for i in range(3)]; grince(m("6", 8), .5, .08)
[voixbete(m("6", 7) + .5 * i, (440, 660) if i % 2 else (660, 440), .48, .09, "scie", (350, 2500)) for i in range(8)]; souffle(m("7", 5), .5, 700, .2); claque(m("7", 9), .15); rate(m("7", 14) + .1, .1)
amb("grondement", m("8"), fin("8") + .4, 2.4); boum(m("8", 6), .7, 1.8); claque(m("8", 6) + .28, .35); boum(m("8", 6) + .28, .5, 1.1); souffle(m("8", 6) + .5, 1.2, 1400, .3); papier(m("9", 2), .22); papier(m("10", 4)); tinte(m("10", 6), 1568)
[voixbete(m("10", 7) + .35 * i, (520, 380), .25, .07, "sin", (300, 2500)) for i in range(4)]; rate(fin("11"), .12); fanf(m("12"), m("12", 5), .05); voixbete(m("12", 7), (2600, 2400), .5, .05, "sin", (1800, 6000)); gong(m("13"), 180, .1); tinte(m("14", 4), 1318)
[papier(a, .3) for a in (m("14", 7), m("14", 8), m("14", 9), m("14", 10), m("14", 10) + .18)]; [devant(a) for a in (m("14", 7), m("14", 10) + .1)]; cloche_(m("14", 10) + .36, 1046, .14, 1.2); claque(m("15") - .05, .4); [papier(fin("16") + .1 + .2 * i, .18) for i in range(3)]; rate(fin("16") + .15, .12)
mixe()

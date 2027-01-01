from bande import *
base(secret=("13", 6))
MORSE = "-... --- -. -. . -. ..- .. - --.. --- . "
def bip(a, d, g=.05, f=1046): voixbete(a, (f, f), max(.06, d), g, "sin", (300, 3500)); claque(a, g * 2.2, .03, (1200, 5000), .006)
def morse(a, b, u=.12, g=.045, f=1046, code=MORSE):
    while a < b:
        for c in code:
            if a >= b: break
            l = 3 * u if c == "-" else u if c == "." else 0
            if l: bip(a, l, g, f)
            a += 2 * u if c == " " else l + u
amb("nuit", 0, m("5"), .9); amb("vent", 0, m("4"), .8); amb("dedans", m("5"), m("6"), 1); amb("eau", m("6"), m("6", 4), 2.5); amb("dedans", m("6", 4), m("10"), 1); amb("nuit", m("10"), m("11"), .8); amb("grondement", m("11"), m("11", 6), .5); amb("oiseaux", m("11", 6), m("11", 12), 1); amb("nuit", m("11", 12), fin("12"), .7); amb("grondement", m("13"), fin("13"), .5); amb("nuit", m("14"), FE, .9)
morse(0, 2.8, .13, .06); grince(.1, .8, .07); cloche_(m("2", 4), 523.3, .08); tinte(m("2", 6), 1046, .05); morse(5.1, 7.5, .13, .04); morse(7.8, 9.9, .12, .04); tinte(m("3", 8), 1318, .06)
bip(m("4", 7), .28, .1); bip(m("4", 8), .28, .1); bip(m("4", 9), .7, .1)
pas(m("5"), 3, .2, .1); morse(17.9, 19.4, .11, .05, 880); oh(m("6", 7), .04, .6, 420); papier(m("6", 10), .15); [papier(m("8") + .35 * i, .12) for i in range(7)]
for k in range(3): tinte(m("9", k), (784, 988, 1318)[k], .09); papier(m("9", k), .12)
coeur(m("9", 2) + .2, 2, .22); souffle(m("10", 1), .5, 600, .08); pas(m("11", 7), 3, .4, .1); souffle(m("11", 13), .5, 500, .08); corde(m("12", 3), 220, 1.2, .1)
claque(m("13", 6) + .3, .4, .06, (400, 2600), .012); morse(m("13", 6) + .3, m("14") - .3, .11, .07); cordes(m("13", 10), g=.1)
cloche_(m("14", 3), 523.3, .07); claque(m("14", 7) + .55, .25, .04, (900, 4000), .008); morse(m("14", 7) + .55, 47.5, .13, .05, 1318); morse(m("15"), m("15", 5), .14, .03, 1318); souffle(m("15", 7), .6, 500, .1); coeur(m("15", 9), 2, .25)
for k in range(3): bip(m("16", k) - .05, .26, .07, 1318)
etincelles(m("16", 2) + .2, .07); cordes(m("16", 2) + .35, (523.3, 659.3, 784, 1046.5), .1, .1)
souffle(0, 1.5, 420, .15); souffle(m("1", 6) - .1, .6, 850, .12)
mixe()

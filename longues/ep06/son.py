"""Bande son de l'épisode 6.   python ep06/son.py  -> ep06/sorties/mixe.wav"""
import sys; sys.path.insert(0, "outils")
from bande import *
commun(("B8", "E7", "F8"), ("G6", 0))
amb("vent", 0, m("C1"), .5); amb("foule", m("A4"), m("A7"), .5); amb("grondement", m("A7"), m("B3"), .8); amb("foule", m("B3"), m("B8"), .3); amb("nuit", m("B8"), m("D1"), 1); amb("oiseaux", m("D1"), m("E1"), .8); amb("foule", m("D7"), m("F1"), .5); amb("foule", m("F1"), m("G1"), .35); amb("nuit", m("G1"), m("H6"), .9); amb("foule", m("H6"), m("H6", 11), .6); amb("nuit", m("H6", 11), m("H7"), .8); amb("foule", m("I1"), m("I4"), .35); amb("nuit", m("I4"), m("K1") - .2, 1); amb("oiseaux", m("K1"), D - 6, .7)
def ronfle(a, n=1, g=.15): [(voixbete(a + 1.5 * i, (78, 96, 84, 92), .75, g, "scie", (60, 620)), souffle(a + 1.5 * i + 1.05, .6, 1500, g * .5)) for i in range(n)]
def tictac(a, b, g=.12, e=.5): [claque(x, g, .04, ((1600, 5200), (1100, 4000))[i % 2], .007, .2) for i, x in enumerate(np.arange(a, b, e))]
def sonne(a, d=.8, g=.07): [tinte(x, (2093, 2349)[i % 2], g, .25, .2 * (-1) ** i) for i, x in enumerate(np.arange(a, a + d, .055))]
def toc(a, g=.5): claque(a, g, .07, (700, 3600), .014); tinte(a, 1976, g * .12, .2)
def miaou(a, g=.13): voixbete(a, (520, 820, 700, 430), .5, g, "scie", (500, 3200))
# A
souffle(.5, 1.4, 600, .3); boum(.1, 1, 1.3, (70, 28)); amb("grondement", 0, m("A3"), 2, .2, .3); sonne(.05, .9, .06); [oh(.5 + .9 * i, .13, 1, 380 + 70 * i) for i in range(3)]; voixbete(1.7, (110, 150, 120, 90), .9, .25, "scie", (80, 800)); [grince(.9 + .7 * i, .5, .09) for i in range(3)]
course(m("A3"), m("A3", 4), .11, 9); claque(m("A3", 7), .6, .25, (120, 1400), .05); boum(m("A3", 7), .5); pas(m("A3", 11), 2, .5, .08); rate(m("A3", 13), .08); boum(m("A4", 12), .4); tictac(m("A5"), m("A6"), .2); oh(m("A6", 6), .1); souffle(m("A7"), 1.2, 500, .2); corde(m("A8", 3), 330, 1.2); claque(m("A8", 6), .2, .1, (400, 2200), .03)
# B
[claque(m("B1", 3) + .3 * i, .1, .1, (1200, 5000), .03) for i in range(4)]; souffle(m("B1", 6) + .3, 1.2, 300, .18); pas(m("B2"), 12, .3, .09); tinte(m("B2", 12), 1175); [voixbete(m("B3", 3) + .45 * i, (180 + 40 * i, 150 + 40 * i), .3, .08, "scie", (200, 1800)) for i in range(4)]; corde(m("B3", 9), 262); tinte(m("B4"), 784); tinte(m("B5"), 659); corde(m("B6", 6), 392, 1.2); rate(m("B7", 6), .07); [claque(m("B8", 5) + .17 * i, .09, .05, (700, 3600), .012) for i in range(8)]
# C
miaou(m("C1", 6)); pas(m("C2"), 12, .52, .13); souffle(m("C2", 5), 1.4, 380, .12); claque(m("C2", 13), .3, .07, (400, 2400), .02); ronfle(m("C3", 7), 1, .12); [tinte(m("C4") + .4 * i, 880 * 1.12 ** (i % 4), .06, .5) for i in range(7)]; ronfle(m("C5"), 1, .09); souffle(m("C6") + .2, .7, 420, .16); coeur(m("C7"), 2, .2); monte(m("C7", 9), 1.1, (900, 200), .12); a = m("C8") + .02; ronfle(a, 1, .42); devant(a); tictac(m("C9"), m("D1"), .16, .25)
# D
[tinte(m("D1") + .3 + .14 * i, (2637, 3136, 2793)[i % 3], .06, .2) for i in range(6)]; miaou(m("D1", 6) + .3); ronfle(m("D2", 3), 1, .16); gong(m("D3"), 147, .2); miaou(m("D3") + .3, .2); etincelles(m("D4")); tictac(m("D4", 6), m("D4", 9), .14, .07); sonne(m("D4", 9), 1.0, .08)
claque(m("D5", 3), .4, .15, (120, 1200), .04); tinte(m("D5", 6), 2093, .08); oh(m("D6"), .1); pas(m("D6", 3), 4, .2, .08); rate(m("D6", 9), .1); [claque(m("D7") + .22 * i, .4, .12, (130, 1700), .035, .7 * (-1) ** i) for i in range(5)]; course(m("D7", 3), m("E1"), .11, 13); voixbete(m("D7", 15), (320, 220, 150), .5, .14, "scie", (150, 1400))
# E
course(m("E1"), m("E1", 9), .07, 10); grince(m("E1", 4), .8, .14); boum(m("E1", 15), .6); claque(m("E2"), .4, .1, (150, 1200), .03); tictac(m("E2", 3), m("E3"), .1); corde(m("E3", 6), 233, 1.2); boum(m("E4", 6), .5); coeur(m("E5"), 2); [tinte(m("E5", 12) + .3 + .08 * i, 1760 + 120 * i, .09, .4) for i in range(5)]; pas(m("E5", 18), 4, .45, .1); rate(m("E5", 21), .1); souffle(m("E6", 6), 1.2, 400, .15); [toc(m("E7", 12) + .16 * i, .12) for i in range(3)]
# F
pas(m("F1"), 7, .2, .09); [claque(m("F2", 6) + .22 * i, .3, .1, (100, 900), .035) for i in range(3)]; claque(m("F3"), .4, .09, (400, 3000), .02); tinte(m("F4", 2), 1046); miaou(m("F4", 9)); tinte(m("F5", 6), 1318); [tinte(m("F6") + .1 * i, 1568, .05, .3) for i in range(3)]; tictac(m("F7"), m("F7", 9), .13); [tinte(m("F7", 6) + .09 * i, 2093, .07, .4) for i in range(5)]; a = m("F7", 11); voixbete(a, (900, 300, 1200, 200), .5, .14, "scie", (300, 3500)); claque(a, .4, .1, (600, 4000), .03); corde(m("F7", 18), 294, 1.4); [tinte(m("F8", 8) + .12 * i, 1760 + 90 * (i % 4), .08, .4) for i in range(10)]
# G : le secret
ronfle(m("G1"), 1, .1); pas(m("G2", 6), 4, .45, .13); [claque(m("G2", 12) + .1 * i, .08, .04, (1200, 5000), .01) for i in range(6)]; corde(m("G2", 17), 262, 1.3); monte(m("G3", 3), 2.2, (200, 1400), .14)
for i in range(3): toc(m("G4", i) + .08, .9); devant(m("G4", i) + .08)
tictac(m("G5"), m("G5", 4), .16, .2); cordes(m("H1"), g=.16)
# H
[toc(m("H1", 12) + .22 * i, .35) for i in range(4)]; pas(m("H2"), 5, .4, .11); [toc(m("H2", 6) + .22 * i, .3) for i in range(8)]; grince(m("H2", 15), .6, .12); voixbete(m("H2", 22), (200, 320, 160), .9, .12, "scie", (150, 1500)); tinte(m("H3", 11), 1046); corde(m("H3", 15), 311)
def sarb(a, g=.3): souffle(a, .16, 1900, g); claque(a + .22, g * .9, .04, (1500, 6000), .008)
[sarb(m("H4", 1) + .55 * i) for i in range(5)]; claque(m("H4", 16), .6, .12, (900, 7000), .04); souffle(m("H4", 16) + .1, .5, 2400, .12); [tinte(m("H5", 3) + .14 * i, 988 + 60 * i, .11, .5) for i in range(6)]; course(m("H6"), m("H6", 9), .08, 12); [claque(m("H6", 12) + .25 * i, .3, .1, (90, 700), .03) for i in range(7)]; ronfle(m("H6", 16), 1, .16); tinte(m("H7", 9), 988); [toc(m("H7", 13) + .2 * i, .25) for i in range(3)]; sarb(m("H7", 16), .25); boum(m("H7", 19), .35)
# I
oh(m("I1"), .12); tinte(m("I1", 9), 1175); tinte(m("I2", 7), 1318); [tinte(m("I3") + .1 * i, 1046 * 1.2 ** i, .06) for i in range(3)]; [tinte(m("I3", 9) + .24 * i, (1046, 1046, 1175, 1318, 1175, 1046, 880, 1046)[i], .09, .5) for i in range(8)]; miaou(m("I4", 5)); monte(m("I4", 11), .8, (900, 220), .12); sarb(m("I5") - .08, .5); a = m("I5") + .14; claque(a, .8, .08, (500, 2600), .02); voixbete(a, (900, 500), .14, .25, "sinus", (300, 2400)); devant(a); tinte(m("I6", 3), 1568); claque(m("I7"), .5, .12, (150, 1600), .04); etincelles(m("I7", 7))
musiques([("energique", .2, 0), ("", m("A5"), 0), ("mysterieuse", m("A6"), 8), ("inspirante", m("A7"), 8), ("legere", m("B1"), 8), ("mysterieuse", m("B6"), 24), ("", m("B8", 9), 0), ("mysterieuse", m("C1"), 0), ("legere", m("C4"), 40), ("", m("C7", 9), 0), ("legere", m("D1"), 16), ("", m("D2", 6), 0), ("energique", m("D4", 6), 8), ("tension", m("E1"), 8), ("triste", m("E5"), 8), ("mysterieuse", m("E7"), 16), ("tension", m("F1"), 24), ("legere", m("F3"), 32), ("mysterieuse", m("F7", 15), 8), ("legere", m("G1"), 24), ("mysterieuse", m("G2"), 32), ("", m("G3", 9), 0), ("inspirante", m("H1"), 0), ("legere", m("H3"), 0), ("tension", m("H6"), 16), ("legere", m("H7"), 24), ("triste", m("I1"), 20), ("legere", m("I2"), 8), ("mysterieuse", m("I4"), 8), ("", m("I4", 10), 0), ("energique", m("I7"), 24), ("legere", m("K1"), 0)])
mixe()

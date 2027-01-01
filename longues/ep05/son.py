"""Bande son de l'épisode 5.   python ep05/son.py  -> ep05/sorties/mixe.wav"""
import sys; sys.path.insert(0, "outils")
from bande import *
commun(("B7", "C10", "F8"), ("G6", 0))
amb("vent", 0, m("C1"), .7); amb("foule", 0, m("A7"), .7); amb("foule", m("C1"), m("G1") - .2, .6); amb("dedans", m("G1"), m("G3", 6), .8); amb("vent", m("G3", 6), m("H2"), .8); amb("foule", m("I1"), D - 6, .6); amb("foule", m("H7"), m("H7", 11), .5)
def piece(a, g=.1, n=1): [tinte(a + .07 * i, (2093, 2637, 2349, 3136)[i % 4], g * (.7 + .3 * (i % 2)), .5, .5 * (-1) ** i) for i in range(n)]
def pluie(a, b, g=.05): [tinte(x, 1760 * (1 + (i * .37) % 1), g, .4, 1.6 * ((i * .618) % 1) - .8) for i, x in enumerate(np.arange(a, b, .06))]
def grelots(a, b, g=.035): [tinte(x, 1318 + 190 * (i % 2), g, .5, .4 * (-1) ** i) for i, x in enumerate(np.arange(a, b, .62))]
def blatere(a, g=.2): voixbete(a, (170, 230, 150, 120), .8, g, "scie", (120, 1100))  # le chameau râle
# A
pluie(0, m("A3"), .07); boum(.05, .9, 1.2); souffle(.9, 1.2, 700, .3); amb("grondement", 0, m("A3"), 1.6, .2, .3); [oh(.3 + 1.1 * i, .13, 1, 340 + 60 * i) for i in range(3)]; blatere(1.9)
claque(m("A3", 3) + .9, .35, .12, (150, 1500), .04); piece(m("A3", 3) + .95, .1, 5); rate(m("A3", 9), .08); [tinte(m("A4", 6) + .25 * i, 1318 + 150 * i, .08) for i in range(3)]; boum(m("A4", 12), .4); tinte(m("A5", 9), 1175); a = m("A6") + .75; boum(a, 1.0, 1.4); claque(a, .5, .2, (120, 1800), .05); devant(a); oh(a + .1, .15); souffle(m("A7"), 1.2, 500, .2); etincelles(m("A7", 9)); corde(m("A8", 9), 330, 1.2)
# B
pas(m("B1"), 9, .55, .08); grelots(m("B1", 9), m("B4"), .03); corde(m("B2", 15), 262, 1.2); blatere(m("B3", 11)); souffle(m("B3", 18), .5, 500, .12); oh(m("B4", 2), .12); etincelles(m("B4", 3)); souffle(m("B5", 3) + .2, .5, 900, .18); eau(m("B6", 6), .5, .18); corde(m("B6", 9), 440)
# C
voixbete(m("C1", 3), (420, 250, 400, 240), .7, .1, "scie", (300, 2600)); course(m("C2"), m("C2", 6), .1, 7); tinte(m("C2", 6), 1175); etincelles(m("C3")); [claque(m("C4", 4) + .3 * i, .25, .08, (500, 3500), .02) for i in range(4)]; cordes(m("C4", 9), g=.1); corde(m("C5", 3), 294, 1.0); piece(m("C6"), .07, 4); rate(m("C6", 10), .1); coeur(m("C7"), 2, .22)
a = m("C7", 12); claque(a, .3, .2, (400, 3000), .06); piece(a + .1, .08, 8); souffle(m("C7", 18), .5, 900, .14); a = m("C8") + .1; tinte(a, 2093, .3, 2.0); tinte(a + .02, 3136, .16, 1.6); devant(a); oh(m("C9", 3), .12); piece(m("C10", 6), .07, 3); tinte(m("C10", 14), 988)
# D
oh(m("D1", 3), .12); [tinte(m("D2", i), 1175 + 90 * i, .07) for i in (4, 6, 9)]; pluie(m("D2", 17), m("D3"), .05); voixbete(m("D3"), (200, 260), .25, .1, "scie", (200, 1400)); [piece(m("D4", i), .09, 6) for i in (4, 9, 14)]; papier(m("D5", 2), .2); [claque(m("D5", 1) + .25 * i, .06, .1, (1500, 5000), .03) for i in range(4)]; piece(m("D5", 15), .07, 6)
cordes(m("D6", 2), g=.15); [claque(x, .2, .07, (700, 3500), .018, .5 * (-1) ** i) for i, x in enumerate(np.arange(m("D7"), m("D8"), .42))]; boum(m("D8", 9), .4)
# E
piece(m("E1", 6), .08, 5); [tinte(m("E2", 8) + .05 * i, 1568 + 24 * i, .05, .3) for i in range(25)]; piece(m("E3", 1), .09); gong(m("E4"), 165, .16); claque(m("E4"), .4, .1, (150, 1400), .03); devant(m("E4")); voixbete(m("E5"), (300, 420), .25, .1, "scie", (300, 2200)); coeur(m("E6", 6), 2); souffle(m("E7") + .4, .4, 900, .14); boum(m("E7", 5), .6); oh(m("E7", 6), .14)
# F
boum(m("F1", 3), .5); [rate(m("F2", 12), .12), claque(m("F2", 12), .3, .1, (150, 1200), .03)]; grince(m("F2"), .7, .1); [tinte(m("F3", 6) + .22 * i, 1046 / 1.19 ** i, .09) for i in range(4)]; corde(m("F4", 3), 262, 1.2); piece(m("F5", 3), .08); etincelles(m("F6", 3)); pas(m("F7"), 7, .2, .08); [souffle(m("F7", i), .3, 1100, .15) for i in (6, 8, 10)]; etincelles(m("F7", 10)); souffle(m("F8") + .3, .5, 600, .18); tinte(m("F8", 14), 784)
# G
gong(m("G1"), 196, .14); pas(m("G1", 3), 6, .5, .1); claque(m("G2"), .4, .12, (100, 900), .04); coeur(m("G3"), 2); [souffle(m("G3", 8) + .1 * i, .5, 700, .1) for i in range(3)]; corde(m("G4"), 220, 1.4); [boum(m("G5", i), .35) for i in (3, 9, 15, 20)]; blatere(m("G5", 15), .14)
cordes(m("G7"), g=.18); gong(m("G7", 1), 262, .12); pluie(m("G7", 9), m("H1"), .05)
# H
[claque(m("H1", 2) + .45 * i, .25, .08, (1200, 5500), .02) for i in range(4)]; grelots(m("H1", 9), m("H2"), .03); corde(m("H2", 3), 294); etincelles(m("H2", 13)); oh(m("H2", 18), .1); [claque(m("H3", 3) + .08 * i, .14, .05, (900, 4500), .012, .5 * (-1) ** i) for i in range(18)]; tinte(m("H3", 11), 1318); rate(m("H3", 18), .1); tinte(m("H4", 3), 1760, .12); pluie(m("H4", 12), m("H5"), .05)
papier(m("H5"), .15); [claque(m("H5", 9) + .11 * i, .16, .05, (700, 3800), .012) for i in range(12)]; papier(m("H6", 2), .2); voixbete(m("H6", 6), (260, 200, 250), .4, .07, "scie", (250, 1800)); tinte(m("H7", 9), 988); cordes(m("H7", 12), g=.1); grelots(m("H7", 14), m("H7", 18)); piece(m("H7", 21), .09, 4)
# I
pas(m("I2"), 5, .38, .09); tinte(m("I2", 7), 1318); etincelles(m("I3", 3)); corde(m("I4"), 440, 1.3); claque(m("I4", 5), .3, .2, (400, 3000), .06); piece(m("I4", 6), .09, 7); a = m("I5"); boum(a, .5); claque(a, .5, .12, (150, 2000), .04); devant(a); oh(a + .2, .2, 1.2, 420); course(a, m("K1"), .09, 14); oh(m("K1") + .2, .1)
musiques([("energique", .2, 0), ("", m("A5"), 0), ("mysterieuse", m("A5", 8), 8), ("inspirante", m("A7"), 8), ("mysterieuse", m("B1"), 24), ("legere", m("B3"), 0), ("inspirante", m("B4"), 16), ("legere", m("B5"), 24), ("mysterieuse", m("B7"), 8), ("energique", m("C1"), 8), ("legere", m("C3"), 8), ("", m("C7", 9), 0), ("mysterieuse", m("C10"), 32), ("legere", m("D1"), 40), ("energique", m("D6"), 16), ("", m("D8", 9), 0), ("legere", m("E1"), 16), ("tension", m("E3", 8), 8), ("tension", m("F1"), 24), ("triste", m("F4"), 8), ("inspirante", m("F6"), 0), ("legere", m("F7"), 32), ("mysterieuse", m("F8"), 16), ("tension", m("G1"), 16), ("mysterieuse", m("G4"), 24), ("", m("G5", 20), 0), ("inspirante", m("G7"), 0), ("legere", m("H2"), 0), ("mysterieuse", m("H5"), 8), ("legere", m("H7"), 24), ("triste", m("I1"), 20), ("inspirante", m("I3"), 16), ("", m("I4", 5), 0), ("energique", m("I5"), 24), ("legere", m("K1"), 0)])
mixe()

"""Bande son de l'épisode 3.   python ep03/son.py  -> ep03/sorties/mixe.wav"""
import sys; sys.path.insert(0, "outils")
from bande import *
commun(("B9", "C11", "E10"), ("G3", 0))
for a, b in ((0, m("B1") - .4), (m("B3", 7), m("D7")), (m("D9"), m("E10", 8)), (m("F6", 8), m("F7")), (m("G1"), m("G2")), (m("H5"), m("H6")), (m("H7"), m("I6")), (m("I7"), D - 8)): amb("foule", a, b)
amb("foule", m("H6"), m("H7"), .25); amb("vent", m("D7") + .4, m("D9"), .7); amb("dedans", m("B1") - .2, m("B3", 7)); amb("dedans", m("E10", 8), m("F6", 8)); amb("dedans", m("F7"), m("H5"))
# A : la graine géante tombe et rebondit à 0,75 / 1,85 / 2,5 s (même calcul que l'image)
monte(.75, .74, (1600, 200), .3)
for a, g in ((.75, 1.5), (1.85, 1.1), (2.5, .6)): boum(a, g, 1.6, (70, 26)); claque(a, g * .6, .3, (140, 1700), .07)
course(.8, 3.3, .12, 14); oh(.9, .2, 1.4, 360)
for k in (0, 4, 8): souffle(m("A3", k), .4, 1100, .16); claque(m("A3", k) + .25, .2, .12, (250, 1800), .03)
dinde(m("A3", 10), .16); boum(m("A4", 5), .4); etincelles(m("A5", 6)); oh(m("A6") - .1, .08); souffle(m("A7"), .8, 520, .25); cordes(m("A7", 11), g=.12); tinte(m("A8", 3), 1318.5)
# B, C
coeur(m("B2") + .3, 2); monte(m("B3", 6), 1.3, (160, 1600), .2); souffle(m("B3", 2), .8, 500, .3); tinte(m("B3", 7), 1046.5); corde(m("B4", 2), 587.3); pas(m("B5", 13), 6, .3); pas(m("B6"), 5, .45); tinte(m("B7", 4)); pas(m("B8"), 6, .4, .1); tinte(m("B8", 13), 880)
souffle(m("C1") + .3, 1.6, 420, .25); corde(m("C2", 3), 659); corde(m("C2", 5), 784); claque(m("C2", 7), .2, .1, (400, 1600)); [dinde(m("C2", 14) + .5 * i, .13, .6 * (-1) ** i) for i in range(4)]; tinte(m("C4") + .1, 1975, .1); etincelles(m("C4") + 1.15, .08)
for k in (3, 9, 14): claque(m("C6", k), .25, .06, (800, 4200), .01); tinte(m("C6", k), 1175)
dinde(m("C6", 11), .13); rate(fin("C7"), .07); [claque(m("C8", 10) + .5 * i, .1, .06, (600, 3000), .01) for i in range(3)]; coeur(m("C9", 6), 2, .2); claque(m("C10"), .2); [souffle(m("C11", k), .35, 1200, .16) for k in (4, 7, 10)]
# D : le crac
corde(m("D1"), 587.3); pas(m("D2"), 4, .4); [claque(m("D3", 9) + .16 * i, .12, .05, (1200, 5000), .008) for i in range(8)]; rate(m("D5", 3), .07); coeur(m("D6"), 3); monte(m("D7"), 1.1, (1800, 260), .25)
a = m("D7"); claque(a, 1.1, .2, (500, 6000), .03); claque(a + .05, .7, .25, (200, 2600), .05); boum(a, .7); devant(a); oh(m("D9") - .2, .18, 1.2); oh(m("D10"), .1)
# E
for k in (0, 2, 4): boum(m("E1", k), .35)
pas(m("E3"), 8, .46, .24); a = m("E4", 8); claque(a, .9, .25, (300, 5200), .05); [claque(a + .05 + .05 * i, .3, .08, (900, 5000), .012, .6 * (-1) ** i) for i in range(7)]; boum(m("E5"), .5); boum(m("E5", 3), .4)
for k in (0, 4, 8): souffle(m("E6", k), .4, 1000, .2)
[claque(m("E6", 4) + .08 * i, .1, .04, (1500, 6000), .006) for i in range(12)]; dinde(m("E7", 2), .12); [dinde(m("E7", 4) + .35 * i, .2, .4 * (-1) ** i) for i in range(5)]; [souffle(m("E7", 4) + .16 * i, .2, 700, .2) for i in range(8)]; dinde(m("E8", 3), .1); boum(m("E9"), .35)
# F
boum(m("F1"), .5, 1.8); cloche_(m("F1", 8), 294, .1); boum(m("F2"), .35); tinte(m("F3", 1), 880); [souffle(m("F4", k), .25, 1400, .2) for k in (2, 6, 13)]; boum(m("F5", 9), .4); corde(m("F6"), 233, 1.2); monte(m("F8"), 1.2); boum(m("F8"), .6); oh(m("F8", 1), .16); boum(m("F9"), .5); coeur(m("F10"), 4); boum(m("F11"), .6, 1.8, (66, 26))
# G, H : le secret, puis la fausse graine
coeur(m("G2"), 2, .2); corde(m("G2", 11), 440); corde(m("G2", 15), 523); corde(m("G2", 20), 587); a = m("G4"); claque(a, .6, .15, (500, 6000), .03); boum(a, .7, 2.2, (62, 24)); devant(a)
souffle(m("H1", 4), .5, 800, .2); claque(m("H1", 6), .2); [claque(m("H1", 18) + .25 * i, .12, .08, (250, 1400), .02) for i in range(6)]; [claque(m("H2", k), .3, .1, (200, 1400), .03) for k in (0, 6, 12)]; claque(m("H3", 3), .25); [claque(m("H3", 7) + .07 * i, .12, .05, (1000, 4000), .01) for i in range(6)]; papier(m("H4", 10), .22); boum(m("H5", 5), .35); corde(m("H6", 14), 311, 1.2); cordes(m("H7", 18), g=.1)
# I : croc
pas(m("I1", 7), 7, .5, .14); etincelles(m("I2", 2)); tinte(m("I2", 7), 1046); corde(m("I3", 2), 262, 1.2); corde(m("I4", 1), 587); souffle(m("I5"), .3, 900, .14); souffle(m("I5", 4), .3, 900, .14); a = m("I6"); claque(a, 1.0, .14, (900, 7000), .02); claque(a + .07, .6, .1, (700, 5000), .02); devant(a); rate(m("I7") + .1, .1)
musiques([("energique", .2, 0), ("", m("A5"), 0), ("mysterieuse", m("A5") + .1, 0), ("legere", m("B4"), 0), ("mysterieuse", m("C3"), 16), ("legere", m("C6"), 8), ("mysterieuse", m("C9"), 24), ("legere", m("D1"), 24), ("", m("D6", 10), 0), ("tension", m("D10"), 0), ("energique", m("E3"), 8), ("legere", m("E7"), 40), ("mysterieuse", m("E9"), 32), ("tension", m("F2"), 16), ("triste", m("F6"), 0), ("tension", m("F7", 8), 8), ("mysterieuse", m("F10"), 0), ("", m("G2", 24), 0), ("mysterieuse", m("H1"), 16), ("inspirante", m("H4"), 0), ("triste", m("H6"), 20), ("inspirante", m("H7"), 24), ("legere", m("I2"), 8), ("triste", m("I3"), 30), ("legere", m("I4"), 16), ("", m("I5", 4), 0), ("legere", m("I7"), 0)])
mixe()

"""Bande son de l'épisode 4.   python ep04/son.py  -> ep04/sorties/mixe.wav"""
import sys; sys.path.insert(0, "outils")
from bande import *
commun(("C6", "D7", "F7"), ("H8", 0))
amb("vent", 0, D - 6, .8); amb("oiseaux", m("B1"), m("E1"), .6); amb("oiseaux", m("J1"), D - 6, .6); amb("nuit", m("H1") - .2, m("H6"), .9); amb("feu", m("H1") - .2, m("H1", 6), .9, .2, .3); amb("eau", m("B4", 8), m("B4", 12), 1, .2, .3); amb("eau", m("F1", 9), m("F2", 5), .7)
def gronde(a, b, g=.5): amb("grondement", a, b, g * 2.2, .2, .3)
def moteur(a, b, g=.10, f=46):
    d = b - a; u = temps(d); x = osc(d, lambda z: f * (1 + .18 * np.sin(z * 5) + .08 * np.sin(z * 13)), "scie"); met(filtre(x + .5 * blanc(len(u), 8), 60, 900) * np.minimum(1, np.minimum(u, d - u) / .25), a, g)
def tambour(a, n=3, g=.13): [voixbete(a + .28 * i, (150, 118), .2, g * 1.6, "scie", (70, 520)) for i in range(n)]  # le cri grave de l'émeu
def rafale(a, b, g=.3): [claque(x, g, .07, (180, 3200), .016, .2 * (-1) ** i) for i, x in enumerate(np.arange(a, b, .105))]
# A
moteur(0, m("A3"), .2, 52); gronde(0, m("A3"), .8); course(.1, m("A3"), .12, 16); boum(.75, 1.0, 1.2, (80, 30)); claque(.76, .5, .2, (200, 2600), .05); boum(1.55, .5); tambour(.15, 4, .2); oh(.3, .15, 1.2, 380); tambour(m("A2"), 3, .14)
tinte(m("A3", 4), 880); claque(m("A3", 6), .2, .07, (900, 4000), .015); claque(m("A3", 9), .25, .1, (200, 1400), .03); tambour(m("A4"), 3); [souffle(m("A4", 6) + .4 * i, .3, 1700, .07) for i in range(4)]; rate(m("A5", 6), .09); tambour(m("A6", 2), 4); souffle(m("A7"), 1.0, 500, .22); tinte(m("A7", 9), 1318.5); tambour(m("A8", 11), 2)
# B
pas(m("B1") + .1, 8, .55, .1); pas(m("B1", 12), 6, .2, .06); monte(m("B2", 2), .9, (400, 1800), .1); [claque(m("B2", 6) + .2 * i, .1, .05, (700, 3000), .01) for i in range(4)]; pas(m("B3"), 7, .55, .1); corde(m("B4", 1), 311, 1.2); etincelles(m("B4", 11)); cordes(m("B4", 12), g=.1); corde(m("B5", 9), 220, 1.2); souffle(m("B6") + .1, .4, 900, .16); souffle(m("B6", 4) + .1, .4, 900, .16); coeur(m("B6", 9), 3, .24); grince(m("B6", 18), .7, .14)
a = m("B7"); claque(a, 1.1, .2, (500, 6000), .03); claque(a + .06, .7, .25, (200, 2600), .05); boum(a, .7); devant(a); [claque(a + .12 + .09 * i, .2, .06, (600, 3000), .012) for i in range(6)]; boum(m("B8", 9), .6)
# C
tinte(m("C1", 6), 1175); souffle(m("C3", 6), .3, 1000, .1); claque(m("C4", 2), .25, .06, (400, 2000), .012); souffle(m("C4", 5), .25, 1400, .14); claque(m("C4", 9), .35, .05, (900, 5000), .01); tambour(m("C4", 11), 1)
voixbete(m("C6", 5) - .1, (320, 190, 120), .5, .2, "scie", (100, 900)); tinte(m("C6", 11), 988); corde(m("C7", 3), 233, 1.2); tambour(m("C8", 6), 2, .1); [claque(m("C8", 4) + .15 * i, .1, .1, (900, 4000), .03) for i in range(5)]; tambour(m("C9", 5), 3)
[souffle(m("C9", 9) + .4 * i, .25, 800, .14) for i in range(4)]; boum(m("C9", 12) + .2, .3); gronde(m("C10"), m("C10", 8), .5); [voixbete(m("C10", 15) + .13 * i, (900, 1300), .07, .06, "sinus", (500, 3000), .6 * (-1) ** i) for i in range(10)]; [voixbete(m("C11") + .2 * i, (900, 1300), .07, .05, "sinus", (500, 3000), .6 * (-1) ** i) for i in range(10)]; pas(m("C12", 9), 7, .33)
# D
claque(m("D1") - .1, .3, .12, (120, 900), .04); pas(m("D1"), 4, .4, .1); corde(m("D1", 13), 311, 1.2); boum(m("D2", 4), .35); [claque(m("D3", 3) + .22 * i, .2, .06, (200, 1400), .015) for i in range(3)]; cloche_(m("D3", 3), 784, .08, 1.2); moteur(m("D4") - .2, m("D4", 7), .14); boum(m("D4", 9), .4)
souffle(m("D6"), .3, 1100, .14); souffle(m("D6", 5), .8, 500, .14); tambour(m("D7", 9), 2)
# E : la bataille, sans gravité
pas(m("E1"), 4, .3, .07); [claque(m("E1", 4) + .2 * i, .18, .05, (1200, 5000), .01) for i in range(2)]; coeur(m("E1", 6), 3); tambour(m("E2", 5), 6, .22); gronde(m("E3"), m("E4"), .9); course(m("E3"), m("E4") + .3, .1, 16); souffle(m("E4") + .2, .3, 900, .14); souffle(m("E4") + 1, .3, 900, .14); rafale(m("E6") + .05, m("E6", 5), .4); gronde(m("E6"), m("E7"), .7); course(m("E6", 6), m("E7"), .06, 12); souffle(m("E7"), 1.6, 380, .2); corde(m("E7", 8), 262, 1.4); tinte(m("E8") + .1, 740); tambour(m("E9"), 4, .2); oh(m("E9", 1), .1)
# F
papier(m("F1", 3), .2); corde(m("F1", 9), 294); voixbete(m("F1", 16), (230, 260, 220, 250), 1.3, .07, "scie", (200, 2400)); gronde(m("F2"), m("F3"), .7); oh(m("F2", 3), .12); coeur(m("F3"), 2); monte(m("F3", 2), 1.0); boum(m("F3", 2), .3); rafale(m("F4") + .05, m("F4", 3), .35); a = m("F4", 4); [claque(a + .16 * i, .5 - .1 * i, .06, (700, 4500), .012) for i in range(3)]; rate(a + .5, .16); souffle(m("F5"), 1.0, 2600, .08)
[claque(m("F6") + .24 * i, .3, .1, (900, 5200), .03, .4 * (-1) ** i) for i in range(6)]; gronde(m("F6", 6), m("F7"), .5); tambour(m("F7", 9), 3)
# G
etincelles(m("G1", 3)); [souffle(m("G1", 9) + .3 * i, .25, 1200, .12) for i in range(5)]; claque(m("G1", 16), .3, .1, (200, 1600), .03); moteur(m("G2"), m("G3"), .1); gronde(m("G3"), m("G4"), .8); course(m("G3"), m("G4"), .11, 16); souffle(m("G3", 12), .6, 700, .2); moteur(m("G3", 10), m("G4"), .1, 70)
moteur(m("G4") - .1, m("H1") - .2, .17, 60); gronde(m("G4"), m("H1") - .2, .6); [[boum(a, .35, .4, (90, 50)), claque(a, .3, .12, (150, 1500), .03, .4 * (-1) ** i)] for i, a in enumerate(np.arange(m("G4"), m("G7"), .84))]; voixbete(m("G5", 3) + .5, (190, 130, 170, 90), .8, .2, "scie", (100, 900)); corde(m("G6", 12), 330, 1.2); monte(m("G7") + .9, 1.1, (200, 2400), .28); souffle(m("G7") + .9, .6, 1200, .3)
# H
coeur(m("H2"), 2, .18); [claque(m("H2", 9) + .33 * i, .09, .05, (900, 3600), .01) for i in range(5)]; pas(m("H2", 18), 4, .4, .08); tambour(m("H2", 21), 6, .2); corde(m("H3"), 440); tinte(m("H5", 2), 1318.5, .1); boum(m("H6", 3), .4); pas(m("H7"), 4, .5, .1); souffle(m("H7", 6), .5, 900, .14); moteur(m("H7", 8), m("H7", 14), .1, 60); voixbete(m("H7", 17), (320, 190, 120), .5, .2, "scie", (100, 900)); tambour(m("H9") + .1, 6, .3); cordes(m("H9", 4), g=.16)
# I, J
moteur(m("I1"), m("I1", 8), .12); [claque(m("I1", 8) + .15 * i, .3, .07, (300, 2400), .02) for i in range(6)]; moteur(m("I2"), m("I2", 10), .12); gong(m("I2", 18), 196, .1); gronde(m("I3"), m("I3", 5), .5); moteur(m("I3", 6), m("I4"), .12); course(m("I4"), m("I4", 9), .09, 14); gronde(m("I4"), m("I4", 14), .6); tambour(m("I4", 15), 3); [claque(m("I6") + .28 * i, .35, .09, (300, 2600), .02) for i in range(4)]; tinte(m("I7", 5), 1175); tambour(m("I7", 18), 3)
pas(m("J1", 2), 6, .5, .1); cordes(m("J1", 12), g=.1); corde(m("J2"), 440); tinte(m("J3", 6), 1318.5); [claque(m("J4", 3) + .35 * i, .1, .05, (600, 2400), .01) for i in range(3)]; a = m("J5") + .1; eau(a, .3, .3, 200); claque(a, .5, .09, (120, 900), .03); devant(a); rate(m("J6") - .1, .14)
musiques([("energique", .2, 0), ("", m("A5"), 0), ("mysterieuse", m("A5") + .1, 8), ("legere", m("B1"), 0), ("inspirante", m("B4", 2), 8), ("mysterieuse", m("B5"), 8), ("", m("B6", 15), 0), ("tension", m("B8"), 0), ("legere", m("C1"), 16), ("mysterieuse", m("C6"), 24), ("legere", m("C7"), 40), ("tension", m("D1"), 16), ("energique", m("D4"), 8), ("mysterieuse", m("D7"), 32), ("tension", m("E1"), 24), ("energique", m("E3"), 16), ("mysterieuse", m("E7"), 0), ("legere", m("F1"), 8), ("tension", m("F2"), 8), ("legere", m("F4", 4), 32), ("mysterieuse", m("F7"), 16), ("legere", m("G1"), 24), ("energique", m("G3"), 24), ("mysterieuse", m("H1"), 24), ("", m("H7", 14), 0), ("inspirante", m("H9"), 0), ("legere", m("I1"), 0), ("triste", m("I2", 11), 0), ("inspirante", m("I3"), 16), ("legere", m("I5"), 24), ("triste", m("J1"), 20), ("", m("J4", 3), 0), ("legere", m("J6"), 0)])
mixe()

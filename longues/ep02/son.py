"""Bande son de l'épisode 2 : voix, bruitages et ambiances calculés (aucun échantillon), musiques de la maison. python ep02/son.py  -> ep02/sorties/mixe.wav
Sans sorties/voix.wav, le mixage se fait quand même (maquette muette de voix)."""
import json, os, subprocess, sys
import numpy as np
from scipy.ndimage import uniform_filter1d
sys.path.insert(0, "outils")
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, lisse, osc, partiels, salle, temps
import sons_combat as C, sons_prenom as P
MI = json.load(open("ep02/minutage.json")); D = MI["duree"]; N = int(D * SR); PH = {p["id"]: p for p in MI["phrases"]}
m = lambda i, k=0: PH[i]["mots"][min(k, len(PH[i]["mots"]) - 1)][1]
fin = lambda i: PH[i]["t1"]
t = np.arange(N) / SR; R = np.random.default_rng(5); FX, AMB, MU = (np.zeros((N, 2)) for _ in range(3))
def met(x, a, g=1.0, pan=0.0): ajoute(FX[:, 0], x, a, g * np.cos((pan + 1) * np.pi / 4) * 1.41); ajoute(FX[:, 1], x, a, g * np.sin((pan + 1) * np.pi / 4) * 1.41)
def courbe(*pts): X, Y = zip(*sorted(pts)); return np.interp(t, X, Y)
def zone(a, b, fi=.6, fo=.6): return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)
def lit(args): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", *args, "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float)
def souffle(a, d=.45, f=900, g=.16, pan=0): met(P.tissu(int(a * 97) % 900 + 1, d, f), a - d / 2, g, pan)
def monte(d, f0, f1, g=91): u = temps(d); return balaye(d, g, lambda z: f0 * (f1 / f0) ** (z / d), .5) * (u / d) ** 1.6 * np.minimum(1, (d - u) / .05)
def boum(d=1.6, f=(92, 33)): return C.basse(d, f[0], f[1], .06, .38, 1.8)
def corde(f=420, d=.9): return partiels(f, d, [(1, 1, 1), (2.01, .6, .7), (3.03, .4, .45), (4.1, .2, .3), (6.2, .12, .2)], .16) * att(temps(d), .0008)
def oh(d=1.0, g=9, f=300):
    """La foule qui retient son souffle."""
    u = temps(d); x = sum(filtre(osc(d, lambda z, k=k: f * (.8 + .06 * k) * (1 - .1 * z / d), "scie") + .3 * blanc(len(u), g + k), 350, 1300) for k in range(9)); return salle(x / np.abs(x).max() * cloche(u, d), .4, 1.6, 2400, .8)
def tambour(f=88, g=1): x = C.basse(.5, f * 1.5, f, .03, .12, 1.8); return x
def flute(f, d): u = temps(d); return (osc(d, lambda z: f * (1 + .006 * np.sin(TAU * 5.5 * z))) + .22 * osc(d, lambda z: 2 * f) + .05 * filtre(blanc(len(u), int(f)), f, 3 * f)) * att(u, .03) * np.clip((d - u) / .06, 0, 1)

# — le tambour : les coups tombent quand l'image frappe (2 par seconde, calés sur le « Boum » de E6) —
T0 = m("E6")
def coups(a, b, g, pan=0):
    for n in range(int(np.ceil((a - T0) * 2)), int(np.floor((b - T0) * 2)) + 1): met(tambour(84 if n % 2 == 0 else 104), T0 + n / 2, g * (1 if n % 2 == 0 else .7), pan)
def danse(a, b, g=1.0):
    """L'air de la danse : flûte et corde, sur les mêmes temps que le tambour."""
    F = (587.3, 0, 698.5, 659.3, 587.3, 0, 523.3, 587.3, 440, 0, 523.3, 587.3, 659.3, 587.3, 523.3, 440, 587.3, 0, 698.5, 784, 880, 784, 698.5, 659.3, 587.3, 659.3, 523.3, 440, 587.3, 0, 587.3, 0)
    for n in range(int(np.ceil((a - T0) * 4)), int(np.floor((b - T0) * 4))):
        x, f = T0 + n / 4, F[n % 32]; v = g * min(1, (x - a) / .8 + .3) * min(1, (b - x) / .5)
        if f: y = flute(f, .30); ajoute(MU[:, 0], y, x, .085 * v); ajoute(MU[:, 1], y, x, .055 * v)
        if n % 4 == 2: y = corde((293.7, 349.2, 261.6, 293.7)[(n // 8) % 4], .5); ajoute(MU[:, 0], y, x, .05 * v); ajoute(MU[:, 1], y, x, .085 * v)
def pas_foule(a, b, g):
    for n in range(int(np.ceil((a - T0) * 2)), int(np.floor((b - T0) * 2)) + 1): [met(C.claque(int(abs(n)) * 7 + j, .05, 250, 1500, .012), T0 + n / 2 + .018 * j, g, .5 * (j - 1)) for j in range(3)]
def cigogne(a, n=9, g=.07, pan=.3): [met(C.claque(700 + i, .03, 1500, 5000, .006), a + .075 * i, g, pan) for i in range(n)]

# — ambiances : la ville, la foule, la nuit, l'eau —
q = np.arange(0, D + 1, .11); jour = np.maximum.reduce([zone(0, m("B1") - .3, .1, .5) * .9, zone(m("C1"), m("D1")) * 1.0, zone(m("D9"), m("E4") - .1, .5, .05) * 1.0, zone(m("E7"), m("F10"), .4, 1.0) * 1.3, zone(m("F10"), m("G8", 2), 1, .8) * .8, zone(m("H1"), m("H2", 10)) * .7, zone(m("H3"), m("H5")) * .6, zone(m("I1"), m("I6")) * .5, zone(m("K1") - .3, D - 8) * .7])
eau = np.maximum(zone(m("G8", 2), m("H1") - .2), zone(m("J2"), m("K1") - .3)); nuit = zone(m("G8"), m("H1") - .2, 1.0, .5); vent = np.maximum(zone(m("I6"), m("I7")), zone(m("J2"), m("K1") - .3))
for c in (0, 1):
    AMB[:, c] += filtre(blanc(N, 41 + c), 280, 1250) * np.interp(t, q, .35 + .65 * np.random.default_rng(31 + c).random(len(q))) * jour * .040
    AMB[:, c] += filtre(blanc(N, 11 + c), 70, 480) * (.6 + .4 * np.sin(TAU * t / 5.3 + c)) * vent * .05 + filtre(blanc(N, 61 + c), 400, 2400) * (.5 + .5 * np.sin(TAU * t / 2.7 + 2 * c)) ** 2 * eau * .018
    AMB[:, c] += filtre(blanc(N, 21 + c), 4200, 4700) * (np.sin(TAU * 17 * t) > 0) * (np.sin(TAU * t * (.62 + .1 * c)) > -.2) * nuit * .018

# — A. l'accroche —
# les maisons géantes retombent deux fois par seconde (même rythme que maisonDanse) ; le drone passe sous l'une d'elles vers 2,7 s
for i in range(8): a = .25 + .5 * i; met(boum(.9, (74, 30)), a - .02, 1.5 if i < 5 else .9, .3 * (-1) ** i); met(C.claque(500 + i, .3, 140, 1700, .07), a, .7 if i < 5 else .4, .3 * (-1) ** i)
souffle(2.75, .6, 700, .5)
met(boum(), 0, .50); souffle(1.0, 2.0, 420, .34); [souffle(1.6 + .34 * i, .26, 700 + 120 * i, .14, .8 * (-1) ** i) for i in range(4)]; met(monte(1.2, 300, 1900), m("A2") - 1.2, .16); met(boum(1.2, (80, 34)), m("A2", 3) - .02, .46)
coups(.4, m("A5") - .1, .30); pas_foule(m("A2"), m("A5"), .05)
for k in (0, 2, 4): met(boum(.7, (110, 45)), m("A3", k) - .05, .30)
[met(P.tinte(1568 * r, .8), m("A4", 6) + .11 * i, .07, .3 * (-1) ** i) for i, r in enumerate((1, 1.19, 1.5, 1.19, 1.78))]
met(oh(1.0, 31, 260), m("A5", 6), .10); souffle(m("A6") - .1, .8, 520, .30); met(monte(1.6, 200, 1400), fin("A7") - .9, .16); a = fin("A7") + .25; met(boum(1.8), a, .50); [met(corde(f, 1.4), a + .07 * i, .16, .4 * (-1) ** i) for i, f in enumerate((293.7, 349.2, 440, 523.3, 587.3))]; met(tambour(), a + .30, .4); met(tambour(110), a + .55, .3)
# — B. le grenier —
met(P.tissu(75, .6, 700), m("B1") + .2, .12); met(P.goutte(300), m("B1", 12), .10); met(corde(310, .6), m("B2", 15), .14)
for i in range(4): met(P.pas(30 + i, False), m("B3") - .5 + .16 * i, .22, .2)
souffle(m("B5") + .3, .6, 900, .32); [met(tambour(96), m("B5", 9) + z, .34) for z in (.05, .5)]
met(P.grince(.7), m("B6") - .3, .06); met(salle(C.claque(85, .14, 90, 900, .03), .4, 1.2, 900, .6), m("B6") - .1, .30); met(P.tinte(1046.5, 1.0), m("B8") + .1, .08); met(P.tinte(1318.5, 1.2), m("B8") + .2, .08); met(tambour(96), m("B8", 6), .30); met(oh(.8, 33, 240), m("B8", 9), .10)
# — C. la rue —
for i in range(12): met(P.pas(150 + i, False), m("C1") + .42 * i, .10, .2 * (-1) ** i)
cigogne(m("C1", 7), 12); [met(salle(partiels(196, 3.0, [(1, 1, 1), (2.0, .6, .8), (2.4, .5, .7), (3.0, .3, .5), (4.5, .2, .3)], 1.0), .6, 2.6, 2400, 1.4), m("C1", 12) + 1.4 * i, .13) for i in range(2)]
for i in range(24): met(P.pas(180 + i, False), m("C2", 3) + .25 * i, .09, .25 * (-1) ** i)
met(corde(233, .8), m("C3", 5), .14); met(C.racle(.4), m("C5") - .1, .10)
for i in range(16): met(P.pas(220 + i, False), m("C6") + .13 * i, .10, 1.4 * R.random() - .7)
[met(P.pas(250 + i, False), m("C7", 6) + 60 / 330 * i * 3.14, .24) for i in range(4)]; met(boum(1.0, (90, 38)), m("C7", 9), .34)
for k in (0, 2, 4): met(corde((392, 466.2, 587.3)[k // 2], .9), m("C9", k), .22, .3 * (k - 2) / 2); met(boum(.8, (100 - 8 * k, 40)), m("C9", k), .28)
# — D. la mairie —
for i in range(12): met(P.pas(270 + i, False), m("D1") + .2 * i, .11, .5 * np.sin(i))
met(salle(C.claque(86, .16, 90, 1200, .03), .6, 1.6, 1200, .8), m("D1", 6) - .1, .34); [met(corde(330 + 60 * (i % 2), .25), m("D2", 2) + .16 * i, .07, .4 * (-1) ** i) for i in range(5)]; met(P.tinte(1568, 1.0), m("D2", 6), .11)
met(boum(.9, (90, 40)), m("D3"), .34); met(corde(311, .8), m("D5") + .7, .10); met(boum(1.2, (76, 30)), m("D5", 3), .40); met(C.racle(.4), fin("D5") + .05, .20)
met(monte(1.0, 200, 1400), m("D7", 9) - 1.0, .14); met(boum(1.4, (70, 28)), fin("D7") - .35, .42); souffle(m("D8") + .1, .5, 700, .20); a = m("D9") + .1; met(P.tinte(1046.5, 1.0), a, .08); met(P.tinte(1318.5, 1.2), a + .1, .08)
# — E. l'estrade —
for i in range(8): met(C.claque(330 + i, .1, 200, 1500, .02), m("E1") + .24 * i, .14, .5 * (-1) ** i)
for i in range(9): met(C.claque(350 + i, .07, 500, 3200, .012), m("E1", 6) + .19 * i, .20, .6 * np.sin(i * 2))
[met(corde(f, .7), m("E1", 11) + .18 * i, .14, .4 * (-1) ** i) for i, f in enumerate((293.7, 440, 587.3, 440, 698.5, 587.3))]
for i in range(3): met(P.coeur(), m("E2") + .1 + 1.0 * i, .26)
for i in range(4): met(P.coeur(), m("E4") + .1 + 1.0 * i, .30)
met(monte(1.8, 160, 1300, 93), fin("E5") - .4, .16); a = m("E6"); met(tambour(80), a, 1.0); met(boum(2.4, (70, 26)), a, .85); met(salle(C.claque(90, .10, 200, 2400, .02), .6, 2.2, 2400, 1.2), a, .40); met(oh(1.4, 51, 330), a + .15, .16)
coups(m("E7"), m("F10") - .1, .42); pas_foule(m("E7"), m("F10"), .08)
for k in (0, 3, 6): met(boum(1.0, (96 - 5 * k, 36)), m("E8", k), .50)
met(P.tinte(1046.5, 1.0), m("E9") + .1, .08); met(P.tinte(1318.5, 1.2), m("E9") + .2, .08)
# — F. la foule —
met(monte(3.6, 160, 1100, 94), m("F1") + .6, .14); [met(boum(.8, (90, 40)), m("F1", k), .30) for k in (3, 6, 12)]; souffle(m("F2", 14), .5, 600, .22)
[met(P.pas(400 + i, False), m("F3") + .36 * i, .16, -.4 + .1 * i) for i in range(6)]; met(corde(233, .9), m("F4"), .16); met(C.racle(.5), m("F5"), .20); met(P.gerbe(61, .6, 220), m("F5") + 1.0, .16)
met(boum(1.0, (84, 34)), m("F8"), .40); [met(tambour(78), m("F9", k), .9) for k in (3, 4, 5)]; [met(boum(1.4, (78, 28)), m("F9", k), .62) for k in (3, 4, 5)]; met(P.tinte(1318.5, 1.4), m("F10", 6), .09)
# — G. la fuite —
coups(m("G1"), m("G6", 9) - .2, .16, -.3); pas_foule(m("F10"), m("G6", 9), .04)
[met(P.pas(430 + i, False), m("G2", 12) + .5 * i - ((m("G2", 12) - T0) * 2 % 1) / 2 + .5, .26) for i in range(3)]; met(corde(311, .8), m("G2", 9), .12); met(P.tinte(1568, 1.0), m("G3", 3), .09); met(boum(1.2, (80, 30)), m("G4"), .44)
[met(P.pas(440 + i), m("G6") + .3 + .26 * i, .20) for i in range(5)]; met(boum(1.6, (66, 26)), m("G6", 9), .40); met(oh(1.2, 81, 340), m("G6", 9) + .1, .16); met(monte(.8, 200, 1600, 95), m("G6", 15) - .7, .16); met(boum(1.2, (84, 32)), m("G7"), .5)
for i in range(int((m("G9") - m("G6", 15)) / .17)): met(P.pas(460 + i, False), m("G6", 15) + .17 * i, .20, .25 * (-1) ** i)
met(P.gerbe(77, .8, 200), m("G9") + .3, .16); souffle(m("G9", 7) + .3, .8, 700, .34); met(boum(1.6, (56, 24)), m("G9", 12) - .1, .34); [met(P.coeur(), m("G10") + .1 + 1.0 * i, .24) for i in range(3)]; [met(P.goutte(700 + 90 * i), m("G11") + .4 + 1.1 * i, .08, .4 * (-1) ** i) for i in range(3)]
# — H. la loi, la vérité —
for i in range(7): met(filtre(blanc(int(.22 * SR), 71 + i), 2200, 6000) * cloche(temps(.22), .22) * .3, m("H2", 10) + .22 * i, .16, .2)
met(C.claque(87, .12, 200, 1800, .02), m("H3") + .35, .44); met(boum(1.0, (84, 32)), m("H3"), .40); met(boum(1.0, (84, 32)), m("H3", 3), .40); [met(salle(partiels(392 * r, 2.4, [(1, 1, 1), (2.0, .6, .8), (2.4, .5, .7), (3.0, .3, .5)], .9), .5, 2.0, 3000, 1.2), m("H4", 4) + .5 * i, .10, .3) for i, r in enumerate((1, 1.26, 1.5, 1.26))]
[met(corde(f, .8), m("H4", 9) + .2 * i, .16, .4 * (-1) ** i) for i, f in enumerate((440, 587.3, 698.5, 880, 698.5, 587.3))]; met(monte(3.0, 110, 1300, 96), m("H6") - 3.35, .22)
a = m("H6"); met(boum(2.6, (58, 24)), a, .85); met(salle(partiels(220, 2.4, [(1, 1, 1), (1.5, .6, .9), (2.76, .3, .5)], .7), .6, 2.6, 1800, 1.4), a, .16); met(corde(440, .8), m("H7", 9), .14)
for i, k in enumerate((1, 3, 7)): met(C.claque(500 + k, .07, 600, 4200, .012), m("H8", k) + .1, .30); met(P.tinte((1046.5, 1174.7, 1318.5)[i], .9), m("H8", k) + .1, .10)
[met(tambour(84), m("H8", 18) + z, .55) for z in (0, .38, .76)]; met(monte(.8, 300, 2400, 97), m("H9") - .85, .18); met(tambour(80), m("H9"), .9); met(boum(2.6, (66, 26)), m("H9"), .75); [met(corde(f, 1.6), fin("H9") + .1 + .06 * i, .16, .4 * (-1) ** i) for i, f in enumerate((293.7, 370, 440, 587.3))]
# — I. l'explication —
[met(P.tinte(1568 * r, .8), m("I1", 3) + .11 * i, .06, .3 * (-1) ** i) for i, r in enumerate((1, 1.19, 1.5))]; coups(m("I1", 9), m("I2") - .3, .26); met(P.tissu(76, .4, 1500), m("I3") + .1, .16); met(P.goutte(300), m("I3", 8), .10); met(corde(233, .8), m("I3", 11), .12); met(boum(1.8, (60, 24)), m("I3", 18), .42); coups(m("I3", 24), m("I4") - .1, .18)
[met(boum(.6, (110, 50)), m("I4", 14) + .24 * i, .16, .8 * (i / 4 - 1)) for i in range(9)]; [met(P.pas(600 + i, False), m("I6") + .55 * i, .10, .4) for i in range(8)]; met(P.tinte(1318.5, 1.0), m("I6", 18), .10); [met(corde(f, 1.0), m("I6", 27) + .12 * i, .12) for i, f in enumerate((587.3, 698.5, 880))]
for i, k in enumerate((5, 7, 9, 11)): met(boum(.7, (90 + 10 * i, 40)), m("I7", k), .22); met(corde((293.7, 349.2, 440, 587.3)[i], .8), m("I7", k), .14)
# — J. le soir d'automne —
met(P.tissu(77, .6, 700), m("J1") + .3, .10); souffle(m("J2", 9) + .3, .7, 800, .28); met(tambour(88), m("J4"), .85); met(salle(tambour(88), .7, 2.6, 1600, 1.4), m("J4"), .40); met(corde(587.3, 1.4), m("J5", 4), .10); met(corde(880, 1.4), m("J5", 5), .10)
[met(P.pas(620 + i), m("J6") + .1 + .27 * i, .14, -.4) for i in range(5)]; met(monte(1.4, 150, 900, 98), m("J6", 9) - 1.3, .14); met(boum(1.6, (64, 26)), m("J6", 9), .46); [met(P.pas(640 + i, False), T0 + np.ceil((m("J6", 9) + .3 - T0) * 2) / 2 + .5 * i, .30, -.2) for i in range(4)]; met(C.racle(.5), fin("J7") + .1, .20)
coups(m("K1") - .3, fin("K1") + .6, .26)
# — l'écran de fin —
F = fin("K1") + .9; souffle(F + .4, .9, 600, .18)
for i, a in enumerate((1.9, 3.1, 4.3)): met(C.claque(600 + i, .06, 700, 4200, .010), F + a, .34, .5 * (i - 1)); [met(P.tinte((784, 988, 1175)[i] * r, .9), F + a + .05 + .07 * j, .09, .5 * (i - 1)) for j, r in enumerate((1, 1.5))]
met(C.claque(610, .07, 400, 2400, .015), F + 5.25, .18)

# — musiques de la maison —
MUS = {k: f"../video/public/musique/{k}.m4a" for k in ("mysterieuse", "legere", "inspirante", "tension", "energique")}; MUS["triste"] = "musique/marque-melancolique.mp3"
def pose(nom, a, b, fi=.4, fo=.6, g=1.0, debut=0):
    n = int((b - a) * SR); x = lit(["-stream_loop", "-1", "-ss", str(debut), "-i", MUS[nom], "-t", str(b - a), "-ac", "2"]).reshape(-1, 2)[:n]; assert len(x) > n * .9, nom; r = np.sqrt((x ** 2).mean()); u = np.arange(len(x)) / SR; i = int(a * SR); x = x[:N - i]; u = u[:len(x)]; MU[i:i + len(x)] += x * (.1 / r) * (np.clip(u / fi, 0, 1) * np.clip((b - a - u) / fo, 0, 1))[:, None] * g
danse(0.3, m("A5") - .1, 1.5); danse(m("E7"), m("F10") - .1, 1.5); danse(m("I1", 9), m("I2") - .2, 1.3); danse(m("K1") - .3, fin("K1") + .6, 1.5)
pose("mysterieuse", m("A5") - .1, m("B1") - .1, .3, 1.2); pose("legere", m("B1") + .2, m("C2") - .1, 1.0, .8, .9); pose("mysterieuse", m("C2") + .2, m("C6"), .8, .6, .9, 16); pose("legere", m("C6"), m("D1") - .1, .5, .5, .9, 8); pose("energique", m("D1"), m("D6") - .1, .3, .3, .5); pose("legere", m("D6"), m("D7", 9) - .4, .4, .2, .8, 24); pose("mysterieuse", m("D9"), m("E4") - .1, .8, .6, .9, 32)
pose("mysterieuse", m("F10"), m("G6", 9) - .1, 1.2, .3, .9, 8); pose("tension", m("G6", 14), m("G9", 11), .3, .8, 1.1, 16); pose("triste", m("G10"), m("H2", 9), 1.5, 1.0, .8); pose("energique", m("H3") - .1, m("H4") - .1, .3, .4, .5); pose("legere", m("H4"), m("H5") - .1, .3, .3, .9, 8); pose("tension", m("H5"), m("H6") - .75, .4, .1, .8)
pose("mysterieuse", m("H7"), m("H9") - .8, .8, .1, 1.0, 16); pose("inspirante", fin("H9") + .2, m("I1", 9), .5, .4, .9); pose("mysterieuse", m("I2"), m("I4", 22), .6, .5, .9, 40); pose("legere", m("I4", 22), m("I6") - .1, .3, .6, .9, 16); pose("inspirante", m("I6"), m("J1") - .1, .8, .8, .9, 24); pose("triste", m("J1") + .2, m("J4") - .5, 1.2, .1, .8, 30); pose("inspirante", m("J5", 4) - .1, m("J6", 9) - .7, .6, .12, .9, 8); pose("legere", fin("K1") + .7, D, .3, 2.5, 1.0)

# — mixage : la voix commande —
O = "ep02/sorties"; os.makedirs(O, exist_ok=True); fv = f"{O}/voix.wav"; V = lit(["-i", fv, "-ac", "1"]) if os.path.exists(fv) else np.zeros(0); muette = not len(V); V = np.pad(V, (0, max(0, N - len(V))))[:N]
mot = np.zeros(N)
for p in MI["phrases"]:
    for _, a, b in p["mots"]: mot[int(max(0, a - .03) * SR):int((b + .02) * SR)] = 1
act = mot > .5; e = uniform_filter1d(uniform_filter1d(mot, int(.12 * SR)), int(.12 * SR)); rms = lambda x, q=slice(None): 20 * np.log10(np.sqrt(np.mean(x[q] ** 2)) + 1e-9)
for i, k in (("E6", 0), ("F9", 3), ("F9", 4), ("F9", 5), ("J4", 0)): e *= 1 - np.interp(t, [m(i, k) - .1, m(i, k) - .02, m(i, k) + .45, m(i, k) + .7], [0, 1, 1, 0])  # ici le coup de tambour passe devant la voix
if not muette: V *= 10 ** ((-17 - rms(V, act)) / 20)
MX = MU * (1.6 - .6 * e)[:, None]; BR = (AMB * 1.4 + FX) * (1 - .5 * e)[:, None]; ou = act & (np.abs(MU).sum(1) > 1e-5)
MX *= 10 ** ((-28.0 - rms(MX.mean(1), ou)) / 20); BR *= 10 ** ((-27.0 - rms(BR.mean(1), act)) / 20)
# deux effets recouverts ne doivent jamais couvrir un mot : plafond doux des bruits sous la voix
h = int(.05 * SR); en = np.sqrt(np.maximum(uniform_filter1d((BR ** 2).mean(1), h), 0)); BR *= np.minimum(1, (10 ** ((-24 + 14 * (1 - e)) / 20)) / (en + 1e-9))[:, None]
np.save(f"{O}/pistes.npy", np.stack([MX.mean(1), BR.mean(1), V]).astype("f4")[:, ::4]); y = MX + BR + V[:, None]; y *= np.clip((D - t) / 1.2, 0, 1)[:, None]; y = P.limite(y * 10 ** ((-14.5 - P.sonie(y)) / 20), .66); ecrit(f"{O}/mixe.wav", y, None)
print("sonie %.1f LUFS, crête %.1f dBFS%s" % (P.sonie(y), 20 * np.log10(np.abs(y).max()), " (sans voix)" if muette else ""), "| voix au-dessus de la musique %.1f dB, des bruits %.1f dB" % (-17 - rms(MX.mean(1), ou), -17 - rms(BR.mean(1), act)))

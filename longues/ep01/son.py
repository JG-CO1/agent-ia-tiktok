"""Bande son de l'épisode 1 : voix, bruitages et ambiances calculés (aucun échantillon), musiques de la maison. python ep01/son.py  -> ep01/sorties/mixe.wav
Sans sorties/voix.wav, le mixage se fait quand même (maquette muette de voix)."""
import json, os, subprocess, sys
import numpy as np
from scipy.ndimage import uniform_filter1d
sys.path.insert(0, "outils")
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, lisse, osc, partiels, salle, temps
import sons_combat as C, sons_prenom as P
MI = json.load(open("ep01/minutage.json")); D = MI["duree"]; N = int(D * SR); PH = {p["id"]: p for p in MI["phrases"]}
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
def miaou(d=.62, f=(520, 820, 470), g=3):
    """Un miaulement de synthèse : une source en dents de scie, une bouche qui s'ouvre puis se ferme."""
    u = temps(d); x = osc(d, lambda z: np.interp(z / d, [0, .28, 1], f) * (1 + .012 * np.sin(TAU * 7 * z)), "scie") + .05 * blanc(len(u), g); k = np.interp(u / d, [0, .35, .7, 1], [0, 1, .8, 0])
    y = filtre(x, 500, 1100) * (1 - .5 * k) + filtre(x, 1300, 2600) * k * 1.3 + filtre(x, 2900, 4200) * .35 * k; y *= att(u, .04) * np.clip((d - u) / .16, 0, 1); return salle(y / np.abs(y).max(), .18, 1.0, 3000, .4)
def ronron(d, g=7): u = temps(d); x = filtre(blanc(len(u), g), 60, 420) * (np.maximum(0, np.sin(TAU * 25 * u)) ** 2) * (.55 + .45 * np.sin(TAU * .42 * u) ** 2); return x / np.abs(x).max() * np.clip(u / .4, 0, 1) * np.clip((d - u) / .5, 0, 1)
def siffle(d=1.1, g=5): u = temps(d); return balaye(d, g, lambda z: 5200 + 900 * np.sin(z * 9), .5) * np.clip(u / .1, 0, 1) * np.clip((d - u) / .3, 0, 1)
def oh(d=1.0, g=9, f=300):
    """La foule qui retient son souffle."""
    u = temps(d); x = sum(filtre(osc(d, lambda z, k=k: f * (.8 + .06 * k) * (1 - .1 * z / d), "scie") + .3 * blanc(len(u), g + k), 350, 1300) for k in range(9)); return salle(x / np.abs(x).max() * cloche(u, d), .4, 1.6, 2400, .8)
def tambour(f=88, g=1): x = C.basse(.5, f * 1.5, f, .03, .12, 1.8); return x
def patte(g): return C.claque(g, .05, 500, 2600, .010)
def flute(f, d): u = temps(d); return (osc(d, lambda z: f * (1 + .006 * np.sin(TAU * 5.5 * z))) + .22 * osc(d, lambda z: 2 * f) + .05 * filtre(blanc(len(u), int(f)), f, 3 * f)) * att(u, .03) * np.clip((d - u) / .06, 0, 1)

# — ambiances : la ville, l'oued, la nuit, le feu —
q = np.arange(0, D + 1, .11); jour = np.maximum.reduce([zone(m("A6"), m("B1")) * .5, zone(m("B1"), m("C1")) * .35, zone(m("C1", 0), m("D4") + .02, .6, .03), zone(m("D8"), m("E1"), 2.5), zone(m("E1"), m("F1"), .6, 1.2) * 1.5, zone(m("I6"), m("J1")) * .5]); feu = zone(m("G2"), m("H1") - .7, 1.0, .5) * courbe((0, .3), (m("G3"), .6), (m("G12"), 1.0), (m("G16"), 1.6), (D, 1.6)); nuit = np.maximum(zone(m("F1"), m("F4", 8), .8, .4), zone(m("B2"), m("B3")) * .3)
silo = zone(m("F4", 8), m("G2") - .1, .5, .3); triste = zone(m("H1") - .3, m("H10"), 1.0, .3); soir = zone(m("J1"), D - 10, 1.0, 1.5)
for c in (0, 1):
    AMB[:, c] += filtre(blanc(N, 41 + c), 280, 1250) * np.interp(t, q, .35 + .65 * np.random.default_rng(31 + c).random(len(q))) * jour * .040
    AMB[:, c] += filtre(blanc(N, 11 + c), 70, 480) * (.6 + .4 * np.sin(TAU * t / 5.3 + c)) * (feu * .10 + silo * .010 + triste * .045 + soir * .02) + filtre(blanc(N, 61 + c), 900, 5200) * np.interp(t, q, np.random.default_rng(71 + c).random(len(q)) ** 3) * feu * .040
    g = filtre(blanc(N, 21 + c), 4200, 4700) * (np.sin(TAU * 17 * t) > 0) * (np.sin(TAU * t * (.62 + .1 * c)) > -.2); AMB[:, c] += g * nuit * .020
a = m("G2")
while a < m("H1") - 1: met(C.claque(int(a * 100), .04, 900, 6500, .007), a, .05 + .10 * R.random() ** 2, 1.6 * R.random() - .8); a += .05 + .22 * R.random()

# — A. l'accroche —
DEC, SOL = 1.55, 2.95  # mêmes instants que dans plans.ts : le sourcil se décroche, puis touche le sol
[met(C.claque(300 + i, .16, 900, 5200, .05), .5 + .17 * i, .26 + .04 * i, .3) for i in range(6)]; met(C.claque(310, .2, 500, 6000, .03), DEC, .75); met(balaye(1.35, 92, lambda z: 1500 * (.16 ** (z / 1.35)), .5) * temps(1.35) / 1.35, DEC + .04, .5)
met(boum(1.8, (70, 26)), SOL - .02, 2.4); met(C.claque(311, .5, 120, 1800, .12), SOL, 1.5); met(oh(1.0, 12, 380), SOL + .05, .45)
met(boum(), 0, .50); souffle(1.0, 2.0, 420, .34); [souffle(1.6 + .34 * i, .26, 700 + 120 * i, .14, .8 * (-1) ** i) for i in range(4)]; met(monte(1.2, 300, 1900), m("A2") - 1.3, .16); met(boum(1.2, (80, 34)), m("A2") - .02, .42)
for k in (0, 2, 4): met(C.claque(80 + k, .1, 300, 2200, .02), m("A3", k) - .06, .30); met(boum(.7, (110, 45)), m("A3", k) - .05, .30)
met(P.tinte(1568, 1.2), m("A3", 7), .10); souffle(m("A6") - .1, .8, 520, .30); met(monte(1.6, 200, 1400), fin("A7") - .9, .16); a = fin("A7") + .25; met(boum(1.8), a, .50); [met(corde(f, 1.4), a + .07 * i, .16, .4 * (-1) ** i) for i, f in enumerate((293.7, 311.1, 370, 440, 587.3))]; met(tambour(), a + .30, .4); met(tambour(110), a + .45, .3)
# — B. le toit, le repas —
souffle(m("B1") - .15, .5, 700, .18); met(P.tissu(75, .3, 1300), m("B1", 4), .10); met(P.gerbe(61, 1.2, 180), m("B3", 9) + .1, .20, .3); met(boum(1.6, (70, 30)), m("B3", 13), .26)
for i in range(6): met(patte(100 + i), m("B5") + .14 * i, .16, .2)
for i in range(5): met(C.claque(130 + i, .06, 1200, 5200, .012), m("B9") + .26 * i, .07, -.2)
met(ronron(3.0), m("B9", 4), .16, .3); a = m("B10") + .1; met(P.tinte(1046.5, 1.0), a, .08); met(P.tinte(1318.5, 1.2), a + .10, .08); met(oh(.9, 31, 240), m("B10", 4), .10)
# — C. la rue —
for i in range(10): met(patte(140 + i), m("C2") + .30 * i, .07, .3 * (-1) ** i)
a = m("C3", 10); met(C.racle(.4), a, .20); [met(corde(700 + 90 * i, .4), a + .1 + .11 * i, .06, .5 * (-1) ** i) for i in range(6)]; met(balaye(1.3, 33, lambda z: 500 + 300 * z, .5) * cloche(temps(1.3), 1.3), m("C3", 14), .12)
met(corde(310, .6), m("C4", 2), .16); souffle(m("C4", 8) + .2, .4, 1500, .20); met(P.mousse(.5, 55), m("C6", 4), .10); met(P.tinte(1760, .8), m("C6", 6), .07)
for k, f in ((0, 392), (2, 466.2), (4, 587.3)): met(corde(f, .9), m("C9", k), .22, .3 * (k - 2) / 2)
met(boum(1.2, (76, 32)), m("C9", 4), .28)
# — D. la sandale —
for i in range(8): met(P.pas(150 + i, False), m("D2") + .55 * i, .16, -.1)
met(monte(1.9, 160, 1500, 93), m("D3") - .1, .24); met(boum(1.3, (74, 28)), m("D4") - .02, .55); met(oh(1.2), m("D4") + .02, .24)
for i in range(3): met(corde(988, .3), m("D4", 3) + .30 * i, .05 * (.8 ** i), .5)
for i in range(3): met(P.coeur(), m("D5") + .2 + 1.35 * i, .30)
met(P.goutte(1500), m("D7") + 1.0, .10, .2); met(C.claque(84, .06, 900, 4200, .01), m("D8", 1), .12); met(boum(1.4, (70, 28)), m("D9", 15), .42); a = m("D10") + .1; met(P.tinte(1046.5, 1.0), a, .08); met(P.tinte(1318.5, 1.2), a + .1, .08)
for i in range(9): met(C.claque(200 + i, .05, 2500, 7500, .012), m("D11", 5) + .17 * i, .045, -.3)
# — E. la fête : tambour, flûte, mains —
a, b, k, s = m("E1") - .2, m("E4") - .1, 0, 60 / 112 / 2
while a + k * s < b:
    x = a + k * s; g = .55 + .45 * min(1, (x - a) / 3)
    if k % 8 in (0, 3, 6): met(tambour(84), x, .30 * g)
    if k % 8 in (2, 4, 7): met(tambour(150), x, .12 * g, .3)
    if x > m("E2", 9) and k % 4 == 2: [met(C.claque(260 + j + k, .05, 900, 4200, .010), x + .012 * j, .07 * g, .4 * (j - 1)) for j in range(3)]
    if x > m("E2") - .3 and k % 2 == 0: met(salle(flute((587.3, 622.3, 740, 784, 880, 784, 740, 622.3)[(k // 2 * 3) % 8], s * 1.8), .3, 1.2, 3000, .4), x, .060 * g, -.4)
    k += 1
met(oh(2.2, 51, 360), m("E3"), .14); met(boum(1.8, (64, 26)), m("E4"), .36); met(miaou(.9, (300, 380, 240), 8), m("E5", 6) - .1, .05)
# — F. le grenier —
met(P.grince(1.3), m("F4"), .05); met(P.grince(1.1), m("F4", 9), .05); met(salle(C.claque(85, .14, 90, 900, .03), .8, 1.8, 900, 1.0), m("F4", 9) + 1.6, .50); met(salle(P.goutte(1150), .9, 2.2, 3000, 1.6), m("F6", 4), .34, .4)
for i in range(9): met(salle(P.goutte(2300 + 200 * i, .06), .5, 1.2, 4000, .6), m("F6", 6) + .10 * i, .05, -.4)
met(salle(balaye(1.5, 47, lambda z: 2600 + 500 * np.sin(z * 11), .7) * cloche(temps(1.5), 1.5), .4, 1.4, 4000, .6), m("F6", 10), .13, -.2); met(boum(1.9, (72, 28)), m("F7"), .50); met(siffle(1.3), m("F7") + .25, .10); met(siffle(1.8, 6), m("F8", 3), .13)
a = m("F9")
while a < m("F10", 8) - .3: met(P.coeur(), a, .22); a += 1.05
souffle(m("F10", 1), .35, 800, .16, -.6); souffle(m("F10", 5), .35, 800, .16, .6); met(monte(.7, 300, 2600, 77), m("F10", 8) - .55, .20); met(siffle(.5, 9), m("F10", 8), .24); souffle(m("F11") - .1, .4, 1300, .40, .5); met(C.claque(86, .1, 300, 2600, .02), m("F11") - .02, .34)
for k in (2, 4, 6): met(C.claque(90 + k, .08, 700, 5200, .012), m("F12", k), .42, .3); met(boum(.5, (140, 60)), m("F12", k), .34)
met(balaye(1.4, 48, lambda z: 2400 - 900 * z, .7) * cloche(temps(1.4), 1.4), m("F13", 1), .12, -.4); [met(P.tinte(1046.5 * 2 ** (n / 12), 1.2), m("F13", 9) + .10 * i, .05, .4 * (-1) ** i) for i, n in enumerate((0, 4, 7, 12))]
# — G. le feu —
met(boum(2.0, (66, 26)), m("G2"), .50); met(C.casse(1.6, 63), m("G3", 3), .18)
for i in range(26): met(P.pas(300 + i, False), m("G4") + .17 * i, .10, 1.6 * R.random() - .8)
for i in range(6): met(C.claque(330 + i, .1, 200, 1500, .02), m("G7") + .3 + .16 * i, .20, .3 * (i - 3)); met(P.gerbe(340 + i, .5, 250), m("G4", 9) + .2 * i, .08, .5 * (-1) ** i)
met(boum(1.8, (70, 28)), m("G6"), .46); met(monte(1.6, 140, 900, 94), m("G8") - .7, .16); met(boum(1.4, (74, 30)), m("G8", 4), .44); met(boum(1.4, (74, 30)), m("G10", 8), .36)
met(salle(miaou(.42, (900, 1150, 850), 12), .5, 1.6, 3400, .8), m("G12", 8) - .1, .16, .3); met(salle(miaou(.38, (940, 1220, 900), 13), .5, 1.6, 3400, .8), m("G12", 10) + .2, .10, .3)
a = m("G13")
while a < m("G15"): met(patte(int(a * 50)), a, .26); a += .115
for i, k in ((0, 0), (1, 5), (2, 10)): souffle(m("G14", k) + .3, .40, 900 + 300 * i, .30, (-.6, .6, 0)[i])
b = m("H1") - 1.1; met(monte(max(1.2, b - m("G16")), 120, 1800, 95), m("G16"), .34); met(C.casse(2.0, 64), b - .5, .40); met(boum(2.4, (60, 24)), b, .70)
# — H. le matin, la vérité —
for k in (10, 14): met(filtre(blanc(int(.5 * SR), 71 + k), 2200, 6000) * cloche(temps(.5), .5) * .3, m("H3", k) - .1, .16, .2)
a = m("H9") - .02; met(boum(2.6, (58, 24)), a, .85); met(salle(partiels(220, 2.4, [(1, 1, 1), (1.5, .6, .9), (2.76, .3, .5)], .7), .6, 2.6, 1800, 1.4), a, .16); met(monte(.6, 300, 1500, 96), m("H11") - .5, .14)
for k in (3, 9, 17): met(C.claque(400 + k, .07, 600, 4200, .012), m("H11", k), .30); met(P.tinte((1046.5, 1174.7, 1318.5)[(k > 3) + (k > 9)], .9), m("H11", k), .10)
for i, k in enumerate((0, 2, 4)): met(boum(.9, (90 + 14 * i, 40)), m("H12", k) - .02, .34); met(corde((293.7, 370, 440)[i], .9), m("H12", k), .20)
a = m("H13"); met(monte(.7, 300, 2400, 97), a - .7, .20); met(boum(2.4, (66, 27)), fin("H13") - .35, .62); met(miaou(.75), fin("H13") + .25, .26)
# — I. et J. —
met(siffle(.7, 15), m("I1", 8), .08, -.3); souffle(m("I2") + 1.6, 2.2, 480, .34); met(boum(2.0, (62, 26)), m("I3"), .52); met(oh(1.8, 81, 340), m("I3") + .1, .20)
for i in range(9): met(C.claque(500 + i, .05, 2500, 7500, .012), m("I6", 9) + .17 * i, .05, -.3)
met(P.gerbe(77, 2.0, 160), m("I7"), .14); met(C.claque(87, .08, 500, 2600, .015), m("J1", 13), .26, -.2); met(salle(miaou(.4, (930, 1200, 880), 14), .3, 1.2, 3400, .5), m("J2", 13), .14); [met(miaou(.36, (960 + 40 * i, 1240, 900), 20 + i), m("J3", 1) + .5 + .55 * i, .16, .2) for i in range(2)]
for i in range(16): met(P.pas(420 + i, False), m("J5") + .12 * i, .12, 1.2 * R.random() - .6)
met(ronron(5.0, 17), m("J5", 5), .13); met(P.tinte(1568, .8), m("J7") + .5, .08); met(miaou(.55, (560, 760, 640), 22), fin("J7") + .12, .22)
# — l'écran de fin : la patte appuie trois fois —
F = fin("K1") + .9; souffle(F + .4, .9, 600, .18)
for i, a in enumerate((1.9, 3.1, 4.3)): met(C.claque(600 + i, .06, 700, 4200, .010), F + a, .34, .5 * (i - 1)); [met(P.tinte((784, 988, 1175)[i] * r, .9), F + a + .05 + .07 * j, .09, .5 * (i - 1)) for j, r in enumerate((1, 1.5))]
met(C.claque(610, .07, 400, 2400, .015), F + 5.25, .18)

# — musiques de la maison —
MUS = {k: f"../video/public/musique/{k}.m4a" for k in ("mysterieuse", "legere", "inspirante", "tension", "energique")}; MUS["triste"] = "musique/marque-melancolique.mp3"
def pose(nom, a, b, fi=.4, fo=.6, g=1.0, debut=0):
    n = int((b - a) * SR); x = lit(["-stream_loop", "-1", "-ss", str(debut), "-i", MUS[nom], "-t", str(b - a), "-ac", "2"]).reshape(-1, 2)[:n]; assert len(x) > n * .9, nom; r = np.sqrt((x ** 2).mean()); u = np.arange(len(x)) / SR; i = int(a * SR); x = x[:N - i]; u = u[:len(x)]; MU[i:i + len(x)] += x * (.1 / r) * (np.clip(u / fi, 0, 1) * np.clip((b - a - u) / fo, 0, 1))[:, None] * g
pose("mysterieuse", 0, m("B1") - .1, .05, 1.2); pose("legere", m("B1") - .3, m("C8") - .1, .8, .8, .9); pose("mysterieuse", m("C8") - .2, m("D3") + .2, .6, .5, .9, 16); pose("tension", m("D6"), m("D8"), .4, .15, .7); pose("legere", m("D8") + .4, m("E1"), 1.0, 1.0, .8, 8); pose("energique", m("E1"), m("E4") + .2, 1.2, 1.0, .5)
pose("mysterieuse", m("E4"), m("F7") - .15, 1.0, .1, .9, 32); pose("tension", m("F7") + .3, m("F13") + .4, .5, 1.0, 1.0); pose("inspirante", m("F13", 8), m("G1") - .1, .8, .8, .7); pose("tension", m("G2") + .2, m("H1") - 1.1, 1.2, .05, 1.1, 16)
pose("triste", m("H1", 4), m("H9") - .75, 1.8, .10, .9); pose("mysterieuse", m("H10"), m("H13") - .6, .8, .1, 1.0, 16); pose("inspirante", m("I1") - .1, m("I4"), .5, 1.2, .9); pose("triste", m("I4"), m("I6") - .2, 1.0, 1.0, .8, 30); pose("inspirante", m("I6"), m("J1") - .1, .8, .8, .7, 24); pose("mysterieuse", m("J1"), m("J2") - .1, .4, .3, .7); pose("inspirante", m("J2") + .2, m("J7") - .7, 1.2, .12, 1.0, 8); pose("legere", fin("J7") + .3, D, .3, 2.5, 1.0)

# — mixage : la voix commande —
O = "ep01/sorties"; os.makedirs(O, exist_ok=True); fv = f"{O}/voix.wav"; V = lit(["-i", fv, "-ac", "1"]) if os.path.exists(fv) else np.zeros(0); muette = not len(V); V = np.pad(V, (0, max(0, N - len(V))))[:N]
mot = np.zeros(N)
for p in MI["phrases"]:
    for _, a, b in p["mots"]: mot[int(max(0, a - .03) * SR):int((b + .02) * SR)] = 1
act = mot > .5; e = uniform_filter1d(uniform_filter1d(mot, int(.12 * SR)), int(.12 * SR)); rms = lambda x, q=slice(None): 20 * np.log10(np.sqrt(np.mean(x[q] ** 2)) + 1e-9)
if not muette: V *= 10 ** ((-17 - rms(V, act)) / 20)
MX = MU * (1.6 - .6 * e)[:, None]; BR = (AMB * 1.4 + FX) * (1 - .5 * e)[:, None]; ou = act & (np.abs(MU).sum(1) > 1e-5)
MX *= 10 ** ((-28.0 - rms(MX.mean(1), ou)) / 20); BR *= 10 ** ((-27.0 - rms(BR.mean(1), act)) / 20)
# deux effets recouverts ne doivent jamais couvrir un mot : plafond doux des bruits sous la voix (sauf à la chute du sourcil géant : la voix vient de se taire)
h = int(.05 * SR); en = np.sqrt(np.maximum(uniform_filter1d((BR ** 2).mean(1), h), 0)); BR *= np.minimum(1, (10 ** ((-24 + 14 * (1 - e) + 7.5 * zone(SOL - .04, 3.6, .03, .25)) / 20)) / (en + 1e-9))[:, None]
y = MX + BR + V[:, None]; y *= np.clip((D - t) / 1.2, 0, 1)[:, None]; y = P.limite(y * 10 ** ((-14.5 - P.sonie(y)) / 20), .66); ecrit(f"{O}/mixe.wav", y, None)
print("sonie %.1f LUFS, crête %.1f dBFS%s" % (P.sonie(y), 20 * np.log10(np.abs(y).max()), " (sans voix)" if muette else ""), "| voix au-dessus de la musique %.1f dB, des bruits %.1f dB" % (-17 - rms(MX.mean(1), ou), -17 - rms(BR.mean(1), act)))

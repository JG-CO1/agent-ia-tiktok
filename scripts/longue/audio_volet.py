#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 1 « Le volet » : l'épisode joué en audio, pour juger les voix et l'histoire avant toute image.
  audio_volet.py <dossier des prises NN_k.mp3> <sortie.wav>      (script : docs/DERNIER-PRENOM-SCENARIO-V3.md)"""
import subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import arrache, bourdon, coeur, gerbe, limite, medailles, pas, pluie, sonie, tinte, tissu, verre
P = Path(sys.argv[1]); X = np.zeros((SR * 150, 2)); BASE = 0.0
def pose(x, t, g=1.0, pan=0.0):
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(X[:, c], x, max(t, 0), g * v * 1.414)
t, REP, NOTE = 0.0, [], []
def dit(prise, avant, db, pan=0.0, loin=0.0):
    """La réplique après `avant` secondes de silence. db : niveau voulu ; un cri reste un cri, un murmure reste un murmure."""
    global t; y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(P / f"{prise}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); k = np.flatnonzero(e > e.max() * .05); y = y[max(0, k[0] - 1500):k[-1] + 5000].copy(); y[-3000:] *= np.linspace(1, 0, 3000); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** (db / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    if loin: y = salle(filtre(y, 180, 7000 - 3500 * loin), .12 + .3 * loin, 1.4, 4200, .2)
    t += avant; pose(y, t, 1, pan); a = t; t += len(y) / SR - (1.0 if loin else 0); REP.append((a, t)); NOTE.append((prise, round(a, 2), round(t, 2))); return a
def ting(u, g=.5): pose(tinte(2349.3, 1.8), u, g, .15); pose(medailles(4, .4, int(u * 9)), u + .03, .2, .2)
def clac(u, g, pan): pose(C.claque(int(u * 90), .08, 300, 2600, .018), u, g, pan); pose(partiels(210, .3, C.BOIS, .05), u, g * .7, pan); pose(C.basse(.2, 130, 70, .02, .05, 1.6), u, g * .6, pan)
# --- la rue se ferme ; la confidence
for i, u in enumerate((.1, .5, .85, 1.15, 1.4, 1.6)): clac(u, .5 - .04 * i, (-.6, .5, -.3, .6, -.5, .3)[i])
t = 1.9; dit("01_3", 0, -24); t += 1.6; dedans = t
# --- la chambre
pose(tissu(5, .4, 700), t - .4, .2); dit("02_1", .3, -24, -.12); dit("03_3", .35, -22, .15); dit("04_0", .7, -22, .15); dit("05_1", 1.4, -25, -.12); pose(tissu(6, .35, 900), t + .1, .18)
dit("06_3", .7, -20, .15); dit("07_2", .5, -23, -.12); dit("08_0", 1.6, -22, -.1); dit("09_0", .1, -19, .15); a = t - 1.0; u0 = t; t = a; dit("10_1", 0, -23, -.15); t = max(t, u0)
dit("11_2", .9, -23, .15); dit("12_0", 1.9, -26, -.12); dit("13_2", .8, -24, .15); dit("14_0", .9, -26, -.12)
# --- minuit
cloche = t + 1.0; pose(bourdon(98, 5), cloche, .34, .3); ting(cloche + 1.9, .55); t = cloche + 2.3; dit("15_0", .5, -24, -.1); marche = t
for i in range(34): pose(pas(100 + i, True), marche - 1 + .47 * i, .07 + .012 * min(i, 8), .5 - .02 * i)
pose(bourdon(98, 5), t + .7, .26, .3); dit("16_2", 2.4, -25, .12); dit("17_2", 1.7, -24, .12); dit("18_0", 1.4, -20, .12)
# --- dehors
dehors = t + 1.5; pose(tissu(7, .3, 1500), dehors - .1, .5); pose(gerbe(8, .5, 300), dehors + .25, .4)
for i in range(6): pose(pas(200 + i), dehors + .3 + .2 * i, .3, .1 + .05 * i)
t = dehors; dit("19_2", .3, -16, .35, .35); ting(t + .25, .7); arret = t; dit("20_2", .5, -13, -.2, .12)
for i in range(7): pose(pas(220 + i), t - 1.3 + .19 * i, .34, -.2)
dit("21_2", .15, -13, -.1); ting(t + .8, .9); coup = t + 1.25
pose(C.fuse(31, .16, 400, 2300), coup - .15, .5); pose(C.coup_geant(32), coup, 1.0); pose(C.ventre(), coup, .9); pose(C.basse(1.2, 140, 30, .06, .4, 2.6), coup, 1.0); pose(verre(33, 1.0, 70), coup + .28, .45, .4); pose(C.chute(), coup + .75, .6, .4)
t = coup + 1.0; dit("22_2", 1.3, -25, -.1); dit("23_0", .5, -19, .2); pose(gerbe(41, .4, 300), t + .4, .35, .1); dit("24_0", .5, -13, .12); dit("25_2", 1.6, -24, -.1)
gris = t + .3; [pose(arrache(i), gris + .75 * i, .16, .1) for i in range(3)]; dit("26_2", 1.9, -23, .1); vide = t + .5; pose(arrache(3), vide, .2, .1); t = vide + .3
# --- le sommet, puis rien
dit("27_2", 2.1, -11, -.08); dit("28_1", .25, -17, -.08); repart = vide + 1.9; [pose(pas(300 + i), repart + .5 * i, .16 * .93 ** i, .3 + .02 * i) for i in range(24)]
s0 = t; dit("29_1", .3, -23, -.08); piano = s0 + .6
for i, q in enumerate((329.6, 293.7, 246.9)): pose(salle(partiels(q, 3.0, [(1, 1, 1), (2, .4, .6), (3, .18, .4), (4.01, .08, .3)], .9), .3, 2.4, 3000, .4), piano + 1.1 * i, .13)
for i, u in enumerate((.6, 1.0, 1.3, 1.9)): clac(t + u, .32, (-.6, .5, -.3, .6)[i])
t += 2.3; pose(filtre(blanc(int(.9 * SR), 77), 400, 3000) * np.hanning(int(.9 * SR)) * .5, t, .16, .5); t += 1.0; dit("30_0", .5, -20, .25); D = t + 1.2; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- la pluie : dehors au début, derrière la vitre dans la chambre, pleine dans la rue ; elle se tait quand Elma s'éteint
e = np.interp(T, [0, dedans - .5, dedans, cloche, dehors - .1, dehors + .1, coup, coup + .02, coup + 1.2, vide, vide + .4, vide + 2.2, vide + 2.8, D - .25, D], [1, 1, .28, .28, .4, 1, 1, 0, .8, .7, .06, .06, .9, .9, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)   # la pluie s'efface sous les voix
for c in (0, 1): r = pluie(D + .1, 60 + 9 * c, c)[:N]; g = filtre(r, None, 1100); k = np.interp(T, [dedans - .5, dedans, dehors - .1, dehors + .1], [0, 1, 1, 0]); X[:, c] += (r * (1 - k) + g * 1.5 * k) * e * .05
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [cloche + 1.8, dehors, coup - .05, coup, D], [0, 1, 1.3, 0, 0]))[:, None]
sif = osc(D + .1, 5200)[:N] * .006 * np.interp(T, [coup + .1, coup + .3, coup + 2.2, coup + 3], [0, 1, 1, 0]); X += sif[:, None]
for _ in range(3): X = limite(X * 10 ** ((-16 - sonie(X)) / 20))
X *= .89
ecrit(sys.argv[2], X, None); print(f"{D:.1f} s, sonie {sonie(X):.1f} LUFS, crête {20 * np.log10(abs(X).max()):.1f} dBFS"); print(NOTE)

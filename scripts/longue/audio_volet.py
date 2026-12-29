#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 1 « Le volet » : l'épisode joué en audio, pour juger les voix et l'histoire avant toute image.
  audio_volet.py <dossier des prises NN_k.mp3> <sortie.wav>      (script : docs/DERNIER-PRENOM-SCENARIO-V4.md)"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import etincelle, arrache, bourdon, coeur, gerbe, limite, medailles, pas, pluie, sonie, tinte, tissu, verre
P = Path(sys.argv[1]); X = np.zeros((SR * 240, 2)); BASE = 0.0
def pose(x, t, g=1.0, pan=0.0):
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(X[:, c], x, max(t, 0), g * v * 1.414)
VX = np.zeros(SR * 240); t, REP, NOTE, MOTS = 0.0, [], [], []; LIG = {k: (q, x) for k, q, x in json.load(open(P / "lignes.json"))}
def mots(prise, d):
    al = json.load(open(P / f"{prise}.json")); r, m, u, bal = [], "", 0, False
    for c, a, b in zip(al["characters"] + [" "], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
        bal = bal or c == "["
        if not bal and not c.isspace(): u = u if m else a; m += c; v = b
        elif m: (r[-1].__setitem__(0, r[-1][0] + " " + m) if r and re.fullmatch(r"[?!.…]+", m) else r.append([m, round(u + d, 3), round(v + d, 3)])); m = ""
        if c == "]": bal = False
    return r
def grave(y):
    """La voix de Minuit : quatre demi-tons plus bas, une octave dessous, et la rue qui résonne."""
    f = lambda p, o="": np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=pitch={p}:formant=shifted{o}", "-f", "f32le", "-"], input=y.astype("<f4").tobytes(), capture_output=True, check=True).stdout, "<f4").astype(float)
    a, b = f(.80), f(.44, ",lowpass=f=420"); n = min(len(a), len(b)); return salle(a[:n] + .55 * b[:n], .22, 2.2, 2600, .35)
def dit(prise, avant, db, pan=0.0, loin=0.0, depuis=None):
    """La réplique après `avant` secondes de silence. db : niveau voulu ; un cri reste un cri, un murmure reste un murmure."""
    global t; y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(P / f"{prise}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); k = np.flatnonzero(e > e.max() * .05); d0 = max(0, k[0] - 1500) if depuis is None else int((next(w[1] for w in mots(prise, 0) if w[0].startswith(depuis)) - .06) * SR); y = y[d0:k[-1] + 5000].copy(); y[-3000:] *= np.linspace(1, 0, 3000); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** (db / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    long = len(y)
    if LIG[prise[:2]][0] == "minuit": y = grave(y)
    if loin: y = salle(filtre(y, 180, 7000 - 3500 * loin), .12 + .3 * loin, 1.4, 4200, .2)
    t += avant; pose(y, t, 1, pan); a = t; i = int(t * SR); VX[i:i + len(y)] += y / (abs(y).max() + 1e-9) * .5; MOTS.append({"qui": LIG[prise[:2]][0], "cle": prise[:2], "a": round(a, 3), "mots": [w for w in mots(prise, a - d0 / SR) if w[1] > a - .15]}); t += long / SR; REP.append((a, t)); NOTE.append((prise, round(a, 2), round(t, 2))); return a
def ting(u, g=.5): pose(tinte(2349.3, 1.8), u, g, .15); pose(medailles(4, .4, int(u * 9)), u + .03, .2, .2)
def clac(u, g, pan): pose(C.claque(int(u * 90), .08, 300, 2600, .018), u, g, pan); pose(partiels(210, .3, C.BOIS, .05), u, g * .7, pan); pose(C.basse(.2, 130, 70, .02, .05, 1.6), u, g * .6, pan)
# --- la rue se ferme ; la confidence
for i, u in enumerate((.1, .5, .85, 1.15, 1.4, 1.6)): clac(u, .5 - .04 * i, (-.6, .5, -.3, .6, -.5, .3)[i])
REPERES = {}
def repere(nom, u): REPERES[nom] = round(float(u), 3); return u
t = 1.7; dit("01_3", 0, -24); t += .8; dedans = repere("dedans", t)
# --- il rentre ; leurs deux ombres sur le mur
pose(C.claque(3, .1, 200, 1800, .03), t, .5, -.4); pose(C.basse(.2, 120, 70, .02, .05, 1.6), t, .4, -.4)
dit("40_1", .55, -18, .15); dit("41_1", .2, -21, -.12, depuis="Allez"); repere("mur", t); dit("46_2", 1.5, -22, .15); dit("47_0", .3, -23, -.12); dit("48_2", 1.0, -24, .15); dit("49_1", .8, -22, -.12, depuis="Tant")
# --- le lit : les bottes, l'oiseau, maman, l'homme au chapeau
t += .7; repere("lit", t); pose(tissu(5, .4, 700), t, .2); dit("02_1", .5, -24, -.12); dit("03_3", .3, -22, .15); dit("04_0", .4, -22, .15); dit("05_1", 1.0, -25, -.12); pose(tissu(6, .35, 900), t + .1, .18)
dit("06_3", .5, -20, .15); repere("crabe", t + .5); dit("08_0", 1.4, -22, -.1); dit("09_0", .1, -19, .15); a = t - 1.0; u0 = t; t = a; dit("10_1", 0, -23, -.15); t = max(t, u0)
repere("photo", t); dit("11_2", .6, -23, .15); dit("70_1", .9, -23, .15); dit("71_3", .25, -22, -.12); dit("13_2", .5, -24, .15); dit("14_0", .75, -26, -.12)
repere("vole", t + .7); [pose(tissu(60 + i, .14, 1500), t + .8 + .3 * i, .15, -.3 + .1 * i) for i in range(8)]; dit("50_1", 1.5, -23, .12)
# --- Minuit : la lumière meurt, les lampadaires claquent un par un, deux yeux s'allument
noir = repere("noir", t + .35); pose(etincelle(71, .3), noir, .5); pose(C.basse(2.2, 62, 28, .15, .9, 2.4), noir, 1.0); cloche = repere("cloche", noir + .25); pose(bourdon(82, 6), cloche, .5, .1); pose(bourdon(41, 6), cloche, .4)
for i in range(4): u = repere(f"lampe{i}", noir + 1.15 + .5 * i); pose(etincelle(80 + i, .3), u, .45, -.5 + .3 * i); pose(C.claque(84 + i, .1, 300, 3200, .03), u, .5 + .12 * i, -.5 + .3 * i); pose(C.basse(.9, 90 - 8 * i, 30, .06, .35, 2.6), u, .7 + .18 * i)
yeux = repere("yeux", noir + 3.35); ting(yeux + .1, .8); pose(bourdon(82, 6), yeux + .3, .55); pose(C.basse(2.6, 48, 24, .2, 1.2, 2.2), yeux, 1.2); pose(balaye(2.0, 91, lambda x: 90 + 260 * (x / 2.0) ** 2, .5) * (temps(2.0) / 2.0) ** 2, yeux - 2.0, .8)
for i in range(3): pose(C.pas_geant(95 + i), yeux + .55 + .62 * i, .55, .3)
t = repere("ombre", yeux + 1.75); dit("15_0", .5, -24, -.1); marche = t
for i in range(26): pose(pas(100 + i, True), marche + .47 * i, .07 + .012 * min(i, 8), .5 - .02 * i)
repere("fenetre", t + .3); dit("52_1", 1.2, -23, .12); dit("18_0", 1.0, -20, .12); dit("53_1", 1.0, -25, -.12)
# --- dehors
dehors = repere("dehors", t + .55); pose(tissu(7, .3, 1500), dehors - .1, .5); pose(gerbe(8, .5, 300), dehors + .3, .4)
for i in range(6): pose(pas(200 + i), dehors + .45 + .2 * i, .3, .1 + .05 * i)
t = dehors; dit("19_2", .35, -16, .35, .35); repere("arret", t + .1); ting(t + .1, .8); [pose(C.pas_geant(110 + i), t + .5 + .55 * i, .6, .3) for i in range(2)]; dit("54_1", 1.35, -17, .2); repere("prise", t); dit("55_1", .15, -13, .3); dit("20_2", .05, -13, -.25, .12)
for i in range(7): pose(pas(220 + i), t - 1.3 + .19 * i, .34, -.2)
dit("21_2", .15, -13, -.1); dit("56_2", .9, -16, .2); ting(t + .3, .9); coup = repere("coup", t + .75)
pose(C.fuse(31, .16, 400, 2300), coup - .15, .5); pose(C.coup_geant(32), coup, 1.0); pose(C.ventre(), coup, .9); pose(C.basse(1.2, 140, 30, .06, .4, 2.6), coup, 1.0); pose(verre(33, 1.0, 70), coup + .28, .45, .4); pose(C.chute(), coup + .75, .6, .4)
t = coup + 1.0; dit("22_2", 1.0, -25, -.1); t -= 1.7; dit("57_1", 0, -14, .25)
# --- son ombre fond, puis le marché
repere("fond", t + .2); [pose(arrache(i), t + .3 + .4 * i, .17, -.1) for i in range(3)]; dit("59_1", 1.9, -15, .2); dit("26_2", 1.4, -22, .15); vide = repere("vide", t + .3)
# --- le sommet, puis rien
t = vide; dit("27_2", 1.3, -11, -.08); repart = vide + .9; [pose(pas(300 + i), repart + .5 * i, .16 * .95 ** i, .3 + .015 * i) for i in range(26)]; [pose(C.pas_geant(130 + i), repart + 1.0 * i, .3 * .9 ** i, .3) for i in range(12)]
dit("60_1", .15, -19, .5, .6); dit("28_1", .45, -18, -.08); s0 = repere("seul", t); piano = s0 - .8
for i, q in enumerate((329.6, 293.7, 246.9)): pose(salle(partiels(q, 3.0, [(1, 1, 1), (2, .4, .6), (3, .18, .4), (4.01, .08, .3)], .9), .3, 2.4, 3000, .4), piano + 1.1 * i, .15)
for i, u in enumerate((.5, .85, 1.1, 1.6)): clac(s0 + u, .32, (-.6, .5, -.3, .6)[i])
t = s0 + 2.5; repere("bol", t); pose(partiels(620, .5, C.PIERRE, .07), t, .3, .4); dit("61_1", .5, -20, .25)
# --- l'oiseau revient ; la dernière image
retour = repere("retour", t + .35); [pose(tissu(160 + i, .14, 1700), retour + .2 * i, .1 + .02 * i, .6 - .08 * i) for i in range(9)]; pose(salle(partiels(1318.5, 2.2, [(1, 1, 1), (2, .3, .5), (3.01, .15, .3)], .8), .4, 2.4, 6000, .5), retour + 1.5, .1); dit("72_3", 2.0, -19, .25)
fin = repere("fin", t + .4); pose(C.basse(2.4, 52, 26, .2, 1.1, 2.2), fin + 1.0, 1.1); pose(bourdon(82, 5), fin + 1.0, .45); pose(balaye(1.0, 92, lambda x: 120 + 500 * x ** 2, .5) * temps(1.0) ** 2, fin, .6); D = fin + 2.7; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- la pluie : dehors au début, derrière la vitre dans la chambre, pleine dans la rue ; elle se tait quand Elma part
e = np.interp(T, [0, dedans - .5, dedans, noir, dehors - .1, dehors + .1, coup, coup + .02, coup + 1.2, vide, vide + .4, vide + 2.2, vide + 2.8, D - .25, D], [1, 1, .28, .28, .4, 1, 1, 0, .8, .7, .06, .06, .9, .9, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)   # la pluie s'efface sous les voix
for c in (0, 1): r = pluie(D + .1, 60 + 9 * c, c)[:N]; g = filtre(r, None, 1100); k = np.interp(T, [dedans - .5, dedans, dehors - .1, dehors + .1], [0, 1, 1, 0]); X[:, c] += (r * (1 - k) + g * 1.5 * k) * e * .05
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [noir, noir + 1, dehors, coup - .05, coup, retour, fin, fin + 1, D - .15, D], [0, .9, 1, 1.4, 0, 0, .6, 1.6, 1.6, 0]))[:, None]
sif = osc(D + .1, 5200)[:N] * .006 * np.interp(T, [coup + .1, coup + .3, coup + 2.2, coup + 3], [0, 1, 1, 0]); X += sif[:, None]
for _ in range(3): X = limite(X * 10 ** ((-16 - sonie(X)) / 20))
X *= .89
ecrit(sys.argv[2], X, None); print(f"{D:.1f} s, sonie {sonie(X):.1f} LUFS, crête {20 * np.log10(abs(X).max()):.1f} dBFS"); print(NOTE)
if len(sys.argv) > 3:   # la bouche et les sous-titres : <dossier> voix.wav + minutage.json, puis scripts/bouche.py
    O = Path(sys.argv[3]); ecrit(O / "voix.wav", np.stack([VX[:N]] * 2, 1), None); json.dump({"duree": D, "phrases": MOTS, "reperes": {**REPERES, **{f"L{n[:2]}": a for n, a, _ in NOTE}, **{f"F{n[:2]}": b for n, _, b in NOTE}, "duree": D}}, open(O / "minutage.json", "w"), ensure_ascii=False)

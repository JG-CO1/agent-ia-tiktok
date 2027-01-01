"""Le Dernier Prénom : ce que tous les épisodes partagent pour le son (poser une voix, la voix de Minuit, les bruits, la sortie). À lire avec exec() : tout vit dans l'espace du script."""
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
def dit(prise, avant, db, pan=0.0, loin=0.0, depuis=None, jusque=None):
    """La réplique après `avant` secondes de silence. db : niveau voulu ; un cri reste un cri, un murmure reste un murmure."""
    global t; y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(P / f"{prise}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); k = np.flatnonzero(e > e.max() * .05); d0 = max(0, k[0] - 1500) if depuis is None else int((next(w[1] for w in mots(prise, 0) if w[0].startswith(depuis)) - .06) * SR); k1 = k[-1] + 5000 if jusque is None else int((next(w[2] for w in mots(prise, 0) if w[0].startswith(jusque)) + .12) * SR); y = y[d0:k1].copy(); y[-3000:] *= np.linspace(1, 0, 3000); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** (db / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    long = len(y)
    if LIG[prise[:2]][0] == "minuit": y = grave(y)
    if loin: y = salle(filtre(y, 180, 7000 - 3500 * loin), .12 + .3 * loin, 1.4, 4200, .2)
    t += avant; pose(y, t, 1, pan); a = t; i = int(t * SR); VX[i:i + len(y)] += y / (abs(y).max() + 1e-9) * .5; MOTS.append({"qui": LIG[prise[:2]][0], "cle": prise[:2], "a": round(a, 3), "mots": [w for w in mots(prise, a - d0 / SR) if w[1] > a - .15 and w[1] < a + long / SR - .13]}); t += long / SR; REP.append((a, t)); NOTE.append((prise, round(a, 2), round(t, 2))); return a
def ting(u, g=.5): pose(tinte(2349.3, 1.8), u, g, .15); pose(medailles(4, .4, int(u * 9)), u + .03, .2, .2)
def clac(u, g, pan): pose(C.claque(int(u * 90), .08, 300, 2600, .018), u, g, pan); pose(partiels(210, .3, C.BOIS, .05), u, g * .7, pan); pose(C.basse(.2, 130, 70, .02, .05, 1.6), u, g * .6, pan)
# --- les bruits de combat (depuis l'épisode 3)
def vide(u, g=.5, pan=0.0): pose(C.fuse(int(u * 77) % 90, .17, 500, 2600), u - .1, g, pan); pose(tissu(int(u * 31) % 90, .16, 1500), u, g * .5, -pan)
def frappe(u, g=.8, pan=0.0): pose(C.fuse(31, .16, 400, 2300), u - .15, .4 * g, pan); pose(C.coup_geant(33 + int(u) % 5), u, g, pan); pose(C.ventre(), u, g * .9, pan)
def foule(u, d, g=.3):
    for i in range(int(d * 26)): f = 320 + 260 * (i * 37 % 11) / 11; pose(filtre(blanc(int(.16 * SR), 700 + i), f, f * 3.1) * np.hanning(int(.16 * SR)), u + d * ((i * 61) % 97) / 97, g * (.5 + .5 * ((i * 17) % 7) / 7), -.8 + 1.6 * ((i * 29) % 13) / 13)
def enseigne(u, g=1.0):
    pose(C.coup_geant(32), u, g); pose(C.basse(1.2, 140, 30, .05, .4, 2.6), u, g); pose(verre(7, 1.5, 90), u, .8 * g); pose(verre(8, 1.2, 60), u + .12, .5 * g, .5); [pose(etincelle(20 + i), u + .05 + .13 * i, .5 * g, .7 - .2 * i) for i in range(8)]; [pose(partiels(190 + 90 * i, .7, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .03), u + .2 + .17 * i, .35 * g, -.4 + .2 * i) for i in range(5)]
def tic(u, g=.4): pose(C.claque(int(u * 53) % 90, .03, 1500, 6000, .006), u, g); pose(partiels(1900, .12, C.BOIS, .02), u, g * .6)
def tambour(a, b, pas=.34, g=.5):
    """le cœur du combat : un tambour grave, un contretemps sec"""
    for i in range(int((b - a) / pas)): u = a + i * pas; pose(C.basse(.32, 92 if i % 4 else 120, 42, .03, .1, 2.2), u, g * (1 if i % 4 == 0 else .6)); pose(C.claque(300 + i % 7, .05, 900, 5200, .012), u + pas / 2, g * .28, .3 - .6 * (i % 2))
def gros(u, g=1.0, pan=0.0, n=1): frappe(u, g, pan); pose(C.mur_geant(), u + .02, .5 * g, pan); pose(C.basse(1.0, 150, 30, .05, .35, 2.6), u, .9 * g); [pose(C.pierre((i + 3 * n) % 9), u + .12 + .07 * i, .4 * g, -.5 + .25 * i) for i in range(5)]
def caisses(u, g=.8, pan=0.0): pose(C.chute(), u, g, pan); [pose(partiels(170 + 60 * i, .35, C.BOIS, .05), u + .03 * i, .5 * g, pan + .1 * i - .2) for i in range(6)]; [pose(C.claque(70 + i, .1, 400, 4200, .02), u + .05 + .08 * i, .4 * g, pan) for i in range(5)]
REPERES = {}
def repere(nom, u): REPERES[nom] = round(float(u), 3); return u
def rembobine(rew, fin):
    """le son du début, à l'envers et très vite"""
    a, b = int(rew * SR), int(fin * SR); src = X[:a][::-1]; ix = np.linspace(0, a - 1, b - a).astype(int); X[a:b] = src[ix] * .5 * np.minimum(1, np.minimum(np.arange(b - a), np.arange(b - a)[::-1]) / 2400)[:, None]; d = fin - rew; bv = balaye(d, 93, lambda x: 2400 - 1500 * x / d, .5); ajoute(X[:, 0], bv, rew, .5); ajoute(X[:, 1], bv, rew, .5)
def sort(X, D):
    """niveau, fichier, minutage pour la bouche et les sous-titres"""
    for _ in range(3): X = limite(X * 10 ** ((-16 - sonie(X)) / 20))
    X *= .89
    N = len(X); ecrit(sys.argv[2], X, None); print(f"{D:.1f} s, sonie {sonie(X):.1f} LUFS, crête {20 * np.log10(abs(X).max()):.1f} dBFS"); print(NOTE)
    if len(sys.argv) > 3:   # la bouche et les sous-titres : <dossier> voix.wav + minutage.json, puis scripts/bouche.py
        O = Path(sys.argv[3]); ecrit(O / "voix.wav", np.stack([VX[:N]] * 2, 1), None); json.dump({"duree": D, "phrases": MOTS, "reperes": {**REPERES, **{f"L{n[:2]}": a for n, a, _ in NOTE}, **{f"F{n[:2]}": b for n, _, b in NOTE}, "duree": D}}, open(O / "minutage.json", "w"), ensure_ascii=False)

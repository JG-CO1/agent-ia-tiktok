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

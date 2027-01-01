"""Cherche les défauts d'une voix : begaie.py s059 s060 …
  double  : le début d'une phrase s'entend déjà à la fin de la précédente (marge de coupe trop longue)
  bout    : un petit son isolé entre deux phrases (reste d'un mot coupé)
  trou    : un silence sec au milieu d'un mot
  blanc   : un silence trop long au milieu d'une phrase"""
import json, subprocess, sys
import numpy as np
SR, H = 44100, 220
def lit(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float)
def double(x, a, b):
    """a = fin du dernier mot, b = début du suivant : (ressemblance, décalage) entre la queue et la reprise"""
    best = (0, 0, 0)
    for L in (.05, .07, .09):
        n = int(L * SR)
        for fin in np.arange(a + .05, min(a + .13, b - .02), .01):
            q = x[int(fin * SR) - n:int(fin * SR)]; r = x[int((b - .06) * SR):int((b + .16) * SR)]
            if len(q) < n or len(r) < n or np.sqrt(np.mean(q ** 2)) < .006: continue
            c = np.correlate(r, q, "valid"); e = np.sqrt(np.convolve(r ** 2, np.ones(n), "valid") * np.sum(q ** 2)) + 1e-9; k = int(np.argmax(c / e)); v = float((c / e)[k])
            if v > best[0]: best = (round(v, 2), round(fin - L, 3), L)
    return best
def juge(ep):
    x = lit(f"{ep}/sorties/voix.wav"); P = json.load(open(f"{ep}/minutage.json"))["phrases"]; D = []
    r = np.sqrt(np.convolve(x ** 2, np.ones(441) / 441, "same"))[::H]; niv = np.percentile(r[r > .01], 60); db = 20 * np.log10(r / niv + 1e-6); ix = lambda t: int(t * SR / H)
    for p, q in zip(P, P[1:]):
        v, t, L = double(x, p["t1"], q["t0"])
        if v > .93: D.append(("double", round(t, 2), f"{p['mots'][-1][0]} | {q['mots'][0][0]}", v))
        s = db[ix(p["t1"] + .02):ix(q["t0"] - .05)] > -28; i = 0
        while i < len(s):
            if s[i]:
                j = i
                while j < len(s) and s[j]: j += 1
                if i > 6 and j < len(s) - 1 and j - i > 3: D.append(("bout", round(p["t1"] + .02 + i * H / SR, 2), f"{p['mots'][-1][0]} | {q['mots'][0][0]}", round((j - i) * H / SR * 1000)))
                i = j
            i += 1
    for p in P:
        for k, (m, a, b) in enumerate(p["mots"]):
            s = db[ix(a + .03):ix(b - .03)] < -38; n = 0
            for i, z in enumerate(list(s) + [False]):
                if z: n += 1
                else:
                    if n * H / SR > .09 and i - n > 1 and i < len(s) - 1: D.append(("trou", round(a + .03 + (i - n) * H / SR, 2), m, round(n * H / SR * 1000)))
                    n = 0
        s = db[ix(p["t0"]):ix(p["t1"])] < -38; n = 0
        for i, z in enumerate(list(s) + [False]):
            if z: n += 1
            else:
                if n * H / SR > .42: t = p["t0"] + (i - n) * H / SR; D.append(("blanc", round(t, 2), " ".join(w[0] for w in p["mots"] if t - .6 < w[1] < t + .9), round(n * H / SR * 1000)))
                n = 0
    return D
if __name__ == "__main__":
    for ep in sys.argv[1:]:
        for d in juge(ep): print(ep, *d)

"""Répare une voix déjà posée, sans la refaire : recolle.py s059 …
À chaque jonction de phrases où le même son est présent deux fois, on garde la première phrase jusqu'au creux, puis la suivante à partir du même creux.
L'original est gardé dans sorties/voix.origine.wav ; on repart toujours de lui."""
import json, os, shutil, subprocess, sys
import numpy as np
from begaie import SR, lit
def decal(x, a, b):
    """le même son en queue (après a) et en tête (avant/après b) : renvoie (ressemblance, décalage en s)"""
    best = (0, 0)
    for L in (.035, .05, .07, .09):
        n = int(L * SR)
        for fin in np.arange(a + .04, min(a + .13, b - .02), .006):
            i = int(fin * SR); q = x[i - n:i]; r = x[int((b - .07) * SR):int((b + .18) * SR)]
            if np.sqrt(np.mean(q ** 2)) < .004: continue
            c = np.correlate(r, q, "valid") / (np.sqrt(np.convolve(r ** 2, np.ones(n), "valid") * np.sum(q ** 2)) + 1e-9); k = int(np.argmax(c)); v = float(c[k]) + .1 * (L - .09)
            if v > best[0]: best = (v, (int((b - .07) * SR) + k - (i - n)) / SR)
    return best
def repare(ep):
    f, o = f"{ep}/sorties/voix.wav", f"{ep}/sorties/voix.origine.wav"; os.path.exists(o) or shutil.copy(f, o); x = lit(o); P = json.load(open(f"{ep}/minutage.json"))["phrases"]; nb = 0
    e = np.sqrt(np.convolve(x ** 2, np.ones(330) / 330, "same")); F = int(.006 * SR); y = x.copy(); bas = np.percentile(e[e > .01], 60) * 10 ** (-36 / 20)
    for p, q in zip(P, P[1:]):
        a, b = p["t1"], q["t0"]; v, d = decal(x, a, b)
        if v < .9 or not .03 < d < 3: continue
        u0, u1 = int((b - .05 - d) * SR), int((a + .12) * SR)   # la zone présente deux fois, en temps de la première phrase
        if u1 - u0 < 200: continue
        D = int(d * SR); g0, g1 = int((p["mots"][-1][1] + .1) * SR), int((q["mots"][0][2] - d - .04) * SR); u = (u0 + u1) // 2
        m = lambda s, e_: np.concatenate([x[s:max(s, min(e_, u))], x[max(s, u) + D:max(max(s, u), e_) + D]])   # la prise d'un seul tenant, en temps de la première phrase
        g0, g1 = min(g0, u0), max(g1, u1); z = np.sqrt(np.convolve(m(g0, g1) ** 2, np.ones(441) / 441, "same")) < bas; L, c, n = 0, None, 0
        for k, s in enumerate(np.append(z, False)):   # le vrai silence entre les deux phrases
            if s: n += 1
            else:
                if n > max(L, .045 * SR): L, c = n, g0 + k - n // 2
                n = 0
        if c is None: c = u0 + int(np.argmin(e[u0:u1] + e[u0 + D:u1 + D]))
        A, B = min(u0, c) - 50, max(u1, c) + 50; w = m(A, B); y[u0 - 50 if c > u0 else c:int(b * SR - .05 * SR) + (B - u1) + 400] *= 0   # on vide la jonction puis on repose chaque côté une seule fois
        y[A:c] = w[:c - A]; y[c:c + D] = 0; y[c + D:B + D] = w[c - A:]; fin = int((b + .2) * SR); y[B + D:max(B + D, fin)] = x[B + D:max(B + D, fin)]
        y[c - F:c] *= np.linspace(1, 0, F); y[c + D:c + D + F] *= np.linspace(0, 1, F); nb += 1
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", f], input=y.astype("<f4").tobytes(), check=True); return nb
if __name__ == "__main__":
    for ep in sys.argv[1:]: print(ep, repare(ep), "jonctions recollées")

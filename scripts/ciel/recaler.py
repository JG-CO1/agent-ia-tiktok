"""Recale les mots datés par ElevenLabs sur les vrais silences de la prise : recaler.py <dossier de la prise>
   Le dernier mot d'une phrase y est daté jusqu'au début de la suivante : sans ce recalage, la découpe emporte un bout de la phrase d'après et rogne le début de certaines."""
import json, sys, wave
import numpy as np
D = sys.argv[1]; w = wave.open(D + "/prise.wav"); r = w.getframerate(); x = np.frombuffer(w.readframes(w.getnframes()), "<i2") / 32768; h = r // 100
e = 20 * np.log10(np.sqrt(np.array([np.mean(x[i:i + h] ** 2) for i in range(0, len(x) - h, h)])) + 1e-7); sil = e < -50; G = []; i = 0
while i < len(sil):
    j = i
    while j < len(sil) and sil[j]: j += 1
    if j - i >= 7: G.append((i / 100, j / 100))
    i = max(j, i + 1)
S = json.load(open(D + "/mots.json")); L = [m for _, M in S for m in M]; faits = 0; perdus = []
for a, b in zip(L, L[1:]):
    p = [g for g in G if abs(g[1] - b[1]) < .26 and g[0] > a[1] + .02]
    if a[0][-1] in ".!?…,:" and p:
        g = min(p, key=lambda g: abs(g[1] - b[1]) - .3 * (g[1] - g[0])); a[2], b[1] = g[0], g[1]; faits += 1
    elif a[0][-1] in ".!?…": perdus.append((a[0], round(a[2], 2)))
f = [g for g in G if g[1] > L[-1][1]]; L[-1][2] = min(L[-1][2], f[0][0]) if f else L[-1][2]
n = lambda m: sum(c.isalpha() for c in m) + 1
for _, M in S:  # le dernier mot avant un silence est souvent daté trop tard : on répartit les trois derniers selon leur longueur
    for k in range(len(M)):
        if M[k][2] - M[k][1] < .042 * n(M[k][0]) and (k == len(M) - 1 or M[k + 1][1] - M[k][2] > .06):
            i = max(0, k - 2); i = next((q for q in range(k, i - 1, -1) if q == 0 or M[q][1] - M[q - 1][2] > .12), i); a, b = M[i][1], M[k][2]; T = sum(n(m[0]) for m in M[i:k + 1]); t = a
            for m in M[i:k + 1]: m[1], t = t, t + (b - a) * n(m[0]) / T; m[2] = t
assert all(b[1] >= a[1] and a[2] > a[1] for a, b in zip(L, L[1:]))
json.dump(S, open(D + "/mots.json", "w"), ensure_ascii=False); print("frontières recalées :", faits, "| fins de phrase sans silence trouvé :", perdus)

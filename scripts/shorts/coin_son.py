#!/usr/bin/env python3
"""Le son du Short « Coin. », tout fabriqué ici (musique de suspense en pizzicati, bruitages calés sur les plans) : python3 scripts/shorts/coin_son.py <dossier de voix> <sortie sans extension>
Écrit <sortie>.wav et <sortie>_SANS_MUSIQUE.wav. La musique et les bruits baissent sous chaque mot."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np
D, S = Path(sys.argv[1]), sys.argv[2]; SR = 48000; FIN = 53.0; N = int(FIN * SR); A = np.random.default_rng(7); J = json.loads((D / "minutage.json").read_text()); M, E = np.zeros((N, 2)), np.zeros((N, 2))
temps = lambda d: np.arange(int(d * SR)) / SR
def lit(f): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
def pose(B, y, t, g=1.0, pan=0.0): i = int(t * SR); y = y[:max(0, N - i)] * g; B[i:i + len(y), 0] += y * min(1, 1 - pan); B[i:i + len(y), 1] += y * min(1, 1 + pan)
def filtre(y, bas=0, haut=24000, p=4): F = np.fft.rfftfreq(len(y), 1 / SR) + 1e-6; return np.fft.irfft(np.fft.rfft(y) / np.sqrt(1 + (bas / F) ** (2 * p)) / np.sqrt(1 + (F / haut) ** (2 * p)), len(y))
def souffle(d, f0, f1, pic=.5): t = temps(d); u = t / d; n = A.normal(size=len(t)); y = sum(filtre(n, f * .7, f * 1.4) * np.exp(-((u - k) / .22) ** 2) for k, f in zip(np.linspace(0, 1, 5), np.geomspace(f0, f1, 5))); return y / np.abs(y).max() * np.where(u < pic, (u / pic) ** 2, ((1 - u) / (1 - pic)) ** 1.5)
def boum(d=1.2, f=52): t = temps(d); y = np.sin(2 * np.pi * (f * t + 26 / 9 * (1 - np.exp(-9 * t)))) * np.exp(-3.4 * t) + .30 * filtre(A.normal(size=len(t)), 40, 700) * np.exp(-16 * t); return y / np.abs(y).max()
def pizz(f, d=.55): t = temps(d); y = sum(np.sin(2 * np.pi * f * k * t * (1 + 1e-4 * k * k)) * np.exp(-t * (6 + 3.2 * k)) / k ** 1.25 for k in range(1, 9)); return y * np.minimum(1, t / .002) / 2.0
def caisse(d=.13): t = temps(d); y = filtre(A.normal(size=len(t)), 1400, 9000, 2) * np.exp(-t * 34) + .7 * np.sin(2 * np.pi * 195 * t) * np.exp(-t * 46); return y / np.abs(y).max()
def tuba(f, d): t = temps(d); y = sum(np.sin(2 * np.pi * f * k * t + .02 * np.sin(2 * np.pi * 5 * t)) * a for k, a in enumerate((1, .62, .40, .20, .10, .05), 1)); return y * np.minimum(1, t / .035) * np.clip((d - t) / .09, 0, 1) / 1.9
def cuivre(f, d, k0=9): t = temps(d); e = np.minimum(1, t / .05) * np.clip((d - t) / .35, 0, 1); y = sum(np.sin(2 * np.pi * f * k * t * (1 + .0015 * np.sin(2 * np.pi * 5.2 * t))) / k * np.minimum(1, t / (.02 * k)) for k in range(1, k0)); return y * e / 2.2
def tremolo(f0, f1, d):
    t = temps(d); g = np.geomspace(f0, f1, len(t)); y = np.zeros(len(t))
    for c in (-.006, 0, .007): p = np.cumsum(g * (1 + c)) / SR; y += sum(np.sin(2 * np.pi * p * k) / k ** 1.3 for k in range(1, 7))
    return y / 5 * (.62 + .38 * np.sin(2 * np.pi * 13 * t)) * (t / d) ** 1.4 * np.clip((d - t) / .02, 0, 1)
m = lambda n: 440 * 2 ** ((n - 69) / 12)

# ---------- la musique : 104 à la noire, ré mineur ----------
B = 60 / 104
def ligne(a, z, g=1.0, dense=True):
    """la pointe des pieds : basse, pizzicati, petits contretemps"""
    P = [(50, 57, 62, 57), (50, 56, 62, 56), (48, 55, 60, 55), (49, 57, 64, 57)]; k = 0; t = a
    while t < z - .15:
        c = P[(k // 4) % 4]; pose(M, tuba(m(c[0] - 12 if k % 2 == 0 else c[1] - 24), B * .42), t, .30 * g); pose(M, pizz(m(c[k % 4] + 12)), t + B / 2, .30 * g, .25)
        if dense and k % 4 == 3: [pose(M, pizz(m(n + 24), .4), t + B * u, .20 * g, -.3) for u, n in ((.5, 50), (.75, 53))]
        if dense and k % 8 == 5: pose(M, pizz(m(81), .3), t + B * .25, .14 * g, .4)
        k += 1; t += B
def roule(a, z, g0, g1):  # roulement de caisse claire
    for t in np.arange(a, z, .052): pose(M, caisse(.09), t, (g0 + (g1 - g0) * (t - a) / (z - a)) * A.uniform(.75, 1), A.uniform(-.1, .1))
for k in range(12):  # l'armée : marche et cuivres pendant le plongeon
    t = .02 + k * B; pose(M, boum(.7, 58), t, .34 if k % 2 == 0 else .15); [pose(M, caisse(), t + B * u, g) for u, g in ((.5, .20), (.75, .12), (1.0, .15))] if t < 6.2 else 0
for t, n, d in ((.02, 50, 1.05), (1.18, 53, 1.05), (2.33, 57, .5), (2.91, 56, 1.6)): pose(M, cuivre(m(n), d), t, .17, -.2); pose(M, cuivre(m(n - 12), d), t, .20, .2)
for k, n in enumerate((74, 73, 72, 71, 70, 69)): pose(M, pizz(m(n), .5), 4.55 + k * B / 2, .30)
pose(M, cuivre(m(49), 1.1), 7.02, .24); pose(M, cuivre(m(55), 1.1), 7.02, .16); ligne(8.45, 12.7, .9); pose(M, tremolo(m(69), m(81), 1.35), 12.92, .22); roule(13.3, 14.25, .02, .14)
ligne(16.7, 27.2, .82); pose(M, tremolo(m(62), m(86), 3.0), 30.2, .24); roule(31.9, 33.2, .02, .15)
for k in range(9): pose(M, pizz(m(62 + k), .35), 28.9 + k * .48 * (1 - k * .028), .26)
pose(M, tremolo(m(38), m(45), 5.2), 37.5, .34); pose(M, tremolo(m(50), m(63), 2.7), 42.7, .20)
for t, n in ((46.66, 38), (46.66, 45), (46.66, 50), (46.66, 56)): pose(M, cuivre(m(n), .60, 12), t, .20, (n % 3 - 1) * .3)
for t, n in ((47.17, 37), (47.17, 44), (47.17, 49), (47.17, 55)): pose(M, cuivre(m(n), 1.9, 12), t, .22, (n % 3 - 1) * .3)
for k, n in enumerate((62, 66, 69, 74, 69, 74, 78)): pose(M, pizz(m(n), .6), 49.75 + k * B / 2, .42); pose(M, tuba(m((38, 45)[k % 2]), .22), 49.75 + k * B / 2, .30)
for n in (50, 62, 66, 69, 74): pose(M, pizz(m(n), 1.1), 49.75 + 7 * B / 2, .30)

# ---------- les bruitages ----------
t = temps(49.2); rot = filtre(A.normal(size=len(t)), 45, 420) * (.35 + .65 * np.maximum(0, np.sin(2 * np.pi * 11 * t)) ** 3); rot /= np.abs(rot).max(); g = np.interp(t, [0, .9, 2.4, 4, 7, 27.3, 27.4, 28.65, 28.7, 33.2, 33.3, 35.5, 37.4, 45.4, 45.5, 49.2], [.5, .85, .34, .16, .11, .09, 0, 0, .08, .05, .025, .025, .10, .06, .03, .0]); pose(E, rot * g, 0, .55)
for a, d, f0, f1, q, p in ((0, 1.5, 300, 1500, .55, -.3), (1.25, 1.1, 1800, 350, -.6, .4), (2.1, .9, 500, 2200, .6, -.3), (3.0, 1.2, 1400, 260, -.3, .45)): pose(E, souffle(d, f0, f1, abs(p)), a, .34, q)
pose(E, boum(1.0, 60), 3.98, .34); y = filtre(A.normal(size=int(.16 * SR)), 900, 4200) * np.exp(-temps(.16) * 22); pose(E, y / np.abs(y).max(), 6.97, .16)  # larsen et clic du mégaphone
pose(E, np.sin(2 * np.pi * 2350 * temps(.22)) * np.hanning(int(.22 * SR)), 6.86, .05)
def goutte(): t = temps(.09); return np.sin(2 * np.pi * (900 * t + 5200 * t * t)) * np.exp(-t * 38)
for a in (9.35, 9.8, 10.1): pose(E, goutte(), a, .16, A.uniform(-.4, .4))
for k, n in enumerate((88, 92, 95)): pose(E, pizz(m(n), .5) * .8, 11.50 + k * .07, .22, .2)
pose(E, souffle(.35, 700, 2600, .3), 14.24, .30)
for k in range(46): a = 14.72 + abs(A.normal(0, .26)) + .010 * k; y = filtre(A.normal(size=int(.14 * SR)), 60, A.uniform(500, 1600)) * np.exp(-temps(.14) * 30); pose(E, y / np.abs(y).max(), a, A.uniform(.05, .15), A.uniform(-.8, .8))
def metal(f=1900, d=.35): t = temps(d); return sum(np.sin(2 * np.pi * f * r * t) * np.exp(-t * (11 + 6 * i)) for i, r in enumerate((1, 1.51, 2.27, 3.1))) / 3
for k in range(7): pose(E, metal(A.uniform(1300, 2900)), 14.95 + k * .11 + A.uniform(0, .05), .045, A.uniform(-.8, .8))
for a in (16.62,): pose(E, souffle(.25, 400, 900, .4), a, .06)
pose(E, boum(2.2, 38), 27.36, .55); y = filtre(A.normal(size=int(1.6 * SR)), 180, 620); u = temps(1.6) / 1.6; pose(E, y / np.abs(y).max() * np.sin(np.pi * u) ** .7, 27.3, .15)
y = filtre(A.normal(size=int(4.7 * SR)), 260, 900); u = temps(4.7) / 4.7; pose(E, y / np.abs(y).max() * np.sin(np.pi * u) ** .6 * (.6 + .4 * np.sin(2 * np.pi * u * 2.6)), 28.75, .26, .2)
for a, d, f in ((30.8, .6, 330), (32.0, .75, 380), (32.8, .42, 450)): t = temps(d); p = np.cumsum(f * (1 + .5 * (t / d) ** 2) * (1 + .03 * np.sin(2 * np.pi * 31 * t))) / SR; pose(E, (2 * (p % 1) - 1) * np.sin(np.pi * t / d) * .5, a, .07)  # caoutchouc qui grince
pose(E, boum(.25, 120), 33.33, .16)
for a in np.arange(33.95, 35.45, .47): t = temps(.24); pose(E, np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 34 * t) > 0) * np.sin(np.pi * t / .24), a, .030, -.5)  # un grillon
for k in range(8):
    a = 37.409 + (.25 + k) / 1.55
    if a > 41.9: break
    g = min(1, .45 + k * .11); pose(E, boum(1.3, 40), a, .66 * g)
    for _ in range(5): pose(E, metal(A.uniform(700, 2600), .3), a + A.uniform(0, .12), .035 * g, A.uniform(-.8, .8))
pose(E, souffle(1.8, 90, 420, .8), 40.1, .34)
for k in range(5):
    for d, g in ((0, .42), (.17, .28)): pose(E, boum(.35, 62), 42.9 + k * .55 + d, g * .55)
pose(E, souffle(.25, 500, 1200, .5), 43.35, .10); pose(E, boum(2.6, 34), 46.66, .75); y = filtre(A.normal(size=int(1.8 * SR)), 30, 260); u = temps(1.8) / 1.8; pose(E, y / np.abs(y).max() * np.sin(np.pi * u), 45.75, .42)
t = temps(2.1); foule = np.zeros(len(t))
for k in range(26): f = A.uniform(330, 760); d0 = A.uniform(0, .5); w = np.clip((t - d0) / .12, 0, 1) * np.clip((2.1 - t) / .6, 0, 1); p = np.cumsum(f * (1 + .10 * np.sin(2 * np.pi * A.uniform(3, 7) * t + k) - .12 * t)) / SR; foule += (2 * (p % 1) - 1) * w
foule = filtre(foule, 500, 2400, 2); pose(E, foule / np.abs(foule).max(), 47.0, .17)
for k in range(34): pose(E, boum(.12, 95), 47.2 + k * .055 + A.uniform(0, .03), .10, A.uniform(-.7, .7))
eff = lit(D / "effets.wav"); pose(E, eff, 0, 1.0)
for a in (50.05, 50.45, 50.85): pose(E, souffle(.12, 900, 2600, .3), a - .06, .16); pose(E, goutte(), a, .26)
i0 = int(33.32 * SR); c = eff[i0:i0 + int(.36 * SR)]; [pose(E, c, a, .8) for a in (51.75, 52.05)]

# ---------- le mélange ----------
v = np.zeros(N); w = lit(D / "voix.wav"); v[:len(w)] = w; k = int(.10 * SR); c = np.cumsum(np.r_[np.zeros(k // 2 + 1), v ** 2, np.zeros(k)]); niv = np.sqrt(np.maximum((c[k:] - c[:-k]) / k, 0))[:N]; on = (niv > .012).astype(float); k = int(.22 * SR); c = np.cumsum(np.r_[np.zeros(k // 2 + 1), on, np.zeros(k)]); baisse = np.clip(((c[k:] - c[:-k]) / k)[:N] * 2, 0, 1)
rms = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); bouts = np.clip((FIN - np.arange(N) / SR) / .5, 0, 1)
coupe = np.ones(N); a, b = int(45.05 * SR), int(45.45 * SR); coupe[a:b] = np.linspace(1, 0, b - a)  # la musique se tait avant « C'est de sa mère »
for nom, avec in ((S + ".wav", 1), (S + "_SANS_MUSIQUE.wav", 0)):
    fond = (M * .62 * avec * (1 - .62 * baisse)[:, None] * coupe[:, None] + E * (1 - .60 * baisse)[:, None]) * bouts[:, None]; y = np.tanh((fond + 1.25 * v[:, None]) * 1.05); y *= 10 ** (-3.6 / 20) / np.abs(y).max(); w = wave.open(nom, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes()); w.close(); P = on > .5
    hv, hf = filtre(1.25 * v, 160), filtre(fond.mean(axis=1), 160); pire = []  # au-dessus de 160 Hz : un grondement grave ne couvre pas un mot
    for l in J["phrases"]:
        for q, a, b in l["mots"]:
            i, j = int(a * SR), int(b * SR)
            if j - i > 2000 and rms(v[i:j]) > -45: pire.append((round(rms(hv[i:j]) - rms(hf[i:j]), 1), q, round(a, 1)))
    print(nom, "voix au-dessus du fond : %.1f dB en moyenne, mots les plus couverts :" % (rms(hv[P]) - rms(hf[P])), sorted(pire)[:6])

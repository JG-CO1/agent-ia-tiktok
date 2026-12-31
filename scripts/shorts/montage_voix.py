#!/usr/bin/env python3
"""Pose les prises choisies bout à bout : python3 scripts/shorts/montage_voix.py <dossier de voix>
Écrit voix.wav (voix seules), effets.wav (canards et sol) et minutage.json (début, fin et mots de chaque réplique).
montage.json : la prise gardée et le silence avant chaque ligne ; « * » : un bruitage fabriqué ici, sans crédit."""
import json, subprocess, sys, wave
from pathlib import Path
import numpy as np

D, SR = Path(sys.argv[1]), 48000
J = json.loads((D / "montage.json").read_text())
qui = {l: v for l, v, _ in json.loads((D / "lignes.json").read_text())["lignes"]}


def lit(f):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True)
    return np.frombuffer(r.stdout, "<f4").astype(float)


def niveau(y, k=960):
    c = np.cumsum(np.r_[np.zeros(k // 2 + 1), y ** 2, np.zeros(k)])
    return np.sqrt(np.maximum((c[k:] - c[:-k]) / k, 0))[:len(y)]


def bande(y, f, q):
    F = np.fft.rfftfreq(len(y), 1 / SR)
    return np.fft.irfft(np.fft.rfft(y) / (1 + ((F - f) / (f / q / 2)) ** 2), len(y))


def coin(d, f0, g):
    """un « coin » : anche nasillarde, trois résonances, montée puis chute"""
    t = np.arange(int(d * SR)) / SR; u = t / d; k = (f0 / 330) ** .7
    p = np.cumsum(f0 * (1 + .28 * np.sin(np.pi * np.clip(u * 1.5, 0, 1)) - .30 * u)) / SR
    b = 2 * (p % 1) - 1 + .25 * np.random.default_rng(1).normal(size=len(t))
    y = bande(b, 1150 * k, 3.5) + .8 * bande(b, 2300 * k, 5) + .25 * bande(b, 480 * k, 2)
    y *= np.clip(u / .06, 0, 1) * np.clip((1 - u) / .30, 0, 1)
    return g * y / np.abs(y).max()


def sol(d):
    """le sol qui tremble : grondement et pas lourds"""
    t = np.arange(int(d * SR)) / SR; n = bande(np.random.default_rng(4).normal(size=len(t)), 48, 1.2); n /= np.abs(n).max()
    return .75 * n * (.25 + .75 * np.maximum(0, np.sin(2 * np.pi * 1.55 * t)) ** 6) * np.clip(t / .3, 0, 1) * np.clip((d - t) / .8, 0, 1)


EFFETS = {"*coin": lambda: coin(.34, 470, .42), "*sol": lambda: sol(3.6), "*COIN": lambda: np.tanh(1.6 * (coin(1.9, 96, .9) + .5 * sol(1.9)))}


def mots(al, t, a, fin):
    """les mots et leurs temps, sans les indications de jeu entre crochets"""
    L, m, dans = [], None, False
    for c, p, q in zip(al["characters"], al["character_start_times_seconds"], al["character_end_times_seconds"]):
        dans = dans or c == "["
        if dans or c.isspace(): m = None; dans = dans and c != "]"; continue
        if m is None: m = [c, p, q]; L.append(m)
        else: m[0] += c; m[2] = q
    return [[w, round(max(t, t + p - a), 3), round(min(t + q - a, fin), 3)] for w, p, q in L]


def ecrit(L, f, N):
    x = np.zeros(N)
    for d, y in L: i = int(d * SR); y = y[:N - i]; x[i:i + len(y)] += y
    x *= min(1, 10 ** (-3.5 / 20) / np.abs(x).max()); w = wave.open(str(D / f), "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype("<i2").tobytes()); w.close()


t, V, X, M = 0.0, [], [], []
for l, blanc in J["ordre"]:
    t += blanc
    if l[0] == "*":
        y = EFFETS[l](); X.append((t, y)); M.append({"ligne": l, "a": round(t, 3), "b": round(t + len(y) / SR, 3)}); t += .55 if l == "*sol" else len(y) / SR; continue
    f = D / f"{l}_{J['prises'][l]}.mp3"; y = lit(f); e = niveau(y); on = np.where(e > .035 * e.max())[0]; a, b = max(0, on[0] - 1400), min(len(y), on[-1] + 3400)
    z = y[a:b] * 10 ** ((-14.5 if l == "g1" else -17) / 20) / np.sqrt((e[e > .2 * e.max()] ** 2).mean()); z[:400] *= np.linspace(0, 1, 400); z[-2400:] *= np.linspace(1, 0, 2400); fin = t + len(z) / SR
    V.append((t, np.tanh(z * 1.1) / 1.1)); M.append({"ligne": l, "voix": qui[l], "a": round(t, 3), "b": round(fin, 3), "mots": mots(json.loads(f.with_suffix(".json").read_text()), t, a / SR, fin)}); t = fin
N = int((t + .3) * SR); ecrit(V, "voix.wav", N); ecrit(X, "effets.wav", N)
(D / "minutage.json").write_text(json.dumps({"duree": round(N / SR, 3), "lignes": M, "phrases": [{"mots": q["mots"]} for q in M if "mots" in q]}, ensure_ascii=False, indent=1))
for q in M: print("%6.2f %6.2f  %-5s %s" % (q["a"], q["b"], q["ligne"], " ".join(w[0] for w in q.get("mots", []))))

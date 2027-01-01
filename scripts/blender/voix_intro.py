#!/usr/bin/env python3
"""Rinto se présente sur l'ouverture Blender, son prénom est couvert par un bip : python3 scripts/blender/voix_intro.py <dossier des prises> <film.mp4> <son.m4a> <sortie.mp4>
Le prénom dit dans la prise est faux et n'est jamais copié dans la sortie. La voix finit avant que le visage soit proche : aucune bouche à caler."""
import os, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
V, FILM, SON, S = sys.argv[1:5]; SR = 48000; R = Path(__file__).resolve().parents[2]; F = lambda t: ImageFont.truetype(str(R / "video/public/fonts/InterDisplay-Black.otf"), t)
def lit(f, n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-ac", str(n), "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float).reshape(-1, n)
def moy(y, k): c = np.cumsum(np.r_[np.zeros(k // 2 + 1), y, np.zeros(k)]); return ((c[k:] - c[:-k]) / k)[:len(y)]  # moyenne glissante centrée
A, B, COUPE, BIP = .35, 4.35, 2.74, .72  # début des deux prises, fin de « c'est » dans la première, durée du bip
m = lit(SON, 2); N = len(m); x = np.zeros(N)
def pose(y, t, g=1.0):
    i = int(t * SR); y = y * g; k = int(.012 * SR); y[:k] *= np.linspace(0, 1, k); y[-k:] *= np.linspace(1, 0, k); x[i:i + len(y)] += y
a, b = lit(f"{V}/intro_adrien_5.mp3", 1)[:, 0], lit(f"{V}/intro2_adrien_5.mp3", 1)[:, 0]
def niveau(y): e = np.sqrt(np.maximum(moy(y ** 2, 1920), 0)); return 10 ** (-15 / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
g = niveau(a); pose(a[:int(COUPE * SR)].copy(), A, g); pose(b.copy(), B, niveau(b)); t = np.arange(int(BIP * SR)) / SR; pose(np.sin(2 * np.pi * 1000 * t), A + COUPE + .01, .17)
x = np.tanh(x * 1.15) / 1.15; e = np.sqrt(np.maximum(moy(x ** 2, 4800), 0)) > .01; k = int(.35 * SR); d = moy(e.astype(float), k); d = np.clip(d * 2.2, 0, 1)
fond = m * (1 - .70 * d)[:, None]; y = fond + x[:, None]; y *= min(1, 10 ** (-3.6 / 20) / np.abs(y).max()); dB = lambda z: 10 * np.log10((z ** 2).mean() + 1e-12)
print("voix %.1f dB, fond sous la voix %.1f dB, crête %.2f dBFS" % (dB(x[e]), dB(fond[e]), 20 * np.log10(np.abs(y).max())))
# sous-titres au même style que l'épisode ; None = le mot censuré
G = [([("Salut.", .20)], A, .80), ([("Moi,", 1.15), ("mon", 1.72), ("nom,", 1.92)], A, 2.45), ([("c'est", 2.50), (None, COUPE)], A, COUPE + BIP + .25), ([("T'as", .14), ("pas", .26), ("entendu ?", .44)], B, 1.05), ([("C'est", 1.36), ("normal.", 1.52)], B, 2.35)]
T = Path(tempfile.mkdtemp()); E, fl, n = [], "", 1
for M, o, fin in G:
    for i in range(len(M)):
        im = Image.new("RGBA", (1080, 1920)); D = ImageDraw.Draw(im); f = F(96); L = [f.getlength(w) if w else 330 for w, _ in M]; c = 540 - (sum(L) + 25 * (len(L) - 1)) / 2
        for j, (w, _) in enumerate(M):
            if w: D.text((c, 1475), w, font=f, fill="#39ffb0" if j <= i else (225, 228, 245, 215), stroke_width=13, stroke_fill="#07070f", anchor="ls")
            elif j <= i: D.rounded_rectangle((c, 1385, c + 330, 1492), 16, fill="#07070f", outline="#39ffb0", width=7); D.text((c + 165, 1438), "BIIIP", font=F(66), fill="#39ffb0", anchor="mm")
            c += L[j] + 25
        im = im.crop((0, 1340, 1080, 1540)); im.save(T / f"{n}.png"); E += ["-i", str(T / f"{n}.png")]; u, v = o + M[i][1] - .03, o + (M[i + 1][1] - .03 if i + 1 < len(M) else fin); fl += f"[{'0:v' if n == 1 else 'v%d' % (n - 1)}][{n}:v]overlay=0:1340:enable='gte(t,{u:.3f})*lt(t,{v:.3f})'[v{n}];"; n += 1
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", FILM, *E, "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-filter_complex", fl[:-1], "-map", f"[v{n - 1}]", "-map", f"{n}:a", "-c:v", "libx264", "-preset", "fast", "-crf", os.environ.get("CRF", "19"), "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "aac", "-b:a", "256k", "-t", "20", "-movflags", "+faststart", S], input=y.astype("<f4").tobytes(), check=True)

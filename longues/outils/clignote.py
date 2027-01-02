"""Cherche les images qui clignotent (un grand aplat qui change puis revient en moins d'une demi-seconde). python clignote.py film.mp4 …"""
import subprocess, sys, numpy as np
for f in sys.argv[1:]:
    b = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", f, "-vf", "scale=48:27", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    a = np.frombuffer(b, np.uint8).reshape(-1, 27, 48, 3).astype(np.int16); n = len(a); bad = np.zeros(n, bool)
    d1 = np.abs(a[1:] - a[:-1]).max(3); saut = (d1 > 30).mean((1, 2))
    for i in np.where(saut > 0.06)[0]:
        M = d1[i] > 30
        for k in range(1, 16):
            if i + 1 + k >= n: break
            if np.abs(a[i + 1 + k] - a[i]).max(2)[M].mean() < 9: bad[i + 1:i + 1 + k] = True; break
    L = np.where(bad)[0]; G = []
    for i in L: (G[-1].append(i) if G and i - G[-1][-1] < 45 else G.append([i]))
    print(f, n, "images ;", len(L), "suspectes ;", " ".join(f"{g[0]/30:.1f}s({len(g)})" for g in G[:25]), flush=True)

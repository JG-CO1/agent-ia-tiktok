"""Cherche les images presque vides (un objet bouche l'écran) dans un film livré : uni.py 005 …"""
import glob, subprocess, sys
import numpy as np
for n in sys.argv[1:]:
    f = [g for g in glob.glob(f"../videos/shorts-janvier-2027/{n}_*/*.mp4") if "SANS_MUSIQUE" not in g][0]
    d = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "fps=15,scale=36:64", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout
    a = np.frombuffer(d, np.uint8).reshape(-1, 64, 36, 3).astype(float); h = a[:, :44]  # sans la bande des sous-titres
    med = np.median(h.reshape(len(h), -1, 3), axis=1)[:, None, None]; part = (np.abs(h - med).max(-1) < 22).mean((1, 2)); vide = part > .8; i = 0
    while i < len(vide):
        if vide[i]:
            j = i
            while j < len(vide) and vide[j]: j += 1
            print(n, f"{i/15:.2f} à {j/15:.2f} s, {part[i:j].max():.0%} d'une seule couleur"); i = j
        i += 1
    print(n, "vu")

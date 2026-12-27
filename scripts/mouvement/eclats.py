"""Compte les éclats de lumière, point par point : part de l'écran qui clignote plus de 3 fois dans une même seconde (limite : 25 %).
   python3 scripts/mouvement/eclats.py video.mp4"""
import subprocess, sys
import numpy as np
n, d = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=r_frame_rate", "-of", "default=nk=1:nw=1", sys.argv[1]], capture_output=True, text=True).stdout.split()[0].split("/"); fps = int(n) / int(d); s = int(round(fps))
g = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vf", "scale=64:36,format=gray", "-f", "rawvideo", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, np.uint8).reshape(-1, 36, 64) / 255.0; L = g ** 2.2
# une montée puis une descente d'au moins 0,10 de luminance relative, la plus sombre sous 0,80 = un éclat
ext = L[0].copy(); sens = np.zeros_like(ext); tr = np.zeros(L.shape, bool)
for i in range(1, len(L)):
    x = L[i]; up = (x - ext >= 0.10) & (ext < 0.8) & (sens != 1); dn = (ext - x >= 0.10) & (x < 0.8) & (sens != -1); tr[i] = up | dn; sens[up] = 1; sens[dn] = -1
    ext = np.where(up | dn, x, np.where(sens == 1, np.maximum(ext, x), np.where(sens == -1, np.minimum(ext, x), ext)))
c = np.cumsum(tr, 0); w = c.copy(); w[s:] = c[s:] - c[:-s]; part = (w >= 7).mean((1, 2)); i = int(part.argmax()); print(f"{len(L)} images ; plus de 3 éclats dans la même seconde sur {100 * part[i]:.1f} % de l'écran au pire (à {i / fps:.2f} s) ; limite 25 %")
# deuxième lecture, celle des règles d'accessibilité (WCAG 2.3.1) : un flash = une montée ET une descente vues EN MÊME TEMPS sur au moins 25 % de l'écran ; jamais plus de 3 dans une seconde
m = max(1, int(round(0.05 * fps))); S = np.zeros(L.shape, np.int8); ext = L[0].copy(); sens = np.zeros_like(ext)
for i in range(1, len(L)):
    x = L[i]; up = (x - ext >= 0.10) & (ext < 0.8) & (sens != 1); dn = (ext - x >= 0.10) & (x < 0.8) & (sens != -1); S[i][up] = 1; S[i][dn] = -1; sens[up] = 1; sens[dn] = -1
    ext = np.where(up | dn, x, np.where(sens == 1, np.maximum(ext, x), np.where(sens == -1, np.minimum(ext, x), ext)))
# (une bascule n'est comptée qu'une fois : après elle, la fenêtre de 0,05 s repart de l'image suivante)
ev, dernier, vu = [], 0, -1
for i in range(1, len(L)):
    for k in (1, -1):
        if k != dernier and (S[max(vu + 1, i - m + 1):i + 1] == k).any(0).mean() >= 0.25: ev.append(i / fps); dernier, vu = k, i; break
n = max([sum(1 for b in ev if a <= b < a + 1) for a in ev] or [0]); print(f"vrais flashs simultanés sur un quart de l'écran : {n // 2} au plus dans une même seconde ({len(ev)} bascules en tout) ; limite 3"); print("   instants :", *[f"{e:.2f}" for e in ev])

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

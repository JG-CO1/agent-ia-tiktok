"""Cherche les sauts d'image à l'intérieur des plans, et mesure le mouvement de l'ouverture : sauts.py <dossier des tranches>"""
import glob, subprocess, sys
import numpy as np
D = sys.argv[1]; L = [l.rstrip().rsplit(" ", 2) for l in open(D + "/liste.txt")]; T = {round(float(l[1]) * 30): l[0] for l in L}; O = []; fig = []
for f in sorted(glob.glob(D + "/[0-9]*.mp4")):
    a = int(f[-8:-4]); r = subprocess.run(["ffmpeg", "-v", "error", "-i", f, "-vf", "crop=iw:ih*0.60:0:0,scale=54:58:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout
    x = np.frombuffer(r, np.uint8).reshape(-1, 58, 54).astype(float); d = np.abs(np.diff(x, axis=0)).mean((1, 2))
    if a < 300: O += list(d)
    for i in range(len(d)):
        v = np.r_[d[max(0, i - 4):i], d[i + 1:i + 5]]
        if len(v) and d[i] > 3.0 and d[i] > 2.6 * np.median(v) + 1: print("saut", T.get(a, a), "image", a + i + 1, "%.1f contre %.1f" % (d[i], np.median(v)))
    if np.median(d) < .15: fig.append((T.get(a, a), round(float(np.median(d)), 2)))
print("plans presque figés :", fig); print("ouverture, écart moyen d'une image à l'autre : %.1f" % np.mean(O[:300]))

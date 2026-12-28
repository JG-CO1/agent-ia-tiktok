"""Planche de contrôle d'un combat : deux bonshommes de fil, de côté. planche(R, [T…], fichier, colonnes)"""
from PIL import Image, ImageDraw
from capture import *
COUL = {"mael": ((235, 95, 20), (150, 50, 0)), "iris": ((20, 165, 200), (0, 80, 120))}
ECHELLE = {}
def _g(P, a):
    e = ECHELLE.get(a, 1.0); b = P[0][:, :1] * [1, 0, 1]; return (b + e * (P[0] - b), {k: b[:, 0] + e * (z - b[:, 0]) for k, z in P[1].items()})
def planche(R, Ts, f, col=8, W=230, H=190, ech=68, marques=(), vue=0.0):
    n = len(Ts); im = Image.new("RGB", (W * col, H * ((n + col - 1) // col)), "white"); d = ImageDraw.Draw(im); P = {a: (lambda p, D: (p, bouts(D, p)))(pose(D, H0), D) for a, (D, H0) in R.items()}; P = {a: _g(P[a], a) for a in P}; ca, sa = np.cos(vue), np.sin(vue)
    for k, T in enumerate(Ts):
        ox, oy = W * (k % col), H * (k // col); i = lambda a: min(int(round(T * FPS)), len(P[a][0]) - 1); cx = np.mean([P[a][0][i(a), 0] for a in P], 0); q = lambda p: (ox + W / 2 + ((p[0] - cx[0]) * ca + (p[2] - cx[2]) * sa) * ech, oy + H - 16 - p[1] * ech + (-(p[0] - cx[0]) * sa + (p[2] - cx[2]) * ca) * 9); d.rectangle([ox, oy, ox + W - 1, oy + H - 1], outline=(220, 220, 220)); d.line([ox, oy + H - 16, ox + W, oy + H - 16], fill=(190, 190, 190))
        for a, (p, b) in P.items():
            x = p[i(a)]; c1, c2 = COUL[a]
            for j in range(1, 22): d.line([q(x[j]), q(x[PAR[j]])], fill=c2 if J[j][-1] == "D" else c1, width=6 if j < 6 else 5)
            for m, z in b.items(): d.line([q(x[I[BOUTS[m][0]]]), q(z[i(a)])], fill=c2 if m[-1] == "D" else c1, width=6)
            h = q((x[I["tete"]] + b["crane"][i(a)]) / 2); d.ellipse([h[0] - 13, h[1] - 14, h[0] + 13, h[1] + 14], fill=c1)
        for m in marques:
            if abs(m["T"] - T) < 0.005: z = q(m["p"]); d.ellipse([z[0] - 5, z[1] - 5, z[0] + 5, z[1] + 5], outline=(255, 0, 0), width=2)
        d.text((ox + 4, oy + 3), f"{T:.2f}", fill="black")
    im.save(f, quality=82)

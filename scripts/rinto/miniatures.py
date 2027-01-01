#!/usr/bin/env python3
"""Gros titres, cercle et flèche sur les images de video/rinto/minia.ts : python3 scripts/rinto/miniatures.py <m1.jpg> <m2.jpg> <dossier de sortie>"""
import re, sys
from PIL import ImageChops, ImageFilter, ImageOps
from pathlib import Path
# les outils de dessin de « Coin. » (titre, dessin, cercle, fleche, ouvre), sans la partie qui fabrique ses miniatures
R = Path(__file__).resolve().parents[1] / "shorts/coin_miniatures.py"; exec(compile(re.split(r"(?m)^S = ", R.read_text())[0].replace("__file__", repr(str(R))), str(R), "exec"))
S = Path(sys.argv[3])
def yeux(im, L, r):
    """les yeux de Brik deviennent rouges et luisent : le blanc en rouge vif, la pupille reste noire"""
    m = Image.new("L", im.size); d = ImageDraw.Draw(m)
    for x, y in L: d.ellipse([x - r[0], y - r[1], x + r[0], y + r[1]], fill=255)
    g = ImageOps.grayscale(im); im.paste(Image.merge("RGB", (g.point(lambda v: min(255, int(v * 1.9))), g.point(lambda v: max(0, v - 205) * 3), g.point(lambda v: max(0, v - 215) * 3))), (0, 0), m)
    h = m.filter(ImageFilter.GaussianBlur(34)); return ImageChops.screen(im, Image.merge("RGB", (h, h.point(lambda v: v // 9), h.point(lambda v: v // 12))))
A = ouvre(sys.argv[1]); dessin(A, lambda d: (cercle(d, (662, 1528), (388, 232)), fleche(d, (50, 1850), (305, 1715)))); titre(A, [("NE LIS PAS", 220, "white"), ("ÇA !!", 300, JAUNE)], 130, 3); A.save(S / "miniature_1.jpg", quality=90)
B = yeux(ouvre(sys.argv[2]), [(442, 517), (600, 503)], (43, 51)); dessin(B, lambda d: fleche(d, (960, 1300), (700, 1420))); titre(B, [("1 CONTRE", 220, "white"), ("312 ?!", 290, JAUNE)], 640, 4); B.save(S / "miniature_2.jpg", quality=90)

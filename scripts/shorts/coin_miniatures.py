#!/usr/bin/env python3
"""Pose les gros titres, le cercle et la flèche sur les images de coin_minia.py (après finition.py) : python3 scripts/shorts/coin_miniatures.py <m1.jpg> <m2.jpg> <dossier de sortie>"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont
NOIR, JAUNE, ROUGE = (14, 4, 18), (255, 226, 20), (255, 28, 36); K = 2
P = lambda t: ImageFont.truetype(str(Path(__file__).resolve().parents[2] / "video/public/fonts/InterDisplay-Black.otf"), t)
def titre(im, lignes, y, angle):
    q = Image.new("RGBA", (1080, 700)); d = ImageDraw.Draw(q); h = 150
    for i, (t, taille, c) in enumerate(lignes):
        while P(taille).getlength(t) > 940: taille -= 4
        h += int(taille * .56) if i else 0
        d.text((540, h + 14), t, font=P(taille), fill=NOIR, stroke_width=26, stroke_fill=NOIR, anchor="mm"); d.text((540, h), t, font=P(taille), fill=c, stroke_width=18, stroke_fill=NOIR, anchor="mm"); h += int(taille * .56)
    q = q.rotate(angle, Image.BICUBIC, center=(540, 230)); im.paste(q, (0, y), q)
def dessin(im, f):
    q = Image.new("RGBA", (1080 * K, 1920 * K)); f(ImageDraw.Draw(q)); q = q.resize((1080, 1920), Image.LANCZOS); im.paste(q, (0, 0), q)
def cercle(d, c, r):
    for e, w, col in ((10, 42, NOIR), (0, 22, ROUGE)): d.ellipse([(c[0] - r[0] - e) * K, (c[1] - r[1] - e) * K, (c[0] + r[0] + e) * K, (c[1] + r[1] + e) * K], outline=col, width=w * K)
def fleche(d, a, b):
    t = math.atan2(b[1] - a[1], b[0] - a[0]); u = (math.cos(t), math.sin(t)); n = (-u[1], u[0]); p = lambda o, x, y: ((o[0] + u[0] * x + n[0] * y) * K, (o[1] + u[1] * x + n[1] * y) * K)
    for e, col in ((14, NOIR), (0, ROUGE)): d.polygon([p(a, -e, 30 + e), p(b, -105 - e, 30 + e), p(b, -105 - e, 82 + e * 1.8), p(b, e * 1.9, 0), p(b, -105 - e, -82 - e * 1.8), p(b, -105 - e, -30 - e), p(a, -e, -30 - e)], fill=col)
def ouvre(f): return ImageEnhance.Contrast(ImageEnhance.Color(Image.open(f).convert("RGB")).enhance(1.30)).enhance(1.10)
S = Path(sys.argv[3])
A = ouvre(sys.argv[1]); dessin(A, lambda d: (cercle(d, (812, 1412), (252, 282)), fleche(d, (215, 1735), (548, 1560)))); titre(A, [("NE LE TOUCHE", 190, "white"), ("PAS !!", 250, JAUNE)], 160, 3); A.save(S / "miniature_1_emotion.jpg", quality=90)
B = ouvre(sys.argv[2]); dessin(B, lambda d: fleche(d, (960, 1450), (670, 1625))); titre(B, [("C'EST QUOI", 210, "white"), ("ÇA ?!", 330, JAUNE)], 800, 4); B.save(S / "miniature_2_mystere.jpg", quality=90)
q = Image.new("RGB", (1080, 960)); q.paste(A.resize((540, 960)), (0, 0)); q.paste(B.resize((540, 960)), (540, 0)); q.save(S / "planche.png")

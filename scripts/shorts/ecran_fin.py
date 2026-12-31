#!/usr/bin/env python3
"""Écran de fin cartoon J'aime / S'abonner / Partager, réutilisable pour chaque Short.
python3 scripts/shorts/ecran_fin.py <dernière image du film> <mascotte.png> <mascotte bouche ouverte.png> <dossier> <premier numéro> [bulle]   → 86 images à 24 i/s (3,6 s), numérotées à la suite du film"""
import math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
F0, M0, M1, D, n0 = sys.argv[1], sys.argv[2], sys.argv[3], Path(sys.argv[4]), int(sys.argv[5]); BULLE = sys.argv[6] if len(sys.argv) > 6 else "Coin !"
W, H, N, K = 1080, 1920, 86, 2; police = lambda t: ImageFont.truetype(str(Path(__file__).resolve().parents[2] / "video/public/fonts/InterDisplay-Black.otf"), t); ENCRE = (30, 16, 40)
def rebond(u): return 0 if u <= 0 else 1 - math.exp(-9 * u) * math.cos(13 * u)
def colle(fond, im, c, s=1.0, r=0.0):
    if s <= .02: return
    q = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS).rotate(r, Image.BICUBIC, expand=True); fond.alpha_composite(q, (int(c[0] - q.width / 2), int(c[1] - q.height / 2))) if c[0] - q.width / 2 >= 0 and c[1] - q.height / 2 >= 0 else fond.paste(q, (int(c[0] - q.width / 2), int(c[1] - q.height / 2)), q)
def vignette(im):
    """autocollant : la mascotte cernée d'encre puis de blanc"""
    im = ImageOps.expand(im, 30, (0, 0, 0, 0)); a = im.getchannel("A"); q = Image.new("RGBA", im.size)
    for t, c in ((27, "white"), (11, ENCRE)): q.paste(c, (0, 0), a.filter(ImageFilter.MaxFilter(t)).filter(ImageFilter.GaussianBlur(1.2)))
    q.alpha_composite(im); return q
def bouton(texte, coul, icone):
    im = Image.new("RGBA", (860 * K, 210 * K)); d = ImageDraw.Draw(im); k = lambda *a: [v * K for v in a]; d.rounded_rectangle(k(14, 26, 846, 200), 80 * K, fill=ENCRE); d.rounded_rectangle(k(14, 10, 846, 184), 80 * K, fill=coul, outline=ENCRE, width=10 * K); d.rounded_rectangle(k(60, 26, 800, 58), 16 * K, fill=tuple(min(255, c + 60) for c in coul)); d.ellipse(k(36, 28, 174, 166), fill="white", outline=ENCRE, width=8 * K); c = (105, 97)
    if icone == "coeur": d.polygon([(int((c[0] + 2.9 * 16 * math.sin(t) ** 3) * K), int((c[1] - 2 - 2.9 * (13 * math.cos(t) - 5 * math.cos(2 * t) - 2 * math.cos(3 * t) - math.cos(4 * t))) * K)) for t in [i * math.pi / 40 for i in range(80)]], fill=(240, 40, 80))
    if icone == "cloche": d.pieslice(k(71, 54, 139, 130), 180, 360, fill=(255, 180, 20)); d.polygon(k(71, 91, 139, 91, 148, 120, 62, 120), fill=(255, 180, 20)); d.ellipse(k(94, 114, 116, 136), fill=(255, 180, 20)); d.ellipse(k(97, 46, 113, 62), fill=(255, 180, 20))
    if icone == "fleche": d.polygon(k(112, 56, 152, 92, 112, 128, 112, 107, 92, 107, 66, 130, 72, 100, 92, 78, 112, 78), fill=(40, 130, 255))
    f = police(82 * K); d.text((505 * K, 97 * K), texte, font=f, fill="white", stroke_width=9 * K, stroke_fill=ENCRE, anchor="mm"); return im.resize((860, 210), Image.LANCZOS)
B = [(bouton("J'AIME", (240, 60, 96), "coeur"), 890, .68), (bouton("S'ABONNER", (255, 120, 20), "cloche"), 1110, 1.08), (bouton("PARTAGER", (40, 140, 250), "fleche"), 1330, 1.48)]
bul = Image.new("RGBA", (430, 230)); d = ImageDraw.Draw(bul); d.polygon([(90, 150), (40, 226), (170, 170)], fill="white", outline=ENCRE, width=9); d.ellipse((8, 8, 422, 182), fill="white", outline=ENCRE, width=9); d.polygon([(98, 150), (62, 204), (160, 166)], fill="white"); d.text((215, 93), BULLE, font=police(84), fill=ENCRE, anchor="mm")
film = Image.open(F0).convert("RGBA").resize((W, H)); m0, m1 = (vignette(Image.open(p).convert("RGBA")) for p in (M0, M1)); D.mkdir(parents=True, exist_ok=True)
for i in range(N):
    t = i / 24; im = Image.new("RGBA", (W, H), (255, 205, 40, 255)); d = ImageDraw.Draw(im)
    for k in range(12): a = math.radians(k * 30 + t * 14); d.polygon([(540, 530)] + [(540 + 2200 * math.cos(a + q), 560 + 2200 * math.sin(a + q)) for q in (0, math.radians(15))], fill=(255, 222, 92, 255))
    s = rebond(t - .25); ouvert = any(q <= t < q + .20 for q in (2.35, 2.65)); y = 500 - 26 * abs(math.sin(t * 5.2)); d.ellipse((320, 752, 760, 812), fill=(226, 168, 20, 255)); colle(im, m1 if ouvert else m0, (540, y), s, 5 * math.sin(t * 5.2))
    for b, yb, q in B: v = t - q; colle(im, b, (540, yb), rebond(v) * (1 + .03 * math.sin(max(0, v) * 6)), 0)
    if t > 2.33: colle(im, bul, (848, 235), rebond(t - 2.33))
    f = min(1, t / .42); im = Image.blend(film, im, f * f * (3 - 2 * f)); im.convert("RGB").save(D / ("%04d.jpg" % (n0 + i)), quality=94)

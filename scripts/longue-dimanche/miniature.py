#!/usr/bin/env python3
"""
Miniature YouTube 16:9 (1280×720, JPG < 2 Mo) de la vidéo longue : « 10 RÈGLES / QUI DÉRAPENT ».
100 % local : rendu 3D brut du moteur du projet (masque nacré fissuré en gros plan, fond vert incrustable) + Pillow/numpy.
Régénération :
  cp videos/video-12-masques/assets/minutage.json histoires/sorties/masques/minutage.json
  NODE_USE_ENV_PROXY=1 RENDER_CONCURRENCY=1 npx tsx scripts/histoire.ts miniature masques scripts/miniatures/lot5_masques_cam_a.json
  python3 scripts/longue-dimanche/miniature.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

RACINE = Path(__file__).resolve().parents[2]
BRUT = RACINE / "histoires/sorties/masques/miniature-brut-a.png"
SORTIE = RACINE / "videos/lot11/VIDEO_LONGUE_DIMANCHE/miniature.jpg"
W, H = 1280, 720
POLICE = "/usr/share/fonts/opentype/inter/Inter-Black.otf"
JAUNE, ORANGE, ROUGE = (255, 218, 40), (255, 130, 30), (255, 60, 60)


def police(t):
    return ImageFont.truetype(POLICE, int(t))


# ---------- fond : violet nuit à gauche, lueur rouge-orange derrière le visage, skyline en blocs
xx, yy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
fond = np.zeros((H, W, 3), np.float32)
fond[:] = np.array([20, 8, 52]) * (1 - yy[..., None] / H) + np.array([56, 14, 70]) * (yy[..., None] / H)
d = np.clip(1 - np.hypot((xx - 930) / 560, (yy - 380) / 520), 0, 1) ** 1.4
fond += d[..., None] * np.array([255, 96, 24], np.float32) * 0.95
d2 = np.clip(1 - np.hypot((xx - 120) / 420, (yy - 700) / 360), 0, 1) ** 1.8
fond += d2[..., None] * np.array([30, 120, 255], np.float32) * 0.35
base = Image.fromarray(np.clip(fond, 0, 255).astype(np.uint8)).convert("RGBA")
rng = np.random.default_rng(31)
ov = Image.new("RGBA", (W, H), (0, 0, 0, 0))
od = ImageDraw.Draw(ov)
x = -30
while x < W:
    w = int(rng.integers(70, 150))
    h = int(rng.integers(90, 250))
    od.rectangle([x, H - h, x + w, H], fill=(16, 6, 34, 255))
    for wy in range(H - h + 16, H - 14, 34):
        for wx in range(x + 10, x + w - 16, 28):
            if rng.random() < 0.3:
                od.rectangle([wx, wy, wx + 12, wy + 18], fill=(255, 214, 110, 235))
    x += w + int(rng.integers(0, 10))
base.alpha_composite(ov)

# ---------- le masque (rendu brut incrusté : fond vert retiré, liseré vert neutralisé)
brut = Image.open(BRUT).convert("RGB")
a = np.asarray(brut).astype(np.float32)
r, g, b = a[..., 0], a[..., 1], a[..., 2]
exces = g - np.maximum(r, b)
alpha = 1 - np.clip((exces - 40) / 90.0, 0, 1)
g2 = np.minimum(g, np.maximum(r, b) + 12)  # despill
a2 = np.stack([r, g2, b], axis=-1)
face = Image.fromarray(np.dstack([a2, alpha * 255]).astype(np.uint8), "RGBA").crop((60, 100, 1080, 1500))
S = 0.64
face = face.resize((int(face.width * S), int(face.height * S)), Image.LANCZOS)
ox, oy = 690, -50
# ombre portée + lueur de contour chaude
sil = face.getchannel("A")
ombre = Image.new("RGBA", (W, H), (0, 0, 0, 0))
ombre.paste((10, 0, 20, 190), (ox - 14, oy + 14), sil)
base.alpha_composite(ombre.filter(ImageFilter.GaussianBlur(14)))
lueur = Image.new("RGBA", (W, H), (0, 0, 0, 0))
lueur.paste((255, 170, 60, 255), (ox, oy), sil.filter(ImageFilter.MaxFilter(9)))
base.alpha_composite(lueur.filter(ImageFilter.GaussianBlur(16)))
cal = Image.new("RGBA", (W, H), (0, 0, 0, 0))
cal.paste(face, (ox, oy), face)
base.alpha_composite(cal)


# ---------- texte (3 à 5 mots, énorme, contraste maximal)
def texte(im, txt, taille, fill, xy, contour=14, largeur_max=None):
    f = police(taille)
    if largeur_max and f.getlength(txt) > largeur_max:
        f = police(taille * largeur_max / f.getlength(txt))
    ImageDraw.Draw(im).text(xy, txt, font=f, fill=fill, stroke_width=contour, stroke_fill=(8, 2, 16))
    return f


txt = Image.new("RGBA", (W, H), (0, 0, 0, 0))
f1 = texte(txt, "10", 400, JAUNE, (38, -62), contour=18)
texte(txt, "RÈGLES", 158, (255, 255, 255), (36, 300), contour=14, largeur_max=640)
texte(txt, "QUI DÉRAPENT", 96, ORANGE, (40, 468), contour=11, largeur_max=640)
glow = txt.filter(ImageFilter.GaussianBlur(10))
base.alpha_composite(glow)
base.alpha_composite(txt)

SORTIE.parent.mkdir(parents=True, exist_ok=True)
rgb = base.convert("RGB")
# légère accentuation du contraste et de la saturation (lisibilité en petit format)
arr = np.asarray(rgb).astype(np.float32)
arr = np.clip((arr - 128) * 1.08 + 128, 0, 255).astype(np.uint8)
Image.fromarray(arr).save(SORTIE, quality=92, optimize=True)
print("miniature :", SORTIE, SORTIE.stat().st_size // 1024, "Ko")

"""
Miniature de la vidéo longue Jordan (lot 17) — 1280×720, JPG < 2 Mo, 100 % local.
Éléments : rendus 3D bruts du moteur (voir scripts/miniatures/lot17_jordan_*.json) + Pillow/numpy. Aucun logo, aucune photo.
  flock /tmp/rendu.lock env RENDER_CONCURRENCY=1 NODE_USE_ENV_PROXY=1 npx tsx scripts/histoire.ts miniature sportif-jordan scripts/miniatures/lot17_jordan_<nom>.json
  pour <nom> dans : tir2 (silhouette blocs en plein saut, tir), salle (six trophées stylisés)
  python3 scripts/miniatures/lot17_jordan.py
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

BRUT = Path("histoires/sorties/sportif-jordan")
SORTIE = Path("videos/lot17/VIDEO_LONGUE_JORDAN/miniature.jpg")
POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"
W, H = 1280, 720

tir = Image.open(BRUT / "miniature-brut-tir2.png").convert("RGB").resize((W, H), Image.LANCZOS)
salle = Image.open(BRUT / "miniature-brut-salle.png").convert("RGB")
# bandeau haut : les six trophées (recadrés sur la rangée), fondu vers le tir ; il masque aussi le tableau d'affichage
bande = salle.crop((60, 130, 1860, 500)).resize((W, int(370 * W / 1800)), Image.LANCZOS)  # 1280 × 263
bh = bande.size[1]
mv = np.ones(bh, np.float32)
mv[int(bh * 0.55):] = np.linspace(1, 0, bh - int(bh * 0.55), dtype=np.float32)
b = np.asarray(tir).astype(np.float32)
bb = np.asarray(bande).astype(np.float32) * 1.05
b[:bh] = bb * mv[:, None, None] + b[:bh] * (1 - mv[:, None, None])
im = b
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
r = np.sqrt(((xx - W / 2) / (W * 0.62)) ** 2 + ((yy - H / 2) / (H * 0.7)) ** 2)
im = im * (1 - 0.35 * np.clip(r - 0.55, 0, 1))[..., None]
# assombrit le bas pour la lisibilité du texte
im = im * (1 - 0.45 * np.clip((yy - 430) / 290, 0, 1))[..., None]
im = np.clip((im - 128) * 1.08 + 128, 0, 255)
base = Image.fromarray(im.astype(np.uint8)).convert("RGBA")

def texte(base, ligne, x0, y0, hauteur, fill, halo):
    taille = int(hauteur / 0.73)
    f = ImageFont.truetype(POLICE, taille)
    pad = int(taille * 0.5)
    tmp = ImageDraw.Draw(Image.new("L", (10, 10)))
    lw = int(tmp.textlength(ligne, font=f))
    sz = (lw + 2 * pad, int(taille * 1.3) + 2 * pad)
    m = Image.new("L", sz, 0)
    ImageDraw.Draw(m).text((pad, pad), ligne, font=f, fill=255)
    cm = m.filter(ImageFilter.MaxFilter(2 * max(4, int(taille * 0.07)) + 1))
    out = Image.new("RGBA", sz, (0, 0, 0, 0))
    ombre = Image.new("RGBA", sz, (0, 0, 0, 0)); ombre.putalpha(cm.filter(ImageFilter.GaussianBlur(8)).point(lambda v: int(v * 0.9)))
    out.alpha_composite(ombre, (6, 10))
    h = Image.new("RGBA", sz, (*halo, 0)); h.putalpha(cm.filter(ImageFilter.GaussianBlur(taille * 0.2)).point(lambda v: int(v * 0.8)))
    out = Image.alpha_composite(out, h)
    c = Image.new("RGBA", sz, (12, 8, 24, 255)); c.putalpha(cm); out = Image.alpha_composite(out, c)
    g = np.zeros((sz[1], sz[0], 3), np.uint8)
    for j in range(sz[1]):
        t = min(1, max(0, (j - pad) / max(1, taille * 0.9)))
        g[j, :, :] = [int(fill[0][k] * (1 - t) + fill[1][k] * t) for k in range(3)]
    fl = Image.fromarray(g).convert("RGBA"); fl.putalpha(m); out = Image.alpha_composite(out, fl)
    base.alpha_composite(out, (int(x0 - pad), int(y0 - pad)))
    return base, lw

base, _ = texte(base, "IL A TOUT", 40, 470, 78, ((255, 255, 255), (230, 230, 240)), (255, 190, 40))
base, _ = texte(base, "DOMINÉ", 40, 574, 100, ((255, 226, 90), (255, 160, 20)), (255, 120, 0))
out = base.convert("RGB")
SORTIE.parent.mkdir(parents=True, exist_ok=True)
out.save(SORTIE, quality=92, optimize=True)
print(SORTIE, out.size, SORTIE.stat().st_size)

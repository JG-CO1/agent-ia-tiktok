"""Outils communs aux miniatures (extraits de lot9_ecole.py) : flou, conversions numpy, incrustation sur fond vert, calques, rampes de couleur."""
import numpy as np
from PIL import Image, ImageFilter

W, H = 1080, 1920
yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)


def flou(m, r):
    return m.filter(ImageFilter.GaussianBlur(r))


def arr(im):
    return np.asarray(im).astype(np.float32)


def img(a):
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def m01(m):
    return np.asarray(m).astype(np.float32) / 255.0


def screen(base, couleur, a):
    c = np.array(couleur, np.float32)
    return 255 - (255 - base) * (1 - np.clip(a, 0, 1)[..., None] * c / 255)


def cle_vert(im):
    """(rgb dévert, alpha 0..1) d'un brut sur fond vert."""
    a = arr(im)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    vert = np.clip((g - np.maximum(r, b) - 25) / 70, 0, 1)
    a[..., 1] = np.where(vert > 0, np.minimum(g, np.maximum(r, b) + 6), g)
    return a, 1 - vert


def calque(im_rgb, alpha):
    """Image RGBA à partir d'un rgb float et d'un alpha 0..1."""
    return Image.fromarray(np.dstack([np.clip(im_rgb, 0, 255), np.clip(alpha, 0, 1) * 255]).astype(np.uint8), "RGBA")


def poser(base, cal, S, ox, oy, rot=0.0, pivot=None):
    """Colle le calque `cal` (RGBA, taille brute) à l'échelle S, translation (ox, oy) du coin haut-gauche, rotation rot (deg, sens horaire)."""
    w, h = cal.size
    g = cal.resize((int(w * S), int(h * S)), Image.LANCZOS)
    if rot:
        g = g.rotate(-rot, resample=Image.BICUBIC, expand=True)
    out = base.convert("RGBA")
    out.alpha_composite(g, (int(ox - (g.size[0] - int(w * S)) / 2), int(oy - (g.size[1] - int(h * S)) / 2)))
    return out.convert("RGB")


def rampe(l, stops):
    xs = [s[0] for s in stops]
    out = np.zeros(l.shape + (3,), np.float32)
    for k in range(3):
        out[..., k] = np.interp(l, xs, [s[1][k] for s in stops])
    return out

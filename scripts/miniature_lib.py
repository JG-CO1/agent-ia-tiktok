"""
Bibliothèque de composition de miniatures (100 % locale : Pillow + numpy).
Entrée : une image brute 1080×1920 rendue par le moteur 3D (`histoire.ts miniature`). Sorties : JPG 1080×1920 ≤ 2 Mo.
Toutes les fonctions travaillent sur des images RGB Pillow 1080×1920.
Zones de sécurité : marges latérales ≥ 8 % (86 px), rien d'essentiel dans les 15 % du bas (y ≥ 1632).
"""
from __future__ import annotations

import io
import math
import random
from pathlib import Path

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageEnhance, ImageFilter, ImageFont

W, H = 1080, 1920
MARGE = int(W * 0.08)  # 86
BAS_INTERDIT = int(H * 0.85)  # 1632
POLICE = "/usr/share/fonts/opentype/inter/InterDisplay-Black.otf"


def charger(chemin: str | Path) -> Image.Image:
    im = Image.open(chemin).convert("RGB")
    if im.size != (W, H):
        im = im.resize((W, H), Image.LANCZOS)
    return im


def recadrer(im: Image.Image, cx: float, cy: float, zoom: float) -> Image.Image:
    """Zoom numérique centré sur (cx, cy) en proportion de l'image (0..1)."""
    w, h = W / zoom, H / zoom
    x0 = min(max(cx * W - w / 2, 0), W - w)
    y0 = min(max(cy * H - h / 2, 0), H - h)
    return im.crop((int(x0), int(y0), int(x0 + w), int(y0 + h))).resize((W, H), Image.LANCZOS)


def etalonner(im: Image.Image, contraste=1.15, saturation=1.1, luminosite=1.0, gamma=1.0, teinte: tuple[int, int, int] | None = None, force_teinte=0.0) -> Image.Image:
    im = ImageEnhance.Contrast(im).enhance(contraste)
    im = ImageEnhance.Color(im).enhance(saturation)
    im = ImageEnhance.Brightness(im).enhance(luminosite)
    if gamma != 1.0:
        a = np.asarray(im).astype(np.float32) / 255.0
        im = Image.fromarray((np.clip(a, 0, 1) ** (1.0 / gamma) * 255).astype(np.uint8))
    if teinte and force_teinte > 0:
        t = Image.new("RGB", im.size, teinte)
        im = ImageChops.blend(im, ImageChops.multiply(im, t), force_teinte)
    return im


def vignette(im: Image.Image, force=0.6, rayon=0.62, cy=0.46) -> Image.Image:
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    d = np.sqrt(((x - W / 2) / (W / 2)) ** 2 + ((y - cy * H) / (H / 2)) ** 2)
    m = np.clip((d - rayon) / (1.25 - rayon), 0, 1) ** 1.6
    a = np.asarray(im).astype(np.float32) * (1 - force * m[..., None])
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def halo(im: Image.Image, x: float, y: float, rayon: float, couleur=(255, 190, 90), alpha=0.7, mode="screen") -> Image.Image:
    """Halo lumineux (gaussien) centré en (x, y) px ; mode « screen » = éclaircit, « multiply » = assombrit."""
    calque = Image.new("RGB", im.size, (0, 0, 0))
    d = ImageDraw.Draw(calque)
    d.ellipse((x - rayon * 0.35, y - rayon * 0.35, x + rayon * 0.35, y + rayon * 0.35), fill=tuple(int(c * alpha) for c in couleur))
    calque = calque.filter(ImageFilter.GaussianBlur(rayon * 0.5))
    if mode == "screen":
        return ImageChops.screen(im, calque)
    return ImageChops.multiply(im, ImageChops.invert(calque))


def faisceau(im: Image.Image, x0: float, y0: float, x1: float, y1: float, largeur0=20, largeur1=260, couleur=(255, 200, 120), alpha=0.35) -> Image.Image:
    """Cône de lumière (projecteur, lampe) de (x0,y0) vers (x1,y1)."""
    calque = Image.new("L", im.size, 0)
    d = ImageDraw.Draw(calque)
    ang = math.atan2(y1 - y0, x1 - x0) + math.pi / 2
    dx0, dy0 = math.cos(ang) * largeur0, math.sin(ang) * largeur0
    dx1, dy1 = math.cos(ang) * largeur1, math.sin(ang) * largeur1
    d.polygon([(x0 - dx0, y0 - dy0), (x0 + dx0, y0 + dy0), (x1 + dx1, y1 + dy1), (x1 - dx1, y1 - dy1)], fill=int(255 * alpha))
    calque = calque.filter(ImageFilter.GaussianBlur(largeur1 * 0.25))
    teinte = Image.new("RGB", im.size, couleur)
    return Image.composite(ImageChops.screen(im, ImageChops.multiply(teinte, Image.merge("RGB", (calque, calque, calque)))), im, calque)


def flou_arriere_plan(im: Image.Image, masque: Image.Image, rayon=9) -> Image.Image:
    """Profondeur de champ : floute ce qui est hors du masque (L, blanc = net)."""
    flou = im.filter(ImageFilter.GaussianBlur(rayon))
    return Image.composite(im, flou, masque)


def masque_ellipse(cx: float, cy: float, rx: float, ry: float, adoucissement=120) -> Image.Image:
    m = Image.new("L", (W, H), 0)
    ImageDraw.Draw(m).ellipse((cx - rx, cy - ry, cx + rx, cy + ry), fill=255)
    return m.filter(ImageFilter.GaussianBlur(adoucissement))


def particules(im: Image.Image, n=160, couleur=(255, 220, 160), graine=1, zone=(0, 0, W, int(H * 0.85)), taille=(1.5, 5.0), alpha=(80, 220)) -> Image.Image:
    rnd = random.Random(graine)
    calque = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(calque)
    for _ in range(n):
        x, y = rnd.uniform(zone[0], zone[2]), rnd.uniform(zone[1], zone[3])
        r = rnd.uniform(*taille)
        d.ellipse((x - r, y - r, x + r, y + r), fill=(*couleur, int(rnd.uniform(*alpha))))
    calque = calque.filter(ImageFilter.GaussianBlur(0.8))
    base = im.convert("RGBA")
    return Image.alpha_composite(base, calque).convert("RGB")


def bruit_film(im: Image.Image, force=6.0, graine=3) -> Image.Image:
    rng = np.random.default_rng(graine)
    a = np.asarray(im).astype(np.float32) + rng.normal(0, force, (H, W, 1))
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))


def _police(taille: int) -> ImageFont.FreeTypeFont:
    return ImageFont.truetype(POLICE, taille)


def texte(
    im: Image.Image,
    lignes: list[str],
    y: int,
    taille: int,
    remplissage=(255, 255, 255),
    contour=(0, 0, 0),
    epaisseur_contour=0.12,
    ombre=(0, 0, 0),
    halo_couleur: tuple[int, int, int] | None = None,
    degrade: tuple[tuple[int, int, int], tuple[int, int, int]] | None = None,
    angle=0.0,
    interligne=1.0,
    espacement=3,
    ombre_decalage=(10, 14),
    x: int | None = None,
) -> tuple[Image.Image, tuple[int, int, int, int]]:
    """Texte massif centré : halo coloré, ombre portée, contour épais, remplissage uni ou dégradé vertical.
    Retourne (image, boîte englobante). Refuse (assert) un texte qui sort des marges de sécurité."""
    f = _police(taille)
    # mesure
    tmp = ImageDraw.Draw(Image.new("L", (10, 10)))
    larg = [sum(int(tmp.textlength(ch, font=f)) + espacement + (int(taille * 0.16) if ch == " " else 0) for ch in l) - espacement for l in lignes]
    hl = int(taille * interligne)
    wbloc, hbloc = max(larg), hl * len(lignes)
    pad = int(taille * 0.95)
    calque = Image.new("RGBA", (wbloc + 2 * pad, hbloc + 2 * pad), (0, 0, 0, 0))
    masque = Image.new("L", calque.size, 0)
    dm = ImageDraw.Draw(masque)
    for i, l in enumerate(lignes):
        px = pad + (wbloc - larg[i]) // 2
        yy = pad + i * hl
        for k, ch in enumerate(l):
            dm.text((px, yy), ch, font=f, fill=255)
            px += int(tmp.textlength(ch, font=f)) + espacement + (int(taille * 0.16) if ch == " " else 0)
    ep = max(2, int(taille * epaisseur_contour))
    contour_m = masque.filter(ImageFilter.MaxFilter(ep * 2 + 1))
    # ombre portée
    ombre_c = Image.new("RGBA", calque.size, (*ombre, 0))
    ombre_c.putalpha(contour_m.filter(ImageFilter.GaussianBlur(10)).point(lambda v: int(v * 0.85)))
    sortie = Image.new("RGBA", calque.size, (0, 0, 0, 0))
    if halo_couleur:
        h = Image.new("RGBA", calque.size, (*halo_couleur, 0))
        h.putalpha(contour_m.filter(ImageFilter.GaussianBlur(taille * 0.28)).point(lambda v: min(255, int(v * 1.2))))
        sortie = Image.alpha_composite(sortie, h)
    decal = Image.new("RGBA", calque.size, (0, 0, 0, 0))
    decal.paste(ombre_c, ombre_decalage, ombre_c)
    sortie = Image.alpha_composite(sortie, decal)
    c = Image.new("RGBA", calque.size, (*contour, 0))
    c.putalpha(contour_m)
    sortie = Image.alpha_composite(sortie, c)
    if degrade:
        g = np.zeros((calque.size[1], calque.size[0], 3), np.uint8)
        for j in range(calque.size[1]):
            t = min(1, max(0, (j - pad) / max(1, hbloc)))
            g[j, :, :] = [int(degrade[0][k] * (1 - t) + degrade[1][k] * t) for k in range(3)]
        rempl = Image.fromarray(g).convert("RGBA")
    else:
        rempl = Image.new("RGBA", calque.size, (*remplissage, 255))
    rempl.putalpha(masque)
    sortie = Image.alpha_composite(sortie, rempl)
    if angle:
        sortie = sortie.rotate(angle, resample=Image.BICUBIC, expand=True)
    x0 = (W // 2 if x is None else x) - sortie.size[0] // 2
    y0 = y - sortie.size[1] // 2
    base = im.convert("RGBA")
    base.alpha_composite(sortie, (x0, y0))
    bbox_utile = sortie.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox() or (0, 0, *sortie.size)
    bb = (x0 + bbox_utile[0], y0 + bbox_utile[1], x0 + bbox_utile[2], y0 + bbox_utile[3])
    return base.convert("RGB"), bb


def verifier_zone(bbox: tuple[int, int, int, int], nom="élément") -> None:
    x0, y0, x1, y1 = bbox
    assert x0 >= MARGE and x1 <= W - MARGE, f"{nom} sort des marges latérales (8 %) : {bbox}"
    assert y1 <= BAS_INTERDIT, f"{nom} descend dans les 15 % du bas : {bbox}"
    assert y0 >= int(H * 0.02), f"{nom} collé en haut : {bbox}"


def exporter(im: Image.Image, chemin: str | Path, max_mo=1.9) -> float:
    """Exporte en JPG 1080×1920 progressif ; baisse la qualité jusqu'à passer sous max_mo. Retourne le poids en Mo."""
    chemin = Path(chemin)
    assert im.size == (W, H), im.size
    for q in range(95, 60, -3):
        buf = io.BytesIO()
        im.convert("RGB").save(buf, "JPEG", quality=q, subsampling=0, optimize=True, progressive=True)
        if buf.tell() <= max_mo * 1024 * 1024:
            chemin.write_bytes(buf.getvalue())
            return buf.tell() / 1024 / 1024
    raise SystemExit("impossible de passer sous la limite de poids")


def texte_adapte(im: Image.Image, lignes: list[str], y: int, taille_max: int, marge_texte=30, **kw) -> tuple[Image.Image, tuple[int, int, int, int], int]:
    """Comme `texte`, mais réduit la taille jusqu'à ce que le bloc (ombre et halo exclus) tienne dans les marges de sécurité
    (+ `marge_texte` px de plus pour que le texte ne soit jamais collé aux bords). Retourne (image, bbox, taille utilisée)."""
    taille = taille_max
    while taille > 40:
        res, bb = texte(im, lignes, y, taille, **kw)
        if bb[0] >= MARGE + marge_texte and bb[2] <= W - MARGE - marge_texte and bb[3] <= BAS_INTERDIT:
            return res, bb, taille
        taille = int(taille * 0.96)
    raise SystemExit("texte trop long pour les marges de sécurité")

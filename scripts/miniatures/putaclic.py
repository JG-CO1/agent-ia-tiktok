"""
Miniatures « putaclic » (Gabriel, 1er janvier 2027) : gros texte rouge en « !!? », rond rouge, flèche rouge, angle abusé, image penchée.
Toujours une chose VRAIE de l'épisode. Images brutes : composition « Affiche » (video/souple/Affiche.tsx), à l'échelle 1.
  COMPO=Affiche npx tsx scripts/mouvement/rendre.ts images <paquet> <dossier> 1 'cam:<JSON>' <nom>
Usage : python3 scripts/miniatures/putaclic.py <dossier des images brutes> [nom…]      (sans image brute : --cams affiche les caméras)
"""
import json, math, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont
sys.path.insert(0, "scripts")
import miniature_lib as L

ROUGE, NOIR, BLANC = (255, 16, 32), (0, 0, 0), (255, 255, 255)
# nom : (fichier, lignes, hauteur du texte, rond (cx, cy, rx, ry), départ de la flèche, penché en degrés, caméra)
M = {
    "1a": ("ep1/miniature", ["IL L'A", "PRISE !!?"], 1500, (385, 925, 150, 150), (900, 840), -7, {"ep": 1, "t": 77, "qui": "elma", "pos": [.9, .2, 2], "vers": [.45, 1.6, -.3], "fov": 88}),
    "1b": ("ep1/miniature_b", ["SON OMBRE", "VIT !!?"], 430, (535, 1510, 270, 150), (900, 1130), 6, {"ep": 1, "t": 111.9}),
    "2a": ("ep2/miniature", ["IL ESQUIVE", "TOUT !!?"], 400, (290, 1040, 220, 210), (700, 1400), 6, {"ep": 2, "t": 31.35, "qui": "plume", "pos": [-1.2, .4, .9], "vers": [.05, 1.3, .45], "fov": 90}),
    "2b": ("ep2/miniature_b", ["IL SOURIT", "!!?"], 1500, (540, 870, 290, 200), (960, 420), -7, {"ep": 2, "t": 88.5}),
    "3a": ("ep3/miniature", ["ELLE PLEURE", "!!?"], 430, (470, 1265, 88, 180), (900, 900), 7, {"ep": 3, "t": 82.9, "qui": "iris", "pos": [.35, 1.2, .95], "vers": [.05, 1.5, 0], "fov": 80}),
    "3b": ("ep3/miniature_b", ["C'EST PAS", "ELLE !!?"], 310, (635, 745, 165, 115), (250, 1180), -7, {"ep": 3, "t": 58.72, "qui": "mael", "pos": [1.3, .15, 1.7], "vers": [.75, 1.25, 0], "fov": 95}),
    "4a": ("ep4/miniature", ["C'EST PAS", "MON OMBRE !!?"], 330, (695, 775, 165, 130), (930, 1180), 6, {"ep": 4, "t": 75.6, "qui": "mael", "pos": [1.3, .15, 1.3], "vers": [-.35, 2.5, -1], "fov": 98}),
    "4b": ("ep4/miniature_b", ["IL EST GRIS", "!!?"], 310, (361, 785, 160, 160), (800, 1010), -6, {"ep": 4, "t": 54.9, "qui": "petite", "pos": [-1, .35, .75], "vers": [.35, 1.1, -.2], "fov": 88}),   # image prise sur la version 1 de l\'épisode : ne pas la refaire à cet instant
    "5a": ("ep5/miniature", ["DERRIÈRE", "TOI !!?"], 330, (290, 1430, 215, 165), (610, 1090), 6, {"ep": 5, "t": 12.95, "qui": "mael", "pos": [.75, .2, -1.0], "vers": [-.1, 1.9, .6], "fov": 98}),   # image prise sur la version 2
    "5b": ("ep5/miniature_b", ["PARS", "!!?"], 400, (520, 985, 190, 170), (860, 1300), -6, {"ep": 5, "t": 4.0, "qui": "elma", "pos": [-.4, .45, 1.25], "vers": [.05, 1.4, 0], "fov": 92}),   # image prise sur la version 1 : ne pas la refaire à cet instant
    "6a": ("ep6/miniature", ["UN SEUL", "DOIGT !!?"], 400, (565, 1000, 135, 125), (905, 1400), 6, {"ep": 6, "t": 15.55, "qui": "minuit", "pos": [-1.0, .25, 2.5], "vers": [-.85, 1.7, 0], "fov": 95}),
    "6b": ("ep6/miniature_b", ["C'EST SON", "OMBRE !!?"], 420, (294, 1069, 175, 100), (800, 1440), -6, {"ep": 6, "t": 0.7}),
    "film": ("film/miniature", ["100 JOURS", "!!?"], 430, (218, 1160, 105, 165), (620, 1490), -6, {"ep": 6, "t": 10.85, "qui": "minuit", "pos": [-2.75, .22, 9.4], "vers": [-2.75, 2.5, 0], "fov": 80}),
}


def penche(im, deg):
    """tourne et zoome juste assez pour ne laisser aucun coin vide ; rend aussi la même transformation pour un point"""
    a, (w, h) = math.radians(deg), im.size
    z = max((w * abs(math.cos(a)) + h * abs(math.sin(a))) / w, (w * abs(math.sin(a)) + h * abs(math.cos(a))) / h)
    g = im.resize((round(w * z), round(h * z)), Image.LANCZOS).rotate(deg, Image.BICUBIC)
    x, y = (g.width - w) // 2, (g.height - h) // 2
    def pt(px, py): dx, dy = (px - w / 2) * z, (py - h / 2) * z; return w / 2 + dx * math.cos(a) + dy * math.sin(a), h / 2 - dx * math.sin(a) + dy * math.cos(a)
    return g.crop((x, y, x + w, y + h)), pt, z


def trace(im, forme, ep):
    """une forme rouge, liseré blanc, contour noir, ombre portée"""
    for c, e in ((NOIR, ep + 26), (BLANC, ep + 14), (ROUGE, ep)):
        k = Image.new("L", im.size, 0); forme(ImageDraw.Draw(k), e)
        if c == NOIR: im.paste(NOIR, (8, 12), k.filter(ImageFilter.GaussianBlur(10)).point(lambda v: v * .6).convert("L"))
        im.paste(c, (0, 0), k)


def rond(im, cx, cy, rx, ry):
    """un rond fait à la main : il se recouvre un peu"""
    P = [(cx + rx * (1 + .06 * i / 90) * math.cos(-1.9 + i * .075), cy + ry * (1 + .06 * i / 90) * math.sin(-1.9 + i * .075)) for i in range(92)]
    def f(d, e): d.line(P, 255, e, "curve"); [d.ellipse((x - e / 2, y - e / 2, x + e / 2, y + e / 2), 255) for x, y in (P[0], P[-1])]
    trace(im, f, 24)


def fleche(im, a, c, r):
    """du point a vers le rond (centre c, rayons r), la pointe s'arrête au bord"""
    d = math.hypot(c[0] - a[0], c[1] - a[1]); u = ((c[0] - a[0]) / d, (c[1] - a[1]) / d); bord = 1 / math.hypot(u[0] / r[0], u[1] / r[1]) + 34
    p = (c[0] - u[0] * bord, c[1] - u[1] * bord); n = (-u[1], u[0]); q = lambda s, t: (p[0] - u[0] * s + n[0] * t, p[1] - u[1] * s + n[1] * t); l = math.hypot(p[0] - a[0], p[1] - a[1])
    F = [q(0, 0), q(120, 92), q(112, 36), q(l, 24), q(l, -24), q(112, -36), q(120, -92)]
    def f(D, e): D.polygon(F, 255); D.line(F + F[:2], 255, max(1, e - 24), "curve")
    trace(im, f, 24)


def texte(im, lignes, y, deg):
    """rouge, énorme, penché : chaque ligne remplit la largeur ; dans la zone sûre (y de 230 à 1536)"""
    k = Image.new("RGBA", im.size, 0); d = ImageDraw.Draw(k); T = []
    for s in lignes:
        t = 250
        while ImageFont.truetype(L.POLICE, t).getlength(s) > 850: t -= 4
        T.append((s, ImageFont.truetype(L.POLICE, t), t))
    haut = sum(t for *_, t in T) * .92; c = y - haut / 2
    pos = []
    for s, p, t in T: pos.append((s, p, t, c + t * .46)); c += t * .92
    for coul, e in ((NOIR, .17), (BLANC, .085), (ROUGE, 0)):
        for s, p, t, m in pos: d.text((540, m), s, coul, p, "mm", stroke_width=round(e * t), stroke_fill=coul)
    k = k.rotate(deg * .7, Image.BICUBIC, center=(540, y)); b = k.getbbox(); dy = max(0, 200 - b[1]) - max(0, b[3] - 1560); assert b[0] >= 20 and b[2] <= 1060, (lignes, b)
    o = Image.new("RGBA", im.size, (0, 0, 0, 0)); o.putalpha(k.getchannel("A").filter(ImageFilter.GaussianBlur(14)).point(lambda v: v * .7)); im.paste(o, (10, 16 + dy), o); im.paste(k, (0, dy), k)


def fabriquer(nom, brut):
    f, lignes, y, (cx, cy, rx, ry), dep, deg, _ = M[nom]; im, pt, z = penche(Image.open(f"{brut}/{nom}.jpg").convert("RGB").resize((L.W, L.H)), deg)
    im = L.vignette(L.etalonner(im, contraste=1.12, saturation=1.2, luminosite=1.1), force=.35, rayon=.7, cy=.5).convert("RGB")
    c = pt(cx, cy); r = (rx * z, ry * z); fleche(im, pt(*dep), c, r); rond(im, *c, *r); texte(im, lignes, y, deg)
    s = Path("output/dernier-prenom-" + f + ".jpg"); print(s, f"{L.exporter(im, s):.2f} Mo")


# la même image en 16:9, pour la vignette YouTube d'une vidéo longue : nom : (haut de la bande dans l'image verticale, rond (cx, cy, rx, ry), départ de la flèche, centre du texte (x, y), largeur du texte) en 1920 × 1080
PAYSAGE = {"film": (700, (388, 800, 150, 215), (850, 995), (960, 235), 900)}


def paysage(nom, brut):
    """une bande de l'image verticale, agrandie en 1920 × 1080 et penchée ; le même texte rouge, le même rond, la même flèche"""
    f, lignes, *_ = M[nom]; y0, (cx, cy, rx, ry), dep, (tx, ty), large = PAYSAGE[nom]
    im = L.vignette(L.etalonner(Image.open(f"{brut}/{nom}.jpg").convert("RGB").resize((L.W, L.H)), contraste=1.12, saturation=1.2, luminosite=1.1), force=.3, rayon=.8, cy=.5).convert("RGB").crop((0, y0, L.W, y0 + 608)).resize((1920, 1080), Image.LANCZOS)
    im, pt, z = penche(im, 3); c = pt(cx, cy); r = (rx * z, ry * z); fleche(im, pt(*dep), c, r); rond(im, *c, *r)
    k = Image.new("RGBA", (L.W, L.H), (0, 0, 0, 0)); texte(k, lignes, 700, -6); k = k.crop(k.getbbox()); e = large / k.width; k = k.resize((round(k.width * e), round(k.height * e)), Image.LANCZOS); im.paste(k, (round(tx - k.width / 2), round(ty - k.height / 2)), k)
    s = Path("output/dernier-prenom-" + f + "_large.jpg"); im.save(s, quality=92); print(s, f"{s.stat().st_size / 1e6:.2f} Mo")


if __name__ == "__main__":
    if "--cams" in sys.argv: [print(k, json.dumps(v[-1], separators=(",", ":"))) for k, v in M.items()]; sys.exit()
    [(fabriquer(k, sys.argv[1]), k in PAYSAGE and paysage(k, sys.argv[1])) for k in sys.argv[2:] or M]

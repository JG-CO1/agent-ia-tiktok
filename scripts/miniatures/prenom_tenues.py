"""Planche des tenues du « Dernier Prénom » : huit personnages (Elma en jaune et en gris), le nom de chacun écrit dessous.
Images brutes : `scripts/sous-verrou.sh miniature longue-prenom-essai1 scripts/miniatures/brut/prenom/tenues-<a|b>.json`.  Lancer : `python3 scripts/miniatures/prenom_tenues.py`"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

D, S = Path("histoires/sorties/longue-prenom-essai1"), Path("output/video_LONGUE_dernier_prenom/planche_tenues.jpg")
P = "video/public/fonts/InterDisplay-Black.otf"; Q = "video/public/fonts/Inter-SemiBold.otf"
L, NUIT, BLANC = 3840, (8, 12, 40), (255, 255, 255)
ORANGE, BLEU, GRIS, VIOLET, JAUNE, CYAN, ARDOISE, OR = (255, 138, 52), (120, 196, 255), (190, 196, 212), (178, 136, 255), (255, 216, 60), (70, 230, 255), (170, 186, 224), (255, 210, 100)
def brut(n: str) -> Image.Image:
    im = Image.open(D / f"miniature-brut-tenues-{n}.png").convert("RGB"); return ImageEnhance.Brightness(ImageEnhance.Contrast(im).enhance(1.05)).enhance(1.08)
def rang(n: str, x0: int, x1: int, y0: int, y1: int) -> tuple[Image.Image, float]:
    im = brut(n).crop((x0, y0, x1, y1)); k = L / (x1 - x0); return im.resize((L, round((y1 - y0) * k)), Image.LANCZOS), k
XA, XB = (190, 3700), (130, 3700)
a, ka = rang("a", *XA, 330, 1230); b, kb = rang("b", *XB, 40, 1230)
T, N = 230, 250; im = Image.new("RGB", (L, T + a.height + N + b.height + N), NUIT); d = ImageDraw.Draw(im)
def texte(x: float, y: float, s: str, t: int, f: str = P, c=BLANC, larg: int = 760) -> None:
    while (k := ImageFont.truetype(f, t)).getlength(s) > larg: t -= 2
    d.text((x, y), s, font=k, fill=c, anchor="mm")
texte(L / 2, T / 2, "LE DERNIER PRÉNOM · LES TENUES", 124, larg=3400)
im.paste(a, (0, T)); y1 = T + a.height; im.paste(b, (0, y1 + N)); y2 = y1 + N + b.height
for x, n, s, c in [(500, "MAËL", "« Braise »", ORANGE), (1140, "ELMA", "sa petite sœur", BLEU), (1548, "ELMA", "son prénom volé", GRIS), (2430, "MONSIEUR MINUIT", "chaque médaille : un prénom volé", VIOLET), (3340, "MAMIE TONNERRE", "la prof de combat", JAUNE)]:
    X = (x - XA[0]) * ka; texte(X, y1 + 92, n, 96, larg=720 if x > 3000 else 900 if x > 2000 else 430); texte(X, y1 + 184, s, 58, Q, c, 900 if x > 2000 else 400)
for x, n, s, c in [(500, "IRIS", "« Lame »", CYAN), (1590, "GROS SILENCE", "on n'entend jamais ses coups", ARDOISE), (2700, "MIDI", "le jumeau de gauche", OR), (3370, "MIDI", "le jumeau de droite", OR)]:
    X = (x - XB[0]) * kb; texte(X, y2 + 92, n, 96, larg=900); texte(X, y2 + 184, s, 58, Q, c, 660)
S.parent.mkdir(parents=True, exist_ok=True); im.save(S, quality=90, optimize=True); print(S, im.size, f"{S.stat().st_size / 1e6:.2f} Mo")
im.resize((1920, round(im.height / 2)), Image.LANCZOS).save("/tmp/claude-0/s/658081982936/scratchpad/planche-vue.jpg", quality=86)

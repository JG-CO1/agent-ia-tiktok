"""Planche des tenues de « Niveau 99 » version 2 : cinq combattants, les quatre Nino, deux vues de dos, le nom de chacun écrit dessous.
Images brutes : `scripts/sous-verrou.sh miniature longue-niveau99 scripts/miniatures/brut/niveau99-v2/tenues-<a|b|c>.json`.  Lancer : `python3 scripts/miniatures/niveau99_tenues.py`"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageEnhance, ImageFont

D, S = Path("histoires/sorties/longue-niveau99"), Path("output/video_LONGUE_niveau99_v2/planche_tenues.jpg")
P = "video/public/fonts/InterDisplay-Black.otf"; Q = "video/public/fonts/Inter-SemiBold.otf"
L, NUIT, BLANC, BLEU = 3840, (8, 14, 40), (255, 255, 255), (156, 203, 255)
def brut(n: str) -> Image.Image:
    im = Image.open(D / f"miniature-brut-tenues-{n}.png").convert("RGB")
    return ImageEnhance.Brightness(ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.06)).enhance(1.1)).enhance(1.06)
a, b, c = brut("a"), brut("b"), brut("c")
a = a.crop((0, 40, 3840, 1290))                       # les cinq
b = b.crop((120, 60, 3760, 1120)); HB = round(b.height * L / b.width); b = b.resize((L, HB), Image.LANCZOS)  # les quatre Nino
c = c.crop((230, 128, 1730, 1088)); HC = 1100; c = c.resize((round(c.width * HC / c.height), HC), Image.LANCZOS)    # Elio et Nino de dos
T, N = 190, 230  # bandeau du titre, bandeaux des noms
im = Image.new("RGB", (L, T + a.height + N + HB + N + HC), NUIT); d = ImageDraw.Draw(im)
def texte(x: float, y: float, s: str, t: int, f: str = P, c=BLANC, larg: int = 760) -> None:
    while (k := ImageFont.truetype(f, t)).getlength(s) > larg: t -= 2
    d.text((x, y), s, font=k, fill=c, anchor="mm")
texte(L / 2, T / 2, "NIVEAU 99 · LES TENUES", 104, larg=3000)
ya = T; im.paste(a, (0, ya)); yb = ya + a.height + N; im.paste(b, (0, yb)); yc = yb + HB + N; im.paste(c, (0, yc))
for x, n, s in [(355, "ELIO « TONNERRE »", "NIVEAU 61"), (1140, "RAFALE", "NIVEAU 40"), (1920, "CENDRE", "NIVEAU 99 · vrai nom : oublié"), (2690, "MADAME SILENCE", "NIVEAU 60"), (3420, "BAKO SANS-PEUR", "NIVEAU 20")]:
    texte(x, ya + a.height + 82, n, 80, larg=660); texte(x, ya + a.height + 168, s, 52, Q, BLEU, 700)
e = L / 3640
for x, n, s in [(500, "NINO « ZÉRO »", "NIVEAU 0"), (1470, "NINO", "NIVEAU 9 · contre Bako"), (2390, "NINO", "NIVEAU 41 · contre Rafale et Madame Silence"), (3350, "« ????? »", "NIVEAU 97 · contre Cendre")]:
    texte((x - 120) * e, yb + HB + 82, n, 76, larg=740); texte((x - 120) * e, yb + HB + 164, s, 46, Q, BLEU, 790)
x = (c.width + L) / 2
for y, t, u, f, k in [(300, "LE MANTEAU D'ELIO", 150, P, BLANC), (450, "« 61 » brodé dans le dos", 84, Q, BLEU), (690, "NINO L'A PRIS", 150, P, BLANC), (840, "Il est beaucoup trop grand pour lui.", 84, Q, BLEU)]: texte(x, yc + y, t, u, f, k, 1900)
S.parent.mkdir(parents=True, exist_ok=True); im.save(S, quality=90, optimize=True); print(S, im.size, f"{S.stat().st_size / 1e6:.2f} Mo")

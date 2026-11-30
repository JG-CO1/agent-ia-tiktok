"""
Contrôle automatique des 3 miniatures du lot 6 : existence, format JPEG, 1080x1920, poids < 2 Mo, profil sRGB (ou absent),
dossiers finaux sans fichier temporaire, et présence du texte exact dans la composition source (constante TEXTE).
Usage : python3 scripts/miniatures/verifier_lot6.py
"""
import ast
import io
import sys
from pathlib import Path

from PIL import Image, ImageCms

CIBLES = [
    ("videos/lot6/VIDEO_01_ARGENT", "scripts/miniatures/lot6_argent.py", "MON PRÉNOM M'A REMPLACÉ"),
    ("videos/lot6/VIDEO_02_PHONK", "scripts/miniatures/lot6_phonk.py", "IL Y AVAIT MON DOUBLE"),
    ("videos/lot6/VIDEO_03_CRAQUEMENTS", "scripts/miniatures/lot6_craquements.py", "ELLE A APPRIS À BOUGER"),
]
ATTENDUS = {"miniature.jpg", "publication.txt", "script.txt", "storyboard.txt", "video_finale.mp4"}
norm = lambda s: " ".join(s.replace("’", "'").split())
echecs = 0


def ko(msg: str) -> None:
    global echecs
    echecs += 1
    print("  ECHEC :", msg)


for dossier, source, attendu in CIBLES:
    print(f"== {dossier}")
    d = Path(dossier)
    f = d / "miniature.jpg"
    if not f.exists():
        ko("miniature.jpg absente")
        continue
    extra = {p.name for p in d.iterdir()} - ATTENDUS
    if extra:
        ko(f"fichiers inattendus dans le dossier final : {sorted(extra)}")
    octets = f.stat().st_size
    im = Image.open(f)
    print(f"  {im.format} {im.size[0]}x{im.size[1]} {im.mode} {octets / 1e6:.2f} Mo")
    if im.format != "JPEG":
        ko("format non JPEG")
    if im.size != (1080, 1920):
        ko(f"dimensions {im.size}")
    if octets >= 2_000_000:
        ko("poids >= 2 Mo")
    if im.mode != "RGB":
        ko(f"mode {im.mode}")
    icc = im.info.get("icc_profile")
    if icc:
        nom = ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(io.BytesIO(icc))).strip()
        print("  profil ICC :", nom)
        if "srgb" not in nom.lower():
            ko(f"profil ICC non sRGB : {nom}")
    else:
        print("  profil ICC : aucun (interprété comme sRGB)")
    src = Path(source)
    if not src.exists():
        ko(f"source {source} absente")
        continue
    tree = ast.parse(src.read_text(encoding="utf8"))
    texte = None
    for n in ast.walk(tree):
        if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "TEXTE" for t in n.targets):
            texte = ast.literal_eval(n.value)
    if texte is None:
        ko("constante TEXTE introuvable dans la source")
        continue
    compose = norm(" ".join(texte) if isinstance(texte, (list, tuple)) else texte)
    print(f"  texte source : « {compose} »")
    if compose != norm(attendu):
        ko(f"texte attendu « {attendu} »")
print("RESULTAT :", "OK" if not echecs else f"{echecs} échec(s)")
sys.exit(1 if echecs else 0)

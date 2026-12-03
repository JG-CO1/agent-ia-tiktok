"""
Contrôle automatique des 3 miniatures du lot 7 : existence, format JPEG, 1080x1920, poids < 2 Mo, mode RGB, profil sRGB (ou absent),
texte exact dans la composition source (constante TEXTE), nombre de mots 3 à 5, vidéo et fichiers du dossier non touchés.
Usage : python3 scripts/miniatures/verifier_lot7.py
"""
import ast
import io
import sys
from pathlib import Path

from PIL import Image, ImageCms

CIBLES = [
    ("output/video_01_danse", "scripts/miniatures/lot7_danse.py", "ELLE NOUS IMITE"),
    ("output/video_02_naissances", "scripts/miniatures/lot7_naissances.py", "OÙ SONT LES VIEUX ?"),
    ("output/video_03_nourriture", "scripts/miniatures/lot7_nourriture.py", "UNE BOUCHÉE, UN SOUVENIR"),
]
ATTENDUS = {"miniature.jpg", "metadata.md", "publication.txt", "script.md", "storyboard.md", "video.mp4"}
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
        ko(f"fichiers inattendus : {sorted(extra)}")
    for n in ATTENDUS - {"miniature.jpg"}:
        if not (d / n).exists():
            ko(f"{n} manquant (dossier vidéo altéré ?)")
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
    texte = None
    for n in ast.walk(ast.parse(src.read_text(encoding="utf8"))):
        if isinstance(n, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "TEXTE" for t in n.targets):
            texte = ast.literal_eval(n.value)
    if texte is None:
        ko("constante TEXTE introuvable")
        continue
    compose = norm(" ".join(texte) if isinstance(texte, (list, tuple)) else texte)
    print(f"  texte source : « {compose} » ({len(compose.split())} mots)")
    if compose != norm(attendu):
        ko(f"texte attendu « {attendu} »")
    if not 3 <= len(compose.split()) <= 5:
        ko("le texte doit compter 3 à 5 mots")
print("RESULTAT :", "OK" if not echecs else f"{echecs} échec(s)")
sys.exit(1 if echecs else 0)

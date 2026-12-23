"""
Miniatures « règles v2 » (consigne permanente du 18 décembre 2026) — 2 variantes par vidéo :
  miniature.jpg   = variante 1 : l'émotion du personnage (gros plan expressif) ;
  miniature_b.jpg = variante 2 : l'élément mystérieux ou le gag.
Règles appliquées et vérifiées par code ici :
  - 1080×1920, JPG < 2 Mo ;
  - texte de 2 à 4 mots, une seule phrase, aucun sous-titre secondaire, blanc ou jaune, contour noir épais ;
  - texte dans la zone sûre : jamais dans les 12 % du haut (y < 230) ni dans les 20 % du bas (y > 1536), marges latérales ≥ 8 % ;
  - couleurs très saturées, contraste fort (étalonnage), vignette dramatique.
Ce que le code ne peut pas vérifier (visage ≥ 60 % du cadre, émotion lisible, rien de coupé) se contrôle en ouvrant chaque image.
100 % local : image brute du moteur 3D (`histoire.ts miniature`) + Pillow/numpy.
"""
from __future__ import annotations

import sys
from pathlib import Path

from PIL import Image

sys.path.insert(0, "scripts")
import miniature_lib as L  # noqa: E402

HAUT_INTERDIT = int(L.H * 0.12)  # 230
BAS_INTERDIT = int(L.H * 0.80)  # 1536
BLANC, JAUNE = (255, 255, 255), (255, 221, 0)


def zone_sure(bb: tuple[int, int, int, int], nom: str) -> None:
    x0, y0, x1, y1 = bb
    assert x0 >= L.MARGE and x1 <= L.W - L.MARGE, f"{nom} sort des marges latérales : {bb}"
    assert y0 >= HAUT_INTERDIT, f"{nom} entre dans les 12 % du haut : {bb}"
    assert y1 <= BAS_INTERDIT, f"{nom} entre dans les 20 % du bas : {bb}"


def fabriquer(
    brut: str,
    sortie: str,
    phrase: str,
    y: int,
    taille: int = 210,
    couleur=JAUNE,
    coupe: list[str] | None = None,
    recadrage: tuple[float, float, float] | None = None,
    vignette=(0.45, 0.62, 0.5),
    etal=(1.22, 1.35, 1.0),
) -> None:
    """phrase : 2 à 4 mots ; coupe : la même phrase répartie sur 1 ou 2 lignes (facultatif) ;
    recadrage : (cx, cy, zoom) pour que le visage remplisse le cadre ; y : centre vertical du bloc de texte."""
    mots = phrase.split()
    assert 2 <= len(mots) <= 4, f"{sortie} : {len(mots)} mots (2 à 4 attendus)"
    assert couleur in (BLANC, JAUNE), "texte blanc ou jaune uniquement"
    lignes = coupe or [phrase]
    assert " ".join(lignes).split() == mots, "les lignes doivent former exactement la phrase"
    base = L.charger(Path(brut))
    if recadrage:
        base = L.recadrer(base, *recadrage)
    base = L.etalonner(base, contraste=etal[0], saturation=etal[1], luminosite=etal[2])
    base = L.vignette(base, force=vignette[0], rayon=vignette[1], cy=vignette[2])
    t = taille
    while True:
        im, bb = L.texte(base, lignes, y, t, remplissage=couleur, contour=(0, 0, 0), epaisseur_contour=0.14, interligne=1.02)
        if bb[0] >= L.MARGE + 10 and bb[2] <= L.W - L.MARGE - 10 and bb[1] >= HAUT_INTERDIT and bb[3] <= BAS_INTERDIT:
            break
        # la boîte grandit comme la taille : on saute tout de suite à la bonne largeur (au lieu de redessiner dix fois)
        t = int(min(t * 0.96, t * (L.W - 2 * L.MARGE - 24) / max(1, bb[2] - bb[0]))) if bb[2] - bb[0] > L.W - 2 * L.MARGE - 20 else int(t * 0.96)
        assert t >= 110, f"{sortie} : texte trop petit pour tenir dans la zone sûre"
    zone_sure(bb, sortie)
    im = L.bruit_film(im, force=2.5)
    s = Path(sortie)
    s.parent.mkdir(parents=True, exist_ok=True)
    mo = L.exporter(im, s)
    assert mo < 2.0
    print(f"{s}  « {phrase} »  taille {t}  boîte {bb}  {mo:.2f} Mo  {Image.open(s).size}")


def fabriquer_large(
    brut: str,
    sortie: str,
    phrase: str,
    x: int,
    y: int,
    taille: int = 190,
    couleur=JAUNE,
    coupe: list[str] | None = None,
    recadrage: tuple[float, float, float] | None = None,
    vignette=(0.35, 0.75, 0.5),
    etal=(1.18, 1.3, 1.02),
    miroir: bool = False,
) -> None:
    """Miniature YouTube 1280×720 d'une vidéo longue : mêmes règles de texte (2 à 4 mots, blanc ou jaune, contour noir), posé en (x, y) = centre du bloc.
    Marges de 40 px ; le coin en bas à droite (pastille de durée) reste libre."""
    mots = phrase.split()
    assert 2 <= len(mots) <= 4 and couleur in (BLANC, JAUNE), f"{sortie} : 2 à 4 mots, blanc ou jaune"
    lignes = coupe or [phrase]
    assert " ".join(lignes).split() == mots, "les lignes doivent former exactement la phrase"
    garde = (L.W, L.H)
    L.W, L.H = 1280, 720
    try:
        base = L.charger(Path(brut))
        if miroir:
            base = base.transpose(Image.FLIP_LEFT_RIGHT)
        if recadrage:
            base = L.recadrer(base, *recadrage)
        base = L.vignette(L.etalonner(base, contraste=etal[0], saturation=etal[1], luminosite=etal[2]), force=vignette[0], rayon=vignette[1], cy=vignette[2])
        t = taille
        while True:
            im, bb = L.texte(base, lignes, y, t, remplissage=couleur, contour=(0, 0, 0), epaisseur_contour=0.13, interligne=1.02, x=x)
            if bb[0] >= 24 and bb[2] <= 1256 and bb[1] >= 20 and bb[3] <= 700 and not (bb[2] > 1090 and bb[3] > 640):
                break
            t = int(t * 0.96)
            assert t >= 90, f"{sortie} : texte trop petit pour tenir dans l'image"
        im = L.bruit_film(im, force=2.0)
        Path(sortie).parent.mkdir(parents=True, exist_ok=True)
        mo = L.exporter(im, Path(sortie))
        assert mo < 2.0
        print(f"{sortie}  « {phrase} »  taille {t}  boîte {bb}  {mo:.2f} Mo  {Image.open(sortie).size}")
    finally:
        L.W, L.H = garde

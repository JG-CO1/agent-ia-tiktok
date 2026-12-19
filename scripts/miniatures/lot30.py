"""
Miniatures du lot 30 (19 décembre 2026) — UNE miniature par vidéo (consigne de Gabriel), règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-<n>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot30.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
O = "output"


def a() -> None:
    raise SystemExit("miniature A : à définir après le rendu du monde ferry")


def b() -> None:
    # Le narrateur, bouche ouverte, devant le miroir : sa première mèche blanche (sans dire pourquoi elle est apparue).
    fabriquer(f"{S}/regle-meches/miniature-brut-1.png", f"{O}/video_B_regle_15/miniature.jpg",
              "MA PREMIÈRE MÈCHE BLANCHE", y=470, taille=150, couleur=JAUNE, coupe=["MA PREMIÈRE", "MÈCHE", "BLANCHE"],
              vignette=(0.35, 0.7, 0.5))


def c() -> None:
    raise SystemExit("miniature C : image brute à choisir")


TOUT = {"A": a, "B": b, "C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()

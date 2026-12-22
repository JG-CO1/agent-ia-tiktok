"""
Miniatures du lot 34 (22 décembre 2026) — UNE miniature 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes rendues par le moteur 3D : `npx tsx scripts/histoire.ts miniature <id> histoires/sorties/<id>/mini-1.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot34.py [A|B|C]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402,F401

S = "histoires/sorties"
O = "output"


def c() -> None:
    # Margot hurle, yeux injectés, pendant que la maison violette part en fumée ; bulle « … ».
    fabriquer(f"{S}/humour-phrases/miniature-brut-1.png", f"{O}/video_C_phrases/miniature.jpg",
              "FINIS TA PHRASE !", y=1325, taille=230, couleur=JAUNE, coupe=["FINIS TA", "PHRASE !"],
              recadrage=(0.511, 0.514, 1.12), vignette=(0.25, 0.7, 0.35), etal=(1.15, 1.35, 1.12))


TOUT = {"C": c}

if __name__ == "__main__":
    for k in (sys.argv[1:] or list(TOUT)):
        TOUT[k]()

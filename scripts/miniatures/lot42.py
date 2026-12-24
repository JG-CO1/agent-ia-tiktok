"""
Miniatures du lot 42 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot42.py [bus|carton|batterie]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"


def bus(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/bus-fenetre/miniature-brut-1.png", "output/video_A_bus/miniature.jpg", "DANS MA CHAMBRE ?!", y=1330, taille=185, couleur=BLANC,
                  coupe=["DANS MA", "CHAMBRE ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.5), etal=(1.1, 1.14, 1.05))
    if 2 in quoi:
        fabriquer(f"{S}/bus-fenetre/miniature-brut-2.png", "output/video_A_bus/miniature_b.jpg", "ILS ME CONNAISSENT", y=1390, taille=150, couleur=JAUNE,
                  coupe=["ILS ME", "CONNAISSENT"], recadrage=(0.5, 0.5, 1.0), vignette=(0.2, 0.75, 0.5), etal=(1.12, 1.2, 1.2))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["bus"]:
        globals()[nom]()

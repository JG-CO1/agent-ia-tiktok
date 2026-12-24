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
        fabriquer(f"{S}/bus-fenetre/miniature-brut-2.png", "output/video_A_bus/miniature_b.jpg", "IL PARLE DE MOI", y=1425, taille=165, couleur=JAUNE,
                  coupe=["IL PARLE", "DE MOI"], recadrage=(0.5, 0.55, 1.1), vignette=(0.2, 0.75, 0.5), etal=(1.12, 1.2, 1.2))


def carton(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/regle-plustard/miniature-brut-1.png", "output/video_B_regle_27/miniature.jpg", "TOUJOURS PLUS TARD", y=1395, taille=185, couleur=BLANC,
                  coupe=["TOUJOURS", "PLUS TARD"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.2, 1.02))
    if 2 in quoi:
        fabriquer(f"{S}/regle-plustard/miniature-brut-2.png", "output/video_B_regle_27/miniature_b.jpg", "212 CARTONS", y=430, taille=200, couleur=JAUNE,
                  coupe=["212", "CARTONS"], recadrage=(0.5, 0.55, 1.08), vignette=(0.25, 0.75, 0.55), etal=(1.12, 1.2, 1.06))


def batterie(quoi=(1, 2)):
    if 1 in quoi:
        fabriquer(f"{S}/humour-batterie/miniature-brut-1.png", "output/video_C_batterie/miniature.jpg", "VITE, UNE PRISE !", y=1355, taille=165, couleur=BLANC,
                  coupe=["VITE, UNE", "PRISE !"], recadrage=(0.49, 0.55, 1.42), vignette=(0.2, 0.75, 0.5), etal=(1.12, 1.2, 1.05))
    if 2 in quoi:
        fabriquer(f"{S}/humour-batterie/miniature-brut-2.png", "output/video_C_batterie/miniature_b.jpg", "PAPI A BUGUÉ !", y=1370, taille=155, couleur=JAUNE,
                  coupe=["PAPI A", "BUGUÉ !"], recadrage=(0.48, 0.55, 1.35), vignette=(0.2, 0.75, 0.5), etal=(1.12, 1.25, 1.15))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["bus"]:
        nom, _, n = nom.partition(":")  # « bus:2 » : la deuxième variante seulement
        globals()[nom](**({"quoi": (int(n),)} if n else {}))

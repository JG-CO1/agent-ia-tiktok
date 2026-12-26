"""
Miniatures de la longue « le cimetière des cloches » (longue-cimetiere) — deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920
(parties Instagram et TikTok).
Images brutes : `scripts/sous-verrou.sh miniature longue-cimetiere scripts/miniatures/brut/cimetiere-longue/<date|refuse|date-v|refuse-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot52_cimetiere.py [date] [refuse]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/longue-cimetiere", "videos/lot52/VIDEO_LONGUE_CIMETIERE"


def date() -> None:  # émotion : le fils à genoux, bouche ouverte, la lampe sur la petite pierre « 12 MARS »
    fabriquer_large(f"{D}/miniature-brut-date.png", f"{S}/miniature.jpg", "C'EST MA DATE", x=880, y=140, taille=150, couleur=JAUNE, coupe=["C'EST", "MA DATE"], etal=(1.08, 1.12, 1.18))
    fabriquer(f"{D}/miniature-brut-date-v.png", f"{S}/miniature_verticale.jpg", "C'EST MA DATE", y=440, taille=200, couleur=JAUNE, coupe=["C'EST", "MA DATE"], etal=(1.08, 1.12, 1.18))


def refuse() -> None:  # mystère : la terre recrache les fleurs entre le fossoyeur et le fils
    fabriquer_large(f"{D}/miniature-brut-refuse.png", f"{S}/miniature_b.jpg", "ELLE REFUSE", x=640, y=96, taille=150, couleur=BLANC, etal=(1.08, 1.15, 1.12))
    fabriquer(f"{D}/miniature-brut-refuse-v.png", f"{S}/miniature_verticale_b.jpg", "ELLE REFUSE", y=420, taille=210, couleur=BLANC, coupe=["ELLE", "REFUSE"], etal=(1.08, 1.15, 1.12))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["date", "refuse"]:
        {"date": date, "refuse": refuse}[nom]()

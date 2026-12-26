"""
Miniatures de la longue « la mer » (longue-mer) — deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920 (parties Instagram et TikTok).
Images brutes : `scripts/sous-verrou.sh miniature longue-mer scripts/miniatures/brut/mer/<peur|cabane|peur-v|cabane-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot46_mer.py [peur] [cabane]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/longue-mer", "videos/lot46/VIDEO_LONGUE_MER"


def peur() -> None:  # émotion : le garçon de face, terrifié, la vague géante arrêtée dans son dos
    fabriquer_large(f"{D}/miniature-brut-dune-emotion.png", f"{S}/miniature.jpg", "NE TE RETOURNE PAS", x=640, y=100, taille=135, couleur=JAUNE, etal=(1.08, 1.12, 1.25))
    fabriquer(f"{D}/miniature-brut-peur-v.png", f"{S}/miniature_verticale.jpg", "NE TE RETOURNE PAS", y=420, taille=170, couleur=JAUNE, coupe=["NE TE", "RETOURNE", "PAS"], etal=(1.08, 1.12, 1.22))


def cabane() -> None:  # mystère : la cabane sur la dune, la lampe allumée, une silhouette
    fabriquer_large(f"{D}/miniature-brut-dune-mystere.png", f"{S}/miniature_b.jpg", "QUI EST LÀ ?", x=640, y=100, taille=150, couleur=BLANC, etal=(1.08, 1.12, 1.1))
    fabriquer(f"{D}/miniature-brut-dune-mystere-v.png", f"{S}/miniature_verticale_b.jpg", "QUI EST LÀ ?", y=420, taille=210, couleur=BLANC, coupe=["QUI EST", "LÀ ?"], etal=(1.08, 1.12, 1.1))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["peur", "cabane"]:
        {"peur": peur, "cabane": cabane}[nom]()

"""
Miniatures de la longue Muhammad Ali (sportif-ali) — deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920 (parties Instagram et TikTok).
Images brutes : `scripts/sous-verrou.sh miniature sportif-ali scripts/miniatures/brut/ali/<peur|velo|peur-v|velo-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot35_ali.py`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/sportif-ali", "videos/lot35/VIDEO_LONGUE_ALI"

if __name__ == "__main__":
    # 1 : Ali terrifié sous l'hélice de l'avion (sa vraie phobie). 2 : le vélo rouge volé, seul sous le projecteur du ring.
    fabriquer_large(f"{D}/miniature-brut-peur.png", f"{S}/miniature.jpg", "PEUR DE L'AVION ?!", x=640, y=610, taille=140, couleur=JAUNE, etal=(1.1, 1.12, 1.16))
    fabriquer_large(f"{D}/miniature-brut-velo.png", f"{S}/miniature_b.jpg", "UN VÉLO VOLÉ ?", x=640, y=130, taille=170, couleur=BLANC, etal=(1.08, 1.1, 1.1))
    fabriquer(f"{D}/miniature-brut-peur-v.png", f"{S}/miniature_verticale.jpg", "PEUR DE L'AVION ?!", y=430, taille=200, couleur=JAUNE, coupe=["PEUR DE", "L'AVION ?!"], etal=(1.1, 1.12, 1.16))
    fabriquer(f"{D}/miniature-brut-velo-v.png", f"{S}/miniature_verticale_b.jpg", "UN VÉLO VOLÉ ?", y=420, taille=220, couleur=BLANC, coupe=["UN VÉLO", "VOLÉ ?"], etal=(1.08, 1.1, 1.1))

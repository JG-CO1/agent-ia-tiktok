"""
Miniatures de la longue Muhammad Ali (sportif-ali) — deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920 (parties Instagram et TikTok).
Images brutes : `scripts/sous-verrou.sh miniature sportif-ali scripts/miniatures/brut/ali/<poing|velo|poing-v|velo-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot35_ali.py`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/sportif-ali", "videos/lot35/VIDEO_LONGUE_ALI"

if __name__ == "__main__":
    # 1 : Ali dans les cordes, le gant rouge énorme arrive. 2 : le vélo rouge volé, seul sous le projecteur du ring.
    fabriquer_large(f"{D}/miniature-brut-poing.png", f"{S}/miniature.jpg", "IL SE LAISSE TAPER", x=640, y=130, taille=150, couleur=JAUNE, etal=(1.08, 1.1, 1.1))
    fabriquer_large(f"{D}/miniature-brut-velo.png", f"{S}/miniature_b.jpg", "UN VÉLO VOLÉ ?", x=640, y=130, taille=170, couleur=BLANC, etal=(1.08, 1.1, 1.1))
    fabriquer(f"{D}/miniature-brut-poing-v.png", f"{S}/miniature_verticale.jpg", "IL SE LAISSE TAPER", y=420, taille=200, couleur=JAUNE, coupe=["IL SE LAISSE", "TAPER"], etal=(1.08, 1.1, 1.1))
    fabriquer(f"{D}/miniature-brut-velo-v.png", f"{S}/miniature_verticale_b.jpg", "UN VÉLO VOLÉ ?", y=420, taille=220, couleur=BLANC, coupe=["UN VÉLO", "VOLÉ ?"], etal=(1.08, 1.1, 1.1))

"""
Miniatures de la longue Marie Curie (vie-curie) — deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920 (parties Instagram et TikTok).
Images brutes : `scripts/sous-verrou.sh miniature vie-curie scripts/miniatures/brut/curie/<etiquette|dort|etiquette-v|dort-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot36_curie.py`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/vie-curie", "videos/lot36/VIDEO_LONGUE_CURIE"

if __name__ == "__main__":
    # 1 : Marie fâchée, une étiquette vide dans les mains (son nom oublié sur la lettre du Nobel). 2 : elle dort à côté d'un tube qui brille.
    fabriquer_large(f"{D}/miniature-brut-etiquette.png", f"{S}/miniature.jpg", "SON NOM ? OUBLIÉ", x=640, y=125, taille=150, couleur=JAUNE, etal=(1.1, 1.12, 1.04))
    fabriquer_large(f"{D}/miniature-brut-dort.png", f"{S}/miniature_b.jpg", "ELLE DORT AVEC ÇA", x=640, y=125, taille=140, couleur=BLANC, etal=(1.08, 1.12, 1.14))
    fabriquer(f"{D}/miniature-brut-etiquette-v.png", f"{S}/miniature_verticale.jpg", "SON NOM ? OUBLIÉ", y=420, taille=210, couleur=JAUNE, coupe=["SON NOM ?", "OUBLIÉ"], etal=(1.1, 1.12, 1.04))
    fabriquer(f"{D}/miniature-brut-dort-v.png", f"{S}/miniature_verticale_b.jpg", "ELLE DORT AVEC ÇA", y=420, taille=210, couleur=BLANC, coupe=["ELLE DORT", "AVEC ÇA"], etal=(1.08, 1.12, 1.14))

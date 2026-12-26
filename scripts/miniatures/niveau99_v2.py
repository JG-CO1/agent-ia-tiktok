"""
Miniatures du film « Niveau 99 », version 2 : le grand combat dans les nuages, et la porte avec les nouvelles tenues (1280×720, puis 1080×1920).
Images brutes : `scripts/sous-verrou.sh miniature longue-niveau99-v2 scripts/miniatures/brut/niveau99/v2/<nuages|nuages-v|porte|porte-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/niveau99_v2.py [nuages] [porte]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/longue-niveau99-v2", "output/video_LONGUE_niveau99_v2"


def nuages() -> None:  # Nino, 97, fonce sur Cendre : « Et ses quatre secondes… j'vais lui rendre. »
    fabriquer_large(f"{D}/miniature-brut-nuages.png", f"{S}/miniature.jpg", "J'VAIS LUI RENDRE", x=905, y=520, taille=150, couleur=JAUNE, coupe=["J'VAIS", "LUI RENDRE"], etal=(1.12, 1.22, 1.18))
    fabriquer(f"{D}/miniature-brut-nuages-v.png", f"{S}/miniature_verticale.jpg", "J'VAIS LUI RENDRE", y=430, taille=165, couleur=JAUNE, coupe=["J'VAIS LUI", "RENDRE"], etal=(1.12, 1.22, 1.18))


def porte() -> None:  # Nino, petit, chiffre 0, face à Cendre immense dans l'encadrement de la porte
    fabriquer_large(f"{D}/miniature-brut-porte.png", f"{S}/miniature_b.jpg", "J'SUIS NIVEAU 0", x=870, y=120, taille=140, couleur=BLANC, coupe=["J'SUIS", "NIVEAU 0"], etal=(1.1, 1.2, 1.12))
    fabriquer(f"{D}/miniature-brut-porte-v.png", f"{S}/miniature_verticale_b.jpg", "J'SUIS NIVEAU 0", y=362, taille=165, couleur=BLANC, coupe=["J'SUIS", "NIVEAU 0"], etal=(1.1, 1.2, 1.12))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["nuages", "porte"]:
        {"nuages": nuages, "porte": porte}[nom]()

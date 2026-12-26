"""
Miniatures du film « Niveau 99 » : deux variantes 1280×720 (YouTube) et leurs versions verticales 1080×1920.
Images brutes : `scripts/sous-verrou.sh miniature longue-niveau99 scripts/miniatures/brut/niveau99/<porte|poings|porte-v|poings-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/niveau99_film.py [porte] [poings]`.
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer, fabriquer_large  # noqa: E402

D, S = "histoires/sorties/longue-niveau99", "output/video_LONGUE_niveau99"


def porte() -> None:  # Nino, petit, chiffre 0, face au 99 immense dans l'encadrement de la porte
    fabriquer_large(f"{D}/miniature-brut-porte.png", f"{S}/miniature.jpg", "J'SUIS NIVEAU 0", x=870, y=120, taille=140, couleur=JAUNE, coupe=["J'SUIS", "NIVEAU 0"], etal=(1.1, 1.2, 1.12))
    fabriquer(f"{D}/miniature-brut-porte-v.png", f"{S}/miniature_verticale.jpg", "J'SUIS NIVEAU 0", y=400, taille=165, couleur=JAUNE, coupe=["J'SUIS", "NIVEAU 0"], etal=(1.1, 1.2, 1.12))


def poings() -> None:  # les deux poings tendus, 97 face à 99
    fabriquer_large(f"{D}/miniature-brut-poings.png", f"{S}/miniature_b.jpg", "T'ES PRÊT, MINUS ?", x=335, y=250, taille=150, couleur=BLANC, coupe=["T'ES", "PRÊT,", "MINUS ?"], etal=(1.12, 1.25, 1.22))
    fabriquer(f"{D}/miniature-brut-poings-v.png", f"{S}/miniature_verticale_b.jpg", "T'ES PRÊT, MINUS ?", y=400, taille=165, couleur=BLANC, coupe=["T'ES PRÊT,", "MINUS ?"], etal=(1.12, 1.25, 1.22))


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["porte", "poings"]:
        {"porte": porte, "poings": poings}[nom]()

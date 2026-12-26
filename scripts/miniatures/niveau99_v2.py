"""
Miniatures du film « Niveau 99 », version 2 : le grand combat dans les nuages, et la porte avec les nouvelles tenues (1280×720, puis 1080×1920).
Images brutes : `scripts/sous-verrou.sh miniature longue-niveau99-v2 scripts/miniatures/brut/niveau99/v2/<nuages|nuages-v|porte|porte-v>.json`.
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/niveau99_v2.py [nuages] [porte] [ep1 … ep4]`.
"""
import os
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


E = (1.12, 1.22, 1.15)
# les quatre Shorts : (image brute, sortie, phrase, lignes, y, taille, couleur, recadrage)
SHORTS = {
    "ep1": [("ep1-rage", "miniature.jpg", "IL BOUGE PAS", ["IL BOUGE", "PAS"], 1330, 215, JAUNE, None),
            ("ep1-coup", "miniature_b.jpg", "61 CONTRE 99", ["61", "CONTRE 99"], 1330, 190, BLANC, None)],
    "ep2": [("ep2-duel", "miniature.jpg", "9 CONTRE 20", ["9 CONTRE", "20"], 1330, 200, BLANC, None),
            ("ep2-envol", "miniature_b.jpg", "IL S'ENVOLE", ["IL", "S'ENVOLE"], 1330, 200, JAUNE, None)],
    "ep3": [("ep3-nino", "miniature.jpg", "TROIS FOIS PAR TERRE", ["TROIS FOIS", "PAR TERRE"], 1330, 175, BLANC, None),
            ("ep3-silence", "miniature_b.jpg", "DÉCROCHE JAMAIS", ["DÉCROCHE", "JAMAIS"], 1330, 165, JAUNE, None)],
    "ep4": [("ep4-ciel", "miniature.jpg", "97 CONTRE 99", ["97", "CONTRE 99"], 1330, 190, JAUNE, (0.5, 0.52, 1.18)),
            ("ep4-bille", "miniature_b.jpg", "UNE. DEUX. TROIS.", ["UNE. DEUX.", "TROIS."], 1330, 175, BLANC, None)],
}


def short(ep: str) -> None:
    os.makedirs(f"output/video_S_niveau99_{ep}_v2", exist_ok=True)
    for brut, sortie, phrase, lignes, y, taille, couleur, cadre in SHORTS[ep]:
        fabriquer(f"histoires/sorties/niveau99-{ep}-v2/miniature-brut-{brut}.png", f"output/video_S_niveau99_{ep}_v2/{sortie}", phrase, y=y, taille=taille, couleur=couleur, coupe=lignes, recadrage=cadre, etal=E)


if __name__ == "__main__":
    for nom in sys.argv[1:] or ["nuages", "porte", *SHORTS]:
        short(nom) if nom in SHORTS else {"nuages": nuages, "porte": porte}[nom]()

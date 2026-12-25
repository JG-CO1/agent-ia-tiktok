"""
Miniatures du lot 49 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot49.py [camping|attendre|wifi] [1|2]`.
"""
import json
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot49.json"))["videos"].items()}


def camping(quoi=(1, 2)):
    i = "camping-ombres"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "ELLE EST VIDE", y=1375, taille=130, couleur=JAUNE,
                  coupe=["ELLE EST", "VIDE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "IL RÉPÈTE QUOI ?", y=1130, taille=140, couleur=BLANC,
                  coupe=["IL RÉPÈTE", "QUOI ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))


def attendre(quoi=(1, 2)):
    i = "regle-attendre"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "IL VIENT PAS…", y=1368, taille=140, couleur=JAUNE,
                  coupe=["IL VIENT", "PAS…"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "IL A BOUGÉ !", y=1368, taille=140, couleur=BLANC,
                  coupe=["IL A", "BOUGÉ !"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.08, 1.02))


def wifi(quoi=(1, 2)):
    i = "humour-wifi"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "LE CODE WIFI…", y=1368, taille=150, couleur=JAUNE,
                  coupe=["LE CODE", "WIFI…"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.02))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "TU NOTES ?", y=335, taille=170, couleur=BLANC,
                  coupe=["TU NOTES ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.02))


TOUT = {"camping": camping, "attendre": attendre, "wifi": wifi}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)

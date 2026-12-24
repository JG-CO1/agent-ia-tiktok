"""
Miniatures du lot 46 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot46.py [horlogerie|masque|cachette] [1|2]`.
"""
import json
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot46.json"))["videos"].items()}


def masque(quoi=(1, 2)):
    i = "regle-masque"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "J'ENTENDS TOUT", y=390, taille=165, couleur=JAUNE,
                  coupe=["J'ENTENDS", "TOUT"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.12, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "C'EST MOI ?!", y=390, taille=175, couleur=BLANC,
                  coupe=["C'EST", "MOI ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.16, 1.0))


def cachette(quoi=(1, 2)):
    i = "humour-cache-cache"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "IL VIT LÀ ?!", y=470, taille=190, couleur=BLANC,
                  coupe=["IL VIT", "LÀ ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.14, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "DEPUIS 12 ANS", y=500, taille=190, couleur=JAUNE,
                  coupe=["DEPUIS", "12 ANS"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.14, 1.0))


def horlogerie(quoi=(1, 2)):
    i = "horlogerie-heures"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "10 € L'HEURE", y=1370, taille=165, couleur=JAUNE,
                  coupe=["10 €", "L'HEURE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.14, 1.12, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "QUI ACHÈTE ?", y=400, taille=165, couleur=BLANC,
                  coupe=["QUI", "ACHÈTE ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.12, 1.12, 1.0))


TOUT = {"horlogerie": horlogerie, "masque": masque, "cachette": cachette}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)

"""
Miniatures du lot 47 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> histoires/sorties/<id>/mini-1.json` (puis mini-2.json).
Lancer depuis la racine du dépôt : `python3 scripts/miniatures/lot47.py [cordonnerie|vu|armoire] [1|2]`.
"""
import json
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot47.json"))["videos"].items()}


def cordonnerie(quoi=(1, 2)):
    i = "cordonnerie-soeur"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "MES PIEDS ?!", y=370, taille=165, couleur=JAUNE,
                  coupe=["MES", "PIEDS ?!"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.06, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "QUI ÉTAIT LÀ ?", y=520, taille=175, couleur=BLANC,
                  coupe=["QUI ÉTAIT", "LÀ ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.08, 1.1, 1.0))


def vu(quoi=(1, 2)):
    i = "regle-vu"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "IL ME REGARDE", y=470, taille=175, couleur=JAUNE,
                  coupe=["IL ME", "REGARDE"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "J'AI PAS RÉPONDU", y=400, taille=165, couleur=BLANC,
                  coupe=["J'AI PAS", "RÉPONDU"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))


def armoire(quoi=(1, 2)):
    i = "humour-maman-trouve"
    if 1 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-1.png", f"{D[i]}/miniature.jpg", "ET LÀ ?", y=440, taille=240, couleur=JAUNE,
                  coupe=["ET LÀ ?"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))
    if 2 in quoi:
        fabriquer(f"{S}/{i}/miniature-brut-2.png", f"{D[i]}/miniature_b.jpg", "3 JOURS DEDANS", y=450, taille=190, couleur=BLANC,
                  coupe=["3 JOURS", "DEDANS"], recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=(1.06, 1.08, 1.0))


TOUT = {"cordonnerie": cordonnerie, "vu": vu, "armoire": armoire}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)

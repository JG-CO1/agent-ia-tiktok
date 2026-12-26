"""
Miniatures du lot 50 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> …`. Usage : `python3 scripts/miniatures/lot50.py [fournil|gant|avis] [1|2]`.
"""
import json
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot50.json"))["videos"].items()}


def faire(i, k, texte, lignes, y, taille, couleur, etal=(1.06, 1.08, 1.0)):
    os.makedirs(D[i], exist_ok=True)
    fabriquer(f"{S}/{i}/miniature-brut-{k}.png", f"{D[i]}/miniature{'' if k == 1 else '_b'}.jpg", texte, y=y, taille=taille, couleur=couleur,
              coupe=lignes, recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=etal)


def fournil(q=(1, 2)):
    if 1 in q: faire("fournil-souvenirs", 1, "C'EST QUI ?!", ["C'EST QUI ?!"], 360, 150, BLANC)
    if 2 in q: faire("fournil-souvenirs", 2, "Y'A MOI DEDANS", ["Y'A MOI", "DEDANS"], 395, 145, JAUNE)


def gant(q=(1, 2)):
    if 1 in q: faire("regle-gant", 1, "IL EST VIDE ?!", ["IL EST", "VIDE ?!"], 400, 150, JAUNE)
    if 2 in q: faire("regle-gant", 2, "C'EST LE SIEN", ["C'EST", "LE SIEN"], 400, 150, BLANC)


def avis(q=(1, 2)):
    if 1 in q: faire("humour-avis", 1, "MA MÈRE M'A NOTÉE", ["MA MÈRE", "M'A NOTÉE"], 400, 140, BLANC)
    if 2 in q: faire("humour-avis", 2, "IL EST MIEUX NOTÉ", ["IL EST", "MIEUX NOTÉ"], 400, 140, JAUNE)


TOUT = {"fournil": fournil, "gant": gant, "avis": avis}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)

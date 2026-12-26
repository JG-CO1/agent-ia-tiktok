"""
Miniatures du Short « T'as mangé ? » (lot 55) : deux variantes 1080×1920, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature humour-tas-mange histoires/sorties/humour-tas-mange/mini-<1|2>.json`. Usage : `python3 scripts/miniatures/lot55.py [1|2]`.
"""
import json
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

ID = "humour-tas-mange"
D = "output/" + json.load(open("scripts/lots/lot55.json"))["videos"][ID]["dossier"]


def faire(k, texte, lignes, y, taille, couleur, etal=(1.06, 1.08, 1.0)):
    os.makedirs(D, exist_ok=True)
    fabriquer(f"histoires/sorties/{ID}/miniature-brut-{k}.png", f"{D}/miniature{'' if k == 1 else '_b'}.jpg", texte, y=y, taille=taille, couleur=couleur,
              coupe=lignes, recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=etal)


if __name__ == "__main__":
    q = [int(a) for a in sys.argv[1:] if a in ("1", "2")] or [1, 2]
    if 1 in q: faire(1, "T'AS MANGÉ ?", ["T'AS", "MANGÉ ?"], 1400, 190, JAUNE)
    if 2 in q: faire(2, "T'AS MANGÉ ?", ["T'AS", "MANGÉ ?"], 1400, 190, BLANC)

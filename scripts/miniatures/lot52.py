"""
Miniatures du lot 52 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> …`. Usage : `python3 scripts/miniatures/lot52.py [arcade|pas|pouce] [1|2]`.
"""
import json
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot52.json"))["videos"].items()}


def faire(i, k, texte, lignes, y, taille, couleur, etal=(1.06, 1.08, 1.0)):
    os.makedirs(D[i], exist_ok=True)
    fabriquer(f"{S}/{i}/miniature-brut-{k}.png", f"{D[i]}/miniature{'' if k == 1 else '_b'}.jpg", texte, y=y, taille=taille, couleur=couleur,
              coupe=lignes, recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=etal)


def arcade(q=(1, 2)):
    if 1 in q: faire("arcade-souvenir", 1, "J'AI OUBLIÉ QUI ?", ["J'AI OUBLIÉ", "QUI ?"], 1365, 160, JAUNE)
    if 2 in q: faire("arcade-souvenir", 2, "ELLE MANGE TOUT", ["ELLE MANGE", "TOUT"], 1365, 160, BLANC)


def pas(q=(1, 2)):
    if 1 in q: faire("regle-pas", 1, "C'EST INTERDIT !", ["C'EST", "INTERDIT !"], 360, 124, JAUNE)
    if 2 in q: faire("regle-pas", 2, "LA MER REFUSE", ["LA MER", "REFUSE"], 1365, 170, BLANC)


TOUT = {"arcade": arcade, "pas": pas}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)

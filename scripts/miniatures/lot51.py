"""
Miniatures du lot 51 : deux variantes 1080×1920 par vidéo, règles v2 (voir regles_v2.py).
Images brutes : `scripts/sous-verrou.sh miniature <id> …`. Usage : `python3 scripts/miniatures/lot51.py [demain|laisse|defauts] [1|2]`.
"""
import json
import os
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

S = "histoires/sorties"
D = {k: "output/" + v["dossier"] for k, v in json.load(open("scripts/lots/lot51.json"))["videos"].items()}


def faire(i, k, texte, lignes, y, taille, couleur, etal=(1.06, 1.08, 1.0)):
    os.makedirs(D[i], exist_ok=True)
    fabriquer(f"{S}/{i}/miniature-brut-{k}.png", f"{D[i]}/miniature{'' if k == 1 else '_b'}.jpg", texte, y=y, taille=taille, couleur=couleur,
              coupe=lignes, recadrage=(0.5, 0.5, 1.0), vignette=(0.25, 0.75, 0.5), etal=etal)


def demain(q=(1, 2)):
    if 1 in q: faire("humour-demain", 1, "C'EST MOI !", ["C'EST", "MOI !"], 1365, 150, JAUNE)
    if 2 in q: faire("humour-demain", 2, "SEPT ? PARFAIT", ["SEPT ?", "PARFAIT"], 400, 150, BLANC)


def laisse(q=(1, 2)):
    if 1 in q: faire("regle-laisse", 1, "SES MAINS ?!", ["SES", "MAINS ?!"], 460, 180, JAUNE)
    if 2 in q: faire("regle-laisse", 2, "ON L'EFFACE", ["ON", "L'EFFACE"], 460, 180, BLANC)


def defauts(q=(1, 2)):
    if 1 in q: faire("marche-defauts", 1, "TROIS PIÈCES ?", ["TROIS", "PIÈCES ?"], 395, 160, JAUNE)
    if 2 in q: faire("marche-defauts", 2, "DÉFAUT À VENDRE", ["DÉFAUT À", "VENDRE"], 1365, 160, JAUNE)


TOUT = {"demain": demain, "laisse": laisse, "defauts": defauts}
if __name__ == "__main__":
    noms = [a for a in sys.argv[1:] if a in TOUT] or list(TOUT)
    q = tuple(int(a) for a in sys.argv[1:] if a in ("1", "2")) or (1, 2)
    for n in noms:
        TOUT[n](q)

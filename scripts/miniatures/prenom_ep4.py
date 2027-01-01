"""
Miniatures du Dernier Prénom, épisode 4 : deux variantes 1080×1920, règles v2 (voir regles_v2.py).
Images brutes : composition « Affiche » (voir prenom_ep3.py), à l'échelle 1 :
  A4 : {"ep":4,"t":60.3,"qui":"mael","pos":[1.0,0.3,4.2],"vers":[-0.1,3.0,-1],"fov":66}
  B4 : {"ep":4,"t":59.0,"qui":"mael","pos":[0.3,1.5,-1.3],"vers":[0,1.5,0],"fov":52}
Usage : python3 scripts/miniatures/prenom_ep4.py <dossier>
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

D, O = sys.argv[1], "output/dernier-prenom-ep4"
fabriquer(f"{D}/A4.jpg", f"{O}/miniature.jpg", "C'EST PAS MON OMBRE", y=1375, taille=150, couleur=JAUNE, coupe=["C'EST PAS", "MON OMBRE"], vignette=(0.25, 0.75, 0.45), etal=(1.06, 1.08, 1.12))
fabriquer(f"{D}/B4.jpg", f"{O}/miniature_b.jpg", "J'FAIS COMME LUI", y=1330, taille=150, couleur=BLANC, coupe=["J'FAIS", "COMME LUI"], vignette=(0.25, 0.75, 0.45), etal=(1.06, 1.08, 1.06))

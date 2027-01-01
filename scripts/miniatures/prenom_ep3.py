"""
Miniatures du Dernier Prénom, épisode 3 : deux variantes 1080×1920, règles v2 (voir regles_v2.py).
Images brutes : composition « Affiche » (video/souple/Affiche.tsx) à l'échelle 1, dans <dossier>/A.jpg et <dossier>/B.jpg :
  COMPO=Affiche npx tsx scripts/mouvement/rendre.ts images <paquet> <dossier> 1 'cam:<JSON>' A
  A : {"t":82.9,"qui":"iris","pos":[0.3,1.1,1.62],"vers":[0.07,1.24,0],"fov":46}
  B : {"t":58.72,"qui":"mael","pos":[1.75,0.35,4.25],"vers":[0.52,0.8,0],"fov":46}
Usage : python3 scripts/miniatures/prenom_ep3.py <dossier>
"""
import sys

sys.path.insert(0, "scripts/miniatures")
from regles_v2 import BLANC, JAUNE, fabriquer  # noqa: E402

D, O = sys.argv[1], "output/dernier-prenom-ep3"
fabriquer(f"{D}/A.jpg", f"{O}/miniature.jpg", "ELLE M'A BATTU", y=1340, taille=190, couleur=JAUNE, coupe=["ELLE M'A", "BATTU"], vignette=(0.25, 0.75, 0.45), etal=(1.06, 1.08, 1.04))
fabriquer(f"{D}/B.jpg", f"{O}/miniature_b.jpg", "SON OMBRE MENT", y=1335, taille=190, couleur=BLANC, coupe=["SON OMBRE", "MENT"], vignette=(0.25, 0.75, 0.45), etal=(1.06, 1.08, 1.04))

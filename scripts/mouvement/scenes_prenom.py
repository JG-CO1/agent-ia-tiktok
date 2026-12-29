"""Les scènes parlées de l'épisode 1 du Dernier Prénom, posées par clés (duel.py, pose_cles). Temps en secondes.
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_prenom.py --cuire"""
import os, sys
import duel
from duel import *
E, O = np.pi / 2, -np.pi / 2; ici = os.path.dirname(os.path.abspath(__file__)); BAS = dict(G=(0.28, 0.80, 0.05), D=(-0.28, 0.80, 0.05))
def acteur(nom, xz, vers, fin, cles): c = Combattant(nom, xz, vers, fin); c.pose_cles(sorted([(-0.5, {**BAS}, 0.01), *cles], key=lambda k: k[0]), vers); return c
def cuit(nom, cs, place, teles=()): cuire(cs, f"{ici}/../../video/public/mouvement/{nom}.json" if "--cuire" in sys.argv else None, place=place, plus={"teles": list(teles)})
# ------------------------------------------------------------------ 1. l'ouverture : celui qui n'a pas d'ombre ; celui qui perd son prénom ; celle dont l'ombre rétrécit
F = 9.6
cuit("prenom-s1", [
    acteur("minuit", (0, 0), O, F, [(0, dict(tete=6), 0.1), (2.6, dict(tete=12, dos=3), 0.8), (3.3, dict(G=(0.10, 1.30, 0.44), dos=12, tete=16, tour=8), 0.5), (4.6, dict(G=(0.10, 1.28, 0.46)), 0.4), (5.1, dict(G=(0.16, 1.62, 0.34), dos=2, tete=2, tour=0), 0.22), (6.5, dict(**BAS, tete=10), 0.7)]),
    acteur("homme", (-1.75, 0), E, F, [(0, dict(dos=4), 0.1), (3.0, dict(bas=0.46, gen=1, dos=12, tete=-22, G=(0.30, 0.70, 0.24), D=(-0.30, 0.70, 0.24)), 0.25), (4.7, dict(dos=6, tete=-30, G=(0.22, 1.15, 0.36), D=(-0.22, 1.10, 0.36)), 0.4), (5.7, dict(dos=30, tete=30, G=(0.26, 0.56, 0.14), D=(-0.26, 0.56, 0.14), bas=0.50), 0.4)]),
    acteur("iris", (-6.4, 1.2), 0.25, F, [(0, dict(tete=4), 0.1), (6.4, dict(G=(0.2, 1.20, 0.3), D=(-0.2, 1.15, 0.3), bas=0.05), 0.3), (6.85, dict(G=(0.52, 0.92, 0.12), D=(-0.52, 0.92, 0.12), bas=0.08, dos=-6, tete=-4), 0.12), (8.2, dict(bas=0.02, G=(0.34, 0.86, 0.1), D=(-0.34, 0.86, 0.1), dos=0, tete=2), 0.4)]),
], (-8.5, 0, -1))
# ------------------------------------------------------------------ 2. Maël et Elma ; puis le ting
duel.ECH.update(elma=0.68, minuit=1.32, mamie=0.86); F = 10.8
cuit("prenom-s2", [
    acteur("mael", (0, 0), 0.0, F, [(0, dict(D=(-0.62, 1.30, 0.10), G=(0.62, 1.30, 0.10), dos=-6, tete=-6), 0.1), (0.9, dict(D=(-0.60, 1.62, 0.12), G=(0.60, 1.62, 0.12), dos=-9), 0.25), (1.9, dict(D=(-0.22, 1.05, -0.02), G=(0.24, 1.05, -0.02), dos=0, tete=4, regard=22, tour=10), 0.4), (4.4, dict(cap=78, regard=0, tour=0, tete=2), 0.35), (8.1, dict(**BAS, dos=8, bas=0.06), 0.4), (8.6, dict(D=(-0.16, 1.28, 0.50), G=(0.28, 0.92, 0.05), dos=10, tete=0), 0.2), (9.5, dict(D=(-0.36, 1.10, -0.16), G=(0.18, 1.25, 0.34), bas=0.20, dos=22), 0.22)]),
    acteur("elma", (1.15, 0.35), -0.55, F, [(0, dict(tete=-22, G=(0.20, 1.10, 0.20), D=(-0.20, 1.10, 0.20)), 0.1), (2.1, dict(G=(-0.12, 1.12, 0.24), D=(0.12, 1.08, 0.24), tete=-14, cap=30), 0.3), (3.0, dict(G=(0.10, 1.62, 0.34), D=(-0.10, 1.62, 0.34), cap=30, tete=-6), 0.25), *[(3.15 + 0.16 * i, dict(G=(0.34 if i % 2 else 0.16, 1.70 if i % 2 else 1.54, 0.30), D=(-0.34 if i % 2 else -0.16, 1.70 if i % 2 else 1.54, 0.30)), 0.15) for i in range(6)], (4.4, dict(cap=112, G=(0.24, 1.0, 0.2), D=(-0.24, 1.0, 0.2), tete=-6), 0.35), (6.3, dict(x=-0.08, G=(0.18, 1.28, 0.26), D=(-0.36, 1.22, 0.12), cap=70, tete=-10), 0.5), (8.0, dict(cap=100), 0.5), (9.9, dict(G=(0.42, 1.5, 0.3), D=(-0.42, 1.5, 0.3), bas=0.1, tete=-4), 0.15)]),
    acteur("minuit", (0, 0.9), O, F, [(0, dict(x=15.0, tete=8), 0.01), (4.0, dict(x=12.5), 4.0), (7.6, dict(x=6.3), 3.6), (10.6, dict(x=5.2), 3.0), (8.9, dict(tete=2, regard=0), 0.4)]),
], (-18.6, 0, -1.9), [["mael", 9.72, 11.0]])
# ------------------------------------------------------------------ 3. après les Douze Coups
F = 20.4; X = 0.0; SOL = dict(G=(0.30, 0.42, 0.34), D=(-0.30, 0.42, 0.34))
cuit("prenom-s3", [
    acteur("mael", (0, 0), E, F, [(0, dict(**SOL, bas=0.50, gen=1, dos=46, tete=-20, cap=-32), 0.1), (2.7, dict(dos=30, tete=-24), 0.35), (5.4, dict(D=(-0.34, 1.05, 0.42), dos=22), 0.4), (8.2, dict(**SOL, dos=40, tete=14), 0.6), (9.75, dict(dos=14, tete=-10, D=(-0.34, 1.12, 0.54), G=(0.30, 0.55, 0.22), tour=10), 0.35), (11.7, dict(dos=26, tete=8, D=(-0.28, 0.62, 0.26)), 0.4), (12.2, dict(dos=26, tete=16, tour=0, cap=-42, D=(-0.24, 0.62, 0.24), G=(0.24, 0.62, 0.24)), 0.02), (13.6, dict(tete=-8, dos=14, regard=16), 0.4), (16.7, dict(regard=-14, tete=-6, dos=8), 0.5), (18.6, dict(D=(-0.24, 0.92, 0.40), dos=4, tete=-4), 0.3)]),
    acteur("elma", (1.15, 3.6), E, F, [(0, dict(z=0.0, cap=-70), 0.01), (2.45, dict(z=-3.35, cap=-34, G=(0.62, 1.42, 0.10), D=(-0.62, 1.42, 0.10), bas=0.10, tete=-20, dos=6), 0.34), (3.6, dict(tete=-26, bas=0.03), 0.4), (5.3, dict(G=(0.40, 1.2, 0.2), D=(-0.40, 1.2, 0.2)), 0.4), (6.1, dict(**BAS, tete=16, dos=8, bas=0.0), 0.5), (7.7, dict(tete=8), 0.4), (8.6, dict(cap=-8, regard=0), 0.5), (13.0, dict(x=9.0, pas=6.5), 4.4), (9.4, dict(regard=-60), 0.5), (11.2, dict(regard=0), 0.7)]),
    acteur("minuit", (2.85, 0.1), O, F, [(0, dict(dos=14, tete=16, G=(0.10, 1.20, 0.46), tour=6, cap=34), 0.1), (1.7, dict(dos=36, bas=0.18, G=(0.05, 0.80, 0.55), tour=12, x=-0.45), 1.3), (2.6, dict(dos=14, bas=0.04, tete=18, x=0.0, G=(0.20, 1.12, 0.36)), 0.25), (4.3, dict(dos=30, tete=20, bas=0.10, cote=8), 0.7), (5.2, dict(G=(0.04, 1.02, 0.52), tour=8), 0.35), (6.0, dict(G=(0.20, 1.22, 0.46), dos=4, tete=8, bas=0, cote=0), 0.35), (8.4, dict(G=(0.22, 1.16, 0.44)), 0.6), (8.9, dict(**BAS, tour=0, cap=180, tete=4), 0.6), (14.0, dict(x=14.0), 5.2)]),
    acteur("mamie", (1.2, 0.15), O + 0.62, F, [(0, dict(x=6.0, z=-6.0), 0.01), (12.4, dict(x=0.0, z=0.0, dos=30, bas=0.24, G=(0.14, 0.72, 0.50), D=(-0.14, 0.72, 0.50), tete=6), 0.02), (13.3, dict(G=(0.14, 0.36, 0.52), D=(-0.14, 0.36, 0.52), dos=46, bas=0.38), 0.45), (14.1, dict(dos=8, bas=0.02, D=(-0.30, 1.0, 0.05), G=(0.28, 0.96, 0.02), tete=14), 0.5), (15.2, dict(cote=6, tete=18), 0.4)]),
], (-19.9, 0, -1))

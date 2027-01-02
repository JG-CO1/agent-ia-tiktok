"""Le Dernier Prénom, épisode 6 : les scènes sans combat (docs/DERNIER-PRENOM-EP6-V2.md). Temps : secondes depuis le début de chaque scène.
   BASE_CMU=<captures> python3 scripts/mouvement/scenes_final.py [arrive descend matin]   sort en erreur si une main ou une jambe traverse un corps
   arrive : Maël monte les dernières marches et entre sur le cadran. descend : Elma dévale l'escalier de fer des rouages. matin : ils sortent par la porte, leur mère se retourne.
   Repère : cap 90 regarde +x, cap 0 regarde la caméra (+z)."""
import base64, json, os, sys
import numpy as np
from acteur import Acteur, Marches, controle, cuire, FPS
ici = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; E = dict(mael=1.0, elma=.68, maman=.97); veut = sys.argv[1:]; bon = True; oui = lambda n: not veut or n in veut
def troupe(t1, roles, marche=1.0, marches=None, parle=None): N = int((t1 + .5) * FPS); return {n: Acteur(n, N, sorted(cles, key=lambda k: k[0]), E[n], parle=(parle or {}).get(n, ()), marche=marche, marches=marches) for n, cles in roles.items()}
def fini(nom, A, reperes, baisse=0.0):
    global bon; print(nom); bon &= controle(list(A.values()), 0); f = f"{ici}final-{nom}.json"; cuire(list(A.values()), f); o = json.load(open(f)); o["reperes"] = reperes
    for k, p in o["pistes"].items():   # l'escalier finit en haut : on remet le palier à zéro
        if baisse: H = np.frombuffer(base64.b64decode(p["h"]), "<i2").reshape(-1, 3).astype(float); H[:, 1] -= baisse * 1000 / E[k]; p["h"] = base64.b64encode(np.round(H).astype("<i2").tobytes()).decode()
    json.dump(o, open(f, "w"))
MAIN = dict(G=(.09, 1.16, .2), D=(-.09, 1.16, .2))
if oui("arrive"):   # huit marches (36 cm, 20 cm) qui finissent au bord du cadran, en x = -26,4 ; il court jusqu'à sa place
    D = 2.6; A = troupe(D, {"mael": [(0, dict(x=-28.1, z=-1, cap=90, dos=8, tete=-8), .01), (2.3, dict(x=-22.4), 2.3), (2.35, dict(dos=2, tete=2), .3)]}, marche=0., marches=Marches(-29.28, 1, .36, .2, 8)); fini("arrive", A, dict(duree=D), baisse=1.6)
if oui("descend"):   # douze marches de fer, du palier (x = -25,9) au plancher (x = -21,6) ; elle s'arrête derrière Maël
    D = 1.6; A = troupe(D, {"elma": [(0, dict(x=-24.6, z=-1, cap=90, dos=10, tete=-4), .01), (1.45, dict(x=-21.5), 1.45), (1.5, dict(dos=2), .2)]}, marche=0., marches=Marches(-21.6, -1, .36, .2, 12)); fini("descend", A, dict(duree=D))
if oui("matin"):   # la porte est en x = 22,2, z = -2,7 ; la rue part vers +x
    M = dict(sort=2.3, bottes=1.4, rentre=4.0, tourne=5.2, maman=6.2, cest=7.0, court=7.25, bras=8.5, oiseau=9.1, vole=9.8, loin=10.5, yeux=12.0, duree=13.2)
    A = troupe(M["duree"], {
        "mael": [(0, dict(x=20.4, z=-2.2, cap=90), .01), (M["sort"], dict(x=25.0), M["sort"]), (M["bottes"] + .2, dict(regard=-40, tete=14), .5), (M["rentre"] + 1.2, dict(regard=0, tete=0), .5), (M["tourne"] + .6, dict(tete=-4, G=(.3, .95, .12)), .5), (M["court"] + .6, dict(G=(.335, .8, .03)), .6)],
        "elma": [(0, dict(x=20.7, z=-3.2, cap=90, tete=-4), .01), (M["sort"], dict(x=25.3), M["sort"]), (M["rentre"] - .1, dict(regard=-50, tete=-16), .4), (M["tourne"] + .5, dict(regard=0, tete=-6, **MAIN), .4), (M["court"] + 1.15, dict(x=28.35, z=-2.95), 1.15), (M["bras"], dict(G=(.2, 1.3, .42), D=(-.2, 1.3, .42), tete=-14), .3)],
        "maman": [(0, dict(x=29.5, z=-2.9, cap=90, tete=-10), .01), (M["tourne"] + .9, dict(cap=-90, tete=0), .9), (M["court"] + .9, dict(bas=.42, gen=1., dos=14, G=(.34, 1.0, .4), D=(-.34, 1.0, .4)), .8), (M["bras"] + .1, dict(G=(.16, 1.0, .46), D=(-.16, 1.0, .46), tete=10), .3)]}, marche=0.); fini("matin", A, M)
sys.exit(0 if bon else 1)

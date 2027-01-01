"""Le Dernier Prénom : ce que les combats de tous les épisodes partagent (coups ratés, téléportations, corps qui décollent, cuisson). Moteur : duel.py."""
import base64, json, os, sys
import duel
from duel import *
ICI = os.path.dirname(os.path.abspath(__file__)) + "/../../video/public/mouvement/"; E, O = np.pi / 2, -np.pi / 2; TELES = []
def tete(c, T, u, f, v=0.8, duree=0.5, haut=0.8): c.choc(T, {"crane": u * 13.5 * f + [0, haut, 0], "tete": u * 8.0 * f + [0, haut, 0], "cou": u * 5.2 * f, "torse": u * 3.4 * f, "dos2": u * 1.6 * f, "dos1": u * 0.8 * f, "mainG": [0, -2.5 * f, 0], "mainD": [0, -2.5 * f, 0]}, 0.86, duree, vrille=v * f, torsion=0.45 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 6.4 * f, "dos2": u * 7.4 * f, "bassin": u * 3.8 * f, "torse": u * 1.8 * f + [0, 0.8 * f, 0], "crane": -u * 4.6 * f + [0, -1.6 * f, 0], "tete": -u * 3.6 * f + [0, -1.2 * f, 0], "mainG": -u * 5.5 * f, "mainD": -u * 5.5 * f}, 0.82, duree, torsion=v)
def saute(c, A, Z, clip, tc, vers, xz):
    """il disparaît en A, il est là en Z, déjà dans le geste"""
    TELES.append([c.nom, round(A, 4), round(Z, 4)]); c.joue(clip, [(A + .02, tc - (Z - A - .02)), (Z, tc), (Z + 1.2, tc + 1.2)], vers=vers, ancre=(Z, "bassin", xz), coupe=True)
def rate(T, att, dfn, m, clip, tc, dir, av=.3, ap=.24, fondu=.16, d=(0, 0, 0)):
    """un vrai coup, de toutes ses forces, dans le vide"""
    coup(T, att, dfn, m, "face", clip, [(T - av, tc - av), (T, tc), (T + ap, tc + ap)], dir=dir, force=0, touche=False, ik=0, decale=d, fondu=fondu)
def decolle(c, T, T2, u, v, h, vr=0.0):
    """il quitte le sol : la tête part plus vite que les pieds"""
    Y_ = {"crane": 2.0, "tete": 1.8, "cou": 1.6, "torse": 1.4, "dos2": 1.22, "dos1": 1.1, "bassin": 1.0, "cuisse": .95, "jambe": .53, "pied": .09, "orteil": .03, "clav": 1.5, "bras": 1.4, "avb": 1.2, "main": 1.1}
    c.vole(T, T2, {a: u * v * (.62 + .36 * (Y_.get(a) or Y_[a[:-1]])) + [0, h, 0] for a in ["crane", *J]}, vrille=vr)
def esquive(c, T, cote=0, deg=4, bas=.05, recul=0.0, s=1):
    c.plie(T - .17, deg, bas, .15, .05, .2, cote=cote)
    if recul: c.recule(T - .14, (recul, 0), .07, .15)
GARDE = ("14_01", 19.8)
def piste(D, H):
    q = quat(D)
    for i in range(1, len(q)): q[i] = np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])
    return {"n": len(q), "q": base64.b64encode(np.clip(np.round(q * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(H * 1000).astype("<i2").tobytes()).decode()}
def cuit(cs, lieu, nom, regarde=(), pas=.1, fin=None, tailles=None):
    """cuit le combat dans ICI/<nom>.json ; regarde : des Acteurs (acteur.py) qui assistent ; --planche <fichier> dessine la planche"""
    R = cuire(cs, place=lieu); vrais = [q for q in COUPS if q["force"] > 0]
    for q in vrais: q["p"] = [round(float(x), 3) for x in q["p"]]; q["T"] = round(float(q["T"]), 4)
    duel.COUPS[:] = vrais; o = {"fps": FPS, "os": J, "parents": PAR, "repos": REPOS.round(4).tolist(), "coups": vrais, "reperes": {}, "pistes": {n: piste(D, H) for n, (D, H) in R.items()}, "teles": TELES}
    for a in regarde: o["pistes"][a.nom] = piste(a.Dm, a.H)
    json.dump(o, open(f"{ICI}{nom}.json", "w")); print("cuit :", nom)
    if "--planche" in sys.argv:
        import planche as pl; pl.COUL.update({n: ((20, 150, 150), (0, 80, 80)) for n in R if n not in pl.COUL}); pl.ECHELLE = tailles or {}; pl.planche(R, list(np.arange(0, fin, pas)), sys.argv[sys.argv.index("--planche") + 1], 12, marques=vrais)

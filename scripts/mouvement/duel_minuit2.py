"""PHASE 2 du duel (épisode 1) : ils vont trop vite pour l'œil, puis le taxi, puis Maël donne tout. Mêmes règles que duel_minuit.py ; se place entre son sourire (demi-temps 56) et les Douze Coups.
   BASE_CMU=<captures> python3 scripts/mouvement/duel_minuit2.py [--cuire] [--planche dossier]"""
import os, sys
import duel
from duel import *
h = 30 / 176; E, O = np.pi / 2, -np.pi / 2; B = lambda n: n * h; FINN = 56; F0 = 46.5; FIN = B(FINN + 1); duel.ECH["minuit"] = 1.32; duel.FIGE.add("minuit"); TELES = []
M = Combattant("mael", (-1.2, 0), E, FIN); N = Combattant("minuit", (0, 0), O, FIN); t = np.arange(M.N) * DT
def tete(c, T, u, f, v=0.8, duree=0.5, haut=0.8): c.choc(T, {"crane": u * 13.5 * f + [0, haut, 0], "tete": u * 8.0 * f + [0, haut, 0], "cou": u * 5.2 * f, "torse": u * 3.4 * f, "dos2": u * 1.6 * f, "dos1": u * 0.8 * f, "mainG": u * 4 * f + [0, 3 * f, 2], "mainD": u * 4 * f + [0, 3 * f, -2]}, 0.86, duree, vrille=v * f, torsion=0.45 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 6.4 * f, "dos2": u * 7.4 * f, "bassin": u * 3.8 * f, "torse": u * 1.8 * f + [0, 0.8 * f, 0], "crane": -u * 4.6 * f + [0, -1.6 * f, 0], "tete": -u * 3.6 * f + [0, -1.2 * f, 0], "mainG": -u * 5.5 * f, "mainD": -u * 5.5 * f}, 0.82, duree, torsion=v)
def monte(n0, n1, y): w = ((t >= B(n0)) & (t < B(n1))); M.H[w, 1] += y; M.pied[w] = 0
def bond(T, y, l=0.13): M.H[:, 1] += y * np.exp(-(((t - T) / l) ** 2)); M.pied[np.abs(t - T) < l * 1.4] = 0
BAS_G, BAS_D, LARGE = (0.30, 0.82, 0.08), (-0.30, 0.82, 0.08), dict(G=(0.55, 1.20, 0.20), D=(-0.55, 1.20, 0.20))
# Minuit
K = [(-0.5, dict(x=3.0), 0.01), (0, dict(G=BAS_G, D=BAS_D, tete=10), 0.4), (B(2.2), dict(**LARGE, dos=6, tete=14), 0.3),
     (B(5), dict(haut=1.75, x=0.95, G=(0.06, 1.16, 0.20), tour=-24, dos=8), 0.03), (B(7) - 0.02, dict(G=(0.04, 1.16, 0.50), tour=22), 0.09), (B(7.7), dict(x=1.35), 0.15),
     (B(9.2), dict(haut=2.35, x=1.2, cap=180, G=(0.06, 1.16, 0.20), tour=-24), 0.03), (B(11) - 0.02, dict(G=(0.04, 1.16, 0.50), tour=22), 0.09), (B(11.7), dict(x=0.8), 0.15),
     (B(12.7), dict(haut=0.0, x=-2.35, cap=180, G=(0.36, 1.05, -0.14), tour=-26, dos=10), 0.03), (B(14), dict(G=(0.05, 0.97, 0.52), tour=28, dos=34, bas=0.15), 0.08), (B(16), dict(tour=6), 0.4),
     (B(20), dict(**LARGE, dos=0, bas=0, tour=0, tete=8, x=-1.6), 0.7), (B(24.5), dict(G=BAS_G, D=BAS_D, x=0.0, cap=360), 0.6)]
# n, cible, côté d'où vient Maël (−1 devant, +1 derrière), membre, clip, instant, force, hauteur du bond
RAF = [(28, "face", -1, "poingD", "14_03", 12.02, 1.5, 0.52), (29.5, "cotes", 1, "poingG", "14_01", 24.21, 1.4, 0.14), (31, "face", -1, "poingG", "14_01", 37.09, 1.5, 0.52), (32, "ventre", -1, "poingD", "13_17", 18.53, 1.4, 0.12), (33, "face", -1, "poingD", "14_02", 15.06, 1.5, 0.52), (35, "face", 1, "poingD", "14_03", 29.83, 1.6, 0.52), (36, "ventre", 1, "poingG", "14_01", 24.21, 1.3, 0.12), (38, "face", -1, "poingG", "14_01", 37.09, 1.5, 0.52), (39, "cotes", -1, "poingD", "13_17", 18.53, 1.4, 0.14), (40, "face", -1, "poingD", "14_03", 12.02, 1.6, 0.52), (42, "face", 1, "poingD", "14_02", 15.06, 1.6, 0.52), (46.5, "face", -1, "poingD", "14_01", 37.41, 3.0, 0.50)]
x = 0.0
for n, ou, d, *_ , f, _b in RAF:
    T = B(n); p = -d; fin = n == F0; K += [(T + 0.07, dict(x=x + p * (0.6 if fin else 0.28), haut=0.35 if fin else 0.12, pli=0.5 if fin else 0.25, dos=(-26 if p > 0 else 20) if ou == "face" else (42 if p > 0 else -14), tete=-26 * p if ou == "face" else 14, tour=18 * (1 if n % 2 else -1), G=(0.5, 1.15, 0.1), D=(-0.45, 1.05, 0.25)), 0.07), (T + 0.17, dict(haut=0.0, pli=0.0), 0.09)]; x += p * 0.28
K += [(B(48.1), dict(haut=0.5, pli=0.8, x=2.0, dos=-36, tete=-40, G=(0.6, 1.5, 0.1), D=(-0.6, 1.5, 0.1)), 0.2), (B(49.5), dict(haut=0, pli=0, x=2.7, dos=34, bas=0.30, tete=16, tour=0, G=(0.5, 0.55, 0.35), D=(-0.5, 0.6, 0.2)), 0.2), (B(51), dict(x=3.0), 0.25), (B(54.4), dict(dos=2, bas=0, tete=14, G=BAS_G, D=BAS_D), 0.5)]
N.pose_cles(sorted(K, key=lambda k: k[0]), O)
# Maël : il disparaît avec lui
M.joue("14_02", [(0, 14.0), (B(3.2), 14.55)], vers=E); TELES += [["mael", 3, 6.5], ["minuit", 3.1, 6.45], ["mael", 7.7, 10.6], ["minuit", 7.75, 10.55], ["mael", 11.7, 13.3], ["minuit", 11.75, 13.25]]
for n, v, m, clip, tc in ((7, E, "poingD", "14_03", 12.02), (11, O, "poingG", "14_01", 37.09)):
    M.fin = None; T = B(n); a = T - 0.11; u = coup(T, M, N, m, "doigtG", clip, [(a, tc - 0.12), (T, tc), (T + 0.22, tc + 0.1)], dir=v, force=2.4 if n == 7 else 2.0, fondu=0.1); M.choc(T, {"torse": -u * 3, "crane": u * 5, "jambeG": -u * 5, "jambeD": -u * 4, "piedG": -u * 8, "piedD": -u * 6}, 0.7, 0.3)
monte(5, 9.3, 2.0); monte(9.3, 12.5, 2.75)
# la paume dans le ventre : il part dans le taxi
M.fin = None; M.joue("13_17", [(B(12.6), 17.6), (B(14), 17.95)], vers=O, ancre=(B(14), "bassin", (-1.25, 0)), coupe=True)
def frappe(T, g, ou, u, f, l): q = dict(T=T, qui="minuit", sur="mael", m="poing" + g, ou=ou, p=[0, 0, 0], u=[round(float(a), 3) for a in u], force=f, touche=True); COUPS.append(q); N.ik.append((T, "poing" + g, np.zeros(3), l, "mael", ou, u, q))
T = B(14); u = unit(np.array([0.74, 0.10, -0.67])); frappe(T, "G", "ventre", u, 2.6, 0.10)
Y_ = {"crane": 2.0, "tete": 1.8, "cou": 1.6, "torse": 1.4, "dos2": 1.22, "dos1": 1.1, "bassin": 1.0, "cuisse": 0.95, "jambe": 0.53, "pied": 0.09, "orteil": 0.03, "clav": 1.5, "bras": 1.4, "avb": 1.2, "main": 1.1}
TAXI_Z = -4.02
def taxi(ts, x, va):
    q = (x[:, 2] < TAXI_Z + RAY) & (np.abs(x[:, 0] - 4.0) < 2.3) & (x[:, 1] < 1.45)
    if q.any(): x[q, 2] = TAXI_Z + RAY[q]; va[q, 2] = np.abs(va[q, 2]) * 0.10; va[q, 0] *= 0.55
    return x, va
SOL = B(18.6); M.vole(T, SOL, {a: np.array([1, 0, 0]) * (11.6 - 1.6 * abs((Y_.get(a) or Y_[a[:-1]]) - 1.1)) * 0.74 + np.array([0, 0, -1]) * (11.6 - 1.6 * abs((Y_.get(a) or Y_[a[:-1]]) - 1.1)) * 0.67 + [0, 2.4, 0] for a in ["crane", *J]}, obs=(taxi,)); XS = M.xz(SOL)
M.joue("140_08", [(SOL, 2.3), (B(23), 3.4), (B(25), 5.0), (B(26.6), 5.3)], yaw=cap("140_08", 5.2, np.arctan2(-0.75, 0.66)), fondu=0.3, dos=True); M.tient(SOL + 0.1, B(22.5), "D", "ventre", 0.15)
# il donne tout
cote = 0; TELES.append(["mael", 26.4, 27.3])
for i, (n, ou, d, m, clip, tc, f, b) in enumerate(RAF):
    T = B(n); tele = d != cote; a = T - (0.13 if tele else 0.10)
    if tele and i: TELES.append(["mael", n - 1.15, n - 0.72])
    if tele: M.fin = None
    u = coup(T, M, N, m, ou, clip, [(a, tc - (T - a) * 1.2), (T, tc), (T + 0.24, tc + 0.22)], dir=E if d < 0 else O, force=f, fondu=0.08); cote = d; bond(T, b, 0.17 if n < F0 else 0.24)
    if ou == "face": tete(N, T, u, 0.7 * f if n < F0 else 1.6, v=0.6 * (1 if i % 2 else -1), duree=0.4)
    else: ventre(N, T, u, 0.75 * f, 0.4)
M.joue("14_02", [(B(49), 15.5), (B(55), 16.8)], vers=E, fondu=0.3, ancre=(B(51), "bassin", (-1.2, 0))); M.danse(B(50), B(55.8), 2.6)
print(f"  repères : contre le taxi {XS[0]:.2f} {XS[1]:.2f}")
if __name__ == "__main__":
    ici = os.path.dirname(os.path.abspath(__file__)); R = cuire([M, N], ici + "/../../video/public/mouvement/duel-minuit2.json" if "--cuire" in sys.argv else None, place=(-15, 0, -1), plus={"teles": TELES}, regards={"minuit": [(-1, FIN + 1, 0.15, 0.3)]})
    if "--planche" in sys.argv:
        d = sys.argv[sys.argv.index("--planche") + 1]; import planche as pl; pl.COUL["minuit"] = ((90, 30, 170), (40, 10, 80)); pl.ECHELLE = {"minuit": 1.32}; pl.planche(R, [B(1 + i * .5) for i in range(90)], f"{d}/p2.jpg", 10, H=250, marques=COUPS)

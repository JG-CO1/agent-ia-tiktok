"""ESSAI (27 déc. 2026) : Maël contre Iris, sur le toit, avec des corps souples et de vrais mouvements. Temps du combat T, sans les arrêts ni les ralentis.
   python3 scripts/mouvement/essai_souple.py [--planche dossier]"""
import sys
from duel import *
E, O = np.pi / 2, -np.pi / 2; FIN = 18.8
M = Combattant("mael", (-1.5, 0), E, FIN); S = Combattant("iris", (0.6, 0.05), O, FIN)
def tete(c, T, u, f, v=0.8, duree=0.38, haut=0.8): c.choc(T, {"crane": u * 11.5 * f + [0, haut, 0], "tete": u * 6.5 * f + [0, haut, 0], "cou": u * 3.6 * f, "torse": u * 1.9 * f, "dos2": u * 0.7 * f}, 0.82, duree, vrille=v * f, torsion=0.4 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 5.6 * f, "dos2": u * 6.6 * f, "bassin": u * 3.0 * f, "torse": u * 1.4 * f + [0, 0.6 * f, 0], "crane": -u * 6.2 * f + [0, -3.2 * f, 0], "tete": -u * 3.6 * f + [0, -1.6 * f, 0], "mainG": -u * 5 * f, "mainD": -u * 5 * f}, 0.8, duree, torsion=v)
# 1. Maël attaque tout de suite : gauche dans la garde, grande droite… dans le vide. Elle passe dessous et répond : foie, puis mâchoire.
S.joue("13_17", [(0, 17.62), (0.86, 18.30), (1.2, 18.72)], vers=O)
u = coup(0.52, M, S, "poingG", "garde", "14_01", [(0, 36.55), (0.52, 37.09), (0.86, 37.42), (1.6, 38.2)], dir=E, force=0.6); S.choc(0.52, {"mainG": u * 5, "mainD": u * 5, "avbG": u * 3, "avbD": u * 3, "torse": u * 1.2}, 0.4, 0.25)
u = coup(1.36, S, M, "poingG", "cotes", "14_01", [(0.98, 23.84), (1.36, 24.21), (1.7, 24.5)], dir=O, force=1.1); M.recule(1.36, u[[0, 2]] * 0.22, 0.12, 0.25); ventre(M, 1.36, u, 1.0, v=0.3)
u = coup(1.92, S, M, "poingD", "face", "14_02", [(1.62, 14.76), (1.92, 15.06), (2.3, 15.4)], dir=O, force=1.4); M.recule(1.92, u[[0, 2]] * 0.75, 0.22, 0.4); tete(M, 1.92, u, 0.74, v=1.0)
# 2. Le grand coup de pied tournant dans les côtes : il glisse sur trois mètres.
M.joue("14_02", [(2.1, 15.35), (3.4, 16.6)], vers=E, fondu=0.4)
u = coup(3.1, S, M, "piedD", "cotes", "135_07", [(2.42, 0.42), (2.8, 0.76), (3.1, 0.99), (3.6, 1.5), (4.3, 2.2)], dir=O, force=2.0, fondu=0.3); M.recule(3.1, (-2.2, -0.35), 0.34, 0.9); ventre(M, 3.1, u, 1.35, 0.6, v=0.7)
S.joue("14_01", [(3.75, 19.9), (6.4, 22.2)], vers=O, fondu=0.4, ancre=(4.7, "bassin", (0.2, 0.1)))
# 3. Il encaisse, il relève la tête, il fonce. Elle frappe… il passe dessous, et cette fois c'est lui qui compte : foie, foie, tempe, puis l'uppercut.
M.joue("17_10", [(3.6, 16.6), (4.55, 17.35)], vers=E, fondu=0.5)
M.joue("09_01", [(4.55, 0.10), (5.35, 0.90)], vers=E, fondu=0.22, ancre=(5.35, "bassin", (-1.05, 0)))
u = coup(5.72, S, M, "poingD", "face", "14_03", [(5.3, 11.60), (5.72, 12.02), (6.3, 12.6)], dir=O, force=0, touche=False, ik=0, decale=(0.1, 0, 0))
M.joue("13_17", [(5.42, 17.98), (5.72, 18.27), (6.0, 18.52)], vers=E, fondu=0.2, ancre=(5.72, "bassin", (-0.72, 0.1)))
u = coup(6.02, M, S, "poingD", "ventre", "13_17", [(5.74, 18.28), (6.02, 18.53), (6.2, 18.7)], dir=E, force=1.3, fondu=0.12); S.recule(6.02, (0.18, 0), 0.12, 0.2); ventre(S, 6.02, u, 0.8, v=-0.3)
u = coup(6.42, M, S, "poingG", "cotes", "14_01", [(6.14, 23.93), (6.42, 24.21), (6.5, 24.29)], dir=E, force=1.3, fondu=0.16); S.recule(6.42, (0.2, 0), 0.12, 0.2); ventre(S, 6.42, u, 0.85, v=0.45)
u = coup(6.74, M, S, "poingD", "face", "13_17", [(6.5, 21.52), (6.74, 21.75), (6.9, 21.9)], dir=E, force=1.4, fondu=0.16); S.recule(6.74, (0.3, 0), 0.14, 0.25); tete(S, 6.74, u, 1.0, v=0.9)
S.joue("14_02", [(6.95, 15.5), (8.2, 16.7)], vers=O, fondu=0.4)
u = coup(7.42, M, S, "poingD", "menton", "17_10", [(6.95, 17.62), (7.2, 17.86), (7.42, 18.06), (7.9, 18.5)], dir=E, force=1.8, fondu=0.2); S.recule(7.42, (1.5, 0.1), 0.3, 0.6); S.choc(7.42, {"crane": u * 7 + [0, 7, 0], "tete": u * 4 + [0, 5, 0], "cou": u * 2.5 + [0, 3, 0], "torse": u * 2.4 + [0, 2.2, 0], "mainG": [1, 3, 1.5], "mainD": [1, 3, -1.5]}, 0.9, 0.6)
# 4. Plus personne n'esquive : chacun encaisse et rend. Le dernier échange les touche tous les deux en même temps.
M.joue("14_01", [(8.0, 22.6), (8.7, 23.3)], vers=E, fondu=0.3, ancre=(8.55, "bassin", (1.45, 0)))
u = coup(8.52, S, M, "poingD", "face", "14_02", [(8.2, 14.72), (8.52, 15.05), (8.8, 15.32)], dir=O, force=1.4, fondu=0.2); M.recule(8.52, (-0.2, 0), 0.12, 0.2); tete(M, 8.52, u, 1.05, v=0.9)
u = coup(8.98, M, S, "poingD", "face", "14_03", [(8.68, 29.54), (8.98, 29.83), (9.2, 30.05)], dir=E, force=1.5, fondu=0.2); S.recule(8.98, (0.2, 0), 0.12, 0.2); tete(S, 8.98, u, 1.1, v=0.9)
u = coup(9.4, S, M, "poingG", "cotes", "14_01", [(9.12, 23.95), (9.4, 24.21), (9.6, 24.4)], dir=O, force=1.3, fondu=0.18); M.recule(9.4, (-0.15, 0), 0.12, 0.2); ventre(M, 9.4, u, 0.7, v=0.35)
u = coup(9.78, M, S, "poingG", "face", "14_01", [(9.5, 36.81), (9.78, 37.09), (9.9, 37.21)], dir=E, force=1.4, fondu=0.16); S.recule(9.78, (0.15, 0), 0.12, 0.2); tete(S, 9.78, u, 0.95, v=-0.9)
S.joue("14_02", [(10.0, 14.75), (10.32, 15.06), (10.7, 15.45)], vers=O, fondu=0.2)
u = coup(10.32, M, S, "poingD", "face", "14_03", [(9.98, 11.68), (10.32, 12.02), (10.8, 12.5)], dir=E, force=2, fondu=0.3, decale=(0.07, 0.05, 0))
co = {**COUPS[-1], "qui": "iris", "sur": "mael", "u": [-1.0, 0, 0]}; COUPS.append(co); S.ik.append((10.32, "poingD", np.array([0, -0.07, 0]), 0.16, "mael", "face", -u, co))
S.recule(10.32, (1.5, 0.1), 0.3, 0.7); tete(S, 10.32, u, 1.35, v=1.0); M.recule(10.32, (-2.6, 0), 0.34, 0.8); tete(M, 10.32, -u, 1.35, v=1.0)
# 5. Ils n'en peuvent plus. Ils se regardent. Ils repartent.
M.joue("139_16", [(10.8, 4.3), (12.2, 5.7)], vers=E, fondu=0.7, ancre=(11.6, "bassin", (-0.9, 0.1))); S.joue("139_17", [(10.8, 5.4), (12.3, 6.9)], vers=O, fondu=0.7, ancre=(11.6, "bassin", (3.2, 0)))
# 6. Elle saute, la jambe devant : il court et passe dessous. Ils se retournent. Le direct.
X0 = 2.6; TC = 13.16
S.joue("90_05", [(12.3, 1.44), (TC, 2.30), (13.9, 3.04)], vers=O, fondu=0.3, ancre=(TC, "bassin", (X0 + 0.1, -0.24)))
M.joue("09_01", [(12.16, 0.10), (12.86, 0.80)], vers=E, fondu=0.25, ancre=(12.86, "bassin", (X0 - 1.15, 0.2)))
M.joue("127_29", [(12.84, 0.36), (TC, 0.70), (13.9, 1.45)], vers=E, fondu=0.28, ancre=(TC, "bassin", (X0 - 0.1, 0.26)))
S.joue("14_02", [(13.55, 14.0), (14.3, 14.75)], vers=E, fondu=0.35, ancre=(14.25, "bassin", (X0 - 1.0, 0)))
KO = 14.32
u = coup(KO, M, S, "poingD", "face", "14_01", [(13.62, 36.75), (KO, 37.41), (15.0, 38.05)], dir=O, force=3, fondu=0.3)
V = {"crane": (18, 5), "tete": (15.5, 5.4), "cou": (13.5, 5.4), "torse": (12, 5.2), "dos2": (11, 5.1), "dos1": (10.5, 5.1), "bassin": (10, 5.1), "cuisseG": (9.8, 5), "cuisseD": (9.8, 5), "jambeG": (8.4, 4.8), "jambeD": (8.4, 5.2), "piedG": (7.4, 4.6), "piedD": (7.4, 5.4), "orteilG": (7.4, 4.6), "orteilD": (7.4, 5.4), "clavG": (12, 5.2), "clavD": (12, 5.2), "brasG": (11, 5.2), "brasD": (11, 5.2), "avbG": (8, 5), "avbD": (8, 5), "mainG": (6, 5), "mainD": (6, 5)}
S.tombe(KO, 16.6, 1.5); S.choc(KO, {a: u * h + [0, v, 0] for a, (h, v) in V.items()}, 0.9, 1.0, vrille=0.6)
S.joue("139_17", [(16.6, 0.9), (18.9, 2.9)], coupe=True)
M.joue("139_16", [(15.0, 4.0), (18.9, 7.8)], vers=O, fondu=0.8)
# elle passe franchement au-dessus de lui
t = np.arange(S.N) * DT; S.H[:, 1] += 0.16 * np.exp(-(((t - 13.08) / 0.14) ** 2))
def cuve(ts, x, va):
    """la citerne : un cylindre plein (x 9,4 ; z -0,6 ; rayon 1,75) à partir de 1,15 de haut ; dessous, ses pattes."""
    c = np.array([2.5 - 9.4, 0.6]); d = x[:, [0, 2]] - c; r = np.linalg.norm(d, axis=1); q = (r < 1.75 + RAY) & (x[:, 1] > 1.0)
    if q.any():
        n = d[q] / r[q][:, None]; x[q, 0] = c[0] + n[:, 0] * (1.75 + RAY[q]); x[q, 2] = c[1] + n[:, 1] * (1.75 + RAY[q]); vn = va[q, 0] * n[:, 0] + va[q, 2] * n[:, 1]; vn = np.minimum(vn, 0); va[q, 0] -= 1.25 * vn * n[:, 0]; va[q, 2] -= 1.25 * vn * n[:, 1]
    return x, va
if __name__ == "__main__":
    import os; ici = os.path.dirname(os.path.abspath(__file__)); R = cuire([M, S], ici + "/../../video/public/mouvement/essai-souple.json" if "--cuire" in sys.argv else None, {"iris": (cuve,)}, demi_tour=2.5, cote=[(12.7, 13.4, 0, 1)], regards={"mael": [(15.6, 19, 1.0, 0.95)], "iris": [(17.55, 19.2, 1.0, 1.25)]})
    if "--planche" in sys.argv:
        d = sys.argv[sys.argv.index("--planche") + 1]; from planche import planche; planche(R, [3.3 + i * 0.13 for i in range(24)], d + "/essai-a.jpg", 8, marques=COUPS); planche(R, [10.4 + i * 0.13 for i in range(24)] + [14.4 + i * 0.16 for i in range(24)], d + "/essai-c.jpg", 8, marques=COUPS)
        planche(R, [t + k for t in sorted({c["T"] for c in COUPS if c["touche"]}) for k in (-0.1, -0.05, 0, 0.034, 0.067, 0.1, 0.17, 0.3)], d + "/essai-b.jpg", 8, marques=COUPS)

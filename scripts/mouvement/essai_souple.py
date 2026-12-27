"""ESSAI (27 déc. 2026) : Maël contre Iris, sur le toit, avec des corps souples et de vrais mouvements. Temps du combat T, sans les arrêts ni les ralentis.
   python3 scripts/mouvement/essai_souple.py [--planche dossier]"""
import sys
from duel import *
E, O = np.pi / 2, -np.pi / 2; FIN = 22.6
M = Combattant("mael", (-1.5, 0), E, FIN); S = Combattant("iris", (0.6, 0.05), O, FIN)
def tete(c, T, u, f, v=0.8, duree=0.5, haut=0.8): c.choc(T, {"crane": u * 13.5 * f + [0, haut, 0], "tete": u * 8.0 * f + [0, haut, 0], "cou": u * 5.2 * f, "torse": u * 3.4 * f, "dos2": u * 1.6 * f, "dos1": u * 0.8 * f, "mainG": [0, -2.5 * f, 0], "mainD": [0, -2.5 * f, 0]}, 0.86, duree, vrille=v * f, torsion=0.45 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 6.4 * f, "dos2": u * 7.4 * f, "bassin": u * 3.8 * f, "torse": u * 1.8 * f + [0, 0.8 * f, 0], "crane": -u * 4.6 * f + [0, -1.6 * f, 0], "tete": -u * 3.6 * f + [0, -1.2 * f, 0], "mainG": -u * 5.5 * f, "mainD": -u * 5.5 * f}, 0.82, duree, torsion=v)
# la tête frappée tourne vers la caméra : on voit la douleur. Pour Maël (tourné vers +x) c'est +, pour Iris c'est −.
# 1. Maël attaque tout de suite : gauche dans la garde, grande droite… dans le vide. Elle répond : foie, puis mâchoire.
S.joue("13_17", [(0, 17.62), (0.86, 18.30), (1.2, 18.72)], vers=O)
u = coup(0.52, M, S, "poingG", "garde", "14_01", [(0, 36.55), (0.52, 37.09), (0.86, 37.42), (1.6, 38.2)], dir=E, force=0.6); S.choc(0.52, {"mainG": u * 6, "mainD": u * 6, "avbG": u * 4, "avbD": u * 4, "torse": u * 2.2, "crane": u * 3}, 0.5, 0.3); S.recule(0.52, (0.15, 0), 0.12, 0.2)
u = coup(1.36, S, M, "poingG", "cotes", "14_01", [(0.98, 23.84), (1.36, 24.21), (1.7, 24.5)], dir=O, force=1.3); M.recule(1.36, u[[0, 2]] * 0.25, 0.12, 0.25); ventre(M, 1.36, u, 1.15, v=0.3); M.plie(1.36, 26, 0.09, 0.1, 0.22, 0.35, cote=12)
u = coup(1.98, S, M, "poingD", "face", "14_02", [(1.68, 14.76), (1.98, 15.06), (2.36, 15.4)], dir=O, force=1.6); M.recule(1.98, u[[0, 2]] * 0.8, 0.22, 0.4); tete(M, 1.98, u, 1.0, v=0.75); M.plie(2.02, -7, 0.05, 0.1, 0.12, 0.35); M.tient(2.3, 2.85, "G", "joue", 0.16)
# 2. Le grand coup de pied tournant dans les côtes : il part en arrière, plié en deux, et tombe à genoux.
M.joue("14_02", [(2.18, 15.35), (3.48, 16.6)], vers=E, fondu=0.4)
K = 3.2
u = coup(K, S, M, "piedD", "cotes", "135_07", [(2.52, 0.42), (2.9, 0.76), (K, 0.99), (K + 0.5, 1.5), (K + 1.2, 2.2)], dir=O, force=2.2, fondu=0.3); M.recule(K, (-2.4, -0.3), 0.32, 1.0); ventre(M, K, u, 1.45, 0.6, v=0.5); M.plie(K, 34, 0.12, 0.12, 0.12, 0.35, cote=10)
M.joue("139_17", [(K + 0.22, 2.75), (K + 0.62, 3.0), (K + 1.3, 3.36), (K + 2.02, 5.0)], vers=E, fondu=0.34); M.tient(K + 0.12, K + 1.75, "G", "cotes", 0.16); M.plie(K + 0.75, 8, 0, 0.3, 0.5, 0.5)
S.joue("14_01", [(K + 0.65, 19.6), (7.2, 22.6)], vers=O, fondu=0.4, ancre=(K + 1.6, "bassin", (0.2, 0.1)))
# 3. Il relève la tête, il fonce. Elle frappe… il passe dessous, et cette fois c'est lui : ventre, côtes, tempe, puis l'uppercut qui la décolle du sol.
A = K + 2.0 - 4.55
M.joue("09_01", [(4.55 + A, 0.10), (5.35 + A, 0.90)], vers=E, fondu=0.24, ancre=(5.35 + A, "bassin", (-1.05, 0)))
VIDE = 5.72 + A; coup(VIDE, S, M, "poingD", "face", "14_03", [(VIDE - 0.42, 11.60), (VIDE, 12.02), (VIDE + 0.58, 12.6)], dir=O, force=0, touche=False, ik=0, decale=(0.1, 0, 0))
M.joue("13_17", [(VIDE - 0.3, 17.98), (VIDE, 18.27), (VIDE + 0.28, 18.52)], vers=E, fondu=0.2, ancre=(VIDE, "bassin", (-0.72, 0.1)))
H1 = VIDE + 0.32; u = coup(H1, M, S, "poingD", "ventre", "13_17", [(H1 - 0.28, 18.28), (H1, 18.53), (H1 + 0.18, 18.7)], dir=E, force=1.6, fondu=0.12); S.recule(H1, (0.2, 0), 0.12, 0.2); ventre(S, H1, u, 1.1, v=-0.3); S.plie(H1, 34, 0.12, 0.1, 0.2, 0.3)
H2 = H1 + 0.48; u = coup(H2, M, S, "poingG", "cotes", "14_01", [(H2 - 0.28, 23.93), (H2, 24.21), (H2 + 0.08, 24.29)], dir=E, force=1.4, fondu=0.16); S.recule(H2, (0.22, 0), 0.12, 0.2); ventre(S, H2, u, 1.0, v=-0.4); S.plie(H2, 16, 0.08, 0.1, 0.12, 0.3, cote=-16)
H3 = H2 + 0.44; u = coup(H3, M, S, "poingD", "face", "13_17", [(H3 - 0.24, 21.52), (H3, 21.75), (H3 + 0.16, 21.9)], dir=E, force=1.6, fondu=0.16); S.recule(H3, (0.35, 0), 0.14, 0.25); tete(S, H3, u, 1.15, v=-0.75)
S.joue("14_02", [(H3 + 0.22, 15.5), (H3 + 1.4, 16.7)], vers=O, fondu=0.4)
UP = H3 + 0.76; u = coup(UP, M, S, "poingD", "menton", "17_10", [(UP - 0.47, 17.62), (UP - 0.22, 17.86), (UP, 18.06), (UP + 0.5, 18.5)], dir=E, force=2.2, fondu=0.2)
W = {"crane": (6.6, 7.6), "tete": (5.2, 6.8), "cou": (4.2, 6.0), "torse": (3.2, 5.2), "dos2": (2.7, 4.8), "dos1": (2.4, 4.5), "bassin": (2.2, 4.3), "cuisseG": (2.2, 4.1), "cuisseD": (2.2, 4.1), "jambeG": (2.4, 3.8), "jambeD": (2.0, 4.0), "piedG": (3.0, 3.6), "piedD": (1.8, 4.2), "orteilG": (3.0, 3.6), "orteilD": (1.8, 4.2), "clavG": (3.2, 5.2), "clavD": (3.2, 5.2), "brasG": (3.0, 5.0), "brasD": (3.0, 5.0), "avbG": (2.0, 5.6), "avbD": (2.0, 5.6), "mainG": (1.0, 6.2), "mainD": (1.0, 6.2)}
DOS = UP + 0.98; S.vole(UP, DOS, {a: u * h * 0.85 + [0, v * 0.74, 0] for a, (h, v) in W.items()}, vrille=-0.5); XS = S.xz(DOS)[0]
# elle est sur le dos ; il avance vers elle, une main sur les côtes. Elle se relève quand même.
DEB = DOS + 1.75; S.joue("140_08", [(DOS, 1.55), (DOS + 0.45, 2.15), (DOS + 1.05, 3.6), (DEB, 5.3)], yaw=cap("140_08", 5.3, O), fondu=0.4, dos=True); S.tient(DOS + 0.75, DEB - 0.15, "G", "joue", 0.25)
X1 = min(XS - 1.75, S.xz(DEB)[0] - 1.2); M.joue("105_26", [(UP + 0.62, 3.3), (DEB - 0.55, 5.6)], vers=E, fondu=0.45, ancre=(DEB - 0.55, "bassin", (X1, 0)))
# 4. Plus personne n'esquive : chacun encaisse et rend. Le dernier échange les touche tous les deux en même temps.
M.joue("14_01", [(DEB - 0.5, 22.6), (DEB + 0.3, 23.3)], vers=E, fondu=0.3, ancre=(DEB + 0.1, "bassin", (X1, 0)))
G1 = DEB + 0.28; u = coup(G1, S, M, "poingD", "face", "14_02", [(G1 - 0.32, 14.72), (G1, 15.05), (G1 + 0.28, 15.32)], dir=O, force=1.6, fondu=0.2); M.recule(G1, (-0.25, 0), 0.12, 0.2); tete(M, G1, u, 1.2, v=0.4); M.plie(G1 + 0.02, -6, 0.06, 0.1, 0.1, 0.3)
G2 = G1 + 0.52; u = coup(G2, M, S, "poingD", "face", "14_03", [(G2 - 0.3, 29.54), (G2, 29.83), (G2 + 0.22, 30.05)], dir=E, force=1.6, fondu=0.2); S.recule(G2, (0.25, 0), 0.12, 0.2); tete(S, G2, u, 1.25, v=-0.75); S.plie(G2 + 0.02, -6, 0.06, 0.1, 0.1, 0.3)
# elle répond d'un coup de pied tournant dans les côtes ; lui d'un coup de pied droit dans le ventre
G3 = G2 + 0.66; u = coup(G3, S, M, "piedG", "cotes", "135_07", [(G3 - 0.48, 3.2), (G3 - 0.2, 3.46), (G3, 3.68), (G3 + 0.4, 4.1)], dir=O, force=1.8, fondu=0.2); M.recule(G3, (-0.42, 0), 0.12, 0.05); ventre(M, G3, u, 1.0, v=0.35); M.plie(G3, 18, 0.12, 0.1, 0.12, 0.3, cote=16)
G4 = G3 + 0.78; u = coup(G4, M, S, "piedG", "ventre", "135_04", [(G4 - 0.42, 4.44), (G4 - 0.16, 4.70), (G4, 4.86), (G4 + 0.36, 5.24)], dir=E, force=1.8, fondu=0.22); S.recule(G4, (0.75, 0), 0.16, 0.05); ventre(S, G4, u, 1.15, v=-0.3); S.plie(G4, 24, 0.12, 0.1, 0.12, 0.3)
M.joue("14_03", [(G4 + 0.34, 11.2), (G4 + 0.6, 11.46)], vers=E, fondu=0.2)
DB = G4 + 0.82; S.joue("14_02", [(DB - 0.32, 14.75), (DB, 15.06), (DB + 0.38, 15.45)], vers=O, fondu=0.2)
u = coup(DB, M, S, "poingD", "face", "14_03", [(DB - 0.34, 11.68), (DB, 12.02), (DB + 0.48, 12.5)], dir=E, force=2.2, fondu=0.3, decale=(0.02, 0.05, 0))
co = {**COUPS[-1], "qui": "iris", "sur": "mael", "u": [-1.0, 0, 0]}; COUPS.append(co); S.ik.append((DB, "poingD", np.array([0, -0.07, 0]), 0.16, "mael", "face", -u, co))
S.recule(DB, (1.5, 0.1), 0.3, 0.7); tete(S, DB, u, 1.5, v=-0.8); M.recule(DB, (-2.4, 0), 0.34, 0.8); tete(M, DB, -u, 1.5, v=0.8); S.plie(DB + 0.02, -8, 0.12, 0.1, 0.14, 0.4); M.plie(DB + 0.02, -8, 0.14, 0.1, 0.14, 0.4)
# 5. Ils n'en peuvent plus : lui un genou à terre, elle pliée sur ses côtes. Ils se regardent. Ils repartent.
XM, XI = M.xz(DB + 1.2)[0], S.xz(DB + 1.2)[0]
M.joue("139_17", [(DB + 0.42, 3.62), (DB + 1.05, 4.05), (DB + 1.5, 4.24), (DB + 2.15, 5.5)], vers=E, fondu=0.5); M.tient(DB + 0.5, DB + 1.7, "D", "joue", 0.25)
S.joue("139_16", [(DB + 0.42, 3.32), (DB + 1.2, 4.1), (DB + 2.2, 5.1)], vers=O, fondu=0.5); S.tient(DB + 0.4, DB + 1.75, "G", "cotes", 0.22); S.plie(DB + 0.4, 24, 0.08, 0.3, 0.9, 0.5)
# 6. Elle saute, la jambe devant : il court et passe dessous. Ils se retournent. Le direct.
TC = DB + 2.98; C = TC - 13.16; X0 = (XM + XI) / 2
S.joue("90_05", [(12.3 + C, 1.44), (TC, 2.30), (13.9 + C, 3.04)], vers=O, fondu=0.3, ancre=(TC, "bassin", (X0 + 0.1, -0.24)))
M.joue("09_01", [(12.16 + C, 0.10), (12.86 + C, 0.80)], vers=E, fondu=0.25, ancre=(12.86 + C, "bassin", (X0 - 1.15, 0.2)))
M.joue("127_29", [(12.84 + C, 0.36), (TC, 0.70), (13.9 + C, 1.45)], vers=E, fondu=0.28, ancre=(TC, "bassin", (X0 - 0.1, 0.26)))
S.joue("14_02", [(13.55 + C, 14.0), (14.3 + C, 14.75)], vers=E, fondu=0.35, ancre=(14.25 + C, "bassin", (X0 - 1.0, 0)))
KO = 14.32 + C
u = coup(KO, M, S, "poingD", "face", "14_01", [(KO - 0.7, 36.75), (KO, 37.41), (KO + 0.68, 38.05)], dir=O, force=3, fondu=0.3)
V = {"crane": (18, 5), "tete": (15.5, 5.4), "cou": (13.5, 5.4), "torse": (12, 5.2), "dos2": (11, 5.1), "dos1": (10.5, 5.1), "bassin": (10, 5.1), "cuisseG": (9.8, 5), "cuisseD": (9.8, 5), "jambeG": (8.4, 4.8), "jambeD": (8.4, 5.2), "piedG": (7.4, 4.6), "piedD": (7.4, 5.4), "orteilG": (7.4, 4.6), "orteilD": (7.4, 5.4), "clavG": (12, 5.2), "clavD": (12, 5.2), "brasG": (11, 5.2), "brasD": (11, 5.2), "avbG": (8, 5), "avbD": (8, 5), "mainG": (6, 5), "mainD": (6, 5)}
S.tombe(KO, KO + 2.28, 1.5); S.choc(KO, {a: u * h + [0, v, 0] for a, (h, v) in V.items()}, 0.9, 1.0, vrille=0.8, torsion=0.9)
S.joue("139_17", [(KO + 2.28, 0.9), (KO + 4.58, 2.9)], coupe=True)
M.joue("139_16", [(KO + 0.68, 4.0), (KO + 4.58, 7.8)], vers=O, fondu=0.8); M.tient(KO + 1.0, KO + 3.2, "G", "cotes", 0.4)
DT_ = 2.5 + 0.5 * round(2 * (X0 - 2.6))   # le combat a avancé : tout le décor se recale de la même longueur
print(f"  repères : genoux {K:.2f}, vide {VIDE:.2f}, uppercut {UP:.2f}, au sol {DOS:.2f} (x {XS:.2f}), debout {DEB:.2f}, double {DB:.2f}, saut {TC:.2f}, direct {KO:.2f} ; centre {X0:.2f}, décor {DT_}")
# elle passe franchement au-dessus de lui
t = np.arange(S.N) * DT; S.H[:, 1] += 0.16 * np.exp(-(((t - TC + 0.08) / 0.14) ** 2))
# le jeu de jambes : partout où ils boxent
for T0, T1 in ((0, K + 0.04), (VIDE - 0.24, UP - 0.4), (DEB - 0.45, G4 - 0.34), (G4 + 0.3, DB + 0.06)): M.danse(T0, T1)
for T0, T1 in ((0, K - 0.62), (K + 0.8, UP - 0.02), (DEB - 0.05, G3 - 0.42), (G3 + 0.3, DB + 0.06), (13.72 + C, KO)): S.danse(T0, T1)
def cuve(ts, x, va):
    """la citerne : un cylindre plein (x 9,4 ; z -0,6 ; rayon 1,75) à partir de 1,15 de haut ; dessous, ses pattes."""
    c = np.array([DT_ - 9.4, 0.6]); d = x[:, [0, 2]] - c; r = np.linalg.norm(d, axis=1); q = (r < 1.75 + RAY) & (x[:, 1] > 1.0)
    if q.any():
        n = d[q] / r[q][:, None]; x[q, 0] = c[0] + n[:, 0] * (1.75 + RAY[q]); x[q, 2] = c[1] + n[:, 1] * (1.75 + RAY[q]); vn = va[q, 0] * n[:, 0] + va[q, 2] * n[:, 1]; vn = np.minimum(vn, 0); va[q, 0] -= 1.25 * vn * n[:, 0]; va[q, 2] -= 1.25 * vn * n[:, 1]
    return x, va
if __name__ == "__main__":
    import os; ici = os.path.dirname(os.path.abspath(__file__)); R = cuire([M, S], ici + "/../../video/public/mouvement/essai-souple.json" if "--cuire" in sys.argv else None, {"iris": (cuve,)}, demi_tour=DT_, cote=[(TC - 0.46, TC + 0.24, 0, 1)], regards={"mael": [(KO + 1.28, KO + 4.7, 1.0, 0.95), (K + 0.1, K + 0.9, 0.0, 0.7)], "iris": [(KO + 3.23, KO + 4.9, 1.0, 1.25)]}, reperes=dict(K=K, VIDE=VIDE, UP=UP, DOS=DOS, DEB=DEB, DB=DB, TC=TC, KO=KO))
    if "--planche" in sys.argv:
        d = sys.argv[sys.argv.index("--planche") + 1]; from planche import planche; planche(R, [0.05 + i * 0.07 for i in range(32)], d + "/essai-0.jpg", 8, marques=COUPS); planche(R, [G2 + 0.1 + i * 0.07 for i in range(32)], d + "/essai-1.jpg", 8, marques=COUPS); planche(R, [K + i * 0.1 for i in range(24)], d + "/essai-a.jpg", 8, marques=COUPS); planche(R, [UP + i * 0.13 for i in range(32)], d + "/essai-c.jpg", 8, marques=COUPS); planche(R, [DB + i * 0.12 for i in range(48)], d + "/essai-d.jpg", 8, marques=COUPS)
        planche(R, [t + k for t in sorted({c["T"] for c in COUPS if c["touche"]}) for k in (-0.1, -0.05, 0, 0.04, 0.08, 0.13, 0.2, 0.3)], d + "/essai-b.jpg", 8, marques=COUPS)

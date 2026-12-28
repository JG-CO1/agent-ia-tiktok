"""EXTRAIT (28 déc. 2026) : Maël contre Monsieur Minuit, dans la rue des Néons. Les instants sont comptés en demi-temps de la funk (176 à la minute).
   BASE_CMU=<captures> python3 scripts/mouvement/duel_minuit.py [--cuire] [--planche dossier]
   Repère du duel : Minuit en x = 0 regarde vers −x ; Maël arrive des x négatifs. `place` pose tout ça dans la rue."""
import sys
import duel
from duel import *
h = 30 / 176; E, O = np.pi / 2, -np.pi / 2; RAL = 0.62                      # RAL : ce que durent, pour les corps, les 8 demi-temps du seul ralenti
B = lambda n: n * h if n <= 64 else (64 * h + (n - 64) / 8 * RAL if n <= 72 else (n - 72) * h + 64 * h + RAL)
FIN = B(120); duel.ECH["minuit"] = 1.32; duel.FIGE.add("minuit")
M = Combattant("mael", (-6.2, 0), E, FIN); N = Combattant("minuit", (0, 0), O, FIN)
def tete(c, T, u, f, v=0.8, duree=0.5, haut=0.8): c.choc(T, {"crane": u * 13.5 * f + [0, haut, 0], "tete": u * 8.0 * f + [0, haut, 0], "cou": u * 5.2 * f, "torse": u * 3.4 * f, "dos2": u * 1.6 * f, "dos1": u * 0.8 * f, "mainG": [0, -2.5 * f, 0], "mainD": [0, -2.5 * f, 0]}, 0.86, duree, vrille=v * f, torsion=0.45 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 6.4 * f, "dos2": u * 7.4 * f, "bassin": u * 3.8 * f, "torse": u * 1.8 * f + [0, 0.8 * f, 0], "crane": -u * 4.6 * f + [0, -1.6 * f, 0], "tete": -u * 3.6 * f + [0, -1.2 * f, 0], "mainG": -u * 5.5 * f, "mainD": -u * 5.5 * f}, 0.82, duree, torsion=v)
# ------------------------------------------------------------------ Minuit : une main dans le dos, l'autre fait tout ; ses pieds ne bougent pas avant les Douze Coups
DOS, REPOS_G = (-0.13, 1.02, -0.2), (0.27, 0.80, 0.05)
PARE = [(16, (0.06, 1.13, 0.44)), (24, (0.20, 1.24, 0.42)), (26, (-0.06, 1.18, 0.44)), (27.5, (0.20, 1.02, 0.44)), (29, (0.02, 1.34, 0.42)), (30.5, (0.24, 1.16, 0.44)), (32, (0.06, 1.13, 0.46))]
K = [(0, dict(D=DOS, G=REPOS_G, dos=0, tete=2), 0.5), (B(16) - 0.05, dict(G=PARE[0][1], tete=6), 0.42), (B(21), dict(cote=5, tete=9), 0.5)]
for n, g in PARE[1:]: K += [(B(n) - 0.03, dict(G=g, tour=g[0] * -30 + 3, cote=0, tete=7), 0.12)]
PIC = 37
K += [(B(33.6), dict(G=(0.26, 1.44, 0.26), tour=-6), 0.2), (B(35.4), dict(G=(0.14, 1.36, 0.22), dos=2, tour=-4, tete=10), 0.3), (B(PIC) - 0.01, dict(G=(0.08, 1.36, 0.50), dos=5, tour=10), 0.09), (B(41), dict(tour=0, dos=0), 0.5), (B(43), dict(G=(0.20, 1.02, 0.30)), 0.6), (B(48), dict(G=REPOS_G, tete=2), 0.6)]
# il relève à peine la main pour la gifle ; elle passe au-dessus ; le poing dans le ventre le plie (un peu), l'uppercut lui renverse la tête
VENTRE, UP = 62, 64
K += [(B(59.5), dict(G=(0.46, 1.42, -0.02), tour=-22), 0.4), (B(61.4), dict(G=(-0.22, 1.36, 0.42), tour=26, dos=8), 0.13), (B(VENTRE) + 0.10, dict(dos=20, G=(0.10, 1.15, 0.34), tour=8, tete=6, bas=0.05), 0.1), (B(UP), dict(dos=12), 0.2), (B(UP) + 0.16, dict(dos=-13, tete=-34, bas=0.0, G=(0.42, 0.98, 0.12), tour=0), 0.16), (B(71), dict(tete=-30, dos=-10), 0.3)]
K += [(B(76.5), dict(dos=4, tete=12, G=REPOS_G, D=(-0.27, 0.80, 0.05)), 0.75), (B(80), dict(x=0.0, D=(-0.33, 0.92, 0.06), G=(0.33, 0.92, 0.06)), 0.4)]
# LES DOUZE COUPS
SERIE = [(82, "G", "face"), (84, "D", "ventre"), (86, "G", "face"), (87.5, "D", "cotes"), (89, "G", "face"), (90, "D", "face"), (91, "G", "cotes"), (92, "D", "face"), (93, "G", "ventre"), (94, "D", "face"), (96, "G", "face")]
PAS = 0.20; XM0 = -1.36; FR = []; xn = 0.0
for i, (n, g, ou) in enumerate(SERIE):
    s = 1 if g == "G" else -1; T = B(n); y = 1.27 if ou == "face" else 0.95; av = 0.15 if n >= 88 else 0.27
    bas = ou != "face"; K += [(T - av * 0.62, {g: (s * 0.36, y + 0.08, -0.12), "tour": -24 * s, "dos": 9}, av * 0.5), (T, {g: (0.04 * s, y, 0.52), "tour": 26 * s, "dos": 34 if bas else 14, "bas": 0.16 if bas else 0.03}, av * 0.6)]; FR.append((T, g, ou, i))
XF = -PAS * 10 - 0.08; FIN_ = 104
K += [(B(99), dict(tour=0, dos=0, D=DOS, G=(0.34, 1.20, 0.05), tete=14), 0.5), (B(102.4), dict(G=(0.24, 2.02, -0.05), dos=-7, bas=0), 0.6), (B(FIN_), dict(G=(0.05, 0.92, 0.52), dos=30, tour=16, tete=2, bas=0.12), 0.13), (B(108), dict(dos=26, bas=0.10), 0.5), (B(114), dict(dos=2, tour=0, bas=0, G=REPOS_G, tete=16), 0.9)]
N.pose_cles(sorted(K, key=lambda k: k[0]), O)
# ------------------------------------------------------------------ Maël
# 1. il charge ; son plus grand coup s'arrête net sur un doigt
M.joue("14_02", [(0, 14.0), (B(6), 14.7)], vers=E); M.joue("09_01", [(B(5.5), 0.05), (B(12.8), 1.15)], vers=E, fondu=0.3, ancre=(B(12.8), "bassin", (-2.5, 0.0)))
u = coup(B(16), M, N, "poingD", "doigtG", "14_01", [(B(12.6), 36.75), (B(16), 37.41), (B(21), 37.42), (B(22), 37.5)], dir=E, force=2.4, fondu=0.24)
M.choc(B(16), {"mainD": -u * 5, "avbD": -u * 5, "torse": -u * 2.5, "crane": u * 4}, 0.4, 0.3)
for k in range(1, 8): M.ik.append((B(16) + 0.11 * k, "poingD", np.zeros(3), 0.13, "minuit", "doigtG", u, None))   # il pousse de toutes ses forces, le doigt ne recule pas
duel.BRAS_SEUL.add(B(16)); t = np.arange(M.N) * DT; M.H[:, 0] -= 0.17 * lisse((t - B(13)) / 0.45) * (1 - lisse((t - B(21.5)) / 0.4)); M.H[:, 1] -= 0.05 * lisse((t - B(13.5)) / 0.4) * (1 - lisse((t - B(21.5)) / 0.4))   # le bras bien tendu
# 2. la rafale : tout ce qu'il a, et le doigt est déjà là
RAF = [(24, "poingG", "14_01", 37.09, 0.26, 0.9), (26, "poingD", "14_03", 12.02, 0.26, 1.1), (27.5, "poingG", "14_01", 24.21, 0.2, 0.9), (29, "poingD", "14_02", 15.06, 0.2, 1.1), (30.5, "poingG", "14_01", 37.09, 0.2, 0.9), (32, "poingD", "14_03", 29.83, 0.22, 1.5)]
for n, m, clip, tc, av, f in RAF:
    T = B(n); u = coup(T, M, N, m, "doigtG", clip, [(T - av, tc - av * 1.05), (T, tc), (T + 0.24, tc + 0.24)], dir=E, force=f, fondu=0.15); M.choc(T, {"main" + m[-1]: -u * 4 * f, "avb" + m[-1]: -u * 3 * f, "torse": -u * 1.2}, 0.35, 0.2)
M.danse(B(22.5), B(35)); M.joue("13_17", [(B(33), 17.62), (B(PIC), 18.05)], vers=E, fondu=0.25); M.recule(B(33), (0.24, 0), 0.16, 0.3)   # emporté par son propre élan
# 3. la pichenette : il décolle et traverse la vitrine
T = B(PIC); u = np.array([-1.0, 0, 0]); q = dict(T=T, qui="minuit", sur="mael", m="poingG", ou="face", p=[0, 0, 0], u=[-1.0, 0.0, 0.0], force=2.6, touche=True); COUPS.append(q); N.ik.append((T, "poingG", np.zeros(3), 0.13, "mael", "face", u, q))
Y_ = {"crane": 2.0, "tete": 1.8, "cou": 1.6, "torse": 1.4, "dos2": 1.22, "dos1": 1.1, "bassin": 1.0, "cuisse": 0.95, "jambe": 0.53, "pied": 0.09, "orteil": 0.03, "clav": 1.5, "bras": 1.4, "avb": 1.2, "main": 1.1}
W = {a: 5 + 5 * (Y_.get(a) or Y_[a[:-1]]) for a in ["crane", *J]}   # la tête part bien plus vite que les pieds : il bascule et retombe sur le dos
import os; RO = float(os.environ.get("RO", 1.0)); SOL = B(43); M.vole(T, SOL, {a: np.array([-v + (-RO if a[-1] == "G" else RO if a[-1] == "D" else 0), 3.2, 0]) for a, v in W.items()}); XS = M.xz(SOL)[0]
# 4. il se relève, il repart
DEB = B(52); M.joue("140_08", [(SOL, 1.55), (SOL + 0.3, 2.2), (SOL + 0.75, 3.7), (DEB, 5.2)], yaw=cap("140_08", 5.2, E), fondu=0.35, dos=True); M.tient(SOL + 0.35, DEB - 0.1, "G", "joue", 0.22)
M.joue("09_01", [(B(52), 0.02), (B(60), 1.12)], vers=E, fondu=0.25, ancre=(B(60), "bassin", (-1.85, 0.1)))
# 5. il passe sous la gifle : ventre, puis l'uppercut qui fait voler le chapeau
M.joue("13_17", [(B(60), 17.98), (B(61.2), 18.27), (B(61.8), 18.40)], vers=E, fondu=0.16, ancre=(B(61.4), "bassin", (-1.05, 0.12))); M.plie(B(60.2), 30, 0.20, 0.14, 0.12, 0.2)
u = coup(B(VENTRE), M, N, "poingD", "ventre", "13_17", [(B(VENTRE) - 0.2, 18.32), (B(VENTRE), 18.53), (B(VENTRE) + 0.1, 18.62)], dir=E, force=1.5, fondu=0.12); ventre(N, B(VENTRE), u, 0.45)
u = coup(B(UP), M, N, "poingG", "menton", "17_10", [(B(UP) - 0.3, 17.75), (B(UP) - 0.16, 17.90), (B(UP), 18.06), (B(UP) + 0.36, 18.17), (B(UP) + 0.62, 18.5)], dir=E, force=2.4, fondu=0.14, mir=True); N.choc(B(UP), {"crane": [4.5, 7, 0], "tete": [3.5, 5, 0], "torse": [1.2, 1.5, 0]}, 0.6, 0.6)
M.joue("14_02", [(B(72.5), 15.5), (B(80), 16.8)], vers=E, fondu=0.4, ancre=(B(76), "bassin", (XM0 - 0.15, 0))); M.danse(B(74), B(97))
for k, y in ((0.07, 0.22), (0.15, 0.42), (0.23, 0.50), (0.31, 0.48), (0.39, 0.36)): M.ik.append((B(UP) + k, "poingG", np.array([-0.16 - 0.5 * k, y, 0.05]), 0.12, "minuit", "menton", u, None))   # le poing finit très haut
t = np.arange(M.N) * DT; M.H[:, 1] += 0.34 * np.exp(-(((t - B(UP) - 0.14) / 0.17) ** 2)); M.pied[(t > B(UP) - 0.12) & (t < B(UP) + 0.42)] = 0   # l'uppercut l'emporte, il quitte le sol
# 6. les Douze Coups
for T, g, ou, i in FR:
    f = [1.7, 1.5, 1.6, 1.3, 1.3, 1.2, 1.2, 1.2, 1.3, 1.4, 2.0][i]; s = 1 if g == "G" else -1; u = unit(np.array([-1.0, 0.0, 0.32 * s])); q = dict(T=T, qui="minuit", sur="mael", m="poing" + g, ou=ou, p=[0, 0, 0], u=[round(float(x), 3) for x in u], force=f, touche=True); COUPS.append(q); N.ik.append((T, "poing" + g, np.zeros(3), 0.09, "mael", ou, u, q))
    M.recule(T, (-PAS - (0.35 if i == 10 else 0), 0.05 * s), 0.07, 0.12)
    if ou == "face": tete(M, T, u, 0.62 * f, v=0.62 * s, duree=0.32)
    else: ventre(M, T, u, 0.62 * f, 0.3, v=0.25 * s); M.plie(T, 20, 0.08, 0.06, 0.06, 0.16)
M.joue("139_17", [(B(96.6), 2.75), (B(99.5), 3.0), (B(103.5), 3.25)], vers=E, fondu=0.4); M.plie(B(97), 12, 0.05, 0.3, 0.5, 0.2)
T = B(FIN_); u = unit(np.array([-0.30, -1.0, 0])); q = dict(T=T, qui="minuit", sur="mael", m="poingG", ou="nuque", p=[0, 0, 0], u=[round(float(x), 3) for x in u], force=3, touche=True); COUPS.append(q); N.ik.append((T, "poingG", np.zeros(3), 0.13, "mael", "nuque", u, q))
M.tombe(T); M.choc(T, {a: np.array([-1.2 - v * 0.10, -9.0, 0.4]) for a, v in W.items()}, 0.9, 0.8, vrille=0.4)
# il avance d'un pas à chaque coup, juste ce qu'il faut pour que le bras se tende
ecart = lambda ou, n: (0.97 if n < 90 or n > 93.5 else 0.74) if ou == "face" else 0.84
K += [(T, dict(x=M.xz(T)[0] + ecart(ou, SERIE[i][0])), 0.16) for T, g, ou, i in FR] + [(B(101), dict(x=M.xz(B(103.9))[0] + 1.42), 0.7)]
N.pose_cles(sorted(K, key=lambda k: k[0]), O)
print(f"  repères : au sol {SOL:.2f} (x {XS:.2f}), debout {DEB:.2f}, Maël avant la série {M.xz(B(81))[0]:.2f}, à la fin {M.xz(B(103))[0]:.2f}")
if __name__ == "__main__":
    import os; ici = os.path.dirname(os.path.abspath(__file__)); rep = {f"B{n}": B(n) for n in (0, 8, 16, 24, 32, 41, 53, 60, 72, 80, 97, 112, 119)} | dict(PIC=B(PIC), SOL=SOL, DEB=DEB, VENTRE=B(VENTRE), UP=B(UP), KO=B(FIN_))
    R = cuire([M, N], ici + "/../../video/public/mouvement/duel-minuit.json" if "--cuire" in sys.argv else None, reperes=rep, place=(-15, 0, -1), regards={"minuit": [(-1, B(63.5), 0.2, 0.3), (B(63.5), B(75), 0.0, 0.3), (B(75), FIN + 1, 0.35, 0.4)]})
    if "--planche" in sys.argv:
        d = sys.argv[sys.argv.index("--planche") + 1]; import planche as pl; pl.COUL["minuit"] = ((90, 30, 170), (40, 10, 80)); V = {n: (D, H) for n, (D, H) in R.items()}
        D, H = V["minuit"]; pl.ECHELLE = {"minuit": 1.32}
        for nom, L in {"a": [B(8 + i * .75) for i in range(32)], "b": [B(32 + i * .75) for i in range(32)], "c": [B(56 + i * .75) for i in range(32)], "d": [B(80 + i * .5) for i in range(40)], "e": [B(100 + i * .5) for i in range(32)]}.items(): pl.planche(V, L, f"{d}/{nom}.jpg", 8, marques=COUPS)

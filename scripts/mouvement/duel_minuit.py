"""EXTRAIT, version 2 (29 déc. 2026) : Maël contre Monsieur Minuit. Gabriel : « plus d'énergie, faut que ça se téléporte à la limite, faut que ça envoie ».
   Plus de ralenti, plus de course : ils DISPARAISSENT et réapparaissent ailleurs, déjà en train de frapper. Les instants sont des demi-temps de la funk (176 à la minute).
   BASE_CMU=<captures> python3 scripts/mouvement/duel_minuit.py [--cuire] [--planche dossier]
   Repère : Minuit en x = 0 regarde vers −x ; Maël arrive des x négatifs. `place` pose tout ça dans la rue. TELES : [qui, départ, arrivée] (demi-temps)."""
import sys
import duel
from duel import *
h = 30 / 176; E, O = np.pi / 2, -np.pi / 2; B = lambda n: n * h
FINN = 95; FIN = B(FINN + 1); duel.ECH["minuit"] = 1.32; duel.FIGE.add("minuit"); duel.LIBRE[0] = B(57)   # avant les Douze Coups, ses pieds ne bougent pas pour frapper
TELES = []
M = Combattant("mael", (-6.2, 0), E, FIN); N = Combattant("minuit", (0, 0), O, FIN)
def tete(c, T, u, f, v=0.8, duree=0.5, haut=0.8): c.choc(T, {"crane": u * 13.5 * f + [0, haut, 0], "tete": u * 8.0 * f + [0, haut, 0], "cou": u * 5.2 * f, "torse": u * 3.4 * f, "dos2": u * 1.6 * f, "dos1": u * 0.8 * f, "mainG": [0, -2.5 * f, 0], "mainD": [0, -2.5 * f, 0]}, 0.86, duree, vrille=v * f, torsion=0.45 * v * f)
def ventre(c, T, u, f, duree=0.55, v=0.0): c.choc(T, {"dos1": u * 6.4 * f, "dos2": u * 7.4 * f, "bassin": u * 3.8 * f, "torse": u * 1.8 * f + [0, 0.8 * f, 0], "crane": -u * 4.6 * f + [0, -1.6 * f, 0], "tete": -u * 3.6 * f + [0, -1.2 * f, 0], "mainG": -u * 5.5 * f, "mainD": -u * 5.5 * f}, 0.82, duree, torsion=v)
def saute(c, n0, n1, clip, tc, vers, xz, avance=0.0, sol=0.0):
    """téléportation : il disparaît en n0, il est là en n1, déjà dans le geste (instant tc du clip à l'arrivée)."""
    TELES.append([c.nom, n0, n1]); T = B(n1); c.joue(clip, [(B(n0) + 0.02, tc - (T - B(n0) - 0.02)), (T, tc), (T + 1.2, tc + 1.2)], vers=vers, ancre=(T, "bassin", xz), coupe=True, sol=sol)
# ------------------------------------------------------------------ Minuit : une main devant, une dans le dos. Il pare aussi derrière lui, sans regarder.
DOS, REPOS_G, UP, VENTRE, PIC, FIN_ = (-0.13, 1.02, -0.2), (0.27, 0.80, 0.05), 47, 45, 29, 81
#       n, main, où va la main (repère du corps), force, membre de Maël, clip, instant du contact, avance, d'où il vient
RAF = [(10, "G", (0.06, 1.13, 0.44), 2.4, "poingD", "14_01", 37.41, 0.40, -1),
       (15, "D", (-0.10, 1.16, -0.44), 1.3, "poingD", "14_03", 12.02, 0.20, 1), (17, "G", (0.16, 1.26, 0.42), 1.2, "poingG", "14_01", 37.09, 0.20, -1),
       (18, "G", (-0.04, 1.08, 0.45), 0.9, "poingD", "14_02", 15.06, 0.13, -1), (19, "G", (0.20, 1.18, 0.43), 1.0, "poingG", "14_01", 24.21, 0.13, -1),
       (21, "D", (-0.14, 1.05, -0.44), 1.4, "poingD", "14_03", 29.83, 0.20, 1), (23, "G", (0.10, 1.32, 0.42), 1.2, "poingD", "14_02", 15.06, 0.20, -1),
       (24, "G", (0.02, 1.10, 0.45), 1.0, "poingG", "14_01", 37.09, 0.13, -1), (25, "G", (0.08, 1.16, 0.46), 1.7, "poingD", "14_03", 12.02, 0.14, -1)]
K = [(0, dict(D=DOS, G=REPOS_G, dos=0, tete=2), 0.5), (B(13), dict(cote=5, tete=9), 0.3)]
for n, g, p, *_ in RAF: K += [(B(n) - 0.03, {g: p, "tour": (p[0] * -30 + 3 if g == "G" else 14), "cote": 0, "tete": 7, "regard": 0 if g == "G" else 12}, 0.30 if n == 10 else 0.11)] + ([(B(n) + 0.2, dict(D=DOS, tour=0, regard=0), 0.14)] if g == "D" else [])
K += [(B(27.6), dict(G=(0.16, 1.36, 0.22), dos=2, tour=-8, tete=10), 0.2), (B(PIC) - 0.01, dict(G=(0.08, 1.36, 0.50), dos=5, tour=10), 0.07), (B(33), dict(tour=0, dos=0), 0.4), (B(36), dict(G=REPOS_G, tete=2), 0.5)]
K += [(B(43.2), dict(G=(0.46, 1.42, -0.02), tour=-22), 0.2), (B(44.4), dict(G=(-0.22, 1.36, 0.42), tour=26, dos=8), 0.10), (B(VENTRE) + 0.08, dict(dos=48, G=(0.26, 1.02, 0.52), D=(-0.26, 1.0, 0.50), tour=6, tete=20, bas=0.10, haut=0.30, pli=0.5, x=0.50), 0.08), (B(UP) - 0.05, dict(haut=0.0, pli=0.0, dos=36, bas=0.20, x=0.62), 0.16),
      (B(UP) + 0.13, dict(dos=-34, tete=-42, bas=0.0, haut=1.05, pli=1.0, x=1.35, G=(0.62, 1.62, -0.10), D=(-0.62, 1.58, -0.16), tour=14), 0.13), (B(UP) + 0.30, dict(haut=1.0, x=2.0), 0.17), (B(UP) + 0.52, dict(haut=0.0, pli=0.0, bas=0.30, dos=30, tete=10, x=2.6, G=(0.50, 0.80, 0.25), D=(-0.55, 0.85, 0.0), tour=0), 0.20), (B(UP) + 0.80, dict(x=3.0, bas=0.18), 0.28)]
K += [(B(54.4), dict(bas=0.0, dos=4, tete=12, G=REPOS_G, D=(-0.27, 0.80, 0.05)), 0.32), (B(56), dict(D=(-0.33, 0.92, 0.06), G=(0.33, 0.92, 0.06)), 0.2)]
# LES DOUZE COUPS : n, main, cible, côté (−1 : de face, il le pousse vers −x ; +1 : il a surgi dans son dos), force
SERIE = [(58.5, "G", "face", -1, 1.7), (60.5, "D", "cotes", 1, 1.6), (62.5, "G", "face", -1, 1.6), (63.5, "D", "face", -1, 1.2), (64.5, "G", "cotes", -1, 1.3), (66.5, "D", "face", 1, 1.6), (67.5, "G", "cotes", 1, 1.2), (69.5, "D", "face", -1, 1.6), (70.5, "G", "face", -1, 1.2), (71.5, "D", "face", -1, 1.3), (73, "G", "face", -1, 2.1)]
N.pose_cles(sorted(K, key=lambda k: k[0]), O)   # une première fois : Maël a besoin de savoir où est la main
# ------------------------------------------------------------------ Maël
# 1. il est là-bas ; il n'est plus là ; deux éclairs, et son poing est déjà sur le doigt
M.joue("14_02", [(0, 14.0), (B(6), 15.0)], vers=E); saute(M, 5.6, 6.3, "13_17", 17.7, E, (-4.4, 1.3)); saute(M, 7.0, 7.7, "14_02", 14.0, E, (-2.9, -1.2)); TELES.append(["mael", 8.3, 9.0])
cote = -1
for i, (n, g, p, f, m, clip, tc, av, d) in enumerate(RAF):
    T = B(n); tele = i == 0 or d != cote; a = B(8.4) if i == 0 else T - (0.24 if tele else av); v = E if d < 0 else O
    if tele and i: TELES.append(["mael", n - 1.46, n - 0.8])
    if tele: M.fin = None
    u = coup(T, M, N, m, "doigt" + g, clip, [(a, tc - (T - a) * 1.1), (T, tc), *([(B(13.6), tc + 0.01)] if i == 0 else []), (T + (B(4.2) if i == 0 else 0.0) + 0.24, tc + 0.24)], dir=v, force=f, fondu=0.12); cote = d
    if i == 0:
        for k in range(1, 6): M.ik.append((T + 0.11 * k, m, np.zeros(3), 0.13, "minuit", "doigtG", u, None))
        duel.BRAS_SEUL.add(T); t = np.arange(M.N) * DT; w = lisse((t - B(8.5)) / 0.15) * (1 - lisse((t - B(13.6)) / 0.1)); M.H[:, 0] -= 0.17 * w; M.H[:, 1] -= 0.05 * w
    M.choc(T, {"main" + m[-1]: -u * 4 * f, "avb" + m[-1]: -u * 3 * f, "torse": -u * 3.2, "crane": u * 5 * f, "tete": u * 3 * f, "bassin": -u * 1.5}, 0.62, 0.28)
    if i: M.recule(T + 0.02, (0.16 * d, 0), 0.05, 0.12)
M.danse(B(17.2), B(19.8)); M.danse(B(23.2), B(27.5))
# 2. la pichenette : il décolle et traverse la vitrine
M.joue("13_17", [(B(25.8), 17.62), (B(PIC), 18.05)], vers=E, fondu=0.2); M.recule(B(25.8), (0.40, 0), 0.12, 0.3)
def frappe(T, g, ou, u, f, l): q = dict(T=T, qui="minuit", sur="mael", m="poing" + g, ou=ou, p=[0, 0, 0], u=[round(float(x), 3) for x in u], force=f, touche=True); COUPS.append(q); N.ik.append((T, "poing" + g, np.zeros(3), l, "mael", ou, u, q))
T = B(PIC); frappe(T, "G", "face", np.array([-1.0, 0, 0]), 2.6, 0.12)
Y_ = {"crane": 2.0, "tete": 1.8, "cou": 1.6, "torse": 1.4, "dos2": 1.22, "dos1": 1.1, "bassin": 1.0, "cuisse": 0.95, "jambe": 0.53, "pied": 0.09, "orteil": 0.03, "clav": 1.5, "bras": 1.4, "avb": 1.2, "main": 1.1}
W = {a: 7.5 + 5 * (Y_.get(a) or Y_[a[:-1]]) for a in ["crane", *J]}
import os; RO = float(os.environ.get("RO", 1.0)); SOL = B(34)
M.vole(T, SOL, {a: np.array([-v + (-RO if a[-1] == "G" else RO if a[-1] == "D" else 0), 3.0, 0]) for a, v in W.items()}); XS = M.xz(SOL)[0]
# 3. il est déjà debout, il s'embrase, il n'est plus là
DEB = B(40.4); M.joue("140_08", [(SOL, 1.7), (SOL + 0.18, 2.3), (SOL + 0.5, 3.8), (DEB, 5.25)], yaw=cap("140_08", 5.2, E), fondu=0.25, dos=True); M.tient(SOL + 0.2, DEB - 0.25, "G", "joue", 0.15)
TELES.append(["mael", 41.2, 43.3]); M.fin = None; M.joue("13_17", [(B(42.9), 18.05), (B(44), 18.27), (B(44.6), 18.42)], vers=E, ancre=(B(44), "bassin", (-1.05, 0.12)), coupe=True); M.plie(B(43), 32, 0.22, 0.05, 0.16, 0.16)
u = coup(B(VENTRE), M, N, "poingD", "ventre", "13_17", [(B(VENTRE) - 0.16, 18.34), (B(VENTRE), 18.53), (B(VENTRE) + 0.1, 18.62)], dir=E, force=1.7, fondu=0.1); ventre(N, B(VENTRE), u, 0.9)
u = coup(B(UP), M, N, "poingG", "menton", "17_10", [(B(UP) - 0.26, 17.75), (B(UP) - 0.14, 17.90), (B(UP), 18.06), (B(UP) + 0.30, 18.17), (B(UP) + 0.5, 18.5)], dir=E, force=2.6, fondu=0.12, mir=True); N.choc(B(UP), {"crane": [7, 9, 0], "tete": [5.5, 7, 0], "torse": [3, 3, 0], "mainG": [3, 7, 3], "mainD": [3, 7, -3]}, 0.8, 0.6)
for k, y in ((0.06, 0.24), (0.13, 0.46), (0.21, 0.54), (0.29, 0.44)): pass
t = np.arange(M.N) * DT; M.H[:, 0] += 0.16 * np.exp(-(((t - B(UP) - 0.05) / 0.2) ** 2)); M.H[:, 1] += 0.55 * np.exp(-(((t - B(UP) - 0.15) / 0.15) ** 2)); M.pied[(t > B(UP) - 0.1) & (t < B(UP) + 0.4)] = 0
M.joue("14_02", [(B(50.5), 15.5), (B(57), 16.8)], vers=E, fondu=0.25, ancre=(B(53), "bassin", (-1.2, 0))); M.danse(B(51.5), B(58.2), 3.0)
# 4. les Douze Coups : il surgit devant, derrière, devant ; Maël fait la balle de flipper
for i, (n, g, ou, d, f) in enumerate(SERIE):
    T = B(n); s = 1 if g == "G" else -1; u = unit(np.array([float(d), 0.0, 0.32 * s * -d])); frappe(T, g, ou, u, f, 0.08); loin = {True: 2.0, False: 0.5}[i + 1 < len(SERIE) and SERIE[i + 1][3] != d]
    if i == 10: loin = 2.2
    M.recule(T, (d * loin, 0.05 * s), 0.085, 0.4); t = np.arange(M.N) * DT; q = np.clip((t - T) / (0.30 if loin > 1 else 0.15), 0, 1); M.H[:, 1] += (0.42 if loin > 1 else 0.13) * 4 * q * (1 - q); M.pied[(t > T) & (q < 1)] = 0   # il décolle
    if ou == "face": tete(M, T, u, 1.05 * f, v=0.85 * s * -d, duree=0.42); M.choc(T, {"mainG": u * 5 * f + [0, 4, 3], "mainD": u * 5 * f + [0, 4, -3], "jambeG": -u * 2.5, "piedG": -u * 4}, 0.9, 0.42); M.plie(T, 30 * d, 0.0, 0.05, 0.08, 0.16)
    else: ventre(M, T, u, 1.1 * f, 0.42, v=0.35 * s); M.plie(T, 50 if d < 0 else -30, 0.05, 0.05, 0.09, 0.16)
M.joue("139_17", [(B(73.6), 2.75), (B(76), 3.0), (B(80.5), 3.25)], vers=E, fondu=0.3); M.plie(B(74), 12, 0.05, 0.3, 0.5, 0.2)
# 5. le douzième tombe du ciel
T = B(FIN_); u = unit(np.array([-0.30, -1.0, 0])); frappe(T, "G", "nuque", u, 3, 0.10)
M.tombe(T); M.choc(T, {a: np.array([-1.2 - v * 0.08, -10.0, 0.4]) for a, v in W.items()}, 0.9, 0.8, vrille=0.4)
# les pas de Minuit : il n'en fait pas, il disparaît
cote = -1; av0 = None
for i, (n, g, ou, d, f) in enumerate(SERIE):
    T = B(n); s = 1 if g == "G" else -1; bas = ou != "face"; y = 0.95 if bas else 1.27; a = 0.13; x = M.xz(T)[0] - d * ((0.84 if i == 1 else 0.44) if bas else 0.88 if i in (0, 1, 2, 5, 7) else 0.42)
    if i == 0 or d != cote: TELES.append(["minuit", n - 1.3, n - 0.72]); K += [(B(n - 1.0), dict(x=x + 0.10 * -d, cap=0 if d < 0 else 180), 0.02)]
    K += [(T, dict(x=x), 0.10), (T - a * 0.62, {g: (s * 0.36, y + 0.08, -0.12), "tour": -26 * s, "dos": 9}, a * 0.5), (T, {g: (0.04 * s, y, 0.52), "tour": 28 * s, "dos": 34 if bas else 14, "bas": 0.16 if bas else 0.03}, a * 0.55)]; cote = d
XF = M.xz(B(80.9))[0] + 1.42; TELES.append(["minuit", 74.6, 78.4])
K += [(B(74.4), dict(tour=0, dos=0, bas=0), 0.15), (B(76.5), dict(x=XF + 0.1, haut=2.3, D=(-0.42, 1.1, -0.1), G=(0.24, 2.02, -0.05), dos=-8, tete=20), 0.05), (B(79), dict(haut=2.25), 0.1), (B(FIN_), dict(haut=0.0, x=XF, G=(0.05, 0.92, 0.52), dos=30, tour=16, tete=2, bas=0.12), 0.27), (B(84), dict(dos=26, bas=0.10), 0.4), (B(90), dict(dos=2, tour=0, bas=0, G=REPOS_G, D=(-0.27, 0.8, 0.05), tete=16), 0.8)]
N.pose_cles(sorted(K, key=lambda k: k[0]), O)
print(f"  repères : au sol x {XS:.2f}, debout {M.xz(DEB)[0]:.2f}, avant la série {M.xz(B(57))[0]:.2f}, à la fin {M.xz(B(80))[0]:.2f}")
if __name__ == "__main__":
    ici = os.path.dirname(os.path.abspath(__file__)); rep = dict(PIC=B(PIC), SOL=SOL, DEB=DEB, VENTRE=B(VENTRE), UP=B(UP), KO=B(FIN_))
    R = cuire([M, N], ici + "/../../video/public/mouvement/duel-minuit.json" if "--cuire" in sys.argv else None, reperes=rep, place=(-15, 0, -1), plus={"teles": TELES}, regards={"minuit": [(-1, B(VENTRE), 0.15, 0.3), (B(VENTRE), B(53), 0.0, 0.3), (B(53), FIN + 1, 0.35, 0.4)]})
    if "--planche" in sys.argv:
        d = sys.argv[sys.argv.index("--planche") + 1]; import planche as pl; pl.COUL["minuit"] = ((90, 30, 170), (40, 10, 80)); pl.ECHELLE = {"minuit": 1.32}
        for nom, L in {"a": [B(5 + i * .5) for i in range(48)], "b": [B(28 + i * .5) for i in range(48)], "c": [B(56 + i * .5) for i in range(56)]}.items(): pl.planche(R, L, f"{d}/{nom}.jpg", 8, marques=COUPS)

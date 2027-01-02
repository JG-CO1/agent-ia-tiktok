"""Le Dernier Prénom, épisode 6 : la chute dans la tour (le reste du combat vient du grand duel déjà animé : duel_minuit.py et duel_minuit2.py).
   BASE_CMU=<captures> python3 scripts/mouvement/combats_final.py
   Maël tombe pour de vrai (corps mou, gravité) ; on retire ensuite sa descente : c'est la tour qui défile vers le haut, dans final.ts."""
from coups import *
FIN = 3.8; duel.ECH["minuit"] = 1.32; duel.FIGE.add("minuit")
M = Combattant("mael", (0, 0), E, FIN); M.joue("14_02", [(0, 14.6), (FIN, 16.2)], vers=E, ancre=(0, "bassin", (0, 0))); M.H[:, 1] += 70
T = .3; M.vole(T, FIN - .1, {a: np.array([-.9 - .5 * i % .7, 1.6, .2]) + [(-1.5 if a in ("crane", "tete", "torse") else .9 if a.startswith(("pied", "jambe")) else 0), 0, 0] for i, a in enumerate(["crane", *J])}, vrille=.35)
N = Combattant("minuit", (1.5, -1.3), O, FIN); BAS = dict(G=(.52, 1.18, .12), D=(-.52, 1.18, .12))
N.pose_cles([(-.5, dict(haut=2.3, tete=26, dos=10, **BAS), .01), (1.4, dict(haut=1.7, G=(.60, 1.42, -.05), D=(-.60, 1.42, -.05), dos=16), 1.2), (2.9, dict(haut=1.15, G=(.10, 1.42, .46), tete=30, dos=26), .8)], O)
R = cuire([M, N], place=(0, 0, 0)); D, H = R["mael"]; t = np.arange(len(H)) * DT
from numpy import interp
y = H[:, 1] - 70; k = np.hanning(121); k /= k.sum(); H[:, 1] = 1.75 + (y - np.convolve(np.pad(y, 60, mode="edge"), k, "valid")) * .0 + .22 * np.sin(1.3 * t); H[:, 0] -= np.convolve(np.pad(H[:, 0], 60, mode="edge"), k, "valid"); H[:, 2] -= np.convolve(np.pad(H[:, 2], 60, mode="edge"), k, "valid")
# il bascule sur le dos en tombant
a = np.radians(12 + 78 * lisse((t - .3) / 1.5) + 6 * np.sin(1.7 * t)); Rz = de_vec(a[:, None] * np.array([0, 0, 1.])); D = Rz[:, None] @ D; R["mael"] = (D, H)
o = {"fps": FPS, "os": J, "parents": PAR, "repos": REPOS.round(4).tolist(), "coups": [], "reperes": {}, "pistes": {n: piste(*R[n]) for n in R}}
assert all(abs(R[n][1]).max() < 32 for n in R), "trop loin pour le fichier"; json.dump(o, open(ICI + "final-chute.json", "w")); print("cuit : final-chute")

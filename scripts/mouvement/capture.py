"""MOUVEMENT — lit une capture de mouvement humain (BVH) et la pose sur le squelette souple de la chaîne.
Source : base publique du Graphics Lab de Carnegie Mellon (mocap.cs.cmu.edu, « free for use in research and commercial projects »), conversion BVH de B. Hahne.
La base n'est pas dans le dépôt : BASE_CMU = dossier « data » d'une copie locale. Seuls les mouvements cuits (video/public/mouvement/*.json) y sont.
"""
import os
import numpy as np
from pathlib import Path

BASE = Path(os.environ.get("BASE_CMU", "/home/user/una-dinosauria/cmu-mocap/data"))
FPS = 120
# articulation -> (parent, position au repos en T, os de la capture). Unités : hauteur totale 2,06.
OS = {
    "bassin": (None, (0, 1.02, 0), "Hips"), "dos1": ("bassin", (0, 1.10, 0), "LowerBack"), "dos2": ("dos1", (0, 1.22, 0), "Spine"), "torse": ("dos2", (0, 1.34, 0), "Spine1"),
    "cou": ("torse", (0, 1.56, -0.01), "Neck"), "tete": ("cou", (0, 1.64, 0.01), "Head"),
    "clavG": ("torse", (0.03, 1.50, 0), "LeftShoulder"), "brasG": ("clavG", (0.205, 1.50, -0.01), "LeftArm"), "avbG": ("brasG", (0.475, 1.50, -0.01), "LeftForeArm"), "mainG": ("avbG", (0.735, 1.50, -0.01), "LeftHand"),
    "clavD": ("torse", (-0.03, 1.50, 0), "RightShoulder"), "brasD": ("clavD", (-0.205, 1.50, -0.01), "RightArm"), "avbD": ("brasD", (-0.475, 1.50, -0.01), "RightForeArm"), "mainD": ("avbD", (-0.735, 1.50, -0.01), "RightHand"),
    "cuisseG": ("bassin", (0.10, 0.97, 0), "LeftUpLeg"), "jambeG": ("cuisseG", (0.10, 0.53, 0.01), "LeftLeg"), "piedG": ("jambeG", (0.10, 0.09, -0.01), "LeftFoot"), "orteilG": ("piedG", (0.10, 0.035, 0.13), "LeftToeBase"),
    "cuisseD": ("bassin", (-0.10, 0.97, 0), "RightUpLeg"), "jambeD": ("cuisseD", (-0.10, 0.53, 0.01), "RightLeg"), "piedD": ("jambeD", (-0.10, 0.09, -0.01), "RightFoot"), "orteilD": ("piedD", (-0.10, 0.035, 0.13), "RightToeBase"),
}
J = list(OS); I = {n: i for i, n in enumerate(J)}; PAR = [I[OS[n][0]] if OS[n][0] else -1 for n in J]; REPOS = np.array([OS[n][1] for n in J], float)
# bouts : (articulation qui porte, position au repos)
BOUTS = {"crane": ("tete", (0, 2.02, 0.02)), "doigtsG": ("mainG", (0.86, 1.50, 0.0)), "doigtsD": ("mainD", (-0.86, 1.50, 0.0)), "pointeG": ("orteilG", (0.10, 0.03, 0.215)), "pointeD": ("orteilD", (-0.10, 0.03, 0.215))}
MIROIR = [I[n[:-1] + ("D" if n[-1] == "G" else "G")] if n[-1] in "GD" and n != "bassin" else I[n] for n in J]


def _lit(clip):
    f = BASE / f"{int(clip.split('_')[0]):03d}" / f"{clip}.bvh"; h, m = f.read_text().replace("\r", "").split("MOTION"); noms, par, off, ch, pile = [], [], [], [], []
    for l in h.split("\n"):
        w = l.split()
        if not w: continue
        if w[0] in ("ROOT", "JOINT", "End"): noms.append(w[1] if w[0] != "End" else noms[pile[-1]] + "_fin"); par.append(pile[-1] if pile else -1); off.append([0, 0, 0]); ch.append(0)
        elif w[0] == "{": pile.append(len(noms) - 1)
        elif w[0] == "}": pile.pop()
        elif w[0] == "OFFSET": off[-1] = [float(x) for x in w[1:4]]
        elif w[0] == "CHANNELS": ch[-1] = int(w[1])
    return noms, par, np.array(off), ch, np.array([[float(v) for v in l.split()] for l in m.strip().split("\n")[2:] if l.strip()])


def _rot(a):
    z, y, x = np.radians(a).T; c, s = np.cos, np.sin; o = np.zeros(len(z)); i = np.ones(len(z)); t = (2, 0, 1)
    return np.array([[c(z), -s(z), o], [s(z), c(z), o], [o, o, i]]).transpose(t) @ np.array([[c(y), o, s(y)], [o, i, o], [-s(y), o, c(y)]]).transpose(t) @ np.array([[i, o, o], [o, c(x), -s(x)], [o, s(x), c(x)]]).transpose(t)


_C = {}
def capture(clip):
    """(rotations monde par rapport à la pose en T : n×22×3×3, bassin : n×3), à 120 i/s."""
    if clip in _C: return _C[clip]
    noms, par, off, ch, X = _lit(clip); G, P, k = [], [], 0
    for i, n in enumerate(noms):
        if ch[i] == 6: P.append(X[:, :3]); G.append(_rot(X[:, 3:6])); k = 6; continue
        q = par[i]; P.append(P[q] + np.einsum("nij,j->ni", G[q], off[i]))
        if ch[i] == 3: G.append(G[q] @ _rot(X[:, k:k + 3])); k += 3
        else: G.append(G[q])
    ix = {n: i for i, n in enumerate(noms)}; ech = 0.88 / (np.linalg.norm(off[ix["LeftLeg"]]) + np.linalg.norm(off[ix["LeftFoot"]]))
    D = np.stack([G[ix[OS[n][2]]] @ G[ix[OS[n][2]]][0].T for n in J], 1)[1:]; H = P[0][1:] * ech
    sol = np.percentile(np.minimum(pose(D, H)[:, I["orteilG"], 1], pose(D, H)[:, I["orteilD"], 1]), 4) - 0.035; H = H - np.array([0, sol, 0])
    _C[clip] = (D, H); return _C[clip]


def pose(D, H):
    """positions des 22 articulations (n×22×3)."""
    P = np.zeros(D.shape[:2] + (3,)); P[:, 0] = H
    for j in range(1, len(J)): P[:, j] = P[:, PAR[j]] + np.einsum("nij,j->ni", D[:, PAR[j]], REPOS[j] - REPOS[PAR[j]])
    return P
def bouts(D, P): return {b: P[:, I[j]] + np.einsum("nij,j->ni", D[:, I[j]], np.array(r) - REPOS[I[j]]) for b, (j, r) in BOUTS.items()}
def miroir(D, H): M = np.diag([-1.0, 1, 1]); return M @ D[:, MIROIR] @ M, H * np.array([-1, 1, 1])


# rotations <-> vecteurs, quaternions (x, y, z, w)
def quat(R):
    R = np.asarray(R); m = R.reshape(-1, 3, 3); w = np.stack([1 + m[:, 0, 0] - m[:, 1, 1] - m[:, 2, 2], 1 - m[:, 0, 0] + m[:, 1, 1] - m[:, 2, 2], 1 - m[:, 0, 0] - m[:, 1, 1] + m[:, 2, 2], 1 + m[:, 0, 0] + m[:, 1, 1] + m[:, 2, 2]], 1); k = np.argmax(w, 1); q = np.zeros((len(m), 4)); s = 2 * np.sqrt(np.maximum(w[np.arange(len(m)), k], 1e-12))
    a = m[:, 2, 1] - m[:, 1, 2]; b = m[:, 0, 2] - m[:, 2, 0]; c = m[:, 1, 0] - m[:, 0, 1]; xy = m[:, 0, 1] + m[:, 1, 0]; xz = m[:, 0, 2] + m[:, 2, 0]; yz = m[:, 1, 2] + m[:, 2, 1]; f = s / 4
    for v, col in ((0, (f, xy / s, xz / s, a / s)), (1, (xy / s, f, yz / s, b / s)), (2, (xz / s, yz / s, f, c / s)), (3, (a / s, b / s, c / s, f))): z = k == v; q[z] = np.stack(col, 1)[z]
    return q.reshape(R.shape[:-2] + (4,))
def mat(q):
    q = q / np.linalg.norm(q, axis=-1, keepdims=True); x, y, z, w = np.moveaxis(q, -1, 0)
    return np.stack([1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)], -1).reshape(q.shape[:-1] + (3, 3))
def vers_vec(R): q = quat(R); q = np.where(q[..., 3:] < 0, -q, q); n = np.linalg.norm(q[..., :3], axis=-1, keepdims=True); return q[..., :3] * np.where(n < 1e-9, 2.0, 2 * np.arctan2(n, q[..., 3:]) / np.maximum(n, 1e-9))
def de_vec(v): a = np.linalg.norm(v, axis=-1, keepdims=True); return mat(np.concatenate([v * np.where(a < 1e-9, 0.5, np.sin(a / 2) / np.maximum(a, 1e-9)), np.cos(a / 2)], -1))
def ry(a): a = np.asarray(a, float); c, s, o, i = np.cos(a), np.sin(a), np.zeros_like(a), np.ones_like(a); return np.stack([c, o, s, o, i, o, -s, o, c], -1).reshape(a.shape + (3, 3))
def unit(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
def vise(a, b):
    """plus petite rotation qui mène a sur b."""
    a, b = unit(a), unit(b); c = np.clip((a * b).sum(-1), -1, 1); x = np.cross(a, b); n = np.linalg.norm(x, axis=-1, keepdims=True); return de_vec(np.where(n < 1e-8, 0, x / np.maximum(n, 1e-8)) * np.arccos(c)[..., None])

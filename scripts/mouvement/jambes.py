"""JAMBES — le jeu de jambes : personne ne reste planté. Pendant c.danse(T0, T1), le bassin descend et rebondit, les pieds suivent le corps par petits pas
 alternés, le pied avant claque au sol en même temps que le coup, le talon arrière pivote, et un coup reçu oblige à se rattraper d'un pas."""
import numpy as np
from capture import *

DT = 1 / FPS; PLUME = np.array([0, 0.055, -0.14])   # de la plante du pied à la cheville
def lisse(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def adoucit(x, n): k = np.hanning(2 * n + 3)[1:-1]; k /= k.sum(); x = np.asarray(x, float); return np.stack([np.convolve(np.pad(x[:, i], n, mode="edge"), k, "valid") for i in range(x.shape[1])], 1) if x.ndim > 1 else np.convolve(np.pad(x, n, mode="edge"), k, "valid")
def hasard(a, b): x = np.sin((a + 1) * 12.9898 + (b + 1) * 78.233) * 43758.5453; return float(x - np.floor(x))
def poids(c, n):
    t = np.arange(n) * DT; w = np.zeros(n)
    for T0, T1, *_ in c.danses: w = np.maximum(w, lisse((t - T0) / 0.16) * lisse((T1 - t) / 0.16))
    return w
def sens(D): v = D[:, I["bassin"], :, 2] + D[:, I["torse"], :, 2]; return adoucit(np.unwrap(np.arctan2(v[:, 0], v[:, 2])), 14)

def rebond(c, D, H):
    """avant tout le reste : le corps est plus bas, il monte et descend, il se balance d'un appui sur l'autre."""
    n = len(H); t = np.arange(n) * DT; a = sens(D); u = np.stack([np.sin(a), 0 * a, np.cos(a)], 1); g = np.stack([np.cos(a), 0 * a, -np.sin(a)], 1)
    for T0, T1, cad, bas in c.danses:
        w = lisse((t - T0) / 0.2) * lisse((T1 - t) / 0.2); f = 2 * np.pi * cad * (t - T0); H[:, 1] += w * (0.024 * np.cos(f) - bas); H += (w * 0.045 * np.sin(f / 2))[:, None] * u + (w * 0.05 * np.sin(f / 4 + (0 if c.nom == "mael" else 1.8)))[:, None] * g

def pietine(c, D, H):
    n = len(H); W = poids(c, n)
    if not W.any(): return
    P = pose(D, H); a = sens(D); u = np.stack([np.sin(a), np.cos(a)], 1); g = np.stack([np.cos(a), -np.sin(a)], 1); corps = adoucit(H[:, [0, 2]] * 0.75 + P[:, I["torse"]][:, [0, 2]] * 0.25, 5)
    but = {k: P[:, I["pied" + k]].copy() for k in "GD"}; rot = {k: D[:, I["pied" + k]].copy() for k in "GD"}; ort = {k: D[:, I["orteil" + k]].copy() for k in "GD"}; pas = 0
    for T0, T1, cad, bas in c.danses:
        i0, i1 = int(T0 * FPS), min(n, int(T1 * FPS) + 1); q = (P[i0:i1, I["piedG"]] - P[i0:i1, I["piedD"]])[:, [0, 2]]; av = "G" if (q * u[i0:i1]).sum(1).mean() > 0 else "D"; ar = "D" if av == "G" else "G"
        def maison(k, i): i = min(max(i, i0), i1 - 1); return corps[i] + u[i] * (0.25 if k == av else -0.27) + g[i] * (0.15 if k == "G" else -0.15)
        pied = {k: dict(p=P[i0, I["pied" + k]][[0, 2]] + u[i0] * 0.14, pas=None) for k in "GD"}   # position de la plante
        forces = []   # pas imposés : (image, pied, durée)
        for T, m, *_ in c.ik:
            if T0 < T < T1 and m.startswith("poing"): forces.append((int((T - 0.15) * FPS), av, 0.15))
        for T, *_ in c.chocs:
            if T0 < T < T1 - 0.1: forces.append((int((T + 0.03) * FPS), ar, 0.13)); forces.append((int((T + 0.15) * FPS), av, 0.14))
        temps = 0.78 / cad * FPS; prochain = i0 + temps * 0.5; tour = 0; Q = {k: np.zeros((i1 - i0, 5)) for k in "GD"}   # x, z, hauteur, avancée du pas, longueur
        def lance(k, i, duree): f = pied[k]; j = i + max(6, int(duree * FPS)); e = maison(k, j + 4) + u[min(i, n - 1)] * 0.14 + 0.05 * np.array([hasard(i, 1) - 0.5, hasard(i, 2) - 0.5]); f["pas"] = (i, j, f["p"].copy(), e)
        for i in range(i0, i1):
            for fi, k, du in forces:
                if fi == i and not pied[k]["pas"]: lance(k, i, du); pas += 1
            for k in (av, ar):
                f = pied[k]; o = pied[ar if k == av else av]
                if f["pas"]: continue
                e = np.linalg.norm(maison(k, i + 10) + u[i] * 0.14 - f["p"]); libre = not o["pas"] or (i - o["pas"][0]) > 0.55 * (o["pas"][1] - o["pas"][0])
                if e > 0.17 and libre: lance(k, i, 0.13 if e > 0.28 else 0.16); pas += 1
            if i >= prochain:
                k = av if tour % 2 else ar; tour += 1; prochain += temps
                if not pied[k]["pas"] and not pied[ar if k == av else av]["pas"] and hasard(i, tour) > 0.22: lance(k, i, 0.17); pas += 1
            for k in "GD":
                f = pied[k]; h = x = l = 0.0
                if f["pas"]:
                    a0, b0, d, e = f["pas"]; x = (i - a0) / (b0 - a0); l = float(np.linalg.norm(e - d)); h = (0.045 + min(0.11, 0.26 * l)) * np.sin(np.pi * min(1, x)) ** 1.2; f["p"] = d + (e - d) * lisse(x)
                    if x >= 1: f["p"] = e; f["pas"] = None; h = x = 0.0
                Q[k][i - i0] = [*f["p"], h, x, l]
        t = np.arange(i0, i1) * DT; w = W[i0:i1]
        for k in "GD":
            avant, s = k == av, 1 if k == "G" else -1; z = Q[k]; pivot = np.zeros(i1 - i0)
            for T, m, *_ in c.ik:
                if m == "poing" + ar: pivot = np.maximum(pivot, np.exp(-((t - T) / 0.13) ** 2))
            cap_ = a[i0:i1] + s * ((0.12 if avant else 0.62) - (0 if avant else 0.75) * pivot); leve = (0.05 if avant else 0.30) + (0 if avant else 0.4) * pivot + 0.75 * np.sin(np.pi * np.clip(z[:, 3], 0, 1)) * (z[:, 3] < 1) * np.minimum(1, 0.4 + 2 * z[:, 4]); leve = adoucit(leve, 3); Y = ry(cap_); R = Y @ de_vec(np.stack([leve, 0 * leve, 0 * leve], 1)); b = np.stack([z[:, 0], 0.035 + z[:, 2], z[:, 1]], 1) + np.einsum("nij,j->ni", R, PLUME); m = w[:, None]
            but[k][i0:i1] = but[k][i0:i1] * (1 - m) + b * m; r0 = rot[k][i0:i1].copy(); rot[k][i0:i1] = de_vec(vers_vec(R @ r0.transpose(0, 2, 1)) * m) @ r0; o0 = ort[k][i0:i1].copy(); ort[k][i0:i1] = de_vec(vers_vec(Y @ de_vec(np.stack([np.minimum(leve, z[:, 2] * 6), 0 * leve, 0 * leve], 1)) @ o0.transpose(0, 2, 1)) * m) @ o0
    for k in "GD":   # la jambe suit : le genou reste devant
        s = 1 if k == "G" else -1; P = pose(D, H); A, B, C = I["cuisse" + k], I["jambe" + k], I["pied" + k]; pa, pb, pc = P[:, A], P[:, B], P[:, C]; l1 = np.linalg.norm(pb - pa, axis=1); l2 = np.linalg.norm(pc - pb, axis=1); d = but[k] - pa; L = np.clip(np.linalg.norm(d, axis=1), 0.3, (l1 + l2) * 0.992); e = unit(d); pole = (pb - pa) + (W * 0.35)[:, None] * (np.stack([u[:, 0], 0 * a, u[:, 1]], 1) + 0.35 * s * np.stack([g[:, 0], 0 * a, g[:, 1]], 1)); pole = unit(pole - (pole * e).sum(1, keepdims=True) * e); x = (L * L + l1 * l1 - l2 * l2) / (2 * L); h = np.sqrt(np.maximum(l1 * l1 - x * x, 0)); nb = pa + e * x[:, None] + pole * h[:, None]; nc = pa + e * L[:, None]; on = W > 1e-3
        R1 = vise(pb - pa, nb - pa); D[on, A] = (R1 @ D[:, A])[on]; R2 = vise(pc - pb, nc - nb); D[on, B] = (R2 @ D[:, B])[on]; D[on, C] = rot[k][on]; D[on, I["orteil" + k]] = ort[k][on]
    print(f"  {c.nom} : {pas} pas en {sum(b - a for a, b, *_ in c.danses):.1f} s")

#!/usr/bin/env python3
"""Brik bouge comme un vrai boxeur : des captures de mouvement (voir scripts/mouvement et docs/ANIMATION-SOUPLE.md) posées sur son corps en blocs, calées sur la phonk.
  python3 scripts/rinto/mouvement_brik.py   → video/rinto/brik.json (60 poses par seconde, lues par combat.ts). BASE_CMU : la copie locale des captures."""
import json, sys
from pathlib import Path
import numpy as np
ICI = Path(__file__).resolve().parent; sys.path.insert(0, str(ICI.parent / "mouvement"))
from duel import *

M_ = 240 / 176; E = 1.32; SC = 0.73 * E / 1.02; FIN = 8.8 * M_; G_ = -np.pi / 2          # G_ : il regarde vers la gauche
c = Combattant("iris", (4.6 / SC, 0), G_, FIN)
def frappe(u, m, x, clip, t, avant, apres=0.2, z=0.0, fondu=0.16, vers=G_):
    """le poing (ou le pied) m arrive en x (mètres du décor) à la mesure u ; t : l'instant du contact dans la capture ; avant, apres : (durée dans le film, durée dans la capture)"""
    T = u * M_; a = avant if isinstance(avant, tuple) else (avant, avant); b = apres if isinstance(apres, tuple) else (apres, apres)
    c.joue(clip, [(T - a[0], t - a[1]), (T, t), (T + b[0], t + b[1])], vers=vers, ancre=(T, m, (x / SC, z / SC)), fondu=fondu); c.ik.append((T, m, np.zeros(3), 0, "iris", "face", u2(vers), None))
c.joue("14_01", [(0, 19.6), (1.0 * M_, 20.9)], vers=G_)
c.joue("09_01", [(0.95 * M_, 0.02), (1.72 * M_, 1.02)], vers=G_, ancre=(1.72 * M_, "bassin", (1.55 / SC, 0)), fondu=0.2)
# la rafale : huit coups en trois secondes et demie, chacun sur un temps de la phonk
frappe(2.0, "poingD", -0.12, "14_01", 37.41, (0.34, 0.34), 0.16, z=-0.10)
frappe(2.5, "poingG", -0.30, "14_01", 24.21, (0.34, 0.36), 0.10, z=0.0)
frappe(2.75, "poingD", -0.42, "14_02", 15.06, (0.22, 0.26), 0.08, z=0.10)
frappe(3.0, "poingG", -0.62, "14_02", 16.57, (0.22, 0.26), 0.05, z=-0.08)
frappe(3.25, "poingD", -0.74, "14_02", 16.86, (0.28, 0.24), 0.08, z=0.10)
frappe(3.5, "poingD", -0.90, "17_10", 18.06, (0.24, 0.30), (0.16, 0.18), z=0.0)
frappe(4.0, "piedD", -1.05, "135_07", 0.99, (0.50, 0.57), (0.26, 0.42), z=0.0, fondu=0.2)
frappe(4.5, "poingD", -1.20, "14_03", 29.83, (0.38, 0.38), (0.86, 0.05), z=-0.04, fondu=0.2)   # Rinto l'arrête d'une main : le bras pousse et ne passe pas
# le ralenti : le grand crochet part à pleine vitesse, puis le temps se fige autour de lui
c.joue("14_03", [(6.65 * M_, 29.25), (7.02 * M_, 29.60), (7.20 * M_, 29.70), (7.80 * M_, 29.79), (8.80 * M_, 29.85)], vers=G_, ancre=(7.5 * M_, "poingD", (-1.15 / SC, 0)), fondu=0.2)
for a, b in ((1.98, 3.72), (4.12, 4.5)): c.danse(a * M_, b * M_)
R = cuire([c])["iris"]; D, H = R; P = pose(D, H)
# ------------------------------------------------------------------ du squelette souple aux blocs
n = len(H); f = np.arange(0, n, 2); D, H, P = D[f], H[f], P[f]; hau = np.array([0, 1, 0])
L = dict(jambe=.36, bas=.27, tronc=.52, larg=.60, ep=.20, bras=.24, avant=.275)
b_, t_, te = D[:, I["bassin"]], D[:, I["torse"]], D[:, I["tete"]]; av = b_[:, :, 2]; cap = np.unwrap(np.arctan2(av[:, 0], av[:, 2])); Y = ry(cap)
def eul(A, B): r = np.einsum("nji,njk->nik", A, B); return np.stack([np.arcsin(np.clip(-r[:, 1, 2], -1, 1)), np.arctan2(r[:, 0, 2], r[:, 2, 2]), np.arctan2(r[:, 1, 0], r[:, 1, 1])], 1)
h = (H[:, 1] - 1.02) * .73 / 1.02; o = {"cap": cap[:, None], "h": h[:, None], "ba": eul(Y, b_), "bu": eul(b_, t_), "te": eul(t_, te), "p": np.stack([H[:, 0] * SC, 0 * h, H[:, 2] * SC], 1)}
Yi = Y.transpose(0, 2, 1); rel = lambda v: np.einsum("nij,nj->ni", Yi, v); Tl = Yi @ t_; Bl = Yi @ b_; base = np.stack([0 * h, .73 + h, 0 * h], 1) + np.einsum("nij,j->ni", Bl, [0, .02, 0])
for k, s in (("G", 1), ("D", -1)):
    q = k.lower(); A, B, C = P[:, I["bras" + k]], P[:, I["avb" + k]], P[:, I["main" + k]]; ep = base + np.einsum("nij,j->ni", Tl, [s * (.30 + .20 * .42), .52 - .11, 0]); co = ep + L["bras"] * rel(unit(B - A)); ma = co + L["avant"] * rel(unit(C - B)); o["m" + q] = ma
    po = co - ep; ax = unit(ma - ep); po = po - (po * ax).sum(1, keepdims=True) * ax; po = np.where(np.linalg.norm(po, axis=1, keepdims=True) < .02, [[s * .3, -.4, -.4]], unit(po)); o["k" + q] = np.einsum("nji,nj->ni", Tl, po)
    pi = P[:, I["pied" + k]]; o["f" + q] = np.stack([pi[:, 0] * SC, np.maximum(0, (pi[:, 1] - .085) * SC), pi[:, 2] * SC], 1)
# Brik dépasse Rinto de deux têtes : au contact, le bras est tendu et le poing descend à la hauteur de son visage (u, main, hauteur en mètres, avant, après)
o["h"] += .035; t = np.arange(len(f)) / 60
for u, m, y, a, b in [(2.0, "md", 1.40, .16, .10), (2.5, "mg", 1.36, .14, .08), (2.75, "md", 1.38, .12, .08), (3.0, "mg", 1.40, .12, .08), (3.25, "md", 1.36, .12, .08), (4.5, "md", 1.36, .16, .80)]:
    T = u * M_; i = int(round(T * 60)); s = 1 if m == "mg" else -1; ep = base[i] + [0, .035, 0] + Tl[i] @ np.array([s * .384, .41, 0]); d = unit(o[m][i] - ep); v = np.clip((y / E - ep[1]) / .62, -.8, .8); d[1] = 0; d = unit(d) * np.sqrt(1 - v * v); d[1] = v; but = ep + d * .505
    w = (lisse((t - T + a) / a) * (1 - lisse((t - T - b) / .22)))[:, None]; o[m] = o[m] * (1 - w) + but * w
# le grand crochet du ralenti passe au-dessus des cheveux de Rinto, sans les toucher
o["md"][:, 1] += .11 * lisse((t / M_ - 7.0) / .5) * (1 - lisse((t / M_ - 8.45) / .3))
# l'arrêt : tout son corps se bloque net pendant qu'il pousse de toutes ses forces, avec un tremblement
i, k = int(round(4.5 * M_ * 60)), int(round(5.10 * M_ * 60)); g = np.arange(k - i); tr = np.sin(g * 2.4) * .007 * np.minimum(1, g / 8) * np.minimum(1, (k - i - g) / 6); fin = lisse((np.arange(len(f)) - k) / 18)[:, None]
for q in o: x = o[q].copy(); o[q][i:k] = x[i]; o[q][k:] = x[i] * (1 - fin[k:]) + x[k:] * fin[k:]
o["md"][i:k, 2] += tr; o["bu"][i:k, 0] += tr * 1.6; o["te"][i:k, 1] += tr * 2
# les bras en blocs sont plus courts que des vrais : tout le corps se décale pour que chaque poing arrive exactement où il faut (u, membre, x, z voulus)
VISE = [(2.0, "md", -.12, -.14), (2.5, "mg", -.34, 0), (2.75, "md", -.66, -.16), (3.0, "mg", -.72, .02), (3.25, "md", -.92, .14), (3.5, "md", -.86, .02), (4.0, "fd", -1.28, 0), (4.5, "md", -.93, -.12)]
nd, vd = [1.0 * M_], [[0, 0]]
for u, m, x, z in VISE:
    i = int(round(u * M_ * 60)); v = o["fd"][i] if m == "fd" else o["p"][i] + E * (Y[i] @ (o[m][i] + unit(o[m][i] - np.array([(.384 if m == "mg" else -.384), 1.15, 0])) * .115)); nd.append(u * M_); vd.append([x - v[0], z - v[2]]); print(f"  coup {u} : poing à {np.round(v, 2)}, décalage {vd[-1][0]:+.2f} {vd[-1][1]:+.2f}")
nd += [5.4 * M_, 6.4 * M_]; vd += [vd[-1], [0, 0]]; vd = np.array(vd, float); dec = np.zeros((len(f), 2))
for a in range(len(nd) - 1): k = lisse((t - nd[a]) / (nd[a + 1] - nd[a]))[:, None]; q = (t >= nd[a]) & (t < nd[a + 1]); dec[q] = (vd[a] * (1 - k) + vd[a + 1] * k)[q]
for k in ("p", "fg", "fd"): o[k][:, 0] += dec[:, 0]; o[k][:, 2] += dec[:, 1]
json.dump({"ips": 60, "n": len(f), **{k: np.round(v, 3).tolist() for k, v in o.items()}}, open(ICI.parent.parent / "video/rinto/brik.json", "w"), separators=(",", ":"))
PO = {"mg": 0, "md": 0}
for u in (0, 1, 1.4, 1.72, 2, 2.5, 2.75, 3, 3.25, 3.5, 4, 4.5, 5, 6.8, 7.1, 7.5, 8, 8.4): i = min(int(u * M_ * 60), len(f) - 1); print(u, "bassin", np.round(o["p"][i], 2), "cap", round(float(cap[i]), 2), "mg", np.round(P[i, I["mainG"]] * SC, 2), "md", np.round(P[i, I["mainD"]] * SC, 2), "pd", np.round(P[i, I["piedD"]] * SC, 2))

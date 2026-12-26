#!/usr/bin/env python3
"""« Épique rapide » (« Niveau 99 », version 2) : Nino contre Rafale. Tout est synthétisé ici, aucune œuvre reprise.
  npx tsx scripts/longue/instants.ts <id> etages duel40 && python3 scripts/longue/musique_rafale.py <id>   → histoires/sorties/<id>/musique-rafale.wav
Rien que des nerfs : des peaux et des fers en doubles croches, tempo doublé (176), un ré qui insiste. Les dix croisements tombent chacun sur un accord. Quand Nino s'immobilise, la musique s'arrête
avec lui : elle ne revient qu'avec la pierre, et le miroir la coupe net."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from orchestre import *

R = Path(__file__).resolve().parents[2] / "histoires/sorties" / sys.argv[1]
k = json.load(open(R / "instants-etages.json")); M = json.load(open(R / "minutage.json"))
A, Z = k["deb"] - .05, k["fin"] + .9; n = int((Z - A + 3) * SR); T = lambda t: t - A; B = 60 / 176
tam, reste, choe = np.zeros(n), np.zeros(n), np.zeros(n); H = np.random.default_rng(40)
G = lambda t, v=1.0, f=52: ajoute(tam, geant(f), T(t), .95 * v)
def bat(t, v=1.0): ajoute(tam, grosse(), T(t), .85 * v)
def cl(t, v=1.0): ajoute(tam, claire(), T(t), .7 * v)
def tom(t, v=1.0, f=150): ajoute(tam, peau(f), T(t), .6 * v)
def fr(t, v=1.0): ajoute(tam, fer(), T(t), .34 * v)
def cym(t, v=1.0, d=2.0): ajoute(tam, cymbale(d), T(t), .5 * v)
def pose(x, t, v=1.0): ajoute(reste, x, T(t), v)
def chante(x, t, v=1.0): ajoute(choe, x, T(t), v)
def impact(t, v=1.0, ms=(26, 38, 45, 50)): G(t, v, 46); cym(t, .6 * v); [pose(cuivre(m, .4, 1.0), t, .3 * v) for m in ms]
MOT = (0, 3, 2, 3, 5, 3, 2, 3)  # les peaux ne se reposent jamais : huit doubles croches qui tournent
ACC = {"dm": (38, (62, 65, 69, 74)), "bb": (34, (62, 65, 70, 74)), "c": (36, (60, 64, 67, 72)), "gm": (31, (62, 67, 70, 74)), "a": (33, (61, 64, 69, 73))}
def course(a, b, acc, v=1.0, haut=0, note=None, caisse=True):
    """De `a` à `b`, des doubles croches collées au tempo : peaux, fer, archets, basse. Le dernier temps tombe pile sur `b`."""
    N = max(1, round((b - a) / (B / 4))); p = (b - a) / N; f, ch = ACC[acc]
    for i in range(N):
        t, q = a + i * p, i % 8; fort = q in (0, 3, 6)
        tom(t, (.95 if fort else .45) * v, 108 + 16 * MOT[q]); pose(archet(f + 24 + haut + (0, 0, 12, 0, 7, 0, 12, 3 if acc in ("dm", "gm") else 4)[q], .07), t, (.6 if fort else .36) * v)
        if i % 2 == 0: fr(t, (.9 if q % 4 == 0 else .55) * v); pose(basse(f, p * 1.7), t, .5 * v)
        if q in (0, 6): bat(t, .95 * v)
        if caisse and q == 4: cl(t, v)
    [pose(cuivre(m, b - a, .9), a, .1 * v) for m in ch[:3]]; chante(choeur(ch, (b - a) * .95, .03, .15), a, .26 * v)
    if note: pose(meneur(note, (b - a) * .95), a, .4 * v); pose(cuivre(note - 12, (b - a) * .9, 1.0), a, .2 * v)

# ---------------------------------------------------------------- Une mouche : les peaux marchent sur la pointe des pieds
t, i = k["deb"], 0
while t < k["nomme"] - .12: tom(t, .22 + .1 * (i % 4 == 0) + .012 * i, 150 + 14 * (i % 3)); (pose(archet((50, 53, 57, 53)[i % 4], .07), t, .28 + .01 * i) if i % 2 == 0 else fr(t, .3)); t += B / 2; i += 1
for i in range(6): G(k["deb"] + .18 + .4 * i, .34 + .05 * i, 62)  # chacun de ses coups dans le vide
pose(souffle(.7, 41), k["nomme"] - .72, .6); G(k["nomme"], 1.0, 42); cym(k["nomme"], .8); [pose(cuivre(m, .8, 1.0), k["nomme"], .3) for m in (26, 38, 45, 50, 53)]; chante(choeur((62, 65, 69, 74), .95, .03, .25), k["nomme"], .45)
# ---------------------------------------------------------------- Il frappe tout ce qui bouge
for x, v in (("mouche", .7), ("rideau", .8), ("pend", 1.0)): impact(k[x], v)
course(k["reprise"], k["mouche"], "dm", .6, 0, None, False); course(k["mouche"], k["rideau"], "dm", .7); course(k["rideau"], k["pend"], "dm", .8)
pose(nappe((38, 50, 57), k["part"] - k["pend"], 900, .2, .05), k["pend"], .6); pose(archet(86, .5), k["courant"], .3)  # l'ourlet de Nino : une seule note, le reste se tait
G(k["tourne"], .8, 44); tom(k["part"] - .1, .8, 170); tom(k["part"] - .05, .9, 190)
impact(k["part"], .8); course(k["part"], k["a0"], "dm", .9); m = (k["a0"] + k["a1"]) / 2; course(k["a0"], m, "dm", 1.0, 0, 74); course(m, k["a1"], "bb", 1.05, 0, 77); pose(souffle(k["ventre"] - k["a1"], 43), k["a1"], .8)
impact(k["ventre"], 1.25, (22, 34, 41, 46)); G(k["mur"], 1.0, 40); cym(k["mur"], .7); pose(nappe((34, 46, 53), k["saute"] - k["mur"], 700, .1, .1), k["mur"], .7)
for i in range(5): tom(k["bas"] + .08 * i, .3 + .13 * i, 120 + 14 * i)
# ---------------------------------------------------------------- Dix croisements : dix accords, et le motif du poing qui monte
x = [k["saute"], *k["x"]]; L = [("dm", 74, 0), ("dm", 77, 0), ("bb", 81, 0), ("bb", 79, 0), ("c", 79, 12), ("c", 81, 12), ("gm", 82, 12), ("gm", 82, 12), ("a", 81, 12), ("a", 85, 12)]
for i, (acc, note, h) in enumerate(L):
    a, b = x[i], x[i + 1]
    if i == 7: a += .36  # le contre : tout est figé
    course(a, b, acc, .95 + .025 * i, h, note); impact(b, 1.1 if i in (6, 9) else .72, tuple(ACC[acc][0] + q for q in (0, 12, 19, 24)))
pose(guitare(33, 1.0), k["x"][9], .45); chante(choeur((61, 64, 69, 73), .9, .02, .8), k["x"][9], .55); G(k["sol"], .8, 44); G(k["sol4"] + .04, .7, 40)
# ---------------------------------------------------------------- La mouche posée. Il comprend. Les peaux s'éteignent une à une.
a, b = k["pose"], k["part2"]; t, i = a, 0
while t < k["voit"] - .1: q = (t - a) / (b - a); tom(t, .42 * (1 - .5 * q), 120 + 10 * (i % 3)); t += B * (1 if q < .4 else 2) / 2; i += 1
pose(nappe((50, 57), b - a, 700, .4, .1), a, .5); pose(archet(81, .5), k["droit"], .22)
N = 22
for i in range(N): q = i / N; tom(b + (k["stop"] - b) * q, .5 + .5 * q, 110 + 90 * q); pose(archet(62 + round(12 * q), .05), b + (k["stop"] - b) * q, .4 + .4 * q)
impact(b, .9)
# ---------------------------------------------------------------- Un doigt du nez : rien. Une goutte. Puis plus rien encore, ou presque.
impact(k["goutte"], 1.25, (26, 38, 45, 50)); G(k["goutte"] + .02, 1.0, 38); pose(nappe((26, 38, 45), k["pierre"] - k["goutte"] - .3, 480, .05, 1.2), k["goutte"], .9)
for i, m in enumerate((62, 65, 69)): pose(piano(m, 1.8), k["touche"] - 1.0 + .5 * i, .3)  # trois notes du motif ; la quatrième ne vient pas
G(k["cadre"], .7, 48)
# ---------------------------------------------------------------- La pierre : il ne peut pas s'en empêcher. Et le miroir coupe tout.
impact(k["pierre"] + .1, .6); course(k["pierre"] + .1, k["casse"], "dm", .85, 0, None); impact(k["casse"], .9); c, e = k["casse"], k["charge"]; h = (e - c) / 3
course(c, c + h, "dm", .85, 0, 74); course(c + h, c + 2 * h, "bb", .92, 0, 77); course(c + 2 * h, e, "c", 1.0, 0, 79); impact(e, 1.0); N = 16; f = k["fin"] + .33
for i in range(N): q = i / N; tom(e + (f - e) * q, .7 + .4 * q, 130 + 90 * q); pose(archet(69 + round(12 * q), .05), e + (f - e) * q, .5 + .4 * q)

# ---------------------------------------------------------------- La salle, les silences, le niveau
def mixe(gr):
    a = salle(tam, .16, 1.2, 3400, .4, gr); b = salle(filtre(reste, 32, 9500), .22, 1.7, 4600, .5, gr + 20); c = salle(choe, .45, 2.4, 4200, .5, gr + 40); L = min(len(a), len(b), len(c)); return 1.05 * a[:L] + 1.0 * b[:L] + 1.15 * c[:L]
x = np.stack([mixe(11), mixe(23)], 1); t = np.arange(len(x)) / SR + A
fort = ((t > k["part"]) & (t < k["ventre"])) | ((t > k["saute"]) & (t < k["sol"])); eq = accorde(x.mean(1), fort); x = np.stack([eq(x[:, j]) for j in (0, 1)], 1)
x *= trou(t, k["stop"] - .01, k["goutte"] - .004, .012, .004)[:, None]; x *= trou(t, k["ventre"] - .1, k["ventre"] - .004, .03, .004)[:, None]; x *= trou(t, k["x"][6] + .1, k["x"][6] + .34, .03, .02)[:, None]; x *= trou(t, f, Z + 9, .01, .01)[:, None]
for q in (k["nomme"], k["ventre"], k["mur"], *k["x"], k["goutte"], k["casse"]): u = t - q + .008; x *= (1 - .6 * (u > 0) * np.exp(-np.maximum(u, 0) / .15))[:, None]  # la musique encaisse les coups
x = x[: int((Z - A) * SR)]; crete = finit(R / "musique-rafale.wav", x, A, M, .74, .38, .4, .3, Z - A)
print(f"épique rapide : {A:.1f} → {Z:.1f} s, {60 / B:.0f} battements par minute, crête {crete:.1f} dBFS")

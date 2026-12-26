#!/usr/bin/env python3
"""« Épique tendu » (« Niveau 99 », version 2) : Nino contre Madame Silence. Tout est synthétisé ici, aucune œuvre reprise.
  npx tsx scripts/longue/instants.ts <id> etages duel60 && python3 scripts/longue/musique_silence.py <id>   → histoires/sorties/<id>/musique-silence.wav
Des cordes en la mineur, calées sur la sonnerie du téléphone : elle fait do-mi, toutes les 1,62 s, donc quatre temps à 148. Elle joue avec l'orchestre pendant tout le combat ;
la paume coupe tout ; « Promis à qui ? » laisse un vide ; après la chute du palier, l'orchestre s'arrête et la sonnerie reste seule."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from orchestre import *

R = Path(__file__).resolve().parents[2] / "histoires/sorties" / sys.argv[1]
k = json.load(open(R / "instants-etages.json")); M = json.load(open(R / "minutage.json"))
A, Z = k["deb"] - .05, k["pose3"] + 1.35; n = int((Z - A + 3) * SR); T = lambda t: t - A; B = 1.62 / 4; R0 = k["sonne"] - .05
g = lambda t: R0 + round((t - R0) / B) * B          # le temps le plus proche, sur la grille de la sonnerie
tam, reste, choe = np.zeros(n), np.zeros(n), np.zeros(n)
G = lambda t, v=1.0, f=50: ajoute(tam, geant(f), T(t), .95 * v)
def bat(t, v=1.0): ajoute(tam, grosse(), T(t), .85 * v)
def cl(t, v=1.0): ajoute(tam, claire(), T(t), .7 * v)
def tom(t, v=1.0, f=128): ajoute(tam, peau(f), T(t), .6 * v)
def cym(t, v=1.0, d=2.4): ajoute(tam, cymbale(d), T(t), .5 * v)
def pose(x, t, v=1.0): ajoute(reste, x, T(t), v)
def chante(x, t, v=1.0): ajoute(choe, x, T(t), v)
def impact(t, v=1.0, ms=(33, 40, 45, 52)): G(t, v, 44); cym(t, .65 * v); [pose(cuivre(m, .5, 1.0), t, .3 * v) for m in ms]
def pince(m, t, v=1.0): pose(archet(m, .11), t, v); pose(piano(m, .7), t, .5 * v)
def trem(ms, a, b, v0, v1, pas=.0675):
    """Des cordes qui tremblent : la même note, très vite, de plus en plus fort."""
    N = max(1, int((b - a) / pas))
    for i in range(N): q = i / N; [pose(archet(m, .08), a + i * pas, (v0 + (v1 - v0) * q) * (1.12 if i % 4 == 0 else .9)) for m in ms]
# la mineur, fa, ré mineur, mi : la basse, le chœur, et les huit notes des cordes
ACC = {"am": (33, (57, 60, 64, 69), (0, 7, 12, 15, 12, 7, 12, 19)), "f": (29, (57, 60, 65, 69), (0, 7, 12, 16, 12, 7, 12, 19)), "dm": (38, (57, 62, 65, 69), (0, 7, 12, 15, 12, 7, 12, 19)), "e": (28, (56, 59, 64, 68), (0, 7, 12, 16, 12, 7, 12, 19))}
def deux(t, acc, v=1.0, haut=0, note=None, avant=None, tambour=True):
    """Deux temps pleins : cordes en doubles croches, basse, tambours, et une note du motif par-dessus."""
    f, ch, os = ACC[acc]
    for j in range(8): pose(archet(f + 24 + haut + os[j], .09), t + j * B / 4, .5 * v * (1.2 if j % 4 == 0 else .85)); pose(archet(f + 36 + haut + os[(j + 3) % 8], .07), t + j * B / 4, .2 * v)
    for j in range(4): pose(basse(f, B * .46), t + j * B / 2, .55 * v)
    [pose(cuivre(m, B * 1.8, .9), t, .13 * v) for m in ch[:3]]; chante(choeur(ch, 2 * B * .95, .05, .2), t, .34 * v)
    if note: pose(meneur(note, 2 * B * .95, avant), t, .42 * v); pose(cuivre(note - 12, 2 * B * .9, 1.0), t, .24 * v)
    if tambour:
        for x, w in ((0, 1.0), (.75, .6), (1.5, .75)): bat(t + x * B, w * v)
        cl(t + B, v); [ajoute(tam, fer(), T(t + j * B / 2), (.3 if j % 2 == 0 else .18) * v) for j in range(4)]

# ---------------------------------------------------------------- Elle attend : un tic-tac, un fil tendu
t = g(k["deb"] + .1); i = 0
while t < k["nomme"] - .1: pince((45, 52, 57, 52)[i % 4], t, .55 + .02 * i); t += B; i += 1
pose(nappe((57, 64, 76), k["nomme"] - A, 1500, .8, .03), A, .55); pose(souffle(.9, 43), k["nomme"] - .9, .5)
G(k["nomme"], 1.0, 42); cym(k["nomme"], .8); [pose(cuivre(m, .8, 1.0), k["nomme"], .3) for m in (33, 40, 45, 48, 52)]; chante(choeur((57, 60, 64, 69), .95, .03, .25), k["nomme"], .45)
# ---------------------------------------------------------------- Une : il fonce ; elle s'écarte, et l'orchestre aussi
trem((57, 60), k["reprise"], k["part"], .2, .5); G(k["part"], .7, 50); trem((57, 64, 69), k["part"], k["p1"] - .02, .5, .75)
for q in range(5): tom(k["part"] + q * .14, .4 + .1 * q, 120 + 10 * q)
pose(meneur(88, .42), k["p1"], .3); pose(archet(88, .4), k["p1"], .5)  # une seule note, tout en haut : la paume
impact(k["rampe"], .9); impact(k["mur1"], 1.05); chante(choeur((57, 60, 64), .5, .02, .5), k["mur1"], .4)
for i, x in enumerate((0, .42, .82, 1)): G(k["marche"] + (k["bas1"] - k["marche"]) * x, .55 - .08 * i, 60 - 5 * i)
t = g(k["manche"] + .1); i = 0
while t < k["saut2"] - .15: pince((69, 76, 72, 76)[i % 4], t, .5); t += B; i += 1  # elle lisse sa manche : la sonnerie et trois pincées
trem((57, 60, 64), k["saut2"] - .3, k["a0"], .25, .75); pose(souffle(.5, 45), k["a0"] - .5, .6)
# ---------------------------------------------------------------- Deux : trente coups, le motif du poing en la mineur, un cran plus haut à chaque série
S = [("am", 69, 0), ("am", 72, 0), ("f", 76, 0), ("dm", 74, 0), ("e", 76, 0)]; t0 = k["a0"]; pas = (k["c1"] - t0) / 9
G(t0, .8, 48); cym(t0, .5)
suite = [("am", 69), ("f", 72), ("dm", 74), ("e", 76), ("e", 80)]; N = 5; d2 = (k["c1"] + .3 - t0) / N; Bv = B; B = d2 / 2
for i, (acc, note) in enumerate(suite): deux(t0 + i * d2, acc, .85 + .07 * i, 12 if i > 2 else 0, note, suite[i - 1][1] if i else None)
B = Bv
for c in ("b0", "c0"): cym(k[c], .6); G(k[c], .6, 46)
pose(souffle(.55, 47), k["paume"] - .55, .8)
# ---------------------------------------------------------------- La paume : rien. Puis le mur du son.
impact(k["boum"], 1.25, (33, 40, 45, 48, 52)); G(k["boum"] + .02, 1.0, 38); chante(choeur((57, 60, 64, 69), 1.0, .02, .7), k["boum"], .6); impact(k["esc"], 1.0); G(k["mur2"], .8, 42)
pose(guitare(33, 1.1), k["boum"], .4); trem((57, 60, 64), k["boum"], k["sol2"], .6, .12); G(k["sol2"], .7, 44)
a, b = k["sol2"], k["rien"] - .02; pose(nappe((33, 45, 52), b - a, 520, .5, .5), a, .85); pose(nappe((76,), b - a - 1.2, 2200, 1.6, .5), a + 1.2, .16)
for i, m in enumerate((69, 72, 76)): pose(piano(m, 1.6), k["genou"] + .55 * i, .3)  # trois notes du motif quand il se relève ; la quatrième ne vient pas
# ---------------------------------------------------------------- « Promis à qui ? » : un vide. Alors il charge.
s, f = k["serre"], k["fonce"]; t, pas = s, .34
while t < f - .03: q = (t - s) / (f - s); G(t, .4 + .5 * q, 54); tom(t + pas / 2, .3 + .4 * q, 140); t += pas * (1 - .68 * q)
pose(nappe((33, 40, 45), f - s, 3000, f - s, .02), s, .9); trem((57, 64), s, f, .2, .7); chante(choeur((57, 60, 64), f - s, .9, .02), s, .45); pose(souffle(f - s, 49), s, .7)
impact(f, 1.0); Bv = B; B = (k["p3"] - f) / 2; deux(f, "am", 1.1, 12, 81); B = Bv
for i, m in enumerate((88, 84, 81, 76, 72, 69, 64, 60)): pose(archet(m, .08), k["p3"] + .02 + i * (k["choc3"] - k["p3"] - .1) / 8, .6)  # le poignet tourne : les cordes dégringolent
c = k["choc3"]; impact(c, 1.35, (21, 33, 40, 45, 48, 52)); G(c + .02, 1.1, 36); cym(c, 1.1, 4.0); chante(choeur((57, 60, 64, 69), .9, .02, .9), c, .6); pose(guitare(33, .9), c, .45); G(k["pose3"], 1.0, 38); cym(k["pose3"], .5)
for i in range(6): tom(k["pose3"] + .1 + .13 * i, .5 - .07 * i, 100 - 6 * i)

# ---------------------------------------------------------------- La salle, les silences, le niveau
def mixe(gr):
    a = salle(tam, .22, 1.7, 3000, .5, gr); b = salle(filtre(reste, 32, 9500), .28, 2.2, 4600, .5, gr + 20); c = salle(choe, .5, 2.8, 4200, .5, gr + 40); L = min(len(a), len(b), len(c)); return 1.0 * a[:L] + 1.05 * b[:L] + 1.2 * c[:L]
x = np.stack([mixe(11), mixe(23)], 1); t = np.arange(len(x)) / SR + A
fort = ((t > k["a0"]) & (t < k["c1"])) | ((t > k["boum"]) & (t < k["sol2"])) | ((t > f) & (t < c + .8)); eq = accorde(x.mean(1), fort); x = np.stack([eq(x[:, j]) for j in (0, 1)], 1)
x *= trou(t, k["paume"] - .01, k["boum"] - .004, .012, .004)[:, None]; x *= trou(t, k["rien"], k["serre"] - .004, .18, .02)[:, None]; x *= trou(t, k["p1"] - .06, k["p1"] - .004, .03, .004)[:, None]; x *= trou(t, c - .07, c - .004, .02, .004)[:, None]
for q in ("nomme", "rampe", "mur1", "boum", "esc", "fonce", "choc3", "pose3"): u = t - k[q] + .008; x *= (1 - .62 * (u > 0) * np.exp(-np.maximum(u, 0) / .18))[:, None]  # la musique encaisse les coups
x = x[: int((Z - A) * SR)]; crete = finit(R / "musique-silence.wav", x, A, M, .74, .38, .4, 1.0, Z - A)
print(f"épique tendu : {A:.1f} → {Z:.1f} s, {60 / B:.1f} battements par minute, crête {crete:.1f} dBFS")

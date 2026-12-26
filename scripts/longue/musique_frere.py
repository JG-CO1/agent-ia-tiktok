#!/usr/bin/env python3
"""« Épique, version frère » (« Niveau 99 », version 2) : Elio « Tonnerre » contre Cendre. Tout est synthétisé ici, aucune œuvre reprise.
  npx tsx scripts/longue/instants.ts <id> maison && python3 scripts/longue/musique_frere.py <id>   → histoires/sorties/<id>/musique-frere.wav
Ça monte d'un coup, héroïque : le motif du poing (ré fa la sol) sur des accords clairs, comme si Elio allait gagner. Une demi-seconde sans rien avant le grand coup, puis le thème éclate, sûr de lui,
pendant que la poussière cache tout ; il est coupé net au milieu de « Le mec a pas bougé », avant la quatrième note. Ensuite : le silence des quatre secondes."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from orchestre import *

R = Path(__file__).resolve().parents[2] / "histoires/sorties" / sys.argv[1]
k = json.load(open(R / "instants-maison.json")); M = json.load(open(R / "minutage.json"))
A = k["deb"] - .05; coupe = next(m["debut"] for m in M["mots"] if m["debut"] > k["bouge"] - 1 and m["texte"].startswith("pas")) - .01
n = int((coupe - A + 2.5) * SR); T = lambda t: t - A
tam, reste, choe = np.zeros(n), np.zeros(n), np.zeros(n)
G = lambda t, v=1.0, f=50: ajoute(tam, geant(f), T(t), .95 * v)
def bat(t, v=1.0): ajoute(tam, grosse(), T(t), .9 * v)
def cl(t, v=1.0): ajoute(tam, claire(), T(t), .8 * v)
def tom(t, v=1.0, f=128): ajoute(tam, peau(f), T(t), .6 * v)
def cym(t, v=1.0, d=2.4): ajoute(tam, cymbale(d), T(t), .5 * v)
def pose(x, t, v=1.0): ajoute(reste, x, T(t), v)
def chante(x, t, v=1.0): ajoute(choe, x, T(t), v)
def impact(t, v=1.0, ms=(34, 41, 46, 50)): G(t, v, 44); cym(t, .7 * v); [pose(cuivre(m, .55, 1.0), t, .32 * v) for m in ms]
# un accord clair sous chaque note du motif : si bémol, fa, ré mineur, do
ACC = [(34, (50, 58, 62, 65)), (41, (53, 57, 60, 65)), (38, (57, 62, 65, 69)), (36, (55, 60, 64, 67))]
OST = (0, 7, 12, 7, 0, 7, 12, 16)

class Mesure:
    """Le tempo d'un passage : `a` = seconde du premier temps, `B` = durée d'un temps."""
    def __init__(s, a, B): s.a, s.B = a, B
    def P(s, x): return s.a + x * s.B
    def rythme(s, a, b, v=1.0):
        x = a
        while x < b - 1e-6:
            r = round((x - a) * 4) % 8
            if r in (0, 3, 6): bat(s.P(x), (1.0 if r == 0 else .7) * v)
            if r == 4: cl(s.P(x), v); G(s.P(x), .3 * v, 60)
            ajoute(tam, fer(), T(s.P(x)), (.34 if r % 2 == 0 else .2) * v); x += .25
    def bloc(s, a, nb, v=1.0, haut=0, debut=0, meneuse=True, chant=.42):
        for i in range(nb):
            x = a + 2 * i; f, acc = ACC[(i + debut) % 4]; d = 2 * s.B
            for j in range(4): pose(basse(f - 12 if f > 38 else f, s.B * .46), s.P(x + j * .5), .6 * v)
            pose(guitare(f, d * .5), s.P(x), .42 * v); [pose(guitare(f, .1, True), s.P(x + 1 + j * .25), .36 * v) for j in range(4)]
            for j in range(8): pose(archet(f + 24 + OST[j], .1), s.P(x + j * .25), .42 * v * (1.2 if j % 4 == 0 else .85))
            chante(choeur(tuple(m + haut for m in acc), d * .97, .05, .25), s.P(x), chant * v); [pose(cuivre(m, d * .9, .9), s.P(x), .15 * v) for m in acc[:3]]
            if meneuse: mm, g_ = MOTIF[(i + debut) % 4] + 12 + haut, MOTIF[(i + debut - 1) % 4] + 12 + haut; pose(meneur(mm, d * .96, g_ if i else None), s.P(x), .5 * v); pose(cuivre(mm - 12, d * .92, 1.0), s.P(x), .26 * v)

# ---------------------------------------------------------------- 1. Tout se lève d'un coup
h1 = k["h1"]; pose(souffle(k["pousse"] - A), A, .5); G(k["pousse"], .7, 46); pose(nappe((34, 41, 46), h1 - k["pousse"], 700, .4, .03), k["pousse"], .9)
for i in range(6): tom(k["pousse"] + (k["appel"] - k["pousse"]) * i / 6, .3 + .09 * i, 110 + 8 * i)
G(k["appel"], .85, 44); cym(k["appel"], .4); [pose(cuivre(m, k["carton"] - k["appel"] - .06, .6, 1.0), k["appel"], .24) for m in (34, 46, 53)]
G(k["carton"], 1.0, 42); cym(k["carton"], .8); [pose(cuivre(m, .8, 1.0), k["carton"], .32) for m in (34, 41, 46, 50, 53)]; chante(choeur((58, 62, 65), .75, .03, .2), k["carton"], .45)
pose(souffle(h1 - k["reprise"] + .1, 43), k["reprise"] - .1, .8)
# ---------------------------------------------------------------- 2. Soixante coups : le motif, héroïque
m1 = Mesure(h1, (k["pied"] - h1) / 28); impact(h1, 1.1); m1.rythme(.0, 27.4); m1.bloc(0, 6, .95, 0); m1.bloc(12, 4, 1.0, 0); m1.bloc(20, 3, 1.08, 12, 2)
for i in range(8): q = i / 8; tom(m1.P(26 + i * .19), .4 + .5 * q, 120 + 60 * q)
for c in ("coude", "mur", "genou"): impact(k[c], .85)
pose(souffle(.5, 45), k["pied"] - .5, .7)
# ---------------------------------------------------------------- 3. La rue saute ; il monte au plafond ; tout dans un poing ; plus rien
impact(k["pied"], 1.1); G(k["rue"], .9, 40); d = k["colle"] - k["pied"]; pose(guitare(34, d), k["pied"], .5); chante(choeur((58, 62, 65, 70), d, .03, .2), k["pied"], .5); pose(meneur(82, d * .9), k["pied"], .3)
for i in range(9): tom(k["rue"] + i * .125, .7 - .05 * i, 150 - 7 * i)
co, si = k["colle"], k["saute"] - .27; G(co, .8, 46); pose(nappe((34, 41, 46, 53), si - co, 3200, si - co, .012), co, .9); chante(choeur((58, 65), si - co, 1.2, .012), co, .4); chante(choeur((70, 74, 77), .5 * (si - co), 1.0, .012), co + .5 * (si - co), .45); pose(souffle(si - co, 49), co, .9)
[pose(cuivre(m, si - co - .25, .5, 1.6), co, .17) for m in (34, 46)]; t, pas = co + .2, .34
while t < si - .04: q = (t - co) / (si - co); G(t, .3 + .5 * q, 54); tom(t + pas / 2, .25 + .4 * q, 140); t += pas * (1 - .72 * q)
# ---------------------------------------------------------------- 4. Le coup le plus fort : le thème éclate, sûr d'avoir gagné… et s'arrête avant la quatrième note
g = k["grand"]; m2 = Mesure(g, (coupe - g) / 20); impact(g, 1.25, (34, 41, 46, 50, 53)); G(g + .02, 1.0, 38); cym(g, 1.1, 4.0); m2.rythme(0, 20); m2.bloc(0, 10, 1.1, 12, 1, chant=.5)
for c in ("leve", "pose"): G(k[c], .9, 42); cym(k[c], .5)

# ---------------------------------------------------------------- La salle, les silences, le niveau
def mixe(gr):
    a = salle(tam, .22, 1.7, 3000, .5, gr); b = salle(filtre(reste, 34, 9000), .24, 2.0, 4200, .5, gr + 20); c = salle(choe, .5, 2.8, 4200, .5, gr + 40); L = min(len(a), len(b), len(c)); return 1.05 * a[:L] + 1.0 * b[:L] + 1.25 * c[:L]
x = np.stack([mixe(11), mixe(23)], 1); t = np.arange(len(x)) / SR + A
fort = ((t > h1) & (t < k["pied"])) | ((t > g) & (t < coupe)); eq = accorde(x.mean(1), fort); x = np.stack([eq(x[:, j]) for j in (0, 1)], 1)
for a, b in ((h1 - .07, h1 - .004), (k["coude"] - .05, k["coude"] - .004), (k["pied"] - .08, k["pied"] - .004)): x *= trou(t, a, b)[:, None]
x *= trou(t, si, g - .004, .014, .004)[:, None]  # une demi-seconde sans rien
for c in ("h1", "coude", "mur", "genou", "pied", "rue", "grand", "leve", "pose"): u = t - k[c] + .008; x *= (1 - .66 * (u > 0) * np.exp(-np.maximum(u, 0) / .19))[:, None]  # la musique encaisse les coups
x *= (1 - lisse((t - coupe) / .012))[:, None]  # coupée net
crete = finit(R / "musique-frere.wav", x, A, M, .76, .40, .05, .02, coupe + .02 - A)
print(f"épique, version frère : {A:.1f} → {coupe:.2f} s, {60 / m1.B:.1f} puis {60 / m2.B:.1f} battements par minute, crête {crete:.1f} dBFS")

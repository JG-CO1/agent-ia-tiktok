#!/usr/bin/env python3
"""Le thème du boss (« Niveau 99 », version 2) : Nino contre Cendre, au-dessus des nuages. Tout est synthétisé ici, aucune œuvre reprise.
  npx tsx scripts/longue/instants.ts <id> sommet && python3 scripts/longue/musique_cendre.py <id>   → histoires/sorties/<id>/musique-cendre.wav
La mélodie est le motif du poing (ré fa la sol), joué à fond. Presque rien au début ; les tambours au premier coup ; tout explose quand ils crèvent les nuages ; dans la rue on l'entend de loin, étouffé ;
au « Une. Deux. Trois. » le motif monte note par note et se coupe : la quatrième note ne vient pas. Elle vient plus tard, au piano, quand Cendre tend son poing."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from orchestre import *

R = Path(__file__).resolve().parents[2] / "histoires/sorties" / sys.argv[1]
k = json.load(open(R / "instants-sommet.json")); M = json.load(open(R / "minutage.json"))
k["f0"] = k.get("f0", 494.33); A, Z = k["f0"] - 6.6, k["fin"] + 3.6
n = int((Z - A + 3) * SR); T = lambda t: t - A
tam, reste, choe = np.zeros(n), np.zeros(n), np.zeros(n)
B = (k["c8"] - k["perce"]) / 40  # quarante temps entre les nuages crevés et le grand coup sur la tourelle
P = lambda x: k["perce"] + x * B
G = lambda t, v=1.0, f=50: ajoute(tam, geant(f), T(t), .95 * v)
def bat(t, v=1.0): ajoute(tam, grosse(), T(t), .9 * v)
def cl(t, v=1.0): ajoute(tam, claire(), T(t), .8 * v)
def tom(t, v=1.0, f=128): ajoute(tam, peau(f), T(t), .6 * v)
def cym(t, v=1.0, d=2.4): ajoute(tam, cymbale(d), T(t), .5 * v)
def pose(x, t, v=1.0): ajoute(reste, x, T(t), v)
def chante(x, t, v=1.0): ajoute(choe, x, T(t), v)
def impact(t, v=1.0, ms=(26, 33, 38)): G(t, v, 44); cym(t, .7 * v); [pose(cuivre(m, .5, 1.0), t, .34 * v) for m in ms]
ACC = [(38, (50, 57, 62, 65)), (34, (50, 58, 62, 65)), (41, (53, 57, 60, 69)), (36, (52, 55, 60, 67))]  # ré mineur, si bémol, fa, do : un accord sous chaque note du motif

# ---------------------------------------------------------------- 1. Presque rien : une basse, un souffle
e, c1 = k["elan"], k["coup1"]
pose(nappe((26, 38), e - A + 1.6, 190, 2.2, .4), A, 1.5); chante(choeur((50, 57), 3.4, 1.6, 1.4, .3), k["f0"] - 5.6, .16); chante(choeur((50, 58), 3.0, 1.4, .8, .3), k["f0"] - 2.4, .2)
for t in np.arange(k["f0"] - 5.2, k["f0"] - .3, 1.24): G(t, .22, 46); G(t + .27, .15, 46)
G(k["carton"], .95, 42); cym(k["carton"], .5); [pose(cuivre(m, .85, .9), k["carton"], .34) for m in (26, 33, 38, 39)]
pose(souffle(c1 - .1 - e), e, .5); [pose(cuivre(m, c1 - .12 - e, .5, 1.1), e, .26) for m in (26, 38, 45)]
for i in range(7): tom(e + (c1 - .1 - e) * (1 - (1 - i / 7) ** 1.0) , .25 + .08 * i, 96)

# ---------------------------------------------------------------- 2. Le premier coup : les tambours entrent
impact(c1, 1.05); pose(nappe((26, 38), 1.5, 260, .02, .5), c1, 1.2)
ra, co = k["regarde"], k["court"]
for x, v in ((0, .7), (.33, .4), (.5, .55)): G(k["arret1"] - .1 + x * .5, v, 54)
u = (k["uc"] - co) / 6
for i in range(6): tom(co + i * u, .5 + .08 * i, (128, 128, 150)[i % 3]); pose(archet((50, 50, 53, 50, 51, 53)[i] + 12, .11), co + i * u, .5)
impact(k["uc"], .9, (31, 38, 43)); G(k["toit"], .85, 46); cym(k["toit"], .4)
b0, b1 = k["bond"], k["coupM"]; m_ = 10
for i in range(m_): q = i / m_; t = b0 + (b1 - b0) * q; tom(t, .3 + .5 * q, 150); pose(archet((50, 53, 57, 62)[i % 4] + 12, .1), t, .35 + .4 * q)
pose(souffle(b1 - b0), b0, .5); impact(b1, .95, (32, 39, 44)); [pose(cuivre(m, k["perce"] - b1 - .16, .6, 1.2), b1 + .1, .26) for m in (33, 45, 52)]; pose(souffle(k["perce"] - b1 - .1, 43), b1 + .1, .8)

# ---------------------------------------------------------------- 3. Au-dessus des nuages : tout explose
OST = (0, 0, 12, 0, 7, 0, 12, 3)
def rythme(a, b, v=1.0, double=True):
    """La batterie, deux coups de grosse caisse qui galopent, la claire sur les temps faibles."""
    x = a
    while x < b - 1e-6:
        r = round((x - a) * 4) % 8
        if r in (0, 3, 6): bat(P(x), (1.0 if r == 0 else .72) * v)
        if r == 4: cl(P(x), v); G(P(x), .35 * v, 60)
        if double and r in (1, 2, 5, 7): ajoute(tam, fer(), T(P(x)), .22 * v)
        if r % 2 == 0: ajoute(tam, fer(), T(P(x)), .34 * v)
        x += .25
def bloc(a, nb, v=1.0, pas=2, haut=0, chant=True, gui=True, coeur=True, debut=0, archets=1.0):
    """`nb` accords de `pas` temps chacun : basse, guitare, cordes en doubles croches, chœur et motif."""
    for i in range(nb):
        x = a + i * pas; f, acc = ACC[(i + debut) % 4]; d = pas * B
        for j in range(int(pas * 2)): pose(basse(f - 12 if f > 36 else f, B * .46), P(x + j * .5), .62 * v)
        if gui: pose(guitare(f, d * .5), P(x), .5 * v); [pose(guitare(f, .11, True), P(x + pas * .5 + j * .25), .42 * v) for j in range(int(pas * 2))]
        for j in range(int(pas * 4)): pose(archet((f + 12 if f + 12 < 52 else f) + 12 + OST[j % 8] if j % 8 != 7 else acc[-1] + 12, .1), P(x + j * .25), .4 * v * archets * (1.2 if j % 4 == 0 else .85))
        if coeur: chante(choeur(tuple(m + (12 if haut else 0) for m in acc), d * .97, .05, .25), P(x), .42 * v)
        if chant: g_ = MOTIF[(i + debut - 1) % 4]; mm = MOTIF[(i + debut) % 4] + 12 + haut; pose(meneur(mm, d * .96, g_ + 12 + haut if i else None), P(x), .52 * v); pose(cuivre(mm - 12, d * .92, 1.0), P(x), .26 * v)
beat = lambda t: (t - k["perce"]) / B
G(P(0), 1.15, 40); cym(P(0), 1.1, 4.0); impact(P(0), 1.0, (26, 38, 45, 50))
m1 = beat(k["main"]); rythme(0, m1 - .2); bloc(0, 7, 1.0)
for c in ("c1", "c2", "c3", "c4", "c5"): G(k[c], .8, 46); cym(k[c], .5, 1.2); pose(guitare(38, .22), k[c], .3)
# la main s'arrête à dix centimètres : tout se suspend, deux notes du motif, tout bas
pose(nappe((26, 38, 45), k["c6"] - k["main"] + .2, 420, .05, .25), k["main"], 1.0); chante(choeur((57, 62, 64), k["c6"] - k["main"] - .15, .25, .2, .5), k["main"], .3)
pose(piano(74, 1.4), k["main"] + .35, .8); pose(piano(77, 1.2), k["main"] + .95, .8); pose(souffle(.5, 45), k["c6"] - .5, .5)
impact(k["c6"], 1.0, (26, 38, 50))
# ---------------------------------------------------------------- 4. La rue l'entend de loin, puis on remonte
r0 = 20; rythme(r0, beat(k["saut"]) - .1, .95); r_ = round(beat(k["retour"])); bloc(r0, 4, .95, 2, 0, True); bloc(r0 + 8, 5, 1.08, 2, 12, True)
for c in ("pied", "brise"): impact(k[c], .85)
for i, x in enumerate(np.arange(beat(k["pose"]), beat(k["saut"]), .25)): q = i * .25 / max(.1, beat(k["saut"]) - beat(k["pose"])); tom(P(x), .25 + .45 * q, 150 + 40 * q // 10); pose(archet(62 + (0, 3, 7, 10, 12, 10, 7, 3)[i % 8] + (12 if q > .5 else 0), .1), P(x), .4 + .3 * q)
pose(souffle(k["c8"] - k["saut"], 47), k["saut"], .9); chante(choeur((69, 74, 77), k["c8"] - k["saut"] - .06, .3, .05), k["saut"], .45)  # il est en l'air : plus de tambours
impact(k["c8"], 1.15, (22, 34, 41, 46)); G(k["c8"] + .02, 1.0, 38); cym(k["c8"], 1.0, 3.4); chante(choeur((58, 62, 65, 70), k["raf0"] - k["c8"] - .2, .03, .3), k["c8"], .5); pose(guitare(34, k["raf0"] - k["c8"] - .25), k["c8"], .5); G(k["plouf"], .7, 44)
# ---------------------------------------------------------------- 5. La rafale : un tambour par coup, les accords grimpent
f0, f1 = k["raf0"], k["raf1"]; cad = 9.3; nb = int((f1 - f0) * cad)
for i in range(nb): q = i / nb; t = f0 + i / cad; (bat(t, .8) if i % 2 == 0 else cl(t, .45 + .4 * q)); tom(t, .35 + .4 * q, 110 + 60 * q); pose(archet(62 + int(q * 12) + (0, 7)[i % 2], .09), t, .55)
for j, (f, h) in enumerate(((38, 62), (39, 63), (41, 65), (44, 68))): d = (f1 - f0) / 4; t = f0 + j * d; pose(guitare(f, d * .94), t, .55); chante(choeur((h, h + 7, h + 12), d * .95, .02, .1), t, .5); pose(meneur(h + 12, d * .95), t, .42); pose(basse(f - 12, d * .95), t, .6)
# sa main au-dessus des cheveux : le motif, au piano, sans la dernière note ; personne ne le remarque encore
ma, pa = k["mou"], k["part"]; pose(nappe((38, 45), pa - f1 + .3, 500, .05, .5), f1, .9); chante(choeur((57, 62), pa - ma, .5, .4, .4), ma, .2)
for j, m in enumerate(MOTIF[:3]): pose(piano(m + 12, 2.0), k["main2"] + .02 + .42 * j, .95)
# ---------------------------------------------------------------- 6. Tout le ciel dans un poing. Une. Deux. Trois. Et la quatrième note ne vient pas.
h0, pl = k["part"], k["plonge"]
pose(souffle(pl - h0, 49), h0, .75); [pose(cuivre(m, pl - h0 - .02, .5, 1.4), h0, .17) for m in (26, 38)]; pose(nappe((50, 57, 62), pl - h0, 2600, pl - h0, .01), h0, .8)
t = h0 + .2; pas = .42
while t < pl - .05: q = (t - h0) / (pl - h0); G(t, .3 + .45 * q, 52); t += pas * (1 - .74 * q)
for j, (c, m, acc) in enumerate((("un", 62, (50, 57, 62)), ("deux", 65, (53, 58, 65)), ("trois", 69, (57, 60, 65, 69)))):
    nx = (k["deux"], k["trois"], pl)[j]; d = nx - k[c] - .02; v = .75 + .14 * j; impact(k[c], v, ((26, 38), (22, 34), (29, 41))[j]); pose(meneur(m + 12, d), k[c], .5 * v); chante(choeur(tuple(x + 12 for x in acc), d, .04, .02), k[c], .5 * v); pose(guitare((38, 34, 41)[j], d), k[c], .42 * v)
    for i in range(int(d / .12)): pose(archet(m + (0, 12, 7, 12)[i % 4], .1), k[c] + i * .12, .4 * v)
# ---------------------------------------------------------------- 7. Après : la mer coupée en deux, puis la quatrième note, quand il tend son poing
tendu = k["tendu"]
chante(choeur((50, 57, 62, 65), tendu - k["onde"] - .3, 1.4, 1.6, .5), k["onde"] + .4, .26); chante(choeur((52, 55, 60, 67), Z - tendu, .5, 1.5, .5), tendu, .24); pose(nappe((38, 45), Z - k["onde"], 420, 1.6, 1.6), k["onde"] + .3, .6)
pose(piano(79, 3.4), tendu, 1.15); pose(piano(55, 3.4), tendu, .7)

# ---------------------------------------------------------------- La salle, la rue, les silences, le niveau
def mixe(gr):
    a = salle(tam, .22, 1.7, 3000, .5, gr); b = salle(filtre(reste, 34, 9000), .24, 2.0, 4200, .5, gr + 20); c = salle(choe, .5, 2.8, 4200, .5, gr + 40); L = min(len(a), len(b), len(c)); return 1.05 * a[:L] + 1.0 * b[:L] + 1.25 * c[:L]
x = np.stack([mixe(11), mixe(23)], 1); t = np.arange(len(x)) / SR + A
fort = ((t > k["perce"]) & (t < k["main"])) | ((t > k["retour"]) & (t < k["raf1"])); eq = accorde(x.mean(1), fort); x = np.stack([eq(x[:, j]) for j in (0, 1)], 1)
dans = (lisse((t - k["rue"] + .02) / .06) * (1 - lisse((t - k["retour"]) / .05)))[:, None]; loin = np.stack([filtre(x[:, j], None, 330) for j in (0, 1)], 1); x = x * (1 - dans) + 1.15 * loin * dans
x *= (1 + .75 * lisse((t - k["un"] + .05) / .06) * lisse((t - k["un"] + 1.2) / 3.4))[:, None]  # le compte doit être plus grand que tout le reste
for a, b in ((c1 - .12, c1 - .004), (k["perce"] - .07, k["perce"] - .004), (k["c8"] - .05, k["c8"] - .004)): x *= trou(t, a, b)[:, None]
for c in ("coup1", "uc", "toit", "coupM", "perce", "c1", "c2", "c3", "c4", "c5", "c6", "pied", "brise", "c8", "plouf"): u = t - k[c] + .008; x *= (1 - .68 * (u > 0) * np.exp(-np.maximum(u, 0) / .19))[:, None]  # la musique encaisse les coups, elle aussi
x *= (1 - lisse((t - pl) / .012) * (1 - lisse((t - k["onde"] - .35) / .3)))[:, None]  # il plonge : plus rien
crete = finit(R / "musique-cendre.wav", x, A, M, .78, .40, 1.2, 1.8, Z - A)
print(f"thème du boss : {A:.1f} → {Z:.1f} s, {60 / B:.1f} battements par minute, « tendu » à {tendu:.2f}, crête {crete:.1f} dBFS")

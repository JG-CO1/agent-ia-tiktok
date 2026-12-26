#!/usr/bin/env python3
"""Thème original du combat contre Bako (« Niveau 99 », version 2) : lourd, lent, gros tambours, cuivres graves. Tout est synthétisé ici (numpy), aucun échantillon, aucune œuvre reprise.
  npx tsx scripts/longue/instants.ts <id> bako && python3 scripts/longue/musique_bako.py <id>   → histoires/sorties/<id>/musique-bako.wav (durée du film, muet hors du combat)
La musique suit l'image : les temps tombent sur les coups, elle se tait avant les deux plus gros, elle s'efface pour la voix du frère, elle reste suspendue quand Nino tient la main."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, TAU, ajoute, att, blanc, cloche, ecrit, expo, filtre, hz, lisse, osc, partiels, salle, sat, temps

R = Path(__file__).resolve().parents[2] / "histoires/sorties" / sys.argv[1]
k = json.load(open(R / "instants-bako.json")); M = json.load(open(R / "minutage.json"))
A, Z = k["panneau"] - 1.2, k["attrape"] + 1.6  # la musique vit ici
D = Z - A + 2.5; n = int(D * SR)
sec = np.zeros(n); loin = np.zeros(n)  # `sec` : tambours ; `loin` : cuivres, cordes, nappes (plus de salle)
T = lambda t: t - A
B = (k["pieds"] - k["court"]) / 12  # les deux pieds dans la mâchoire tombent sur le premier temps de la quatrième mesure

# ------------------------------------------------------------------ Les instruments
_C = {}
def garde(cle, f):
    if cle not in _C: _C[cle] = f()
    return _C[cle]
def grosse(f=54):
    """Tambour géant : la peau qui descend, la baguette, le bois."""
    def g():
        t = temps(1.7); x = osc(1.7, lambda t: f * (1 + 1.5 * np.exp(-t / .022))) * expo(t, .42) * att(t, .001); x += .45 * osc(1.7, lambda t: f * 1.59 * (1 + .6 * np.exp(-t / .03))) * expo(t, .2)
        ajoute(x, filtre(blanc(int(.09 * SR), int(f)), 180, 2300) * expo(temps(.09), .016), 0, .32); return sat(x, 1.7)
    return garde(("g", f), g)
def peau(f=128):
    def g():
        t = temps(.5); x = osc(.5, lambda t: f * (1 + .7 * np.exp(-t / .014))) * expo(t, .1) * att(t, .0008); ajoute(x, filtre(blanc(int(.05 * SR), int(f)), 500, 4800) * expo(temps(.05), .011), 0, .35); return x
    return garde(("p", f), g)
def enclume():
    def g(): x = partiels(311, .9, [(1, 1, 1), (2.76, .6, .7), (5.4, .35, .45), (8.93, .2, .3)], .16); ajoute(x, filtre(blanc(int(.03 * SR), 5), 1500, 7000) * expo(temps(.03), .006), 0, .3); return x
    return garde("e", g)
def cuivre(m, d, v=.8, monte=0.0):
    """Cuivre grave : des harmoniques qui s'ouvrent avec le souffle, trois instruments à peine désaccordés."""
    def g():
        t = temps(d + .25); env = att(t, .045) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / .25)) * (.72 + .28 * np.exp(-t / .16) + monte * t / d); ouv = (3.2 + 5.5 * v * np.exp(-t / .5) + 6 * monte * t / d)[:, None]
        h = np.arange(1, 17)[None, :]; amp = np.exp(-h / ouv) / h ** .35; x = np.zeros(len(t))
        for i, c in enumerate((-.06, .0, .07)):
            f = hz(m + c) * (1 + .0025 * np.sin(TAU * 4.7 * t + i) * att(t, .4)); ph = np.cumsum(TAU * f / SR); x += (np.sin(ph[:, None] * h + .7 * i * h) * amp).sum(1)
        return x * env / 5
    return garde(("c", m, round(d, 3), v, monte), g)
def archet(m, d=.17, v=1.0):
    def g(): x = osc(d + .08, float(hz(m)), "scie") + osc(d + .08, float(hz(m + .08)), "scie"); t = temps(d + .08); return filtre(x[:len(t)] * att(t, .006) * expo(t, d * .55), 160, 2100) * .3
    return garde(("a", m, d), g) * v
def nappe(ms, d, clair=900, mont=.8, desc=1.2):
    t = temps(d); x = np.zeros(len(t))
    for j, m in enumerate(ms):
        for c in (-.05, .06): x += osc(d, float(hz(m + c)), "scie")[:len(t)] * (1 + .12 * np.sin(TAU * .21 * t + j))
    return filtre(x, 90, clair) * np.minimum(att(t, mont), att(d - t, desc)) / (3 * len(ms))
def note(m, d=1.8, v=1.0):
    """La petite note claire du frère (lame douce)."""
    return partiels(float(hz(m)), d, [(1, 1, 1), (2, .28, .6), (3.01, .1, .35)], .55) * v
def bourdon(d, m=26, clair=220): t = temps(d); return filtre(osc(d, float(hz(m)), "scie")[:len(t)] + .8 * osc(d, float(hz(m + 12.05)), "scie")[:len(t)], 30, clair) * np.minimum(att(t, .5), att(d - t, .4)) * .5
def frappe(t, v=1.0, f=54): ajoute(sec, grosse(f), T(t), .95 * v)
def tap(t, v=1.0, f=128): ajoute(sec, peau(f), T(t), .5 * v)
def accord(t, d, v=1.0, ms=(26, 38, 45), monte=0.0):
    for m in ms: ajoute(loin, cuivre(m, d, min(1.0, v), monte), T(t), .42 * v)
RE, FA, MIb, DO, LAb, SOL, SIb, LA = 38, 41, 39, 36, 44, 43, 46, 45
OST = [50, 50, 53, 50, 51, 50, 48, 50]  # la roue de cordes : ré ré fa ré mi♭ ré do ré
def roue(t0, temps_, v=.6, haut=0, b=None):
    for i in range(int(temps_ * 4)): ajoute(loin, archet(OST[i % 8] + haut, .17, v * (1.25 if i % 4 == 0 else .85)), T(t0 + i * (b or B) / 4), .75)

# ------------------------------------------------------------------ 1. L'entrée : presque rien, puis son nom
ajoute(loin, bourdon(T(k["elan"]), 26), 0, .8)
for i in range(3): frappe(k["linteau"] - .98 + .44 * i, .42 + .08 * i)
frappe(k["clash"], 1.05, 46); tap(k["clash"], .9); ajoute(sec, enclume(), T(k["clash"]), .28); accord(k["clash"], 1.5, 1.0, (26, 33, 38, 45)); accord(k["clash"] + .32, .16, .7); accord(k["clash"] + .5, .95, .85, (27, 39, 46))
t0 = k["reprise"] + .1; m_ = int((k["elan"] - t0) / B / 2)
for i in range(m_): frappe(t0 + 2 * i * B, .5 if i % 2 == 0 else .36); tap(t0 + (2 * i + 1) * B, .22)
for i in range(m_ * 2): ajoute(loin, archet((RE, RE, FA, MIb)[i % 4], .28, .55), T(t0 + i * B), .8)
# le frisson avant le coup : le tambour serre, tout monte, puis plus rien
fin = k["coup1"] - .16; t = k["elan"]; pas = .3
while t < fin - .03: p = (t - k["elan"]) / (fin - k["elan"]); frappe(t, .25 + .5 * p, 60); t += pas * (1 - .72 * p)
accord(k["elan"], fin - k["elan"], .55, (26, 38), 1.0); ajoute(loin, nappe((50, 51, 57), fin - k["elan"], 1500, fin - k["elan"], .02), T(k["elan"]), .55)

# ------------------------------------------------------------------ 2. Le mur, le silence, il se relève
frappe(k["mur"], 1.0, 46); accord(k["mur"], 1.9, .8, (26, 33, 38)); ajoute(loin, bourdon(k["court"] - k["mur"], 26, 180), T(k["mur"]), .8)
for x in (k["genoux"], k["leve"] - .15): frappe(x, .5)
accord(k["leve"] - .1, k["court"] - k["leve"] + .06, .6, (38, 45), 1.0)

# ------------------------------------------------------------------ 3. Il court : le thème de Bako, quatre temps lourds
c0 = k["court"]; P = lambda x: c0 + x * B
def mesure(b0, th, v=1.0, plein=True, longue=4):
    for x, w in ((0, 1.0), (.75, .55), (1.5, .8), (2.5, .85), (3.25, .5), (3.5, .6)):
        if x < longue: frappe(P(b0 + x), .8 * w * v)
    for x in (1, 3):
        if x < longue: tap(P(b0 + x), 1.0 * v); tap(P(b0 + x), .6 * v, 171); ajoute(sec, enclume(), T(P(b0 + x)), .16 * v)
    if plein: roue(P(b0), min(4, longue), .62 * v)
    for x, d, m in th:
        if x < longue: accord(P(b0 + x), min(d, longue - x) * B * .9, .85 * v, (m - 12, m, m + 7))
TH1 = [(0, 1.4, RE), (1.5, .4, RE), (2, .9, FA), (3, .9, MIb)]; TH2 = [(0, .9, RE), (1, .45, DO), (1.5, .45, RE), (2, 1.9, LAb)]
mesure(0, TH1, .9); mesure(4, [(0, .7, RE), (.75, .4, FA)], .95, longue=.95)  # le coup dans le ventre
# il rit : rien n'a marché. Une seule corde qui attend, puis tout repart quand il le lance.
for i, x in enumerate(np.arange(k["ventre"] + 1.0, k["saisi"], B / 2)): ajoute(loin, archet(RE, .2, .5), T(x), .8)
tj = k["tourne"]; r = tj
while r < k["pieds"] - .12: q = (r - tj) / (k["pieds"] - tj); tap(r, .35 + .55 * q); (frappe(r, .3 + .45 * q, 60) if int((r - tj) / (B / 4) + .5) % 2 == 0 else None); r += B / 4
accord(k["tourne"], k["pieds"] - k["tourne"] - .1, .7, (38, 45, 50), 1.1); roue(k["tourne"], (k["pieds"] - k["tourne"] - .1) / B, .6, 12)
frappe(k["pieds"], 1.05, 46); tap(k["pieds"], 1); accord(k["pieds"], .5, 1.0, (26, 38, 45, 50))
# l'étai craque, la poutre tombe sur sa tête : la musique s'arrête net, elle aussi le regarde. Puis la rafale.
r0, r1 = k["rafale0"], k["rafale1"]; i = 0; t = r0
while t < r1: q = (t - r0) / (r1 - r0); frappe(t, (.75 if i % 4 == 0 else .4) + .2 * q, 58); (tap(t, .5 + .4 * q, 150) if i % 2 else None); t += 1 / 9.3 * 1.0; i += 1
for j, m in enumerate((RE, FA, SOL, LAb)): accord(r0 + j * (r1 - r0) / 4, (r1 - r0) / 4 * .92, .7 + .08 * j, (m - 12, m, m + 12))
ajoute(loin, bourdon(k["coup2"] - .2 - r1, 26, 200), T(r1), .7)
frappe(k["coup2"], 1.0, 46); accord(k["coup2"], 1.3, .8, (26, 33, 38))

# ------------------------------------------------------------------ 4. La voix du frère : un cœur, une nappe chaude, quatre notes
b0, b1 = k["bord"] + .3, k["bosses"] - .3
for t in np.arange(b0 + .1, b1 - .3, 1.12): frappe(t, .34, 48); frappe(t + .25, .24, 48)
ajoute(loin, nappe((46, 50, 53, 57), b1 - b0 + .6, 760, 1.0, 1.2), T(b0), .95)
for x, m in ((.6, 74), (1.35, 77), (2.1, 81), (3.0, 79), (4.1, 77), (4.85, 74), (5.6, 72)): ajoute(loin, note(m, 2.0), T(b0 + x), .17)
# ------------------------------------------------------------------ 5. Il comprend : la marche revient tout bas, puis elle monte jusqu'au bord
c1, c2 = k["bosses"], k["vasy"] - .15; N = int((c2 - c1) / B)
for i in range(N):
    q = i / N; t = c1 + i * (c2 - c1) / N
    if i % 4 == 0: frappe(t, .32 + .3 * q)
    if i % 4 == 2: tap(t, .22 + .3 * q)
    if q > .45: frappe(t + B * .75, .16 + .25 * q)
    ajoute(loin, archet((RE, RE, FA, MIb, RE, DO, RE, LA - 12)[i % 8] , .3, .5 + .2 * q), T(t), .85)
    if q > .5: [ajoute(loin, archet(OST[(i * 4 + j) % 8], .15, .22 + .4 * (q - .5)), T(t + j * B / 4), .8) for j in range(4)]
ajoute(loin, nappe((38, 45, 53), c2 - c1, 520, 2.5, .6), T(c1), .55); ajoute(loin, nappe((46, 50, 57), k["tomber"] - k["donne"] + 1.2, 900, .8, 1.2), T(k["donne"] - .2), .5)

# ------------------------------------------------------------------ 6. « Vas-y ! Tape plus fort ! » : tout monte, puis un vrai silence
v0, v1 = k["vasy"], k["etoile"] - 1.25; N = int(round((v1 - v0) / B)); b = (v1 - v0) / N
for i in range(N * 4):
    q = i / (N * 4); t = v0 + i * b / 4
    if i % 4 == 0 or q > .72 or (q > .4 and i % 2 == 0): frappe(t, (.62 if i % 4 == 0 else .3) + .42 * q)
    if i % 8 == 4: tap(t, .6 + .4 * q); ajoute(sec, enclume(), T(t), .12 + .1 * q)
    ajoute(loin, archet(OST[i % 8] + (12 if q > .5 else 0), .16, .5 + .5 * q), T(t), .8)
for j, m in enumerate((RE, FA, SOL, LAb)): accord(v0 + j * (v1 - v0) / 4, (v1 - v0) / 4 * .94, .55 + .13 * j, (m - 12, m, m + 7), .6)
ajoute(loin, nappe((62, 63, 69), v1 - v0, 2300, v1 - v0, .02), T(v0), .55)

# ------------------------------------------------------------------ 7. L'étoile, la chute, la main
e = k["etoile"]; frappe(e, 1.1, 42); tap(e, 1); ajoute(sec, enclume(), T(e), .3); accord(e, 2.3, 1.0, (26, 33, 38, 45)); frappe(k["tour"], .7, 46)
ajoute(loin, bourdon(k["laisser"] - e, 26, 200), T(e), .8); ajoute(loin, nappe((38, 44, 50), k["yeux"] - e + 1.6, 700, .6, 1.6), T(e), .5)
s0 = k["comprenait"] - .3; ajoute(loin, nappe((57, 62, 64), Z - s0 + 1.8, 1500, 1.8, 1.4), T(s0), .62)  # suspendue : aucune basse sous la main tendue
for x, m in ((.9, 74), (1.8, 77), (3.4, 81)): ajoute(loin, note(m, 2.2), T(s0 + x), .15)

# ------------------------------------------------------------------ La salle, les silences, le niveau
g, d = (salle(sec, .30, 1.9, 2600, .5, gr) for gr in (11, 23)); g2, d2 = (salle(filtre(loin, 34, 6500), .42, 2.3, 3400, .5, gr) for gr in (31, 47))
L = min(len(g), len(g2)); x = np.stack([g[:L] + .9 * g2[:L], d[:L] + .9 * d2[:L]], 1); t = np.arange(L) / SR + A
def trou(a, b, fa=.06, fb=.012): return 1 - lisse((t - a + fa) / fa) * (1 - lisse((t - b) / fb))
for a, b in ((k["coup1"] - .15, k["coup1"] - .004), (k["etai"] + .05, r0 - .01), (k["coup2"] - .5, k["coup2"] - .004), (v1, e - .004)): x *= trou(a, b)[:, None]
voix = np.zeros(L)  # 0,40 sous la voix ; 0,75 dans les trous sans voix ; jamais de saut
for m in M["mots"]:
    if m["fin"] > A and m["debut"] < Z: voix[max(0, int((m["debut"] - A - .12) * SR)):int((m["fin"] - A + .22) * SR)] = 1
pt = np.arange(0, L, 441); q = np.hanning(47); voix = np.interp(np.arange(L), pt, np.convolve(np.pad(voix[pt], 23, "edge"), q / q.sum(), "valid"))
def pente(y, pts):  # l'équilibre : un téléphone n'a pas de graves, la peau des tambours et l'attaque des cuivres doivent porter le thème
    m = 1 << int(np.ceil(np.log2(len(y) + 4096))); Y = np.fft.rfft(y, m); f = np.maximum(np.fft.rfftfreq(m, 1 / SR), 1); return np.fft.irfft(Y * np.interp(np.log(f), np.log([a for a, _ in pts]), [b for _, b in pts]), m)[:len(y)]
x = np.stack([pente(x[:, j], [(1, .45), (55, .5), (100, .75), (200, 1.6), (450, 3.2), (1100, 4.6), (4000, 5.2), (9000, 2.5)]) for j in (0, 1)], 1)
x = np.tanh(x / (np.percentile(np.abs(x), 99.7) * 1.15)) * .86; x *= (.75 - .35 * voix)[:, None]
x *= (lisse((t - A) / 1.0) * lisse((Z + 1.6 - t) / 1.6))[:, None]
total = np.zeros((int(M["duree"] * SR) + 1, 2)); i = int(A * SR); m = min(L, len(total) - i); total[i:i + m] = x[:m]
ecrit(R / "musique-bako.wav", total, None); print(f"thème de Bako : {A:.1f} → {Z:.1f} s, {60 / B:.1f} battements par minute, crête {20 * np.log10(np.abs(total).max()):.1f} dBFS")

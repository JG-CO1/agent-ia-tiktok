#!/usr/bin/env python3
"""La musique du film « Niveau 99 », version 2, en dehors des combats : une couleur par émotion (docs/NIVEAU-99-COMBATS.md, « La musique »). Tout est synthétisé ici, aucune œuvre reprise, 0 crédit.
  npx tsx scripts/longue/instants.ts <id> borne entrainement && python3 scripts/longue/musique_film.py <id>   → histoires/sorties/<id>/musique-film.wav
Cool (la ville, la Borne, le boulanger, la voisine) : rythme tranquille, basse ronde, petite mélodie rétro. Triste : piano seul, très peu de notes. Montée (la promesse, l'entraînement) : un tambour de plus
à chaque coup dans le mur, jusqu'au « quatre ». Toute la rue donne une bille : un instrument de plus à chaque bille. Le motif du poing (ré fa la sol) passe partout, presque toujours incomplet :
la quatrième note n'est jouée que quand quelqu'un répond ou donne."""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from orchestre import *

R = Path(__file__).resolve().parents[2] / "histoires/sorties" / sys.argv[1]
M = json.load(open(R / "minutage.json")); kb = json.load(open(R / "instants-borne.json")); TR = M["trous"]
W = sorted(M["mots"], key=lambda m: m["debut"]); FIN = M["duree"]
TOTAL = np.zeros((int(FIN * SR) + 1, 2), np.float32); BILAN = []
def mot(texte, vers):
    """L'instant du mot `texte` le plus proche de `vers` (secondes) : la musique suit la voix si le minutage bouge."""
    C = [m for m in W if m["texte"].lower().strip(" .,!?…:").startswith(texte.lower())]; m = min(C, key=lambda m: abs(m["debut"] - vers))
    if abs(m["debut"] - vers) > 4: raise SystemExit(f"mot « {texte} » introuvable vers {vers} s (le plus proche : {m['debut']:.1f})")
    return m["debut"]

# ---------------------------------------------------------------- Les instruments doux
def boite(m, d=2.2):
    """Une boîte à musique : la bille dorée."""
    def g(): t = temps(d); f = float(hz(m)); return (np.sin(TAU * f * t) * expo(t, .62) + .34 * np.sin(TAU * f * 3.98 * t) * expo(t, .16) + .12 * np.sin(TAU * f * 9.1 * t) * expo(t, .05)) * att(t, .0015) * .6
    return garde(("bo", m, d), g)
def elec(m, d=1.2):
    """Un piano électrique rond, un peu de tremblement."""
    def g(): t = temps(d + .2); f = float(hz(m)); x = np.sin(TAU * f * t + .9 * np.sin(TAU * f * t) * expo(t, .5)) + .16 * np.sin(TAU * f * 7.02 * t) * expo(t, .06) + .3 * np.sin(TAU * f * 2 * t) * expo(t, .4); return x * expo(t, 1.0) * att(t, .003) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / .2)) * (1 + .16 * np.sin(TAU * 4.6 * t)) * .34
    return garde(("el", m, round(d, 3)), g)
def ronde(m, d, de=None):
    """La basse ronde."""
    def g(): t = temps(d + .06); f = hz(m + (0 if de is None else (de - m) * np.exp(-t / .035))); ph = np.cumsum(TAU * f * np.ones(len(t)) / SR); return (np.sin(ph) + .42 * np.sin(2 * ph + .4) * expo(t, .3) + .16 * np.sin(3 * ph) * expo(t, .12)) * att(t, .006) * (.55 + .45 * np.exp(-t / .22)) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / .06)) * .8
    return garde(("ro", m, round(d, 3), de), g)
def retro(m, d):
    """La petite mélodie rétro : une onde carrée adoucie, un vibrato qui vient tard."""
    def g(): t = temps(d + .08); f = hz(m) * (1 + .006 * np.sin(TAU * 5.6 * t) * att(t - .16, .2)); ph = np.cumsum(f / SR); x = np.where((ph % 1) < .32, 1., -1.) + .36; return filtre(x, 160, 2400) * att(t, .005) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / .08)) * (.7 + .3 * np.exp(-t / .12)) * .34
    return garde(("re", m, round(d, 3)), g)
def doucekick(): return garde("dk", lambda: filtre(grosse(), 34, 900) * .9)
def baguette(): return garde("bg", lambda: (partiels(820., .12, ((1, 1, 1), (1.62, .6, .8), (2.7, .3, .5)), .018) + filtre(blanc(int(.12 * SR), 6), 1800, 6000) * expo(temps(.12), .01) * .5) * .55)
def grain(v=1.0): return garde("gr", lambda: filtre(blanc(int(.11 * SR), 12), 5200, 11000) * expo(temps(.11), .026) * att(temps(.11), .006) * .4) * v

class Page:
    """Un passage du film : trois couches (sec, notes, tenues), sa salle, sa place dans le total."""
    def __init__(s, nom, a, z, queue=2.5): s.nom, s.a, s.z = nom, a, z; s.n = int((z - a + queue) * SR); s.sec, s.not_, s.ten = (np.zeros(s.n) for _ in range(3))
    def b(s, x, t, v=1.0): ajoute(s.sec, x, t - s.a, v)
    def p(s, x, t, v=1.0): ajoute(s.not_, x, t - s.a, v)
    def t(s, x, t, v=1.0): ajoute(s.ten, x, t - s.a, v)
    def pno(s, ms, t, v=.6, d=3.6):
        for m in (ms if isinstance(ms, tuple) else (ms,)): s.p(piano(m, d), t, v)
    def pose(s, gain, haut=.7, bas=.4, entre=.02, sort=None, coupe=None, salle_=.3, clair=9000, formes=()):
        """`coupe` = seconde où tout s'arrête net ; `sort` = durée du fondu avant z."""
        L = []
        for g in (11, 23): x = salle(s.sec, .14, 1.3, 3600, .5, g); y = salle(filtre(s.not_, 40, clair), salle_, 2.4, 4200, .5, g + 20); c = salle(s.ten, .4, 2.8, 3600, .5, g + 40); m = min(len(x), len(y), len(c)); L.append(x[:m] + y[:m] + c[:m])
        x = np.stack(L, 1) * gain; t = s.a + np.arange(len(x)) / SR; x = np.tanh(x * 1.1) / 1.1; x *= (haut - (haut - bas) * voix_presente(M, s.a, len(x)))[:, None]; x *= lisse((t - s.a) / max(entre, 1e-3))[:, None]
        if sort: x *= lisse((s.z - t) / sort)[:, None]
        if coupe: x *= (1 - lisse((t - coupe + .006) / .012))[:, None]
        for f in formes: x *= f(t)[:, None]
        i = int(s.a * SR); m = min(len(x), len(TOTAL) - i); TOTAL[i:i + m] += x[:m].astype(np.float32); BILAN.append((s.nom, s.a, coupe or s.z, 20 * np.log10(np.abs(x).max() + 1e-9), 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)))

# ================================================================ 1. L'ouverture : trois secondes du thème du boss, à fond ; un fond sourd ; les quatre morceaux ; coupé net
fin = mot("Et", 18.0) - .06; q4 = mot("Ça", 12.0) - .06 if any(m["texte"].startswith("Ça") and 11 < m["debut"] < 13 for m in W) else 11.96
P = Page("ouverture", 0, fin, .3); B = 60 / 150.5; ACC = [(38, (50, 57, 62, 65)), (34, (50, 58, 62, 65)), (41, (53, 57, 60, 69)), (36, (52, 55, 60, 67))]; OST = (0, 0, 12, 0, 7, 0, 12, 3)
def boss(P, t0, temps_, v=1.0, debut=0, mel=True):
    for i in range(int(temps_ * 4)):
        t, r = t0 + i * B / 4, i % 8
        if r in (0, 3, 6): P.b(grosse(), t, .8 * v)
        if r == 4: P.b(claire(), t, .66 * v)
        P.b(fer(), t, (.3 if r % 2 == 0 else .18) * v)
    for i in range(int(np.ceil(temps_ / 2))):
        t, (f, acc), mm = t0 + 2 * i * B, ACC[(i + debut) % 4], MOTIF[(i + debut) % 4]; d = min(2, temps_ - 2 * i) * B
        for j in range(int(d / B * 4 + .01)): P.p(archet(f + 24 + OST[j % 8], .1), t + j * B / 4, .4 * v)
        P.p(basse(f - 12 if f > 38 else f, d * .96), t, .5 * v); P.p(guitare(f, d * .9), t, .4 * v); P.t(choeur(acc, d * .97, .04, .2), t, .34 * v)
        if mel: P.p(meneur(mm + 12, d * .96), t, .44 * v); P.p(cuivre(mm, d * .92, 1.0), t, .3 * v)
P.p(souffle(.33), 0, .5); P.b(geant(44), .33, .8); P.b(cymbale(2.4), .33, .4); boss(P, .33, 7.5, 1.0); P.b(geant(40), .33 + 7.5 * B, .8)
P.t(nappe((26, 38), q4 - 2.6, 230, 1.0, .1), 2.7, 1.1); P.t(choeur((50, 57), 3.6, 1.4, 1.0, .3), 6.4, .15); P.t(choeur((50, 58), 3.0, 1.4, .2, .3), 8.9, .2)
for i in range(7): P.b(geant(46), 6.7 + i * .74, .2 + .03 * i)
P.p(souffle(.8, 43), q4 - .8, .6); n4 = (mot("Et", 18.0) - .06 - q4); d4 = 4.0; boss(P, q4, 10, 1.08, 0); P.pose(.62, .78, .42, .002, None, q4 + 10 * B)
# le carton « NINO, niveau 0 » a son coup à lui ; rien d'autre : on vient de couper

# ================================================================ 2. La ville : le thème cool
def swing(x): e = x % 1; return np.floor(x) + (e * 1.24 if e <= .5 else .62 + (e - .5) * .76)
MEL = [[(0, 74, .4), (.5, 77, .4), (1, 76, .55), (2.5, 69, .9)], [(2, 72, .4), (2.5, 73, .4), (3, 74, .8)], [(0, 74, .4), (.5, 77, .4), (1, 79, .7), (2, 77, .4), (2.5, 76, .4), (3.5, 72, .5)], [(0, 69, 1.4), (2.5, 67, .4), (3, 69, .5)],
       [(0, 77, .6), (1, 74, .4), (1.5, 70, 1.0), (3.5, 72, .4)], [(0, 72, .6), (1, 69, .5), (2, 64, .9), (3.5, 67, .4)], [(0, 70, .4), (.5, 72, .4), (1, 74, 1.2), (3, 76, .5)], [(0, 73, 1.6), (2.5, 69, .4), (3, 70, .4), (3.5, 73, .4)]]
GRI = [(38, (53, 60, 64, 69)), (38, (53, 59, 64, 69)), (31, (53, 58, 62, 69)), (33, (55, 61, 64, 70)), (34, (53, 57, 62, 65)), (33, (52, 55, 60, 64)), (31, (53, 58, 62, 65)), (33, (55, 61, 64, 67))]
def cool(P, t0, B, mesures, melodie=lambda i: True, tambour=lambda i: True, accords=lambda i: True, basse_=lambda i: True, v=1.0, grille=GRI, chant=MEL, voix_=retro):
    for i in range(mesures):
        T = lambda x: t0 + (4 * i + swing(x)) * B; f, acc = grille[i % len(grille)]; suiv = grille[(i + 1) % len(grille)][0]
        if basse_(i): P.p(ronde(f, B * 1.1), T(0), .8 * v); P.p(ronde(f + 12 if f < 34 else f, B * .3), T(1.5), .4 * v); P.p(ronde(f + 7, B * .8), T(2), .62 * v); P.p(ronde(suiv + (1 if i % 2 else -1), B * .4, f), T(3.5), .5 * v)
        if accords(i):
            for x, d, w in ((1, .35, .6), (2.5, 1.1, .8)) if i % 2 == 0 else ((.5, .4, .55), (1.5, 1.2, .8), (3, .3, .5)): [P.p(elec(m, d * B), T(x) + .006 * j, .42 * w * v) for j, m in enumerate(acc)]
        if tambour(i):
            for x, w in ((0, 1), (1.5, .45), (2, .8)) if i % 2 == 0 else ((0, 1), (2.5, .7), (3.5, .35)): P.b(doucekick(), T(x), .6 * w * v)
            for x in (1, 3): P.b(baguette(), T(x), .3 * v)
            for x in range(8): P.b(grain(), T(x / 2), (.5 if x % 2 else .3) * v)
        if melodie(i): [P.p(voix_(m, d * B), T(x), .5 * v) for x, m, d in chant[i % len(chant)]]
va, vi = mot("Dans", 24.5) - .06, mot("Plus", 67.0) - .06; Bc = (vi - va) / 60; P = Page("ville, Borne, boulanger, voisine (cool)", va, vi + .6, 1.5)
cool(P, va, Bc, 15, lambda i: i >= 1 and i not in (6, 13), lambda i: i >= 1, lambda i: True, lambda i: i >= 0)
# « Des souvenirs… » : la bille dorée tient les autres (le motif, à la boîte à musique)
do = mot("Des", 39.0); [P.p(boite(m + 12), do + 3.6 + .36 * j, .2) for j, m in enumerate(MOTIF[:3])]
P.pose(.66, .62, .38, .5, None, vi + .02)
# « Plus t'es fort, plus t'es vide » : la rue perd ses couleurs, la musique perd ses instruments (elle passe derrière un mur)
P = Page("plus t'es vide", vi, vi + 3.4, 1.0); cool(P, vi, Bc * 1.12, 1, lambda i: False, lambda i: False); P.t(nappe((26, 38, 45), 3.6, 240, .3, 1.2), vi, .8); P.pose(.6, .5, .34, .05, 1.2, None, .5, 700)
ab, mi = mot("Alors", 69.5), mot("Mon", 82.4); P = Page("retiens bien, Zéro, Minus (cool, seul)", ab, 86.2, 1.6); B2 = Bc * 1.02
cool(P, ab, B2, 4, lambda i: i in (2,), lambda i: i in (1, 2), lambda i: True, lambda i: True, .8)
z0 = ab + 16 * B2; [P.p(boite(m), z0 + .5 * j * B2 + (.3 * j if j > 2 else 0), .3) for j, m in enumerate((74, 77, 76, 69))]; [P.p(elec(m, 2.6), mi, .4) for m in (53, 60, 65, 69)]; P.p(ronde(41, 1.9), mi, .55); [P.p(elec(m, 1.6), mi + 2.0, .34) for m in (50, 58, 62, 65)]; P.p(ronde(34, 1.6), mi + 2.0, .5)
P.pose(.6, .56, .38, .1, 1.0)

# ================================================================ 3. Le motif du poing : quatre notes, seules ; puis la bille dorée
tp, ne, bd = mot("T'es", 88.6), mot("Né", 90.3), mot("Un", 92.0); P = Page("le poing, la bille dorée", 86.2, 104.1, 1.2)
P.p(boite(62 + 12), tp, .4); P.p(boite(65 + 12), tp + .55, .4); P.p(boite(69 + 12), ne, .44); P.p(boite(67 + 12, 3.0), ne + .62, .5); P.pno((50, 57), tp, .22); P.pno((55, 59), ne + .62, .24)
ch = [(bd + .3, (41, 53, 57, 60), 62), (bd + 2.4, (38, 50, 57, 62), 65), (bd + 4.9, (34, 50, 53, 58), 69), (bd + 7.6, (36, 48, 55, 60), 67), (bd + 9.6, (41, 53, 57, 60), 72)]
for t, acc, m in ch: P.t(nappe(acc[1:], 3.0, 800, .9, 1.0), t, .3); P.pno(acc[:2], t, .3, 4.0); P.p(boite(m + 12, 2.8), t + .1, .36)
P.pose(.72, .6, .4, .05, 1.4)
# les pâtes, toc toc toc : rien. Puis Cendre entre : deux notes graves
c0 = mot("Un", 119.2); P = Page("il entre", c0, 131.2, .2); P.t(nappe((26, 38), 131.2 - c0, 210, 1.2, .1), c0, 1.0); P.t(cuivre(26, 1.6, .4), c0 + .9, .3); P.t(cuivre(29, 2.0, .4), c0 + 3.1, .3); P.t(choeur((50, 57), 3.2, 1.6, 1.2, .3), c0 + 5.0, .16); P.t(choeur((50, 58), 2.6, 1.4, .05, .3), c0 + 9.2, .2)
for i in range(9): P.b(geant(46), c0 + 1.0 + 1.24 * i, .2 + .02 * i)
P.pose(.62, .6, .36, .4, None, 131.18)

# ================================================================ 4. Il pleure : piano seul, très peu de notes
et = mot("Et", 185.0); P = Page("il pleure (triste)", et - .2, TR["promesse"][0], .6)
for texte, vers, ms, v in (("Et", 185, (38, 57), .5), ("vu", 187.3, (65,), .5), ("main", 188.6, (69,), .46), ("Rien", 191.5, (50,), .36), ("Sa", 194.0, (43, 62), .42), ("tremblait", 194.4, (67,), .4), ("pleurait", 195.7, (34, 58, 65), .5), ("quoi", 197.5, (64,), .34), ("joue", 199.7, (43, 62), .4), ("c'était", 201.1, (45, 61, 64), .4), ("parti", 202.2, (38, 62), .46), ("tué", 203.8, (62,), .46), ("frère", 204.3, (65,), .48), ("quatre", 204.7, (69,), .5), ("pas", 206.8, (33, 45), .3)): P.pno(ms, mot(texte, vers), v, 4.4)
P.t(nappe((50, 57), 9, 520, 3, 3), 194.0, .16); P.pose(.74, .6, .42, .02, .9)

# ================================================================ 5. La promesse : ça commence à monter
a, z = TR["promesse"]; tr, ren = mot("trouver", 210.7), mot("rendre", 215.7); P = Page("la promesse (montée)", a, z + .9, 1.4)
P.t(nappe((26, 38, 45), ren - a, 420, ren - a, .05), a, 1.3); [P.b(geant(46), t, v) for t, v in ((mot("promesse", 209), .3), (tr, .42), (mot("monter", 211.8), .5), (mot("niveau", 212.4), .34), (mot("niveau", 213.0), .42), (mot("quatre", 214.1), .6))]
for i in range(12): P.p(archet((50, 50, 53, 50)[i % 4], .16), mot("monter", 211.8) + (ren - mot("monter", 211.8)) * i / 12, .12 + .03 * i)
P.b(geant(42), ren, 1.0); P.b(cymbale(2.4), ren, .4); [P.p(cuivre(m, .9, .9), ren, .28) for m in (26, 38, 45, 50)]; P.pose(.62, .72, .4, .5, .8)
# « Lui, c'est Cendre » : ses deux notes ; 20, 40, 60 ; « Non. » : rien
c1 = TR["cendre"][0]; P = Page("lui, c'est Cendre", c1, 236.0, 1.5); P.t(nappe((26, 38), 5.0, 230, .6, .8), c1, 1.0); P.t(cuivre(26, 1.3, .6), mot("Cendre", 226.6), .42); P.t(cuivre(29, 1.7, .7), mot("brille", 229.2), .44); P.t(choeur((50, 57), 2.6, .9, .7, .3), 227.4, .2)
for (t, v, f) in ((mot("20", 233.3), .5, 54), (mot("40", 234.1), .68, 48), (mot("60", 234.9), .9, 42)): P.b(geant(f), t, v); P.p(cuivre({54: 38, 48: 34, 42: 26}[f], .6, .8), t, .26 + .1 * v)
P.pose(.62, .62, .4, .2, .5)

# ================================================================ 6. Le premier souvenir : d'où vient le motif ; il est coupé
pl, non = mot("Un", 252.3), mot("Non", 261.5) - .07; P = Page("un jour de pluie", 247.3, non, .2); P.t(nappe((41, 53, 57), pl - 247.3 + 2, 700, 1.5, 1.2), 247.3, .26)
for t, ms in ((pl, (41, 60)), (mot("devant", 254.1), (45, 57)), (mot("Quelqu'un", 255.2), (46, 62)), (mot("trempé", 256.5), (48, 64))): P.pno(ms, t, .36)
for t, m in ((mot("tend", 257.6), 74), (mot("poing", 258.0), 77), (mot("m'appelle", 258.9), 81), (mot("fois", 260.8), 79)): P.p(boite(m, 3.0), t, .46); P.pno(m - 12, t, .34)
P.t(nappe((41, 53, 57, 60), 3.6, 1100, .8, .1), mot("poing", 258.0), .34); P.pose(.74, .6, .42, .3, None, non)
cr = mot("craqué", 267.9); P = Page("le mur craque", cr - 1.9, 271.8, 1.2); P.p(souffle(1.8, 43), cr - 1.85, .5); P.b(geant(42), cr, 1.0); P.b(cymbale(2.6), cr, .4); P.p(guitare(38, 1.9), cr, .5); [P.p(cuivre(m, 1.7, .9), cr, .22) for m in (38, 45, 50, 53)]; P.t(choeur((57, 62, 65), 1.7, .1, .5), cr, .3); P.t(nappe((26, 37, 38), 2.6, 260, .5, .8), cr + 1.9, .9); P.pose(.62, .7, .4, .02, .7)
t1, t2 = mot("T'es", 276.7), mot("T'es", 278.3); P = Page("la photo : la phrase ne vient plus", 272.2, 282.2, .6); P.t(nappe((38, 50), 7.0, 460, 2, 2.6), 272.4, .3); [P.p(boite(m, 2.6), t, .42) for t, m in ((t1, 74), (t1 + .4, 77), (t2, 74), (t2 + .4, 77), (t2 + 1.05, 81))]; P.pno((38,), t1, .28); P.pno((45, 58), mot("m'appelait", 280.4), .26); P.pose(.7, .6, .42, .3, 1.0)

# ================================================================ 7. Il donne : le thème cool perd un instrument à chaque souvenir ; puis l'entraînement : un tambour de plus à chaque coup
n0 = mot("Pour", 282.8) - .06; velo, mere, mam = mot("premier", 289.0), mot("L'odeur", 290.0), mot("voix", 291.9); P = Page("il donne (le thème s'en va)", n0, 297.0, .8); Bn = Bc * 1.02
cool(P, n0, Bn, 5, lambda i: i < 2, lambda i: i < 3, lambda i: i < 3, lambda i: i < 5, .84); P.pose(.62, .56, .38, .05, 2.2, None, .3, 2600)
C = [c for c, _ in kb["coups"]]; de, qu = kb["debut"], kb["quatre"]; P = Page("l'entraînement (montée)", de - .1, qu + .3, .3)
P.t(nappe((26, 38, 45), qu - de, 900, qu - de, .06), de, 1.0)
for i, t in enumerate(C[:-1]): q = i / (len(C) - 1); P.b(geant(52 - 8 * q), t, .4 + .6 * q); P.b(cymbale(1.8), t, .12 + .3 * q); [P.p(cuivre(m, .3, .7 + .3 * q), t, .1 + .2 * q) for m in (26, 38)]
bords = C[:-1] + [qu - .16]
for i in range(len(bords) - 1):
    x, y, q = bords[i], bords[i + 1], i / (len(bords) - 2); n = max(2, int(round((y - x) / (.2 - .075 * q))))
    for j in range(1, n):
        t = x + (y - x) * j / n
        if i >= 2: P.b(peau(120 + 40 * q), t, (.16 + .4 * q) * (1.25 if j % 2 == 0 else .8))
        if i >= 4: P.b(fer(), t, .16 + .2 * q)
        if i >= 5: P.p(archet((50, 53, 57, 53)[j % 4] + (12 if q > .7 else 0), .12), t, .22 + .34 * q)
        if i >= 7 and j % 2 == 0: P.b(grosse(), t, .4 + .4 * q)
for texte, vers, m in (("Une", 306.1, 62), ("Deux", 307.1, 65), ("Trois", 307.8, 69)): t = mot(texte, vers); d = (qu - .1 - t); P.p(meneur(m + 12, min(d, .86)), t, .46); P.p(cuivre(m, min(d, .86), 1.0), t, .32); P.t(choeur((m, m - 12, m - 5), min(d, .9), .05, .06), t, .34)
P.p(souffle(.55, 45), qu - .62, .7); P.pose(.6, .78, .42, .05, None, qu - .06)
ca = kb["carton"]; P = Page("le mur est par terre ; NINO, niveau 9", qu - .01, 318.0, 1.6); P.b(geant(40), qu, 1.1); P.b(cymbale(4.0), qu, .7); [P.p(cuivre(m, 1.5, 1.0), qu, .3) for m in (31, 43, 50, 55, 62, 67)]; P.p(guitare(31, 1.4), qu, .5); P.p(meneur(79, 1.4), qu, .4); P.t(choeur((55, 62, 67), 1.5, .03, .8), qu, .4)
P.b(geant(42), ca, .9); P.b(cymbale(2.4), ca, .5); [P.p(cuivre(m, .85, .9), ca, .28) for m in (26, 38, 45, 50)]; P.t(nappe((26, 38), 5.2, 230, .3, 1.6), ca, 1.0); P.pose(.6, .74, .4, .002, 1.0)

# ================================================================ 8. Bako a peur ; une femme a pleuré : très peu de notes. Puis il donne encore, plus sec
as_ = mot("Il", 395.2); P = Page("Bako tremble (triste)", as_, 413.8, .8)
for t, ms, v in ((mot("assis", 395.6), (38, 57), .42), (mot("mains", 397.3), (65,), .42), (mot("tremblaient", 398.1), (64,), .36), (mot("années", 400.4), (34, 58), .36), (mot("peur", 401.5), (62,), .44), (mot("99", 403.8), (26, 38), .5), (mot("comme", 405.9), (29, 41), .46), (mot("venger", 408.3), (45, 61), .4), (mot("frère", 411.8), (38, 50), .46)): P.pno(ms, t, v, 4.4)
p_ = mot("petit", 407.0); [P.p(boite(m), t, .36) for t, m in ((p_, 74), (p_ + .5, 77), (mot("frère", 411.8) + .1, 81))]; P.pose(.72, .6, .42, .05, 1.2)
fe = mot("Ce", 414.3); P = Page("sa mère (triste)", fe, 419.8, .5); [P.pno(ms, t, v, 4.4) for t, ms, v in ((mot("femme", 415.5), (34, 53, 62), .44), (mot("pleuré", 415.8) + .3, (65,), .4), (mot("paraît", 418.0), (33, 57), .36), (mot("mère", 418.5), (61,), .44))]; P.pose(.74, .6, .42, .02, .8)
en = mot("J'suis", 419.9); P = Page("il donne encore", en, 428.3, .8); P.t(nappe((26, 38), 8.2, 300, 3, .4), en, .9)
for i, (t, v) in enumerate(((mot("Plus", 425.0), .5), (mot("Plus", 426.0), .7), (mot("Plus", 427.0), .9))): P.b(geant(50 - 3 * i), t, v); P.p(cuivre(26, .7, .7), t, .2 + .08 * i); [P.p(archet(50 + (0, 0, 3, 0)[j] , .16), t + .5 + .12 * j, .2 + .08 * i) for j in range(4)]
P.pose(.6, .62, .4, .3, .5)
# la 60 et le téléphone : trois notes ; « Il s'appelle comment ? » : rien ; la photo
P = Page("elle n'a pas reconnu la voix", 500.8, 509.4, .4); [P.pno(ms, t, v, 4.0) for t, ms, v in ((mot("reconnu", 504.2), (45, 61), .4), (mot("genoux", 506.0), (38, 62), .46), (mot("Pas", 508.1), (65,), .44))]; P.pose(.74, .6, .42, .02, 1.0)
P = Page("deux personnes ; trois billes", 520.1, 532.6, .6); [P.pno(ms, t, v, 4.4) for t, ms, v in ((mot("moi", 522.6), (74,), .4), (mot("grand", 524.0), (38, 50), .46), (mot("97", 526.0), (26, 38), .4))]; tb = mot("trois", 527.9); [P.p(boite(m), tb + .3 * i, .4) for i, m in enumerate((74, 77, 81))]; P.t(nappe((26, 38), 4.2, 240, 1.4, 1.4), 528.4, .8); P.pose(.72, .6, .4, .02, 1.0)

# ================================================================ 9. « C'était moi. » : triste, le motif au piano ; il frappe ou pas ; la quatrième note, c'est « donnée »
mm = mot("moi", 616.8); P = Page("la bille dorée : c'était moi", 595.8, 620.3, .8)
for t, ms, v in ((mot("bille", 598.3), (41, 60), .4), (mot("respirait", 600.6), (57,), .36), (mot("phrase", 603.7), (38, 57), .4), (mot("soirs", 604.8), (62,), .36), (mot("peur", 609.3), (45, 61), .36), (mot("truc", 610.0), (64,), .34)): P.pno(ms, t, v, 4.4)
ja = mot("jaune", 606.9); P.p(boite(74), ja, .4); P.p(boite(77), ja + .5, .4)
for t, m, acc in ((mot("moi", 611.8), 62, (34, 50)), (mot("dernier", 613.0), 65, (41,)), (mot("frère", 613.9), 69, (38,)), (mm, 67, (36, 52, 60))): P.pno(m, t, .58, 5.0); P.pno(acc, t, .4, 5.0); P.p(boite(m + 12, 3), t, .22)
P.t(nappe((53, 57, 60), 7.6, 900, 2.0, 2.4), 611.8, .34); P.pose(.78, .62, .42, .1, 1.6)
fr = mot("J'avais", 620.5); ca_ = mot("casse", 626.2); P = Page("si je frappe", fr, 645.2, .5); P.t(nappe((26, 38), ca_ - fr, 260, 2.0, .05), fr, 1.0); [P.b(geant(46), fr + .8 + 1.24 * i, .24 + .05 * i) for i in range(4)]; P.pno((26, 38), ca_, .4, 4.0)
for t, ms, v in ((mot("nulle", 628.2), (65,), .3), (mot("L'écharpe", 632.5), (38, 57), .4), (mot("qui", 633.9), (64,), .34), (mot("plus", 635.9), (61,), .34), (mot("frère", 638.9), (34, 58, 65), .46), (mot("prénom", 640.9), (69,), .46), (mot("monstre", 642.7), (43, 62), .42), (mot("moi", 643.9), (65,), .46), (mot("ans", 644.9), (45, 61, 69), .4)): P.pno(ms, t, v, 4.4)
P.pose(.74, .62, .42, .1, .4)
r0, r1 = TR["donnee"]; dn = mot("donnée", 648.5); P = Page("la quatrième seconde, donnée", r0 - .2, 650.3, 2.0); P.t(choeur((50, 57, 62), 2.6, .9, .4, .3), r0 - .1, .22); P.t(nappe((38, 50), 2.7, 700, .8, .4), r0 - .1, .5); P.pno((48, 55, 67), dn, .56, 5.0); P.p(boite(79, 3.0), dn, .4); P.t(nappe((48, 55, 64), 3.0, 1000, .5, 1.6), dn, .3); P.pose(.74, .66, .42, .1)

# ================================================================ 10. Il donne ; toute la rue donne : un instrument de plus à chaque bille
do_, der, zer = mot("Alors", 650.3), mot("Derrière", 661.9), mot("À", 680.6); P = Page("toute la rue donne (triste, puis lumineux)", do_, zer, .7)
for t, acc, m in ((do_ + .8, (41, 53, 57), 60), (mot("donné", 652.4), (46, 53, 58), 62), (mot("98", 654.9), (48, 55, 60), 64), (mot("98", 657.6), (48, 55, 60), 64), (mot("pareils", 660.4), (41, 57, 60), 65)): P.pno(acc, t, .36, 4.4); P.pno(m + 12, t + .02, .4, 4.4)
P.t(nappe((53, 57, 60), 11.0, 800, 3.0, 1.6), do_ + .8, .3)
E_ = [mot(*x) for x in (("ouverte", 663.3), ("Bako", 664.2), ("40", 665.2), ("La", 666.2), ("boulanger", 668.4), ("voisine", 669.4), ("rue", 670.8), ("90", 673.7), ("60", 674.9), ("30", 676.0), ("10", 676.8))]; g0 = E_[0]; Bl = (zer - g0) / 24
FA = [(41, (53, 57, 60, 65)), (36, (52, 55, 60, 67)), (38, (53, 57, 62, 69)), (34, (53, 58, 62, 70)), (41, (57, 60, 65, 72)), (36, (55, 60, 64, 72))]; CH = [(0, 72), (1, 74), (2, 77), (4, 76), (5, 74), (6, 72), (8, 74), (9, 77), (10, 81), (12, 79), (13, 77), (14, 74), (16, 77), (17, 81), (18, 84), (20, 82), (21, 79), (22, 81), (23, 84)]
for i in range(48):
    t = g0 + i * Bl / 2; k = sum(t >= e - .05 for e in E_); f, acc = FA[(i // 8) % 6]; w = .5 + .05 * k
    if i % 2 == 0: P.pno(acc[(i // 2) % 4], t, .22 * w, 2.4)
    if k >= 2 and i % 8 == 0: P.p(ronde(f, Bl * 3.6), t, .5 * w)
    if k >= 3 and i % 8 == 0: [P.t(cuivre(m - (12 if m > 60 else 0), Bl * 3.7, .3, .5), t, .12 * w) for m in acc[:3]]
    if k >= 4 and i % 8 == 0: P.t(choeur(acc, Bl * 3.8, .5, .6, .5), t, .3 * w)
    if k >= 5: P.p(archet(acc[i % 4], .14), t, .24 * w)
    if k >= 6 and i % 4 == 0: P.p(boite(acc[(i // 4) % 4] + 12), t, .26 * w)
    if k >= 7 and i % 4 == 0: P.b(doucekick(), t, .6 * w)
    if k >= 8: P.b(grain(), t, .5 * w)
    if k >= 9 and i % 8 == 4: P.b(baguette(), t, .3 * w)
    if k >= 10 and i % 2 == 0: P.b(peau(100), t, .16 * w)
for x, m in CH:
    t = g0 + x * Bl; k = sum(t >= e - .05 for e in E_)
    if k >= 5: P.p(elec(m, Bl * 1.3), t, .5)
    if k >= 8: P.t(cuivre(m - 12, Bl * 1.05, .5), t, .2); P.p(boite(m + 12), t, .2)
P.pose(.6, .7, .4, .3, None, zer + .1, .3)
# à zéro : le piano seul ; « Lou. » : presque rien, et une lumière
lo = mot("Lou", 688.3); P = Page("Lou", zer - .1, 694.9, 1.4)
for t, ms, v in ((zer, (41,), .4), (mot("fatigué", 682.4), (57, 60), .36), (mot("d'enfant", 683.7), (38, 62), .38), (mot("lui", 685.4), (65,), .36), (lo + .7, (41, 57, 60), .46), (mot("pleuré", 691.0), (34, 58, 62), .42), (mot("savait", 693.0), (36, 55, 64), .4), (mot("pourquoi", 693.4) + .4, (41, 57, 65), .44)): P.pno(ms, t, v, 4.8)
P.p(boite(72, 3), lo + .7, .32); P.p(boite(77, 3), lo + 1.3, .34); P.t(nappe((53, 57, 60, 65), 6.4, 900, 1.4, 2.4), lo + .7, .36); P.pose(.76, .62, .42, .05, 1.0)

# ================================================================ 11. Le petit lit : la boîte à musique ; le motif s'arrête avant la quatrième note ; silence
re, tp2 = mot("Il", 695.1), mot("T'es", 709.9); P = Page("le petit lit", re, 712.4, .3); Bb = (tp2 - .7 - (re + 1.8)) / 24; ARP = [(65, 69, 72, 77), (62, 65, 70, 77), (60, 65, 69, 76), (60, 64, 67, 74), (65, 69, 72, 77), (62, 65, 70, 74)]
for i in range(24): P.p(boite(ARP[i // 4][(0, 2, 1, 3)[i % 4]] + (0 if i % 2 else 12), 2.6), re + 1.8 + i * Bb * (1 + .0 * i), .28 if i < 20 else .24 - .03 * (i - 20))
P.t(nappe((41, 53, 57, 60), tp2 - re - 1.4, 620, 2.0, 1.6), re + 1.2, .3); [P.p(boite(m, 3.0), t, .46) for t, m in ((tp2, 74), (mot("prêt", 710.1), 77), (mot("Minus", 710.6), 81))]; P.pose(.74, .6, .42, .3, .3)
mo = mot("Mon", 712.7); npr = mot("prêt", 721.3); P = Page("il reviendra pas", mo - .1, npr + .6, .2)
for t, acc, m in ((mo, (41, 53, 60), 69), (mot("fort", 714.1), (36, 52, 60), 67), (mot("donné", 715.1), (38, 53, 57), 65), (mot("fort", 716.3), (34, 53, 58), 65), (mot("gardé", 717.3), (41, 57, 60), 72), (mot("reviendra", 719.3), (43, 58, 62), 70), (mot("beau", 720.7), (45, 57, 61), 69), (npr, (45, 57, 64), 67)): P.pno(acc, t, .38, 4.4); P.pno(m, t + .02, .5, 4.4); P.t(nappe(acc[1:] + (m,), 2.6, 1000, .7, .9), t, .26)
P.pose(.76, .64, .42, .1, None, npr + .5)
P = Page("j'étais pas prêt", 722.6, 724.6, .6); P.pno((38,), mot("prêt", 723.2), .42, 3.0); P.pose(.7, .6, .42, .02, .5)
# depuis : le thème cool revient, en majeur ; puis le poing tendu dans le vide : trois notes ; la quatrième est à vous
dp, em = mot("Depuis", 724.7) - .06, mot("Et", 732.7); P = Page("depuis (cool, en majeur)", dp, em, .8); GM = [(41, (57, 60, 64, 67)), (38, (53, 57, 60, 64)), (34, (53, 57, 62, 65))]; MM = [[(0, 72, .5), (.5, 74, .4), (1, 77, .8), (2.5, 76, .4), (3, 74, .6)], [(0, 72, .5), (1, 69, .5), (2, 72, .9)], [(0, 74, .4), (.5, 77, .4), (1, 79, .6), (2, 81, 1.2)]]
cool(P, dp, (em - dp) / 12, 3, lambda i: True, lambda i: True, v=.9, grille=GM, chant=MM); P.pose(.62, .58, .38, .2, .7)
P = Page("le poing dans le vide", em, 737.6, .4); [P.p(boite(m, 3.4), t, .46) for t, m in ((mot("j'tends", 734.1), 74), (mot("poing", 734.6), 77), (mot("vide", 735.1), 81))]; P.pno((50, 57), mot("j'tends", 734.1), .26, 4.0); P.pose(.72, .6, .42, .02, 1.2)
# la Borne affiche « 100 » ; noir ; les deux premières notes du boss
nu = kb["nuit"]; noir = nu["fin"] - 1.5; al = nu["allume"]; P = Page("100", al - .4, nu["fin"], .1); P.t(nappe((26, 38), nu["fin"] - al, 230, 2.0, .5), al - .3, .8)
d2 = nu["fin"] - noir; [(P.b(geant(f), t, v), P.b(cymbale(2.4), t, .5), P.p(guitare(m, .6), t, .5), [P.p(cuivre(x, .62, 1.0), t, .34) for x in (m - 12, m, m + 12, m + 24)], P.p(meneur(m + 24, .62), t, .4), P.t(choeur((m + 12, m + 24), .6, .03, .3), t, .4)) for t, m, f, v in ((noir + .1, 38, 46, .95), (noir + .1 + .5 * d2 - .06, 41, 40, 1.1))]
P.pose(.62, .78, .42, .4, .2)

for nom, a, z, c, r in BILAN: print(f"{a:6.1f} → {z:6.1f}  crête {c:6.1f} dBFS, moyenne {r:6.1f} | {nom}")
cr = float(np.abs(TOTAL).max()); ecrit(R / "musique-film.wav", TOTAL if cr <= .8 else TOTAL * (.8 / cr), None); print(f"musique-film.wav : crête {20 * np.log10(min(cr, .8)):.1f} dBFS")

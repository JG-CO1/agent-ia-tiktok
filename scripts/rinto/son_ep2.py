#!/usr/bin/env python3
"""Rinto, épisode 2 : la bande-son du film entier. Un piano calme composé ici, le silence quand tout s'éteint, aucun extrait extérieur.
  python3 scripts/rinto/son_ep2.py <dossier>   → <dossier>/{bruitages,mixe}.m4a (bruitages = voix et bruits, sans musique). Aucune crête au-dessus de -3 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
RAC = Path(__file__).resolve().parents[2]; sys.path.insert(0, str(RAC / "scripts/longue"))
from synthe import SR, ajoute, balaye, ecrit, osc, partiels, salle, temps
import sons_combat as C
from orchestre import nappe, piano
from sons_prenom import coeur, etincelle, goutte, grince, limite, mousse, papier, pas, pluie, sonie, tissu, tinte
VO = RAC / "histoires/voix/rinto-ep2"; J = json.load(open(VO / "minutage.json")); LG = {l["ligne"]: l for l in J["lignes"]}; DOS = Path(sys.argv[1]); DOS.mkdir(parents=True, exist_ok=True)
dq = lambda l, j=0: LG[l]["mots"][j][1]; ou = lambda l: LG[l]["a"]
# les mêmes rendez-vous que video/rinto/ep2.ts
CHOC = dq("h2", 7) + .42 + .60; RENV = 56.18; CLAC = ou("*clac") + .1; BIP = ou("*bip"); GLACE = ou("*tombe"); ZERO = dq("n6", 5) + .45; BLEU = 62.5; NOIR = ou("*clac") + .45; PORTE = ou("*toc") + 1.34; FIN = dq("n7", 7) + .95
D = J["duree"]; N = int(round(D * SR)); T = np.arange(N) / SR; S, P = np.zeros((N, 2)), np.zeros((N, 2))
def pose(x, t, g=1.0, pan=0.0, dans=S):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(dans[:, c], x, max(t, 0), g * v * 1.414)
lisse = lambda a, b: np.clip((T - a) / (b - a), 0, 1)
def foule(a, z, g, n=8, seed=0, grain=(420, 900, 2300), pan=.7):
    r = np.random.default_rng(7000 + seed)
    for k in range(int((z - a) * n)): h = r.uniform(.82, 1.3); pose(C.souffle(int(7100 + 19 * seed + k), r.uniform(.12, .34), tuple(h * x for x in grain)), r.uniform(a, z - .2), g * r.uniform(.4, 1), r.uniform(-pan, pan))
def fuit(t, d, g, f0=380, f1=1700, pan=0.0): pose(balaye(d, 700 + int(t * 100), lambda x: f0 + f1 * np.sin(np.pi * x / d), .65) * np.sin(np.pi * temps(d) / d) ** 1.4, t, g, pan)
def rame(t, d, g, pan=0.0):
    pose(balaye(d, int(t * 10), lambda x: 170 + 60 * np.sin(np.pi * x / d), .9) * np.sin(np.pi * temps(d) / d) ** 1.2, t, g, pan)
    for k in range(int(d / .62)):
        for q in (0, .13): pose(mousse(.07, 800 + k), t + .3 + .62 * k + q, g * .5 * np.sin(np.pi * min(1, (.3 + .62 * k) / d)), pan)
def claquement(): b = np.zeros(int(.5 * SR)); ajoute(b, C.claque(801, .05, 1500, 7500, .006), 0, 1.2); ajoute(b, partiels(1180, .3, [(1, 1, 1), (1.7, .4, .6)], .02), 0, .5); return b
def declic(k): b = np.zeros(int(.6 * SR)); ajoute(b, C.claque(820 + k, .05, 500, 3200, .010), 0, .9); ajoute(b, C.basse(.4, 90, 45, .03, .10), 0, .7); return b

# ———— l'accroche : on traverse le zéro, on plonge dans la ville
pose(partiels(196, 1.6, [(1, 1, 1), (2.01, .5, .7), (3.02, .25, .5)], .6), 0, .5); fuit(.30, .8, 1.1, 300, 2600); pose(C.basse(1.2, 110, 36, .05, .4, 2.2), .62, .8)
pose(balaye(4.4, 11, lambda x: 340 + 900 * np.exp(-((x - 2.2) / 1.2) ** 2), .7) * np.sin(np.pi * temps(4.4) / 4.4) ** .7, .8, .75); rame(1.6, 2.6, .35, .5); foule(3.2, 10.1, .12, 8, 1)
# ———— le marché : les pas, la glace, l'homme en colère arrêté d'un doigt
fuit(5.4, .6, .45)
for k in range(17): pose(pas(30 + 2 * k), 5.6 + .50 * k, .34, -.15 * (-1) ** k)
for k in range(5): pose(tinte(1760 * (1, 1.125, 1.33)[k % 3], .8, .5), 6.0 + 1.5 * k, .09, .6 * (-1) ** k)
foule(10.1, 15.5, .12, 8, 2); fuit(13.80, .36, .9, 600, 2200, .3); pose(C.claque(41, .07, 500, 4200, .014), 14.16, .8); pose(C.basse(.5, 120, 50, .03, .14), 14.16, .7)
pose(C.claque(42, .05, 1400, 8000, .008), 14.95, 1.0); pose(C.coup_geant(43), 14.95, .5); fuit(14.97, .6, .9, 420, 1800, .5)
# ———— le quai : la rame arrive, freine, s'ouvre ; la foule se tait
rame(15.1, 2.2, 1.0, .3); pose(grince(1.0), 15.75, .16, .2); ouvre = dq("n3") + 1.1
pose(balaye(.9, 51, lambda x: 2600 * np.exp(-x / .3) + 400, .7) * np.exp(-temps(.9) / .35), ouvre, .45); pose(C.basse(1.8, 62, 36, .2, .8, 1.8), ouvre + .3, .9)
for k in range(5): pose(C.pas_geant(60 + 2 * k), ouvre + .75 + .62 * k, .30, .2 - .08 * k)
foule(dq("n3", 9), dq("p1") - .3, .12, 9, 3, (560, 1150, 2400)); pose(coeur(), 20.9, .5); pose(coeur(), 22.0, .5); pose(coeur(), 23.1, .55)
# ———— la rue vide
fuit(23.85, .7, .4); [pose(C.pas_geant(80 + 2 * k), 24.25 + .58 * k, .26, -.2 + .1 * k) for k in range(4)]
for k, t in enumerate((24.55, 25.25, 25.85)): pose(declic(k), t, .35, .5 - .4 * k)
# ———— le dîner : la poêle, la fourchette, le rire, puis trois coups à la porte
pose(balaye(2.9, 61, lambda x: 3600, .5) * (.5 + .5 * np.random.default_rng(3).random(int(round(2.9 * SR)))) * np.linspace(1, .2, int(round(2.9 * SR))), 26.6, .09, .1); pose(C.claque(62, .08, 1200, 5200, .02), 26.75, .35)
for t in (29.3, 31.45, 32.9, 34.2, 35.0): pose(tinte(2349 + 130 * (t > 32), .4, .5), t, .14, .2)
pose(tissu(63, .3, 900), 31.35, .5); pose(mousse(.14, 64), 32.02, .5, -.2)
for k in range(14): pose(mousse(.03, 300 + k), 26.9 + k * .95, .16, -.5)
for k in range(3): pose(C.claque(90 + k, .09, 220, 1700, .022), ou("*toc") + .36 * k, 1.5, .3); pose(C.basse(.35, 130, 62, .02, .08), ou("*toc") + .36 * k, 1.1, .3)
# ———— la porte : elle s'ouvre, les ampoules lâchent une par une
pose(grince(.8), PORTE + .22, .22, .2); pose(C.basse(2.4, 58, 34, .3, 1.1, 1.8), PORTE + .5, .9)
for k, t in enumerate((47.5, 48.5, 49.5)): pose(etincelle(95 + k, .14), t - .14, .30, .2); pose(declic(10 + k), t, .75, .2); pose(C.basse(1.0, 80, 34, .05, .4, 2), t, .45)
pose(tissu(101, .3, 900), 44.6, .5, -.2); pose(C.pas_geant(102), CHOC - .55, .9, -.2); fuit(CHOC - .5, .5, 1.2, 500, 2600)
for x, g in ((C.coup_geant(103), 1.0), (C.onde(1.1), .7), (C.basse(1.6, 120, 30, .05, .5, 2.6), 1.1), (C.casse(1.5, 104, 16, 62), .5)): pose(x, CHOC, g)
for k in range(9): pose(C.pierre(k), CHOC + .55 + .11 * k, .18, .5 * (-1) ** k)
pose(coeur(), 53.0, .6); pose(coeur(), 54.0, .6)
pose(C.claque(111, .05, 1400, 8000, .008), RENV, .9); pose(C.onde(.9), RENV, .8); pose(C.coup_geant(112), RENV, .7); fuit(RENV + .02, .7, 1.1, 420, 1900); pose(C.pas_geant(113), RENV + .62, .8, .3); pose(tissu(114, .5, 800), RENV + .65, .6, .3)
pose(claquement(), CLAC, 1.5); pose(C.basse(1.8, 90, 30, .05, .6, 2), CLAC + .05, .9); pose(declic(20), CLAC + .03, .8)
# ———— le noir : le prénom crié derrière le bip, puis plus rien ; la glace tombe
pose(osc(.5, lambda t: 1000.0) * np.clip(temps(.5) / .004, 0, 1) * np.clip((.5 - temps(.5)) / .004, 0, 1), BIP, .17); pose(C.basse(2.2, 70, 28, .1, .8, 2), LG["l6"]["b"] + .05, .8)
pose(mousse(.22, 121), GLACE, 1.0, -.1); pose(C.claque(122, .06, 400, 2600, .014), GLACE, .7, -.1)
# ———— la lumière bleue : la pendule, les gouttes, le un devient zéro
for k in range(11): pose(mousse(.03, 330 + k), BLEU + .4 + k, .24, -.5)
for t in (63.1, 64.6, 66.2, 69.0, 71.9): pose(goutte(520 + 60 * (int(t) % 3), .16), t, .30, -.1)
for k, t in enumerate((ZERO - .32, ZERO - .20, ZERO)): pose(etincelle(131 + k, .16), t, .40)
pose(partiels(147, 2.0, [(1, 1, 1), (2.01, .5, .7), (3.02, .25, .5)], .7), ZERO, .6); pose(C.basse(1.6, 110, 32, .1, .6, 2), ZERO, .8); pose(tissu(135, .3, 800), LG["r5"]["a"] - .3, .35)
pose(C.basse(2.0, 72, 28, .1, .8, 2), FIN, .7)

# ———— le piano : le même air que dans l'épisode 1, à 75 à la minute
B = .8; note = lambda m, t, v=1.0, pan=0.0: pose(piano(m, 2.8, v), t, 1.0, pan, P)
def accord(ms, t, d, v=.5, clair=900): pose(nappe(ms, d, clair, .5, .9), t, v, 0, P)
def air(t, basses, v=1.0, motif=(76, 79, 84, 83, 79, 76, 74, 72)):
    for k, (b, ms) in enumerate(basses): note(b, t + k * 2 * B, .8 * v, -.2); [note(m, t + k * 2 * B + (q + 1) * B / 2, .42 * v, .2) for q, m in enumerate(ms)]
    for k, m in enumerate(motif): note(m, t + k * B, .9 * v, .1)
am, fa, do, sol = (45, (64, 60, 64)), (41, (60, 57, 60)), (48, (64, 67, 64)), (43, (62, 59, 62))
accord((45, 52, 60, 64), .1, 5.0, .6, 1000); [note(m, t, v) for m, t, v in ((33, .1, .9), (69, .7, .7), (72, 1.5, .7), (76, 2.3, .8), (71, 3.4, .7), (69, 4.3, .8))]
t = 5.5; accord((60, 64, 67), t, 3.6, .5, 1300); accord((53, 57, 60), t + 3.2, 3.6, .5, 1200); accord((57, 60, 64), t + 6.4, 2.5, .5, 1000); air(t, (do, sol, fa, do, am), .85, (84, 83, 79, 76, 77, 79, 76, 72, 74, 76))
accord((33, 45, 46), 15.5, 8.6, .55, 380); note(33, 15.6, .9); note(33, dq("n3", 9), 1.0); [note(m, t, .5) for m, t in ((57, 18.9), (58, 20.3), (57, 21.9), (53, 23.3))]
accord((45, 52, 57), 24.0, 2.9, .5, 460); note(45, 24.1, .7); note(64, 25.0, .4)
t = 26.7; accord((60, 64, 67), t, 3.6, .55, 1400); accord((53, 57, 60), t + 3.2, 3.6, .5, 1200); accord((57, 60, 64), t + 6.4, 3.6, .5, 1100); accord((53, 57, 60), t + 9.6, 3.0, .5, 900); air(t, (do, sol, fa, do, am, sol, fa), .9, (76, 79, 84, 83, 79, 76, 77, 79, 84, 83, 79, 76, 74, 72))
accord((33, 40, 46), PORTE, CHOC - PORTE, .6, 360); note(33, PORTE + .3, .9); [note(m, t, .5) for m, t in ((57, 43.0), (58, 45.0), (57, 47.5), (56, 48.5), (53, 49.5))]
accord((29, 41, 44), CHOC + .2, CLAC - CHOC, .55, 420); note(29, CHOC + .25, 1.0); note(65, 52.6, .5); note(64, 54.0, .5)
P *= (1 - lisse(CLAC - .02, CLAC + .12) * (1 - lisse(BLEU - .02, BLEU)))[:, None]
t = BLEU + .2; accord((45, 52, 60), t, 4.4, .5, 560); accord((41, 48, 57), t + 4.0, 4.0, .5, 500); [note(m, t + d, v) for m, d, v in ((45, 0, .7), (76, .9, .6), (72, 2.1, .6), (69, 3.4, .6), (33, ZERO - t, .9), (64, 5.4, .5), (60, 6.2, .5))]
der = dq("n7"); P *= (1 - lisse(der - 1.0, der - .75) * (1 - lisse(FIN - .02, FIN)))[:, None]; note(45, FIN, .7); note(69, FIN + .30, .6)

# ———— la pluie, scène par scène
PL = [(0, .8), (5.4, .7), (5.6, .32), (15.5, .32), (15.7, .45), (23.9, .45), (24.0, .9), (26.5, .9), (26.7, .22), (NOIR - .05, .22), (NOIR, .10), (BLEU - .02, .10), (BLEU, .32), (FIN, .32), (D - .1, 0)]; eau = np.interp(T, *zip(*PL))
for c in (0, 1): S[:, c] += pluie(D + .01, 1300 + 10 * c, c)[:N] * .065 * eau
S *= (1 - lisse(LG["l6"]["b"] + 1.0, LG["l6"]["b"] + 1.4) * (1 - lisse(GLACE - .05, GLACE - .01)) * .75)[:, None]
fin = np.interp(T, [D - .35, D - .02], [1, 0])[:, None]

# ———— la voix devant : tout s'efface dessous, 60 ms avant le premier mot
V = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(VO / "voix.wav"), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float); V = np.pad(V, (0, max(0, N - len(V))))[:N]
PH = [l for l in J["lignes"] if l["ligne"][0] != "*"]; ker = np.hanning(int(.16 * SR)); ker /= ker.sum(); creux = np.zeros(N)
for q in PH: creux[max(0, int((q["a"] - .08) * SR)):int((q["b"] + .10) * SR)] = 1
creux = np.convolve(creux, ker, "same"); f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
GV = 3.9; voix = salle(V, .08, .5, 5200, .02)[:N, None] * GV; sfx = np.tanh(S * .72) / .92 * (1 - .60 * creux)[:, None]
mus = P * .64 * (1 - .60 * creux)[:, None] * fin; bruit = (sfx + voix) * fin; mix = bruit + mus; CIBLE = -13.0
def presse(x):
    for _ in range(4): x = limite(x * 10 ** ((CIBLE - sonie(x)) / 20))
    return x
av = sonie(mix); g = 10 ** ((CIBLE - av) / 20); print(f"avant réglage {av:.1f} LUFS"); mix = presse(mix); sans = limite(bruit * g)
crete = lambda x: 20 * np.log10(np.abs(x).max()); print(f"{D:.2f} s, sonie {sonie(mix):.1f} LUFS (sans musique {sonie(sans):.1f})")
def encode(nom, x):
    """L'encodeur AAC ajoute des crêtes : on les mesure sur le fichier décodé et on baisse le limiteur jusqu'à -3 dBFS."""
    c, w, m = .70, DOS / f"_{nom}.wav", DOS / f"{nom}.m4a"
    for _ in range(10):
        ecrit(w, limite(x, c), None); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-c:a", "aac", "-aac_coder", "fast", "-b:a", "320k", "-ar", "48000", m], check=True, stdin=subprocess.DEVNULL)
        v = crete(np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", m, "-ar", "192000", "-f", "f32le", "-"], capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout, "<f4"))
        if v <= -3: break
        c *= 10 ** ((-3.25 - v) / 20)
    w.unlink(); assert v <= -3, (nom, v); print(f"{nom}.m4a : vraie crête {v:.2f} dBFS, sonie {sonie(limite(x, c)):.1f} LUFS")
encode("mixe", mix); encode("bruitages", sans)
for q in PH: a, b = int(q["a"] * SR), int(q["b"] * SR); v, m, s = f(voix[a:b] * g), f(mus[a:b] * g), f(sfx[a:b] * g); print(f"  {q['ligne']:4s}{q['a']:6.2f} s : voix {v:4.0f} dB, musique {m:4.0f}, bruits {s:4.0f}", "" if v - m >= 10 and v - s >= 6 else "  <<< trop couverte")
L = [0, 5.5, 15.58, 23.98, 26.62, 39.3, PORTE, CHOC, RENV, NOIR, BLEU, FIN, D]
for a, b in zip(L, L[1:]): print(f"  {a:6.2f} {f(mix[int(a * SR):int(b * SR)]):5.1f} dB")

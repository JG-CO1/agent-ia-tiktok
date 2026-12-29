#!/usr/bin/env python3
"""Rinto, épisode 1 : la bande-son du film entier. La funk dans l'accroche et le combat, un piano composé ici pour les scènes avec Lila, et la musique qui se tait avant la dernière phrase.
  python3 scripts/rinto/son_combat.py <musique.mp3> <dossier> <voix du combat.wav> <pistes.npz>
  python3 scripts/rinto/son_ep1.py <musique.mp3> <dossier> <voix de pose_ep1.py> <pistes.npz>   → <dossier>/{bruitages,mixe}.m4a
Le MP3 et les pistes seules ne sont pas dans le dépôt (il est public). Aucune crête au-dessus de -3 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "longue"))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from orchestre import nappe, piano
from sons_prenom import coeur, etincelle, goutte, gerbe, limite, mousse, papier, pas, pluie, sonie, tissu, tinte, zero
VX = json.load(open(Path(__file__).resolve().parents[2] / "video/rinto/ep1_voix.json")); R = VX["rdv"]; MES = 240 / 176; D = VX["duree"]; N = int(round(D * SR)); T = np.arange(N) / SR; DOS = Path(sys.argv[2]); DOS.mkdir(parents=True, exist_ok=True)
S, M, P = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2)); RET = R["retour"]; U = lambda u: R["combat"] + (u - 1) * MES
def pose(x, t, g=1.0, pan=0.0, dans=S):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(dans[:, c], x, max(t, 0), g * v * 1.414)
def audio(p, n): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-ar", str(SR), "-ac", str(n), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float).reshape(-1, n)
F = audio(sys.argv[1], 2); F = F * 10 ** ((-17 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 60, 620, 4) for c in (0, 1)], 1)
def morceau(a, z, mesure, porte=0.0, v=1.0, deb=.002, fin=.012):
    """De a à z (secondes du film), la funk prise à la mesure donnée ; porte 1 = étouffée, (p0, p1) : elle s'ouvre."""
    i, n, j = int(a * SR), int((z - a) * SR), int(mesure * MES * SR); t = np.arange(n) / SR; p = np.linspace(*porte, n)[:, None] if isinstance(porte, tuple) else porte
    M[i:i + n] += (F[j:j + n] * (1 - p) + FS[j:j + n] * p * 1.1) * v * 2.4 * (np.minimum(1, t / deb) * np.clip((z - a - t) / fin, 0, 1))[:, None]
lisse = lambda a, b: np.clip((T - a) / (b - a), 0, 1)

def pluie_de_voix(a, z, g, grain=(420, 900, 2300), n=9, seed=0, pan=.7, dur=(.12, .34)):
    """Une foule : des dizaines de petits souffles de voyelles, sans un mot."""
    r = np.random.default_rng(9000 + seed)
    for k in range(int((z - a) * n)): h = r.uniform(.82, 1.30); pose(C.souffle(int(9100 + 17 * seed + k), r.uniform(*dur), tuple(h * x for x in grain)), r.uniform(a, z - .2), g * r.uniform(.4, 1), r.uniform(-pan, pan))
def fuit(t, d, g, f0=380, f1=1700, pan=0.0, k=0): pose(balaye(d, 700 + int(t * 100) + k, lambda x: f0 + f1 * np.sin(np.pi * x / d), .65) * np.sin(np.pi * temps(d) / d) ** 1.4, t, g, pan)
def rame(t, d, g, pan=0.0):
    """La rame du métro aérien : un grondement et ses joints de rails."""
    pose(balaye(d, int(t * 10), lambda x: 170 + 60 * np.sin(np.pi * x / d), .9) * np.sin(np.pi * temps(d) / d) ** 1.2, t, g, pan)
    for k in range(int(d / .62)):
        for q in (0, .13): pose(mousse(.07, 800 + k), t + .3 + .62 * k + q, g * .5 * np.sin(np.pi * min(1, (.3 + .62 * k) / d)), pan)
mot = lambda p, m: VX["phrases"][p]["mots"][m][1]

# ———— l'accroche : le drone plonge derrière le papier, il saute du toit, il atterrit ; la caméra file dans la foule
SAUT, SOL = 1.42, 3.72
pose(balaye(1.9, 11, lambda x: 260 + 1500 * (x / 1.9) ** 2, .7) * (temps(1.9) / 1.9) ** .7, 0, .9); rame(.2, 3.4, .5, .5)
for t in (.1, .55, 1.0, 1.9, 2.4, 2.9): pose(tissu(int(t * 50), .22, 1500), t, .38, .3)
for k in range(5): pose(pas(20 + 2 * k), .12 + .28 * k, .45, -.4)
pose(C.pas_geant(12), SAUT - .02, .6, -.4); fuit(SAUT, 1.0, .75, pan=-.2); pose(C.fuse(13, .35, 700, 2600), 2.62, .55, .2); pose(balaye(1.0, 14, lambda x: 900 * np.exp(-x / .5) + 160, .7) * (temps(1.0)) ** .8, SOL - 1.0, .7)
for x, g in ((C.pas_geant(15), 1.0), (C.basse(.9, 140, 34, .05, .30, 2.6), 1.0), (gerbe(16, .7, 300), .7), (C.onde(.7), .35)): pose(x, SOL, g)
for k in range(13): pose(pas(30 + 2 * k), 4.30 + .273 * k, .34 - .008 * k, -.35 + .02 * k)
fuit(4.0, .8, .75, pan=.4); fuit(5.6, .7, .45, pan=.5); fuit(6.55, .7, .65, pan=-.2); fuit(7.5, .7, .55, pan=.2); pluie_de_voix(4.1, 11, .16, seed=1, n=10)
for k in range(26): pose(pas(60 + 2 * k), 4.3 + .26 * k + .05 * (k % 3), .16, .7 * (-1) ** k)
pose(C.basse(1.3, 95, 34, .08, .5, 2.2), 8.62, .9); pose(partiels(196, 1.4, [(1, 1, 1), (2.01, .5, .7), (3.02, .25, .5)], .5), 9.72, .5); pose(tinte(1760, 1.2, .7), 9.74, .3, .3); pose(mousse(.14, 90) * np.hanning(int(round(.14 * SR))), 9.95, .5, -.1)
morceau(0, SOL - .11, 12 - (SOL - .11) / MES, (.95, .25), .70, deb=.02); morceau(SOL, 8.62, 12, (.10, .55), .85, fin=.05); morceau(8.62, R["glacier"] + .3, 12 + (8.62 - SOL) / MES, .95, .60, deb=.05, fin=.9)

# ———— le glacier, puis le même un dimanche avec leur père
fuit(R["glacier"] - .15, .8, .5); pluie_de_voix(R["glacier"], R["dimanche"], .10, seed=2, n=7); pose(tinte(2093, .9, .8), R["glacier"] + .5, .22, .4); pose(tinte(2637, .9, .8), R["glacier"] + .62, .18, .4)
pose(mousse(.2, 32), 13.95, .9, .2); pose(C.claque(33, .05, 700, 3800, .012), 13.98, .5, .2)
for k in range(3): pose(mousse(.10, 34 + k), 14.35 + .18 * k, .4, .25)
pose(balaye(.5, 41, lambda x: 900 + 3600 * x, .5) * np.hanning(int(round(.5 * SR))), R["dimanche"] - .3, .35); fuit(R["dimanche"] + .1, 1.3, .5); pluie_de_voix(R["dimanche"], R["appart"], .10, seed=3, n=7)
for k, m in enumerate((84, 88, 91, 88)): pose(tinte(440 * 2 ** ((m - 69) / 12), .9, .7), R["dimanche"] + .15 + .17 * k, .20, .4)
for k in range(7): pose(tissu(45 + k, .10, 900), R["dimanche"] + .4 + k * .561, .22, .5)
# ———— l'appartement : la pendule, la glace qui goutte, le néon passe de deux à un
pose(C.basse(1.6, 90, 34, .2, .7, 1.8), R["appart"] - .1, .6); UN = mot(6, 9)
for k in range(10): pose(mousse(.03, 300 + k), R["appart"] + .5 + k, .22, -.5)
for t in (22.6, 24.0, 26.8, 28.9, 29.8, 30.5): pose(goutte(560 + 70 * (int(t) % 3), .16), t, .34, -.1)
for k, t in enumerate((UN - .40, UN - .28, UN + .05)): pose(etincelle(61 + k, .16), t, .40)
pose(partiels(196, 1.6, [(1, 1, 1), (2.01, .5, .7), (3.02, .25, .5)], .5), UN + .25, .55); pose(C.basse(1.2, 130, 40, .1, .5, 2), UN + .25, .55); pose(tissu(64, .3, 800), 30.95, .5)
fuit(R["grand"] - .1, .5, .5); rame(R["grand"], 2.3, .4, .4); pluie_de_voix(R["grand"], R["ecole"], .10, seed=4, n=8)
for k in range(6): pose(pas(71 + 2 * k), R["grand"] + .1 + .40 * k, .5)
# ———— l'école : la cour, la cloche, le dessin arraché puis déchiré, le vent
fuit(R["ecole"] - .1, 1.3, .6); pluie_de_voix(R["ecole"], R["soir"], .14, (900, 1700, 3300), 8, 5)
for k in range(7): pose(tinte(1318.5 if k % 2 else 1568, .5, .5), R["ecole"] + .15 + .11 * k, .16, .5)
pose(papier(), 36.05, .3, .1); PR, DE = mot(10, 3), 43.45
pose(C.pas_geant(75), R["brik"] - .05, .55, -.3); pose(C.basse(.9, 95, 38, .06, .3, 2), R["brik"], .7); fuit(PR - .02, .34, .9, 700, 2600); pose(papier(), PR + .04, .8, -.1)
for k in range(5): pose(tissu(76 + k, .16, 1000), 42.0 + .24 * k, .4, .3); pose(mousse(.10, 82 + k), 42.20 + .476 * k, .35, .3) if k < 3 else None
for q, g in ((-.02, 1.2), (.05, .9), (.11, .7)): pose(papier(), DE + q, g)
r = np.random.default_rng(77); pose(balaye(.28, 78, lambda x: 2600 + 1800 * x, .9) * (r.random(int(round(.28 * SR))) ** 3) * np.linspace(1, .3, int(round(.28 * SR))), DE - .03, 2.0); pose(C.basse(1.3, 110, 32, .03, .45, 2), DE, .7)
for k in range(5): pose(C.souffle(400 + k, .16, (520, 1000, 2300)), DE + .28 + .19 * k, .40, -.4)
fuit(DE + .1, 1.6, .9, 420, 1100)
for k in range(6): pose(tissu(410 + k, .20, 1700), DE + .15 + .2 * k, .30, .3 * (-1) ** k)
# ———— le soir : « Qui ? »
for t in (48.95, 49.35): pose(coeur(), t, .55)
pose(tissu(77, .3, 1000), 50.4, .5, .2); pose(tissu(78, .4, 700), 51.3, .6, -.2); pose(papier(), R["soir"] + .15, .2, .1)
# ———— le marché, les toits : il court, il attrape un morceau, il saute
AT = mot(15, 9); fuit(R["marche"] - .1, .6, .7); pluie_de_voix(R["marche"], R["toits"], .13, seed=6, n=9)
for k in range(11): pose(pas(420 + 2 * k), R["marche"] + .08 + .266 * k, .55)
for k in range(5): pose(tinte(1760 * (1, 1.125, 1.33)[k % 3], .8, .5), R["marche"] + .3 + .5 * k, .10, .6 * (-1) ** k)
fuit(AT - .12, .3, .7, 700, 2400); pose(papier(), AT, .7, .2); fuit(R["toits"] - .15, .9, .8)
pose(C.pas_geant(441), 55.05, .85); pose(C.basse(.5, 105, 45, .03, .16, 2), 55.05, .6); pose(papier(), 55.6, .5, .2); pose(balaye(2.6, 442, lambda x: 330 + 120 * np.sin(3 * x), .5) * np.hanning(int(round(2.6 * SR))), 55.0, .35); pose(coeur(), 56.95, .5); rame(55.6, 2.0, .25, -.5)
# ———— chez Brik : on tombe du ciel sur la foule
AR = R["arrivee"]; pose(balaye(1.4, 451, lambda x: 1700 * np.exp(-x / .6) + 200, .7) * np.sin(np.pi * temps(1.4) / 1.4) ** .7, AR - .1, 1.5); rame(AR, 2.6, .55, .5); pluie_de_voix(AR, R["combat"], .60, (480, 1000, 2500), 15, 7)
pluie_de_voix(R["combat"], RET - .1, .16, (480, 1000, 2500), 11, 8); pose(C.basse(1.0, 100, 34, .05, .4, 2.2), AR + 1.35, .7)
for t, n in ((U(.5), 26), (U(1.0), 22), (U(7.4), 34), (RET - 3.2, 40)): pluie_de_voix(t + .06, t + 1.15, .34, (620, 1250, 2700), n, int(t * 3), dur=(.25, .6))
# ———— la bande : un qui trébuche, un qui prend une pichenette
for i in range(4): pose(pas(91 + 2 * i), U(-2.5 + .3 * (i + .92)), .4, -.4)
for i in range(6): pose(C.pas_geant(101 + 2 * i), U(-2.45 + .222 * (i + .92)), .22 + .05 * i, .6 - .1 * i)
pose(C.fuse(113, .22, 600, 2800), U(-1) - .16, .9, .2); pose(C.fuse(114, .3, 2800, 380), U(-1), .7, -.2); pose(C.claque(115, .07, 700, 6200, .013), U(-1), .6); pose(C.souffle(116, .3, (560, 1150, 2400)), U(-.95), .5, -.3)
pose(C.chute(), U(-.54), 1.1, -.5); pose(gerbe(117, .8, 260), U(-.54), .5, -.5); pose(tissu(118, .35, 600), U(-.52), .5, -.6)
for i in range(6): pose(C.pas_geant(121 + 2 * i), U(-1.6 + .237 * (i + .92)), .18 + .05 * i, .7 - .11 * i)
pose(C.claque(131, .07, 300, 2600, .02), U(-.10), .7); pose(C.gants(), U(-.10), .4)
for i in range(8): pose(tissu(132 + i, .10, 800 + 60 * (i % 3)), U(-.06 + .066 * i), .42, .15)
pose(C.claque(141, .05, 1400, 8000, .008), U(.5), 1.0); pose(C.coup_geant(142), U(.5), .75); pose(C.onde(.7), U(.5), .5, .3); pose(C.fuse(143, .45, 2600, 400), U(.52), .6, .5); pose(C.pilier(144), U(.99), .55, .7)
trou = .115; morceau(R["marche"], AR, 9.0 - (U(-2.5) - R["marche"]) / MES, .90, .95, deb=.5, fin=.02); morceau(AR, U(-2.5), 9.0 - (U(-2.5) - AR) / MES, (.7, .4), 1.0, deb=.02, fin=.002); morceau(U(-2.5), U(-1) - trou, 9.0, (.5, .2), .65); morceau(U(-1), U(.5) - trou, 20, 0, .85); morceau(U(.5), U(1) + .06, 21.5, (0, .4), .85, fin=.06)
# ———— le retour, le dessin rendu, puis le petit morceau de papier
for i in range(6): pose(pas(151 + 2 * i), RET - .9 + .392 * (i + .92), .5, -.6 + .08 * i)
pose(mousse(.14, 161), RET + 3.9, .45, -.2); fuit(RET + 4.45, .4, .3); pose(papier(), RET + 4.75, .40, -.1); pose(tinte(3136, .3, .5), RET + 5.0, .25, -.1)
Q = R["papier"]; pose(balaye(2.2, 171, lambda x: 1500 * np.exp(-x / .9) + 160, .7) * np.sin(np.pi * temps(2.2) / 2.2) ** .7, Q - .1, 1.4); rame(Q + .2, 3.2, .4, .4); pluie_de_voix(Q + .6, R["noir"], .12, seed=11, n=9)
for i, t in enumerate((.1, .5, .9, 1.3, 1.7, 2.1)): pose(tissu(172 + i, .22, 1500), Q + t, .38, .3 * (-1) ** i)
pose(papier(), Q + 2.72, .9, .1); pose(C.basse(1.0, 95, 34, .05, .4, 2.2), Q + 2.75, .8)
for t in (3.15, 3.6, 4.05): pose(coeur(), Q + t, .6)
pose(balaye(1.0, 181, lambda x: 300 + 2200 * x ** 2, .6) * temps(1.0) ** 1.5, R["noir"] - 1.0, .5); pose(C.basse(1.6, 80, 30, .1, .6, 2), R["noir"], .5); pose(tinte(1318.5, 1.4, .9), R["noir"] + .05, .5)

# ———— le combat : ses bruits et ses voix tels quels, à partir de la charge
K = np.load(sys.argv[4]); G = float(K["gain"]); i0, j0 = int(R["combat"] * SR), int(MES * SR); n = min(N - i0, len(K["bruit"]) - j0); env = np.ones(n); env[-int(.45 * SR):] *= np.linspace(1, .5, int(.45 * SR)); env[-600:] *= np.linspace(1, 0, 600); env[:240] *= np.linspace(0, 1, 240); COMBAT = np.zeros((N, 2)); COMBAT[i0:i0 + n] = K["bruit"][j0:j0 + n] * env[:, None]; M[i0:i0 + n] += K["mus"][j0:j0 + n] * env[:, None]

# ———— le piano de Lila : quatre notes qui montent, à 75 à la minute ; le même air devient triste, puis il revient
B = .8; note = lambda m, t, v=1.0, pan=0.0: pose(piano(m, 2.8, v), t, 1.0, pan, P)
def accord(ms, t, d, v=.5, clair=900): pose(nappe(ms, d, clair, .5, .9), t, v, 0, P)
def air(t, basses, v=1.0, motif=(76, 79, 84, 83, 79, 76, 74, 72)):
    """deux mesures par accord : la basse, puis l'air une note sur deux"""
    for k, (b, ms) in enumerate(basses): note(b, t + k * 2 * B, .8 * v, -.2); [note(m, t + k * 2 * B + (q + 1) * B / 2, .42 * v, .2) for q, m in enumerate(ms)]
    for k, m in enumerate(motif): note(m, t + k * B, .9 * v, .1)
am, fa, do, sol = (45, (64, 60, 64)), (41, (60, 57, 60)), (48, (64, 67, 64)), (43, (62, 59, 62))
t = R["glacier"] + .3; accord((57, 60, 64), t, 3.6); accord((53, 57, 60), t + 3.2, 3.4); air(t, (am, fa, do, sol), .8)
t = R["dimanche"] + .1; accord((60, 64, 67), t, 3.6, .6, 1500); accord((53, 57, 60), t + 3.2, 3.6, .55, 1300); air(t, (do, sol, fa, do), 1.0, (84, 83, 79, 76, 77, 79, 84)); [note(m, t + k * B / 2, .28, .4) for k, m in enumerate((88, 91, 88, 84, 86, 91, 86, 83, 84, 88, 84, 81))]
t = R["appart"] + .3; accord((45, 52, 57), t, 5.4, .55, 500); accord((41, 48, 57), t + 4.9, 5.2, .5, 520); [note(m, t + d, v) for m, d, v in ((57, 0, .8), (76, .9, .5), (72, 2.2, .6), (69, UN + .3 - t, .9), (45, UN + .3 - t, .9), (76, 5.2, .5), (72, 6.2, .6), (71, 7.4, .6), (69, 8.4, .7), (72, 9.4, .5))]
t = R["grand"]; accord((48, 55, 64), t, 2.5, .5, 800); [note(m, t + d, v) for m, d, v in ((48, 0, .8), (76, .3, .6), (79, .9, .6), (84, 1.5, .6))]
t = R["ecole"] + .1; accord((60, 64, 67), t, 2.9, .5, 1500); accord((57, 60, 65), t + 2.6, 2.6, .5, 1300); [note(m, t + k * .4, .6, .2) for k, m in enumerate((84, 88, 91, 88, 84, 86, 88, 84, 81, 84, 86, 84))]
accord((45, 46, 52), R["brik"], DE - R["brik"] + .2, .5, 420); note(33, R["brik"], .9); note(33, DE, 1.1); note(45, DE + .02, .8)
t = R["soir"]; accord((45, 52, 60), t, 4.2, .5, 500); accord((41, 48, 57), t + 3.8, 3.4, .5, 460); [note(m, t + d, v) for m, d, v in ((45, 0, .7), (72, .9, .5), (71, 2.0, .5), (69, 3.6, .6), (33, 4.1, .9), (64, 5.6, .5))]
t = RET + .3; accord((53, 57, 60), t, 3.6, .55); accord((48, 55, 64), t + 3.2, 4.6, .55); air(t, (fa, do, sol, do), .85, (72, 76, 79, 84, 83, 79, 76))
der = next(m for q in VX["phrases"] for m in q["mots"] if m[0] == "Celui")[1]; P *= (1 - lisse(der - 1.0, der - .75) * (1 - lisse(R["noir"] - .02, R["noir"])))[:, None]; note(45, R["noir"], .6); note(76, R["noir"] + .35, .6)
P *= (1 - lisse(R["marche"] - .5, R["marche"] + .4) * (1 - lisse(RET - .02, RET)))[:, None]

# ———— la pluie, scène par scène
PL = [(0, .8), (3.7, .8), (4.2, .45), (11, .5), (16.8, .5), (17.0, 0), (21.7, 0), (22.1, .30), (32.0, .30), (32.2, .55), (34.3, .55), (34.5, 0), (44.8, 0), (45.0, .30), (51.8, .30), (51.95, .4), (54.7, .4), (54.9, .8), (57.5, .8), (57.7, .9), (63.65, .9), (63.75, 0), (RET - .02, 0), (RET, .30), (91.4, .30), (91.5, .75), (D - 1.4, .6), (D - .3, 0)]; eau = np.interp(T, *zip(*PL))
for c in (0, 1): S[:, c] += pluie(D + .01, 1200 + 10 * c, c)[:N] * .065 * eau
fin = np.interp(T, [D - .25, D - .02], [1, 0])[:, None]

# ———— la voix devant : tout s'efface dessous, 60 ms avant le premier mot
V = audio(sys.argv[3], 1)[:, 0]; V = np.pad(V, (0, max(0, N - len(V))))[:N]; ker = np.hanning(int(.16 * SR)); ker /= ker.sum(); creux = np.zeros(N)
for q in VX["phrases"]: creux[max(0, int((q["de"] - .08) * SR)):int((q["a"] + .10) * SR)] = 1
creux = np.convolve(creux, ker, "same"); f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
GV = 5.8; voix = salle(V, .08, .5, 5200, .02)[:N, None] * GV; sfx = np.tanh(S * .72) / .92 * (1 - .60 * creux)[:, None]; bruit = ((sfx + COMBAT) * G * fin + voix * G * fin); mus = (M * (1 - .62 * creux)[:, None] + P * .72 * (1 - .60 * creux)[:, None]) * G * fin
mix = bruit + mus; CIBLE = -13.0
def presse(x):
    for _ in range(4): x = limite(x * 10 ** ((CIBLE - sonie(x)) / 20))
    return x
av = sonie(mix); g = 10 ** ((CIBLE - av) / 20); print(f"avant réglage {av:.1f} LUFS"); mix = presse(mix); bruit0 = bruit; bruit = limite(bruit * g)
crete = lambda x: 20 * np.log10(np.abs(x).max()); print(f"{D:.2f} s, sonie {sonie(mix):.1f} LUFS (sans musique {sonie(bruit):.1f}), crêtes {crete(mix):.2f} et {crete(bruit):.2f} dBFS")
def encode(nom, x):
    """L'encodeur AAC ajoute des crêtes : on les mesure sur le fichier décodé et on baisse le limiteur jusqu'à -3 dBFS."""
    c, w, m = .70, DOS / f"_{nom}.wav", DOS / f"{nom}.m4a"
    for _ in range(6):
        ecrit(w, limite(x, c), None); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-c:a", "aac", "-aac_coder", "fast", "-b:a", "320k", "-ar", "48000", m], check=True)
        y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", m, "-ar", "192000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4"); v = crete(y)
        if v <= -3: break
        c *= 10 ** ((-3.1 - v) / 20)
    w.unlink(); assert v <= -3, (nom, v); print(f"{nom}.m4a : vraie crête {v:.2f} dBFS, sonie {sonie(limite(x, c)):.1f} LUFS")
encode("mixe", mix); encode("bruitages", bruit)
for q in VX["phrases"]: a, b = int(q["de"] * SR), int(q["a"] * SR); v, m, s = f(voix[a:b] * G * g), f(mus[a:b] * g), f(sfx[a:b] * G * g); print(f"  {q['qui']:6s}{q['de']:6.2f} s : voix {v:4.0f} dB, musique {m:4.0f}, bruits {s:4.0f}", "" if v - m >= 10 and v - s >= 6 else "  <<< trop couverte")
L = [k for k in R]
for a, b in zip(L, L[1:]): print(f"  {a:9s} {f(mix[int(R[a] * SR):int(R[b] * SR)]):5.1f} dB")

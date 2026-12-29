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

# ———— l'accroche : le drone plonge, le poing s'arrête, et le temps se fige
IMP = 1.85; pose(balaye(1.8, 11, lambda x: 260 + 1500 * (x / 1.8) ** 2, .7) * (temps(1.8) / 1.8) ** .8, 0, .9); pose(C.fuse(12, .7, 1800, 420), .15, .4, -.5); pose(C.fuse(13, .6, 700, 2600), .95, .45, .5); pose(C.pas_geant(14), 1.30, .5, .5); pose(C.pas_geant(16), 1.58, .6, .3)
for x, g, q in ((C.fuse(152, .2, 380, 3000), .9, -.18), (C.claque(153, .10, 420, 5200, .02), 1.25, 0), (C.gants(), 1.0, 0), (C.basse(.9, 150, 34, .05, .30, 2.8), 1.15, 0), (C.onde(.8), .5, .02), (C.fuse(154, .5, 2600, 260), .7, .03), (C.debris(1.0, 22, 155, 500, 2600, 1.4), .6, .06), (tinte(2349, 1.6, 1.0), .5, .22)): pose(x, IMP + q, g)
for t, g in ((3.05, .5), (4.45, .55), (9.36, .5), (11.08, .5)): pose(balaye(.55, int(t * 100), lambda x: 380 + 1700 * np.sin(np.pi * min(1, 1) * x / .55), .6) * np.sin(np.pi * temps(.55) / .55) ** 1.4, t, g, .4 if t in (4.45, 11.08) else -.4)
for t in (3.6, 4.15, 6.25, 11.95): pose(mousse(.14, int(t * 10)) * np.hanning(int(round(.14 * SR))), t, .5, -.1)
pose(coeur(), 5.4, .35); pose(coeur(), 7.6, .35); pose(tinte(1760, 1.2, .7), 9.62, .28, .3); pose(tinte(2637, 1.5, .8), 11.95, .4, -.2)
morceau(0, IMP - .11, 11 - (IMP - .11) / MES + 1, (.8, .1), .75, deb=.02); morceau(IMP, IMP + .95, 12, (0, .25), .95, fin=.25); morceau(IMP + .70, R["rampe"] + .25, 12 + .70 / MES, .97, .60, deb=.25, fin=.8)

# ———— en haut de la rampe, puis le dimanche avec leur père
pose(C.fuse(31, .8, 900, 300), R["rampe"], .5); pose(mousse(.2, 32), 15.92, .9, .2); pose(C.claque(33, .05, 700, 3800, .012), 15.95, .55, .2)
for i in range(3): pose(mousse(.10, 34 + i), 16.3 + .18 * i, .45, .25)
pose(balaye(.5, 41, lambda x: 900 + 3600 * x, .5) * np.hanning(int(round(.5 * SR))), R["dimanche"] - .3, .35)
for i, m in enumerate((84, 88, 91, 88)): pose(tinte(440 * 2 ** ((m - 69) / 12), .9, .7), R["dimanche"] + .15 + .17 * i, .20, .4)
for i in range(7): pose(tissu(45 + i, .10, 900), R["dimanche"] + .4 + i * .561, .22, .5)
for t in (20.4, 22.3): pose(mousse(.14, int(t * 9)), t, .35, .2)
# ———— le banc : il s'en va, la pluie arrive ; le néon grésille et passe de deux à un
for i in range(6): pose(pas(51 + 2 * i, False), 24.75 + .37 * (i + .92), .55 - .06 * i, .1 + .07 * i)
pose(C.basse(1.8, 90, 34, .2, .7, 1.8), R["pluie"] - .1, .75); pose(balaye(1.6, 55, lambda x: 900 * np.exp(-x / .5) + 90, .8) * np.exp(-temps(1.6) / .5), R["pluie"] - .1, .5)
for i, t in enumerate((27.06, 27.22, 27.38, 27.52, 27.63)): pose(etincelle(61 + i, .16), t, .40, 0)
pose(partiels(196, 1.8, [(1, 1, 1), (2.01, .5, .7), (3.02, .25, .5)], .6), 27.72, .7); pose(C.basse(1.2, 130, 40, .1, .5, 2), 27.72, .7); pose(tinte(1568, 2.0, .9), 27.75, .4)
for i, t in enumerate((28.7, 29.25, 31.95, 32.5, 34.6)): pose(goutte(560 + 70 * (i % 3), .16), t, .5, .4)
# ———— des années plus tard : Lila rentre, le dessin déchiré
for t in (35.7, 36.4): pose(mousse(.14, int(t * 7)), t, .45, -.2)
for i in range(8): pose(pas(71 + 2 * i), 37.45 + .319 * (i + .92), .30 + .03 * i, .7 - .07 * i)
pose(papier(), 40.98, .6, .2); pose(tissu(75, .4, 700), 40.95, .55, -.3); pose(C.basse(.5, 105, 50, .04, .14, 1.8), 41.0, .45, -.2)
for t in (45.95, 46.35): pose(coeur(), t, .55)
pose(tissu(77, .3, 1000), 47.4, .5, .2); pose(tissu(78, .4, 700), 48.35, .6, -.2)
for i in range(4): pose(pas(81 + 2 * i), 48.5 + .4 * (i + .92), .55, -.1)
# ———— la bande : un qui trébuche, un qui prend une pichenette
for i in range(4): pose(pas(91 + 2 * i), U(-2.5 + .3 * (i + .92)), .4, -.4)
for i in range(6): pose(C.pas_geant(101 + 2 * i), U(-2.45 + .222 * (i + .92)), .22 + .05 * i, .6 - .1 * i)
pose(C.fuse(113, .22, 600, 2800), U(-1) - .16, .9, .2); pose(C.fuse(114, .3, 2800, 380), U(-1), .7, -.2); pose(C.claque(115, .07, 700, 6200, .013), U(-1), .6); pose(C.souffle(116, .3, (560, 1150, 2400)), U(-.95), .5, -.3)
pose(C.chute(), U(-.54), 1.1, -.5); pose(gerbe(117, .8, 260), U(-.54), .5, -.5); pose(tissu(118, .35, 600), U(-.52), .5, -.6)
for i in range(6): pose(C.pas_geant(121 + 2 * i), U(-1.6 + .237 * (i + .92)), .18 + .05 * i, .7 - .11 * i)
pose(C.claque(131, .07, 300, 2600, .02), U(-.10), .7); pose(C.gants(), U(-.10), .4)
for i in range(8): pose(tissu(132 + i, .10, 800 + 60 * (i % 3)), U(-.06 + .066 * i), .42, .15)
pose(C.claque(141, .05, 1400, 8000, .008), U(.5), 1.0); pose(C.coup_geant(142), U(.5), .75); pose(C.onde(.7), U(.5), .5, .3); pose(C.fuse(143, .45, 2600, 400), U(.52), .6, .5); pose(C.pilier(144), U(.99), .55, .7)
trou = .115; morceau(U(-2.5), U(-1) - trou, 9.0, (.95, .35), .55, deb=.25); morceau(U(-1), U(.5) - trou, 20, 0, .85); morceau(U(.5), U(1) + .06, 21.5, (0, .4), .85, fin=.06)
# ———— le retour, le dessin rendu, puis le petit morceau de papier
for i in range(6): pose(pas(151 + 2 * i), RET - .9 + .392 * (i + .92), .5, -.6 + .08 * i)
pose(mousse(.14, 161), RET + 3.9, .45, -.2); pose(papier(), RET + 4.8, .45, .2)
Q = R["morceau"]; pose(balaye(1.0, 171, lambda x: 700 * np.exp(-x / .4) + 120, .7) * np.exp(-temps(1.0) / .35), Q, .35)
for i, t in enumerate((.35, .75, 1.1, 1.5, 1.85)): pose(tissu(172 + i, .22, 1500), Q + t, .30, .3 * (-1) ** i)
pose(papier(), Q + 2.12, .35, .1); pose(coeur(), Q + 2.6, .5); pose(C.basse(1.6, 80, 30, .1, .6, 2), R["noir"], .9); pose(tinte(1318.5, 1.4, .9), R["noir"] + .05, .5)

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
t = R["rampe"] + .3; accord((57, 60, 64), t, 3.6); accord((53, 57, 60), t + 3.2, 3.4); air(t, (am, fa, do, sol), .8)
t = R["dimanche"] + .1; accord((60, 64, 67), t, 3.6, .6, 1500); accord((53, 57, 60), t + 3.2, 3.6, .55, 1300); air(t, (do, sol, fa, do), 1.0, (84, 83, 79, 76, 77, 79, 84)); [note(m, t + k * B / 2, .28, .4) for k, m in enumerate((88, 91, 88, 84, 86, 91, 86, 83, 84, 88, 84, 81))]
t = 28.1; accord((45, 52, 57), t, 7.0, .55, 500); [note(m, t + d, v) for m, d, v in ((57, 0, .8), (76, 1.0, .5), (72, 3.9, .7), (71, 4.7, .7), (69, 5.5, .8), (64, 6.5, .6))]
t = R["grand"] + .2; accord((45, 52, 60), t, 5.6, .45, 600); [note(m, t + d, v) for m, d, v in ((45, 0, .7), (76, .8, .5), (79, 1.6, .5), (41, 2.6, .7), (74, 3.4, .4), (72, 4.2, .4))]
accord((45, 46, 52), 41.2, 7.6, .5, 420); note(33, 43.1, 1.0); note(33, 45.7, 1.0)
t = RET + .3; accord((53, 57, 60), t, 3.6, .55); accord((48, 55, 64), t + 3.2, 4.6, .55); air(t, (fa, do, sol, do), .85, (72, 76, 79, 84, 83, 79, 76))
der = next(m for q in VX["phrases"] for m in q["mots"] if m[0] == "Celui")[1]; P *= (1 - lisse(der - 1.0, der - .75) * (1 - lisse(R["noir"] - .02, R["noir"])))[:, None]; note(45, R["noir"], 1.0); note(76, R["noir"] + .35, .6)
P *= (1 - lisse(R["combat"] - 8.2, R["combat"] - 5.2) * (1 - lisse(RET - .02, RET)))[:, None]

# ———— la pluie, scène par scène
eau = np.interp(T, [0, 2, 3, 12.8, 13, 19.2, 19.4, 25, 26.4, 26.6, 35, 50, 54.6, 54.8, RET - .02, RET, 81, 82, D - 1.4, D - .3], [.9, .8, .5, .5, .8, .8, .0, .0, .5, 1.1, .8, .9, .9, 0, 0, .7, .7, .9, .8, 0])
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
for nom, a, b in (("accroche", 0, 12.9), ("rampe", 12.9, 19.3), ("dimanche", 19.3, 24), ("banc", 24, 35.4), ("école", 35.4, 41), ("dessin", 41, 48.7), ("bande", 50, 54.7), ("combat", 54.8, 71.5), ("retour", 71.6, 81.3), ("fin", 81.4, 86.2)): print(f"  {nom:9s} {f(mix[int(a * SR):int(b * SR)]):5.1f} dB")

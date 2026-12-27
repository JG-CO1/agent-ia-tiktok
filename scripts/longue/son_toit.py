#!/usr/bin/env python3
"""« Le Dernier Prénom », essais du toit : le duel contre Iris, et l'entraînement. Bruitages calculés, plus la funk « Impacto Mandalão » choisie par Gabriel.
  npx tsx scripts/longue/instants-toit.ts > histoires/sorties/longue-prenom-essai2/instants.json
  python3 scripts/longue/son_toit.py duel|entrainement <musique.mp3>   → histoires/sorties/longue-prenom-essai2/<essai>-{bruitages,mixe}.wav
Le MP3 n'est pas dans le dépôt (il est public), les pistes seules non plus. Aucune crête au-dessus de -3 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, cloche, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import coeur, etincelle, gerbe, goutte, limite, mousse, papier, pas, pluie, sonie, tinte, tissu, verre, zero

R = Path("histoires/sorties/longue-prenom-essai2"); QUOI = sys.argv[1]; J = json.load(open(R / "instants.json"))[QUOI]; I = J["I"]; D = float(I["fin"]); N = int(round(D * SR)); T = temps(D)[:N]; MES = 240 / 176; BASSE, REPRISE = 12 * MES, 28 * MES
piste = {k: np.zeros((N, 2)) for k in ("air", "coups", "fins")}; M = np.zeros((N, 2)); F = FS = None
def pose(k, x, t, g=1.0, pan=0.0):
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(piste[k][:, c], x, t, g * v * 1.414)
def morceau(a, z, s, porte=0.0, fin=.02, deb=.008, v=1.0):
    """De a à z (film), la musique prise à l'instant s ; porte 1 = « derrière la porte », ou (p0, p1) : la porte s'ouvre."""
    if F is None: return
    i, n, j = int(a * SR), int((z - a) * SR), int(s * SR); x0, x1 = F[j:j + n], FS[j:j + n]; t = np.arange(len(x0)) / SR; p = np.linspace(*porte, len(x0))[:, None] if isinstance(porte, tuple) else porte
    x = (x0 * (1 - p) + x1 * p * 1.1) * v; x = x[: N - i]; t = t[: len(x)]; M[i:i + len(x)] += x * (np.minimum(1, t / deb) * np.minimum(1, (z - a - t) / fin))[:, None]
if len(sys.argv) > 2:
    F = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[2], "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2); F = F * 10 ** ((-17 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 60, 620, 4) for c in (0, 1)], 1)
eau = np.ones(N); trous = []; creux = []

if QUOI == "duel":
    course = lambda t0, t1, g: [pose("coups", pas(g + 3 * i), t, .34 + .05 * i, -.6 + .1 * i) for i, t in enumerate(np.linspace(t0 + .05, t1 - .16, 5))]
    # jour 30 : il fonce, elle démonte, le talon ferme la porte
    course(0, I["a1"], 11); pose("coups", C.fuse(31, .9, 340, 1700), I["a1"] - .9, .5, -.2)
    pose("coups", C.saisi(), I["a1"], .9); pose("fins", tissu(32, .3, 1300), I["a1"] + .1, .3, .2)
    pose("coups", C.coup(33), I["a2"], .95, .05); pose("fins", gerbe(34, .5, 300), I["a2"] + .02, .25)
    pose("coups", C.fuse(35, .28, 2200, 600), I["a3"] - .26, .5, .1); pose("coups", C.coup(36), I["a3"], .85, -.1); pose("fins", gerbe(37, .7, 260), I["a3"], .4)
    pose("fins", tissu(38, .4, 700), I["a3"] + .2, .35); pose("coups", C.aspire(.5), I["a4"] - .52, .5)
    pose("coups", C.coup_geant(41), I["a4"], 1.1); pose("coups", C.casse(1.1, 42, 26, 60), I["a4"] + .02, .6); pose("coups", C.chute(), I["a4"] + .06, .6); pose("fins", gerbe(43, .9, 200), I["a4"] + .02, .5); pose("fins", C.debris(.8, 16, 44), I["a4"] + .35, .25)
    pose("coups", C.toux(), I["pose"] + .02, .22, -.1)
    # soixante-neuf jours : les coups dans le vide s'accélèrent, puis un seul « ting »
    d = I["face"] - .35 - I["jours"]
    for i in range(17): u = 1 - (1 - i / 17) ** 1.5; t = I["jours"] + .08 + d * u; pose("coups", C.rafale(i % 4), t, .2 + .012 * i, -.3 + .2 * (i % 4)); pose("fins", partiels(900 + 70 * i, .12, [(1, 1, 1), (2.7, .4, .5)], .03), t, .22, .3)
    pose("coups", balaye(d, 51, lambda u: 260 * 9 ** (u / d), .5) * np.linspace(0, 1, int(round(d * SR))) ** 2, I["jours"] + .08, .5)
    pose("coups", C.gants(), I["face"], .95); pose("fins", tinte(1760, 1.2), I["face"], .45, .2)
    # jour 99 : les mêmes coups, arrêtés
    course(I["court"], I["b1"], 61); pose("coups", C.fuse(81, .9, 340, 1900), I["b1"] - .9, .5, -.2)
    pose("coups", C.saisi(), I["b1"], .9); pose("fins", tissu(82, .3, 1500), I["b1"] + .08, .35)
    for k, g, a in (("b2", 83, .9), ("b3", 86, 1.0)): pose("coups", C.gants(), I[k], a); pose("coups", C.coup(g), I[k], .55); pose("coups", C.fuse(g + 1, .26, 2000, 600), I[k] - .25, .4, .1)
    pose("fins", gerbe(88, .7, 260), I["b3"], .35); pose("coups", C.aspire(.6), I["b4"] - .62, .6)
    pose("coups", C.pilier(91), I["b4"], .95); pose("coups", C.basse(.9, 130, 34, .05, .3, 2.4), I["b4"], .9); pose("coups", C.casse(1.0, 92, 24, 58), I["b4"] + .03, .5); pose("fins", gerbe(93, .8, 200), I["b4"] + .02, .4)
    pose("coups", C.tremble(.55), I["b4"] + .12, .3); pose("coups", C.fuse(94, .34, 500, 2400), I["pousse"], .7); pose("coups", C.gants(), I["pousse"], .6)
    # à lui : quatre coups sur le temps, chacun plus lourd
    for i, k in enumerate(("r1", "r2", "r3", "r4")): pose("coups", C.coup_geant(101 + 7 * i), I[k], .85 + .07 * i, .1); pose("coups", C.coup(102 + 7 * i), I[k], .5); pose("fins", gerbe(103 + 7 * i, .5, 300), I[k] + .02, .25 + .04 * i, .2); pose("coups", C.fuse(104 + 7 * i, .24, 500, 2300), I[k] - .24, .4, -.2) if i else None
    pose("coups", C.racle(.85), I["r4"] + .16, .6, .3); pose("fins", gerbe(131, 1.0, 420), I["r4"] + .18, .5, .3); pose("coups", C.pas_geant(132)[: int(.5 * SR)], I["stop"] - .1, .4, .4)
    pose("fins", tissu(133, .45, 700), I["stop"] + .12, .3, .2); pose("fins", tinte(2349.3, 1.0), I["stop"] + .1, .3, .3)
    pose("coups", C.saute(), I["dash"], .75, -.3); pose("coups", C.fuse(141, .34, 400, 2600), I["dash"], .6, .3)
    for i, k in enumerate(("e1", "e2", "e4", "e5")): pose("coups", C.coup(151 + 5 * i), I[k], .95 + .04 * i, -.1 + .08 * i); pose("coups", C.rafale(i), I[k], .5); pose("fins", gerbe(152 + 5 * i, .4, 320), I[k], .2)
    pose("fins", tissu(171, .32, 1700), I["e3"] - .04, .7, .2); pose("coups", C.basse(.3, 120, 60, .02, .07), I["e3"], .5)
    # le direct : l'air s'en va, deux battements de cœur, un trou, puis tout
    pose("coups", coeur(), I["lent"] + .22, .85); pose("coups", coeur(), I["lent"] + .98, .95); pose("coups", C.ciel(1.6), I["direct"] - 1.66, .55); pose("fins", tissu(181, 1.1, 420), I["lent"] + .1, .3, .2)
    pose("coups", C.coup_geant(191), I["direct"], 1.2); pose("coups", C.mur_geant(), I["direct"], .8); pose("coups", C.basse(1.6, 150, 28, .09, .55, 2.6), I["direct"], 1.0); pose("fins", papier(), I["page"], .7); pose("coups", C.fuse(192, .55, 2800, 420), I["vol"], .85, .4)
    pose("coups", C.pilier(201), I["tank"], 1.0, .4); pose("fins", partiels(174, 1.3, [(1, 1, 1), (1.52, .8, .8), (2.31, .6, .6), (3.7, .4, .4), (5.1, .3, .3)], .35), I["tank"], .7, .4); pose("fins", verre(202, .9, 30), I["tank"], .3, .4)
    for i, (t, v) in enumerate(((0, 1.0), (.18, .8), (.45, .6))): pose("fins", gerbe(211 + 3 * i, 1.5, 160 + 60 * i), I["tank"] + t, v, .4 - .2 * i)
    pose("coups", C.mur_geant(), I["mur"], .9, .5); pose("fins", C.debris(1.2, 24, 221), I["mur"] + .2, .35, .4); pose("fins", mousse(1.8, 222), I["tank"] + .3, .7, .1)
    pose("fins", gerbe(231, .8, 420), I["eau"] + .12, .45, -.2); pose("fins", tissu(232, .5, 600), I["eau"] + .3, .2); pose("fins", salle(goutte(620, .3), .6, 2.4, 4000, 1.4), 19.35, .3, .4); pose("fins", salle(goutte(790, .3), .6, 2.4, 4000, 1.4), 19.66, .24, -.3)
    eau = np.interp(T, [0, I["a4"], I["a4"] + .1, I["pose"], I["lent"], I["lent"] + .3, I["direct"] - .12, I["direct"], I["vol"], D - .4, D], [.8, .8, .5, 1, .8, .22, .0, .3, .9, 1, .2])
    trous = [(I["face"] + .28, I["court"], .3, .06), (I["r1"] - .1, I["r1"] - .003, 0, .003), (I["direct"] - .12, I["direct"] - .003, 0, .003)]
    # la funk : étouffée quand il perd, elle s'ouvre jour après jour, la basse entre sur son premier coup
    q = BASSE - I["r1"]; morceau(0, I["a4"], 20 * MES, .85, .02, .05, .8); morceau(I["jours"], I["face"], I["jours"] + q, (1, .25), .05, .1, .85); morceau(I["court"], I["r1"] - .1, I["court"] + q, (.6, 0), .015, .05, .85)
    morceau(I["r1"], I["stop"] + .08, BASSE, fin=.08); morceau(I["stop"] + .2, I["dash"], BASSE + I["stop"] + .2 - I["r1"], 1, .03, .1, .6); morceau(I["e1"], I["lent"] + .1, 20 * MES, fin=.1)
    morceau(I["lent"] + .5, I["direct"] - .35, 8 * MES, 1, .3, .4, .35); morceau(I["vol"], I["eau"], REPRISE, fin=.25); morceau(I["eau"], D, REPRISE + I["eau"] - I["vol"], 1, .5, .2, .5)
    creux = [(I["a4"], .5), (I["b4"], .5), (I["vol"], .3)] + [(I[k], .42) for k in ("r1", "r2", "r3", "r4")] + [(I[k], .3) for k in ("e1", "e2", "e4", "e5")] + [(I["tank"], .5), (I["mur"], .4)]

if QUOI == "entrainement":
    TOLE = [(1, 1, 1), (1.47, .7, .8), (2.09, .6, .6), (2.56, .5, .5), (3.4, .35, .3), (4.6, .25, .2)]
    def frotte(g, d): t = temps(d); return filtre(blanc(len(t), g), 1800, 7500) * (.55 + .45 * np.sin(2 * np.pi * 34 * t)) * cloche(t, d) ** .5
    def seaux(g, eau): x = zero(.4); ajoute(x, partiels(640 + 40 * (g % 3), .25, [(1, 1, 1), (2.4, .5, .5)], .03), 0, .25); (ajoute(x, goutte(520 + 90 * (g % 4), .2), .03, .5) if eau else None); return x
    def mamie_balai(t, g): pose("coups", C.fuse(g, .2, 420, 1900), t - .18, .55, .1)
    def ting(t): pose("fins", tinte(1975.5, 1.3), t, .9, .25)
    # la craie, sur l'ombre qui n'en finit pas
    pose("fins", frotte(11, .6), I["craie"], .6, -.3); pose("coups", C.claque(12, .05, 900, 5000, .01), I["craie"] + .6, .5, -.3); pose("fins", tissu(13, .9, 500), .85, .3)
    pose("coups", C.gants(), 2.25, .4)
    # porter : raté (l'eau redescend sans lui), presque, réussi
    for i in range(6): t = I["p1"] + .02 + .17 * i; pose("coups", pas(21 + 2 * i, False), t, .5, -.3 + .1 * i); pose("fins", seaux(i, True), t + .04, .5, -.3 + .1 * i)
    pose("coups", C.claque(41, .08, 500, 3200, .015), I["bute"], .9); pose("coups", C.chute(), I["bute"] + .22, .9); pose("fins", gerbe(42, 1.1, 220), I["bute"] + .18, .9)
    for i in range(5): t = I["bute"] + .38 + .13 * i; pose("coups", C.rafale(i % 4), t, .5 - .05 * i, .1 - .15 * i); pose("fins", gerbe(43 + i, .5, 320), t, .34, -.1 * i); pose("fins", partiels(700 - 60 * i, .3, TOLE, .05), t + .05, .5, .2 - .2 * i)
    for i in range(2): t = I["p9"] + .05 + .4 * i; pose("coups", pas(61 + 2 * i, False), t, .55, -.1 + .1 * i); pose("fins", seaux(i, True), t + .05, .5); pose("coups", C.souffle(63 + i, .26), t + .14, .22)
    pose("coups", C.chute(), I["assis"] + .4, .5); pose("fins", seaux(5, True), I["assis"] + .1, .8); pose("coups", C.toux(), I["assis"] + .2, .12)
    for i in range(10): t = I["p20"] + .0 + .108 * i; pose("coups", pas(71 + 2 * i, False), t, .42 + .02 * i, -.4 + .09 * i)
    pose("coups", C.fuse(91, 1.0, 320, 1900), I["p20"], .45); pose("coups", C.basse(.4, 120, 58, .03, .1), I["haut"] + .05, .6); pose("fins", salle(goutte(700, .3), .5, 1.6, 5000, .8), I["haut"] + .26, .5, .2)
    for k in ("m6", "m4"): pose("fins", balaye(.36, 101, lambda u: 2200 * np.exp(-u / .14) + 240, .5) * cloche(temps(.36), .36), I[k] + .07, .6); pose("fins", frotte(102, .27), I[k] + .4, .7, -.2); pose("coups", C.claque(103, .05, 900, 5000, .01), I[k] + .67, .5)
    # frapper : « poc », puis la tôle, puis la cloche entière et l'eau
    pose("coups", C.claque(111, .05, 500, 2600, .012), I["c21"], .8, .2); pose("fins", partiels(392, .22, [(1, 1, 1), (2.3, .3, .4)], .035), I["c21"], .8, .2); pose("coups", C.souffle(112, .22), I["c21"] + .14, .45)
    for i, t in enumerate(I["c26"]): pose("coups", C.coup(121 + 5 * i), t, .85 + .06 * i, .2); pose("fins", partiels(220 - 18 * i, .5, TOLE, .09), t, .8, .2)
    pose("coups", C.aspire(.55), I["c30"] - .58, .6)
    pose("coups", C.coup_geant(141), I["c30"], 1.1, .1); pose("fins", partiels(98, 2.0, TOLE, .8), I["c30"], 1.1, .2); pose("fins", partiels(196.5, 1.4, TOLE, .5), I["c30"], .6, .3); pose("coups", C.basse(1.1, 140, 34, .06, .35, 2.5), I["c30"], .9); pose("fins", gerbe(142, 1.2, 260), I["c30"] + .1, .7, .3)
    for i in range(5): pose("fins", gerbe(151 + 2 * i, .5, 380), I["c30"] + .55 + .07 * i, .3, -.3 + .15 * i)
    # écouter : « ting », et le balai arrive
    for k in ("t45", "t70", "t88"): ting(I[k])
    for k in ("b45", "b70"): mamie_balai(I[k], 161); pose("coups", C.bonk(), I[k], 1.0, .05); pose("coups", C.claque(162, .06, 700, 4200, .012), I[k], .8); pose("coups", C.souffle(163, .2), I[k] + .16, .3)
    for i, k in enumerate(("a70", "a88", "b88", "c88")): mamie_balai(I[k], 171 + i); pose("fins", tissu(175 + i, .3, 1500), I[k] - .04, .6, -.2 + .15 * i)
    pose("coups", C.basse(.3, 120, 60, .02, .07), I["b88"] + .2, .5); mamie_balai(I["prise"], 181); pose("coups", C.saisi(), I["prise"], 1.2); pose("coups", C.gants(), I["prise"], .7); pose("coups", C.tremble(.5), I["prise"] + .06, .3)
    # l'assiette : un petit bruit de porcelaine, et c'est tout
    pose("fins", tissu(191, .9, 500), I["fin1"], .35, -.2); pose("fins", partiels(1480, .5, [(1, 1, 1), (2.32, .6, .6), (3.9, .3, .4)], .07), I["assiette"], .9, -.1); pose("coups", C.claque(192, .03, 1500, 8000, .006), I["assiette"], .6); pose("coups", C.gants(), I["assiette"] + .38, .9)
    cage = lambda a, z, h, b: np.interp(T, [a - .02, a, z, z + .02], [h, b, b, h]); eau = np.minimum(cage(I["p1"], I["m6"], 1, .18), np.interp(T, [I["c30"], I["c30"] + .5, I["m4"], I["e45"] - .1, I["e45"], I["prise"], I["fin1"], D - .3, D], [1, 1.5, 1, 1, .5, .5, .9, .9, .2]))
    trous = [(I["c30"] - .11, I["c30"] - .003, 0, .003)] + [(I[k] - .07, I[k] - .003, .25, .02) for k in ("t45", "t70", "t88")]
    # la funk : la montée accompagne les seaux et les poings, la basse entre quand l'eau saute ; elle se tait pour le « ting »
    q = BASSE - I["c30"]; morceau(0, I["p1"], q, (1, .7), .03, .05, .8); morceau(I["p1"], I["p20"], I["p1"] + q, .75, .03, .03, .75); morceau(I["p20"], I["m6"], I["p20"] + q, (.5, .1), .03, .03, .85); morceau(I["m6"], I["f21"], I["m6"] + q, .8, .03, .03, .7); morceau(I["f21"], I["c30"] - .11, I["f21"] + q, (.5, 0), .015, .03, .9)
    morceau(I["c30"], I["e45"], BASSE, fin=.12); morceau(I["b45"], I["e70"], I["b45"] + q, 1, .1, .02, .8); morceau(I["b70"], I["e88"], I["b70"] + q, 1, .1, .02, .8); morceau(I["a88"], I["prise"], I["a88"] + q, fin=.03); morceau(I["prise"] + .3, I["assiette"] - .1, I["prise"] + .3 + q, 1, .3, .1, .55); morceau(I["assiette"] + .36, D, BASSE, fin=.12)
    creux = [(t, .3) for t in I["c26"]] + [(I["c30"], .5), (I["b45"], .4), (I["b70"], .4), (I["prise"], .3)]

for c in (0, 1): piste["air"][:, c] = pluie(D, 1200 + 10 * c, c)[:N] * .055 * eau
b = filtre(blanc(N, 1230), 40, 160) * .5 * eau + sum(osc(D, f)[:N] * a for f, a in ((100, .012), (200, .008))) * eau
for c in (0, 1): piste["air"][:, c] += b * .12
sfx = piste["coups"] + piste["fins"]
for a, z, reste, f in trous: sfx = sfx * np.interp(T, [a - f, a, z, z + f], [1, reste, reste, 1])[:, None]
bruit = sfx * .45 + piste["air"]; d = np.ones(N)
for t, p in creux: d *= 1 - p * np.where(T >= t - .004, np.exp(-np.maximum(T - t, 0) / .14), 0)
mix = bruit + M * d[:, None] * 1.3
G = 10 ** ((-14.5 - sonie(mix)) / 20); mix = limite(mix * G); bruit = limite(bruit * G); ecrit(R / f"{QUOI}-bruitages.wav", bruit, None); ecrit(R / f"{QUOI}-mixe.wav", mix, None)
f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print(f"{QUOI} : {len(mix) / SR:.2f} s, sonie {sonie(mix):.1f} LUFS, crête {20 * np.log10(np.abs(mix).max()):.2f} dBFS ; par seconde :", [round(f(mix[int(a * SR):int((a + 1) * SR)])) for a in range(int(D))])

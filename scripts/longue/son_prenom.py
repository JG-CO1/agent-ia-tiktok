#!/usr/bin/env python3
"""« Le Dernier Prénom », premier combat (Maël contre Monsieur Minuit) : tous les bruitages calculés, plus la funk « Impacto Mandalão » choisie par Gabriel.
  npx tsx scripts/longue/instants-prenom.ts > histoires/sorties/longue-prenom-essai1/instants.json
  python3 scripts/longue/son_prenom.py <musique.mp3>   → histoires/sorties/longue-prenom-essai1/{bruitages,mixe}.wav
Le MP3 n'est pas dans le dépôt (il est public), les pistes seules non plus. Aucun mot, aucun échantillon extérieur.
Règles : un impact = une basse courte et profonde + un claquement sec + la matière qui casse ; un vrai silence juste avant (ou après) le coup ; aucune crête au-dessus de -3 dBFS."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, lisse, osc, partiels, salle, sat, temps
import sons_combat as C

R = Path("histoires/sorties/longue-prenom-essai1"); J = json.load(open(R / "instants.json")); I, F12, B = J["I"], J["F12"], J["B"]; D = float(json.load(open(R / "minutage.json"))["duree"]); N = int(round(D * SR)); T = temps(D)[:N]
zero = lambda d: np.zeros(int(round(d * SR)))
piste = {k: np.zeros((N, 2)) for k in ("air", "coups", "fins")}
def pose(k, x, t, g=1.0, pan=0.0):
    """Pose un son mono à l'instant t, volume g, pan -1 (gauche) à 1 (droite)."""
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(piste[k][:, c], x, t, g * v * 1.414)

# ---------------------------------------------------------------- Les sons de la série
def tinte(f=2349.3, d=1.6, g=1.0):
    """La médaille : un seul « ting », clair et froid."""
    x = partiels(f, d, [(1, 1, 1), (2.76, .5, .5), (5.4, .28, .28), (1.004, .5, 1)], .42) * att(temps(d), .001); ajoute(x, C.claque(501, .02, 5000, 12000, .003), 0, .3); return salle(x * g, .35, 1.8, 7000, .6)
def medailles(n, d, g, serre=1.0):
    r = np.random.default_rng(g); x = zero(d + .3)
    for i in range(n): ajoute(x, partiels(2600 + 2600 * r.random(), .3, [(1, 1, 1), (2.7, .4, .5)], .05 + .05 * r.random()), d * r.random() ** serre, .15 + .35 * r.random())
    return x
def bourdon(f, d, k=1.0):
    """La cloche de minuit : un bourdon grave de cathédrale, posé sur un coup."""
    P = [(.5, .75, 1.5), (1, 1, 1), (1.19, .7, .8), (1.5, .45, .55), (2, .8, .5), (2.52, .35, .32), (3.01, .3, .24), (4.1, .2, .16), (5.4, .12, .1)]
    x = partiels(f, d, P, .95 * k) * att(temps(d), .0015); ajoute(x, C.claque(int(f * 7), .06, 900, 5200, .012), 0, 1.3); return salle(x, .4, 2.6, 2600, .8)
def goutte(f=900, d=.22):
    t = temps(d); return osc(d, lambda t: f * (1 + 1.5 * np.exp(-((t - .05) / .02) ** 2)) + 700 * t) * att(t, .002) * expo(t, .035)
def gerbe(g, d=.7, grave=300):
    t = temps(d); x = filtre(blanc(len(t), g), grave, 5200) * att(t, .008) * expo(t, d * .22); ajoute(x, balaye(d, g + 1, lambda u: 2600 * np.exp(-u / .2) + 420, .8) * expo(t, d * .3), 0, .9)
    r = np.random.default_rng(g)
    for i in range(9): ajoute(x, goutte(600 + 1100 * r.random()), .08 + (d - .3) * r.random(), .16)
    return x
def verre(g, d=1.3, n=70):
    """Une vitrine entière : le claquement, puis la pluie de morceaux."""
    r = np.random.default_rng(g); x = zero(d + .2); ajoute(x, C.claque(g, .09, 2200, 11000, .014), 0, 1.3); ajoute(x, C.claque(g + 1, .14, 500, 3200, .03), 0, .7); ajoute(x, filtre(blanc(int(.5 * SR), g + 2), 3500, 12000) * expo(temps(.5), .1), 0, .7)
    for i in range(n): u = r.random() ** 1.9; ajoute(x, partiels(2300 + 5200 * r.random(), .16, C.FER, .012 + .03 * r.random()), .01 + d * u, (1 - .7 * u) * (.12 + .3 * r.random()))
    return salle(x, .22, 1.2, 7000, .3)
def etincelle(g, d=.28):
    t = temps(d); r = np.random.default_rng(g); h = (r.random(int(d * 90) + 2) > .45).astype(float); m = np.interp(t, np.arange(len(h)) / 90, h); return (filtre(blanc(len(t), g + 1), 1800, 9000) * .8 + .5 * osc(d, 100, "scie") * osc(d, 3100)) * m * expo(t, d * .5)
def arrache(i):
    """Une lettre de néon arrachée, puis avalée : ça grésille, ça monte, ça disparaît."""
    d = .46; x = zero(d + .1); ajoute(x, etincelle(520 + i, .2), 0, .8); ajoute(x, balaye(d, 530 + i, lambda u: (500 + 130 * i) * 6 ** (u / d), .4) * cloche(temps(d), d) ** .7, 0, .9); ajoute(x, osc(d, lambda t: (392, 440, 523.25, 587.33)[i] * 2 ** (t / d)) * cloche(temps(d), d) * .35, 0, 1); return x
def pluie(d, g, cote):
    """La pluie : un lit large et doux, et des gouttes proches."""
    r = np.random.default_rng(g); n = int(d * SR); x = filtre(blanc(n, g), 900, 7500) * .5 + filtre(blanc(n, g + 1), 220, 900) * .35
    for i in range(int(d * 26)): ajoute(x, goutte(700 + 1500 * r.random(), .1), d * r.random(), .1 + .3 * r.random() ** 3)
    return x
def mousse(d, g): n = int(d * SR); r = np.random.default_rng(g); m = np.interp(np.arange(n) / SR, np.arange(0, d + .02, .012)[: int(d / .012) + 1], r.random(int(d / .012) + 1) ** 5); return filtre(blanc(n, g + 1), 2600, 11000) * (m + .12) * lisse(temps(d)[:n] / .3) * np.minimum(1, (d - temps(d)[:n]) / .5)
def tissu(g, d=.4, f=900): t = temps(d); return balaye(d, g, lambda u: f * (1 + 1.2 * np.sin(np.pi * u / d)), .7) * cloche(t, d) ** 1.3
def pas(g, eau=True): x = zero(.4); ajoute(x, C.basse(.2, 120, 66, .02, .045, 1.6), 0, .7); ajoute(x, C.claque(g, .05, 500, 3200, .01), 0, .6); (ajoute(x, gerbe(g + 1, .35, 700), 0, .28) if eau else None); return x
def papier(): x = zero(.5); ajoute(x, C.claque(541, .12, 700, 7000, .02), 0, 1); ajoute(x, balaye(.4, 542, lambda u: 5200 * np.exp(-u / .12) + 900, .6) * expo(temps(.4), .1), 0, .7); return x
def coeur(): return C.plongeon(1.4)
def grince(d=.9): t = temps(d); return sum(osc(d, lambda t, m=m: f * (1 - .35 * t / d) * (1 + .02 * np.sin(TAU * 13 * t + m))) * a for m, (f, a) in enumerate(((310, 1), (467, .6), (811, .4)))) * lisse(t / .15) * (.5 + .5 * np.sin(TAU * 17 * t)) * np.minimum(1, (d - t) / .05)

# ---------------------------------------------------------------- La pose, dans l'ordre de l'image
for i in range(4): pose("fins", arrache(i), .05 + .24 * i, .55, -.5 + .2 * i)
pose("fins", tinte(1760, 1.4), I["hap"], .5, .2); pose("coups", C.basse(.5, 90, 44, .05, .16), I["hap"], .5)
pose("fins", tissu(551, .5, 700), 1.7, .22, .3); pose("coups", C.gants(), I["tasse"], .55, -.2); pose("coups", C.souffle(552, .2), I["yeux"] + .2, .2)
for i, t in enumerate(np.linspace(I["court"], I["c1"] - .12, 9)): pose("coups", pas(560 + 3 * i), t, .34 + .04 * i, -.7 + .08 * i)
pose("fins", gerbe(590, 1.7, 260) * 1.0, I["court"] + .45, .34, -.3); pose("coups", C.fuse(591, 1.0, 320, 1700), I["c1"] - 1.0, .5, -.2)
# le premier coup : énorme. Puis une demi-seconde de rien : un doigt a suffi.
pose("coups", C.coup_geant(601), I["c1"], 1.05); pose("fins", gerbe(604, 1.4, 180), I["c1"] + .3, .6)
pose("fins", tissu(605, .35, 1200), I["lache"], .3, .2)
for i, t in enumerate(F12): pose("coups", C.rafale(i % 4) if i < 11 else C.coup(611), t, .55 + .02 * i if i < 11 else .95, -.15 + .1 * (i % 4)); pose("fins", medailles(3, .1, 620 + i), t + .01, .1, .3)
pose("fins", tinte(2349.3, 2.0), I["ting"], .85, .15); pose("fins", tissu(631, .8, 420), I["penche"], .3, .2); pose("coups", C.aspire(.62), I["pich"] - .64, .34)
# la pichenette : la page de manga
pose("coups", C.coup_geant(641), I["pich"], 1.15); pose("coups", C.basse(1.1, 130, 30, .08, .34, 2.6), I["pich"], .9); pose("fins", papier(), I["page"], .8)
pose("coups", C.fuse(651, .9, 2600, 500), I["vol"], .75, .4); pose("coups", C.pas_geant(652)[: int(.7 * SR)], I["vol"], .5)
for t, g, a in ((I["v2"], 661, .95), (I["v3"], 671, .95), (I["tram"], 681, .75)): pose("fins", verre(g), t, a, -.3); pose("coups", C.pilier(g), t, .55, -.3)
pose("coups", C.chute(), I["sol"], .85, -.3); pose("coups", C.racle(.9), I["sol"] + .02, .4, -.3); pose("fins", gerbe(685, .9, 260), I["sol"], .5, -.4); pose("fins", mousse(4.2, 690), I["sol"] + .2, .34, -.2)
pose("coups", C.toux(), I["pousse"] - .1, .16, -.1); pose("fins", tissu(692, .4, 800), I["genou"], .25); pose("coups", pas(693), I["debout"], .4)
for i in range(6): pose("fins", etincelle(700 + 2 * i, .16), 15.2 + .42 * i, .16, .1)
pose("fins", etincelle(715, .4), I["lettre"], .7); pose("coups", C.gants(), I["lettre"], .85); pose("fins", osc(1.0, lambda t: 220 * (1 + .5 * lisse(t / .12))) * expo(temps(1.0), .3), I["lettre"], .16)
pose("coups", C.saute(), I["repart"], .75, -.5)
for k in range(8): t = I["mur"] + (k + .4) / 8 * (I["quitte"] - I["mur"]); pose("coups", pas(720 + k, False), t, .5, -.6 + .12 * k); pose("fins", C.debris(.3, 5, 730 + k), t, .18, -.6 + .12 * k)
pose("coups", C.fuse(741, .66, 380, 2200), I["quitte"], .75, -.1)
# l'uppercut : le chapeau s'envole, et tout s'arrête
pose("coups", C.coup_geant(751), I["upper"], 1.2); pose("coups", C.basse(1.0, 150, 34, .06, .3, 2.6), I["upper"], .8); pose("fins", tissu(752, .8, 1500), I["upper"] + .06, .34, .1); pose("coups", pas(753)[: int(.25 * SR)], I["repose"], .3, .3)
pose("fins", salle(goutte(620, .3), .6, 2.4, 4000, 1.4), 22.25, .16, -.4); pose("fins", salle(goutte(760, .3), .6, 2.4, 4000, 1.4), 22.9, .12, .5)
pose("fins", salle(gerbe(761, .5, 420), .3, 1.6, 4000, .5), I["chapeau"], .55, .1); pose("coups", C.basse(.5, 80, 40, .04, .15), I["chapeau"], .4)
pose("fins", medailles(26, .5, 765, .7), I["tourne"] - .05, .2, .2); pose("coups", C.aspire(.62), B[0] - .64, .75)
# les douze coups : une cloche, un poing, la rue qui s'ouvre d'un cran de plus
for i, t in enumerate(B[:11]):
    suite = B[i + 1] - t; k = float(np.clip(suite / 1.3, .32, 1)); pose("coups", bourdon((98.0, 98.0, 98.0, 98.0, 103.83, 103.83, 110.0, 110.0, 116.54, 116.54, 123.47)[i], 3.2 * k + .6, k), t, .52); pose("coups", C.coup_geant(800 + 7 * i), t, .66); pose("coups", C.casse(.9, 900 + 7 * i, 14 + i, 66 - 2 * i), t + .03, .3 + .02 * i, .25); pose("fins", gerbe(960 + i, .6, 300), t + .02, .22, .2); pose("fins", C.debris(.5, 12, 980 + i), t + .3, .16, .3)
    if i > 1: pose("fins", verre(1000 + 3 * i, .7, 26), t + .05, .2, .5)
    if suite > .5: pose("coups", C.fuse(1040 + i, min(.5, suite * .5), 300, 1500), B[i + 1] - min(.5, suite * .5), .4, -.2)
# le douzième, au ralenti : plus d'air, un cœur, tout qui monte, une image de silence, puis la plus grosse cloche
pose("coups", coeur(), 33.35, .9); pose("coups", coeur(), 34.4, .9); pose("coups", C.ciel(2.0), B[11] - 2.12, .62)
pose("coups", bourdon(65.41, 6.0, 1.7), B[11], 1.0); pose("coups", C.mur_geant(), B[11], 1.0); pose("coups", C.coup_geant(1101), B[11], 1.1); pose("coups", C.basse(2.2, 150, 27, .1, .7, 2.6), B[11], 1.0); pose("coups", C.fuse(1102, .7, 2200, 300), B[11] + .07, .6, .5); pose("coups", C.chute(), B[11] + .62, .7, .5)
pose("fins", grince(.9), J["T_CHUTE"] - .12, .12, .5); pose("coups", C.mur_geant(), J["T_SOL"], .95, .35); pose("fins", verre(1111, 1.5), J["T_SOL"], .6, .4); pose("coups", bourdon(73.42, 4.5, 1.2), J["T_SOL"], .7, .35); pose("fins", C.debris(1.6, 26, 1112), J["T_SOL"] + .2, .3, .4)
for i, t in enumerate(np.arange(38.5, 41.3, .47)): pose("coups", pas(1120 + 3 * i), t, .42, -.4 + .1 * i); pose("fins", medailles(7, .2, 1140 + i), t + .03, .2, -.4 + .1 * i)
pose("coups", C.saisi(), 41.62, .7, .1); pose("fins", tissu(1151, .3, 1100), 41.62, .4); pose("coups", C.tremble(1.0), 41.8, .35); pose("fins", medailles(9, .18, 1152), 41.7, .25, .1)
pose("fins", tinte(2349.3, 2.2), 43.05, .8, .2)

# ---------------------------------------------------------------- La pluie, qui s'arrête avec le temps
g = np.interp(T, [0, 4.95, 5.0, 5.55, 6.1, I["pich"] - .05, I["pich"], I["vol"], I["upper"], I["upper"] + .05, I["chapeau"], I["chapeau"] + .12, 33.0, 33.6, B[11] - .12, B[11] + .3, 38.0, D - .5, D], [1, 1, 0, 0, .8, .8, 0, .7, .7, 0, 0, 1, .8, .1, 0, .8, 1.15, 1.0, .0])
for c in (0, 1): piste["air"][:, c] = pluie(D, 1200 + 10 * c, c)[:N] * .055 * g
b = filtre(blanc(N, 1230), 40, 160) * .5 * g + sum(osc(D, f)[:N] * a for f, a in ((100, .012), (200, .008), (3000, .0012))) * g
for c in (0, 1): piste["air"][:, c] += b * .12

# les silences : une demi-seconde après le premier coup, une image avant le douzième, et tout le temps du chapeau
def trou(x, a, b0, reste, f=.03): return x * np.interp(T, [a - f, a, b0, b0 + f], [1, reste, reste, 1])[:, None]
sfx = piste["coups"] + piste["fins"]; sfx = trou(sfx, I["c1"] + .42, I["c1"] + .56, .1, .12); sfx = trou(sfx, I["upper"] + .62, I["upper"] + .72, .55, .1) if False else sfx; sfx = trou(sfx, B[11] - .1, B[11] - .003, 0, .003); bruit = sfx * .45 + piste["air"]

# ---------------------------------------------------------------- La funk
def sonie(x):
    r = subprocess.run(["ffmpeg", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=x.astype("<f4").tobytes(), capture_output=True).stderr.decode(); return float(re.search(r"I:\s+(-?[\d.]+)", r[r.rfind("Summary"):]).group(1))
def limite(x, crete=.70):
    """Limiteur à anticipation (4 ms), crête à -3,1 dBFS."""
    p = np.abs(x).max(axis=1); w = int(.004 * SR); m = p.copy()
    for s in (1, 2, 4, 8, 16, 32, 64, 48): m = np.maximum(m, np.maximum(np.concatenate([m[s:], np.zeros(s)]), np.concatenate([np.zeros(s), m[:-s]])))
    g = np.minimum(1, crete / np.maximum(m, 1e-9)); k = np.hanning(2 * w + 1); k /= k.sum(); g = np.convolve(np.pad(g, w, mode="edge"), k, "valid"); return np.clip(x * g[:, None], -crete, crete)
mix = bruit
if len(sys.argv) > 1:
    F = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2); F = F * 10 ** ((-17 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 60, 620, 4) for c in (0, 1)], 1); M = np.zeros((N, 2)); MES = 240 / 176; BASSE, REPRISE = 12 * MES, 28 * MES
    def morceau(a, z, s, porte=0.0, fin=.02, deb=.008, v=1.0):
        """De a à z (film), le morceau pris à l'instant s ; porte 1 = « derrière la porte »."""
        i, n, j = int(a * SR), int((z - a) * SR), int(s * SR); x = (F[j:j + n] * (1 - porte) + FS[j:j + n] * porte * 1.1) * v; t = np.arange(len(x)) / SR; M[i:i + len(x)] += x * (np.minimum(1, t / deb) * np.minimum(1, (z - a - t) / fin))[:, None]
    q = BASSE - F12[0]                                              # la montée, la basse entre sur le premier coup de la rafale
    morceau(0, I["c1"], q, v=.9, deb=.05); morceau(I["c1"] + .56, F12[0] - .06, I["c1"] + .56 + q, 1, .02, .1, .8); morceau(F12[0], F12[11] + .32, BASSE, fin=.12); morceau(I["ting"] + .5, I["pich"] - .16, 20 * MES, 1, .03, .3, .55)
    morceau(I["pich"], I["sol"] + .85, REPRISE, fin=.3); morceau(I["sol"] + .85, I["lettre"], REPRISE + I["sol"] + .85 - I["pich"], 1, .02, .3, .7)
    a = I["lettre"]; morceau(a, I["upper"] + .1, 32 * MES, fin=.05)            # elle repart quand il remet sa lettre, et se coupe net avec le chapeau
    morceau(B[0], 33.0, BASSE, fin=.35); morceau(33.0, B[11] - .75, BASSE + 33.0 - B[0], 1, .35, .35, .55)  # les douze coups ; puis étouffée, puis plus rien
    json.dump({"entrees": [0, F12[0], I["pich"], a, B[0]]}, open(R / "funk.json", "w")); ecrit(R / "musique.wav", M, None)
    # la funk s'efface un instant sous chaque gros coup (le coup reste devant)
    d = np.ones(N)
    for t, p in [(I["c1"], .5), (I["pich"], .55), (I["upper"], .5)] + [(t, .5) for t in B]: d *= 1 - p * np.where(T >= t - .004, np.exp(-np.maximum(T - t, 0) / .16), 0)
    mix = bruit + M * d[:, None] * 1.3
L = sonie(mix); G = 10 ** ((-14.5 - L) / 20); mix = limite(mix * G); bruit = limite(bruit * G); ecrit(R / "bruitages.wav", bruit, None); ecrit(R / "mixe.wav", mix, None)
f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); e = lambda x, a, z: f(x[int(a * SR):int(z * SR)])
print(f"sonie {sonie(mix):.1f} LUFS, crête {20 * np.log10(np.abs(mix).max()):.2f} dBFS ; niveaux (dB) :", {n: round(e(mix, a, z), 1) for n, a, z in (("ouverture", 0, 1.1), ("sprint", 3.3, 4.9), ("coup 1", 5, 5.3), ("silence 1", 5.45, 5.55), ("rafale", 7.3, 10), ("ting", 10.45, 10.9), ("boum", 12.55, 13), ("mousse", 15.4, 17.4), ("mur", 19, 20.4), ("chapeau", 21.6, 23.5), ("cloches", 25.2, 33), ("ralenti", 33.7, 35.2), ("trou", B[11] - .09, B[11] - .01), ("12", 36, 36.6), ("fin", 41, 44))})

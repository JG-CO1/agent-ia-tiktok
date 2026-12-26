"""Short « Petit rugissement ? » : tous les bruitages, calculés (scripts/longue/synthe.py), et le montage du cri de Gaston (vraie voix créée avec ElevenLabs, voir cri_gaston.py) en trois forces, doublé d'une basse courte.
Écrit video/public/sfx/lionceau/*.wav et video/histoire/blocs/conte/lionceau/durees.json. python3 scripts/lots/sons_lionceau.py"""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, "scripts/longue")
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, osc, partiels, salle, sat, temps
OUT = Path("video/public/sfx/lionceau"); CRI = Path("scripts/lots/cri"); D = {}
zero = lambda d: np.zeros(int(round(d * SR))); bruit = lambda d, g: blanc(int(round(d * SR)), g)
def pose(n, x, crete=.708): D[n] = round(ecrit(OUT / f"{n}.wav", x, crete), 3)
def lit(k): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(CRI / f"{k}.mp3"), "-ar", str(SR), "-ac", "1", "-f", "f32le", "-"], capture_output=True, check=True).stdout, dtype="<f4").astype(float)
def prise(k, a, b, mont=.004, fond=.05): x = lit(k)[int(a * SR):int(b * SR)].copy(); n, m = int(mont * SR), int(fond * SR); x[:n] *= np.linspace(0, 1, n); x[-m:] *= np.linspace(1, 0, m); return x / np.abs(x).max()
def basse(d, f0, f1, tenue): t = temps(d); return sat(osc(d, lambda t: f1 + (f0 - f1) * np.exp(-t / .045)) * att(t, .002) * expo(t, tenue) * 1.5, 2.2) * np.minimum(1, (d - t) / .04)
def choc(d, g, f): t = temps(d); return balaye(d, g, lambda x: 1700 * np.exp(-x / .2) + 180, .75) * expo(t, d * .24) * f

# ---- le cri : la même voix, un cran de plus à chaque fois
def rugit(force):
    v3 = prise("v3", .215, 1.52); b2 = prise("b2", 0, 2.3, .002, .12); v1 = prise("v1", 1.60, 2.78, .004, .08)
    if force == 1: x = zero(1.5); ajoute(x, v3, 0, 1); ajoute(x, basse(.5, 120, 48, .13), 0, .62); ajoute(x, choc(.9, 3, .3)); return x
    if force == 2: x = zero(1.9); ajoute(x, v3, 0, .85); ajoute(x, b2[:int(1.55 * SR)] * np.minimum(1, (1.55 - temps(1.55)) / .3), 0, .75); ajoute(x, basse(.7, 135, 44, .19), 0, .8); ajoute(x, choc(1.2, 4, .4)); return salle(x, .16, 1.0, 2800, .3)
    x = zero(2.6); ajoute(x, b2, 0, 1); ajoute(x, v3, .0, .7); ajoute(x, v1, .22, .45); ajoute(x, basse(1.3, 150, 38, .36), 0, 1.05); ajoute(x, choc(1.8, 5, .5)); y = zero(3.7); ajoute(y, x)
    for i, a in enumerate((.42, .84, 1.26)): ajoute(y, filtre(x, 160, 2100 - 450 * i), a, .3 * .55 ** i)
    return salle(y, .3, 1.8, 2600, .4)
for k, c in ((1, .60), (2, .67), (3, .72)): pose(f"rugit-{k}", sat(rugit(k) / 1.6, 1.4), c)
g = lit("gorge"); a = np.where(np.abs(g) > .02)[0]; pose("gorge", prise("gorge", a[0] / SR, min(len(g) / SR, a[-1] / SR + .02), .01, .06), .3)
m = lit("miaou"); a = np.where(np.abs(m) > .012)[0]; pose("miaou", prise("miaou", max(0, a[0] / SR - .02), a[-1] / SR + .04, .01, .05), .4)

# ---- les inspirations : l'air qui part vers lui
def inspire(d, g, long=False):
    t = temps(d); u = t / d; x = balaye(d, g, lambda s: 420 * (3.4 ** (s / d)), .7) * (u ** .7) * np.minimum(1, (d - t) / .03); n = bruit(d, g + 1); ajoute(x, sum(filtre(n, c * .85, c * 1.2, 3) * k for c, k in ((900, .5), (1700, .35), (3000, .2))) * att(t, .08) * np.minimum(1, (d - t) / .03), 0, 1.0)
    if long: ajoute(x, osc(d, lambda s: 34 + 40 * (s / d) ** 2) * u ** 1.8, 0, .5); ajoute(x, filtre(bruit(d, g + 2), 200, 900) * (.5 + .5 * np.sin(TAU * 7 * t)) * u ** 2, 0, .7)
    return x
pose("inspire", inspire(.86, 11), .42); pose("inspire-long", inspire(2.1, 14, True), .5); pose("inspire-fin", inspire(1.5, 17, True), .5)

# ---- les bottes en caoutchouc : couic
def couic(i):
    d = .2; t = temps(d); f = [980, 1120, 900][i]; x = osc(d, lambda s: f * (1 + .55 * np.sin(np.pi * s / d) ** 1.5) + 40 * np.sin(TAU * 46 * s)) + .45 * osc(d, lambda s: 2 * f * (1 + .55 * np.sin(np.pi * s / d) ** 1.5)); x *= cloche(t, d) ** .8 * (.6 + .4 * np.abs(np.sin(TAU * 31 * t))); y = zero(.42); ajoute(y, filtre(bruit(.08, 20 + i), 90, 500) * expo(temps(.08), .02), 0, 1.6); ajoute(y, x, .03, .55); return salle(y, .16, .9, 2600, .3)
for i in range(3): pose(f"couic-{i + 1}", couic(i), .5)
def vibreur():
    b = zero(1.05)
    for a in (0, .52): t = temps(.36); z = np.sign(np.sin(TAU * 152 * t)) * .5 + np.sin(TAU * 152 * t); ajoute(b, filtre(z, 110, 1500) * np.minimum(1, t / .012) * np.minimum(1, (.36 - t) / .02) * (.85 + .15 * np.sin(TAU * 23 * t)), a, 1); ajoute(b, filtre(bruit(.36, 31), 1800, 5000) * (np.sin(TAU * 152 * t) > .6), a, .12)
    return b
pose("vibreur", vibreur(), .4)

# ---- ce qui vole
def passe(d, g, f): t = temps(d); return balaye(d, g, lambda s: f * (1.9 - 1.3 * s / d), .5) * cloche(t, d) ** 1.6
pose("passe-1", passe(.42, 41, 1500), .3); pose("passe-2", passe(.36, 42, 1000), .32)
def monsieur(): x = passe(.6, 43, 640); t = temps(.6); ajoute(x, filtre(bruit(.6, 44), 200, 1100) * (.5 + .5 * np.sin(TAU * 15 * t)) * cloche(t, .6), 0, .8); return x
pose("passe-3", monsieur(), .42)
def velo():
    b = zero(1.7); r = np.random.default_rng(5); FER = [(1, 1, 1), (1.51, .6, .8), (2.76, .5, .6), (5.4, .25, .3)]
    for a, k in ((0, 1), (.16, .6), (.3, .8), (.47, .35)): ajoute(b, partiels(420 + 260 * r.random(), .5, FER, .09), a, k * .7); ajoute(b, filtre(bruit(.08, int(a * 100) + 50), 900, 5000) * expo(temps(.08), .012), a, k)
    for i in range(16): ajoute(b, filtre(bruit(.02, 70 + i), 1800, 6000) * expo(temps(.02), .003), .55 + i * .055 * (1 + i * .03), .4 * (1 - i / 18))
    for a in (.12, .3): ajoute(b, partiels(1960, .8, [(1, 1, 1), (2.76, .4, .5)], .22), a, .3)
    return salle(b, .16, .9, 3000, .2)
pose("velo", velo(), .45)
pose("boing", (lambda t: osc(.62, lambda s: 190 + 150 * np.exp(-s / .1) + 60 * np.sin(TAU * 17 * s) * np.exp(-s / .2)) * expo(t, .17) + .4 * osc(.62, lambda s: 2.02 * (190 + 60 * np.sin(TAU * 17 * s) * np.exp(-s / .2))) * expo(t, .1))(temps(.62)), .4)
def peigne():
    b = zero(.7)
    for i in range(26): ajoute(b, filtre(bruit(.018, 90 + i), 1500 + 60 * i, 5200) * expo(temps(.018), .003), .04 + i * .021, .4 + .5 * (i / 26))
    return b
pose("peigne", peigne(), .3); pose("ting", partiels(2350, 1.1, [(1, 1, 1), (2.01, .4, .6), (3.02, .25, .4)], .24), .26)
def clic(f, g): b = zero(.2); ajoute(b, filtre(bruit(.05, g), 900, 5200) * expo(temps(.05), .006), 0, 1); ajoute(b, partiels(f, .12, [(1, 1, 1), (2.4, .5, .5)], .02), 0, .8); return b
def casque(): b = zero(.5); ajoute(b, osc(.14, lambda s: 210 * np.exp(-s / .1) + 90) * expo(temps(.14), .035), 0, 1); ajoute(b, clic(1500, 101), .24, .8); ajoute(b, clic(1100, 102), .3, .7); return b
pose("casque", casque(), .42)
def armoire():
    b = zero(1.5); d = .75; t = temps(d); g = np.sign(np.sin(TAU * np.cumsum(28 + 46 * np.sin(np.pi * t / d)) / SR)); ajoute(b, filtre(np.diff(g, prepend=0) * 6, 300, 1900) * cloche(t, d) ** .5, 0, .8); ajoute(b, osc(.3, lambda s: 85 + 80 * np.exp(-s / .02)) * expo(temps(.3), .07), .8, 1.5); ajoute(b, filtre(bruit(.12, 111), 200, 1600) * expo(temps(.12), .025), .8, 1.3); ajoute(b, clic(900, 112), 1.12, .8); return salle(b, .18, .8, 1800, .2)
pose("armoire", armoire(), .5)
pose("tissu", filtre(bruit(.55, 121), 500, 3800) * cloche(temps(.55), .55) ** 1.3 * (.6 + .4 * np.sin(TAU * 9 * temps(.55))), .22)
pose("larme", (lambda t: osc(.3, lambda s: 620 + 900 * (s / .3) ** 2) * expo(t, .07))(temps(.3)) * .8, .28)
def yeux(): b = zero(.5); ajoute(b, partiels(1320, .4, [(1, 1, 1), (2, .3, .5)], .07), 0, .8); ajoute(b, partiels(1760, .4, [(1, 1, 1), (2, .3, .5)], .08), .13, .8); return b
pose("yeux", yeux(), .24)

# ---- la maison
def toit():
    b = zero(3.2); r = np.random.default_rng(9); t = temps(1.4); ajoute(b, filtre(bruit(1.4, 131), 50, 380) * att(t, .01) * expo(t, .4), 0, 2.4); gr = np.sign(np.sin(TAU * np.cumsum(18 + 40 * np.sin(np.pi * t / 1.4)) / SR)); ajoute(b, filtre(np.diff(gr, prepend=0) * 6, 180, 1300) * cloche(t, 1.4) ** .6, .1, .8)
    for i in range(34): ajoute(b, partiels(260 + 900 * r.random(), .16, [(1, 1, 1), (2.57, .5, .5), (4.9, .25, .3)], .022), .05 + 2.6 * r.random() ** 1.5, .3 + .5 * r.random())
    ajoute(b, osc(.5, lambda s: 60 + 70 * np.exp(-s / .03)) * expo(temps(.5), .12), 2.35, 1.6); ajoute(b, filtre(bruit(.2, 132), 200, 2400) * expo(temps(.2), .04), 2.35, 1.2); return salle(b, .25, 1.4, 2400, .3)
pose("toit", toit(), .6)
def lune(): d = .7; t = temps(d); return (osc(d, lambda s: 720 + 260 * np.sin(np.pi * s / d)) + .5 * osc(d, lambda s: 1440 + 520 * np.sin(np.pi * s / d))) * (.55 + .45 * np.sign(np.sin(TAU * 38 * t))) * cloche(t, d) ** .7
pose("lune", filtre(lune(), 400, 3600), .24)
def grillons():
    b = zero(4.0)
    for k, (f, p, h) in enumerate(((4300, .62, 1), (3850, .81, .5))):
        for i in range(int(4 / p)):
            for j in range(3): ajoute(b, osc(.03, f) * cloche(temps(.03), .03), i * p + j * .045 + k * .2, .5 * h)
    return b + filtre(bruit(4.0, 141), 80, 500) * .05
pose("grillons", grillons(), .12)

# ---- la photo
def flash(): b = zero(.9); ajoute(b, clic(2100, 151), 0, 1); ajoute(b, clic(1500, 152), .07, .9); ajoute(b, filtre(bruit(.35, 153), 1500, 9000) * expo(temps(.35), .06), .01, .9); ajoute(b, osc(.7, lambda s: 2600 + 3400 * (s / .7)) * cloche(temps(.7), .7), .15, .06); return b
pose("flash", flash(), .5)
def rideau():
    b = zero(.75)
    for i in range(9): ajoute(b, partiels(2100 + 160 * (i % 3), .08, [(1, 1, 1), (2.3, .5, .5)], .012), .02 + i * .05, .5)
    ajoute(b, filtre(bruit(.6, 161), 350, 2600) * cloche(temps(.6), .6), 0, .8); return b
pose("rideau", rideau(), .32)
json.dump(D, open("video/histoire/blocs/conte/lionceau/durees.json", "w"), indent=0); print(D)

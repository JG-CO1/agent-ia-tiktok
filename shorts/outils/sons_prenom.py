"""« Le Dernier Prénom » : les briques de son partagées par les scripts de la série. Tout est calculé, aucun échantillon extérieur."""
import re, subprocess
import numpy as np
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, expo, filtre, lisse, osc, partiels, salle, temps
import sons_combat as C

zero = lambda d: np.zeros(int(round(d * SR)))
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
def sonie(x):
    r = subprocess.run(["ffmpeg", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=x.astype("<f4").tobytes(), capture_output=True).stderr.decode(); return float(re.search(r"I:\s+(-?[\d.]+)", r[r.rfind("Summary"):]).group(1))
def limite(x, crete=.70):
    """Limiteur à anticipation (4 ms), crête à -3,1 dBFS."""
    p = np.abs(x).max(axis=1); w = int(.004 * SR); m = p.copy()
    for s in (1, 2, 4, 8, 16, 32, 64, 48): m = np.maximum(m, np.maximum(np.concatenate([m[s:], np.zeros(s)]), np.concatenate([np.zeros(s), m[:-s]])))
    g = np.minimum(1, crete / np.maximum(m, 1e-9)); k = np.hanning(2 * w + 1); k /= k.sum(); g = np.convolve(np.pad(g, w, mode="edge"), k, "valid"); return np.clip(x * g[:, None], -crete, crete)

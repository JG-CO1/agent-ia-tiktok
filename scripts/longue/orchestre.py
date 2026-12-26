"""L'orchestre synthétique des combats du film « Niveau 99 » (numpy seul, aucun échantillon, aucune œuvre reprise) : tambours, basse, guitare saturée, cordes rapides, chœur sans paroles, piano, et la finition (équilibre, silences, place de la voix)."""
import json
import numpy as np
from synthe import SR, TAU, ajoute, att, blanc, cloche, ecrit, expo, filtre, hz, lisse, osc, partiels, salle, sat, temps

MOTIF = (62, 65, 69, 67)  # le motif du poing : ré fa la sol
_C = {}
def garde(cle, f):
    if cle not in _C: _C[cle] = f()
    return _C[cle]
def scies(m, d, ecarts=(-.09, .0, .08), vib=0.0, g=0):
    t = temps(d); x = np.zeros(len(t))
    for i, c in enumerate(ecarts):
        f = hz(m + c) * (1 + vib * np.sin(TAU * (5.1 + .3 * i) * t + i + g) * att(t, .35)); ph = np.cumsum(f / SR) + .37 * i; x += 2 * (ph % 1) - 1
    return x / len(ecarts)
# ---------------------------------------------------------------- Les tambours
def geant(f=50):
    def g():
        t = temps(1.9); x = osc(1.9, lambda t: f * (1 + 1.6 * np.exp(-t / .021))) * expo(t, .44) * att(t, .001); x += .45 * osc(1.9, lambda t: f * 1.59 * (1 + .6 * np.exp(-t / .03))) * expo(t, .2)
        ajoute(x, filtre(blanc(int(.09 * SR), int(f)), 180, 2600) * expo(temps(.09), .016), 0, .36); return sat(x, 1.8)
    return garde(("geant", f), g)
def peau(f=128):
    def g():
        t = temps(.5); x = osc(.5, lambda t: f * (1 + .7 * np.exp(-t / .014))) * expo(t, .11) * att(t, .0008); ajoute(x, filtre(blanc(int(.05 * SR), int(f)), 500, 4800) * expo(temps(.05), .011), 0, .35); return x
    return garde(("peau", f), g)
def grosse():
    def g():
        t = temps(.42); x = osc(.42, lambda t: 47 + 120 * np.exp(-t / .017)) * expo(t, .13) * att(t, .0008); ajoute(x, filtre(blanc(int(.012 * SR), 3), 1800, 7000) * expo(temps(.012), .003), 0, .35); return sat(x, 2.2)
    return garde("grosse", g)
def claire():
    def g():
        t = temps(.45); x = (osc(.45, lambda t: 186 + 60 * np.exp(-t / .01)) * .7 + osc(.45, 331.) * .3) * expo(t, .07); x += filtre(blanc(len(t), 9), 1300, 9000) * expo(t, .1) * .55; return sat(x * att(t, .0006), 1.6)
    return garde("claire", g)
def cymbale(d=2.4, a=.002, g_=21):
    def g(): t = temps(d); x = filtre(blanc(len(t), g_), 3200, 13500) * expo(t, d / 4.2) + .5 * filtre(blanc(len(t), g_ + 1), 1500, 6000) * expo(t, d / 9); return x * att(t, a) * .5
    return garde(("cym", d, a, g_), g)
def fer(): return garde("fer", lambda: filtre(blanc(int(.07 * SR), 33), 6500, 14000) * expo(temps(.07), .014) * .5)
def souffle(d, g=41):
    """Une cymbale à l'envers : tout est aspiré vers le coup."""
    t = temps(d); u = t / d; return filtre(blanc(len(t), g), 900, 9000) * u ** 3.2 * np.minimum(1, (d - t) / .006) * .6
# ---------------------------------------------------------------- Les instruments tenus
def cuivre(m, d, v=.8, monte=0.0):
    def g():
        t = temps(d + .25); env = att(t, .035) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / .25)) * (.72 + .28 * np.exp(-t / .16) + monte * t / d); ouv = (3.4 + 6 * v * np.exp(-t / .5) + 6 * monte * t / d)[:, None]
        h = np.arange(1, 17)[None, :]; amp = np.exp(-h / ouv) / h ** .35; x = np.zeros(len(t))
        for i, c in enumerate((-.06, .0, .07)): f = hz(m + c) * (1 + .0025 * np.sin(TAU * 4.7 * t + i) * att(t, .4)); ph = np.cumsum(TAU * f / SR); x += (np.sin(ph[:, None] * h + .7 * i * h) * amp).sum(1)
        return x * env / 5
    return garde(("cu", m, round(d, 3), v, monte), g)
def basse(m, d, v=1.0):
    def g(): t = temps(d); x = scies(m, d, (-.05, .05)) * .8 + osc(d, float(hz(m))) * .9; return filtre(sat(x, 2.0), 28, 1500) * att(t, .004) * np.minimum(1, (d - t) / .02) * (.75 + .25 * np.exp(-t / .08))
    return garde(("ba", m, round(d, 3)), g) * v
def guitare(m, d, sourd=False):
    """Un accord de puissance saturé (fondamentale, quinte, octave) dans un petit ampli ; `sourd` = la paume posée sur les cordes."""
    def g():
        t = temps(d + .06); x = scies(m, d + .06, (-.04, .05)) + .9 * scies(m + 7.02, d + .06, (-.05, .04)) + .7 * scies(m + 12, d + .06, (-.03, .06)); x = x * (expo(t, .075) if sourd else (.8 + .2 * np.exp(-t / .1)))
        y = np.tanh(filtre(x, 110, 3000) * (5 if sourd else 7)); return filtre(y, 95, 3600) * att(t, .003) * np.minimum(1, (d + .06 - t) / .06) * .42
    return garde(("gu", m, round(d, 3), sourd), g)
def meneur(m, d, glisse=None):
    """La voix qui chante le motif : un vieux synthétiseur, large, avec un vibrato qui vient."""
    def g():
        t = temps(d + .16); dep = 0 if glisse is None else (glisse - m); f = hz(m + dep * np.exp(-t / .03)); x = np.zeros(len(t))
        for i, c in enumerate((-.1, -.03, .04, .11)): ph = np.cumsum(f * 2 ** (c / 12) * (1 + .005 * np.sin(TAU * 5.4 * t + i) * att(t - .18, .3)) / SR) + .29 * i; x += 2 * (ph % 1) - 1
        x = x / 4 + .35 * np.sign(np.sin(TAU * np.cumsum(f / 2 / SR))); return np.tanh(filtre(x, 180, 5200) * 1.6) * att(t, .008) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / .16)) * .5
    return garde(("me", m, round(d, 3), glisse), g)
def archet(m, d=.17):
    def g(): t = temps(d + .08); return filtre(scies(m, d + .08, (-.05, .06)) * att(t, .005) * expo(t, d * .6), 170, 3600) * .5
    return garde(("ar", m, round(d, 3)), g)
def choeur(ms, d, mont=.12, desc=.35, clair=1.0):
    """Des voix sans paroles : un « a » ouvert, plusieurs chanteurs par note."""
    t = temps(d + desc); x = np.zeros(len(t))
    for j, m in enumerate(ms): x += scies(m, d + desc, (-.13, -.05, .04, .12), .007, j)[:len(t)]
    y = 1.0 * filtre(x, 560, 860, 3) + .75 * filtre(x, 950, 1300, 3) + .34 * clair * filtre(x, 2300, 3000, 3) + .35 * filtre(x, 130, 420, 2) + .05 * filtre(blanc(len(t), 77), 1800, 5000)
    return y * att(t, mont) * np.where(t < d, 1, np.maximum(0, 1 - (t - d) / desc)) / len(ms) ** .6
def nappe(ms, d, clair=900, mont=.8, desc=1.2):
    t = temps(d); x = np.zeros(len(t))
    for j, m in enumerate(ms): x += scies(m, d, (-.05, .06))[:len(t)] * (1 + .12 * np.sin(TAU * .21 * t + j))
    return filtre(x, 60, clair) * np.minimum(att(t, mont), att(d - t, desc)) / len(ms) * .7
def piano(m, d=2.6, v=1.0):
    """Un piano doux, un peu loin : cordes légèrement fausses, marteau feutré."""
    f = float(hz(m)); t = temps(d); x = sum(a * np.sin(TAU * f * h * (1 + .00035 * h * h) * (1 + c) * t + h) * expo(t, 1.5 / h ** .75) for h, a in ((1, 1), (2, .42), (3, .2), (4, .1), (5, .05)) for c in (-.0006, .0007)); ajoute(x, filtre(blanc(int(.03 * SR), int(m)), 200, 1400) * expo(temps(.03), .007), 0, .3); return x * att(t, .004) * np.minimum(1, (d - t) / .3) * .3 * v
# ---------------------------------------------------------------- La finition
def accorde(x, poids, cible=((40, -7), (70, -1), (120, 0), (250, 0), (500, -1), (1000, -2), (2000, -3.5), (4000, -6), (8000, -11), (14000, -18)), borne=10):
    """Amène l'équilibre par octave vers une cible (dB), mesuré là où `poids` est vrai : assez de médium pour un téléphone, pas de grave qui mange tout."""
    n = 1 << 15; seg = x[poids]; seg = seg[: len(seg) // n * n].reshape(-1, n) * np.hanning(n); S = (np.abs(np.fft.rfft(seg, axis=1)) ** 2).mean(0); f = np.fft.rfftfreq(n, 1 / SR)
    pts = [(c, 10 * np.log10(S[(f > c / 1.41) & (f < c * 1.41)].sum() + 1e-12)) for c, _ in cible]; e = np.array([v - m for (_, v), (_, m) in zip(cible, pts)]); e = np.clip(e - np.median(e), -borne, borne)
    m = 1 << int(np.ceil(np.log2(len(x) + 4096))); F = np.maximum(np.fft.rfftfreq(m, 1 / SR), 1); gain = 10 ** (np.interp(np.log(F), np.log([c for c, _ in cible]), e) / 20); gain[F < 28] *= .1
    return lambda y: np.fft.irfft(np.fft.rfft(y, m) * gain, m)[:len(y)]
def trou(t, a, b, fa=.05, fb=.01): return 1 - lisse((t - a + fa) / fa) * (1 - lisse((t - b) / fb))
def voix_presente(M, A, L):
    """1 quand quelqu'un parle (avec des bords doux) : la musique passe de 0,75 à 0,40."""
    v = np.zeros(L); Z = A + L / SR
    for m in M["mots"]:
        if m["fin"] > A and m["debut"] < Z: v[max(0, int((m["debut"] - A - .12) * SR)):max(0, int((m["fin"] - A + .22) * SR))] = 1
    pt = np.arange(0, L, 441); q = np.hanning(47); return np.interp(np.arange(L), pt, np.convolve(np.pad(v[pt], 23, "edge"), q / q.sum(), "valid"))
def finit(chemin, x, A, M, haut=.75, bas=.40, entre=1.0, sort=1.6, fin=None, serre=1.15):
    """Compresse doucement, fait la place à la voix, pose le thème à sa seconde dans une piste de la durée du film."""
    L = len(x); t = np.arange(L) / SR; x = np.tanh(x / (np.percentile(np.abs(x), 99.7) * serre)) * .86; x *= (haut - (haut - bas) * voix_presente(M, A, L))[:, None]
    x *= (lisse(t / entre) * lisse(((fin or L / SR) - t) / sort))[:, None]; total = np.zeros((int(M["duree"] * SR) + 1, 2)); i = int(A * SR); m = min(L, len(total) - i); total[i:i + m] = x[:m]; ecrit(chemin, total, None); return 20 * np.log10(np.abs(total).max() + 1e-9)

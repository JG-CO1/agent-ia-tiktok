"""La bande son d'un épisode (à partir du 3) : ce qui est commun aux épisodes. Un epNN/son.py fait `from bande import *`, pose ses bruits, puis appelle mixe().
Bruits et ambiances calculés (aucun échantillon), musiques libres de la maison. Sans sorties/voix.wav, le mixage se fait quand même."""
import json, os, subprocess, sys
import numpy as np
from scipy.ndimage import uniform_filter1d
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, lisse, osc, partiels, salle, temps
import sons_combat as C, sons_prenom as P
EP = os.path.basename(os.path.dirname(os.path.abspath(sys.argv[0]))); MI = json.load(open(f"{EP}/minutage.json")); D = MI["duree"]; N = int(D * SR); PH = {p["id"]: p for p in MI["phrases"]}
m = lambda i, k=0: PH[i]["mots"][min(k, len(PH[i]["mots"]) - 1)][1]
fin = lambda i: PH[i]["t1"]
t = np.arange(N) / SR; R = np.random.default_rng(5); FX, AMB, MU = (np.zeros((N, 2)) for _ in range(3)); DEVANT = []
def met(x, a, g=1.0, pan=0.0): ajoute(FX[:, 0], x, max(0, a), g * np.cos((pan + 1) * np.pi / 4) * 1.41); ajoute(FX[:, 1], x, max(0, a), g * np.sin((pan + 1) * np.pi / 4) * 1.41)
def zone(a, b, fi=.6, fo=.6): return np.clip((t - a) / fi, 0, 1) * np.clip((b - t) / fo, 0, 1)
def lit(args): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", *args, "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout, "<f4").astype(float)
# — les bruits, tous avec l'heure en premier —
def souffle(a, d=.45, f=900, g=.16, pan=0): met(P.tissu(int(a * 97) % 900 + 1, d, f), a - d / 2, g, pan)
def boum(a, g=.45, d=1.4, f=(84, 30)): met(C.basse(d, f[0], f[1], .06, .3, 1.8), a, g)
def monte(a, d=1.2, f=(200, 1500), g=.16): u = temps(d); met(balaye(d, int(a * 31) % 900 + 1, lambda z: f[0] * (f[1] / f[0]) ** (z / d), .5) * (u / d) ** 1.6 * np.minimum(1, (d - u) / .05), a - d, g)
def corde(a, f=420, d=.9, g=.14, pan=0): met(partiels(f, d, [(1, 1, 1), (2.01, .6, .7), (3.03, .4, .45), (4.1, .2, .3), (6.2, .12, .2)], .16) * att(temps(d), .0008), a, g, pan)
def cordes(a, F=(293.7, 349.2, 440, 523.3, 587.3), pas=.07, g=.15, d=1.3): [corde(a + pas * i, f, d, g, .4 * (-1) ** i) for i, f in enumerate(F)]
def tinte(a, f=1568, g=.08, d=1.0, pan=0): met(P.tinte(f, d), a, g, pan)
def etincelles(a, g=.06): [tinte(a + .11 * i, 1568 * r, g, .8, .3 * (-1) ** i) for i, r in enumerate((1, 1.19, 1.5, 1.19, 1.78))]
def oh(a, g=.12, d=1.0, f=300):
    """La foule qui retient son souffle."""
    u = temps(d); x = sum(filtre(osc(d, lambda z, k=k: f * (.8 + .06 * k) * (1 - .1 * z / d), "scie") + .3 * blanc(len(u), int(a) + k), 350, 1300) for k in range(9)); met(salle(x / np.abs(x).max() * cloche(u, d), .4, 1.6, 2400, .8), a, g)
def pas(a, n=6, ecart=.4, g=.12, pan=0, eau=False): [met(P.pas(int(a * 7) % 500 + i, eau), a + ecart * i, g, pan + .12 * (-1) ** i) for i in range(n)]
def course(a, b, g=.07, n=9): [met(P.pas(int(a) % 400 + i, False), a + i / n, g, 1.4 * R.random() - .7) for i in range(int((b - a) * n))]
def coeur(a, n=3, g=.28): [met(P.coeur(), a + 1.0 * i, g) for i in range(n)]
def claque(a, g=.3, d=.1, f=(300, 2400), tau=.02, pan=0): met(C.claque(int(a * 53) % 900 + 1, d, f[0], f[1], tau), a, g, pan)
def gong(a, f=220, g=.16, d=2.4): met(salle(partiels(f, d, [(1, 1, 1), (1.5, .6, .9), (2.76, .3, .5)], .7), .6, 2.6, 1800, 1.4), a, g)
def cloche_(a, f=392, g=.12, d=2.6, pan=0): met(salle(partiels(f, d, [(1, 1, 1), (2.0, .6, .8), (2.4, .5, .7), (3.0, .3, .5), (4.5, .2, .3)], 1.0), .6, 2.4, 2400, 1.2), a, g, pan)
def voixbete(a, F, d=.3, g=.12, forme="scie", bande=(500, 2600), pan=0):
    """Un cri d'animal ou de jouet : F = fréquences (Hz) parcourues en d secondes."""
    u = temps(d); x = osc(d, lambda z: np.interp(z / d, np.linspace(0, 1, len(F)), F), forme); met(filtre(x, *bande) * cloche(u, d) ** .6, a, g, pan)
def dinde(a, g=.10, pan=0): [voixbete(a + .065 * i, (620 + 90 * (i % 3), 480), .06, g, "scie", (600, 3000), pan) for i in range(9)]
def rate(a, g=.14): voixbete(a, (330, 220, 110), .7, g, "scie", (150, 1400))
def eau(a, d=.7, g=.2, grave=300): met(P.gerbe(int(a) % 900 + 1, d, grave), a, g)
def papier(a, g=.2): met(P.papier(), a, g)
def grince(a, d=.7, g=.08): met(P.grince(d), a, g)
# — les ambiances : sorte, début, fin, force —
def amb(sorte, a, b, g=1.0, fi=.6, fo=.6):
    z = zone(a, b, fi, fo); i0, i1 = max(0, int(a * SR)), min(N, int(b * SR)); n = i1 - i0; u = t[i0:i1]; z = z[i0:i1] * g
    if n < 200: return
    for c in (0, 1):
        q = np.arange(0, n / SR + 1, .11); va = np.interp(u - u[0], q, .35 + .65 * np.random.default_rng(31 + c).random(len(q)))
        x = {"foule": lambda: filtre(blanc(n, 41 + c), 280, 1250) * va * .040, "vent": lambda: filtre(blanc(n, 11 + c), 70, 480) * (.6 + .4 * np.sin(TAU * u / 5.3 + c)) * .05, "eau": lambda: filtre(blanc(n, 61 + c), 400, 2400) * (.5 + .5 * np.sin(TAU * u / 2.7 + 2 * c)) ** 2 * .018,
             "nuit": lambda: filtre(blanc(n, 21 + c), 4200, 4700) * (np.sin(TAU * 17 * u) > 0) * (np.sin(TAU * u * (.62 + .1 * c)) > -.2) * .018, "dedans": lambda: filtre(blanc(n, 81 + c), 60, 260) * .03, "pluie": lambda: filtre(blanc(n, 91 + c), 1200, 7000) * (.8 + .2 * va) * .012,
             "oiseaux": lambda: np.sin(TAU * (2600 + 500 * c) * u + 9 * np.sin(TAU * 7 * u)) * (np.sin(TAU * u * (.31 + .07 * c) + c) > .93) * .012, "grondement": lambda: filtre(blanc(n, 71 + c), 25, 110) * va * .16, "feu": lambda: filtre(blanc(n, 51 + c), 300, 3800) * (np.random.default_rng(c).random(n) > .9994) * 3 * .3 + filtre(blanc(n, 52 + c), 90, 500) * va * .03}[sorte]()
        AMB[i0:i1, c] += x * z
# — musiques de la maison —
MUS = {k: f"../video/public/musique/{k}.m4a" for k in ("mysterieuse", "legere", "inspirante", "tension", "energique")}; MUS["triste"] = "musique/marque-melancolique.mp3"
def pose(nom, a, b, fi=.4, fo=.6, g=1.0, debut=0):
    n = int((b - a) * SR); x = lit(["-stream_loop", "-1", "-ss", str(debut), "-i", MUS[nom], "-t", str(b - a), "-ac", "2"]).reshape(-1, 2)[:n]; assert len(x) > n * .9, (nom, a, b); r = np.sqrt((x ** 2).mean()); u = np.arange(len(x)) / SR; i = max(0, int(a * SR)); x = x[:N - i]; u = u[:len(x)]; MU[i:i + len(x)] += x * (.1 / r) * (np.clip(u / fi, 0, 1) * np.clip((b - a - u) / fo, 0, 1))[:, None] * g
def musiques(L):
    """L = [(nom, heure de début, secondes sautées dans le morceau)] ; nom vide : silence. Chaque morceau s'arrête au début du suivant."""
    L = sorted(L, key=lambda x: x[1])   # l'ordre des phrases peut avoir changé
    for (nom, a, s), (_, b, _) in zip(L, L[1:] + [("", fin("K1") + .7, 0)]):
        if nom: pose(nom, a, b - .05, .5, .5, {"energique": .55, "triste": .85}.get(nom, .95), s)
    pose("legere", fin("K1") + .7, D, .3, 2.5)
def commun(bizarres, secret, carton="A8"):
    """Ce qui revient à chaque épisode : le titre, les trois choses bizarres, le secret (un grand coup, rien avant), l'écran de fin."""
    a = fin(carton) + .25; monte(a + .1, 1.2); boum(a, .5, 1.8); cordes(a)
    for i in bizarres: tinte(m(i) + .1, 1046.5); tinte(m(i) + .2, 1318.5, d=1.2)
    a = m(*secret); monte(a - .3, 2.6, (110, 1300), .2); boum(a, .8, 2.6, (58, 24)); gong(a); DEVANT.append(a)
    if os.path.exists(f"{EP}/questions.json"):
        for i, (q, k, _) in enumerate(json.load(open(f"{EP}/questions.json"))): a = m(q, k); monte(a + .02, .5, (300, 2200), .13); claque(a, .34, .12, (200, 3000), .03); boum(a, .42, .9, (96, 38)); tinte(a + .06, (1046, 1175, 1318)[i % 3], .07, 1.0)
    F = fin("K1") + .9; souffle(F + .4, .9, 600, .18)
    for i, a in enumerate((1.9, 3.1, 4.3)): claque(F + a, .34, .06, (700, 4200), .01, .5 * (i - 1)); [tinte(F + a + .05 + .07 * j, (784, 988, 1175)[i] * r, .09, .9, .5 * (i - 1)) for j, r in enumerate((1, 1.5))]
    claque(F + 5.25, .18, .07, (400, 2400), .015)
def devant(a): DEVANT.append(a)  # à cet instant, le bruit passe devant la voix
def mixe():
    """La voix commande : musique 11 dB dessous, bruits plafonnés sous chaque mot."""
    O = f"{EP}/sorties"; os.makedirs(O, exist_ok=True); fv = f"{O}/voix.wav"; V = lit(["-i", fv, "-ac", "1"]) if os.path.exists(fv) else np.zeros(0); muette = not len(V); V = np.pad(V, (0, max(0, N - len(V))))[:N]
    mot = np.zeros(N)
    for p in MI["phrases"]:
        for _, a, b in p["mots"]: mot[int(max(0, a - .03) * SR):int((b + .02) * SR)] = 1
    act = mot > .5; e = uniform_filter1d(uniform_filter1d(mot, int(.12 * SR)), int(.12 * SR)); rms = lambda x, q=slice(None): 20 * np.log10(np.sqrt(np.mean(x[q] ** 2)) + 1e-9)
    for a in DEVANT: e *= 1 - np.interp(t, [a - .1, a - .02, a + .45, a + .7], [0, 1, 1, 0]) * .8
    if not muette: V *= 10 ** ((-17 - rms(V, act)) / 20)
    MX = MU * (1.6 - .6 * e)[:, None]; BR = (AMB * 1.4 + FX) * (1 - .5 * e)[:, None]; ou = act & (np.abs(MU).sum(1) > 1e-5)
    MX *= 10 ** ((-28.0 - rms(MX.mean(1), ou)) / 20); BR *= 10 ** ((-27.0 - rms(BR.mean(1), act)) / 20)
    h = int(.05 * SR); en = np.sqrt(np.maximum(uniform_filter1d((BR ** 2).mean(1), h), 0)); BR *= np.minimum(1, (10 ** ((-24 + 14 * (1 - e)) / 20)) / (en + 1e-9))[:, None]
    y = MX + BR + V[:, None]; y *= np.clip((D - t) / 1.2, 0, 1)[:, None]; y = P.limite(y * 10 ** ((-14.5 - P.sonie(y)) / 20), .66); ecrit(f"{O}/mixe.wav", y, None)
    s = P.sonie(y); dm = -17 - rms(MX.mean(1), ou); db = -17 - rms(BR.mean(1), act); print(EP, "sonie %.1f LUFS, crête %.1f dBFS%s" % (s, 20 * np.log10(np.abs(y).max()), " (sans voix)" if muette else ""), "| voix au-dessus de la musique %.1f dB, des bruits %.1f dB" % (dm, db))
    assert abs(s + 14.5) < 1 and dm > 9 and db > 9, "mixage hors des clous"

"""La bande son du film « le ciel est un plafond » : voix, bruitages, ambiances, musique de la marque. Deux mixages, avec et sans musique (même recette que scripts/mer/son.py)."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, "scripts/longue")
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, lisse, osc, partiels, salle, temps
import sons_combat as C, sons_prenom as P

O = "histoires/sorties/monde-ciel"; MI = json.load(open("histoires/monde-ciel/minutage.json")); D = MI["duree"]; N = int(D * SR); PH = {p["id"]: p for p in MI["phrases"]}
m = lambda i, k=0: PH[i]["mots"][min(k, len(PH[i]["mots"]) - 1)][1]
fin = lambda i: PH[i]["t1"]
t = np.arange(N) / SR; R = np.random.default_rng(8); FX, AMB, MU = (np.zeros((N, 2)) for _ in range(3))


def met(x, a, g=1.0, pan=0.0):
    ajoute(FX[:, 0], x, a, g * np.cos((pan + 1) * np.pi / 4) * 1.41); ajoute(FX[:, 1], x, a, g * np.sin((pan + 1) * np.pi / 4) * 1.41)


def courbe(*pts): X, Y = zip(*pts); return np.interp(t, X, Y)


def lit(args):
    r = subprocess.run(["ffmpeg", "-v", "error", *args, "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout; return np.frombuffer(r, "<f4").astype(float)


boum = lambda d=1.6, f=(92, 33): C.basse(d, f[0], f[1], .06, .38, 1.8)
loin = lambda d, f, s=700: salle(boum(d, f), .6, 2.6, s, 1.4)
souffle = lambda a, d=.45, f=900, g=.16, pan=0: met(P.tissu(int(a * 97) % 900 + 1, d, f), a - d / 2, g, pan)
geme = lambda d, f=52: salle(filtre(osc(d, lambda z: f * (1 - .18 * z / d) * (1 + .03 * np.sin(TAU * 3.1 * z)), "scie") * (.6 + .4 * np.sin(TAU * 7 * temps(d))), 40, 420), .7, 2.4, 900, 1.2)[:len(temps(d))] * cloche(temps(d), d)  # le ciel qui grince
etoile = lambda f=1568, d=1.4: P.tinte(f, d)


def monte(d, f0, f1, g=91): u = temps(d); return balaye(d, g, lambda z: f0 * (f1 / f0) ** (z / d), .5) * (u / d) ** 1.6 * np.minimum(1, (d - u) / .05)


def cloc(f=150, d=.9): return salle(partiels(f, d, [(1, 1, 1), (1.62, .6, .6), (2.41, .4, .4), (3.9, .25, .2)], .10) * att(temps(d), .001) + .8 * np.pad(C.basse(.5, 96, 44, .03, .16), (0, max(0, len(temps(d)) - len(C.basse(.5, 96, 44, .03, .16)))))[:len(temps(d))], .5, 2.2, 1800, 1.2)  # un coup contre le ciel


# — l'air de la ville, le ciel qui pèse —
ville = courbe((0, 1), (m("C2") + 1.5, .8), (m("C3"), .5), (m("C11") - .2, .5), (m("C11"), .06), (m("C11", 10) - .1, .06), (m("C11", 10), .3), (m("C13", 5), .3), (m("C13", 14), 1), (m("C15"), .7), (m("C16"), .15), (m("C22"), .15), (m("C24", 8), .5), (m("C27"), .3), (m("C30"), .2), (m("C31") - .8, 0), (D, 0))
poids = courbe((0, 1), (m("C3"), .5), (m("C4"), .25), (m("C11"), .15), (m("C12"), .5), (m("C13", 7), 1.2), (m("C16"), .5), (m("C22"), 1.1), (m("C25"), 1.2), (m("C26", 6), .4), (m("C28"), .2), (m("C31"), .5), (D, .7))
for c in (0, 1):
    q = np.arange(0, D + 1, .13); AMB[:, c] += filtre(blanc(N, 41 + c), 280, 1250) * np.interp(t, q, .4 + .6 * np.random.default_rng(31 + c).random(len(q))) * ville * .032
    AMB[:, c] += filtre(blanc(N, 11 + c), 35, 150) * (.7 + .3 * np.sin(TAU * t / 5.3 + c)) * poids * .22

# — l'ouverture : le drone, le géant qui tombe —
met(boum(), 0, .55); met(geme(2.6, 58), .05, .40); souffle(.9, 1.9, 420, .32); souffle(1.7, .6, 1300, .22)
for i in range(4): souffle(1.75 + .24 * i, .22, 700 + 130 * i, .13, .8 * (-1) ** i)
met(monte(2.2, 90, 700, 60), .35, .14); a = 2.55; met(C.mur_geant(), a, .85); met(loin(2.6, (70, 26)), a, .8); met(C.tremble(2.2), a, .30); met(P.verre(61, 1.2, 40), a + .3, .10, .4)
a = m("C2", 2); souffle(a, 1.5, 480, .30); souffle(a + .7, .5, 1500, .16, -.3); a = m("C2", 7); souffle(a + .55, 1.2, 460, .38); souffle(a + .95, .4, 1500, .20, .3); met(loin(1.2, (80, 34), 800), a + 1.25, .34); met(etoile(1318), m("C3", 1), .12)
# — les règles —
a = m("C3", 10); met(C.claque(71, .05, 1200, 5200, .008), m("C3", 7), .16); met(P.grince(.45), a - .55, .05); met(etoile(1976, 1.8), a + .08, .22); met(C.claque(72, .05, 900, 4200, .01), a + .06, .20)
a = m("C4") - .1; met(filtre(blanc(int(1.9 * SR), 73), 700, 5200) * cloche(temps(1.9), 1.9) ** .4 * .6, a, .16)
for i in range(26): met(P.goutte(700 + 900 * R.random()), a + 1.8 * R.random(), .07 + .06 * R.random(), 1.6 * R.random() - .8)
a = m("C5", 3); met(geme(2.0, 74), a, .26); met(monte(1.6, 180, 620, 74), m("C5", 8), .16); a = m("C5", 14); met(balaye(.9, 75, lambda u: 1100 * (180 / 1100) ** (u / .9), .4) * cloche(temps(.9), .9), a, .22); met(P.goutte(420, .25), m("C5", 15) + .4, .20)
met(geme(2.6, 46), m("C6"), .26); souffle(m("C6", 9) + .5, 1.6, 420, .20); souffle(m("C6", 15) + .8, 1.6, 360, .14, .4)
for i in range(4): met(P.tissu(81 + i, .5, 620 + 140 * i), m("C7", 1) + .75 * i, .20, .5 * (-1) ** i)
# — Nino, papa, le piano —
met(P.tissu(85, .3, 1300), m("C8", 1), .10); a = m("C9", 3); met(C.racle(.6), a, .14); met(P.grince(.5), a + .3, .03)
accord = lambda notes, g=1, tau=.9: sum(partiels(f, 1.8, [(1, 1, 1), (2, .5, .7), (3, .25, .5), (4.01, .12, .3)], tau) * att(temps(1.8), .002) for f in notes) * g
a = m("C10", 5); met(salle(accord((98, 103.8, 146.8, 155.6)), .3, 1.6, 2400, .8), a, .13); met(boum(.9, (90, 40)), a, .32); met(P.grince(.5), a + .1, .04)
a = m("C10", 6)
for i, n in enumerate((0, 4, 7, 12, 7, 12, 16, 19)): met(accord((261.6 * 2 ** (n / 12),), 1, .35), a + .21 * i, .10, .3 * (-1) ** i)
for i in range(8): met(P.pas(90 + i, True), a + .22 * i, .16, .5 * (-1) ** i)
tic = lambda: C.claque(99, .03, 2200, 5200, .004)
for i in range(6): met(tic(), m("C11") + .5 * i, .10 if i % 2 else .14, -.4)
souffle(m("C11", 10) + .4, 1.4, 380, .12); met(P.coeur(), m("C11", 17), .22)
# — tout casse —
met(geme(2.4, 44), m("C12"), .42); met(C.tremble(1.8), m("C12", 5), .22); [met(etoile(1760 * (1 - .1 * i), .7), m("C12", 7) + .22 * i, .06, .4) for i in range(3)]
a = m("C13", 7); met(C.craquelure(1.15), a - .06, .95); met(C.claque(101, .2, 500, 6500, .03), a, .70); met(P.verre(102, 1.4, 80), a + .1, .26); met(loin(2.0, (70, 28)), a, .6); met(geme(1.6, 62), a + .1, .30)
a = m("C13", 11) + .12; met(C.mur_geant(), a, 1.0); met(loin(2.4, (62, 25)), a, .9); met(C.tremble(1.6), a, .32)
a = m("C13", 14); met(balaye(1.9, 103, lambda u: 900 * (90 / 900) ** (u / 1.9), .6) * (temps(1.9) / 1.9) ** .7, a, .34); met(boum(2.0, (80, 27)), m("C13", 20) + .2, .70); met(C.tremble(1.6), m("C13", 20) + .2, .28)
a = m("C14", 1)
for i in range(5): met(partiels(420 + 90 * i, .7, [(1, 1, 1), (2.7, .5, .6), (5.1, .3, .3)], .10), a + .16 * i, .09, .5 * (-1) ** i); met(P.grince(.4), a + .16 * i, .03)
a = m("C14", 4) - .08
for i, x in enumerate((.35, .62, .85, 1.05, 1.3, 1.5)): met(P.verre(110 + i, .9, 60), a + x, .26, 1.2 * R.random() - .6); met(C.claque(120 + i, .08, 700, 6000, .015), a + x, .30); met(boum(.6, (110, 48)), a + x, .26)
for i in range(90): met(C.claque(300 + i, .05, 180, 1400, .012), m("C14", 4) + 3.0 * R.random(), .04 + .05 * R.random(), 1.8 * R.random() - .9)
# — elle —
a = m("C15", 10); souffle(a + .7, 2.2, 260, .34); met(loin(2.4, (52, 26)), a + .2, .50); met(geme(2.4, 40), a, .28); met(P.coeur(), m("C16"), .30); met(P.coeur(), m("C16", 3) + .1, .30)
a = m("C16", 12); met(balaye(1.0, 131, lambda u: 700 + 500 * np.sin(np.pi * u), .5) * cloche(temps(1.0), 1.0), a - .15, .12); met(etoile(1046.5, 2.2), a + .45, .14)
for i in range(2): met(P.tissu(132 + i, .6, 620), m("C17", 1) + .6 * i, .14, .3)
met(etoile(1318.5, 2.0), m("C17", 7), .10)
for i in range(4): met(P.pas(140 + i, False), m("C18") + .26 * i - .2, .30, -.3 + .15 * i)
# — il y a six ans —
met(monte(.6, 500, 1800, 141), m("C19", 5) - .55, .12); a = m("C19", 5); met(balaye(1.2, 142, lambda u: 800 * (110 / 800) ** (u / 1.2), .6) * (temps(1.2) / 1.2), a, .30); met(boum(1.6, (84, 30)), m("C19", 11) + .1, .60); met(C.tremble(1.2), m("C19", 11) + .1, .22)
met(geme(2.0, 60), m("C19", 12), .30); a = m("C19", 17); met(monte(2.1, 120, 900, 143), a, .30); met(geme(2.4, 70), a, .22)
for i in range(4): met(boum(.8, (70 + 9 * i, 34)), a + .5 * i, .26)
souffle(m("C19", 26) + .6, 1.6, 300, .16)
# — le choix —
met(P.tissu(151, .35, 1100), m("C21") + .2, .14); met(geme(2.6, 48), m("C22", 3), .34); a = m("C22", 12) + .1; met(boum(1.2, (84, 36)), a, .42); met(C.claque(152, .06, 500, 2600, .012), a, .20); met(etoile(880, 1.6), a, .08)
b = m("C22", 11)
while b < m("C24"): met(P.coeur(), b, .24); b += 1.05
a = m("C23", 8); met(geme(1.6, 42), a - .3, .40); met(boum(1.0, (76, 32)), a + .2, .40); met(P.grince(.6), a, .05)
met(loin(1.2, (120, 60), 1600), m("C24", 7), .20)
for i in range(40): met(C.claque(400 + i, .05, 180, 1400, .012), m("C24", 8) + 1.3 * R.random(), .03 + .04 * R.random(), 1.8 * R.random() - .9)
for i, (q, k) in enumerate((("C25", 4), ("C25", 9), ("C25", 12))): met(boum(.9, (88 + 8 * i, 40)), m(q, k), .34 + .05 * i); met(P.tissu(160 + i, .3, 1200), m(q, k) - .2, .16); met(etoile(784 * 2 ** ((0, 4, 7)[i] / 12), 1.4), m(q, k), .09)
a = m("C25", 13)
for i in range(60): met(P.tissu(200 + i, .25, 900 + 900 * R.random()), a + 1.1 * R.random(), .05, 1.8 * R.random() - .9)
met(geme(1.4, 50), m("C26"), .30); a = m("C26", 4); met(loin(2.4, (66, 28)), a, .60)
for i, n in enumerate((0, 4, 7, 12, 16, 19)): met(etoile(784 * 2 ** (n / 12), 1.8), a + .12 * i, .06, .4 * (-1) ** i)
souffle(m("C27", 5), 2.6, 260, .30); met(loin(2.0, (56, 28)), m("C27", 9), .34); met(balaye(1.8, 171, lambda u: 420 + 240 * np.sin(np.pi * u / 1.8), .5) * cloche(temps(1.8), 1.8), m("C27", 11), .16)  # elle soupire
# — depuis —
met(geme(2.4, 54), m("C28", 4), .20); [met(etoile(1046.5 * 2 ** (n / 12), 1.5), m("C28", 10) + .2 * i, .05, .4 * (-1) ** i) for i, n in enumerate((0, 4, 7, 11, 12))]
for i in range(2): met(balaye(1.3, 175 + i, lambda u: 300 + 160 * np.sin(np.pi * u / 1.3), .5) * cloche(temps(1.3), 1.3), m("C28", 17) + 1.4 * i, .13)
met(balaye(.9, 178, lambda u: 900 * (260 / 900) ** (u / .9), .4) * cloche(temps(.9), .9), m("C28", 23), .12); met(etoile(1318.5, 1.8), m("C29", 7), .10); met(etoile(1760, 1.8), m("C29", 10), .08)
# — les coups, de l'autre côté —
a = m("C30", 8)
for i, x in enumerate((0, .42, .84)): met(cloc(150 - 6 * i), a + x, .55 + .06 * i); met(boum(.8, (90, 38)), a + x, .30)
f = fin("C31"); met(osc(D - m("C31") + .8, lambda z: 34 + 3 * z) * lisse(temps(D - m("C31") + .8) / 1.6), m("C31") - .8, .20)
for i, x in enumerate((.55, 1.0, 1.45)): met(cloc(138 - 8 * i, 1.2), f + x, .85 + .10 * i); met(loin(1.4, (84, 30), 900), f + x, .50 + .1 * i); met(C.tremble(.5), f + x, .14)
coupe = courbe((0, 1), (D - .30, 1), (D - .02, 0), (D, 0))[:, None]; FX *= coupe; AMB *= coupe


# — la musique de la marque : elle se tait au craquement, à la révélation, et avant la dernière phrase —
def pose(a, b, debut, fi, fo, g=1.0):
    n = int((b - a) * SR); x = lit(["-stream_loop", "-1", "-ss", str(debut), "-i", "video/public/musique/marque-melancolique-boucle.wav", "-t", str(b - a), "-ac", "2"]).reshape(-1, 2)[:n]; u = np.arange(len(x)) / SR; i = int(a * SR)
    MU[i:i + len(x)] += (x * (np.clip(u / fi, 0, 1) * np.clip((b - a - u) / fo, 0, 1))[:, None] * g)[:N - i]


pose(0, m("C13", 7) - .05, 0, .05, .15); pose(m("C16", 3), m("C31") - .85, 2.0, 2.2, .25)
a, b = m("C13", 14) - .1, m("C15", 7) + .3; n = int((b - a) * SR); u = np.arange(n) / SR; x = np.zeros(n); k = 0; demi = 60 / 132 / 2  # la fuite : ostinato grave et tapis, en ré mineur, écrits pour la scène
while k * demi < b - a - .2: ajoute(x, partiels((73.4, 73.4, 110, 73.4, 87.3, 73.4, 116.5, 110)[k % 8], .30, [(1, 1, 1), (2, .7, .7), (3, .5, .5), (4, .3, .35), (5, .2, .25)], .11) * att(temps(.30), .003), k * demi, .5 if k % 4 else .8); k += 1
for fr in (146.8, 174.6, 220.0): x += filtre(osc(n / SR, lambda z, fr=fr: fr * (1 + .003 * np.sin(TAU * 4.6 * z)), "scie")[:n], 120, 900)[:n] * .05 * lisse(u / 1.5)
MU[int(a * SR):int(a * SR) + n] += (salle(x * np.clip((b - a - u) / .8, 0, 1), .25, 1.8, 2600, .5)[:n] * .55)[:, None]
MU *= courbe((0, 1), (m("C16"), 1), (m("C19", 17), 1.1), (m("C22"), .8), (m("C24"), 1.0), (m("C25", 13), 1.45), (m("C26", 6), 1.35), (m("C28"), 1.0), (D, 1))[:, None]

# — mixage : la voix commande —
V = lit(["-i", O + "/voix.wav", "-ac", "1"]); V = np.pad(V, (0, max(0, N - len(V))))[:N]
w = int(.05 * SR); e = np.sqrt(np.convolve(V ** 2, np.ones(w) / w, "same")); e = np.clip(e / np.percentile(e[e > .01], 60), 0, 1); k = np.hanning(int(.22 * SR)); e = np.convolve(e, k / k.sum(), "same"); act = e > .3
rms = lambda x, q=slice(None): 20 * np.log10(np.sqrt(np.mean(x[q] ** 2)) + 1e-9)
V *= 10 ** ((-17 - rms(V, act)) / 20); MUS = MU * (1.75 - .75 * e)[:, None]; BR = (AMB * 1.5 + FX * .9) * (1 - .45 * e)[:, None]
MUS *= 10 ** ((-28 - rms(MUS.mean(1), act & (np.abs(MU).sum(1) > 1e-5))) / 20); BR *= 10 ** ((-26 - rms(BR.mean(1), act)) / 20)
# sous chaque mot, les bruits s'effacent : encore plus dans l'ouverture
mot = np.zeros(N); debut = np.zeros(N)
for p in MI["phrases"]:
    for _, a, b in p["mots"]: s = slice(int(max(0, a - .03) * SR), int((b + .02) * SR)); mot[s] = 1; debut[s] = p["id"] in ("C1", "C2", "C3")
k = np.hanning(int(.10 * SR)); k /= k.sum(); mot, debut = np.convolve(mot, k, "same"), np.convolve(debut, k, "same"); BR *= (1 - .45 * mot - .27 * debut)[:, None]; MUS *= (1 - .45 * debut)[:, None]
for nom, x in (("mixe", MUS + BR + V[:, None]), ("bruitages", BR + V[:, None])):
    y = P.limite(x * 10 ** ((-14.5 - P.sonie(x)) / 20), .66); ecrit(f"{O}/{nom}.wav", y, None); print(nom, "sonie %.1f" % P.sonie(y), "crête %.1f" % (20 * np.log10(np.abs(y).max())))
print("voix au-dessus de la musique : %.1f dB ; au-dessus des bruitages : %.1f dB" % (rms(V, act) - rms(MUS.mean(1), act), rms(V, act) - rms(BR.mean(1), act)))
faible = [(m_, round(a, 1), round(rms(V, slice(int(a * SR), int(b * SR))) - rms((MUS + BR).mean(1), slice(int(a * SR), int(b * SR))), 1)) for p in MI["phrases"] for m_, a, b in p["mots"]]
print("mots les plus couverts :", sorted(faible, key=lambda z: z[2])[:12])

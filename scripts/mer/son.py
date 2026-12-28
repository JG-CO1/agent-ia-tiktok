"""La bande son du film : voix, bruitages, ambiances, musique de la marque. Deux mixages : avec et sans musique."""
import json, os, subprocess, sys
import numpy as np
sys.path.insert(0, "scripts/longue")
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, filtre, lisse, osc, partiels, salle, temps
import sons_combat as C, sons_prenom as P

MI = json.load(open("histoires/monde-mer/minutage.json")); D = MI["duree"]; N = int(D * SR); PH = {p["id"]: p for p in MI["phrases"]}
m = lambda i, k=0: PH[i]["mots"][min(k, len(PH[i]["mots"]) - 1)][1]
fin = lambda i: PH[i]["t1"]
t = np.arange(N) / SR; R = np.random.default_rng(5); FX, AMB, MU = (np.zeros((N, 2)) for _ in range(3))


def met(x, a, g=1.0, pan=0.0):
    ajoute(FX[:, 0], x, a, g * np.cos((pan + 1) * np.pi / 4) * 1.41); ajoute(FX[:, 1], x, a, g * np.sin((pan + 1) * np.pi / 4) * 1.41)


def courbe(*pts):
    X, Y = zip(*pts); return np.interp(t, X, Y)


def lit(args):
    r = subprocess.run(["ffmpeg", "-v", "error", *args, "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, stdin=subprocess.DEVNULL).stdout; return np.frombuffer(r, "<f4").astype(float)


def baleine(d=2.6, f=(190, 330, 150)):
    x = sum(osc(d, lambda z, k=k: k * np.interp(z / d, [0, .3, .62, 1], [f[0], f[1], f[1] * .82, f[2]]) * (1 + .008 * np.sin(TAU * 5.2 * z))) * a for k, a in ((1, 1), (2, .45), (3, .22), (4.02, .08))) * cloche(temps(d), d) ** .8
    return salle(filtre(x, 90, 1800), .8, 2.8, 2200, 2.0)


corde = lambda f=420, d=.9: partiels(f, d, [(1, 1, 1), (2.01, .6, .7), (3.03, .4, .45), (4.1, .2, .3), (6.2, .12, .2)], .16) * att(temps(d), .0008)
boum = lambda d=1.6, f=(92, 33): C.basse(d, f[0], f[1], .06, .38, 1.8)
loin = lambda d, f, s=700: salle(boum(d, f), .6, 2.6, s, 1.4)
gong = lambda d, bas, haut, g: balaye(d, g, lambda z: bas + haut * np.sin(np.pi * z / d), .75) * cloche(temps(d), d)


def larme(a, g=.5, f=1760, pan=0): met(P.tinte(f, 1.4), a, .10 * g, pan); met(P.goutte(1250), a, .22 * g, pan)


def monte(d, f0, f1, g=91):
    u = temps(d); return balaye(d, g, lambda z: f0 * (f1 / f0) ** (z / d), .5) * (u / d) ** 1.6 * np.minimum(1, (d - u) / .05)


def souffle(a, d=.45, f=900, g=.16, pan=0): met(P.tissu(int(a * 97) % 900 + 1, d, f), a - d / 2, g, pan)


# — la mer au-dessus : deux houles larges, qui se taisent quand la larme la touche —
S0, S1 = m("P14") + .9, m("P15") - .1; vit = courbe((0, 1), (S0 - .9, 1), (S0, 0), (S1, 0), (S1 + 1.5, 1), (D, 1))
houle = lambda a, b, ph: .55 + .45 * np.sin(TAU * t / a + ph) * np.sin(TAU * t / b + 2 * ph)
bas = courbe((0, 1), (m("P17"), 1), (m("P19"), 1.7), (m("P26"), 2.0), (m("P30", 11), 2.2), (fin("P30") + 1, 1), (m("P33"), 1), (m("P34") - .9, .5), (D, .3))
bas *= courbe((0, 1.9), (m("P1b") - .15, 2.3), (m("P1b") + .5, 1), (D, 1))  # l'accroche : la mer est déjà sur la ville
fuite = courbe((0, 1), (m("P1b") - .1, 1), (m("P1b") + .6, .5), (S0 - .9, .5), (S0, 0), (S1, 0), (S1 + 1, .4), (m("P18"), 1), (m("P20"), .8), (m("P21"), .15), (m("P22"), .5), (m("P28"), .35), (fin("P30"), .3), (m("P31"), .6), (m("P32"), .35), (m("P33"), .2), (m("P34") - 1, 0), (D, 0))
for c in (0, 1):
    AMB[:, c] += (filtre(blanc(N, 11 + c), 90, 520) * houle(6.1, 3.7, c) * .55 + filtre(blanc(N, 21 + c), 700, 3600) * houle(4.3, 5.9, 1 + c) ** 2 * .10) * vit * bas * .16
    q = np.arange(0, D + 1, .13); AMB[:, c] += filtre(blanc(N, 41 + c), 280, 1250) * np.interp(t, q, .4 + .6 * np.random.default_rng(31 + c).random(len(q))) * fuite * .030  # la rumeur de la ville
for a, b in ((m("P30", 6), m("P30", 11)), (m("P32", 10), m("P32", 20)), (m("P34") - .35, D)):  # sous l'eau
    AMB += (filtre(blanc(N, 51), 40, 260) * np.clip((t - a) / .25, 0, 1) * np.clip((b - t) / .3, 0, 1) * .10)[:, None]; met(P.mousse(max(.6, min(2.4, b - a)), 52), a + .1, .08)

# — acte 1 : la règle —
met(boum(), 0, .55); met(loin(1.8, (62, 28)), 0, .45); larme(m("P1", 3), 1.1, 1568); met(monte(1.5, 420, 60, 60), m("P1", 4) - 1.4, .16)
a = m("P1", 4) - .06; met(boum(1.9, (74, 28)), a, .60); met(P.gerbe(61, 2.2, 130), a, .40, -.3); met(P.gerbe(62, 1.8, 180), a + .55, .30, .3); met(C.tremble(1.9), a, .22); met(baleine(2.2, (150, 250, 120)), a + .15, .26); met(gong(1.8, 160, 260, 63), a + .2, .30)
a = m("P1b") - .08; souffle(a, .4, 700, .20); met(baleine(2.4), a + .1, .22); met(P.gerbe(64, 1.8, 200), a + .2, .18, .3); souffle(m("P2") - .1, .4, 1000, .14)
# le drone : l'air qui siffle dans le plongeon, les façades qui passent, la remontée, le piqué sur le toit
a = m("P1", 4); souffle(a - .1, 1.9, 420, .34); souffle(a, .5, 1300, .22)
for i in range(4): souffle(a + .18 + .27 * i, .22, 700 + 130 * i, .13, .8 * (-1) ** i)
a = m("P1b"); souffle(a + .55, 1.0, 520, .24); a = m("P2") - .1; souffle(a + .62, 1.1, 480, .38); souffle(a + .95, .4, 1500, .20, -.3); met(loin(1.2, (80, 34), 800), a + 1.05, .34)
a = m("P2", 4) - .1; met(P.tissu(71, .35, 1700), a, .30, .3); met(corde(620, .6), a + .25, .10, .3)
met(baleine(2.8, (150, 260, 120)), m("P3") + .1, .26); met(gong(2.2, 260, 420, 72), m("P3", 7), .34, -.2); met(P.gerbe(73, 1.4, 240), m("P3", 8) + .3, .16, .3)
a = m("P4", 3); met(C.claque(81, .1, 300, 2200, .02), a + .30, .30); met(partiels(310, .5, [(1, 1, 1), (2.7, .5, .6), (5.1, .3, .3)], .07), a + .30, .14); met(P.mousse(1.6, 82), a + .2, .26)
for i in range(16): met(P.goutte(520 + 95 * i), a + .35 + .085 * i, .10 + .05 * R.random(), .6 * R.random() - .3)
met(monte(1.3, 300, 2400), m("P4", 11), .13)
for i in range(22): met(P.goutte(700 + 1300 * R.random()), m("P5", 5) + 3.0 * R.random(), .05 + .07 * R.random(), 1.6 * R.random() - .8)
met(P.tissu(75, .3, 1300), m("P6") + .1, .10); larme(m("P7", 8), 1.0); larme(m("P7", 8) + .42, .7, 1975, .3); souffle(m("P8", 7), .4, 700, .10); met(C.claque(83, .08, 250, 1500, .02), m("P8", 11), .16)
for i in range(3): met(P.tissu(131 + i, .18, 1500 + 300 * i), m("P10", 7) + .22 * i, .07, .6 - .5 * i)
# le toit, la chute, le cœur
a = m("P11", 11); met(C.claque(84, .06, 900, 4200, .01), a - .08, .30); met(C.racle(.7), a, .34); met(C.chute(), a + 1.02, .50); met(P.verre(85, .7, 26), a + 1.12, .10, -.3)
met(P.coeur(), m("P12", 3), .34); met(P.coeur(), m("P12", 3) + 1.45, .30)
# la larme monte, touche la mer, et tout s'arrête
larme(m("P13"), 1.5, 1318); larme(m("P13", 2), 1.0, 1568); a, b = m("P13", 4), m("P13", 18); met(monte(max(1.2, b - a), 260, 1500, 93), a, .14)
for i, n in enumerate((0, 2, 4, 7, 9, 12, 14, 16, 19)): met(P.tinte(880 * 2 ** (n / 12), .9), a + (b - a) * i / 9, .035, .5 * (-1) ** i)
a = m("P13", 20); met(P.goutte(430, .3), a, .55); met(P.tinte(1046.5, 2.2), a, .16); met(loin(1.4, (70, 30), 900), a + .03, .50)
met(balaye(1.2, 95, lambda u: 900 * (60 / 900) ** (u / 1.2), .6) * (1 - temps(1.2) / 1.2) ** .5, m("P14"), .16)

# — acte 2 : la mer descend —
met(boum(1.8), m("P15", 9), .40); met(C.tremble(2.4), m("P17"), .20); met(gong(1.8, 160, 260, 97), m("P17", 11), .36, .2)
d = m("P20") - m("P18") + 1.2; u = temps(d); sir = salle(filtre(osc(d, lambda z: 430 + 230 * np.sin(TAU * z / 3.4 - np.pi / 2), "scie"), 300, 1700), .9, 2.8, 1800, 1.0)[:len(u)] * np.interp(u, [0, .3, d - 2.2, d], [0, 1, .55, 0]); met(sir, m("P18"), .10, .35); met(sir, m("P18") + .21, .06, -.5)
for i in range(90): met(C.claque(300 + i, .05, 180, 1400, .012), m("P18", 3) + 3.6 * R.random(), .04 + .06 * R.random(), 1.8 * R.random() - .9)
met(loin(2.0, (54, 26)), m("P19"), .55); met(osc(2.4, lambda z: 38 + 9 * z) * cloche(temps(2.4), 2.4), m("P19", 5), .30); met(boum(1.4), m("P19", 5), .45)
# le souvenir
met(monte(.5, 500, 1800, 98), m("P21") - .35, .10); a = m("P21", 7); met(corde(330, 1.2), a, .32, -.2); met(C.corde(.9), a + .1, .18, -.2); met(C.corde(1.1), m("P21", 9), .24, .2); met(P.grince(.9), m("P21", 10), .035); met(P.mousse(1.6, 99), m("P21", 15), .16)
for i, n in enumerate((0, 4, 7, 12, 16)): met(P.tinte(1046.5 * 2 ** (n / 12), 1.4), m("P21", 22) + .17 * i, .05, .4 * (-1) ** i)
met(baleine(2.8, (120, 210, 100)), m("P22") + .3, .34); met(boum(1.8, (60, 28)), m("P22", 4), .40); b = m("P22", 10)
while b < m("P26"): met(P.coeur(), b, .22); b += 1.38
met(monte(1.4, 200, 900, 105), m("P23"), .14); met(C.claque(106, .06, 300, 2400, .015), m("P24", 2), .34); souffle(m("P24", 2), .3, 1300, .2); souffle(m("P25"), .5, 600, .14)

# — acte 3 : le choix —
met(monte(m("P27", 12) - m("P26"), 140, 1100, 107), m("P26"), .10)
for i in range(60): v = R.random() ** .6; met(P.goutte(800 + 1500 * v), m("P27") + (fin("P29") - m("P27")) * v, .03 + .05 * R.random(), 1.6 * R.random() - .8)
for i, n in enumerate((0, 3, 7, 10, 12, 15, 19, 22, 24, 19, 22, 27)): met(P.tinte(659.3 * 2 ** (n / 12), 1.2), m("P27", 3) + .24 * i, .030, .5 * (-1) ** i)
met(C.aspire(1.1), m("P27", 16) - .9, .20); met(boum(1.8, (74, 30)), m("P27", 16) + .1, .45); a = m("P29", 5); met(P.tinte(1318.5, 2.4), a, .12); met(P.tissu(108, .3, 1400), a, .14)
a = m("P30"); met(P.gerbe(109, 2.2, 140), a + .1, .34); met(loin(2.0, (64, 28), 800), a + .1, .50); met(baleine(3.0, (140, 240, 180)), m("P30", 6), .24)
a = m("P30", 11); met(monte(2.2, 160, 1500, 110), a - .3, .30); met(P.mousse(2.6, 111), a, .20); met(P.gerbe(112, 2.0, 200), a + 1.0, .20); met(baleine(2.6, (170, 290, 140)), m("P31", 4) + .6, .10)
a = m("P32", 4); met(P.tissu(113, .35, 1700), a - .05, .26, .3); met(P.goutte(700), a + 1.3, .18); met(corde(494, .8), m("P32", 16), .30, .1); met(corde(494, .8), m("P32", 17) + .18, .30, .1)
# trois coups sur la ligne, puis l'œil
for k in range(3): a = m("P33", 6) + .2 + .38 * k; met(corde((247, 233, 208)[k], 1.2), a, .40 + .08 * k, .1); met(boum(.9, (80, 36)), a, .20 + .08 * k); met(P.grince(.35), a, .03)
a = m("P34") - .35; met(osc(D - a, lambda z: 30 + 5 * z) * lisse(temps(D - a) / 1.2), a, .26); met(C.tremble(min(3.0, D - a)), a + .8, .30); met(loin(2.6, (66, 24), 600), a + .75, .75); met(baleine(2.4, (70, 118, 46)), a + .95, .40)
coupe = courbe((0, 1), (D - .30, 1), (D - .02, 0), (D, 0))[:, None]; FX *= coupe; AMB *= coupe

# — la musique de la marque : elle se tait avec les vagues, puis juste avant la dernière phrase —
def pose(a, b, debut, fi, fo, g=1.0):
    n = int((b - a) * SR); x = lit(["-stream_loop", "-1", "-ss", str(debut), "-i", "video/public/musique/marque-melancolique-boucle.wav", "-t", str(b - a), "-ac", "2"]).reshape(-1, 2)[:n]; u = np.arange(len(x)) / SR; i = int(a * SR)
    MU[i:i + len(x)] += (x * (np.clip(u / fi, 0, 1) * np.clip((b - a - u) / fo, 0, 1))[:, None] * g)[:N - i]


pose(0, m("P14") + .15, 0, .05, .25); pose(m("P15"), m("P18"), m("P15"), .8, 1.0, .8); pose(m("P20"), m("P34") - .95, 2.0, 1.2, .12)
# la fuite : un ostinato grave et un tapis, écrits pour cette scène (ré mineur)
a, b = m("P18") - .1, m("P20") + .6; n = int((b - a) * SR); u = np.arange(n) / SR; x = np.zeros(n); k = 0; demi = 60 / 132 / 2
while k * demi < b - a - .2: ajoute(x, partiels((73.4, 73.4, 110, 73.4, 87.3, 73.4, 110, 116.5)[k % 8], .30, [(1, 1, 1), (2, .7, .7), (3, .5, .5), (4, .3, .35), (5, .2, .25)], .11) * att(temps(.30), .003), k * demi, .5 if k % 4 else .8); k += 1
for fr in (146.8, 174.6, 220.0): x += filtre(osc(n / SR, lambda z, fr=fr: fr * (1 + .003 * np.sin(TAU * 4.6 * z)), "scie")[:n], 120, 900)[:n] * .05 * lisse(u / 2)
MU[int(a * SR):int(a * SR) + n] += (salle(x * np.clip((b - a - u) / .8, 0, 1), .25, 1.8, 2600, .5)[:n] * .55)[:, None]
MU *= courbe((0, 1), (m("P26"), 1), (m("P27", 12), 1.35), (m("P29", 5) - .05, 1.35), (m("P29", 5) + .1, .35), (m("P30"), .6), (m("P30", 11), 1.4), (fin("P31"), 1.1), (m("P32"), 1), (D, 1))[:, None]

# — mixage : la voix commande —
V = lit(["-i", "histoires/sorties/monde-mer/voix.wav", "-ac", "1"]); V = np.pad(V, (0, max(0, N - len(V))))[:N]
w = int(.05 * SR); e = np.sqrt(np.convolve(V ** 2, np.ones(w) / w, "same")); e = np.clip(e / np.percentile(e[e > .01], 60), 0, 1); k = np.hanning(int(.22 * SR)); e = np.convolve(e, k / k.sum(), "same"); act = e > .3
rms = lambda x, q=slice(None): 20 * np.log10(np.sqrt(np.mean(x[q] ** 2)) + 1e-9)
V *= 10 ** ((-17 - rms(V, act)) / 20); MUS = MU * (1.75 - .75 * e)[:, None]; BR = (AMB * 1.5 + FX * .9) * (1 - .45 * e)[:, None]
# sous la voix : la musique 11 dB plus bas, les bruitages 9 dB plus bas
MUS *= 10 ** ((-28 - rms(MUS.mean(1), act & (np.abs(MU).sum(1) > 1e-5))) / 20); BR *= 10 ** ((-26 - rms(BR.mean(1), act)) / 20)
# l'ouverture est la plus bruyante : sous chaque mot, les bruits s'effacent deux fois plus (la moyenne du film ne le montre pas)
mot = np.zeros(N)
for x in json.load(open("histoires/monde-mer/minutage.json"))["phrases"][:4]:
    for _, a, b in x["mots"]: mot[int(max(0, a - .03) * SR):int((b + .02) * SR)] = 1
k = np.hanning(int(.10 * SR)); mot = np.convolve(mot, k / k.sum(), "same"); BR *= (1 - .72 * mot)[:, None]; MUS *= (1 - .55 * mot * (t < m("P1b") - .02))[:, None]
O = "histoires/sorties/monde-mer"; os.makedirs(O, exist_ok=True)
for nom, x in (("mixe", MUS + BR + V[:, None]), ("bruitages", BR + V[:, None])):
    y = P.limite(x * 10 ** ((-14.5 - P.sonie(x)) / 20), .66); ecrit(f"{O}/{nom}.wav", y, None); print(nom, "sonie %.1f" % P.sonie(y), "crête %.1f" % (20 * np.log10(np.abs(y).max())))
print("voix au-dessus de la musique : %.1f dB ; au-dessus des bruitages : %.1f dB" % (rms(V, act) - rms(MUS.mean(1), act), rms(V, act) - rms(BR.mean(1), act)))

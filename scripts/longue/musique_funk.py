#!/usr/bin/env python3
"""« Niveau 99 », version 2 : la funk « Impacto Mandalão », choisie et fournie par Gabriel (26 décembre 2026), posée sur les combats du film. Rien d'autre ne change : ni l'image, ni la voix, ni les bruitages.
  python3 scripts/longue/musique_funk.py <musique.mp3>   → histoires/sorties/longue-niveau99-v2/musique-funk-{ouverture,frere,bako,rafale,silence,cendre}.wav (durée du film, muets hors des combats)
  puis  python3 scripts/longue/assembler_musique_n99.py --funk ; python3 scripts/longue/mixage.py longue-niveau99-v2
Le MP3 n'est pas dans le dépôt (il est public) : demander le fichier à Gabriel pour refaire le montage.
Le morceau : 176 battements par minute, une mesure = 1,3636 s ; montée 0 → 16,36 s ; la grosse basse entre à la mesure 12 (16,36 s) ; elle repart à la mesure 28 (38,18 s) et tient jusqu'à la mesure 39.
- La basse entre sur le premier vrai coup de chaque combat, et repart sur les plus gros. Les silences voulus (l'instant avant le coup, le poing qui s'arrête, la main attrapée) restent des silences.
- Quand quelqu'un parle, la funk passe « derrière la porte » : filtrée, plus basse. Elle se rouvre dès que la voix s'arrête.
- Deux moments calmes gardent la musique d'avant : la main que Nino attrape (Bako) et le poing tendu (Cendre). Ce ne sont plus des combats."""
import json, re, subprocess, sys, wave
from pathlib import Path
import numpy as np

R, SR = Path("histoires/sorties/longue-niveau99-v2"), 44100
lire = lambda f, v=2: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(f), "-ar", str(SR), "-ac", str(v), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, v)
F, V = lire(sys.argv[1]), lire(R / "voix.mp3", 1)[:, 0]
N = int(json.load(open(R / "minutage.json"))["duree"] * SR) + 1; V = np.pad(V, (0, max(0, N - len(V))))[:N]
K = lambda l: json.load(open(R / f"instants-{l}.json"))
MES = 4 * 60 / 176; BASSE, MILIEU, REPRISE, FIN_BOUCLE = 12 * MES, 20 * MES, 28 * MES, 39 * MES


def fft_filtre(x, coupe, ordre=4):
    """Passe-bas sans déphasage (la version « derrière la porte »)."""
    n = 1 << int(np.ceil(np.log2(len(x)))); f = np.fft.rfftfreq(n, 1 / SR)
    return np.fft.irfft(np.fft.rfft(x, n, axis=0) * (1 / np.sqrt(1 + (f / coupe) ** (2 * ordre)))[:, None], n, axis=0)[:len(x)].astype(np.float32)


def sonie(x):
    r = subprocess.run(["ffmpeg", "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", "-", "-af", "ebur128", "-f", "null", "-"], input=x.astype("<f4").tobytes(), capture_output=True).stderr.decode()
    return float(re.search(r"I:\s+(-?[\d.]+)", r[r.rfind("Summary"):]).group(1))


# ---------------------------------------------------------------- le morceau, sa version étouffée, et la voix
SOURDE = fft_filtre(F, 620)
h = SR // 100; nh = N // h; ev = np.sqrt((V[:nh * h].reshape(nh, h) ** 2).mean(1)); parle = np.convolve(ev > .012, np.ones(3), "same") > 0
i = 0
while i < nh:  # un blanc de moins de 0,6 s entre deux mots : la porte reste fermée
    if parle[i]: i += 1; continue
    j = i
    while j < nh and not parle[j]: j += 1
    if 0 < i and j < nh and j - i < 60: parle[i:j] = True
    i = j
parle = np.convolve(parle, np.ones(33), "same") > 0  # la porte se ferme 0,16 s avant le premier mot et se rouvre 0,16 s après le dernier : ni attaque ni fin de mot couverte
PLUS_FORT = 1.0  # dB au-dessus des anciens thèmes, à l'oreille (sonie) : la funk doit s'entendre


def boucle(m0, n):
    """Indices du morceau à partir de la seconde m0 ; après la mesure 39, on repart à la mesure 28 (même temps fort)."""
    q = m0 + np.arange(n) / SR; tour = FIN_BOUCLE - REPRISE
    return ((np.where(q >= FIN_BOUCLE, REPRISE + (q - FIN_BOUCLE) % tour, q)) * SR).astype(np.int64)


def pose(P, garde=None, ancien=None):
    """P = [(début, fin, seconde du morceau, {fondu, porte, v})] en secondes du film. porte = [(a, b)] : étouffée même sans voix."""
    y = np.zeros((N, 2), np.float32)
    for a, b, m0, o in P:
        i, j = int(a * SR), int(b * SR); n = j - i; I = np.minimum(boucle(m0, n), len(F) - 1); t = np.arange(n) / SR
        p = np.repeat(parle[i // h:j // h + 2].astype(np.float32), h)[i % h:][:n]
        for c, d in o.get("porte", []): p[max(0, int((c - a) * SR)):max(0, int((d - a) * SR))] = 1
        k = int(.12 * SR); w = np.hanning(2 * k + 1); w /= w.sum(); m = 1 << int(np.ceil(np.log2(n + 2 * k)))
        z = np.pad(p, (k, k), "edge"); mm = 1 << int(np.ceil(np.log2(len(z) + len(w)))); p = np.clip(np.fft.irfft(np.fft.rfft(z, mm) * np.fft.rfft(w, mm), mm)[2 * k:2 * k + n], 0, 1).astype(np.float32)[:, None]
        s = F[I] * (1 - p) + SOURDE[I] * p * SOUS_VOIX
        e = np.minimum(1, t / o.get("fondu", .006)) * np.minimum(1, (n - np.arange(n)) / SR / o.get("sortie", .03)); y[i:j] += s * e[:, None].astype(np.float32) * o.get("v", 1)
    y *= GAIN
    if garde is not None:  # la fin calme de l'ancien thème
        a, f = garde; q = np.clip((np.arange(N) / SR - a) / f, 0, 1)[:, None].astype(np.float32); y += ancien[:N] * q
    return y


SOUS_VOIX = .34; GAIN = 1.0
anc = lambda nom: np.pad(lire(R / f"musique-{nom}.wav"), ((0, N), (0, 0)))[:N]
B, C, M, E = K("bako"), K("sommet"), K("maison"), K("etages"); cendre, bako = anc("cendre"), anc("bako")
ref = sonie(cendre[int(C["perce"] * SR):int(C["rue"] * SR)]); neuf = sonie(F[int(BASSE * SR):int((BASSE + 8) * SR)]); GAIN = 10 ** ((ref + PLUS_FORT - neuf) / 20)
print(f"ancien thème {ref:.1f} LUFS, funk d'origine {neuf:.1f} LUFS → gain {GAIN:.3f}")
avant = lambda t, coup, m=BASSE: m - (coup - t)  # la basse tombe pile sur `coup`
T40 = dict(deb=428.40, a0=434.96, stop=445.02, bruit=447.15, pierre=451.78, miroir=454.32)  # duel40.ts (instants-etages.json porte le duel 60)
S = {
    # 0:00, le premier coup d'Elio ; sous le récit, derrière la porte ; « quatre secondes », rouverte ; la goutte d'eau : plus rien
    "ouverture": pose([(0, 11.92, avant(0, .33), {"porte": [(3.4, 11.92)]}), (11.92, 15.83, REPRISE, {})]),
    "frere": pose([(131.5, M["saute"] - .23, avant(131.5, M["h1"]), {"fondu": .5}), (M["grand"], 156.62, REPRISE, {})]),
    "bako": pose([(317.3, B["etai"], avant(317.3, B["coup1"]), {"fondu": .6}), (B["rafale0"], B["rafale0"] + 2.95, REPRISE, {}), (B["coup2"], B["charge"], BASSE, {"porte": [(B["frere"] - .3, B["crie"])]}),
                  (B["charge"], B["saute"] + .15, MILIEU, {}), (B["etoile"], B["attrape"] - .1, REPRISE, {"sortie": .3})], (B["attrape"] - .3, .3), bako),
    # Rafale : la basse tombe sur le premier croisement ; coupée quand Nino s'immobilise ; de retour avec la pierre ; le miroir la coupe
    "rafale": pose([(T40["deb"], T40["stop"], avant(T40["deb"], T40["a0"]), {"fondu": .4}), (T40["bruit"], T40["pierre"], avant(T40["bruit"], T40["pierre"]), {"fondu": 1.0, "v": .5}), (T40["pierre"], T40["miroir"], BASSE, {})]),
    "silence": pose([(E["deb"], E["paume"], avant(E["deb"], E["mur1"]), {"fondu": .4}), (E["boum"], 482.95, REPRISE, {"porte": [(E["reste"] - .4, 482.95)], "sortie": .1}), (E["serre"], 487.65, avant(E["serre"], E["choc3"]), {"fondu": .2, "sortie": .1})]),
    # Cendre : la montée jusqu'au premier coup ; tout s'ouvre au-dessus des nuages ; étouffée dans la rue ; « Une. Deux. Trois. » : la montée, et la basse ne tombe pas, le poing s'arrête
    "cendre": pose([(539.8, C["perce"] - .28, avant(539.8, C["coup1"]), {"fondu": .8}), (C["perce"], C["pied"] - .1, REPRISE, {"porte": [(C["rue"], C["pied"])]}), (C["pied"], C["c8"] - .3, BASSE, {}),
                    (C["c8"], C["un"] - 1.0, MILIEU, {"porte": [(C["mou"], C["un"])]}), (C["un"] - 1.0, 579.13, avant(C["un"] - 1.0, 579.13), {})], (580.0, .3), cendre),
}
for nom, y in S.items():
    c = float(np.abs(y).max()); assert c < 1, (nom, c)
    on = np.repeat(parle, h)[:N] if len(parle) * h >= N else np.pad(np.repeat(parle, h), (0, N - len(parle) * h)); joue = np.abs(y[:, 0]) > 1e-4; q = on & joue; l = ~on & joue; db = lambda x: 10 * np.log10((x ** 2).mean() + 1e-12)
    w = wave.open(str(R / f"musique-funk-{nom}.wav"), "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype("<i2").tobytes()); w.close()
    print(f"{nom:10s} crête {20 * np.log10(c):5.1f} dBFS ; sans voix {db(y[l]):.1f} dB ; sous la voix {db(y[q]):.1f} dB (voix {db(V[q]):.1f}) : {db(V[q]) - db(y[q]):.1f} dB d'écart")

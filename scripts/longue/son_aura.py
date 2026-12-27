#!/usr/bin/env python3
"""Essai de combat, version 3 « aura » (27 déc. 2026) : chaque coup tombe sur la funk (176 à la minute), chaque gros coup est un drop, et le décor casse avec du bruit.
  npx tsx scripts/mouvement/instants.ts > histoires/sorties/essai-aura/instants.json
  python3 scripts/longue/son_aura.py <musique.mp3>   → histoires/sorties/essai-aura/{bruitages,mixe}.wav
Le MP3 n'est pas dans le dépôt (il est public), les pistes seules non plus. Aucune crête au-dessus de -3 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import coeur, gerbe, goutte, limite, mousse, pas, pluie, sonie, tissu, verre, zero

R = Path("histoires/sorties/essai-aura"); I = json.load(open(R / "instants.json")); D = float(I["fin"]); N = int(round(D * SR)); T = np.arange(N) / SR; MES = 240 / 176; DEMI = MES / 8; KO, CUVE = I["ko"], I["cuve"]
piste = {k: np.zeros((N, 2)) for k in ("air", "coups", "fins")}; M = np.zeros((N, 2)); K_ = I["coups"]
def pose(k, x, t, g=1.0, pan=0.0):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(piste[k][:, c], x, max(t, 0), g * v * 1.414)
F = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2); F = F * 10 ** ((-17 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 60, 620, 4) for c in (0, 1)], 1)
def morceau(a, z, mesure, porte=0.0, fin=.012, deb=.002, v=1.0):
    """De a à z (film), la musique prise au début de la mesure donnée ; porte 1 = étouffée, (p0, p1) : elle s'ouvre."""
    i, n, j = int(a * SR), int((z - a) * SR), int(mesure * MES * SR); x0, x1 = F[j:j + n], FS[j:j + n]; t = np.arange(len(x0)) / SR; p = np.linspace(*porte, len(x0))[:, None] if isinstance(porte, tuple) else porte
    x = ((x0 * (1 - p) + x1 * p * 1.1) * v)[: N - i]; t = t[: len(x)]; M[i:i + len(x)] += x * (np.minimum(1, t / deb) * np.clip((z - a - t) / fin, 0, 1))[:, None]
def eclate(g, d=1.1, n=26):
    """du bois qui éclate : le craquement, les planches, puis ce qui retombe."""
    x = zero(d + .3); ajoute(x, C.claque(g, .1, 500, 5200, .02), 0, 1); ajoute(x, C.casse(d, g + 1, 16, 90), 0, .8); ajoute(x, C.debris(d, n, g + 2, 380, 1700, 1.5), .02, .8); return x
def aura(g, d, f0, f1): t = temps(d); return balaye(d, g, lambda x: f0 * (f1 / f0) ** ((x / d) ** 1.6), .55) * (t / d) ** 2.2 + .35 * osc(d, lambda t: .25 * f0 * (f1 / f0) ** ((t / d) ** 1.6)) * (t / d) ** 2

for i, (t, q, x, v) in enumerate(I["pas"]): pose("coups", pas(300 + 2 * i), t, .16 + .09 * v, x / 6); pose("fins", gerbe(900 + i, .3, 380), t + .01, .05 + .05 * v, x / 6)
# les coups : l'aura monte, l'air est fendu, puis la chair, la basse et le claquement tombent ensemble
for i, c in enumerate(K_):
    t, f, p, g, fille = c["t"], c["force"], c["x"] / 6, 20 + 11 * i, c["qui"] == "iris"
    if t == KO or c is K_[-1]: continue
    pose("fins", aura(g + 9, .24 if f < 2 else .34, 500 if fille else 300, 3800 if fille else 2400), t - (.24 if f < 2 else .34), .3 + .16 * f, p)
    pose("coups", C.fuse(g, .16, 700 if fille else 420, 3000 if fille else 2100), t - .15, .32 + .1 * f, p)
    if c["ou"] == "garde": pose("coups", C.gants(), t, .9, p); pose("coups", C.claque(g + 1, .06, 600, 3600, .012), t, .7, p); continue
    corps = c["ou"] in ("cotes", "ventre")
    if corps: pose("coups", C.ventre(), t, .6 + .3 * f, p)
    pose("coups", C.coup(g + 2), t, .6 + .34 * f, p); pose("coups", C.claque(g + 4, .1, 900, 6200, .022), t, .5 + .26 * f, p); pose("coups", C.basse(.5, 140, 42, .04, .15, 2.6), t, .45 + .32 * f, p); pose("coups", C.chair(150, .2, .05), t + .008, .4 + .2 * f, p)
    if f >= 1.6: pose("coups", C.coup_geant(g + 7), t, .28 + .3 * f, p)
    pose("fins", C.onde(.7), t + .02, .22 + .12 * f, p); pose("fins", tissu(g + 5, .34, 900 + 40 * i), t + .05, .2, p); pose("fins", gerbe(g + 6, .5, 300), t + .02, .1 + .1 * f, p)
    pose("coups", C.souffle(g + 10, .28 + .05 * f, (640, 1240, 2500) if c["sur"] == "mael" else (880, 1650, 2900)), t + .05, .24 + .14 * f, p)
coup = lambda ou, n=0: [c["t"] for c in K_ if c["ou"] == ou][n]; pied = next(c for c in K_ if c["m"] == "piedD"); rafale = [c for c in K_ if I["debout"] - .4 < c["t"] < I["double"] - .05]; H = [c["t"] for c in K_ if c["qui"] == "mael" and c["T"] > pied["T"] and c["t"] < I["uppercut"] + .01]; ventre, g3, g4, dbl, upper = H[0], rafale[2]["t"], rafale[3]["t"], I["double"], I["uppercut"]
# le décor qui casse, de plus en plus fort
pose("coups", eclate(601), pied["t"] + .1, .95, .55); pose("fins", C.debris(1.2, 22, 604, 300, 900, 1.3), pied["t"] + .35, .5, .6)
for i, t in enumerate(H): pose("fins", C.carton(), t + .08, .3, -.4); pose("coups", salle(partiels(700 + 90 * i, .35, C.PIERRE, .06), .2, .5, 5000, .2), t + .09, .6, -.4); pose("fins", C.debris(.6, 12, 620 + i, 900, 3200, 1.6), t + .1, .6, -.4)
for i, d in enumerate((0, .05, .11)): pose("coups", partiels(118 + 34 * i, 1.1, [(1, 1, 1), (1.52, .8, .8), (2.31, .6, .6), (3.7, .4, .4), (5.1, .3, .3)], .22), g3 + .09 + d, .55, .4)
pose("fins", C.debris(1.1, 9, 640, 200, 700, 1.2), g3 + .5, .5, .5); pose("coups", eclate(651, 1.2, 30), g4 + .09, .95, -.55)
pose("coups", verre(661, 1.8, 120), dbl + .09, 1.15, 0); pose("coups", C.mur_geant(), dbl, .7); pose("fins", C.debris(1.5, 34, 664, 400, 2000, 1.4), dbl + .1, .8)
# il glisse, il tombe à genoux ; elle retombe et la dalle cède ; ils cherchent leur souffle
pose("coups", C.racle(.8), pied["t"] + .12, .45, .5); pose("fins", gerbe(501, 1.0, 420), pied["t"] + .12, .5, .5); pose("coups", C.fuse(511, .2, 700, 3000), I["vide"] - .17, .6, .2); pose("fins", tissu(512, .3, 1700), I["vide"] - .02, .5, .2)
pose("coups", C.chute(), I["genoux"], .85, .4); pose("coups", C.basse(.5, 90, 40, .05, .12), I["genoux"], .6, .4); pose("fins", gerbe(605, .9, 260), I["genoux"], .5, .4)
for i, (d, v) in enumerate(((.3, .4), (.8, .34), (1.2, .28))): pose("coups", C.souffle(607 + i, .34, (560, 1120, 2350)), I["genoux"] + d, v, .4)
pose("coups", C.pilier(611), I["toit"], 1.15, -.4); pose("coups", C.chute(), I["toit"], 1.1, -.4); pose("coups", C.basse(.8, 120, 32, .06, .22, 2.6), I["toit"], 1.1, -.4); pose("fins", gerbe(612, 1.3, 200), I["toit"], .8, -.4); pose("coups", C.debris(1.1, 26, 613), I["toit"] + .03, .7, -.4)
pose("coups", C.souffle(615, .42, (900, 1700, 3000)), I["toit"] + .05, .6, -.4); pose("coups", C.toux(), I["toit"] + .5, .28, -.4)
for i, (d, q) in enumerate(((0, 0), (.4, 1), (.8, 0))): pose("coups", C.souffle(521 + i, .34, (520, 1080, 2300) if q == 0 else (760, 1480, 2700)), I["souffle"] - .05 + d, .4, .5 if q == 0 else -.3)
pose("coups", C.saute(), I["saut"], .6, -.2); pose("fins", tissu(531, .5, 700), I["passe"] - .2, .7); pose("coups", C.fuse(532, .34, 380, 2200), I["passe"] - .24, .6, .2); pose("coups", C.chute(), I["retombe"], .45, -.1); pose("fins", gerbe(533, .7, 300), I["retombe"], .4, -.1)
# le direct : plus de musique, le cœur, l'aura qui se charge, un trou, puis tout
pose("coups", coeur(), I["coupe"] - .1, 1.0); pose("fins", aura(541, KO - I["coupe"] + .1, 120, 2600), I["coupe"] - .13, .9); pose("coups", C.ciel(1.2), KO - 1.24, .5)
pose("coups", C.coup_geant(551), KO, 1.6); pose("coups", C.mur_geant(), KO, 1.1); pose("coups", C.basse(1.6, 150, 28, .09, .55, 2.8), KO, 1.3); pose("coups", C.claque(552, .12, 700, 6500, .024), KO, 1.2); pose("coups", C.pilier(553), KO + .28, .7); pose("coups", C.fuse(554, .55, 2800, 420), KO + .42, .9, .3)
for i in range(9): u = (i + .5) / 9; pose("coups", C.pierre(i), KO + .42 + u * (CUVE - KO - .42), .55, .1 + .4 * u)
pose("coups", C.pilier(561), CUVE, 1.3, .45); pose("fins", partiels(174, 1.3, [(1, 1, 1), (1.52, .8, .8), (2.31, .6, .6), (3.7, .4, .4), (5.1, .3, .3)], .35), CUVE, .9, .45); pose("coups", C.mur_geant(), CUVE + .01, .7, .4)
pose("coups", C.chute(), I["sol"], .9, .45); pose("fins", gerbe(562, 1.0, 220), I["sol"], .8, .45); pose("fins", C.debris(1.0, 18, 563), CUVE + .25, .4, .5)
for i, (d, v) in enumerate(((.05, .8), (.3, .7), (.7, .55), (1.2, .45), (1.8, .35))): pose("fins", gerbe(571 + 3 * i, 1.4, 170 + 50 * i), CUVE + d, v, .5 - .1 * i)
pose("fins", mousse(2.4, 581), CUVE + .3, .5, .3); pose("coups", C.souffle(583, .4, (520, 1080, 2300)), I["releve"] - .5, .34, -.2); pose("coups", C.toux(), I["releve"] + .3, .24, .3)
# la funk : elle se tait un demi-temps avant chaque gros coup, et repart pile dessus. Mesures 10-11 : pas de basse, la montée ; 12, 34, 36, 28 : ses vrais drops.
trou = DEMI * .92; morceau(0, pied["t"] - trou, 22 + 2 / 8, deb=.02); morceau(pied["t"], ventre - trou, 10, (.85, 0)); morceau(ventre, upper - trou, 12); morceau(upper, dbl - trou, 34); morceau(dbl, I["coupe"] - .05, 25, fin=.1); morceau(KO, D, 28, fin=.35)
sourd = np.interp(T, [dbl + MES * .95, dbl + MES * 1.3, I["coupe"]], [0, .75, .2], 0, 0); M = M * (1 - sourd[:, None]) + np.stack([filtre(M[:, c], 40, 480, 4) for c in (0, 1)], 1) * sourd[:, None]
eau = np.interp(T, [0, I["coupe"], I["coupe"] + .3, KO - .1, KO, KO + .8, D - .3, D], [.6, .6, .2, .0, .3, .8, .9, .3])
for c in (0, 1): piste["air"][:, c] = pluie(D + .01, 1200 + 10 * c, c)[:N] * .05 * eau + (filtre(blanc(N, 1230), 40, 160) * .5 + sum(osc(D + .01, f)[:N] * a for f, a in ((100, .012), (200, .008)))) * eau * .1
sfx = (piste["coups"] + piste["fins"]) * np.interp(T, [KO - .1, KO - .094, KO - .003, KO], [1, 0, 0, 1])[:, None]
bruit = np.tanh(sfx * .72) / .92 + piste["air"]; d = np.ones(N)   # les coups saturent un peu : ils cognent sans dépasser
for t, p in [(c["t"], .3 + .16 * c["force"]) for c in K_[:-1]] + [(KO, .55), (CUVE, .55), (I["toit"], .55), (I["genoux"], .3)]: d *= 1 - min(.62, p) * np.where(T >= t - .004, np.exp(-np.maximum(T - t, 0) / .085), 0)
mix = bruit + M * d[:, None] * 2.4
CIBLE = -11.5
def presse(x):
    for _ in range(4): x = limite(x * 10 ** ((CIBLE - sonie(x)) / 20))
    return x
G = 10 ** ((CIBLE - sonie(mix)) / 20); f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print(f"coups {f(bruit):.1f} dB, musique {f(M * d[:, None] * 2.4):.1f} dB avant réglage")
mix = presse(mix); bruit = limite(bruit * G); ecrit(R / "bruitages.wav", bruit, None); ecrit(R / "mixe.wav", mix, None)
print(f"{len(mix) / SR:.2f} s, sonie {sonie(mix):.1f} LUFS (bruitages seuls {sonie(bruit):.1f}), crêtes {20 * np.log10(np.abs(mix).max()):.2f} et {20 * np.log10(np.abs(bruit).max()):.2f} dBFS")
for t in [c["t"] for c in K_[:-1]] + [KO, CUVE]: a = int(t * SR); print(f"  {t:5.2f} s : juste avant {f(mix[a - 2600:a - 300]):.0f} dB, sur le coup {f(mix[a:a + 3500]):.0f} dB")

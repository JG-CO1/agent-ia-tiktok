#!/usr/bin/env python3
"""Essai de combat souple (27 déc. 2026) : bruitages calculés sur les instants du mouvement, plus la funk « Impacto Mandalão » choisie par Gabriel.
  npx tsx scripts/mouvement/instants.ts > histoires/sorties/essai-blocs/instants.json
  python3 scripts/longue/son_souple.py <musique.mp3>   → histoires/sorties/essai-blocs/{bruitages,mixe}.wav
Le MP3 n'est pas dans le dépôt (il est public), les pistes seules non plus. Aucune crête au-dessus de -3 dBFS."""
import json, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, cloche, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import coeur, gerbe, goutte, limite, mousse, papier, pas, pluie, sonie, tissu, verre, zero

R = Path("histoires/sorties/essai-blocs"); I = json.load(open(R / "instants.json")); D = float(I["fin"]); N = int(round(D * SR)); T = np.arange(N) / SR; MES = 240 / 176; BASSE, REPRISE = 12 * MES, 28 * MES; KO, CUVE = I["ko"], I["cuve"]
piste = {k: np.zeros((N, 2)) for k in ("air", "coups", "fins")}; M = np.zeros((N, 2))
def pose(k, x, t, g=1.0, pan=0.0):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(piste[k][:, c], x, max(t, 0), g * v * 1.414)
F = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2); F = F * 10 ** ((-17 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 60, 620, 4) for c in (0, 1)], 1)
def morceau(a, z, s, porte=0.0, fin=.02, deb=.008, v=1.0):
    """De a à z (film), la musique prise à l'instant s ; porte 1 = étouffée, ou (p0, p1) : elle s'ouvre."""
    i, n, j = int(a * SR), int((z - a) * SR), int(s * SR); x0, x1 = F[j:j + n], FS[j:j + n]; t = np.arange(len(x0)) / SR; p = np.linspace(*porte, len(x0))[:, None] if isinstance(porte, tuple) else porte
    x = ((x0 * (1 - p) + x1 * p * 1.1) * v)[: N - i]; t = t[: len(x)]; M[i:i + len(x)] += x * (np.minimum(1, t / deb) * np.minimum(1, (z - a - t) / fin))[:, None]

# les appuis : chaque pas relevé dans le mouvement claque dans l'eau
for i, (t, q, x, v) in enumerate(I["pas"]): pose("coups", pas(300 + 2 * i), t, .2 + .1 * v, x / 6); pose("fins", gerbe(900 + i, .3, 380), t + .01, .05 + .05 * v, x / 6)
# les coups : l'air fendu avant, la chair et la basse pendant, l'eau et le tissu après
for i, c in enumerate(I["coups"]):
    t, f, p, g = c["t"], c["force"], c["x"] / 6, 20 + 9 * i
    if c["t"] == KO or c is I["coups"][-1]: continue
    pose("coups", C.fuse(g, .2 if f < 2 else .34, 420 if c["qui"] == "mael" else 700, 2100 if c["qui"] == "mael" else 3000), t - (.19 if f < 2 else .33), .34 + .12 * f, p)
    if c["ou"] == "garde": pose("coups", C.gants(), t, .7, p); pose("coups", C.claque(g + 1, .06, 600, 3600, .012), t, .5, p)
    elif c["ou"] in ("cotes", "ventre"): pose("coups", C.ventre(), t, .55 + .25 * f, p); pose("coups", C.coup(g + 2), t, .4 + .22 * f, p); pose("coups", C.souffle(g + 3, .28, (560, 1150, 2400) if c["qui"] == "iris" else (780, 1500, 2700)), t + .06, .34, p)
    else: pose("coups", C.coup(g + 2), t, .5 + .3 * f, p); pose("coups", C.claque(g + 4, .1, 900, 5600, .02), t, .45 + .2 * f, p); pose("coups", C.basse(.5, 130, 44, .04, .14), t, .25 + .25 * f, p)
    pose("fins", tissu(g + 5, .34, 900 + 60 * i), t + .05, .22, p); pose("fins", gerbe(g + 6, .5, 300), t + .02, .1 + .1 * f, p)
    # la douleur : l'air qui sort d'un coup, puis la gorge qui racle ; et sous chaque coup porté, un choc sourd dans la poitrine
    if c["ou"] != "garde": pose("coups", C.basse(.42, 96, 38, .05, .12, 2.4), t, .3 + .3 * f, p); pose("coups", C.chair(150, .2, .05), t + .012, .3 + .16 * f, p); pose("coups", C.souffle(g + 10, .3 + .06 * f, (640, 1240, 2500) if c["sur"] == "mael" else (880, 1650, 2900)), t + .05, .26 + .16 * f, p)
    if f >= 1.8: pose("coups", C.coup_geant(g + 7), t, .5 + .2 * f, p); pose("fins", gerbe(g + 8, .9, 220), t + .02, .35, p)
u = next(c["t"] for c in I["coups"] if c["m"] == "piedD"); pose("coups", C.racle(.8), u + .12, .5, .5); pose("fins", gerbe(501, 1.0, 420), u + .12, .5, .5) # il glisse sur l'eau
pose("coups", C.fuse(511, .24, 700, 3000), I["vide"] - .2, .6, .2); pose("fins", tissu(512, .3, 1700), I["vide"] - .02, .5, .2) # le direct d'Iris passe dans le vide
# à bout de souffle
for i, (d, q) in enumerate(((0, 0), (.42, 1), (.86, 0))): pose("coups", C.souffle(521 + i, .34, (520, 1080, 2300) if q == 0 else (760, 1480, 2700)), I["souffle"] - .1 + d, .34, .5 if q == 0 else -.3)
# il tombe à genoux, plié, il tousse ; elle retombe sur le dos, le souffle coupé ; ils se relèvent
pose("coups", C.chute(), I["genoux"], .85, .4); pose("coups", C.basse(.5, 90, 40, .05, .12), I["genoux"], .6, .4); pose("fins", gerbe(601, .9, 260), I["genoux"], .5, .4)
for i, (d, v) in enumerate(((.34, .44), (.95, .36), (1.45, .3))): pose("coups", C.souffle(605 + i, .36, (560, 1120, 2350)), I["genoux"] + d, v, .4)
pose("coups", C.toux(), I["genoux"] + .55, .4, .4)
pose("coups", C.pilier(611), I["toit"], .75, -.4); pose("coups", C.chute(), I["toit"], 1.0, -.4); pose("coups", C.basse(.7, 110, 34, .06, .2, 2.4), I["toit"], .85, -.4); pose("fins", gerbe(612, 1.3, 200), I["toit"], .9, -.4); pose("fins", C.debris(.7, 10, 613), I["toit"] + .06, .3, -.4)
pose("coups", C.souffle(615, .42, (900, 1700, 3000)), I["toit"] + .05, .7, -.4); pose("coups", C.toux(), I["toit"] + .62, .3, -.4)
for i, d in enumerate((.3, 1.0, 1.55)): pose("coups", C.souffle(617 + i, .36, (780, 1500, 2700) if i != 1 else (560, 1120, 2350)), I["toit"] + d, .32, -.3)
# elle saute, il passe dessous
pose("coups", C.saute(), I["saut"], .55, -.2); pose("fins", tissu(531, .5, 700), I["passe"] - .2, .7); pose("coups", C.fuse(532, .4, 380, 2200), I["passe"] - .28, .6, .2); pose("coups", C.chute(), I["retombe"], .4, -.1); pose("fins", gerbe(533, .7, 300), I["retombe"], .4, -.1)
# le direct : plus de musique, deux battements de cœur, un trou, puis tout
pose("coups", coeur(), I["coupe"] - .28, .9); pose("coups", coeur(), I["coupe"] + .34, 1.0); pose("coups", C.ciel(1.4), KO - 1.46, .5); pose("fins", tissu(541, .8, 420), I["coupe"], .35, -.2)
pose("coups", C.coup_geant(551), KO, 1.25); pose("coups", C.mur_geant(), KO, .85); pose("coups", C.basse(1.6, 150, 28, .09, .55, 2.6), KO, 1.05); pose("coups", C.claque(552, .12, 700, 6500, .024), KO, .9); pose("fins", papier(), KO + .5, .7); pose("coups", C.fuse(553, .62, 2800, 420), KO + .76, .85, .3)
pose("coups", C.pilier(561), CUVE, 1.0, .45); pose("fins", partiels(174, 1.3, [(1, 1, 1), (1.52, .8, .8), (2.31, .6, .6), (3.7, .4, .4), (5.1, .3, .3)], .35), CUVE, .75, .45); pose("coups", C.mur_geant(), CUVE + .02, .45, .4)
pose("coups", C.chute(), I["sol"], .9, .45); pose("fins", gerbe(562, 1.0, 220), I["sol"], .8, .45); pose("fins", C.debris(1.0, 18, 563), CUVE + .25, .3, .5)
for i, (d, v) in enumerate(((.05, .8), (.3, .7), (.7, .55), (1.2, .45), (1.8, .35))): pose("fins", gerbe(571 + 3 * i, 1.4, 170 + 50 * i), CUVE + d, v, .5 - .1 * i)
pose("fins", mousse(2.4, 581), CUVE + .3, .5, .3); pose("coups", C.souffle(583, .4, (520, 1080, 2300)), I["releve"] - .6, .34, -.2); pose("coups", C.toux(), I["releve"] + .35, .24, .3); pose("fins", gerbe(584, .5, 420), I["releve"] + .2, .3, .3)
for d, f0, p in ((.5, 620, .4), (.86, 790, -.3)): pose("fins", salle(goutte(f0, .3), .6, 2.0, 4000, 1.4), I["releve"] + d, .22, p)
# la funk : la montée pendant qu'il encaisse, la basse tombe quand son poing à lui touche enfin ; elle s'arrête au coup double, revient étouffée, se tait 0,8 s, puis repart avec la chute
dbl = max(c["t"] for c in I["coups"][:-1]); rend = next(c["t"] for c in I["coups"] if c["ou"] == "ventre"); morceau(0, dbl + .03, BASSE - rend, fin=.03, deb=.03); morceau(dbl + .45, I["coupe"] - .02, 20 * MES + .45, (1, .1), .06, .3, .8)
morceau(KO + .76, D, REPRISE, fin=.9); print(f"coup double à {dbl:.2f} s, la basse tombe à {rend:.2f} s, silence {KO - I['coupe']:.2f} s avant le direct")
M[int((I["releve"] - .1) * SR):] = 0; morceau(I["releve"] - .1, D, REPRISE + I["releve"] - .1 - KO - .76, 1, .9, .02, .7)
# les deux coups les plus durs l'assomment : la musique passe sous l'eau, puis revient
sourd = np.zeros(N)
for c in I["coups"][:-2]:
    if c["force"] >= 2: sourd = np.maximum(sourd, np.interp(T, [c["t"], c["t"] + .02, c["t"] + .75, c["t"] + 1.5], [0, .92, .85, 0], 0, 0))
M = M * (1 - sourd[:, None]) + np.stack([filtre(M[:, c], 40, 420, 4) for c in (0, 1)], 1) * sourd[:, None] * .95
eau = np.interp(T, [0, I["coupe"], I["coupe"] + .3, KO - .1, KO, KO + .8, D - .5, D], [.7, .7, .2, .0, .3, .9, 1, .2])
creux = [(c["t"], .22 + .12 * c["force"]) for c in I["coups"][:-1]] + [(CUVE, .5), (I["sol"], .3), (I["toit"], .5), (I["genoux"], .35)]
for c in (0, 1): piste["air"][:, c] = pluie(D, 1200 + 10 * c, c)[:N] * .055 * eau
b = filtre(blanc(N, 1230), 40, 160) * .5 * eau + sum(osc(D + .01, f)[:N] * a for f, a in ((100, .012), (200, .008))) * eau
for c in (0, 1): piste["air"][:, c] += b * .12
sfx = (piste["coups"] + piste["fins"]) * np.interp(T, [KO - .1, KO - .094, KO - .003, KO], [1, 0, 0, 1])[:, None]
bruit = sfx * .45 + piste["air"]; d = np.ones(N)
for t, p in creux: d *= 1 - p * np.where(T >= t - .004, np.exp(-np.maximum(T - t, 0) / .13), 0)
mix = bruit + M * d[:, None] * 1.2
G = 10 ** ((-14.5 - sonie(mix)) / 20); mix = limite(mix * G); bruit = limite(bruit * G); ecrit(R / "bruitages.wav", bruit, None); ecrit(R / "mixe.wav", mix, None)
f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9)
print(f"{len(mix) / SR:.2f} s, sonie {sonie(mix):.1f} LUFS, crêtes {20 * np.log10(np.abs(mix).max()):.2f} et {20 * np.log10(np.abs(bruit).max()):.2f} dBFS ; par seconde :", [round(f(mix[a * SR:(a + 1) * SR])) for a in range(int(D))])

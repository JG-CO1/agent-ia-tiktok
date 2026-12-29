#!/usr/bin/env python3
"""Extrait Maël contre Minuit : les bruitages, sans musique (la funk n'est jamais dans le dépôt). Tous les coups sont déjà calés sur 176 à la minute.
  npx tsx scripts/mouvement/instants_minuit.ts > <dossier>/instants.json ; python3 scripts/longue/son_duel_minuit.py <dossier>   → <dossier>/bruitages.wav"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, temps
import sons_combat as C
from sons_prenom import coeur, gerbe, limite, medailles, mousse, pas, pluie, sonie, tinte, tissu, verre, zero
R = Path(sys.argv[1]); I = json.load(open(R / "instants.json")); D = I["fin"]; N = int(round(D * SR)); T = np.arange(N) / SR; H = 30 / 176; S = lambda n: float(np.interp(n, np.arange(96), I["vb"])); KO, UP = I["ko"], I["up"]; K = I["coups"]
piste = {k: np.zeros((N, 2)) for k in ("coups", "fins")}
def pose(k, x, t, g=1.0, pan=0.0):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(piste[k][:, c], x, max(t, 0), g * v * 1.414)
def aura(g, d, f0, f1): t = temps(d); return balaye(d, g, lambda x: f0 * (f1 / f0) ** ((x / d) ** 1.6), .55) * (t / d) ** 2.2 + .35 * osc(d, lambda t: .25 * f0 * (f1 / f0) ** ((t / d) ** 1.6)) * (t / d) ** 2
# le plongeon du drone, puis les pas
pose("fins", balaye(S(6), 11, lambda x: 260 + 1500 * (x / S(6)) ** 2, .6) * (temps(S(6)) / S(6)) ** 1.2, 0, .55); pose("fins", C.fuse(12, .9, 300, 1900), S(2), .45, -.4); pose("fins", C.fuse(13, .8, 380, 2300), S(4), .5, .4)
for i, (t, q, v) in enumerate(I["pas"]): pose("coups", pas(300 + 2 * i), t, (.2 + .1 * v) * (.6 if q == "minuit" else 1), -.2 if q == "mael" else .2)
serie = 0
for i, c in enumerate(K):
    t, f, g = c["t"], c["force"], 20 + 11 * i; m = c["qui"] == "minuit"; d = m and t > UP and t < KO
    if t == KO: continue
    pose("fins", aura(g + 9, .15 if d else .26, 240 if m else 320, 2000 if m else 2600), t - (.15 if d else .26), .3 + .14 * f); pose("coups", C.fuse(g, .15, 420, 2300), t - .14, .3 + .1 * f)
    if c["ou"].startswith("doigt"):   # un doigt : un choc sec, clair, presque rien ; le premier fait trembler toute la rue
        pose("coups", C.gants(), t, .55 + .25 * f); pose("coups", partiels(1180 + 60 * (i % 3), .5, C.PIERRE, .06), t, .35)
        if i == 0: pose("coups", C.coup_geant(31), t, .75); pose("coups", C.basse(1.0, 120, 34, .06, .3, 2.4), t, .9); pose("fins", C.onde(.95), t + .05, .8); pose("fins", gerbe(33, 1.0, 260), t + .06, .5)
        continue
    if c["ou"] in ("cotes", "ventre"): pose("coups", C.ventre(), t, .55 + .25 * f)
    k = 1 + .04 * serie; serie += d
    pose("coups", C.coup(g + 2), t, (.55 + .3 * f) * k); pose("coups", C.claque(g + 4, .1, 900, 6200, .022), t, .45 + .24 * f); pose("coups", C.basse(.45, 140, 42, .04, .14, 2.6), t, (.4 + .28 * f) * k); pose("coups", C.chair(150, .2, .05), t + .008, .4)
    pose("coups", C.casse(.7, g + 13, 12, 62), t + .03, .5); pose("coups", C.basse(.6, 95, 30, .06, .2, 2.8), t, .55 * f)
    if f >= 1.9 or m is False: pose("coups", C.coup_geant(g + 7), t, .35 + .3 * f); pose("fins", C.onde(.8), t + .03, .5)
    if d: pose("fins", C.debris(.5, 6 + serie, g + 5, 400, 1900, 1.5), t + .03, .25 + .035 * serie); pose("fins", C.souffle(g + 10, .22, (640, 1240, 2500)), t + .04, .22)
# la vitrine, le carrelage, la mousse ; il se relève
pose("coups", verre(661, 1.9, 130), I["vitre"], 1.5, -.3); pose("coups", C.mur_geant(), I["vitre"], .55, -.3); pose("coups", C.chute(), I["sol"], 1.1, -.2); pose("coups", C.pilier(611), I["sol"], .7, -.2); pose("fins", mousse(1.8, 581), I["sol"] + .1, .45); pose("coups", C.toux(), I["sol"] + .55, .4)
pose("fins", aura(71, S(3), 140, 2200), S(38.2), .8); pose("fins", tissu(72, .3, 1700), S(44.1), .7, .2)
# les téléportations : l'air se vide d'un coup, puis il claque là où il réapparaît
for i, (a, z, q) in enumerate(I["teles"]):
    m = q == "minuit"; g = 700 + 9 * i; p = .4 if i % 2 else -.4; pose("coups", C.fuse(g, max(.12, z - a + .05), 900 if m else 600, 5200 if m else 3800), a - .02, .75, p); pose("coups", C.claque(g + 1, .07, 700, 5200, .014), z, .55, -p); pose("coups", C.basse(.22, 170 if m else 210, 60, .02, .06, 2.0), z, .55, -p); pose("fins", gerbe(g + 2, .4, 420), z, .3, -p)
    if m: pose("fins", partiels(294, .5, C.PIERRE, .12), a, .3)
# l'uppercut : le temps s'étire, on n'entend plus que le chapeau
pose("fins", C.ciel(1.3), UP + .15, .5); [pose("fins", tissu(80 + i, .3, 700), UP + .35 + .33 * i, .4, .2) for i in range(4)]; pose("coups", C.chute(), I["chapeau"], .25, .3)
for i, t in enumerate(I["tings"]): pose("coups", tinte(2349.3, 1.7), t, .75 if i else .5, .25); pose("fins", medailles(5, .4, 90 + i), t + .03, .3, .25)
pose("fins", C.tremble(1.2), S(55), .5); pose("coups", coeur(), S(74.4), .9); pose("fins", aura(99, KO - S(78.2) - .06, 160, 3200), S(78.2), 1.0)
# le douzième
pose("coups", C.coup_geant(551), KO, 1.6); pose("coups", C.mur_geant(), KO, 1.1); pose("coups", C.basse(1.6, 150, 28, .09, .55, 2.8), KO, 1.3); pose("coups", C.claque(552, .12, 700, 6500, .024), KO, 1.2); pose("coups", C.pilier(553), KO + .34, 1.1); pose("fins", C.debris(1.8, 44, 554, 300, 1700, 1.4), KO + .36, 1.0); pose("fins", gerbe(555, 1.4, 180), KO + .36, .6)
for i in range(8): pose("coups", C.pierre(i), KO + .5 + .17 * i, .5 - .04 * i, .5 * (-1) ** i)
eau = np.interp(T, [0, S(9.4), S(10), S(10) + .5, S(15), UP, UP + .1, S(53), S(74), KO - .3, KO, KO + .7, D - .35, D], [.7, .7, .1, .12, .7, .7, .15, .6, .6, .15, .3, .8, .8, .1])
air = np.stack([pluie(D + .01, 1200 + 10 * c, c)[:N] * .05 * eau + filtre(blanc(N, 1230), 40, 160) * .05 * eau for c in (0, 1)], 1)
x = np.tanh((piste["coups"] + piste["fins"]) * np.interp(T, [KO - .09, KO - .084, KO - .003, KO], [1, 0, 0, 1])[:, None] * .72) / .92 + air
for _ in range(4): x = limite(x * 10 ** ((-13.5 - sonie(x)) / 20))
ecrit(R / "bruitages.wav", x, None); print(f"{len(x) / SR:.2f} s, sonie {sonie(x):.1f} LUFS, crête {20 * np.log10(np.abs(x).max()):.2f} dBFS")

#!/usr/bin/env python3
"""Rinto contre Brik : la bande-son du combat, sans voix. Chaque coup tombe sur la funk (176 à la minute) ; les temps sont en mesures, comme dans video/rinto/combat.ts.
  python3 scripts/rinto/son_combat.py <musique.mp3> <dossier>   → <dossier>/{bruitages,mixe}.{wav,m4a}
Le MP3 n'est pas dans le dépôt (il est public), les pistes seules non plus. Aucune crête au-dessus de -3 dBFS."""
import subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "longue"))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import coeur, gerbe, goutte, limite, mousse, pas, pluie, sonie, tissu, tinte, verre, zero

MES = 240 / 176; N = int(round(614 / 30 * SR)); D = N / SR; T = np.arange(N) / SR; U = T / MES; R = Path(sys.argv[2]); R.mkdir(parents=True, exist_ok=True)
C1, C2, C3, C4, SOL, ELAN, CONTACT, ONDE, PAN, RAIL, BOULE, COUPE, MOI = 2, 3, 3.5, 4, 5.5, 6.85, 8.5, 9, 9.5, 9.8, 11.5, 13.35, 13.95
piste = {k: np.zeros((N, 2)) for k in ("air", "coups", "fins")}; M = np.zeros((N, 2))
def pose(k, x, u, g=1.0, pan=0.0, d=0.0):
    a = (np.clip(pan, -.8, .8) + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(piste[k][:, c], x, max(u * MES + d, 0), g * v * 1.414)
F = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-ar", str(SR), "-ac", "2", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").reshape(-1, 2); F = F * 10 ** ((-17 - sonie(F)) / 20); FS = np.stack([filtre(F[:, c], 60, 620, 4) for c in (0, 1)], 1)
def morceau(a, z, mesure, porte=0.0, fin=.012, deb=.002, v=1.0):
    """De la mesure a à la mesure z du film, la musique prise à la mesure donnée ; porte 1 = étouffée, (p0, p1) : elle s'ouvre."""
    i, n, j = int(a * MES * SR), int((z - a) * MES * SR), int(mesure * MES * SR); x0, x1 = F[j:j + n], FS[j:j + n]; t = np.arange(len(x0)) / SR; p = np.linspace(*porte, len(x0))[:, None] if isinstance(porte, tuple) else porte
    x = ((x0 * (1 - p) + x1 * p * 1.1) * v)[: N - i]; t = t[: len(x)]; M[i:i + len(x)] += x * (np.minimum(1, t / deb) * np.clip(((z - a) * MES - t) / fin, 0, 1))[:, None]
def eclate(g, d=1.1, n=26): x = zero(d + .3); ajoute(x, C.claque(g, .1, 500, 5200, .02), 0, 1); ajoute(x, C.casse(d, g + 1, 16, 90), 0, .8); ajoute(x, C.debris(d, n, g + 2, 380, 1700, 1.5), .02, .8); return x
def aura(g, d, f0, f1): t = temps(d); return balaye(d, g, lambda x: f0 * (f1 / f0) ** ((x / d) ** 1.6), .55) * (t / d) ** 2.2 + .35 * osc(d, lambda t: .25 * f0 * (f1 / f0) ** ((t / d) ** 1.6)) * (t / d) ** 2

# le drone plonge ; Brik tape dans ses gants, puis il fonce
pose("fins", balaye(1.35, 11, lambda x: 900 * np.exp(-x / .7) + 160, .7) * np.minimum(1, temps(1.35) / .05) * (1 - temps(1.35) / 1.35) ** .7, 0, .7); pose("coups", C.gants(), .70, .8, .5); pose("coups", C.souffle(21, .4, (520, 1080, 2300)), 1.02, .5, .4)
for i in range(7): x = 4.45 - 3.55 * (i / 6) ** 1.15; pose("coups", C.pas_geant(30 + 2 * i), 1.33 + .105 * i, .34 + .05 * i, x / 6); pose("fins", gerbe(50 + 2 * i, .3, 380), 1.33 + .105 * i, .14, x / 6)
# les coups évités : l'aura monte, l'air claque, et rien ne touche
for i, (u, f, g0) in enumerate(((C1, 1.5, 420), (C2, 1.2, 520), (C3, 1.3, 380), (C4, 1.7, 460))):
    pose("fins", aura(100 + 9 * i, .3, 280, 2600), u, .34 + .12 * f, .25, -.3); pose("coups", C.fuse(103 + 9 * i, .17, g0, 2900), u, .5 + .16 * f, .15, -.14); pose("coups", C.fuse(104 + 9 * i, .3, 2900, 380), u, .42 + .14 * f, -.3, .01)
    pose("coups", C.claque(105 + 9 * i, .07, 700, 6200, .013), u, .42 + .14 * f, -.1); pose("coups", C.basse(.4, 130, 44, .035, .11, 2.2), u, .34 + .18 * f, -.1); pose("coups", C.souffle(106 + 9 * i, .28, (560, 1150, 2400)), u, .26 + .08 * f, .3, .02); pose("fins", tissu(107 + 9 * i, .3, 1300), u, .34, -.3, -.06)
for i, (u, x) in enumerate(((2.12, .1), (2.45, .15), (2.95, .05), (3.05, .2), (3.42, .1), (4.23, .1), (4.4, .1))): pose("coups", C.pas_geant(200 + 3 * i), u, .30, x); pose("fins", gerbe(201 + 3 * i, .3, 400), u, .10, x)
pose("coups", C.saute(), 3.82, .3, .2)
# il lèche sa glace, tranquille ; Brik enrage
for i, u in enumerate((.45, 1.0, 4.52, 4.8, 12.08)): pose("fins", mousse(.14, 230 + i) * np.hanning(int(round(.14 * SR))), u, .55, -.2); pose("fins", goutte(520 + 60 * i, .12), u, .22, -.2, .1)
pose("coups", C.souffle(241, .42, (480, 1000, 2200)), 4.62, .5, .3); pose("fins", aura(243, .5, 120, 900), SOL, .8, .2, -.52)
# les deux poings dans la rampe : elle se fend, la boule s'envole
pose("coups", C.saute(), 5.05, .7, .2); pose("coups", C.fuse(251, .22, 2400, 420), SOL, .7, .1, -.2)
pose("coups", C.coup_geant(252), SOL, 1.35); pose("coups", C.mur_geant(), SOL, 1.0); pose("coups", C.basse(1.3, 140, 30, .08, .42, 2.8), SOL, 1.2); pose("coups", C.craquelure(1.1), SOL, .8, -.3, .04); pose("coups", eclate(253, 1.3, 34), SOL, .8, -.3, .05); pose("fins", C.debris(1.7, 40, 257, 380, 2200, 1.3), SOL, .8, -.1, .18); pose("fins", gerbe(258, 1.2, 220), SOL, .6)
pose("fins", C.fuse(261, .5, 600, 2600), SOL, .4, -.3, .05); pose("fins", tinte(1760, 1.2, .8), 5.62, .3, -.3)
for i, d in enumerate((.42, .55, .9)): pose("fins", partiels(1180 + 240 * i, .22, C.FER, .05), SOL, .34, -.4 + .3 * i, d)
pose("fins", goutte(300, .3), 6.55, .5, -.2); pose("coups", C.souffle(262, .3, (560, 1150, 2400)), 6.38, .3, .4)
# le ralenti : le bras passe comme un avion, le cœur, l'aura des deux doigts, un trou
pose("coups", C.fuse(271, 1.7, 900, 70), 6.95, .9, .2); pose("fins", tissu(272, 1.1, 380), 7.3, .8, -.2); pose("coups", coeur(), 7.0, .8); pose("coups", coeur(), 7.75, .9); pose("coups", C.claque(273, .05, 900, 5200, .01), CONTACT, .5); pose("fins", tinte(2349, 1.0, .8), CONTACT, .45); pose("fins", aura(274, .62, 160, 3600), ONDE, .95, 0, -.66)
# l'onde : tout part d'un coup, il traverse le panneau, il finit dans la barrière
pose("coups", C.coup_geant(281), ONDE, 1.6); pose("coups", C.mur_geant(), ONDE, 1.0); pose("coups", C.basse(1.7, 150, 27, .09, .6, 2.9), ONDE, 1.35); pose("coups", C.claque(282, .12, 700, 6500, .024), ONDE, 1.2); pose("coups", C.ventre(), ONDE, .9); pose("fins", C.onde(1.1), ONDE, .7, .1, .06); pose("coups", C.fuse(283, .6, 2800, 420), ONDE, .9, .3, .10); pose("coups", C.souffle(284, .4, (520, 1080, 2300)), ONDE, .5, .3, .05)
pose("coups", verre(291, 1.7, 110), PAN, .95, .3); pose("coups", eclate(292, 1.3, 36), PAN, 1.1, .3); pose("coups", C.pilier(295), PAN, .9, .3); pose("fins", C.debris(1.7, 44, 296, 500, 2600, 1.3), PAN, .8, .35, .15)
pose("coups", C.pilier(301), RAIL, 1.1, .5); pose("coups", partiels(174, 1.6, [(1, 1, 1), (1.52, .8, .8), (2.31, .6, .6), (3.7, .4, .4), (5.1, .3, .3)], .4), RAIL, .8, .5); pose("coups", C.chute(), RAIL + .1, .8, .5); pose("fins", gerbe(303, 1.0, 220), RAIL, .6, .5)
for i, (d, g) in enumerate(((.55, .5), (.8, .4), (1.3, .34))): pose("fins", C.debris(.6, 9, 311 + i, 500, 2400, 1.6), RAIL, g, .4, d)
# il se tourne, la boule retombe : ploc
for i, (u, g) in enumerate(((10.45, .5), (10.6, .45))): pose("coups", pas(321 + 2 * i), u, g, -.1)
pose("fins", balaye(.7, 331, lambda x: 2600 * np.exp(-x / .5), .35) * (temps(.7) / .7) ** 1.5, BOULE, .55, -.3, -.7); pose("coups", C.claque(332, .05, 400, 2600, .012), BOULE, .75, -.3); pose("coups", goutte(420, .3), BOULE, 1.0, -.3); pose("fins", tinte(2637, 1.4, 1.0), BOULE, .8, -.3, .03)
# Brik cherche son souffle ; Rinto s'en va, s'arrête, et repart
for i, u in enumerate((12.14, 12.72, 13.0)): pose("coups", C.souffle(341 + i, .34, (520, 1080, 2300)), u, .3, .3)
for i, u in enumerate((13.27, 13.48, 13.70)): pose("coups", pas(351 + 2 * i), u, .75 - .06 * i, -.05)
pose("coups", C.basse(.9, 110, 38, .06, .3, 2.4), MOI, .35); pose("fins", tinte(1760, 1.6, 1.0), MOI, .5)
# la funk : montée, drop sur le premier poing ; elle se tait un demi-temps avant chaque gros coup et repart pile dessus
trou = .125 * .92; morceau(0, C1 - trou, 10, (.45, 0), deb=.02); morceau(C1, SOL - trou, 12); morceau(SOL, 6.7, 34, fin=.12); morceau(6.7, CONTACT, 35.2, .92, fin=.05, v=.62); morceau(ONDE, COUPE, 28, fin=.05); morceau(14, 15.1, 34, fin=.05)
fin = np.interp(T, [D - .45, D - .02], [1, 0]); eau = np.interp(U, [0, 1, 6.7, 7, 8.4, 8.9, 9, 9.6, 13.3, 13.5, 15], [.8, .6, .6, .22, .2, .0, .3, .7, .8, 1, .8])
for c in (0, 1): piste["air"][:, c] = pluie(D + .01, 1200 + 10 * c, c)[:N] * .06 * eau + filtre(blanc(N, 1230), 40, 160) * .05 * eau
sfx = (piste["coups"] + piste["fins"]) * np.interp(T, [ONDE * MES - .07, ONDE * MES - .064, ONDE * MES - .003, ONDE * MES], [1, 0, 0, 1])[:, None]
bruit = (np.tanh(sfx * .72) / .92 + piste["air"]) * fin[:, None]; d = np.ones(N)
for u, p in ((C1, .5), (C2, .4), (C3, .4), (C4, .5), (SOL, .55), (ONDE, .58), (PAN, .5), (RAIL, .45), (BOULE, .45), (MOI, .3)): d *= 1 - p * np.where(U >= u - .003, np.exp(-np.maximum((U - u) * MES, 0) / .085), 0)
mus = M * (d * fin)[:, None] * 2.4; mix = bruit + mus; CIBLE = -11.5
def presse(x):
    for _ in range(4): x = limite(x * 10 ** ((CIBLE - sonie(x)) / 20))
    return x
f = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); print(f"bruitages {f(bruit):.1f} dB, musique {f(mus):.1f} dB avant réglage"); G = 10 ** ((CIBLE - sonie(mix)) / 20)
mix = presse(mix); bruit = limite(bruit * G); ecrit(R / "bruitages.wav", bruit, None); ecrit(R / "mixe.wav", mix, None)
crete = lambda x: 20 * np.log10(np.abs(x).max()); print(f"{D:.2f} s, sonie {sonie(mix):.1f} LUFS (sans musique {sonie(bruit):.1f}), crêtes {crete(mix):.2f} et {crete(bruit):.2f} dBFS"); assert crete(mix) <= -3 and crete(bruit) <= -3
def encode(nom, x):
    """L'encodeur AAC ajoute des crêtes : on les mesure sur le fichier décodé (vraie crête, suréchantillonnée) et on baisse le limiteur jusqu'à -3 dBFS."""
    c, w, m = .70, R / f"_{nom}.wav", R / f"{nom}.m4a"
    for _ in range(6):
        ecrit(w, limite(x, c), None); subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-c:a", "aac", "-aac_coder", "fast", "-b:a", "320k", "-ar", "48000", m], check=True)
        y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", m, "-ar", "192000", "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4"); v = crete(y)
        if v <= -3: break
        c *= 10 ** ((-3.1 - v) / 20)
    w.unlink(); assert v <= -3, (nom, v); print(f"{nom}.m4a : vraie crête {v:.2f} dBFS, sonie {sonie(limite(x, c)):.1f} LUFS")
encode("mixe", mix); encode("bruitages", bruit)
for n, u in (("poing", C1), ("crochet", C2), ("uppercut", C3), ("pied", C4), ("sol", SOL), ("onde", ONDE), ("panneau", PAN), ("boule", BOULE), ("Personne", MOI)): a = int(u * MES * SR); print(f"  {n:9s}{u * MES:6.2f} s : avant {f(mix[a - 2600:a - 300]):4.0f}, dessus {f(mix[a:a + 3500]):4.0f} dB ; sans musique {f(bruit[a - 2600:a - 300]):4.0f}, {f(bruit[a:a + 3500]):4.0f}")

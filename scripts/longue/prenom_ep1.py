"""Épisode 1, « Cent jours » : le montage (images, voix) et le son. Instants des modules : ep1-debut.ts (300 s), combat1.ts (0-44 s, l'essai validé), ep1-fin.ts (340 s)."""
import os
from pathlib import Path
import numpy as np
from synthe import SR, ajoute, att, balaye, cloche, expo, lisse, osc, partiels, salle, temps
import orchestre as O
import sons_combat as C
from sons_prenom import arrache, bourdon, etincelle, gerbe, goutte, medailles, papier, pas, tinte, tissu

R = Path(os.environ.get("IMAGES_PRENOM", "/tmp/claude-0/s/658081982936/scratchpad")); E = Path("histoires/sorties/longue-prenom-essai1")
SEGMENTS = [(R / "rendu/ep1/debut/muet.mp4", 0, 17.2), (R / "minuit_muet2.mp4", 2.4, 38.0), (R / "rendu/ep1/pont/muet.mp4", 0, 6.2), (R / "rendu/ep1/fin/muet.mp4", 0, 22.6)]
CO, FI = 17.2 - 2.4, 17.2 + 35.6 + 6.2            # combat : instant T -> T + CO ; fin : f -> f + FI
VOIX = [(1, .12), (2, 6.72), (3, 8.62), (4, 13.05), (5, 2.62 + CO), (6, FI + 3.1), (7, FI + 8.95), (8, FI + 12.85), (9, FI + 17.45)]
OISEAU = (76, 81, 84)                              # les trois notes d'Elma (dans le ton de la funk, autour de la)


def oiseau(ep, t, g=.3, pas_=.28, d=2.6):
    for i, m in enumerate(OISEAU): ep.musique(salle(O.piano(m, d), .35, 2.0, 4200, .8), t + pas_ * i, g, -.15 + .15 * i)


def son(ep, F):
    b, S = ep.bruit, .45                          # .45 : le même niveau que l'essai
    # ---------------------------------------------------------------- le début : une bagarre, la règle, Maël et Elma, Minuit
    ep.averse(0, 17.45); b(C.fuse(801, .3, 500, 1900), .04, .4 * S, -.2); b(C.coup(802), .34, 1.1 * S); b(gerbe(803, .9, 260), .42, .5 * S, .3); b(C.chute(), 1.42, .7 * S, .3); b(gerbe(804, .7, 300), 1.44, .5 * S, .3)
    b(pas(806), 1.7, .4 * S, -.2); b(tissu(805, .35, 900), 2.1, .3 * S); b(C.gants(), 2.42, .5 * S)
    for i in range(3): b(arrache(i), 2.78 + .16 * i, .75 * S, .1)
    t = temps(1.2); b(osc(1.2, lambda t: 420 * .32 ** (t / 1.2)) * cloche(t, 1.2) + .6 * balaye(1.2, 808, lambda u: 1800 * .25 ** (u / 1.2), .5) * cloche(t, 1.2), 4.15, .35 * S); b(C.basse(.9, 96, 40, .06, .3), 5.5, .7 * S); b(tinte(1760, 1.2), 5.5, .3 * S)
    ep.musique(O.nappe((33, 45, 52), 5.2, 700), 0, .10)
    b(tissu(811, .4, 1100), 6.15, .25 * S, -.2); oiseau(ep, 8.18, .085, .16, 1.4)
    b(tinte(2349.3, 2.0), 10.95, .95 * S, .1)
    for i in range(14): b(pas(820 + 2 * i), 11.35 + .27 * i, (.16 + .1 * (i % 2)) * S, .5 - .05 * i)
    b(medailles(8, .8, 850), 12.2, .2 * S, -.1); b(tissu(852, .5, 520), 14.95, .35 * S, -.3); b(C.aspire(.62), 14.95, .3 * S)
    for i in range(4): b(arrache(i), 15.5 + .3 * i, .6 * S, .5)
    b(C.fuse(855, .5, 420, 1600), 16.75, .4 * S)
    # ---------------------------------------------------------------- le combat : les pistes de l'essai que Gabriel a validé, à l'identique
    lus = {k: _wav(E / f"{k}.wav") for k in ("bruitages", "mixe")}; a, z = int(2.4 * SR), int(44.0 * SR); n = z - a; f = np.minimum(1, np.minimum(np.arange(n) / (.12 * SR), (n - np.arange(n)) / (.3 * SR)))[:, None]
    ep.bruit(lus["bruitages"][a:z] * f, 2.4 + CO); ep.musique((lus["mixe"] - lus["bruitages"])[a:z] * f, 2.4 + CO)
    if F is not None:                             # la montée de la funk commence dès que Maël apparaît, « derrière la porte », et s'ouvre avec Minuit
        FS = np.stack([O.filtre(F[:, c], 30, 420, 2) for c in (0, 1)], 1); s0 = 9.04 - CO; k = .55; x0 = -s0
        ep.morceau(F, x0, 10.85, 0.0, k * .5, .3, .05, 1.0, FS); ep.morceau(F, 11.5, 17.2, 11.5 + s0, k, .5, .02, .45, FS)
    ep.silence(10.86, 10.94, .05, .05, "ba")
    # ---------------------------------------------------------------- la fin : deux bottes, quatre lettres, cent jours, un bol
    P = lambda i: FI + 5.95 + .42 * i; ep.averse(FI - .5, ep.D, graine=1300); b(tissu(861, .5, 520), FI + .3, .35 * S, .2); b(medailles(7, .6, 862), FI + .5, .25 * S, .2); b(C.aspire(.62), FI + .88, .3 * S, .1); b(pas(863), FI + 1.2, .4 * S, -.5); b(pas(865), FI + 1.45, .5 * S, -.3)
    b(gerbe(867, 1.2, 240), FI + 1.95, .85 * S); b(C.pas_geant(868), FI + 1.95, .55 * S); ep.musique(O.nappe((33, 45, 52, 60), 10.4, 520, 2.2, 1.6), FI + 2.1, .12); b(tissu(869, .4, 700), FI + 5.3, .3 * S, .2)
    for i in range(4): b(arrache(i), P(i), .6 * S, -.1 + .1 * i); b(tinte((1174.7, 1396.9, 1760, 2349.3)[i], 1.8), P(i) + .6, (.4 + .06 * i) * S, .2)
    b(C.gants(), FI + 8.5, .4 * S, .2); b(medailles(6, .4, 871), FI + 8.55, .2 * S, .2); b(etincelle(873, .35), FI + 10.42, .5 * S, -.3); b(bourdon(98, 3.4), FI + 10.75, .75 * S); b(C.basse(1.0, 90, 36, .06, .3), FI + 10.75, .6 * S)
    t = temps(5.5); b((osc(5.5, 100, "scie") * .4 + osc(5.5, 200) * .3) * np.minimum(1, t / .05) * np.minimum(1, (5.5 - t) / 1.5), FI + 10.75, .035 * S, -.3)
    for i in range(18): b(pas(880 + 2 * i), FI + 10.5 + .34 * i, .2 * S * (1 - i / 24), .6)
    b(tissu(921, .3, 900), FI + 12.8, .3 * S); b(C.chute(), FI + 15.0, .3 * S); oiseau(ep, FI + 14.95, .42, .42, 3.4)
    b(salle(partiels(1180, .7, [(1, 1, 1), (2.32, .6, .6), (3.85, .35, .4), (5.6, .2, .3)], .09), .15, .8, 6000), FI + 16.95, .8 * S, .1); b(C.claque(923, .06, 700, 5200, .01), FI + 16.95, .6 * S); b(gerbe(924, .4, 500), FI + 16.97, .35 * S); b(tissu(925, .4, 1000), FI + 17.3, .2 * S, .3)
    ep.silence(FI + 16.75, FI + 16.94, .15, .06, "bam"); b(tissu(926, .5, 800), FI + 20.1, .3 * S); b(O.geant(50), FI + 21.6, .55 * S); b(tinte(1760, 1.0), FI + 21.6, .4 * S, -.2); b(etincelle(928, .2), FI + 21.55, .4 * S, -.2)
    ep.musique(O.piano(57, 2.6) + O.piano(45, 2.6), FI + 21.6, .25)


def _wav(p):
    import wave
    with wave.open(str(p)) as w: return np.frombuffer(w.readframes(w.getnframes()), "<i2").reshape(-1, 2) / 32767.0

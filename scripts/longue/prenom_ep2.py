"""Épisode 2, « Porte l'eau » : le montage (images, voix) et le son. Instants des modules : ep2.ts (400 s), entrainement.ts (200 s), duel.ts (100 s)."""
import json, os
from pathlib import Path
import numpy as np
from synthe import SR, balaye, blanc, cloche, filtre, osc, partiels, salle, temps
import orchestre as O
import sons_combat as C
from prenom_ep1 import _wav
from sons_prenom import coeur, etincelle, gerbe, goutte, pas, papier, tinte, tissu, zero

R = Path(os.environ.get("IMAGES_PRENOM", "/tmp/claude-0/s/658081982936/scratchpad")); E = Path("histoires/sorties/longue-prenom-essai2")
NEUF, TR, TR2, DU = R / "rendu/ep2/neuf/muet.mp4", R / "rentr/muet.mp4", R / "rentr2/muet.mp4", R / "rduel2/muet.mp4"; P2 = 134 / 30
SEGMENTS = [(NEUF, 0, 3.3), (TR2, 0, 2.9), (NEUF, 3.3, 7.4), (TR2, 2.9, P2), (TR, P2, 13.9), (NEUF, 7.4, 12.2), (DU, 0, 4.05), (NEUF, 12.2, 33.7)]
# instant d'un module -> instant de l'épisode, plage par plage
CR, SE, EX, IR, JT, SU = 3.3, 6.2 - 3.3, 10.3 - 2.9, 21.3 - 7.4, 26.1, 30.15 - 12.2
VOIX = [(12, CR + .28), (13, SE + 4.25), (14, SE + 5.45), (15, EX + 4.62), (16, IR + 7.8), (17, SU + 25.75)]
MES = 240 / 176; BASSE, REPRISE = 12 * MES, 28 * MES                                      # la funk : la basse entre à 12 mesures, le grand retour à 28


def son(ep, F):
    b, S = ep.bruit, .45; J = json.load(open(E / "instants.json")); I = J["duel"]["I"]
    # ---------------------------------------------------------------- la porte, puis la craie
    ep.averse(0, 21.4); ep.averse(21.2, SU + 19.6, .06, 1230); ep.averse(SU + 20.75, ep.D, .055, 1260)
    b(O.geant(50), .04, .4 * S); b(tinte(1760, 1.0), .04, .35 * S); ep.musique(O.nappe((33, 45, 52), 3.4, 520), 0, .09)
    for i in range(5): b(pas(1001 + 2 * i), .32 + .17 * i, (.12 + .05 * i) * S, -.5)
    b(C.coup(1011), 1.4, 1.0 * S, -.2); b(C.casse(.8, 1012, 18, 70), 1.41, .5 * S, -.2); b(partiels(210, .5, [(1, 1, 1), (1.5, .7, .7), (2.4, .5, .4)], .07), 1.42, .55 * S, -.3); b(partiels(188, .6, [(1, 1, 1), (1.5, .7, .7), (2.4, .5, .4)], .09), 1.63, .3 * S, -.5)
    for i, t in enumerate((1.55, 1.75, 1.98)): b(pas(1015 + 2 * i), t, .5 * S, -.2 + .1 * i)
    b(C.toux(), 2.3, .14 * S)
    for i in range(5): b(partiels(1250, .16, [(1, 1, 1), (2.6, .4, .5)], .03), .5 + .62 * i, .1 * S, .3)     # la louche
    # ---------------------------------------------------------------- les exercices : les pistes de l'essai que Gabriel a validé
    lus = {f"{q}-{k}": _wav(E / f"{q}-{k}.wav") for q in ("entrainement", "duel") for k in ("bruitages", "mixe")}
    def essai(q, a, z, t, g=1.0, mus=1.0, deb=.03, fin=.04):
        i, j = int(a * SR), int(z * SR); n = min(j, len(lus[q + "-bruitages"])) - i; e = np.minimum(1, np.minimum(np.arange(n) / (deb * SR), (n - np.arange(n)) / (fin * SR)))[:, None]; x, y = lus[q + "-bruitages"][i:i + n] * e, lus[q + "-mixe"][i:i + n] * e
        ep.bruit(x, t, g); (ep.musique(y - x, t, mus) if mus else None)
    essai("entrainement", 0, 2.9, CR, mus=.8); essai("entrainement", 2.9, 13.9, EX + 2.9, fin=.12)
    # les seaux : deux bras qui descendent d'un coup, puis le pied de Mamie
    b(tissu(1021, .3, 900), SE + 3.45, .3 * S, .2); b(partiels(640, .25, [(1, 1, 1), (2.4, .5, .5)], .03), SE + 3.42, .3 * S, .2)
    b(C.claque(1022, .08, 420, 2600, .015), SE + 3.98, .9 * S); b(C.basse(.35, 110, 55, .03, .1), SE + 3.98, .7 * S); b(gerbe(1023, .7, 280), SE + 3.98, .6 * S); b(C.gants(), SE + 3.98, .3 * S)
    for i in range(6): b(partiels(620 + 40 * (i % 3), .2, [(1, 1, 1), (2.4, .5, .5)], .03), SE + 4.6 + .42 * i, .13 * S, -.1 + .04 * i)
    b(C.claque(1024, .05, 700, 4200, .012), SE + 7.0, .9 * S, .1); b(C.bonk(), SE + 7.0, .6 * S, .1); b(gerbe(1025, .5, 320), SE + 7.05, .4 * S)
    if F is not None:
        FS = np.stack([O.filtre(F[:, c], 30, 420, 2) for c in (0, 1)], 1); k = .55
        ep.morceau(F, SE + 4.02, EX + 2.86, 4 * MES, k * .45, .05, .1, 1.0, FS)                        # les seaux : la musique derrière la porte
        ep.morceau(F, IR + S_["iris"] + .05, IR + S_["saut"], 8 * MES, k * .5, .3, .05, 1.0, FS)
    # ---------------------------------------------------------------- jour 30 : elle tombe du ciel sans un bruit, puis elle frappe
    s = lambda q: IR + S_[q]
    b(tinte(1318.5, 1.6), s("iris") + .05, .4 * S, .5); b(C.fuse(1031, .75, 900, 2600), s("saut"), .4 * S, .5); b(tissu(1032, .6, 1300), s("saut") + .1, .5 * S, .3); b(goutte(980, .3), s("sol"), .6 * S, .1); b(tinte(2349.3, 1.2), s("sol") + .02, .35 * S, .1)
    b(C.gants(), s("face") + .02, .8 * S, -.1); b(C.souffle(1033, .3), s("face") + .45, .2 * S)
    essai("duel", 0, 4.05, JT, fin=.03, deb=.02)
    s = lambda q: SU + S_[q]; dt = lambda t: SU + S_["refait"] + (t - .92) / 1.62
    b(C.toux(), s("lever") + .05, .2 * S, -.1); b(tissu(1041, .5, 600), s("lever") + .15, .4 * S, -.2); b(C.racle(.4), s("lever") + .3, .25 * S, -.2)
    for i in range(3): b(pas(1043 + 2 * i), s("lever") + .2 + .18 * i, .22 * S, .4)
    b(C.gants(), s("lever") + .72, .5 * S, -.2)
    # les quatre mêmes, plus vite
    b(C.fuse(1051, .4, 340, 1900), dt(I["a1"]) - .38, .5 * S, -.2); b(C.saisi(), dt(I["a1"]), .9 * S); b(C.coup(1052), dt(I["a2"]), 1.0 * S, .05); b(gerbe(1053, .4, 300), dt(I["a2"]), .25 * S); b(C.fuse(1054, .2, 2200, 600), dt(I["a3"]) - .18, .5 * S); b(C.coup(1055), dt(I["a3"]), .9 * S, -.1); b(gerbe(1056, .5, 260), dt(I["a3"]), .4 * S)
    b(C.coup_geant(1057), dt(I["a4"]), 1.05 * S); b(C.casse(.8, 1058, 22, 60), dt(I["a4"]) + .02, .5 * S); b(C.debris(.6, 12, 1059), dt(I["a4"]) + .25, .25 * S)
    b(C.saute(), s("kip"), .4 * S, -.2); b(C.fuse(1061, .4, 300, 1500), s("kip") + .05, .4 * S, -.2); b(C.pas_geant(1062)[: int(.4 * SR)], s("kip") + .58, .4 * S, -.2); b(C.gants(), s("tient") - .05, .5 * S)
    # il tient : trois échanges sur le temps, puis la joue
    for i, (q, g) in enumerate((("x1", .95), ("x2", 1.1), ("x3", 1.0))): b(C.coup(1071 + 5 * i), s(q), g * S, -.1 + .1 * i); b(C.gants(), s(q), .6 * S); b(C.rafale(i), s(q), .4 * S); b(gerbe(1072 + 5 * i, .4, 320), s(q), .25 * S)
    b(C.fuse(1091, .3, 500, 2400), s("x4") - .26, .5 * S); b(tissu(1092, .2, 2600), s("x4"), 1.0 * S, .1); b(C.claque(1093, .03, 1500, 7000, .008), s("x4"), .7 * S, .1); b(tinte(2637, 1.4), s("x4") + .02, .5 * S, .2); b(C.saute(), s("x4") + .3, .3 * S, .3); b(goutte(1100, .3), s("x4") + .62, .4 * S, .3)
    b(coeur(), s("joue") + .15, .5 * S); b(tissu(1094, .3, 900), s("joue") + .42, .25 * S)
    if F is not None:
        ep.morceau(F, s("lever"), dt(I["a4"]), 16 * MES - (S_["x1"] - S_["lever"]) + 0.0, .55 * .8, .1, .03, .55, FS); ep.morceau(F, s("tient") - .1, s("x4") + .02, BASSE - .1 - (S_["x1"] - S_["tient"]), .55, .02, .015)
    # ---------------------------------------------------------------- fil de pluie : tout s'arrête, la pluie aussi ; une seule note, puis la lame
    b(O.nappe((81, 88, 93), 1.6, 5200, .9, .1) if False else tinte(1760, 1.8), s("fil") + .4, .35 * S); b(balaye(1.3, 1101, lambda u: 900 * 5 ** (u / 1.3), .3) * temps(1.3) / 1.3, s("coupe") - 1.32, .5 * S, .1); b(coeur(), s("fil") + .62, .6 * S)
    b(tissu(1102, .14, 5200), s("coupe") - .02, 1.3 * S); b(C.fuse(1103, .5, 5200, 700), s("coupe"), .8 * S); b(C.coup_geant(1104), s("coupe") + .06, 1.15 * S); b(C.basse(1.0, 150, 34, .06, .35, 2.5), s("coupe") + .06, .9 * S); b(gerbe(1105, 1.4, 700), s("coupe") + .1, .6 * S); b(partiels(2093, 1.6, [(1, 1, 1), (2.76, .5, .6), (5.4, .3, .3)], .5), s("coupe"), .35 * S)
    b(C.chute(), s("coupe") + .42, .9 * S, -.1); b(C.racle(.45), s("coupe") + .44, .9 * S, -.2); b(gerbe(1106, .8, 240), s("coupe") + .44, .5 * S)
    b(C.claque(1107, .05, 500, 2400, .012), s("bord") + .02, .9 * S, -.2); b(tissu(1108, .4, 600), s("bord") + .05, .5 * S, -.2); b(C.souffle(1109, .4), s("bord") + .3, .35 * S, -.1); v = filtre(blanc(int(8.2 * SR), 1110), 120, 520); b(v * cloche(temps(8.2)[: len(v)], 8.2) ** .3, s("bord"), .12 * S)
    # le talon, le doigt, le bracelet
    for i, t in enumerate((.0, .28, .55)): b(pas(1121 + 2 * i), s("talon") + t, (.3 + .08 * i) * S, .1)
    b(tissu(1125, .4, 800), s("leve"), .35 * S); b(O.geant(38), s("leve") + .1, .4 * S); b(C.aspire(.5), s("doigt") - .55, .5 * S)
    b(partiels(1480, .5, [(1, 1, 1), (2.32, .6, .6), (3.9, .3, .4)], .07), s("doigt"), .9 * S, -.1); b(C.claque(1126, .03, 1200, 6000, .008), s("doigt"), .8 * S)
    b(C.fuse(1127, .3, 420, 1800), s("lache"), .4 * S); b(tissu(1128, .3, 900), s("lache") + .02, .4 * S)
    for i in range(3): b(pas(1131 + 2 * i), s("lache") + .2 + .17 * i, .4 * S, .3)
    for i in range(4): b(tinte((2093, 2349.3, 2637, 3136)[i], .5), s("bracelet") + .3 + .07 * i, .13 * S, .1 * i)
    b(tissu(1133, .2, 1500), s("bracelet") + 1.0, .5 * S); ep.musique(O.piano(69, 2.0) + O.piano(64, 2.0) * .7, s("bracelet") + .1, .16); b(C.saute(), s("part"), .4 * S, .2); b(C.fuse(1134, .5, 800, 2400), s("part") + .02, .35 * S, .5)
    # il se hisse, il efface son trait
    b(C.claque(1141, .05, 500, 2400, .012), s("hisse") + .14, .8 * S, -.1); b(C.souffle(1142, .4), s("hisse") + .1, .35 * S, -.1); b(tissu(1143, .5, 520), s("hisse") + .4, .45 * S); b(C.chute(), s("hisse") + .82, .45 * S); b(pas(1144), s("debout") - .1, .5 * S); b(pas(1146), s("debout") + .12, .5 * S)
    for i, t in enumerate((.0, .5)): x = filtre(blanc(int(.24 * SR), 1151 + i), 1500, 6500); b(x * cloche(temps(.24)[: len(x)], .24) ** .5, s("efface") + t - .12, .8 * S, .1 - .2 * i)
    b(C.pas_geant(1153)[: int(.5 * SR)], s("efface") + 1.0, .5 * S); b(C.gants(), s("efface") + 1.0, .9 * S); b(tinte(1760, 1.4), s("efface") + 1.02, .4 * S, .2)
    if F is not None: ep.morceau(F, s("debout") - .1, s("efface") + .98, BASSE - (S_["efface"] + 1.0 - S_["debout"] + .1), .55 * .8, .3, .02, .7, FS); ep.morceau(F, s("efface") + 1.0, ep.D, BASSE, .55, .005, .25)
    ep.silence(s("coupe") - .1, s("coupe") - .015, 0, .02, "bam"); ep.silence(s("x4") + .03, s("x4") + .3, .25, .05, "am"); ep.silence(s("doigt") - .06, s("doigt") - .01, .05, .03, "bam")


#: les instants du module ep2.ts (S)
S_ = dict(porte=1.1, slam=1.4, seaux=3.3, iris=7.4, saut=9.65, sol=10.4, face=11.2, lever=12.2, refait=13.5, kip=14.95, tient=15.7, x1=16.1, x2=16.5, x3=16.95, x4=17.42, joue=18.2, fil=19.4, coupe=20.8, bord=21.72, talon=23.0, leve=24.0, doigt=25.3, lache=27.75, bracelet=28.5, part=30.0, hisse=30.2, debout=31.3, craie=31.5, efface=32.0)

#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 1 « Le volet » : l'épisode joué en audio, pour juger les voix et l'histoire avant toute image.
  audio_volet.py <dossier des prises NN_k.mp3> <sortie.wav>      (script : docs/DERNIER-PRENOM-EP1-V5.md)"""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, ajoute, balaye, blanc, ecrit, filtre, osc, partiels, salle, temps
import sons_combat as C
from sons_prenom import etincelle, arrache, bourdon, coeur, gerbe, limite, medailles, pas, pluie, sonie, tinte, tissu, verre
P = Path(sys.argv[1]); X = np.zeros((SR * 240, 2)); BASE = 0.0
def pose(x, t, g=1.0, pan=0.0):
    a = (pan + 1) * np.pi / 4
    for c, v in ((0, np.cos(a)), (1, np.sin(a))): ajoute(X[:, c], x, max(t, 0), g * v * 1.414)
VX = np.zeros(SR * 240); t, REP, NOTE, MOTS = 0.0, [], [], []; LIG = {k: (q, x) for k, q, x in json.load(open(P / "lignes.json"))}
def mots(prise, d):
    al = json.load(open(P / f"{prise}.json")); r, m, u, bal = [], "", 0, False
    for c, a, b in zip(al["characters"] + [" "], al["character_start_times_seconds"] + [0], al["character_end_times_seconds"] + [0]):
        bal = bal or c == "["
        if not bal and not c.isspace(): u = u if m else a; m += c; v = b
        elif m: (r[-1].__setitem__(0, r[-1][0] + " " + m) if r and re.fullmatch(r"[?!.…]+", m) else r.append([m, round(u + d, 3), round(v + d, 3)])); m = ""
        if c == "]": bal = False
    return r
def grave(y):
    """La voix de Minuit : quatre demi-tons plus bas, une octave dessous, et la rue qui résonne."""
    f = lambda p, o="": np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"rubberband=pitch={p}:formant=shifted{o}", "-f", "f32le", "-"], input=y.astype("<f4").tobytes(), capture_output=True, check=True).stdout, "<f4").astype(float)
    a, b = f(.80), f(.44, ",lowpass=f=420"); n = min(len(a), len(b)); return salle(a[:n] + .55 * b[:n], .22, 2.2, 2600, .35)
def dit(prise, avant, db, pan=0.0, loin=0.0, depuis=None, jusque=None):
    """La réplique après `avant` secondes de silence. db : niveau voulu ; un cri reste un cri, un murmure reste un murmure."""
    global t; y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", str(P / f"{prise}.mp3"), "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"], capture_output=True, check=True).stdout, "<f4").astype(float)
    e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); k = np.flatnonzero(e > e.max() * .05); d0 = max(0, k[0] - 1500) if depuis is None else int((next(w[1] for w in mots(prise, 0) if w[0].startswith(depuis)) - .06) * SR); k1 = k[-1] + 5000 if jusque is None else int((next(w[2] for w in mots(prise, 0) if w[0].startswith(jusque)) + .12) * SR); y = y[d0:k1].copy(); y[-3000:] *= np.linspace(1, 0, 3000); e = np.sqrt(np.convolve(y ** 2, np.ones(1920) / 1920, "same")); y *= 10 ** (db / 20) / np.sqrt((y[e > e.max() * .15] ** 2).mean())
    long = len(y)
    if LIG[prise[:2]][0] == "minuit": y = grave(y)
    if loin: y = salle(filtre(y, 180, 7000 - 3500 * loin), .12 + .3 * loin, 1.4, 4200, .2)
    t += avant; pose(y, t, 1, pan); a = t; i = int(t * SR); VX[i:i + len(y)] += y / (abs(y).max() + 1e-9) * .5; MOTS.append({"qui": LIG[prise[:2]][0], "cle": prise[:2], "a": round(a, 3), "mots": [w for w in mots(prise, a - d0 / SR) if w[1] > a - .15 and w[1] < a + long / SR]}); t += long / SR; REP.append((a, t)); NOTE.append((prise, round(a, 2), round(t, 2))); return a
def ting(u, g=.5): pose(tinte(2349.3, 1.8), u, g, .15); pose(medailles(4, .4, int(u * 9)), u + .03, .2, .2)
def clac(u, g, pan): pose(C.claque(int(u * 90), .08, 300, 2600, .018), u, g, pan); pose(partiels(210, .3, C.BOIS, .05), u, g * .7, pan); pose(C.basse(.2, 130, 70, .02, .05, 1.6), u, g * .6, pan)
REPERES = {}
def repere(nom, u): REPERES[nom] = round(float(u), 3); return u
def explose(u, g=1.0):
    """le volet qui éclate, le corps qui traverse, la chute sur l'eau"""
    pose(C.coup_geant(32), u, g); pose(C.basse(1.4, 150, 28, .05, .45, 2.6), u, 1.1 * g); [pose(partiels(150 + 60 * i, .45, C.BOIS, .06), u + .02 * i, .5 * g, (-.5, .4, 0, .6)[i]) for i in range(4)]; pose(verre(33, 1.0, 70), u + .06, .5 * g, .3); pose(C.fuse(31, .5, 500, 1700), u + .1, .3 * g); pose(C.chute(), u + 1.0, .8 * g, -.2); pose(gerbe(8, .6, 500), u + 1.02, .5 * g, -.2); pose(tissu(7, .4, 1200), u + 1.15, .3 * g)
# --- la fin d'abord : le volet explose, il l'emmène, la question
explose(0.02); t = 2.0; dit("80_2", .75, -21); rew = repere("rew", t + .45); facade = repere("facade", rew + 1.35)
for i in range(4): pose(C.pas_geant(130 + i), 2.7 + 1.0 * i, .3, .3)
# --- tout repart en arrière (son retourné plus bas, une fois posé)
t = facade
for i, u in enumerate((.0, .28, .52, .74)): clac(facade + .1 + u, .5 - .05 * i, (-.6, .5, -.3, .1)[i])
dit("01_3", .55, -23, jusque="volets"); dedans = repere("dedans", t + .25)
# --- leurs deux ombres sur le mur
t = dedans; dit("46_2", .75, -22, .15); dit("47_0", .2, -23, -.12, depuis="Plus"); dit("49_1", .35, -21, -.12, depuis="Tant")
# --- le lit : les bottes, maman, l'homme au chapeau
lit = repere("lit", t + .3); t = lit; pose(tissu(5, .4, 700), t, .2); dit("02_1", .15, -23, -.12); dit("04_0", .3, -21, .15); dit("70_1", .55, -22, .15); dit("71_3", .15, -21, -.12)
# --- l'oiseau vole tout seul, puis il fuit
repere("vole", t + .1); [pose(tissu(60 + i, .14, 1500), t + .1 + .3 * i, .15, -.3 + .1 * i) for i in range(12)]; dit("50_1", .6, -22, .12); fuite = repere("fuite", t + .1); [pose(tissu(75 + i, .1, 2200), fuite + .09 * i, .22, -.2 - .1 * i) for i in range(6)]
# --- ce n'est pas son ombre
ombre = repere("ombre", t + .7); pose(bourdon(41, 14), ombre, .35); t = ombre; dit("81_0", 1.0, -22, .12); chapeau = repere("chapeau", t + .35); pose(balaye(1.2, 91, lambda x: 90 + 260 * (x / 1.2) ** 2, .5) * (temps(1.2) / 1.2) ** 2, chapeau - .6, .8)
yeux = repere("yeux", chapeau + .75); ting(yeux, .85); noir = repere("noir", yeux + .12); pose(etincelle(71, .3), noir, .5); pose(C.basse(2.6, 62, 24, .15, 1.1, 2.4), noir, 1.2)
# --- il sort : la main, le chapeau, le corps qui se déplie, le bois du plafond qui craque
main = repere("main", yeux + 1.0); pose(arrache(3), main, .3, -.4); pose(tissu(90, .8, 300), main, .5, -.4); [pose(C.claque(84 + i, .12, 200, 2200, .03), main + .25 + .11 * i, .3, -.5) for i in range(4)]
sort = repere("sort", main + 1.35); [pose(C.pas_geant(95 + i), sort + .25 + .75 * i, .75, -.3 + .15 * i) for i in range(3)]; pose(balaye(2.2, 92, lambda x: 60 + 300 * (x / 2.2) ** 2, .5) * (temps(2.2) / 2.2) ** 1.5, sort - .3, .8); pose(C.basse(2.4, 48, 22, .2, 1.2, 2.2), sort, 1.3); pose(bourdon(82, 8), sort, .55); [pose(partiels(95 + 20 * i, .5, C.BOIS, .08), sort + 1.5 + .22 * i, .4, .2) for i in range(4)]
t = sort + 2.0; dit("82_2", .15, -15, -.1)
# --- la touche pas ; un seul coup
dit("21_2", .2, -13, .05); [pose(pas(220 + i), REP[-1][0] - .35 + .17 * i, .34, .1) for i in range(3)]; dit("56_2", .4, -16, -.1); ting(t + .25, .9); coup = repere("coup", t + 1.15)
pose(C.fuse(31, .16, 400, 2300), coup - .15, .5); pose(C.coup_geant(32), coup, 1.0); pose(C.ventre(), coup, .9); volet = repere("volet", coup + .5); explose(volet, .85); t = repere("rue", volet + 2.1)
# --- la rue : il ne se relève pas, elle voit sa mère, elle comprend
dit("22_2", .1, -25, -.2); t = REP[-1][0] + 1.0; dit("57_1", 0, -14, .25); repere("fond", t + .1); [pose(arrache(i), t + .15 + .3 * i, .17, -.1) for i in range(3)]; dit("52_1", 1.2, -21, .15); dit("18_0", .3, -19, .15); dit("53_1", .45, -23, -.12)
dit("59_1", .7, -15, .2); dit("26_2", .5, -21, .15); vide = repere("vide", t + .15)
# --- le sommet, puis rien
t = vide; dit("27_2", .9, -11, -.08); repart = vide + .9; [pose(pas(300 + i), repart + .5 * i, .16 * .95 ** i, .3 + .015 * i) for i in range(24)]; [pose(C.pas_geant(140 + i), repart + 1.0 * i, .3 * .9 ** i, .3) for i in range(11)]
dit("60_1", .1, -18, .5, .6); s0 = repere("seul", t + .1)
for i, q in enumerate((329.6, 293.7, 246.9)): pose(salle(partiels(q, 3.0, [(1, 1, 1), (2, .4, .6), (3, .18, .4), (4.01, .08, .3)], .9), .3, 2.4, 3000, .4), s0 + .2 + .85 * i, .16)
bol = repere("bol", s0 + 2.7); pose(partiels(620, .5, C.PIERRE, .07), bol, .3, .4); t = bol; dit("61_1", .35, -20, .25)
# --- la réponse ; la dernière image
retour = repere("retour", REP[-1][1] - .4); [pose(tissu(160 + i, .14, 1700), retour + .2 * i, .1 + .02 * i, .6 - .08 * i) for i in range(9)]; pose(salle(partiels(1318.5, 2.2, [(1, 1, 1), (2, .3, .5), (3.01, .15, .3)], .8), .4, 2.4, 6000, .5), retour + 1.5, .1); dit("83_1", 1.0, -18, .2)
fin = repere("fin", t + .35); dit("84_1", 1.0, -19, .15); reveil = repere("reveil", t - .35); pose(C.basse(2.4, 52, 26, .2, 1.1, 2.2), reveil, 1.2); pose(bourdon(82, 5), reveil, .5); pose(balaye(1.0, 92, lambda x: 120 + 500 * x ** 2, .5) * temps(1.0) ** 2, reveil - 1.0, .6); D = reveil + 1.9; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- la pluie : dehors, étouffée dans la chambre fermée, pleine dans la rue ; elle se tait quand Elma part
e = np.interp(T, [0, dedans - .1, dedans + .1, noir, coup - 1.1, coup - 1.0, coup, volet, volet + .05, vide, vide + .4, vide + 2.2, vide + 2.8, D - .25, D], [1, 1, .28, .28, .28, 0, 0, 0, 1, .8, .06, .06, .9, .9, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)   # la pluie s'efface sous les voix
for c in (0, 1): r = pluie(D + .1, 60 + 9 * c, c)[:N]; g = filtre(r, None, 1100); k = np.interp(T, [dedans - .1, dedans + .1, volet - .02, volet], [0, 1, 1, 0]); X[:, c] += (r * (1 - k) + g * 1.5 * k) * e * .05
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [yeux, yeux + .5, coup - 1.1, coup - 1.0, coup, reveil - 1, reveil, D - .15, D], [0, 1, 1.5, 0, 0, 0, 1.6, 1.6, 0]))[:, None]
sif = osc(D + .1, 5200)[:N] * .006 * np.interp(T, [volet + 1, volet + 1.2, volet + 3, volet + 3.8], [0, 1, 1, 0]); X += sif[:, None]
# le retour en arrière : le son du début, à l'envers et très vite
a, b = int(rew * SR), int(facade * SR); src = X[:a][::-1]; ix = np.linspace(0, a - 1, b - a).astype(int); X[a:b] = src[ix] * .5 * np.minimum(1, np.minimum(np.arange(b - a), np.arange(b - a)[::-1]) / 2400)[:, None]; bv = balaye(1.35, 93, lambda x: 2400 - 1500 * x / 1.35, .5); ajoute(X[:, 0], bv, rew, .5); ajoute(X[:, 1], bv, rew, .5)
for _ in range(3): X = limite(X * 10 ** ((-16 - sonie(X)) / 20))
X *= .89
ecrit(sys.argv[2], X, None); print(f"{D:.1f} s, sonie {sonie(X):.1f} LUFS, crête {20 * np.log10(abs(X).max()):.1f} dBFS"); print(NOTE)
if len(sys.argv) > 3:   # la bouche et les sous-titres : <dossier> voix.wav + minutage.json, puis scripts/bouche.py
    O = Path(sys.argv[3]); ecrit(O / "voix.wav", np.stack([VX[:N]] * 2, 1), None); json.dump({"duree": D, "phrases": MOTS, "reperes": {**REPERES, **{f"L{n[:2]}": a for n, a, _ in NOTE}, **{f"F{n[:2]}": b for n, _, b in NOTE}, "duree": D}}, open(O / "minutage.json", "w"), ensure_ascii=False)

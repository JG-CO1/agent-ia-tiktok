#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 2 « Celui qu'on ne touche pas » (docs/DERNIER-PRENOM-EP2-V1.md) : le son et le minutage.
  audio_touche.py <histoires/voix/longue-prenom-ep2> <mix.wav> [dossier]"""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
def vide(u, g=.5, pan=0.0): pose(C.fuse(int(u * 77) % 90, .17, 500, 2600), u - .1, g, pan); pose(tissu(int(u * 31) % 90, .16, 1500), u, g * .5, -pan)
def casse(u, g=1.0): pose(C.coup_geant(32), u, g); pose(C.basse(1.2, 140, 30, .05, .4, 2.6), u, g); [pose(partiels(130 + 70 * i, .5, C.PIERRE, .06), u + .03 * i, .4 * g, (-.5, .4, 0, .6)[i]) for i in range(4)]; [pose(C.claque(40 + i, .1, 250, 2600, .03), u + .18 + .11 * i, .3 * g, .6 - .3 * i) for i in range(5)]
def slurp(u): pose(balaye(.42, 21, lambda x: 900 + 1500 * x / .42, .35), u, .28, .2); pose(gerbe(5, .2, 900), u + .1, .1, .2)
def tic(u, g=.4): pose(C.claque(int(u * 53) % 90, .03, 1500, 6000, .006), u, g); pose(partiels(1900, .12, C.BOIS, .02), u, g * .6)
# --- la fin d'abord : trois coups dans le vide, le mur éclate, il mange ses nouilles ; la question
for i, u in enumerate((.06, .5)): vide(u, .7, -.3 + .6 * i)
vide(.95, .8); casse(.97); slurp(1.75); t = 2.0; dit("01_2", .35, -20); rew = repere("rew", t + .3); passe = repere("passe", rew + 1.35)
# --- jour 99 : il fonce, deux gris suffisent, la poubelle
t = passe; [pose(pas(200 + i), passe + .1 + .19 * i, .34, -.4 + .05 * i) for i in range(13)]; dit("02_2", .25, -13, -.1); gris1 = repere("gris1", t + .3); gris2 = repere("gris2", gris1 + .55)
for u, g in ((gris1, .75), (gris2, 1.0)): pose(C.fuse(31, .16, 400, 2300), u - .15, .4); pose(C.coup_geant(33), u, g); pose(C.ventre(), u, g * .9)
poub = repere("poub", gris2 + .75); pose(C.chute(), poub, .8, .2); [pose(partiels(240 + 130 * i, .9, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .02), poub + .02 + .09 * i, .4, .3 - .2 * i) for i in range(5)]; [pose(C.claque(60 + i, .12, 500, 5200, .02), poub + .12 * i, .4, .4 - .2 * i) for i in range(6)]
plume = repere("plume", poub + .95); slurp(plume + .15); t = plume; dit("03_3", .75, -20, .2); dit("04_3", .35, -21, -.15); dit("05_3", .25, -20, .2); dit("06_3", .2, -15, -.15); pari = repere("pari", t + .15); dit("07_1", .55, -18, .2)
# --- les vingt coups : de plus en plus vite ; il finit son bol
b0 = repere("rafale", t + .5); T_ = [b0 + x for x in (.35, 1.0, 1.6, 2.1, 2.5)]; t = T_[-1]; dit("08_2", .25, -13, -.15); T_ += [t + x for x in (.25, .55)]; t = T_[-1]; dit("09_2", .3, -19, .2); u = t + .3
for k in range(11): T_.append(u); u += .34 - .016 * k
T_.append(u + .35); COUPS = [round(x, 3) for x in T_]; [vide(x, .55, -.4 + .8 * (i % 2)) for i, x in enumerate(COUPS)]; dernier = repere("dernier", COUPS[-1]); casse(dernier + .03, .9); [slurp(x) for x in (b0 + 1.2, dernier + .75)]; dit_ = dernier + 1.35; t = dit_; dit("10_2", 0, -18, .2)
# --- les jours défilent
jours = repere("jours", t + .3); [tic(jours + .62 * i, .6) for i in range(9)]; [pose(gerbe(10 + i, .4, 500), jours + .5 + 1.24 * i, .3, -.3) for i in range(4)]; [pose(C.chute(), jours + x, .4, -.2) for x in (1.9, 3.7)]; [vide(jours + 4.0 + .26 * i, .4) for i in range(5)]
t = jours + 5.4; larmes = repere("larmes", t); dit("11_0", .3, -20, -.1); dit("12_3", .6, -19, .2)
# --- la nuit : il triche
nuit = repere("nuit", t + .55); [pose(partiels(110 + 8 * (i % 2), .5, [(1, 1, 1), (2, .5, .7)], .2), nuit + .2 + 1.0 * i, .16, .3) for i in range(3)]; [pose(pas(300 + i), nuit + .5 + .55 * i, .12, -.3 + .08 * i) for i in range(4)]; sournois = repere("sournois", nuit + 2.9); vide(sournois, .6); pose(C.claque(8, .1, 300, 1800, .03), sournois + .2, .4)
t = sournois + .7; dit("13_3", .5, -20, .2); dit("14_1", .5, -21, -.12); dit("15_0", .5, -18, .2)
# --- jour 75 : on rejoint la première image, puis le silence
final = repere("final", t + .5); vide(final + .35, .8); casse(final + .37); slurp(final + 1.1); silence = repere("silence", final + 1.6); [pose(C.basse(.3, 60, 38, .02, .1, 2.0), silence + .5 + .8 * i, .8) for i in range(4)]
souffle = repere("souffle", silence + 1.0); pose(balaye(1.2, 22, lambda x: 500 + 300 * np.sin(np.pi * x / 1.2), .3), souffle, .18, -.2); part = repere("part", silence + 3.0); touche_ = repere("touche", part + .28); vide(touche_, .5); pose(arrache(3), touche_, .5, .1); goutte_ = repere("goutte", touche_ + 1.35); pose(partiels(1568, 1.6, [(1, 1, 1), (2, .3, .5), (3.01, .15, .3)], .4), goutte_, .4, .2)
t = goutte_ + .2; dit("17_0", .5, -18, -.12); dit("16_2", .45, -18, .2)
# --- l'horloge sous la manche ; et loin d'ici, il l'entend
manche = repere("manche", t + .3); [tic(manche + .3 + .5 * i, .55 + .05 * i) for i in range(12)]; pose(bourdon(41, 9), manche, .4); dit("18_2", .7, -20, -.12); dit("19_2", .35, -18, .2)
fin = repere("fin", t + .5); ting(fin + .15, .9); pose(C.basse(2.4, 52, 26, .2, 1.1, 2.2), fin, 1.1); dit("54_1", 1.0, -15, .0, jusque="Tiens"); oeil = repere("oeil", t + .1); pose(balaye(1.0, 92, lambda x: 120 + 500 * x ** 2, .5) * temps(1.0) ** 2, oeil - .9, .6); pose(C.basse(1.6, 60, 24, .1, .8, 2.4), oeil, 1.2); D = oeil + 1.4; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- l'air : la pluie au début, sèche ensuite, coupée net dans le silence
e = np.interp(T, [0, passe, plume, jours, jours + 3.6, jours + 3.7, larmes - .1, larmes, nuit - .1, nuit, final - .1, final, silence, silence + .1, touche_, goutte_, fin - .05, fin, D - .2, D], [.5, .9, .8, .9, .9, .1, .1, .9, .9, .25, .25, .5, .5, 0, 0, .12, .2, .5, .5, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)
for c in (0, 1): X[:, c] += pluie(D + .1, 60 + 9 * c, c)[:N] * e * .045
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [manche, manche + 1, fin, oeil, D - .15, D], [0, .8, 1.2, 1.6, 1.6, 0]))[:, None]
rembobine(rew, passe); REPERES["coups"] = COUPS; sort(X, D)

#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 4 « Plus grande » (docs/DERNIER-PRENOM-EP4-V1.md) : le son et le minutage.
  audio_grande.py <histoires/voix/longue-prenom-ep4> <mix.wav> [dossier]"""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
def geante(u, d=2.0, g=1.0): pose(C.basse(d, 44, 30, .5, d * .6, 2.2), u, .9 * g); pose(balaye(d, 61, lambda x: 90 + 260 * (x / d) ** 2, .5), u, .6 * g, -.3); pose(bourdon(33, d + 1), u, .5 * g)
def avale_(u, d=1.0, g=.6): pose(balaye(d, 47, lambda x: 1800 - 1500 * x / d, .4), u, g, .4); pose(C.basse(.7, 46, 78, .06, .2, 2.0), u + d * .8, g); pose(C.fuse(61, .12, 300, 1500), u + d * .85, g)
def rentre(u, i, g=.3): pose(balaye(.5, 80 + i, lambda x: 700 + 3800 * x, .4), u - .5, g, .6 - .4 * i); pose(tinte([523.3, 659.3, 784, 1046.5, 1318.5][i % 5], 1.5), u, g, .6 - .4 * i); pose(C.basse(.5, 90, 60, .03, .15, 1.6), u, g)
def arrachee(u): pose(arrache(int(u * 7) % 5), u, .35); pose(C.ventre(), u, .45); pose(C.basse(.4, 110, 45, .02, .12, 2.0), u, .5)
# --- la fin d'abord : il l'écrase ; sur la façade, son ombre a un chapeau
def ecrase(u, g=1.0): gros(u, 1.25 * g, 0, 4); pose(C.chute(), u + .1, .9 * g); geante(u + .45, 1.8, .8 * g)
coup0 = repere("coup0", .32); ecrase(coup0); t = 1.75; dit("01_0", 0, -18); rew = repere("rew", t + .2); passe = repere("passe", rew + 1.3)
# --- jour 49 : Sami revient
t = passe; [pose(pas(300 + i), passe + .1 + .32 * i, .25, .5 - .1 * i) for i in range(5)]; foule(passe, 8, .18); dit("02_0", .95, -14, .3); duel1 = repere("duel1", t + .15)
A1 = [duel1 + x for x in (.60, 1.00, 1.36, 1.70)]; [vide(x, .75, .3 - .6 * (i % 2)) for i, x in enumerate(A1)]; K1 = [duel1 + x for x in (2.20, 2.60, 3.15)]; tambour(duel1 + .05, K1[2], .3); gros(K1[0], .75); gros(K1[1], .85, 0, 2); gros(K1[2], 1.1, 0, 3); caisses(K1[2] + .55, 1.0, -.4); foule(K1[2], 1.8, .5)
avale = repere("avale", K1[2] + 1.75); avale_(avale, 1.2, .9); gris = repere("gris", avale + 1.1); pose(partiels(98, 1.6, [(1, 1, 1), (2, .5, .7)], .5), gris, .35); t = gris; dit("03_0", .55, -19, .3)
# --- le goût : l'ombre double, le sol craque tout seul
gout = repere("gout", t + .6); geante(gout, 1.5, .7); craque = repere("craque", gout + 1.0); pose(C.mur_geant(), craque, .7); [pose(C.pierre(i), craque + .05 + .08 * i, .4, -.4 + .2 * i) for i in range(5)]; t = gout + .9; dit("04_0", .35, -18); dit("05_0", .5, -18, .3); dit("06_0", .3, -16); dit("07_0", .5, -19, .3)
# --- les jours défilent : un coup, un gris de plus
defile = repere("defile", t + .95); G = [defile + .62]; G.append(G[0] + 1.15); t = G[1] + .45; suivant = repere("suivant", t); dit("08_0", .05, -17); G += [t + .72]; G.append(G[2] + 1.12)
for i, u in enumerate(G): gros(u, .85 + .1 * i, .2 - .4 * (i % 2), i); avale_(u + .25, .5, .6); pose(C.claque(40 + i, .09, 300, 2600, .02), u + .3, .6, .5); pose(etincelle(30 + i), u + .3, .35, .5)
tambour(defile + .05, suivant, .3, .55); tambour(G[2] - .6, G[3], .3, .6)
# --- jour 20 : Iris ; cette fois, c'est lui qui la bat, sans effort
pour = repere("pour", G[3] + 1.15); t = pour; dit("21_0", .35, -19); [pose(C.basse(.3, 58, 40, .03, .08, 1.8), pour + .2 + .9 * i + d, .6 - .2 * (d > 0)) for i in range(4) for d in (0, .2)]   # ce qu'il se répète pour tenir
iris = repere("iris", pour + 4.0); tombe = repere("tombe", iris + .75); pose(balaye(.5, 52, lambda x: 2600 - 3600 * x, .5), tombe - .5, .4); pose(C.basse(.9, 62, 28, .04, .3, 2.0), tombe, 1.0); pose(tissu(77, .5, 1100), tombe, .4); t = tombe + .75; dit("09_0", 0, -17, .2); dit("10_0", .4, -18, -.15)
duel2 = repere("duel2", t + .4); A2 = [duel2 + x for x in (.55, .95, 1.33, 1.75)]; [vide(x, .8, -.4 + .25 * i) for i, x in enumerate(A2)]; feinte = repere("feinte", duel2 + 2.25); pose(balaye(.45, 61, lambda x: 200 + 1500 * x, .5), feinte, .5, .7); pose(verre(41, .5, 30), feinte + .75, .25, .4); K2 = [duel2 + x for x in (3.20, 3.72, 4.36)]; tambour(duel2, K2[1], .34, .55); gros(K2[0], .95); gros(K2[1], 1.1, .2, 2); pose(balaye(.7, 62, lambda x: 120 + 900 * x, .5), K2[2] - .75, .6); ecrase(K2[2], 1.05)
# --- on rejoint la première image : la main descend
terre = repere("terre", K2[2] + 1.35); t = terre; dit("11_0", 1.35, -18, .15); prend = repere("prend", t + .15); avale_(prend + .2, 1.6, .5); pose(bourdon(46, 2.4), prend, .5)
petite = repere("petite", prend + 1.5); [pose(pas(700 + i), petite - .9 + .2 * i, .2, .9 - .1 * i) for i in range(5)]; t = petite; dit("30_0", .9, -19, .3)
# --- il se justifie ; elle ne répond pas ; les phrases reviennent dans sa tête
def echo(prise, avant, db): dit(prise, avant, db, 0, loin=.75)
dit("22_0", .7, -19, -.1); geste = repere("geste", t + .5); pose(tissu(44, .4, 800), geste + .3, .2, .3); tombe2 = repere("tombe2", geste + 1.35); pose(tissu(45, .25, 700), tombe2, .35, .3); t = geste + 1.9; echo("41_0", 0, -21)
voit = repere("voit", t - .3); geante(voit + .2, 1.4, .6); echo("43_0", .5, -20); [pose(C.basse(.3, 58, 40, .03, .08, 1.8), voit + .3 + .8 * i + d, .9 - .25 * (d > 0)) for i in range(5) for d in (0, .2)]; dit("13_0", .6, -19)
poing = repere("poing", t + .3); echo("42_0", .45, -21); pose(bourdon(46, 2.6), poing, .6); pose(tissu(46, .3, 600), poing + .3, .3); ouvre = repere("ouvre", t + .55); pose(tissu(47, .4, 900), ouvre, .25); genou = repere("genou", ouvre + .9); pose(C.chute(), genou, .35); pose(tissu(48, .3, 900), genou, .3)
# --- il rend tout, et ça lui fait mal
rend = repere("rend", genou + .75); pose(C.mur_geant(), rend - .05, .4); t = rend; dit("14_0", 0, -12); eclate = repere("eclate", rend + .45); pose(C.fuse(70, .5, 300, 3600), eclate, .7); pose(C.basse(1.4, 120, 34, .03, .5, 2.2), eclate, .9); RET = [max(t, eclate + .9) + .2 + .46 * i for i in range(5)]; [(rentre(u, i, .34), arrachee(u - .5)) for i, u in enumerate(RET)]
frere = repere("frere", RET[4] + .1); petit3 = repere("petit3", RET[4] + .5); pose(balaye(1.0, 91, lambda x: 900 - 760 * x, .5), petit3 - .2, .35); recul = repere("recul", frere + 1.9); [pose(pas(740 + i), recul + .1 + .3 * i, .22, .4) for i in range(3)]
# --- la vraie revanche (la suite garde ses images : tout glisse de 20 s juste)
rev = repere("rev", petite + 30.553); assert rev > recul + 1.2, (rev, recul); t = rev; dit("15_0", .35, -17, .2); dit("16_0", .45, -17, -.15); duel3 = repere("duel3", t + .35); A3 = [duel3 + x for x in (.45, .80, 1.12, 1.95, 2.28, 4.10, 4.42, 4.74)]; [vide(x, .85, .4 - .8 * (i % 2)) for i, x in enumerate(A3)]; K3 = [duel3 + x for x in (1.50, 2.70, 5.15)]; gros(K3[0], .85, .2); gros(K3[1], .95, -.2, 2); gros(K3[2], 1.0, .2, 1); tambour(duel3, K3[1], .28, .6); tambour(duel3 + 3.7, duel3 + 5.9, .28, .7); pose(balaye(.9, 66, lambda x: 200 + 1300 * x, .5), duel3 + 3.2, .5)
arret = repere("arret", duel3 + 6.35); pose(balaye(.3, 64, lambda x: 900 + 5200 * x, .5), arret - .3, .6); pose(C.fuse(90, .5, 200, 1800), arret, .8); pose(balaye(1.2, 72, lambda x: 1400 - 1000 * x, .5), arret + .03, .5, .5)
t = arret + 1.25; dit("17_0", 0, -18, -.1); pousse = repere("pousse", t + .2)
for i, q in enumerate((130.8, 196, 261.6, 329.6, 392, 523.3)): d = 3.4 - .15 * i; x = osc(d, q) * np.minimum(1, np.minimum(temps(d) / .8, (d - temps(d)) / 1.0)); pose(x, pousse + .15 * i, .055, -.4 + .16 * i)
pose(C.basse(1.8, 40, 62, .4, .8, 1.8), pousse, .7)
# --- la réponse
bol = repere("bol", pousse + 2.9); pose(tinte(880, .5), bol + .35, .16, .3); t = bol + .6; dit("18_0", .15, -18, .25); dit("19_0", .75, -18, -.2)
# --- dernière image : l'ancienne ombre de Plume
nuit = repere("nuit", t + 1.1); [pose(tissu(20 + i, .3, 900), nuit + .5 + .6 * i, .16, .2) for i in range(2)]; phare = repere("phare", nuit + 2.1); pose(balaye(1.9, 55, lambda x: 160 + 500 * np.sin(np.pi * x / 1.9), .5), phare - .4, .6, .6); chapeau = repere("chapeau", phare + .5); geante(chapeau, 1.6, .9); t = chapeau + 1.0; dit("20_0", .25, -17, .1); fin = repere("fin", t + .35); ting(fin, .9); pose(C.basse(2.2, 52, 26, .2, 1.0, 2.2), fin, 1.1); D = fin + 3.2; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- l'air : la pluie s'efface quand il rend les ombres
e = np.interp(T, [0, passe, duel1, avale, gout, defile, pour, tombe - .05, tombe, duel2, K2[2], petite, geste, rend, eclate, frere, rev, arret - .05, arret, pousse, bol, nuit, D], [.6, .6, .6, .35, .3, .6, .5, .5, .12, .3, .6, .55, .1, .4, .4, .15, .15, .12, 0, .05, .12, .3, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)
for c in (0, 1): X[:, c] += pluie(D + .1, 60 + 9 * c, c)[:N] * e * .045
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [gris, gout, defile, G[3], iris, duel2, K2[2], geste, rend, rend + .3, chapeau - .3, chapeau, fin, D - .15, D], [0, .9, .6, 1.1, .6, 1.0, 1.3, 1.5, 1.2, 0, 0, 1.0, 1.2, 1.4, 0]))[:, None]
for a, b, N_ in ((eclate + .9, rev + 1, (196, 246.9, 293.7)), (bol, nuit, (174.6, 220, 261.6))): d = b - a + .8; x = sum(osc(d, q) * .05 for q in N_) * np.minimum(1, np.minimum(temps(d) / .9, (d - temps(d)) / .9)); pose(x, a - .2, .5)
r3 = lambda l: [round(float(x), 3) for x in l]
rembobine(rew, passe); REPERES.update(a1=r3(A1), k1=r3(K1), g=r3(G), a2=r3(A2), k2=r3(K2), a3=r3(A3), k3=r3(K3), retours=r3(RET)); sort(X, D)

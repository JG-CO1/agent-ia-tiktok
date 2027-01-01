#!/usr/bin/env python3
"""Le Dernier Prénom, épisode 3 « Quatre coups » (docs/DERNIER-PRENOM-EP3-V1.md) : le son et le minutage.
  audio_quatre.py <histoires/voix/longue-prenom-ep3> <mix.wav> [dossier]"""
from pathlib import Path
exec(open(Path(__file__).with_name("base_prenom.py")).read())
def vide(u, g=.5, pan=0.0): pose(C.fuse(int(u * 77) % 90, .17, 500, 2600), u - .1, g, pan); pose(tissu(int(u * 31) % 90, .16, 1500), u, g * .5, -pan)
def frappe(u, g=.8, pan=0.0): pose(C.fuse(31, .16, 400, 2300), u - .15, .4 * g, pan); pose(C.coup_geant(33 + int(u) % 5), u, g, pan); pose(C.ventre(), u, g * .9, pan)
def foule(u, d, g=.3):
    for i in range(int(d * 26)): f = 320 + 260 * (i * 37 % 11) / 11; pose(filtre(blanc(int(.16 * SR), 700 + i), f, f * 3.1) * np.hanning(int(.16 * SR)), u + d * ((i * 61) % 97) / 97, g * (.5 + .5 * ((i * 17) % 7) / 7), -.8 + 1.6 * ((i * 29) % 13) / 13)
def enseigne(u, g=1.0):
    pose(C.coup_geant(32), u, g); pose(C.basse(1.2, 140, 30, .05, .4, 2.6), u, g); pose(verre(7, 1.5, 90), u, .8 * g); pose(verre(8, 1.2, 60), u + .12, .5 * g, .5); [pose(etincelle(20 + i), u + .05 + .13 * i, .5 * g, .7 - .2 * i) for i in range(8)]; [pose(partiels(190 + 90 * i, .7, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .03), u + .2 + .17 * i, .35 * g, -.4 + .2 * i) for i in range(5)]
def tic(u, g=.4): pose(C.claque(int(u * 53) % 90, .03, 1500, 6000, .006), u, g); pose(partiels(1900, .12, C.BOIS, .02), u, g * .6)
# --- la fin d'abord : le quatrième coup, l'enseigne, sa larme ; la question
VOL = .36
def quatre(u, g=1.0): frappe(u, 1.1 * g); enseigne(u + VOL, g); pose(C.chute(), u + 1.06, .9 * g, .2); pose(gerbe(9, .5, 400), u + 1.08, .4 * g, .2)
coup0 = repere("coup0", .32); quatre(coup0); t = 2.15; dit("01_0", 0, -19); rew = repere("rew", t + .25); passe = repere("passe", rew + 1.3)
# --- jour 74 : l'horloge sous la bande
t = passe; [tic(passe + .1 + .5 * i, .5) for i in range(8)]; pose(bourdon(41, 4), passe, .3); dit("02_3", 1.5, -19, -.15); bande = repere("bande", t + .25); pose(tissu(5, .35, 1400), bande, .5, .2); pose(arrache(2), bande + .2, .25, .2); t = bande + .15; dit("03_3", .35, -18, .2); dit("04_1", .45, -18, -.15); dit("05_2", .55, -19, .2)
# --- les deux duels : il regarde l'ombre, il esquive, il touche
duel1 = repere("duel1", t + .45); foule(duel1, 6, .22); A1 = [duel1 + x for x in (1.0, 1.55, 2.05)]; [vide(x, .6, -.3 + .3 * i) for i, x in enumerate(A1)]; t = A1[-1] + .05; dit("06_0", .2, -14, -.1); k1 = repere("k1", t + .2); frappe(k1, .9); pose(C.chute(), k1 + .75, .7, .3); foule(k1 + .1, 1.6, .4)
duel2 = repere("duel2", k1 + 1.45); foule(duel2, 4.4, .25); A2 = [duel2 + x for x in (.6, 1.0, 1.36, 1.68, 1.98, 2.26)]; [vide(x, .6, .3 - .6 * (i % 2)) for i, x in enumerate(A2)]; h1 = repere("h1", duel2 + 2.66); h2 = repere("h2", h1 + .42); frappe(h1, .7); frappe(h2, 1.0); pose(C.chute(), h2 + .8, .7, -.3); foule(h2 + .1, 3.0, .5)
# --- la grosse tête, sur le toit d'un taxi
tete = repere("tete", h2 + 1.5); pose(partiels(170, .5, [(1, 1, 1), (2.7, .6, .6), (4.3, .4, .4)], .05), tete + .1, .5); foule(tete, 6.0, .3); t = tete; dit("07_0", .55, -14); foule(t, 1.3, .5); dit("08_2", .9, -19, .2)
# --- l'entrée d'Iris : les lampadaires, l'ombre sur la façade, le silence, elle tombe du ciel
iris = repere("iris", t + .55); LAMPES = [iris + .4 + .6 * i for i in range(5)]
for i, u in enumerate(LAMPES): pose(C.claque(40 + i, .09, 300, 2600, .02), u, .8, .8 - .4 * i); pose(etincelle(30 + i), u, .5, .8 - .4 * i)
court = repere("court", iris + 2.0); pose(balaye(1.7, 51, lambda x: 300 + 900 * x / 1.7, .5), court, .5, .2); [pose(pas(400 + i), court + .16 * i, .12, .8 - .16 * i) for i in range(10)]; tombe = repere("tombe", iris + 4.7); pose(balaye(.5, 52, lambda x: 2600 - 3600 * x, .5), tombe - .5, .4); pose(C.basse(.9, 62, 28, .04, .3, 2.0), tombe, 1.0); pose(tissu(77, .5, 1100), tombe, .4)
t = tombe + 1.2; dit("09_1", 0, -19, .2); dit("10_1", .3, -17, -.15); dit("11_2", .45, -19, .2)
# --- les quatre coups : son ombre ment
duel = repere("duel", t + .5); [pose(C.basse(.3, 60, 38, .02, .1, 2.0), duel + .1 + .55 * i, .8) for i in range(3)]; T_ = []
def compte(prise, mot, avant, av=.95, pan=.2):
    """elle annonce, l'ombre part, le coup arrive de l'autre côté"""
    global t; dit(prise, avant, -18, pan, depuis=mot, jusque=mot); u = t + av; feinte.append(round(t + .12, 3)); pose(balaye(.3, 61, lambda x: 500 + 2600 * x, .5), t + .12, .4, .7); pose(C.fuse(44, .12, 900, 4200), u - .12, .6, -.6); frappe(u, .85 + .1 * len(T_), -.2); [pose(C.pierre(i + len(T_)), u + .1 + .1 * i, .35, -.3 + .3 * i) for i in range(3)]; T_.append(round(u, 3)); t = u
feinte = []; t = duel + .55; compte("12_0", "Un", 0); compte("13_0", "Deux", 1.1); dit("16_0", .3, -15, .4); compte("14_0", "Trois", .8)
serre = repere("serre", t + 1.0); pose(balaye(1.5, 62, lambda x: 120 + 700 * (x / 1.5) ** 2, .5) * temps(1.5) ** 2, serre, .6); t = serre; dit("15_0", .55, -19, .2, depuis="Quatre", jusque="Quatre"); c4 = repere("c4", t + .55); quatre(c4, 1.05); T_.append(round(c4, 3))
# --- à terre : elle pourrait la prendre
terre = repere("terre", c4 + 2.0); [pose(etincelle(50 + i), terre + .4 + .9 * i, .2, .6) for i in range(6)]; [pose(pas(500 + i), terre + .3 + .55 * i, .25, -.5 + .15 * i) for i in range(4)]; t = terre; dit("17_3", 2.7, -18, -.15); prend = repere("prend", t + .35); pose(bourdon(46, 2.8), prend, .4); recule = repere("recule", prend + 1.9); t = recule; dit("18_1", .35, -18, .15)
# --- la file grise : son frère
frere = repere("frere", t + .7); [pose(partiels(98 + 6 * (i % 2), 1.2, [(1, 1, 1), (2, .5, .7)], .5), frere + .9 * i, .2, .2) for i in range(8)]; [pose(pas(520 + i), frere + .2 + .45 * i, .2, -.3 + .1 * i) for i in range(4)]; capuche = repere("capuche", frere + 3.8); pose(tissu(91, .5, 900), capuche, .4, .1); t = capuche + .7; dit("19_1", 0, -18, .1); aube = repere("aube", t + 1.7)
# --- l'aube : il remonte les seaux, sans un mot
[pose(pas(600 + i), aube + .15 + .47 * i, .32, -.5 + .08 * i) for i in range(15)]; [pose(gerbe(70 + i, .35, 700), aube + .4 + .94 * i, .14, -.4 + .15 * i) for i in range(6)]; [pose(tinte(1900 + 260 * ((i * 7) % 5), .5), aube + .9 + .77 * i + .09 * (i % 3), .05, .6 - .2 * i) for i in range(6)]; voit = repere("voit", aube + 4.9)
# --- chez Minuit : Elma compte
elma = repere("elma", aube + 7.3); pose(bourdon(38, 11), elma, .5); trait = repere("trait", elma + 1.5); pose(balaye(.42, 71, lambda x: 2400 + 900 * x, .3), trait, .5, .2); t = trait + .55; dit("20_0", .35, -19, .1, jusque="jours"); non = repere("non", t + .55); pose(balaye(1.3, 72, lambda x: 180 + 120 * np.sin(x * 9), .5), non, .5, -.3); yeux = repere("yeux", non - .25); pose(tinte(1174.7, 1.4), yeux, .22, -.3)
t = non + 1.25; dit("21_0", .1, -18, .1, depuis="Quoi"); fin = repere("fin", t + .4); ting(fin, .9); pose(C.basse(2.2, 52, 26, .2, 1.0, 2.2), fin, 1.1); D = fin + 2.7; N = int(D * SR); X = X[:N]; T = np.arange(N) / SR
# --- l'air : la pluie, coupée net quand elle tombe du ciel, absente à l'aube et chez Minuit
e = np.interp(T, [0, passe, duel1, tete, court, tombe - .05, tombe, duel, c4 - .05, c4, terre, frere, aube - .1, aube, elma, D], [.6, .7, .7, .7, .5, .25, 0, .12, .1, .7, .6, .4, .3, .02, 0, 0])
parle = np.zeros(N)
for a, b in REP: parle[int(max(0, a - .1) * SR):int((b + .1) * SR)] = 1
parle = np.interp(T, T[::480], np.convolve(parle[::480], np.hanning(31) / np.hanning(31).sum(), "same")); e = e * (1 - .55 * parle)
for c in (0, 1): X[:, c] += pluie(D + .1, 60 + 9 * c, c)[:N] * e * .045
X += (sum(osc(D + .1, q)[:N] * a for q, a in ((55, .05), (58.3, .025), (110, .012))) * np.interp(T, [iris, tombe, duel, c4, c4 + .4, elma, fin, D - .15, D], [0, .8, 1.0, 1.4, 0, 0, 1.2, 1.4, 0]))[:, None]
# --- le petit matin et la chambre du fond : trois notes tenues, très basses
for a, b, N_ in ((frere, aube, (220, 261.6, 329.6)), (aube, elma, (196, 293.7, 370)), (recule, frere, (174.6, 220, 261.6))):
    d = b - a + .8; x = sum(osc(d, q) * .05 for q in N_) * np.minimum(1, np.minimum(temps(d) / .9, (d - temps(d)) / .9)); pose(x, a - .2, .5)
rembobine(rew, passe); REPERES.update(coups=T_, feintes=feinte, lampes=[round(x, 3) for x in LAMPES], a1=[round(x, 3) for x in A1], a2=[round(x, 3) for x in A2]); sort(X, D)

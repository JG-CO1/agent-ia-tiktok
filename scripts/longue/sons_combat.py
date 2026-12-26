"""
Bruitages des COMBATS de « Niveau 99 » (version 2) : python3 scripts/longue/sons_combat.py
Règle de Gabriel : « le son fait la moitié du coup : basse courte et profonde, claquement sec, pierre qui casse, souffle coupé ».
100 % calculé (scripts/longue/synthe.py), aucun mot, aucun échantillon. Écrit video/public/sfx/niveau99-combat/*.wav et les durées dans
video/histoire/blocs/conte/niveau99/combat-durees.json. Même dossier pour tous les combats du film.
"""
import json, sys
from pathlib import Path
import numpy as np
sys.path.insert(0, str(Path(__file__).parent))
from synthe import SR, TAU, ajoute, att, balaye, blanc, cloche, ecrit, expo, filtre, lisse, osc, partiels, salle, sat, temps

zero = lambda d: np.zeros(int(round(d * SR)))
BOIS = [(1, 1, 1), (2.57, .55, .5), (4.9, .25, .3)]; PIERRE = [(1, 1, 1), (1.83, .6, .6), (3.1, .35, .35)]; FER = [(1, 1, 1), (1.51, .6, .8), (2.33, .5, .6), (3.97, .3, .4), (5.6, .18, .25)]

def basse(d, f0, f1, chute, tenue, force=2.2):
    """La basse courte et profonde : une descente très rapide, un peu écrasée pour s'entendre aussi sur un téléphone."""
    t = temps(d); x = osc(d, lambda t: f1 + (f0 - f1) * np.exp(-t / chute)); x = sat(x * att(t, .0012) * expo(t, tenue) * 1.4, force); return x * np.minimum(1, (d - t) / .03)
def claque(g, d=.09, bas=700, haut=4200, tau=.02):
    t = temps(d); return filtre(blanc(len(t), g), bas, haut) * att(t, .0004) * expo(t, tau) * 1.6
def chair(f=230, d=.13, tau=.03): t = temps(d); return osc(d, lambda t: f * (.5 + .5 * np.exp(-t / .025))) * att(t, .0008) * expo(t, tau)
def debris(D, n, g, f0=500, f1=2400, serre=1.8):
    r = np.random.default_rng(g); b = zero(D + .2)
    for i in range(n):
        u = r.random() ** serre; f = f0 + (f1 - f0) * r.random(); c = partiels(f, .11, PIERRE, .013) * .7; ajoute(c, claque(g + 7 * i, .05, 1200, 6500, .006), 0, .6); ajoute(b, c, D * u, (1 - .75 * u) * (.35 + .65 * r.random()))
    return b
def casse(D, g, n=14, grave=70):
    """La pierre qui casse : des craquements serrés, un grondement court, les morceaux."""
    r = np.random.default_rng(g); b = zero(D); t = temps(D); ajoute(b, filtre(blanc(len(t), g + 1), 60, 420) * att(t, .004) * expo(t, D * .22), 0, 2.2); ajoute(b, osc(D, lambda t: grave * (1 + .3 * np.exp(-t / .08))) * expo(t, D * .2), 0, .6)
    for i in range(n): ajoute(b, claque(g + 11 * i, .07, 500 + 700 * r.random(), 3000 + 4000 * r.random(), .009 + .012 * r.random()), .012 + .32 * D * r.random() ** 1.6, .4 + .6 * r.random())
    ajoute(b, debris(D * .85, int(26 * D), g + 5), .05, .45); return b
def souffle(g, d=.26, f=(780, 1500, 2700)):
    """Le souffle coupé : l'air qui sort d'un coup, sans voix."""
    t = temps(d); n = blanc(len(t), g); x = sum(filtre(n, c * .84, c * 1.18, 3) * a for c, a in zip(f, (1, .7, .35))); return x / np.abs(x).max() * att(t, .006) * expo(t, d * .3) * np.minimum(1, (d - t) / .04)

def coup_geant(g, D=1.5):
    b = zero(D); ajoute(b, basse(.8, 150, 41, .035, .2), 0, 1.25); ajoute(b, claque(g, .12, 900, 7000, .016), 0, 1.0); ajoute(b, claque(g + 1, .16, 280, 1500, .04), .002, .85); ajoute(b, chair(250), 0, .6)
    ajoute(b, casse(1.2, g + 2, 10), .03, .34); ajoute(b, souffle(g + 3), .07, .2); ajoute(b, balaye(.7, g + 4, lambda t: 1500 * np.exp(-t / .22) + 160, .7) * expo(temps(.7), .2), .01, .38); return salle(b, .3, 1.5, 2600)
def coup(g, D=.8):
    b = zero(D); ajoute(b, basse(.45, 135, 52, .03, .12), 0, 1.05); ajoute(b, claque(g, .1, 1000, 6500, .014), 0, .95); ajoute(b, chair(260), 0, .6); ajoute(b, casse(.6, g + 2, 5), .02, .2); ajoute(b, souffle(g + 4, .2), .05, .22); return salle(b, .22, 1.1, 2800, .5)
def ventre():
    """Le coup qui ne sert à rien : un gros ventre mou, sans claquement."""
    D = .9; t = temps(D); b = osc(D, lambda t: 46 + 62 * np.exp(-t / .05) + 5 * np.sin(TAU * 11 * t) * np.exp(-t / .25)) * att(t, .004) * expo(t, .2); b = sat(b * 1.3, 1.8); ajoute(b, filtre(blanc(int(.2 * SR), 31), 120, 620) * expo(temps(.2), .04), 0, 1.0); return salle(b, .2, 1.0, 1500, .4)
def rafale(i):
    b = zero(.24); ajoute(b, basse(.2, 170 + 14 * i, 84, .02, .05, 1.8), 0, .8); ajoute(b, claque(41 + i, .08, 1100 + 180 * i, 6200, .011), 0, 1); ajoute(b, chair(300 + 24 * i, .1, .02), 0, .55); return salle(b, .16, .8, 3000, .25)
def pilier(g): b = zero(1.7); ajoute(b, claque(g, .12, 600, 6000, .02), 0, .9); ajoute(b, basse(.6, 110, 46, .04, .18), 0, .9); ajoute(b, casse(1.5, g + 1, 20, 62), 0, .8); return salle(b, .28, 1.4, 2600, .7)
def mur_geant(): b = zero(2.6); ajoute(b, basse(1.0, 140, 36, .05, .26), 0, 1.3); ajoute(b, claque(61, .14, 700, 6500, .02), 0, .9); ajoute(b, casse(2.4, 62, 34, 55), 0, .9); ajoute(b, souffle(66, .3), .1, .3); return salle(b, .34, 1.9, 2400, 1.0)
def fuse(g, D, f0, f1): t = temps(D); b = balaye(D, g, lambda x: f0 * (f1 / f0) ** (x / D), .5) * att(t, .02) * (1 - t / D) ** .8; ajoute(b, osc(D, lambda t: .5 * f0 * (f1 / f0) ** (t / D)) * cloche(t, D) * .12); return b * np.minimum(1, (D - t) / .05)
def aspire(D=1.36):
    """L'élan : tout l'air de la salle part vers le poing, puis plus rien."""
    t = temps(D); u = t / D; b = balaye(D, 71, lambda x: 240 * 11 ** (x / D), .55) * u ** 2.1; ajoute(b, osc(D, lambda t: 30 + 48 * (t / D) ** 2) * u ** 1.6, 0, .8); ajoute(b, debris(D * .9, 14, 72, 900, 2600, .8)[::-1], 0, .12); return b * np.minimum(1, (D - t) / .012)
def racle(D=1.35):
    """Deux pieds qui creusent la dalle."""
    t = temps(D); n = len(t); rug = np.interp(t, np.arange(0, D + .03, .021), np.abs(np.random.default_rng(81).standard_normal(int(D / .021) + 3))[: len(np.arange(0, D + .03, .021))]); b = filtre(blanc(n, 82), 380, 2300) * (.35 + .65 * rug) * att(t, .01) * (1 - t / D) ** 1.3; ajoute(b, filtre(blanc(n, 83), 45, 210) * (1 - t / D) ** 1.2, 0, 1.8); ajoute(b, debris(D, 24, 84), 0, .4); return salle(b, .2, 1.1, 2600, .4)
def tourne(D=.78):
    b = zero(D)
    for i, a in enumerate((0, .27, .48, .64)): d = (.3, .25, .2, .14)[i]; ajoute(b, balaye(d, 91 + i, lambda x, i=i, d=d: (420 + 170 * i) * (1 + 1.1 * np.sin(np.pi * x / d)), .45) * cloche(temps(d), d) ** 1.4, a, .55 + .15 * i)
    return b
def saisi(): b = zero(.34); ajoute(b, filtre(blanc(int(.12 * SR), 101), 500, 5200) * expo(temps(.12), .022), 0, 1); ajoute(b, chair(170, .12), 0, .6); ajoute(b, filtre(blanc(int(.2 * SR), 102), 1200, 4800) * cloche(temps(.2), .2), .08, .3); return b
def corde(D=1.1):
    r = np.random.default_rng(111); b = zero(D); a = .02
    while a < D - .1: ajoute(b, partiels(620 + 260 * (a / D) + 60 * r.random(), .05, BOIS, .008), a, .5 + .5 * r.random()); a += .012 + .03 * abs(np.sin(5.2 * a)) + .006 * r.random()
    ajoute(b, claque(112, .08, 300, 2600, .014), 0, .9); t = temps(D); return b * np.minimum(1, (D - t) / .2)
def madrier():
    b = zero(1.9)
    for a, f, v in ((0, 236, 1), (.05, 410, .7), (.1, 300, .6), (.17, 520, .4)): ajoute(b, partiels(f, .3, BOIS, .05), a, v); ajoute(b, claque(121 + int(a * 100), .08, 700, 5200, .012), a, v)
    ajoute(b, basse(.4, 120, 60, .03, .1), 0, .7); ajoute(b, partiels(176, .4, BOIS, .07), .78, .8); ajoute(b, partiels(214, .3, BOIS, .05), .95, .5); ajoute(b, debris(1.0, 12, 126), .1, .3); return salle(b, .24, 1.2, 2600, .5)
def bonk(): b = zero(.8); ajoute(b, partiels(392, .4, BOIS, .07), 0, 1); ajoute(b, partiels(196, .4, BOIS, .09), .001, .8); ajoute(b, claque(131, .06, 900, 4200, .008), 0, .6); ajoute(b, basse(.3, 130, 70, .02, .07), 0, .5); return salle(b, .25, 1.0, 3000, .4)
def pas_geant(g): b = zero(1.0); ajoute(b, basse(.55, 118, 39, .035, .16), 0, 1.2); ajoute(b, claque(g, .1, 420, 3600, .018), 0, .6); ajoute(b, casse(.8, g + 1, 7, 52), .01, .36); return salle(b, .26, 1.2, 2200, .5)
def charge(D=1.9):
    """La charge : la pierre tremble, la lumière monte dans les deux bras. Coupée net."""
    t = temps(D); u = t / D; b = osc(D, lambda t: 33 + 34 * (t / D) ** 1.6) * (.7 + .3 * np.sin(TAU * np.cumsum(6 + 15 * u) / SR)) * u ** 1.1 * 1.0; ajoute(b, balaye(D, 141, lambda x: 300 * 9 ** (x / D), .7) * u ** 1.9, 0, .55)
    for i, m in enumerate((1, 1.4983, 2, 2.9966, 4)): ajoute(b, osc(D, lambda t, m=m, i=i: 146.8 * m * (1 + .0025 * np.sin(TAU * (5 + i) * t))) * u ** (2 + .3 * i), 0, .13)
    g = filtre(blanc(len(t), 143), 2600, 9000) * (np.random.default_rng(144).random(len(t) // 90 + 1).repeat(90)[: len(t)] > .82 - .3 * u) * u ** 1.5; ajoute(b, g, 0, .4); ajoute(b, debris(D * .95, 40, 145, 700, 2600, .55), 0, .32); return b * np.minimum(1, (D - t) / .01)
def saute(): b = zero(1.2); ajoute(b, pas_geant(151), 0, 1); ajoute(b, balaye(.7, 152, lambda t: 260 + 1500 * t, .55) * cloche(temps(.7), .7) ** 1.3, .04, .7); return b
def etoile():
    """Le plus gros coup : deux poings dans la dalle, toute la salle part en étoile."""
    D = 3.2; b = zero(D); ajoute(b, basse(1.9, 165, 31, .06, .5, 2.6), 0, 1.6); ajoute(b, basse(.6, 190, 58, .03, .12), .034, .7); ajoute(b, claque(161, .16, 700, 8000, .022), 0, 1.15); ajoute(b, claque(162, .3, 200, 1200, .07), 0, 1.0); ajoute(b, casse(2.8, 163, 46, 46), .01, 1.0)
    t = temps(1.8); ajoute(b, balaye(1.8, 164, lambda x: 2400 * np.exp(-x / .4) + 130, .8) * expo(t, .5), .01, .8); return salle(b, .42, 2.6, 2200, 1.6)
def craquelure(D=1.15):
    r = np.random.default_rng(171); b = zero(D)
    for i in range(58): u = i / 58; ajoute(b, claque(172 + i, .06, 600 + 900 * r.random(), 5200 - 2600 * u, .007 + .008 * r.random()), D * .92 * u + .012 * r.random(), (1 - .7 * u) * (.35 + .65 * r.random()))
    t = temps(D); ajoute(b, filtre(blanc(len(t), 175), 50, 260) * (1 - t / D), 0, 1.4); return salle(b, .3, 1.3, 3000, .5)
def tour():
    D = 3.0; t = temps(D); b = osc(D, lambda t: 58 - 7 * t + 2 * np.sin(17 * t)) * lisse(t / .3) * (1 - t / D) ** .9 * .9; ajoute(b, casse(2.2, 181, 30, 50), .05, .9); ajoute(b, filtre(blanc(len(t), 183), 45, 300) * lisse(t / .25) * (1 - t / D) ** 1.3, 0, 2.0); ajoute(b, balaye(1.6, 184, lambda x: 900 - 460 * x, .6) * cloche(temps(1.6), 1.6), 1.2, .35); return salle(b, .3, 2.2, 2000, .8)
def carton():
    """Le nom qui claque : un coup profond, un éclat de métal qui reste. L'air arrive 0,12 s avant."""
    b = zero(1.9); ajoute(b, fuse(191, .14, 700, 3200)[::-1] * .5, 0); ajoute(b, basse(1.0, 128, 43, .04, .28), .12, 1.3); ajoute(b, claque(192, .12, 800, 7000, .018), .12, .7); ajoute(b, partiels(311, 1.7, FER, .34), .12, .3); ajoute(b, partiels(466, 1.5, FER, .26), .121, .18); return salle(b, .36, 2.0, 3600, .8)
def gants(): b = zero(.9); ajoute(b, claque(201, .1, 700, 5200, .014), 0, .9); ajoute(b, partiels(318, .4, PIERRE, .05), 0, .8); ajoute(b, partiels(523, .4, PIERRE, .03), .004, .5); ajoute(b, basse(.5, 130, 55, .03, .13), 0, 1.0); ajoute(b, debris(.6, 9, 204), .02, .35); return salle(b, .28, 1.4, 3000, .6)
def onde(D=.95): t = temps(D); b = balaye(D, 211, lambda x: 190 + 900 * np.exp(-((x - .16) / .2) ** 2), .6) * att(t, .03) * (1 - t / D) ** 1.4; ajoute(b, osc(D, 41) * expo(t, .25) * att(t, .02), 0, .5); return b
def toux(): b = zero(.75); ajoute(b, souffle(221, .24, (620, 1250, 2500)), 0, 1); ajoute(b, souffle(223, .3, (560, 1150, 2400)), .31, .8); return b
def chute(): b = zero(.8); ajoute(b, basse(.35, 125, 62, .03, .09), 0, 1); ajoute(b, claque(231, .1, 350, 2600, .02), 0, .7); ajoute(b, debris(.6, 10, 232), .03, .5); return salle(b, .22, 1.1, 2400, .4)

# ---------------------------------------------------------------- Le grand combat, au-dessus des nuages
def vent(D=16.0):
    """Le vent d'en haut : un souffle large qui respire. Se boucle (la fin rejoint le début)."""
    F = 2.0; t = temps(D + F); n = len(t); b = filtre(blanc(n, 301), 90, 420) * (.6 + .4 * np.sin(TAU * t / 5.3)) * 1.5; ajoute(b, balaye(D + F, 302, lambda x: 640 + 260 * np.sin(TAU * x / 7.1) + 120 * np.sin(TAU * x / 2.9), .45) * (.55 + .45 * np.sin(TAU * t / 3.7 + 1)), 0, .55)
    m = int(round(D * SR)); f = int(round(F * SR)); u = np.linspace(0, 1, f); q = b[:m].copy(); q[:f] = b[:f] * np.sqrt(u) + b[m:m + f] * np.sqrt(1 - u); return q
def nuage(g, D=2.4):
    """Un nuage crevé : une basse molle et large, puis l'air qui s'écarte."""
    b = zero(D); ajoute(b, basse(1.6, 120, 34, .07, .42, 1.8), 0, 1.3); ajoute(b, claque(g, .2, 160, 1100, .05), 0, .8); t = temps(D); ajoute(b, balaye(D, g + 1, lambda x: 1500 * np.exp(-x / .35) + 190, .8) * att(t, .02) * expo(t, .62), 0, .95); return salle(b, .36, 2.4, 1900, 1.2)
def perce():
    """Il traverse la mer de nuages : le grondement qui monte, puis l'air libre."""
    D = 1.9; b = zero(D); ajoute(b, nuage(311)[: int(D * SR)], 0, 1); ajoute(b, fuse(313, 1.1, 420, 2400), 0, .8); return b
def vitres(D=1.1):
    """Toute une rue de vitres qui tremblent, et l'écho sourd d'un choc très loin là-haut."""
    r = np.random.default_rng(321); b = zero(D); t = temps(D)
    for i in range(46): u = r.random() ** 1.4; ajoute(b, partiels(1500 + 1700 * r.random(), .08, FER, .012), .1 + (D - .25) * u, (1 - .8 * u) * (.2 + .3 * r.random()))
    ajoute(b, sat(osc(D, lambda t: 44 + 22 * np.exp(-t / .12)) * att(t, .02) * expo(t, .34) * 1.5, 1.7), 0, 1.2); ajoute(b, filtre(blanc(len(t), 323), 60, 260) * att(t, .03) * expo(t, .3), 0, 1.6); return salle(b, .4, 2.0, 1800, .7)
def bille(i):
    """« Une. Deux. Trois. » : une bille s'allume, une note du motif du poing à chaque fois, plus haute."""
    f = (293.66, 349.23, 440.0)[i]; D = 1.5; t = temps(D); b = zero(D)
    for m, a, k in ((1, 1, .5), (2, .5, .34), (3.01, .28, .2), (5.4, .14, .08)): ajoute(b, osc(D, f * m) * expo(t, k) * att(t, .003), 0, a * .5)
    ajoute(b, claque(331 + i, .04, 3000, 9000, .006), 0, .25); ajoute(b, basse(.7, 100 + 12 * i, 48, .05, .2), 0, .8); return salle(b, .4, 2.4, 5200, .8)
def ciel(D=3.3):
    """Tout le ciel aspiré dans un poing : ça monte, ça monte, et c'est coupé net."""
    t = temps(D); u = t / D; b = balaye(D, 341, lambda x: 130 * 18 ** (x / D), .65) * u ** 1.6; ajoute(b, osc(D, lambda t: 27 + 40 * (t / D) ** 1.8) * u ** 1.2, 0, .95); ajoute(b, filtre(blanc(len(t), 342), 70, 520) * u ** 1.3 * (.7 + .3 * np.sin(TAU * np.cumsum(3 + 13 * u ** 2) / SR)), 0, 1.5)
    for i, m in enumerate((1, 1.189, 1.4983, 2, 2.9966, 4)): ajoute(b, osc(D, lambda t, m=m, i=i: 146.83 * m * (1 + .003 * np.sin(TAU * (4 + i) * t))) * u ** (2.2 + .25 * i), 0, .11)
    return b * np.minimum(1, (D - t) / .008)
def plongeon(D=1.5):
    """Il n'y a plus de son : seulement son cœur, deux fois, très loin."""
    b = zero(D)
    for a, v in ((.28, .8), (.46, .5), (1.02, 1.0), (1.2, .6)): ajoute(b, basse(.28, 74, 42, .03, .07, 1.4), a, v)
    return b
def fend(D=5.2):
    """L'onde passe autour de lui, et coupe la mer de nuages en deux jusqu'à l'horizon : le plus grand son du film, sans pierre ni métal."""
    b = zero(D); ajoute(b, basse(3.4, 150, 27, .1, .95, 2.4), 0, 1.7); ajoute(b, basse(.9, 170, 52, .035, .2), 0, .8); ajoute(b, claque(351, .22, 500, 7600, .035), 0, .9); ajoute(b, claque(352, .5, 120, 900, .13), .004, 1.2)
    t = temps(D - .1); ajoute(b, balaye(D - .1, 353, lambda x: 3000 * np.exp(-x / .55) + 150, .85) * att(t, .006) * expo(t, 1.25), .01, 1.15); ajoute(b, filtre(blanc(len(t), 354), 40, 300) * lisse(t / .5) * expo(t, 1.7), .05, 2.4); return salle(b, .45, 3.4, 1700, 2.0)
def tourelle():
    """Une tourelle entière qui casse, qui gronde, qui bascule."""
    b = zero(4.4); ajoute(b, mur_geant(), 0, 1); ajoute(b, tour(), .35, .9); ajoute(b, casse(3.2, 361, 44, 44), .5, .7); t = temps(3.6); ajoute(b, osc(3.6, lambda t: 40 - 3 * t + 3 * np.sin(9 * t)) * lisse(t / .8) * (1 - t / 3.6) ** .7, .6, .7); return b
def pierre(i): b = zero(.5); ajoute(b, claque(371 + i, .08, 500, 3600, .014), 0, .8); ajoute(b, basse(.3, 120, 66, .02, .07), 0, .8); ajoute(b, debris(.35, 7, 375 + i, 700, 2800), .02, .5); return b
def tremble(D=1.4):
    """Une main immense qui s'arrête, et qui tremble : l'étoffe, l'air, presque rien."""
    t = temps(D); r = np.random.default_rng(381); g = np.interp(t, np.arange(0, D + .06, .045), .3 + .7 * r.random(int(D / .045) + 3)[: len(np.arange(0, D + .06, .045))]); return filtre(blanc(len(t), 382), 500, 2600) * g * cloche(t, D) * .8 + osc(D, 52) * cloche(t, D) * .3 * g

SONS = dict(coup_geant_1=lambda: coup_geant(11), coup_geant_2=lambda: coup_geant(24), coup_1=lambda: coup(33), coup_2=lambda: coup(37), ventre=ventre, rafale_1=lambda: rafale(0), rafale_2=lambda: rafale(1), rafale_3=lambda: rafale(2), rafale_4=lambda: rafale(3),
    pilier_1=lambda: pilier(51), pilier_2=lambda: pilier(56), mur_geant=mur_geant, fuse_1=lambda: fuse(1, .62, 2600, 520), fuse_2=lambda: fuse(2, .85, 700, 1900), aspire=aspire, racle=racle, tourne=tourne, saisi=saisi, corde=corde, madrier=madrier, bonk=bonk, pas_geant_1=lambda: pas_geant(151),
    pas_geant_2=lambda: pas_geant(156), charge=charge, saute=saute, etoile=etoile, craquelure=craquelure, tour=tour, carton=carton, gants=gants, onde=onde, toux=toux, chute=chute, souffle=lambda: souffle(3),
    vent=vent, nuage_1=lambda: nuage(303), nuage_2=lambda: nuage(307), perce=perce, vitres=vitres, bille_1=lambda: bille(0), bille_2=lambda: bille(1), bille_3=lambda: bille(2), ciel=ciel, plongeon=plongeon, fend=fend, tourelle=tourelle, pierre_1=lambda: pierre(0), pierre_2=lambda: pierre(1), tremble=tremble)
if __name__ == "__main__":  # … sons_combat.py nuage vent : seulement ces sons-là
    J = Path("video/histoire/blocs/conte/niveau99/combat-durees.json"); D = json.loads(J.read_text()) if J.exists() else {}
    for nom, f in SONS.items():
        if sys.argv[1:] and not any(nom.startswith(a) for a in sys.argv[1:]): continue
        n = nom.replace("_", "-"); D[n] = round(ecrit(f"video/public/sfx/niveau99-combat/{n}.wav", f()), 4)
    J.write_text(json.dumps(D, indent=1) + "\n"); print(len(D), "bruitages de combat")

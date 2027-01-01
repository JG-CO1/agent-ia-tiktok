"""Short « Coin. » animé (24 images/s) : la pose de chaque image est calculée à partir du temps, d'après le minutage des voix.
<python de bpy> scripts/blender/coin_film.py <dossier> <largeur> <échantillons> <image,image,… | de-à[:pas]>   puis finition.py. Les images déjà faites sont sautées."""
import os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coin import *

# ---------- les poses ----------
CRIE = {"bd": (-58, 0, 16), "cd": (-92, 0, 26), "bg": (-34, -30, 0), "cg": (-60, 0, -10), "buste": (-7, 0, 0), "tete": (-8, 0, 0), "jg": (-16, 0, 0), "gg": (12, 0, 0), "jd": (14, 0, 0), "gd": (6, 0, 0), "z": -.02}
SUE = {"bd": (-24, -8, 0), "cd": (-30, 0, 0), "bg": (-20, 8, 0), "cg": (-34, 0, 0), "buste": (5, 0, 0), "tete": (4, 0, 0)}
GENOU = {"z": -.38, "buste": (12, 0, 0), "jg": (-96, 0, 0), "gg": (96, 0, 0), "jd": (4, 0, 0), "gd": (88, 0, 0), "pd": (-50, 0, 0), "bd": (-34, 0, 6), "cd": (-62, 0, 14), "bg": (-30, 0, -6), "cg": (-66, 0, -16)}
DEBOUT = {"bd": (-14, -6, 0), "cd": (-24, 0, 0), "bg": (-10, 6, 0), "cg": (-24, 0, 0)}
CHUT = plus(GENOU, bg=(-62, 0, -22), cg=(-44, 0, -26), buste=(4, 0, 0))
HAUSSE = plus(GENOU, bd=(6, 34, 0), cd=(0, 0, 60), bg=(6, -34, 0), cg=(0, 0, -60), buste=(-8, 0, 0))

def base(t, g=False, s=False, basse=False, mere=False, foule_=True, mode="garde", duck=True, sec=0.0):
    """remet le plateau à zéro pour un plan"""
    visible([P.g.r], g); visible([P.s.r], s); visible([P.mere], mere); visible([P.canard], duck); visible(P.haute, not basse); visible(P.basse, basse); visible(P.nord, False); visible([o for o, *_ in P.fuite], mere)
    for o, x, y, cap, h, r in P.soldats: o.hide_render = not foule_ or (r < 6.5 and math.hypot(x, y - 3.4) < P.trou)
    if foule_: foule(t, mode)
    decor(t, sec); visible(P.papiers, False); visible([P.ombre], False); visible([P.g.mega], False); P.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .85; P.soleil.data.energy = 1.1
    P.g.casq.parent = P.g.b["tete"]; P.g.casq.location = (0, 0, 0); P.g.casq.rotation_euler = (0, 0, 0); goutte(t); eclaire(P.l2, (0, -1, 6), (0, 4.5, 1), 500)
    for l in (P.l1, P.l3, P.l4): l.data.energy = 0

def goutte(t):
    for i, (o, q) in enumerate(P.g.goutte): u = (t * .62 + i * .37) % 1.0; o.location = (q[0], q[1], q[2] - .13 * u * u); o.scale = V((.017, .012, .028)) * max(1e-2, min(1, u * 5) * min(1, (1 - u) * 6))

def ouverture(t):
    P.trou = 0; base(t); bec(t, tilt=2.2 * math.sin(t * 2.6)); eclaire(P.l1, (1.2, -2.2, 1.6), (0, 0, .15), 26)
    cadre(t, [(0, (-7.5, -64, 50), (1, 4, 0), 17, 16), (.9, (-1.5, -47, 31), (0, -8, 1), 17, 5), (1.75, (2.6, -27, 9.5), (-.5, -8, 1.6), 16, -15), (2.55, (.6, -15.5, 3.6), (0, 0, 1.5), 16, -5), (3.45, (-1.3, -8.6, 1.9), (0, 0, .9), 17, 7), (4.35, (-.35, -5.5, 1.75), (0, 1.6, 1.7), 18, 1), (5.6, (.35, -4.75, 2.2), (0, 3.0, 2.35), 18, 0), (6.95, (.45, -4.35, 2.3), (0, 3.0, 2.45), 18.5, 0)], 10, (0, 0, .3))

def crie(t):
    P.trou = 0; base(t, g=True); visible([P.g.mega], True); bec(t, (1.0, -2.1), -60, s=.36); P.g.mega.parent = P.g.b["tete"]; P.g.mega.location = (0, -.27, .045); P.g.mega.rotation_euler = (rad(-84), 0, 0); place(P.g, (-.15, -.6, 0), 40); p = mel((6.90, plus(CRIE, buste=(20, 0, 0))), (7.10, CRIE), (7.75, plus(CRIE, buste=(6, 0, 0))), (8.0, plus(CRIE, buste=(-3, 0, 0))))(t); v = bruit(t, 3, 14) * 1.6 * (7.04 < t < 8.2)
    P.g.joue(t, plus(p, tete=(v, v, 0), buste=(0, v * .5, 0)), regard=(.5, -.4), froncer=20, sourcils=.4); eclaire(P.l1, (1.5, -3.6, 2.8), (0, -.6, 1.2), 120); eclaire(P.l3, (-2.4, .6, 2.6), (0, -.6, 1.3), 90)
    cadre(t, [(6.95, (1.15, -5.5, .95), (.10, -.6, .98), 25, -5), (8.4, (.85, -4.95, .98), (.10, -.6, 1.02), 25, -3)], 4.5, (0, -.8, 1.3), .02)

def sue(t):
    P.trou = 0; base(t, g=True, duck=False); place(P.g, (0, -.6, 0), 14)
    P.g.joue(t, plus(SUE, tete=(bruit(t, 5, 9) * .9, bruit(t, 6, 9) * .9, 0)), regard=(.9 if (t * 1.6) % 2 < 1.2 else -.4, -.8), froncer=-16, sourcils=.7, ouvert=.10); eclaire(P.l1, (1.3, -2.9, 2.2), (0, -.6, 1.5), 60); eclaire(P.l3, (-1.9, .3, 2.4), (0, -.6, 1.5), 70)
    cadre(t, [(8.4, (.60, -3.35, 1.42), (0, -.6, 1.30), 27, 0), (10.2, (.42, -2.75, 1.46), (0, -.6, 1.34), 27, 2)], 2.8, (0, -.85, 1.6))

def sourit(t):
    P.trou = 0; base(t); bec(t, tilt=3.5 * math.sin((t - 10.2) * 4.2) * (1 - rampe(t, 11.2, 11.6)), cap=6); eclaire(P.l1, (1.0, -1.7, 1.3), (0, 0, .2), 24)
    cadre(t, [(10.2, (-.34, -2.15, .42), (0, 0, .22), 25, 0), (12.05, (-.10, -1.55, .36), (0, 0, .20), 27, 0)], 3.2, (0, -.18, .34))

def eternue(t):
    P.trou = 1.6; base(t, s=True, duck=False); place(P.s, (0, 1.6, 0), 4); H = 14.27; asp = rampe(t, 12.95, 13.95); e = rampe(t, H - .05, H + .06); w = bruit(t, 2, 8) * asp * (1 - e)
    p = mel((12.9, DEBOUT), (13.95, plus(DEBOUT, tete=(-26, 0, 0), buste=(-15, 0, 0), bd=(-30, 0, 0), bg=(-30, 0, 0), cd=(-60, 0, 0), cg=(-60, 0, 0))), (H - .05, plus(DEBOUT, tete=(-32, 0, 0), buste=(-19, 0, 0), bd=(-34, 0, 0), bg=(-34, 0, 0), cd=(-66, 0, 0), cg=(-66, 0, 0))), (H + .08, plus(DEBOUT, tete=(26, 0, 0), buste=(48, 0, 0), bd=(50, 0, 0), bg=(50, 0, 0))))(t)
    P.s.joue(t, plus(p, tete=(w * 3, w * 2, 0)), regard=(0, .3), froncer=-14 * asp + 26 * e, sourcils=.9 * asp - .6 * e, ouvert=max(.75 * asp * (1 - e), .8 * e), ferme=max(rampe(t, 13.3, 13.7) * .85, e)); eclaire(P.l1, (1.4, -1.0, 2.4), (0, 1.6, 1.3), 80); eclaire(P.l3, (-2.0, 2.8, 2.6), (0, 1.6, 1.4), 80)
    cadre(t, [(12.05, (.55, -1.75, 1.35), (.04, 1.6, 1.12), 26, 0), (14.15, (.40, -1.35, 1.32), (.02, 1.6, 1.16), 26, 1), (14.4, (.40, -1.25, 1.30), (.02, 1.5, 1.12), 26, 3)], 3.6, (0, 1.3, 1.4), .05 * e)

def couche(t):
    P.trou = 0; P.origine = (0, 1.6); base(t, s=True, mode="couche"); bec(t, tilt=9 * math.exp(-max(0, t - 14.6) * 1.5) * math.sin((t - 14.4) * 9)); place(P.s, (0, 1.6, 0), 4); P.s.joue(t, mel((14.4, plus(DEBOUT, tete=(26, 0, 0), buste=(48, 0, 0), bd=(50, 0, 0), bg=(50, 0, 0))), (15.2, plus(DEBOUT, buste=(6, 0, 0), tete=(0, 0, 0))), (15.7, plus(DEBOUT, tete=(0, 0, 42))), (16.4, plus(DEBOUT, tete=(0, 0, -42))))(t), sourcils=.8, froncer=-14, ouvert=.12)
    eclaire(P.l1, (1.2, -2.6, 3.0), (0, 1, .6), 90); cadre(t, [(14.36, (.9, -7.0, 3.5), (0, 2.0, 1.55), 20, 4), (16.6, (.35, -6.0, 3.1), (0, 2.0, 1.45), 20, 0)], 9, (0, 1.6, 1.0), .03 * math.exp(-max(0, t - 14.5) * 2.5))

def duo(t, tg, ts, rg=(0, -.5), rs=(0, -.5), pg=GENOU, ps=GENOU, fg=8, fs=-12, sg=0.0, ss=.5, sourit_=0.0, tilt=0):
    """les deux à genoux derrière le canard ; tg, ts : où regarde la tête (haut-bas, gauche-droite)"""
    P.trou = 2.6; P.origine = (0, 1.6); base(t, g=True, s=True, mode="couche"); bec(t, (0, 0), 10, tilt=tilt); place(P.g, (-.50, 1.75, 0), 4); place(P.s, (.50, 1.75, 0), -4)
    P.g.joue(t, plus(pg, tete=(tg[0] + bruit(t, 1, 1.2) * .8, 0, tg[1])), regard=rg, froncer=fg, sourcils=sg); P.s.joue(t, plus(ps, tete=(ts[0] + bruit(t, 8, 1.5) * .8, 0, ts[1])), regard=rs, froncer=fs, sourcils=ss, sourire=sourit_, graine=1)
    eclaire(P.l1, (1.7, -.9, 2.5), (0, 1.6, .9), 95); eclaire(P.l3, (-2.2, 2.9, 2.4), (0, 1.7, 1.0), 85); eclaire(P.l4, (-1.8, -.8, 1.4), (0, 1.6, .9), 22)

def jouet(t):
    a, b = rampe(t, 16.75, 17.05), rampe(t, 18.65, 19.0); duo(t, (-4, 28 * b), (2, -34 * a + 14 * rampe(t, 17.8, 18.1)), rg=(1.0 * b, -.5 + .5 * b), rs=(-.8 * a, -.1), ps=mel((16.7, GENOU), (17.05, CHUT), (17.9, CHUT), (18.15, plus(GENOU, bd=(-34, 0, 0), cd=(30, 0, 0))))(t), fs=-14, ss=.7, fg=12)
    cadre(t, [(16.6, (.15, -1.75, 1.02), (0, 1.75, .82), 23, 0), (19.3, (.05, -1.45, 1.00), (0, 1.75, .84), 23, 0)], 4.0, (0, 1.5, 1.2))

def derniere(t):
    a = rampe(t, 20.2, 20.8); duo(t, (-2 - 6 * a, 26 - 34 * a), (0, -26), rg=(.7 - 1.4 * a, .1 + .4 * a), rs=(-.8, 0), fg=-10, sg=.35, ss=.6)
    cadre(t, [(19.3, (.55, -.95, 1.22), (-.42, 1.75, 1.00), 25, 0), (21.75, (.30, -.55, 1.22), (-.45, 1.75, 1.05), 25, -1)], 2.8, (-.5, 1.5, 1.28))

def passe_quoi(t):
    a = math.sin(min(1, max(0, (t - 21.85) / .3)) * math.pi); duo(t, (-6, -8), (2 + 6 * a, -30), rg=(-.6, .5), rs=(-.9, .1), fs=-18, ss=.9 - .5 * a, sg=.3, fg=-10)
    cadre(t, [(21.75, (-.50, -.95, 1.18), (.42, 1.75, .97), 25, 0), (23.85, (-.32, -.62, 1.18), (.45, 1.75, 1.00), 25, 1)], 2.8, (.5, 1.5, 1.24))

def souviens(t):
    duo(t, (0, 24 * rampe(t, 23.9, 24.15)), (0, -30), rg=(.8, 0), rs=(-.8, 0), fg=14, sg=-.2)
    cadre(t, [(23.85, (.30, -.55, 1.24), (-.45, 1.75, 1.08), 27, -1), (25.5, (.14, -.10, 1.25), (-.47, 1.75, 1.12), 27, -2)], 2.6, (-.5, 1.5, 1.28))

def pas_de_tour(t):
    a = rampe(t, 25.55, 25.8); duo(t, (0, 26), (-2, -26 + 6 * math.sin(max(0, t - 25.7) * 9) * (25.7 < t < 26.4)), rg=(.8, 0), rs=(-.7, .1), ps=mel((25.5, GENOU), (25.85, HAUSSE), (26.7, HAUSSE), (27.2, GENOU))(t), fs=-16, ss=1.0 * a, fg=10, sg=-.1)
    cadre(t, [(25.5, (-.05, -1.55, 1.04), (.02, 1.75, .84), 23, 0), (27.35, (.05, -1.30, 1.04), (.02, 1.75, .86), 23, 0)], 4.0, (.2, 1.5, 1.2))

def voila(t):
    P.trou = 0; base(t, foule_=False, duck=False); visible(P.nord, True); y = P.y0; P.l2.data.energy = 0
    cadre(t, [(27.35, (-.6, y - 17.5, 6.6), (-.9, y + .5, 1.2), 22, 3), (28.7, (-1.0, y - 15.8, 9.0), (-.9, y + .5, .9), 22, 0)], 11, (0, y - 4, 1))

def pente(t): return 1.5 * math.sin(t * 5) * (1 - rampe(t, 30.4, 30.9)) + 15 * rampe(t, 30.75, 31.35) - 9 * rampe(t, 31.45, 31.95) + 19 * rampe(t, 32.0, 32.7) + 5 * rampe(t, 32.8, 33.2) + 1.2 * math.sin(t * 17) * rampe(t, 30.8, 31.2)
def papiers(t):
    visible(P.papiers, True)
    for i, o in enumerate(P.papiers): u = ((t - 29.3) * (.42 + .05 * (i % 5)) + i * .137) % 1.6 - .3; o.location = (-4 + 8 * u + .3 * math.sin(t * 3 + i), -1.6 + (i % 7) * .75, .5 + (i % 5) * .5 + .35 * math.sin(t * 2.3 + i * 2)); o.rotation_euler = (t * 3.1 + i, t * 2.3 + i * 2, t * 1.7); o.hide_render = t < 29.4
def penche(t):
    k = pente(t); P.pente = pente(t - .10); P.trou = 0; base(t, mode="penche"); bec(t, tilt=k, cap=10); papiers(t); eclaire(P.l1, (1.0, -1.9, 1.5), (0, 0, .2), 34)
    cadre(t, [(28.7, (.10, -3.4, .95), (0, 1.0, .92), 22, 0), (31.0, (.05, -2.75, .80), (.02, 1.0, .82), 22, 0), (33.25, (.02, -2.25, .66), (.06, 1.0, .72), 23, 6)], 4.5, (0, 0, .3))

def tombe(t):
    u = t - 33.25; k = 24 + 80 * min(1, (u / .10) ** 2) - (0 if u < .10 else 9 * math.exp(-(u - .10) * 9) * abs(math.sin((u - .10) * 17))); P.pente = 21 * math.exp(-max(0, u - .5) * 3); P.trou = 0; base(t, mode="penche", g=True, s=True); bec(t, tilt=k, cap=10)
    place(P.g, (-1.18, 1.35, 0), 34); place(P.s, (1.18, 1.35, 0), -34); P.g.joue(t, plus(GENOU, tete=(10, 0, 0)), regard=(.4, -.9), froncer=-12, sourcils=.9, ouvert=.12); P.s.joue(t, plus(GENOU, tete=(10, 0, 0)), regard=(-.4, -.9), froncer=-14, sourcils=.9, graine=1, ouvert=.10)
    eclaire(P.l1, (1.2, -2.2, 2.2), (0, .3, .5), 70); cadre(t, [(33.25, (.05, -3.75, 1.65), (0, 1.2, .98), 20, 0), (35.5, (0, -3.15, 1.50), (0, 1.2, .95), 20, 0)], 6, (0, .6, .8), .03 * math.exp(-max(0, u - .1) * 8) * (u > .1))

def cest_tout(t):
    P.pente = 0; P.trou = 1.6; base(t, mode="penche", s=True, duck=False); place(P.s, (0, 1.6, 0), -6); a = rampe(t, 35.6, 36.2)
    P.s.joue(t, plus(mel((35.5, GENOU), (36.2, DEBOUT), (36.35, plus(DEBOUT, bd=(-10, 26, 0), bg=(-10, -26, 0), cd=(-20, 0, 40), cg=(-20, 0, -40))))(t), tete=(-3, 0, 14 * rampe(t, 36.25, 36.6))), regard=(.2, -.2), froncer=-10, sourcils=.8, sourire=a); eclaire(P.l1, (1.4, -1.0, 2.4), (0, 1.6, 1.2), 80); eclaire(P.l3, (-2.0, 2.8, 2.6), (0, 1.6, 1.4), 80)
    cadre(t, [(35.5, (-.50, -1.85, 1.15), (.0, 1.6, .98), 25, 0), (37.35, (-.32, -1.45, 1.22), (.0, 1.6, 1.12), 25, 0)], 3.4, (0, 1.35, 1.4))

def coup(t): return max(0.0, math.sin(2 * math.pi * 1.55 * (t - 37.409))) ** 4 * rampe(t, 37.35, 37.8)
def tremble(t):
    c = coup(t); P.force = .35 + .9 * c; P.trou = 0; base(t, mode="tremble", sec=2 + 6 * c); bec(t, tilt=100 + 10 * c * math.sin(t * 9), cap=10, z=.16 * c, roul=8 * bruit(t, 1, 5)); eclaire(P.l1, (1.0, -1.9, 1.5), (0, 0, .2), 34)
    cadre(t, [(37.35, (.55, -3.1, .42), (0, 1.0, .80), 21, -4), (39.9, (.30, -2.5, .38), (0, 1.0, .82), 21, 4)], 5, (0, 0, .2), .012 + .06 * c)

def ombre(t):
    c = coup(t) * .5; u = rampe(t, 40.45, 42.3); P.force = .3 + .5 * c; P.trou = 0; base(t, mode="tremble", sec=2 + 4 * c, g=True, s=True); bec(t, tilt=102, cap=10, z=.08 * c); visible([P.ombre], True); P.ombre.location = (-60, 90 - 100 * u - 78 + 200, 85); P.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .85 - .55 * u; P.l2.data.energy = 500 - 470 * u
    place(P.g, (-1.0, 1.3, 0), 180); place(P.s, (1.0, 1.3, 0), 180); q = plus(DEBOUT, tete=(-24 * u, 0, 0), buste=(-5 * u, 0, 0)); P.g.joue(t, q); P.s.joue(t, q, graine=1); eclaire(P.l1, (1.2, -2.6, 3.0), (0, 1, .6), 80 - 60 * u)
    cadre(t, [(39.9, (.3, -5.2, 1.5), (0, 6, 3.6), 18, 0), (42.7, (.1, -4.2, 1.2), (0, 6, 5.0), 18, 0)], 9, (0, 1.3, 1.2), .01 + .035 * c)

def pas_de_lui(t):
    P.trou = 2.2; P.force = .25; base(t, mode="tremble", g=True, duck=False, sec=2); P.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .34; P.l2.data.energy = 60; P.soleil.data.energy = .15; place(P.g, (0, 1.6, 0), 6); a, b = rampe(t, 42.85, 43.25), rampe(t, 43.4, 44.1)
    p = mel((42.7, plus(DEBOUT, tete=(-20, 0, 0))), (43.25, plus(DEBOUT, tete=(-18, 0, 0), bd=(-138, 0, 18), cd=(-52, 0, 34))), (43.4, plus(DEBOUT, tete=(-18, 0, 0), bd=(-140, 0, 18), cd=(-52, 0, 34))), (43.60, plus(DEBOUT, tete=(-19, 0, 0), bd=(-128, 62, 0), cd=(6, 0, 0))), (43.90, plus(DEBOUT, tete=(-20, 0, 0), bd=(-50, 66, 0), cd=(-4, 0, 0))), (44.35, plus(DEBOUT, tete=(-22, 0, 0), bd=(-10, 8, 0), cd=(-26, 0, 0))))(t); v = bruit(t, 4, 13)
    P.g.joue(t, plus(p, tete=(v * .8, v * .6, 0)), regard=(0, 1.0), froncer=-18, sourcils=1.0, ouvert=.08)
    if t > 43.33:  # la casquette quitte la tête en restant droite, puis pend sous la main, le dessus vers nous
        bpy.context.view_layer.update(); inv = P.g.r.matrix_world.inverted(); h = (inv @ P.g.b["md"].matrix_world).translation; m = inv @ P.g.b["tete"].matrix_world; k, w = rampe(t, 43.33, 43.6), rampe(t, 43.55, 44.2)
        q = m.to_quaternion().slerp(Quaternion((1, 0, 0), rad(40 * w)), k); bord = V((-.26, -.05, .43)).lerp(V((0, .27, .43)), w); P.g.casq.parent = P.g.r; P.g.casq.rotation_euler = q.to_euler(); P.g.casq.location = m.translation.lerp(h - q @ bord, k)
    eclaire(P.l1, (.6, -1.6, 3.4), (0, 1.6, 1.4), 60); P.l1.data.color = (1, .62, .30); eclaire(P.l3, (-2.0, 2.8, 2.6), (0, 1.6, 1.4), 60)
    cadre(t, [(42.7, (.45, -1.65, .95), (0, 1.6, 1.08), 26, 0), (45.45, (.28, -1.10, .92), (0, 1.6, 1.18), 26, -2)], 3.2, (0, 1.35, 1.5), .012)

def mere(t):
    o = rampe(t, 47.17, 47.35) * (1 - rampe(t, 48.75, 49.0)); P.trou = 0; base(t, basse=True, mere=True, foule_=False, sec=3); P.scene.world.node_tree.nodes["Background"].inputs["Strength"].default_value = .75; P.l2.data.energy = 700
    for c in P.chars: c.hide_render = c.location.y < 12 or abs(c.location.x) < 6
    for r, *_ in P.helicos: visible([r], False)
    P.mere.location.z = -15 - 54 * (1 - rampe(t, 45.35, 46.75)) + .5 * math.sin(t * 9) * o; P.mere.rotation_euler = (rad(4 + 5 * o), 0, rad(4)); P.bec_h.rotation_euler[0] = rad(6 - 16 * o); P.bec_b.rotation_euler[0] = rad(-6 + 34 * o); P.bec_b.location.z = .655 - .045 * o; P.gorge.scale.z = .030 + .045 * o
    bec(t, (.10, -.6), 200, tilt=0, z=.05 * abs(math.sin(t * 13)) * o, s=.36); T0 = 46.25
    for x_, x, y, i, h, v in P.fuite:
        u = max(0, t - T0 - h * .5); yy = y - v * max(0, u - .15); ph = int((u * v * 2.0 + h * 8)) % 8; x_.data = P.course[i][ph]; x_.location = (x, yy, .05 * abs(math.sin(u * v * math.pi / 2))); x_.rotation_euler = (0, 0, rad((180 * (1 - rampe(t, T0 + h * .5 - .1, T0 + h * .5 + .2))) - x * 3)); x_.hide_render = yy < -2.6
    eclaire(P.l1, (1.6, -3.0, 2.2), (0, 0, .5), 46); P.l1.data.color = (1, .84, .66)
    cadre(t, [(45.45, (.45, -3.5, .75), (.12, 8, 3.2), 18, -2), (46.9, (.55, -3.9, .85), (.15, 8, 4.7), 18, -3), (49.4, (.50, -4.3, .90), (.15, 8, 4.8), 18, -1)], 11, (0, 1.2, .8), .01 + .10 * o + .03 * rampe(t, 45.4, 45.8) * (1 - rampe(t, 46.4, 46.9)))

PLANS = [(0, ouverture), (6.95, crie), (8.35, sue), (10.2, sourit), (12.05, eternue), (14.36, couche), (16.6, jouet), (19.3, derniere), (21.75, passe_quoi), (23.85, souviens), (25.5, pas_de_tour), (27.35, voila), (28.7, penche), (33.25, tombe), (35.5, cest_tout), (37.35, tremble), (39.9, ombre), (42.7, pas_de_lui), (45.45, mere)]
def regle(t):
    d, f = [q for q in PLANS if q[0] <= t + 1e-6][-1]; P.l1.data.color = (1, .85, .65); bpy.data.objects["l.001"].data.energy = 0 if f is sourit else 9000  # ce projecteur détache l'ombre du canard en gros plan
    P.scene.render.use_motion_blur = f in (ouverture, mere)
    for r, *_ in P.helicos: visible([r], True)
    for c in P.chars: c.hide_render = False
    f(t)

def prepare(larg, ech):
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); P.scene = s = reglages(larg, ech); s.cycles.max_bounces = 3; s.render.motion_blur_shutter = .5; plateau()
    d = bpy.data.cameras.new("cam"); P.cam = o = bpy.data.objects.new("cam", d); bpy.context.collection.objects.link(o); o.rotation_mode = "QUATERNION"; d.sensor_fit = "VERTICAL"; d.sensor_height = 24; d.clip_end = 4000; d.dof.use_dof = True; s.camera = o; return s

if __name__ == "__main__":
    dos, larg, ech, im = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4]; os.makedirs(dos, exist_ok=True); t0 = time.time()
    s = prepare(larg, ech)
    print("scène prête en %.0f s" % (time.time() - t0), flush=True)
    if "-" in im: a, _, pas = im.partition(":"); a, b = map(int, a.split("-")); L = range(a, b, int(pas or 1))
    else: L = map(int, im.split(","))
    for f in L:
        q = os.path.join(dos, "%04d.jpg" % f)
        if os.path.exists(q): continue
        u = time.time(); regle(f / IPS); s.frame_set(1); s.render.filepath = q + ".part.jpg"; w = time.time(); bpy.ops.render.render(write_still=True); os.replace(q + ".part.jpg", q); print("image %d : réglage %.1f s, calcul %.1f s" % (f, w - u, time.time() - w), flush=True)

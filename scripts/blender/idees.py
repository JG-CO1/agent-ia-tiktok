"""Images d'essai des Shorts (31 décembre 2026) : « Elle arrose la lune », « La porte », « Coin. »
<python de bpy> scripts/blender/idees.py <dossier> <largeur> <échantillons> [lune1 lune2 … coin3]   puis finition.py. Unités : mètres, les personnages regardent -Y."""
import math, os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, bmesh, numpy as np
from mathutils import Euler, Quaternion, Vector as V
import ville
from essai import reglages
from ville import Lot, Noeuds, tube
rad = math.radians; MATS = {}

def M(c, ro=.55, e=0.0, metal=0.0, manteau=0.0, brume=0.0):
    k = (c, ro, e, metal, manteau, brume)
    if k not in MATS: MATS[k] = ville.mat("m%d" % len(MATS), c, ro, metal, e, brume, manteau)
    return MATS[k]

def vide(p=(0, 0, 0), r=(0, 0, 0), parent=None, s=1.0):
    o = bpy.data.objects.new("v", None); o.location = p; o.rotation_euler = [rad(x) for x in r]; o.scale = (s,) * 3; o.parent = parent; bpy.context.collection.objects.link(o); return o

def fin(o, m, parent, r, lisse=True):
    o.data.materials.append(m); o.parent = parent; o.rotation_euler = [rad(x) for x in r]
    if lisse: bpy.ops.object.shade_smooth()
    return o

def bloc(p, c, s, m, r=(0, 0, 0), arr=.03):
    bpy.ops.mesh.primitive_cube_add(size=1, location=c); o = bpy.context.object; o.scale = s; bpy.ops.object.transform_apply(location=False, rotation=False)
    b = o.modifiers.new("b", "BEVEL"); b.width = min(arr, min(s) * .48); b.segments = 3; o.modifiers.new("n", "WEIGHTED_NORMAL"); return fin(o, m, p, r)

def boule(p, c, s, m, r=(0, 0, 0), n=32):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=n, ring_count=n // 2, radius=1, location=c); o = bpy.context.object; o.scale = s; return fin(o, m, p, r)

def cyl(p, c, r1, r2, h, m, r=(0, 0, 0), n=32):
    bpy.ops.mesh.primitive_cone_add(vertices=n, radius1=r1, radius2=r2, depth=h, location=c); o = bpy.context.object; o.data.shade_smooth(); o.data.set_sharp_from_angle(angle=rad(40)); return fin(o, m, p, r, False)

def fil(p, pts, r, m, ferme=False): o = tube("fil", pts, r, m, ferme); o.data.use_fill_caps = True; o.parent = p; return o

def lampe(c, e, col, t=.3, vers=None, taille=1.0, ang=60):
    l = bpy.data.lights.new("l", "POINT" if vers is None else "AREA" if t > 0 else "SPOT"); l.energy = e; l.color = col; o = bpy.data.objects.new("l", l); o.location = c; bpy.context.collection.objects.link(o)
    if vers is None: l.shadow_soft_size = t
    else:
        o.rotation_euler = (V(c) - V(vers)).to_track_quat("Z", "Y").to_euler(); o.visible_camera = False
        if t > 0: l.size = taille; o.visible_glossy = False
        else: l.spot_size = rad(ang); l.spot_blend = .5; l.shadow_soft_size = .3
    return o

def soleil(vers, c, e, ang=.05): l = bpy.data.lights.new("s", "SUN"); l.energy, l.color, l.angle = e, c, ang; o = bpy.data.objects.new("s", l); o.rotation_euler = V(vers).to_track_quat("Z", "Y").to_euler(); bpy.context.collection.objects.link(o)

def camera(p, c, foc, diaph=4.0, net=None, roulis=0):
    d = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", d); bpy.context.collection.objects.link(o); o.rotation_mode = "QUATERNION"; o.location = p; o.rotation_quaternion = (V(c) - V(p)).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), rad(roulis))
    d.sensor_fit = "VERTICAL"; d.sensor_height = 24; d.lens = foc; d.clip_end = 4000; d.dof.use_dof = True; d.dof.aperture_fstop = diaph; d.dof.focus_distance = (V(net or c) - V(p)).length; bpy.context.scene.camera = o

def ciel(rampe, force=.75, etoiles=True):
    """rampe : (hauteur, couleur) de l'horizon au zénith"""
    w = bpy.data.worlds.new("ciel"); bpy.context.scene.world = w; w.use_nodes = True; o = Noeuds(w.node_tree); d = o.n("ShaderNodeTexCoord"); h = o.n("ShaderNodeSeparateXYZ", _sortie=2, Vector=d)
    n = o.n("ShaderNodeValToRGB", _sortie=None, Fac=h); r = n.color_ramp; c = n.outputs[0]
    for i, (p, q) in enumerate(rampe): k = r.elements[i] if i < 2 else r.elements.new(p); k.position = p; k.color = (*q, 1)
    if etoiles:
        e = o.m("MULTIPLY", o.m("LESS_THAN", o.n("ShaderNodeTexVoronoi", _sortie=0, Scale=130.0, Vector=d), .05), o.m("MULTIPLY", o.m("MAXIMUM", o.m("SUBTRACT", h, .05), 0.0), 9.0)); c = o.n("ShaderNodeVectorMath", _props={"operation": "ADD"}, i0=c, i1=o.n("ShaderNodeCombineXYZ", X=e, Y=e, Z=e))
    o.n("ShaderNodeOutputWorld", _sortie=None, Surface=o.n("ShaderNodeBackground", Color=c, Strength=force))

def verre(c, k, e=0.0):
    """matière qui laisse passer une part k de la lumière (pluie, faisceaux)"""
    m = bpy.data.materials.new("verre"); m.use_nodes = True; o = Noeuds(m.node_tree); o.n("ShaderNodeOutputMaterial", _sortie=None, Surface=o.n("ShaderNodeMixShader", i0=k, i1=o.n("ShaderNodeEmission", Color=(*c, 1), Strength=e), i2=o.n("ShaderNodeBsdfTransparent"))); return m

# ---------- les gens ----------
PEAU, NOIR, BLANC = (.80, .43, .27), (.02, .02, .03), (.93, .93, .95)
class Gens:
    """un personnage en blocs arrondis ; pose : angles (x, y, z) par articulation, x négatif = vers l'avant"""
    def __init__(s, p, cap=0, taille=1.0, tete=1.0, peau=PEAU, haut=(.1, .3, .7), bas=(.05, .06, .14), pieds=(.9, .9, .92), manches=None, cheveux=(.10, .045, .02), coupe="court", yeux=(.10, .30, .16), bouche="ferme", sourcil=0, pose={}, robe=None, regard=(0, 0)):
        q = s.q = lambda n: pose.get(n, (0, 0, 0)); s.r = vide(p, (0, 0, cap), s=taille); B = s.b = {}; pe, ha, ba, pi, mc = M(peau, .5), M(haut, .75), M(bas, .8), M(pieds, .5), M(manches or haut, .75)
        B["bassin"] = vide((0, 0, .80 + pose.get("z", 0)), q("bassin"), s.r); B["buste"] = vide((0, 0, .04), q("buste"), B["bassin"]); B["tete"] = vide((0, 0, .60), q("tete"), B["buste"], tete)
        bloc(B["bassin"], (0, 0, 0), (.46, .29, .2), ba, arr=.05); bloc(B["buste"], (0, 0, .29), (.50, .31, .60), ha, arr=.07)
        for c, x in (("g", 1), ("d", -1)):
            j = B["j" + c] = vide((.122 * x, 0, -.04), q("j" + c), B["bassin"]); bloc(j, (0, 0, -.18), (.215, .24, .42), ba, arr=.05); g = B["g" + c] = vide((0, 0, -.38), q("g" + c), j); bloc(g, (0, 0, -.15), (.205, .23, .36), ba, arr=.05); f = vide((0, 0, -.38), q("p" + c), g); bloc(f, (0, -.045, .03), (.225, .35, .14), pi, arr=.05)
            a = B["b" + c] = vide((.335 * x, 0, .52), q("b" + c), B["buste"]); bloc(a, (0, 0, -.12), (.175, .20, .36), mc, arr=.06); k = B["c" + c] = vide((0, 0, -.28), q("c" + c), a); bloc(k, (0, 0, -.10), (.165, .185, .28), mc, arr=.05); m = B["m" + c] = vide((0, 0, -.28), q("m" + c), k); bloc(m, (0, 0, -.02), (.16, .17, .15), pe, arr=.06)
        t = B["tete"]; bloc(t, (0, 0, .24), (.47, .44, .48), pe, arr=.10); ch = M(cheveux, .55)
        s.oeil, s.sourcil = {-1: [], 1: []}, {}  # pièces à bouger pour cligner et froncer
        for x in (-1, 1):
            bloc(t, (.24 * x, .01, .22), (.05, .10, .12), pe, arr=.02); u = regard[0] * .018; w = regard[1] * .022
            s.oeil[x] = [bloc(t, (.108 * x, -.219, .235), (.112, .02, .145), M((.95, .95, .97), .25), arr=.03), bloc(t, (.108 * x + u, -.227, .228 + w), (.076, .02, .108), M(yeux, .2), arr=.03), bloc(t, (.108 * x + u, -.231, .230 + w), (.044, .02, .066), M((.01, .01, .015), .15), arr=.02), boule(t, (.108 * x + u + .018, -.243, .258 + w), (.011, .004, .013), M((1, 1, 1), .3, 3.0), n=12)]
            s.sourcil[x] = bloc(t, (.108 * x, -.226, .345), (.125, .022, .026), ch, (0, sourcil * x, 0), arr=.01)
        bloc(t, (0, -.228, .155), (.05, .035, .045), pe, arr=.02)
        P = {"sourire": [(.075 * u, -.224, .085 + .035 * u * u) for u in np.linspace(-1, 1, 9)], "triste": [(.06 * u, -.224, .098 - .028 * u * u) for u in np.linspace(-1, 1, 9)], "ferme": [(-.045, -.224, .088), (.045, -.224, .088)]}
        if bouche == "o": boule(t, (0, -.219, .078), (.052, .012, .058), M((.16, .02, .03), .5));
        elif bouche == "rire": bloc(t, (0, -.219, .082), (.15, .016, .075), M((.16, .02, .03), .5), arr=.03); bloc(t, (0, -.224, .108), (.12, .012, .022), M(BLANC, .3), arr=.006)
        elif bouche: fil(t, P[bouche], .009, M((.20, .06, .05), .6))
        if coupe != "chauve":
            bloc(t, (0, .03, .455), (.52, .47, .14), ch, arr=.06); bloc(t, (0, .20, .30), (.51, .12, .40), ch, arr=.05)
            for x in (-1, 1): bloc(t, (.245 * x, .06, .34), (.06, .30, .26), ch, arr=.03)
        if coupe in ("court", "couettes", "facteur"):
            for i, x in enumerate((-.18, -.07, .05, .17)): bloc(t, (x, -.215, .425 - .012 * (i % 2)), (.13, .08, .11), ch, (8, (12, -8, 10, -14)[i], 0), arr=.035)
        if coupe == "couettes":
            for x in (-1, 1): boule(t, (.30 * x, .04, .36), (.055, .055, .055), M((1, .55, .05), .5)); bloc(t, (.37 * x, .05, .20), (.13, .14, .34), ch, (0, -14 * x, 0), arr=.06)
        if coupe == "chignon": boule(t, (0, .10, .60), (.15, .15, .13), ch); [bloc(t, (.11 * x, -.20, .43), (.24, .08, .09), ch, (0, 16 * x, 0), arr=.04) for x in (-1, 1)]
        if coupe == "papi": bloc(t, (0, .21, .20), (.50, .09, .24), ch, arr=.04); [bloc(t, (.25 * x, .08, .24), (.07, .24, .20), ch, arr=.03) for x in (-1, 1)]; [bloc(t, (.052 * x, -.24, .128), (.12, .05, .05), ch, (0, 12 * x, 0), arr=.02) for x in (-1, 1)]
        if robe: cyl(B["bassin"], (0, 0, -.20), .36, .24, .62, M(robe, .8), n=28)
    def lunettes(s):
        for x in (-1, 1): fil(s.b["tete"], [(.108 * x + .082 * math.cos(a), -.246, .232 + .086 * math.sin(a)) for a in np.linspace(0, 2 * math.pi, 24, endpoint=False)], .009, M((.12, .10, .10), .3), True)
        fil(s.b["tete"], [(-.03, -.246, .24), (.03, -.246, .24)], .009, M((.12, .10, .10), .3))
    def casque(s, c=(.10, .16, .07)): t = s.b["tete"]; o = boule(t, (0, .01, .385), (.30, .30, .20), M(c, .5)); cyl(t, (0, .01, .385), .335, .315, .035, M(c, .5), r=(5, 0, 0)); o.data = o.data.copy(); bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -.02], context="VERTS"); bm.to_mesh(o.data); bm.free()  # demi-bol : ne cache plus les yeux

# ---------- le décor ----------
def cite(libre=lambda x, y: False, haut=lambda d, a: a.uniform(14, 30) + a.random() ** 3 * 46, R=9, graine=4, sol=True):
    """un carrefour à l'origine (26 m de large), des pâtés de maisons tous les 30 m"""
    a = random.Random(graine); L, D = Lot(), Lot(); C = [s * (24 + 30 * k) for k in range(R) for s in (-1, 1)]
    for cx in C:
        for cy in C:
            if libre(cx, cy): continue
            d = math.hypot(cx, cy); k = a.random() < .5
            for i in (-1, 1):
                w, p = (10.6, 21.4) if k else (21.4, 10.6); x, y = cx + (i * 5.4 if k else 0), cy + (0 if k else i * 5.4); h = haut(d, a); L.boite((x, y, h / 2), (w, p, h), 0, a.choice(ville.MURS), a.random(), dessus=1, dessous=False)
                D.boite((x, y, h - .35), (w + .7, p + .7, .5), 0); D.boite((x, y, 4.3), (w + .9, p + .9, .3), 0)
                for q in ((x - w / 2, y, .35, p + .7), (x + w / 2, y, .35, p + .7), (x, y - p / 2, w + .7, .35), (x, y + p / 2, w + .7, .35)): D.boite((q[0], q[1], h + .3), (q[2], q[3], .8), 0)
                for _ in range(3): D.boite((x + a.uniform(-3, 3), y + a.uniform(-3, 3), h + .8), (a.uniform(1.2, 2.6), a.uniform(1.2, 2.6), a.uniform(1.2, 2.4)), 1)
                if d < 140 and a.random() < .5: hh = a.uniform(4, 9); s = -1 if cy > 0 else 1; yy = y + s * (p / 2 + .4); D.boite((x + a.uniform(-3, 3), yy, a.uniform(7, 14)), (1.3, .3, hh), a.randrange(3, 7))
    L.pose("cite", [ville.mat_facade(), ville.mat_sol("toit", (.030, .026, .062), .3, .52)])
    if sol:
        bpy.ops.mesh.primitive_plane_add(size=2600); bpy.context.object.data.materials.append(ville.mat_sol())
        for s in (-1, 1):
            for i in range(9): t = -10.4 + i * 2.6; D.boite((t, s * 15.5, .03), (1.2, 3.4, .04), 0); D.boite((s * 15.5, t, .03), (3.4, 1.2, .04), 0)
            for k in range(1, 40): D.boite((0, s * (19 + k * 5), .02), (.22, 2.4, .03), 0); D.boite((s * (19 + k * 5), 0, .02), (2.4, .22, .03), 0)
            for t in (-1, 1): D.boite((s * 12.6, t * 12.6, 3.4), (.16, .16, 6.8), 1); D.boite((s * 11.8, t * 12.6, 6.8), (1.8, .14, .14), 1); D.boite((s * 11.1, t * 12.6, 6.68), (.8, .35, .13), 7)
    D.pose("details", [ville.mat("corniche", (.36, .33, .46), .6), ville.mat("metal", (.42, .44, .55), .35, .8), ville.mat("noir", (.02, .02, .04), .4), *[ville.mat("n%d" % i, c, e=3.4, brume=.6) for i, c in enumerate(((1, .10, .45), (.05, .75, 1), (1, .55, .08), (.10, 1, .62)))], ville.mat("chaud", (1, .62, .28), e=16.0, brume=.5)], .04)

def voiture(p, cap, c):
    r = vide(p, (0, 0, cap)); m, n = M(c, .22, manteau=1.0), M((.02, .03, .06), .06); bloc(r, (0, 0, .62), (1.85, 4.3, .66), m, arr=.16); bloc(r, (0, .2, 1.18), (1.62, 2.3, .62), n, arr=.18); bloc(r, (0, .2, 1.50), (1.45, 1.8, .10), m, arr=.05)
    for x in (-.62, .62): bloc(r, (x, -2.13, .68), (.44, .1, .2), M((1, .90, .72), .3, 26.0)); bloc(r, (x, 2.13, .72), (.46, .1, .16), M((1, .03, .03), .3, 14.0)); [cyl(r, (x * 1.42, y, .34), .34, .34, .24, M((.02, .02, .025), .7), (0, 90, 0)) for y in (-1.35, 1.35)]
    lampe(r.matrix_basis @ V((0, -4.6, .9)), 60, (1, .85, .6), .3); return r

def pluie(cam, cible, n=2600, graine=2):
    """traits fins devant l'objectif, tournés vers lui"""
    a = random.Random(graine); d = (V(cible) - V(cam)).normalized(); X = d.cross(V((0, 0, 1))).normalized(); Y = X.cross(d); v, f = [], []; tomb = V((.10, 0, -1)).normalized()
    for i in range(n):
        z = 1.6 + a.random() ** .7 * 34; c = V(cam) + d * z + X * a.uniform(-.40, .40) * z + Y * a.uniform(-.62, .62) * z
        if c.z < .3: continue
        l, w = tomb * a.uniform(.25, .55), X * (.0011 * z ** .55); k = len(v); v += [c - w, c + w, c + w + l, c - w + l]; f.append((k, k + 1, k + 2, k + 3))
    me = bpy.data.meshes.new("pluie"); me.from_pydata([tuple(x) for x in v], [], f); me.materials.append(verre((.62, .72, 1), .55, .9)); o = bpy.data.objects.new("pluie", me); o.visible_shadow = False; o.visible_diffuse = False; bpy.context.collection.objects.link(o)

def porte(p, cap=0, entre=0, lum=True, mot=None):
    """la porte rouge : seuil, cadre, moulures, poignée, serrure, lampe, paillasson, boîte aux lettres"""
    r = vide(p, (0, 0, cap)); ro, bl, la, pi = M((.62, .018, .022), .28, manteau=.6), M((.86, .82, .74), .6), M((.90, .58, .16), .2, metal=.9), M((.34, .31, .33), .8)
    bloc(r, (0, -.35, .10), (2.1, 1.5, .20), pi, arr=.04); bloc(r, (0, -.10, .27), (1.75, .9, .16), pi, arr=.04); z = .35
    for x in (-.60, .60): bloc(r, (x, 0, z + 1.12), (.17, .26, 2.24), bl, arr=.02)
    bloc(r, (0, 0, z + 2.30), (1.62, .32, .20), bl, arr=.03); bloc(r, (0, 0, z + 2.43), (1.76, .42, .08), bl, arr=.02); g = vide((-.51, 0, z), (0, 0, -entre), r); bloc(g, (.51, 0, 1.10), (1.02, .09, 2.18), ro, arr=.015)
    for x in (.27, .75):
        for h, c in ((.52, .66), (1.62, .72)):
            for f in (-1, 1): bloc(g, (x, .045 * f, h), (.36, .03, c), ro, arr=.012); bloc(g, (x, .062 * f, h), (.26, .02, c - .10), ro, arr=.01)
    for f in (-1, 1): bloc(g, (.94, .05 * f, 1.08), (.075, .02, .26), la, arr=.01); fil(g, [(.94, .05 * f, 1.14), (.94, .12 * f, 1.14), (.80, .12 * f, 1.14)], .017, la)
    boule(g, (.94, -.062, 1.01), (.013, .006, .019), M(NOIR)); bloc(g, (.51, -.05, 1.08), (.24, .025, .07), la, arr=.01);
    bloc(r, (0, -.52, .365), (.80, .45, .03), M((.30, .17, .08), .95), arr=.01); fil(r, [(.60, -.12, z + 2.02), (.60, -.30, z + 2.10)], .015, M(NOIR, .4)); cyl(r, (.60, -.30, z + 1.99), .10, .065, .17, M((1, .56, .18), .4, 9.0 if lum else .2)); cyl(r, (.60, -.30, z + 2.10), .115, .02, .06, M(NOIR, .4))
    if lum: lampe(r.matrix_basis @ V((.60, -.55, z + 1.9)), 210, (1, .52, .20), .12)
    for x, c in ((-.86, (.95, .25, .35)), (.88, (1, .75, .15))): cyl(r, (x, -.55, .34), .11, .16, .28, M((.55, .22, .10), .8)); [boule(r, (x + .10 * math.cos(k), -.55 + .10 * math.sin(k), .56 + .05 * (k % 2)), (.065, .065, .06), M(c if k % 2 else (.10, .35, .10), .6), n=12) for k in range(6)]
    if mot: m = bloc(g, (.51, -.075, 1.62), (.30, .008, .22), M((.95, .92, .80), .9), (0, 4, 0), arr=.002); [bloc(g, (.51, -.081, 1.67 - .045 * i), (.22 - .05 * (i == 2), .004, .008), M((.08, .10, .35), .9), (0, 4, 0), arr=.001) for i in range(3)]
    return r, g

def lune(c, R, e=.30, graine=5):
    """une lune en relief : cratères creusés dans la sphère"""
    a = np.random.default_rng(graine); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=7, radius=1, location=c); o = bpy.context.object; n = len(o.data.vertices); P = np.empty(n * 3, np.float32); o.data.vertices.foreach_get("co", P); P = P.reshape(-1, 3); P /= np.linalg.norm(P, axis=1, keepdims=True); h = np.zeros(n)
    for i in range(130):
        q = a.normal(size=3); q /= np.linalg.norm(q); r = .035 + .17 * a.random() ** 3; d = np.arccos(np.clip(P @ q, -1, 1)) / r; h += r * np.where(d < 1, -.26 * (1 - d ** 2) + .07 * d ** 6, .07 * np.exp(-(d - 1) * 5)) * (d < 2.2)
    h += .004 * np.sin(P[:, 0] * 23 + 3 * np.sin(P[:, 1] * 17)) * np.sin(P[:, 2] * 19); o.data.vertices.foreach_set("co", (P * (1 + h[:, None]) * R).astype(np.float32).ravel()); m = bpy.data.materials.new("lune"); m.use_nodes = True; k = Noeuds(m.node_tree); t = k.n("ShaderNodeTexNoise", Scale=2.1, Detail=8.0, Roughness=.6, Vector=k.n("ShaderNodeTexCoord", _sortie=3));
    at = k.n("ShaderNodeVertexColor", _props={"layer_name": "creux"}); q = o.data.color_attributes.new("creux", "FLOAT_COLOR", "POINT"); g = np.clip(.5 + h * 14, 0, 1); q.data.foreach_set("color", np.stack([g, g, g, g * 0 + 1], 1).astype(np.float32).ravel())
    b = k.mel(k.n("ShaderNodeMapRange", Value=t, i1=.38 / R, i2=.62), (.62, .50, .52, 1), (1, .87, .70, 1)); b = k.mel(at, (.40, .30, .40, 1), b); k.n("ShaderNodeOutputMaterial", _sortie=None, Surface=k.n("ShaderNodeBsdfPrincipled", Base_Color=b, Roughness=.95, Emission_Color=b, Emission_Strength=e)); o.data.materials.append(m); o.data.shade_smooth(); return o

def echelle(a, b, l=.55, r=.035, pas=.34, c=(.62, .36, .16), cote=(1, 0, 0)):
    a, b = V(a), V(b); u = V(cote) * l / 2; m = M(c, .7); [fil(None, [a + u * s, b + u * s], r, m) for s in (-1, 1)]; n = int((b - a).length / pas); L = Lot()
    for i in range(1, n): q = a.lerp(b, i / n); L.boite(tuple(q), (l if cote[0] else .05, l if cote[1] else .05, .05), 0)
    L.pose("barreaux", [m])

def arrosoir(p, r, s=1.0):
    q = vide(p, r, s=s); m = M((.05, .42, .55), .3, manteau=.8); cyl(q, (0, 0, 0), .15, .13, .26, m); fil(q, [(.13, 0, -.07), (.24, 0, .06), (.36, 0, .20)], .022, m); cyl(q, (.375, 0, .22), .03, .065, .06, m, (0, 45, 0)); fil(q, [(-.13, 0, .10), (-.24, 0, .12), (-.27, 0, .0), (-.22, 0, -.09), (-.14, 0, -.10)], .017, m); fil(q, [(-.10, 0, .13), (-.05, 0, .24), (.05, 0, .24), (.10, 0, .13)], .017, m); return q

def canard(p, cap=0, s=1.0, fache=0, r=(0, 0)):
    """canard de bain, 1 m de haut avant l'échelle, regarde -Y"""
    q = vide(p, (r[0], r[1], cap), s=s); j, o = M((1, .62, .02), .22, manteau=.8), M((1, .20, .02), .3, manteau=.6); boule(q, (0, .10, .30), (.40, .50, .31), j, n=48); boule(q, (0, .52, .44), (.17, .22, .16), j, (-35, 0, 0)); boule(q, (0, -.20, .74), (.27, .27, .26), j, n=48)
    boule(q, (0, -.47, .70), (.16, .14, .045), o, (6, 0, 0)); boule(q, (0, -.45, .655), (.125, .11, .035), o, (-6, 0, 0))
    for x in (-1, 1): boule(q, (.37 * x, .16, .36), (.09, .29, .17), j, (-12, 0, 8 * x)); boule(q, (.125 * x, -.405, .82), (.060, .038, .075), M((.96, .96, .98), .2)); boule(q, (.118 * x, -.436, .82), (.034, .02, .048), M(NOIR, .1)); boule(q, (.130 * x, -.452, .842), (.011, .006, .014), M((1, 1, 1), .3, 3.0), n=12); fache and bloc(q, (.125 * x, -.440, .885), (.15, .04, .035), M((.45, .16, .01), .5), (0, -26 * x, 0), arr=.012)
    return q

def modele(f):
    """fabrique un objet une fois, puis le recopie : renvoie pose(position, cap, échelle)"""
    c = bpy.data.collections.new("modele"); bpy.context.scene.collection.children.link(c); lc = bpy.context.view_layer; av = lc.active_layer_collection; lc.active_layer_collection = lc.layer_collection.children[c.name]; f(); lc.active_layer_collection = av; bpy.context.scene.collection.children.unlink(c)
    def pose(p, cap=0, s=1.0, r=(0, 0)): o = vide(p, (*r, cap), s=s); o.instance_type = "COLLECTION"; o.instance_collection = c; return o
    return pose

def soldat(p=(0, 0, 0), cap=0, i=0):
    g = Gens(p, cap, haut=(.13, .20, .09), bas=(.10, .15, .07), pieds=(.03, .03, .03), coupe="chauve", bouche=("o", "triste", "ferme")[i % 3], sourcil=(16, 20, 10)[i % 3], peau=((.80, .43, .27), (.36, .17, .09), (.62, .33, .20))[i % 3], yeux=(.08, .05, .03), pose={"bd": (-62, 0, 10), "cd": (-52, 0, 18), "bg": (-50, 0, -14), "cg": (-70, 0, -20), "jg": (-24, 0, 0), "gg": (30, 0, 0), "jd": (10, 0, 0), "gd": (16, 0, 0), "z": -.05, "tete": (-4, 0, (0, 8, -10)[i % 3])}, regard=(0, -1)); g.casque(); bloc(g.r, (0, -.55, .62), (.72, .06, 1.02), M((.08, .13, .06), .45), arr=.05); bloc(g.r, (0, -.585, .85), (.46, .03, .14), M((.02, .03, .05), .1), arr=.02); bloc(g.r, (0, -.585, .5), (.30, .03, .08), M((.85, .75, .10), .5), arr=.01)
    return g

def char(p=(0, 0, 0), cap=0):
    r = vide(p, (0, 0, cap)); v, n = M((.13, .20, .09), .6), M((.03, .03, .035), .7); bloc(r, (0, 0, 1.0), (2.5, 5.2, .75), v, arr=.14); bloc(r, (0, .2, 1.72), (1.9, 2.4, .72), v, arr=.22); cyl(r, (0, -2.6, 1.75), .13, .13, 3.4, v, (90, 0, 0)); cyl(r, (0, -4.3, 1.75), .19, .19, .5, v, (90, 0, 0)); cyl(r, (.4, .5, 2.15), .38, .34, .16, v)
    for x in (-1.45, 1.45): bloc(r, (x, 0, .62), (.62, 5.6, 1.1), n, arr=.42); [cyl(r, (x * 1.12, y, .5), .36, .36, .3, v, (0, 90, 0)) for y in (-1.9, -.95, 0, .95, 1.9)]
    for x in (-.85, .85): bloc(r, (x, -2.62, 1.15), (.32, .06, .2), M((1, .92, .75), .3, 20.0))

def helico(p, cap, vers):
    r = vide(p, (8, 0, cap)); v = M((.11, .17, .08), .45, brume=.6); boule(r, (0, 0, 0), (1.15, 2.3, 1.15), v); boule(r, (0, -1.25, .15), (.88, 1.15, .75), M((.03, .06, .10), .05)); cyl(r, (0, 3.6, .35), .16, .42, 4.4, v, (-90, 0, 0)); bloc(r, (0, 5.7, .95), (.12, .8, 1.5), v, arr=.04); cyl(r, (0, 0, 1.35), .12, .12, .6, v); cyl(r, (0, 0, 1.66), 4.4, 4.4, .02, verre((.35, .38, .45), .72, .5))
    for a in (20, 110): bloc(r, (0, 0, 1.68), (8.8, .28, .03), M((.05, .05, .06), .5), (0, 0, a), arr=.01)
    for x in (-.85, .85): fil(r, [(x, -1.7, -1.5), (x, 1.5, -1.5)], .06, v); [fil(r, [(x, y, -1.5), (x * .7, y, -.8)], .05, v) for y in (-.8, .8)]
    faisceau(V(p) + V((0, 0, -1.2)), vers, 1.5)

def faisceau(a, b, R, e=1.0, k=.965, w=9000):
    a, b = V(a), V(b); d = b - a; bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=R, radius2=.14, depth=d.length, end_fill_type="NOTHING", location=(a + b) / 2); o = bpy.context.object; o.rotation_euler = (-d).to_track_quat("Z", "Y").to_euler(); o.data.shade_smooth(); o.data.materials.append(verre((.75, .85, 1), k, e)); o.visible_shadow = o.visible_diffuse = o.visible_glossy = False; boule(None, a, (.2, .2, .2), M((.9, .95, 1), .3, 30.0)); lampe(a, w, (.85, .92, 1), 0, b, ang=2 * math.degrees(math.atan(R / d.length)))

# ---------- les images ----------
NUIT = ((0, (.34, .125, .44)), (.10, (.24, .11, .48)), (.30, (.06, .06, .32)), (1, (.008, .012, .10)))
mila = lambda p, cap, **k: Gens(p, cap, taille=.70, tete=1.28, haut=(.98, .62, .04), bas=(.10, .16, .42), pieds=(.80, .06, .08), cheveux=(.20, .07, .025), coupe="couettes", yeux=(.22, .11, .04), **k)
def papi(p, cap, **k): g = Gens(p, cap, haut=(.50, .72, .80), bas=(.50, .72, .80), pieds=(.45, .22, .10), cheveux=(.82, .82, .85), coupe="papi", yeux=(.10, .25, .45), **k); g.lunettes(); return g

def lune1():
    ville.BRUME = (.55, .20, .70); ciel(NUIT, .8); cite(haut=lambda d, a: a.uniform(12, 30) + a.random() ** 3 * 28); lune((3.4, 1.4, 70), 5.6, .12)
    p = (-2.75, 0, 73.1); echelle((-11, 1.5, 0), (p[0] - .1, p[1] + .1, p[2] - .05), .72, .045, .36); bloc(None, (p[0], p[1], p[2]), (1.15, .95, .09), M((.62, .36, .16), .7), arr=.02)
    mila((p[0], p[1], p[2] + .05), 78, bouche="sourire", sourcil=5, regard=(0, -1), pose={"buste": (12, 0, 0), "bd": (-78, 0, 12), "cd": (-14, 0, 8), "bg": (-74, 0, -14), "cg": (-20, 0, -8), "tete": (6, 0, -22), "jg": (-14, 0, 0), "gg": (10, 0, 0), "jd": (10, 0, 0)})
    arrosoir((p[0] + .74, p[1] - .14, p[2] + .82), (0, 40, -8), .95); a = random.Random(3); e = M((.45, .80, 1), .08, .9); x0, z0 = p[0] + 1.13, p[2] + .78
    for i in range(150): t = a.random() * .62; boule(None, (x0 + .75 * t + a.gauss(0, .05 + .06 * t), p[1] - .18 + a.gauss(0, .05 + .06 * t), z0 - 4.6 * t * t + a.gauss(0, .02)), (.011, .011, .011 + .035 * t), e, n=8)
    soleil((-.80, -.42, .50), (1, .84, .68), 3.0, .04); soleil((.5, -.7, .3), (.40, .42, 1), .7, .4); lampe((-5.5, -4.5, 76.5), 260, (1, .80, .62), .5, p, 2.0); lampe((-4.6, 2.6, 75), 170, (.35, .55, 1), .5, p, 1.0); lampe((.5, -1.5, 73.0), 60, (1, .82, .6), .5); camera((-4.6, -10.2, 77.0), (-1.15, .4, 72.5), 25, 9, p)

def chambre(moon, fleur=False):
    """une chambre d'hôpital, la fenêtre donne sur la lune"""
    mu, bo, dr, me = M((.16, .36, .44), .85), M((.78, .80, .80), .7), M((.88, .90, .95), .9), M((.70, .72, .76), .25, metal=.8); bloc(None, (0, 0, -.05), (7, 7, .1), M((.42, .46, .50), .22), arr=.01); bloc(None, (-3.0, 0, 2.6), (.1, 7, 5.4), mu, arr=.01); y = 2.0
    for c, s in (((-2.35, y, 2.6), (1.4, .16, 5.4)), ((2.55, y, 2.6), (1.9, .16, 5.4)), ((-.025, y, .42), (3.25, .16, .84)), ((-.025, y, 4.1), (3.25, .16, 2.4))): bloc(None, c, s, mu, arr=.005)
    for c, s in (((-.02, y - .02, .88), (3.4, .34, .08)), ((-.02, y, 2.88), (3.4, .2, .08)), ((-1.64, y, 1.88), (.08, .2, 2.0)), ((1.60, y, 1.88), (.08, .2, 2.0)), ((-.02, y, 1.88), (.05, .1, 2.0))): bloc(None, c, s, bo, arr=.01)
    bloc(None, (-.02, .25, .36), (2.35, 1.05, .12), me, arr=.03); bloc(None, (-.02, .25, .52), (2.3, 1.0, .22), dr, arr=.09); bloc(None, (-1.25, .25, .75), (.08, 1.05, 1.1), bo, arr=.03); [cyl(None, (x, z, .15), .05, .05, .3, me) for x in (-1.0, 1.0) for z in (-.2, .7)]
    bloc(None, (-.98, .25, .90), (.26, .78, .58), dr, (0, 20, 0), arr=.11); fil(None, [(-1.6, -.35, 0), (-1.6, -.35, 2.1), (-1.4, -.35, 2.15)], .02, me); bloc(None, (-1.4, -.35, 1.92), (.16, .07, .30), M((.55, .80, .95), .1, .25), arr=.05); return moon

def lune2():
    ciel(NUIT, .9); chambre(0); lune((1.15, 17, 4.15), 2.5, .5); soleil((.35, -.5, .6), (.75, .72, 1), .5, .3); cv = M((.12, .30, .62), .9)
    papi((-.62, .25, -.17), 90, bouche="sourire", sourcil=6, regard=(.6, 0), pose={"z": -.0, "bassin": (0, 0, 0), "buste": (-16, 0, 0), "jg": (-88, 0, 0), "jd": (-88, 0, 0), "tete": (2, 0, -38), "bg": (-118, 0, -16), "cg": (-10, 0, 0), "bd": (-34, 0, 10), "cd": (-46, 0, 10)}); bloc(None, (.42, .25, .72), (1.45, 1.10, .30), cv, arr=.13); bloc(None, (.45, -.29, .52), (1.35, .06, .5), cv, arr=.03); bloc(None, (-.24, .25, .86), (.16, 1.08, .06), M(BLANC, .9), arr=.03)
    mila((.52, 1.12, .0), -40, bouche="rire", sourcil=5, regard=(-1, .5), pose={"bg": (-62, 0, 14), "cg": (-34, 0, 0), "bd": (-62, 0, -14), "cd": (-34, 0, 0), "tete": (-10, 0, -20)})
    r = vide((1.75, .5, 0)); bloc(r, (0, 0, .34), (.5, .45, .68), M((.55, .34, .18), .7), arr=.03); cyl(r, (0, 0, .80), .05, .05, .22, M((.7, .5, .2), .3, metal=.8)); cyl(r, (0, 0, 1.0), .17, .10, .24, M((1, .60, .25), .6, 3.2)); arrosoir((1.45, -.75, .13), (0, 0, 150), .9)
    lampe((1.6, .1, 1.25), 26, (1, .58, .26), .12); lampe((-.3, -2.6, 2.9), 70, (1, .74, .52), .5, (-.2, .3, .8), 1.6); lampe((.7, 3.2, 2.6), 120, (.55, .62, 1), .5, (-.2, .4, .8), 2.0); [(boule(None, (x, 1.80, 2.74 - .16 * abs(math.sin(x * 2.6))), (.035, .035, .045), M((1, .62, .22), .4, 14.0), n=12), k % 3 or lampe((x, 1.6, 2.55), 7, (1, .60, .28), .1)) for k, x in enumerate(np.linspace(-1.55, 1.5, 19))]; camera((.50, -3.9, 1.45), (-.14, .6, 1.38), 22, 5, (-.3, .3, 1.2))

def lune3():
    ville.BRUME = (.13, .10, .42); ciel(NUIT, .8); cite(libre=lambda x, y: abs(x) < 30 and abs(y) < 30, haut=lambda d, a: a.uniform(8, 17)); c, R = V((0, 46, 36)), 13.5; lune(c, R, .34); a = random.Random(8); toit = 20.0
    bloc(None, (0, -4, toit - 10), (16, 12, 20), M((.20, .17, .30), .8), arr=.1); [bloc(None, (0, 1.9, toit + z), (16, .09, .09), M((.55, .56, .66), .3, metal=.8), arr=.02) for z in (.95, .55)]; [bloc(None, (x, 1.9, toit + .5), (.08, .08, 1.0), M((.55, .56, .66), .3, metal=.8), arr=.02) for x in np.arange(-7.5, 8, 1.5)]
    # la fleur de lumière
    s = c + V((0, -3, R - .4)); fil(None, [s, s + V((.5, 0, 2.5)), s + V((.1, 0, 5.2))], .22, M((.10, .75, .28), .5, 1.2)); f = vide(s + V((.1, -.2, 6.2)), (14, 0, 0)); boule(f, (0, -.35, 0), (1.05, .5, 1.05), M((1, .68, .10), .5, 3.4))
    for k in range(9): t = k * 2 * math.pi / 9; boule(f, (2.0 * math.cos(t), 0, 2.0 * math.sin(t)), (1.45, .22, .72), M((1, .20, .42), .5, 1.7), (0, -math.degrees(t), 0))
    for x in (-1, 1): boule(None, s + V((.3 + x * .75, -.1, 2.0 + .4 * x)), (.85, .12, .32), M((.10, .75, .28), .5, 1.0), (0, -28 * x, 0))
    lampe(s + V((0, -4, 6)), 5200, (1, .45, .50), 1.5); boite = modele(lambda: Gens((0, 0, 0), haut=(.9, .25, .1), bas=(.05, .06, .16), pose={"bd": (-150, 0, 0), "bg": (-20, 0, 0)})); boite2 = modele(lambda: Gens((0, 0, 0), haut=(.1, .45, .75), bas=(.12, .08, .05), cheveux=(.7, .45, .1), pose={"bg": (-150, 0, 0), "bd": (-20, 0, 0)})); lum = M((1, .72, .28), .4, 14.0)
    def monte(q, cap, k=1.5, sgn=-1): (boite if a.random() < .5 else boite2)(q, cap, k); boule(None, V(q) + V((sgn * .4, -.35, 2.15 * k)), (.17, .17, .22), lum, n=12)
    for i in range(64):  # ceux qui sont arrivés, debout sur le dessus
        t, u = a.uniform(-1.05, 1.05), a.uniform(-.55, .15); q = V((math.sin(t), u * math.cos(t), math.cos(t) * math.sqrt(1 - u * u))).normalized()
        if abs(q.x) < .12: continue
        monte(c + q * R * .99, a.uniform(-60, 60), 1.35)
    for x0, x1, z in ((-9, -9.8, 9), (-3.5, -4.2, 11), (3.2, 4.4, 10), (9.5, 10.2, 8)):  # les échelles posées contre la lune
        A, B = V((x0 * 1.25, 24, 12)), c + V((x1, -math.sqrt(max(1, R * R - x1 * x1 - (z - 6) ** 2)) - .3, z - 6)); echelle(A, B, 1.2, .09, .8)
        for k in np.arange(.12, .95, .15): q = A.lerp(B, k + a.uniform(-.03, .03)); monte(q + V((0, -.45, -.3)), 180, 1.35)
    papi((-.42, -.55, toit), 180, pose={"bg": (-4, -14, 0), "cg": (-8, 0, 0), "bd": (-16, 10, 0), "cd": (-22, 0, 0), "tete": (-16, 0, 0), "jg": (3, 0, 0), "jd": (-4, 0, 0)}); mila((.36, -.55, toit), 180, pose={"bd": (-6, 38, 0), "bg": (-150, -16, 0), "cg": (-10, 0, 0), "tete": (-16, 0, 0)})
    bloc(None, (-.42, -.42, toit + .02), (.01, .01, .01), lum); lampe((-3.2, 1.6, toit + 3.4), 260, (1, .62, .55), .5, (0, -.5, toit + 1), 1.4); lampe((3.0, 1.2, toit + 2.6), 150, (.45, .55, 1), .5, (0, -.5, toit + 1), 1.4); lampe((0, -5, toit + 4), 90, (.75, .70, 1), .5, (0, -.5, toit + 1), 2); soleil((-.3, -.75, .55), (.75, .75, 1), 1.0, .2); camera((.35, -6.5, toit + 1.25), (.05, 6, toit + 4.6), 20, 9, (0, -.5, toit + 1))

PLUIE = ((0, (.10, .14, .26)), (.15, (.07, .11, .24)), (.5, (.025, .045, .13)), (1, (.01, .02, .07)))
mere = lambda p, cap, **k: Gens(p, cap, taille=.92, haut=(.40, .16, .34), bas=(.10, .08, .14), robe=(.16, .12, .24), pieds=(.12, .06, .05), cheveux=(.62, .62, .66), coupe="chignon", yeux=(.12, .22, .32), **k)
def porte1():
    ville.BRUME = (.09, .13, .30); ciel(PLUIE, .9, False); cite(); porte((0, 0, 0), 14); a = random.Random(5); K = [(.55, .04, .06), (.05, .16, .55), (.80, .55, .08), (.75, .75, .80), (.06, .35, .25), (.10, .10, .13)]
    for i, (t, r) in enumerate(((-158, 7.6), (-108, 8.4), (-62, 9.6), (0, 8.2), (48, 7.8), (100, 8.2), (150, 7.6), (-14, 12.4), (75, 11.6), (128, 11.8), (-130, 12.0))): voiture((r * math.cos(rad(t)), r * math.sin(rad(t)), 0), t + 180, K[i % 6])
    for r, z, m, d in ((6.6, .7, M((1, .05, .04), .4, 3.0), 0), (8.9, .75, M((1, .80, .55), .4, 2.2), 40), (10.7, .7, M((1, .05, .04), .4, 2.6), 90), (12.9, .75, M((1, .80, .55), .4, 2.0), 150)):
        for k in range(3): fil(None, [(r * math.cos(rad(d + k * 120 + u)), r * math.sin(rad(d + k * 120 + u)), z) for u in range(0, 66, 3)], .022, m)
    for k in range(4): voiture((3.4 if k % 2 else -3.4, 32 + 13 * k, 0), 0 if k % 2 else 180, K[k])
    c, v = (4.6, -13.4, 10.6), (.1, .7, 1.1); pluie(c, v); soleil((-.4, -.3, .8), (.55, .68, 1), .9, .3); lampe((0, -1.2, 4.6), 420, (1, .60, .30), .5, (0, -1.0, 0), 1.6); lampe((-1.5, -3.5, 5), 300, (1, .72, .50), .5, (0, 0, 1.5), 1.2); camera(c, v, 30, 7, (0, 0, 1.5), 4)

def pelle(p, cap):
    r = vide(p, (0, 0, cap)); j, n, g = M((.95, .48, .03), .4, manteau=.4), M((.03, .03, .035), .7), M((.30, .30, .33), .35, metal=.7)
    for x in (-1.15, 1.15): bloc(r, (x, 0, .5), (.6, 4.2, 1.0), n, arr=.42); [cyl(r, (x * 1.18, y, .45), .30, .30, .22, g, (0, 90, 0)) for y in (-1.3, -.45, .45, 1.3)]
    bloc(r, (0, .5, 1.75), (2.5, 3.0, 1.2), j, arr=.18); bloc(r, (-.68, -.75, 2.45), (1.1, 1.5, 1.9), j, arr=.12); bloc(r, (-.68, -.85, 2.60), (1.14, 1.36, 1.15), M((.04, .08, .12), .05), arr=.06)
    P = [V((.45, -.7, 2.1)), V((.45, -2.6, 5.4)), V((.45, -5.0, 5.2)), V((.45, -5.7, 3.15))]
    for a, b, w in ((P[0], P[1], .46), (P[1], P[2], .42), (P[2], P[3], .32)): o = bloc(r, (a + b) / 2, (w * .8, w, (b - a).length + .3), j, arr=.08); o.rotation_euler = (b - a).to_track_quat("Z", "X").to_euler()
    fil(r, [P[0] + V((0, -.5, .1)), P[0].lerp(P[1], .62) + V((0, -.4, 0))], .09, g); q = vide(P[3], (24, 0, 0), r); bloc(q, (0, .18, -.42), (1.25, .10, .95), g, (-10, 0, 0), arr=.03); bloc(q, (0, -.22, -.86), (1.25, .85, .10), g, (12, 0, 0), arr=.03); [bloc(q, (x, -.18, -.42), (.07, .80, .90), g, arr=.03) for x in (-.6, .6)]; [bloc(q, (x, -.72, -.78), (.13, .36, .09), g, (14, 0, 0), arr=.02) for x in (-.5, -.17, .17, .5)]
    for x in (-.35, -1.0): bloc(r, (x, -1.45, 3.48), (.22, .10, .16), M((1, .90, .65), .3, 24.0))

def porte2():
    ville.BRUME = (.55, .28, .20); ciel(((0, (.95, .42, .22)), (.12, (.80, .32, .28)), (.35, (.28, .20, .42)), (1, (.06, .08, .26))), .95, False); cite(libre=lambda x, y: abs(x) < 50 and -30 < y < 60, haut=lambda d, a: a.uniform(16, 34), sol=False); bpy.ops.mesh.primitive_plane_add(size=2600); bpy.context.object.data.materials.append(ville.mat_sol("terre", (.13, .075, .05), .1, .2))
    porte((.75, .9, 0), 0, lum=False); a = random.Random(6); L = Lot()
    for i in range(420):
        x, y = a.uniform(-11, 12), a.uniform(1.6, 17); s = a.uniform(.12, .55) * (1 + max(0, y - 6) * .12); h = max(0, 1.7 * math.exp(-((y - 8) / 4) ** 2) * (.5 + .5 * math.sin(x * .9 + 1))) if y > 3 else 0
        L.boite((x, y, s * .3 + h * a.random()), (s, s * a.uniform(.5, 1.2), s * a.uniform(.4, .9)), a.randrange(4), rz=a.uniform(0, 3))
    for i in range(70): t = a.uniform(0, 6.28); r = a.uniform(2.0, 4.6); L.boite((.75 + r * math.cos(t), .4 + r * math.sin(t) * .9, .06), (a.uniform(.1, .3), a.uniform(.1, .25), a.uniform(.08, .18)), a.randrange(4), rz=a.uniform(0, 3))
    L.pose("gravats", [M((.40, .15, .10), .9), M((.48, .44, .42), .9), M((.30, .28, .30), .9), M((.55, .38, .26), .9)], .02)
    for x, h, w in ((-6.5, 3.4, 3.0), (6.4, 4.4, 2.4), (8.4, 2.6, 2.6)): bloc(None, (x, 7.5, h / 2), (w, .3, h), M((.42, .22, .20), .9), (0, 3, 0)); bloc(None, (x + .2, 7.33, h * .55), (.9, .06, 1.2), M((.05, .04, .08), .6))
    pelle((-5.6, 4.6, 0), 52); mere((.62, -.55, 0), -14, bouche="ferme", sourcil=14, regard=(-1, 1), pose={"bg": (-6, -76, 0), "cg": (0, -6, 0), "bd": (-6, 76, 0), "cd": (0, 6, 0), "tete": (-10, 0, -16)}).lunettes()
    g = Gens((-1.45, -.95, 0), 118, haut=(1, .34, .03), bas=(.08, .12, .26), pieds=(.25, .13, .05), cheveux=(.05, .03, .02), peau=(.42, .21, .12), bouche="triste", sourcil=18, pose={"bd": (-48, 0, 10), "cd": (-92, 0, 26), "bg": (-4, -6, 0), "tete": (8, 0, 0)}); boule(g.b["md"], (0, -.10, -.06), (.17, .20, .15), M((1, .75, .05), .35, manteau=.6)); [bloc(g.b["buste"], (0, 0, z), (.512, .322, .05), M((.95, .95, .85), .4, .5), arr=.02) for z in (.16, .36)]
    soleil((.62, .60, .34), (1, .55, .28), 4.2, .03); soleil((-.4, -.7, .6), (.62, .60, .95), 1.1, .4); lampe((2.8, -3.2, 2.6), 120, (1, .75, .58), .5, (.4, -.5, 1.1), 1.5); camera((-.15, -7.4, 1.35), (-.22, 1.2, 2.25), 22, 6, (.6, -.5, 1.2))

def porte3():
    ville.BRUME = (.09, .13, .30); ciel(PLUIE, .9, False); cite(); porte((0, 0, 0), 0); K = [(.55, .04, .06), (.05, .16, .55), (.80, .55, .08), (.75, .75, .80)]
    for i, (x, y, c) in enumerate(((-6.5, 6, 60), (-2.5, 11, 80), (3.2, 9, 100), (-9, 14, 45), (7, 14, 95), (-5, 22, 10), (4, 25, 5))): voiture((x, y, 0), c, K[i % 4])
    g = Gens((.02, -.80, .36), 172, haut=(.07, .10, .16), bas=(.05, .06, .12), pieds=(.22, .11, .05), cheveux=(.09, .045, .025), bouche="triste", sourcil=16, regard=(-.5, -1), pose={"bd": (-44, 0, -4), "cd": (-34, 0, 14), "bg": (6, -5, 0), "cg": (-10, 0, 0), "buste": (6, 0, 0), "tete": (14, 0, -46), "jg": (4, 0, 0), "jd": (-5, 0, 0)}); bloc(g.b["buste"], (0, -.02, .60), (.40, .36, .11), M((.05, .07, .12), .8), arr=.05)
    la = M((1, .70, .20), .18, .5, metal=.7); fil(None, [(.43, -.09, 1.36), (.43, -.20, 1.36)], .011, la); fil(None, [(.43, -.21 - .035 * math.sin(t), 1.36 + .035 * math.cos(t)) for t in np.linspace(0, 6.28, 16, endpoint=False)], .008, la, True)
    s = vide((-1.25, -1.0, 0), (0, 0, 24)); bloc(s, (0, 0, .26), (.70, .36, .46), M((.20, .10, .05), .7), arr=.09); fil(s, [(-.16, 0, .48), (-.12, 0, .60), (.12, 0, .60), (.16, 0, .48)], .02, M((.10, .05, .03), .6))
    c, v = (3.0, -3.7, 1.75), (.02, -.30, 1.50); pluie(c, v, 1700); soleil((-.5, .6, .6), (.45, .60, 1), 1.6, .2); lampe((-1.9, 1.2, 3.0), 160, (.40, .58, 1), .5, (0, -.8, 1.5), 1.2); lampe((2.0, -2.6, 2.6), 42, (1, .66, .42), .5, (0, -.6, 1.6), 1.0); camera(c, v, 24, 2.4, (.2, -.6, 1.6))

SOIR = ((0, (.62, .22, .30)), (.10, (.50, .17, .38)), (.30, (.12, .09, .34)), (1, (.02, .03, .14)))
def coin1():
    ville.BRUME = (.30, .11, .33); ciel(SOIR, .85); cite(); canard((0, 0, 0), 14, .46); S = [modele(lambda i=i: soldat(i=i)) for i in range(3)]; a = random.Random(3); T = modele(char)
    for k, (r, n) in enumerate(((3.9, 17), (5.0, 21), (6.2, 25), (7.5, 30))):
        for i in range(n):
            t = 2 * math.pi * (i + .5 * (k % 2)) / n - math.pi / 2; d = abs((math.degrees(t) + 90 + 180) % 360 - 180)
            if d > 34 and all(abs(math.degrees(t) - g) > (0 if r < 6 else 16) for g in (62, 118)): S[a.randrange(3)]((r * math.cos(t) + a.gauss(0, .07), r * math.sin(t) + a.gauss(0, .07), 0), math.degrees(t) - 90 + a.gauss(0, 5))
    for t in (12, 90, 168): T((13.5 * math.cos(rad(t)), 13.5 * math.sin(rad(t)), 0), t - 90, 1.45)
    for t in (62, 118): T((9.4 * math.cos(rad(t)), 9.4 * math.sin(rad(t)), 0), t - 90, 1.45)
    for t in (30, 62, 91, 119, 150): T((19 * math.cos(rad(t)), 19 * math.sin(rad(t)), 0), t - 90, 1.45)
    helico((-5.2, 15, 13.5), 18, (0, 0, 0)); helico((4.8, 19, 17.5), -16, (0, 0, 0)); helico((-1.0, 36, 23), 4, (0, 6, 0)); bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1.45, fill_type="NGON", location=(0, 0, .015)); bpy.context.object.data.materials.append(verre((.80, .86, 1), .93, .9))
    soleil((-.5, -.55, .6), (.72, .66, 1), 1.1, .2); lampe((1.2, -2.2, 1.6), 26, (1, .85, .65), .5, (0, 0, .15), .6); lampe((0, -1, 6), 500, (1, .72, .62), .5, (0, 4.5, 1), 4); camera((.45, -4.7, 2.45), (0, 3.0, 2.60), 18, 9, (0, 0, .2))

def coin2():
    ville.BRUME = (.30, .11, .33); ciel(SOIR, .85); cite(); canard((.46, -.22, 0), -72, .36)
    g = Gens((-.75, .35, 0), 58, taille=1.0, haut=(.12, .19, .08), bas=(.09, .13, .06), pieds=(.03, .03, .03), cheveux=(.45, .45, .47), coupe="papi", yeux=(.10, .07, .04), bouche="o", sourcil=20, regard=(0, -1), pose={"z": -.38, "bassin": (0, 0, 0), "buste": (34, 0, 0), "tete": (-8, 0, -6), "jg": (-96, 0, 0), "gg": (96, 0, 0), "jd": (4, 0, 0), "gd": (88, 0, 0), "pd": (-50, 0, 0), "bd": (-86, 0, 8), "cd": (-30, 0, 0), "bg": (-28, 0, 0), "cg": (-70, 0, 0)}); t = g.b["tete"]
    v, o = M((.10, .16, .07), .5), M((1, .66, .12), .2, metal=.8); cyl(t, (0, .02, .50), .27, .33, .16, v); cyl(t, (0, .02, .43), .262, .262, .06, M((.35, .03, .03), .5)); bloc(t, (0, -.27, .415), (.36, .18, .03), M(NOIR, .15), (12, 0, 0), arr=.015); boule(t, (0, -.275, .50), (.05, .025, .055), o)
    for i in range(6): bloc(g.b["buste"], (-.17 + .075 * (i % 3), -.165, .46 - .08 * (i // 3)), (.055, .02, .055), M(((.9, .1, .1), (.1, .3, .9), (1, .7, .1))[i % 3], .3), arr=.01)
    for x in (-.31, .31): bloc(g.b["buste"], (x * .75, 0, .605), (.20, .22, .03), o, arr=.01)
    for q in ((.20, -.235, .33), (-.20, -.235, .30), (.235, -.19, .18), (-.225, -.20, .13), (.08, -.24, .405)): boule(t, q, (.017, .012, .028), M((.55, .82, 1), .05, .5), n=14)
    q = vide((0, -.14, -.10), (0, 0, 0), g.b["md"]); m = M((.95, .95, .95), .4); cyl(q, (0, 0, -.18), .17, .05, .36, m); cyl(q, (0, 0, -.37), .175, .175, .03, M((.85, .08, .06), .4)); cyl(q, (0, 0, .03), .05, .06, .08, M(NOIR, .4))
    a = random.Random(9); S = [modele(lambda i=i: soldat(i=i)) for i in range(3)]; T = modele(char)
    for k, (y, n) in enumerate(((3.1, 7), (4.3, 9), (5.6, 11))):
        for i in range(n): S[a.randrange(3)](((i - (n - 1) / 2) * 1.02 + a.gauss(0, .06), y + a.gauss(0, .08), 0), a.gauss(0, 8))
    for x in (-7, -1.8, 3.4, 8.6): T((x, 11, 0), 0)
    helico((3.0, 20, 11.5), -10, (.3, 0, 0)); soleil((-.5, .5, .5), (1, .50, .50), 2.0, .1); lampe((1.9, -2.4, 2.3), 105, (1, .82, .66), .5, (-.2, .1, .7), 1.2); lampe((-2.4, -1.6, 1.8), 50, (.45, .55, 1), .5, (-.3, .2, .8), 1.0); camera((.62, -3.0, .72), (-.10, .35, .98), 24, 3.2, (0, .05, .8))

def coin3():
    ville.BRUME = (.34, .13, .32); ciel(((0, (.95, .34, .24)), (.10, (.78, .24, .34)), (.30, (.24, .13, .40)), (1, (.03, .04, .18))), .95); cite(libre=lambda x, y: abs(x) < 40 and 60 < y < 130, haut=lambda d, a: a.uniform(11, 24)); canard((4, 92, -9), 4, 82, fache=1); canard((.10, -.6, 0), 200, .36)
    F = {"bd": (-165, -14, 0), "bg": (-165, 14, 0), "cd": (-10, 0, 0), "cg": (-10, 0, 0), "buste": (14, 0, 0), "jg": (-58, 0, 0), "gg": (46, 0, 0), "jd": (34, 0, 0), "gd": (62, 0, 0), "tete": (-14, 0, 0)}; P = []
    for i in range(3):
        def f(i=i): g = Gens((0, 0, 0), haut=(.13, .20, .09), bas=(.10, .15, .07), pieds=(.03, .03, .03), coupe="chauve", bouche="o", sourcil=20, peau=((.80, .43, .27), (.36, .17, .09), (.62, .33, .20))[i], yeux=(.08, .05, .03), pose=F if i < 2 else {**F, "jg": F["jd"], "gg": F["gd"], "jd": F["jg"], "gd": F["gg"]}); g.casque()
        P.append(modele(f))
    a = random.Random(12); pris = []
    for x, y in ((-1.35, 1.3), (1.5, 1.6), (-.55, 3.0), (.75, 3.6), (-2.3, 3.6), (2.6, 3.8)): pris.append((x, y))
    while len(pris) < 74:
        y = 4.5 + a.random() * 30; x = a.uniform(-1, 1) * min(10.5, 1.5 + y * .42)
        if all(math.hypot(x - u, y - w) > .95 for u, w in pris): pris.append((x, y))
    for x, y in pris: P[a.randrange(3)]((x, y, a.uniform(0, .10)), a.gauss(0, 16) - x * 3)
    T = modele(char); T((-7.6, 17, 0), 30); T((7.4, 21, 0), -24); T((-5.8, 31, .4), 12, r=(0, 22)); [bloc(None, (a.uniform(-11, 11), a.uniform(20, 45), .2), (a.uniform(.3, 1.2), a.uniform(.3, 1.2), a.uniform(.2, .6)), M((.32, .28, .38), .9), (0, 0, a.uniform(0, 90))) for _ in range(40)]
    soleil((.45, .75, .42), (1, .52, .34), 3.2, .05); soleil((-.45, -.75, .45), (.80, .62, .85), 1.7, .3); lampe((1.6, -3.0, 2.2), 46, (1, .84, .66), .5, (0, 0, .5), 1.0); lampe((0, -1, 7), 700, (1, .70, .55), .5, (0, 5, 1), 4); camera((.55, -3.9, .85), (.15, 8, 4.7), 18, 11, (0, 1.2, .8), -3)

if __name__ == "__main__":
    dos, larg, ech = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(dos, exist_ok=True)
    for n, nom in enumerate(sys.argv[4:]):
        t = time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); s = reglages(larg, ech); s.render.use_motion_blur = False; s.cycles.max_bounces = 4; globals()[nom](); u = time.time(); s.render.filepath = os.path.join(dos, nom + ".jpg"); bpy.ops.render.render(write_still=True); print("%s : scène %.0f s, image %.0f s" % (nom, u - t, time.time() - u), flush=True)

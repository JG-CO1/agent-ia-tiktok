"""Le plateau du Short « Coin. » : acteurs qui jouent, foule, caméra. Les plans et la commande sont dans coin_film.py."""
import json, math, os, random, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, numpy as np
from mathutils import Matrix, Quaternion, Vector as V
import idees, ville
from essai import reglages
from idees import M, NOIR, MATS, Gens, bloc, boule, canard, char, ciel, cite, cyl, faisceau, fil, helico, lampe, rad, soldat, soleil, verre, vide

IPS, FIN = 24, 49.375
J = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../histoires/voix/coin/minutage.json")))
QUI = {l["ligne"]: (l["a"], l["b"]) for l in J["lignes"]}
liss = lambda x: (lambda u: u * u * (3 - 2 * u))(min(1.0, max(0.0, x)))
rampe = lambda t, a, b: liss((t - a) / (b - a))
def ressort(t, a, f=3.2, k=6.0): u = t - a; return 0.0 if u < 0 else 1 - math.exp(-k * u) * math.cos(2 * math.pi * f * u)  # arrive en dépassant un peu
def bruit(t, n, f=1.0): return math.sin(t * f * 2.1 + n * 1.7) * .5 + math.sin(t * f * 3.7 + n * 4.1) * .3 + math.sin(t * f * 7.9 + n * 2.3) * .2
def bouche(t, lignes):
    """ouverture et arrondi, seulement pendant les répliques du personnage"""
    if not any(QUI[l][0] - .05 <= t <= QUI[l][1] + .05 for l in lignes): return 0.0, 0.0
    i = min(int(t * 60), len(J["bouche"]["o"]) - 1); return int(J["bouche"]["o"][i]) / 9, int(J["bouche"]["r"][i])

# ---------- objets ----------
def fusion(f, pos=None):
    """fabrique un personnage puis en fait un seul maillage, à recopier mille fois"""
    av = set(bpy.data.objects); f(); L = [o for o in bpy.data.objects if o not in av]; bpy.context.view_layer.update(); dg = bpy.context.evaluated_depsgraph_get(); v, F, mi, mats, lis = [], [], [], [], []
    for o in L:
        if o.type not in ("MESH", "CURVE"): continue
        e = o.evaluated_get(dg); me = e.to_mesh(); n = len(v); v += [tuple(o.matrix_world @ p.co) for p in me.vertices]; m = o.data.materials[0]
        if m not in mats: mats.append(m)
        for p in me.polygons: F.append([n + i for i in p.vertices]); mi.append(mats.index(m)); lis.append(p.use_smooth)
        e.to_mesh_clear()
    for o in L: bpy.data.objects.remove(o)
    me = bpy.data.meshes.new("fusion"); me.from_pydata(v, [], F); [me.materials.append(m) for m in mats]; me.polygons.foreach_set("material_index", mi); me.polygons.foreach_set("use_smooth", lis); me.set_sharp_from_angle(angle=rad(50)); return me

def pose_objet(me, p, cap=0): o = bpy.data.objects.new("c", me); o.location = p; o.rotation_euler[2] = rad(cap); bpy.context.collection.objects.link(o); return o

class Acteur(Gens):
    """un personnage qui joue : pose par articulation, bouche calée, yeux qui clignent"""
    def __init__(s, *a, voix=(), moustache=0, **k):
        super().__init__(*a, bouche=None, **k); t = s.b["tete"]; s.voix = voix; s.dy = moustache
        s.bou = boule(t, (0, -.221, .085 - moustache), (1, 1, 1), M((.16, .02, .03), .5)); s.lan = boule(t, (0, -.2225, .070 - moustache), (1, 1, 1), M((.80, .16, .16), .5)); s.y0 = {x: [(o.scale.copy(), o.location.copy()) for o in L] for x, L in s.oeil.items()}; s.s0 = {x: (o.location.copy(), o.rotation_euler.copy()) for x, o in s.sourcil.items()}; s.repos = {k: tuple(math.degrees(x) for x in o.rotation_euler) for k, o in s.b.items()}
        s.rr = s.r.location.copy(), s.r.rotation_euler.copy()
    def joue(s, t, pose, regard=(0, 0), froncer=0.0, sourcils=0.0, ouvert=None, sourire=0.0, ferme=0.0, z=0.0, graine=0):
        for k, o in s.b.items():
            q = pose.get(k, (0, 0, 0)); o.rotation_euler = [rad(x) for x in q]
        s.b["bassin"].location.z = .80 + pose.get("z", 0); s.b["buste"].scale = (1, 1, 1 + .010 * math.sin(t * 5.2 + graine))
        a, r = bouche(t, s.voix); a = max(a, ouvert or 0)
        s.bou.scale = ((.050 + .022 * sourire + .012 * a) * (1 - .42 * r * a), .012, .0065 + .056 * a * (1 + .15 * r)); s.bou.location.z = .085 - s.dy - .016 * a; s.lan.scale = (.030 * min(1, a * 1.6) + 1e-4, .0115, .016 * a + 1e-4); s.lan.location.z = .085 - s.dy - .016 * a - .036 * a
        cy = (t + graine * 1.37) % 3.1; k = 1 - .92 * max(ferme, math.exp(-((cy - .1) / .045) ** 2))
        for x, L in s.oeil.items():
            for i, o in enumerate(L):
                e, l = s.y0[x][i]; o.scale.z = e.z * k; o.location.x = l.x + (0 if i == 0 else .017 * regard[0]); o.location.z = .235 + (l.z - .235 + (0 if i == 0 else .020 * regard[1])) * k
            l, q = s.s0[x]; b = s.sourcil[x]; b.location.z = l.z + .030 * sourcils - .012 * abs(froncer) / 20; b.rotation_euler[1] = rad(-froncer * x)  # froncer > 0 : fâché, < 0 : inquiet

def mel(*cles):
    """clés (temps, pose) : passe de l'une à l'autre en douceur"""
    def f(t):
        if t <= cles[0][0]: return cles[0][1]
        for (a, p), (b, q) in zip(cles, cles[1:]):
            if t < b: u = liss((t - a) / (b - a)); return {k: (p.get(k, 0) + (q.get(k, 0) - p.get(k, 0)) * u) if k == "z" else tuple(x + (y - x) * u for x, y in zip(p.get(k, (0, 0, 0)), q.get(k, (0, 0, 0)))) for k in {**p, **q}}
        return cles[-1][1]
    return f
def plus(p, **k): return {**p, **{n: tuple(a + b for a, b in zip(p.get(n, (0, 0, 0)), v)) for n, v in k.items()}}

def casquette(g):
    t = g.b["tete"]; q = vide((0, 0, 0), (0, 0, 0), t); v, o = M((.10, .16, .07), .5), M((1, .66, .12), .2, metal=.8); cyl(q, (0, .02, .50), .27, .33, .16, v); cyl(q, (0, .02, .43), .262, .262, .06, M((.35, .03, .03), .5)); bloc(q, (0, -.27, .415), (.36, .18, .03), M(NOIR, .15), (12, 0, 0), arr=.015); boule(q, (0, -.275, .50), (.05, .025, .055), o); return q

def general(p, cap):
    g = Acteur(p, cap, haut=(.12, .19, .08), bas=(.09, .13, .06), pieds=(.03, .03, .03), cheveux=(.45, .45, .47), coupe="papi", yeux=(.10, .07, .04), sourcil=0, voix=("g1", "g2", "g3", "g4", "g5"), moustache=.022); o = M((1, .66, .12), .2, metal=.8); g.casq = casquette(g)
    for i in range(6): bloc(g.b["buste"], (-.17 + .075 * (i % 3), -.165, .46 - .08 * (i // 3)), (.055, .02, .055), M(((.9, .1, .1), (.1, .3, .9), (1, .7, .1))[i % 3], .3), arr=.01)
    for x in (-.31, .31): bloc(g.b["buste"], (x * .75, 0, .605), (.20, .22, .03), o, arr=.01)
    g.goutte = [(boule(g.b["tete"], q, (.017, .012, .028), M((.55, .82, 1), .05, .5), n=14), q) for q in ((.20, -.235, .33), (-.20, -.235, .30), (.235, -.19, .22), (-.225, -.20, .16), (.03, -.238, .395))]
    q = g.mega = vide((0, -.14, -.10), (0, 0, 0), g.b["md"]); m = M((.95, .95, .95), .4); cyl(q, (0, 0, -.18), .17, .05, .36, m); cyl(q, (0, 0, -.352), .182, .175, .03, M((.85, .08, .06), .4)); cyl(q, (0, 0, -.366), .150, .150, .012, M((.03, .01, .01), .8)); cyl(q, (0, 0, .03), .05, .06, .08, M(NOIR, .4)); return g

def bidasse(p, cap):
    s = Acteur(p, cap, taille=.94, haut=(.13, .20, .09), bas=(.10, .15, .07), pieds=(.03, .03, .03), coupe="chauve", yeux=(.10, .22, .30), sourcil=0, voix=("s1", "s2", "s3", "s4"), peau=(.86, .52, .36)); s.casque((.13, .21, .09)); boule(s.b["tete"], (0, -.236, .155), (.030, .012, .024), M((.95, .28, .22), .5)); return s

# ---------- le plateau ----------
SOIR = idees.SOIR
class Plateau: pass
P = Plateau()
def plateau():
    ville.BRUME = (.30, .11, .33); ciel(SOIR, .85); av = set(bpy.data.objects); cite(); P.haute = [o for o in bpy.data.objects if o not in av and o.name.startswith(("cite", "details"))]; a = random.Random(3); P.soldats = []; P.chars = []
    S = [fusion(lambda i=i: soldat(i=i)) for i in range(3)]; T = fusion(char); P.mesh = S
    def homme(x, y, cap, prox): o = pose_objet(S[a.randrange(3)], (x, y, 0), cap); P.soldats.append((o, x, y, cap, a.random(), prox))
    for k, (r, n) in enumerate(((3.9, 17), (5.0, 21), (6.2, 25), (7.5, 30))):
        for i in range(n):
            t = 2 * math.pi * (i + .5 * (k % 2)) / n - math.pi / 2; d = abs((math.degrees(t) + 90 + 180) % 360 - 180)
            if d > 34 and all(abs(math.degrees(t) - g) > (0 if r < 6 else 16) for g in (62, 118)): homme(r * math.cos(t) + a.gauss(0, .07), r * math.sin(t) + a.gauss(0, .07), math.degrees(t) - 90 + a.gauss(0, 5), r)
    for s in (-1, 1):  # les bataillons rangés dans les quatre avenues
        for i in range(5):
            for j in range(26):
                homme(s * (3.6 + i * 1.05) + a.gauss(0, .05), -17 - j * 1.35, 180, 99)
                homme(s * (3.4 + i * 1.15) + a.gauss(0, .05), 25 + j * 1.5, 0, 99)
                homme(s * (17 + j * 1.35), (i - 2) * 1.3 + a.gauss(0, .05), 90 * s, 99)
    for t in (12, 90, 168): P.chars.append(pose_objet(T, (13.5 * math.cos(rad(t)), 13.5 * math.sin(rad(t)), 0), t - 90))
    for t in (62, 118): P.chars.append(pose_objet(T, (9.4 * math.cos(rad(t)), 9.4 * math.sin(rad(t)), 0), t - 90))
    for t in (30, 62, 91, 119, 150): P.chars.append(pose_objet(T, (19 * math.cos(rad(t)), 19 * math.sin(rad(t)), 0), t - 90))
    for o in P.chars: o.scale = (1.45,) * 3
    for s in (-1, 1):
        for j in range(8): o = pose_objet(T, (s * 10.6, -19 - j * 8.4, 0), 180); o.scale = (1.3,) * 3; P.chars.append(o)
        for j in range(7): o = pose_objet(T, (s * 10.6, 28 + j * 8.4, 0), 0); o.scale = (1.3,) * 3; P.chars.append(o)
    P.helicos = []
    for p, cap, vers in (((-5.2, 15, 13.5), 18, (0, 0, 0)), ((4.8, 19, 17.5), -16, (0, 0, 0)), ((-1.0, 36, 23), 4, (0, 6, 0))):
        av = set(bpy.data.objects); helico(p, cap, vers); L = [o for o in bpy.data.objects if o not in av]; pal = [o for o in L if o.parent and o.type == "MESH" and abs(o.scale.x - 1) < 1e-6 and o.dimensions.x > 8 and o.dimensions.z < .1 and o.dimensions.y < 9]; P.helicos.append(([o for o in L if o.parent is None and o.type == "EMPTY"][0], p, [(o, o.rotation_euler[2]) for o in pal]))
    bpy.ops.mesh.primitive_circle_add(vertices=64, radius=1.45, fill_type="NGON", location=(0, 0, .015)); P.rond = bpy.context.object; P.rond.data.materials.append(verre((.80, .86, 1), .93, .9))
    P.canard = canard((0, 0, 0), 14, .46); P.pivot = P.canard
    av = set(bpy.data.objects); soleil((-.5, -.55, .6), (.72, .66, 1), 1.1, .2); P.soleil = [o for o in bpy.data.objects if o not in av][0]; bpy.ops.mesh.primitive_plane_add(size=400); P.ombre = bpy.context.object; P.ombre.visible_camera = P.ombre.visible_glossy = P.ombre.visible_diffuse = False
    P.papiers = [bloc(None, (0, 0, 0), (.16, .22, .004), M((.92, .92, .95), .8), arr=.001) for _ in range(14)]
    P.l1 = lampe((1.2, -2.2, 1.6), 26, (1, .85, .65), .5, (0, 0, .15), .6); P.l2 = lampe((0, -1, 6), 500, (1, .72, .62), .5, (0, 4.5, 1), 4); P.l3 = lampe((0, 0, 3), 60, (1, .82, .66), .5, (0, 0, 1), 1.2); P.l4 = lampe((0, 0, 3), 40, (.45, .55, 1), .5, (0, 0, 1), 1.0)
    av = set(bpy.data.objects); cite(libre=lambda x, y: abs(x) < 40 and 60 < y < 130, haut=lambda d, a: a.uniform(11, 24), sol=False); P.basse = [o for o in bpy.data.objects if o not in av]
    P.mere = canard((4, 92, -9), 4, 82, fache=1); c = P.mere.children; P.bec_h, P.bec_b = c[3], c[4]; P.gorge = boule(P.mere, (0, -.42, .672), (.10, .10, .030), M((.25, .01, .02), .6)); P.fuite = []
    F = lambda u: {"bd": (-165 + 14 * math.sin(u), -14, 0), "bg": (-165 - 14 * math.sin(u), 14, 0), "cd": (-10, 0, 0), "cg": (-10, 0, 0), "buste": (14, 0, 0), "jg": (-12 - 48 * math.sin(u), 0, 0), "gg": (50 - 24 * math.sin(u + .9), 0, 0), "jd": (-12 + 48 * math.sin(u), 0, 0), "gd": (50 + 24 * math.sin(u + .9), 0, 0), "tete": (-14, 0, 0)}
    def fuyard(i, u): g = Gens((0, 0, 0), haut=(.13, .20, .09), bas=(.10, .15, .07), pieds=(.03, .03, .03), coupe="chauve", bouche="o", sourcil=18, peau=((.80, .43, .27), (.36, .17, .09))[i], yeux=(.08, .05, .03), pose=F(u)); g.casque()
    P.course = [[fusion(lambda: fuyard(i, k * math.pi / 4)) for k in range(8)] for i in (0, 1)]; pris = []
    while len(pris) < 80:
        y = 1.6 + a.random() * 34; x = a.uniform(-1, 1) * min(10.5, 2.2 + y * .40)
        if abs(x) > 1.0 + .02 * y and all(math.hypot(x - u, y - w) > 1.0 for u, w in pris): pris.append((x, y))
    P.fuite = [(pose_objet(P.course[0][0], (x, y, 0), 0), x, y, a.randrange(2), a.random(), a.uniform(3.9, 5.2)) for x, y in pris]; nord(a)
    P.g = general((0, 0, 0), 0); P.s = bidasse((0, 0, 0), 0)

def eclaire(o, p, vers, e): o.location = p; o.rotation_euler = (V(p) - V(vers)).to_track_quat("Z", "Y").to_euler(); o.data.energy = e
def place(g, p, cap): g.r.location = p; g.r.rotation_euler = (0, 0, rad(cap))
def visible(L, v):
    for o in L:
        o.hide_render = not v
        for c in o.children_recursive: c.hide_render = not v

def cam_cles(cles, t):
    """clés (temps, position, cible, focale, roulis) en courbe douce, sans arrêt aux clés"""
    T = [k[0] for k in cles]; A = np.array([[*k[1], *k[2], k[3], k[4] if len(k) > 4 else 0] for k in cles], float)
    if len(T) == 1: return A[0]
    D = np.zeros_like(A); D[0] = (A[1] - A[0]) / (T[1] - T[0]); D[-1] = (A[-1] - A[-2]) / (T[-1] - T[-2]) * .6
    for i in range(1, len(T) - 1): D[i] = (A[i + 1] - A[i - 1]) / (T[i + 1] - T[i - 1])
    i = min(max(int(np.searchsorted(T, t, "right")) - 1, 0), len(T) - 2); h = T[i + 1] - T[i]; u = min(max((t - T[i]) / h, 0), 1); return (2 * u**3 - 3 * u**2 + 1) * A[i] + (u**3 - 2 * u**2 + u) * h * D[i] + (3 * u**2 - 2 * u**3) * A[i + 1] + (u**3 - u**2) * h * D[i + 1]

def cadre(t, cles, diaph=7.0, net=None, secousse=0.0):
    c = P.cam; d = c.data
    for k, dt in ((-1, -1 / IPS), (0, 0), (1, 1 / IPS)):  # trois clés : le flou de vitesse suit la caméra
        v = cam_cles(cles, t + dt); s = V((bruit(t + dt, 1, 9), bruit(t + dt, 2, 9), bruit(t + dt, 3, 9))) * secousse; p, q = V(v[:3]) + s, V(v[3:6]) + s * .4; rq = (q - p).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), rad(v[7]))
        if k > -1 and rq.dot(P.rq) < 0: rq.negate()
        P.rq = rq; c.location = p; c.rotation_quaternion = rq; d.lens = v[6]; d.dof.focus_distance = (V(net or tuple(q)) - p).length; c.keyframe_insert("location", frame=1 + k); c.keyframe_insert("rotation_quaternion", frame=1 + k); d.keyframe_insert("lens", frame=1 + k); d.dof.keyframe_insert("focus_distance", frame=1 + k)
    d.dof.aperture_fstop = diaph

# ---------- la foule ----------
def foule(t, mode="garde"):
    for o, x, y, cap, h, r in P.soldats:
        if r == 99 and mode != "tremble": continue  # les bataillons du fond restent au garde-à-vous
        c = rad(cap); av = V((math.sin(c), -math.cos(c), 0)); X = Quaternion((math.cos(c), math.sin(c), 0), 0); z = 0.0; k = 0.0; lat = 0.0
        if mode == "garde": k = 1.3 * bruit(t, h * 40, .8); lat = 1.2 * bruit(t, h * 70, .7)
        if mode == "couche":
            t0 = 14.36 + math.hypot(x - P.origine[0], y - P.origine[1]) * .055 + h * .10; u = t - t0; e = 0 if u < 0 else min(1, (u / .34) ** 2); reb = 0 if u < .34 else math.exp(-(u - .34) * 7) * abs(math.sin((u - .34) * 15)) * 9; k = -6 * rampe(t, t0 - .16, t0) * (u < 0) + 90 * e - reb; z = .60 * e
        if mode == "penche": k = 1.0 * bruit(t, h * 40, .8); lat = P.pente * (.55 + .25 * h)
        if mode == "tremble": z = abs(bruit(t, h * 50, 7)) * .10 * P.force; k = 3 * bruit(t, h * 30, 6) * P.force; lat = 3 * bruit(t, h * 90, 6) * P.force
        q = Quaternion((0, 0, 1), c) @ Quaternion((1, 0, 0), rad(k)) @ Quaternion((0, 1, 0), rad(lat)); o.rotation_mode = "QUATERNION"; o.rotation_quaternion = q; o.location = (x, y, z)

def decor(t, secousse=0.0):
    for n, (r, p, L) in enumerate(P.helicos):
        r.location = V(p) + V((.25 * bruit(t, n), .2 * bruit(t, n + 5), .18 * bruit(t, n + 9)))
        for o, z in L: o.rotation_euler[2] = z + t * 23 + n
    for o in P.chars: o.location.z = .03 * abs(bruit(t, o.location.x, 9)) * secousse

def bec(t, p=(0, 0), cap=14, tilt=0.0, z=0.0, s=.46, roul=0.0):
    """le canard : penché autour du bord de son ventre"""
    o = P.canard; o.scale = (s,) * 3; a = rad(tilt); c, d = math.cos(a), math.sin(a); o.rotation_mode = "QUATERNION"; q = Quaternion((0, 0, 1), rad(cap)); sol = max(math.hypot(.40 * d, .31 * c) - .30 * c, .27 - .74 * c, -.01)  # .076 : le ventre rond s'enfonce un peu, sinon il a l'air de flotter ;  # le ventre roule, puis la tête touche le sol
    o.rotation_quaternion = q @ Quaternion((0, 1, 0), a) @ Quaternion((1, 0, 0), rad(roul)); o.location = V((*p, z + s * (sol - .076))) + q @ V((s * .30 * (a - d), 0, 0))

def nord(a):
    """le terrain vide de la tour Nord : une patte de canard géante, des ruines, un panneau"""
    av = set(bpy.data.objects); y0 = -322.0; Z = lambda x, y, z=0: (x, y0 + y, z); gr = M((.34, .30, .40), .9); no = M((.012, .010, .025), .25); pts = [(0, -5.6), (-1.6, -4.6), (-2.3, -1.0), (-6.6, 4.6), (-5.6, 5.8), (-2.6, 4.7), (-.9, 7.6), (.9, 7.6), (2.6, 4.7), (5.6, 5.8), (6.6, 4.6), (2.3, -1.0), (1.6, -4.6)]
    me = bpy.data.meshes.new("patte"); me.from_pydata([Z(x, y, .03) for x, y in pts], [], [list(range(len(pts)))]); me.materials.append(no); o = bpy.data.objects.new("patte", me); bpy.context.collection.objects.link(o)
    for (x, y), (u, w) in zip(pts, pts[1:] + pts[:1]):
        n = max(2, int(math.hypot(u - x, w - y) / .42))
        for k in range(n): q = (x + (u - x) * k / n, y + (w - y) * k / n); s = a.uniform(.25, .62); bloc(None, Z(q[0] * 1.05 + a.gauss(0, .12), q[1] * 1.05 + a.gauss(0, .12), s * .3), (s, s * a.uniform(.6, 1), s * .8), gr, (a.uniform(-25, 25), a.uniform(-25, 25), a.uniform(0, 90)))
    for x, y, h in ((-9.5, 3, 5.2), (-8.6, 7, 3.2), (9.2, 4, 4.4), (8.2, 8.5, 6.4), (-5.6, 11, 2.6), (5.4, 11.5, 2.0)): bloc(None, Z(x, y, h / 2), (2.0, .6, h), M(ville.MURS[int(h * 10) % 6], .8), (0, a.uniform(-6, 6), a.uniform(-25, 25))); [bloc(None, Z(x + a.uniform(-1, 1), y - .8 - a.random(), .2), (.6, .5, .4), gr, (a.uniform(0, 40), 0, a.uniform(0, 90))) for _ in range(5)]
    for x in (-1.25, 1.25): cyl(None, Z(x - 2.2, -7.4, .95), .06, .06, 1.9, M((.55, .56, .62), .3, metal=.8))
    bloc(None, Z(-2.2, -7.46, 2.05), (3.7, .10, 1.05), M((.03, .16, .52), .4), (0, -5, 0), arr=.05); bloc(None, Z(-2.2, -7.50, 2.05), (3.55, .06, .92), M((.95, .95, .97), .5), (0, -5, 0), arr=.04); bloc(None, Z(-2.2, -7.53, 2.05), (3.42, .05, .80), M((.03, .16, .52), .4), (0, -5, 0), arr=.03)
    bpy.ops.object.text_add(location=Z(-2.2, -7.57, 2.05), rotation=(rad(90), rad(5), 0)); o = bpy.context.object; o.data.body = "TOUR NORD"; o.data.align_x = "CENTER"; o.data.align_y = "CENTER"; o.data.size = .56; o.data.extrude = .01; o.data.font = bpy.data.fonts.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../video/public/fonts/InterDisplay-Black.otf")); o.data.materials.append(M((1, 1, 1), .4, .8))
    l = lampe(Z(2, -10, 7), 1500, (1, .80, .62), .5, Z(0, 0, 0), 4); lampe(Z(-9, 10, 6), 900, (.5, .45, 1), .5, Z(0, 2, 0), 3); P.nord = [o for o in bpy.data.objects if o not in av]; P.y0 = y0

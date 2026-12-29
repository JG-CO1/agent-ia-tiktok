"""La ville de nuit de l'essai Blender (Cycles) : immeubles, toits, avenue mouillée, lune géante, brume. Unités : mètres, l'avenue suit +Y."""
import math, random
import bpy, numpy as np

BRUME = (0.27, 0.085, 0.42)
LUNE = np.array([0.30, 0.94, 0.17]) / np.linalg.norm([0.30, 0.94, 0.17])


class Noeuds:
    """petit raccourci pour écrire des matériaux"""
    def __init__(self, arbre): self.a = arbre; arbre.nodes.clear()
    def n(self, t, _sortie=0, _props=None, **e):
        x = self.a.nodes.new(t)
        for k, v in (_props or {}).items(): setattr(x, k, v)
        for k, v in e.items():
            i = x.inputs[int(k[1:]) if k[0] == "i" and k[1:].isdigit() else k.replace("_", " ")]
            if isinstance(v, bpy.types.NodeSocket): self.a.links.new(v, i)
            else: i.default_value = v
        return x.outputs[_sortie] if _sortie is not None else x
    def m(self, op, *v): return self.n("ShaderNodeMath", _props={"operation": op}, **{f"i{i}": x for i, x in enumerate(v)})
    def mel(self, f, a, b):
        x = self.a.nodes.new("ShaderNodeMix"); x.data_type = "RGBA"
        for i, v in ((0, f), (6, a), (7, b)):
            if isinstance(v, bpy.types.NodeSocket): self.a.links.new(v, x.inputs[i])
            else: x.inputs[i].default_value = v
        return x.outputs[2]


def fini(o, surface, brume=1.0):
    """ajoute la brume (selon la distance et la hauteur), vue par la caméra et dans les reflets"""
    d = o.n("ShaderNodeCameraData", _sortie=2); z = o.n("ShaderNodeSeparateXYZ", _sortie=2, Vector=o.n("ShaderNodeNewGeometry"))
    bas = o.m("EXPONENT", o.m("MULTIPLY", o.m("MAXIMUM", z, 0.0), -0.018))
    k = o.m("SUBTRACT", 1.0, o.m("EXPONENT", o.m("MULTIPLY", o.m("MULTIPLY", d, -0.0042 * brume), o.m("ADD", 0.25, bas))))
    f = o.m("MULTIPLY", o.m("MINIMUM", k, 0.985), o.n("ShaderNodeLightPath"))
    e = o.n("ShaderNodeEmission", Color=(*BRUME, 1), Strength=0.5)
    o.n("ShaderNodeOutputMaterial", _sortie=None, Surface=o.n("ShaderNodeMixShader", i0=f, i1=surface, i2=e))


def mat(nom, c, ro=0.6, metal=0.0, e=0.0, brume=1.0, manteau=0.0):
    m = bpy.data.materials.new(nom); m.use_nodes = True; o = Noeuds(m.node_tree)
    s = o.n("ShaderNodeBsdfPrincipled", Base_Color=(*c, 1), Roughness=ro, Metallic=metal, Emission_Color=(*c, 1), Emission_Strength=e, Coat_Weight=manteau)
    fini(o, s, brume); return m


def mat_facade():
    """murs : trame de fenêtres calculée sur les UV en mètres, chaque fenêtre tire sa lumière au sort"""
    m = bpy.data.materials.new("facade"); m.use_nodes = True; o = Noeuds(m.node_tree)
    uv = o.n("ShaderNodeUVMap", _props={"uv_map": "uv"}); x = o.n("ShaderNodeSeparateXYZ", _sortie=0, Vector=uv); y = o.n("ShaderNodeSeparateXYZ", _sortie=1, Vector=uv)
    teinte = o.n("ShaderNodeVertexColor", _props={"layer_name": "teinte"}); gr = o.n("ShaderNodeVertexColor", _sortie=1, _props={"layer_name": "teinte"})
    cx, cy = o.m("DIVIDE", x, 2.6), o.m("DIVIDE", y, 3.3); fx, fy = o.m("FRACT", cx), o.m("FRACT", cy)
    cel = o.n("ShaderNodeCombineXYZ", X=o.m("FLOOR", cx), Y=o.m("FLOOR", cy), Z=o.m("MULTIPLY", gr, 977.0))
    al = o.n("ShaderNodeTexWhiteNoise", _props={"noise_dimensions": "3D"}, Vector=cel); al2 = o.n("ShaderNodeTexWhiteNoise", _sortie=1, _props={"noise_dimensions": "3D"}, Vector=cel)
    entre = lambda v, a, b: o.m("MULTIPLY", o.m("GREATER_THAN", v, a), o.m("LESS_THAN", v, b))
    vitre = o.m("MULTIPLY", entre(fx, 0.17, 0.83), entre(fy, 0.24, 0.84)); mont = o.m("SUBTRACT", 1.0, entre(fx, 0.485, 0.515)); vitre = o.m("MULTIPLY", vitre, mont)
    bord = o.m("SUBTRACT", o.m("MULTIPLY", entre(fx, 0.12, 0.88), entre(fy, 0.18, 0.89)), vitre)
    allume = o.m("GREATER_THAN", al, 0.64); r = o.n("ShaderNodeSeparateColor", _sortie=0, Color=al2); v = o.n("ShaderNodeSeparateColor", _sortie=1, Color=al2)
    rampe = o.n("ShaderNodeValToRGB", _sortie=None, Fac=r); er = rampe.color_ramp; er.interpolation = "CONSTANT"
    for i, (p, c) in enumerate(((0, (1, .42, .10)), (.50, (1, .62, .24)), (.80, (1, .22, .14)), (.87, (.18, .62, 1)), (.95, (1, .16, .62)))):
        k = er.elements[i] if i < 2 else er.elements.new(p); k.position = p; k.color = (*c, 1)
    # rideau : la fenêtre s'éclaircit vers le haut, avec un peu de variation
    force = o.m("MULTIPLY", o.m("MULTIPLY", o.m("MULTIPLY", vitre, allume), o.m("ADD", 0.45, o.m("MULTIPLY", v, 1.5))), o.m("ADD", 0.45, fy))
    grain = o.n("ShaderNodeTexNoise", _sortie=0, Scale=0.35, Vector=o.n("ShaderNodeNewGeometry")); mur = o.mel(o.m("MULTIPLY", grain, 0.55), teinte, (0.03, 0.025, 0.06, 1))
    base = o.mel(vitre, o.mel(bord, mur, (0.42, 0.38, 0.50, 1)), (0.015, 0.02, 0.05, 1)); ro = o.m("SUBTRACT", 0.72, o.m("MULTIPLY", vitre, 0.62))
    s = o.n("ShaderNodeBsdfPrincipled", Base_Color=base, Roughness=ro, Emission_Color=rampe.outputs[0], Emission_Strength=o.m("MULTIPLY", force, 1.7)); fini(o, s); return m


def mat_sol(nom="sol", c=(0.012, 0.012, 0.030), g0=0.42, g1=0.60):
    """asphalte mouillé : des flaques lisses et des zones plus rugueuses"""
    m = bpy.data.materials.new(nom); m.use_nodes = True; o = Noeuds(m.node_tree); g = o.n("ShaderNodeNewGeometry")
    n = o.n("ShaderNodeTexNoise", Scale=0.16, Detail=4.0, Vector=g); f = o.n("ShaderNodeMapRange", Value=n, i1=g0, i2=g1, i3=0.05, i4=0.45)
    s = o.n("ShaderNodeBsdfPrincipled", Base_Color=(*c, 1), Roughness=f, Specular_IOR_Level=.8 if nom == "sol" else .22); fini(o, s); return m


class Lot:
    """beaucoup de boîtes dans un seul maillage"""
    def __init__(self): self.v, self.f, self.m, self.uv, self.t = [], [], [], [], []
    def boite(self, c, s, mat=0, teinte=(.1, .08, .2), al=0.0, rz=0.0, dessus=None, dessous=True):
        x, y, z = (k / 2 for k in s); n = len(self.v); co, si = math.cos(rz), math.sin(rz)
        P = [(-x, -y), (x, -y), (x, y), (-x, y)]
        for h in (-z, z): self.v += [(c[0] + a * co - b * si, c[1] + a * si + b * co, c[2] + h) for a, b in P]
        for i in range(4):
            j = (i + 1) % 4; L = s[0] if i % 2 == 0 else s[1]; n0 = max(1, round(L / 2.6)); u = n0 * 2.6; self.f.append((n + i, n + j, n + j + 4, n + i + 4)); self.m.append(mat)
            e = i * 60 * 2.6; h = max(1, round(s[2] / 3.3)) * 3.3; self.uv += [(e, 0), (e + u, 0), (e + u, h), (e, h)]
        self.f.append((n + 4, n + 5, n + 6, n + 7)); self.m.append(mat if dessus is None else dessus); self.uv += [(0, 0)] * 4
        k = 5
        if dessous: self.f.append((n + 3, n + 2, n + 1, n)); self.m.append(mat if dessus is None else dessus); self.uv += [(0, 0)] * 4; k = 6
        self.t += [(*teinte, al)] * (4 * k)
    def pose(self, nom, mats, arrondi=0.0):
        me = bpy.data.meshes.new(nom); me.from_pydata(self.v, [], self.f); me.polygons.foreach_set("material_index", self.m)
        me.uv_layers.new(name="uv").data.foreach_set("uv", np.array(self.uv, dtype=np.float32).ravel())
        me.color_attributes.new("teinte", "FLOAT_COLOR", "CORNER").data.foreach_set("color", np.array(self.t, dtype=np.float32).ravel())
        for m in mats: me.materials.append(m)
        ob = bpy.data.objects.new(nom, me); bpy.context.collection.objects.link(ob)
        if arrondi: b = ob.modifiers.new("b", "BEVEL"); b.width = arrondi; b.segments = 2; b.limit_method = "ANGLE"
        return ob


def tube(nom, pts, r, m, ferme=False):
    cu = bpy.data.curves.new(nom, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 3; s = cu.splines.new("POLY"); s.points.add(len(pts) - 1)
    for p, q in zip(s.points, pts): p.co = (*q, 1)
    s.use_cyclic_u = ferme; cu.materials.append(m); o = bpy.data.objects.new(nom, cu); bpy.context.collection.objects.link(o); return o


def ciel():
    w = bpy.data.worlds.new("ciel"); bpy.context.scene.world = w; w.use_nodes = True; o = Noeuds(w.node_tree)
    d = o.n("ShaderNodeTexCoord"); h = o.n("ShaderNodeSeparateXYZ", _sortie=2, Vector=d); vers = o.n("ShaderNodeVectorMath", _sortie=1, _props={"operation": "DOT_PRODUCT"}, i0=d, i1=tuple(LUNE))
    r = o.n("ShaderNodeValToRGB", _sortie=None, Fac=o.m("ADD", o.m("MULTIPLY", h, 0.9), 0.06)).color_ramp
    for i, (p, c) in enumerate(((0, (.42, .13, .42)), (.10, (.55, .16, .46)), (.24, (.17, .085, .42)), (.48, (.035, .04, .24)), (1, (.008, .012, .085)))):
        k = r.elements[i] if i < 2 else r.elements.new(p); k.position = p; k.color = (*c, 1)
    base = [n for n in w.node_tree.nodes if n.type == "VALTORGB"][0].outputs[0]
    halo = o.m("MULTIPLY", o.m("POWER", o.m("MAXIMUM", vers, 0.0), 26.0), 0.85); c = o.mel(o.m("MINIMUM", halo, 1.0), base, (1.0, 0.46, 0.52, 1))
    et = o.n("ShaderNodeTexVoronoi", _sortie=0, Scale=150.0, Vector=d); etoile = o.m("MULTIPLY", o.m("LESS_THAN", et, 0.045), o.m("MULTIPLY", o.m("MAXIMUM", o.m("SUBTRACT", h, 0.12), 0.0), 9.0))
    c = o.n("ShaderNodeVectorMath", _props={"operation": "ADD"}, i0=c, i1=o.n("ShaderNodeCombineXYZ", X=etoile, Y=etoile, Z=etoile))
    o.n("ShaderNodeOutputWorld", _sortie=None, Surface=o.n("ShaderNodeBackground", Color=c, Strength=0.75))
    # la lune : un disque lumineux avec ses mers, et la vraie lumière qui va avec
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, radius=118, location=tuple(LUNE * 1000)); l = bpy.context.object; bpy.ops.object.shade_smooth()
    m = bpy.data.materials.new("lune"); m.use_nodes = True; o = Noeuds(m.node_tree); g = o.n("ShaderNodeTexCoord", _sortie=3)
    n = o.n("ShaderNodeTexNoise", Scale=0.013, Detail=6.0, Roughness=0.62, Vector=g); f = o.n("ShaderNodeMapRange", Value=n, i1=0.40, i2=0.62)
    o.n("ShaderNodeOutputMaterial", _sortie=None, Surface=o.n("ShaderNodeEmission", Color=o.mel(f, (1.0, 0.60, 0.50, 1), (1.0, 0.86, 0.74, 1)), Strength=1.45)); l.data.materials.append(m); l.visible_shadow = False; l.visible_diffuse = False
    from mathutils import Vector
    def soleil(nom, d, c, e, ang): s = bpy.data.lights.new(nom, "SUN"); s.energy = e; s.color = c; s.angle = ang; ob = bpy.data.objects.new(nom, s); ob.rotation_euler = Vector(d).to_track_quat("Z", "Y").to_euler(); bpy.context.collection.objects.link(ob)
    soleil("lune_l", (0.42, 0.90, 0.42), (1.0, 0.68, 0.60), 3.4, 0.06); soleil("ciel_l", (-0.55, -0.60, 0.75), (0.42, 0.50, 1.0), 1.0, 0.7)


# les trois toits du parcours : (y début, y fin, hauteur) ; façade côté avenue à x = -11
TOITS = [(-62.0, 0.0, 30.0), (6.2, 44.0, 28.4)]
MURS = [(.30, .11, .13), (.13, .10, .32), (.36, .17, .10), (.09, .17, .32), (.30, .12, .29), (.20, .19, .34)]


def ville(graine=7):
    a = random.Random(graine); F, T = mat_facade(), mat_sol("toit", (.030, .026, .062), 0.30, 0.52); S = mat_sol(); BE = mat("corniche", (.36, .33, .46), 0.6)
    neons = [mat("n%d" % i, c, e=3.6, brume=0.6) for i, c in enumerate(((1, .10, .45), (.05, .75, 1), (1, .55, .08), (.10, 1, .62), (.55, .15, 1)))]
    ME, BO = mat("metal", (.42, .44, .55), 0.35, 0.8), mat("bois", (.33, .15, .08), 0.7); L, D = Lot(), Lot(); chaud = mat("lampe", (1, .62, .28), e=16.0, brume=0.5)
    def immeuble(x0, x1, y0, y1, h, pres=False):
        c, s = ((x0 + x1) / 2, (y0 + y1) / 2), (x1 - x0, y1 - y0); L.boite((*c, h / 2), (*s, h), 0, a.choice(MURS), a.random(), dessus=1, dessous=False)
        D.boite((*c, h - 0.35), (s[0] + .7, s[1] + .7, .5), 0)  # corniche
        for q in ((x0, c[1], .35, s[1] + .7), (x1, c[1], .35, s[1] + .7), (c[0], y0, s[0] + .7, .35), (c[0], y1, s[0] + .7, .35)):
            if not (pres and q[2] > q[3]): D.boite((q[0], q[1], h + .30), (q[2], q[3], .9 if not pres else .7), 0)
        D.boite((*c, 4.3), (s[0] + 1.2, s[1] + 1.2, .35), 0)
        if pres:  # balcons et bandeaux du côté de l'avenue
            for et in range(2, int(h // 3.3)): D.boite((x1 + .12, c[1], et * 3.3 + .12), (.26, s[1], .22), 0)
    def bazar(x0, x1, y0, y1, h, n):
        for _ in range(n):
            x, y = a.uniform(x0 + 2, x1 - 2), a.uniform(y0 + 2, y1 - 2); k = a.random()
            if k < .5: D.boite((x, y, h + .7), (a.uniform(1.4, 2.6), a.uniform(1.2, 2), 1.4), 1); D.boite((x, y, h + 1.45), (1, 1, .12), 1)
            elif k < .75: D.boite((x, y, h + 1.5), (3.2, 3.6, 3), 0); D.boite((x + 1.62, y, h + 1.9), (.06, 1.1, 1.0), 3)
            else:
                for dx, dy in ((-1, -1), (1, -1), (-1, 1), (1, 1)): D.boite((x + dx, y + dy, h + 1.4), (.18, .18, 2.8), 1)
                bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=1.7, depth=2.6, location=(x, y, h + 4.1)); bpy.context.object.data.materials.append(BO); bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=1.95, depth=1.1, location=(x, y, h + 5.9)); bpy.context.object.data.materials.append(ME)
    # le parcours
    for y0, y1, h in TOITS: immeuble(-27, -11, y0, y1, h, True); bazar(-27, -18.5, y0, y1, h, int((y1 - y0) / 7))
    # le reste de la ville : des pâtés le long de l'avenue et des rues
    for col in range(-9, 10):
        if col == 0: continue
        x0 = (11 + (col - 1) * 27) if col > 0 else (-11 + (col + 1) * 27 - 16); x1 = x0 + 16
        y = -170.0 - a.uniform(0, 10)
        while y < 520:
            p = a.uniform(15, 27); d = math.hypot((x0 + x1) / 2, y); face = y > -10
            if col == -1 and -66 < y + p and y < 48: y = 48.0; continue
            h = a.uniform(14, 30) + (a.random() ** 3) * 52 + max(0, d - 130) * .10
            if col > 0 and -25 < y < 170: h = min(h, a.uniform(13, 25))  # la lune reste visible depuis le toit
            if col == -1 and y >= 48: h = a.uniform(18, 26)
            immeuble(x0, x1, y, y + p, h, abs(col) == 1 and y < 160)
            if d < 230: bazar(x0, x1, y, y + p, h, 2 if d > 120 else 3)
            if d < 260 and a.random() < .55:  # enseignes verticales
                c = a.randrange(2, 7); s = 1 if col < 0 else -1; xx = (x1 if col < 0 else x0) + s * 1.1; hh = a.uniform(5, 10); zz = max(8, min(h - hh / 2 - 1, a.uniform(8, 20))); D.boite((xx, y + 2, zz), (1.7, .35, hh), 2)
                for j in range(int(hh // 1.6)): D.boite((xx, y + 1.78, zz - hh / 2 + 1 + j * 1.6), (1.05, .08, a.choice((.35, .9, 1.1))), c)
                D.boite((xx, y + 1.8, zz + hh / 2), (1.8, .1, .12), c); D.boite((xx, y + 1.8, zz - hh / 2), (1.8, .1, .12), c)
            y += p + (0 if a.random() < .7 else 9)
    # la tour aux anneaux, au fond de l'avenue
    for i, (l, z0, z1) in enumerate(((30, 0, 95), (22, 95, 150), (13, 150, 192))): L.boite((-62, 330, (z0 + z1) / 2), (l, l, z1 - z0), 0, (.10, .11, .34), .37 + i * .1, dessus=1); D.boite((-62, 330, z1), (l + 2, l + 2, 1.6), 3 + i)
    tube("fleche", [(-62, 330, 192), (-62, 330, 245)], .5, neons[0])
    for i, (z, r) in enumerate(((104, 31), (156, 23), (200, 14))): tube("anneau%d" % i, [(-62 + r * math.cos(t), 330 + r * math.sin(t), z + 5 * math.sin(t)) for t in np.linspace(0, 2 * math.pi, 72, endpoint=False)], .55, neons[(1, 0, 1)[i]], True)
    # le sol, les trottoirs, les passages, les lampadaires, les voitures
    bpy.ops.mesh.primitive_plane_add(size=2400, location=(0, 300, 0)); bpy.context.object.data.materials.append(S)
    for y in range(-160, 520, 5): D.boite((0, y, .02), (.22, 2.4, .03), 0)
    for s in (-1, 1): D.boite((s * 9.6, 170, .1), (2.8, 700, .2), 0)
    for y in range(-150, 400, 14):
        for s in (-1, 1): D.boite((s * 8.7, y, 3.2), (.14, .14, 6.4), 1); D.boite((s * 7.9, y, 6.4), (1.8, .12, .12), 1); D.boite((s * 7.1, y, 6.28), (.75, .3, .12), 7)
    for y in (24, 90, 170):
        for i in range(8): D.boite((-7 + i * 2, y, .03), (1.0, 3.6, .03), 0)
    L.pose("ville", [F, T]); D.pose("details", [BE, ME, mat("noir", (.02, .02, .04), .4), *neons[:4], chaud], 0.05); voitures = []
    cor = [mat("car%d" % i, c, .22, .1, manteau=1.0) for i, c in enumerate(((.55, .04, .06), (.05, .16, .55), (.80, .55, .08), (.75, .75, .80), (.06, .35, .25)))]; bl, ro, vi = mat("phare", (1, .90, .72), e=22.0, brume=.4), mat("feu", (1, .03, .03), e=12.0, brume=.4), mat("vitre", (.02, .03, .06), .06)
    for i in range(34):
        s = 1 if i % 2 else -1; V = Lot(); V.boite((0, 0, .62), (1.85, 4.3, .72), 0); V.boite((0, -.2, 1.2), (1.6, 2.3, .62), 1); V.boite((0, -.2, 1.53), (1.5, 2.0, .08), 0)
        for dx in (-.62, .62): V.boite((dx, 2.16, .66), (.42, .08, .2), 2); V.boite((dx, -2.16, .72), (.46, .08, .16), 3)
        for dx in (-.85, .85):
            for dy in (-1.35, 1.35): V.boite((dx, dy, .33), (.26, .7, .66), 1)
        o = V.pose("auto%d" % i, [a.choice(cor), vi, bl, ro], .09); o.location = (s * (2.4 if i % 4 < 2 else 5.6), -150 + i * 15 + a.uniform(-4, 4), 0); o.rotation_euler[2] = 0 if s > 0 else math.pi; voitures.append((o, s * a.uniform(8, 13)))
    # le toit du parcours : guirlandes de lampes
    for y0, y1, h in TOITS:
        y = y0 + 2
        while y + 9 < y1:
            for k in range(13): t = k / 12; q = (-17.6, y + t * 9, h + 3.6 - 1.1 * math.sin(math.pi * t)); bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=.085, location=q); bpy.context.object.data.materials.append(chaud)
            tube("fil", [(-17.6, y + t * 9, h + 3.68 - 1.1 * math.sin(math.pi * t)) for t in np.linspace(0, 1, 13)], .012, ME); tube("mat", [(-17.6, y, h), (-17.6, y, h + 3.8)], .05, ME); y += 9
    return voitures

"""Rinto joue des animations humaines (Universal Animation Library de Quaternius, CC0) : chaque articulation reprend la rotation de l'os humain, les pieds sont reposés au sol."""
import math
import bpy, numpy as np
from mathutils import Matrix, Quaternion as Q, Vector as V
import ville
FPS, N = 24, 480
APPUIS, HAUT = [], {}
OS = {"bassin": "DEF-hips", "buste": "DEF-spine.002", "tete": "DEF-head", **{a + c: "DEF-" + b + s for a, b in (("b", "upper_arm"), ("c", "forearm"), ("m", "hand"), ("j", "thigh"), ("g", "shin"), ("p", "foot")) for c, s in (("g", ".L"), ("d", ".R"))}}
PERE = {"buste": "bassin", "tete": "buste", "bg": "buste", "bd": "buste", "cg": "bg", "cd": "bd", "mg": "cg", "md": "cd", "jg": "bassin", "jd": "bassin", "gg": "jg", "gd": "jd", "pg": "gg", "pd": "gd"}
# coins des volumes qui peuvent toucher le sol, dans le repère de chaque articulation
COINS = {"pg": [(x, y, -.10) for x in (-.1, .1) for y in (.115, -.205)], "bassin": [(x, y, z) for x in (-.24, .24) for y in (-.15, .15) for z in (-.09, .1)], "buste": [(x, y, z) for x in (-.24, .24) for y in (-.15, .15) for z in (0, .52)], "tete": [(x, y, z) for x in (-.22, .22) for y in (-.21, .22) for z in (0, .47)], "gg": [(0, -.1, -.0)]}
COINS["pd"], COINS["gd"] = COINS["pg"], COINS["gg"]; COINS = {k: [V(c) for c in v] for k, v in COINS.items()}
rx = lambda d: Q((1, 0, 0), math.radians(d)); rz = lambda d: Q((0, 0, 1), math.radians(d))
liss = lambda t: 0 if t <= 0 else 1 if t >= 1 else t * t * (3 - 2 * t)

def clips(glb, noms):
    """lit chaque animation image par image : rotations du corps, hauteur du pied le plus bas"""
    import addon_utils; addon_utils.enable("io_scene_gltf2"); s = bpy.context.scene; s.render.fps = 30; bpy.ops.import_scene.gltf(filepath=glb); a = [o for o in bpy.data.objects if o.type == "ARMATURE"][0]; B = a.data.bones; C = {}
    bras = {"g": Q((0, 1, 0), -math.pi / 2), "d": Q((0, 1, 0), math.pi / 2)}; repos = {k: B[o].matrix_local.to_quaternion().inverted() for k, o in OS.items()}
    if a.animation_data is None: a.animation_data_create()
    for t in list(a.animation_data.nla_tracks): a.animation_data.nla_tracks.remove(t)
    for n in noms:
        c = bpy.data.actions[n]; a.animation_data.action = c; a.animation_data.action_slot = c.slots[0]; L = []
        for f in range(int(c.frame_range[0]), int(c.frame_range[1]) + 1):
            s.frame_set(f); P = a.pose.bones; r = {k: P[o].matrix.to_quaternion() @ repos[k] @ (bras[k[1]] if k[0] in "bcm" and k in ("bg", "bd", "cg", "cd", "mg", "md") else Q()) for k, o in OS.items()}
            pieds = {k: P[OS[k]].matrix.translation.copy() for k in ("pg", "pd")}; bas = min(min(p.z for p in pieds.values()) - .10, min(P["DEF-toe." + x].matrix.translation.z for x in "LR") - .02); L.append((r, bas, pieds, P["DEF-hips"].matrix.translation.copy()))
        C[n] = L
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
    s.render.fps = FPS; return C

def lit(C, n, t, boucle=True):
    """la pose de l'animation n au temps t (secondes)"""
    L = C[n]; k = len(L) - 1; x = t * 30; x = x % k if boucle else min(max(x, 0), k); i = min(int(x), k - 1); u = x - i; a, b = L[i], L[i + 1]; return {j: a[0][j].slerp(b[0][j], u) for j in OS}, a[1] + (b[1] - a[1]) * u

def allure(C, n):
    """vitesse au sol : recul du pied posé"""
    L = C[n]; v = []
    for a, b in zip(L, L[1:]):
        k = min(("pg", "pd"), key=lambda k: a[2][k].z); d = (b[2][k].y - b[3].y) - (a[2][k].y - a[3].y)
        if a[2][k].z < .16: v.append(d * 30)
    return float(np.median([x for x in v if x > 0])) * .79

def joue(ob, rep, camera, C, VU):
    off = {k: rep[k] - rep[p] for k, p in PERE.items()}; vs, vw = allure(C, "Sprint_Loop"), allure(C, "Walk_Loop"); print("course %.2f m/s, marche %.2f m/s" % (vs, vw)); H0, H1 = ville.TOITS[0][2], ville.TOITS[1][2]
    F1, F2, F3, F4 = 228, 264, 299, 356  # appel, réception, fin de la roulade, arrêt
    X, Y = np.zeros(N + 2), np.zeros(N + 2); x, y = -14.0, -.5 - F1 / FPS * vs
    for f in range(N + 2):
        X[f], Y[f] = x, y
        if f < F1: v = vs
        elif f < F2: v = 8.0 / (F2 - F1) * FPS
        elif f < F3: v = 3.6 - 2.4 * (f - F2) / (F3 - F2)
        elif f < F4: v = vw * (1 - liss((f - F4 + 12) / 12))
        else: v = 0
        y += v / FPS
    pose = []; memo = None
    def couche(f):
        if f < F1 - 4: return lit(C, "Sprint_Loop", f / FPS)
        s = lit(C, "Sprint_Loop", f / FPS); j = lit(C, "Jump_Start", .62 + (f - F1 + 4) / FPS, False); l = lit(C, "Jump_Loop", max(0, f - F1 - 14) / FPS); r = lit(C, "Roll", .10 + (f - F2 + 2) / FPS * .98, False); w = lit(C, "Walk_Loop", (f - F3) / FPS); i = lit(C, "Idle_Loop", (f - F4) / FPS)
        def mel(a, b, k): return ({q: a[0][q].slerp(b[0][q], k) for q in OS}, a[1] + (b[1] - a[1]) * k)
        p = mel(s, j, liss((f - F1 + 4) / 7)); p = mel(p, l, liss((f - F1 - 12) / 8)); p = mel(p, r, liss((f - F2 + 4) / 6)); p = mel(p, w, liss((f - F3 + 7) / 9)); return mel(p, i, liss((f - F4 + 12) / 13))
    # la glace : bras plié, un peu entraîné par le corps ; à la fin il croque dedans : (image, épaule, avant-bras, vers l'intérieur, tenue)
    G = [(0, -14, -112, 8, .80), (F1, -14, -112, 8, .80), (F1 + 14, -40, -128, 4, .72), (F2, -30, -120, 10, .8), (F2 + 16, -34, -138, 26, .92), (F3, -16, -112, 10, .85), (F4, -12, -110, 8, .92), (398, -12, -110, 8, .95), (416, -60, -94, 46, 1), (436, -60, -94, 46, 1), (456, -12, -112, 10, .95), (N + 1, -12, -110, 8, .95)]
    un, c1 = compteur(); zc = None; bords = [bord(c, w) for c, w in (((.15, .65, 1), 26), ((1, .18, .5), 20))]
    for f in range(N + 1):
        r, bas = couche(f); cap = rz(180); i = max(k for k in range(len(G) - 1) if G[k][0] <= f); u = liss((f - G[i][0]) / (G[i + 1][0] - G[i][0])); g = [a + (b - a) * u for a, b in zip(G[i][1:], G[i + 1][1:])]
        R = {k: cap @ q for k, q in r.items()}; T = R["buste"]; R["bd"] = R["bd"].slerp(T @ rz(g[2]) @ rx(g[0]), g[3]); R["cd"] = R["cd"].slerp(T @ rz(g[2]) @ rx(g[1]), g[3]); R["md"] = R["cd"].copy()
        for k in ('jg', 'jd', 'gg', 'gd', 'pg', 'pd'): R[k] = R[k].slerp(cap, .42 * liss((f - F4 + 12) / 13))
        croque = liss((f - 404) / 12) * (1 - liss((f - 438) / 12)); R["tete"] = R["tete"] @ rx(7 * croque) @ rz(-8 * croque)
        P = {"bassin": V((0, 0, 0))}
        for k, p in PERE.items(): P[k] = P[p] + R[p] @ off[k]
        lo = min((P[k] + R[k] @ c).z for k, L in COINS.items() for c in L); sol = H0 if f < F1 else H1
        if F1 <= f < F2: t = (f - F1) / (F2 - F1); z = H0 + (H1 - H0) * t + 4 * 1.75 * t * (1 - t)
        else: z = sol + (max(0, bas) * .8 * (1 - liss((f - F2 + 1) / 2)) if f < F1 else 0)
        O = V((X[f], Y[f], z - lo))
        for k in ('pg', 'pd'):
            h = min((O + P[k] + R[k] @ c).z for c in COINS[k]) - sol
            if h < .03 <= HAUT.get(k, 0) and not F1 <= f < F3: APPUIS.append(f)
            HAUT[k] = h
        for k in R:
            o = ob[k]; q = R[k]
            if memo and memo[k].dot(q) < 0: q.negate()
            o.location = O + P[k]; o.rotation_quaternion = q; o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f)
        memo = {k: R[k].copy() for k in R}; m = O + P["md"] + R["md"] @ V((0, -.01, -.06)); q = cap.slerp(R["md"] @ rx(90), .22) @ rx(26 * croque); g_ = ob["glace"]; g_.location = m + q @ V((0, 0, .035)); g_.rotation_quaternion = q; g_.keyframe_insert("location", frame=f); g_.keyframe_insert("rotation_quaternion", frame=f)
        h = O + P["tete"] + V((0, 0, .86)); h.z = max(h.z, sol + 1.9); zc = h if zc is None else zc.lerp(h, .45); un.location = zc; un.keyframe_insert("location", frame=f); pose.append(O + P["bassin"])
        for b, d in zip(bords, ((-2.6, -2.2, 2.4), (2.4, -2.4, 1.6))): c = V((X[f], Y[f], O.z + .9)); b.location = c + V(d); b.rotation_euler = V(d).to_track_quat("Z", "Y").to_euler(); b.keyframe_insert("location", frame=f)
    # caméra : (image, position, cible, focale, roulis) ; « r » : par rapport à Rinto
    def r(f, d, c, l, ro=0): p = V((X[f], Y[f], H0 if f < F1 + 18 else H1)); return (f, tuple(p + V(d)), tuple(p + V(c)), l, ro)
    camera([(0, (-6, -168, 104), (22, 40, 34), 18, 0), (40, (1, -124, 70), (10, 60, 28), 18, 8), (80, (-1, -78, 43), (-4, 14, 28), 19, -7), r(112, (13, -13, 5.5), (0, 2.5, .8), 21, -9), r(142, (6.2, -4.2, 1.7), (0, .8, .9), 23, -3), r(170, (3.7, 4.2, 1.0), (0, .4, .9), 24, 2), r(200, (1.2, 5.6, .75), (0, 0, .95), 27, 0), r(221, (-.9, 5.0, .6), (0, 0, .95), 27, 0)], 0, 221, 16)
    camera([(222, (-16.0, -5.6, 30.7), (-13.6, 2, 31.6), 23, 0), (243, (-16.0, -2.6, 31.3), (-13.6, 5, 31.7), 22, 2), (265, (-16.2, .3, 32.6), (-13.7, 8.6, 30.2), 22, 5)], 222, 265, 11)
    e = Y[F4]; camera([(266, (-16.6, 13.6, 29.0), (-13.9, 8.2, 29.6), 22, -3), (300, (-16.7, 15.2, 29.1), (-14, Y[300], 29.3), 25, 0), (356, (-16.9, e + 3.7, 29.45), (-14, e, 29.36), 28, 0), (410, (-16.6, e + 3.3, 29.6), (-14, e, 29.42), 31, 0), (480, (-15.9, e + 3.3, 29.6), (-14, e, 29.44), 33, 0)], 266, N, 1.1)
    from mathutils import Euler
    for f in range(N + 1): c = VU[min(f, N - 1)]; un.rotation_euler = Euler((0, 0, math.atan2(c[1] - Y[f], c[0] - X[f]) - math.pi / 2)); un.keyframe_insert("rotation_euler", frame=f)
    print('appuis', APPUIS)
    return X, Y, H0, H1, dict(F1=F1, F2=F2, F3=F3, F4=F4, vs=vs)

def compteur():
    m = ville.mat("un", (.02, 1.0, .42), e=3.2, brume=0); o = ville.tube("un", [(.075, 0, .11), (0, 0, .17), (0, 0, -.17)], .026, m); o.data.use_fill_caps = True; l = bpy.data.lights.new("un_l", "POINT"); l.energy = 9; l.color = (.2, 1, .7); l.shadow_soft_size = .15; q = bpy.data.objects.new("un_l", l); q.parent = o; bpy.context.collection.objects.link(q); return o, q

def bord(c, w):
    """lumière de contour qui suit Rinto, invisible à l'image"""
    l = bpy.data.lights.new("bord", "AREA"); l.energy = w; l.color = c; l.size = .9; l.spread = math.radians(70); o = bpy.data.objects.new("bord", l); o.visible_camera = False; o.visible_glossy = False; bpy.context.collection.objects.link(o); return o

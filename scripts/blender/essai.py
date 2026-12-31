"""Essai Blender, 20 s verticales : Rinto court sur les toits, saute l'avenue et s'arrête devant la ville.
<python de bpy> scripts/blender/essai.py <rinto.json> <dossier> <largeur> <échantillons> <image,image,… | de-à>"""
import json, math, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy, addon_utils, numpy as np
from mathutils import Matrix, Quaternion, Vector
import ville
FPS, N = 24, 480

def perso(chemin):
    """chaque articulation : un objet vide ; ses pièces suivent"""
    J = json.load(open(chemin)); vb = lambda p: (p[0], -p[2], p[1]); ob = {}
    m = bpy.data.materials.new("rinto"); m.use_nodes = True; o = ville.Noeuds(m.node_tree); c = o.n("ShaderNodeVertexColor", _props={"layer_name": "c"}); e = o.n("ShaderNodeVertexColor", _props={"layer_name": "e"})
    em, ro = o.n("ShaderNodeSeparateColor", _sortie=0, Color=e), o.n("ShaderNodeSeparateColor", _sortie=1, Color=e)
    s = o.n("ShaderNodeBsdfPrincipled", Base_Color=c, Roughness=o.m("MAXIMUM", o.m("MULTIPLY", ro, .8), .12), Emission_Color=c, Emission_Strength=o.m("MULTIPLY", em, .5), Coat_Weight=.12, Sheen_Weight=.15); o.n("ShaderNodeOutputMaterial", _sortie=None, Surface=s)
    for n, j in {**J["joints"], "glace": {"p": [0, 0, 0]}}.items(): x = bpy.data.objects.new(n, None); x.location = vb(j["p"]); x.rotation_mode = "QUATERNION"; bpy.context.collection.objects.link(x); ob[n] = x
    for i, p in enumerate(J["pieces"]):
        if not p["visible"]: continue
        P = np.array(p["p"]).reshape(-1, 3); P = np.stack([P[:, 0], -P[:, 2], P[:, 1]], 1); u, inv = np.unique(P.round(4), axis=0, return_inverse=True); inv = inv.ravel(); F = inv.reshape(-1, 3)
        bon = (F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2]); C = np.ones((len(P), 4), np.float32); C[:, :3] = np.array(p["c"]).reshape(-1, 3); E = np.zeros((len(P), 4), np.float32); E[:, :2] = np.array(p["e"]).reshape(-1, 2); g = np.repeat(bon, 3)
        me = bpy.data.meshes.new("p%d" % i); me.from_pydata(u.tolist(), [], F[bon].tolist())
        for n, v in (("c", C), ("e", E)): me.color_attributes.new(n, "FLOAT_COLOR", "CORNER").data.foreach_set("color", v[g].ravel())
        me.materials.append(m); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(38)); x = bpy.data.objects.new("p%d" % i, me); bpy.context.collection.objects.link(x); x.parent = ob[p["joint"]]
    # la bouche : l'export la donne fermée (épaisseur nulle), on pose un petit trait souple
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=12); x = bpy.context.object; x.scale = (.042, .010, .0075); x.location = (0, -.211, .083); x.parent = ob["tete"]; bpy.ops.object.shade_smooth(); x.data.materials.append(ville.mat("bouche", (.16, .055, .045), .6, brume=0))
    return ob, {n: Vector(vb(j["p"])) for n, j in J["joints"].items()}

CAM, VU = [], {}
def camera(cles, de=0, a=N, diaph=16):
    """clés (image, position, cible, focale), interpolées en Catmull-Rom sur le temps : jamais de cassure"""
    c = bpy.data.cameras.new("cam"); o = bpy.data.objects.new("cam", c); bpy.context.collection.objects.link(o); CAM.append((de, a, o)); c.dof.use_dof = True; c.dof.aperture_fstop = diaph; c.sensor_fit = "VERTICAL"; c.sensor_height = 24; c.clip_end = 3000; o.rotation_mode = "QUATERNION"
    T = np.array([k[0] for k in cles], float); V = np.array([[*k[1], *k[2], k[3], k[4] if len(k) > 4 else 0] for k in cles], float); D = np.zeros_like(V)
    for i in range(1, len(T) - 1): D[i] = (V[i + 1] - V[i - 1]) / (T[i + 1] - T[i - 1])
    D[0] = (V[1] - V[0]) / (T[1] - T[0]); D[-1] = (V[-1] - V[-2]) / (T[-1] - T[-2]) * .3; av = None
    for f in range(de - 1, CAM[-1][1] + 2):
        i = min(max(np.searchsorted(T, f, "right") - 1, 0), len(T) - 2); h = T[i + 1] - T[i]; t = (f - T[i]) / h; a, b = V[i], V[i + 1]
        v = (2 * t**3 - 3 * t**2 + 1) * a + (t**3 - 2 * t**2 + t) * h * D[i] + (3 * t**2 - 2 * t**3) * b + (t**3 - t**2) * h * D[i + 1]
        c.dof.focus_distance = float(np.linalg.norm(v[3:6] - v[:3])); c.dof.keyframe_insert("focus_distance", frame=f)
        q = Vector(v[3:6] - v[:3]).to_track_quat("-Z", "Y") @ Quaternion((0, 0, 1), math.radians(v[7]))
        if av and av.dot(q) < 0: q.negate()
        av = q
        if de <= f <= CAM[-1][1]: VU[f] = v[:3]
        o.location = v[:3]; o.rotation_quaternion = q; c.lens = v[6]
        o.keyframe_insert("location", frame=f); o.keyframe_insert("rotation_quaternion", frame=f); c.keyframe_insert("lens", frame=f)

def reglages(larg, ech):
    addon_utils.enable("cycles"); s = bpy.context.scene; s.render.engine = "CYCLES"; s.render.fps = FPS; s.frame_start, s.frame_end = 0, N - 1; s.render.resolution_x, s.render.resolution_y = larg, larg * 16 // 9; s.render.threads_mode = "AUTO"
    k = s.cycles; k.device = "CPU"; k.samples = ech; k.use_adaptive_sampling = True; k.adaptive_threshold = .04; k.use_denoising = True; k.denoiser = "OPENIMAGEDENOISE"; k.max_bounces = 3; k.diffuse_bounces = 2; k.glossy_bounces = 2; k.transmission_bounces = 0; k.caustics_reflective = k.caustics_refractive = False; k.sample_clamp_indirect = 4; k.use_light_tree = True
    s.render.use_motion_blur = True; s.render.motion_blur_shutter = .45; s.render.use_persistent_data = True; s.view_settings.view_transform = "AgX"; s.view_settings.look = "AgX - Punchy"; s.view_settings.exposure = .55; s.render.image_settings.file_format = "JPEG"; s.render.image_settings.quality = 98; return s

if __name__ == "__main__":
    ch, dos, larg, ech, im = sys.argv[1:6]; bpy.ops.wm.read_factory_settings(use_empty=True); import jeu; t = time.time(); clips = jeu.clips(os.path.join(os.path.dirname(ch), "ual", "AnimationLibrary_Godot_Standard.glb"), ["Sprint_Loop", "Jump_Start", "Jump_Loop", "Roll", "Walk_Loop", "Idle_Loop"]); s = reglages(int(larg), int(ech)); ville.ciel(); autos = ville.ville(); ob, rep = perso(ch)
    for o, v in autos:
        for f in (0, N): o.location.y += v * f / FPS; o.keyframe_insert("location", frame=f)
        for fc in o.animation_data.action.layers[0].strips[0].channelbags[0].fcurves:
            for k in fc.keyframe_points: k.interpolation = "LINEAR"
    print(jeu.joue(ob, rep, camera, clips, VU)[4])
    print("scène prête en %.1f s" % (time.time() - t), flush=True); os.makedirs(dos, exist_ok=True)
    IPS = int(os.environ.get("IPS", FPS))  # cadence de sortie : IPS=30 calcule 600 images pour les mêmes 20 s
    L = range(*map(int, im.split("-")), int(os.environ.get("PAS", 1))) if "-" in im else map(int, im.split(","))
    for f in L:
        q = os.path.join(dos, "%04d.jpg" % f)
        if os.path.exists(q): continue
        t = time.time(); g = f * FPS / IPS; i = int(g + 1e-6); s.camera = [o for d, z, o in CAM if d <= i <= z][0]; s.frame_set(i, subframe=max(0, g - i)); s.render.filepath = q + ".part.jpg"; bpy.ops.render.render(write_still=True); os.replace(q + ".part.jpg", q); print("image %d : %.1f s" % (f, time.time() - t), flush=True)

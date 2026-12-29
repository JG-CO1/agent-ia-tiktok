"""LES GESTES HUMAINS — Blender lit l'Universal Animation Library (Quaternius, CC0) et range chaque geste pour nos 22 articulations.
<python de bpy> scripts/blender/gestes.py <AnimationLibrary_Godot_Standard.glb>   ->  scripts/mouvement/gestes.npz
par geste : q [images, 22, 4] rotation (xyzw) par rapport à la pose en T, le corps regarde +z, y vers le haut ; h [images, 3] bassin ; p [images, 2] pieds G, D : avance et hauteur. 30 i/s."""
import os, sys
import bpy, addon_utils, numpy as np
from mathutils import Matrix, Quaternion as Q
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "../mouvement"))
from capture import J
VEUT = ["Walk_Loop", "Walk_Formal_Loop", "Jog_Fwd_Loop", "Sprint_Loop", "Idle_Loop", "Idle_Talking_Loop", "Sitting_Idle_Loop", "Sitting_Talking_Loop", "Hit_Chest", "Fixing_Kneeling", "Crouch_Idle_Loop", "Interact"]
OS = {"bassin": "hips", "dos1": "spine.001", "dos2": "spine.002", "torse": "spine.003", "cou": "neck", "tete": "head"}
for g, c in (("G", ".L"), ("D", ".R")): OS |= {a + g: b + c for a, b in (("clav", "shoulder"), ("bras", "upper_arm"), ("avb", "forearm"), ("main", "hand"), ("cuisse", "thigh"), ("jambe", "shin"), ("pied", "foot"), ("orteil", "toe"))}
addon_utils.enable("io_scene_gltf2"); s = bpy.context.scene; s.render.fps = 30; bpy.ops.import_scene.gltf(filepath=sys.argv[1]); a = next(o for o in bpy.data.objects if o.type == "ARMATURE")
if a.animation_data is None: a.animation_data_create()
for t in list(a.animation_data.nla_tracks): a.animation_data.nla_tracks.remove(t)
def joue(n): c = bpy.data.actions[n]; a.animation_data.action = c; a.animation_data.action_slot = c.slots[0]; return c
C = Matrix(((1, 0, 0), (0, 0, 1), (0, -1, 0))); P = a.pose.bones; monde = lambda o: C @ P["DEF-" + o].matrix.to_3x3().normalized()   # blender (x, y, z) -> (x, z, -y)
joue("A_TPose"); s.frame_set(int(bpy.data.actions["A_TPose"].frame_range[0])); T = {j: monde(o) for j, o in OS.items()}
bout = lambda j: C @ P["DEF-" + OS[j]].matrix.translation
u = (bout("avbG") - bout("brasG")).normalized(); print("bras gauche de la pose de repos :", [round(x, 2) for x in u]); assert u.x > .97 and (bout("orteilG") - bout("piedG")).z > .05, "la pose de repos n'est pas en T, ou regarde ailleurs"
sortie = {}
for n in VEUT:
    c = joue(n); q, h, p = [], [], []
    for f in range(int(c.frame_range[0]), int(c.frame_range[1]) + 1):
        s.frame_set(f); L = [(monde(OS[j]) @ T[j].inverted()).to_quaternion() for j in J]; q.append([[x.x, x.y, x.z, x.w] for x in L]); b = bout("bassin"); h.append(b[:]); p.append([[(bout(k) - b).z, bout(k).y] for k in ("piedG", "piedD")])
    q = np.array(q, np.float32)
    for i in range(1, len(q)): q[i] *= np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -1, 1)
    sortie |= {n + ".q": q, n + ".h": np.array(h, np.float32), n + ".p": np.array(p, np.float32)}; print(f"{n} : {(len(q) - 1) / 30:.2f} s")
np.savez_compressed(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../mouvement/gestes.npz"), **sortie)

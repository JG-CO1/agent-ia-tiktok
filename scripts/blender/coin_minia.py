"""Les deux images de miniature de « Coin. » (sans texte) : <python de bpy> scripts/blender/coin_minia.py <dossier> <largeur> <échantillons>   → m1.jpg (le général hurle), m2.jpg (la chose aux yeux rouges)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from coin_film import *
dos, larg, ech = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); os.makedirs(dos, exist_ok=True); s = prepare(larg, ech); s.render.use_motion_blur = False
fond = P.scene.world.node_tree.nodes["Background"].inputs["Strength"]
def sauve(n): s.frame_set(1); s.render.filepath = os.path.abspath(os.path.join(dos, n)); bpy.ops.render.render(write_still=True)

# 1. visage énorme, bouche grande ouverte, mains sur la tête ; le canard tout calme devant
t = 9.0; P.trou = 2.2; base(t, g=True); bec(t, (.150, .35), -10, s=.23, z=1.270)  # tenu en l'air devant l'objectif : seul le cadre compte
P.g.casq.location = (0, .03, .045); P.g.casq.rotation_euler = (rad(-14), 0, 0); place(P.g, (-.06, 1.0, 0), 6)
P.g.joue(t, {"bd": (-128, 20, 0), "cd": (-118, 0, 30), "bg": (-128, -20, 0), "cg": (-118, 0, -30), "buste": (4, 0, 0), "tete": (4, 0, 0)}, regard=(.5, -.9), froncer=-22, sourcils=1.2, ouvert=1)
P.g.bou.scale = V((.088, .012, .092)); P.g.bou.location.z -= .030; P.g.lan.scale = V((.055, .0115, .030)); P.g.lan.location.z -= .055
for L in P.g.oeil.values():
    for i, o in enumerate(L): o.scale = o.scale * ((1.22, .72, .62, 1.0)[i])
fond.default_value = .55; P.soleil.data.energy = .5; P.l2.data.energy = 180
eclaire(P.l1, (1.0, -1.6, 2.6), (0, 1, 1.5), 85); P.l1.data.color = (1, .93, .84); eclaire(P.l3, (-1.7, 2.1, 2.0), (0, 1, 1.4), 170); P.l3.data.color = (1, .10, .05); eclaire(P.l4, (1.8, 2.1, 2.0), (0, 1, 1.4), 150); P.l4.data.color = (1, .10, .05)
cadre(t, [(0, (.04, -.65, 1.56), (.02, 1.0, 1.63), 27, -4)], 9, (0, .6, 1.5)); sauve("m1.jpg")

# 2. une masse noire, deux yeux rouges au-dessus de la ville, les soldats fuient, le canard regarde l'objectif
t = 47.9; mere(t); s.render.use_motion_blur = False; noir, rouge = M((.012, .008, .018), .55), M((1, .03, .015), .3, 4.5); C = P.mere.children
for o in list(C) + [P.gorge]: o.data = o.data.copy(); o.data.materials.clear(); o.data.materials.append(noir)
for k, o in enumerate(C):
    if abs(o.location.x) > .1 and o.location.z > .8 and o.location.y < -.39 and o.location.z < .83: o.data.materials[0] = rouge if o.location.y > -.42 else noir
    if o.location.y < -.45 and o.location.z > .83 and o.location.z < .86: o.hide_render = True
bec(t, (.0, -.9), 0, s=.46); fond.default_value = .95; P.l2.data.energy = 260; eclaire(P.l1, (.9, -3.4, 1.9), (0, -.6, .3), 60); P.l1.data.color = (1, .84, .66)
cadre(t, [(0, (.0, -4.6, .80), (.10, 8, 5.0), 18, -3)], 11, (0, -.6, .4)); sauve("m2.jpg")

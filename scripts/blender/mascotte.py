"""Le canard casqué de l'écran de fin, sur fond transparent : <python de bpy> scripts/blender/mascotte.py <dossier>   → canard0.png (bec fermé), canard1.png (bec ouvert)"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from idees import M, NOIR, bloc, boule, camera, canard, cyl, lampe, rad, reglages, soleil, ville
bpy.ops.wm.read_factory_settings(use_empty=True); s = reglages(620, 48); s.render.resolution_y = 620; s.render.film_transparent = True; s.render.use_motion_blur = False; s.render.image_settings.file_format = "PNG"; s.render.image_settings.color_mode = "RGBA"
w = bpy.data.worlds.new("w"); s.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (.75, .70, .85, 1); w.node_tree.nodes["Background"].inputs[1].default_value = .30
q = canard((0, 0, 0), 16); boule(q, (0, -.13, .90), (.29, .29, .22), M((.13, .21, .09), .5)); cyl(q, (0, -.13, .905), .315, .305, .035, M((.13, .21, .09), .5)); soleil((-.5, -.7, .7), (1, .95, .85), 1.5, .1); lampe((1.6, -1.5, 1.6), 28, (1, .8, .7), .5, (0, 0, .5), 1.2); camera((0, -3.6, .85), (0, 0, .56), 72, 16)
for i in (0, 1):
    q.children[3].rotation_euler[0] = rad(6 - 14 * i); q.children[4].rotation_euler[0] = rad(-6 + 30 * i); q.children[4].location.z = .655 - .04 * i; s.render.filepath = os.path.join(sys.argv[1], "canard%d.png" % i); bpy.ops.render.render(write_still=True)

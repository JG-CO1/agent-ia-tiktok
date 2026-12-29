# Essai Blender (29 décembre 2026)
- Blender 5.3.1 vient de PyPI : `python3.13 -m venv v && v/bin/pip install bpy==5.3.1 opencv-python-headless`. Rendu Cycles sur processeur (pas de carte graphique ici).
- Animations humaines : Universal Animation Library (Standard) de Quaternius, CC0, https://opengameart.org/content/universal-animation-library ; poser `AnimationLibrary_Godot_Standard.glb` dans `<dossier de rinto.json>/ual/`.
- `npx tsx scripts/blender/export_perso.ts <rinto.json>` puis `v/bin/python scripts/blender/essai.py <rinto.json> <dossier> 720 14 0-480` (les images déjà faites sont sautées), `finition.py`, `son.py`.

# Les gestes humains du Dernier Prénom (29 décembre 2026)
`<python de bpy> scripts/blender/gestes.py <AnimationLibrary_Godot_Standard.glb>` écrit `scripts/mouvement/gestes.npz` (12 gestes CC0). `scripts/mouvement/acteur.py` les pose sur les personnages : marche et course calées sur les pas, respiration à l'arrêt, gestes en parlant. `VIE=0` les coupe. Blender ne sert qu'à refaire `gestes.npz`.

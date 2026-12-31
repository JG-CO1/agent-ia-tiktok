"""Le minutage d'un épisode (bouche écrite par scripts/bouche.py) -> ce que lit Remotion : paroles.py <minutage.json> <video/public/mouvement/paroles-….json>"""
import json, sys
M = json.load(open(sys.argv[1])); o, r = M["bouche"]["o"], M["bouche"]["r"]; B = []
for q in M["phrases"]: a, b = round(q["mots"][0][1] - .1, 3), round(q["mots"][-1][2] + .15, 3); g, n = round(a * 60), round((b - a) * 60); B.append(dict(qui=q["qui"], a=a, b=b, o=o[g:g + n], r=r[g:g + n]))
json.dump({"duree": round(M["duree"], 3), "reperes": M["reperes"], "bouches": B, "mots": sorted((w for q in M["phrases"] for w in q["mots"] if not w[0].lower().startswith(("hh", "hah"))), key=lambda w: w[1])}, open(sys.argv[2], "w"), ensure_ascii=False); print("écrit :", sys.argv[2])

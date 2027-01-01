"""Le texte d'un épisode avec le numéro des mots, pour accrocher les plans.   python outils/mots.py ep04"""
import json, sys
for p in json.load(open(f"{sys.argv[1]}/minutage.json"))["phrases"]: print(f"{p['id']} {p['qui']} {p['t1'] - p['t0']:.1f}s", " ".join(f"{i if i % 3 == 0 else ''}·{m[0]}" if i % 3 == 0 else m[0] for i, m in enumerate(p["mots"])))

"""Fiche YouTube d'un épisode livré : python3 tools/youtube-fiche.py ep001 …  -> youtube/ep001.json (titre, description, tags, empreinte de la vidéo contrôlée)."""
import hashlib, json, re, sys
for ep in sys.argv[1:]:
    b = open(f"episodes/{ep}/bio.txt", encoding="utf8").read()
    titre = b.split("TITRE\n")[1].split("\n")[0].strip()
    desc = b.split("DESCRIPTION\n")[1].split("COMMENTAIRE À ÉPINGLER")[0].strip()
    assert len(titre) <= 100 and "<" not in titre + desc and ">" not in titre + desc
    v = open(f"livraison/gros-ecart-{ep[2:]}-video.mp4", "rb").read()
    json.dump({"titre": titre, "description": desc, "tags": re.findall(r"#(\w+)", desc), "sha256": hashlib.sha256(v).hexdigest()},
              open(f"youtube/{ep}.json", "w", encoding="utf8"), ensure_ascii=False, indent=2)
    print(ep, titre, len(titre))

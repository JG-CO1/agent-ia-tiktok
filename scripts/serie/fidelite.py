"""Le récit du film dit-il le script de Gabriel MOT POUR MOT ? Compare docs/NIVEAU-99-FILM.md (lignes de dialogue) au texte DIT de histoires/recits/longue-niveau99.json."""
import difflib, json, re, unicodedata
def mots(t):
    t = unicodedata.normalize("NFC", t).replace("’", "'").replace("Minusse", "Minus").replace("Plusse", "Plus").replace("plusse", "plus").lower()
    return re.findall(r"[\w']+", t.replace("-", " "))
doc = open("docs/NIVEAU-99-FILM.md").read().split("## Script du film")[1].split("## Titre, bio")[0]
A = [w for l in doc.splitlines() if (m := re.match(r"\*\*[^*]+:\*\*\s*(.+)", l)) for w in mots(m[1])]
R = json.load(open("histoires/recits/longue-niveau99.json"))
B = [w for s in R["scenes"] for r in s["repliques"] for w in mots(r.get("dit", r["texte"]))]
ecarts = [(o, " ".join(A[a:b]), " ".join(B[c:d])) for o, a, b, c, d in difflib.SequenceMatcher(None, A, B, autojunk=False).get_opcodes() if o != "equal"]
print(len(A), "mots au script,", len(B), "au récit ;", "IDENTIQUES" if not ecarts else ecarts)

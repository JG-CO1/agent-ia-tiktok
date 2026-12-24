#!/usr/bin/env python3
"""Textes de publication (titre, bio, question) : on remet les mots entiers, « d'toucher » devient « de toucher ».
La voix et les sous-titres ne changent pas. Usage : scripts/lots/ecrit.py <id> [id…] ; relancer ne change plus rien."""
import json, os, re, sys

C = "bcdfgjklmnpqrstvwxzç"
MOTS = [(r"\bp'tit", "petit"), (r"\bP'tit", "Petit"), (r"\bch'veu", "cheveu"), (r"\bd'ssus\b", "dessus"), (r"\bd'ssous\b", "dessous"), (r"\bd'dans\b", "dedans"), (r"\bd'hors\b", "dehors"),
        (r"\bv'n(u|ir|ez|ait)", r"ven\1"), (r"\bs'maine", "semaine"), (r"\bd'main\b", "demain"), (r"\bd'mand", "demand"), (r"\bpt'êt'?e?\b", "peut-être")]
AVANT = {"l": "le", "d": "de", "m": "me", "s": "se", "t": "te", "n": "ne", "j": "je", "c": "ce", "qu": "que", "jusqu": "jusque", "lorsqu": "lorsque", "puisqu": "puisque"}


def entier(t: str) -> str:
    t = t.replace("’", "'")
    for a, b in MOTS: t = re.sub(a, b, t)
    t = re.sub(r"\b([rR])'(?=[a-zé])", r"\1e", t)                       # r'venu, r'garde
    def f(m):
        g = m.group(1); b = AVANT[g.lower()]; return (b.capitalize() if g[0].isupper() else b) + " "
    for _ in range(2):                                                  # « j'l'ai » : je l'ai ; « qu'j'ai » : que j'ai
        t = re.sub(rf"\b(jusqu|lorsqu|puisqu|qu|[ldmstnjc])'(?=(?:[{C}])|hoquet|haut)", f, t, flags=re.I)
    return t


if __name__ == "__main__":
    for i in sys.argv[1:]:
        p = f"histoires/recits/{i}.json"; r = json.load(open(p, encoding="utf8")); P = r["publication"]; avant = json.dumps(P, ensure_ascii=False)
        P["titre"] = entier(P["titre"]); P["bio"] = [entier(x) for x in P["bio"]]; P["question"] = entier(P["question"])
        if json.dumps(P, ensure_ascii=False) == avant: continue
        r["titre"] = P["titre"].upper(); open(p + ".tmp", "w", encoding="utf8").write(json.dumps(r, ensure_ascii=False, indent=2)); os.replace(p + ".tmp", p)
        print(i, "|", P["titre"], "\n  ", " / ".join(P["bio"]), "||", P["question"])

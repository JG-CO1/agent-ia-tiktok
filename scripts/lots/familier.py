"""Compte les expressions familières d'un récit (correction de Gabriel du 23 décembre 2026) : python3 scripts/lots/familier.py <id>…
Maximum : 4 en humour (jamais deux dans une phrase, jamais le même mot plus de deux fois), 1 en émotion et en règle, 0 dans une longue."""
import json, re, sys
from collections import Counter

MOTS = r"frérots?|wesh|le sang|chef|(?<!plus )gros(?=\s*[,.!?…])|(?:^|, |! )gros\b|mecs?|j'te jure|je te jure|c'est chaud|t'es sérieu(?:x|se)|genre(?=[,…])|(?<!très )(?<!super )(?<!c'est )(?<!plus )grave(?=\s*[,.!?…])|la vie d'ma mère|wallah|\bouf\b|kiffer?|relou|chelou|cramé|boloss|daron(?:ne)?s?|frangin(?:e)?|(?:^|, )frère(?=\s*[,.!?…])"


def compter(ident):
    r = json.load(open(f"histoires/recits/{ident}.json"))
    genre = "longue" if r.get("format") == "longue" else "humour" if ident.startswith("humour") else "histoire"
    phrases = [p.strip() for s in r["scenes"] for p in re.split(r"(?<=[.!?…])\s+", s["texte"]) if p.strip()] + ([r["cloture"]] if r.get("cloture") and r["cloture"] not in " ".join(s["texte"] for s in r["scenes"]) else [])
    L = [(m.group(0).strip(" ,!").lower(), p) for p in phrases for m in re.finditer(MOTS, p, re.I)]
    n, mx = len(L), {"longue": 0, "humour": 4, "histoire": 1}[genre]
    c = Counter(m for m, _ in L)
    return {"n": n, "max": mx, "mots": dict(c), "deux_dans_une_phrase": [p for p, k in Counter(p for _, p in L).items() if k > 1], "trop_repetes": [m for m, k in c.items() if k > 2]}


if __name__ == "__main__":
    for i in sys.argv[1:]:
        r = compter(i); print(f"{i} : familier {r['n']} / {r['max']} {r['mots']}" + (f" — deux dans une phrase : {r['deux_dans_une_phrase']}" if r["deux_dans_une_phrase"] else ""))

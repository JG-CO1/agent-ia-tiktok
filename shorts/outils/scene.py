"""Remettre un Short en scène sans réécrire le jeu des acteurs : pour un plan (phrase, mot), on remplace la caméra (le dernier return), on ajoute du décor, ou on change des bouts de texte.
from scene import *; E = Ep("s059"); E.p("2", 4, cam="{ cam: […], vise: […], fov: 50 }", plus="…;", flou=2, amb="…", sub=[(avant, après)]); E.r(avant, après); E.fin()"""
import re
class Ep:
    def __init__(s, n): s.f = f"{n}/plans.ts"; s.t = open(s.f).read()
    def r(s, a, b, n=1): assert s.t.count(a) == n, (s.t.count(a), a[:100]); s.t = s.t.replace(a, b)
    def imp(s, noms):  # importe ce qui manque
        m = re.search(r"import \{([^}]*)\} from \"../moteur/short\"", s.t); L = [x.strip() for x in m[1].split(",")]; s.t = s.t[:m.start(1)] + " " + ", ".join(L + [n for n in noms.split() if n not in L]) + " " + s.t[m.end(1):]
    def _l(s, i, k): L = [m for m in re.finditer(r"^ *(?:plan|pl)\(.*$", s.t, re.M) if re.match(r' *(?:plan|pl)\("%s", %d,' % (i, k), m[0])]; assert len(L) == 1, (i, k, len(L)); return L[0]
    def p(s, i, k, cam=None, plus="", sub=(), flou=None, amb=None, corps=None):
        m = s._l(i, k); l = m[0]
        for a, b in sub: assert l.count(a) == 1, (i, k, l.count(a), a[:80]); l = l.replace(a, b)
        if (cam or plus) and re.search(r"\(s, u\) => (?!\{)", l): h, c = l.split("(s, u) => ", 1); l = h + "(s, u) => { const r = " + c.rstrip()[:-2] + "; void r; return r; });"
        if cam or plus: j = l.rindex("return "); e = l.rindex("; }"); l = l[:j] + plus + (" " if plus else "") + ("return " + cam if cam else l[j:e]) + l[e:]
        if flou: l = re.sub(r"(; \})(, \d+)?\);(\s*)$", rf"\1, {flou});\3", l)
        if amb: l = re.sub(r"(plan\(\"[^\"]*\", \d+, [\d.]+, )(\{.*?\}|\w+)(, \()", lambda q: q[1] + amb + q[3], l, count=1)
        if corps: l = corps
        s.t = s.t[:m.start()] + l + s.t[m.end():]
    def avant(s, i, k, code): m = s._l(i, k); s.t = s.t[:m.start()] + code + "\n" + s.t[m.start():]
    def son(s, l): f = s.f.replace("plans.ts", "son.py"); t = open(f).read(); l in t or open(f, "w").write(t.replace("\nmixe()", "\n" + l + "\nmixe()"))  # des bruits en plus, une seule fois
    def fin(s): open(s.f, "w").write(s.t)

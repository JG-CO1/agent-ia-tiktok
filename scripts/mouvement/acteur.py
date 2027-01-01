"""JOUER UNE SCÈNE — des acteurs posés par clés, avec un vrai corps (Gabriel, 29 déc. 2026 : « les mains rentrent dans le corps, les jambes vont pas droit, fais attention à tous les détails »).
  a = Acteur("mael", N, cles, ech=1.0)   cles : [(seconde, {x, z, cap, bas, dos, tour, cote, tete, regard, haut, gen, assis, G, D}, durée du geste)]
  les pas : un pied posé ne bouge plus ; l'autre se lève et va se poser devant. Les jambes ne sont jamais plus longues que le corps ne le permet.
  les mains et les avant-bras contournent le corps (boîtes du costume) ; le coude tourne autour de l'axe épaule-main jusqu'à être libre.
  a.attrape("D", points, poids)   la main va vraiment sur un point du monde (la main d'un autre, une épaule)
  controle(acteurs)               pire enfoncement des mains et des bras dans son corps et dans celui des autres, écart entre les troncs, glissement des pieds
  cuire(acteurs, fichier)         même format que duel.py"""
import base64, json, os
import numpy as np
from capture import FPS, J, PAR, REPOS, I
from duel import DT, de_vec, detors, vise, deux_os, pose, quat, ry, unit, lisse

ax = lambda a, i: de_vec(np.radians(a)[:, None] * np.eye(3)[i])
S = {"G": 1, "D": -1}
GABARIT = {"iris": "mael", "sami": "mael", "frere": "mael", "petite": "elma", "costaud": "minuit"}   # qui a le corps de qui
def boites(nom):
    """[(os, y0, y1, demi-largeur bas, haut, demi-profondeur bas, haut, z)] au repos"""
    tete = [("tete", 1.66, 2.12, .20, .20, .185, .185, 0)]
    return tete + {"mael": [("torse", 1.10, 1.62, .195, .20, .135, .135, 0), ("bassin", .92, 1.10, .185, .19, .125, .13, 0)], "elma": [("torse", 1.20, 1.62, .20, .20, .14, .14, 0), ("bassin", .72, 1.20, .255, .20, .18, .14, 0)],
        "minuit": [("torse", 1.06, 1.62, .19, .21, .135, .17, .02), ("bassin", .35, 1.06, .32, .19, .24, .14, 0)], "maman": [("torse", 1.10, 1.60, .185, .185, .125, .12, 0), ("bassin", .55, 1.10, .25, .19, .18, .13, 0)], "plume": [("torse", 1.15, 1.60, .21, .20, .16, .14, .01), ("bassin", .64, 1.15, .21, .21, .17, .17, .01)]}[GABARIT.get(nom, nom)]
# la vie : gestes humains (Universal Animation Library de Quaternius, CC0) rangés par Blender, voir scripts/blender/gestes.py ; VIE=0 les coupe
GESTES = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gestes.npz")); VIE = float(os.environ.get("VIE", "1"))
MARCHES = {"mael": ("Walk_Loop", "Jog_Fwd_Loop"), "elma": ("Walk_Loop", "Jog_Fwd_Loop"), "plume": ("Walk_Loop", "Walk_Loop"), "minuit": ("Walk_Formal_Loop", "Walk_Formal_Loop"), "maman": ("Walk_Formal_Loop", "Walk_Formal_Loop")}
FOULEE = {"Walk_Loop": 1.39, "Walk_Formal_Loop": 1.40, "Jog_Fwd_Loop": 4.87}   # mètres par tour, mesurés sur le pied posé
JAMBES = [a + g for a in ("cuisse", "jambe", "pied", "orteil") for g in "GD"]
nq = lambda q: q / np.linalg.norm(q, axis=-1, keepdims=True)
def melq(a, b, k): b = np.where((a * b).sum(-1, keepdims=True) < 0, -b, b); return nq(a * (1 - k) + b * k)
def mat(q): x, y, z, w = np.moveaxis(q, -1, 0); return np.moveaxis(np.array([[1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w)], [2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w)], [2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)]]), (0, 1), (-2, -1))
def geste(n, u):
    """le geste n en boucle, u en tours : rotations [N, 22, 4] et bassin [N, 3]"""
    q, h = GESTES[n + ".q"].astype(float), GESTES[n + ".h"].astype(float); k = len(q) - 1; x = (u % 1) * k; i = np.minimum(x.astype(int), k - 1); f = x - i; return melq(q[i], q[i + 1], f[:, None, None]), h[i] * (1 - f[:, None]) + h[i + 1] * f[:, None]
def flou(x, n): w = np.hanning(n + 2); w /= w.sum(); return np.convolve(np.pad(x, (n + 1) // 2, mode="edge"), w, "same")[(n + 1) // 2:][:len(x)]
class Marches:
    """un escalier le long de x : n marches (profondeur d, hauteur h), la première à x0, vers sens (1 ou -1)"""
    def __init__(s, x0, sens, d, h, n): s.x0, s.s, s.d, s.h, s.n = x0, sens, d, h, n
    def haut(s, p): return s.h * float(np.clip(np.floor(s.s * (p[0] - s.x0) / s.d) + 1, 0, s.n))
    def pente(s, x): return s.h * np.clip(s.s * (x - s.x0) / s.d + .5, 0, s.n)
    def pose(s, p): k = np.floor(s.s * (p[0] - s.x0) / s.d); return p if k < 0 or k >= s.n else np.array([s.x0 + s.s * s.d * (k + .45), p[1]])
REPOS_MAIN = {"mael": .335, "elma": .40, "minuit": .47, "maman": .37, "plume": .36}

class Acteur:
    def __init__(s, nom, N, cles, ech=1.0, marche=1.0, parle=(), marches=None):
        s.sol = marches   # un escalier : Marches(...) ; les pieds se posent au milieu des marches
        s.nom, s.N, s.e, s.B = nom, N, ech, boites(nom); s.manche = .115 if nom == "elma" else .075; t = s.t = np.arange(N) * DT; r = REPOS_MAIN[GABARIT.get(nom, nom)]; s.libre = np.zeros(N, bool)
        etat = dict(x=0., z=0., bas=0., dos=1.5, tour=0., cote=0., tete=0., regard=0., cap=0., haut=0., gen=0., assis=0., G=(r, .80, .03), D=(-r, .80, .03)); V = s.V = {}
        for k, v0 in etat.items():
            v0 = np.atleast_1d(np.array(v0, float)); X = np.tile(v0, (N, 1)); T0 = -9.0
            for T, d, al in sorted(cles, key=lambda c: c[0]):
                if k not in d: continue
                b = etat[k] if d[k] == "repos" else d[k]; b = np.atleast_1d(np.array(b, float)); dep = max(T0, T - al); m = t >= dep
                if not m.any(): continue
                u_ = np.clip((t - dep) / max(T - dep, 1e-3), 0, 1); q = lisse(u_)
                if k in "xz" and T - dep > 1: ra = min(.3, .45 / (T - dep)); q = np.where(u_ < ra, u_ * u_ / (2 * ra), np.where(u_ > 1 - ra, 1 - ra - (1 - u_) ** 2 / (2 * ra), u_ - ra / 2)) / (1 - ra)   # on lance, on tient sa vitesse, on freine
                X[m] = X[m][:1] * (1 - q[m, None]) + b * q[m, None]; T0 = T
            n = np.hanning(17); n /= n.sum(); V[k] = np.stack([np.convolve(np.pad(X[:, i], 8, mode="edge"), n, "valid") for i in range(X.shape[1])], 1)
        g = sum(map(ord, nom)); bruit = lambda f, p: .6 * np.sin(2 * np.pi * f * t + p + g) + .4 * np.sin(2 * np.pi * f * 1.73 * t + 2.1 * p + g)
        f = s.f = {k: v[:, 0] for k, v in V.items() if k not in "GD"}; f["dos"] = f["dos"] + .7 * np.sin(2 * np.pi * .27 * t + g); f["tete"] = f["tete"] + .9 * bruit(.21, 1); f["regard"] = f["regard"] + 1.6 * bruit(.16, 2); f["cote"] = f["cote"] + .7 * bruit(.12, 3); s.marche = marche; s.parle = parle; s.resout()
    def monde(s, p): b = s.base[:, None] if p.ndim == 3 else s.base; return b + s.e * (p - b)
    def local(s, p): b = s.base; return b + (p - b) / s.e
    def pas(s):
        """où est chaque pied, dans le monde ; hauteur, et tangage du pied"""
        f, e, N = s.f, s.e, s.N; h = np.stack([f["x"], f["z"]], 1); v = np.gradient(h, DT, axis=0); y = np.radians(f["cap"]); sp = np.linalg.norm(v, axis=1); c, si = np.cos(y), np.sin(y); d = .105 * e
        maison = {g: h + np.stack([c * d * q, -si * d * q], 1) for g, q in S.items()}; W = {g: np.zeros((N, 2)) for g in S}; Y = {g: np.zeros(N) for g in S}; A = {g: np.zeros(N) for g in S}; K = {g: np.zeros(N) for g in S}
        pos = {g: maison[g][0].copy() for g in S}; ang = {g: y[0] for g in S}; s.poses = []; vol = {g: None for g in S}; der = "D"; repos = 0; haut = s.sol.haut if s.sol else (lambda p: 0.); G = {g: np.zeros(N) for g in S}
        for i in range(N):
            for g in S:
                if vol[g]:
                    i0, i1, p0, p1, a0, a1, ht = vol[g]; u = min(1, (i - i0) / (i1 - i0)); q = u * u * (3 - 2 * u); W[g][i] = p0 * (1 - q) + p1 * q; A[g][i] = a0 * (1 - q) + a1 * q; Y[g][i] = ht * np.sin(np.pi * u) ** 1.2; K[g][i] = np.sin(np.pi * u) * (22 if u < .5 else -14) * min(1, ht / (.09 * e)); h0, h1 = haut(p0), haut(p1); G[g][i] = h0 + (h1 - h0) * lisse(np.clip(u * 1.7 if h1 > h0 else u * 1.7 - .7, 0, 1))
                    if u >= 1: pos[g], ang[g] = p1, a1; vol[g] = None; repos = i
                else: W[g][i] = pos[g]; A[g][i] = ang[g]; G[g][i] = haut(pos[g])
            if any(vol.values()) or f["haut"][i] > .02:
                if f["haut"][i] > .02:
                    for g in S: pos[g] = maison[g][i].copy(); ang[g] = y[i]; vol[g] = None; W[g][i] = pos[g]; A[g][i] = y[i]
                continue
            V_ = sp[i] / e; D_ = {g: np.linalg.norm(pos[g] - maison[g][min(N - 1, i + int(.10 * FPS))]) / e for g in S}; dy = {g: abs(y[min(N - 1, i + int(.12 * FPS))] - ang[g]) for g in S}
            seuil = .05 if V_ < .15 else .13; g = max(S, key=lambda q: D_[q] + .35 * dy[q])
            if V_ > .35 and D_["G"] > .1 and D_["D"] > .1: g = "G" if der == "D" else "D"
            if D_[g] > seuil or dy[g] > .42:
                dur = float(np.clip(.40 - .065 * V_, .17, .40)); i1 = min(N - 1, i + max(2, int(dur * FPS))); av = v[i1] * dur * .55; n_ = np.linalg.norm(av); av = av * min(1, .30 * e / n_) if n_ > 1e-6 else av
                vol[g] = (i, i1, pos[g].copy(), s.sol.pose(maison[g][i1] + av) if s.sol else maison[g][i1] + av, ang[g], y[i1], e * (.045 + .035 * min(2.5, V_) + .09 * VIE * float(lisse((V_ - 2) / 1.5)))); s.poses.append((i1, g)); der = g
        s.stance = {g: Y[g] < 1e-4 for g in S}; return W, {g: Y[g] + G[g] for g in S}, A, K
    def vie(s):
        """un humain dessous : la marche et la course suivent les pas déjà posés, à l'arrêt le corps respire, change d'appui, et parle avec les épaules"""
        f, N, t = s.f, s.N, s.t; g = sum(map(ord, s.nom)); c = np.radians(f["cap"]); v = (np.gradient(f["x"], DT) * np.sin(c) + np.gradient(f["z"], DT) * np.cos(c)) / s.e; bas = (1 - np.clip(f["gen"] * 2, 0, 1)) * (1 - np.clip(f["assis"] * 2, 0, 1)) * (f["haut"] < .02)
        va = flou(lisse((np.minimum(v, flou(v, 61)) - .3) / .5) * bas * (1 - lisse((np.abs(np.gradient(f["cap"], DT)) - 110) / 90)), 25) * VIE * s.marche; lent, vite = MARCHES[GABARIT.get(s.nom, s.nom)]; m = lisse((v - 1.1) / 2.4) * (lent != vite); amp = 1 - .24 * m
        u = np.cumsum(np.maximum(v, 0) / (amp * (FOULEE[lent] * (1 - m) + FOULEE[vite] * m))) * DT; a, b = geste(lent, u), geste(vite, u); pas = melq(a[0], b[0], m[:, None, None]); hp = (a[1] - GESTES[lent + ".h"].mean(0)) * (1 - m)[:, None] + (b[1] - GESTES[vite + ".h"].mean(0)) * m[:, None]
        # hauteur du pied le plus bas : le temps de vol de la course ; et quel pied porte
        pi = lambda n: (lambda y, x: np.stack([np.interp(x, np.arange(len(y)), y[:, q]) - y.min() for q in (0, 1)], 1))(GESTES[n + ".p"][..., 1].astype(float), (u % 1) * (len(GESTES[n + ".p"]) - 1))
        s.pieds = pi(lent) * (1 - m)[:, None] + pi(vite) * m[:, None]; s.jambes = melq(np.broadcast_to([0, 0, 0, 1.], pas.shape), pas, amp[:, None, None]); s.court = m * va
        cause = flou(np.clip(sum((lisse((t - x + .25) / .3) * (1 - lisse((t - y) / .4)) for x, y in s.parle), np.zeros(N)), 0, 1), 15); QI, HI = [], []
        for n in ("Idle_Loop", "Idle_Talking_Loop"):
            q, h = geste(n, (t + .37 * g) / (len(GESTES[n + ".q"]) / 30)); mo = mat(nq(GESTES[n + ".q"].astype(float).mean(0))); QI.append(quat(np.einsum("nkij,klj->nkil", mat(q), mo))); HI.append(h - GESTES[n + ".h"].mean(0))
        q = melq(QI[0], QI[1], cause[:, None, None]); h = HI[0] + (HI[1] - HI[0]) * cause[:, None]; k = ((1 - va) * (1.6 - .3 * cause))[:, None, None] * VIE; s.parole = mat(geste("Idle_Talking_Loop", (t + .37 * g) / (len(GESTES["Idle_Talking_Loop.q"]) / 30))[0])
        return va, cause * (1 - va) * VIE, mat(melq(np.broadcast_to([0, 0, 0, 1.], q.shape), q, k)) @ mat(melq(np.broadcast_to([0, 0, 0, 1.], pas.shape), pas, va[:, None, None])), hp[:, 1] * va + h[:, 1] * (1 - va) * VIE * bas
    def resout(s):
        f, N = s.f, s.N; W, Yp, Ap, Kp = s.pas(); va, cause, VI, dh = s.vie()
        # le poids : on se penche pour lancer, on se redresse pour freiner ; la tête part avant le corps ; on souffle après la course
        c_ = np.radians(f["cap"]); v_ = flou(np.gradient(f["x"], DT) * np.sin(c_) + np.gradient(f["z"], DT) * np.cos(c_), 31) / s.e; f["dos"] = f["dos"] + VIE * flou(np.clip(1.1 * np.gradient(v_, DT), -9, 11), 25) * (f["haut"] < .02); n_ = int(.16 * FPS); f["regard"] = f["regard"] + VIE * np.clip(flou(np.append(f["cap"][n_:], np.full(n_, f["cap"][-1])) - f["cap"], 21) * .55, -32, 32); so = np.zeros(N)
        for i in range(1, N): so[i] = max(s.court[i], so[i - 1] * np.exp(-DT / 2.6))
        so = so * (1 - va) * VIE; f["dos"] = f["dos"] + so * (5 + 3.2 * np.sin(2 * np.pi * 1.5 * s.t)); dh = dh + so * .008 * np.sin(2 * np.pi * 1.5 * s.t + .6)
        D = np.tile(np.eye(3), (N, 22, 1, 1)); cap = np.radians(f["cap"]); R = ry(cap)
        av = {g: ((W[g] - np.stack([f["x"], f["z"]], 1)) * np.stack([np.sin(cap), np.cos(cap)], 1)).sum(1) / s.e for g in S}; ec = np.clip(av["G"] - av["D"], -.7, .7) * (1 - f["gen"])
        for o, kd in (("dos1", .3), ("dos2", .6), ("torse", 1.), ("cou", 1.), ("tete", 1.), ("clavG", 1.), ("clavD", 1.)): D[:, I[o]] = ax((f["tour"] - 9 * ec * (1 - va)) * kd, 1) @ ax(f["dos"] * kd, 0) @ ax(f["cote"] * kd, 2)
        D[:, I["cou"]] = ax(f["tour"] * .35, 1) @ ax(f["dos"] * .7 + f["tete"] * .4, 0); D[:, I["tete"]] = ax(f["regard"], 1) @ ax(f["dos"] * .2 + f["tete"], 0) @ ax(f["cote"] * .4, 2)
        for o in ("bassin", "dos1", "dos2", "torse", "cou", "tete", "clavG", "clavD"): D[:, I[o]] = D[:, I[o]] @ (VI[:, I[o]] if o != "tete" else mat(melq(np.broadcast_to([0, 0, 0, 1.], (N, 4)), quat(VI[:, I[o]]), np.full((N, 1), .35 if s.nom == "minuit" else .75))))
        for g, q in S.items():
            D[:, I["bras" + g]] = D[:, I["torse"]] @ de_vec(np.radians(np.tile([[0, 0, -72. * q]], (N, 1)))); D[:, I["avb" + g]] = D[:, I["torse"]] @ ax(np.full(N, -30.), 0) @ de_vec(np.radians(np.tile([[0, 0, -72. * q]], (N, 1)))); D[:, I["main" + g]] = D[:, I["avb" + g]]
            for o, a in (("cuisse", -4.), ("jambe", 5.)): D[:, I[o + g]] = de_vec(np.radians(np.tile([[a, 0, 0.]], (N, 1))))
        s.base = np.stack([f["x"], np.zeros(N), f["z"]], 1); H = s.base.copy(); rampe = flou(s.sol.pente(f["x"]), 15) / s.e if s.sol else np.zeros(N); H[:, 1] = 1.02 - f["bas"] + f["haut"] + dh + rampe
        # les pieds dans le repère du corps (qui regarde +z), à genoux ou assis ils se replient
        Ri = R.transpose(0, 2, 1); but = {}
        for g, q in S.items():
            m = np.stack([W[g][:, 0], Yp[g] + .085 * s.e, W[g][:, 1]], 1); l = np.einsum("nij,nj->ni", Ri, s.local(m) - s.base); l[:, 1] += f["haut"]
            for w, p in ((f["gen"], (q * .115, .075, -.40)), (f["assis"], (q * .11, .085, .34))): w = np.clip(w, 0, 1)[:, None]; l = l * (1 - w) + np.array(p) * w
            but[g] = l
        LONG = sum(np.linalg.norm(REPOS[I[b + "G"]] - REPOS[I[a + "G"]]) for a, b in (("cuisse", "jambe"), ("jambe", "pied"))) * .994; hanche = REPOS[I["cuisseG"]] - REPOS[I["bassin"]]; plafond = H[:, 1].copy()
        for g, q in S.items(): dx = but[g][:, 0] - q * abs(hanche[0]); dz = but[g][:, 2] - hanche[2]; plafond = np.minimum(plafond, but[g][:, 1] + np.sqrt(np.maximum(LONG ** 2 - dx ** 2 - dz ** 2, .05)) - hanche[1])
        n = np.hanning(13); n /= n.sum(); H[:, 1] = np.minimum(H[:, 1], np.convolve(np.pad(np.minimum(H[:, 1], plafond), 6, mode="edge"), n, "valid")); H[:, 1] = np.minimum(H[:, 1], plafond + .002)
        L0 = np.zeros((N, 3)); L0[:, 1] = H[:, 1]
        for g in S: P = pose(D, L0); deux_os(D, P, I["cuisse" + g], I["jambe" + g], I["pied" + g], but[g], np.ones(N)); a = Ap[g] - cap; w = np.clip(f["gen"], 0, 1); D[:, I["pied" + g]] = ry(a * (1 - w)) @ ax(Kp[g] * (1 - w) + 72 * w, 0); D[:, I["orteil" + g]] = D[:, I["pied" + g]]
        if va.max() > .02:   # la marche et la course : les jambes du vrai geste, puis chaque pied porteur cloué au sol
            for o in JAMBES: D[:, I[o]] = mat(melq(quat(D[:, I[o]]), s.jambes[:, I[o]], va[:, None]))
            P = pose(D, L0); lo = np.minimum.reduce([P[:, I["pied" + g], 1] - .085 for g in S] + [P[:, I["orteil" + g], 1] - .03 for g in S]); dy = flou((s.pieds.min(1) * .9 - lo) * va, 9); H[:, 1] += dy; L0[:, 1] = H[:, 1]; P = pose(D, L0)
            for q, g in enumerate(S):
                k = I["pied" + g]; m = s.monde(s.base + np.einsum("nij,nj->ni", R, P[:, k])); st = (s.pieds[:, q] < .028) & (va > .6); b_ = np.flatnonzero(np.diff(np.r_[0, st, 0])); T, C = [], []
                for a, b in zip(b_[::2], b_[1::2]):
                    x = m[a:b, [0, 2]].mean(0) - m[a:b, [0, 2]]; x *= np.minimum(1, .26 * s.e / np.maximum(np.linalg.norm(x, axis=1), 1e-9))[:, None]; T += range(a, b); C += list(x)
                if not T: continue
                T = [max(0, T[0] - 14), *T, min(N - 1, T[-1] + 14)]; C = np.array([[0, 0], *C, [0, 0]]); m[:, 0] += va * np.interp(np.arange(N), T, C[:, 0]); m[:, 2] += va * np.interp(np.arange(N), T, C[:, 1])
                deux_os(D, P, I["cuisse" + g], I["jambe" + g], k, np.einsum("nji,nj->ni", R, s.local(m) - s.base), np.ones(N)); s.stance[g] = np.where(va > .002, st & (va > .98), s.stance[g])
        s.D, s.L0, s.H, s.R = D, L0, H, R
        for g, q in S.items():
            c = s.V[g].copy(); pres = np.clip(1 - np.linalg.norm(c - [q * REPOS_MAIN[GABARIT.get(s.nom, s.nom)], .80, .03], axis=1) / .15, 0, 1); c[:, 1] -= .85 * f["bas"] * pres; c[:, 2] += .16 * np.clip(f["gen"], 0, 1) * pres; bas_ = np.clip((1.02 - c[:, 1]) / .15, 0, 1) * (1 - np.clip(f["gen"], 0, 1)) * (1 - np.clip(f["assis"], 0, 1)); c[:, 2] -= q * .42 * ec * bas_ * (1 - va); c[:, 1] += f["haut"] + rampe   # debout sur un toit, les mains montent avec lui
            # la main que le geste humain donnerait, portée par notre torse ; elle ne sert que si les clés n'ont rien demandé à cette main
            M = D[:, I["torse"]] @ VI[:, I["torse"]].transpose(0, 2, 1); os_ = lambda A: np.einsum("nij,nj->ni", M, np.einsum("nij,j->ni", A[:, I["bras" + g]], REPOS[I["avb" + g]] - REPOS[I["bras" + g]]) + np.einsum("nij,j->ni", A[:, I["avb" + g]], REPOS[I["main" + g]] - REPOS[I["avb" + g]]))
            hu = pose(D, L0)[:, I["bras" + g]] + os_(VI); c += (hu - c) * (va * pres)[:, None]
            if s.nom != "minuit": M = D[:, I["torse"]] @ s.parole[:, I["torse"]].transpose(0, 2, 1); c += (pose(D, L0)[:, I["bras" + g]] + os_(s.parole) - c) * (.8 * cause * pres * (1 - np.clip(f["gen"] + f["assis"], 0, 1)))[:, None]   # les mains parlent aussi
            s.bras(g, c)
        s.finit()
    def droit(s):
        """les bras sans vrille : le bras part du torse, l'avant-bras plie comme une charnière. La place des os ne change pas, la manche ne se tord plus."""
        P = pose(s.D, s.L0); T = s.D[:, I["torse"]]
        for g in S:
            e, c, m = I["bras" + g], I["avb" + g], I["main" + g]; u, f = P[:, c] - P[:, e], P[:, m] - P[:, c]; r1, r2 = REPOS[c] - REPOS[e], REPOS[m] - REPOS[c]; T1 = T @ de_vec(np.radians(np.tile([[0, 0, -72. * S[g]]], (s.N, 1)))); A = vise(np.einsum("nij,j->ni", T1, r1), u) @ T1; B = vise(np.einsum("nij,j->ni", A, r2), f) @ A; s.D[:, e], s.D[:, c], s.D[:, m] = A, B, B
    def finit(s): s.droit(); s.Dm = s.R[:, None] @ s.D; s.P = pose(s.Dm, s.H)
    # -------------------------------------------------------------- le corps, en boîtes
    def sonde(s, p, r=0.0, sauf=()):
        """profondeur (>0 : dedans) des points p [n, k, 3] (repère du corps) dans les boîtes, et de quel côté sortir (repère du corps)"""
        P = pose(s.D, s.L0); best = np.full(p.shape[:2], -9.); sort = np.zeros(p.shape)
        for o, y0, y1, l0, l1, d0, d1, zc in s.B:
            if o in sauf: continue
            Ro = s.D[:, I[o]]; q = np.einsum("nji,nkj->nki", Ro, p - P[:, None, I[o]]) + REPOS[I[o]]; u = np.clip((q[..., 1] - y0) / (y1 - y0), 0, 1); lx = l0 + (l1 - l0) * u + r; lz = d0 + (d1 - d0) * u + r
            ex, ez = lx - np.abs(q[..., 0]), lz - np.abs(q[..., 2] - zc); ey = np.minimum(q[..., 1] - y0 + r, y1 + r - q[..., 1]); prof = np.minimum(np.minimum(ex, ez), ey)
            cotex = ex < ez; d = np.zeros_like(q); d[..., 0] = np.where(cotex, np.where(q[..., 0] >= 0, 1, -1) * ex, 0); d[..., 2] = np.where(cotex, 0, np.where(q[..., 2] - zc >= -.03, 1, -1) * ez); d = np.einsum("nij,nkj->nki", Ro, d); m = prof > best; best = np.where(m, prof, best); sort = np.where(m[..., None], d, sort)
        return best, sort
    def bras(s, g, but):
        """la main va sur `but` (repère du corps) en contournant le corps"""
        q, N = S[g], s.N; b = but.copy()
        ep0 = pose(s.D, s.L0)[:, I["bras" + g]]; dmin = .43 if s.nom == "elma" else .35
        for tour, l in enumerate((21, 13, 7, 3)):   # pousser dehors, lisser, repousser : la main fait le tour au lieu de couper à travers
            for _ in range(4): pr, d = s.sonde(b[:, None], (.15 if s.nom == "elma" else .115) - .008 * tour); k = pr[:, 0] > 0; b[k] += d[k, 0] * 1.02
            v = b - ep0; dl = np.linalg.norm(v, axis=1, keepdims=True); b = ep0 + v * np.maximum(1, dmin / np.maximum(dl, 1e-6))   # le coude ne se casse pas en deux
            n = np.hanning(l + 2); n /= n.sum(); b = np.stack([np.convolve(np.pad(b[:, i], (l + 1) // 2, mode="edge"), n, "valid") for i in range(3)], 1)
        ep, co, ma = I["bras" + g], I["avb" + g], I["main" + g]; garde = s.D[:, [ep, co]].copy()
        for tour in range(5):
            s.D[:, [ep, co]] = garde; P = pose(s.D, s.L0); deux_os(s.D, P, ep, co, ma, b, np.ones(N)); P = pose(s.D, s.L0); e, c, m = P[:, ep], P[:, co], P[:, ma]; axe = unit(m - e); A = np.arange(-90, 91, 10); cout = np.zeros((N, len(A)))
            for j, a in enumerate(A):
                c1 = e + np.einsum("nij,nj->ni", de_vec(axe * np.radians(a)), c - e); pts = np.stack([c1, c1 * .7 + m * .3, c1 * .4 + m * .6, m, m + unit(m - c1) * .09, c1 * .6 + e * .4, c1 * .35 + e * .65], 1); pr, _ = s.sonde(pts, s.manche); cout[:, j] = np.maximum(pr, 0).sum(1) * 40 + np.maximum(0, abs(a) - 20) / 90 * .6
            w = np.hanning(25); w /= w.sum(); cout = np.stack([np.convolve(np.pad(cout[:, j], 12, mode="edge"), w, "valid") for j in range(len(A))], 1); a = A[cout.argmin(1)].astype(float); w = np.hanning(37); w /= w.sum(); a = np.convolve(np.pad(a, 18, mode="edge"), w, "valid"); r = de_vec(axe * np.radians(a)[:, None])
            for o in (ep, co): s.D[:, o] = r @ s.D[:, o]
            s.D[:, ma] = s.D[:, co]
            P = pose(s.D, s.L0); c, m = P[:, co], P[:, ma]; pts = np.stack([c * .6 + m * .4, m, m + unit(m - c) * .09], 1); pr, d = s.sonde(pts, .055); k = pr.argmax(1); r_ = np.arange(N); mal = pr[r_, k] > 0
            if not mal.any(): break
            dep = np.where(mal[:, None], d[r_, k], 0) * 1.5; w = np.hanning(31); dep = np.stack([np.convolve(np.pad(dep[:, i], 15, mode="edge"), w / w.max() / 6, "valid") for i in range(3)], 1); n_ = np.linalg.norm(dep, axis=1, keepdims=True); b = b + dep * np.minimum(1, .06 / np.maximum(n_, 1e-9))
    def main(s, g):
        """le milieu du poing, dans le monde"""
        return s.monde(s.P[:, I["main" + g]] + s.Dm[:, I["main" + g]] @ np.array([S[g] * .085, 0, 0]))
    def point(s, os, p): return s.monde(s.P[:, I[os]] + s.Dm[:, I[os]] @ (np.array(p) - REPOS[I[os]]))
    def attrape(s, g, pts, w):
        """pts [N, 3] dans le monde ; w [N] 0..1"""
        m = s.P[:, I["main" + g]]; L = s.local(pts); L[:, 1] = pts[:, 1] / s.e; ep = s.P[:, I["bras" + g]]; L = L - unit(L - ep) * .085; b = m * (1 - w[:, None]) + L * w[:, None]; s.bras(g, np.einsum("nji,nj->ni", s.R, b - s.base)); s.finit()

def fenetre(t, a, b, f=.25): return lisse((t - a) / f + 1) * (1 - lisse((t - b) / f))
def controle(cs, t0=0.0, visible=None, seuil=.02):
    ok = True
    for a in cs:
        vu = np.ones(a.N, bool) if visible is None else visible(a.nom, a.t + t0)
        for g in S:
            Pl = pose(a.D, a.L0); c, m = Pl[:, I["avb" + g]], Pl[:, I["main" + g]]; pts = np.stack([c * .6 + m * .4, m, m + unit(m - c) * .09], 1); pr, _ = a.sonde(pts, .045); x = np.where(vu, pr.max(1), -1); i = x.argmax()
            if x[i] > seuil: ok = False; print(f"  {a.nom} bras {g} dans son corps : {100 * x[i]:.0f} cm à {a.t[i] + t0:.2f} s ({100 * (x > seuil).mean():.1f} % du temps)")
            W = a.monde(a.P[:, I["pied" + g]]); v = np.linalg.norm(np.diff(W[:, [0, 2]], axis=0), axis=1) / DT; pose_ = a.stance[g][1:] & a.stance[g][:-1] & vu[1:] & (a.f["gen"][1:] < .01) & (a.f["assis"][1:] < .01) & (a.f["haut"][1:] < .01)
            if pose_.any() and np.percentile(v[pose_], 99) > .12: i = np.where(pose_, v, 0).argmax(); ok = False; print(f"  {a.nom} pied {g} glisse : {v[i]:.2f} m/s à {a.t[i] + t0:.2f} s")
        for b in cs:
            if a is b: continue
            vb = vu & (np.ones(a.N, bool) if visible is None else visible(b.nom, b.t + t0))
            for g in S:
                w = a.monde(np.stack([a.P[:, I["main" + g]], a.P[:, I["main" + g]] * .5 + a.P[:, I["avb" + g]] * .5], 1)); l = np.stack([b.local(w[:, j]) for j in range(2)], 1); l[..., 1] = w[..., 1] / b.e; l = np.einsum("nji,nkj->nki", b.R, l - b.base[:, None]); pr, _ = b.sonde(l, .03); x = np.where(vb, pr.max(1), -1); i = x.argmax()
                if x[i] > seuil: ok = False; print(f"  {a.nom} main {g} dans {b.nom} : {100 * x[i] * b.e:.0f} cm à {a.t[i] + t0:.2f} s ({100 * (x > seuil).mean():.1f} % du temps)")
            if a.nom < b.nom:
                d = np.linalg.norm((a.base - b.base)[:, [0, 2]], axis=1) - .20 * a.e - .20 * b.e; d = np.where(vb, d, 9); i = d.argmin()
                if d[i] < 0: ok = False; print(f"  {a.nom} et {b.nom} se traversent : {100 * d[i]:.0f} cm à {a.t[i] + t0:.2f} s")
    print("  corps propres" if ok else "  à corriger"); return ok
def cuire(cs, sortie, coups=(), plus=None):
    o = {"fps": FPS, "os": J, "parents": PAR, "repos": REPOS.round(4).tolist(), "coups": list(coups), "reperes": {}, "pistes": {}, **(plus or {})}
    for a in cs:
        q = quat(a.Dm)
        for i in range(1, len(q)): q[i] = np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])
        o["pistes"][a.nom] = {"n": len(q), "q": base64.b64encode(np.clip(np.round(q * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(a.H * 1000).astype("<i2").tobytes()).decode()}
    json.dump(o, open(sortie, "w")); print("cuit :", sortie.split("/")[-1])
if __name__ == "__main__":   # essai : une marche, un demi-tour, à genoux ; les défauts doivent rester sous les seuils
    a = Acteur("mael", 8 * FPS, [(2.5, dict(x=3.0, cap=90), 2.2), (3.5, dict(cap=0), .5), (4.2, dict(G=(0, 1.2, 0), D=(0, 1.1, 0)), .4), (5.5, dict(G="repos", D="repos"), .4), (6.5, dict(gen=1, bas=.5, dos=20), .6)]); assert controle([a]); print("genou, hauteur :", a.P[-1, I["jambeG"], 1].round(2), "bassin", a.H[-1, 1].round(2))

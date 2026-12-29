"""MOUVEMENT — compose un combat : des captures enchaînées sans saut, des pieds qui tiennent au sol, des coups qui touchent vraiment, des corps qui encaissent (physique) et qui volent (chute libre).
 c = Combattant("mael", (x, z), angle) ; c.joue(clip, [(T, t dans le clip), …], vers=…, ancre=…) ; coup(T, attaquant, défenseur, …) ; cuire([...], fichier)
 T = secondes du combat. Le montage (arrêts, ralentis) se fait après : cuire() ne connaît que le temps du combat."""
import json
import numpy as np
from capture import *
from jambes import pietine, poids, rebond

DT = 1 / FPS; G = I["orteilG"], I["orteilD"]
def lisse(x): x = np.clip(x, 0, 1); return x * x * (3 - 2 * x)
def u2(a): return np.array([np.sin(a), 0, np.cos(a)])            # angle -> direction (0 = +z, pi/2 = +x)
def ang(v): return np.arctan2(v[..., 0], v[..., 2])
def tourne(d): return (d + np.pi) % (2 * np.pi) - np.pi
def devant(D): v = D[..., I["bassin"], :, 2] + D[..., I["torse"], :, 2]; return ang(v)
def couche(D): v = -(D[..., I["bassin"], :, 1] + D[..., I["torse"], :, 1]); return ang(v)   # sur le dos : la direction des pieds
def cap(clip, t, vers): D, _ = capture(clip); return vers - float(devant(D[int(t * FPS)]))   # l'angle qui fait regarder `vers` à l'instant t du clip
def inertie(x0, v0, t, duree): w = 6 / duree; return (x0 + (v0 + w * x0) * t) * np.exp(-w * t)
def lis(X, f):
    f = np.clip(f, 0, len(X) - 1.001); i = f.astype(int); k = (f - i).reshape((-1,) + (1,) * (X.ndim - 1)); return X[i] * (1 - k) + X[i + 1] * k


class Combattant:
    def __init__(s, nom, xz, vers, duree):
        s.nom, s.N = nom, int(duree * FPS) + 1; s.D = np.tile(np.eye(3), (s.N, 22, 1, 1)); s.H = np.zeros((s.N, 3)); s.pied = np.zeros((s.N, 2)); s.fin = None; s.depart = (np.array([xz[0], 0, xz[1]], float), vers); s.chocs = []; s.libre = []; s.glisse = np.zeros(s.N); s.vrilles = []; s.ik = []; s.plis = []; s.mains = []; s.vols = []; s.danses = []

    def joue(s, clip, cles, vers=None, ancre=None, mir=False, fondu=0.24, yaw=None, sol=0.0, coupe=False, dos=False):
        """cles [(T, t du clip)] ; ancre (T, "poingD"|"poingG"|"piedD"|"piedG"|"tete"|"bassin", (x, z)) ; vers : direction (radians) du coup à l'ancre, sinon du corps."""
        D, H = capture(clip)
        if mir: D, H = miroir(D, H)
        P0 = pose(D, H); vit = np.stack([np.linalg.norm(np.gradient(P0[:, g], DT, axis=0), axis=1) for g in G], 1); haut = np.stack([P0[:, g, 1] for g in G], 1); pose_au_sol = ((vit < 0.55) & (haut < 0.10)).astype(float)
        T0, T1 = cles[0][0], cles[-1][0]; i0 = int(round(T0 * FPS)); Tx = np.arange(i0 - 1, s.N) * DT; cx = np.interp(Tx, [c[0] for c in cles], [c[1] for c in cles]); pas = (cles[-1][1] - cles[-2][1]) / (cles[-1][0] - cles[-2][0]); p0 = (cles[1][1] - cles[0][1]) / (cles[1][0] - cles[0][0]); cx = np.where(Tx > T1, cles[-1][1] + (Tx - T1) * min(pas, 1), cx); cx = np.where(Tx < T0, cles[0][1] + (Tx - T0) * p0, cx)
        k = np.ones(7) / 7; cx = np.convolve(np.pad(cx, 3, mode="edge"), k, "valid"); f = cx * FPS; Q = quat(D); i = np.clip(f, 0, len(Q) - 1.001).astype(int); a = (np.clip(f, 0, len(Q) - 1.001) - i)[:, None, None]; qa, qb = Q[i], Q[i + 1]; qb = np.where((qa * qb).sum(-1, keepdims=True) < 0, -qb, qb); Dn = mat(qa * (1 - a) + qb * a); Hn = lis(H, f) + [0, sol, 0]; pn = lis(pose_au_sol, f)
        ia = 0 if ancre is None else int(round(ancre[0] * FPS)) - (i0 - 1); lib = max(i0 - 1, 0)
        prec = (s.D[max(i0 - 1, 0):i0 + 1], s.H[max(i0 - 1, 0):i0 + 1]) if s.fin is not None and i0 > 0 and not coupe else None
        # orientation finale
        if yaw is not None: phi = yaw
        elif vers is None: phi = float(tourne(devant(prec[0][1]) - devant(Dn[1]))) if prec else s.depart[1] - float(devant(Dn[1]))
        elif ancre and ancre[1] not in ("tete", "bassin", "torse"): pt = membre(Dn[ia:ia + 1], pose(Dn[ia:ia + 1], Hn[ia:ia + 1]), ancre[1])[0] - Hn[ia]; phi = vers - float(ang(pt))
        else: phi = vers - float(devant(Dn[ia if ancre else min(len(Dn) - 1, 1 + int(0.25 * FPS))]))
        R = ry(phi)
        if ancre: pt = membre(Dn[ia:ia + 1], pose(Dn[ia:ia + 1], Hn[ia:ia + 1]), ancre[1])[0]; ref = pt; but = np.array([ancre[2][0], 0, ancre[2][1]])
        else: ref = Hn[1]; but = prec[1][1] * [1, 0, 1] if prec else s.depart[0]
        W = np.einsum("ij,nj->ni", R, (Hn - ref) * [1, 0, 1]) + but; W[:, 1] = Hn[:, 1]; t = np.maximum(Tx - T0, 0); psi = np.zeros(len(Tx))
        if prec:
            av = couche if dos else devant; dps = float(tourne(av(prec[0][1]) - av(R @ Dn[1]))); dur = 0.45 if ancre is None else np.clip((ancre[0] - T0) * 0.9, 0.2, 0.6); psi = inertie(dps, 0, t, dur)
            x0 = prec[1][1] - W[1]; v0 = np.clip(((prec[1][1] - prec[1][0]) - (W[1] - W[0])) / DT, -7, 7); dx = np.clip((ancre[0] - T0) * 1.0, 0.25, 0.9) if ancre else 0.3; W = W + inertie(x0, v0, t[:, None], dx) * [1, 0, 1] + inertie(x0, v0, t[:, None], 0.25) * [0, 1, 0]
            if np.linalg.norm((x0 * [1, 0, 1])) > 0.7: print(f"  {s.nom} {T0:.2f}s {clip} : décalage x {-x0[0]:+.2f} z {-x0[2]:+.2f} ; de x = {prec[1][1][0]:.2f} vers {W[ia][0] - inertie(x0, v0, t[ia], dx)[0]:.2f}")
        Dn = np.einsum("nij,nkjl->nkil", ry(phi + psi), Dn)
        if prec: o0 = vers_vec(prec[0][1] @ Dn[1].transpose(0, 2, 1)); o1 = vers_vec(prec[0][0] @ Dn[0].transpose(0, 2, 1)); vo = np.clip((o0 - o1) / DT, -12, 12); Dn = de_vec(inertie(o0[None], vo[None], t[:, None, None], fondu)) @ Dn
        s.D[i0:], s.H[i0:], s.pied[i0:] = Dn[1:], W[1:], pn[1:]; s.fin = i0; return s

    def recule(s, T, v, tau=0.22, glisse=0.5):
        """le coup le pousse : décalage v = (dx, dz), en freinant."""
        i = int(T * FPS); t = np.arange(s.N - i) * DT; k = 1 - np.exp(-t / tau); s.H[i:] += np.array([v[0], 0, v[1]]) * k[:, None]; s.glisse[i:i + int(glisse * FPS)] = 1; return s
    def choc(s, T, imp, souple=0.75, duree=0.45, vrille=0.0, torsion=0.0, monte=0.0):
        """imp {articulation: vitesse (x, y, z)} ; souple 0..1 : le corps lâche ; vrille : la tête tourne ; torsion : le buste tourne"""
        s.chocs.append((T, {a: np.array(b, float) for a, b in imp.items()}, souple, duree)); s.vrilles.append((T, vrille, torsion)); return s
    def vole(s, T, T2, V, vrille=0.0, obs=()):
        """décollé du sol : la chute est calculée tout de suite, la suite du combat repart de là où le corps est tombé."""
        i0, it, i1 = int(round((T - 0.25) * FPS)), int(round(T * FPS)), int(round(T2 * FPS)) + 2; c = Combattant(s.nom, (0, 0), 0, 1); c.N = i1 - i0; q = T - i0 * DT; c.libre = [(q, None, 0, None)]; c.chocs = [(q, {a: np.array(b, float) for a, b in V.items()}, 0.9, 1.0)]; c.vrilles = [(q, vrille, 0)]
        D, H = physique(c, s.D[i0:i1].copy(), s.H[i0:i1].copy(), obs); s.D[it:i1], s.H[it:i1] = D[it - i0:], H[it - i0:]; s.D[i1:], s.H[i1:] = D[-1], H[-1]; s.pied[it:] = 0; s.fin = it; s.vols.append((T, T2)); print(f"  {s.nom} décolle {T:.2f}s, monte à {H[it - i0:, 1].max():.2f} m, retombe en x = {H[-1, 0]:.2f} (parti de {H[it - i0, 0]:.2f}), poitrine {'au ciel' if D[-1, I['torse']][1, 2] > 0 else 'au sol'}"); return s
    def plie(s, T, deg, bas=0.0, monte=0.12, garde=0.3, lache=0.45, cote=0.0):
        """il se plie de `deg` degrés sur la douleur, les genoux cèdent de `bas` mètres ; cote : penche vers sa gauche (+) ou sa droite (−)."""
        s.plis.append((T, np.radians(deg), bas, monte, garde, lache, np.radians(cote))); return s
    def tient(s, T0, T1, main, ou, fondu=0.2):
        """la main va là où ça fait mal : "cotes", "ventre", "joue"."""
        s.mains.append((T0, T1, main, ou, fondu)); return s
    def tombe(s, T, retour=None, remonte=0.6, ton=None): s.libre.append((T, retour, remonte, ton)); return s
    def danse(s, T0, T1, cadence=2.3, bas=0.075):
        """le jeu de jambes entre T0 et T1 (voir jambes.py)."""
        s.danses.append((T0, T1, cadence, bas)); return s
    def pose_cles(s, cles, vers):
        """la statue : un corps droit, posé par clés (jamais une capture). cles [(T, {x, z, bas, dos, tour, cote, tete, regard, G, D}, allure)] ;
        G, D : où va la main, dans le repère du corps qui regarde +z ; allure > 1 : le geste part tard et claque."""
        t = np.arange(s.N) * DT; V = {}; etat = dict(x=0.0, z=0.0, bas=0.0, dos=0.0, tour=0.0, cote=0.0, tete=0.0, regard=0.0, cap=0.0, haut=0.0, pli=0.0, gen=0.0, pas=0.0, G=(0.27, 0.80, 0.05), D=(-0.27, 0.80, 0.05))
        for k, v0 in etat.items():
            v0 = np.atleast_1d(np.array(v0, float)); X = np.tile(v0, (s.N, 1)); T0, p = -1.0, v0
            for T, d, al in cles:
                if k not in d: continue
                b = np.atleast_1d(np.array(d[k], float)); dep = max(T0, T - al); q = lisse((t - dep) / max(T - dep, 1e-3)) ** (1.0 if al > 0.4 else 1.5); m = t >= dep; X[m] = (X[m][:1] if m.any() else p) * (1 - q[m, None]) + b * q[m, None]; T0, p = T, b
            n = np.hanning(9); n /= n.sum(); V[k] = np.stack([np.convolve(np.pad(X[:, i], 4, mode="edge"), n, "valid") for i in range(X.shape[1])], 1)
        r = 0.6 * np.sin(t * 1.9); f = lambda k: V[k][:, 0]; ax = lambda a, i: de_vec(np.radians(a)[:, None] * np.eye(3)[i]); D = np.tile(np.eye(3), (s.N, 22, 1, 1)); Y = ry(float(vers) + np.radians(f("cap")))
        for o, kd in (("dos1", 0.3), ("dos2", 0.6), ("torse", 1.0), ("cou", 1.0), ("tete", 1.0), ("clavG", 1.0), ("clavD", 1.0)): D[:, I[o]] = ax(f("tour") * kd, 1) @ ax((f("dos") + r) * kd, 0) @ ax(f("cote") * kd, 2)
        D[:, I["cou"]] = ax(f("tour") * 0.35, 1) @ ax(f("dos") * 0.7 + f("tete") * 0.4, 0); D[:, I["tete"]] = ax(f("regard"), 1) @ ax(f("dos") * 0.2 + f("tete"), 0) @ ax(f("cote") * 0.4, 2)
        for g, q in (("G", 1), ("D", -1)):
            D[:, I["bras" + g]] = D[:, I["torse"]] @ de_vec(np.radians(np.tile([[0, 0, -70.0 * q]], (s.N, 1)))); D[:, I["avb" + g]] = D[:, I["torse"]] @ ax(np.full(s.N, -25.0), 0) @ de_vec(np.radians(np.tile([[0, 0, -70.0 * q]], (s.N, 1)))); D[:, I["main" + g]] = D[:, I["avb" + g]]
            for o, a in (("cuisse", -3.0), ("jambe", 4.0)): D[:, I[o + g]] = de_vec(np.radians(np.tile([[a, 0, 5.0 * q]], (s.N, 1))))
        H = np.zeros((s.N, 3)); H[:, 1] = 1.005 - f("bas"); P = pose(D, H)
        for g in "GD": deux_os(D, P, I["bras" + g], I["avb" + g], I["main" + g], V[g], np.ones(s.N)); D[:, I["main" + g]] = D[:, I["avb" + g]]; P = pose(D, H)
        for g, q in (("G", 1), ("D", -1)): deux_os(D, P, I["cuisse" + g], I["jambe" + g], I["pied" + g], np.array([q * 0.17, 0.085, 0.03 * q]) + f("pli")[:, None] * np.array([q * 0.10, 0.42 if g == "G" else 0.20, 0.30 if g == "G" else -0.28]) + f("gen")[:, None] * np.array([0, 0.03, -0.42]) + np.stack([0 * t, 0.07 * np.maximum(0, np.sin(f("pas") * 2 * np.pi + (0 if g == "G" else np.pi))), 0.2 * np.cos(f("pas") * 2 * np.pi + (0 if g == "G" else np.pi)) * np.clip(np.abs(np.gradient(f("pas"), DT)) / 0.8, 0, 1)], 1), np.ones(s.N))
        s.D = Y[:, None] @ D; s.H = np.stack([s.depart[0][0] + f("x"), H[:, 1] + f("haut"), s.depart[0][2] + f("z")], 1); s.pied[:] = (f("haut") < 0.02)[:, None]; s.fin = 0; return s
    def a(s, T): i = min(int(round(T * FPS)), s.N - 1); D, H = s.D[i:i + 1], s.H[i:i + 1]; return D, pose(D, H)
    def xz(s, T): h = s.H[min(int(round(T * FPS)), s.N - 1)]; return h[0], h[2]


def membre(D, P, m):
    if m in ("tete", "bassin", "torse"): return P[:, I[m]]
    k = m[-1]
    if m.startswith("poing"): return P[:, I["main" + k]] + D[:, I["main" + k]] @ np.array([0.085 if k == "G" else -0.085, 0, 0])
    if m.startswith("genou"): return P[:, I["jambe" + k]]
    return P[:, I["pied" + k]] + D[:, I["pied" + k]] @ np.array([0, -0.03, 0.07])
def cible(d, T, ou, u):
    D, P = d if isinstance(d, tuple) else d.a(T); D, P = D[0], P[0]
    if ou == "face": return P[I["tete"]] + D[I["tete"]] @ [0, 0.15, 0.02] - u * 0.235
    if ou == "menton": return P[I["tete"]] + D[I["tete"]] @ [0, 0.06, 0.05] - u * 0.16 - np.array([0, 0.13, 0])
    if ou == "ventre": return P[I["dos2"]] - u * 0.2
    if ou == "cotes": return (P[I["dos2"]] + P[I["torse"]]) / 2 - u * 0.2
    if ou == "nuque": return P[I["tete"]] + D[I["tete"]] @ [0, 0.36, -0.02] - u * 0.09
    if ou.startswith("doigt"): g = ou[-1]; return P[I["main" + g]] + D[I["main" + g]] @ [0.28 if g == "G" else -0.28, 0, 0]   # le bout du doigt tendu
    if ou == "garde": return (P[I["mainG"]] + P[I["mainD"]]) / 2 - u * 0.07
    raise KeyError(ou)

ECH, FIGE, BRAS_SEUL, LIBRE = {}, set(), set(), [1e9]   # taille à l'écran d'un combattant (Minuit : 1,32), et ceux qui frappent sans bouger les pieds
def grand(n, h, p): e = ECH.get(n, 1.0); b = np.array([h[0], 0, h[2]]); return b + e * (p - b)   # du squelette au monde
def petit(n, h, p): e = ECH.get(n, 1.0); b = np.array([h[0], 0, h[2]]); return b + (p - b) / e
COUPS = []
def coup(T, att, dfn, m, ou, clip, cles, dir=None, mir=False, force=1.0, decale=(0, 0, 0), touche=True, fondu=0.24, ik=0.13):
    """m du clip atteint `ou` sur le défenseur à l'instant T (le défenseur doit déjà avoir sa piste). dir : direction du coup (radians)."""
    if dir is None: a, b = np.array(att.xz(T - 0.3)), np.array(dfn.xz(T)); dir = float(np.arctan2(b[0] - a[0], b[1] - a[1]))
    u = u2(dir); c = grand(dfn.nom, np.array([dfn.xz(T)[0], 0, dfn.xz(T)[1]]), cible(dfn, T, ou, u)) + decale; att.joue(clip, cles, vers=dir, ancre=(T, m, (c[0], c[2])), mir=mir, fondu=fondu)
    co = dict(T=T, qui=att.nom, sur=dfn.nom, m=m, ou=ou, p=[round(float(x), 3) for x in c], u=[round(float(x), 3) for x in u], force=force, touche=touche); COUPS.append(co); att.ik.append((T, m, np.array(decale, float), ik if touche else 0, dfn.nom, ou, u, co)); return u


def _lignee(k): return [k] + (_lignee(PAR[k]) if PAR[k] >= 0 else [])
SUITE = {j: [k for k in range(22) if j in _lignee(k)] for j in range(22)}   # une articulation et tout ce qu'elle porte
def plis(c, D, H):
    """la douleur plie le dos et les genoux, par-dessus le mouvement."""
    t = np.arange(len(H)) * DT
    for T, a, bas, mo, ga, la, co in c.plis:
        k = lisse((t - T) / mo) * (1 - lisse((t - T - mo - ga) / la)); x, z = D[:, I["bassin"]][:, :, 0].copy(), D[:, I["bassin"]][:, :, 2].copy()
        for o, p in (("dos1", 0.3), ("dos2", 0.35), ("torse", 0.35), ("cou", -0.18), ("tete", -0.42)): R = de_vec((a * p * k)[:, None] * x - (co * p * k)[:, None] * z); q = SUITE[I[o]]; D[:, q] = R[:, None] @ D[:, q]
        H[:, 1] -= bas * k
    P = pose(D, H); m = np.maximum(0.27 - (P[:, I["tete"]] + D[:, I["tete"]] @ np.array([0, 0.22, 0]))[:, 1], 0) * (c.w > 0.99)   # plié, mais le front ne touche pas le sol
    if m.max() > 0: x = D[:, I["bassin"]][:, :, 0].copy(); R = de_vec(-(enveloppe(m, 0.16) / 0.5)[:, None] * x); q = SUITE[I["dos1"]]; D[:, q] = R[:, None] @ D[:, q]
MAL = {"cotes": ("dos2", (0.17, 1.30, 0.075)), "ventre": ("dos2", (0.04, 1.23, 0.17)), "joue": ("tete", (0.215, 1.77, 0.12))}
def mains(c, D, H):
    t = np.arange(len(H)) * DT
    for T0, T1, m, ou, f in c.mains:
        o, p = MAL[ou]; p = np.array(p) * [1 if m == "G" else -1, 1, 1]; k = lisse((t - T0) / f) * (1 - lisse((t - T1) / f)); P = pose(D, H); a, b, d = I["bras" + m], I["avb" + m], I["main" + m]; but = P[:, I[o]] + np.einsum("nij,j->ni", D[:, I[o]], p - REPOS[I[o]]); n = unit(but - P[:, I[o]]); ep = unit(P[:, a] - but); but = but + 0.05 * n + 0.04 * ep; ext = D[:, d].copy(); deux_os(D, P, a, b, d, but, k)
        D[:, d] = de_vec(vers_vec(D[:, b] @ ext.transpose(0, 2, 1)) * k[:, None]) @ ext
# ------------------------------------------------------------------ jambes et bras qui atteignent leur point
def deux_os(D, P, a, b, c, but, k):
    """plie a-b-c pour que c arrive sur but (poids k), le coude ou le genou reste de son côté."""
    pa, pb, pc = P[:, a], P[:, b], P[:, c]; but = pc + (but - pc) * k[:, None]; l1 = np.linalg.norm(pb - pa, axis=1); l2 = np.linalg.norm(pc - pb, axis=1); d = but - pa; L = np.clip(np.linalg.norm(d, axis=1), 0.2, (l1 + l2) * 0.998); e = unit(d); pole = pb - pa; pole = unit(pole - (pole * e).sum(1, keepdims=True) * e); x = (L * L + l1 * l1 - l2 * l2) / (2 * L); h = np.sqrt(np.maximum(l1 * l1 - x * x, 0)); nb = pa + e * x[:, None] + pole * h[:, None]; nc = pa + e * L[:, None]
    actif = k > 1e-4; R1 = vise(pb - pa, nb - pa); D[actif, a] = (R1 @ D[:, a])[actif]; R2 = vise(pc - pb, nc - nb); D[actif, b] = (R2 @ D[:, b])[actif]
def plante(c, D, H):
    """un pied posé ne bouge plus, sauf quand un coup le fait glisser. Là où il danse, c'est pietine() qui commande."""
    libre = poids(c, len(H)) < 0.5
    for cote, g in ((0, "G"), (1, "D")):
        P = pose(D, H); p = P[:, I["pied" + g]].copy(); on = (c.pied[:, cote] > 0.5) & (c.glisse < 0.5) & (c.w > 0.99) & libre; but = p.copy(); k = np.zeros(len(H)); i = 0
        while i < len(on):
            if not on[i]: i += 1; continue
            j = i
            while j < len(on) and on[j] and np.linalg.norm((p[j] - p[i]) * [1, 0, 1]) < 0.16: j += 1
            if j - i >= 5: m = np.median(p[i:j], 0); but[i:j] = m; r = min(7, (j - i) // 2); k[i:j] = np.minimum(1, np.minimum(np.arange(1, j - i + 1), np.arange(j - i, 0, -1)) / r)
            i = max(j, i + 1)
        # l'ancrage se prend et se lâche en douceur ; le sol, lui, arrête toujours le pied, sans jamais le tirer de côté
        fen = np.hanning(13); fen /= fen.sum(); o = (but - p) * k[:, None] * [1, 0, 1]; o = np.stack([np.convolve(np.pad(o[:, q], 6, mode="edge"), fen, "valid") for q in range(3)], 1); w = np.convolve(np.pad((c.w > 0.99).astype(float), 6, mode="edge"), fen, "valid"); but = p + o * w[:, None]; but[:, 1] = p[:, 1] + np.maximum(0.075 - p[:, 1], 0) * w
        k = (np.linalg.norm(but - p, axis=1) > 1e-5).astype(float); pd = D[:, I["pied" + g]].copy(); deux_os(D, P, I["cuisse" + g], I["jambe" + g], I["pied" + g], but, k)
        D[:, I["pied" + g]] = pd
def ouvre(c, d, R, T, plein=0.47, l0=0.34, l1=0.5):
    """coup double : les deux s'écartent juste assez pour que les deux bras se tendent."""
    i = int(round(T * FPS)); t = np.arange(len(R[c.nom][1])) * DT; k = np.where(t < T, lisse(1 - (T - t) / l0), lisse(1 - (t - T - 0.03) / l1)); r = 9.0; E = {}
    for x, y in ((c, d), (d, c)):
        q = next(e for e in x.ik if e[0] == T); Do, Ho = R[y.nom]; but = cible((Do[i:i + 1], pose(Do[i:i + 1], Ho[i:i + 1])), T, q[5], q[6]) + q[2]; D, H = R[x.nom]; e = pose(D[i:i + 1], H[i:i + 1])[0, I["bras" + q[1][-1]]]; E[x.nom] = float(np.linalg.norm(but - e)); lat = (but - e)[1:]; r = min(r, np.sqrt(max(plein ** 2 - (lat ** 2).sum(), 0)) - abs((but - e)[0]))
    s_ = np.sign(R[d.nom][1][i, 0] - R[c.nom][1][i, 0]); R[c.nom][1][:, 0] -= s_ * r / 2 * k; R[d.nom][1][:, 0] += s_ * r / 2 * k; print(f"  coup double {T:.2f}s : épaule-visage {E}, écartés de {r:+.2f} m")
def touche(c, coup_, R, racine=True):
    """le poing (ou le pied) arrive pile sur l'autre, là où il est vraiment à cet instant. racine : tout le corps avance, sinon le bras seul finit le geste."""
    T, m, dec, l, dfn, ou, u, co = coup_; D, H = R[c.nom]; t = np.arange(len(H)) * DT; i = int(round(T * FPS)); Do, Ho = R[dfn]; but = grand(dfn, Ho[i], cible((Do[i:i + 1], pose(Do[i:i + 1], Ho[i:i + 1])), T, ou, u)) + dec; e_ = ECH.get(c.nom, 1.0); racine = racine and (c.nom not in FIGE or T > LIBRE[0]) and co is not None and T not in BRAS_SEUL; loin = lambda: petit(c.nom, H[i], but) - membre(D[i:i + 1], pose(D[i:i + 1], H[i:i + 1]), m)[0]
    if co is not None: co["p"] = [round(float(x), 3) for x in but]
    if not l: return 0.0
    ec = loin(); k = np.where(t < T, lisse(1 - (T - t) / l), lisse(1 - (t - T - 0.03) / (l * 0.9))) * (np.abs(t - T) < l * 1.6); g = m[-1]; a, b, d = [I[n + g] for n in (("bras", "avb", "main") if m.startswith("poing") else ("cuisse", "jambe", "pied"))]
    L = 0.3; kr = np.where(t < T, lisse(1 - (T - t) / L), lisse(1 - (t - T - 0.06) / 0.45)); e2 = ec
    if racine: part = max(0, 1 - 0.08 / max(np.linalg.norm(ec[[0, 2]]), 1e-6)); H += kr[:, None] * ec * [part, 0, part] * e_; e2 = loin()
    if ou.startswith("doigt"): D[:, d] = de_vec(vers_vec(D[:, b] @ D[:, d].transpose(0, 2, 1)) * np.clip(k * 1.6, 0, 1)[:, None]) @ D[:, d]; e2 = loin()   # contre un doigt, le poignet reste droit
    for tour in range(9):
        if np.linalg.norm(e2) < 0.006: break
        if tour in (3, 6) and racine: H += kr[:, None] * e2 * [1.1, 0, 1.1] * e_; e2 = loin() # trop court : tout le corps avance encore
        ext = D[:, d].copy(); P = pose(D, H); deux_os(D, P, a, b, d, P[:, d] + e2, k); D[:, d] = ext; e2 = loin()
    return float(np.linalg.norm(ec))
def contacts(cs, R, seul=False):
    """tous les coups dans l'ordre, chacun sur le corps tel que les échanges précédents l'ont laissé ; trois passes, le bras seul après la première."""
    N = {c.nom: c for c in cs}; tous = sorted([(q[0], c.nom, n) for c in cs for n, q in enumerate(c.ik)]); doubles = {T for T, a, _ in tous for U, b, _ in tous if T == U and a != b}
    for T in sorted(doubles) if not seul else (): ouvre(cs[0], cs[1], R, T)
    for passe in range(3):
        for T, nom, n in tous: touche(N[nom], N[nom].ik[n], R, passe == 0 and T not in doubles and not seul)
def _tors(D, p, e, suite):
    """angle de torsion de l'os e autour de son axe, vu depuis son parent, et l'axe."""
    a = unit(REPOS[I[suite]] - REPOS[I[e]]); rel = D[:, I[p]].transpose(0, 2, 1) @ D[:, I[e]]; q = quat(rel); return rel, a, q
def detors(D):
    """un os tourné de plus d'un quart de tour sur lui-même déchire la peau : la torsion se limite, la place des os ne change pas."""
    for p, e, suite, lim in [(a + g, b + g, c + g, l) for g in "GD" for a, b, c, l in (("clav", "bras", "avb", 1.3), ("bras", "avb", "main", 1.3))] + [("bassin", "cuisse" + g, "jambe" + g, 1.0) for g in "GD"]:
        rel, a, q = _tors(D, p, e, suite); w, v = q[:, 3], q[:, :3]; an = np.unwrap(2 * np.arctan2((v * a).sum(1), w)); an -= 2 * np.pi * np.round(np.median(an) / (2 * np.pi)); d0 = lim * 0.55; m = np.abs(an); nv = np.sign(an) * np.where(m < d0, m, d0 + (lim - d0) * np.tanh((m - d0) / (lim - d0)))
        D[:, I[e]] = D[:, I[p]] @ rel @ de_vec((nv - an)[:, None] * a)
def verifie(cs, R):
    for T, c, q in sorted([(q[0], c, q) for c in cs for q in c.ik], key=lambda e: e[0]):
        if not q[3]: continue
        i = int(round(T * FPS)); D, H = R[c.nom]; Do, Ho = R[q[4]]; but = petit(c.nom, H[i], grand(q[4], Ho[i], cible((Do[i:i + 1], pose(Do[i:i + 1], Ho[i:i + 1])), T, q[5], q[6])) + q[2]); P = pose(D[i:i + 1], H[i:i + 1]); x = membre(D[i:i + 1], P, q[1])[0]; ep = P[0, I[("bras" if q[1].startswith("poing") else "cuisse") + q[1][-1]]]
        print(f"  {T:.2f}s {c.nom} {q[1]} -> {q[5]} : à {100 * np.linalg.norm(but - x):.1f} cm du contact, membre tendu à {100 * np.linalg.norm(x - ep):.0f} cm")


# ------------------------------------------------------------------ le corps encaisse
NB = 27; EXT = list(BOUTS)
ARETES = [(j, PAR[j]) for j in range(1, 22)] + [(22 + i, I[BOUTS[b][0]]) for i, b in enumerate(EXT)] + [(I[a], I[b]) for a, b in (("cuisseG", "cuisseD"), ("brasG", "brasD"), ("cuisseG", "dos1"), ("cuisseD", "dos1"), ("brasG", "torse"), ("brasD", "torse"), ("brasG", "cou"), ("brasD", "cou"), ("clavG", "cou"), ("clavD", "cou"), ("cuisseG", "torse"), ("cuisseD", "torse"), ("tete", "torse"))]
MASSE = np.array([{"bassin": 5, "dos1": 4, "dos2": 4, "torse": 5}.get(n, {"cuis": 3, "jamb": 2, "bras": 1.6, "avbG": 1, "avbD": 1, "tete": 3, "cou": 2}.get(n[:4], 1)) for n in J] + [2, 0.6, 0.6, 0.5, 0.5]); INV = 1 / MASSE
RAY = np.array([{"bassin": 0.15, "dos1": 0.14, "dos2": 0.15, "torse": 0.16, "cou": 0.1, "tete": 0.14}.get(n, {"cuis": 0.1, "jamb": 0.075, "pied": 0.06, "orte": 0.035, "bras": 0.09, "clav": 0.12}.get(n[:4], 0.06)) for n in J] + [0.16, 0.06, 0.06, 0.03, 0.03])
OMEGA = np.array([{"bassin": 26, "dos1": 20, "dos2": 17, "torse": 15, "cou": 15, "tete": 14}.get(n, {"clav": 15, "bras": 14, "avbG": 11, "avbD": 11, "main": 10}.get(n[:4], 28)) for n in J] + [13, 10, 10, 28, 28], float)
MIN = [(I["brasG"], I["mainG"], 0.2), (I["brasD"], I["mainD"], 0.2), (I["cuisseG"], I["piedG"], 0.3), (I["cuisseD"], I["piedD"], 0.3), (22, I["torse"], 0.5), (I["jambeG"], I["jambeD"], 0.14), (I["piedG"], I["piedD"], 0.12), (I["mainG"], I["dos2"], 0.17), (I["mainD"], I["dos2"], 0.17), (I["avbG"], I["dos2"], 0.17), (I["avbD"], I["dos2"], 0.17), (I["jambeG"], I["torse"], 0.34), (I["jambeD"], I["torse"], 0.34)]
def repere(X):
    y = unit(X[..., I["cou"], :] - X[..., I["bassin"], :]); x = X[..., I["brasG"], :] - X[..., I["brasD"], :] + X[..., I["cuisseG"], :] - X[..., I["cuisseD"], :]; x = unit(x - (x * y).sum(-1, keepdims=True) * y); return np.stack([x, y, np.cross(x, y)], -1)
def physique(c, D, H, obstacles=()):
    P = pose(D, H); B = bouts(D, P); X = np.concatenate([P] + [B[b][:, None] for b in EXT], 1); V = np.gradient(X, DT, axis=0); k = np.hanning(9); k /= k.sum(); Vs = np.apply_along_axis(lambda q: np.convolve(np.pad(q, 4, mode="edge"), k, "valid"), 0, V); A = np.gradient(Vs, DT, axis=0)
    A1 = np.array([a for a, _ in ARETES]); A2 = np.array([b for _, b in ARETES]); REP = np.concatenate([REPOS, np.array([BOUTS[b][1] for b in EXT])]); L0 = np.linalg.norm(REP[A1] - REP[A2], axis=1); fixe = [(a, b, l) for (a, b), l in zip(ARETES, L0)]
    n = len(H); t = np.arange(n) * DT; w = np.ones(n)
    for T, r, m, _ in c.libre: w = np.where(t < T, w, 0.0)
    c.w = w; sortie = X.copy(); y = np.zeros((NB, 3)); vy = np.zeros((NB, 3)); actifs = sorted(c.chocs, key=lambda e: e[0]); fait = 0; h = DT / 2; ton = None; g = np.array([0, -11.5, 0])
    for i in range(1, n):
        for s in (0.5, 1.0):
            ts = t[i - 1] + s * DT; ref = X[i - 1] * (1 - s) + X[i] * s; vr = V[i - 1] * (1 - s) + V[i] * s
            while fait < len(actifs) and actifs[fait][0] <= ts:
                for a, q in actifs[fait][1].items(): vy[22 if a == "crane" else I[a]] += q
                fait += 1
            lache = 0.0
            for T, _, so, du in actifs:
                if T <= ts < T + du * 1.8: lache = max(lache, so * (1 - lisse((ts - T - du * 0.35) / (du * 1.4))))
            raide = np.where(np.arange(NB) < 22, 1 - lache, 1 - lache); jb = OMEGA > 24; raide = np.where(jb, 1 - 0.4 * lache, raide); om = OMEGA * np.sqrt(np.maximum(raide, 0.03)); wi = w[i]; ac = wi * (-om[:, None] ** 2 * y - 2 * 0.5 * om[:, None] * vy)
            if wi < 1:
                ac = ac + (1 - wi) * (g - A[i])
                R = repere(ref + y); Rr = repere(ref); loc = (ref - ref[0]) @ Rr; ce = (ref + y)[0]; dz = ce + loc @ R.T - (ref + y); vm = ((vy + vr) * MASSE[:, None]).sum(0) / MASSE.sum(); ac = ac + (1 - wi) * (34 * dz - 1.6 * (vy + vr - vm)) * (np.arange(NB)[:, None] > 0)
            vy = vy + ac * h; yn = y + vy * h; x = ref + yn
            for _ in range(7):
                for a, b, l in fixe:
                    d = x[a] - x[b]; q = np.linalg.norm(d); e = (q - l) / max(q, 1e-6) / (INV[a] + INV[b]); x[a] -= d * e * INV[a]; x[b] += d * e * INV[b]
                if wi < 0.999:
                    for a, b, l in MIN:
                        d = x[a] - x[b]; q = np.linalg.norm(d)
                        if q < l: e = 0.5 * (q - l) / max(q, 1e-6); x[a] -= d * e; x[b] += d * e
                bas = x[:, 1] < RAY
                if wi < 0.999: x[bas, 1] = RAY[bas]
            nv = (x - ref - y) / h
            if wi < 0.999:
                va = nv + vr; bas = x[:, 1] < RAY + 0.004; va[bas, 0] *= 0.965; va[bas, 2] *= 0.965; va[bas, 1] = np.maximum(va[bas, 1], 0) * 0.3
                for ob in obstacles: x, va = ob(ts, x, va)
                nv = va - vr
            y = x - ref; vy = nv
        sortie[i] = ref + y
    # les rotations reviennent des positions
    N0 = X; N1 = sortie; Dn = D.copy(); dl = lambda a, b, Z: Z[:, b] - Z[:, a]
    Tn = repere(N1) @ repere(N0).transpose(0, 2, 1); ref = Tn[:, None] @ D
    def triade(Z, g_, d_, bas_, haut_): x = unit(Z[:, I[g_]] - Z[:, I[d_]]); yv = Z[:, I[haut_]] - Z[:, I[bas_]]; yv = unit(yv - (yv * x).sum(1, keepdims=True) * x); return np.stack([x, yv, np.cross(x, yv)], -1)
    b0 = triade(N0, "cuisseG", "cuisseD", "bassin", "dos2"); b1 = triade(N1, "cuisseG", "cuisseD", "bassin", "dos2"); Dn[:, 0] = b1 @ b0.transpose(0, 2, 1) @ D[:, 0]; t0 = triade(N0, "brasG", "brasD", "torse", "cou"); t1 = triade(N1, "brasG", "brasD", "torse", "cou"); Dn[:, I["torse"]] = t1 @ t0.transpose(0, 2, 1) @ D[:, I["torse"]]
    suite = {"dos1": "dos2", "dos2": "torse", "cou": "tete", "clavG": "brasG", "clavD": "brasD", "brasG": "avbG", "avbG": "mainG", "brasD": "avbD", "avbD": "mainD", "cuisseG": "jambeG", "jambeG": "piedG", "cuisseD": "jambeD", "jambeD": "piedD"}
    for a, b in suite.items(): va = np.einsum("nij,j->ni", ref[:, I[a]], REPOS[I[b]] - REPOS[I[a]]); Dn[:, I[a]] = vise(va, dl(I[a], I[b], N1)) @ ref[:, I[a]]
    va = np.einsum("nij,j->ni", ref[:, I["tete"]], np.array(BOUTS["crane"][1]) - REPOS[I["tete"]]); Dn[:, I["tete"]] = vise(va, N1[:, 22] - N1[:, I["tete"]]) @ ref[:, I["tete"]]
    for g_ in "GD":
        for a, b in (("main", "avb"), ("pied", "jambe"), ("orteil", "jambe")): Dn[:, I[a + g_]] = Dn[:, I[b + g_]] @ D[:, I[b + g_]].transpose(0, 2, 1) @ D[:, I[a + g_]]
    # le dos et la nuque se cambrent peu : un corps frappé recule et tourne, il ne se couche pas en arrière (sinon le visage disparaît)
    B = Dn[:, 0].copy(); W = np.stack([ry(np.arctan2(B[:, 0, 2], B[:, 2, 2])), B], 1); cambre(W, 0, 1, 0.26); Dn[:, 0] = de_vec(vers_vec(W[:, 1] @ B.transpose(0, 2, 1)) * (c.w > 0.99)[:, None]) @ B   # debout, le bassin non plus ; en vol, il est libre
    for a, base, arr in (("dos1", "bassin", 0.10), ("dos2", "bassin", 0.2), ("torse", "bassin", 0.3)): cambre(Dn, I[base], I[a], arr)
    # la nuque a une limite : la tête part loin, elle ne se couche pas dans le dos
    for a, lim in (("cou", 0.36), ("tete", 0.62)):
        B0, B1 = D[:, I["torse"]].transpose(0, 2, 1) @ D[:, I[a]], Dn[:, I["torse"]].transpose(0, 2, 1) @ Dn[:, I[a]]; v = vers_vec(B1 @ B0.transpose(0, 2, 1)); m = np.linalg.norm(v, axis=1, keepdims=True); d0 = lim * 0.55; m2 = np.where(m < d0, m, d0 + (lim - d0) * np.tanh((m - d0) / (lim - d0))); Dn[:, I[a]] = Dn[:, I["torse"]] @ de_vec(v * m2 / np.maximum(m, 1e-6)) @ B0
    for a, arr in (("cou", 0.1), ("tete", 0.16)): cambre(Dn, I["torse"], I[a], arr)
    # la tête et le buste tournent sous le coup
    for T, vt, vb in c.vrilles:
        q = np.maximum(t - T, 0); k = np.where(t < T, 0, (1 - np.exp(-q * 42)) * np.exp(-np.maximum(q - 0.05, 0) * 6.5) * np.cos(np.minimum(q * 5, np.pi / 2) * 0.9))
        for j, a in ((I["tete"], vt), (I["cou"], vt * 0.55), (I["torse"], vb)):
            if not a: continue
            R = ry(a * k); 
            for q2 in ([j] if j != I["torse"] else [I[n] for n in ("torse", "cou", "tete", "clavG", "clavD", "brasG", "brasD", "avbG", "avbD", "mainG", "mainD")]): Dn[:, q2] = R @ Dn[:, q2]
    return Dn, N1[:, 0]


def cambre(D, b, a, lim):
    """a ne part pas en arrière de b de plus de lim radians (adouci) ; vers l'avant et sur les côtés, rien ne change."""
    v = vers_vec(D[:, b].transpose(0, 2, 1) @ D[:, a]); x = -v[:, 0]; d0 = lim * 0.4; v[:, 0] = -np.where(x < d0, x, d0 + (lim - d0) * np.tanh((x - d0) / (lim - d0))); D[:, a] = D[:, b] @ de_vec(v)
def _un(a):
    c, obs = a; c.w = np.ones(c.N)
    for T, r, m, _ in c.libre: t = np.arange(c.N) * DT; c.w = np.where((t >= T) & ((r is None) | (t < (r or 0) + m)), 0.0, c.w)
    D, H = c.D.copy(), c.H.copy(); rebond(c, D, H); plante(c, D, H); D, H = physique(c, D, H, obs)
    for T, r, m, _ in c.libre: # il se relève : le mouvement capturé reprend là où le corps est tombé
        if not r: continue
        i = int(round(r * FPS)); Dt, Ht = c.D[i:], c.H[i:]; a0 = pose(Dt[:1], Ht[:1])[0] - Ht[0]; b0 = pose(D[i:i + 1], H[i:i + 1])[0] - H[i]; R = ry(np.arctan2((a0[:, 2] * b0[:, 0] - a0[:, 0] * b0[:, 2]).sum(), (a0[:, 0] * b0[:, 0] + a0[:, 2] * b0[:, 2]).sum())); o = vers_vec(D[i] @ (R @ Dt[0]).transpose(0, 2, 1)); t = np.arange(len(Dt)) * DT; Hr = (Ht - Ht[0]) @ R.T + [H[i, 0], Ht[0, 1], H[i, 2]]; print(f"  {c.nom} {r:.2f}s : relevé, poitrine {'au ciel' if D[i, I['torse']][1, 2] > 0 else 'au sol'}")
        D[i:] = de_vec(inertie(o[None], 0 * o[None], t[:, None, None], m)) @ (R @ Dt); H[i:] = Hr + inertie((H[i] - Hr[0])[None], np.zeros((1, 3)), t[:, None], m); c.w[i:] = 0.5
    return c.nom, D, H, c.w
def enveloppe(e, large=0.22):
    """le plus grand besoin autour de chaque instant, puis adouci : on s'écarte avant, on revient après."""
    n = int(large * FPS); m = np.lib.stride_tricks.sliding_window_view(np.pad(e, n), 2 * n + 1).max(1); k = np.hanning(2 * n + 1); return np.convolve(np.pad(m, n, mode="edge"), k / k.sum(), "valid")
CORPS = [("bassin", 0.0, 0.14), ("dos2", 0.0, 0.14), ("torse", 0.04, 0.155), ("tete", 0.12, 0.2)]
def ecarte(R, a, b, cote=()):
    """deux troncs ne se traversent pas : chacun recule de la moitié. cote [(T0, T1, dx, dz)] : direction imposée pendant un croisement."""
    Pa, Pb = pose(*R[a]), pose(*R[b]); n = len(Pa); t = np.arange(n) * DT; e = np.zeros(n); u = np.zeros((n, 2))
    for i, hi, ri in CORPS:
        for j, hj, rj in CORPS:
            d = (Pa[:, I[i]] + R[a][0][:, I[i]] @ np.array([0, hi, 0])) - (Pb[:, I[j]] + R[b][0][:, I[j]] @ np.array([0, hj, 0])); h = np.linalg.norm(d[:, [0, 2]], axis=1); q = np.sqrt(np.maximum((ri + rj) ** 2 - d[:, 1] ** 2, 0)) - h; m = q > e; e[m] = q[m]; u[m] = (d[:, [0, 2]] / np.maximum(h, 1e-3)[:, None])[m]
    on = np.where(e > 0.02)[0]; D = np.zeros((n, 2))
    for g in np.split(on, np.where(np.diff(on) > int(0.12 * FPS))[0] + 1) if len(on) else []:
        c = np.zeros(n); c[g] = e[g]; w = (u[g] * e[g][:, None]).sum(0)
        for A, B_, dx, dz in cote:
            if A <= t[g[0]] <= B_ or A <= t[g[-1]] <= B_: w = np.array([dx, dz], float); c[g] = np.max([ri for _, _, ri in CORPS]) * 2.3
        w = w / max(np.linalg.norm(w), 1e-6); D += enveloppe(c)[:, None] * w; print(f"  s'écartent de {c.max() * 100:.0f} cm, {t[g[0]]:.2f}-{t[g[-1]]:.2f} s, vers {w.round(2)}")
    R[a][1][:, [0, 2]] += D / 2; R[b][1][:, [0, 2]] -= D / 2
def hors_du_sol(D, H, w):
    """un corps qui se relève s'appuie sur le sol, il n'y entre pas."""
    for g in "GD":
        for a, b, c, r in (("bras", "avb", "main", 0.05), ("cuisse", "jambe", "pied", 0.07)):
            P = pose(D, H); p = P[:, I[c + g]]; k = np.minimum(1, enveloppe(((p[:, 1] < r) & (w < 0.99)).astype(float), 0.1)); but = p * [1, 0, 1] + [0, r, 0] * np.ones((len(H), 1)); but[:, 1] = np.maximum(p[:, 1], r); ext = D[:, I[c + g]].copy(); deux_os(D, P, I[a + g], I[b + g], I[c + g], but, k); D[:, I[c + g]] = ext
    P = pose(D, H); bas = np.minimum(P[:, [I[k] for k in ("mainG", "mainD")], 1].min(1) - 0.04, P[:, [I[k] for k in ("jambeG", "jambeD", "bassin", "torse")], 1].min(1) - 0.07)
    for g in "GD":
        for v in ([0, 0.0, 0.12], [0, 0.0, -0.04]): bas = np.minimum(bas, (P[:, I["orteil" + g]] + D[:, I["orteil" + g]] @ np.array(v))[:, 1] - 0.03)
    H[:, 1] += enveloppe(np.where(w < 0.99, np.maximum(-bas, 0), 0), 0.12)
def regarde(c, D, H, Pautre, fixes=()):
    """chacun suit l'autre des yeux ; un coup reçu casse le regard, il revient ensuite. fixes [(T0, T1, force, limite)] : regard appuyé."""
    P = pose(D, H); t = np.arange(len(H)) * DT; k = 0.75 * (c.w > 0.99); lim = np.full(len(H), 0.7)
    for T, *_ in c.chocs: k = k * np.where(t < T - 0.02, 1, lisse((t - T - 0.32) / 0.4))
    for T0, T1, f, L in [*fixes, *[(a - 0.3, b + 0.5, 0.0, 0.7) for a, b in c.vols]]: w = lisse((t - T0) / 0.5) * lisse((T1 - t) / 0.4); k = k * (1 - w) + f * w; lim = lim * (1 - w) + L * w
    k = np.convolve(np.pad(k, 8, mode="edge"), np.hanning(17) / np.hanning(17).sum(), "valid"); av = D[:, I["tete"]][:, :, 2]; d = unit(Pautre[:, I["tete"]] + [0, 0.1, 0] - P[:, I["tete"]] - [0, 0.1, 0]); d = np.stack([np.convolve(np.pad(d[:, i], 12, mode="edge"), np.hanning(25) / np.hanning(25).sum(), "valid") for i in range(3)], 1)
    v = vers_vec(vise(av, unit(d))); m = np.linalg.norm(v, axis=1, keepdims=True); f = k[:, None] * np.minimum(1, lim[:, None] / np.maximum(m, 1e-6)) * lisse((2.6 - m) / 0.5); D[:, I["tete"]] = de_vec(v * f) @ D[:, I["tete"]]; D[:, I["cou"]] = de_vec(v * f * 0.45) @ D[:, I["cou"]]
def cuire(cs, sortie=None, obstacles={}, demi_tour=None, cote=(), regards={}, reperes=None, place=None, plus=None):
    """demi_tour = dx : tout le combat tourne de 180° et se décale (x du décor = dx - x)."""
    import multiprocessing as mp
    with mp.get_context("fork").Pool(len(cs)) as p: R = {n: (D, H, w) for n, D, H, w in p.map(_un, [(c, obstacles.get(c.nom, ())) for c in cs])}
    for c in cs: c.w = R[c.nom][2]; plis(c, *R[c.nom][:2])
    for D, H, w in R.values(): hors_du_sol(D, H, w)
    if len(cs) == 2: ecarte({n: (D, H) for n, (D, H, _) in R.items()}, cs[0].nom, cs[1].nom, cote)
    if len(cs) == 2:
        V = {n: pose(D, H) for n, (D, H, _) in R.items()}
        for c, o in (cs, cs[::-1]): c.w = R[c.nom][2]; regarde(c, R[c.nom][0], R[c.nom][1], V[o.nom], regards.get(c.nom, ()))
    for c in cs: c.w = R[c.nom][2]; mains(c, *R[c.nom][:2])
    R = {n: (D, H) for n, (D, H, _) in R.items()}; contacts(cs, R)
    for c in cs: plante(c, *R[c.nom]); pietine(c, *R[c.nom]); detors(R[c.nom][0])
    contacts(cs, R, seul=True)   # replanter les pieds a pu bouger un buste : les bras se recalent une dernière fois
    verifie(cs, R)
    if demi_tour is not None:
        K = np.array([-1, 1, -1.0]); R = {n: (np.diag(K) @ D, H * K + [demi_tour, 0, 0]) for n, (D, H) in R.items()}
        for q in COUPS: q["p"] = [demi_tour - q["p"][0], q["p"][1], -q["p"][2]]; q["u"] = [-q["u"][0], q["u"][1], -q["u"][2]]
    if place is not None:   # tout le combat se pose à cet endroit du décor
        R = {n: (D, H + np.array(place, float)) for n, (D, H) in R.items()}
        for q in COUPS: q["p"] = [round(a + b, 3) for a, b in zip(q["p"], place)]
    if sortie:
        import base64
        o = {"fps": FPS, "os": J, "parents": PAR, "repos": REPOS.round(4).tolist(), "coups": COUPS, "reperes": {k: round(float(v), 4) for k, v in (reperes or {}).items()}, "pistes": {}, **(plus or {})}
        for n, (D, H) in R.items():
            q = quat(D)
            for i in range(1, len(q)): q[i] = np.where((q[i] * q[i - 1]).sum(-1, keepdims=True) < 0, -q[i], q[i])
            o["pistes"][n] = {"n": len(q), "q": base64.b64encode(np.clip(np.round(q * 32767), -32767, 32767).astype("<i2").tobytes()).decode(), "h": base64.b64encode(np.round(H * 1000).astype("<i2").tobytes()).decode()}
        json.dump(o, open(sortie, "w")); print("cuit :", sortie)
    return R

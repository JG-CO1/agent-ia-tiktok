/**
 * « J'ai vendu mon dimanche » (horlogerie-heures) — les gens, plan par plan. PUR : tout est fonction de T.
 * Elias : boucles brunes, veste moutarde. Tom : mêmes boucles, tout en rouge, deux dents en moins, sa voiture verte. L'horloger : très vieux, très doux, gilet à dix poches.
 */
import { PI, borne, debout, fen, k01, lisse, mel, pt, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { bx, cy, sp, type ListeO } from "../atelier/dessin";
import { F, acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import { dit, type Donnees } from "../atelier/temps";
import { assisSur, flechit, mainDe, mixP, parcouru, plante, regarde, respire, saisir, squelette, suit, trajet } from "../physique/mouvement";
import { DECOUPE, E, EE, EH, ET, H, HC, HE, HS, LIT, PE, PH, RE, RH, XB, effetK, type Plan } from "./histoire";
import { OR, billet, bocal, chaine, cochon, console_, montre, piece, voiture } from "./objets";

type Sq = ReturnType<typeof squelette>;
type O = Partial<ActeurM> & { rx?: number; non?: boolean };
type C = { d: Donnees; T: number; e: ReturnType<typeof E>; c: number; fin: number; u: number; k: number; pl: Plan };
const N = false as const, h = (T: number, v: number, g = 0) => Math.sin(T * v + g);
const POIL = "#5B3420";
export const ELIAS: Style = { peau: "#DDA47C", poil: POIL, coupe: "boucles", iris: "#5A3A20", tenue: "veste", mhaut: "tissu", haut: "#E3A42C", c2: "#F6F0E2", bas: "#3B5480", pied: "#F2F2F6", semelle: "#E3A42C" };
export const TOM: Style = { peau: "#E4AE88", poil: POIL, coupe: "boucles", iris: "#5A3A20", tenue: "pull", haut: "#DB3A30", c2: "#F7D24C", c3: "#F6F0E2", bas: "#4C7AA0", pied: "#F4F4F8", semelle: "#DB3A30" };
export const TOM_PLUIE: Style = { ...TOM, tenue: "manteau", mhaut: "lisse", haut: "#DF352C", c2: "#F7D24C", pied: "#F4C536", semelle: "#C8962A" };
export const HORLO: Style = { peau: "#E8BC98", poil: "#F0EEE8", coupe: "couronne", iris: "#55799C", tenue: "chemise", haut: "#F3E8D4", c2: "#FFFFFF", c3: "#8C2F38", bas: "#54423A", pied: "#3E2A22", semelle: "#241A16", acc: ["noeud"] };
const cligne = (f: Face, T: number, g: number, non = false): Face => (!non && f.yeux !== "ferme" && f.yeux !== "joie" && (T * 0.31 + g) % 1 < 0.034 ? { ...f, yeux: "ferme" } : f);
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
const deb = (p: V3, ry: number, ech: number, T: number, g: number, o: Partial<Pose> = {}, fort = 0): Pose => plante(p, ry, ech, respire({ ...debout(T, g), y: -0.012, ...o }, T, g, fort));
const vif = (k: number) => 1 - (1 - borne(k)) ** 2.4;
/** Assis sur les talons ; à genoux, buste droit ; assis par terre, jambes tendues. */
export const talons = (T: number, g = 0, o: Partial<Pose> = {}): Pose => respire({ y: -0.5, torse: 0.05, tete: [0, 0, 0], jg: [-1.04, 0.16, 2.54], jd: [-1.04, 0.16, 2.54], pg: 3.0, pd: 3.0, bg: [-0.62, 0.08, -0.75], bd: [-0.62, 0.08, -0.75], ...o }, T, g);
export const genoux = (T: number, g = 0, o: Partial<Pose> = {}): Pose => respire({ y: -0.27, torse: 0.03, tete: [0, 0, 0], jg: [-0.05, 0.06, 1.55], jd: [-0.05, 0.06, 1.55], pg: 3.0, pd: 3.0, bg: [-0.3, 0.08, -0.4], bd: [-0.3, 0.08, -0.4], ...o }, T, g);

// ------------------------------------------------------------------ Tenues
function gilet(L: ListeO, sq: Sq): void {
  const B = (p: V3, s: V3, c: string, k: "tissu" | "metal" | "cuir" | "lisse" = "tissu", r?: V3) => bx(L, p, s, c, k, r, sq.torse, undefined, N), V = "#2F5E50", V2 = "#3F7A68";
  for (const s of [-1, 1]) { B([s * 0.265, 0.47, 0.262], [0.42, 0.9, 0.05], V); B([s * 0.478, 0.47, 0], [0.03, 0.9, 0.53], V); B([s * 0.13, 0.86, 0.285], [0.1, 0.3, 0.03], V2, "tissu", [0, 0, s * -0.36]); for (let r = 0; r < 5; r++) { B([s * 0.275, 0.1 + r * 0.165, 0.296], [0.29, 0.118, 0.026], V2); sp(L, [s * 0.275, 0.135 + r * 0.165, 0.314], [0.034, 0.034, 0.02], "#E4B85A", "metal", undefined, sq.torse); } }
  B([0, 0.47, -0.27], [0.94, 0.9, 0.03], "#8C2F38", "lisse"); for (let i = 0; i < 6; i++) sp(L, [-0.12 + 0.05 * i, 0.4 - 0.05 * Math.sin((PI * i) / 5), 0.318], [0.03, 0.03, 0.03], "#E4B85A", "metal", undefined, sq.torse);
}
function loupe(L: ListeO, sq: Sq): void { bx(L, [0, 0.7, 0], [0.84, 0.07, 0.85], "#4A3024", "cuir", undefined, sq.tete, undefined, N); cy(L, [0.16, 0.72, 0.48], [0.25, 0.13, 0.25], "#C99A3E", "metal", [PI / 2, 0, 0], sq.tete, undefined, N); cy(L, [0.16, 0.72, 0.55], [0.19, 0.02, 0.19], "#A9DCEA", "lisse", [PI / 2, 0, 0], sq.tete, undefined, N); }
const elias = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { non, ...r } = o; return acteur("elias", p, ry, EE, pose, ELIAS, cligne({ ...face, traits: ["joues", ...(face.traits ?? [])] }, c.T, 0.1, non), r); };
const tom = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { non, ...r } = o; return acteur("tom", p, ry, ET, pose, TOM, cligne({ ...face, traits: ["joues", "trou", ...(face.traits ?? [])] }, c.T, 0.55, non), r); };
const horlo = (c: C, p: V3, ry: number, pose: Pose, face: Face, o: O = {}): ActeurM => { const { non, plus, ...r } = o; return acteur("horloger", p, ry, EH, pose, HORLO, cligne({ ...face, traits: ["rides", "moustache", ...(face.traits ?? [])] }, c.T, 0.72, non), { ...r, plus: (L, sq, T) => { gilet(L, sq); loupe(L, sq); plus?.(L, sq, T); } }); };
const DOUX = F("normal", "doux", "sourire", [0, 0]);
/** Creux de la main, un peu devant les doigts. */
const creux = (sq: Sq, c: "g" | "d", v: V3 = [0, -0.06, 0.08]): V3 => pt(mainDe(sq, c), v);
/** Repère droit (y vers le haut) posé en `p`. */
const droit = (p: V3, ry = 0, e = 1): M4 => tr(null, p, [0, ry, 0], e);
export const coeur = (sq: Sq): V3 => pt(sq.torse, [0.16, 0.56, 0.31]);

// ------------------------------------------------------------------ La boutique : on tire l'heure du cœur
/** Avancement du geste : 0 = la montre est au ras du cœur, 1 = tirée au bout de la chaîne. */
export const tire = (c: C): number => (c.pl === "ouvre" ? 0.34 + 0.66 * vif((c.T + 0.03) / 0.62) : c.pl === "sort" ? 0.05 + 0.95 * vif((c.T - c.e.sorti + 0.05) / Math.max(0.5, c.e.dehors - c.e.sorti)) : 1);
const CIBLE0: V3 = [-1.24, 1.56, 0.46], CIBLE1: V3 = [-0.94, 1.98, 0.24];
/** Le bocal où l'heure descend. */
export const JR: V3 = [-0.34, HC, 0.22];
export const PAUME: V3 = [-0.86, 1.3, 0.42];
function duoMontre(c: C): ActeurM[] {
  const { T, e } = c, k = tire(c), av = c.pl === "sort" ? k01(T, c.c + 0.1, e.sorti - 0.1) : 1, bal = 0.07 * h(T, 5.4) * k, but: V3 = [mel(CIBLE0[0], CIBLE1[0], k), mel(CIBLE0[1], CIBLE1[1], k) + 0.02 * h(T, 3), mel(CIBLE0[2], CIBLE1[2], k)];
  const ph = PH, ps = saisir(ph, RH, EH, deb(ph, RH, EH, T, 1, { torse: mel(0.34, 0.2, k), tete: [-0.06, mel(0.2, 0.12, k), 0.05 * h(T, 1.4)], bd: [-0.7, 0.05, -0.9] }), { g: [mel(but[0] + 0.7, but[0], av), mel(but[1] + 0.2, but[1], av), mel(but[2] - 0.3, but[2], av)], d: c.pl === "ouvre" ? [0.35, HC + 0.17, -0.2] : [-0.1, HC + 0.12, -0.42] }, 1);
  const tir = c.pl === "ouvre" ? 0.16 * (1 - vif(T / 0.5)) : 0.1 * fen(T, e.sorti - 0.05, e.sorti + 0.12, e.dehors - 0.1, e.dehors + 0.4), pe = PE, qe = saisir(pe, RE, EE, deb(pe, RE, EE, T, 0, { torse: -0.1 - tir, tete: [-0.12, 0.05 - tir, 0.04 * h(T, 2.2)], bd: [0.1, 0.22, -0.35] }), { g: c.pl === "ouvre" ? PAUME : [-1.02, 1.2, 0.2] }, c.pl === "ouvre" ? 1 : 0.6 * k);
  const ae = elias(c, pe, RE, qe, c.pl === "sort" && T < e.sorti ? F("normal", "haut", "ferme", [0.3, 0.2]) : F("grand", "haut", "o", [0.55, c.pl === "ouvre" ? 0.1 : -0.05]), { non: true });
  const m = (L: ListeO, sq: Sq) => { if (av < 0.6) return; const b = creux(sq, "g", [0, -0.05, 0.12]), a = coeur(ae.sq as Sq); if (k > 0.1) chaine(L, a, b, 0.24 * (1 - k) + 0.02, T, 0.9 + 0.1 * k); if (k > 0.08) montre(L, b, -0.05 + 0.1 * h(T, 2.7), T, 0.86 * mel(0.55, 1, k01(k, 0.08, 0.5)), 1, bal); };
  return [ae, horlo(c, ph, RH, ps, c.pl === "sort" && T < e.sorti ? F("normal", "doux", "sourire", [-0.35, 0.4]) : F("normal", "haut", "sourire", [-0.45, 0.25]), { non: c.pl === "ouvre", plus: m })];
}
/** Main qui tient un bocal par le côté. */
const tientBocal = (p: V3, ry: number, ech: number, pose: Pose, B: V3, ecart = 0.26, y = 0.26): Pose => { const g = loc(B, ry, [ecart, y, 0]), d = loc(B, ry, [-ecart, y, 0]); return saisir(p, ry, ech, pose, { g, d }, 1); };

// ------------------------------------------------------------------ La petite voiture : elle roule sur un chemin (points + normales)
type Chemin = Array<[V3, V3]>;
function sur(ch: Chemin, u: number): M4 {
  const n = ch.length - 1, x = borne(u) * n, i = Math.min(n - 1, Math.floor(x)), f = x - i, L3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
  const p = L3(ch[i][0], ch[i + 1][0], f), up = L3(ch[i][1], ch[i + 1][1], f), n1 = (v: V3): V3 => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, X = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const y = n1(up), z0 = n1([ch[i + 1][0][0] - ch[i][0][0], ch[i + 1][0][1] - ch[i][0][1], ch[i + 1][0][2] - ch[i][0][2]]), x_ = n1(X(y, z0)), z = X(x_, y), m = tr(null, [0, 0, 0]); m.set(x_[0], y[0], z[0], p[0], x_[1], y[1], z[1], p[1], x_[2], y[2], z[2], p[2], 0, 0, 0, 1); return m;
}
const normale = (M: M4, v: V3): V3 => { const a = pt(M, [0, 0, 0]), b = pt(M, v); return [b[0] - a[0], b[1] - a[1], b[2] - a[2]]; };
/** Du poignet gauche à l'épaule, puis sur la joue (jamais sur un œil) : le chemin de la voiture sur un frère. */
function cheminBras(sq: Sq): Chemin { const J = (M: M4, p: V3, n: V3): [V3, V3] => [pt(M, p), normale(M, n)]; return [J(sq.coudeG, [0.22, -0.34, 0.02], [1, 0, 0]), J(sq.coudeG, [0.22, -0.05, 0.02], [1, 0, 0]), J(sq.brasG, [0.23, -0.2, 0.02], [1, 0, 0]), J(sq.brasG, [0.225, 0.04, 0.03], [1, 0.35, 0]), J(sq.tete, [0.43, 0.0, 0.1], [1, 0, 0]), J(sq.tete, [0.43, 0.24, 0.04], [1, 0, 0])]; }

// ------------------------------------------------------------------ Le frère de lumière
export type Fantome = { a: ActeurM; k: number };
const P_E: V3 = [-0.74, 0.04, 0.72], P_T: V3 = [0.46, 0.04, 0.78], RY_E = 0.74, RY_T = -0.78;
const joueurE = (T: number, rit: number, o: Partial<Pose> = {}): Pose => talons(T, 0, { torse: 0.1 + 0.05 * rit * h(T, 11), tete: [0.06, 0.06 - 0.12 * rit, 0.08 * h(T, 3.1)], ...o });
export function fantomes(d: Donnees, T: number): Fantome[] {
  const pl = H.seg(d, T), e = E(d);
  if (pl === "effet") {
    const k = effetK(d, T); if (k < 0.01) return []; const t0 = T - e.pop, s = lisse(borne(t0 / 0.45)), p: V3 = [P_E[0] - 0.05 * (1 - s), P_E[1], P_E[2]], rit = 1, q = joueurE(T, rit), main: V3 = [0.02 + 0.07 * h(T, 5.2), 0.24, 1.12 + 0.05 * h(T, 5.2, 1)];
    const pose = saisir(p, RY_E, EE, { ...q, bd: [-0.7, 0.1, -0.9] }, { g: main }, 1); return [{ a: acteur("lumiere", p, RY_E, EE, pose, ELIAS, F("joie", "haut", "rire", [0, 0]), {}), k }];
  }
  if (pl === "ouverte") { const u = T - e.ouverte, tot = Math.max(0.3, e.uni - e.ouverte), v = lisse(borne((u - 0.12) / (tot - 0.12))), k = k01(u, 0.04, 0.26) * (1 - k01(v, 0.55, 0.96)); if (k < 0.01) return []; const a = eliasOuvre(ctx(d, T)), p: V3 = [a.p[0] - 0.95 * (1 - v), a.p[1] + 0.12 * Math.sin(PI * v), a.p[2] - 0.2 * (1 - v)]; return [{ a: acteur("lumiere", p, a.ry, EE, a.pose, ELIAS, F("joie", "haut", "rire", [0, 0]), {}), k }]; }
  return [];
}
/** Le bocal d'or entre les deux frères. */
export const BO: V3 = [-0.12, 0.05, 1.22];
function eliasOuvre(c: C): ActeurM { const { T, e } = c, o = k01(T, e.ouverte - 0.05, e.ouverte + 0.35), q = talons(T, 0, { torse: 0.12, tete: [0.05, 0.22 - 0.3 * o, 0.04] }), p = saisir(P_E, RY_E, EE, q, { g: [mel(BO[0] - 0.08, BO[0] - 0.3, o), mel(0.66, 0.9, o), mel(BO[2], BO[2] - 0.02, o)], d: [mel(BO[0] - 0.26, P_E[0] - 0.15, o), mel(0.42, 0.52, o), BO[2] - 0.05] }, 1); return elias(c, P_E, RY_E, p, o > 0.5 ? F(T > e.uni ? "joie" : "grand", "haut", T > e.uni ? "rire" : "sourire", [T > e.uni ? 0 : -0.3, 0]) : F("bas", "doux", "doux", [0.4, 0.5]), { posture: "genoux", non: true }); }
const ctx = (d: Donnees, T: number): C => { const pl = H.seg(d, T), [c, fin] = H.bornes(d, pl); return { d, T, e: E(d), c, fin, u: T - c, k: H.k(d, T), pl }; };

// ------------------------------------------------------------------ Trajets
const J_VOIT = (d: Donnees) => trajet([[-2.35, 0.95], [-0.68, 0.34]], E(d).c("etagere") + 0.05, 1.5, { arrivee: E(d).vois - 0.12, ryFin: 0.62 });
const J_TOUR = (d: Donnees) => { const e = E(d), P: Array<[number, number]> = []; for (let i = 0; i <= 14; i++) { const a = -2.5 + i * 0.5; P.push([0.02 + 1.3 * Math.sin(a), 0.78 + 0.98 * Math.cos(a)]); } return trajet(P, e.c("garde") - 0.9, 3, { arrivee: e.fin("garde") + 0.5 }); };
export const pasDe = (d: Donnees, quoi: "voit" | "tour"): number[] => { const j = quoi === "voit" ? J_VOIT(d) : J_TOUR(d), ech = quoi === "voit" ? EE : ET, l = 0.62 * ech, R: number[] = []; let n = 0; for (let T = j.t0; T < j.t1; T += 1 / 60) if (parcouru(j, T) > (n + 0.6) * l) { R.push(T); n++; } return R; };

// ------------------------------------------------------------------ Qui est là
export function acteurs(d: Donnees, T: number): ActeurM[] {
  // plan si bref que le découpeur l'absorbe (< 0,7 s) : la caméra coupe quand même (plans.ts), on le dit au détecteur (sinon il croit à une glissade)
  const s = H.seg(d, T), i = DECOUPE.findIndex((q) => q[0] === s), c = E(d).c, bref = i > 0 && T - c(s) < 0.6 && c(s) - c(DECOUPE[i - 1][0]) < 0.72, A = joueurs(d, T);
  return bref ? A.map((a) => ({ ...a, etat: { ...a.etat, apparait: true, glisse: true } })) : A;
}
function joueurs(d: Donnees, T: number): ActeurM[] {
  const c = ctx(d, T), { e, pl, u, k } = c, ditH = (s: number, a: number, b: number) => dit(d, T, s, a, b);
  switch (pl) {
    case "ouvre": case "sort": return duoMontre(c);
    case "brille": {
      const r = duoMontre(c); return r;
    }
    case "alors": {
      // trois heures d'un coup : trois chaînes, trois montres
      const kk = vif((T - e.tout + 0.35) / 0.5), pe = PE, qe = deb(pe, RE - 0.15, EE, T, 0, { torse: -0.14, tete: [-0.2, -0.1, 0.05 * h(T, 6)], bg: [-0.35 - 0.25 * kk, 1.25 * kk + 0.1, -0.3], bd: [-0.35 - 0.25 * kk, 1.35 * kk + 0.1, -0.3] });
      const ae = elias(c, pe, RE - 0.15, qe, F("joie", "haut", "rire", [0, 0]), {}), ps = saisir(PH, RH, EH, deb(PH, RH, EH, T, 1, { torse: 0.16, tete: [0, 0.05, 0] }), { g: [mel(-1.0, -0.86, kk), mel(1.6, 1.98, kk), 0.2], d: [-0.05, HC + 0.12, -0.42] }, 1);
      return [ae, horlo(c, PH, RH, ps, F("grand", "haut", "o", [-0.4, 0.2]), { plus: (L, sq) => { const b = creux(sq, "g", [0, -0.05, 0.12]), a = coeur(ae.sq as Sq); [[-0.2, -0.1, 0.06], [0.02, -0.36, 0.14], [0.25, -0.1, 0.04]].forEach(([x, y, z], i) => { const w: V3 = [b[0] + x * kk, b[1] + y * kk, b[2] + z]; chaine(L, a, w, 0.12 * (1 - kk) + 0.02, T + i, 0.9); montre(L, w, 0.1 * h(T, 4, i), T + i, 0.52, 1, 0.12 * h(T, 6, i)); }); } })];
    }
    case "claque": {
      const p: V3 = [0.2, HE, -0.9], j: V3 = [0.2, HC, 0.22], f = k01(T, c.c - 0.12, e.clac), tape = fen(T, e.etiq - 0.12, e.etiq, e.etiq + 0.1, e.etiq + 0.25), haut = HC + 0.8 + 0.34 * (1 - f * f);
      const q = saisir(p, 0, EH, deb(p, 0, EH, T, 1, { torse: 0.04, tete: [0.05, 0.14 - 0.05 * tape, 0.04 + 0.03 * h(T, 3)] }), { g: [j[0] + 0.42, HC + 0.24, 0.06], d: T < e.clac + 0.08 ? [j[0] - 0.36, haut + 0.02, 0.1] : [mel(j[0] - 0.36, j[0] - 0.42, k01(T, e.clac + 0.08, e.etiq)), mel(HC + 0.82, HC + 0.24, k01(T, e.clac + 0.08, e.etiq)), 0.1] }, 1);
      return [horlo(c, p, 0, q, F(T > e.etiq ? "joie" : "normal", "haut", "sourire", [0, 0.5]), {})];
    }
    case "range": {
      // l'heure descend dans le bocal, puis le bocal se ferme
      const pH: V3 = [0.6, HE, -0.8], j = JR, desc = k01(T, e.entre - 0.15, e.bocal), gy = mel(HC + 0.84, HC + 0.6, desc);
      const q = saisir(pH, -0.24, EH, deb(pH, -0.24, EH, T, 1, { torse: 0.22, tete: [-0.3, 0.04, 0.04 * h(T, 1.7)] }), { d: [j[0] + 0.12, gy + 0.08, j[2] - 0.04], g: [1.02, HC + 0.17, -0.26] }, 1), pe: V3 = [-1.45, 0, 0.3];
      return [elias(c, pe, 0.72, deb(pe, 0.72, EE, T, 0, { torse: 0.1, tete: [-0.12, -0.02 + 0.06 * desc, 0.05], bg: [-0.3, 0.1, -0.5], bd: [-0.2, 0.1, -0.5] }), F("grand", "haut", desc > 0.6 ? "sourire" : "o", [0.5, 0.1])), horlo(c, pH, -0.24, q, F("normal", "doux", "sourire", [0, 0.6]), {})];
    }
    case "rue": {
      const p: V3 = [-0.62, 0, 2.5], r = k01(T, c.c + 0.45, c.c + 0.95), ry = mel(0.05, 0.42, r), q = saisir(p, ry, EE, deb(p, ry, EE, T, 0, { tete: [mel(0, -0.35, r), 0.02, -0.08 * r], bg: [-0.1, 0.12, -0.4] }), { g: loc(p, ry, [1.0, 1.95, -0.05]) }, r);
      return [elias(c, p, ry, q, F(r > 0.5 ? "plisse" : "normal", r > 0.5 ? "haut" : "plat", "pince", [0, 0]), {})];
    }
    case "mur": {
      const v = k01(T, e.moi - 0.25, e.moi + 0.05), pe: V3 = [-1.42, 0, 0.75], ry = mel(0.95, 0.35, v), pH: V3 = [0.75, HE, -0.95];
      return [elias(c, pe, ry, saisir(pe, ry, EE, deb(pe, ry, EE, T, 0, { tete: [mel(0.1, -0.1, v), mel(-0.42, 0.04, v), 0] }), { d: loc(pe, ry, [-0.02, 1.36, 0.34]) }, v), v > 0.5 ? F("grand", "haut", "o", [0.2, 0]) : F("grand", "haut", "ferme", [0.2, -0.6])),
        horlo(c, pH, -0.6, tientBocal(pH, -0.6, EH, deb(pH, -0.6, EH, T, 1, { torse: 0.08, tete: [-0.12, 0.1, 0.03 * h(T, 1.5)] }), [0.42, HC + 0.16, -0.38], 0.24), F("normal", "doux", "sourire", [-0.35, 0.1]), { plus: (L) => bocal(L, droit([0.42, HC + 0.16, -0.38], -0.35), T, { c: "#8FA9D8", etq: ["ENNUI"], g: 3 }) })];
    }
    case "ennui": {
      const pH: V3 = [0.24, HE, -0.92], m = k01(T, e.dix - 0.2, e.dix + 0.1), q = saisir(pH, -0.12, EH, deb(pH, -0.12, EH, T, 1, { torse: 0.2, tete: [-0.06 + 0.05 * h(T, 2.1), 0.02, 0.1 - 0.14 * m] }), { d: [-0.18, HC + 0.17, -0.2], g: [mel(0.72, 0.64, m), HC + 0.17 + 0.42 * m, mel(-0.2, -0.05, m)] }, 1);
      return [horlo(c, pH, -0.12, q, F(m > 0.5 ? "normal" : "plisse", "haut", "sourire", [-0.1, 0]), { ouv: ditH(2, 15, 20), plus: (L, sq) => { if (m > 0.4) { const M = tr(sq.coudeG, [0, -0.6, 0.12], [0.2, 0, 0]); billet(L, tr(null, pt(M, [0, 0, 0]), [0, -0.1, 0.06]), 0.8); } } })];
    }
    case "jamais": {
      const pH = PH, pal = k01(T, e.jamais - 0.4, e.jamais + 0.3), j: V3 = [-0.4, HC + 0.03 + 0.015 * h(T, 1.4), 0.12], q = tientBocal(pH, RH, EH, deb(pH, RH, EH, T, 1, { torse: 0.16, tete: [0.12, 0.08, 0.07] }), j, 0.25);
      return [elias(c, PE, RE, deb(PE, RE, EE, T, 0, { tete: [-0.15, -0.03, 0.05], bg: [-0.05, 0.08, -0.2], bd: [0.05, 0.1, -0.2] }), pal > 0.6 ? F("normal", "inquiet", "pince", [0.5, 0]) : F("normal", "haut", "ferme", [0.5, 0])), horlo(c, pH, RH, q, F("normal", "doux", "doux", [-0.35, 0.25]), { ouv: ditH(2, 21, 26), plus: (L) => bocal(L, droit(j, -0.2), T, { c: "#8FA9D8", etq: ["ENNUI"], lum: 1 - 0.3 * pal, g: 3 }) })];
    }
    case "cantine": {
      // il cligne : la queue a disparu, son plateau est plein
      const ap = T >= e.saut1, av = e.saut1 - T, p: V3 = [-0.42, 0, 1.35], ry = 0.3, m = loc(p, ry, [0, 1.12, 0.52]), q = saisir(p, ry, EE, deb(p, ry, EE, T, 0, { torse: ap ? -0.04 : 0.08, tete: [ap ? -0.12 : 0.1, ap ? 0.05 : 0.14, ap ? 0 : 0.14] }), { g: loc(m, ry, [0.4, 0.04, 0]), d: loc(m, ry, [-0.4, 0.04, 0]) }, 1);
      const K: Array<[V3, string, string, Style["coupe"], Style["tenue"]]> = [[[0.72, 0, 0.75], "#4C8AD0", "#2E2420", "court", "hoodie"], [[1.62, 0, 0.35], "#6CB06A", "#B8743E", "queue", "pull"], [[-1.72, 0, 0.2], "#C86AB0", "#3A2A22", "couettes", "hoodie"]];
      return [elias(c, p, ry, q, ap ? F("grand", "haut", "sourire", [0.1, 0.1]) : av < 0.12 ? F("ferme", "plat", "ferme") : F("bas", "triste", "ferme", [0.2, 0.3]), { non: true, plus: (L) => { const M = droit(m, ry); bx(L, [0, 0, 0], [0.86, 0.05, 0.56], "#D8453C", "lisse", undefined, M, undefined, N); if (ap) { cy(L, [-0.16, 0.045, 0.02], [0.38, 0.04, 0.38], "#F6F4EE", "lisse", undefined, M, undefined, N); for (let i = 0; i < 6; i++) sp(L, [-0.16 + 0.09 * Math.sin(i * 1.05), 0.09 + 0.03 * (i % 2), 0.02 + 0.09 * Math.cos(i * 1.05)], [0.13, 0.11, 0.13], i % 2 ? "#E8A03A" : "#C8573A", "mat", undefined, M); cy(L, [0.24, 0.09, -0.1], [0.14, 0.16, 0.14], "#BFE4EE", "verre", undefined, M, undefined, N); bx(L, [0.24, 0.06, 0.12], [0.2, 0.09, 0.16], "#F2D27A", "mat", undefined, M, undefined, N); } } }),
        ...(ap ? K.slice(2) : K).map(([P, haut, poil, coupe, tenue], i) => acteur(`eleve${ap ? 2 : i}`, P, i === 2 || ap ? 0.5 : -0.2 + 0.1 * i, 0.8, deb(P, i === 2 || ap ? 0.5 : -0.2 + 0.1 * i, 0.8, T, i, { tete: [0.3 * h(T, 1.1, i), 0, 0.05] }), { peau: ["#C98A62", "#F0C2A0", "#8A5A3E"][ap ? 2 : i], poil, coupe, tenue, haut, bas: "#3A4460", pied: "#F2F2F2" }, F("normal", "plat", "ferme", [0.3, 0]), { figurant: true }))];
    }
    case "devoirs": {
      const ap = T >= e.saut2, p: V3 = [0, 0, -0.38], q0 = assisSur(T, 0.62, EE, 0), v: V3 = [0, ap ? 1.32 : 1.05, ap ? 0.62 : 0.5], q = saisir(p, 0, EE, { ...q0, torse: ap ? -0.02 : 0.14, tete: [ap ? 0 : 0.12, ap ? 0.02 : 0.2, ap ? 0 : 0.16] }, ap ? { g: [0.42, 1.24, 0.42], d: [-0.42, 1.24, 0.42] } : { g: [0.34, 1.5, 0.12], d: [-0.3, 1.14, 0.42] }, 1);
      return [elias(c, p, 0, q, ap ? F("grand", "haut", "rire") : e.saut2 - T < 0.12 ? F("ferme", "triste", "ferme") : F("bas", "triste", "pince", [0, 0.5]), { posture: "assis", non: true, etat: { saisit: ["table", "chaise", "dossier"] }, plus: (L, sq) => { cahier(L, tr(null, v, [ap ? -0.28 : -1.5, 0, 0]), ap); if (!ap) { const w = creux(sq, "d", [0, -0.02, 0.12]); cy(L, [w[0], w[1] + 0.1, w[2]], [0.045, 0.42, 0.045], "#F2B23C", "bois", [0.4, 0, 0.3], null, undefined, N); } } })];
    }
    case "dimanches": {
      const p: V3 = [-0.68, 0, 0.34], ry = 0.42, m = loc(p, ry, [0.36, 1.42, 0.42]);
      return [elias(c, p, ry, saisir(p, ry, EE, deb(p, ry, EE, T, 0, { torse: -0.03, tete: [-0.1, -0.06, 0.05 * h(T, 4)], bd: [-0.7, 0.12, -1.75] }), { g: m }, 1), F("joie", "haut", "rire"), { plus: (L, sq) => { const q = creux(sq, "g", [0, -0.08, 0.06]); for (let i = 0; i < 5; i++) billet(L, tr(null, [q[0], q[1] + 0.02, q[2] + 0.012 * i], [0, 0.1, 0.62 - i * 0.31]).multiply(tr(null, [0, 0.22, 0], [0, 0, PI / 2])), 0.84); } })];
    }
    case "garde": {
      const pe: V3 = [0.02, 0, 0.76], m = suit(J_TOUR(d), T, ET, () => 0, { haut: { bd: [-2.75 + 0.1 * h(T, 7), 0.22, -0.12] } }), r = regarde(pe, 0.05, EE, [m.p[0], 1.2, m.p[2]], 1, 0.75);
      return [elias(c, pe, 0.05, deb(pe, 0.05, EE, T, 0, { torse: 0.12, tete: [r[0] * 0.8, 0.16, 0.12], bg: [0.04, 0.05, -0.12], bd: [0.0, 0.05, -0.16] }), F("bas", "plat", "ferme", [r[0], 0.3])), tom(c, m.p, m.ry, m.pose, F("joie", "haut", "rire"), { ouv: (Math.floor(T * 7) % 2) as 0 | 1, etat: { fond: false }, plus: (L, sq) => voiture(L, tr(sq.coudeD, [0, -0.62, 0.03], [PI / 2, 0, 0]), undefined, T * 20, 1.1) })];
    }
    case "veut": {
      const pe: V3 = [-0.72, 0.04, 0.62], ry = 0.2, ae = elias(c, pe, ry, talons(T, 0, { torse: 0.12, tete: [-0.08, 0.1, 0.12 + 0.05 * k01(T, e.joue, e.joue + 0.2)], bg: [-0.5, 0.2, -0.55], bd: [-0.6, 0.05, -0.8] }), F("bas", "plat", "pince", [-0.1, 0.2]), { posture: "genoux", etat: { touche: ["tom"] }, non: true });
      const u1 = 0.02 + 0.58 * k01(T, c.c + 0.25, e.joue - 0.1) + 0.38 * k01(T, e.joue - 0.1, e.joue + 0.35) - 0.12 * k01(T, e.joue + 0.7, e.joue + 1.0) + 0.1 * k01(T, e.joue + 1.1, e.joue + 1.4), M = sur(cheminBras(ae.sq as Sq), u1), cib = pt(M, [0, 0.13, 0]), pt_: V3 = [0.36, 0.04, 0.78], rt = -0.95, dl = Math.max(0, 1.05 - cib[1]);
      const qt = saisir(pt_, rt, ET, flechit(pt_, rt, ET, deb(pt_, rt, ET, T, 2, { torse: 0.12 + 0.5 * dl, tete: [0.12, 0.05, 0.08 * h(T, 6)], bg: [-0.4, 0.3, -0.6] }), 0.25 * dl), { d: cib }, 1);
      return [ae, tom(c, pt_, rt, qt, F(T > e.joue ? "joie" : "normal", "haut", T > e.joue ? "rire" : "pince", [-0.3, 0]), { etat: { touche: ["elias"] }, plus: (L) => voiture(L, M, undefined, u1 * 40, 1.05) })];
    }
    case "deux": {
      // sous le lit du haut : un vrai petit plafond, au bout des bras de Tom
      const pe: V3 = [LIT.x - 0.86, 0, LIT.z + 0.62], qe = assisSur(T, LIT.bas + 0.02, EE, 0, { bg: [-0.62, 0.05, -0.7], bd: [-0.62, 0.05, -0.7] }), pT: V3 = [LIT.x + 0.12, LIT.bas + 0.08, LIT.z + 0.3], x = pT[0] + 0.48 + 0.16 * h(T, 4.2), pla = LIT.haut - 0.02, cib: V3 = [x, pla - 0.2, pT[2] + 0.28];
      const qt = saisir(pT, 0.05, ET, deb(pT, 0.05, ET, T, 2, { torse: -0.06, tete: [0.15, -0.16, 0.06 * h(T, 4.2)], bd: [-0.2, 0.3, -0.5] }), { g: cib }, 1);
      return [elias(c, pe, 0.1, { ...qe, torse: 0.16, tete: [-0.05, 0.16, 0.16 + 0.03 * h(T, 0.8)] }, F("bas", "triste", "ferme", [0, 0.4]), { posture: "assis", etat: { saisit: ["~couette", "~matelas", "lit", "~drap"] } }), tom(c, pT, 0.05, qt, F("joie", "haut", "rire"), { etat: { saisit: ["~couette", "~matelas", "lit"] }, plus: (L) => voiture(L, tr(null, [x, pla, pT[2] + 0.28], [0, PI / 2 * Math.sign(Math.cos(T * 4.2) || 1), PI]), undefined, T * 20, 1.05) })];
    }
    case "cligne": case "lundi": return clignement(c);
    case "console": {
      const pe: V3 = [LIT.x - 0.95, 0, LIT.z + 0.62], m: V3 = [pe[0] + 0.02, 1.62, pe[2] + 0.56], q = saisir(pe, 0, EE, { ...assisSur(T, LIT.bas + 0.02, EE, 0), torse: 0.1, tete: [0.02, 0.26, 0.03 * h(T, 2)] }, { g: [m[0] + 0.32, m[1] - 0.04, m[2]], d: [m[0] - 0.32, m[1] - 0.04, m[2]] }, 1), pT: V3 = [-0.95, 0.04, 1.0], reg = 1 - k01(T, e.m("console", 0.62), e.m("console", 0.62) + 0.3);
      return [elias(c, pe, 0, q, F("grand", "haut", "sourire", [0, 0.6]), { posture: "assis", etat: { saisit: ["~couette", "~matelas", "lit"] }, plus: (L, sq) => { console_(L, tr(null, m, [-0.42, 0, 0.05 * h(T, 7)]), 1, 0.9); casque(L, sq); } }),
        tom(c, pT, 0.72, saisir(pT, 0.72, ET, talons(T, 2, { tete: [mel(-0.5, 0.35, reg), mel(0.25, -0.12, reg), 0.08], bd: [-0.5, 0.05, -0.6] }), { g: [pT[0] + 0.32, 0.38, pT[2] + 0.34] }, 1), F(reg > 0.5 ? "normal" : "bas", "inquiet", "ferme", [reg > 0.5 ? 0.5 : 0, 0.2]), { posture: "genoux", plus: (L) => voiture(L, tr(null, [pT[0] + 0.36, 0.24, pT[2] + 0.36], [0, 0.9, 0]), undefined, 0, 1.05) })];
    }
    case "etagere": {
      const m = suit(J_VOIT(d), T, EE, () => 0, { haut: {} }), v = k01(T, e.vois, e.vois + 0.18), q = v > 0 ? mixP(m.pose, { ...m.pose, torse: -0.08, tete: [-0.05, 0.02, 0] }, v) : m.pose;
      return [elias(c, m.p, m.ry, q, v > 0.5 ? F("grand", "haut", "o", [0.4, 0]) : F("joie", "haut", "sourire"), { plus: casque })];
    }
    case "vide": {
      const p: V3 = [-0.6, 0, 0.12], ry = 0.98, q = k01(T, t9(e.vide) + 0.55, t9(e.vide) + 0.9);
      return [elias(c, p, ry, saisir(p, ry, EE, deb(p, ry, EE, T, 0, { torse: 0.06, tete: [mel(0.1, -0.62, q), mel(0.05, 0.02, q), 0.03] }), { g: [0.08 + 0.05 * h(T, 2.4), 2.04, -0.72], d: undefined }, 1), F("grand", "inquiet", q > 0.5 ? "o" : "pince", [q > 0.5 ? 0 : 0.4, 0]), { plus: casque, etat: { saisit: ["etagere"] } })];
    }
    case "toutes": {
      const pe: V3 = [-0.82, 0, 0.5], pH: V3 = [0.72, 0, 0.36], pen = k01(T, e.client - 0.4, e.client), sv = k01(T, e.lundi - 0.1, e.lundi + 0.15), qh = saisir(pH, -0.62, EH, deb(pH, -0.62, EH, T, 1, { torse: 0.12 + 0.12 * pen, tete: [-0.1, 0.12, 0.08 * h(T, 1.6)], bg: [-0.2, 0.1, -0.35] }), { d: loc(pH, -0.62, [-0.5, 1.2 + 0.05 * h(T, 3), 0.62]) }, 1);
      return [elias(c, pe, 0.66, deb(pe, 0.66, EE, T, 0, { tete: [-0.05, -0.16, 0.05], torse: -0.03 }), F("grand", sv > 0.5 ? "haut" : "inquiet", sv > 0.5 ? "o" : "ferme", [0.45, -0.3]), { plus: casque }), horlo(c, pH, -0.62, qh, F("normal", "doux", "doux", [-0.3, 0.2]), { ouv: ditH(6, 13, 21) })];
    }
    case "qui": {
      const p: V3 = [0.06, 0, 0.72], m = loc(p, 0.12, [0.02, 0.98 + 0.015 * h(T, 2), 0.56]);
      return [elias(c, p, 0.12, tientBocal(p, 0.12, EE, deb(p, 0.12, EE, T, 0, { torse: 0.04, tete: [0.06, 0.2, 0.14] }), m, 0.23, 0.2), F("plisse", "haut", "pince", [0.05, 0.4]), { plus: (L) => bocal(L, droit(m, 0.05), T, { c: "#8FA9D8", etq: ["ENNUI"], g: 3 }) })];
    }
    case "cache": case "contre": {
      const p: V3 = [XB, HS, -3.74], su = pl === "contre" ? k01(u, 0.0, 0.25) : 0, q = deb(p, 0, EE, T, 0, { torse: 0.03 - 0.08 * su, tete: [0.02, pl === "cache" ? 0.04 : 0.16 - 0.06 * su, 0], bg: [-0.2, -0.1, -0.7], bd: [-0.2, -0.1, -0.7] }), qc = pl === "contre" ? saisir(p, 0, EE, q, { d: [p[0] + 0.02, HS + 1.2, p[2] + 0.36] }, su) : q;
      return [elias(c, p, 0, qc, pl === "cache" ? F("grand", "haut", "pince", [0, 0.1]) : F("grand", k > 0.5 ? "triste" : "inquiet", k > 0.55 ? "doux" : "o", [0, 0.25], [], k > 0.6 ? 1 : 0), { non: true, etat: { saisit: ["socle", "horloge"] } })];
    }
    case "porte": case "mains": return [];
    case "bonjour": {
      const pT: V3 = [-1.1, 0.0, 0.34], ry = 0.86, sq0 = flechit(pT, ry, ET, deb(pT, ry, ET, T, 2, { y: 0.055, torse: -0.02, tete: [-0.12, -0.3, 0.05 * h(T, 3)] }), 0), qt = saisir(pT, ry, ET, sq0, { g: [-0.52, HC + 0.06, 0.16] }, 1), pH = PH, pen = k01(u, 0.0, 0.5);
      return [acteur("tom", pT, ry, ET, qt, TOM_PLUIE, cligne(F("grand", "doux", "sourire", [0.45, -0.4], ["joues", "trou"]), T, 0.55, true), { ouv: ditH(8, 12, 20), etat: { saisit: ["comptoir"] } }), horlo(c, pH, RH, saisir(pH, RH, EH, deb(pH, RH, EH, T, 1, { torse: 0.1 + 0.14 * pen, tete: [0.2, 0.22, 0.1] }), { g: [0.1, HC + 0.17, -0.32], d: [-0.42, HC + 0.17, -0.42] }, 1), F("normal", "doux", "doux", [-0.4, 0.5]), {})];
    }
    case "tirelire": {
      const p: V3 = [-0.35, 0.04, 0.35], f = k01(T, e.casse - 0.16, e.casse), hy = mel(0.7, 0.36, f * f) + 0.14 * fen(T, e.casse - 0.4, e.casse - 0.2, e.casse - 0.16, e.casse - 0.02), hz = mel(0.72, 0.98, f), ap = T >= e.casse, q = saisir(p, 0.06, ET, genoux(T, 2, { torse: mel(-0.1, 0.42, f), tete: [0, mel(-0.05, 0.1, f), 0.04] }), { g: [p[0] + 0.24, hy, hz], d: [p[0] - 0.24, hy, hz] }, 1 - 0.7 * k01(T, e.casse + 0.12, e.casse + 0.45));
      return [tom(c, p, 0.06, q, ap ? F("normal", "doux", "pince", [0, 0.5]) : T < e.casse - 0.35 ? F("normal", "inquiet", "ferme", [0, 0.6]) : F("plisse", "colere", "pince", [0, 0.4]), { posture: "genoux", non: true, plus: (L) => { if (!ap) cochon(L, tr(null, [p[0], hy - 0.2, hz + 0.02], [0.25 * (1 - f), 0.12, 0])); } })];
    }
    case "sousLit": {
      const p: V3 = [-0.12, 0.0, -0.1], ry = 1.05, l = k01(T, e.souleve - 0.3, e.souleve + 0.1), q = saisir(p, ry, EE, genoux(T, 0, { torse: 0.5, tete: [-0.12, 0.05, 0.04], y: -0.29 }), { g: [0.62, mel(0.5, 1.02, l), -0.52], d: [0.32, 0.2, 0.42] }, 1);
      return [elias(c, p, ry, q, F("grand", l > 0.6 ? "triste" : "haut", l > 0.6 ? "o" : "ferme", [0.3, 0.5]), { posture: "genoux", non: true, etat: { saisit: ["lit", "~matelas", "~couette"] } })];
    }
    case "effet": {
      const o = k01(T, c.c, e.pop), kf = effetK(d, T), seul = k01(T, e.palit + 0.3, e.seul), leve = k01(T, e.palit - 0.1, e.palit + 0.4), v: V3 = [mel(0.1, -0.06, leve) + (1 - leve) * 0.12 * h(T, 6), mel(0.1, 0.84, leve), mel(1.22, 1.12, leve)];
      const q = saisir(P_T, RY_T, ET, talons(T, 2, { torse: 0.12 - 0.1 * leve + 0.04 * h(T, 12) * kf, tete: [mel(-0.05, 0.12, leve), mel(0.0, -0.16, leve), 0.07 * h(T, 3.4) * kf] }), { d: T < e.pop + 0.15 ? [mel(BO[0] + 0.1, BO[0] + 0.32, o), mel(0.66, 0.85, o), BO[2] - 0.05] : [v[0], v[1] + 0.12, v[2]], g: T < e.pop + 0.15 ? [BO[0] + 0.28, 0.34, BO[2] - 0.02] : undefined }, 1);
      return [tom(c, P_T, RY_T, q, seul > 0.5 ? F("normal", "inquiet", "ferme", [-0.3, 0]) : kf > 0.3 && T < e.palit + 0.35 ? F("joie", "haut", "rire") : T < e.pop ? F("bas", "haut", "sourire", [-0.3, 0.5]) : F("grand", "haut", "o", [-0.3, 0]), { posture: "genoux", non: true, plus: (L) => { if (T >= e.pop + 0.15) voiture(L, tr(null, v, [leve * -0.3, -1.0, 0]), undefined, T * 14 * (1 - leve), 1.1); else voiture(L, tr(null, [0.3, 0.05, 1.5], [0, -1.0, 0]), undefined, 0, 1.1); } })];
    }
    case "ramene": {
      const p: V3 = [-1.32, 0, 0.36], ry = 0.9, pc = k01(T, e.poseC - 0.3, e.poseC), pb = k01(T, e.poseB - 0.28, e.poseB), rt = k01(T, e.poseC + 0.02, e.poseC + 0.22), g: V3 = [mel(mel(-0.72, -0.36, pc), mel(-0.62, -0.4, pb), rt), mel(mel(1.86, HC + 0.15, pc), mel(1.78, HC + 0.13, pb), rt), mel(0.02, 0.18, rt)], dd = g;
      return [elias(c, p, ry, saisir(p, ry, EE, deb(p, ry, EE, T, 0, { torse: 0.12 + 0.06 * pc, tete: [-0.2, -0.12, 0.03], bd: [0.1, 0.1, -0.25] }), { g }, 1), F("normal", "triste", pb > 0.8 ? "o" : "pince", [0.4, -0.2]), { non: true, etat: { saisit: ["comptoir"] }, plus: (L) => { if (T < e.poseC) console_(L, tr(null, [g[0], g[1] + 0.02, g[2] + 0.12], [-1.2 * pc, 0.5, 0]), 0, 0.86); if (T > e.poseC + 0.06 && T < e.poseB) for (let i = 0; i < 4; i++) billet(L, tr(null, [dd[0], dd[1] + 0.05 + 0.015 * i, dd[2] + 0.05], [-1.2, 0.3 * i - 0.4, 0]), 0.8); } }),
        horlo(c, PH, RH, saisir(PH, RH, EH, deb(PH, RH, EH, T, 1, { torse: 0.1, tete: [0.2, 0.18, 0.05] }), { g: [0.3, HC + 0.17, -0.25], d: [-0.35, HC + 0.17, -0.44] }, 1), F("normal", "inquiet", "doux", [-0.3, 0.4]), {})];
    }
    case "rend": case "anniv": return dernierBocal(c);
    case "ouverte": {
      const o = k01(T, e.ouverte - 0.05, e.ouverte + 0.35), q = saisir(P_T, RY_T, ET, talons(T, 2, { torse: 0.1 - 0.08 * o, tete: [0.02, 0.1 - 0.22 * o, 0.05 * h(T, 5) * o] }), { d: [mel(BO[0] + 0.12, BO[0] + 0.36, o), mel(0.7, 0.74, o), BO[2] - 0.04], g: [mel(BO[0] + 0.28, 0.62, o), mel(0.36, 0.78, o), BO[2] - 0.02] }, 1);
      return [eliasOuvre(c), tom(c, P_T, RY_T, q, o > 0.4 ? F("joie", "haut", "rire") : F("grand", "haut", "sourire", [-0.3, 0.5]), { posture: "genoux", non: true })];
    }
    case "pluie": {
      const x = 0.1 * h(T, 4.6), v1: V3 = [0.0 + x, 0.1, 1.24], v2: V3 = [-0.3 - x, 0.1, 1.38];
      return [elias(c, P_E, RY_E, saisir(P_E, RY_E, EE, joueurE(T, 0.4, { tete: [-0.05, 0.1, 0.05 * h(T, 2.4)] }), { g: [v2[0], 0.24, v2[2]] }, 1), F("joie", "haut", "rire"), { posture: "genoux", plus: (L) => voiture(L, tr(null, [v2[0], 0.05, v2[2]], [0, 0.4, 0]), "#3F7FE0", T * 16, 1.05) }), tom(c, P_T, RY_T, saisir(P_T, RY_T, ET, talons(T, 2, { torse: 0.2, tete: [-0.02, -0.02, 0.06 * h(T, 3)] }), { d: [v1[0], 0.22, v1[2]] }, 1), F("joie", "haut", "rire"), { posture: "genoux", plus: (L) => voiture(L, tr(null, [v1[0], 0.05, v1[2]], [0, -0.35, 0]), undefined, T * 16, 1.05) })];
    }
    case "joue": {
      // le même jeu, à l'envers : c'est Elias qui fait rouler la voiture sur la joue de Tom
      const pT: V3 = [0.42, 0.04, 0.8], at = tom(c, pT, -0.18, talons(T, 2, { torse: 0.04 + 0.05 * h(T, 13), tete: [0.12, -0.08, 0.1 * h(T, 5)], bg: [-0.8, 0.3, -1.2], bd: [-0.4, 0.15, -0.5] }), F("joie", "haut", "rire"), { posture: "genoux", etat: { touche: ["elias"] }, non: true }), S = at.sq as Sq;
      const ch: Chemin = [[pt(S.brasD, [-0.23, -0.25, 0.02]), normale(S.brasD, [-1, 0, 0])], [pt(S.brasD, [-0.225, 0.04, 0.03]), normale(S.brasD, [-1, 0.35, 0])], [pt(S.tete, [-0.43, 0.08, 0.12]), normale(S.tete, [-1, 0, 0])], [pt(S.tete, [-0.43, 0.38, 0.06]), normale(S.tete, [-1, 0, 0])]], M = sur(ch, 0.12 + 0.8 * k01(k, 0.0, 0.5) - 0.18 * k01(k, 0.6, 0.85)), cib = pt(M, [0, 0.16, 0]);
      return [elias(c, [-0.72, 0.04, 0.62], 0.66, saisir([-0.72, 0.04, 0.62], 0.66, EE, joueurE(T, 0.8), { g: cib }, 1), F("joie", "haut", "rire"), { posture: "genoux", etat: { touche: ["tom"] } }), { ...at, plus: (L) => voiture(L, M, undefined, T * 16, 1.05) }];
    }
    case "temps": {
      const dort = k01(T, e.m("temps", 0.4), e.m("temps", 0.62)), pe: V3 = [-0.62, 0.04, 0.6], pT: V3 = [0.48, 0.04, 0.64], leve = k01(T, e.m("temps", 0.55), e.m("temps", 0.72)), v: V3 = [-0.36 + 0.16 * h(T, 3.4) * (1 - leve), 0.05, 1.32];
      return [elias(c, pe, 0.12, saisir(pe, 0.12, EE, talons(T, 0, { torse: 0.06, tete: [mel(-0.05, 0.28, leve), mel(0.24, 0.12, leve), 0.06], bg: [-0.5, 0.1, -0.75] }), { d: [v[0] - 0.02, 0.26, v[2] - 0.06] }, 1), leve > 0.5 ? F("normal", "doux", "sourire", [0.5, 0.35]) : F("bas", "haut", "sourire", [0, 0.6]), { posture: "genoux", etat: { touche: ["tom"] }, plus: (L) => voiture(L, tr(null, v, [0, 1.3, 0]), undefined, T * 12 * (1 - leve), 1.05) }), tom(c, pT, -0.1, talons(T, 2, { torse: 0.04, roulis: 0.16 * dort, tete: [0.05, 0.1 * dort, 0.26 * dort], bg: [-0.55, 0.05, -0.8], bd: [-0.55, 0.05, -0.8] }), dort > 0.45 ? F("ferme", "doux", "sourire") : F("joie", "haut", "sourire"), { posture: "genoux", non: true, etat: { touche: ["elias"] } })];
    }
    case "question": {
      const pe: V3 = [-0.5, 0.04, 0.55], pT: V3 = [0.42, 0.04, 0.72], v = k01(T, e.toi - 0.15, e.toi + 0.15), pousse = fen(T, c.c + 0.1, e.toi - 0.05, e.toi + 0.1, e.toi + 0.55);
      return [elias(c, pe, 0.1, saisir(pe, 0.1, EE, talons(T, 0, { torse: 0.05 + 0.03 * h(T, 1.3), tete: [mel(0.28, -0.08, v), mel(0.14, 0.0, v), 0.06 + 0.04 * h(T, 1.7)], bd: [-0.6, 0.06, -0.8] }), { g: [0.36, 0.86, 0.42] }, 1), F("normal", "doux", "sourire", [0, 0]), { posture: "genoux", non: true, ouv: dit(d, T, 12, 0, 9), etat: { touche: ["tom"] } }), tom(c, pT, -0.1, saisir(pT, -0.1, ET, talons(T, 2, { torse: 0.08 + 0.22 * pousse, tete: [0.08, mel(0.12, -0.04, v) - 0.1 * pousse, -0.05 + 0.05 * h(T, 2.1)], bg: [-0.55, 0.08, -0.8] }), { d: [0.16, 0.26, 1.16] }, pousse), v > 0.5 ? F("grand", "haut", "sourire", [0, 0]) : F("joie", "haut", "sourire"), { posture: "genoux", non: true, etat: { touche: ["elias"] } })];
    }
  }
  return [];
}
const t9 = (x: number): number => x;
/** Un casque audio posé autour du cou. */
function casque(L: ListeO, sq: Sq): void { for (const s of [-1, 1]) { cy(L, [s * 0.36, 0.98, 0.2], [0.24, 0.13, 0.24], "#5B4BC8", "lisse", [PI / 2 - 0.4, 0, s * 0.35], sq.torse, undefined, N); cy(L, [s * 0.35, 0.95, 0.27], [0.18, 0.05, 0.18], "#22222E", "cuir", [PI / 2 - 0.4, 0, s * 0.35], sq.torse, undefined, N); } for (let i = 0; i < 7; i++) { const a = -PI / 2 + (i * PI) / 6; bx(L, [0.42 * Math.sin(a), 1.02, -0.02 - 0.3 * Math.cos(a)], [0.17, 0.08, 0.07], "#5B4BC8", "lisse", [0, -a, 0], sq.torse, undefined, N); } }
function cahier(L: ListeO, M: M4, fini: boolean): void { bx(L, [0, 0, -0.012], [1.0, 0.69, 0.02], "#3F7FE0", "papier", undefined, M, undefined, N); L.p.push({ m: tr(M, [0, 0, 0.01], undefined, [0.96, 0.66, 1]), tex: CAH(fini), rug: 0.95 }); }
import { texCahier } from "./toile";
const CAH = texCahier;
/** Il cligne des yeux : le dimanche d'ennui devient lundi matin. Même pose, même cadre ; Tom et la chambre ont disparu. */
function clignement(c: C): ActeurM[] {
  const { T, e, u, d } = c, lun = c.pl === "lundi", p: V3 = [-0.3, 0, 0.7], ferme = lun ? u < 0.12 : T > e.ferme, sur_ = lun ? k01(u, 0.12, 0.3) : 0, av = t0c(d), donne = lun ? 0 : fen(T, c.c - 0.2, c.c + 0.1, av, av + 0.3);
  const q = deb(p, 0.08, EE, T, 0, { torse: -0.03 * sur_, tete: [lun ? 0.25 * k01(u, 0.35, 0.6) : -0.04, 0.02 - 0.05 * sur_, 0.04], bg: [-0.1 - 0.1 * donne, 0.12, -0.35], bd: [-0.35, 0.05, -1.5] });
  const a = elias(c, p, 0.08, q, ferme ? F("ferme", "haut", "sourire") : lun ? F("grand", "haut", "o", [k01(u, 0.35, 0.6) * 0.6, 0]) : F("normal", "haut", "sourire", [0, 0]), { non: true, plus: lun ? sacDos : (L, sq) => { const m = creux(sq, "d", [0, -0.04, 0.1]); bocal(L, droit([m[0] + 0.04, m[1] + 0.02, m[2] + 0.12], 0.1, 0.92), T, { c: OR, etq: ["DIMANCHE", "14 H"], g: 2 }); } });
  if (lun) return [a, ...([[[-1.7, 0, -1.1], 0.7, "#4C8AD0", "#2E2420", "court"], [[0.46, 0, -2.5], -0.1, "#C86AB0", "#8A5A34", "queue"]] as Array<[V3, number, string, string, Style["coupe"]]>).map(([P, r, haut, poil, coupe], i) => acteur(`eleve${i}`, P, r, 0.8, deb(P, r, 0.8, T, i, { tete: [0.2 * h(T, 1.4, i), 0, 0], bd: [-2.6 + 0.25 * h(T, 9, i), 0.2, -0.3] }), { peau: i ? "#F0C2A0" : "#8A5A3E", poil, coupe, tenue: "hoodie", haut, bas: "#3A4460", pied: "#F2F2F2" }, F("joie", "haut", "sourire"), { figurant: true }))];
  const pT: V3 = [0.62, 0, 0.92], tire_ = 0.5 + 0.5 * h(T, 7), main = pt(mainDe(a.sq as Sq, "g"), [0.12, 0.1, 0.05]);
  return [{ ...a, etat: { touche: ["tom"] } }, tom(c, pT, -0.7, saisir(pT, -0.7, ET, deb(pT, -0.7, ET, T, 2, { torse: -0.08 * tire_, tete: [0.1, -0.24, 0.1 * h(T, 7)] }), { d: main, g: [1.16, 1.42 + 0.14 * tire_, 1.0] }, 1), F("normal", "haut", "rire", [-0.3, -0.5]), { ouv: (Math.floor(T * 6) % 2) as 0 | 1, etat: { touche: ["elias"] }, plus: (L, sq) => { const m = creux(sq, "g", [0, -0.12, 0.02]); voiture(L, tr(null, [m[0], m[1] + 0.02, m[2]], [0, 0.4 + 0.5 * h(T, 7), 0]), undefined, 0, 1.05); } })];
}
const t0c = (d: Donnees): number => E(d).m("cligne", 0.3);
function sacDos(L: ListeO, sq: Sq): void { bx(L, [0, 0.52, -0.42], [0.72, 0.86, 0.34], "#3F7A8A", "tissu", undefined, sq.torse, undefined, N); bx(L, [0, 0.36, -0.6], [0.5, 0.4, 0.1], "#2E5E6C", "tissu", undefined, sq.torse, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.33, 0.56, 0.285], [0.12, 0.84, 0.05], "#2E5E6C", "tissu", undefined, sq.torse, undefined, N); }
/** « Il en reste une » : l'horloger la sort de sous le comptoir, puis la tend. */
export const dernier = (d: Donnees, T: number): { p: V3; k: number } => { const e = E(d), a = k01(T, e.prend - 0.1, e.voila), b = k01(T, e.tend - 0.35, e.tend + 0.15); return { p: [mel(-0.16, -0.86, b), mel(mel(0.95, HC + 0.04, a), 1.24, b), mel(mel(-0.66, 0.0, a), 0.16, b)], k: k01(T, e.prend - 0.1, e.prend + 0.3) }; };
function dernierBocal(c: C): ActeurM[] {
  const { d, T, e } = c, j = dernier(d, T), non = T < e.prend - 0.2 ? 0.2 * Math.sin((T - c.c) * 5.2) * fen(T, c.c, c.c + 0.2, e.prend - 0.6, e.prend - 0.2) : 0, a = k01(T, e.prend - 0.35, e.prend + 0.1), b = k01(T, e.tend - 0.35, e.tend + 0.15), p: V3 = [-1.62, 0, 0.34], ry = 0.86;
  const rep = saisir(PH, RH, EH, deb(PH, RH, EH, T, 1, { torse: 0.12 + 0.06 * a, tete: [non + 0.18, 0.12, 0.05] }), { d: [-0.4, HC + 0.17, -0.42], g: [0.1, HC + 0.17, -0.2] }, 1), tien = tientBocal(PH, RH, EH, deb(PH, RH, EH, T, 1, { torse: 0.16 + 0.18 * b, tete: [0.18, 0.12 - 0.12 * b, 0.06] }), j.p, 0.24, 0.16);
  const qe = deb(p, ry, EE, T, 0, { torse: 0.04, tete: [-0.16, mel(-0.12, 0.0, b), 0.04], bg: [-0.4, 0.05, -0.6], bd: [-0.4, 0.05, -0.6] });
  return [elias(c, p, ry, saisir(p, ry, EE, qe, { g: [j.p[0] - 0.2, j.p[1] + 0.02, j.p[2] + 0.12] }, 0.95 * k01(T, e.tend - 0.1, e.tend + 0.3)), a < 0.5 ? F("normal", "triste", "ferme", [0.4, -0.2]) : b > 0.5 ? F("normal", "inquiet", "doux", [0.4, 0.3], [], 1) : F("grand", "haut", "o", [0.4, 0.1]), { non: true, etat: { touche: ["horloger"], saisit: ["comptoir"] } }),
    horlo(c, PH, RH, mixP(rep, tien, a), F("normal", "doux", "doux", [-0.35, 0.3]), { ouv: dit(d, T, 10, 8, 25), etat: { touche: ["elias"], saisit: ["comptoir"] }, plus: (L) => { if (j.k > 0.05) bocal(L, droit(j.p, mel(-0.3, -0.1, b), 1.0), T, { c: OR, lum: 0.6 + 0.45 * j.k, etq: ["DIMANCHE", "15 H"], g: 1, ruban: "#D8352E" }); } })];
}
export { cy };

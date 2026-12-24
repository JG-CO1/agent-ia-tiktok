/** Humour-gps — les gens, plan par plan : Kenza, Kévin, Mamie, le voisin, la fille perdue, le trio, les passants. PUR. (La flèche joue dans jeu.ts.) */
import { G, PI, alea, borne, debout, fen, k01, lisse, mel, pt, squelette, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";
import { assisSur, flechit, mixP, plante, regarde, respire, saisir, suit, trajet } from "../physique/mouvement";
import { F, acteur, type ActeurM, type Face } from "../atelier/persos";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { BASSIN, CHAISE, DANS, E, EFI, EK, EKV, EM, EV, HB, J_BASSIN, J_DEMI, J_ELAN, J_VILLE, J_VIRAGES, MAMIE10, MAMIE4, RB, parle, planDe, solPlace, type Donnees, type Plan } from "./histoire";
import { ASSISE } from "../atelier/decors";
import { INDIGO } from "./fleche";
import { ASSIETTE, CREPES, SCENE, SOUPIERE } from "./lieux";
import { CREPIER, ENZO, GENS, KENZA, KENZA_M, KEVIN, MAMIE, PERDUE, TRIO, VOISIN } from "./styles";
import { texBillet, texPlan, texTel } from "./toile";

export type SqP = Parameters<NonNullable<ActeurM["plus"]>>[1];
export type Ctx = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan };
const N = false as const;
const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const mM = (a: Mb, b: Mb, k: number): Mb => [mel(a[0], b[0], k), mel(a[1] ?? 0, b[1] ?? 0, k), mel(a[2] ?? 0, b[2] ?? 0, k)];
const cligne = (T: number, g = 0): boolean => { const c = T / 2.7 + 0.37 + g; return (c - Math.floor(c)) * 2.7 < 0.12; };
const J0 = (L: ListeO, p: V3, s: V3, c: string, k: Parameters<typeof bx>[4], M: M4, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);
const pied = (p: V3, ry: number, ech: number, pose: Pose, plie = 0): Pose => (plie > 0.001 ? flechit(p, ry, ech, pose, plie) : plante(p, ry, ech, pose));
const CROISE: { bg: Mb; bd: Mb } = { bg: [-0.62, -0.5, -1.6], bd: [-0.78, -0.52, -1.66] };
/** Bras croisés pour de bon : chaque main au creux du coude opposé, l'une devant l'autre. */
function croise(p: V3, ry: number, ech: number, q: Pose, k = 1): Pose { if (k <= 0.001) return q; const s = squelette(p, ry, q, ech); return saisir(p, ry, ech, q, { g: pt(s.torse, [-0.34, 0.44, 0.52]), d: pt(s.torse, [0.36, 0.28, 0.42]) }, k); }
const LONG: Mb = [0, 0.08, -0.12], HANCHE: Mb = [0.25, 0.55, -1.5];
function doigts(L: ListeO, C: M4, peau: string): void { for (let i = 0; i < 4; i++) J0(L, [-0.12 + i * 0.08, -0.525, 0.03], [0.07, 0.09, 0.26], peau, "peau", C); }
/** Index pointé dans l'axe du bras : au BORD du poing, trois doigts repliés, pouce couché. */
export function indexPointe(L: ListeO, C: M4, peau: string): void { const M = tr(C, [0, -0.42, 0], [PI / 2, 0, 0]); J0(L, [0, 0, 0], [0.33, 0.37, 0.34], peau, "peau", M); J0(L, [0, 0.125, 0.31], [0.11, 0.105, 0.34], peau, "peau", M); for (let i = 0; i < 3; i++) J0(L, [0, 0.015 - i * 0.088, 0.185], [0.35, 0.074, 0.13], peau, "peau", M); J0(L, [0.17, 0.09, 0.08], [0.08, 0.1, 0.24], peau, "peau", M, [0.35, 0, 0]); }
/** Pouce levé : quatre doigts repliés bien visibles, le pouce au bord. `M` : +z = vers celui qui regarde, y = haut. */
function pouceLeve(L: ListeO, M: M4, peau: string): void { J0(L, [0, 0, 0], [0.34, 0.36, 0.32], peau, "peau", M); for (let i = 0; i < 4; i++) J0(L, [0.02, 0.125 - i * 0.084, 0.17], [0.3, 0.072, 0.09], peau, "peau", M); J0(L, [-0.13, 0.27, 0.02], [0.15, 0.26, 0.17], peau, "peau", M, [0, 0, 0.16]); }

type OK = Partial<ActeurM> & { fixe?: boolean; rx?: number; /** main à l'index */ index?: "g" | "d"; mouille?: number; /** les attaches de la flèche aux chevilles */ libre?: boolean; crepe?: boolean };
export function kenza(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: OK = {}): ActeurM {
  const { fixe, index, mouille = 0, libre, crepe, ...r } = o, st = mouille > 0.4 ? KENZA_M : KENZA, ou = r.ouv ?? parle(c.d, c.T, "kenza");
  const f: Face = { ...face, traits: ["cils", ...(face.traits ?? [])] }, y = !fixe && cligne(c.T) && !["joie", "ferme"].includes(f.yeux) ? { ...f, yeux: "ferme" as const } : f;
  return acteur("kenza", p, ry, EK, pose, st, y, { ...r, ouv: ou, plus: (L, sq, t) => {
    // queue de cheval haute, qui balance ; trempée, elle pend
    const b = 0.16 * h(t, 5.4) + 0.1 * h(t, 2.3), m = mouille; J0(L, [0, 1.0, -0.26], [0.26, 0.14, 0.26], "#3AC8B8", "tissu", sq.tete, [-0.5, 0, 0]); J0(L, [0.02 + 0.1 * b, mel(1.2, 1.02, m), mel(-0.42, -0.5, m)], [0.27, 0.34, 0.27], st.poil, "mat", sq.tete, [mel(-0.7, -1.4, m), 0, b]); J0(L, [0.05 + 0.3 * b, mel(1.08, 0.76, m), mel(-0.66, -0.62, m)], [0.24, 0.44, 0.24], m > 0.4 ? st.poil : "#4A281E", "mat", sq.tete, [mel(0.5, 0.05, m), 0, 1.4 * b]); J0(L, [0.08 + 0.55 * b, mel(0.76, 0.42, m), mel(-0.8, -0.62, m)], [0.17, 0.34, 0.17], st.poil, "mat", sq.tete, [0.14, 0, 1.8 * b]);
    // baskets dépareillées : la gauche est verte à pois
    J0(L, [0, -0.034, 0.0], [0.46, 0.14, 0.56], m > 0.4 ? "#1E8A7E" : "#2EB8A8", "cuir", sq.piedG); J0(L, [0, -0.052, 0.29], [0.44, 0.1, 0.21], m > 0.4 ? "#1E8A7E" : "#2EB8A8", "cuir", sq.piedG, [0.12, 0, 0]); for (let i = 0; i < 4; i++) sp(L, [i % 2 ? 0.2 : -0.2, -0.02, -0.16 + i * 0.13], [0.09, 0.07, 0.07], "#FFF0A0", "lisse", undefined, sq.piedG); for (let i = 0; i < 3; i++) J0(L, [0, 0.035 - i * 0.012, 0.09 + i * 0.075], [0.23, 0.026, 0.03], "#FFF6E8", "mat", sq.piedG, [0.1, 0, 0]);
    if (!libre) for (const [g, q] of [[sq.genouG, 1], [sq.genouD, -1]] as Array<[M4, number]>) { J0(L, [0, -0.255, 0.0], [0.47, 0.09, 0.48], INDIGO, "lisse", g); J0(L, [q * 0.05, -0.255, 0.245], [0.15, 0.12, 0.04], "#FF9A2E", "metal", g); }
    // blouson : badges, bande réfléchissante
    sp(L, [-0.27, 0.68, 0.285], [0.15, 0.15, 0.04], "#FFE04A", "lisse", undefined, sq.torse); J0(L, [0.28, 0.6, 0.283], [0.16, 0.13, 0.02], "#3AC8B8", "lisse", sq.torse, [0, 0, 0.2]);
    if (index !== "g") doigts(L, sq.coudeG, st.peau); if (index !== "d") doigts(L, sq.coudeD, st.peau); if (index) indexPointe(L, index === "g" ? sq.coudeG : sq.coudeD, st.peau);
    if (crepe) { const M = tr(sq.coudeD, [0, -0.6, 0.16], [PI / 2 - 0.5, 0, 0]); for (const s of [-1, 1]) J0(L, [s * 0.09, 0.06, 0], [0.24, 0.42, 0.07], s > 0 ? "#F2C070" : "#E8AC58", "mat", M, [0, s * 0.35, s * 0.16]); J0(L, [0, 0.2, 0.03], [0.22, 0.12, 0.08], "#6A3420", "lisse", M); J0(L, [0, -0.12, 0.03], [0.3, 0.2, 0.12], "#FFF6E8", "papier", M); }
    if (m > 0.1) for (let i = 0; i < 9; i++) { const u = (t * 1.5 + i / 9) % 1, A = [sq.coudeG, sq.coudeD, sq.tete][i % 3], q = pt(A, i % 3 === 2 ? [0.34 * (alea(i) - 0.5) * 2, 0.02, 0.38] : [0, -0.6, 0]); sp(L, [q[0], q[1] - 0.9 * u * u, q[2]], [0.055, 0.085, 0.055], "#8AD4F6", "lisse"); }
    r.plus?.(L, sq, t);
  } });
}
function mamie(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { casque?: boolean; louche?: "g" | "d"; plein?: boolean; /** la cuvette, dans le monde */ cuve?: V3; fixe?: boolean } = {}): ActeurM {
  const { casque, louche, plein, fixe, cuve, ...r } = o, f = !fixe && cligne(c.T, 0.5) && !["joie", "ferme"].includes(face.yeux) ? { ...face, yeux: "ferme" as const } : face;
  return acteur("mamie", p, ry, EM, pose, MAMIE, { ...f, traits: ["rides", "joues", ...(f.traits ?? [])] }, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "mamie"), plus: (L, sq, t) => {
    // permanente : boules violettes tout autour ; collier de grosses perles ; châle
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; if (Math.cos(a) > 0.55) continue; sp(L, [0.48 * Math.sin(a), 0.62 + 0.14 * (i % 2), 0.44 * Math.cos(a)], [0.3, 0.32, 0.3], i % 2 ? "#9E6AD8" : "#8E5AC8", "laine", undefined, sq.tete); } for (let i = 0; i < 9; i++) sp(L, [-0.36 + i * 0.09, 1.02 + 0.05 * (i % 2), 0.3 - 0.02 * Math.abs(i - 4)], [0.24, 0.24, 0.24], i % 2 ? "#A878E0" : "#8E5AC8", "laine", undefined, sq.tete);
    for (let i = 0; i < 9; i++) sp(L, [-0.28 + i * 0.07, 0.93 - 0.045 * (4 - Math.abs(i - 4)), 0.325], [0.105, 0.105, 0.105], "#FFF8EE", "lisse", undefined, sq.torse);
    if (pose.jg[0] > -0.9) for (let i = 0; i < 7; i++) sp(L, [-0.42 + i * 0.14, -0.3 - 0.1 * (i % 2), 0.38], [0.11, 0.11, 0.03], ["#FFE07A", "#E8486A"][i % 2], "lisse", undefined, sq.bassin);
    doigts(L, sq.coudeG, MAMIE.peau); doigts(L, sq.coudeD, MAMIE.peau);
    if (louche && cuve) { const C = louche === "g" ? sq.coudeG : sq.coudeD, a = pt(C, [0, -0.52, 0.06]), b = cuve, u: V3 = [a[0] + (a[0] - b[0]) * 0.22, a[1] + (a[1] - b[1]) * 0.22, a[2] + (a[2] - b[2]) * 0.22]; tube(L, b, u, 0.06, "#C8D0D8", "metal"); sp(L, b, [0.38, 0.26, 0.38], "#C8D0D8", "metal"); if (plein) sp(L, [b[0], b[1] + 0.06, b[2]], [0.33, 0.17, 0.33], "#F08A2E", "lisse"); }
    else if (louche) { const C = louche === "g" ? sq.coudeG : sq.coudeD, M = tr(C, [0, -0.52, 0.08], [-1.15, 0, 0]); cy(L, [0, -0.42, 0], [0.055, 1.0, 0.055], "#C8D0D8", "metal", undefined, M, undefined, N); const q = pt(M, [0, -0.95, 0.0]); sp(L, q, [0.36, 0.24, 0.36], "#C8D0D8", "metal"); if (plein) sp(L, [q[0], q[1] + 0.06, q[2]], [0.31, 0.16, 0.31], "#F08A2E", "lisse"); }
    if (casque) { for (const s of [-1, 1]) { cy(L, [s * 0.5, 0.42, 0], [0.42, 0.16, 0.42], "#E8242E", "lisse", [0, 0, PI / 2], sq.tete, undefined, N); cy(L, [s * 0.59, 0.42, 0], [0.24, 0.04, 0.24], "#FFF4DC", "lisse", [0, 0, PI / 2], sq.tete, undefined, N); } J0(L, [0, 1.17, 0], [0.98, 0.09, 0.2], "#2A2A38", "lisse", sq.tete); for (const s of [-1, 1]) J0(L, [s * 0.53, 0.86, 0], [0.09, 0.62, 0.18], "#2A2A38", "lisse", sq.tete, [0, 0, s * 0.12]); }
    r.plus?.(L, sq, t);
  } });
}
function kevin(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { pouce?: boolean; billet?: number; chiot?: boolean } = {}): ActeurM {
  const { pouce, billet, chiot, ...r } = o;
  return acteur("kevin", p, ry, EKV, pose, KEVIN, face, { ...r, ouv: r.ouv ?? parle(c.d, c.T, "kevin"), plus: (L, sq, t) => {
    // plis de repassage parfaits, mèche impeccable
    for (const s of [-1, 1]) J0(L, [s * 0.36, 0.45, 0.272], [0.02, 0.82, 0.012], "#C8D8F0", "tissu", sq.torse); J0(L, [-0.1, 0.98, 0.34], [0.62, 0.16, 0.26], "#E8B85A", "mat", sq.tete, [0.12, 0, 0.16]); J0(L, [0.26, 0.94, 0.36], [0.3, 0.14, 0.22], "#F0C870", "mat", sq.tete, [0.1, 0, -0.3]);
    doigts(L, sq.coudeG, KEVIN.peau); if (pouce) pouceLeve(L, tr(sq.coudeD, [0, -0.44, 0.02], [PI - 0.2, 0, 0]), KEVIN.peau); else doigts(L, sq.coudeD, KEVIN.peau);
    if (billet) { const M = tr(sq.coudeG, [0, -0.72, 0.06], [PI, 0, 0.1 * h(t, 6)]); J0(L, [0, 0, 0], [0.62, 0.34, 0.02], "#F2C24A", "papier", M); pq(L, [0, 0, 0.014], [0.62, 0.34], texBillet(), { M }); pq(L, [0, 0, -0.014], [0.62, 0.34], texBillet(), { M, r: [0, PI, 0] }); }
    if (chiot) petitChiot(L, tr(sq.torse, [0.12, 0.5, 0.52], [0, -0.05, 0.08 * h(t, 7)], 1.35), t); r.plus?.(L, sq, t);
  } });
}
/** Le chiot des vignettes (dans les bras). */
export function petitChiot(L: ListeO, M: M4, t: number): void { const c = "#F0C08A", b = "#FFF4E4", d = "#A8683A"; sp(L, [0, -0.1, 0], [0.44, 0.5, 0.4], c, "laine", undefined, M); sp(L, [0, -0.1, 0.1], [0.3, 0.36, 0.26], b, "laine", undefined, M); const H = tr(M, [0, 0.3, 0.08], [0, 0, 0.1 * h(t, 9)]); sp(L, [0, 0, 0], [0.48, 0.44, 0.42], c, "laine", undefined, H); sp(L, [0, -0.07, 0.19], [0.24, 0.18, 0.16], b, "laine", undefined, H); sp(L, [0, -0.02, 0.27], [0.09, 0.07, 0.06], "#2A1A1E", "lisse", undefined, H); J0(L, [0, -0.17, 0.24], [0.09, 0.1, 0.03], "#FF6A7A", "lisse", H); for (const s of [-1, 1]) { sp(L, [s * 0.12, 0.05, 0.19], [0.09, 0.11, 0.05], "#1E1418", "lisse", undefined, H); sp(L, [s * 0.12 - 0.02, 0.08, 0.215], [0.03, 0.03, 0.02], "#FFFFFF", "lisse", undefined, H); sp(L, [s * 0.24, 0.02, 0], [0.15, 0.32, 0.2], d, "laine", [0, 0, s * (0.35 + 0.15 * h(t, 9))], H); J0(L, [s * 0.14, -0.3, 0.16], [0.13, 0.12, 0.16], b, "laine", M); } }
function voisin(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM { const f = cligne(c.T, 0.3) && !["joie", "ferme"].includes(face.yeux) ? { ...face, yeux: "ferme" as const } : face; return acteur("voisin", p, ry, EV, pose, VOISIN, { ...f, traits: ["moustache", ...(f.traits ?? [])] }, { ...o, plus: (L, sq, t) => { doigts(L, sq.coudeG, VOISIN.peau); doigts(L, sq.coudeD, VOISIN.peau); o.plus?.(L, sq, t); } }); }
function fille(c: Ctx, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> & { plan?: boolean } = {}): ActeurM {
  const { plan, ...r } = o; return acteur("fille", p, ry, EFI, pose, PERDUE, { ...face, traits: ["cils", "joues"] }, { ...r, ouv: r.ouv ?? 0, plus: (L, sq, t) => { doigts(L, sq.coudeG, PERDUE.peau); doigts(L, sq.coudeD, PERDUE.peau); if (plan) { const a = pt(sq.coudeG, [0, -0.5, 0.1]), b = pt(sq.coudeD, [0, -0.5, 0.1]), M = tr(null, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.1, (a[2] + b[2]) / 2], [-0.35, ry, 0.05 * h(t, 3)]); for (const s of [-1, 1]) { const A = tr(M, [s * 0.24, 0, 0], [0, -s * 0.24, 0]); J0(L, [0, 0, 0], [0.5, 0.62, 0.02], "#FBF0D4", "papier", A); } pq(L, [0, 0, 0.03], [0.96, 0.6], texPlan(), { M, r: [0, 0, PI], rug: 0.9 }); } r.plus?.(L, sq, t); } });
}
export const gens = (i: number, id: string, p: V3, ry: number, pose: Pose, face: Face, o: Partial<ActeurM> = {}): ActeurM => acteur(id, p, ry, 0.9 + 0.09 * alea(i * 7), pose, GENS[i % GENS.length], face, { figurant: true, ...o });
/** Un passant qui suit sa flèche. */
const passant = (c: Ctx, i: number, id: string, pts: [number, number][], t0: number, v: number, face: Face = F("normal", "doux", "sourire", [0, 0], ["joues"]), regard?: { q: V3; k: number }): ActeurM => { const m = suit(trajet(pts, t0, v), c.T, 0.9 + 0.09 * alea(i * 7)); return gens(i, id, m.p, m.ry, regard && regard.k > 0 ? { ...m.pose, tete: regarde(m.p, m.ry, 0.95, regard.q, regard.k) } : m.pose, face); };

// ------------------------------------------------------------------ 1. La bêtise
export const CHIEN: V3 = [1.2, 0, 0.15], VOIS: V3 = [1.3, 0, -1.5];
function voisinDebut(c: Ctx): ActeurM {
  const { T, e } = c, vexe = k01(T, e.grossi, e.grossi + 0.25), crois = k01(T, e.boude, e.boude + 0.3), b = respire(debout(T, 2), T, 2, 0.4 * vexe), ry = -0.5, q: Pose = { ...b, torse: -0.05 - 0.08 * vexe * (1 - crois), tete: [mel(-0.25, -0.35, vexe) + 0.05 * h(T, 13) * vexe * (1 - crois), mel(0.06, 0.02, vexe), 0], bg: mM(mM(HANCHE, [-0.6, 1.0, -1.2], vexe), CROISE.bg, crois), bd: mM(mM([-0.45, 0.12, -0.5], [-0.9, 0.7, -1.2], vexe), CROISE.bd, crois) };
  return voisin(c, VOIS, ry, plante(VOIS, ry, EV, q), vexe > 0.5 ? F(crois > 0.5 ? "plisse" : "grand", "colere", crois > 0.5 ? "pince" : "o", [-0.4, 0.2], crois > 0.5 ? ["joues"] : ["joues"]) : F("plisse", "colere", "triste", [-0.6, 0.1]), {});
}
const badauds = (c: Ctx): ActeurM[] => { const { T, e } = c, k = k01(T, e.grossi + 0.1, e.grossi + 0.45); return ([[0, -2.0, -3.4, 0.5], [3, 0.35, -4.6, -0.1], [5, 2.2, -4.4, -0.4]] as const).map(([i, x, z, ry], n) => { const kk = k01(T, e.grossi + 0.08 * n, e.grossi + 0.3 + 0.08 * n) * k, p: V3 = [x, 0, z]; return gens(i, `bad${i}`, p, ry, plante(p, ry, 0.94, { ...respire(debout(T, i), T, i), tete: regarde(p, ry, 0.95, m3([x * 0.4, 1.4, 5], [0.2, 1.7, 0.6], kk)), bg: mM(LONG, [-1.55, -0.35, -2.0], i === 3 ? kk : 0), bd: mM(LONG, [-1.55, -0.35, -2.0], i === 5 ? kk : 0) }), kk > 0.5 ? F("grand", "haut", "o", [0, 0], ["joues"]) : F("normal", "doux", "sourire", [0, 0], ["joues"]), { etat: { glisse: true } }); }); };
function betise(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, g: ActeurM[] = [voisinDebut(c), ...badauds(c)], vC: V3 = [CHIEN[0] - 0.1, 0.75, CHIEN[2] + 0.1];
  if (p === "chienrond") {
    const m = suit(J_ELAN(d), T, EK, undefined, { amp: 1.3 }), k = k01(T, 0.5, 0.95); let q: Pose = { ...m.pose, torse: (m.pose.torse ?? 0) + 0.12 + 0.05 * h(T, 9), tete: [mel(-0.5, -0.62, k), 0.06 - 0.04 * h(T, 9), 0.06], bd: mM(m.pose.bd, [-0.3, 0.9, -1.3], 0.8) };
    q = saisir(m.p, m.ry, EK, q, { g: [CHIEN[0], 1.15 + 0.08 * h(T, 12), CHIEN[2]] }, 1); return [kenza(c, m.p, m.ry, q, F("grand", "haut", "rire", [0.5, 0.2]), { index: "g", fixe: true, ouv: 2 }), ...g];
  }
  if (p === "stop") {
    // elle se penche d'un côté, puis de l'autre, pour voir derrière la flèche ; elle prend son souffle
    const P: V3 = [-0.98, 0, 0.62], ry = 0.72, u = T - e.c("stop"), s = Math.sin(u * 4.4), so = k01(T, e.fc("stop") - 0.5, e.fc("stop") - 0.1), q: Pose = { ...respire(debout(T), T, 0, 0.4), torse: 0.1 - 0.16 * so, roulis: 0.2 * s * (1 - so), tete: [mel(-0.2 + 0.2 * s, -0.3, so), -0.04 - 0.1 * so, -0.16 * s], bg: mM([-0.35, 0.6, -1.0], HANCHE, so), bd: HANCHE };
    return [kenza(c, P, ry, pied(P, ry, EK, q, 0.05 + 0.05 * Math.abs(s)), F(so > 0.5 ? "normal" : "plisse", so > 0.5 ? "haut" : "colere", so > 0.5 ? "o" : "sourire", [0.4, 0]), {}), ...g];
  }
  if (p === "pasvrai") {
    // elle tire, la flèche la retient par le blouson
    const u = k01(T, e.c("pasvrai"), e.c("pasvrai") + 0.5), P: V3 = [mel(-0.35, -0.12, u) + 0.03 * h(T, 17), 0, 0.72], ry = 0.55, b = 0.05 * h(T, 17), q: Pose = { ...debout(T), torse: 0.2 + b, roulis: 0.05 * h(T, 8), tete: [mel(-0.95, -0.35, k01(T, e.c("pasvrai") + 0.35, e.c("pasvrai") + 0.6)), -0.12, 0.1], bg: [-1.15 + 0.3 * h(T, 9), 0.7, -0.6], bd: [-0.8 - 0.3 * h(T, 9), 0.7, -0.8] };
    return [kenza(c, P, ry, pied(P, ry, EK, q, 0.1), F("plisse", "colere", "force", [-0.3, 0]), { etat: { glisse: true } }), ...g];
  }
  const P: V3 = [-0.12, 0, 0.72], fin = p === "arrivee" ? 1 : 0;
  if (!fin) {
    // « il a grossi ton chien ! » : l'index vers la boule, puis elle dessine le ballon avec ses bras
    const k = k01(T, e.c("wesh"), e.c("wesh") + 0.2), r = k01(T, e.chien - 0.2, e.chien + 0.12), ry = mel(0.8, 0.45, r), q0: Pose = { ...respire(debout(T), T, 0, 0.3), torse: 0.1 - 0.16 * r + 0.04 * h(T, 11), tete: [mel(-0.45, -0.3, r), mel(0.02, -0.12, r), 0.08 * h(T, 6)], bg: [-0.9, 0.5, -0.9], bd: [-0.35, 0.75, -1.4] };
    let q = saisir(P, ry, EK, pied(P, ry, EK, q0, 0.05), { g: [vC[0], 1.0, vC[2]] }, k); q = { ...q, bg: mM(q.bg, [-1.15, 0.75 + 0.1 * h(T, 14), -0.75], r), bd: mM(q.bd, [-1.15, 0.75 + 0.1 * h(T, 14), -0.75], r) };
    return [kenza(c, P, ry, q, F(r > 0.6 ? "joie" : "grand", "haut", "rire", [0.5, 0.3]), { index: r < 0.3 ? "g" : undefined, etat: { glisse: true } }), ...g];
  }
  const k = k01(T, e.drapeau, e.drapeau + 0.3), ry = 0.22, q: Pose = { ...respire(debout(T), T), torse: -0.04, tete: [mel(0.3, -0.3, k), mel(0.05, 0.22, k), 0.08 * k], bg: mM([-1.0, 0.6, -0.9], [-0.35, 0.25, -0.9], k), bd: mM([-1.0, 0.6, -0.9], [-2.3, -0.1, -2.0], k) };
  return [kenza(c, P, ry, pied(P, ry, EK, q, 0.03), k > 0.5 ? F("grand", "inquiet", "pince", [-0.3, 0.7], ["sueur"]) : F("normal", "haut", "sourire", [0.4, 0]), {}), ...g];
}
// ------------------------------------------------------------------ 2. Dans ma ville
export const PASSANTS_V: Array<[number, string, [number, number][], number, number]> = [[1, "pa", [[1.75, -10.5], [1.5, -0.6]], -1.7, 1.35], [2, "pb", [[-2.25, 2.6], [-2.0, -11]], -0.2, 1.5], [6, "pd", [[-2.4, -8.6], [2.4, -8.4]], -2.3, 1.1], [7, "pe", [[0.6, -13], [0.9, -5.6]], -0.4, 1.3]];
function ville(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, t0 = e.c("ville"), g = PASSANTS_V.map(([i, id, pts, dt, v]) => passant(c, i, id, pts, t0 + dt, v));
  if (p === "ville") { const m = suit(J_VILLE(d), T, EK), k = fen(T, t0 + 0.5, t0 + 0.8, t0 + 1.5, t0 + 1.8), l = k01(T, t0 + 1.55, t0 + 1.9); return [kenza(c, m.p, m.ry, { ...m.pose, tete: [mel(0.02, 0.45, k) - 0.0, -0.04, 0.04 * h(T, 3)], bg: mM(m.pose.bg, [-0.85, 0.75, -0.9], Math.max(k, l)), bd: mM(m.pose.bd, [-0.85, 0.75, -0.9], Math.max(0.0, k)) }, F("normal", "haut", "sourire", [0, 0])), ...g]; }
  // « Pas pour la route, frérot » : la main balaie, non non non
  const P: V3 = [-0.62, 0, 0.75], ry = 0.24, w = h(T, 11), fi = k01(T, e.jette + 0.15, e.jette + 0.5), q: Pose = { ...respire(debout(T), T), torse: 0.07, tete: [0.2 * h(T, 8) * (1 - fi) + 0.5 * fi, 0.02, 0.06], bg: HANCHE, bd: [-1.45, 0.2 + 0.32 * w * (1 - fi), -0.9] };
  return [kenza(c, P, ry, pied(P, ry, EK, q, 0.03), fi > 0.5 ? F("normal", "haut", "sourire", [0.6, -0.2]) : F("normal", "plat", "sourire", [0, 0]), {}), ...g];
}
/** Au milieu d'une case du ballet : les files la frôlent sans la toucher. */
export const PB: V3 = [1.2, 0, 1.2];
function ballet(c: Ctx): ActeurM[] { const { T } = c, P = PB, q: Pose = { ...debout(T), roulis: 0.05 * h(T, 6), tete: [0, -0.55, 0], bg: [-2.6 + 0.25 * h(T, 10), 0.55, -0.35], bd: [-2.6 - 0.25 * h(T, 10), 0.55, -0.35] }; return [kenza(c, P, 0.05, pied(P, 0.05, EK, q, 0.04), F("normal", "haut", "rire"), {})]; }

// ------------------------------------------------------------------ 3. Kévin
const PARFAIT = (r: [number, number] = [0, 0]): Face => F("normal", "doux", "sourire", r, ["joues"]);
export const J_KEVIN = (d: Donnees) => trajet([[1.35, -5.2], [0.98, 0.35]], E(d).c("kevin") - 0.7, 1.85, { ryFin: 0.12 });
function kevinRue(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, KP: V3 = [-1.12, 0, 0.55];
  if (p === "kevin") {
    const m = suit(J_KEVIN(d), T, EKV), a = k01(T, t2(d, 2, 3) - 0.1, t2(d, 2, 3) + 0.25), n = a * Math.max(0, h(T, 9)), q: Pose = { ...m.pose, tete: [mel(0, -0.12, a), 0.05 + 0.24 * n, 0.08 * a], bg: mM(m.pose.bg, [-0.4, 0.2, -1.4], a * 0.6), bd: mM(m.pose.bd, [-1.75, 0.42, -2.0], a) };
    const mo = k01(T, e.c("kevin") + 0.35, e.c("kevin") + 0.75), qk: Pose = { ...respire(debout(T), T), tete: [mel(0.1, 0.55, mo), 0.02, -0.06], bg: mM([-1.2, 0.35, -0.3], CROISE.bg, k01(T, 14.1, 14.5)), bd: mM(HANCHE, CROISE.bd, k01(T, 14.1, 14.5)) };
    return [kevin(c, m.p, m.ry, q, PARFAIT([-0.2, 0.2 * a])), kenza(c, KP, 0.35, saisir(KP, 0.35, EK, plante(KP, 0.35, EK, qk), { g: [0.4, 1.9, 0.2] }, (1 - k01(T, 14.05, 14.4)) * k01(T, e.c("kevin"), e.c("kevin") + 0.2)), F(mo > 0.5 ? "plisse" : "normal", "plat", "pince", [0.6, 0]), { etat: { glisse: true } }), passant(c, 4, "pa", [[-2.0, -10.8], [-1.6, -3.4]], e.c("kevin") - 1.2, 1.4), passant(c, 0, "pb", [[2.4, -8.4], [-2.4, -8.4]], e.c("kevin") - 0.9, 1.3)];
  }
  // « Merci GPS ! » : l'amour, le chiot, le billet, le pouce, l'éclat
  const P: V3 = [0.5, 0, 0.85], ry = 0.04, s = h(T, 6), po = k01(T, e.eclat - 0.25, e.eclat), q: Pose = { ...debout(T), y: -0.02 * Math.abs(s), roulis: 0.04 * s, tete: [-0.04, -0.03, 0.1 * s], bg: [-0.85, -0.18, -1.55], bd: mM([-0.3, 0.3, -1.0], [-1.3, 0.35, -1.55], po) }, PE: V3 = [1.52, 0, -0.05], qe: Pose = { ...debout(T, 1), roulis: 0.05 * s, tete: [-0.35, 0, 0.14], bg: [-0.5, -0.3, -1.9], bd: [-0.5, -0.3, -1.9] };
  const PK: V3 = [-1.2, 0, -0.2], qk: Pose = { ...respire(debout(T, 2), T), torse: 0.05, tete: [0.42, 0.1 - 0.3 * fen(T, e.eclat, e.eclat + 0.2, e.eclat + 0.6, e.eclat + 0.9), 0.12], bg: CROISE.bg, bd: mM(CROISE.bd, [-1.7, 0.05, -1.75], k01(T, e.eclat, e.eclat + 0.2)) };
  return [kevin(c, P, ry, pied(P, ry, EKV, q, 0.03), PARFAIT(), { pouce: po > 0.3, chiot: true }), acteur("amour", PE, -0.35, 0.9, plante(PE, -0.35, 0.9, qe), ENZO, F("joie", "haut", "sourire", [0, 0], ["cils", "joues"]), { figurant: true }), kenza(c, PK, 0.4, plante(PK, 0.4, EK, qk), F("plisse", "plat", "triste", [0.6, 0]), {})];
}
const t2 = (d: Donnees, s: number, k: number): number => (d.mw[s]?.[k]?.[0] ?? 0);
function vignette(c: Ctx): ActeurM[] {
  const { T, e, p } = c, Y = 0.14;
  if (p === "billet") {
    const a = fen(T, e.ramasse - 0.55, e.ramasse - 0.12, e.ramasse + 0.08, e.ramasse + 0.45), po = k01(T, e.ramasse + 0.12, e.ramasse + 0.42), P: V3 = [mel(-0.55, -0.05, k01(T, e.c(p), e.c(p) + 0.45)), Y, 0.1], ry = mel(0.5, 0.05, po), q0: Pose = { ...debout(T), torse: 0.5 * a, roulis: 0.03 * h(T, 6) * po, tete: [0.1 * (1 - po), 0.05 * a - 0.03, 0.08 * h(T, 5) * po], bg: mM([-0.3, 0.1, -0.4], [-2.75, 0.3, -0.2], po), bd: mM([0.1, 0.2, -0.5], [-1.3, 0.35, -1.55], po) };
    let q = pied(P, ry, EKV, q0, 0.5 * a); if (a > 0.02) q = saisir(P, ry, EKV, q, { g: [P[0] + 0.48, Y + 0.14, 0.62] }, a);
    return [kevin(c, P, ry, q, PARFAIT([0, 0.4 * a]), { billet: T > e.ramasse ? 1 : 0, pouce: po > 0.5, etat: { glisse: true } })];
  }
  if (p === "chiot") { const P: V3 = [0, Y, 0.1], b = Math.abs(h(T, 9)), q: Pose = { ...debout(T), y: -0.05 * b, tete: [0.12, -0.05, 0.14 * h(T, 7)], bg: [-0.5, -0.3, -1.45], bd: [-0.62, -0.42, -1.35] }; return [kevin(c, P, 0.1, pied(P, 0.1, EKV, q, 0.05 * b), F("joie", "haut", "sourire", [0, 0], ["joues"]), { chiot: true })]; }
  const P: V3 = [-0.74, Y, 0.1], P2: V3 = [0.74, Y, 0.1], s = h(T, 5), a = k01(T, e.c(p) - 0.1, e.c(p) + 0.3), q: Pose = { ...debout(T), roulis: -0.05 + 0.04 * s, tete: [0.3, -0.02, -0.14], bg: [0.2, 0.02, -0.15], bd: [-1.3, 0.35, -1.55] }, q2: Pose = { ...debout(T, 1), roulis: 0.05 + 0.04 * s, tete: [-0.3, -0.02, 0.14], bg: [-0.8, -0.35, -1.7], bd: [0.2, 0.02, -0.15] };
  return [kevin(c, P, 0.25, pied(P, 0.25, EKV, q, 0.04), F("joie", "haut", "sourire", [0, 0], ["joues"]), { pouce: true, etat: { touche: ["amour"] } }), acteur("amour", P2, -0.25, 0.9, plante(P2, -0.25, 0.9, q2), ENZO, F("joie", "haut", "sourire", [0, 0], ["cils", "joues"]), { etat: { touche: ["kevin"] }, plus: (L, sq) => { const M = tr(sq.coudeG, [0, -0.6, 0.1], [PI - 0.4, 0, 0]); cy(L, [0, 0.1, 0], [0.04, 0.5, 0.04], "#4E9E5A", "mat", undefined, M, undefined, N); sp(L, [0, 0.42 * a, 0], [0.3, 0.26, 0.3], "#E8242E", "laine", undefined, M); } })];
}
// ------------------------------------------------------------------ 4. Le mien
export const PM: V3 = [0.52, 0, 0.7];
export function telephone(L: ListeO, M: M4, etat: 0 | 1): void { J0(L, [0, 0, 0], [0.4, 0.72, 0.06], "#7A3A9A", "lisse", M); J0(L, [0, 0, 0.028], [0.36, 0.67, 0.02], "#2A1E30", "lisse", M); pq(L, [0, 0, 0.042], [0.345, 0.616], texTel(etat), { M, brut: 0.86 }); }
function lemien(c: Ctx): ActeurM[] {
  const { T, e, p } = c, g = [passant(c, 2, "pa", [[-2.0, -9], [-1.7, 0.5]], e.c("mien") - 2, 1.3), passant(c, 7, "pb", [[2.5, -6.4], [-2.4, -6.4]], e.c("mien") + 0.4, 0.95), passant(c, 6, "pc", [[-2.4, -8.6], [2.4, -8.4]], e.c("supplie") - 1.3, 1.0)];
  if (p === "mien") {
    const a = k01(T, e.c(p) + 0.12, e.c(p) + 0.42), hs = k01(T, 22.75, 23.05), ry = mel(-0.3, -0.05, hs), q: Pose = { ...respire(debout(T), T), torse: 0.02, tete: [mel(-0.5, 0.1, hs) + 0.06 * h(T, 7) * hs, mel(0.12, -0.06, hs), 0.14 * hs], bd: mM([-0.2, 0.2, -0.5], [-0.75, 0.75, -1.05], hs), bg: mM(HANCHE, [-0.75, 0.75, -1.05], hs) };
    return [kenza(c, PM, ry, saisir(PM, ry, EK, pied(PM, ry, EK, q, 0.03 + 0.04 * hs), { d: [-0.35, 1.35, 0.85] }, a * (1 - hs)), hs > 0.5 ? F("normal", "haut", "sourire", [0, 0]) : F("bas", "doux", "sourire", [-0.6, 0.4]), { index: undefined, etat: { glisse: true } }), ...g];
  }
  const env = k01(T, e.envoi, e.envoi + 0.18), ti = p === "supplie" ? 1 : 0, ry = 0.05, PH: V3 = [PM[0] + 0.06, 1.3, PM[2] + 0.62], PS: V3 = [PM[0] + 0.54, 1.72, PM[2] + 0.42], y = fen(T, e.c("supplie") + 0.9, e.c("supplie") + 1.1, e.c("supplie") + 1.5, e.c("supplie") + 1.75), q0: Pose = { ...respire(debout(T), T), torse: 0.04 + 0.05 * y, roulis: 0.05 * h(T, 7) * ti, tete: [mel(mel(0.05, -0.3, y), 0.0, env), mel(0.26, -0.06, env), 0.08 * h(T, 6) * env], bg: [-0.8, 0.0, -1.3], bd: [-0.8, 0.0, -1.3] };
  let q = saisir(PM, ry, EK, pied(PM, ry, EK, q0, 0.02), { g: m3([PH[0] + 0.12, PH[1] - 0.2, PH[2] - 0.02], PS, env), d: [PH[0] - 0.16, PH[1] - 0.12 + 0.12 * h(T, 3) * ti, PH[2] + 0.16] }, 1); if (env > 0) q = { ...q, bd: mM(q.bd, HANCHE, env) };
  return [kenza(c, PM, ry, q, env > 0.4 ? F("joie", "haut", "sourire", [0, 0], ["joues"]) : F("bas", y > 0.4 ? "plat" : "haut", "sourire", [mel(0, -0.7, y), 0.5]), { plus: (L, sq) => { const m = pt(sq.coudeG, [0, -0.52, 0.06]); telephone(L, tr(null, [m[0] - 0.1 * (1 - env), m[1] + mel(0.2, 0.36, env), m[2] + 0.04], [mel(-1.05, -0.08, env), mel(PI + 0.2, 0.05, env), 0.1 * env]), T > c.e.envoi ? 1 : 0); } }), ...g];
}
// ------------------------------------------------------------------ 5. La soupe de Mamie
const RYK = 0.75, RYM = -0.42;
/** La louche de Mamie : sa main (à gauche de son visage) et la cuvette au-dessus de la soupière ; à « SPÉCIAL ?! » tout s'arrête. */
export function LOUCHE(d: Donnees, T: number): { main: V3; cuve: V3 } { const e = E(d), avant = T < e.c("special"), s = avant ? 0.5 + 0.5 * h(T, 5.2) : 0.5, l = k01(T, e.laser - 0.15, e.laser + 0.1), y = SOUPIERE[1] + mel(0.42 + 0.3 * s, 0.98, l); return { main: [0.36, y + 0.42, 0.28], cuve: [SOUPIERE[0] - 0.26, y, SOUPIERE[2] - 0.04] }; }
function soupe(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, KP: V3 = [CHAISE[0], 0, CHAISE[2]], hA = ASSISE(0.95), bouche: V3 = [-0.42, 1.95, 0.95], as = ASSIETTE, CU: V3 = [as[0], as[1] + 0.3, as[2] + 0.08];
  const g1 = fen(T, e.goute + 0.02, e.goute + 0.28, e.goute + 0.45, e.goute + 0.7), sp1 = k01(T, e.special - 0.1, e.special + 0.18), la = k01(T, e.laser, e.laser + 0.2), re = k01(T, e.souffle, e.souffle + 0.2), avant = p === "soupe" || p === "cestbon";
  let q = assisSur(T, hA, EK, 0, { bg: [-0.9, 0.05, -0.9], bd: [-0.85, 0.05, -0.75] }); const tr0 = 0.02 * h(T, 31) * la;
  q = { ...q, torse: 0.06 + 0.05 * (avant ? 1 : 0) - 0.1 * sp1 + 0.1 * la, y: (q.y ?? 0) - 0.0 * la, tete: [avant ? 0.32 - 0.5 * k01(T, e.ecriteau + 0.1, e.ecriteau + 0.5) + 0.45 * k01(T, e.ecriteau + 0.9, e.ecriteau + 1.2) : mel(mel(-0.55, -0.1, sp1), 0.15, la) + tr0, avant ? 0.06 : mel(mel(0.12, -0.08, sp1), 0.12, la), 0.05 * h(T, 5) * (1 - la)] };
  const main = m3(m3(CU, bouche, avant ? 0 : g1), [CU[0] - 0.05, CU[1] + 0.35, CU[2] + 0.1], la); q = saisir(KP, RYK, EK, q, { g: [main[0] + tr0, main[1], main[2]] }, 1); if (sp1 > 0 && la < 1 && !avant) q = { ...q, bd: mM(q.bd, [-1.05, 0.75, -1.1], sp1 * (1 - re)) };
  const fk = avant ? F("normal", "haut", "sourire", [0.6, -0.1]) : la > 0.5 ? F("grand", "triste", "pince", [0.7, -0.2], ["sueur"]) : re > 0.5 ? F("grand", "inquiet", "force", [0.6, 0], ["sueur"]) : sp1 > 0.5 ? F("grand", "haut", "force", [0.2, -0.1], ["sueur"]) : g1 > 0.6 ? F("ferme", "inquiet", "pince", [0, 0], ["sueur"]) : F("plisse", "inquiet", "pince", [0.2, 0], ["sueur"]);
  const k = kenza(c, KP, RYK, q, fk, { posture: "assis", etat: { saisit: ["chaise", "coussin"] }, plus: (L, sq) => { const M = tr(sq.coudeG, [0, -0.52, 0.12], [-1.1, 0, 0]); cy(L, [0, -0.2, 0], [0.045, 0.5, 0.045], "#C8D0D8", "metal", undefined, M, undefined, N); sp(L, [0, -0.48, 0], [0.17, 0.2, 0.08], "#C8D0D8", "metal", undefined, M); } });
  // Mamie : la louche pleine, le sourire fier ; puis elle se fige, la louche en l'air
  const M4P = MAMIE4, att = avant ? 0 : k01(T, e.goute, e.goute + 0.4) * (1 - la), L1 = LOUCHE(d, T).main, q0: Pose = { ...respire(debout(T, 2), T, 2), torse: 0.08 + 0.12 * att - 0.12 * la, tete: [mel(-0.12, -0.35, Math.max(att, la)), mel(0.08, 0.1, att) - 0.02 * la, 0.1 * att * (1 - la) + tr0 * 0.6], bg: mM(HANCHE, [-1.0, -0.3, -1.75], att), bd: [-1.1, 0.2, -0.8] };
  const qm = saisir(M4P, RYM, EM, pied(M4P, RYM, EM, q0, 0.02), { d: L1 }, 1), fm = la > 0.4 ? F("plisse", "colere", "force", [-0.6, 0.1]) : re > 0.5 ? F("grand", "haut", "ferme", [-0.6, 0.1]) : att > 0.4 ? F("grand", "haut", "sourire", [-0.6, 0.1]) : F("joie", "doux", "sourire", [-0.4, 0]);
  return [k, mamie(c, M4P, RYM, qm, fm, { louche: "d", plein: true, cuve: LOUCHE(d, T).cuve, fixe: la > 0.3 })];
}
// ------------------------------------------------------------------ 6. J'fais c'que j'veux
function virages(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, g = [passant(c, 3, "pa", [[2.3, -9.5], [2.1, -4.2]], e.c("demitour") - 0.6, 1.2), passant(c, 0, "pb", [[-2.4, -8.6], [2.4, -8.6]], e.c("demitour") + 0.3, 0.95), passant(c, 5, "pc", [[2.2, -10.4], [-2.4, -10.4]], e.c("non") - 0.9, 1.1)];
  if (p === "demitour") { const m = suit(J_DEMI(d), T, EK, undefined, { amp: 1.35 }), r = k01(T, e.c(p) + 1.0, e.c(p) + 1.3); return [kenza(c, m.p, m.ry, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.05, tete: [mel(0.1, 0.45, r), -0.08, 0.03 * h(T, 7)] }, F("plisse", "colere", "pince", [mel(0, 0.5, r), 0])), ...g]; }
  if (p === "non") { const P: V3 = [-0.62, 0, 0.65], ry = 0.62, a = k01(T, e.non - 0.02, e.non + 0.14), q: Pose = { ...debout(T), torse: 0.05 + 0.1 * a, tete: [-0.18 + 0.1 * h(T, 14) * a, -0.02, -0.06], bg: [-0.5, 0.2, -1.2], bd: HANCHE }; return [kenza(c, P, ry, saisir(P, ry, EK, pied(P, ry, EK, q, 0.05 * a), { g: [0.34, 1.22, 1.12] }, a), F("plisse", "colere", "force", [0.4, 0]), {}), ...g]; }
  const m = suit(J_VIRAGES(d), T, EK, undefined, { amp: 1.5 }); return [kenza(c, m.p, m.ry, { ...m.pose, torse: (m.pose.torse ?? 0) + 0.06, tete: [0.12, -0.06, 0.06 * h(T, 12)] }, F(p === "gauche" ? "joie" : "normal", "haut", "rire", [0, 0]), {}), ...g.map((a) => a)];
}
// ------------------------------------------------------------------ 7. La fontaine
export const PE: V3 = [-0.74, 0, 2.85];
function fontaine(c: Ctx): ActeurM[] {
  const { d, T, e, p } = c, t0 = e.c("bassin"), k = k01(T, e.plouf, e.plouf + 0.3), g = ([[1, -2.6, -3.4, 0.35], [4, 2.0, -4.3, -0.2], [6, 3.45, -3.0, -0.5], [2, -1.2, -5.2, 0.1]] as const).map(([i, x, z, ry], n) => { const kk = k01(T, e.plouf + 0.06 * n, e.plouf + 0.2 + 0.06 * n), P: V3 = [x, 0, z], q: Pose = { ...respire(debout(T, i), T, i), torse: -0.12 * fen(T, e.plouf, e.plouf + 0.2, e.retombe, e.retombe + 0.4), tete: regarde(P, ry, 0.95, [DANS[0], 1.8, DANS[2]]), bg: mM(LONG, n % 2 ? [-2.5, 0.25, -1.9] : [-1.2, 0.9, -0.9], kk), bd: mM(LONG, n % 2 ? [-1.55, -0.35, -2.0] : [-1.2, 0.9, -0.9], kk) }; return gens(i, `pl${i}`, P, ry, plante(P, ry, 0.94, q), kk > 0.5 ? F(T > e.retombe + 0.7 && n !== 1 ? "joie" : "grand", "haut", T > e.retombe + 0.7 ? "rire" : "o", [0, 0], ["joues"]) : F("normal", "haut", "ferme"), {}); });
  if (p === "bassin") { const m = suit(J_BASSIN(d), T, EK, solPlace, { amp: 1.3 }), l = k01(T, t0 + 0.2, t0 + 0.5); return [kenza(c, m.p, m.ry, { ...m.pose, tete: [mel(-0.95, -0.7, l), -0.05, 0.05 + 0.04 * h(T, 9)] }, F("plisse", "haut", "sourire", [mel(-0.3, -0.5, l), 0]), { etat: { touche: ["rebord"] } }), ...g]; }
  if (p === "fontaine") {
    const m = suit(J_BASSIN(d), T, EK, solPlace, { amp: 1.3 }), s = h(T, 2.6), q: Pose = { ...debout(T), y: 0.02 + 0.02 * s, torse: -0.1 * k, roulis: 0.05 * s, tete: [-0.12, -0.16 * k, 0.08 * s], bg: [-2.35, 0.7 + 0.05 * s, -0.5], bd: [-2.35, 0.7 - 0.05 * s, -0.5], jg: [-0.7, 0.12, 0.9], jd: [0.1, 0.12, 0.25] }, P: V3 = [m.p[0], m.p[1], m.p[2]];
    return [kenza(c, P, m.ry, mixP(m.pose, { ...pied(P, m.ry, EK, { ...q, jg: [0], jd: [0] }, 0.08), pg: 0, pd: 0 }, k), k > 0.3 ? F("grand", "haut", "o", [0, 0]) : F("normal", "haut", "sourire", [0, 0]), { ouv: k > 0.3 ? 2 : 0, fixe: true, mouille: k, etat: { touche: ["rebord"] } }), ...g];
  }
  if (p === "trempee") {
    const P: V3 = DANS, ry = 0.12, r = k01(T, e.retombe, e.retombe + 0.4), se = fen(T, e.secoue, e.secoue + 0.12, e.secoue + 0.45, e.secoue + 0.7), q: Pose = { ...respire(debout(T), T), torse: mel(-0.08, 0.1, r), roulis: 0.1 * h(T, 26) * se, tete: [0.3 * h(T, 26) * se, mel(-0.12, 0.08, r), 0.1 * h(T, 24) * se], bg: mM([-2.35, 0.7, -0.5], [-0.12, 0.42, -0.35], r), bd: mM([-2.35, 0.7, -0.5], [-0.12, 0.42, -0.35], r) };
    return [kenza(c, P, ry, pied(P, ry, EK, q, 0.05), r > 0.5 ? F("normal", "plat", "triste", [0, 0]) : F("grand", "haut", "o"), { mouille: 1 }), ...g];
  }
  // « Je l'avais dit » : la flèche au sec sous son parapluie ; miniature 1 : la même pose
  if (p === "ditbien") { const P: V3 = DANS, ry = 0.3, a = T >= 200 ? 1 : k01(T, e.dit, e.dit + 0.4), q: Pose = { ...respire(debout(T), T), torse: 0.06, tete: [mel(0.0, 0.25, a), T >= 200 ? -0.04 : 0.02, T >= 200 ? 0.1 : -0.05], bg: T >= 200 ? [-0.75, 0.75, -1.0] : CROISE.bg, bd: T >= 200 ? [-0.75, 0.75, -1.0] : CROISE.bd }; return [kenza(c, P, T >= 200 ? 0.02 : ry, pied(P, T >= 200 ? 0.02 : ry, EK, q, 0.04), T >= 200 ? F("grand", "triste", "triste", [0, -0.4]) : F("plisse", "colere", "pince", [0.6, 0]), { mouille: 1, fixe: T >= 200 }), ...g]; }
  const P = PE, app = k01(T, e.appuie - 0.4, e.appuie), fini = k01(T, e.appuie + 0.35, e.appuie + 0.7), vu = k01(T, e.vide + 0.15, e.vide + 0.6);
  if (p === "eteint") { const ry = 0.72, q0: Pose = { ...respire(debout(T), T), torse: 0.06 + 0.1 * fen(T, e.appuie - 0.1, e.appuie, e.appuie + 0.1, e.appuie + 0.3), tete: [mel(-0.45, -0.1, app), 0.03, 0], bg: [-0.6, 0.3, -1.3], bd: HANCHE }; let q = saisir(P, ry, EK, pied(P, ry, EK, q0, 0.03), { g: [0.42, 0.98, 3.2] }, app * (1 - fini)); q = { ...q, bg: mM(q.bg, [-1.0, 0.1, -1.0], fini) }; return [kenza(c, P, ry, q, fini > 0.5 ? F("normal", "haut", "sourire", [0.3, 0.5]) : F("plisse", "colere", "pince", [0.5, 0.2]), { mouille: 1, libre: T > e.appuie + 0.3 })]; }
  const ry = mel(0.5, 0.05, vu), q: Pose = { ...respire(debout(T), T), torse: -0.02, tete: [0.65 * Math.sin((T - e.vide) * 1.9) * vu, mel(0.1, -0.12, vu), 0], bg: [-1.0, 0.1, -1.0], bd: mM(HANCHE, LONG, vu) }; return [kenza(c, P, ry, pied(P, ry, EK, q, 0.01), F(T > e.vide ? "grand" : "normal", "haut", T > e.vide + 0.5 ? "o" : "sourire", [0, 0]), { mouille: 1, libre: true })];
}
// ------------------------------------------------------------------ 8. Perdue
export const MUSIC: V3[] = [[SCENE[0] - 1.45, SCENE[1], SCENE[2] + 0.3], [SCENE[0], SCENE[1], SCENE[2] - 0.6], [SCENE[0] + 1.45, SCENE[1], SCENE[2] + 0.3]];
function trio(c: Ctx): ActeurM[] {
  const { T } = c, w = 11.2; return MUSIC.map((P, i) => { const s = Math.sin(T * w * 0.5 + i), b = Math.abs(s), q: Pose = { ...debout(T, i), y: -0.05 * b, roulis: 0.06 * s, tete: [0.2 * Math.sin(T * 2.8 + i), 0.04, 0.12 * s], bg: i === 0 ? [-0.85, -0.05, -1.35] : i === 1 ? [-0.95, 0.15, -1.25 + 0.12 * h(T, 11)] : [-1.15 + 0.35 * h(T, w), 0.12, -1.0], bd: i === 0 ? [-0.55 + 0.18 * h(T, w), 0.1, -1.55] : i === 1 ? [-0.95, 0.15 + 0.16 * h(T, 5.6), -1.25] : [-1.15 - 0.35 * h(T, w), 0.12, -1.0] };
    return acteur(`trio${i}`, P, [0.18, 0, -0.18][i], 0.84, pied(P, [0.18, 0, -0.18][i], 0.84, q, 0.05 * b), TRIO[i], F("joie", "haut", i === 1 ? "rire" : "sourire", [0, 0], ["joues"]), { figurant: true, plus: (L, sq) => {
      if (i === 0) { const M = tr(sq.torse, [0.02, 0.28, 0.42], [0.12, 0, 0.42]); sp(L, [-0.2, 0, 0], [0.62, 0.56, 0.2], "#C8783A", "bois", undefined, M); sp(L, [0.12, 0, 0], [0.46, 0.44, 0.19], "#C8783A", "bois", undefined, M); cy(L, [-0.02, 0, 0.1], [0.2, 0.02, 0.2], "#3A1E14", "mat", [PI / 2, 0, 0], M, undefined, N); J0(L, [0.62, 0, 0.02], [0.8, 0.1, 0.08], "#6A3A20", "bois", M); J0(L, [1.05, 0, 0.02], [0.18, 0.17, 0.07], "#4A2818", "bois", M); }
      if (i === 1) { const o = 0.16 + 0.12 * (0.5 + 0.5 * h(T, 5.6)), M = tr(sq.torse, [0, 0.36, 0.5]); for (const s2 of [-1, 1]) J0(L, [s2 * (0.16 + o), 0, 0], [0.14, 0.52, 0.34], "#D8283A", "lisse", M, [0, 0, -s2 * 0.12]); for (let k = 0; k < 6; k++) J0(L, [(k - 2.5) * (0.13 + o) * 0.34, 0, 0], [0.05, 0.46, 0.3], k % 2 ? "#FFF0DC" : "#8A1E2E", "papier", M); }
      if (i === 2) { cy(L, [P[0] - 0.16, P[1] + 0.42, P[2] + 0.55], [0.52, 0.84, 0.52], "#E8A83A", "bois", undefined, null, undefined, N); cy(L, [P[0] - 0.16, P[1] + 0.85, P[2] + 0.55], [0.55, 0.05, 0.55], "#FFF6E4", "lisse", undefined, null, undefined, N); }
    } }); });
}
function crepier(c: Ctx): ActeurM { const { T } = c, a = -0.62, P: V3 = [CREPES[0] + 0.86 * Math.sin(-a), 0, CREPES[2] - 0.86 * Math.cos(a)], s = h(T, 4.2), q: Pose = { ...debout(T, 3), tete: [0.1, 0.05 - 0.25 * Math.max(0, s), 0.06], bg: [-0.95 - 0.25 * Math.max(0, s), 0.05, -0.9], bd: [-0.8, 0.1, -0.9] }; return acteur("crepier", P, a + 0.15, 0.96, plante(P, a + 0.15, 0.96, q), CREPIER, F("normal", "haut", "sourire", [0, 0], ["moustache", "joues"]), { figurant: true, plus: (L, sq) => { const M = tr(sq.coudeG, [0, -0.52, 0.1], [-1.35, 0, 0]); cy(L, [0, -0.2, 0], [0.07, 0.5, 0.07], "#4A2E22", "bois", undefined, M, undefined, N); cy(L, [0, -0.72, 0.02], [0.62, 0.07, 0.62], "#33343E", "metal", [PI / 2, 0, 0], M, undefined, N); const q2 = pt(M, [0, -0.72, 0.1]), u = Math.max(0, Math.sin(T * 4.2 - 0.35)); cy(L, [q2[0], q2[1] + 0.08 + 1.05 * u, q2[2]], [0.54, 0.035, 0.54], "#F2C070", "mat", [T * 9 * (u > 0.02 ? 1 : 0), 0, 0.1], null, undefined, N); } }); }
export const PF: V3 = [0.8, 0, 0.8], PK8: V3 = [-0.82, 0, 0.75];
function ruelle(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "perdue") { const P: V3 = [0, 0, 1.0], u = T - e.c(p), a = Math.sin(u * 3.3), q: Pose = { ...respire(debout(T), T, 0, 0.3), torse: 0.03, tete: [0.95 * a, -0.05, 0.05 * a], bg: mM([-0.7, 0.75, -1.0], [-2.35, -0.1, -2.0], k01(T, 56.0, 56.35)), bd: mM([-0.7, 0.75, -1.0], [-2.35, -0.1, -2.0], k01(T, 56.0, 56.35)) }, ry = 0.5 * a; return [kenza(c, P, ry, pied(P, ry, EK, q, 0.03), F("grand", "inquiet", "o", [0.5 * a, 0]), { libre: true, etat: { glisse: true } })]; }
  const L = [...trio(c), crepier(c)];
  if (p === "concert") { const P: V3 = [-0.95, 0, 0.9], a = k01(T, e.livre + 0.75, e.livre + 1.15), ry = mel(1.75, 0.45, a), b = Math.abs(h(T, 11)) * a, q: Pose = { ...debout(T), y: -0.04 * b, torse: -0.05, tete: [mel(0.35, 0.05, a), -0.08, 0.08 * h(T, 6)], bg: mM([-0.4, 0.5, -1.3], [-1.35 + 0.1 * h(T, 11), 0.4, -1.2], a), bd: mM([-0.4, 0.5, -1.3], [-1.35 - 0.1 * h(T, 11), 0.4, -1.2], a) }; return [kenza(c, P, ry, pied(P, ry, EK, q, 0.04 * b), F(a > 0.5 ? "joie" : "grand", "haut", "rire", [0, 0], ["joues"]), { libre: true, etat: { glisse: true } }), ...L]; }
  if (p === "crepe") { const P: V3 = [-0.1, 0, 0.85], a = fen(T, e.croque - 0.4, e.croque - 0.1, e.croque + 0.1, e.croque + 0.3), z = k01(T, e.croque + 0.2, e.croque + 0.45), ry = 0.2, s = h(T, 5.6), q0: Pose = { ...debout(T), y: -0.03 * Math.abs(s) * z, roulis: 0.07 * s * z, tete: [-0.08, mel(0.08, -0.16, z), 0.1 * s * z], bg: mM([-0.4, 0.2, -1.2], [-0.7, 0.8, -1.2], z), bd: [-1.05, 0.05, -1.4] }, sq: V3 = [P[0] - 0.12, 2.0, P[2] + 0.66]; return [kenza(c, P, ry, saisir(P, ry, EK, pied(P, ry, EK, q0, 0.03), { d: [sq[0] - 0.2, sq[1] - 0.42, sq[2] + 0.1] }, 0.6 + 0.4 * a), z > 0.5 ? F("joie", "doux", "sourire", [0, 0], ["joues"]) : F("normal", "haut", "sourire", [0, 0.4]), { crepe: true, libre: true }), ...L]; }
  if (p === "fille") {
    const r = k01(T, e.rire, e.rire + 0.3), s = h(T, 5.6), b = Math.abs(h(T, 5.6)), q: Pose = { ...debout(T), y: -0.05 * b * r, torse: 0.05, roulis: 0.045 * s * r, tete: [mel(0.5, 0.25, r), mel(0.2, -0.1, r), 0.12 * s * r], bg: mM([0.1, 0.25, -0.3], [-2.75, 0.05 - 1.4 * r * (1 - r), -0.45 - 0.3 * b], r), bd: mM([-0.2, 0.2, -0.5], [-2.3 + 0.3 * s, 0.5, -0.6], r) }, q2: Pose = { ...debout(T, 1), y: -0.05 * (1 - b) * r, roulis: -0.045 * s * r, tete: [mel(-0.3, -0.25, r), mel(0.24, -0.1, r), -0.12 * s * r], bg: [-0.55, 0.02, -1.0], bd: [-0.55, 0.02, -1.0] };
    return [kenza(c, PK8, 0.45, pied(PK8, 0.45, EK, q, 0.04 * b * r), r > 0.4 ? F("joie", "haut", "rire", [0, 0], ["joues"]) : F("bas", "haut", "sourire", [0.6, 0.4]), { libre: true }), fille(c, PF, -0.35, pied(PF, -0.35, EFI, q2, 0.04 * (1 - b) * r), r > 0.4 ? F("joie", "haut", "rire") : F("grand", "inquiet", "o", [-0.2, 0.5]), { plan: true, ouv: r > 0.4 && h(T, 14) > 0 ? 1 : 0 }), ...L];
  }
  if (p === "rallume") { const P: V3 = [-0.35, 0, 0.95], a = k01(T, e.jeton - 0.45, e.jeton), l = k01(T, e.jeton + 0.1, e.jeton + 0.45), ry = 0.25, q0: Pose = { ...respire(debout(T), T), torse: 0.05, tete: [mel(0.1, 0.4, l), mel(0.26, 0.2, l), 0.05], bg: [-0.95, 0.0, -1.1], bd: [-0.8, 0.1, -0.9] }; let q = saisir(P, ry, EK, pied(P, ry, EK, q0, 0.02), { g: [P[0] + 0.3, 1.2, P[2] + 0.62], d: [P[0] + 0.08, 1.4 - 0.12 * a + 0.12 * k01(T, e.jeton, e.jeton + 0.1), P[2] + 0.66] }, 1 - l); if (l > 0) q = { ...q, bg: mM(q.bg, [-1.0, 0.6, -0.8], l), bd: mM(q.bd, [-1.0, 0.6, -0.8], l) }; return [kenza(c, P, ry, q, l > 0.4 ? F("grand", "haut", "o", [0.5, 0.5]) : F("bas", "doux", "sourire", [0.2, 0.5]), { libre: true }), ...L]; }
  if (p === "ouetiez") { const P: V3 = [-0.68, 0, 0.95], k = k01(T, e.surgit, e.surgit + 0.18), ry = 0.45, q: Pose = { ...debout(T), torse: -0.24 * k + 0.02 * h(T, 24), tete: [mel(0.2, 0.15, k), -0.1 * k, 0.04 * h(T, 22)], bg: [-1.1, 0.85, -0.8], bd: [-0.9, 0.85, -0.8] }; return [kenza(c, P, ry, pied(P, ry, EK, q, 0.08 * k), F("grand", "haut", "pince", [0.5, -0.4], ["sueur"]), { etat: { glisse: true } }), ...L]; }
  const P: V3 = [-0.12, 0, 0.9], k = k01(T, e.serre - 0.2, e.serre + 0.15), s = h(T, 7), q: Pose = { ...debout(T), roulis: 0.07 * s * k, tete: [0.1 * s, -0.02, -0.14 * k], bg: mM([-1.1, 0.85, -0.8], [-0.62, -0.42, -1.5], k), bd: mM([-0.9, 0.85, -0.8], [-0.15, 0.3, -0.6], k) }; return [kenza(c, P, 0.05, pied(P, 0.05, EK, q, 0.03), k > 0.6 ? F(T > e.serre + 0.75 ? "joie" : "grand", "triste", "sourire", [0, -0.4], ["joues"]) : F("grand", "haut", "o"), {}), ...L];
}
// ------------------------------------------------------------------ 10. Demain… et le bruit de soupe
export const PK10: V3 = [-0.74, 0, 0.9], P12: V3 = [-0.42, 0, 1.3], PM12: V3 = [-2.05, 0, -2.6];
function fin(c: Ctx): ActeurM[] {
  const { T, e, p } = c;
  if (p === "question") {
    const k = k01(T, e.c(p) + 0.1, e.c(p) + 0.45), hd = fen(T, e.hoche, e.hoche + 0.25, e.fin - 0.5, e.fin - 0.1), P = P12, ry = 0.1, s = h(T, 2.2), q: Pose = { ...respire(debout(T), T), torse: 0.03 + 0.08 * hd, roulis: 0.03 * s, tete: [0.05 * s + 0.0 * hd, 0.0 - 0.05 * hd, 0.16 * hd + 0.05 * s], bg: mM(LONG, CROISE.bg, k), bd: mM(LONG, CROISE.bd, k) };
    const po = k01(T, e.c(p) + 0.9, e.c(p) + 1.5), M = PM12, qm: Pose = { ...respire(debout(T, 2), T), torse: 0.1 + 0.05 * h(T, 2.6), roulis: -0.1 * po, tete: [mel(0.6, 0.15, po), 0, 0.12 * h(T, 2.6)], bg: [-1.15, 0.1, -1.2 + 0.2 * h(T, 5)], bd: [-0.5, 0.2, -1.2] };
    return [kenza(c, P, ry, croise(P, ry, EK, pied(P, ry, EK, { ...q, bg: LONG, bd: LONG }, 0.01), k), F("normal", hd > 0.4 ? "haut" : "plat", hd > 0.4 ? "sourire" : "pince", [0, 0]), { ouv: undefined }), mamie(c, M, 0.25, plante(M, 0.25, EM, qm), F("normal", "haut", "sourire", [0.3, 0]), { casque: true, louche: "g", figurant: true }), gens(1, "pa", [2.2, 0, -4.4], -0.3, plante([2.2, 0, -4.4], -0.3, 0.95, { ...respire(debout(T, 1), T), tete: [0.2 * s, 0, 0] }), PARFAIT())];
  }
  if (p === "demain") { const a = k01(T, e.ou, e.ou + 0.3), P = PK10, ry = 0.35, q: Pose = { ...respire(debout(T), T), tete: [mel(0.3, 0.42, a), -0.04, -0.14 * a + 0.03 * h(T, 3)], bg: mM([-0.2, 0.15, -0.3], [-0.85, -0.42, -1.75], a), bd: mM([-0.2, 0.15, -0.3], [-0.85, -0.42, -1.75], a) }; return [kenza(c, P, ry, croise(P, ry, EK, pied(P, ry, EK, { ...q, bg: LONG, bd: LONG }, 0.02), a), F("normal", "triste", "sourire", [0.6, -0.1], ["joues"]), {}), gens(4, "pa", [-1.7, 0, -5.2], 0.3, plante([-1.7, 0, -5.2], 0.3, 0.95, { ...respire(debout(T, 1), T) }), PARFAIT())]; }
  // elle renifle, elle fronce, elle tend l'oreille ; Mamie, chez elle, remue sa soupe et parle au micro, de dos ; puis elle nous voit
  const P = PK10, u = k01(T, e.attends, e.attends + 0.25), o = k01(T, e.recule + 0.3, e.recule + 0.6), ry = mel(0.35, 0.0, u), fig = p === "mamie", q: Pose = { ...respire(debout(T), T), torse: 0.05 + 0.08 * o, tete: [mel(0.35, 0.0, u) + 0.05 * h(T, 6), -0.04 - 0.02 * h(T, 16) * u * (1 - o), 0.14 * o], bg: mM([-0.85, -0.42, -1.75], [-2.35, 0.1, -2.1], o), bd: mM([-0.85, -0.42, -1.75], HANCHE, u) };
  const K = kenza(c, P, ry, fig ? pied(P, 0, EK, { ...q, bg: HANCHE, bd: HANCHE, tete: [0.0, 0.0, 0] }, 0.01) : pied(P, ry, EK, q, 0.02), F("plisse", "colere", "pince", [0, 0]), {});
  const M = MAMIE10, vu = T >= 200 ? 1 : k01(T, e.voit, e.voit + 0.3), pl = T >= 200 ? 0 : k01(T, e.plonge, e.plonge + 0.42), ryM = mel(PI, 0.02, vu), peur = vu * (1 - pl), qm: Pose = { ...respire(debout(T, 2), T, 2, 0.5 * vu), torse: mel(0.16, -0.04, vu) + 0.12 * pl, tete: [mel(0.25 * h(T, 3), 0, vu), mel(0.1, -0.05, vu) - 0.18 * pl, 0.05 * h(T, 9) * vu], bg: mM([-1.2, 0.1, -1.0], [-1.0, 0.75, -1.3], vu), bd: mM([-0.95, 0.15, -1.0 + 0.2 * h(T, 7)], [-1.35, 0.6, -0.95], vu) };
  return [K, mamie(c, [M[0], M[1], M[2]], ryM, pied(M, ryM, EM, qm, 0.03 + 0.86 * pl), peur > 0.4 ? F("grand", "haut", "force", [0, 0], ["sueur"]) : pl > 0.4 ? F("grand", "inquiet", "pince", [0, 0], ["sueur"]) : F("normal", "doux", "sourire"), { casque: true, louche: "d", fixe: vu > 0.3, etat: { glisse: true, touche: ["bureau"] } })];
}

// ------------------------------------------------------------------ Tous les acteurs
const memo = new WeakMap<Donnees, Map<number, ActeurM[]>>();
export function acteurs(d: Donnees, T: number): ActeurM[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const cle = Math.round(T * 1000); let r = m.get(cle); if (r) return r; if (m.size > 40) m.clear();
  const p = planDe(d, T), c: Ctx = { d, T, e: E(d), p };
  switch (p) {
    case "chienrond": case "stop": case "pasvrai": case "wesh": case "arrivee": r = betise(c); break;
    case "ville": case "volant": r = ville(c); break; case "ballet": r = ballet(c); break;
    case "kevin": case "merci": r = kevinRue(c); break; case "billet": case "chiot": case "amour": r = vignette(c); break;
    case "mien": case "supplie": case "pouce": case "repondu": r = p === "pouce" ? [] : lemien(c); break;
    case "soupe": case "cestbon": case "special": case "recalcul": case "laser": r = soupe(c); break;
    case "demitour": case "non": case "veux": case "gauche": r = virages(c); break;
    case "bassin": case "fontaine": case "trempee": case "ditbien": case "eteint": case "plusrien": r = fontaine(c); break;
    case "perdue": case "concert": case "crepe": case "fille": case "rallume": case "ouetiez": case "inquiete": r = ruelle(c); break;
    default: r = fin(c);
  }
  m.set(cle, r); return r;
}
export const trouve = (d: Donnees, T: number, id: string): ActeurM | undefined => acteurs(d, T).find((a) => a.id === id);
void G; void borne; void lisse; void BASSIN; void RB; void HB;

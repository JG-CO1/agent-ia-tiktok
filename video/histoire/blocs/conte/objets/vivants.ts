/**
 * « Les objets ont la rage » (humour-objets) — les OBJETS VIVANTS. Chacun parle avec SES pièces : le frigo soulève sa porte de congélateur (langue = bac à glaçons,
 * dents de givre, deux magnets pour les yeux, des clayettes au bout des bras) ; le canapé ouvre son sommier, ses coussins sont des paupières ; la chaussette parle par
 * son bord-côte ; la brosse a des sourcils de poils ; le réveil une moustache d'aiguilles ; le yaourt claque son opercule. Fonctions pures.
 */
import { PI, alea, borne, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { texDessin, texYaourt } from "./toile";

type Bo = { c: V3; h: V3 };
export type Vivant = { id: string; M: M4; o: number; /** boîtes locales : tête, bassin, reste */ boites: Bo[]; dessine: (L: ListeO) => void; /** héros du plan : le cadrage le garde entier */ sujet?: boolean };
/** Boîtes d'un objet dans le monde (droites), pour le contrôle de cadrage. */
export const boitesMonde = (v: Vivant): Bo[] => v.boites.map((b) => { const e = v.M.elements; return { c: pt(v.M, b.c), h: [0, 1, 2].map((i) => Math.abs(e[i]) * b.h[0] + Math.abs(e[4 + i]) * b.h[1] + Math.abs(e[8 + i]) * b.h[2]) as V3 }; });
/** Humeur commune : `col` 1 = colère, −1 = tristesse ; `paup` 0 ouvert … 1 fermé ; `cible` = ce qu'il regarde (monde). */
export type Humeur = { cible: V3; col?: number; paup?: number; /** force du regard ; 0 = droit devant */ k?: number };
/** Direction du regard vers un point du monde, dans le repère de l'œil. */
function vers(M: M4, o: V3, h: Humeur): [number, number] {
  const q = pt(M.clone().invert(), h.cible), dx = q[0] - o[0], dy = q[1] - o[1], dz = Math.max(0.15, q[2] - o[2]), n = Math.hypot(dx, dy, dz) || 1, k = h.k ?? 1;
  return [borne((dx / n) * 1.5, -1, 1) * k, borne((dy / n) * 1.5, -1, 1) * k];
}
/** Un œil rond posé sur une face (+z) : blanc, pupille, reflet, paupière de la couleur du corps. `s` = −1 (droite de l'objet) ou 1. */
function oeil(L: ListeO, M: M4, p: V3, r: number, h: Humeur, c: string, s: number, k: Fam = "lisse", blanc = "#EFEBDF"): void {
  const g = vers(M, p, h), pa = h.paup ?? 0;
  sp(L, p, [2 * r, 2 * r, r * 0.7], blanc, "lisse", undefined, M);
  if (pa < 0.93) { const x = p[0] + g[0] * r * 0.42, y = p[1] + g[1] * r * 0.42; sp(L, [x, y, p[2] + r * 0.25], [r * 0.98, r * 0.98, r * 0.3], "#17121A", "lisse", undefined, M); sp(L, [x - r * 0.18, y + r * 0.2, p[2] + r * 0.39], [r * 0.3, r * 0.3, r * 0.08], "#FFFFFF", "lum", undefined, M, 0.9); }
  if (pa > 0.03) { const y1 = p[1] + r * 1.1, e = 2.2 * r * Math.min(1, pa); bx(L, [p[0], y1 - e / 2, p[2] + r * 0.12], [r * 2.24, e, r * 0.82], c, k, [0, 0, pa > 0.93 ? 0 : s * 0.3 * (h.col ?? 0)], M, undefined, false); }
}
/** Clignement ; jamais quand l'œil est grand ouvert (moment fort). */
const cligne = (T: number, g: number, pa = 1): number => { if (pa <= 0.16) return 0; const u = (T * (0.23 + 0.07 * alea(g)) + alea(g * 3)) % 1; return u < 0.04 ? 1 : 0; };
const mix3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];

// ------------------------------------------------------------------ LE FRIGO
export const ROUGE = "#D6382F";
export const FR = { l: 1.6, h: 3.2, p: 1.3, yb: 2.2 };
export type BrasF = { e: V3; h: V3; r: V3 };
/** Bras du frigo (côté `s` : 1 = sa gauche) : coude, main, rotation de la clayette. */
export const BF = {
  hanche: (s: number): BrasF => ({ e: [s * 1.42, 1.42, 0.05], h: [s * 0.92, 1.0, 0.36], r: [0.2, 0, s * 0.9] }),
  croise: (s: number): BrasF => ({ e: [s * 1.12, 1.32, 0.62], h: [-s * 0.3, 1.56 + 0.1 * s, 1.02 + 0.06 * s], r: [0.15, 0, s * 1.35] }),
  ballant: (s: number): BrasF => ({ e: [s * 1.04, 1.32, 0.02], h: [s * 1.02, 0.66, 0.16], r: [0, 0, 0] }),
  coeur: (s: number): BrasF => ({ e: [s * 1.2, 1.3, 0.5], h: [s * 0.16, 1.62, 1.0], r: [0.1, 0, s * 0.9] }),
  vers: (h: V3, e: V3, r: V3 = [0, 0, 0]): BrasF => ({ e, h, r }),
};
export const mixB = (a: BrasF, b: BrasF, k: number): BrasF => ({ e: mix3(a.e, b.e, k), h: mix3(a.h, b.h, k), r: mix3(a.r, b.r, k) });
/** Clayette (grille de frigo) : la main. Origine au poignet, elle part vers le bas (−y). */
function clayette(L: ListeO, M: M4): void {
  const c = "#D4DCE2"; for (const x of [-0.24, 0.24]) bx(L, [x, -0.26, 0], [0.05, 0.54, 0.05], c, "metal", undefined, M, undefined, false); for (const y of [-0.01, -0.52]) bx(L, [0, y, 0], [0.52, 0.05, 0.05], c, "metal", undefined, M, undefined, false);
  for (let i = 0; i < 4; i++) bx(L, [-0.144 + i * 0.096, -0.26, 0], [0.024, 0.5, 0.024], c, "metal", undefined, M, undefined, false); sp(L, [0, 0.03, 0], [0.17, 0.17, 0.17], "#8A949C", "metal", undefined, M);
}
export type EtatFrigo = {
  p: V3; ry: number; ech?: number; /** penché en avant */ pen?: number; roulis?: number; saut?: number; o: number; /** ouverture de la grande porte (rad) */ porte?: number; hum: Humeur; /** lumière intérieure 0..1,5 */ lum?: number; froid?: string;
  g?: BrasF; d?: BrasF; T: number; /** tape du pied */ tape?: number; sansDos?: boolean; /** tiroir du milieu tiré (u) */ bac?: number; /** choses posées sur la clayette du milieu (repère du frigo) */ dedans?: (L: ListeO, B: M4) => void;
  /** larmes 0..1 ; magnets de travers 0..1 */ pleure?: number; trav?: number; /** lèvre qui tremble */ tremble?: number; sujet?: boolean;
};
/** Repère du corps du frigo (il pivote sur ses pieds avant). */
export const corpsFrigo = (e: Pick<EtatFrigo, "p" | "ry" | "ech" | "pen" | "roulis" | "saut">): M4 => tr(tr(tr(null, [e.p[0], e.p[1] + (e.saut ?? 0), e.p[2]], [0, e.ry, 0], e.ech ?? 1), [0, 0, 0.6], [e.pen ?? 0, 0, e.roulis ?? 0]), [0, 0, -0.6]);
export function frigo(e: EtatFrigo): Vivant {
  const B = corpsFrigo(e), T = e.T, c = ROUGE, c2 = nuance(c, 1.12), c3 = nuance(c, 0.8), lum = e.lum ?? 0.3, froid = e.froid ?? "#CFEBFF", tv = e.trav ?? 0;
  return { id: "frigo", M: B, o: e.o, sujet: e.sujet, boites: [{ c: [0, 2.72, 0.02], h: [0.8, 0.5, 0.72] }, { c: [0, 0.7, 0], h: [0.8, 0.68, 0.66] }, { c: [0, 1.7, 0], h: [0.8, 0.5, 0.66] }], dessine: (L) => {
    const b = (p: V3, s: V3, k: string, f: Fam = "lisse", r?: V3, M: M4 = B, nom: string | false = false, l?: number) => bx(L, p, s, k, f, r, M, l, nom);
    // pieds (l'un tape)
    for (const s of [-1, 1]) for (const z of [-1, 1]) { const M = tr(B, [s * 0.58, 0.14, z * 0.42 + (z > 0 ? -0.1 : 0)], [z > 0 && s > 0 ? -0.55 * (e.tape ?? 0) : 0, 0, 0]); b([0, -0.06, z > 0 ? 0.14 : 0], [0.24, 0.13, 0.34], "#2A2C32", "mat", undefined, M); }
    // la carcasse : creuse
    for (const s of [-1, 1]) { b([s * 0.755, 1.17, 0], [0.09, 2.06, 1.3], c, "lisse", undefined, B, "frigo"); b([s * 0.695, 1.17, 0.02], [0.03, 1.94, 1.22], "#E6EEF2", "mat"); }
    if (!e.sansDos) { b([0, 1.17, -0.61], [1.5, 2.06, 0.08], c3, "lisse", undefined, B, "frigo"); b([0, 1.17, -0.55], [1.38, 1.94, 0.03], froid, "lum", undefined, B, false, 0.16 + 0.62 * lum); }
    b([0, 0.2, 0], [1.6, 0.13, 1.3], c, "lisse", undefined, B, "frigo"); b([0, 0.275, 0.02], [1.38, 0.03, 1.2], "#E6EEF2", "mat"); b([0, 2.13, 0], [1.6, 0.14, 1.3], c, "lisse", undefined, B, "frigo"); b([0, 2.05, 0.02], [1.38, 0.03, 1.2], "#E6EEF2", "mat");
    b([0, 2.035, 0.1], [0.5, 0.03, 0.4], "#F4FBFF", "lum", undefined, B, false, 0.5 + 1.3 * lum); // plafonnier
    for (const y of e.sansDos ? [1.0] : [1.0, 1.55]) { b([0, y, 0.0], [1.36, 0.035, 1.1], "#BFE3F0", "verre"); b([0, y, 0.55], [1.36, 0.05, 0.05], "#D4DCE2", "metal"); }
    { const z = e.bac ?? 0; b([0, 0.48, 0.5 + z], [1.26, 0.34, 0.05], "#A8D6EA", "verre"); b([0, 0.64, 0.52 + z], [1.28, 0.05, 0.07], "#EAF4F8", "lisse"); b([0, 0.34, 0.0 + z], [1.24, 0.04, 0.98], "#A8D6EA", "verre"); }
    e.dedans?.(L, B);
    // la grande porte : charnière à sa droite (x < 0)
    { const D = tr(B, [-0.8, 0, 0.65], [0, -(e.porte ?? 0), 0]);
      b([0.8, 1.17, 0.09], [1.58, 2.0, 0.17], c, "lisse", undefined, D, "porte du frigo"); b([0.8, 1.17, -0.01], [1.42, 1.86, 0.05], "#E6EEF2", "mat", undefined, D);
      for (const y of [0.42, 1.0, 1.56]) { b([0.8, y, -0.15], [1.24, 0.05, 0.22], "#D8E6EC", "lisse", undefined, D); b([0.8, y + 0.12, -0.25], [1.24, 0.12, 0.03], "#BFE3F0", "verre", undefined, D); }
      const P: Array<[number, number, number, number, string, string]> = [[0.42, 0.45, 0.17, 0.5, "#F2EEE2", "#4A90D0"], [0.68, 0.45, 0.15, 0.42, "#7A3A1E", "#F0C030"], [1.1, 0.45, 0.16, 0.36, "#5AA84A", "#F4F0E4"], [0.45, 1.03, 0.16, 0.26, "#E8B030", "#C8402A"], [0.7, 1.03, 0.14, 0.32, "#D8402A", "#F4F0E4"]];
      for (const [x, y, r, h, k, k2] of P) { cy(L, [x, y + h / 2, -0.15], [r, h, r], k, "lisse", undefined, D, undefined, false); cy(L, [x, y + h + 0.03, -0.15], [r * 0.6, 0.07, r * 0.6], k2, "mat", undefined, D, undefined, false); }
      for (let i = 0; i < 5; i++) sp(L, [0.42 + i * 0.19, 1.67, -0.15], [0.14, 0.18, 0.14], i % 2 ? "#E8C8A0" : "#F2E2CC", "mat", undefined, D);
      b([1.44, 1.22, 0.24], [0.08, 0.84, 0.08], "#E4E8EC", "metal", undefined, D); for (const y of [0.84, 1.6]) b([1.44, y, 0.2], [0.07, 0.07, 0.1], "#B8C0C8", "metal", undefined, D);
      b([0.8, 0.26, 0.185], [1.5, 0.05, 0.02], "#F0E6D0", "metal", undefined, D); pq(L, [0.62, 1.36, 0.186], [0.62, 0.78], texDessin(), { M: D, r: [0, 0, 0.05], rug: 0.9 }); sp(L, [0.64, 1.72, 0.2], [0.11, 0.11, 0.06], "#35B27A", "lisse", undefined, D); sp(L, [1.1, 0.86, 0.2], [0.13, 0.13, 0.06], "#F2B93A", "lisse", undefined, D); sp(L, [1.02, 0.6, 0.2], [0.1, 0.1, 0.06], "#5A9AE0", "lisse", undefined, D); }
    // l'intérieur de la bouche : lumière froide, langue = bac à glaçons
    b([0, 2.215, 0.05], [1.44, 0.03, 1.16], "#7A1E22", "mat"); { const la = 0.35 + 0.65 * e.o; b([0, 2.26, 0.22], [0.86, 0.09, 0.84], "#5FB4E6", "lisse", [-0.16 * e.o, 0, 0]); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) b([-0.27 + i * 0.27, 2.315 + 0.03 * j, 0.02 + j * 0.36], [0.21, 0.07, 0.28], "#D8F2FF", "lisse", [-0.16 * e.o, 0, 0]); b([0, 2.44, -0.52], [1.4, 0.42, 0.03], froid, "lum", undefined, B, false, 0.5 * la); }
    // la tête : la porte du congélateur, qui se soulève
    const tr_ = (e.tremble ?? 0) * 0.02 * Math.sin(T * 44), H = tr(B, [0, 2.2, -0.65], [-0.4 * e.o - 0.02 + tr_, 0, 0.02 * Math.sin(T * 1.9) + (e.o ? 0.03 * Math.sin(T * 13) : 0)]);
    b([0, 0.5, 0.62], [1.6, 1.0, 1.24], c, "lisse", undefined, H, "frigo"); b([0, 0.5, 1.3], [1.58, 0.94, 0.16], c2, "lisse", undefined, H, "frigo"); b([0, 0.02, 0.66], [1.62, 0.06, 1.34], "#F0E6D0", "metal", undefined, H); b([0.64, 0.24, 1.42], [0.26, 0.07, 0.08], "#E4E8EC", "metal", undefined, H);
    if (e.o > 0.05) for (let i = 0; i < 8; i++) { const h = (0.13 + 0.1 * alea(i * 3)) * Math.min(1, e.o * 3); sp(L, [-0.63 + i * 0.18, -0.02 - h * 0.35, 1.2], [0.12, h * 1.5, 0.12], "#E4F6FF", "lisse", undefined, H); }
    // sur la tête : la boîte de céréales et une banane, qui sautent quand il crie
    { const j = 0.1 * e.o * Math.abs(Math.sin(T * 17)); b([-0.42, 1.32 + j, 0.5], [0.44, 0.62, 0.2], "#F2A83A", "papier", [0.02, 0.25, 0.12 * e.o], H); b([-0.42, 1.36 + j, 0.608], [0.3, 0.2, 0.01], "#FFF2D0", "papier", [0.02, 0.25, 0.12 * e.o], H); for (let i = 0; i < 4; i++) sp(L, [0.22 + i * 0.12, 1.08 + j * 0.6 + 0.05 * Math.sin((i * PI) / 3), 0.55], [0.17, 0.13, 0.13], "#F6D23A", "lisse", undefined, H); }
    // deux magnets pour les yeux, deux barres aimantées pour les sourcils
    const hu = { ...e.hum, paup: Math.max(e.hum.paup ?? 0, cligne(T, 1, e.hum.paup)) }, col = hu.col ?? 0;
    for (const s of [-1, 1]) {
      const M = tr(H, [s * 0.38 + 0.06 * tv * s, 0.5 - 0.1 * tv * (s > 0 ? 1 : -0.4), 1.39], [0, 0, tv * s * 0.35]); cy(L, [0, 0, 0], [0.56, 0.06, 0.56], s > 0 ? "#FFC93A" : "#4FC4D8", "lisse", [PI / 2, 0, 0], M, undefined, false); oeil(L, M, [0, 0, 0.05], 0.215, hu, c2, s);
      b([0, 0.315 - 0.07 * Math.max(0, col) + 0.04 * Math.max(0, -col), 0.09], [0.5, 0.115, 0.11], "#2A1A22", "lisse", [0, 0, s * (0.4 * col)], M);
      const pl = e.pleure ?? 0; if (pl > 0.02) { b([s * 0.05, -0.42 - 0.25 * pl, 0.0], [0.1, 0.5 * pl + 0.02, 0.05], "#8FD6F8", "lisse", undefined, M); for (let i = 0; i < 4; i++) { const u = (T * 1.5 + i / 4 + s * 0.13) % 1; sp(L, [s * 0.05, -0.18 - 1.5 * u * u, 0.1 + 0.1 * u], [0.13 * pl, 0.18 * pl, 0.12 * pl], "#A8E2FC", "lisse", undefined, M); } }
    }
    if ((e.pleure ?? 0) > 0.02) for (let i = 0; i < 9; i++) { const pl = e.pleure!, u = (T * 1.1 + alea(i)) % 1; b([-0.66 + i * 0.165, 2.14 - 0.42 * pl * (0.6 + alea(i * 3)), 0.835], [0.08, 0.8 * pl * (0.6 + alea(i * 3)), 0.03], "#9ADCF8", "lisse"); sp(L, [-0.66 + i * 0.165, 2.0 - 1.9 * u * u, 0.88], [0.09, 0.13, 0.09], "#C4ECFC", "lisse", undefined, B); }
    // les bras : deux tuyaux annelés, une clayette au bout
    for (const s of [1, -1]) { const a = (s > 0 ? e.g : e.d) ?? BF.ballant(s), S: V3 = [s * 0.82, 1.92, 0.12]; tube(L, pt(B, S), pt(B, a.e), 0.12, "#AEB8C0", "metal"); tube(L, pt(B, a.e), pt(B, a.h), 0.11, "#AEB8C0", "metal"); sp(L, S, [0.24, 0.24, 0.24], "#8A949C", "metal", undefined, B); sp(L, a.e, [0.17, 0.17, 0.17], "#8A949C", "metal", undefined, B); clayette(L, tr(B, a.h, a.r)); }
  } };
}

// ------------------------------------------------------------------ LE CANAPÉ
export const ORANGE = "#EE8A2C";
export type EtatCanape = { p: V3; ry: number; ech?: number; roulis?: number; pen?: number; o: number; hum: Humeur; T: number; /** ressort sorti 0..1,4 */ ressort?: number; /** creux du corps 0..1 */ moule?: number; /** gonflement (pouf) */ gonfle?: number; bosse?: number; miettes?: boolean; sujet?: boolean };
export const repereCanape = (e: Pick<EtatCanape, "p" | "ry" | "ech" | "roulis" | "pen">): M4 => tr(null, e.p, [e.pen ?? 0, e.ry, e.roulis ?? 0], e.ech ?? 1, "YXZ");
export function canape(e: EtatCanape): Vivant {
  const M = repereCanape(e), T = e.T, c = ORANGE, HS = 0.5, g = e.gonfle ?? 0, mo = e.moule ?? 0;
  return { id: "canape", M, o: e.o, sujet: e.sujet, boites: [{ c: [0, 1.45, -0.7], h: [1.5, 0.5, 0.24] }, { c: [0, 0.35, 0.1], h: [1.6, 0.35, 0.7] }], dessine: (L) => {
    const b = (p: V3, s: V3, k: string, f: Fam = "tissu", r?: V3, nom: string | false = false) => bx(L, p, s, k, f, r, M, undefined, nom);
    for (const x of [-1.3, 1.3]) for (const z of [-0.6, 0.55]) cy(L, [x, 0.05, z], [0.13, 0.1, 0.13], "#4A2A1A", "bois", undefined, M, undefined, false);
    // le sommier : la bouche s'ouvre dedans
    b([0, 0.24, -0.02], [2.76, 0.3, 1.36], nuance(c, 0.78), "tissu", undefined, "canape"); b([0, 0.385, 0.69], [2.72, 0.06, 0.07], nuance(c, 1.1), "cuir");
    { const h = 0.035 + 0.27 * e.o, l = 1.95 - 0.3 * e.o; b([0, 0.35 - h / 2, 0.672], [l, h, 0.03], "#3A0E12", "mat"); if (e.o > 0.2) sp(L, [0, 0.36 - h * 0.86, 0.69], [l * 0.6, h * 0.5, 0.06], "#E8667A", "lisse", undefined, M); b([0, 0.345 - h, 0.7], [l + 0.12, 0.075, 0.08], nuance(c, 1.06), "cuir"); for (const s of [-1, 1]) sp(L, [s * (l / 2 + 0.05), 0.35 - h / 2, 0.695], [0.1, h + 0.09, 0.08], nuance(c, 1.06), "cuir", undefined, M); }
    // assise, accoudoirs, dossier
    b([0, HS - 0.075 + 0.05 * g, 0.12], [2.58, 0.17 + 0.1 * g, 1.2], c, "tissu", undefined, "~assise"); if (mo > 0.03) { sp(L, [0, HS + 0.012, 0.1], [1.15 * mo, 0.06, 0.9 * mo], nuance(c, 0.66), "tissu", undefined, M); sp(L, [0, 1.02, -0.5], [0.95 * mo, 0.95 * mo, 0.07], nuance(c, 0.7), "tissu", undefined, M); }
    for (const s of [-1, 1]) { b([s * 1.5, 0.52, 0.02], [0.4, 0.86, 1.42], nuance(c, 0.92), "tissu", undefined, "accoudoir"); cy(L, [s * 1.5, 0.97, 0.02], [0.46, 1.44, 0.4], nuance(c, 1.04), "tissu", [PI / 2, 0, 0], M, undefined, false); }
    b([0, 1.12, -0.74], [3.0, 1.66 + 0.08 * g, 0.4], nuance(c, 0.95), "tissu", [-0.06, 0, 0], "canape"); cy(L, [0, 1.95 + 0.05 * g, -0.78], [0.42, 3.04, 0.42], nuance(c, 1.06), "tissu", [0, 0, PI / 2], M, undefined, false); for (const x of [0, -0.55, 0.55]) sp(L, [x, 0.8, -0.53], [0.09, 0.09, 0.05], nuance(c, 0.6), "cuir", undefined, M);
    // les yeux, sous deux coussins qui leur servent de paupières
    const hu = { ...e.hum, paup: Math.max(e.hum.paup ?? 0.45, cligne(T, 2, e.hum.paup)) }, col = hu.col ?? 0, r = 0.31;
    for (const s of [-1, 1]) { const p: V3 = [s * 1.14, 1.47, -0.5]; sp(L, [p[0], p[1], p[2] - 0.04], [0.76, 0.74, 0.12], nuance(c, 0.6), "tissu", undefined, M); oeil(L, M, p, r, { ...hu, paup: 0 }, c, s);
      const pa = hu.paup, y = p[1] + r * 1.3 - 2.15 * r * Math.min(1, pa) * 0.5, h = 0.2 + 2.1 * r * Math.min(1, pa); b([p[0], y + 0.05, p[2] + 0.07], [0.8, h, 0.26], "#F6C24A", "laine", [0.06, 0, s * (0.24 * col)]); b([p[0], p[1] - r * 1.12, p[2] + 0.05], [0.62, 0.13, 0.16], nuance(c, 0.84), "tissu", [0, 0, -s * 0.08]); }
    // le ressort
    const re = e.ressort ?? 0; if (re > 0.02) { const n = 40, h = 0.75 * re, o: V3 = [1.02, HS, 0.42], w = 0.16 * Math.sin(T * 21) * Math.exp(-Math.abs(re - 1) * 0.2) * (re > 1 ? 1 : 0.35), q = (i: number): V3 => { const u = i / n; return pt(M, [o[0] + 0.12 * Math.cos(u * 6 * 2 * PI) + w * u * u, o[1] + h * u, o[2] + 0.12 * Math.sin(u * 6 * 2 * PI)]); }; for (let i = 0; i < n; i++) tube(L, q(i), q(i + 1), 0.04, "#DCE2E8", "metal"); sp(L, [o[0], HS + 0.02, o[2]], [0.4, 0.05, 0.36], nuance(c, 0.55), "tissu", undefined, M); }
    if (e.miettes) { for (let i = 0; i < 26; i++) b([-0.95 + 1.9 * alea(i * 3), HS + 0.03, -0.2 + 0.85 * alea(i * 5)], [0.05, 0.025, 0.04], i % 3 ? "#F6DA9A" : "#C88A3A", "papier", [0, i, 0]); for (const [x, z, r2, k] of [[-0.88, 0.45, 0.4, "#24262E"], [-1.5, 0.3, 0.1, "#3A3E4A"], [0.72, 0.5, -0.5, "#24262E"]] as Array<[number, number, number, string]>) { const y = Math.abs(x) > 1.3 ? 1.19 : HS + 0.05; b([x, y, z], [0.13, 0.06, 0.42], k, "mat", [0, r2, 0]); for (let i = 0; i < 3; i++) b([x + (0.1 - i * 0.08) * Math.sin(r2), y + 0.035, z + (0.1 - i * 0.08) * Math.cos(r2)], [0.05, 0.02, 0.04], ["#E8403A", "#5AD07A", "#F4F0E4"][i], "mat", [0, r2, 0]); } }
  } };
}

// ------------------------------------------------------------------ LA CHAUSSETTE
export const ROSE = "#F0568C", CREME = "#F2E4C8", MENTHE = "#2FB5A4";
export type EtatChaussette = { p: V3; ry: number; ech?: number; o: number; hum: Humeur; T: number; /** hauteur (1 = normale) */ h?: number; /** courbure vers l'avant */ pli?: number; tord?: number; tremble?: number; /** larmes */ pleure?: number; sujet?: boolean; id?: string };
export function chaussette(e: EtatChaussette): Vivant {
  const M = tr(null, e.p, [0, e.ry, 0], e.ech ?? 1), T = e.T, h = e.h ?? 1, pli = e.pli ?? 0.5, HT = 0.16 + 0.86 * h;
  return { id: e.id ?? "chaussette", M, o: e.o, sujet: e.sujet, boites: [{ c: [0, HT + 0.12, 0.2 + 0.3 * pli], h: [0.24, 0.24, 0.34] }, { c: [0, 0.18, 0.1], h: [0.22, 0.18, 0.36] }, { c: [0, HT * 0.55, 0.05], h: [0.2, HT * 0.3, 0.2] }], dessine: (L) => {
    sp(L, [0, 0.17, 0.0], [0.42, 0.36, 0.44], MENTHE, "laine", undefined, M); sp(L, [0, 0.13, 0.17], [0.38, 0.28, 0.4], CREME, "laine", undefined, M); sp(L, [0, 0.13, 0.33], [0.36, 0.27, 0.34], MENTHE, "laine", undefined, M);
    const n = 9, tb = (e.tremble ?? 0) * 0.035; let A = tr(M, [0, 0.18, -0.03]); for (let i = 0; i < n; i++) { A = tr(A, [0, (0.84 * h) / n, 0], [pli / n + tb * Math.sin(T * 47 + i), 0, (e.tord ?? 0) / n + tb * Math.sin(T * 53 + i * 1.7)]); const r = 0.37 - 0.05 * Math.min(1, Math.max(0, h - 1)); cy(L, [0, -0.02, 0], [r, (0.98 * h) / n + 0.02, r], i % 2 ? CREME : ROSE, "laine", undefined, A, undefined, false); }
    const F = tr(A, [0, 0.06, 0.02], [-pli + 0.02 + 0.1 * Math.sin(T * 2.3), 0, 0]); sp(L, [0, 0, 0], [0.38, 0.38, 0.38], ROSE, "laine", undefined, F);
    // les deux moitiés du bord-côte
    const U = tr(F, [0, 0.03, 0.02], [-0.26 * e.o, 0, 0]), D = tr(F, [0, -0.03, 0.02], [0.85 * e.o + 0.05, 0, 0]);
    bx(L, [0, 0.1, 0.22], [0.47, 0.2, 0.54], CREME, "laine", undefined, U, undefined, false); bx(L, [0, 0.11, 0.42], [0.49, 0.22, 0.13], ROSE, "laine", undefined, U, undefined, false); bx(L, [0, -0.09, 0.2], [0.43, 0.16, 0.46], CREME, "laine", undefined, D, undefined, false); bx(L, [0, -0.09, 0.37], [0.45, 0.18, 0.12], ROSE, "laine", undefined, D, undefined, false);
    bx(L, [0, -0.008, 0.2], [0.38, 0.02, 0.5], "#5A1420", "mat", undefined, U, undefined, false); bx(L, [0, 0.0, 0.18], [0.36, 0.02, 0.44], "#5A1420", "mat", undefined, D, undefined, false); if (e.o > 0.15) sp(L, [0, 0.03, 0.22], [0.24, 0.07, 0.36], "#E8667A", "lisse", undefined, D);
    const hu = { ...e.hum, paup: Math.max(e.hum.paup ?? 0, cligne(T, 3, e.hum.paup)) }, col = hu.col ?? 0;
    for (const s of [-1, 1]) { oeil(L, U, [s * 0.135, 0.3, 0.27], 0.135, hu, CREME, s, "laine"); bx(L, [s * 0.14, 0.47 - 0.03 * Math.max(0, col), 0.3], [0.24, 0.05, 0.07], "#7A1E46", "laine", [0, 0, s * 0.45 * col], U, undefined, false); if ((e.pleure ?? 0) > 0.02) for (let i = 0; i < 5; i++) { const u = (T * 1.9 + i / 5 + s * 0.1) % 1; sp(L, [s * (0.2 + 0.5 * u), 0.28 + 0.35 * u - 1.3 * u * u, 0.32 + 0.12 * u], [0.075 * e.pleure!, 0.09 * e.pleure!, 0.075 * e.pleure!], "#8FD6F8", "lisse", undefined, F); } }
    // un fil qui pend
    for (let i = 0; i < 5; i++) sp(L, [-0.2 - 0.012 * i, 0.62 * h - 0.07 * i, 0.12 + 0.02 * Math.sin(T * 5 + i)], [0.03, 0.08, 0.03], ROSE, "laine", undefined, M);
  } };
}

// ------------------------------------------------------------------ LA BROSSE À CHEVEUX
export const VIOLET = "#7E48C4";
export type EtatBrosse = { M: M4; o: number; hum: Humeur; T: number; /** poils hérissés 0..1 */ herisse?: number; /** joues roses 0..1 */ rougit?: number; sujet?: boolean };
/** Hauteur 1,3 ; elle tient debout sur le bout de son manche, le visage sur le coussin de poils. */
export function brosse(e: EtatBrosse): Vivant {
  const M = e.M, T = e.T, he = e.herisse ?? 0;
  return { id: "brosse", M, o: e.o, sujet: e.sujet, boites: [{ c: [0, 0.88, 0.05], h: [0.38, 0.42, 0.2] }, { c: [0, 0.2, 0], h: [0.12, 0.2, 0.12] }], dessine: (L) => {
    cy(L, [0, 0.03, 0], [0.26, 0.06, 0.2], "#F2C040", "metal", undefined, M, undefined, false); cy(L, [0, 0.25, 0], [0.17, 0.44, 0.14], VIOLET, "lisse", undefined, M, undefined, false); sp(L, [0, 0.46, 0], [0.24, 0.16, 0.18], nuance(VIOLET, 1.15), "lisse", undefined, M);
    sp(L, [0, 0.88, -0.02], [0.78, 0.9, 0.24], VIOLET, "lisse", undefined, M); sp(L, [0, 0.88, 0.05], [0.66, 0.78, 0.2], "#F4C4B0", "lisse", undefined, M);
    // couronne de poils tout autour du visage
    for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI, x = Math.cos(a) * 0.27, y = Math.sin(a) * 0.33, q = 0.2 + 0.08 * he * Math.sin(T * 40 + i); const P = pt(M, [x, 0.88 + y, 0.1]), Q = pt(M, [x * (1.18 + 0.5 * he), 0.88 + y * (1.16 + 0.45 * he), 0.1 + q]); tube(L, P, Q, 0.026, "#2A1C30", "mat"); sp(L, [x * (1.18 + 0.5 * he), 0.88 + y * (1.16 + 0.45 * he), 0.1 + q], [0.045, 0.045, 0.045], "#F2E4F6", "lisse", undefined, M); }
    const hu = { ...e.hum, paup: Math.max(e.hum.paup ?? 0.2, cligne(T, 4)) }, col = hu.col ?? 0;
    for (const s of [-1, 1]) { oeil(L, M, [s * 0.135, 0.92, 0.17], 0.105, hu, "#F4C4B0", s);
      // les sourcils : deux rangées de poils
      const S = tr(M, [s * 0.14, 1.06 - 0.025 * Math.max(0, col), 0.2], [0, 0, s * 0.5 * col]); for (let i = 0; i < 6; i++) bx(L, [-0.1 + i * 0.04, 0.02 + 0.012 * Math.sin(i * 1.3), 0.03], [0.03, 0.085, 0.06], "#2A1C30", "mat", [0, 0, 0.1 * (i - 2.5)], S, undefined, false);
      if (e.rougit) sp(L, [s * 0.19, 0.78, 0.135], [0.13 * e.rougit, 0.08 * e.rougit, 0.03], "#F0607A", "lisse", undefined, M); }
    { const h = 0.028 + 0.15 * e.o, l = 0.2 - 0.03 * e.o; sp(L, [0, 0.71 - h * 0.25, 0.155], [l + 0.05, h + 0.05, 0.05], "#C85A6A", "lisse", undefined, M); sp(L, [0, 0.71 - h * 0.25, 0.172], [l, h, 0.05], "#4A101C", "mat", undefined, M); }
    // un nœud de cheveux de Nour coincé dedans
    for (let i = 0; i < 7; i++) { const a = i * 1.1, q = (k: number): V3 => pt(M, [0.18 + 0.13 * Math.cos(a + k), 1.2 + 0.1 * Math.sin(a * 1.7 + k), 0.12 + 0.05 * Math.sin(a + 2 * k)]); tube(L, q(0), q(1.3), 0.02, "#3A2418", "mat"); }
  } };
}

// ------------------------------------------------------------------ LE RÉVEIL
export const JAUNE = "#F6BE22";
export type EtatReveil = { p: V3; ry: number; ech?: number; o: number; hum: Humeur; T: number; /** écrasé 0..1 */ ecrase?: number; /** sonne 0..1 */ sonne?: number; pen?: number; cernes?: number; bosses?: boolean; heure?: [number, number]; sujet?: boolean };
export function reveil(e: EtatReveil): Vivant {
  const ec = e.ecrase ?? 0, so = e.sonne ?? 0, T = e.T, M = tr(null, [e.p[0] + 0.03 * so * Math.sin(T * 71), e.p[1] + 0.05 * so * Math.abs(Math.sin(T * 37)), e.p[2]], [e.pen ?? 0, e.ry, 0.1 * so * Math.sin(T * 63)], [(e.ech ?? 1) * (1 + 0.28 * ec), (e.ech ?? 1) * (1 - 0.4 * ec), (e.ech ?? 1) * (1 + 0.2 * ec)], "YXZ");
  return { id: "reveil", M, o: e.o, sujet: e.sujet, boites: [{ c: [0, 0.6, 0], h: [0.46, 0.44, 0.22] }, { c: [0, 0.12, 0], h: [0.36, 0.12, 0.16] }, { c: [0, 1.08, 0], h: [0.42, 0.14, 0.18] }], dessine: (L) => {
    const cad = "#E9DFC6"; for (const s of [-1, 1]) { tube(L, pt(M, [s * 0.2, 0.26, 0]), pt(M, [s * 0.32, 0.04, 0.04]), 0.09, "#3A3E48", "metal"); sp(L, [s * 0.33, 0.04, 0.07], [0.17, 0.1, 0.24], "#3A3E48", "lisse", undefined, M); }
    cy(L, [0, 0.6, 0], [0.96, 0.36, 0.96], JAUNE, "lisse", [PI / 2, 0, 0], M, undefined, "~reveil"); cy(L, [0, 0.6, 0.16], [0.9, 0.08, 0.9], "#D8DEE4", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0.6, 0.185], [0.8, 0.05, 0.8], cad, "mat", [PI / 2, 0, 0], M, undefined, false);
    for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; bx(L, [0.355 * Math.sin(a), 0.6 + 0.355 * Math.cos(a), 0.215], [i % 3 ? 0.018 : 0.034, i % 3 ? 0.05 : 0.075, 0.012], "#2A2C34", "mat", [0, 0, -a], M, undefined, false); }
    // deux cloches pour cheveux, un marteau au milieu
    for (const s of [-1, 1]) { const C = tr(M, [s * 0.27, 1.06, 0], [0, 0, -s * (0.5 + 0.1 * so * Math.sin(T * 90))]); sp(L, [0, 0.0, 0], [0.42, 0.34, 0.42], "#E4582E", "lisse", undefined, C); cy(L, [0, -0.08, 0], [0.44, 0.05, 0.44], "#F2C46A", "metal", undefined, C, undefined, false); sp(L, [0, 0.18, 0], [0.09, 0.09, 0.09], "#F2C46A", "metal", undefined, C); } { const m = 0.35 * so * Math.sin(T * 80), P = pt(M, [0, 1.02, 0]), Q = pt(M, [0.3 * Math.sin(m), 1.3, 0]); tube(L, P, Q, 0.045, "#3A3E48", "metal"); sp(L, [0.3 * Math.sin(m), 1.3, 0], [0.14, 0.14, 0.14], "#3A3E48", "metal", undefined, M); }
    const hu = { ...e.hum, paup: Math.max(e.hum.paup ?? 0.35, cligne(T, 5, e.hum.paup)) }, ce = e.cernes ?? 1;
    for (const s of [-1, 1]) { sp(L, [s * 0.165, 0.615, 0.205], [0.3, 0.27, 0.03], "#A884B4", "mat", undefined, M); for (let i = 0; i < 2; i++) bx(L, [s * 0.165, 0.525 - i * 0.042, 0.222], [0.2 - 0.05 * i, 0.022, 0.012], "#6E4A86", "mat", [0, 0, s * 0.1], M, undefined, false); oeil(L, M, [s * 0.165, 0.665, 0.222], 0.125, hu, "#C9B2C4", s, "mat"); if (ce > 0.6) for (let i = 0; i < 3; i++) bx(L, [s * (0.165 + 0.085 * Math.cos(2.4 + i * 0.7)), 0.62 + 0.03 * i, 0.262], [0.05, 0.009, 0.006], "#D8403A", "mat", [0, 0, 0.5 * i - 0.4], M, undefined, false); }
    // les aiguilles : une moustache fatiguée
    const [h, m] = e.heure ?? [2.1, 4.18]; for (const [a, l, w] of [[h, 0.2, 0.05], [m, 0.25, 0.038]]) bx(L, [Math.sin(a) * l * 0.5, 0.53 + Math.cos(a) * l * 0.5, 0.238], [w, l, 0.02], "#22242C", "mat", [0, 0, -a], M, undefined, false); sp(L, [0, 0.53, 0.25], [0.075, 0.075, 0.04], "#E4582E", "lisse", undefined, M);
    { const q = 0.03 + 0.17 * e.o; sp(L, [0, 0.375, 0.222], [0.27 - 0.05 * e.o, q + 0.03, 0.03], "#6E2430", "mat", undefined, M); sp(L, [0, 0.375, 0.232], [0.23 - 0.05 * e.o, q, 0.03], "#38090F", "mat", undefined, M); if (e.o > 0.3) sp(L, [0, 0.375 - q * 0.25, 0.246], [0.13, q * 0.35, 0.014], "#E8667A", "lisse", undefined, M); }
    if (e.bosses !== false) { for (const [x, y] of [[0.28, 0.92], [-0.36, 0.86]]) { sp(L, [x, y, 0.06], [0.16, 0.12, 0.22], nuance(JAUNE, 0.72), "lisse", undefined, M); } for (const r of [0.75, -0.75]) bx(L, [0.31, 0.9, 0.17], [0.075, 0.27, 0.035], "#F2D2B0", "tissu", [0, 0, r], M, undefined, false); }
  } };
}

// ------------------------------------------------------------------ LE YAOURT et LE CITRON
export type EtatYaourt = { M: M4; o: number; hum: Humeur; T: number; tremble?: number; sujet?: boolean };
export function yaourt(e: EtatYaourt): Vivant {
  const M = e.M, T = e.T, tb = e.tremble ?? 0;
  return { id: "yaourt", M, o: e.o, sujet: e.sujet, boites: [{ c: [0, 0.5, 0], h: [0.24, 0.16, 0.24] }, { c: [0, 0.2, 0], h: [0.2, 0.2, 0.2] }], dessine: (L) => {
    cy(L, [0, 0.03, 0], [0.34, 0.06, 0.34], "#B8326A", "lisse", undefined, M, undefined, false); cy(L, [0, 0.21, 0], [0.38, 0.34, 0.38], "#E4508A", "lisse", undefined, M, undefined, false); cy(L, [0, 0.39, 0], [0.44, 0.045, 0.44], "#F0709A", "lisse", undefined, M, undefined, false); pq(L, [0, 0.21, 0.194], [0.32, 0.23], texYaourt(), { M, rug: 0.5 });
    cy(L, [0, 0.405, 0], [0.38, 0.03, 0.38], "#7A1E30", "mat", undefined, M, undefined, false); if (e.o > 0.1) sp(L, [0, 0.42, 0.04], [0.22, 0.05, 0.24], "#F6A8BC", "lisse", undefined, M);
    const O = tr(M, [0, 0.42, -0.2], [-0.62 * e.o - 0.03 + tb * 0.03 * Math.sin(T * 60), 0, tb * 0.05 * Math.sin(T * 47)]); cy(L, [0, 0.015, 0.2], [0.47, 0.035, 0.47], "#C9D2DA", "metal", undefined, O, undefined, false); cy(L, [0, 0.034, 0.2], [0.34, 0.012, 0.34], "#F0709A", "lisse", undefined, O, undefined, false); bx(L, [0, 0.0, 0.46], [0.13, 0.025, 0.1], "#C9D2DA", "metal", [0.35, 0, 0], O, undefined, false);
    /* les yeux restent tournés vers nous quand l'opercule s'ouvre */ const K_ = tr(O, [0, 0.12 + 0.13 * e.o, 0.3 + 0.06 * e.o], [0.55 * e.o, 0, 0]);
    const hu = { ...e.hum, paup: Math.max(e.hum.paup ?? 0, cligne(T, 6, e.hum.paup)) }, col = hu.col ?? 0; for (const s of [-1, 1]) { oeil(L, K_, [s * 0.1, 0, 0], 0.105, hu, "#F0709A", s); bx(L, [s * 0.105, 0.125 - 0.02 * Math.max(0, col), 0.03], [0.18, 0.04, 0.05], "#6A1234", "lisse", [0, 0, s * 0.45 * col], K_, undefined, false); }
  } };
}
export function citron(L: ListeO, M: M4, h: Humeur, T: number): void {
  sp(L, [0, 0.17, 0], [0.46, 0.34, 0.36], "#F8DC2E", "lisse", undefined, M); for (const s of [-1, 1]) sp(L, [s * 0.23, 0.17, 0], [0.12, 0.13, 0.13], "#E8C41E", "lisse", undefined, M); bx(L, [0.05, 0.37, -0.02], [0.16, 0.025, 0.09], "#4AA04A", "mat", [0, 0.4, 0.3], M, undefined, false); bx(L, [0, 0.35, -0.02], [0.03, 0.07, 0.03], "#6A4A22", "mat", undefined, M, undefined, false);
  for (const s of [-1, 1]) { oeil(L, M, [s * 0.09, 0.2, 0.15], 0.068, { ...h, paup: Math.max(h.paup ?? 0.4, cligne(T, 8)) }, "#E8C41E", s); bx(L, [s * 0.095, 0.283, 0.165], [0.13, 0.03, 0.04], "#7A5A10", "mat", [0, 0, s * 0.42], M, undefined, false); } bx(L, [0, 0.105, 0.165], [0.1, 0.018, 0.02], "#7A5A10", "mat", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ LES FIGURANTS : ils ne parlent jamais, ils regardent
/** Lampadaire de salon : l'abat-jour est une tête qui hoche ; deux yeux sous le bord. */
export type EtatLampe = { p: V3; ry: number; h?: number; on: number; hum: Humeur; T: number; /** inclinaison de la tête (rad, > 0 : vers l'avant) */ hoche?: number; parapluie?: number; c?: string };
export function lampe(e: EtatLampe): Vivant {
  const M = tr(null, e.p, [0, e.ry, 0]), h = e.h ?? 3.0, T = e.T, c = e.c ?? "#3FA7C8", q = e.hoche ?? 0.2, bras = 0.55;
  return { id: "lampe", M, o: 0, boites: [{ c: [0, h + 0.1, 0.4], h: [0.5, 0.4, 0.5] }], dessine: (L) => {
    cy(L, [0, 0.05, 0], [0.66, 0.1, 0.66], "#2A2C34", "metal", undefined, M, undefined, "lampe"); const c0: V3 = [0, h - 0.35, -0.12], c1: V3 = [0, h + 0.22, bras * 0.45]; tube(L, pt(M, [0, 0.08, 0]), pt(M, c0), 0.09, "#C8A04A", "metal"); tube(L, pt(M, c0), pt(M, c1), 0.085, "#C8A04A", "metal"); sp(L, c0, [0.17, 0.17, 0.17], "#C8A04A", "metal", undefined, M);
    const H = tr(M, c1, [q + 0.05 * Math.sin(T * 2.1), 0, 0.06 * Math.sin(T * 1.7)]); cy(L, [0, 0.06, 0], [0.34, 0.16, 0.34], nuance(c, 0.8), "lisse", undefined, H, undefined, false); cy(L, [0, -0.1, 0.0], [0.62, 0.2, 0.62], c, "lisse", undefined, H, undefined, false); cy(L, [0, -0.27, 0.0], [0.9, 0.18, 0.9], c, "lisse", undefined, H, undefined, false); cy(L, [0, -0.37, 0], [0.98, 0.04, 0.98], "#F2C46A", "metal", undefined, H, undefined, false);
    sp(L, [0, -0.36, 0], [0.42, 0.3, 0.42], e.on > 0.05 ? "#FFE6A8" : "#8E8A80", e.on > 0.05 ? "lum" : "lisse", undefined, H, 0.75 + 0.5 * e.on); for (const s of [-1, 1]) oeil(L, H, [s * 0.17, -0.2, 0.44], 0.14, { ...e.hum, paup: Math.max(e.hum.paup ?? 0.15, cligne(T, 11)) }, c, s);
    const k = e.parapluie ?? 0; if (k > 0.02) { const S = tr(M, [0.3, h - 0.2, 0.1], [0.12, 0, -0.1 + 0.08 * Math.sin(T * 5)]); tube(L, pt(M, [0, h - 0.7, -0.05]), pt(S, [0, 0, 0]), 0.06, "#C8A04A", "metal"); tube(L, pt(S, [0, -0.35, 0]), pt(S, [0, 1.55, 0]), 0.05, "#3A2A24", "bois"); for (let i = 0; i < 10; i++) { const A = tr(S, [0, 1.5, 0], [0, (i / 10) * 2 * PI, 0]), B = tr(A, [0, 0, 0], [mel(1.45, 0.42, k), 0, 0]); bx(L, [0, 0, 0.52], [mel(0.12, 0.6, k), 0.04, 1.05], i % 2 ? "#F4F0E4" : "#E8485A", "tissu", undefined, B, undefined, false); } sp(L, [0, 1.56, 0], [0.12, 0.2, 0.12], "#3A2A24", "bois", undefined, S); }
  } };
}
/** Balai, tête en haut : des cheveux de paille, des yeux sur la monture. */
export function balai(p: V3, ry: number, hum: Humeur, T: number, h = 2.5, pen = 0): Vivant {
  const M = tr(null, p, [0, ry, pen]); return { id: "balai", M, o: 0, boites: [{ c: [0, h, 0], h: [0.4, 0.4, 0.2] }], dessine: (L) => {
    tube(L, pt(M, [0, 0.0, 0]), pt(M, [0, h - 0.2, 0]), 0.09, "#4FA0D8", "lisse"); bx(L, [0, h - 0.1, 0], [0.78, 0.36, 0.24], "#E8485A", "lisse", undefined, M, undefined, false); for (let i = 0; i < 11; i++) for (const z of [-0.06, 0.06]) bx(L, [-0.34 + i * 0.068, h + 0.32, z], [0.05, 0.56, 0.05], i % 2 ? "#F2CE6A" : "#DDB24A", "mat", [z * 1.2, 0, -(i - 5) * 0.055 + 0.03 * Math.sin(T * 3 + i)], M, undefined, false); for (const s of [-1, 1]) oeil(L, M, [s * 0.18, h - 0.1, 0.14], 0.135, { ...hum, paup: Math.max(hum.paup ?? 0.1, cligne(T, 13)) }, "#E8485A", s);
  } };
}
export function plantePot(p: V3, ry: number, hum: Humeur, T: number, h = 1.5, e = 1): Vivant {
  const M = tr(null, p, [0, ry, 0], e); return { id: "plante", M, o: 0, boites: [{ c: [0, 0.35, 0], h: [0.35, 0.35, 0.35] }], dessine: (L) => {
    cy(L, [0, 0.3, 0], [0.62, 0.6, 0.62], "#F4F0E2", "lisse", undefined, M, undefined, "pot"); cy(L, [0, 0.6, 0], [0.7, 0.12, 0.7], "#E8B04A", "lisse", undefined, M, undefined, false); for (const s of [-1, 1]) oeil(L, M, [s * 0.14, 0.36, 0.29], 0.12, { ...hum, paup: Math.max(hum.paup ?? 0.1, cligne(T, 17)) }, "#F4F0E2", s);
    for (let i = 0; i < 11; i++) { const a = i * 2.4, q = 0.55 + 0.45 * alea(i * 3), v = 0.05 * Math.sin(T * 1.6 + i), S = tr(M, [0, 0.6, 0], [0, a, 0]); bx(L, [0, h * q * 0.32, 0.12], [0.045, h * q * 0.66, 0.045], "#3E7A3A", "mat", [0.3 + v, 0, 0], S, undefined, false); bx(L, [0, h * q * 0.7, 0.4], [0.26, 0.035, 0.66], i % 3 ? "#4E9A46" : "#74BE5A", "mat", [0.5 + v * 2, 0, 0.1], S, undefined, false); }
  } };
}
export function bouilloire(p: V3, ry: number, hum: Humeur, T: number, siffle = 0, e = 1): Vivant {
  const M = tr(null, [p[0], p[1] + 0.02 * siffle * Math.abs(Math.sin(T * 40)), p[2]], [0, ry, 0.05 * siffle * Math.sin(T * 50)], e); return { id: "bouilloire", M, o: 0, boites: [{ c: [0, 0.35, 0], h: [0.4, 0.35, 0.35] }], dessine: (L) => {
    sp(L, [0, 0.32, 0], [0.76, 0.62, 0.7], "#4FB8B0", "lisse", undefined, M); cy(L, [0, 0.05, 0], [0.62, 0.1, 0.62], "#2A5A5A", "lisse", undefined, M, undefined, false); cy(L, [0, 0.61, 0], [0.34, 0.06, 0.34], "#2E8A84", "lisse", undefined, M, undefined, false); sp(L, [0, 0.68 + 0.05 * siffle * Math.abs(Math.sin(T * 31)), 0], [0.12, 0.12, 0.12], "#22242C", "lisse", undefined, M); tube(L, pt(M, [0.3, 0.3, 0]), pt(M, [0.6, 0.6, 0]), 0.14 * e, "#4FB8B0", "lisse"); for (let i = 0; i < 6; i++) { const a = 0.35 + (i / 6) * (PI - 0.7), b = 0.35 + ((i + 1) / 6) * (PI - 0.7), P = (x: number): V3 => pt(M, [0.33 * Math.cos(x), 0.5 + 0.42 * Math.sin(x), 0]); tube(L, P(a), P(b), 0.06 * e, "#22242C", "lisse"); }
    for (const s of [-1, 1]) oeil(L, M, [s * 0.14, 0.36, 0.32], 0.12, { ...hum, paup: Math.max(hum.paup ?? 0.1, cligne(T, 19)) }, "#4FB8B0", s);
  } };
}
/** Deux yeux posés sur n'importe quoi (cadre, porte-manteau, machine, réverbère, poubelle, banc). */
export function yeux(L: ListeO, M: M4, p: V3, ecart: number, r: number, hum: Humeur, T: number, c: string, g = 0): void { for (const s of [-1, 1]) oeil(L, M, [p[0] + s * ecart, p[1], p[2]], r, { ...hum, paup: Math.max(hum.paup ?? 0.12, cligne(T, 23 + g)) }, c, s); }
export { mix3 };

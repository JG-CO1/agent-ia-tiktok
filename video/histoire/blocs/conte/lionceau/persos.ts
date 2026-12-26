/** « Petit rugissement ? » (humour-lionceau) — Gaston (crinière-barbe, uniforme olive, bottes jaunes), son bébé lion, et les cheveux soufflés pour toujours. Personnages inventés, dessinés ici. */
import { acteur, type ActeurM, type Face, type Style } from "../atelier/persos";
import type { Pose } from "../fleurs/poses";
import { squelette } from "../physique/mouvement";
import { S_LEO, voisin } from "../tasmange/persos";
import { EG, PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "./histoire";
import { bx, cy, nuance, pq, sp, tube, type Fam, type ListeO } from "./outils";
import { texBadge } from "./toile";

export type Sq = ReturnType<typeof squelette>;
export type O = Partial<ActeurM> & { rx?: number };
export { S_LEO, S_FACT, S_BOUL, leoPlus, factPlus, echV, voisin } from "../tasmange/persos";
export const CRIN = "#F08528", OLIVE = "#7F8B45", JAUNE = "#FFCB1F";
export const S_GASTON: Style = { peau: "#F4C6A0", poil: CRIN, coupe: "court", iris: "#5E9A4A", tenue: "chemise", haut: OLIVE, c2: "#9AA65E", c3: "#6C7838", bas: "#66713A", pied: JAUNE, semelle: "#C88A10", court: true, bras: true, acc: ["casquette"], carrure: 1.18 };
export const S_MONS: Style = { peau: "#EFC09A", poil: "#5A3A26", coupe: "chauve", iris: "#4A3420", tenue: "costume", haut: "#4E6690", c2: "#F4E8D0", c3: "#D8483A", bas: "#445878", pied: "#4A2E22", acc: ["chapeau", "cravate"], carrure: 1.14 };
export const S_CHAUVE: Style = { peau: "#E8B48C", poil: "#3A2418", coupe: "chauve", iris: "#4A3420", tenue: "pull", haut: "#3E9A92", c2: "#F6E8C8", c3: "#F2B43A", bas: "#5E6A8A", pied: "#4A3A34", carrure: 1.08 };
export const S_PHOTO: Style = { peau: "#D8A078", poil: "#2A1C18", coupe: "chauve", iris: "#3A2A20", tenue: "veste", haut: "#7A4AA8", c2: "#FFE9C0", c3: "#F2C440", bas: "#2E3350", pied: "#F2EEE6", acc: ["echarpe"], mhaut: "tissu" };
export const S_MAIT: Style = { peau: "#F2C6A4", poil: "#B8482E", coupe: "chauve", iris: "#4A7A5A", tenue: "robe", haut: "#3E7AB8", c2: "#FFF4E0", bas: "#F2C6A4", pied: "#C8484A", acc: ["lunettes"] };
/** Le même, tête nue : ses cheveux sont dessinés par `rafale`. */
export const nu = (s: Style): Style => ({ ...s, coupe: "chauve", acc: (s.acc ?? []).filter((a) => !["casquette", "toque", "chapeau", "bandeau", "bonnet"].includes(a)) });

/** Une mèche : bloc allongé de `a` à `b` (repère `M`). */
export function meche(L: ListeO, M: M4 | null, a: V3, b: V3, l: number, h: number, c: string, k: Fam = "mat"): void {
  const d: V3 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(d[0], d[2]);
  bx(L, [0, 0, 0], [l, h, Math.hypot(...d)], c, k, undefined, tr(M, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [-Math.atan2(d[1], n), Math.atan2(d[0], d[2]), 0], undefined, "YXZ"), undefined, false);
}
/** LES CHEVEUX SOUFFLÉS : toutes les mèches à l'horizontale dans la direction `dir` (repère de la tête ; par défaut vers l'arrière). `k` 0..1 = longueur soufflée. */
export function rafale(L: ListeO, sq: Sq, st: Style, k: number, T: number, o: { dir?: V3; g?: number; long?: number; vent?: number } = {}): void {
  const H = sq.tete, c = st.poil, s = nuance(c, 0.76), l = nuance(c, 1.26), dir = o.dir ?? [0, 0.2, -1], g = o.g ?? 0, lo = o.long ?? 1, v = o.vent ?? 1;
  bx(L, [0, 0.855, -0.01], [0.86, 0.12, 0.86], c, "mat", undefined, H, undefined, false); bx(L, [0, 0.62, -0.42], [0.84, 0.44, 0.05], s, "mat", undefined, H, undefined, false); for (const q of [-1, 1]) bx(L, [q * 0.42, 0.68, -0.12], [0.05, 0.3, 0.58], s, "mat", undefined, H, undefined, false);
  const brin = (i: number, r: V3, n: number, e: number) => {
    const w = 0.05 * Math.sin(T * 11 + i * 1.7 + g) * v, d: V3 = [dir[0] + w * Math.abs(dir[2]) + 0.1 * r[0], dir[1] + 0.14 * (alea(i * 7 + g) - 0.35) + 0.6 * w, dir[2] + w * Math.abs(dir[0])], a = 0.1 + n * k, m: V3 = [r[0] + d[0] * a * 0.62, r[1] + d[1] * a * 0.62, r[2] + d[2] * a * 0.62], b: V3 = [r[0] + d[0] * a, r[1] + d[1] * a + 0.05 * k, r[2] + d[2] * a], q = i % 4 === 1 ? l : i % 4 === 3 ? s : c;
    meche(L, H, r, m, e, 0.11, q); meche(L, H, m, b, e * 0.6, 0.075, q);
  };
  for (let i = 0; i < 20; i++) brin(i, [-0.35 + 0.175 * (i % 5), 0.9 + 0.05 * alea(i + g), 0.34 - 0.22 * Math.floor(i / 5)], (0.72 + 0.5 * alea(i * 3 + g)) * lo, 0.17);
  for (const q of [-1, 1]) for (let j = 0; j < 3; j++) brin(30 + j + (q > 0 ? 5 : 0), [q * 0.42, 0.8 - 0.14 * j, 0.14 - 0.1 * j], (0.6 + 0.3 * alea(j * 5 + g + q)) * lo, 0.1);
}
/** La raie parfaite de Léo, peignée à la règle. */
export function raie(L: ListeO, sq: Sq, c = S_LEO.poil, brille = 0): void {
  const H = sq.tete, B = (p: V3, s: V3, k = c, r?: V3) => bx(L, p, s, k, "lisse", r, H, undefined, false);
  B([0.14, 0.885, -0.01], [0.62, 0.17, 0.92]); B([-0.33, 0.875, -0.01], [0.24, 0.15, 0.92]); B([-0.19, 0.84, 0.0], [0.035, 0.13, 0.93], "#FFE0C0"); B([0, 0.6, -0.435], [0.88, 0.5, 0.08], nuance(c, 0.8)); for (const s of [-1, 1]) B([s * 0.43, 0.66, -0.08], [0.06, 0.34, 0.68], nuance(c, 0.86));
  B([0.16, 0.8, 0.44], [0.58, 0.12, 0.07], nuance(c, 1.08), [0, 0, -0.06]); B([-0.33, 0.8, 0.44], [0.22, 0.12, 0.07], nuance(c, 1.08), [0, 0, 0.1]); for (let i = 0; i < 4; i++) B([-0.05 + 0.14 * i, 0.975, 0], [0.02, 0.012, 0.84], nuance(c, 1.5));
  if (brille > 0.02) for (let i = 0; i < 4; i++) bx(L, [0.2, 1.06, 0.36], [0.03, 0.62 * brille, 0.03], "#FFFFFF", "lum", [0, 0, (i * PI) / 4], H, 1.5, false);
}
/** Casque de vélo rouge, jugulaire. */
export function casqueVelo(L: ListeO, M: M4): void {
  sp(L, [0, 0.86, -0.02], [1.2, 0.8, 1.3], "#E23B34", "lisse", undefined, M); cy(L, [0, 0.86, -0.02], [1.22, 0.09, 1.32], "#F6F2EA", "lisse", undefined, M, undefined, false); for (const x of [-0.24, 0, 0.24]) for (const z of [-0.26, 0.16]) bx(L, [x, 1.22 - 0.4 * x * x - 0.2 * z * z, z], [0.11, 0.06, 0.28], "#3A1418", "mat", [z * 0.5, 0, -x * 0.8], M, undefined, false);
  bx(L, [0, 0.88, 0.7], [0.62, 0.05, 0.2], "#B82A28", "lisse", [0.15, 0, 0], M, undefined, false); for (const s of [-1, 1]) meche(L, M, [s * 0.5, 0.74, 0.12], [s * 0.16, -0.03, 0.3], 0.05, 0.06, "#2A2A34", "tissu"); bx(L, [0, -0.03, 0.31], [0.34, 0.06, 0.08], "#2A2A34", "tissu", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ Le bébé lion
export type Lion = { /** pattes sur les oreilles 0..1 */ oreilles?: number; tete?: V3; /** yeux ouverts 0..1 */ yeux?: number; triste?: number; blase?: number; k?: number };
export function lion(L: ListeO, M: M4, o: Lion, T: number): M4 {
  const C = "#F5B95F", F = nuance(C, 0.86), CR = "#FFEDCC", BR = "#B4602A", N = "#3A2018", r = 0.02 * Math.sin(T * 2.4), S = (p: V3, s: V3, c: string, k: Fam = "laine", q: M4 = M, rr?: V3, lum?: number) => sp(L, p, s, c, k, rr, q, lum);
  S([0, 0.27, 0], [0.5, 0.56 + r, 0.5], C); S([0, 0.25, 0.13], [0.34, 0.42 + r, 0.3], CR); for (const s of [-1, 1]) { S([s * 0.19, 0.12, 0.08], [0.24, 0.26, 0.34], F); S([s * 0.18, 0.05, 0.25], [0.18, 0.13, 0.24], CR); }
  // la queue pend dans le dos et bat doucement
  const w = Math.sin(T * 2.1), Q: V3[] = [[0, 0.12, -0.2], [0.05 + 0.05 * w, 0.0, -0.38], [0.1 + 0.12 * w, -0.24, -0.42], [0.08 + 0.2 * w, -0.5, -0.36]]; const e = Math.hypot(M.elements[0], M.elements[1], M.elements[2]); for (let i = 0; i < 3; i++) tube(L, pt(M, Q[i]), pt(M, Q[i + 1]), 0.085 * e, C, "laine"); S(Q[3], [0.18, 0.24, 0.18], BR);
  const te = o.tete ?? [0, 0, 0], tri = o.triste ?? 0, H = tr(M, [0, 0.7 - 0.07 * tri, 0.05 + 0.05 * tri], [te[0] + 0.42 * tri, te[1], te[2] + 0.04 * Math.sin(T * 1.5)], undefined, "YXZ");
  for (let i = 0; i < 13; i++) { const a = -0.5 + (i * (PI + 1.0)) / 12; S([0.29 * Math.cos(a), 0.02 + 0.27 * Math.sin(a), -0.08], [0.2, 0.2, 0.2], i % 2 ? BR : nuance(BR, 1.2), "laine", H); }
  S([0, 0, 0], [0.64, 0.58, 0.54], C, "laine", H); for (const s of [-1, 1]) { S([s * 0.26, 0.26, 0.0], [0.22, 0.22, 0.13], C, "laine", H); S([s * 0.26, 0.26, 0.055], [0.13, 0.13, 0.06], "#F29A8A", "laine", H); }
  for (const s of [-1, 1]) S([s * 0.075, -0.115, 0.245], [0.19, 0.15, 0.13], CR, "laine", H); S([0, -0.17, 0.22], [0.2, 0.1, 0.14], CR, "laine", H); S([0, -0.045, 0.3], [0.115, 0.08, 0.07], N, "lisse", H);
  const y = o.yeux ?? 1; for (const s of [-1, 1]) {
    if (y < 0.15) bx(L, [s * 0.145, 0.055, 0.262], [0.13, 0.022, 0.02], N, "mat", [0, s * 0.35, s * 0.16], H, undefined, false);
    else { S([s * 0.145, 0.065, 0.222], [0.135, 0.16 * y, 0.085], N, "lisse", H); S([s * 0.145 + 0.025, 0.1, 0.26], [0.042, 0.046, 0.02], "#FFFFFF", "lum", H, undefined, 1.1); if (o.blase) S([s * 0.145, 0.115, 0.225], [0.16, 0.11 * o.blase, 0.1], F, "laine", H); }
    if (tri > 0.1) bx(L, [s * 0.145, 0.185, 0.24], [0.12, 0.028, 0.03], BR, "mat", [0, s * 0.3, -s * 0.42 * tri], H, undefined, false);
  }
  // les pattes : posées devant, ou sur les oreilles
  const k = lisse(borne(o.oreilles ?? 0)); for (const s of [-1, 1]) {
    const a = pt(M, [s * 0.2, 0.42, 0.1]), b0 = pt(M, [s * 0.11, 0.1, 0.27]), b1 = pt(H, [s * 0.29, 0.22, 0.1]), b: V3 = [mel(b0[0], b1[0], k), mel(b0[1], b1[1], k), mel(b0[2], b1[2], k)], c0 = pt(M, [s * mel(0.17, 0.43, k), mel(0.26, 0.56, k), 0.2]);
    tube(L, a, c0, 0.15 * e, C, "laine"); tube(L, c0, b, 0.14 * e, C, "laine"); sp(L, c0, [0.15 * e, 0.15 * e, 0.15 * e], C, "laine"); const P = tr(null, b, undefined, e); S([0, 0, 0], [0.2, 0.2, 0.2], CR, "laine", P);
  }
  return H;
}

// ------------------------------------------------------------------ Gaston
/** La crinière-barbe, tout autour du visage. `k` = soufflée par son propre cri. */
function criniere(L: ListeO, H: M4, T: number, k: number): void {
  const A = CRIN, B = nuance(CRIN, 0.82), D = nuance(CRIN, 1.22);
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * 2 * PI, y = Math.sin(a), x = Math.cos(a), w = 0.03 * Math.sin(T * 3 + i), g = 1 + 0.18 * k * (0.7 + 0.6 * alea(i)); if (y > 0.86) continue;
    sp(L, [x * 0.47, 0.37 + y * 0.44, 0.13], [0.34, 0.34, 0.36], i % 3 ? A : D, "laine", undefined, H);
    const r = (0.8 + 0.12 * alea(i * 5)) * g, p: V3 = [x * 0.5, 0.36 + y * 0.46, 0.06], m: V3 = [x * r * 0.86 + w, 0.36 + y * r * 0.84, -0.02], q: V3 = [x * r * 1.12 + w * 2, 0.36 + y * r * 1.08 - 0.03, 0.02 + 0.1 * k];
    meche(L, H, p, m, 0.27, 0.27, i % 2 ? A : B, "laine"); meche(L, H, m, q, 0.15, 0.15, i % 2 ? D : A, "laine");
  }
  for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; sp(L, [u * 0.34, -0.03 - 0.1 * (1 - u * u) - 0.1 * k, 0.33], [0.24, 0.26 + 0.1 * (1 - u * u), 0.22], i % 2 ? A : D, "laine", undefined, H); }
  for (let i = 0; i < 5; i++) { const u = (i - 2) / 2; meche(L, H, [u * 0.22, -0.12 - 0.1 * k, 0.34], [u * 0.34, -0.42 - 0.08 * alea(i) - 0.1 * k, 0.36], 0.18, 0.14, i % 2 ? B : A, "laine"); }
}
/** Bouche grande ouverte du cri. */
function gueule(L: ListeO, H: M4, k: number): void {
  if (k < 0.04) return; const w = 0.2 + 0.4 * k, h = 0.08 + 0.52 * k, y = 0.2 - 0.09 * k;
  sp(L, [0, y, 0.395], [w + 0.07, h + 0.07, 0.1], "#A83A3A", "lisse", undefined, H); sp(L, [0, y, 0.412], [w, h, 0.1], "#4A0E16", "mat", undefined, H); sp(L, [0, y - h * 0.27, 0.43], [w * 0.62, h * 0.42, 0.09], "#F0707E", "lisse", undefined, H);
  bx(L, [0, y + h * 0.36, 0.44], [w * 0.62, 0.075 * k + 0.02, 0.05], "#FFFFFF", "lisse", undefined, H, undefined, false); sp(L, [0, y + h * 0.1, 0.44], [0.05, 0.12 * k, 0.04], "#E0566A", "lisse", undefined, H);
}
export type OG = { /** cri 0..1 */ cri?: number; /** air pris 0..1 */ air?: number; lion?: Lion | null; larme?: number; T?: number };
export function gaston(p: V3, ry: number, pose: Pose, face: Face, g: OG = {}, o: O = {}, ech = EG, id = "gaston"): ActeurM {
  const { plus, ...r } = o, k = g.cri ?? 0, air = g.air ?? 0;
  return acteur(id, p, ry, ech, pose, S_GASTON, k > 0.1 ? { ...face, yeux: "ferme", sourcils: "triste", bouche: "pince" } : face, { ...r, ouv: k > 0.1 ? 0 : r.ouv, plus: (L, sq0, T) => {
    const sq = sq0 as Sq, H = sq.tete, t = sq.torse;
    criniere(L, H, T, k); gueule(L, H, k);
    // son ventre rond (il gonfle avec l'air), la ceinture, le badge
    const b = 1 + 0.3 * air; sp(L, [0, 0.42 + 0.06 * air, 0.06 + 0.05 * air], [1.2 * b, 1.06 * b, 1.02 * b], OLIVE, "tissu", undefined, t); sp(L, [0, -0.02, 0.03], [1.14, 0.5, 0.86], S_GASTON.bas, "tissu", undefined, t); for (let i = 0; i < 3; i++) { const a = 0.55 - i * 0.42; sp(L, [0, 0.42 + 0.06 * air + 0.53 * b * Math.sin(a), 0.06 + 0.05 * air + 0.51 * b * Math.cos(a)], [0.08, 0.08, 0.04], "#F4E8C0", "lisse", undefined, t); }
    pq(L, [-0.27 * b, 0.66 + 0.1 * air, 0.06 + 0.05 * air + 0.4 * b], [0.42, 0.17], texBadge(), { M: t, r: [-0.42, -0.42, 0.05], rug: 0.5 });
    sp(L, [0, 0.95, 0.45], [0.2, 0.18, 0.06], "#F4E8C0", "lisse", undefined, H); for (const [x, y, s] of [[0, 0.93, 0.09], [-0.055, 0.985, 0.045], [0, 1.0, 0.045], [0.055, 0.985, 0.045]]) sp(L, [x, y, 0.482], [s, s * 0.85, 0.02], "#6A4A22", "mat", undefined, H);
    // bottes en caoutchouc jaunes
    for (const [gn, pi] of [[sq.genouG, sq.piedG], [sq.genouD, sq.piedD]] as Array<[M4, M4]>) { cy(L, [0, -0.2, 0], [0.54, 0.36, 0.56], JAUNE, "lisse", undefined, gn, undefined, false); cy(L, [0, -0.02, 0], [0.6, 0.07, 0.62], nuance(JAUNE, 1.12), "lisse", undefined, gn, undefined, false); sp(L, [0, 0.0, 0.16], [0.54, 0.3, 0.84], JAUNE, "lisse", undefined, pi); bx(L, [0, -0.1, 0.1], [0.52, 0.055, 0.8], "#D89410", "mat", undefined, pi, undefined, false); sp(L, [0.1, 0.09, 0.36], [0.16, 0.06, 0.12], "#FFF6C8", "lum", undefined, pi, 0.6); }
    if (g.lion !== null) { const M = tr(t, [0.86, 0.98 + 0.03 * air, 0.0], [0, -0.05, 0]), hl = lion(L, M, g.lion ?? {}, T); if (g.larme) grosseLarme(L, hl, g.larme, 0.145, 0.0, 0.27, 0.24); }
    if (g.larme) grosseLarme(L, H, g.larme, 0.18, 0.34, 0.44, 0.34);
    plus?.(L, sq0, T);
  } });
}
/** Une larme ÉNORME : elle gonfle au bord de l'œil (u 0..1), puis elle glisse (1..2). */
export function grosseLarme(L: ListeO, H: M4, u: number, x: number, y: number, z: number, r: number): void {
  if (u <= 0) return; const g = lisse(borne(u)), c = borne(u - 1), Y = y - 0.95 * c * c, s = r * g * (1 + 0.06 * Math.sin(u * 30) * (1 - c)); sp(L, [x, Y, z], [s, s * 1.25, s * 0.8], "#9ADCFF", "lisse", undefined, H); sp(L, [x, Y + s * 0.62, z], [s * 0.5, s * 0.7, s * 0.42], "#C4ECFF", "lisse", undefined, H); sp(L, [x - s * 0.18, Y + s * 0.18, z + s * 0.36], [s * 0.24, s * 0.3, s * 0.12], "#FFFFFF", "lum", undefined, H, 1.2);
}
/** Sa pose de timide : les deux mains jointes devant le ventre, les pointes de pieds en dedans. */
export const TIMIDE: Partial<Pose> = { bg: [-0.62, -0.2, -1.35], bd: [-0.62, -0.2, -1.35] };
/** L'inspiration puis le cri : le corps part en arrière, puis se jette en avant. */
export function elan(air: number, k: number, T: number): Partial<Pose> {
  const v = k > 0.1 ? 0.02 * Math.sin(T * 70) : 0; return { torse: mel(0.02, -0.26, air) + 0.34 * k + v, tete: [0, mel(0, -0.24, air) - 0.02 * k, v], bg: [mel(-0.62, 0.35, Math.max(air, k)), mel(-0.2, 0.55, Math.max(air, k)), mel(-1.35, -0.7, Math.max(air, k))], bd: [mel(-0.62, 0.35, Math.max(air, k)), mel(-0.2, 0.55, Math.max(air, k)), mel(-1.35, -0.7, Math.max(air, k))] };
}
/** Un passant décoiffé pour toujours. */
export function decoiffe(id: string, i: number, p: V3, ry: number, ech: number, pose: Pose, face: Face, o: O & { dir?: V3; k?: number; long?: number } = {}): ActeurM {
  const { plus, dir, k = 1, long, ...r } = o, st = nu(voisin(i)); return acteur(id, p, ry, ech, pose, st, face, { ...r, plus: (L, sq, T) => { rafale(L, sq as Sq, st, k, T, { dir, g: i, long }); plus?.(L, sq, T); } });
}
/** La moustache du boulanger : passée derrière les oreilles, elle continue tout droit. */
export function moustacheArriere(L: ListeO, H: M4, c: string, T: number): void {
  for (const s of [-1, 1]) { const w = 0.03 * Math.sin(T * 9 + s), P: V3[] = [[s * 0.04, 0.24, 0.47], [s * 0.36, 0.27, 0.44], [s * 0.5, 0.42, 0.08], [s * 0.58, 0.56, -0.42], [s * (0.66 + w), 0.72 + w, -1.0]]; for (let i = 0; i < 4; i++) { meche(L, H, P[i], P[i + 1], 0.13 - 0.015 * i, 0.17 - 0.025 * i, i % 2 ? nuance(c, 1.15) : c); sp(L, P[i + 1], [0.14 - 0.02 * i, 0.17 - 0.025 * i, 0.14 - 0.02 * i], c, "mat", undefined, H); } }
}
/** Le chauve : ce sont ses sourcils qui sont partis en arrière. */
export function sourcilsArriere(L: ListeO, H: M4, c: string, T: number): void {
  for (const s of [-1, 1]) { const w = 0.03 * Math.sin(T * 10 + 2 * s), P: V3[] = [[s * 0.07, 0.65, 0.44], [s * 0.3, 0.71, 0.43], [s * 0.45, 0.8, 0.18], [s * 0.48, 0.92, -0.32], [s * (0.5 + w), 1.06 + w, -0.98]]; for (let i = 0; i < 4; i++) meche(L, H, P[i], P[i + 1], 0.12 - 0.015 * i, 0.12 - 0.015 * i, i % 2 ? nuance(c, 1.3) : c); }
}
/** La coiffure parfaite du photographe : une banane laquée. */
export function banane(L: ListeO, H: M4, c: string): void {
  const l = nuance(c, 1.5); bx(L, [0, 0.86, -0.1], [0.88, 0.16, 0.74], c, "lisse", undefined, H, undefined, false); bx(L, [0, 0.62, -0.43], [0.86, 0.46, 0.07], c, "lisse", undefined, H, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.425, 0.66, -0.06], [0.05, 0.34, 0.66], c, "lisse", undefined, H, undefined, false);
  for (let i = 0; i < 6; i++) { const u = i / 5; sp(L, [0, 1.0 + 0.16 * Math.sin(u * PI * 0.8), 0.36 - 0.62 * u], [0.9 - 0.14 * u, 0.42 - 0.12 * u, 0.42], c, "lisse", undefined, H); } sp(L, [0, 0.96, 0.44], [0.84, 0.34, 0.26], c, "lisse", undefined, H); for (let i = 0; i < 5; i++) meche(L, H, [-0.28 + 0.14 * i, 1.13, 0.5], [-0.26 + 0.13 * i, 1.36, 0.0], 0.03, 0.03, l, "lisse");
}
export { EG };

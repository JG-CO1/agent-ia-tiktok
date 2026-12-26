/** Humour-pouce — LE JEU des petits : où est le pouce, l'index, la bouche, le téléphone, et ce qu'ils font, à chaque instant. PUR (partagé par les acteurs, qui les regardent, et les effets, qui les dessinent). */
import { assisSur, squelette } from "../physique/mouvement";
import { AP, BANC, CAN, E, EA, HB, HI, HP, H_BANC, PI, PL, TB, XC, XD, SAL, borne, dit, f, fen, k01, lisse, mel, parle, planDe, pt, sursaut, t, tr, type Donnees, type M4, type Plan, type V3 } from "./histoire";
import type { OIndex, OPouce, Yeux } from "./petits";
import { bouche } from "./petits";

export type Ctx = { d: Donnees; T: number; p: Plan; e: ReturnType<typeof E> };
export const ctx = (d: Donnees, T: number): Ctx => ({ d, T, p: planDe(d, T), e: E(d) });
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const h = (T: number, w: number, g = 0) => Math.sin(T * w + g);
type Pose = { p: V3; ry: number; s: number };
export type JP = Pose & { o: OPouce };
/** Clignement doux des petits yeux. */
const cil = (y: Yeux, T: number, g = 0): Yeux => { const u = (T + g) % 3.1; return y === "normal" && u > 2.9 ? (u > 2.95 && u < 3.05 ? "ferme" : "plisse") : y; };
/** Bond : hauteur 0..1..0. */
const arc = (u: number) => (u > 0 && u < 1 ? 4 * u * (1 - u) : 0);
/** Tassement à la réception. */
const tasse = (T: number, t0: number, a = 0.55) => a * fen(T, t0 - 0.01, t0 + 0.05, t0 + 0.06, t0 + 0.24) - 0.18 * fen(T, t0 + 0.2, t0 + 0.27, t0 + 0.28, t0 + 0.42);
const Y = TB.h;
/** Où il s'assoit sur le banc. */
export const PB: V3 = [BANC[0] + 0.32, H_BANC, BANC[2] + 0.14];

export function pouceDe(c: Ctx): JP | null {
  const { d, T, p, e } = c, ov = parle(d, T, "pouce"), s = HP;
  if (p === "s1p1" || p === "s1p2") {
    const t0 = -0.13, t1 = 0.24, u = borne((T - t0) / (t1 - t0)), a: V3 = [XC + 0.36, 0.86, -0.1], b: V3 = [XC + 0.46, Y, 0.5], k = k01(T, e.casque - 0.12, e.casque + 0.02), w = k01(T, e.casque + 0.16, e.casque + 0.3), m = Math.max(0, T - 0.94), v = 0.62 * m, vole = 1 - k01(T, t1 - 0.02, t1 + 0.1);
    const pp: V3 = u < 1 ? [mel(a[0], b[0], u), mel(a[1], b[1], u) + 0.13 * arc(u), mel(a[2], b[2], u)] : [b[0] + v * 0.86, Y, b[2] + v * 0.12];
    const main: V3 = [mel(mel(0.42, 0.24, k), 0.36, w), mel(mel(mel(0.66, 0.36, k01(T, t1, t1 + 0.12)), 0.86, k), 0.3, w), mel(0.06, 0.16, k)];
    return { p: pp, ry: mel(0.12, 1.15, k01(T, 0.86, 1.08)), s, o: { ecrase: tasse(T, t1, 0.8) - 0.12 * vole, g: main, d: [-0.4, mel(0.34, 0.24, 1 - vole), 0.06], fg: k > 0.4 && w < 0.5 ? 1 : 0, valise: "d", valr: -1.0 * (1 - k01(T, 0.86, 1.08)), yeux: T < 0.5 ? "normal" : "plisse", sourcil: 0.7, regard: [0.1, 0.1], casque: { p: [0, 0.2 * vole + 0.05 * (1 - vole) * (1 - k) * 0, 0], r: [0, 0, mel(-0.36, 0, k01(T, e.casque, e.casque + 0.1)) * (1 - 0.6 * vole)] }, pas: m > 0 ? m * 13 : undefined, amp: k01(m, 0, 0.12), roulis: m > 0 ? 0.07 * h(m, 13) : 0 } };
  }
  if (p === "s2p1") { const g = k01(T, e.deroule - 0.3, e.deroule); return { p: [XC + 0.6, Y, 0.3], ry: -0.12, s, o: { ouv: ov, yeux: cil("plisse", T), sourcil: 0.5, regard: [-0.1, 0.1], g: [0.2, mel(0.27, 0.42, g), 0.3], d: [-0.2, mel(0.27, 0.42, g), 0.3], roulis: 0.03 * h(T, 9) * (ov ? 1 : 0.3), ecrase: 0.03 * h(T, 12) * (ov ? 1 : 0) } }; }
  if (p === "s2p2") { const k = fen(T, e.deroule - 0.02, e.deroule + 0.1, e.deroule + 0.16, e.deroule + 0.4); return { p: [XC + 0.6, Y, 0.3], ry: -0.1, s, o: { ouv: ov, g: [0.24, 0.3 + 0.3 * k, 0.32], d: [-0.24, 0.3 + 0.3 * k, 0.32], fg: 1, fd: 1, yeux: "plisse", sourcil: 0.4, haut: 1, ecrase: -0.1 * k } }; }
  if (p === "s2p3") {
    const q = k01(T, e.suis - 0.1, e.suis + 0.12) * (1 - k01(T, t(d, 1, 11) - 0.12, t(d, 1, 11) + 0.02)), w = k01(T, e.eponge, e.eponge + 0.18), z = w * h(Math.max(0, T - e.eponge - 0.18), 9);
    return { p: [XC + 0.06, Y, 0.62], ry: 0.06 * h(T, 2.1), s, o: { ouv: ov, yeux: w > 0.5 ? "plisse" : cil("normal", T, 1.1), sourcil: mel(0.6, -0.5, w), haut: 0.6 * q, regard: [0, 0.15], g: [mel(mel(0.36, 0.07, q), 0.4, w), mel(mel(0.27, 0.37, q), 0.2, w), mel(0.08, 0.3, q)], d: [mel(-0.38, -0.2 + 0.07 * z, w), mel(0.24, 0.79, w), mel(0.08, 0.27, w)], fd: 0, sueur: T, casque: { p: [0, 0.05 * w, -0.06 * w], r: [-0.34 * w, 0, 0] }, ecrase: 0.05 * h(T, 11) * (ov ? 1 : 0.2) + 0.09 * w, roulis: 0.05 * h(T, 4.6), valise: null } };
  }
  if (p === "s3p1") {
    const x0 = XC - 0.16, x1 = XC + 0.86, u = borne((T - e.prend) / (e.bord - e.prend)), k = lisse(u) * 0.35 + u * 0.65, sa = fen(T, e.bord + 0.02, e.bord + 0.12, e.bord + 0.28, e.bord + 0.38), t0 = e.bord + 0.42, q = borne((T - t0) / 0.42), en = u > 0 && u < 1;
    return { p: [mel(x0, x1, k) + 0.62 * q, Y + 0.3 * arc(Math.min(1, q * 1.2)) - 0.62 * q * q, 0.45], ry: mel(mel(1.35, 0.15, k01(T, e.bord - 0.04, e.bord + 0.08)), 1.2, k01(T, t0 - 0.1, t0 + 0.02)), s, o: { pas: en ? (T - e.prend) * 14 : undefined, valise: "d", valr: -1.0 * sa, d: [-0.38, 0.25, 0.06], g: [mel(0.36, 0.2, sa), mel(0.26, 0.97, sa), mel(0.08, 0.2, sa)], casque: { p: [0, 0.16 * sa, 0], r: [-0.2 * sa, 0, 0] }, yeux: sa > 0.3 ? "joie" : "normal", sourcil: 0.3, roulis: en ? 0.07 * h(T - e.prend, 14) : 0, ecrase: 0.35 * fen(T, t0 - 0.12, t0 - 0.03, t0 - 0.02, t0 + 0.06) } };
  }
  // au parc : lunettes noires, serviette, glace géante
  const parc: OPouce = { bas: "short", noires: true, serviette: true, casque: false };
  if (/^s8/.test(p) || p === "m2") {
    const fier = p === "s8p4" || p === "m2" ? 1 : 0, q = k01(T, e.metier - 0.1, e.metier + 0.12) * fier, leche = p === "s8p2" ? fen(T, e.glace - 0.5, e.glace - 0.3, e.glace - 0.12, e.glace + 0.05) : 0;
    return { p: PB, ry: p === "s8p4" ? -0.2 : 0.0, s: p === "m2" ? s * 1.15 : s, o: { ...parc, ouv: p === "m2" ? 0 : ov, sourcil: p === "m2" ? 0.5 : -0.1, haut: 0.9 * (p === "s8p1" ? 0.4 : 1) * (0.6 + 0.4 * h(T, 3)), g: [p === "m2" ? 0.46 : 0.41, 0.34, 0.18], d: p === "m2" ? [-0.4, 0.2, 0.1] : [mel(-0.36, -0.42, q), mel(0.24, 0.2, q), mel(0.1, 0.08, q)], fg: 0, fd: 0, penche: -0.05 - 0.08 * fier + 0.1 * leche, roulis: 0.03 * h(T, 2.6) - 0.1 * leche, ecrase: 0.04 * h(T, 9) * (ov ? 1 : 0) - 0.08 * q } };
  }
  if (p === "s9p1") {
    // poignée de main compliquée : haut, bas, tour, choc
    const k = main9(c), b = borne((T - e.c("s9p1")) / Math.max(0.3, e.signe - e.c("s9p1"))); return { p: [BANC[0] + 0.02, H_BANC, BANC[2] + 0.2], ry: -0.75, s, o: { ...parc, noires: true, casque: { p: [0, 0, 0], r: [0, 0, 0] }, d: [-0.36 - 0.06 * k.x, 0.42 + k.y, 0.2], g: [0.36, 0.3 + 0.2 * k01(T, e.signe, e.signe + 0.15), 0.1], fd: 0, fg: T > e.signe ? 2 : 0, ecrase: 0.16 * h(b * 4 * PI, 1) * (b < 1 ? 1 : 0) - 0.1 * fen(T, e.signe, e.signe + 0.08, e.signe + 0.12, e.signe + 0.4), haut: 1, ouv: 0 } };
  }
  if (p === "s9p2") {
    // une heure par jour : il court sur l'écran, puis la sonnerie : casque en l'air
    const a = T < e.sonne, q = T - e.sonne, sa = a ? Math.abs(h(T, 11.5)) : 0; return { p: [XC + 0.12, telY(0.02) + 0.13 * sa, -0.42], ry: a ? 0.1 * h(T, 5.7) : 0, s, o: { pas: a ? T * 23 : undefined, amp: 1, ecrase: a ? 0.16 * (1 - sa) : tasse(T, e.sonne + 0.04, 0.4), yeux: a ? "normal" : "joie", sourcil: a ? 0.8 : -0.2, haut: a ? 0 : 1, sueur: a ? T : 0, g: a ? [0.36, 0.4 + 0.12 * h(T, 23), 0.2] : [mel(0.36, 0.32, k01(q, 0, 0.12)), mel(0.4, 1.0, k01(q, 0, 0.12)), 0.1], d: a ? [-0.36, 0.4 - 0.12 * h(T, 23), 0.2] : [mel(-0.36, -0.32, k01(q, 0, 0.12)), mel(0.4, 1.0, k01(q, 0, 0.12)), 0.1], fg: 1, fd: 1, casque: a ? { p: [0, 0.03 * sa, 0], r: [0, 0, 0] } : { p: [0, 0.2 + 2.6 * q - 3.6 * q * q, 0], r: [0, 0, 5 * q] } } };
  }
  if (p === "m1") return { p: [XC - 0.36, Y, 0.62], ry: 0.16, s, o: { valise: "g", valr: -1.5, g: [0.42, 0.27, 0.12], d: [-0.3, 0.98, 0.14], fd: 1, yeux: "normal", sourcil: 0.6, regard: [0.15, 0.1], casque: { p: [0, 0, 0], r: [0, 0, -0.12] }, pas: 0.9, amp: 0.8, roulis: -0.06 } };
  return null;
}
/** Hauteur de l'écran du téléphone posé sur la table, à `u` de son centre. */
const telY = (u: number) => 0.79 + 0.07 + 0.25 * u;
/** Poignée de main en quatre temps : position commune de la main d'Ambre et du gant. */
export function main9(c: Ctx): { x: number; y: number; choc: number } { const { T, e } = c, a = e.c("s9p1"), D = Math.max(0.4, e.signe - a), u = borne((T - a) / D) * 4, y = 0.3 * h(u * PI, 1) * (u < 4 ? 1 : 0), x = u > 2 && u < 4 ? h((u - 2) * PI, 1) : 0; return { x, y, choc: fen(T, e.signe, e.signe + 0.05, e.signe + 0.08, e.signe + 0.3) }; }

export type JI = Pose & { o: OIndex };
export function indexDe(c: Ctx): JI | null {
  const { d, T, p, e } = c, ov = parle(d, T, "index");
  if (p === "s3p2" || p === "s3p3") {
    const k = k01(T, e.plop, e.plop + 0.16), q = k01(T, e.papier, e.papier + 0.2), l = k01(T, e.ligne, e.ligne + 0.16), z = k01(T, e.plie, e.plie + 0.2), non = k01(T, t(d, 2, 11), t(d, 2, 11) + 0.1) * (1 - k01(T, f(d, 2, 13), f(d, 2, 13) + 0.2));
    return { p: [XC + 0.3, Y - 0.7 * (1 - k), 0.42], ry: p === "s3p2" ? -0.35 : 0.08, s: HI, o: { ouv: ov, ecrase: tasse(T, e.plop + 0.16, 0.5), yeux: p === "s3p2" ? "normal" : ov ? "plisse" : z > 0.5 ? "ferme" : "normal", regard: p === "s3p2" ? [-0.6, 0.6 * k01(T, e.demande, e.demande + 0.2)] : [0.1, 0.1], sourcil: -0.2, haut: p === "s3p3" ? 1 : 0.3, g: [mel(0.24, 0.32, q * (1 - z)), mel(0.3, 0.98, q * (1 - z)), mel(0.12, 0.08, q)], d: [mel(-0.24, 0.17, l * (1 - z)), mel(0.3, 0.56, l * (1 - z)), mel(0.12, 0.26, l * (1 - z))], roulis: 0.05 * h(T, 14) * non, penche: -0.04 } };
  }
  if (p === "s9p1") return { p: [BANC[0] + 0.86, H_BANC, BANC[2] + 0.14], ry: -0.45, s: HI * 0.86, o: { yeux: "normal", regard: [-0.5, 0], g: [0.24, 0.3, 0.14], d: [-0.22, 0.42 - 0.12 * k01(T, e.signe - 0.12, e.signe) + 0.1, 0.26], haut: 0.5, ecrase: tasse(T, e.signe, 0.3) } };
  return null;
}
export const boucheDe = (c: Ctx): (Pose & { o: Parameters<typeof bouche>[2] }) | null => {
  const { T, p, e } = c; if (p !== "s11p1") return null;
  const v = k01(T, e.oh + 0.12, e.oh + 0.36), w = h(Math.max(0, T - e.oh - 0.3), 9.5); return { p: [XD, 0, SAL.zf + 0.72], ry: 0, s: HB, o: { valise: "d", d: [-0.52, 0.42, 0.06], g: [mel(0.5, 0.56 + 0.06 * w, v), mel(0.36, 0.98, v), 0.08], fg: 1, ouv: 0.35 * fen(T, e.valise - 0.1, e.valise + 0.1, e.valise + 0.5, e.valise + 0.8), roulis: 0.05 * w * v, ecrase: 0.05 * h(T, 5) } };
};

// ------------------------------------------------------------------ Le téléphone
/** Défilement : il file tout seul, puis freine (crissement), s'arrête. */
export function defil(c: Ctx): number { const { T, e } = c, v = 2.7; if (T < e.freine) return v * T; const D = e.arret - e.freine, u = borne((T - e.freine) / D); return v * e.freine + v * D * (u - u * u * 0.5) * 1.0 + 0.05 * Math.exp(-Math.max(0, T - e.arret) * 7) * Math.sin(Math.max(0, T - e.arret) * 30); }
/** Secousse du freinage : le téléphone pique du nez. */
export const pique = (c: Ctx): number => { const { T, e } = c; return 0.13 * k01(T, e.freine, e.freine + 0.2) * (1 - k01(T, e.arret - 0.02, e.arret + 0.1)) + 0.05 * sursaut(T, e.arret + 0.02, 24, 0.1); };
export type Tel = { M: M4; defil?: number; photo?: boolean; noir?: boolean };
/** Tête et buste du coup de nez (`k` 1 = le nez touche), et le point de contact qui en découle. */
export const poseNez = (T: number, k: number) => ({ ...assisSur(T, CAN.h, EA), torse: mel(0.05, 0.17, k), tete: [0, mel(-0.08, 0.4, k), 0] as [number, number, number] });
export const NEZ: V3 = pt(squelette(AP, 0, poseNez(0, 1), EA).tete, [0, 0.31, 0.48]);
/** Le plateau : l'écran passe juste sous le nez. */
const PLATEAU: V3 = [NEZ[0], NEZ[1] - 0.15, NEZ[2] + 0.28];
export function telDe(c: Ctx): Tel | null {
  const { T, p, e } = c;
  if (p === "s1p1" || p === "s1p2" || p === "s9p2") { const q = p === "s9p2" ? 0.015 * Math.abs(h(T, 11.5)) * (T < e.sonne ? 1 : 0) : pique(c); return { M: tr(null, [XC + 0.12, 0.79 + 0.4 * q, -0.55], [-PI / 2 + 0.25 + q, 0, 0]), defil: p === "s9p2" ? 1.6 * Math.min(T, e.sonne) + 0.12 * Math.abs(h(Math.min(T, e.sonne), 11.5)) : defil(c) }; }
  if (p === "m1") return { M: tr(null, [XC + 0.62, 1.12, -0.62], [-0.3, -0.22, -0.08]), defil: 1.2 };
  if (/^s2p/.test(p) || /^s3p/.test(p)) return { M: tr(null, [XC - 0.86, Y + 0.06, -0.1], [-PI / 2, 0, 0.5]), defil: defil({ ...c, T: e.arret + 3 }) };
  if (p === "s4p1" || p === "s4p2") { const b = nez(c); return { M: tr(null, [PLATEAU[0], PLATEAU[1] - 0.03 * b.choc, PLATEAU[2]], [-PI / 2 + 0.24, 0, 0]), defil: defil4(c) }; }
  if (p === "s4p3") { const u = k01(T, e.c("s4p3"), e.c("s4p3") + 0.22); return { M: tr(null, m3(PLATEAU, [XC + 0.72, 1.12, -0.92], u), [mel(-PI / 2 + 0.24, -0.1, u), -0.12 * u, 0.04 * u]), photo: true }; }
  if (p === "s4p4") {
    const q = borne((T - e.lance) / Math.max(0.1, e.plante - e.lance)); if (q <= 0) return null; // dans la main : dessiné par les acteurs
    if (q < 1) { const a: V3 = LACHE, b = CASE; return { M: tr(null, [mel(a[0], b[0], q), mel(a[1], b[1], q) + 1.15 * arc(q), mel(a[2], b[2], q)], [mel(-0.6, -0.12, q), 0.3 * (1 - q), 2 * PI * q * 1.5 + mel(0, PI + 0.1, q)]), photo: true }; }
    return { M: tr(null, [CASE[0], CASE[1] - 0.05 * fen(T, e.plante, e.plante + 0.06, e.plante + 0.08, e.plante + 0.25), CASE[2]], [-0.12, 0, 0.1]), photo: true };
  }
  if (/^s[56]p/.test(p)) return { M: tr(null, CASE, [-0.12, 0, 0.1]), photo: true };
  if (/^s1[0-2]p/.test(p)) return { M: tr(null, CASE, [-0.12, 0, 0.1]), noir: true };
  return null;
}
/** Où la main lâche le téléphone ; où il finit, dans les feuilles de la plante. */
export const LACHE: V3 = [XC - 0.05, 2.1, -1.1], CASE: V3 = [PL[0], 1.32, PL[2] + 0.23];
/** Les trois coups de nez : tangage de la tête (0..1), choc. */
export function nez(c: Ctx): { k: number; choc: number; n: number } { const { T, e } = c; let k = 0, choc = 0, n = 0; for (const x of e.nez) { k = Math.max(k, fen(T, x - 0.2, x, x + 0.01, x + 0.2)); choc = Math.max(choc, fen(T, x - 0.02, x + 0.02, x + 0.03, x + 0.22)); if (T >= x) n++; } if (c.p !== "s4p1") return { k: 0, choc: 0, n }; return { k, choc, n }; }
/** À chaque coup de nez, le fil avance d'une carte. */
const defil4 = (c: Ctx): number => 3 + c.e.nez.reduce((s, x) => s + 0.92 * lisse(borne((c.T - x) / 0.32)), 0);

// ------------------------------------------------------------------ Les jambes
export type Jambes = { ouv: 0 | 1 | 2; yeux: Yeux; regard: [number, number]; sourcil: number; /** bras levés 0..1, gauche et droite */ g: number; dr: number; salut: number };
export function jambesDe(c: Ctx): Jambes | null {
  const { d, T, p, e } = c; if (!/^s5p|^s6p/.test(p)) return null; const ov = parle(d, T, "jambes"), w = h(T, 13);
  if (p === "s5p1") { const k = k01(T, e.leve, e.leve + 0.2); return { ouv: 0, yeux: k > 0.2 ? cil("grand", T) : "ferme", regard: [0, 0.6], sourcil: -0.4, g: k, dr: k01(T, e.leve + 0.12, e.leve + 0.32), salut: w * k01(T, e.penche, e.penche + 0.2) }; }
  if (p === "s5p2") { const k = k01(T, e.libres - 0.1, e.libres + 0.08); return { ouv: ov, yeux: ov ? "normal" : "joie", regard: [0, 0.2], sourcil: 0.4, g: 0.35 + 0.65 * k, dr: 0.35 + 0.65 * k, salut: w * k }; }
  if (p === "s5p3") return { ouv: ov, yeux: "normal", regard: [-0.6, 0.7], sourcil: 0.7, g: 0.15, dr: 0.9, salut: 0 };
  if (p === "s6p1") return { ouv: 0, yeux: "joie", regard: [0.3, 0], sourcil: 0.2, g: 0.6, dr: 0.6, salut: w * 0.6 };
  return { ouv: 0, yeux: "normal", regard: [0.6, 0.4], sourcil: 0.2, g: 0.5, dr: 0.3, salut: 0 };
}
export { dit };

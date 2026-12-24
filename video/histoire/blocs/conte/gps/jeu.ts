/** Humour-gps — le jeu de la flèche de Kenza, plan par plan : elle réagit AVANT elle, elle se vexe, elle supplie, elle boude. PUR. */
import { PI, borne, fen, k01, mel, mixM, pt, type Mb, type V3 } from "../fleurs/poses";
import { melAngle, parcouru, trajet } from "../physique/mouvement";
import { trouve, PB, PE, PK10, PM, P12 } from "./acteurs";
import { BASSIN, DANS, E, HB, J_VIRAGES, RB, eau, parle, planDe, type Donnees } from "./histoire";
import type { FaceF, Fl } from "./fleche";

const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const Q = (yeux: FaceF["yeux"], sour: number, bouche: FaceF["bouche"], regard?: V3): FaceF => ({ yeux, sour, bouche, regard });
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const LEVE: Mb = [-2.75, 0.35, -0.25], TETE: Mb = [-2.55, -0.05, -1.35], HAN: Mb = [0.2, 0.75, -1.5], OUV: Mb = [-0.9, 1.05, -0.5], YEUX: Mb = [-1.75, -0.28, -1.5], PRIE: Mb = [-0.8, -0.5, -1.3];
/** Du bord du bassin jusqu'à Kenza : le ruban monte sur le rebord puis plonge dans l'eau. */
function parLeBord(k: V3, f: V3): V3[] { const dx = f[0] - BASSIN[0], dz = f[2] - BASSIN[2], l = Math.hypot(dx, dz), q = (r: number, y: number): V3 => [BASSIN[0] + (dx / l) * r, y, BASSIN[2] + (dz / l) * r]; return Math.hypot(k[0] - BASSIN[0], k[2] - BASSIN[2]) > RB + 0.1 ? [k] : [[k[0], 0.29, k[2]], q(RB - 0.38, 0.29), q(RB - 0.3, HB), q(RB + 0.02, HB), q(RB + 0.1, 0.02)]; }
/** Position de la flèche qui court derrière elle dans les virages (retard de 0,42 s, elle dérape large). */
export function poursuite(d: Donnees, T: number): { p: V3; ry: number; v: number } { const j = J_VIRAGES(d), u = (x: number): [number, number] => { const s = parcouru(j, x - 0.45); let r = s, i = 0; const P = j.pts; for (; i < P.length - 2; i++) { const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); if (r <= l) break; r -= l; } const l = Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]), k = borne(r / l); return [mel(P[i][0], P[i + 1][0], k), mel(P[i][1], P[i + 1][1], k)]; }, moy = (x: number): [number, number] => { let a = 0, b = 0; for (let i = -3; i <= 3; i++) { const q = u(x + i * 0.05); a += q[0] / 7; b += q[1] / 7; } return [a, b]; }, a = moy(T - 0.03), b = moy(T + 0.03), c = moy(T); return { p: [c[0], 0, c[1]], ry: Math.atan2(b[0] - a[0], b[1] - a[1]), v: Math.hypot(b[0] - a[0], b[1] - a[1]) / 0.06 }; }

/** Où elle est, ce qu'elle fait. `null` : éteinte, ou hors de l'image. */
export function flecheK(d: Donnees, T: number): Fl | null {
  const e = E(d), p = planDe(d, T), K = trouve(d, T, "kenza"), k: V3 = K ? [K.p[0], 0, K.p[2]] : [0, 0, 0], tk: V3 = K ? pt(K.sq.tete, [0, 0.45, 0.2]) : [0, 2, 0], ouv = parle(d, T, "gps"), c0 = e.c(p), V = (f: Fl): Fl => ({ ...f, face: { ...f.face, ouv } }), fr = h(T, 34);
  if (T >= 201.9) return { p: [0.55, 0, 1.5], ry: 0, face: Q("grand", -0.4, "o"), bg: OUV, bd: OUV };
  if (T >= 200) { const p0: V3 = [1.02, 0, 2.05]; return { p: p0, ry: -0.18, ech: 0.98, tete: [0, 0.02, 0.1], bg: TETE, bd: TETE, face: Q("grand", -0.75, "cri", [-0.4, 2.0, 7]), lien: parLeBord(k, p0), sueur: 1 }; }
  switch (p) {
    case "chienrond": {
      // couchée sous ses pieds, barrée de rouge ; déjà elle relève le nez, les yeux ronds, pour l'arrêter
      const l = k01(T, 0.1, 0.8), r: V3 = [k[0] - 0.62, 0, 0.88];
      return { p: m3(r, [0.36, 0, 0.42], k01(T, 0.42, 1.0)), ry: melAngle(-PI / 2, -0.35, k01(T, 0.42, 1.0)), leve: 0.02 + 0.98 * l, ech: mel(1.34, 1.05, k01(T, 0.3, 0.95)), tete: [0, 0.42 * (1 - k01(T, 0.5, 0.9)), 0.05 * fr], bg: mixM(OUV, LEVE, 0.5 + 0.5 * h(T, 16)), bd: mixM(OUV, LEVE, 0.5 - 0.5 * h(T, 16)), face: Q("grand", -0.6, "cri", T < 0.45 ? undefined : tk), barre: 1, lien: T > 0.4 ? [k] : null, sueur: 1 };
    }
    case "stop": {
      const w = h(T, 13), s = Math.sin((T - c0) * 4.4); return V({ p: [0.3 - 0.26 * s, 0, 0.35], ry: -0.38, ech: 1.0, pench: 0.05 * w + 0.1 * s, tete: [0.16 * w, 0.05, 0.05 * w], bg: [-1.15, 0.95 + 0.12 * w, -0.35], bd: [-1.15, 0.95 - 0.12 * w, -0.35], face: Q("grand", -0.55, "cri", tk), lien: [k], barre: 0.75, sueur: 1, pas: s * 4 });
    }
    case "pasvrai": { const u = k01(T, c0, c0 + 0.5); return { p: [mel(-1.3, -1.06, u) + 0.03 * fr, 0, 0.42], ry: 1.0, ech: 0.98, avant: -0.3 + 0.05 * fr, tete: [-0.42, 0.1, 0.05 * fr], mains: K ? { g: pt(K.sq.torse, [-0.42, 0.62, -0.28]), d: pt(K.sq.torse, [-0.45, 0.3, -0.25]) } : undefined, face: Q("plisse", 0.5, "dents", undefined), lien: [k], barre: 0.75, sueur: 1, pas: 0.4 + 0.3 * fr }; }
    case "wesh": { const a = k01(T, e.grossi - 0.1, e.grossi + 0.12), f = k01(T, e.chien + 0.25, e.chien + 0.6); return { p: [-1.24, 0, 0.3], ry: 0.5, ech: 0.98, pench: 0.05 * h(T, 9) * a, mou: 0.3 * f, tete: [0.12 + 0.3 * h(T, 12) * f, mel(-0.05, 0.18, f), 0.12 * a], bg: mixM(OUV, mixM(TETE, YEUX, f), a), bd: mixM(OUV, mixM(TETE, YEUX, f), a), face: f > 0.5 ? Q("ferme", -0.4, "tremble") : Q("grand", -0.7, a > 0.5 ? "cri" : "dents", a > 0.5 ? undefined : tk), lien: [k], barre: 0.75, sueur: 1 }; }
    case "arrivee": {
      // elle plante le drapeau, et présente le résultat, pincée
      const a = k01(T, c0 + 0.05, e.drapeau - 0.1), b = k01(T, e.drapeau - 0.1, e.drapeau), f = k01(T, e.drapeau + 0.2, e.drapeau + 0.5); return V({ p: [-1.2, 0, 0.75], ry: 0.62, ech: 0.98, avant: 0.22 * b * (1 - f), tete: [-0.25, 0.1 * b, -0.06 + 0.1 * f], bg: mixM(mixM(LEVE, [-1.0, 0.1, -0.35], b), [-1.0, 0.85, -0.35], f), bd: HAN, face: Q(f > 0.5 ? "bas" : "plisse", f > 0.5 ? -0.1 : 0.4, "moue", undefined), lien: [k] });
    }
    case "ville": { const u = T * 7.4; return { p: [k[0] + 0.98, 0, k[2] - 0.12], ry: 0.02, ech: 0.95, pench: 0.1 * Math.sin(u), saut: 0.06 * Math.abs(Math.sin(u)), pas: u, tete: [-0.3 + 0.2 * h(T, 2), 0.06, 0.12 * Math.sin(u + 0.6)], bg: [0.5 * Math.sin(u), 0.35, -0.5], bd: [-0.5 * Math.sin(u), 0.35, -0.5], face: Q("ouvert", 0.35, "moue"), lien: [k] }; }
    case "volant": {
      // un volant ? elle fait non, et le lance par-dessus son épaule
      const w = h(T, 12), j = k01(T, e.jette - 0.25, e.jette), r = k01(T, e.jette + 0.1, e.jette + 0.4), a = T < e.jette ? 1 : 0, vo: V3 = [0.62 + 0.0 * w, 1.16, 1.12]; return { p: [0.62, 0, 0.55], ry: -0.12, ech: 1.0, avant: -0.16 * j * (1 - r), tete: [0.32 * w * (1 - r), 0.02, 0.05], mains: a ? { g: m3([vo[0] + 0.27, vo[1], vo[2]], [1.2, 2.2, 0.2], j), d: m3([vo[0] - 0.27, vo[1], vo[2]], [0.5, 2.3, 0.3], j) } : undefined, bg: mixM(LEVE, HAN, r), bd: mixM(LEVE, HAN, r), face: Q(r > 0.5 ? "bas" : "ferme", 0.2, r > 0.5 ? "sourire" : "moue"), lien: [k] };
    }
    case "ballet": return { p: [PB[0], 0, PB[2]], ry: 0.9 + 1.5 * (T - c0) + 0.25 * h(T, 9), leve: 0.02, ech: 1.55, face: Q("grand", -0.5, "cri", [0, 20, 2]) };
    case "kevin": { const s = h(T, 5), a = k01(T, c0 + 0.3, c0 + 0.7); return { p: [-0.08, 0, -0.95], ry: 0.3, ech: 0.95, pench: 0.07 * s, tete: [mel(0, 0.25, a), 0.0, 0.16 * a + 0.05 * s], bg: mixM(OUV, PRIE, a), bd: mixM(OUV, PRIE, a), face: Q("joie", -0.35, "sourire"), lien: [k] }; }
    case "merci": { const s = h(T, 4); return { p: [-0.42, 0, -1.7], ry: 0.12, ech: 0.98, saut: 0.85 * Math.abs(h(T, 4.6)), tete: [0.1, 0.05, 0.1 * s], bg: TETE, bd: TETE, face: Q("grand", -0.6, "o", [0.5, 1.9, 1.5]), larmes: 1, lien: [k] }; }
    case "mien": { const s = Math.abs(h(T, 3.1)), a = k01(T, 22.8, 23.1); return { p: [-0.72, 0, 0.62], ry: 0.3, ech: 1.0, mou: 0.72 - 0.12 * s, avant: -0.04, pench: 0.05 * h(T, 3.1), tete: [0.1, -0.42 - 0.1 * s, 0.14], bg: [-0.15, 0.55, -0.35], bd: mixM([-1.2 + 0.3 * h(T, 13), 0.35, -1.5], [-1.6, 0.6, -1.3], a), face: Q("bas", -0.55, "tremble", a > 0.5 ? undefined : tk), lien: [k], sueur: 1 }; }
    case "supplie": { const s = h(T, 15), t = fen(T, c0 + 0.8, c0 + 1.05, c0 + 1.5, c0 + 1.75); return V({ p: [-0.66 + 0.02 * s, 0, 0.82], ry: 0.62, ech: 1.0, mou: 0.3 - 0.25 * t, saut: 0.08 * Math.abs(h(T, 8)), tete: [0.1 + 0.25 * s, -0.18, 0.06 * s], bg: mixM(PRIE, [-1.7, 0.1, -0.5], t), bd: mixM(PRIE, [-1.7, 0.1, -0.5], t), face: Q("grand", -0.85, "tremble", tk), larmes: 1, lien: [k] }); }
    case "pouce": return V({ p: [-1.1, 0, -2.3], ry: 0.2, ech: 1.08, tete: [0.12 * fr, 0.02, 0.05 * fr], bg: TETE, bd: TETE, face: Q("grand", -0.85, "cri"), larmes: 1 });
    case "repondu": { const a = k01(T, e.cache - 0.1, e.cache + 0.12), f = k01(T, e.cache + 0.35, e.cache + 0.8); return V({ p: [-0.72, 0, 0.72], ry: mel(0.5, 0.2, a), ech: 1.0, mou: 0.55 * f, tete: [0.18 * h(T, 13) * a, 0.05, 0.08], bg: mixM(OUV, YEUX, a), bd: mixM(OUV, YEUX, a), face: Q(a > 0.3 ? "ferme" : "grand", -0.7, "tremble"), lien: [k], larmes: a > 0.5 ? 1 : 0 }); }
    case "soupe": { const w = h(T, 5); return V({ p: [-0.08, 0, -1.9], ry: -0.05, ech: 1.12, saut: 0.42 * k01(T, c0 + 0.1, c0 + 0.5), tete: [-0.25, 0.12, 0.08 * w], bg: [-1.25, 0.45 + 0.1 * w, -0.5], bd: [-0.9, 0.5 - 0.1 * w, -1.2], face: Q("ouvert", -0.2, "sourire", tk) }); }
    case "cestbon": case "special": {
      // elle brandit la réponse derrière Mamie ; à « spécial », tout lui tombe des mains
      const a = p === "special" ? 1 : k01(T, e.ecriteau - 0.15, e.ecriteau + 0.25), b = p === "special" ? k01(T, e.special + 0.15, e.special + 0.4) : 0, s = h(T, 11) * (1 - b), y = 3.2 + 0.05 * s, x = -0.12; return V({ p: [x, 0, -1.9], ry: 0, ech: 1.12, saut: 0.42 + 0.07 * Math.abs(h(T, 7)) * a * (1 - b), tete: [0.05 * s, 0.05 + 0.1 * b, 0.05 * s], mains: b > 0.1 || a < 0.9 ? undefined : { g: [x + 0.62, y, -1.72], d: [x - 0.62, y, -1.72] }, bg: mixM(mixM(OUV, LEVE, a), TETE, b), bd: mixM(mixM(OUV, LEVE, a), TETE, b), face: b > 0.4 ? Q("grand", -0.85, "cri", tk) : Q("grand", -0.3, "sourire", tk), sueur: b > 0.3 ? 1 : 0 });
    }
    case "recalcul": { const m = k01(T, e.souffle - 0.05, e.souffle + 0.4); return V({ p: [-0.12, 0, -1.9], ry: 0, ech: 1.12, saut: 0.42, mou: m, tete: [0.12 * h(T, 4), 0, 0.12 * m], bg: mixM(TETE, [0.1, 0.35, -0.2], m), bd: mixM(TETE, [0.1, 0.35, -0.2], m), face: Q(m > 0.5 ? "bas" : "grand", -0.6, "moue") }); }
    case "laser": { const a = k01(T, e.laser, e.laser + 0.35); return { p: [-0.12, 0, -1.9], ry: 0, ech: 1.12, saut: 0.42, mou: mel(1, 0.3, a), leve: 1, tete: [0.06 * fr, 0, 0.05 * fr], bg: mixM([0.1, 0.35, -0.2], YEUX, a), bd: mixM([0.1, 0.35, -0.2], YEUX, a), face: Q("grand", -0.8, "tremble", [1, 2, 3]), sueur: 1 }; }
    case "demitour": { const u = T * 9, s = Math.sin(u); return V({ p: [0.52, 0, k[2] + 0.35], ry: -0.2, ech: 1.0, pas: u, saut: 0.06 * Math.abs(s), pench: 0.05 * s, tete: [0.14 * s, 0.04, 0.05 * s], bg: [-2.85, 0.05, -0.2], bd: [-0.95, 0.9 + 0.2 * s, -0.4], face: Q("ouvert", 0.35, "cri"), lien: [k] }); }
    case "non": { const a = k01(T, e.non + 0.02, e.non + 0.2); return { p: [0.62 + 0.32 * a, 0, 0.55 - 0.2 * a], ry: -0.5, ech: 1.02, avant: -0.32 * a, tete: [-0.1, 0.0, 0.1 * a], bg: mixM([-2.8, 0.25, -0.2], [-1.3, 0.9, -0.4], a), bd: mixM([-0.95, 0.9, -0.4], [-1.3, 0.9, -0.4], a), face: Q("grand", -0.4, "o", tk), lien: [k], pas: a * 1.4 }; }
    case "veux": case "gauche": { const q = poursuite(d, T), u = T * 17, s = Math.sin(u), j = J_VIRAGES(d), fait = T > j.t0 + 0.4; return { p: q.p, ry: q.ry, ech: 0.98, avant: 0.22, pas: u, saut: 0.12 * Math.abs(s), pench: 0.09 * s, tete: [0.1 * s, -0.05, 0.08 * s], bg: [-1.8 + 0.4 * s, 0.6, -0.4], bd: [-1.8 - 0.4 * s, 0.6, -0.4], face: Q("grand", -0.7, "cri"), sueur: 1, nu: T > e.chaussure, lien: fait && Math.hypot(k[0] - q.p[0], k[2] - q.p[2]) < 2.6 ? [k] : null }; }
    case "bassin": { const s = h(T, 15), x = Math.max(-2.65, k[0] - 0.95); return V({ p: [x, 0, 1.78], ry: 0.75, ech: 0.98, avant: -0.18, pas: 0.6 * s, tete: [-0.25, 0.02, 0.06 * s], bg: [-1.6, 0.35 + 0.2 * s, -0.25], bd: [-2.3, 0.6 - 0.2 * s, -0.4], face: Q("grand", -0.7, "cri", T > c0 + 0.6 ? undefined : tk), lien: parLeBord(k, [x, 0, 1.78]), sueur: 1 }); }
    case "fontaine": case "trempee": { const u = eau(d, T), a = k01(T, e.plouf + 0.05, e.plouf + 0.35), r = k01(T, e.retombe + 0.5, e.retombe + 0.9), P: V3 = [-1.45, 0, 1.92]; void u; return { p: P, ry: 0.6, ech: 0.92, avant: -0.24 * a * (1 - r), tete: [0.1, 0, 0.1 * a * (1 - r)], bg: mixM(mixM(LEVE, [-1.6, 0.85, -0.7], a), TETE, r), bd: mixM(mixM(LEVE, [-1.6, 0.85, -0.7], a), TETE, r), face: Q("grand", -0.7, r > 0.5 ? "tremble" : "cri", r > 0.5 ? undefined : tk), lien: parLeBord(k, P) }; }
    case "ditbien": { const s = h(T, 5), P: V3 = [0.98, 0, 2.25]; return V({ p: P, ry: -0.12, ech: 0.98, tete: [-0.08 + 0.05 * s, -0.12, 0.05 * s], mains: undefined, bg: [-1.55, 0.12, -1.35], bd: HAN, face: Q("bas", 0.25, "moue", [-0.5, 2, 6]), lien: parLeBord(k, P) }); }
    case "eteint": {
      const a = k01(T, e.appuie - 0.55, e.appuie - 0.05), f = k01(T, e.appuie + 0.12, e.appuie + 0.62); if (f > 0.985) return null; return { p: [0.78 + 0.0 * a, 0, 2.92], ry: mel(-0.35, -0.2, a), ech: 1.0 * (1 - 0.86 * f), mou: 0.7 * f, saut: 1.15 * f, tete: [mel(-0.2, 0, a), 0.05, 0.05 * fr * a], bg: mixM(HAN, [-1.4, 0.95, -0.5], a), bd: mixM(HAN, [-1.4, 0.95, -0.5], a), face: T > e.appuie + 0.05 ? Q("ferme", 0, "plat") : a > 0.4 ? Q("grand", -0.8, "o", tk) : Q("plisse", 0.5, "moue", tk), lien: f > 0.1 ? null : [k], gris: k01(T, e.appuie, e.appuie + 0.1) };
    }
    case "rallume": case "ouetiez": {
      if (T < e.surgit) return null; const u = T - e.surgit, a = k01(u, 0, 0.16), o = 1 + 0.16 * Math.exp(-u * 6) * Math.sin(u * 26); return V({ p: [0.62, 0, 0.1], ry: -0.22, ech: mel(0.15, 1.42, a) * o, avant: 0.1, tete: [0.03 * fr, 0.12, 0.03 * fr], bg: mixM(HAN, [-1.35, 1.05 + 0.06 * fr, -0.35], a), bd: mixM(HAN, [-1.35, 1.05 - 0.06 * fr, -0.35], a), face: Q("grand", 0.75, "cri", tk), lien: [k] });
    }
    case "inquiete": {
      // elle la serre dans ses pointes, par derrière ; les deux visages nous regardent
      const a = k01(T, e.serre - 0.25, e.serre + 0.15), s = h(T, 7); return V({ p: m3([0.62, 0, 0.1], [k[0] + 0.2, 0, k[2] - 0.52], a), ry: mel(-0.22, 0.03, a), ech: mel(1.42, 1.66, a), pench: 0.05 * s * a, avant: 0.05, tete: [0.05 * s, 0.04, -0.08 * a], mains: a > 0.6 && K ? { g: pt(K.sq.torse, [0.2, 0.45, 0.42]), d: pt(K.sq.torse, [-0.2, 0.3, 0.42]) } : undefined, bg: [-1.35, 0.9, -0.35], bd: [-1.35, 0.9, -0.35], face: Q(a > 0.5 ? "ferme" : "grand", -0.75, "tremble"), larmes: 1, lien: null });
    }
    case "demain": { const a = k01(T, e.ou - 0.1, e.ou + 0.25), s = h(T, 3.2), tl = fen(T, e.ou + 0.2, e.ou + 0.5, e.ou + 1.0, e.ou + 1.4); return V({ p: [0.78, 0, 0.72], ry: -0.28, ech: 1.02, tete: [mel(-0.25, 0.1, tl), 0.02, 0.1 + 0.04 * s], bg: mixM(PRIE, [-1.45, 1.0 + 0.1 * s, -0.25], a), bd: mixM(PRIE, [-1.45, 1.0 - 0.1 * s, -0.25], a), face: Q("ouvert", -0.55, "sourire", a > 0.5 && tl > 0.5 ? undefined : tk), lien: [PK10] }); }
    case "bruit": case "mamie": {
      const a = k01(T, e.recule - 0.1, e.recule + 0.25), f = p === "mamie"; return { p: [0.78, 0, 0.72], ry: 0, ech: 1.02, tete: [f ? 0 : 0.55 * a * h(T, 3), 0, 0.06], bg: mixM(OUV, f ? OUV : HAN, a), bd: mixM(OUV, f ? TETE : HAN, a), face: f ? Q("grand", -0.6, "cri", [0.5, 2, 12]) : Q(a > 0.4 ? "grand" : "ouvert", -0.5, a > 0.4 ? "tremble" : "sourire", a > 0.4 ? [h(T, 3) > 0 ? 6 : -6, 4, 4] : undefined), sueur: a > 0.4 ? 1 : 0, lien: [PK10] };
    }
    case "question": { const a = k01(T, c0 + 0.25, c0 + 0.6), hd = fen(T, e.hoche + 0.12, e.hoche + 0.37, e.fin - 0.5, e.fin - 0.1), s = h(T, 2.2, 0.5); return { p: [0.88, 0, 1.05], ry: -0.1, ech: 1.02, pench: 0.03 * s, avant: 0.05 * hd, tete: [0.05 * s, 0.03, -0.18 * hd + 0.04 * s], bg: a > 0.98 ? undefined : mixM([0, 0.3, -0.4], [-0.62, -0.42, -1.62], a), bd: a > 0.98 ? undefined : mixM([0, 0.3, -0.4], [-0.74, -0.42, -1.7], a), croise: a > 0.98, face: Q(hd > 0.4 ? "ouvert" : "plisse", hd > 0.4 ? -0.1 : 0.45, "moue"), lien: [P12] }; }
    default: return null;
  }
}
void trajet; void PM; void PE; void DANS;

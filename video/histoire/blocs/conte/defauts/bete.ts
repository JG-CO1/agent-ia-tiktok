/** « Le marché aux défauts » (marche-defauts) — OÙ EST LA MALADRESSE : sa place, sa pose et son humeur à chaque instant du film. Sa démarche est toujours `demarche`. PUR. */
import { suit } from "../physique/mouvement";
import { CHUTE, E, EM, ESC, ETAL, H_TAB, MINI, MURET, PANIER, PI, SOL_P, alea, borne, demarche, fen, k01, lisse, mel, planDe, pt, ralenti, solEsc, t, tr, trajets, type Donnees, type M4, type V3 } from "./histoire";
import type { Mal } from "./objets";

export type Bete = { M: M4; e: number; o: Mal; /** étirée entre la chaussure et la main */ tendue?: { a: V3; b: V3; k: number } };
const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Posée en `p`, tournée de `ry`. */
const la = (p: V3, ry: number, e: number, o: Mal): Bete => ({ M: tr(null, p, [0, ry, 0]), e, o });
/** Qui tourne sur elle-même autour de son ventre. */
const roule = (c: V3, r: V3, e: number, o: Mal): Bete => ({ M: tr(tr(null, c, r), [0, -0.46 * e, 0]), e, o });
/** 0 : la chaussure de Margot, la main du marchand. */
export const CHAUSSURE: V3 = [-0.8, 0.72, 0.98], POIGNE: V3 = [0.72, 1.36, 0.8];
/** La grande main de la maladresse, quand elle est dans les bras de Margot : sur son épaule. */
export const DANS_LES_BRAS: V3 = [0, 0.4, 0.5];
/** Repère du buste de Margot, sans attendre les acteurs. */
const devantM = (p: V3, ry: number, v: V3): V3 => [p[0] + Math.cos(ry) * v[0] + Math.sin(ry) * v[2], p[1] + v[1], p[2] - Math.sin(ry) * v[0] + Math.cos(ry) * v[2]];

/** Le bond du dernier pas : `k` = bascule 0..1 de Margot vers l'avant, `tient` = la main du père l'a rattrapée. */
export function bascule(d: Donnees, T: number): { k: number; tient: number; rx: number } {
  const e = E(d), q = ralenti(T, e.emmele + 0.12, e.contact, 0.2), a = lisse(q / Math.max(0.2, ralenti(e.contact + 0.08, e.emmele + 0.12, e.contact, 0.2))), tient = k01(T, e.contact, e.contact + 0.2);
  return { k: a, tient, rx: mel(0.36 * a, 0.03, k01(T, e.contact + 0.1, e.contact + 0.75)) };
}
/** La huitième assiette : hauteur et temps vécu pendant le ralenti. */
export function huitieme(d: Donnees, T: number): { p: V3; r: V3; u: number; tau: number } {
  const e = E(d), a = e.bond, b = e.retombe, r = (x: number): number => ralenti(x, a + 0.14, b - 0.16, 0.17), tau = r(T) - r(a), u = borne((r(T) - r(a)) / (r(b) - r(a))), de: V3 = [SOL_P[0] - 0.66, 1.15, SOL_P[2] + 0.6], fin: V3 = [SOL_P[0] + 0.98, 1.22, SOL_P[2] + 0.42];
  return { p: [mel(de[0], fin[0], lisse(u)) - 0.36 * Math.sin(PI * Math.min(1, u / 0.55)), mel(de[1], fin[1], u) + 4 * 1.86 * u * (1 - u), mel(de[2], fin[2], u) - 0.55 * Math.sin(PI * u)], r: [0.95 * Math.sin(PI * u) + 0.12 * Math.sin(u * 9), u * 5.2, -0.5 * Math.sin(PI * u)], u, tau };
}

export function bete(d: Donnees, T: number): Bete | null {
  const e = E(d), pl = planDe(d, T), j = trajets(d);
  const panier = (dy: number, o: Mal, ry = 0): Bete => la([PANIER[0], PANIER[1] + 0.1 + dy, PANIER[2]], ry, 0.95, { etiq: "MALADRESSE", ...o });
  if (pl === "mini") return Math.round(T) === 201 ? { M: tr(null, [0, 0, 0]), e: 1.12, o: { fixe: true }, tendue: { a: [-0.72, 1.12, 1.56], b: [0.86, 1.4, 1.1], k: 0.3 } } : la([PANIER[0], PANIER[1] + 0.2, PANIER[2]], 0.06, 1.05, { yeux: "triste", bouche: "plat", regard: [0.1, 0.5], fixe: true, main: [PANIER[0] - 0.5, PANIER[1] + 0.52, PANIER[2] + 0.46], courte: [PANIER[0] + 0.36, PANIER[1] + 0.5, PANIER[2] + 0.44] });
  switch (pl) {
    case "tire": {
      const c = m3(CHAUSSURE, POIGNE, 0.62), q = k01(T, e.clac, e.clac + 0.14);
      if (T < e.clac + 0.1) return { M: tr(null, c), e: 1.35, o: {}, tendue: { a: m3(CHAUSSURE, [c[0] - 0.32, c[1] - 0.1, c[2]], q), b: m3(POIGNE, [c[0] + 0.36, c[1] + 0.1, c[2]], q), k: 1 - q } };
      const u = borne((T - e.clac - 0.1) / (e.plop - e.clac - 0.1)), f: V3 = [PANIER[0], PANIER[1] + 0.56, PANIER[2]], p = m3(c, f, u); p[1] += 4 * 0.95 * u * (1 - u);
      const apres = T - e.plop; if (apres > 0) return panier(-0.12 + 0.12 * lisse(apres / 0.3) - 0.2 * Math.exp(-apres / 0.07) * Math.sin(Math.min(PI, apres * 22)), { mou: 0.9 * Math.exp(-apres / 0.1), yeux: "grand", bouche: "rire" }, 0);
      return roule(p, [0, 0, -6 * PI * u], mel(1.25, 0.95, k01(u, 0.3, 1)), { yeux: "grand", bouche: "rire", main: undefined, pend: 0.6, forme: [1 + 0.35 * (1 - q), 1 - 0.2 * (1 - q), 1] });
    }
    case "pieces": { const dernier = k01(T, e.roule, e.roule + 0.2), s = e.piece.reduce((a, x) => a + Math.exp(-Math.abs(T - x) / 0.08), 0); return panier(0.03 * s, { yeux: "grand", bouche: dernier > 0.5 ? "o" : "sourire", regard: [mel(0.1, 0.5, dernier), mel(-0.1, -0.7, dernier)], fixe: true }); }
    case "coucou": {
      const l = k01(T, e.leve, e.leve + 0.3), w = k01(T, e.coucou, e.coucou + 0.2), a = 0.42 * Math.sin((T - e.coucou) * 13) * w, y = PANIER[1] + mel(-0.42, 0.14, l) + 0.05 * Math.sin(PI * l);
      return la([PANIER[0], y, PANIER[2]], 0.1 * Math.sin((T - e.coucou) * 6.5) * w, 1, { etiq: "MALADRESSE", yeux: w > 0.5 ? "rond" : "grand", bouche: w > 0.4 ? "rire" : "sourire", regard: [0, 0.2], roule: 0.07 * Math.sin((T - e.coucou) * 13) * w, main: m3([PANIER[0] - 0.5, PANIER[1] + 0.56, PANIER[2] + 0.42], [PANIER[0] - 0.62 + a * 0.6, PANIER[1] + 1.36 - 0.12 * Math.abs(a), PANIER[2] + 0.3], w), courte: [PANIER[0] + 0.42, PANIER[1] + 0.55, PANIER[2] + 0.4] });
    }
    case "gauches": { const u = Math.max(0, T - (e.tombe1 - CHUTE)), q = demarche(Math.min(u, 1.98)), ry = 0.62; return la([-1.62 + q.av * Math.sin(ry) * 1.15, ETAL.h, ETAL.z - 0.26 + q.av * Math.cos(ry) * 0.42], ry, 1.05, { dem: q, yeux: q.chute > 0.3 ? "ferme" : q.joie > 0.2 || u > 1.6 ? "joie" : "rond", bouche: q.chute > 0.3 ? "o" : "rire", regard: [0.2, -0.3] }); }
    case "suivait": { const u = CHUTE + (T - e.trebuche - 0.06) * (T < e.trebuche ? 1.5 : 1), w = Math.max(0, u + 6) % 2 + 0, q = demarche(T < e.trebuche ? borne(w, 0, 1) : borne(u, 0, 1.98)), p = suit(j.margot1, T, EM).p; return la([p[0] - 0.42 + 0.3 * k01(T, e.trebuche, e.trebuche + 0.3), 0, p[2] + 0.5], 0.9, 0.86, { dem: q, yeux: q.chute > 0.3 ? "ferme" : u > 1.6 ? "joie" : "rond", bouche: q.chute > 0.3 ? "o" : "rire", regard: [0.6, 0.4] }); }
    case "marche": { const u = (T - e.c("marche")) * 1.25 + 0.15, q = demarche(u); return la([0.95 - 0.1 * q.av, 0, -1.35 + 1.75 * q.av], 0.02, 0.95, { dem: q, yeux: q.chute > 0.3 ? "ferme" : q.joie > 0.2 ? "joie" : "rond", bouche: q.chute > 0.3 ? "o" : "rire" }); }
    case "verre": { const k = k01(T, e.verre - 0.2, e.verre + 0.03), r = k01(T, e.verre + 0.35, e.verre + 0.65), p: V3 = [1.3, H_TAB, 0.42], y = p[1] + 0.32; return la(p, 0.35, 0.95, { yeux: T < e.verre ? "rond" : r > 0.5 ? "joie" : "grand", bouche: T < e.verre ? "rire" : r > 0.5 ? "rire" : "o", regard: [0.8, -0.1], roule: -0.16 * k * (1 - r), main: m3(m3([p[0] - 0.42, y + 0.36, p[2] + 0.2], [p[0] + 0.56, y + 0.12, p[2] + 0.26], k), [p[0] + 0.4, y + 0.42, p[2] + 0.2], r) }); }
    case "marches": { // elle dévale l'escalier en boule, marche après marche, et finit à plat, ravie
      const a = e.c("marches") + 0.12, b = e.rate + 0.42, u = borne((T - a) / (b - a)), n = 5.2, s = u * n, z = ESC.z0 - (5 - s) * ESC.p - 0.1, h = solEsc(0, z), y = h + 0.42 + 0.3 * Math.abs(Math.sin(PI * s)) * (1 - 0.3 * u); const x = 1.3;
      if (u < 1) return roule([x, y, z], [s * 2.4, 0.15, 0], 0.92, { yeux: "grand", bouche: "rire", fixe: true }); const q = demarche(borne(1.24 + (T - b), 0, 1.98)); return la([x, 0, z], 0.1, 0.92, { dem: q, yeux: "joie", bouche: "rire" });
    }
    case "photo": { const u = CHUTE + (T - e.domino + 0.12), q = demarche(borne(u, 0, 1.3)); return la([-3.0 + 0.45 * k01(T, e.domino - 1.0, e.domino), 0, 0.72], 1.1, 0.92, { dem: q, yeux: u > 1.1 ? "ferme" : "rond", bouche: u > 1 ? "o" : "rire", regard: [0.6, 0.2] }); }
    case "sure": return panier(0.02 * Math.abs(Math.sin(T * 5)), { yeux: "rond", bouche: "sourire", regard: [-0.6 + 1.2 * k01(T, e.sourcil + 0.3, e.sourcil + 0.6), 0.3], main: [PANIER[0] - 0.5, PANIER[1] + 0.56, PANIER[2] + 0.42] });
    case "ni": { const k = k01(T, e.montreP + 0.2, e.montreP + 0.6); return panier(0.02 * Math.abs(Math.sin(T * 4)), { yeux: "rond", bouche: k > 0.5 ? "plat" : "sourire", regard: [mel(0.4, 0, k), mel(0.3, 0.9, k)], penche: -0.12 * k, roule: 0.16 * k * Math.sin(T * 2.2), main: [PANIER[0] - 0.5, PANIER[1] + 0.56, PANIER[2] + 0.42] }); }
    case "part": { // elle saute du panier pour suivre ; la ficelle de l'étiquette la retient
      const u = borne((T - e.part - 0.12) / 0.42), de: V3 = [PANIER[0], PANIER[1] + 0.14, PANIER[2]], a: V3 = [-0.62, ETAL.h, ETAL.z + 0.3], p = m3(de, a, u); p[1] += 4 * 0.5 * u * (1 - u); const tn = k01(T, e.tendu, e.tendu + 0.18), s = 0.05 * Math.sin((T - e.tendu) * 16) * Math.exp(-Math.max(0, T - e.tendu) / 0.3) * tn;
      return la([p[0] - s, p[1], p[2]], -0.25, 0.95, { yeux: tn > 0.6 ? "triste" : "rond", bouche: tn > 0.6 ? "o" : "rire", regard: [-0.6, 0.2], etiq: "MALADRESSE", roule: 0.24 * tn, corde: u > 0.02 ? [PANIER[0] - 0.44, PANIER[1] + 0.48, PANIER[2] + 0.2] : undefined, main: m3([p[0] - 0.4, p[1] + 0.2, p[2] + 0.2], [p[0] - 0.86, p[1] + 0.72, p[2] + 0.42], tn), courte: undefined });
    }
    case "petite": case "huit": case "douze": case "cas": {
      const [tj, ek, ech, dx] = pl === "petite" ? [j.m0, 0.66, 0.56, 0.86] as const : pl === "huit" ? [j.m1, 0.78, 0.7, 0.98] as const : [j.m2, 0.9, EM, 1.1] as const, p = suit(tj, T, ech, () => MURET.h).p, a = e.c(pl === "cas" ? "douze" : pl), u = (T - a) * 1.25 + (pl === "petite" ? 0.55 : pl === "huit" ? 0.35 : 0.2), q = demarche(u);
      return la([p[0] + dx + 0.12 * Math.sin(u * 3), MURET.h, 0.02], pl === "petite" ? 0.7 : 0.95, ek, { dem: q, yeux: q.chute > 0.3 ? "ferme" : q.joie > 0.2 ? "joie" : "rond", bouche: q.chute > 0.3 ? "o" : "rire" });
    }
    case "ouvre": return null;
    case "effet": { const h = huitieme(d, T), k = k01(T, e.bond - 0.1, e.bond + 0.08), r = k01(T, e.bond + 0.35, e.bond + 0.8), p: V3 = [SOL_P[0] - 0.04, 0.42, SOL_P[2] + 0.44]; return la(p, 0.1, 0.92, { assis: 1, yeux: h.u > 0.96 ? "joie" : "grand", bouche: h.u > 0.02 ? "rire" : "sourire", regard: [mel(-0.4, 0.7, h.u), 0.95], fixe: true, main: m3(m3([p[0] - 0.5, 0.86, p[2] + 0.2], [p[0] - 0.68, 1.34, p[2] + 0.18], k), [p[0] - 0.62, 1.12, p[2] + 0.24], r) }); }
    case "gens": return la([SOL_P[0] - 0.04, 0.42, SOL_P[2] + 0.44], 0.1, 0.92, { assis: 1, yeux: "rond", bouche: "sourire", regard: [0.1 * Math.sin(T * 1.2), 0.55 + 0.4 * fen(T, e.genee + 0.9, e.genee + 1.2, e.genee + 1.8, e.genee + 2.1)] });
    case "tienne": { const k = k01(T, e.tend, e.tend + 0.45); return la(m3([-0.16, 0.46, SOL_P[2] + 0.5], [-0.6, 0.66, SOL_P[2] + 0.62], k), mel(0, -0.7, k), 0.92, { pend: k, assis: 1 - k, yeux: k > 0.7 ? "joie" : "rond", bouche: "rire", regard: [-0.7, 0.4], main: m3([-0.62, 0.62, 1.55], [-1.08 - 0.05 * Math.sin(T * 9), 1.3 + 0.07 * Math.sin(T * 9), 1.72], k) }); }
    case "reprise": case "pas": case "rattrape": {
      const m = suit(j.pas, T, EM), b = bascule(d, T), s = pl === "reprise" ? k01(T, e.prend, e.serre + 0.2) : 1, M0 = tr(null, m.p, [b.rx, m.ry, 0], 1, "YXZ"), base = tr(M0, [mel(-0.1, -0.2, s), mel(0.86, 0.94, s), mel(0.78, 0.52, s)], [0, -0.62, 0.03 * Math.sin(T * 2)]); const o = borne(1 - b.k + b.tient);
      return { M: base, e: 0.86, o: { pend: 0.55, fixe: false, yeux: b.k > 0.35 && b.tient < 0.4 ? "grand" : b.tient >= 0.4 || pl === "reprise" ? "joie" : "rond", bouche: b.k > 0.35 && b.tient < 0.4 ? "o" : "rire", regard: [0.2, 0.1], mou: 0.3 * s * o, main: pt(M0, [0.3, 1.5, 0.34]), courte: pt(M0, [0.22, 1.12, 0.56]) } };
    }
    case "question": {
      const m = suit(j.qM, T, EM).p, p = suit(j.qP, T, 1.12).p, u = T - (e.tombe13 - CHUTE), q = demarche(borne(u, 0, 1.24)), up = k01(T, e.souleve, e.souleve + 0.42), x = (m[0] + p[0]) / 2 + 0.0, z = (m[2] + p[2]) / 2 + 0.24, dem = u < 1 ? demarche(Math.max(0, (u + 8) % 1)) : { ...q, chute: q.chute * (1 - up), rx: q.rx * (1 - up), y: q.y * (1 - up), mou: 0 };
      const h = 0.5 * up + 0.05 * Math.sin((T - e.souleve) * 5) * up; return la([x, h, z], 0, 1, { dem, pend: up, yeux: u > 1 && up < 0.4 ? "ferme" : "rond", bouche: u > 1 && up < 0.3 ? "o" : "rire", regard: [0, 0.15], fixe: T > e.regard - 0.3, main: [mel(x, p[0], 0.42), 1.16 + 0.2 * up - 0.12 * dem.chute, z - 0.05], courte: [mel(x, m[0], 0.4), 1.06 + 0.26 * up - 0.1 * dem.chute, z - 0.05] });
    }
    default: return null;
  }
}
void MINI; void alea; void t;

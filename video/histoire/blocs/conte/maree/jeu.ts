/** Le JEU de la mer, du poisson, du coquillage et de la bouteille — PUR : où ils sont et ce qu'ils expriment à chaque instant. */
import { E, EL, EM, H, PAILLASSON, PI, YMER, ZMER, borne, cloche, fen, k01, lisse, mel, ouverture, solVille, trajetMamie, type Donnees, type V3 } from "./histoire";
import { dedans, epaule, ligneBras, versMonde, type Corps } from "./mer";
import { YEAU } from "./lieux";

/** Dépassement élastique : 0 → 1 en `du` s, avec un rebond d'eau. */
export const ressort = (T: number, t0: number, du = 0.45, a = 0.22): number => { const u = (T - t0) / du; if (u <= 0) return 0; return 1 - Math.exp(-3.2 * u) * (Math.cos(5.4 * u) - a * Math.sin(5.4 * u)); };
/** Paupières d'eau : les remous se resserrent un instant. */
const cligne = (T: number, g = 0): number => { const u = (T * 0.37 + g) % 1; return u < 0.05 ? mel(1, 0.12, Math.sin((u / 0.05) * PI)) : 1; };
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const RENDS: V3 = [1.42, 0, 1.75], RM = -PI / 2 + 0.55, LILA_R: V3 = [-1.2, 0, 1.75], RL = PI / 2 - 0.42;
/** Point devant Lila, sur le trottoir : x = sa gauche, z = vers la mer. */
export const devantLila = (v: V3): V3 => [LILA_R[0] + v[0] * Math.cos(RL) + v[2] * Math.sin(RL), LILA_R[1] + v[1], LILA_R[2] - v[0] * Math.sin(RL) + v[2] * Math.cos(RL)];
/** Place de la file d'attente. */
export const FILE = { a: [-1.1, 0, 0.95] as V3, b: [0.35, 0, 0.95] as V3, mer: [2.05, 0, 0.95] as V3, c: [3.85, 0, 0.95] as V3 };
export const SEAU: V3 = [0.42, 1.62, 0.5];

const memo = new WeakMap<Donnees, Map<number, Corps[]>>();
export function merA(d: Donnees, T: number): Corps[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const k = Math.round(T * 1000); let r = m.get(k); if (!r) { if (m.size > 400) m.clear(); m.set(k, (r = calcul(d, T))); } return r;
}
function calcul(d: Donnees, T: number): Corps[] {
  const e = E(d), pl = H.seg(d, T), c = e.c(pl), u = T - c, ouv = cligne(T);
  if (["mamie", "jamais", "oreille", "jetee", "pousser", "derriere"].includes(pl)) return [];
  const base = (o: Partial<Corps>): Corps => { const C: Corps = { p: PAILLASSON, ry: PI, h: 4.6, l: 1.22, ep: 0.56, penche: 0.12 + 0.03 * Math.sin(T * 1.3), roulis: 0.04 * Math.sin(T * 1.05), boucle: 0.6 + 0.05 * Math.sin(T * 1.7), etale: 0.42, ...o }; const f = poissonDans(d, T, C); return f ? { ...C, clairs: [[f.p, 0.62 * f.e + 0.1] as [V3, number], ...(C.clairs ?? [])] } : C; };
  switch (pl) {
    case "sonne": case "doigt": {
      const g = ressort(T, -0.1, 0.42), b = Math.exp(-Math.max(0, T - e.ding2) / 0.16) * (T > e.ding2 - 0.05 ? 1 : 0), a = cloche(d, T);
      return [base({ h: mel(3.0, 4.6, g), l: mel(1.02, 1.22, g), boucle: 0.62 + 0.5 * (1 - g), penche: 0.16 + 0.1 * (1 - g), agite: 1.4, yeux: { ouv: 1.05, tilt: 0.1, reg: pl === "sonne" ? [mel(0.2, -0.8, k01(T, 0.25, 0.5)), -0.5] : [0.5, 0.3], taille: 1.05 },
        bras: [{ cote: 1, cible: [-0.9 - 0.1 * a - 0.1 * b, 3.12, 0.62 + 0.05 * a], creux: 0.12, r: 0.12, s: 0.52 }] })];
    }
    case "voulait": { const w = Math.sin(u * 3.6); return [base({ p: [0.12 * w, 0, 1.0], ry: PI - 0.12 * w, h: 4.35, l: 1.1, roulis: 0.24 * w, penche: 0.34 + 0.12 * Math.abs(w), tord: 0.2 * w, boucle: 0.5, yeux: { ouv: 1.1, tilt: 0.12, reg: [0.5 * w, -0.8], taille: 1.12 } })]; }
    case "regle": return [base({ p: [1.9, -0.45, 7.0], h: 4.2, l: 1.25, ry: PI + 0.25, tord: 0.15 * Math.sin(T), yeux: { ouv, reg: [0.6, -0.3], tilt: 0.05 } })];
    case "caillou": { const tp = fen(T, e.tape - 0.4, e.tape - 0.08, e.repose + 0.05, e.repose + 0.35), sa = fen(T, e.merci - 0.15, e.merci + 0.12, e.merci + 0.5, e.merci + 0.8), tap = 0.1 * Math.max(0, Math.sin((T - e.tape) * 15)) * (T > e.tape && T < e.tape + 0.62 ? 1 : 0); return [base({ p: [0.85, -0.25, 3.35], ry: PI + 0.28, h: 4.1, l: 1.15, penche: 0.12 + 0.24 * tp + 0.42 * sa, boucle: 0.6 + 0.2 * sa, yeux: { ouv: sa > 0.5 ? 0.35 : ouv, tilt: 0.12 + 0.1 * sa, reg: [-0.3, -0.9] }, bras: [{ cote: -1, cible: [1.42, 1.62 + tap, 1.22], k: tp, creux: -0.1, r: 0.1, s: 0.46 }] })]; }
    case "remonte": { const z = mel(16, 8.0, lisse(borne(u / 1.15)) * 0.35 + 0.65 * borne(u / 1.15) ** 0.8), stop = k01(T, c + 1.0, c + 1.25); return [base({ p: [-0.3, solVille(0, z), z], h: 4.4, penche: mel(0.42, -0.02, stop) + 0.14 * Math.sin((T - c - 1.1) * 8) * stop * Math.exp(-(T - c - 1.1) * 2), boucle: mel(0.9, 0.55, stop), agite: 1.6, tord: 0.7 * Math.sin((T - c - 1.1) * 5.5) * stop, yeux: { ouv: 1, reg: [0.8 * Math.sin((T - c - 1.1) * 5.5) * stop, 0], taille: 1.05 } })]; }
    case "chez": return [base({ p: [0, 0, 1.0], penche: mel(0.18, 0.62, lisse(u / 0.7)), h: 4.4, boucle: 0.55, yeux: { ouv: mel(1.15, 0.72, k01(u, 0.35, 0.7)), tilt: -0.14, reg: [0.05, -0.55], taille: 1.12 } })];
    case "baskets": case "parquet": {
      const r = pl === "parquet" ? fen(T, e.crie + 0.05, e.crie + 0.25, e.crie2 + 0.2, e.crie2 + 0.9) : 0, b = 0.05 * Math.sin(T * 1.6);
      return [base({ p: [1.62, YEAU - 0.06, -1.85], ry: -0.34, h: mel(3.7, 3.15, r), l: mel(0.98, 0.8, r), ep: 0.46, etale: 0.7, penche: mel(0.26, -0.14, r), roulis: mel(-0.06, 0.1, r), boucle: 0.62, yeux: { ouv: mel(ouv, 1.25, r), tilt: mel(0.05, 0.22, r), reg: [-0.7, -0.5] }, bras: [{ cote: -1, cible: [SEAU[0] + 0.14, SEAU[1] + 0.34 + b, SEAU[2] - 0.05], creux: 0.1, r: 0.12, s: 0.5 }] })];
    }
    case "boulangere": case "queue": case "monde": { const ha = 0.08 * Math.sin(T * 2.2); return [base({ p: FILE.mer, ry: -PI / 2 + (pl === "queue" ? -0.12 : 0), h: 4.2, l: 1.0, ep: 0.55, penche: 0.1, roulis: 0.05 * Math.sin(T * 1.6), yeux: { ouv, reg: pl === "queue" ? [0.6 * Math.sin(T * 1.4), -0.2] : [0, -0.4], tilt: 0.06 }, bras: [{ cote: 1, cible: [1.72, 3.3 + ha, 2.12], creux: 0.1, r: 0.1, s: 0.55 }] })]; }
    case "pris": { const q = k01(T, e.ouvre, e.ouvre + 0.5); return [base({ p: [-0.5, 0, 1.0], penche: 0.1 + 0.3 * q, roulis: -0.04 + 0.08 * q, h: 4.4, boucle: 0.5, yeux: { ouv: mel(ouv, 1.2, q), reg: [-0.5, mel(0, -0.8, q)], tilt: 0.1 * q, taille: 1.08 } })]; }
    case "rends": { const q = fen(T, e.tiens + 0.1, e.pardon + 0.05, 1e6, 1e7), s = coquilleA(d, T).p, r = k01(T, e.prend, e.prend + 0.5); const dans = T > e.prend + 0.55; return [base({ p: RENDS, ry: RM, h: 4.3, l: 1.12, penche: mel(0.06, 0.26, q), boucle: 0.55, yeux: { ouv: mel(ouv, 0.8, k01(T, e.pardon, e.prend)), tilt: 0.2 * q, reg: [0, -0.9 * q], taille: 1.05 }, bras: dans ? [] : [{ cote: 1, cible: add(s, [0.16, 0.0, 0.2]), k: q * (1 - 0.4 * r), creux: 0.14, r: 0.1, s: 0.46 }, { cote: -1, cible: add(s, [0.16, 0.0, -0.2]), k: q * (1 - 0.4 * r), creux: 0.14, r: 0.1, s: 0.46 }] })]; }
    case "part": { const a = fen(T, e.salut + 0.1, e.salut + 0.4, e.pas - 0.1, e.pas + 0.2); return [base({ p: RENDS, ry: RM, h: 4.3, l: 1.12, penche: 0.08, tord: 0.22 * a, roulis: 0.05 * Math.sin(T * 1.2), yeux: { ouv: cligne(T * 1.7, 0.2), tilt: 0.1, reg: [0.1, -0.7] } })]; }
    case "goutte": return [base({ p: RENDS, ry: RM, h: 4.25, l: 1.12, penche: 0.05, roulis: 0.02 * Math.sin(T * 1.5), boucle: 0.66, yeux: { ouv: 0.95, reg: [0.3, -0.5] } })];
    case "bouteille": { const q = fen(T, e.tend - 0.15, e.tend + 0.35, e.saisit + 0.25, e.saisit + 0.7), b = bouteilleA(d, T)!.p; return [base({ p: RENDS, ry: RM, h: 4.3, l: 1.12, penche: 0.08 + 0.2 * q, yeux: { ouv, tilt: 0.16, reg: [0, -0.6], taille: 1.05 }, bras: [{ cote: 1, cible: add(b, [0.18, -0.12, 0.14]), k: q, creux: 0.12, r: 0.11, s: 0.46 }, { cote: -1, cible: add(b, [0.18, -0.12, -0.14]), k: q, creux: 0.12, r: 0.11, s: 0.46 }] })]; }
    case "ecriture": case "sixans": return [base({ p: RENDS, ry: RM, h: 4.3, l: 1.12, penche: 0.3, boucle: 0.5, roulis: 0.05, yeux: { ouv: 1, tilt: 0.2, reg: [0, -0.9], taille: 1.05 } })];
    case "jure": case "poussee": {
      const s = k01(T, e.souffle, e.ouvreMer - 0.05), z = mel(12.2, 13.4, s), h = mel(4.6, 8.8, s) + 0.18 * Math.sin(u * 9) * s, y = solVille(0, z), f = T - e.fend;
      if (f < 0) return [base({ p: [mel(-0.6, 0, s), y, z], h, l: mel(1.25, 2.6, s), ep: mel(0.56, 0.95, s), penche: mel(0.2, -0.1, s), boucle: mel(0.55, 0.95, s), agite: 1 + s, yeux: { ouv: mel(1, 0.2, fen(T, e.souffle, e.souffle + 0.2, e.ouvreMer - 0.3, e.ouvreMer)), tilt: 0.14, reg: [0, -0.8], taille: mel(1.05, 1.9, s) } })];
      const k = 1 - Math.exp(-f * 3.4), w = Math.sin(f * 9) * Math.exp(-f * 2.5);
      return ([1, -1] as const).map((q) => base({ p: [q * mel(1.28, 3.5, k), y, z - 0.6 * k], ry: PI + q * mel(0, 0.75, k), h: mel(8.8, 7.0, k) + 0.3 * w, l: mel(1.42, 0.92, k), ep: mel(0.9, 0.62, k), roulis: -q * (0.02 + 0.09 * k + 0.05 * w), penche: 0.02, boucle: mel(0.95, 0.6, k), plis: k, agite: 1.6, yeux: { seul: 1, ouv: mel(0.6, 1.1, k), taille: 1.25, tilt: 0, reg: [q * 0.5, -0.7] } }));
    }
    case "fauteuil": { const p = trajetMamie(d, T); return [base({ p: [p[0], YMER - 0.12, p[2] + 1.6], h: 6.3, l: 1.4, ep: 0.7, etale: 1.1, penche: 0.3 + 0.05 * Math.sin(T * 2.6), boucle: 0.7, agite: 1.7, yeux: { ouv: cligne(T, 0.3), tilt: 0.16, reg: [0.2, -0.6], taille: 1.05 } })]; }
    case "entrer": return [base({ p: [-0.75, 0, 3.5], h: 4.5, l: 1.2, penche: 0.16, roulis: 0.05 + 0.04 * Math.sin(T * 3), yeux: { ouv: cligne(T, 0.6), tilt: 0.18, reg: [-0.5, -0.8], taille: 1.05 } })];
    case "petite": return [base({ p: [1.95, 0, 0.6], ry: -0.4, h: 4.4, l: 1.15, penche: 0.2, yeux: { ouv: 1, tilt: 0.2, reg: [-0.4, -0.8] } })];
    case "serre": { const l = k01(T, e.serre, e.larme + 0.2); return [base({ p: [0.72, 0, 0.5], ry: 0.12, h: mel(4.4, 5.0, ressort(T, e.serre + 0.1, 0.7) * 0.7), l: 1.2, penche: 0.2 + 0.24 * l, roulis: 0.07 * Math.sin(T * 5) * l, agite: 1 + 1.2 * l, boucle: 0.6, etale: 0.42 + 0.7 * l, yeux: { ouv: mel(1, 0.4, l), tilt: 0.24, reg: [-0.2, -0.7], taille: 1.1 } })]; }
    case "abonne": { const w = Math.sin((T - e.salue) * 9); return [base({ p: [0, 0, 0.85], ry: 0, h: 4.5, l: 1.2, penche: 0.12, roulis: 0.05 * w, yeux: { ouv: cligne(T, 0.8), tilt: 0.16, reg: [0, -0.3] }, bras: [{ cote: 1, cible: [1.75 + 0.22 * w, 3.35, 1.7], k: k01(T, e.salue - 0.1, e.salue + 0.3), creux: 0.15, r: 0.11, s: 0.5 }] })]; }
    case "demain": { const k = k01(T, e.voile - 0.35, e.voile + 0.1); return [base({ p: [-1.15, 0, 1.25], ry: 0.45, h: 4.4, l: 1.15, penche: 0.14 + 0.08 * k, roulis: 0.05, yeux: { ouv: mel(1, 0.62, k), tilt: 0.05, reg: [0.7, -0.4] }, bras: [{ cote: 1, cible: [1.15, 3.0 - 0.1 * Math.sin(T * 5) * k, 2.62], k: 0.35 + 0.65 * k, creux: 0.1, r: 0.11, s: 0.52 }] })]; }
    default: { // question : elle attend poliment, puis on lui tend un gâteau
      const k = fen(T, e.prendG - 0.45, e.prendG - 0.05, e.prendG + 0.25, e.prendG + 0.7), g = gateauA(d, T), j = 0.05 * Math.sin(T * 2.4), q = k01(T, e.gateau, e.gateau + 0.3);
      return [base({ p: [-0.15, 0, 0.85], ry: 0.08, h: 4.4, l: 1.15, penche: 0.1 + 0.16 * k, roulis: 0.03 * Math.sin(T * 2.4), yeux: { ouv: T > e.croque ? 0.45 : cligne(T, 0.1), tilt: 0.2, reg: [mel(0, 0.7, q), mel(-0.4, -0.8, q)] }, bras: [{ cote: 1, cible: k > 0.03 ? add(g.p, [-0.06, -0.02, -0.18]) : [0.42, 1.9 + j, 1.72], k: 1, creux: 0.3, r: 0.1, s: 0.46 }, { cote: -1, cible: [-0.32, 1.9 - j, 1.72], k: 1 - k, creux: 0.3, r: 0.1, s: 0.46 }] })];
    }
  }
}
// ------------------------------------------------------------------ Le poisson orange
export type Poisson = { p: V3; ry: number; rz: number; e: number; /** regard dans son œil */ reg: [number, number]; humeur: "calme" | "ouf" | "gene" | "joie"; bouche: number };
/** Le poisson de la mer : place dans le corps (x, hauteur, épaisseur), profil ou face. `cap` = lacet monde de son museau. */
function poissonDans(d: Donnees, T: number, C: Corps): Poisson | null {
  const e = E(d), pl = H.seg(d, T), u = T - e.c(pl), n = Math.sin(T * 1.1), b = 0.012 * Math.sin(T * 2.7);
  const P = (x: number, s: number, cap: number, o: Partial<Poisson> & { z?: number } = {}): Poisson => ({ p: dedans(C, T, x, s + b, o.z ?? 0.25), ry: cap, rz: 0.08 * Math.sin(T * 2.3), e: 1, reg: [0, 0], humeur: "calme", bouche: 0, ...o });
  // cap d'un poisson vu de profil : ±PI/2 par rapport au corps
  const D = C.ry + PI / 2, Gd = C.ry - PI / 2;
  switch (pl) {
    case "sonne": return P(mel(0.85, 0.34, k01(T, 0, 0.55)), mel(0.24, 0.4, k01(T, 0, 0.5)), Gd + 0.35, { reg: [0.5, -0.1], humeur: "ouf", bouche: 0.6 });
    case "doigt": return P(-0.1, 0.4, Gd + 0.3, { humeur: "ouf" });
    case "voulait": return P(-0.5 * Math.sin(u * 3.6), 0.46, C.ry - 0.7 * Math.sign(Math.cos(u * 3.6)), { humeur: "ouf", bouche: 0.4 });
    case "regle": return P(0.2 * n, 0.42, D);
    case "caillou": return P(-0.25, 0.4, Gd + 0.4, { reg: [0.3, -0.5], humeur: T > e.tape ? "ouf" : "calme" });
    case "remonte": return P(0.35 * Math.sin((T - 1) * 5.5), 0.4, Math.cos(T * 5.5) > 0 ? D : Gd);
    case "chez": return P(-0.2, 0.42, C.ry - 0.5, { humeur: "ouf", bouche: 0.6, e: 1.05 });
    case "baskets": return P(-0.15, 0.44, C.ry - 1.0, { reg: [0.5, 0] });
    case "parquet": return P(0.1, 0.42, C.ry - 0.9, { humeur: "ouf", bouche: 1 });
    case "boulangere": case "queue": return P(0.1, 0.44 + 0.02 * Math.sin(T * 3), C.ry + 0.5, {});
    case "monde": return P(0.3, 0.5, C.ry + 0.34, { z: 0.45, e: 1.25, humeur: u > 0.8 ? "calme" : "ouf", bouche: u > 0.4 ? 0.7 * Math.abs(Math.sin(T * 5)) : 0 });
    case "pris": return P(-0.55, 0.44, C.ry - 0.7, { reg: [0, -0.4], humeur: "ouf" });
    case "rends": return P(0.45 - 0.3 * k01(T, e.prend, e.prend + 0.6), 0.36, C.ry + (T > e.prend + 0.2 ? 0.7 : 0.9), { reg: [0.4, 0.2], humeur: T > e.prend + 0.3 ? "joie" : "calme" });
    case "part": return P(-0.3, 0.35, C.ry + 0.9 + 0.4 * n, { humeur: "calme" });
    case "goutte": return P(0.0, 0.44, u > 0.35 ? C.ry + PI + 0.7 : C.ry + 0.8, { humeur: "gene", reg: [u > 0.35 ? 0.7 : 0, 0.5], bouche: u > 0.5 ? 0.35 : 0, e: 1.1 });
    case "bouteille": return P(0.5 * Math.sin(T * 2), 0.4 + 0.1 * Math.sin(T * 1.6), C.ry - 0.9 + 1.8 * k01(T, e.tend, e.tend + 0.3), { humeur: "ouf" });
    case "ecriture": case "sixans": return P(-0.35, 0.46, C.ry - 0.6, { humeur: "calme" });
    case "jure": return P(0.1 * n, 0.32, Gd, { e: 1.2, humeur: "ouf" });
    case "poussee": return T < e.fend ? P(0, 0.34, C.ry + 0.2, { e: 1.3, humeur: "ouf", bouche: 1 }) : null;
    case "fauteuil": return null;
    case "entrer": return P(0.45 + 0.25 * Math.sin(T * 3), 0.42, C.ry + 0.8, { humeur: "joie" });
    case "petite": return P(0.35, 0.4, C.ry - 0.8, { humeur: "joie" });
    case "serre": return P(0.25 * Math.sin(T * 6), 0.4 + 0.03 * Math.sin(T * 9), C.ry + 0.5 * Math.sin(T * 4), { humeur: "joie", bouche: 0.5 });
    case "abonne": return P(-0.55, 0.56, C.ry - 0.8, { humeur: "joie", rz: 0.2 * Math.sin(T * 9), e: 1.1 });
    case "demain": return P(-0.35, 0.55, C.ry + 0.95, { reg: [0.5, 0], humeur: "ouf", bouche: 0.4 });
    default: { const g = k01(T, e.croque - 0.35, e.croque), m = T > e.croque ? Math.abs(Math.sin((T - e.croque) * 13)) * (1 - k01(T, e.croque + 1.1, e.croque + 1.4)) : g; return P(mel(-0.5, 0.05, g), mel(0.56, 0.545, g), C.ry + mel(0.6, 1.15, g), { humeur: T > e.croque ? "joie" : "ouf", bouche: m, e: 1.12 }); }
  }
}
export function poissonA(d: Donnees, T: number): Poisson | null { const C = merA(d, T)[0]; return C ? poissonDans(d, T, C) : null; }

// ------------------------------------------------------------------ Le coquillage, la bouteille, le gâteau
export type Obj = { p: V3; r: V3; e: number; vu?: boolean };
export function coquilleA(d: Donnees, T: number): Obj {
  const e = E(d), main = devantLila([0, 1.3 + 0.05 * k01(T, e.tiens, e.pardon), mel(0.6, 0.86, k01(T, e.tiens, e.tiens + 0.35))]), k = k01(T, e.prend, e.prend + 0.75);
  if (k <= 0) return { p: main, r: [0.3, 0.5, 1.2], e: 0.42 };
  const C: Corps = { p: RENDS, ry: RM, h: 4.3, l: 1.12, ep: 0.56, penche: 0.2, boucle: 0.55 }, q = dedans(C, T, 0.1, 0.42 + 0.02 * Math.sin(T * 1.6), 0.1), up = Math.sin(PI * k);
  return { p: [mel(main[0], q[0], k), mel(main[1], q[1], k) + 0.25 * up, mel(main[2], q[2], k)], r: [0.3 + T * 0.5, 0.5 + 2 * k, 1.2 + 0.3 * Math.sin(T)], e: mel(0.42, 0.5, k) };
}
export function bouteilleA(d: Donnees, T: number): Obj | null {
  const e = E(d), pl = H.seg(d, T);
  if (pl === "bouteille") {
    const C: Corps = { p: RENDS, ry: RM, h: 4.3, l: 1.12, ep: 0.56, penche: 0.12, boucle: 0.55 }, k = k01(T, e.monte - 0.2, e.tend + 0.05), q = dedans(C, T, 0.5 * Math.cos(k * 7), mel(0.05, 0.46, k), 0.2), s = k01(T, e.tend, e.tend + 0.45), f = k01(T, e.saisit, e.saisit + 0.3), m = devantLila([0, 1.84, mel(1.12, 0.94, f)]);
    return { p: [mel(q[0], m[0], s), mel(q[1], m[1], s), mel(q[2], m[2], s)], r: [0, 0.4 * (1 - s) + RL * s, mel(T * 5, 0.16 + 0.05 * Math.sin(T * 3), s)], e: 0.78 };
  }
  if (pl === "jetee") return null; // dans la main de la petite, puis en l'air : voir effets
  return null;
}
/** Le gâteau de la fin : boîte → main de mamie → goutte de la mer → dedans. */
export function gateauA(d: Donnees, T: number): Obj {
  const e = E(d), m: V3 = [0.62, 1.52, 2.02], k = k01(T, e.prendG, e.prendG + 0.6), C: Corps = { p: [-0.15, 0, 0.85], ry: 0.08, h: 4.4, l: 1.15, ep: 0.56, penche: 0.12, boucle: 0.6 };
  const q = dedans(C, T, 0.26, 0.55, 0.5), g = k01(T, e.croque, e.croque + 0.9);
  return { p: [mel(m[0], q[0], k), mel(m[1], q[1], k) + 0.35 * Math.sin(PI * k), mel(m[2], q[2], k)], r: [0, T * 0.6 * k, 0.2 * Math.sin(T * 2) * k], e: 1 - 0.75 * g, vu: T > e.gateau + 0.1 };
}
/** Points du ruban d'eau : du pied de la mer jusqu'à la plage. */
export function rubanA(d: Donnees, T: number): Array<{ p: V3; w: number }> | null {
  const pl = H.seg(d, T); if (["regle", "caillou", "baskets", "parquet", "boulangere", "queue", "monde", "mamie", "jamais", "oreille", "jetee", "pousser", "derriere", "fauteuil", "abonne", "demain", "question"].includes(pl)) return null;
  const C = merA(d, T)[0], z0 = pl === "poussee" || pl === "jure" ? C.p[2] : C.p[2], n = 26, R: Array<{ p: V3; w: number }> = [], split = pl === "poussee" && T > E(d).fend; if (split) return null;
  const x0 = C.p[0], zr = Math.max(z0, 0.6);
  for (let i = 0; i <= n; i++) { const u = i / n, z = mel(zr, ZMER + 2, u ** 1.15), y = z < 3.1 ? 0 : z < 3.6 ? mel(0, -0.1, (z - 3.1) / 0.5) : solVille(0, z); R.push({ p: [mel(x0, 0.7 * Math.sin(z * 0.24 + T * 0.35), lisse(u * 5)), Math.max(y, YMER - 0.06), z], w: mel(0.95, 1.25, borne(u * 4)) + 0.7 * lisse((u - 0.8) / 0.2) }); }
  return R;
}
export { dedans, epaule, ligneBras, versMonde, EL, EM, ouverture };

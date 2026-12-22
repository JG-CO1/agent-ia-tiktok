/**
 * ATELIER — oiseaux en blocs, très expressifs : PIGEON (gros yeux ronds jugeurs, tête qui avance par à-coups, clignement, gonflement, regard qui suit
 * une cible, tête penchée, cou qui s'étire, ailes qui battent, pattes), CANARD blanc à bec orange et palmes, POUSSIN. Variantes de couleur et accessoires.
 * Repère d'un oiseau : origine = sous les pattes, +z = devant lui, +x = sa gauche, hauteur ≈ 1,05 à l'échelle 1. Fonctions PURES (tout dépend de T).
 *   const M = surTete(sq, "court");                 // debout sur la tête d'un personnage, pattes posées sur les cheveux
 *   oiseau(L, M, PIGEONS[3], vers(M, cible, vie(T, 3)));  // il vit tout seul ET regarde la cible
 *   envol(L, T, t0, départ, style, { cap }) ; plumes(L, T, t0, p, { n: 200 }) ; plumesQuiTombent(L, T, zone, 60)
 */
import * as THREE from "three";
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, sp, type Fam, type ListeO } from "./dessin";
import type { Acc, Coupe } from "./persos";

export type Espece = "pigeon" | "canard" | "poussin";
export type AccO = "lunettes" | "soleil" | "cravate" | "chantier" | "perle" | "toque" | "noeud" | "serviette" | "melon" | "beret" | "echarpe" | "casquette";
export type StyleOiseau = {
  espece: Espece; /** corps, aile, barres et pointes */ corps: string; aile: string; barre: string;
  /** haut du cou, poitrine (reflets) */ cou: string; poitrine: string; iris?: string; bec?: string; patte?: string;
  acc?: AccO[]; /** couleur de l'accessoire */ c3?: string; /** échelle (1 : adulte sur une tête adulte) */ t?: number;
};
/** État d'un instant. Tous les champs sont facultatifs dans `vie(…, { … })`. */
export type VieOiseau = {
  /** tête : lacet, tangage (> 0 : vers le bas), roulis (penchée) */ lacet: number; tangage: number; roulis: number;
  /** à-coup de la tête vers l'avant 0..1 */ avance: number;
  /** cou étiré : décalage de la tête (u de l'oiseau) */ etire: V3;
  /** paupière : 0 = œil rond grand ouvert, 0,4 = JUGE, 1 = fermée ; `colere` : paupières inclinées vers le bec */ paupiere: number; colere: number;
  /** pupilles −1..1 */ regard: [number, number];
  gonfle: number; bec: number;
  /** ailes ouvertes 0..1 (gauche, droite) et battement −1..1 */ aileG: number; aileD: number; bat: number;
  /** corps : lacet, tangage (> 0 : pique du bec), roulis, accroupi 0..1 */ corps: V3; tasse: number;
};
export const REPOS: VieOiseau = { lacet: 0, tangage: 0, roulis: 0, avance: 0, etire: [0, 0, 0], paupiere: 0.36, colere: 0.12, regard: [0, 0], gonfle: 0, bec: 0, aileG: 0, aileD: 0, bat: 0, corps: [0, 0, 0], tasse: 0 };

const nu = (c: string, k: number): string => {
  const n = parseInt(c.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k))).toString(16).padStart(2, "0");
  return `#${f((n >> 16) & 255)}${f((n >> 8) & 255)}${f(n & 255)}`;
};

// ------------------------------------------------------------------ Styles
const P = (corps: string, aile: string, barre: string, cou: string, poitrine: string, acc: AccO[] = [], c3?: string, iris = "#F08A24"): StyleOiseau => ({ espece: "pigeon", corps, aile, barre, cou, poitrine, acc, c3, iris });
/** Pigeons des rues (sans accessoire) puis costumés. */
export const PIGEONS: StyleOiseau[] = [
  P("#8E9FB6", "#A9B8CB", "#39424F", "#2FA878", "#A79CC6"),
  P("#B98A66", "#D2AC8A", "#6A4028", "#C8693C", "#E0B498"),
  P("#F1ECE2", "#FFFFFF", "#A89C90", "#D9CFC4", "#F2DCD0"),
  P("#5B6474", "#79849A", "#22262E", "#3F8FB8", "#76789A"),
  P("#A6A0C8", "#C4BEE2", "#4A4270", "#5AC0A8", "#CDB4DC"),
  P("#D98A5A", "#F0B084", "#8A4424", "#F0D0A0", "#E8A070"),
  P("#8E9FB6", "#A9B8CB", "#39424F", "#2FA878", "#A79CC6", ["chantier"], "#FFC21E"),
  P("#C9CED8", "#E6EAF0", "#5A6272", "#48B0A0", "#D8D4E4", ["perle"], "#FFFFFF"),
  P("#6E7C92", "#93A2B8", "#2C333E", "#3AB08A", "#8C8FB4", ["melon"], "#2A2A34"),
  P("#B98A66", "#D2AC8A", "#6A4028", "#E08A3C", "#E0B498", ["noeud"], "#E8304A"),
  P("#F1ECE2", "#FFFFFF", "#A89C90", "#E8C8C0", "#F2DCD0", ["beret"], "#D8304A"),
  P("#8E9FB6", "#A9B8CB", "#39424F", "#2FA878", "#A79CC6", ["echarpe"], "#F2B01E"),
  P("#5B6474", "#79849A", "#22262E", "#3F8FB8", "#76789A", ["casquette"], "#F0503C"),
];
export const CANARD: StyleOiseau = { espece: "canard", corps: "#FBFAF4", aile: "#FFFFFF", barre: "#E4E2D8", cou: "#FFFFFF", poitrine: "#FFFFFF", iris: "#2E6FB0", bec: "#FF8A1E", patte: "#FF8A1E", t: 1.12 };
export const POUSSIN: StyleOiseau = { espece: "poussin", corps: "#FFD84A", aile: "#FFE27A", barre: "#F2B82E", cou: "#FFD84A", poitrine: "#FFE27A", iris: "#3A2A1E", bec: "#FF9A2E", patte: "#FF9A2E", t: 0.62 };

/** Hauteur du dessus du crâne (repère de la tête) selon la coupe : les pattes s'y posent exactement. */
const HAUT: Record<Coupe, number> = { court: 0.94, degrade: 0.995, carre: 0.94, petard: 1.16, long: 0.94, chignon: 0.94, queue: 0.94, couettes: 0.94, tresses: 0.94, afro: 1.25, boucles: 1.07, couronne: 0.905, tonsure: 0.905, chauve: 0.8, meche: 0.95 };
export function surTete(sq: { tete: M4 }, coupe: Coupe, o: { t?: number; acc?: Acc[]; ry?: number; dx?: number; dz?: number; dy?: number; rz?: number } = {}): M4 {
  const a = o.acc ?? [];
  const h = a.includes("chapeau") ? 1.35 : a.includes("toque") ? 1.45 : a.includes("bonnet") ? 1.36 : a.includes("beret") ? 1.08 : a.includes("casquette") ? 1.06 : a.includes("casque") ? 1.015 : HAUT[coupe];
  return tr(sq.tete, [o.dx ?? 0, h + (o.dy ?? 0), (o.dz ?? 0) + (coupe === "chignon" ? 0.2 : 0.02)], [0, o.ry ?? 0, o.rz ?? 0], (o.t ?? 1) * 0.84);
}

// ------------------------------------------------------------------ Comportement
/** Vie propre : coups d'œil par à-coups, clignements, respiration. `g` = graine ; `o` impose des valeurs. */
export function vie(T: number, g = 0, o: Partial<VieOiseau> = {}, calme = 0.4): VieOiseau {
  const per = 0.75 + 0.6 * alea(g + 3), x = T / per + g * 0.37, n = Math.floor(x), u = (x - n) * per;
  const but = (k: number, s: number) => (alea(g * 7.3 + k * 3.1 + s) - 0.5) * 2;
  const k = lisse(u / 0.09);
  const c = T / (2.1 + 1.6 * alea(g * 5)) + alea(g), uc = (c - Math.floor(c)) * (2.1 + 1.6 * alea(g * 5));
  const cl = uc < 0.16 ? Math.sin((PI * uc) / 0.16) : 0;
  const base = o.paupiere ?? REPOS.paupiere;
  return {
    ...REPOS,
    lacet: mel(but(n - 1, 0), but(n, 0), k) * 1.0 * calme,
    tangage: mel(but(n - 1, 1), but(n, 1), k) * 0.28 * calme,
    roulis: mel(but(n - 1, 2), but(n, 2), k) * 0.5 * calme,
    avance: 0.5 * (1 - lisse(u / 0.3)) * (u < 0.3 ? 1 : 0),
    gonfle: 0.1 + 0.1 * Math.sin(T * 2.2 + g),
    ...o,
    paupiere: Math.max(base, cl),
  };
}
/** Tête qui avance PAR À-COUPS (marche du pigeon) : part d'un coup, reste, revient. `f` = coups par seconde. */
export function acoup(T: number, f = 2, g = 0): number {
  const x = T * f + g, u = x - Math.floor(x);
  return u < 0.18 ? lisse(u / 0.18) : 1 - lisse((u - 0.18) / 0.82);
}
/** Tourne la tête vers `cible` (monde). `k` 0..1 = fraction du mouvement déjà faite. */
export function vers(M: M4, cible: V3, v: VieOiseau, k = 1): VieOiseau {
  const q = pt(M.clone().invert(), cible);
  const y = q[1] - 0.95, x = q[0], z = q[2] - 0.2;
  const la = borne(Math.atan2(x, z), -2.5, 2.5), ta = borne(-Math.atan2(y, Math.hypot(x, z)), -0.7, 0.95);
  const kk = borne(k);
  return { ...v, lacet: mel(v.lacet, la, kk), tangage: mel(v.tangage, ta, kk) };
}
export const battement = (T: number, f = 7, g = 0) => Math.sin(T * f * 2 * PI + g);

// ------------------------------------------------------------------ Dessin
const HAUTY = new THREE.Vector3(0, 1, 0);
/** Bloc tendu entre deux points du repère M. */
function os(L: ListeO, M: M4, a: V3, b: V3, l: number, p: number, c: string, k: Fam, plus = 0.08, ry = 0): void {
  const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = d.length();
  if (n < 1e-4) return;
  const q = new THREE.Quaternion().setFromUnitVectors(HAUTY, d.divideScalar(n)).multiply(new THREE.Quaternion().setFromAxisAngle(HAUTY, ry));
  const m = new THREE.Matrix4().compose(new THREE.Vector3((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2), q, new THREE.Vector3(l, n + plus, p)).premultiply(M);
  L.b.push({ m, c, k, nom: false });
}
/** Dessine un oiseau dans le repère `M0`. */
export function oiseau(L: ListeO, M0: M4, s: StyleOiseau, v: VieOiseau = REPOS): void {
  const t = s.t ?? 1, canard = s.espece === "canard", petit = s.espece === "poussin";
  const M = t === 1 ? M0 : tr(M0, [0, 0, 0], undefined, t);
  const plume: Fam = "peau", D = (p: V3, d: V3, c: string, m: M4, r?: V3, k: Fam = plume) => bx(L, p, d, c, k, r, m, undefined, false);
  const patte = s.patte ?? "#E8697A", g = v.gonfle, b0 = 0.17 - 0.09 * v.tasse;
  // pattes : posées, elles ne suivent pas le balancement du corps
  for (const q of [-1, 1]) {
    cy(L, [q * 0.12, b0 / 2 + 0.03, -0.02], [0.055, b0 + 0.06, 0.055], patte, "mat", undefined, M, undefined, false);
    if (canard) { D([q * 0.13, 0.018, 0.08], [0.2, 0.034, 0.2], patte, M, [0, q * 0.2, 0], "mat"); D([q * 0.135, 0.018, 0.16], [0.26, 0.03, 0.12], nu(patte, 0.92), M, [0, q * 0.2, 0], "mat"); }
    else for (const a of [-0.45, 0, 0.45]) D([q * 0.12 + Math.sin(a) * 0.08, 0.018, 0.02 + Math.cos(a) * 0.08], [0.036, 0.034, 0.16], patte, M, [0, a, 0], "mat");
    D([q * 0.12, 0.018, -0.08], [0.034, 0.032, 0.1], patte, M, undefined, "mat");
  }
  // corps
  const B = tr(M, [0, b0 + 0.02, 0], [v.corps[1], v.corps[0], v.corps[2]]);
  const e = 1 + 0.16 * g, inc = -0.24;
  D([0, 0.235, -0.07], [0.5 * e, 0.44 * e, 0.66], s.corps, B, [inc, 0, 0]);
  D([0, 0.27 + 0.02 * g, 0.2 + 0.03 * g], [0.46 * (e + 0.1 * g), 0.44 * (e + 0.06 * g), 0.32 + 0.12 * g], s.poitrine, B, [-0.12, 0, 0]);
  D([0, 0.05, -0.02], [0.4 * e, 0.16, 0.46], nu(s.corps, 1.06), B, [inc * 0.5, 0, 0]);
  // queue
  if (canard) { D([0, 0.32, -0.44], [0.3, 0.16, 0.26], s.aile, B, [0.65, 0, 0]); D([0, 0.43, -0.55], [0.14, 0.12, 0.14], s.aile, B, [1.1, 0, 0]); }
  else if (petit) D([0, 0.2, -0.4], [0.2, 0.12, 0.16], s.barre, B, [0.5, 0, 0]);
  else { D([0, 0.14, -0.5], [0.34, 0.09, 0.46], s.aile, B, [-0.3, 0, 0]); D([0, 0.07, -0.7], [0.36, 0.08, 0.14], s.barre, B, [-0.3, 0, 0]); }
  // ailes
  for (const q of [-1, 1]) {
    const o = q > 0 ? v.aileG : v.aileD;
    if (o < 0.12) {
      D([q * (0.265 * e), 0.255, -0.12], [0.1, 0.3, 0.62], s.aile, B, [inc - 0.04, q * 0.05, 0]);
      if (!canard && !petit) for (const z of [-0.2, -0.33]) D([q * (0.283 * e), 0.2 + (z + 0.2) * 0.25, z], [0.08, 0.26, 0.055], s.barre, B, [inc - 0.24, 0, 0]);
      if (!petit) D([q * (0.235 * e), 0.13, -0.47], [0.09, 0.13, 0.3], canard ? s.barre : s.barre, B, [inc - 0.1, -q * 0.12, 0]);
      continue;
    }
    // aile ouverte : bras puis main, cinq rémiges
    const W = tr(B, [q * 0.22, 0.38, 0], [0, q * 0.12 * o, q * (mel(-1.1, 0.22, o) + 0.85 * v.bat * o)]);
    D([q * 0.24, 0, -0.03], [0.5, 0.075, 0.46], s.aile, W);
    const V = tr(W, [q * 0.47, 0, 0], [0, 0, q * (-0.12 + 0.5 * v.bat) * o]);
    D([q * 0.2, 0, -0.02], [0.44, 0.06, 0.4], s.aile, V);
    if (!canard && !petit) D([q * 0.05, 0.012, -0.17], [0.7, 0.06, 0.07], s.barre, V);
    if (!petit) for (let i = 0; i < 5; i++) D([q * (0.42 + 0.05 * (2 - Math.abs(i - 1.5))), -0.004, 0.15 - i * 0.1], [0.34 - 0.03 * i, 0.03, 0.088], i % 2 ? s.barre : nu(s.barre, 1.25), V, [0, q * (0.1 + 0.11 * i), 0], "mat");
    if (!petit) for (let i = 0; i < 4; i++) D([q * (0.08 + 0.13 * i), -0.004, -0.3], [0.11, 0.03, 0.22], i % 2 ? s.aile : nu(s.aile, 0.9), W, [0.05, 0, 0], "mat");
  }
  // cou (courbe du corps à la tête, il s'étire) et tête
  const hc = canard ? 0.86 : petit ? 0.44 : 0.62, av = 0.13 * v.avance;
  const N0: V3 = [0, 0.32, 0.15], N3: V3 = [v.etire[0], hc + 0.03 * g + v.etire[1], (canard ? 0.17 : 0.19) + av + v.etire[2]];
  const N1: V3 = [N0[0] + v.etire[0] * 0.1, N0[1] + 0.35 * (0.4 + Math.abs(v.etire[1]) + 0.5 * Math.hypot(v.etire[0], v.etire[2])) + 0.1, N0[2] + 0.03];
  const cb = (u: number): V3 => [0, 1, 2].map((i) => (1 - u) * (1 - u) * N0[i] + 2 * u * (1 - u) * N1[i] + u * u * N3[i]) as V3;
  const lng = Math.hypot(N3[0] - N0[0], N3[1] - N0[1], N3[2] - N0[2]), nb = Math.max(2, Math.min(9, Math.round(lng / 0.16)));
  const large = canard ? 0.25 : petit ? 0.3 : 0.32;
  for (let i = 0; i < nb; i++) {
    const u = i / nb, w = large * (1.16 - 0.24 * u) * (1 + 0.12 * g);
    os(L, B, cb(u), cb((i + 1) / nb), w, w * 0.96, canard || petit ? s.cou : u < 0.34 ? s.poitrine : i % 2 ? s.cou : nu(s.cou, 1.18), plume);
  }
  const H = tr(B, N3, [v.tangage, v.lacet, v.roulis], 1, "YXZ");
  const tc = canard || petit ? s.corps : nu(s.corps, 0.94), q0 = petit ? 0.88 : 1;
  D([0, 0.17, 0.01], [0.42 * q0, 0.36 * q0, 0.4 * q0], tc, H);
  D([0, 0.34 * q0, -0.02], [0.3, 0.08, 0.3], nu(tc, 1.05), H);
  // bec
  const bec = s.bec ?? "#4E4854", ob = v.bec;
  if (canard) {
    D([0, 0.12, 0.35], [0.27, 0.075, 0.36], bec, H, [0.06 - 0.32 * ob, 0, 0], "lisse");
    D([0, 0.155, 0.23], [0.2, 0.09, 0.14], bec, H, [0.1 - 0.2 * ob, 0, 0], "lisse");
    D([0, 0.155 + 0.05 * ob, 0.51], [0.24, 0.05, 0.08], nu(bec, 1.12), H, [-0.3 - 0.32 * ob, 0, 0], "lisse");
    D([0, 0.06 - 0.09 * ob, 0.32 - 0.02 * ob], [0.24, 0.05, 0.32], nu(bec, 0.84), H, [0.06 + 0.62 * ob, 0, 0], "lisse");
    if (ob > 0.15) D([0, 0.075 - 0.04 * ob, 0.29], [0.18, 0.07 + 0.09 * ob, 0.2], "#8A1E2E", H, [0.25 * ob, 0, 0], "mat");
    for (const q of [-1, 1]) D([q * 0.055, 0.17, 0.34], [0.03, 0.02, 0.06], nu(bec, 0.6), H, [0.06 - 0.32 * ob, 0, 0], "mat");
  } else {
    const l = petit ? 0.12 : 0.17;
    D([0, 0.115 + 0.01 * ob, 0.2 + l / 2], [0.1, 0.065, l], bec, H, [0.24 - 0.35 * ob, 0, 0], "lisse");
    D([0, 0.075 - 0.03 * ob, 0.19 + l / 2.4], [0.085, 0.045, l * 0.86], nu(bec, 0.75), H, [0.2 + 0.5 * ob, 0, 0], "lisse");
    if (!petit) for (const q of [-1, 1]) sp(L, [q * 0.034, 0.158, 0.225], [0.075, 0.07, 0.09], "#F4EEE8", "mat", undefined, H);
  }
  // yeux : gros, ronds, tournés vers l'avant et les côtés ; paupières plates (le jugement)
  const [rx, ry] = v.regard, ye = petit ? 0.76 : 1;
  for (const q of [-1, 1]) {
    const O = tr(H, [q * 0.148 * q0, 0.215 * q0, 0.135 * q0], [0, q * 0.52, 0], ye);
    sp(L, [0, 0, 0], [0.27, 0.29, 0.2], "#FFFFFF", "lisse", undefined, O);
    const x = -q * 0.028 + rx * 0.05, y = -ry * 0.05;
    sp(L, [x, y, 0.052], [0.185, 0.195, 0.115], s.iris ?? "#F08A24", "lisse", undefined, O);
    sp(L, [x, y, 0.084], [0.112, 0.122, 0.068], "#14100E", "lisse", undefined, O);
    sp(L, [x + 0.032, y + 0.036, 0.112], [0.036, 0.036, 0.02], "#FFFFFF", "lum", undefined, O, 1.5);
    const pa = borne(v.paupiere);
    if (pa > 0.03) {
      const h = 0.02 + 0.285 * pa;
      D([0, 0.158 - h / 2, 0.052], [0.275, h, 0.18], nu(tc, 0.86), O, [0, 0, q * 0.42 * v.colere], "peau");
      D([0, 0.158 - h, 0.062], [0.285, 0.03, 0.18], nu(tc, 0.42), O, [0, 0, q * 0.42 * v.colere], "peau");
    }
  }
  accessoires(L, s, B, H, M, g, canard);
}
function accessoires(L: ListeO, s: StyleOiseau, B: M4, H: M4, M: M4, g: number, canard: boolean): void {
  const c = s.c3 ?? "#E8304A", A = s.acc ?? [];
  const D = (p: V3, d: V3, k: string, m: M4, r?: V3, f: Fam = "mat") => bx(L, p, d, k, f, r, m, undefined, false);
  const zp = 0.375 + 0.09 * g;
  for (const a of A) switch (a) {
    case "lunettes":
    case "soleil":
      for (const q of [-1, 1]) {
        const O = tr(H, [q * 0.15, 0.215, 0.15], [0, q * 0.42, 0]), n = a === "soleil";
        if (n) { D([0, 0, 0.12], [0.3, 0.2, 0.05], "#12121A", O, undefined, "lisse"); D([0.06, 0.04, 0.147], [0.07, 0.05, 0.006], "#5A6A8A", O, [0, 0, 0.6], "lisse"); }
        else for (const [x, y, l, h] of [[0, 0.155, 0.35, 0.04], [0, -0.155, 0.35, 0.04], [0.165, 0, 0.04, 0.35], [-0.165, 0, 0.04, 0.35]]) D([x, y, 0.125], [l, h, 0.045], c, O, undefined, "metal");
        D([q * 0.13, 0.06, -0.1], [0.03, 0.035, 0.34], n ? "#12121A" : c, O, [0, q * -0.1, 0], n ? "lisse" : "metal");
      }
      D([0, 0.24, 0.27], [0.1, 0.035, 0.04], a === "soleil" ? "#12121A" : c, H, undefined, a === "soleil" ? "lisse" : "metal");
      break;
    case "cravate":
      D([0, 0.46, zp - 0.01], [0.42, 0.07, 0.1], "#FFFFFF", B, [-0.1, 0, 0], "tissu");
      D([0, 0.42, zp + 0.03], [0.12, 0.1, 0.07], c, B, undefined, "tissu");
      D([0, 0.24, zp + 0.03], [0.13, 0.3, 0.045], c, B, [-0.08, 0, 0], "tissu");
      D([0, 0.1, zp + 0.035], [0.1, 0.1, 0.045], c, B, [-0.08, 0, 0.78], "tissu");
      break;
    case "noeud":
      for (const q of [-1, 1]) D([q * 0.13, 0.42, zp + 0.03], [0.2, 0.17, 0.08], c, B, [0, 0, q * 0.25], "tissu");
      D([0, 0.42, zp + 0.05], [0.09, 0.1, 0.09], nu(c, 0.8), B, undefined, "tissu");
      break;
    case "perle":
      for (let i = 0; i < 9; i++) { const u = (i - 4) / 4; sp(L, [u * 0.24, 0.44 - 0.11 * (1 - u * u), zp + 0.02 - 0.16 * u * u], [0.085, 0.085, 0.085], c, "lisse", undefined, B); }
      break;
    case "serviette":
      D([0, 0.3, zp + 0.025], [0.42, 0.36, 0.04], "#FFFFFF", B, [-0.1, 0, 0], "tissu");
      for (const [x, y] of [[-0.12, 0.38], [0.02, 0.26], [0.14, 0.38], [-0.08, 0.18], [0.13, 0.2]]) D([x, y, zp + 0.045], [0.07, 0.07, 0.012], "#E8384A", B, [-0.1, 0, 0], "tissu");
      for (const q of [-1, 1]) D([q * 0.2, 0.49, 0.2], [0.09, 0.08, 0.34], "#FFFFFF", B, undefined, "tissu");
      break;
    case "echarpe":
      D([0, 0.5, 0.17], [0.42, 0.14, 0.4], c, B, undefined, "laine");
      D([0.12, 0.3, zp + 0.05], [0.14, 0.34, 0.06], nu(c, 0.92), B, [-0.05, 0, 0.1], "laine");
      break;
    case "chantier":
      sp(L, [0, 0.36, -0.02], [0.5, 0.32, 0.52], c, "lisse", undefined, H);
      D([0, 0.35, 0.05], [0.5, 0.045, 0.62], c, H, [0.06, 0, 0], "lisse");
      D([0, 0.5, -0.02], [0.08, 0.06, 0.42], nu(c, 1.1), H, undefined, "lisse");
      break;
    case "toque":
      D([0, 0.42, -0.01], [0.36, 0.16, 0.36], "#FFFFFF", H, undefined, "tissu");
      sp(L, [0, 0.58, -0.01], [0.52, 0.3, 0.5], "#FFFFFF", "tissu", undefined, H);
      break;
    case "melon":
      cy(L, [0, 0.38, 0], [0.56, 0.04, 0.56], c, "tissu", undefined, H, undefined, false);
      sp(L, [0, 0.44, 0], [0.38, 0.36, 0.38], c, "tissu", undefined, H);
      cy(L, [0, 0.42, 0], [0.4, 0.05, 0.4], "#C83A3A", "tissu", undefined, H, undefined, false);
      break;
    case "beret":
      sp(L, [0.05, 0.4, -0.02], [0.54, 0.16, 0.52], c, "tissu", [0, 0, -0.16], H);
      cy(L, [0.05, 0.49, -0.02], [0.04, 0.07, 0.04], c, "tissu", undefined, H, undefined, false);
      break;
    case "casquette":
      D([0, 0.4, -0.02], [0.45, 0.14, 0.44], c, H, undefined, "tissu");
      D([0, 0.36, -0.31], [0.38, 0.04, 0.22], nu(c, 0.8), H, [-0.1, 0, 0], "tissu");
      break;
  }
  void M; void canard;
}
/** Petite mallette posée à côté des pattes. */
export function mallette(L: ListeO, M: M4, p: V3, c = "#8A4A22"): void {
  bx(L, [p[0], p[1] + 0.13, p[2]], [0.12, 0.26, 0.38], c, "cuir", undefined, M, undefined, false);
  bx(L, [p[0], p[1] + 0.29, p[2]], [0.04, 0.06, 0.16], nu(c, 0.7), "cuir", undefined, M, undefined, false);
  for (const z of [-0.1, 0.1]) bx(L, [p[0] + 0.065, p[1] + 0.2, p[2] + z], [0.012, 0.05, 0.05], "#F0C850", "metal", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ En vol
/** Position et repère d'un oiseau qui s'envole à `t0` : saut, montée qui accélère, s'éloigne au cap `cap`. */
export function trajetEnvol(T: number, t0: number, p: V3, cap: number, g = 0, v = 1): { M: M4; k: number; p: V3 } {
  const u = Math.max(0, T - t0), h = (2.9 + 1.6 * alea(g * 3 + 1)) * v, l = (1.1 + 1.6 * alea(g * 5 + 2)) * v;
  const vir = (alea(g * 7) - 0.5) * 1.6, a = cap + vir * u * 0.5, x = l * (0.7 * u + 0.9 * u * u);
  const q: V3 = [p[0] + Math.sin(a) * x, p[1] + h * (0.55 * u + 0.5 * u * u) + 0.12 * Math.sin(u * 38 + g), p[2] + Math.cos(a) * x];
  const k = lisse(u / 0.1);
  return { M: tr(null, q, [-0.5 * k, a, -vir * 0.35 * k], 0.84, "YXZ"), k, p: q };
}
export function envol(L: ListeO, T: number, t0: number, p: V3, s: StyleOiseau, o: { cap: number; ry0?: number; g?: number; v?: number }): void {
  const g = o.g ?? 0, { M, k } = trajetEnvol(T, t0, p, o.cap, g, o.v);
  oiseau(L, M, s, { ...REPOS, paupiere: 0, colere: 0, bec: 0.5, etire: [0, 0.06 * k, 0.1 * k], aileG: k, aileD: k, bat: battement(T, 7.5 + 2 * alea(g), g * 1.7), tasse: 0.6 * k, tangage: 0.35 * k, regard: [0, 0.2] });
}

// ------------------------------------------------------------------ Plumes
const PLUME = ["#FFFFFF", "#DDE4EE", "#A9B8CB", "#8E9FB6", "#F2ECE0", "#C8B0A0"];
export function plume(L: ListeO, p: V3, r: V3, e: number, c: string, M0: M4 | null = null): void {
  const M = tr(M0, p, r, e);
  // deux lobes légèrement pliés le long de la tige : une vraie plume, pas une planchette
  sp(L, [0.055, 0.014, 0.04], [0.19, 0.03, 0.74], c, "mat", [0, 0.09, 0.3], M);
  sp(L, [-0.055, 0.014, 0.02], [0.19, 0.03, 0.7], nu(c, 0.93), "mat", [0, -0.09, -0.3], M);
  bx(L, [0, 0.01, -0.14], [0.022, 0.03, 0.9], nu(c, 0.74), "mat", undefined, M, undefined, false);
}
/** Explosion de plumes en `p` : part d'un coup, freine dans l'air, redescend en se balançant puis se POSE au sol. */
export function plumes(L: ListeO, T: number, t0: number, p: V3, o: { n?: number; v?: number; e?: number; g?: number; sol?: number; haut?: number; c?: string[]; chute?: number; dir?: V3 } = {}): void {
  const u = T - t0;
  if (u < 0) return;
  const s0 = o.sol ?? 0, C = o.c ?? PLUME, d = o.dir ?? [0, 0.5, 0];
  for (let i = 0; i < (o.n ?? 30); i++) {
    const q = (o.g ?? 0) + i * 1.37, a = alea(q * 3) * 2 * PI, b = Math.asin(2 * alea(q * 5) - 1), v = (o.v ?? 6) * (0.25 + 0.85 * alea(q * 7)), kf = 2.6;
    const fr = (1 - Math.exp(-kf * u)) / kf, w = (o.chute ?? 0.85) * (0.65 + 0.7 * alea(q * 11)), tb = Math.max(0, u - 0.35), e = (o.e ?? 0.5) * (0.6 + 0.7 * alea(q * 13));
    let y = p[1] + v * (Math.sin(b) + d[1]) * fr + (o.haut ?? 0) * fr - w * (tb - (1 - Math.exp(-2 * tb)) / 2);
    const pose = y < s0 + 0.03;
    if (pose) y = s0 + 0.03;
    const bal = pose ? 0 : lisse(tb / 0.8), ph = pose ? 0 : T * (1.5 + alea(q)) + q;
    plume(L, [p[0] + v * (Math.cos(a) * Math.cos(b) + d[0]) * fr + 0.35 * bal * Math.sin(ph), y, p[2] + v * (Math.sin(a) * Math.cos(b) + d[2]) * fr + 0.2 * bal * Math.cos(ph * 0.8)], pose ? [0, a * 3, 0] : [0.7 * Math.sin(ph * 1.3) + (1 - bal) * u * 9, a + ph * 0.6, 0.8 * Math.cos(ph)], e, C[i % C.length]);
  }
}
/** Plumes qui continuent de tomber (boucle dans une zone), puis celles déjà posées au sol. */
export function plumesQuiTombent(L: ListeO, T: number, z: { c: V3; s: V3 }, n = 40, o: { e?: number; v?: number; g?: number } = {}): void {
  for (let i = 0; i < n; i++) {
    const q = (o.g ?? 0) + i * 1.7, u = alea(q * 3) + (T * (o.v ?? 0.7) * (0.6 + 0.7 * alea(q))) / z.s[1], f = u - Math.floor(u), ph = T * (1.2 + 0.6 * alea(q)) + q * 2;
    plume(L, [z.c[0] + (alea(q * 5) - 0.5) * z.s[0] + 0.4 * Math.sin(ph), z.c[1] + z.s[1] / 2 - f * z.s[1], z.c[2] + (alea(q * 7) - 0.5) * z.s[2] + 0.2 * Math.cos(ph)], [0.6 * Math.sin(ph * 1.2), q + 0.5 * ph, 0.8 * Math.cos(ph)], (o.e ?? 0.45) * (0.6 + 0.7 * alea(q * 9)), PLUME[i % PLUME.length]);
  }
}
export function plumesAuSol(L: ListeO, z: { c: V3; s: [number, number] }, n = 60, e = 0.45, g = 0): void {
  for (let i = 0; i < n; i++) { const q = g + i * 1.9; plume(L, [z.c[0] + (alea(q * 3) - 0.5) * z.s[0], z.c[1] + 0.025, z.c[2] + (alea(q * 5) - 0.5) * z.s[1]], [0, q * 3, 0.06 * Math.sin(q)], e * (0.6 + 0.7 * alea(q * 7)), PLUME[i % PLUME.length]); }
}
/** Cage à oiseaux (barreaux, dôme, anneau), base en `p`, hauteur `h`. */
export function cage(L: ListeO, M: M4 | null, p: V3, h: number, c = "#D8B04A"): void {
  const r = h * 0.36;
  cy(L, [p[0], p[1] + h * 0.05, p[2]], [r * 2.1, h * 0.1, r * 2.1], c, "metal", undefined, M, undefined, false);
  for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; cy(L, [p[0] + Math.sin(a) * r, p[1] + h * 0.42, p[2] + Math.cos(a) * r], [h * 0.028, h * 0.66, h * 0.028], c, "metal", undefined, M, undefined, false); bx(L, [p[0] + Math.sin(a) * r * 0.55, p[1] + h * 0.84, p[2] + Math.cos(a) * r * 0.55], [h * 0.028, h * 0.028, r * 1.15], c, "metal", [0.45, a, 0], M, undefined, false); }
  cy(L, [p[0], p[1] + h * 0.75, p[2]], [r * 2.06, h * 0.03, r * 2.06], c, "metal", undefined, M, undefined, false);
  sp(L, [p[0], p[1] + h * 0.97, p[2]], [h * 0.1, h * 0.1, h * 0.1], c, "metal", undefined, M);
}

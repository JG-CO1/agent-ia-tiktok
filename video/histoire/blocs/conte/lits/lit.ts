/**
 * « Règle n°24 » (lits) — LES LITS, stars du film. Un lit : quatre pattes à genoux (elles nagent, freinent, se balancent, soupirent), un cadre en bois
 * tourné, des montants à boules, un matelas, un oreiller, et une couette en patchwork qui sert d'AILES (trois bandes, quatre plis par aile, le battement
 * court de l'épaule vers la pointe). Repère : origine au sol entre les pattes, tête du lit vers +z. PUR.
 */
import { nuance } from "../atelier/decors";
import { bx, cy, sp, tube, type ListeO } from "../atelier/dessin";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import type { EtatLit, Pattes } from "./histoire";

/** dessus du matelas, dessus de la couette posée */
export const HM = 0.84, HC = 0.95;
export type StyleLit = { w: number; l: number; bois: string; clair: string; drap: string; c1: string; c2: string; c3: string; tete: "barreaux" | "capiton" | "baldaquin"; oreiller: string[]; boule: string };
export const JUMEAU_I: StyleLit = { w: 1.6, l: 3.1, bois: "#C07A3C", clair: "#DDA05A", drap: "#F4EBDA", c1: "#FF8420", c2: "#FFB23E", c3: "#D9531E", tete: "barreaux", oreiller: ["#FFF4E0"], boule: "#E0A050" };
export const JUMEAU_N: StyleLit = { ...JUMEAU_I, c1: "#1FA39A", c2: "#4CC9B4", c3: "#12716E" };
export const DOUBLE: StyleLit = { w: 3.0, l: 3.2, bois: "#5A3426", clair: "#8A5440", drap: "#F2E6EE", c1: "#A83A78", c2: "#D4609A", c3: "#74204E", tete: "capiton", oreiller: ["#FFF0F4", "#FFF0F4"], boule: "#D8A84A" };
export const BALDAQUIN: StyleLit = { w: 1.9, l: 3.2, bois: "#7A5A8A", clair: "#A88ABA", drap: "#FBF0F4", c1: "#E8769A", c2: "#F6B4C6", c3: "#B8486E", tete: "baldaquin", oreiller: ["#FFF6FA"], boule: "#F0C860" };
export const matLit = (e: EtatLit): M4 => tr(tr(null, [e.p[0], e.p[1] + 0.6, e.p[2]], [e.tg ?? 0, e.ry, e.rl ?? 0], 1, "YXZ"), [0, -0.6, 0]);
/** Ampoule de la lampe de chevet pincée au montant. */
export const ampoule = (s: StyleLit): V3 => s.tete === "baldaquin" ? [-0.82, 2.55, 0.75] : [s.w / 2 - 0.02, 2.02, s.l / 2 - 0.22];

function angles(m: Pattes, T: number, sx: number, sz: number, g: number): [number, number, number, number] { // hanche, genou, écart, longueur
  const i = (sx > 0 ? 1 : 0) + (sz > 0 ? 2 : 0), w = Math.sin(T * 3.1 + i * 1.7 + g);
  switch (m) {
    case "sol": return [0, 0, 0, 0.5];
    case "nage": { const q = Math.sin(T * 13 + (i === 0 || i === 3 ? 0 : PI) + g); return [0.25 + 0.75 * q, 0.75 + 0.55 * Math.cos(T * 13 + (i === 0 || i === 3 ? 0 : PI) + g), 0.08, 0.66]; }
    case "frein": return [-0.95 + 0.06 * Math.sin(T * 50 + i), 0.12, 0.16, 0.7];
    case "cabre": return sz > 0 ? [-1.15 + 0.3 * Math.sin(T * 15 + i * 2), 1.0 + 0.3 * Math.sin(T * 15 + i * 2 + 1), 0.05, 0.62] : [0.35, 0.25, 0.1, 0.68];
    case "saute": return [sz * -0.5, 0.95, 0.35, 0.6];
    case "mou": return [0.08 + 0.13 * w, 0.22 + 0.12 * w, 0.03, 0.64];
    default: return [0.3 + 0.2 * w, 0.55 + 0.2 * Math.sin(T * 3.1 + i * 1.7 + g - 0.9), 0.05, 0.62];
  }
}
/** Bandes d'une aile : départ en z, corde. */
const BANDES: Array<[number, number]> = [[-1.18, 0.68], [-0.5, 0.66], [0.16, 0.64]];
/** Matrices des plis de l'aile `c` (+1 : côté +x), bande `j`. */
export function plis(M: M4, s: StyleLit, e: EtatLit, T: number, c: 1 | -1, j: number): Array<{ m: M4; l: number }> {
  const a = e.aile, w = 2 * PI * (e.f ?? 0.9), g = e.g ?? 0, amp = e.amp ?? 0.5, l = mel(0.15, 0.5, Math.min(1, a * 1.4)), R: Array<{ m: M4; l: number }> = [];
  let A = tr(M, [c * (s.w / 2 + 0.03), HC - 0.055, BANDES[j][0]]);
  for (let i = 0; i < 4; i++) {
    const bat = amp * (0.42 + 0.17 * i) * Math.sin(w * T + g - 0.62 * i - 0.34 * (2 - j)), ouvert = (i === 0 ? 0.12 + (e.dihedre ?? 0) : -0.09 + 0.3 * (e.dihedre ?? 0)) + bat, ferme = i === 0 ? -1.52 : 0;
    A = tr(A, [0, 0, 0], [0, 0, c * mel(ferme, ouvert, a)]);
    R.push({ m: tr(A, [c * l / 2, 0, 0]), l });
    A = tr(A, [c * l, 0, 0]);
  }
  return R;
}
export type OptLit = { /** couette par-dessus un dormeur (bosse) */ bosse?: boolean; sansOreiller?: boolean; taches?: boolean; sansAile?: 1 | -1 };
export function lit(L: ListeO, s: StyleLit, e: EtatLit, T: number, o: OptLit = {}): M4 {
  const M = matLit(e), { w, l } = s, F = false as const, g = e.g ?? 0;
  const B = (p: V3, t: V3, c: string, k: Parameters<typeof bx>[4] = "bois", r?: V3, nom: string | false = F, Q = M) => bx(L, p, t, c, k, r, Q, undefined, nom);
  // pattes : cuisse, genou, tibia, petit pied rond
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const [a, b, z, lp] = angles(e.pattes, T, sx, sz, g), A = tr(M, [sx * (w / 2 - 0.02), 0.5, sz * (l / 2 - 0.02)], [a, 0, sx * z]), K = tr(A, [0, -lp * 0.48, 0], [b, 0, 0]);
    cy(L, [0, -lp * 0.2, 0], [0.2, lp * 0.52, 0.2], s.bois, "bois", undefined, A, undefined, F); sp(L, [0, 0, 0], [0.21, 0.19, 0.21], s.clair, "bois", undefined, K);
    cy(L, [0, -lp * 0.22, 0], [0.15, lp * 0.42, 0.15], s.bois, "bois", undefined, K, undefined, F); sp(L, [0, -lp * 0.52 + 0.075, 0.035], [0.28, 0.17, 0.36], s.clair, "bois", undefined, K);
  }
  // cadre, sommier, matelas
  for (const sx of [-1, 1]) B([sx * (w / 2 + 0.01), 0.55, 0], [0.12, 0.2, l - 0.06], s.bois, "bois", undefined, "longeron");
  B([0, 0.5, 0], [w - 0.1, 0.07, l - 0.1], nuance(s.bois, 0.75)); for (let i = 0; i < 6; i++) B([0, 0.455, -l / 2 + 0.35 + (i * (l - 0.7)) / 5], [w - 0.14, 0.05, 0.2], s.clair);
  B([0, HM - 0.13, 0], [w - 0.1, 0.26, l - 0.14], s.drap, "tissu", undefined, "~matelas"); for (const y of [HM - 0.02, HM - 0.24]) B([0, y, 0], [w - 0.07, 0.03, l - 0.11], nuance(s.drap, 0.86), "tissu");
  // tête et pied de lit
  const zt = l / 2 + 0.02, HT = s.tete === "baldaquin" ? 3.35 : 1.56, HP = s.tete === "baldaquin" ? 3.35 : 1.04;
  for (const sx of [-1, 1]) {
    B([sx * (w / 2 + 0.01), (0.42 + HT) / 2, zt], [0.17, HT - 0.42, 0.17], s.bois, "bois", undefined, "montant"); B([sx * (w / 2 + 0.01), (0.42 + HP) / 2, -zt], [0.17, HP - 0.42, 0.17], s.bois, "bois", undefined, "montant");
    B([sx * (w / 2 + 0.01), HT, zt], [0.22, 0.05, 0.22], s.clair); B([sx * (w / 2 + 0.01), HP, -zt], [0.22, 0.05, 0.22], s.clair);
    sp(L, [sx * (w / 2 + 0.01), HT + 0.12, zt], [0.27, 0.26, 0.27], s.boule, "bois", undefined, M); sp(L, [sx * (w / 2 + 0.01), HP + 0.11, -zt], [0.25, 0.24, 0.25], s.boule, "bois", undefined, M);
  }
  if (s.tete === "capiton") {
    B([0, 1.2, zt], [w - 0.1, 0.92, 0.16], "#8E2C5E", "tissu", undefined, "panneau-lit"); for (let i = 0; i < 6; i++) for (let j = 0; j < 2; j++) { sp(L, [-w / 2 + 0.32 + (i * (w - 0.64)) / 5, 1.02 + 0.4 * j, zt - 0.09], [0.5, 0.42, 0.12], "#A83A70", "tissu", undefined, M); } B([0, 1.7, zt], [w - 0.16, 0.09, 0.2], s.boule, "bois");
  } else {
    B([0, 1.33, zt], [w - 0.12, 0.17, 0.12], s.clair, "bois", undefined, "panneau-lit"); B([0, 0.96, zt], [w - 0.12, 0.1, 0.1], s.bois);
    for (let i = 0; i < 5; i++) cy(L, [-w / 2 + 0.32 + (i * (w - 0.64)) / 4, 1.13, zt], [0.075, 0.32, 0.075], s.clair, "bois", undefined, M, undefined, F);
  }
  // planche du pied de lit : c'est là que Nassim grave ses traits
  B([0, 0.74, -zt], [w - 0.12, 0.4, 0.1], s.clair, "bois", undefined, "~pied");
  if (e.traits) for (let i = 0; i < e.traits; i++) { const r = Math.floor(i / 7), q = i % 7; B([0.62 - 0.092 * q - 0.0, 0.875 - 0.13 * r, -zt - 0.052], [0.032, 0.095, 0.02], "#4A2412", "mat", [0, 0, 0.1 * (alea(i) - 0.5)]); }
  // oreillers
  if (!o.sansOreiller) s.oreiller.forEach((c, i) => { const n = s.oreiller.length, x = n === 1 ? 0 : (i - 0.5) * (w / 2 - 0.02), lo = (n === 1 ? w - 0.42 : w / 2 - 0.22); B([x, HM + 0.11, l / 2 - 0.45], [lo, 0.22, 0.6], c, "tissu", [-0.12, 0.04 * (i ? 1 : -1), 0], "~oreiller"); sp(L, [x, HM + 0.15, l / 2 - 0.45], [lo * 0.9, 0.26, 0.5], c, "tissu", [-0.12, 0, 0], M); });
  // couette : le milieu
  const z0 = -l / 2 + 0.1, lc = l - 1.02, nx = w > 2 ? 5 : 3;
  B([0, HM + 0.05, z0 + lc / 2], [w - 0.02, 0.1, lc], s.c1, "tissu", undefined, "~couette");
  for (let i = 0; i < nx; i++) for (let j = 0; j < 4; j++) { const p: V3 = [-w / 2 + (w * (i + 0.5)) / nx, HM + 0.062, z0 + (lc * (j + 0.5)) / 4]; B(p, [w / nx - 0.015, 0.105 + 0.02 * alea(i * 7 + j), lc / 4 - 0.015], [s.c1, s.c2, s.c3][(i + j * 2) % 3], "tissu"); }
  if (o.bosse) { // un dormeur dessous : la couette fait un gros dos, tout le corps y est
    const zb = l / 2 - 1.12, lb = zb + l / 2 - 0.08, r = 0.012 * Math.sin(T * 1.7 + g);
    B([0, HM + 0.24, zb - lb / 2], [w - 0.06, 0.42 + r, lb], s.c1, "tissu", undefined, "~couette");
    for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) B([-w / 2 + (w * (i + 0.5)) / 3, HM + 0.3 + r - (i === 1 ? -0.05 : 0.02), zb - (lb * (j + 0.5)) / 4], [w / 3 - 0.01, 0.42, lb / 4 - 0.01], [s.c1, s.c2, s.c3][(i + j * 2) % 3], "tissu", [0, 0, (i - 1) * -0.12]);
    B([0, HM + 0.36 + r, zb - 0.06], [w - 0.04, 0.34, 0.34], s.drap, "tissu", [0.12, 0, 0]);
  }
  // couette : les ailes
  for (const c of [-1, 1] as const) { if (o.sansAile === c) continue; BANDES.forEach((b, j) => plis(M, s, e, T, c, j).forEach((q, i) => {
    const ep = mel(0.12, 0.16 - 0.015 * i, e.aile); bx(L, [0, 0, 0], [q.l + 0.05, ep, b[1] - (i === 3 ? 0.05 : 0.0)], [s.c1, s.c2, s.c3][(i * 2 + j) % 3], "tissu", undefined, q.m, undefined, F);
    if (i === 3) bx(L, [c * (q.l / 2 + 0.02), 0, 0], [0.07, ep + 0.03, b[1] - 0.03], s.drap, "tissu", undefined, q.m, undefined, F);
  })); }
  // lampe de chevet pincée au montant
  if (e.lampe !== undefined && s.tete !== "baldaquin") {
    const a = ampoule(s), P = pt(M, [w / 2 + 0.01, HT - 0.06, zt - 0.09]), Q = pt(M, [a[0], a[1] + 0.12, a[2] + 0.06]); tube(L, P, Q, 0.05, "#D8B04A", "metal"); B([w / 2 + 0.01, HT - 0.1, zt - 0.1], [0.14, 0.12, 0.1], "#D8B04A", "metal");
    const A = tr(M, a, [0.5, 0, 0]); cy(L, [0, 0.12, 0], [0.2, 0.12, 0.2], "#C8402E", "lisse", undefined, A, undefined, F); cy(L, [0, 0.03, 0], [0.32, 0.13, 0.32], "#D8503A", "lisse", undefined, A, undefined, F); sp(L, [0, -0.03, 0], [0.18, 0.15, 0.18], "#FFE3A8", "lum", undefined, A, e.lampe > 0.02 ? 1.5 * e.lampe : 0.35);
  } else if (e.lampe !== undefined) { const a = ampoule(s); tube(L, pt(M, a), pt(M, [a[0], 3.3, a[2]]), 0.035, "#D8B04A", "metal"); sp(L, a, [0.3, 0.32, 0.3], "#FFD9A0", "lum", undefined, M, 1.1); B([a[0], a[1] + 0.18, a[2]], [0.2, 0.06, 0.2], "#D8B04A", "metal"); }
  if (s.tete === "baldaquin") baldaquin(L, M, s, T, g);
  // neige et givre
  const n = e.neige ?? 0;
  if (n > 0.05) {
    const h = 0.05 + 0.13 * n; B([0, 1.41 + h / 2, zt], [w - 0.16, h, 0.2], "#F4F8FF", "neige"); for (const sx of [-1, 1]) { sp(L, [sx * (w / 2 + 0.01), HT + 0.24, zt], [0.25, 0.1 + 0.14 * n, 0.25], "#F4F8FF", "neige", undefined, M); sp(L, [sx * (w / 2 + 0.01), HP + 0.22, -zt], [0.24, 0.08 + 0.12 * n, 0.24], "#F4F8FF", "neige", undefined, M); B([sx * (w / 2 + 0.02), 0.66 + h / 4, 0.1], [0.15, h * 0.6, l * 0.8], "#F4F8FF", "neige"); }
    for (let i = 0; i < 9; i++) sp(L, [(alea(i) - 0.5) * (w - 0.3), HC + 0.02, -l / 2 + 0.3 + 1.9 * alea(i * 3 + 1)], [0.4 + 0.3 * alea(i * 5), (0.08 + 0.12 * alea(i * 7)) * (0.4 + n), 0.4 + 0.2 * alea(i * 9)], "#F1F6FF", "neige", undefined, M);
  }
  const v = e.givre ?? 0;
  if (v > 0.05) { // givre : cristaux sur les boules, stalactites sous les longerons, bords de couette blanchis
    for (let i = 0; i < 26; i++) { const sx = i % 2 ? 1 : -1, z = -l / 2 + (l * (i + 0.5)) / 26, h = (0.08 + 0.2 * alea(i * 3)) * v; B([sx * (w / 2 + 0.03), 0.45 - h / 2, z], [0.045, h, 0.045], "#DDF0FF", "lisse"); }
    for (let i = 0; i < 30; i++) B([(alea(i * 5) - 0.5) * (w - 0.1), HC + 0.02, -l / 2 + 0.15 + 2.0 * alea(i * 11)], [0.09 * v, 0.035, 0.09 * v], "#E8F4FF", "neige", [0, alea(i) * 3, 0]);
    for (const sx of [-1, 1]) sp(L, [sx * (w / 2 + 0.01), HP + 0.19, -zt], [0.25, 0.14 * v, 0.25], "#EAF5FF", "neige", undefined, M);
    B([0, 0.955, -zt], [w - 0.2, 0.05, 0.13], "#EAF5FF", "neige");
  }
  if (o.taches) { for (const [x, z, a, t] of [[-0.62, 1.12, 0.3, 0.5], [-0.38, 1.0, 0.9, 0.24], [-0.9, 1.2, -0.4, 0.18]] as Array<[number, number, number, number]>) sp(L, [x, HM + 0.27, z], [t, 0.05, t * 0.7], "#C8341E", "lisse", [-0.1, a, 0], M); }
  return M;
}
function baldaquin(L: ListeO, M: M4, s: StyleLit, T: number, g: number): void {
  const { w, l } = s, F = false as const, h = 3.42; bx(L, [0, h, 0], [w + 0.3, 0.1, l + 0.3], s.bois, "bois", undefined, M, undefined, "ciel-de-lit"); bx(L, [0, h + 0.12, 0], [w + 0.1, 0.16, l + 0.1], s.c1, "tissu", undefined, M, undefined, F);
  sp(L, [0, h + 0.24, 0], [w + 0.2, 0.4, l + 0.2], "#F4F8FF", "neige", undefined, M);
  const f = (x: number, z: number, r: number, i: number) => { const v = 0.05 * Math.sin(T * 2.2 + i * 0.7 + g); bx(L, [x, h - 0.2 - (i % 2 ? 0.03 : 0), z], [0.27, 0.34, 0.05], i % 2 ? s.c1 : s.c2, "tissu", [r ? 0 : v, r, r ? v : 0], M, undefined, F); sp(L, [x, h - 0.4 - (i % 2 ? 0.03 : 0), z], [0.07, 0.07, 0.07], s.boule, "lisse", undefined, M); };
  const nx = Math.round(w / 0.27) + 1, nz = Math.round(l / 0.27) + 1; for (let i = 0; i < nx; i++) { const x = -w / 2 + (w * i) / (nx - 1); f(x, -l / 2 - 0.12, 0, i); } for (let i = 0; i < nz; i++) { const z = -l / 2 + (l * i) / (nz - 1); f(-w / 2 - 0.12, z, PI / 2, i); f(w / 2 + 0.12, z, PI / 2, i); }
  for (const sx of [-1, 1]) for (const z of [l / 2 - 0.12]) for (let i = 0; i < 5; i++) { const y = 3.0 - i * 0.48, se = 0.34 - 0.2 * Math.sin((PI * i) / 4.6), v = 0.04 * Math.sin(T * 1.9 + i + sx); bx(L, [sx * (w / 2 - 0.02) + v, y, z - se / 2], [0.12, 0.5, se], i % 2 ? s.c2 : "#F9D2DE", "tissu", [0, 0, v], M, undefined, F); }
  for (let i = 0; i < 6; i++) bx(L, [-w / 2 + 0.2 + (i * (w - 0.4)) / 5, 2.3, l / 2 + 0.02], [(w - 0.3) / 6 - 0.01, 1.9, 0.05], i % 2 ? s.c2 : "#F9D2DE", "tissu", undefined, M, undefined, F);
}
/** Lit lointain : quelques blocs, une petite lampe qui clignote, un dormeur fâché. */
export function litLoin(L: ListeO, p: V3, ry: number, T: number, i: number, c: [string, string], e = 1, /** 0 = bras croisés, 1 = bras levés (la paix est faite) */ joie = 0): V3 {
  const w = 2 * PI * (0.6 + 0.5 * alea(i * 3)), M = tr(null, [p[0], p[1] + 0.25 * Math.sin(T * w + i), p[2]], [0.05 * Math.sin(T * 1.4 + i), ry, 0.06 * Math.sin(T * 1.7 + i * 2)], e, "YXZ"), F = false as const;
  bx(L, [0, 0.72, 0], [1.7, 0.42, 3.1], "#F0E6D8", "sans", undefined, M, undefined, F); bx(L, [0, 1.0, -0.35], [1.75, 0.16, 2.3], c[0], "sans", undefined, M, undefined, F); bx(L, [0, 1.1, 1.58], [1.7, 1.0, 0.14], "#8A5A36", "sans", undefined, M, undefined, F); bx(L, [0, 0.8, -1.58], [1.7, 0.5, 0.14], "#8A5A36", "sans", undefined, M, undefined, F);
  for (const sx of [-1, 1]) { const a = 0.15 + 0.5 * Math.sin(T * w + i), b = 0.45 * Math.sin(T * w + i - 0.8), A = tr(M, [sx * 0.85, 0.98, -0.35], [0, 0, sx * a]); bx(L, [sx * 0.55, 0, 0], [1.14, 0.12, 1.95], c[1], "sans", undefined, A, undefined, F); const Q = tr(A, [sx * 1.1, 0, 0], [0, 0, sx * b]); bx(L, [sx * 0.5, 0, 0], [1.05, 0.1, 1.8], c[0], "sans", undefined, Q, undefined, F); for (const sz of [-1, 1]) bx(L, [sx * 0.75, 0.28, sz * 1.45], [0.16, 0.6, 0.16], "#8A5A36", "sans", [0.3 * Math.sin(T * 3 + i + sz), 0, 0], M, undefined, F); }
  bx(L, [0, 1.35, 0.5], [0.85, 0.75, 0.5], ["#5A8AD8", "#D86A7A", "#E8C060", "#7AB88A"][i % 4], "sans", undefined, M, undefined, F); bx(L, [0, 1.98, 0.5], [0.62, 0.6, 0.6], ["#E8B48C", "#C88A5E", "#8A5A3C", "#F2C8A4"][(i * 3) % 4], "sans", [0, 0.5 * Math.sin(T * 0.9 + i), 0], M, undefined, F); bx(L, [0, 2.3, 0.45], [0.7, 0.2, 0.7], ["#2A1C16", "#8A4A22", "#D8B060", "#5A5A62"][(i * 7) % 4], "sans", undefined, M, undefined, F);
  const hb = ["#5A8AD8", "#D86A7A", "#E8C060", "#7AB88A"][i % 4]; if (joie < 0.05) bx(L, [0, 1.42, 0.82], [0.95, 0.26, 0.24], hb, "sans", undefined, M, undefined, F); else for (const sx of [-1, 1]) { const A = tr(M, [sx * 0.52, 1.66, 0.5], [0, 0, sx * mel(0.5, 2.6 + 0.25 * Math.sin(T * 9 + i), joie)]); bx(L, [0, -0.42, 0], [0.26, 0.85, 0.28], hb, "sans", undefined, A, undefined, F); }
  const k = joie > 0.05 ? 1 : 0.55 + 0.45 * Math.sign(Math.sin(T * 3.2 + i * 2.1)) * 0.6; sp(L, [0.8, 1.95, 1.45], [0.34, 0.34, 0.34], "#FFDFA0", "lum", undefined, M, 1.2 + 1.6 * k);
  return pt(M, [0.8, 1.95, 1.45]);
}

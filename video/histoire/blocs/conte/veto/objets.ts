/** « Veto » — les objets : LE sablier (verre, laiton, sable au niveau exact, dix derniers grains), desserte et boîte de gants, valise de chien, réveil, coussin, magazines. PUR. */
import { PI, alea, borne, lisse, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { nuance, repere } from "../atelier/decors";
import { texEtiquette, texHeure, texLueur, texMagazine, texOnde, texPanneau } from "./toile";

const N = false as const;
const q20 = (x: number) => Math.round(x * 20) / 20;
/** Halo tourné vers la caméra (additif) : la lumière qui sort du sablier. */
export function halo(L: ListeO, p: V3, cam: V3, r: number, force: number): void {
  if (force < 0.03) return;
  const dx = cam[0] - p[0], dy = cam[1] - p[1], dz = cam[2] - p[2], h = Math.hypot(dx, dz);
  L.p.push({ m: tr(null, p, [-Math.atan2(dy, h), Math.atan2(dx, dz), 0], [r, r, 1], "YXZ"), tex: texLueur(), alpha: true, additif: true, opac: q20(force), brut: 0.9 });
}
/** Anneau de lumière qui s'ouvre (`u` 0..1), tourné vers la caméra ou dans l'axe `dir`. */
export function anneau(L: ListeO, p: V3, cam: V3, u: number, r: number, force: number, froide = false): void {
  if (u <= 0.01 || u >= 1 || force < 0.03) return;
  const dx = cam[0] - p[0], dy = cam[1] - p[1], dz = cam[2] - p[2], h = Math.hypot(dx, dz), R = r * (0.12 + 0.88 * (1 - (1 - u) ** 2));
  L.p.push({ m: tr(null, p, [-Math.atan2(dy, h), Math.atan2(dx, dz), 0], [R, R, 1], "YXZ"), tex: texOnde(froide), alpha: true, additif: true, opac: q20(force * (1 - u) ** 1.3), brut: 0.9 });
}

// ------------------------------------------------------------------ Le sablier
/** Rayons des étages d'une ampoule, du goulot vers le fond (part du rayon). */
const PROFIL = [0.2, 0.47, 0.7, 0.86, 0.95, 0.9];
const VOL = PROFIL.map((r) => r * r), PLEIN = 0.8 * VOL.reduce((a, b) => a + b, 0);
export type Sable = {
  h: number; r: number; /** part encore en haut 0..1 */ niv: number; /** rotation autour du milieu : 0 → PI = retourné */ ang?: number; /** lumière du sable 0..1 */ lueur?: number;
  monture?: string; sable?: string; T?: number; /** le filet coule */ coule?: boolean; /** chute des dix derniers grains (−1..1) */ grains?: number[]; /** petit : moins d'étages dessinés */ simple?: boolean; nom?: string | false;
};
/** Sablier posé (repère `M` : milieu de la base). Avant le demi-tour tout le sable est en bas ; après, il est en haut : le dessin est continu. */
export function sablier(L: ListeO, M0: M4, o: Sable): void {
  const { h, r } = o, a0 = o.ang ?? PI, demi = a0 < PI / 2, a = demi ? a0 : a0 - PI, niv = demi ? 0 : o.niv, lu = o.lueur ?? 0;
  const M = Math.abs(a) < 1e-4 ? M0 : tr(tr(tr(M0, [0, h / 2, 0]), [0, 0, 0], [0, 0, a]), [0, -h / 2, 0]);
  const mo = o.monture ?? "#C8923A", sa = o.sable ?? "#FFC24E", ep = 0.075 * h, hb = (h - 2 * ep) / 2, y0 = h / 2;
  for (const y of [ep / 2, h - ep / 2]) { cy(L, [0, y, 0], [2.3 * r, ep, 2.3 * r], mo, "metal", undefined, M, undefined, y < h / 2 ? o.nom ?? N : N); cy(L, [0, y < h / 2 ? ep * 1.15 : h - ep * 1.15, 0], [2.0 * r, ep * 0.5, 2.0 * r], nuance(mo, 0.8), "bois", undefined, M, undefined, N); }
  for (let i = 0; i < (o.simple ? 3 : 4); i++) { const b = (i * 2 * PI) / (o.simple ? 3 : 4) + 0.785; cy(L, [Math.cos(b) * r * 1.02, h / 2, Math.sin(b) * r * 1.02], [0.085 * r + 0.012, h - ep, 0.085 * r + 0.012], nuance(mo, 1.08), "metal", undefined, M, undefined, N); }
  const n = PROFIL.length, ht = hb / n, fam = "lum" as const, li = 0.82 + 0.75 * lu;
  // verre
  for (const s of [-1, 1]) for (let i = 0; i < n; i++) { if (o.simple && i % 2 === 0) continue; const e = o.simple ? 2 : 1; cy(L, [0, y0 + s * ht * (i + 0.5 - (o.simple ? 0.5 : 0)), 0], [2 * r * PROFIL[i], ht * e, 2 * r * PROFIL[i]], lu > 0.05 ? "#FFF0CC" : "#CFEAF0", "verre", undefined, M, undefined, N); }
  // sable du haut : du goulot vers le haut
  let q = o.grains ? 0 : niv * PLEIN, haut = 0;
  for (let i = 0; i < n && q > 0.004; i++) { const k = Math.min(1, q / VOL[i]); q -= k * VOL[i]; cy(L, [0, y0 + ht * (i + k / 2), 0], [1.8 * r * PROFIL[i], ht * k, 1.8 * r * PROFIL[i]], sa, fam, undefined, M, li, N); haut = ht * (i + k); }
  // sable du bas : du fond vers le goulot, avec son petit cône
  q = (1 - (o.grains ? 0.02 : niv)) * PLEIN; let bas = 0, rb = PROFIL[n - 1];
  for (let i = n - 1; i >= 0 && q > 0.004; i--) { const k = Math.min(1, q / VOL[i]); q -= k * VOL[i]; const y = y0 - ht * (i + 1); cy(L, [0, y + (ht * k) / 2, 0], [1.8 * r * PROFIL[i], ht * k, 1.8 * r * PROFIL[i]], sa, fam, undefined, M, li, N); bas = hb - ht * (i + 1) + ht * k; rb = PROFIL[i]; }
  const yb = y0 - hb + bas;
  if (bas > 0.01) for (const [k, w] of [[0, 0.62], [1, 0.32]]) cy(L, [0, yb + 0.03 * h * (k + 0.5), 0], [1.8 * r * rb * w, 0.03 * h, 1.8 * r * rb * w], sa, fam, undefined, M, li * 1.06, N);
  if (o.coule && niv > 0.002 && !o.grains) { // filet : un cylindre fin et des grains qui filent
    const l = y0 - yb; if (l > 0.04) { cy(L, [0, yb + l / 2, 0], [0.09 * r, l, 0.09 * r], sa, fam, undefined, M, li * 1.15, N); const T = o.T ?? 0; for (let i = 0; i < 5; i++) { const u = (i / 5 + T * 2.1) % 1; sp(L, [0.05 * r * Math.sin(i * 9), y0 - l * u * u, 0.05 * r * Math.cos(i * 7)], [0.12 * r, 0.12 * r, 0.12 * r], sa, fam, undefined, M, li * 1.25); } }
    if (haut > 0.02) cy(L, [0, y0 + haut - 0.012 * h, 0], [0.5 * r, 0.03 * h, 0.5 * r], nuance(sa, 0.86), fam, undefined, M, li * 0.85, N); // le creux
  }
  if (o.grains) { // dix gros grains : une petite pyramide sur le goulot, ils passent un par un
    const tombes = o.grains.reduce((s, g) => s + borne((g + 0.35) / 0.35), 0), e = 0.21 * r;
    const place = (i: number): V3 => { if (i < 0.5) return [0, y0 + ht * 0.5, 0]; if (i < 3.5) { const b = ((i - 1) * 2 * PI) / 3; return [Math.cos(b) * 0.24 * r, y0 + ht * 1.35, Math.sin(b) * 0.24 * r]; } const b = ((i - 4) * 2 * PI) / 6 + 0.4; return [Math.cos(b) * 0.5 * r, y0 + ht * 2.3, Math.sin(b) * 0.5 * r]; };
    o.grains.forEach((g, i) => {
      let p: V3;
      if (g >= 1) { const b = i * 2.4; p = [Math.cos(b) * 0.3 * r * Math.sqrt(i / 9), yb + 0.06 * h + 0.004 * i, Math.sin(b) * 0.3 * r * Math.sqrt(i / 9)]; }
      else if (g >= 0) p = [0, mel(y0 + ht * 0.4, yb + 0.07 * h, g * g), 0];
      else { const j = Math.max(0, i - tombes), k0 = Math.floor(j), A = place(k0), B = place(k0 + 1), k = lisse(j - k0); p = [mel(A[0], B[0], k), mel(A[1], B[1], k), mel(A[2], B[2], k)]; }
      sp(L, p, [e, e, e], "#FFD56A", fam, undefined, M, 1.35 + 0.3 * (g >= 0 && g < 1 ? 1 : 0));
    });
  }
}
/** Sablier étiqueté d'étagère. */
export function sablierNomme(L: ListeO, p: V3, ry: number, h: number, r: number, mot: string, o: Partial<Sable> = {}): void {
  const M = repere(p, ry); sablier(L, M, { h, r, niv: 0, ...o });
  pq(L, [0, -0.0 + 0.04 * h, r * 1.17], [Math.max(0.42, r * 1.7), Math.max(0.13, r * 0.5)], texEtiquette(mot), { M, rug: 0.5 });
}

// ------------------------------------------------------------------ Desserte et gants
export function desserte(L: ListeO, p: V3, h: number, ry = 0): void {
  const M = repere(p, ry);
  for (const y of [0.36, h - 0.04]) { bx(L, [0, y, 0], [0.92, 0.07, 0.66], "#D8E0DC", "metal", undefined, M, undefined, "desserte"); bx(L, [0, y + 0.07, 0.33], [0.92, 0.09, 0.03], "#B8C4C0", "metal", undefined, M, undefined, N); }
  for (const x of [-1, 1]) for (const z of [-1, 1]) { bx(L, [x * 0.43, h / 2 + 0.03, z * 0.3], [0.06, h - 0.1, 0.06], "#B8C4C0", "metal", undefined, M, undefined, N); sp(L, [x * 0.43, 0.07, z * 0.3], [0.14, 0.14, 0.14], "#3A3E44", "mat", undefined, M); }
  for (const [x, c, k] of [[-0.28, "#E8604A", 0.3], [-0.05, "#3A8AA8", 0.24], [0.2, "#F0B43C", 0.34]] as const) { cy(L, [x, 0.4 + k / 2, 0], [0.18, k, 0.18], c, "lisse", undefined, M, undefined, N); cy(L, [x, 0.42 + k, 0], [0.1, 0.07, 0.1], "#F6F2E8", "lisse", undefined, M, undefined, N); }
}
export const BOITE_G: V3 = [0.62, 0.34, 0.36];
export function boiteGants(L: ListeO, M: M4): void {
  const [l, h, p] = BOITE_G;
  bx(L, [0, h / 2, 0], BOITE_G, "#F4F8F4", "papier", undefined, M, undefined, N); bx(L, [0, h * 0.86, 0], [l + 0.01, h * 0.26, p + 0.01], "#2E8A6A", "papier", undefined, M, undefined, N); bx(L, [0, h + 0.004, 0], [l * 0.6, 0.012, p * 0.4], "#1A3A32", "papier", undefined, M, undefined, N);
  pq(L, [0, h * 0.4, p / 2 + 0.008], [l * 0.84, h * 0.5], texPanneau({ lignes: ["GANTS"], fond: "#F4F8F4", encre: "#1E5A48", bord: "#F4F8F4", ratio: 0.42, neuf: true }), { M });
}
/** Un gant bleu, mou : paume, quatre doigts, pouce. `f` = froissé 0..1. */
export function gant(L: ListeO, M: M4, f = 0.4, c = "#5EB4E8"): void {
  bx(L, [0, 0, 0], [0.22, 0.24, 0.06], c, "lisse", undefined, M, undefined, N); bx(L, [0, -0.15, 0], [0.2, 0.09, 0.075], nuance(c, 0.86), "lisse", undefined, M, undefined, N);
  for (let i = 0; i < 4; i++) bx(L, [-0.081 + i * 0.054, 0.19 - 0.02 * Math.abs(i - 1.5), 0.02 * f * (i % 2 ? 1 : -1)], [0.05, 0.17, 0.05], c, "lisse", [f * (0.5 - 0.3 * i), 0, 0.1 * (i - 1.5)], M, undefined, N);
  bx(L, [0.14, 0.03, 0.01], [0.055, 0.15, 0.05], c, "lisse", [0, 0, -0.7], M, undefined, N);
}
/** Vol d'un gant : gerbe hors de la boîte, puis il plane et se pose à plat. Position, rotation. */
export function volGant(i: number, u: number, p: V3): { p: V3; r: V3 } {
  const a = alea(i * 3) * 2 * PI, v = 0.5 + 1.0 * alea(i * 5), vy = 2.6 + 1.9 * alea(i * 7), G = 7.5, tc = (vy + Math.sqrt(vy * vy + 2 * G * (p[1] - 0.05))) / G, t = Math.min(Math.max(0, u), tc * 1.12), k = borne(t / (tc * 1.12));
  const y = Math.max(0.04 + 0.012 * (i % 4), p[1] + vy * t - (G / 2) * t * t), pose = lisse(borne((k - 0.85) / 0.15));
  return { p: [p[0] + (0.9 + v * Math.cos(a)) * t * 0.72, y, p[2] + 0.5 * t + v * Math.sin(a) * t * 0.66], r: [mel(t * (3 + 3 * alea(i)) + a, -PI / 2, pose), mel(0, 0, pose), mel(t * 2.4 * (i % 2 ? 1 : -1), a, pose)] };
}

// ------------------------------------------------------------------ La valise de chien
export const VAL: V3 = [0.86, 0.56, 0.32];
/** Valise de cuir minuscule, laisse roulée dessus ; `ouverte` 0..1 : couvercle levé, jouets dedans. */
export function valise(L: ListeO, M: M4, ouverte = 0): void {
  const [l, h, p] = VAL, c = "#B4652E", d = nuance(c, 0.72);
  if (ouverte < 0.02) {
    bx(L, [0, h / 2 + 0.03, 0], [l, h, p], c, "cuir", undefined, M, undefined, "valise"); bx(L, [0, h / 2 + 0.03, 0], [l + 0.012, 0.03, p + 0.012], d, "cuir", undefined, M, undefined, N);
    for (const x of [-0.27, 0.27]) { bx(L, [x, h / 2 + 0.03, 0], [0.075, h + 0.014, p + 0.014], d, "cuir", undefined, M, undefined, N); bx(L, [x, h * 0.62, p / 2 + 0.012], [0.11, 0.1, 0.02], "#E8BE58", "metal", undefined, M, undefined, N); }
    for (const x of [-1, 1]) for (const y of [0.06, h]) bx(L, [x * (l / 2 - 0.035), y, 0], [0.1, 0.1, p + 0.02], nuance(c, 1.2), "cuir", undefined, M, undefined, N);
    for (const x of [-0.12, 0.12]) bx(L, [x, h + 0.075, 0], [0.04, 0.1, 0.05], d, "cuir", undefined, M, undefined, N); bx(L, [0, h + 0.13, 0], [0.28, 0.045, 0.06], d, "cuir", undefined, M, undefined, N);
    // autocollants : une patte, un os
    cy(L, [-0.02, 0.33, p / 2 + 0.006], [0.2, 0.012, 0.2], "#F7E7BE", "papier", [PI / 2, 0, 0], M, undefined, N); sp(L, [-0.02, 0.305, p / 2 + 0.016], [0.08, 0.065, 0.02], "#8A4A22", "mat", undefined, M); for (const x of [-0.05, -0.018, 0.014]) sp(L, [x - 0.002, 0.365, p / 2 + 0.016], [0.034, 0.045, 0.02], "#8A4A22", "mat", undefined, M);
    laisse(L, tr(M, [0.0, h + 0.17, 0.0]));
    return;
  }
  // ouverte : caisse, couvercle derrière, jouets
  for (const [q, s] of [[[0, 0.06, 0], [l, 0.06, p + 0.1]], [[0, 0.24, (p + 0.1) / 2], [l, 0.4, 0.05]], [[0, 0.24, -(p + 0.1) / 2], [l, 0.4, 0.05]], [[l / 2, 0.24, 0], [0.05, 0.4, p + 0.1]], [[-l / 2, 0.24, 0], [0.05, 0.4, p + 0.1]]] as Array<[V3, V3]>) bx(L, q, s, c, "cuir", undefined, M, undefined, q[1] < 0.1 ? "valise" : N);
  const C = tr(M, [0, 0.44, -(p + 0.1) / 2], [-0.35 * ouverte, 0, 0]); bx(L, [0, 0.24, -0.03], [l, 0.48, 0.08], c, "cuir", undefined, C, undefined, N); bx(L, [0, 0.24, 0.015], [l - 0.1, 0.4, 0.03], "#F0D9A8", "tissu", undefined, C, undefined, N);
  sp(L, [-0.24, 0.47, 0.02], [0.3, 0.3, 0.3], "#E8483A", "lisse", undefined, M); bx(L, [-0.24, 0.47, 0.02], [0.305, 0.05, 0.305], "#FFF3DC", "lisse", undefined, M, undefined, N);
  const O = tr(M, [0.12, 0.52, 0.04], [0.2, 0.3, 0.75]); bx(L, [0, 0, 0], [0.1, 0.36, 0.09], "#FFF3DC", "mat", undefined, O, undefined, N); for (const y of [-0.19, 0.19]) for (const x of [-0.055, 0.055]) sp(L, [x, y, 0], [0.13, 0.13, 0.12], "#FFF3DC", "mat", undefined, O);
  const K = tr(M, [0.3, 0.48, -0.02], [0, -0.4, 0]); sp(L, [0, 0, 0], [0.24, 0.22, 0.24], "#FFD24A", "tissu", undefined, K); sp(L, [0, 0.16, 0.04], [0.19, 0.18, 0.18], "#FFD24A", "tissu", undefined, K); bx(L, [0, 0.14, 0.15], [0.09, 0.04, 0.09], "#F08A2E", "tissu", undefined, K, undefined, N); for (const x of [-0.05, 0.05]) sp(L, [x, 0.19, 0.12], [0.03, 0.03, 0.02], "#1A1210", "lisse", undefined, K); // canard en peluche
}
/** Laisse rouge roulée en spirale, mousqueton au bout. */
export function laisse(L: ListeO, M: M4): void {
  const P: V3[] = []; for (let i = 0; i <= 40; i++) { const a = i * 0.42, r = 0.07 + 0.0034 * i; P.push([Math.cos(a) * r, 0.03 + 0.0007 * i, Math.sin(a) * r * 0.72]); }
  P.push([0.24, 0.04, 0.12], [0.32, -0.02, 0.17], [0.34, -0.16, 0.185]);
  for (let i = 0; i < P.length - 1; i++) tube(L, pt(M, P[i]), pt(M, P[i + 1]), 0.045, "#D8382E", "tissu");
  bx(L, [0.34, -0.21, 0.19], [0.05, 0.1, 0.035], "#E8BE58", "metal", undefined, M, undefined, N);
}

// ------------------------------------------------------------------ Réveil, coussin, magazines
export function reveil(L: ListeO, M: M4, heure: string, sonne = 0): void {
  bx(L, [0, 0.29, 0], [0.94, 0.5, 0.3], "#E8604A", "lisse", undefined, M, undefined, "reveil"); bx(L, [0, 0.29, 0.135], [0.84, 0.41, 0.06], "#FFF0D6", "lisse", undefined, M, undefined, N); pq(L, [0, 0.29, 0.171], [0.76, 0.338], texHeure(heure), { M, rug: 0.35 });
  for (const x of [-1, 1]) { sp(L, [x * 0.26, 0.62 + 0.02 * sonne * Math.sin(x * 40 + sonne * 60), 0], [0.3, 0.2, 0.3], "#E8BE58", "metal", undefined, M); bx(L, [x * 0.36, 0.03, 0], [0.09, 0.09, 0.2], "#8A3A2A", "bois", undefined, M, undefined, N); }
  bx(L, [0, 0.67, 0], [0.05, 0.16, 0.05], "#C8923A", "metal", undefined, M, undefined, N);
}
/** Gros coussin moelleux (`tasse` 0..1 : quelqu'un dessus). */
export function coussin(L: ListeO, p: V3, s: [number, number], ry = 0, c = "#3E7CB8", tasse = 0): void {
  const M = repere(p, ry), h = 0.26 - 0.07 * tasse;
  bx(L, [0, h / 2, 0], [s[0], h, s[1]], c, "laine", undefined, M, undefined, "~coussin"); bx(L, [0, h / 2, 0], [s[0] - 0.14, h + 0.05, s[1] - 0.14], nuance(c, 1.1), "laine", undefined, M, undefined, "~coussin");
  for (const x of [-1, 1]) for (const z of [-1, 1]) sp(L, [x * (s[0] / 2 - 0.02), h * 0.55, z * (s[1] / 2 - 0.02)], [0.15, 0.15, 0.15], "#FFD978", "laine", undefined, M);
}
export function magazines(L: ListeO, p: V3, ry = 0): void { for (let i = 0; i < 3; i++) { const M = tr(null, [p[0] + 0.1 * i, p[1] + 0.02 + 0.026 * i, p[2] - 0.05 * i], [0, ry + 0.35 * (i - 1), 0]); bx(L, [0, 0, 0], [0.42, 0.022, 0.56], "#F4EEE0", "papier", undefined, M, undefined, N); pq(L, [0, 0.013, 0], [0.42, 0.56], texMagazine(2 - i), { M, r: [-PI / 2, 0, 0] }); } }

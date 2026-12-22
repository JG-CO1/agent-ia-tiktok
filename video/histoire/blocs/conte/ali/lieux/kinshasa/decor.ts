/** Lieu « kinshasa » — décors : stade à ciel ouvert (Kinshasa, nuit chaude), salle étouffante (Manille), grande salle américaine (Spinks), estrade des ceintures. PUR. */
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { banc, chaise, nuance, poussiere } from "../../../atelier/decors";
import { memoLieu } from "../../../atelier/Scene";
import { texHalo } from "../../../atelier/toile";
import { PI, alea, borne, tr, type M4, type V3 } from "../../../fleurs/poses";
import { ring, tabouret } from "../../commun";
import { ceinture } from "./gants";
import { SOL } from "./boxe";
import { texBanderole, texFaisceau, texFumee, texPlaque, texTableau, texTribune, type Public } from "./toile";

export type Vue = { pos: V3; look: V3; fov: number };
export const TOIT = 10.6;
const q5 = (x: number) => Math.round(x * 20) / 20;

// ------------------------------------------------------------------ Tribunes lointaines (plaques animées)
export type Tribune = { n: number; r0: number; etages: number; prof: number; monte: number; y0: number; gens: Public; ouverture?: number; ex?: number };
export const TRIB: Record<"kin" | "man" | "usa", Tribune> = {
  kin: { n: 18, r0: 17.5, etages: 3, prof: 5.4, monte: 5.6, y0: 1.6, gens: "kin", ex: 1.18 },
  man: { n: 14, r0: 15, etages: 2, prof: 5, monte: 4.6, y0: 1.4, gens: "man", ex: 1.15 },
  usa: { n: 18, r0: 18, etages: 4, prof: 5.4, monte: 5.8, y0: 1.4, gens: "usa", ex: 1.2 },
};
const place = (t: Tribune, i: number, r: number, y: number): { M: M4; l: number } => {
  const a = ((i + 0.5) / t.n) * 2 * PI, ex = t.ex ?? 1, x = Math.sin(a) * r * ex, z = Math.cos(a) * r, ry = Math.atan2(-x / ex / ex, -z);
  return { M: tr(null, [x, y, z], [0, ry, 0]), l: 2 * Math.tan(PI / t.n) * r * (1 + (ex - 1) * Math.abs(Math.cos(a)) * 1.05) };
};
/** Murs et dalles des gradins (fixes). */
export function structure(L: ListeO, t: Tribune, c: string): void {
  for (let e = 0; e < t.etages; e++) for (let i = 0; i < t.n; i++) {
    const r = t.r0 + e * (t.prof + 1.2), y = t.y0 + e * (t.monte + 0.7);
    const { M, l } = place(t, i, r, y - 0.7);
    bx(L, [0, -0.1, -0.1], [l + 0.5, 1.6, 0.3], nuance(c, 0.9 - 0.12 * e), "sans", undefined, M, undefined, false);
    bx(L, [0, 0.72, -0.1], [l + 0.5, 0.1, 0.42], nuance(c, 1.5), "sans", undefined, M, undefined, false);
  }
}
/** Le public des tribunes : `en` 0 = assis, 1 = debout, bras levés ; `lum` = lumière sur eux. */
export function tribunes(L: ListeO, T: number, t: Tribune, en: number, lum: number): void {
  const pen = Math.atan2(t.prof, t.monte), h = Math.hypot(t.prof, t.monte);
  for (let e = 0; e < t.etages; e++) for (let i = 0; i < t.n; i++) {
    const r = t.r0 + e * (t.prof + 1.2) + t.prof / 2, y = t.y0 + e * (t.monte + 0.7) + t.monte / 2, g = (i * 5 + e * 3) % 3;
    const { M, l } = place(t, i, r, y), v = en > 0.12 + 0.6 * alea(i * 3 + e * 11), k = Math.floor(T * 3.4 + alea(i + e * 7) * 5) % 2;
    pq(L, [0, 0.12 * en * Math.sin(T * 7 + i * 1.9 + e), 0], [l + 1.4 + (t.prof * 0.35), h], texTribune(t.gens, [13, 16, 20, 24][e] ?? 24, 8, v ? ((1 + k) as 1 | 2) : 0, g), { M, r: [-pen, 0, 0], brut: q5(lum * (1 - 0.2 * e) * (0.85 + 0.3 * alea(i * 7 + e))) });
  }
}
/** Public proche, en blocs : saute, lève les bras, s'évente ; jamais devant l'objectif. */
export type Rang = { c: V3; ry: number; rangs: number; parRang: number; trou?: [number, number]; g: number };
const PEAUX = { kin: ["#7E5236", "#6A4430", "#5E3C2A", "#8A5C3C", "#4E3222", "#A06A44"], man: ["#C89064", "#B87E54", "#D8A070", "#A06A44", "#E0B088"], usa: ["#F0C8A4", "#D8A070", "#A06A44", "#7A5038", "#5E3C2A", "#E8B48C"] };
const HAB = { kin: ["#E8A83A", "#D8583A", "#F0E4C8", "#3E8E6A", "#C83A4A", "#4A7AB8", "#8A4A8A", "#E87A3A", "#2E6A5A"], man: ["#F2EAD6", "#EADFC0", "#D8C8A0", "#C8B088", "#B8D0C0", "#E8D090", "#D09A6A"], usa: ["#3A4A6A", "#7A3A44", "#4A4A54", "#7A6A5A", "#2E5A6A", "#A89878", "#C8C0B0"] };
export function proches(L: ListeO, T: number, gens: Public, R: Rang[], en: number, cam: Vue, o: { eventail?: boolean; lum?: number; vide?: (x: number, z: number) => boolean } = {}): void {
  const f: V3 = [cam.look[0] - cam.pos[0], cam.look[1] - cam.pos[1], cam.look[2] - cam.pos[2]], lf = Math.hypot(...f) || 1;
  for (const o1 of R) {
    const M = tr(null, o1.c, [0, o1.ry, 0]), P = PEAUX[gens], H = HAB[gens], cs = Math.cos(o1.ry), sn = Math.sin(o1.ry);
    for (let i = 0; i < o1.rangs; i++) for (let j = 0; j < o1.parRang; j++) {
      const q = o1.g + i * 97 + j * 13, a = alea(q), b = alea(q * 3), x = (j - (o1.parRang - 1) / 2) * 1.02 + (b - 0.5) * 0.22, z = -i * 1.05;
      if (a < 0.05 || (o1.trou && x > o1.trou[0] && x < o1.trou[1])) continue;
      const s = Math.max(0, Math.sin(T * (5 + 3 * b) + q)), y = i * 0.34 + en * en * 0.3 * s, wx = o1.c[0] + cs * x + sn * z, wz = o1.c[2] - sn * x + cs * z, wy = o1.c[1] + y + 1;
      if (o.vide?.(wx, wz)) continue;
      const v: V3 = [wx - cam.pos[0], wy - cam.pos[1], wz - cam.pos[2]], d = Math.hypot(...v), av = (v[0] * f[0] + v[1] * f[1] + v[2] * f[2]) / lf;
      if (d < 2.6 || av < -1.5) continue; // jamais dans l'objectif, rien derrière la caméra
      const nu = (0.95 - 0.07 * i) * (o.lum ?? 1), N = tr(M, [x, y, z], [0.03 * Math.sin(T * 1.3 + q), (alea(q * 7) - 0.5) * 0.4, 0.04 * Math.sin(T * 1.7 + q)], 0.92 + 0.14 * a);
      const ha = nuance(H[Math.floor(alea(q * 5) * H.length)], nu), pe = nuance(P[Math.floor(alea(q * 11) * P.length)], nu), leve = alea(q * 19) < en * 0.95 - 0.12;
      bx(L, [0, 0.62, 0], [0.7, 0.86, 0.42], ha, "sans", undefined, N, undefined, false);
      bx(L, [0, 1.36, 0.02], [0.54, 0.54, 0.52], pe, "sans", undefined, N, undefined, false);
      bx(L, [0, 1.66, -0.03], [0.58, 0.18, 0.58], alea(q * 17) > 0.88 && gens === "kin" ? nuance("#D8A03A", nu) : "#120D0B", "sans", undefined, N, undefined, false);
      if (d < 16) { for (const m of [-1, 1]) bx(L, [m * 0.12, 1.4, 0.285], [0.07, 0.09, 0.02], "#0C0808", "sans", undefined, N, undefined, false); if (en > 0.5 && b > 0.4) bx(L, [0, 1.22, 0.285], [0.18, 0.1, 0.02], "#3A1214", "sans", undefined, N, undefined, false); }
      for (const m of [-1, 1]) bx(L, [m * 0.45, leve ? 1.46 + 0.12 * s : 0.62, leve ? 0.04 : 0.12], [0.19, 0.72, 0.2], leve ? pe : ha, "sans", [leve ? 0.15 * Math.sin(T * 6 + q) : -0.4, 0, -m * (leve ? 0.2 : 0.04)], N, undefined, false);
      if (o.eventail && !leve && b > 0.45) { const E = tr(N, [0.24, 1.02, 0.44], [-0.35, 0.65 * Math.sin(T * 7 + q), 0]); bx(L, [0, 0.12, 0], [0.42, 0.34, 0.025], nuance(b > 0.7 ? "#E8C060" : "#D86A4A", nu), "sans", undefined, E, undefined, false); }
    }
  }
}
const anneau = (d: number, rangs: number, par: number, g: number, trou?: [number, number]): Rang[] => [
  { c: [0, 0, -d], ry: 0, rangs, parRang: par, g }, { c: [0, 0, d], ry: PI, rangs, parRang: par, g: g + 5000, trou },
  { c: [-d - 1, 0, 0], ry: PI / 2, rangs, parRang: par - 8, g: g + 9000 }, { c: [d + 1, 0, 0], ry: -PI / 2, rangs, parRang: par - 8, g: g + 13000 },
];
export const RANGS = { kin: anneau(8.2, 6, 23, 1, [-4.9, -1.5]), man: anneau(7.6, 6, 21, 700), usa: anneau(8.2, 6, 23, 1500) };

// ------------------------------------------------------------------ Lumières visibles
/** Projecteur suspendu avec faisceau et moucherons ; `on` 0..1. */
export function projo(L: ListeO, p: V3, on: number, cam: Vue, o: { c?: string; l?: number; h?: number; force?: number; e?: number } = {}): void {
  const e = o.e ?? 1, c = o.c ?? "#FFF0CE";
  cy(L, [p[0], p[1], p[2]], [0.78 * e, 0.46 * e, 0.78 * e], "#22242C", "sans", undefined, null, undefined, false);
  cy(L, [p[0], p[1] + 0.32 * e, p[2]], [0.36 * e, 0.3 * e, 0.36 * e], "#1A1C22", "sans", undefined, null, undefined, false);
  cy(L, [p[0], p[1] - 0.24 * e, p[2]], [0.66 * e, 0.03, 0.66 * e], on > 0.03 ? c : "#4A4640", on > 0.03 ? "lum" : "lisse", undefined, null, 0.4 + 2.2 * on, false);
  if (on < 0.05) return;
  const h = o.h ?? 6, l = o.l ?? 2.6, f = q5((o.force ?? 0.3) * on);
  const v = Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]);
  if (f > 0) L.p.push({ m: tr(null, [p[0], p[1] - 0.25 - h / 2, p[2]], [0, v, 0], [l, h, 1]), tex: texFaisceau(), additif: true, alpha: true, opac: f, brut: 0.7 });
  L.p.push({ m: tr(null, [p[0], p[1] - 0.3, p[2]], [0, v, 0], [1.9 * e, 1.9 * e, 1]), tex: texHalo(), additif: true, alpha: true, opac: q5(0.55 * on), brut: 0.9 });
}
export const LAMPES: V3[] = [[-2.7, 9.1, -2.1], [0, 9.1, -2.1], [2.7, 9.1, -2.1], [-2.7, 9.1, 2.1], [0, 9.1, 2.1], [2.7, 9.1, 2.1]];
/** Moucherons et papillons de nuit qui tournent dans la lumière. */
export function moucherons(L: ListeO, T: number, c: V3, n: number, r = 1.3, g = 0, cam?: Vue): void {
  for (let i = 0; i < n; i++) {
    const a = alea(g + i * 3), b = alea(g + i * 7), w = 1.6 + 3 * a, x = r * (0.3 + b) * Math.sin(T * w + i * 2.4), z = r * (0.3 + a) * Math.cos(T * w * 0.8 + i), y = 0.7 * Math.sin(T * (1.1 + b) + i * 1.7) - 0.7 * b, e = 0.035 + 0.035 * alea(i * 11), q = 0.6 + 0.4 * Math.sin(T * 44 + i);
    if (cam && Math.hypot(c[0] + x - cam.pos[0], c[1] + y - cam.pos[1], c[2] + z - cam.pos[2]) < 2) continue;
    bx(L, [c[0] + x, c[1] + y, c[2] + z], [e * 2.2 * q, e * 0.4, e], "#FFF0C8", "lum", [0, a * 6 + T, 0.4], null, 1.1, false);
  }
}
/** Nappes de fumée qui dérivent, tournées vers la caméra. */
export function fumee(L: ListeO, T: number, c: V3, s: V3, n: number, cam: Vue, op = 0.3, brut = 0.6): void {
  for (let i = 0; i < n; i++) {
    const p: V3 = [c[0] + (alea(i * 3) - 0.5) * s[0] + Math.sin(T * 0.13 + i * 2) * 1.6, c[1] + (alea(i * 5) - 0.5) * s[1] + Math.sin(T * 0.1 + i) * 0.4, c[2] + (alea(i * 7) - 0.5) * s[2]], d = Math.hypot(p[0] - cam.pos[0], p[2] - cam.pos[2]);
    if (d < 4) continue;
    const e = 5 + 4 * alea(i * 11);
    L.p.push({ m: tr(null, p, [0, Math.atan2(cam.pos[0] - p[0], cam.pos[2] - p[2]), 0.1 * Math.sin(i)], [e, e * 0.42, 1]), tex: texFumee(i % 3), alpha: true, opac: q5(op * Math.min(1, (d - 4) / 3)), brut });
  }
}

// ------------------------------------------------------------------ Objets
/** Photographe accroupi au bord du ring, table de presse : figurants fixes en blocs simples. */
function presse(L: ListeO, p: V3, ry: number, g: number): void {
  const M = tr(null, p, [0, ry, 0]), a = alea(g);
  bx(L, [0, 0.72, 0.5], [2.3, 0.08, 0.7], "#5A4634", "bois", undefined, M, undefined, false); bx(L, [0, 0.35, 0.72], [2.2, 0.7, 0.05], "#3A2E40", "tissu", undefined, M, undefined, false);
  for (const x of [-0.55, 0.55]) {
    const c = ["#E8E0CC", "#C8B898", "#8AA0B0", "#D8A070"][Math.floor(alea(g + x * 10) * 4)], pe = ["#E0B088", "#7A5038", "#C89064"][Math.floor(alea(g * 3 + x * 7) * 3)];
    bx(L, [x, 0.78, -0.1], [0.7, 0.86, 0.42], c, "sans", undefined, M, undefined, false); bx(L, [x, 1.5, -0.06], [0.54, 0.54, 0.52], pe, "sans", [0, (alea(g + x) - 0.5) * 0.6, 0], M, undefined, false); bx(L, [x, 1.79, -0.1], [0.58, 0.17, 0.58], "#1A1410", "sans", undefined, M, undefined, false);
    for (const m of [-1, 1]) bx(L, [x + m * 0.36, 0.78, 0.2], [0.18, 0.18, 0.62], c, "sans", [0.1, -m * 0.3, 0], M, undefined, false);
    if ((x > 0) === (a > 0.5)) { bx(L, [x, 0.84, 0.5], [0.46, 0.16, 0.34], "#3E5A5A", "tole", undefined, M, undefined, false); bx(L, [x, 0.98, 0.42], [0.36, 0.16, 0.02], "#F4F0E4", "papier", [-0.2, 0, 0], M, undefined, false); }
    else { bx(L, [x, 1.42, 0.34], [0.3, 0.2, 0.18], "#1A1A1E", "cuir", undefined, M, undefined, false); cy(L, [x, 1.42, 0.5], [0.16, 0.2, 0.16], "#2A2A30", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [x + 0.24, 1.56, 0.36], [0.24, 0.05, 0.24], "#D8DCE2", "metal", [PI / 2, 0, 0], M, undefined, false); }
  }
}
function palmier(L: ListeO, p: V3, h: number, g: number): void {
  let q: V3 = p;
  for (let i = 0; i < 6; i++) { const n: V3 = [p[0] + 0.05 * i * i * (alea(g) - 0.5) * 2, p[1] + (h * (i + 1)) / 6, p[2]]; tube(L, q, n, 0.7 - 0.06 * i, "#2A2420"); q = n; }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + g; for (let k = 0; k < 4; k++) bx(L, [q[0] + Math.sin(a) * (0.8 + k * 1.1), q[1] + 0.5 - 0.22 * k * k, q[2] + Math.cos(a) * (0.8 + k * 1.1)], [0.5 - 0.07 * k, 0.1, 1.3], "#16241E", "sans", [0.25 + 0.3 * k, a, 0], null, undefined, false); }
}
export const CORDES = { kin: ["#C8262E", "#F0EAE0", "#2B4AA0"], man: ["#B83A2A", "#EFE2C4", "#B83A2A"], usa: ["#E8E4DC", "#C0242C", "#2B4AA0"] };

// ------------------------------------------------------------------ Kinshasa
export const POT: V3[] = [[-7, 0, -6.4], [7, 0, -6.4], [-7, 0, 6.4], [7, 0, 6.4]];
function kinshasa(L: ListeO): void {
  bx(L, [0, -0.2, 0], [130, 0.3, 130], "#2E3626", "herbe", undefined, null, undefined, "pelouse");
  bx(L, [0, -0.04, 0], [40, 0.08, 34], "#4A4238", "bois", undefined, null, undefined, "plancher");
  ring(L, [0, 0, 0], { tapis: "#B4AF9E", tapis2: "#2B4AA0", jupe: "#1E3A5A", coins: ["#B8242C", "#E8E2D4", "#23418E", "#E8E2D4"] });
  // franges de la jupe, logos absents : simple bande dorée
  for (const [x, z, l, p] of [[0, 4.42, 8.9, 0.05], [0, -4.42, 8.9, 0.05], [4.42, 0, 0.05, 8.9], [-4.42, 0, 0.05, 8.9]]) bx(L, [x, SOL - 0.3, z], [l, 0.12, p], "#D8A83A", "tissu", undefined, null, undefined, false);
  // toit de tôle sur quatre poteaux peints, charpente et câbles
  for (const p of POT) { cy(L, [p[0], TOIT / 2, p[2]], [0.34, TOIT, 0.34], "#A8ACA8", "lisse", undefined, null, undefined, "poteau du toit"); bx(L, [p[0], 0.5, p[2]], [0.9, 1, 0.9], "#6A6254", "beton", undefined, null, undefined, "socle"); }
  for (let i = 0; i < 15; i++) for (const s of [-1, 1]) bx(L, [-7.9 + i * 1.13, TOIT + 0.75 - 0.0, s * 3.75], [1.12, 0.07, 7.9], i % 2 ? "#8A9290" : "#9AA2A0", "sans", [s * 0.17, 0, 0], null, undefined, false);
  for (const z of [-6.4, 0, 6.4]) { bx(L, [0, TOIT + (z ? 0 : 1.2), z], [15.4, 0.22, 0.2], "#5A5E60", "sans", undefined, null, undefined, false); if (z) for (let i = 0; i < 8; i++) tube(L, [-7 + i * 1.75, TOIT, z], [-6.1 + i * 1.75, TOIT + 0.6, z], 0.07, "#5A5E60", "sans"); }
  for (const x of [-7, -3.5, 0, 3.5, 7]) { bx(L, [x, TOIT, 0], [0.18, 0.2, 12.8], "#5A5E60", "sans", undefined, null, undefined, false); }
  for (const z of [-2.1, 2.1]) { bx(L, [0, 9.55, z], [7.4, 0.12, 0.12], "#2A2C34", "sans", undefined, null, undefined, false); for (const x of [-3.4, 3.4]) tube(L, [x, 9.55, z], [x, TOIT, z], 0.05, "#1A1C22", "sans"); cable(L, [-7, TOIT, z], [-3, 9.6, z], 0.7, 0.05, "#15151A"); }
  // haut-parleurs et câbles qui pendent
  for (const s of [-1, 1]) { bx(L, [s * 5.4, 9.3, 0], [0.9, 1.5, 0.8], "#1C1C22", "sans", [0.25, 0, s * 0.2], null, undefined, false); cy(L, [s * 5.0, 9.05, 0.32], [0.6, 0.06, 0.6], "#3A3C44", "metal", [1.3, 0, 0], null, undefined, false); }
  structure(L, TRIB.kin, "#4A4038");
  // presse au bord du ring
  for (const [x, z, r] of [[-2.7, -6.1, 0], [0.4, -6.1, 0], [3.3, -6.1, 0], [-0.2, 6.1, PI], [-6.3, -2.3, PI / 2], [-6.3, 2.6, PI / 2], [6.3, -2.2, -PI / 2], [6.3, 1.4, -PI / 2]]) presse(L, [x, 0, z], r, x * 7 + z);
  // quatre mâts d'éclairage du stade
  for (const [x, z] of [[-34, -27], [34, -27], [-34, 27], [34, 27]]) {
    for (const s of [-0.7, 0.7]) tube(L, [x + s, 0, z], [x + s * 0.5, 26, z], 0.34, "#3A3E44");
    for (let i = 0; i < 9; i++) tube(L, [x - 0.65, 2 + i * 2.7, z], [x + 0.6, 3.6 + i * 2.7, z], 0.12, "#3A3E44");
    const M = tr(null, [x, 27.5, z], [0, Math.atan2(-x, -z), 0]);
    bx(L, [0, 0, -0.2], [7, 4, 0.3], "#24262C", "sans", undefined, M, undefined, false);
    for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) cy(L, [-2.8 + i * 1.12, -1.25 + k * 1.25, 0.1], [0.86, 0.12, 0.86], "#FFF4DC", "lum", [PI / 2, 0, 0], M, 2.4, false);
  }
  for (let i = 0; i < 16; i++) { const a = i * 0.41 + 0.2, r = 46 + 12 * alea(i); palmier(L, [Math.sin(a) * r * 1.15, 0, Math.cos(a) * r], 17 + 9 * alea(i * 3), i); }
  // banderole du fond
  const B = tr(null, [0, 6.3, -22.3], [0, 0, 0]);
  void B;
  tabouret(L, [2.95, SOL, -2.95], 0.6);
  bx(L, [3.3, 0.3, -5.3], [0.5, 0.6, 0.5], "#C8CCD0", "tole", undefined, null, undefined, "seau");
}
/** Banderole « KINSHASA » tendue au-dessus de l'allée (ondule). */
export function banderole(L: ListeO, T: number, p: V3, ry: number, l: number, lignes: string[], fond = "#F0E4C4", encre = "#1E4A3A", brut?: number): void {
  const h = l / 4, M = tr(null, p, [0.02 * Math.sin(T * 1.4), ry, 0.012 * Math.sin(T * 0.9)]);
  bx(L, [0, 0, -0.03], [l + 0.1, h + 0.1, 0.03], fond, "tissu", undefined, M, undefined, false);
  pq(L, [0, 0, 0.012], [l, h], texBanderole(lignes, fond, encre), { M, rug: 0.92, brut });
  for (const s of [-1, 1]) for (const t of [-1, 1]) bx(L, [s * (l / 2 + 0.4), t * (h / 2 + 0.1), 0], [1, 0.05, 0.05], "#D8D0C0", "tissu", [0, 0, s * t * 0.35], M, undefined, false);
}

// ------------------------------------------------------------------ Manille : salle fermée, ventilateurs, chaleur
export const PLAF = 11.5;
function manille(L: ListeO): void {
  bx(L, [0, -0.15, 0], [80, 0.3, 80], "#5A4A32", "beton", undefined, null, undefined, "sol");
  ring(L, [0, 0, 0], { tapis: "#B8A980", tapis2: "#8A3A22", jupe: "#5E2A1C", coins: ["#B83A2A", "#E8D8B0", "#2E4A6A", "#E8D8B0"] });
  for (const [x, z, l, p] of [[0, 4.42, 8.9, 0.05], [0, -4.42, 8.9, 0.05], [4.42, 0, 0.05, 8.9], [-4.42, 0, 0.05, 8.9]]) bx(L, [x, SOL - 0.3, z], [l, 0.1, p], "#D8B25A", "tissu", undefined, null, undefined, false);
  structure(L, TRIB.man, "#6A5232");
  // murs jaunis, hautes fenêtres closes, charpente
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) / 14) * 2 * PI, x = Math.sin(a) * 33, z = Math.cos(a) * 29, M = tr(null, [x, 9, z], [0, Math.atan2(-x, -z), 0]);
    bx(L, [0, 0, 0], [16, 18, 0.5], "#7A5E34", "sans", undefined, M, undefined, false);
    for (const s of [-4.2, 0, 4.2]) { bx(L, [s, 4.8, 0.3], [2.6, 3, 0.1], "#D8A850", "lum", undefined, M, 0.45, false); for (const k of [-0.7, 0.7]) bx(L, [s + k, 4.8, 0.38], [0.12, 3, 0.1], "#4A3820", "sans", undefined, M, undefined, false); }
  }
  bx(L, [0, 18.2, 0], [80, 0.4, 80], "#4A3A22", "sans", undefined, null, undefined, false);
  for (const z of [-14, -7, 0, 7, 14]) { bx(L, [0, 14.2, z], [56, 0.3, 0.3], "#3A2E1E", "sans", undefined, null, undefined, false); for (let i = 0; i < 14; i++) tube(L, [-26 + i * 4, 14.2, z], [-24 + i * 4, 16.6, z], 0.12, "#3A2E1E"); }
  for (const [x, z, r] of [[-2.7, -5.9, 0], [0.4, -5.9, 0], [3.3, -5.9, 0], [-6, -2.3, PI / 2], [-6, 2.6, PI / 2], [6, -2.2, -PI / 2], [6, 1.4, -PI / 2]]) presse(L, [x, 0, z], r, x * 5 + z * 3 + 2);
  // seaux, serviettes, bouteilles aux deux coins
  for (const [x, z] of [[3.25, 3.2], [-3.25, -3.2]]) { cy(L, [x + 0.75 * Math.sign(x), SOL + 0.2, z - 0.4 * Math.sign(z)], [0.42, 0.4, 0.42], "#B8BEC4", "tole", undefined, null, undefined, false); cy(L, [x + 0.75 * Math.sign(x), SOL + 0.39, z - 0.4 * Math.sign(z)], [0.36, 0.03, 0.36], "#8AB8D0", "lisse", undefined, null, undefined, false); cy(L, [x + 0.7 * Math.sign(x), SOL + 0.2, z - 0.9 * Math.sign(z)], [0.14, 0.4, 0.14], "#D8E8EC", "lisse", undefined, null, undefined, false); }
  tabouret(L, FRA, 0.52); tabouret(L, ALT, 0.52);
}
/** Tabourets des deux coins de Manille. */
export const FRA: V3 = [2.75, SOL, 2.75], ALT: V3 = [-2.75, SOL, -2.75];
/** Ventilateurs de plafond (tournent), abat-jour jaune dessous. */
export function ventilos(L: ListeO, T: number): void {
  for (const [x, z] of [[-6, -6], [6, -6], [-6, 6], [6, 6], [0, -11], [-12, 0], [12, 0], [0, 11]]) {
    tube(L, [x, 14.2, z], [x, 10.7, z], 0.1, "#2A2218", "metal"); cy(L, [x, 10.6, z], [0.6, 0.4, 0.6], "#3A2E1E", "metal", undefined, null, undefined, false);
    for (let i = 0; i < 4; i++) bx(L, [x + Math.sin(T * 5 + (i * PI) / 2) * 1.3, 10.6, z + Math.cos(T * 5 + (i * PI) / 2) * 1.3], [0.42, 0.05, 2.1], "#6A4E2A", "bois", [0.1, T * 5 + (i * PI) / 2, 0], null, undefined, false);
  }
}
/** Tableau du round suspendu. */
export function tableau(L: ListeO, p: V3, ry: number, l: number, n: string): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0, -0.16], [l + 0.4, l / 2 + 0.4, 0.3], "#2A2016", "tole", undefined, M, undefined, false);
  pq(L, [0, 0, 0.01], [l, l / 2], texTableau("ROUND", n), { M, brut: 1.15 });
  for (const s of [-1, 1]) bx(L, [s * l * 0.4, l / 4 + 2.2, -0.16], [0.06, 4.2, 0.06], "#1A1410", "metal", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ Salle américaine (1978)
function usa(L: ListeO): void {
  bx(L, [0, -0.15, 0], [90, 0.3, 90], "#22222C", "beton", undefined, null, undefined, "sol");
  ring(L, [0, 0, 0], { tapis: "#AEB2BC", tapis2: "#C0242C", jupe: "#16182C", coins: ["#C0242C", "#E8E4DC", "#2B4AA0", "#E8E4DC"] });
  structure(L, TRIB.usa, "#2A2C3A");
  for (const [x, z, r] of [[-2.7, -6.1, 0], [0.4, -6.1, 0], [3.3, -6.1, 0], [-6.3, -2.3, PI / 2], [-6.3, 2.6, PI / 2], [6.3, -2.2, -PI / 2], [6.3, 1.4, -PI / 2]]) presse(L, [x, 0, z], r, x * 3 + z * 5 + 9);
  for (const [x, z] of [[-4, -4], [4, -4], [-4, 4], [4, 4]]) tube(L, [x, 11, z], [x * 1.6, 30, z * 1.6], 0.06, "#15151C");
  for (const s of [-1, 1]) { for (const y of [10.7, 11.5]) { bx(L, [0, y, s * 4], [9.4, 0.14, 0.14], "#3A3C48", "sans", undefined, null, undefined, false); bx(L, [s * 4, y, 0], [0.14, 0.14, 9.4], "#3A3C48", "sans", undefined, null, undefined, false); } for (let i = 0; i < 9; i++) { tube(L, [-4.4 + i, 10.7, s * 4], [-3.9 + i, 11.5, s * 4], 0.07, "#3A3C48", "sans"); tube(L, [s * 4, 10.7, -4.4 + i], [s * 4, 11.5, -3.9 + i], 0.07, "#3A3C48", "sans"); } }
}
export const LAMPES_USA: V3[] = [[-3.4, 10.4, -4], [-1.1, 10.4, -4], [1.1, 10.4, -4], [3.4, 10.4, -4], [-3.4, 10.4, 4], [-1.1, 10.4, 4], [1.1, 10.4, 4], [3.4, 10.4, 4]];

// ------------------------------------------------------------------ Estrade des trois ceintures
export const CEINT: V3[] = [[-3.3, 0, 0], [0, 0, 0], [3.3, 0, 0]];
function estrade(L: ListeO): void {
  bx(L, [0, -0.15, 0], [40, 0.3, 30], "#17131C", "lisse", undefined, null, undefined, "sol");
  for (let i = 0; i < 26; i++) bx(L, [-15.6 + i * 1.25, 6, -4.6 + 0.16 * (i % 2)], [1.3, 13, 0.5], i % 2 ? "#4A0E18" : "#5E1420", "tissu", [0, 0.25 * (i % 2 ? 1 : -1), 0], null, undefined, false);
  CEINT.forEach((p, i) => {
    cy(L, [p[0], 0.06, p[2]], [2.7, 0.12, 2.7], "#2A2430", "lisse", undefined, null, undefined, "socle"); cy(L, [p[0], 0.62, p[2]], [1.3, 1.1, 1.3], "#1E1A26", "lisse", undefined, null, undefined, "socle"); cy(L, [p[0], 1.2, p[2]], [1.8, 0.1, 1.8], "#D8A83A", "metal", undefined, null, undefined, "socle");
    const M = tr(null, [p[0], 0.66, p[2] + 0.7], [0, 0, 0]);
    bx(L, [0, 0, -0.02], [1.24, 0.5, 0.06], "#6A4A16", "metal", undefined, M, undefined, false);
    pq(L, [0, 0, 0.02], [1.16, 0.435], texPlaque(["1964", "1974", "1978"][i]), { M, rug: 0.4 });
    // buste de présentation, velours
    bx(L, [p[0], 1.72, p[2] - 0.08], [1.9, 0.94, 0.3], "#221C2C", "tissu", [-0.12, 0, 0], null, undefined, false);
  });
}
/** Ceinture n° i sur son support ; `k` 0 = absente, 1 = posée (arrive en tournant d'en haut). */
export function ceintureSur(L: ListeO, i: number, k: number, T: number): void {
  if (k <= 0.01) return;
  const p = CEINT[i], q = 1 - k;
  ceinture(L, tr(null, [p[0], 1.76 + 2.2 * q * q, p[2] + 0.16 + 0.5 * q], [-0.12, q * 5 + 0.05 * Math.sin(T * 0.9 + i), 0]), 1.32);
}

export const decor = memoLieu((ou) => {
  const L = liste();
  if (ou === "manille") manille(L); else if (ou === "spinks") usa(L); else if (ou === "ceintures") estrade(L); else kinshasa(L);
  return L;
});
export { banc, borne, chaise, poussiere, sp };

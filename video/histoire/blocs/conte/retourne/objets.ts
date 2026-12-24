/** « Règle n°29 » (retourne) — ce qui dit que c'est la même : la mèche, le bouton jaune ; puis la valise, le sac, le carnet, les notes, les oeillères, le cerf-volant ; et l'outil qui retire puis rend les couleurs. PUR. */
import { bx, cy, liste, pq, sp, tube, type Bt, type ListeO } from "../atelier/dessin";
import { nuance } from "../atelier/decors";
import { texHalo, texHaloChaud } from "../atelier/toile";
import { mainDe, squelette } from "../physique/mouvement";
import { pt, tr, type M4 } from "../fleurs/poses";
import { PI, alea, borne, mel, type V3 } from "./histoire";
import { texDessin, texPage, texValise } from "./toile";

export const N = false as const;
export type Sq = ReturnType<typeof squelette>;
export const loc = (p: V3, ry: number, v: V3): V3 => [p[0] + v[0] * Math.cos(ry) + v[2] * Math.sin(ry), p[1] + v[1], p[2] - v[0] * Math.sin(ry) + v[2] * Math.cos(ry)];
export const rep = (p: V3, ry = 0, e = 1): M4 => tr(null, p, [0, ry, 0], e);
export const JAUNE = "#FFC61E", ROUGE = "#E2352B", BLEU = "#2A6BDB", VERT = "#2FA35A", ROUX = "#CF6426";

// ------------------------------------------------------------------ Les couleurs perdues
const memoF = new Map<string, string>();
/** La même couleur, plus froide et plus pâle (jamais grise ni sombre) : `k` 0 = d'origine, 1 = toutes ses couleurs perdues. */
export function froid(c: string, k: number): string {
  const q = Math.round(borne(k) * 12) / 12; if (q === 0) return c;
  const cle = `${c}|${q}`, m = memoF.get(cle); if (m) return m;
  const n = parseInt(c.slice(1), 16), r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255, l = 0.3 * r + 0.55 * g + 0.15 * b, T = [l * 0.74 + 12, l * 0.93 + 20, l * 1.14 + 44];
  const v = [r, g, b].map((x, i) => Math.round(borne(mel(x, mel(x, T[i], 0.68), q), 0, 255)).toString(16).padStart(2, "0")).join("");
  memoF.set(cle, `#${v}`); return `#${v}`;
}
/** Repeint une liste : `f(centre)` = part de froid de chaque pièce. */
export function teinter(L: ListeO, f: (p: V3) => number): ListeO {
  const q = (x: Bt): Bt => { const e = x.m.elements, k = f([e[12], e[13], e[14]]); return k < 0.04 ? x : { ...x, c: froid(x.c, k) }; };
  return { b: L.b.map(q), c: L.c.map(q), s: L.s.map(q), p: L.p };
}

// ------------------------------------------------------------------ La mèche, le bouton, les dents
/** La mèche qui rebique : un point d'interrogation de cheveux, toujours en train de danser. `v` = élan (ressort). */
export function meche(L: ListeO, sq: Sq, T: number, c: string, v = 0, e = 1): void {
  let M = tr(sq.tete, [0.1, 0.9, 0.2], [-0.05 + 0.1 * Math.sin(T * 5.2) + 0.25 * v, 0, -0.42 + 0.12 * Math.sin(T * 4.1) + 0.4 * v]);
  const S: Array<[number, number, number]> = [[0.23, 0.17, 0.05], [0.21, 0.155, 0.34], [0.18, 0.14, 0.62], [0.16, 0.125, 0.74], [0.14, 0.105, 0.7], [0.11, 0.08, 0.62]];
  S.forEach(([h, w, a], i) => { M = tr(M, [0, 0, 0], [0, 0, -a * (0.78 + 0.12 * Math.sin(T * 6 + i) + 0.22 * v)]); bx(L, [0, (h * e) / 2, 0], [w * e, h * e + 0.05, w * e], i % 2 ? nuance(c, 1.16) : c, "mat", undefined, M, undefined, N); M = tr(M, [0, h * e, 0]); });
}
/** Le gros bouton jaune : bord, creux, quatre trous. `M` : face vers +z local. */
export function bouton(L: ListeO, M: M4, p: V3, d: number, c = JAUNE): void {
  cy(L, p, [d, d * 0.2, d], nuance(c, 0.86), "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [p[0], p[1], p[2] + d * 0.07], [d * 0.92, d * 0.16, d * 0.92], c, "lisse", [PI / 2, 0, 0], M, undefined, N); cy(L, [p[0], p[1], p[2] + d * 0.12], [d * 0.62, d * 0.09, d * 0.62], nuance(c, 1.12), "lisse", [PI / 2, 0, 0], M, undefined, N);
  for (const x of [-1, 1]) for (const y of [-1, 1]) cy(L, [p[0] + x * d * 0.115, p[1] + y * d * 0.115, p[2] + d * 0.14], [d * 0.12, d * 0.08, d * 0.12], "#6A4208", "mat", [PI / 2, 0, 0], M, undefined, N);
}
/** Deuxième dent en moins (la première est dans le visage « trou ») ; `ouv` = ouverture dessinée de la bouche. */
export function dent(L: ListeO, sq: Sq, rire: boolean, ouv: number): void {
  const [y, h] = ouv >= 2 ? [182, 10] : ouv > 0 ? [190.5, 10] : rire ? [176, 19] : [0, 0]; if (!h) return;
  bx(L, [((114 - 128) / 256) * 0.79, 0.4 + ((128 - y) / 256) * 0.79, 0.4035], [0.05, (h / 256) * 0.79, 0.006], "#4A1218", "mat", undefined, sq.tete, undefined, N);
}
/** Halo rond tourné vers la caméra. */
export const halo = (L: ListeO, p: V3, cam: V3, s: number, o: number, chaud = true): void => { if (o > 0.04) pq(L, p, [s, s], chaud ? texHaloChaud() : texHalo(), { r: [0, Math.atan2(cam[0] - p[0], cam[2] - p[2]), 0], alpha: true, additif: true, opac: Math.round(o * 20) / 20, brut: 0.9 }); };
/** Paillettes dorées qui tournent autour d'un point. */
export function paillettes(L: ListeO, T: number, p: V3, r: number, h: number, n: number, k = 1, c = ["#FFE08A", "#FFF6D0", "#FFC24A"]): void {
  for (let i = 0; i < n; i++) { const u = (alea(i * 3) + T * (0.2 + 0.2 * alea(i * 5))) % 1, a = i * 2.4 + T * 0.9, q = r * (0.75 + 0.5 * alea(i * 7)), s = 0.045 * Math.sin(PI * u) * k * (0.7 + 0.7 * alea(i * 11)); if (s > 0.006) bx(L, [p[0] + Math.sin(a) * q, p[1] + h * u, p[2] + Math.cos(a) * q], [s, s, s], c[i % 3], "lum", [T * 2 + i, T * 3 + i, 0], null, 1.5, N); }
}

// ------------------------------------------------------------------ Valise, sac
/** La valise à roulettes : `M` = repère du sol sous la valise, inclinée de `pen` vers la main ; renvoie le haut de la poignée. */
export function valise(L: ListeO, M: M4, pen = 0, nom: string | false = N, tige = 0.72): V3 {
  const B = tr(M, [0, 0.09, 0], [-pen, 0, 0]);
  bx(L, [0, 0.62, 0], [0.84, 1.1, 0.42], "#F2EBDC", "lisse", undefined, B, undefined, nom); for (const y of [0.28, 0.96]) bx(L, [0, y, 0], [0.87, 0.07, 0.45], "#C9A36A", "cuir", undefined, B, undefined, N); for (const x of [-1, 1]) for (const y of [0.1, 1.14]) bx(L, [x * 0.37, y, 0], [0.14, 0.14, 0.46], "#8A5A34", "cuir", undefined, B, undefined, N);
  for (const s of [-1, 1]) { pq(L, [s * 0.02, 0.62, s * 0.226], [0.6, 0.34], texValise("ÉTUDES", "#C8447A"), { r: [0, s > 0 ? 0 : PI, 0.09 * s], M: B, rug: 0.6 }); cy(L, [s * 0.34, 0.0, 0.0], [0.17, 0.09, 0.17], "#2A2A34", "mat", [0, 0, PI / 2], B, undefined, N); tube(L, pt(B, [s * 0.2, 1.15, -0.1]), pt(B, [s * 0.2, 1.17 + tige, -0.1]), 0.045, "#8A93A6", "metal"); }
  bx(L, [0, 1.17 + tige, -0.1], [0.5, 0.08, 0.09], "#2A2A34", "cuir", undefined, B, undefined, N); return pt(B, [0, 1.17 + tige, -0.1]);
}
/** La sacoche en travers, sur la hanche `c` (1 = gauche) ; le gros bouton jaune est cousu dessus (sauf quand elle l'a donné). */
export function sacoche(L: ListeO, sq: Sq, c: 1 | -1 = 1, avec = true): void {
  const S = tr(sq.torse, [c * 0.6, 0.06, 0.3], [0.04, c * 0.72, 0]);
  bx(L, [0, 0, 0], [0.62, 0.56, 0.24], "#F4E6C8", "cuir", undefined, S, undefined, N); bx(L, [0, 0.12, 0.13], [0.64, 0.36, 0.05], "#E6CF9E", "cuir", undefined, S, undefined, N); if (avec) bouton(L, S, [0, 0.0, 0.17], 0.36); else bx(L, [0, 0.0, 0.16], [0.12, 0.03, 0.02], "#8A5A34", "mat", [0, 0, 0.6], S, undefined, N);
  const a: V3 = [c * 0.5, 0.3, 0.275], b: V3 = [-c * 0.34, 0.98, 0.275]; for (let i = 0; i < 4; i++) { const p = pt(sq.torse, [mel(a[0], b[0], i / 4), mel(a[1], b[1], i / 4), 0.285]), q = pt(sq.torse, [mel(a[0], b[0], (i + 1) / 4), mel(a[1], b[1], (i + 1) / 4), 0.285]); tube(L, p, q, 0.085, "#C9A36A", "cuir"); }
}
/** Rayures vertes en plus sur le pull de Lila (buste et manches). */
export function rayures(L: ListeO, sq: Sq, c = "#EAF8DC"): void {
  bx(L, [0, 0.24, 0], [0.957, 0.09, 0.537], c, "laine", undefined, sq.torse, undefined, N); bx(L, [0, 0.78, 0], [0.957, 0.09, 0.537], c, "laine", undefined, sq.torse, undefined, N);
  for (const [b, k] of [[sq.brasG, sq.coudeG], [sq.brasD, sq.coudeD]] as const) { bx(L, [0, -0.06, 0], [0.435, 0.08, 0.455], c, "laine", undefined, b, undefined, N); bx(L, [0, -0.25, 0], [0.435, 0.08, 0.455], c, "laine", undefined, b, undefined, N); bx(L, [0, -0.14, 0], [0.415, 0.08, 0.425], c, "laine", undefined, k, undefined, N); }
}

// ------------------------------------------------------------------ Petits objets
export function telephone(L: ListeO, sq: Sq, c: "g" | "d", lum = 1): void { const M = tr(mainDe(sq, c), [0, 0.02, 0.17], [0.5, 0, 0]); bx(L, [0, -0.02, 0], [0.26, 0.5, 0.05], "#22304E", "lisse", undefined, M, undefined, N); bx(L, [0, -0.02, 0.028], [0.21, 0.42, 0.012], "#CDEBFF", "lum", undefined, M, 0.4 + 0.9 * lum, N); }
/** Une note de musique ; `k` 1 = colorée, 0 = grise et muette. */
export function note(L: ListeO, p: V3, s: number, k: number, c: string, rz = 0, ry = 0): void { const M = tr(null, p, [0, ry, rz], s), q = k > 0.5 ? c : "#8E9BB8"; sp(L, [0, 0, 0], [0.34, 0.26, 0.26], q, k > 0.5 ? "lisse" : "mat", [0, 0, 0.3], M); bx(L, [0.14, 0.36, 0], [0.06, 0.72, 0.06], q, "mat", undefined, M, undefined, N); bx(L, [0.26, 0.64, 0], [0.28, 0.12, 0.06], q, "mat", [0, 0, -0.5], M, undefined, N); }
export const ARC = ["#E2352B", "#F78A2E", "#FFC61E", "#35A85A", "#2A8BE8", "#8A4AC8", "#E8508A"];
/** Livre ou carnet fermé. */
export function livre(L: ListeO, M: M4, c: string, s: V3 = [0.42, 0.56, 0.11]): void { bx(L, [0, 0, 0], s, c, "papier", undefined, M, undefined, N); bx(L, [0.012, 0, 0], [s[0], s[1] - 0.05, s[2] - 0.045], "#FFFDF4", "papier", undefined, M, undefined, N); }
/** Grand carnet de dessin ouvert, posé à plat sur `M` (pages vers +y local, haut des pages vers −z) : pages blanches, ou un dessin. */
export function carnet(L: ListeO, M: M4, dessin = -1, s = 1): void { for (const x of [-1, 1]) { bx(L, [x * 0.39 * s, 0, 0], [0.76 * s, 0.05, 0.98 * s], "#2E3A5E", "papier", [0, 0, x * 0.1], M, undefined, N); pq(L, [x * 0.385 * s, 0.045 + 0.02 * s, 0], [0.7 * s, 0.9 * s], dessin >= 0 ? texDessin(x < 0 ? dessin : dessin + 1) : texPage(), { r: [-PI / 2, x * 0.1, 0], M, rug: 0.9 }); } }
export function crayon(L: ListeO, M: M4, c: string, l = 0.42): void { bx(L, [0, 0, 0], [0.07, l, 0.07], c, "bois", undefined, M, undefined, N); bx(L, [0, -l / 2 - 0.05, 0], [0.045, 0.1, 0.045], "#F2D2A2", "bois", undefined, M, undefined, N); }
/** Œillères découpées dans un carton : deux volets de chaque côté des yeux, un élastique. */
export function oeilleres(L: ListeO, sq: Sq): void { for (const s of [-1, 1]) { bx(L, [s * 0.5, 0.42, 0.42], [0.06, 0.62, 0.7], "#C08A50", "papier", [0, s * 0.12, 0], sq.tete, undefined, N); bx(L, [s * 0.5, 0.42, 0.42], [0.075, 0.12, 0.71], "#D13A30", "lisse", [0, s * 0.12, 0], sq.tete, undefined, N); } bx(L, [0, 0.66, -0.02], [1.02, 0.09, 0.98], "#8A5A34", "tissu", undefined, sq.tete, undefined, N); }
/** Cerf-volant en losange, sa queue et son fil jusqu'à la main. */
export function cerfVolant(L: ListeO, p: V3, main: V3, T: number, ry = 0, s = 1): void {
  const M = tr(null, p, [0.2, ry + 0.15 * Math.sin(T * 1.7), PI / 4 + 0.12 * Math.sin(T * 2.3)], s); bx(L, [0, 0, 0], [0.86, 0.86, 0.05], ROUGE, "tissu", undefined, M, undefined, N); for (const [x, y, c] of [[-0.215, 0.215, JAUNE], [0.215, -0.215, "#2A8BE8"]] as const) bx(L, [x, y, 0.01], [0.42, 0.42, 0.055], c, "tissu", undefined, M, undefined, N);
  let a = pt(M, [-0.43, -0.43, 0]); for (let i = 0; i < 6; i++) { const b: V3 = [a[0] + 0.12 * Math.sin(T * 4 + i), a[1] - 0.24 * s, a[2]]; tube(L, a, b, 0.03, "#FFFDF4", "tissu"); bx(L, b, [0.2 * s, 0.09 * s, 0.03], ARC[i], "tissu", [0, 0, 0.5 * Math.sin(T * 3 + i)], null, undefined, N); a = b; }
  let q = p; for (let i = 1; i <= 6; i++) { const u = i / 6, b: V3 = [mel(p[0], main[0], u), mel(p[1], main[1], u) - 0.35 * Math.sin(PI * u), mel(p[2], main[2], u)]; tube(L, q, b, 0.018, "#FFFFFF", "mat"); q = b; }
}
/** Oreiller tenu ou lancé. */
export const oreiller = (L: ListeO, M: M4, c = "#FFFFFF"): void => { bx(L, [0, 0, 0], [0.86, 0.58, 0.28], c, "tissu", undefined, M, undefined, N); bx(L, [0, 0, 0], [0.7, 0.44, 0.36], c, "tissu", undefined, M, undefined, N); };
export const crepe = (L: ListeO, M: M4, r = 0.62): void => { cy(L, [0, 0, 0], [r, 0.045, r], "#EBB45A", "papier", undefined, M, undefined, N); cy(L, [0.03, 0.012, 0.02], [r * 0.72, 0.045, r * 0.72], "#D99238", "papier", undefined, M, undefined, N); };
export { liste };

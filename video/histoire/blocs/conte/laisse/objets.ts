/** « Règle n°36 » (regle-laisse) — LES MAINS (peau, grains de poussière, verre dépoli), puis les objets : tasse, cuillère, vélo bleu, machine à coudre, boîte à outils rouge, panneau, bulles, objets cassés. PUR. */
import * as THREE from "three";
import type { Fam } from "../atelier/dessin";
import { pt, tr, type M4, type Sq } from "../fleurs/poses";
import { melC, teinte } from "./couleurs";
import { PI, alea, borne, lisse, mel, type V3 } from "./histoire";
import { bx, cy, pq, sp, tube, type ListeO } from "./outils";
import { texBouton, texBulle, texDemain, texRegle } from "./toile";

export type { M4, Sq };
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
/** Tube dans un repère. */
export const TU = (L: ListeO, M: M4 | null, a: V3, b: V3, e: number, c: string, k: Fam = "lisse", lum?: number): void => (M ? tube(L, pt(M, a), pt(M, b), e * Math.hypot(M.elements[0], M.elements[1], M.elements[2]), c, k, lum) : tube(L, a, b, e, c, k, lum));
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const centre = (M: M4): V3 => [M.elements[12], M.elements[13], M.elements[14]];
/** Mélange de deux repères : un objet passe d'une main à l'autre sans saut. */
export function melM(a: M4, b: M4, k: number): M4 { if (k <= 0) return a; if (k >= 1) return b; const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Vector3(); a.decompose(p, q, s); b.decompose(P, Q, R); return new THREE.Matrix4().compose(p.lerp(P, k), q.slerp(Q, k), s.lerp(R, k)); }

// ------------------------------------------------------------------ LES MAINS
/** Retire la main de base d'un personnage (bloc et pouce) : on la redessine en détail. */
export function sansMain(L: ListeO, K: M4, s: 1 | -1): void {
  const P = [pt(K, [0, -0.43, 0.01]), pt(K, [-s * 0.13, -0.4, 0.19])];
  for (let i = L.b.length - 1, n = 0; i >= 0 && n < 2; i--) { const b = L.b[i]; if (b.k !== "peau") continue; const e = b.m.elements; if (P.some((p) => Math.abs(p[0] - e[12]) + Math.abs(p[1] - e[13]) + Math.abs(p[2] - e[14]) < 1e-3)) { L.b.splice(i, 1); n++; } }
}
/** `plie` : doigts repliés 0..1 (index, majeur, annulaire, auriculaire) ; `ec` : écartés ; `pouce` 0 = ouvert, 1 = refermé ; `cam` : cambouis 0..1 ; `gros` : doigts un peu plus larges. */
export type Main = { plie?: number | number[]; ec?: number; pouce?: number; cam?: number; gros?: number };
const XF = [0.118, 0.039, -0.04, -0.118], LF = [0.215, 0.245, 0.225, 0.18], VERRE = "#DDF0F7", POUDRE = "#F6F3EA", CAMB = "#2C2824";
/** Ordre du retour : l'index d'abord, puis le majeur… Présence 0..1 du doigt de rang `r` quand il reste `x` de la main. */
const presence = (x: number, r: number): number => borne((x - r * 0.2) / 0.2);
/**
 * LA main de la vidéo. `K` = repère de l'avant-bras (coude) ; `s` = +1 main gauche ; `e` = effacement (0 peau, 1 verre dépoli).
 * Entre les deux, la peau s'en va en grains clairs du bout des doigts vers la paume, et une main de verre reste à la même place.
 */
export function main(L: ListeO, K: M4, s: 1 | -1, e: number, peau: string, o: Main = {}): void {
  const x = 1 - e, w = 0.072 + (o.gros ?? 0), cam = o.cam ?? 0, plie = (i: number) => (Array.isArray(o.plie) ? o.plie[i] : (o.plie ?? 0.2)), vit = lisse(borne(e / 0.14));
  const grain = (M: M4, p: V3, c: V3, q: number, g: number, nx: number, nz: number) => {
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const h = alea(g * 7.3 + i * 3.1 + j * 5.7), k = lisse(borne((q * 1.5 - h) / 0.5)); if (k < 0.06) continue; const a = c[0] / nx, b = c[2] / nz; B(L, [p[0] + (i - (nx - 1) / 2) * a, p[1], p[2] + (j - (nz - 1) / 2) * b], [a * k, c[1] * k, b * k], melC(peau, POUDRE, (1 - q) * 0.8), k > 0.9 ? "peau" : "sans", M); }
  };
  // la paume : pleine, en grains, ou en verre
  if (x > 0.995) B(L, [0, -0.435, 0.01], [0.325, 0.185, 0.29], peau, "peau", K);
  else for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const px = s * (0.122 - i * 0.081), py = -0.375 - j * 0.062, dd = Math.hypot((0.122 - i * 0.081) * -1 - -0.118, py + 0.52) / 0.36, q = borne((x * 1.55 - dd * 0.95) / 0.45); if (q > 0.98) B(L, [px * -1, py, 0.01], [0.084, 0.064, 0.29], peau, "peau", K); else if (q > 0.02) grain(K, [px * -1, py, 0.01], [0.081, 0.062, 0.29], q, i * 5 + j, 1, 3); }
  if (vit > 0) { const u = mel(0.9, 1.05, vit); B(L, [0, -0.44, 0.01], [0.325 * u, 0.2 * u, 0.29 * u], VERRE, "verre", K); B(L, [0, -0.44, 0.01], [0.325 * 0.8, 0.2 * 0.8, 0.29 * 0.8], "#F4FBFD", "verre", K); if (vit > 0.6) B(L, [0, -0.44, 0.01], [0.325 * 1.16, 0.2 * 1.14, 0.29 * 1.18], "#FFFFFF", "verre", K); }
  if (cam > 0.02 && x > 0.6) for (const [a, b, c, d2] of [[0.06, -0.46, 0.09, 0.05], [-0.09, -0.4, 0.07, 0.07], [0.02, -0.38, 0.12, 0.035]]) B(L, [a * s, b, 0.157], [c * cam, d2 * cam, 0.012], CAMB, "sans", K, [0, 0, 0.5 * a * 9]);
  const doigt = (F: M4, l: number, l2: number, pli: number, r: number, W: number, g: number) => {
    const p = presence(x, r), vd = lisse(borne((1 - p) * 1.6)), h = l / 3, G = tr(F, [0, -l, 0], [pli, 0, 0]);
    for (const [M, len, k0] of [[F, l, 0], [G, l2, 3]] as Array<[M4, number, number]>) {
      const hh = len / 3; let plein = 0;
      for (let j = 0; j < 3; j++) { const u = (k0 + j + 0.5) / 6, q = borne((p * 1.45 - u) / 0.45); if (q > 0.98 && plein === j) { plein++; continue; } if (q > 0.02) grain(M, [0, -(j + 0.5) * hh, 0], [W, hh, W + 0.018], q, g * 11 + k0 + j, 2, 2); }
      if (plein) { B(L, [0, -(plein * hh) / 2 + 0.008, 0], [W * (k0 ? 0.97 : 1), plein * hh + 0.022, W + 0.018], cam > 0 ? melC(peau, "#8A6A52", 0.45 * cam) : peau, "peau", M); if (cam > 0.02) { if (g % 2 === 0) B(L, [0.02, -(plein * hh) * (k0 ? 0.3 : 0.62), 0.012], [W * 0.8 * cam, plein * hh * 0.3, W + 0.012], CAMB, "sans", M, [0, 0, 0.35]); if (k0) B(L, [0, -(plein * hh) + 0.02, 0], [W * 1.05, 0.055 * cam, (W + 0.018) * 1.06], CAMB, "sans", M, [0, 0, g % 2 ? 0.14 : -0.1]); } }
      if (vit > 0 && vd > 0.02) { const v = mel(0.6, 1.1, vd); B(L, [0, -len / 2, 0], [W * v, len + 0.016, (W + 0.018) * v], VERRE, "verre", M); B(L, [0, -len / 2, 0], [W * 0.7, len * 0.94, (W + 0.018) * 0.7], "#F4FBFD", "verre", M); if (vd > 0.6) B(L, [0, -len / 2, 0], [W * 1.42, len + 0.05, (W + 0.018) * 1.4], "#FFFFFF", "verre", M); }
    }
    void h;
  };
  for (let i = 0; i < 4; i++) { const p = plie(i); doigt(tr(K, [-s * XF[i], -0.522, 0.015], [-1.2 * p, 0, s * (o.ec ?? 0.05) * (i - 1.5)]), LF[i] * 0.52, LF[i] * 0.5, -1.05 * p, i, w, i); }
  const t = o.pouce ?? 0.3; doigt(tr(K, [-s * 0.15, -0.39, 0.09], [-0.55 - 0.55 * t, 0, -s * mel(0.85, 0.05, t)], undefined, "YXZ"), 0.115, 0.1, -0.25 - 0.5 * t, 4, w + 0.012, 4);
}
/** Les deux mains d'un personnage (à appeler dans `plus`, juste après le dessin du corps). */
export function mains(L: ListeO, sq: Sq, eg: number, ed: number, peau: string, g: Main = {}, d: Main = {}): void { sansMain(L, sq.coudeG, 1); sansMain(L, sq.coudeD, -1); main(L, sq.coudeG, 1, eg, peau, g); main(L, sq.coudeD, -1, ed, peau, d); }
/** Point du monde au creux de la main (objet tenu). */
export const creux = (sq: Sq, cote: "g" | "d", p: V3 = [0, 0, 0]): V3 => pt(cote === "g" ? sq.coudeG : sq.coudeD, [p[0], -0.56 + p[1], 0.14 + p[2]]);

// ------------------------------------------------------------------ Vaisselle
/** Tasse : repère au centre du fond, y vers le haut ; `s` = côté de l'anse. */
export function tasse(L: ListeO, M: M4, c = "#E2503A", o: { s?: number; plein?: string; pois?: boolean } = {}): void {
  Y(L, [0, 0.155, 0], [0.34, 0.31, 0.34], c, "lisse", M); Y(L, [0, 0.012, 0], [0.25, 0.03, 0.25], teinte(c, 0.8), "lisse", M); Y(L, [0, 0.3, 0], [0.365, 0.035, 0.365], "#FFF8EC", "lisse", M); Y(L, [0, 0.313, 0], [0.31, 0.02, 0.31], o.plein ?? "#6A3A1E", "lisse", M);
  const s = o.s ?? 1; for (const [a, b] of [[[0.16, 0.24, 0], [0.27, 0.22, 0]], [[0.27, 0.22, 0], [0.27, 0.1, 0]], [[0.27, 0.1, 0], [0.16, 0.07, 0]]] as Array<[V3, V3]>) TU(L, M, [a[0] * s, a[1], 0], [b[0] * s, b[1], 0], 0.055, c);
  if (o.pois !== false) for (let i = 0; i < 9; i++) { const a = i * 0.7; S(L, [Math.sin(a) * 0.168, 0.1 + 0.11 * (i % 2), Math.cos(a) * 0.168], [0.055, 0.055, 0.02], "#FFF4DC", "sans", M, [0, a, 0]); }
}
/** Petite cuillère : la pointe (cuilleron) en bas, manche vers +y. */
export function cuillere(L: ListeO, M: M4, l = 0.6): void { S(L, [0, 0.05, 0], [0.115, 0.17, 0.045], "#E6EAF0", "metal", M); TU(L, M, [0, 0.11, 0], [0, l, 0], 0.032, "#DDE2EA", "metal"); S(L, [0, l, 0], [0.06, 0.09, 0.03], "#F2F4F8", "metal", M); }
export function bol(L: ListeO, p: V3, c: string, plein: string, r = 0.25): void { Y(L, [p[0], p[1] + 0.03, p[2]], [r * 1.1, 0.05, r * 1.1], teinte(c, 0.85), "lisse"); Y(L, [p[0], p[1] + 0.13, p[2]], [r * 1.85, 0.18, r * 1.85], c, "lisse"); Y(L, [p[0], p[1] + 0.225, p[2]], [r * 2, 0.03, r * 2], "#FFF8EC", "lisse"); Y(L, [p[0], p[1] + 0.236, p[2]], [r * 1.75, 0.02, r * 1.75], plein, "lisse"); }
export function assiette(L: ListeO, M: M4, c = "#FFFDF4", d = 0.62): void { Y(L, [0, 0.02, 0], [d * 0.6, 0.03, d * 0.6], teinte(c, 0.9), "lisse", M); Y(L, [0, 0.045, 0], [d, 0.03, d], c, "lisse", M); Y(L, [0, 0.063, 0], [d * 0.82, 0.008, d * 0.82], "#8FC4B4", "lisse", M); Y(L, [0, 0.067, 0], [d * 0.72, 0.008, d * 0.72], c, "lisse", M); }
/** Tartine mordue. */
export function tartine(L: ListeO, M: M4): void { B(L, [0, 0, 0], [0.34, 0.07, 0.24], "#D8A05A", "papier", M); B(L, [0, 0.03, 0], [0.3, 0.03, 0.2], "#F6E2B8", "papier", M); B(L, [-0.03, 0.05, 0], [0.22, 0.02, 0.16], "#C2304A", "lisse", M); S(L, [0.17, 0.02, 0.05], [0.12, 0.1, 0.12], "#F6E2B8", "papier", M); }
export function pain(L: ListeO, M: M4, s = 1): void { S(L, [0, 0.14 * s, 0], [0.62 * s, 0.32 * s, 0.4 * s], "#C9803A", "papier", M); for (let i = 0; i < 4; i++) B(L, [(-0.2 + i * 0.13) * s, 0.285 * s - 0.03 * Math.abs(i - 1.5) * s, 0], [0.035 * s, 0.03 * s, 0.24 * s], "#F2D29A", "papier", M, [0, 0.5, 0]); }
/** Rouleau à pâtisserie, axe x. */
export function rouleau(L: ListeO, M: M4): void { Y(L, [0, 0, 0], [0.17, 0.66, 0.17], "#D8A264", "bois", M, [0, 0, PI / 2]); for (const s of [-1, 1]) { Y(L, [s * 0.42, 0, 0], [0.075, 0.2, 0.075], "#B8402E", "lisse", M, [0, 0, PI / 2]); S(L, [s * 0.53, 0, 0], [0.09, 0.09, 0.09], "#B8402E", "lisse", M); } }

// ------------------------------------------------------------------ Outils
export function cle(L: ListeO, M: M4, l = 0.62): void { B(L, [0, 0, 0], [0.075, l * 0.72, 0.035], "#C8CED8", "metal", M); for (const s of [-1, 1]) { Y(L, [0, s * l * 0.4, 0], [0.17, 0.04, 0.17], "#D8DEE8", "metal", M, [PI / 2, 0, 0]); B(L, [0, s * (l * 0.4 + 0.07), 0], [0.065, 0.09, 0.05], "#3A3E48", "mat", M); } }
export function tournevis(L: ListeO, M: M4): void { Y(L, [0, 0.12, 0], [0.105, 0.26, 0.105], "#F2A92A", "lisse", M); Y(L, [0, -0.02, 0], [0.12, 0.04, 0.12], "#2A2E38", "lisse", M); Y(L, [0, -0.2, 0], [0.04, 0.34, 0.04], "#D8DEE8", "metal", M); }
export function marteau(L: ListeO, M: M4): void { Y(L, [0, 0, 0], [0.07, 0.62, 0.07], "#C8894A", "bois", M); B(L, [0, 0.32, 0], [0.34, 0.12, 0.12], "#8A929E", "metal", M); }
/** LA boîte à outils rouge. Repère : milieu du fond ; `o` 0..1 = couvercle ouvert (les outils sautent). */
export function boiteOutils(L: ListeO, M: M4, o = 0): void {
  B(L, [0, 0.19, 0], [0.96, 0.38, 0.46], "#D8261E", "tole", M); B(L, [0, 0.02, 0], [0.98, 0.05, 0.48], "#8E1812", "tole", M); B(L, [0, 0.17, 0.235], [0.3, 0.13, 0.02], "#FFF4DC", "lisse", M); for (const s of [-1, 1]) B(L, [s * 0.34, 0.33, 0.24], [0.09, 0.13, 0.035], "#F2C24A", "metal", M);
  if (o > 0.02) { B(L, [0, 0.375, 0], [0.88, 0.02, 0.38], "#3A1410", "mat", M); const h = 0.34 * Math.sin(Math.min(1, o) * PI * 0.62); cle(L, tr(M, [-0.24, 0.4 + h, 0.02], [0, 0, 0.35]), 0.5); tournevis(L, tr(M, [0.05, 0.36 + h * 1.15, 0.04], [PI, 0, 0.12])); marteau(L, tr(M, [0.3, 0.34 + h * 0.8, -0.03], [0, 0, -0.3])); }
  const C = tr(M, [0, 0.38, -0.23], [-1.95 * o, 0, 0]); B(L, [0, 0.055, 0.23], [0.97, 0.11, 0.47], "#E63A2E", "tole", C); for (const s of [-1, 1]) B(L, [s * 0.2, 0.16, 0.23], [0.05, 0.11, 0.05], "#2A2E38", "mat", C); B(L, [0, 0.215, 0.23], [0.48, 0.055, 0.075], "#2A2E38", "mat", C);
}
export function chiffon(L: ListeO, M: M4, c = "#F4E6C8"): void { for (let i = 0; i < 4; i++) B(L, [0.03 * Math.sin(i * 1.7), -0.06 - i * 0.1, 0.02 * Math.cos(i * 2)], [0.2 + 0.035 * i, 0.12, 0.07], i % 2 ? c : "#D8503A", "tissu", M, [0.15 * Math.sin(i), 0, 0.12 * Math.sin(i * 2)]); }

// ------------------------------------------------------------------ Le vélo bleu
export const VELO = { R: 0.46, zAr: -0.68, zAv: 0.78, selle: [0, 0.98, -0.3] as V3, ped: [0, 0.42, 0.0] as V3, maniv: 0.17 };
const BLEU = "#1F7FE0", CHROME = "#D6DBE2", GOMME = "#26262C";
/** Repère : +z avant, y = 0 au sol. `chaine` : 1 = pendante (cassée), 0 = réparée. */
export function velo(L: ListeO, M: M4, o: { ar?: number; av?: number; ped?: number; guidon?: number; chaine?: number; /** direction où pend la chaîne (repère du vélo) */ pend?: V3; c?: string } = {}): void {
  const c = o.c ?? BLEU, R = VELO.R, P = VELO.ped, a = o.ped ?? 0.6, t = (p: V3, q: V3, e: number, k = c, f: Fam = "lisse", N: M4 = M) => TU(L, N, p, q, e, k, f);
  const roue = (N: M4, z: number, r: number) => {
    const q = (d: number, u: number, x = 0): V3 => [x, R + Math.sin(u) * d, z + Math.cos(u) * d], n = 20;
    for (let i = 0; i < n; i++) { const u = r + (i * 2 * PI) / n, v = r + ((i + 1.1) * 2 * PI) / n; t(q(R - 0.045, u), q(R - 0.045, v), 0.095, GOMME, "cuir", N); t(q(R - 0.105, u), q(R - 0.105, v), 0.045, CHROME, "metal", N); if (i % 2 === 0) t(q(0.05, u), q(R - 0.12, u), 0.016, "#EEF1F5", "metal", N); }
    for (const [u, k] of [[0, "#FFB02E"], [PI, "#FF5A3A"], [PI / 2, "#FFFFFF"]] as Array<[number, string]>) { const p = q(R * 0.58, r + u); S(L, p, [0.05, 0.13, 0.13], k, "lisse", N); }
    Y(L, [0, R, z], [0.11, 0.2, 0.11], CHROME, "metal", N, [0, 0, PI / 2]);
  };
  roue(M, VELO.zAr, o.ar ?? 0);
  t(P, [0, 0.88, -0.27], 0.075); t([0, 0.8, -0.24], [0, 0.92, 0.44], 0.08); t(P, [0, 0.8, 0.48], 0.09); for (const s of [-1, 1]) { t([s * 0.05, P[1], P[2]], [s * 0.1, R, VELO.zAr], 0.045); t([s * 0.05, 0.8, -0.24], [s * 0.1, R, VELO.zAr], 0.042); }
  Y(L, [0, 0.88, 0.46], [0.11, 0.28, 0.11], c, "lisse", M, [-0.14, 0, 0]); B(L, [0, 0.98, -0.32], [0.28, 0.09, 0.24], "#7A4424", "cuir", M); B(L, [0, 0.985, -0.14], [0.13, 0.07, 0.22], "#7A4424", "cuir", M);
  Y(L, [-0.1, P[1], P[2]], [0.27, 0.025, 0.27], CHROME, "metal", M, [0, 0, PI / 2]); for (const s of [1, -1]) { const y = P[1] + s * VELO.maniv * Math.cos(a), z = P[2] + s * VELO.maniv * Math.sin(a); t([s * 0.13, P[1], P[2]], [s * 0.13, y, z], 0.04, CHROME, "metal"); B(L, [s * 0.21, y, z], [0.16, 0.04, 0.13], GOMME, "mat", M); }
  // la chaîne : tendue, ou tombée et qui pend
  const k = o.chaine ?? 0, n = 12, w = o.pend ?? [0, -1, 0], ch = (i: number, y0: number, y1: number, q: number): V3 => { const u = i / n, f = k * q * Math.sin(PI * u); return [-0.13 + w[0] * f, mel(P[1] + y0, R + y1, u) + w[1] * f, mel(P[2], VELO.zAr, u) + w[2] * f]; }, haut = (i: number): V3 => ch(i, 0.12, 0.05, 0.1), bas = (i: number): V3 => ch(i, -0.12, -0.05, 0.55);
  for (const F of [haut, bas]) for (let i = 0; i < n; i++) t(F(i), F(i + 1), i % 2 ? 0.05 : 0.036, i % 2 ? "#8A8E96" : "#5A5E68", "metal");
  const D = tr(M, [0, 0, 0.5], [0, o.guidon ?? 0, 0]), dz = -0.5; const Df = tr(D, [0, 0, dz]); roue(Df, VELO.zAv, o.av ?? 0); for (const s of [-1, 1]) t([s * 0.09, 0.92, -0.02], [s * 0.1, R, VELO.zAv + dz], 0.055, c, "lisse", D);
  t([0, 0.94, -0.03], [0, 1.14, -0.07], 0.055, CHROME, "metal", D); for (const s of [-1, 1]) { t([0, 1.14, -0.07], [s * 0.36, 1.2, -0.11], 0.048, CHROME, "metal", D); t([s * 0.36, 1.2, -0.1], [s * 0.46, 1.19, -0.3], 0.075, "#F2A92A", "mat", D); } S(L, [0.18, 1.22, -0.09], [0.1, 0.09, 0.1], "#F2C24A", "metal", D); S(L, [0, 0.98, 0.1], [0.18, 0.18, 0.14], "#FFF2C8", "lisse", D);
}
/** Poignées, pédales, selle dans le monde. */
export function prisesVelo(M: M4, ped = 0): { gG: V3; gD: V3; pG: V3; pD: V3; selle: V3 } { const [, y, z] = VELO.ped, r = VELO.maniv; return { gG: pt(M, [0.42, 1.2, 0.3]), gD: pt(M, [-0.42, 1.2, 0.3]), pG: pt(M, [0.21, y + r * Math.cos(ped) + 0.03, z + r * Math.sin(ped)]), pD: pt(M, [-0.21, y - r * Math.cos(ped) + 0.03, z - r * Math.sin(ped)]), selle: pt(M, VELO.selle) }; }

// ------------------------------------------------------------------ Machine à coudre, panneau, bulles, bouton
export function machine(L: ListeO, M: M4, T = 0): void {
  B(L, [0, 0.07, 0], [1.06, 0.14, 0.46], "#8A5A34", "bois", M); B(L, [0, 0.17, 0.02], [0.98, 0.07, 0.36], "#24303E", "lisse", M); B(L, [0.33, 0.42, 0], [0.24, 0.5, 0.26], "#24303E", "lisse", M); B(L, [-0.06, 0.66, 0], [0.86, 0.2, 0.22], "#24303E", "lisse", M); B(L, [-0.42, 0.52, 0], [0.18, 0.34, 0.2], "#24303E", "lisse", M); B(L, [-0.06, 0.66, 0.115], [0.62, 0.05, 0.01], "#F2C24A", "metal", M); TU(L, M, [-0.42, 0.36, 0], [-0.42, 0.2 + 0.03 * Math.sin(T * 20), 0], 0.03, CHROME, "metal");
  Y(L, [0.5, 0.6, 0], [0.32, 0.05, 0.32], "#C8CCD4", "metal", M, [0, 0, PI / 2]); Y(L, [0.54, 0.6, 0], [0.12, 0.08, 0.12], "#F2C24A", "metal", M, [0, 0, PI / 2]); Y(L, [0.14, 0.84, 0], [0.11, 0.17, 0.11], "#E2503A", "tissu", M); TU(L, M, [0.14, 0.88, 0], [-0.42, 0.72, 0.1], 0.012, "#E2503A", "tissu"); B(L, [-0.42, 0.21, 0.12], [0.44, 0.02, 0.4], "#F2A92A", "tissu", M, [0.06, 0, 0]);
}
/** Le panneau de la règle (face vers +z du repère `ry`) ; `r` = basculement ; `demain` : l'autre face. */
export function panneau(L: ListeO, p: V3, ry: number, o: { demain?: number; h?: number } = {}): void {
  const h = o.h ?? 2.72; cy(L, [p[0], p[1] + h / 2 + 0.6, p[2]], [0.15, h + 1.2, 0.15], "#5E646E", "metal", undefined, null, undefined, "poteau"); Y(L, [p[0], p[1] + 0.05, p[2]], [0.46, 0.1, 0.46], "#4A4E58", "metal"); S(L, [p[0], p[1] + h + 1.26, p[2]], [0.24, 0.24, 0.24], "#F2C24A", "metal");
  const M = tr(null, [p[0], p[1] + h, p[2]], [0, ry, 0]); B(L, [0, 0, 0], [2.1, 2.46, 0.2], "#E8E4DA", "tole", M); B(L, [0, 0, 0], [2.16, 0.1, 0.24], "#5E646E", "metal", tr(M, [0, 1.24, 0])); pq(L, [0, 0, 0.106], [2.0, 2.34], texRegle(), { M, rug: 0.5 }); pq(L, [0, 0, -0.106], [2.0, 2.34], o.demain ? texDemain() : texRegle(), { M, r: [0, PI, 0], rug: 0.5 });
}
/** Bulle de parole en volume, texte sur ses deux faces ; repère : son centre. */
export function bulle(L: ListeO, M: M4, texte: string, l = 1.3, c = "#FFFFFF", encre = "#1B2440"): void { const h = l * 0.5; B(L, [0, 0, 0], [l, h, 0.12], c, "lisse", M); B(L, [0, 0, 0], [l + 0.07, h + 0.07, 0.09], encre, "mat", M); B(L, [-l * 0.2, -h * 0.58, 0], [l * 0.17, l * 0.17, 0.1], c, "lisse", M, [0, 0, PI / 4]); pq(L, [0, 0, 0.0625], [l * 0.95, h * 0.92], texBulle(texte, c, encre), { M, rug: 0.5 }); pq(L, [0, 0, -0.0625], [l * 0.95, h * 0.92], texBulle(texte, c, encre), { M, r: [0, PI, 0], rug: 0.5 }); }
/** Le bouton de l'appel : une plaque ronde en émail rouge, vissée sur un pupitre de bois ; `a` = angle de vissage. */
export function bouton(L: ListeO, M: M4, a: number, k = 0): void {
  B(L, [0, -0.02, -0.06], [1.5, 1.02, 0.12], "#A8703E", "bois", M); B(L, [0, 0, -0.005], [1.36, 0.9, 0.02], "#8A5830", "bois", M); const D = tr(M, [0, 0, 0.05 - 0.03 * k], [0, 0, a]); Y(L, [0, 0, 0], [0.92, 0.09, 0.92], "#A8161C", "lisse", D, [PI / 2, 0, 0]); Y(L, [0, 0, 0.03], [0.86, 0.07, 0.86], "#E2262E", "lisse", D, [PI / 2, 0, 0]); pq(L, [0, 0, 0.068], [0.8, 0.8], texBouton(), { M: D, alpha: true, rug: 0.35 }); for (const s of [-1, 1]) for (const v of [-1, 1]) { Y(L, [s * 0.61, v * 0.38, 0.02], [0.09, 0.05, 0.09], "#E8D8A0", "metal", M, [PI / 2, 0, 0]); B(L, [s * 0.61, v * 0.38, 0.047], [0.07, 0.014, 0.01], "#6A5A2A", "mat", M, [0, 0, 0.6]); }
}

// ------------------------------------------------------------------ Les objets cassés de la file
export function grillePain(L: ListeO, M: M4, T = 0): void { B(L, [0, 0.2, 0], [0.62, 0.38, 0.36], "#E8E0D0", "lisse", M); B(L, [0, 0.03, 0], [0.64, 0.06, 0.38], "#3A3E48", "mat", M); for (const z of [-0.07, 0.07]) B(L, [0, 0.392, z], [0.44, 0.012, 0.06], "#2A2A30", "mat", M); for (let i = 0; i < 6; i++) TU(L, M, [0.06 * Math.sin(i * 2.2), 0.39 + i * 0.05, 0.07 + 0.05 * Math.cos(i * 2.2)], [0.06 * Math.sin((i + 1) * 2.2), 0.44 + i * 0.05, 0.07 + 0.05 * Math.cos((i + 1) * 2.2)], 0.022, "#9AA0AC", "metal"); B(L, [0.02, 0.76 + 0.02 * Math.sin(T * 9), 0.07], [0.26, 0.24, 0.06], "#8A5A2E", "papier", M, [0, 0, 0.3]); B(L, [0.33, 0.24, 0], [0.05, 0.06, 0.1], "#E2503A", "lisse", M); }
export function chaise3(L: ListeO, M: M4): void { B(L, [0, 0.5, 0], [0.6, 0.08, 0.56], "#E8A23A", "bois", M); for (const [x, z] of [[-0.25, 0.22], [-0.25, -0.22], [0.25, -0.22]]) B(L, [x, 0.25, z], [0.075, 0.48, 0.075], "#C8842A", "bois", M); B(L, [0.25, 0.43, 0.22], [0.075, 0.12, 0.075], "#C8842A", "bois", M, [0.1, 0, 0.1]); for (const x of [-0.25, 0.25]) B(L, [x, 0.86, -0.25], [0.07, 0.68, 0.07], "#C8842A", "bois", M); for (const y of [0.8, 1.05]) B(L, [0, y, -0.26], [0.5, 0.12, 0.05], "#E8A23A", "bois", M); }
export function poupee(L: ListeO, M: M4): void { S(L, [0, 0.62, 0], [0.32, 0.32, 0.3], "#F4D2B4", "tissu", M); for (let i = 0; i < 7; i++) S(L, [-0.15 + i * 0.05, 0.76, 0.0], [0.09, 0.16, 0.24], "#D8602A", "laine", M); for (const s of [-1, 1]) { S(L, [s * 0.19, 0.6, 0], [0.12, 0.26, 0.12], "#D8602A", "laine", M); S(L, [s * 0.06, 0.63, 0.145], [0.045, 0.05, 0.02], "#1E1A18", "lisse", M); } B(L, [0, 0.32, 0], [0.26, 0.34, 0.18], "#8A4AB0", "tissu", M); B(L, [0, 0.16, 0], [0.36, 0.12, 0.24], "#A86AD0", "tissu", M); for (const s of [-1, 1]) Y(L, [s * 0.07, 0.02, 0], [0.07, 0.24, 0.07], "#F4D2B4", "tissu", M); Y(L, [0.19, 0.4, 0], [0.065, 0.26, 0.065], "#F4D2B4", "tissu", M, [0, 0, 0.9]); TU(L, M, [-0.14, 0.44, 0], [-0.22, 0.28, 0.04], 0.012, "#FFFFFF", "tissu"); Y(L, [-0.24, 0.17, 0.05], [0.065, 0.24, 0.065], "#F4D2B4", "tissu", M, [0, 0, -0.3]); }
/** Parapluie retourné par le vent : manche en bas, baleines vers le ciel. */
export function parapluie(L: ListeO, M: M4): void { TU(L, M, [0, -0.5, 0], [0, 0.62, 0], 0.045, "#6A3E22", "bois"); TU(L, M, [0, -0.5, 0], [0.12, -0.6, 0], 0.05, "#6A3E22", "bois"); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4, r = 0.62, m = tr(M, [Math.sin(a) * r * 0.5, 0.82, Math.cos(a) * r * 0.5], [0, a, 0]); if (i !== 2) B(L, [0, 0, 0], [0.5, 0.03, 0.74], i % 2 ? "#E8407A" : "#FFD34A", "tissu", m, [-0.62, 0, 0]); TU(L, M, [0, 0.6, 0], [Math.sin(a) * r, 1.06, Math.cos(a) * r], 0.02, "#4A4E58", "metal"); } }
/** Sac de courses en papier, garni. Repère : milieu de la poignée. */
export function sacCourses(L: ListeO, M: M4, c = "#C89A5E", g = 0): void { B(L, [0, -0.5, 0], [0.5, 0.56, 0.3], c, "papier", M); for (const s of [-1, 1]) { TU(L, M, [s * 0.12, -0.24, 0.1], [s * 0.05, -0.02, 0.02], 0.03, "#7A5230", "tissu"); } TU(L, M, [-0.06, -0.01, 0.02], [0.06, -0.01, 0.02], 0.035, "#7A5230", "tissu"); for (let i = 0; i < 3; i++) Y(L, [-0.14 + i * 0.05, -0.1 + 0.03 * i, -0.06], [0.07, 0.4, 0.07], "#D89A4A", "papier", M, [0.1, 0, 0.16 - 0.1 * i]); for (let i = 0; i < 4; i++) S(L, [0.12 + 0.05 * (i % 2), -0.18 + 0.03 * i, 0.06 - 0.05 * i], [0.15, 0.15, 0.15], ["#D8303A", "#F2A92A", "#4E9A46", "#D8303A"][(i + g) % 4], "lisse", M); }
export function cartable(L: ListeO, M: M4): void { B(L, [0, 0, 0], [0.66, 0.5, 0.24], "#B8562E", "cuir", M); B(L, [0, 0.08, 0.13], [0.64, 0.3, 0.05], "#D8783E", "cuir", M); for (const s of [-1, 1]) { B(L, [s * 0.17, -0.06, 0.16], [0.06, 0.22, 0.03], "#7A3A1E", "cuir", M); B(L, [s * 0.17, -0.12, 0.18], [0.09, 0.07, 0.02], "#F2C24A", "metal", M); } TU(L, M, [-0.1, 0.27, 0], [0.1, 0.27, 0], 0.05, "#7A3A1E", "cuir"); }
export function compote(L: ListeO, M: M4, bouchon = 1): void { B(L, [0, 0, 0], [0.25, 0.32, 0.1], "#6AB04A", "lisse", M); S(L, [0, 0.02, 0.05], [0.14, 0.14, 0.05], "#E2503A", "lisse", M); Y(L, [0, 0.19, 0], [0.06, 0.08, 0.06], "#FFFFFF", "lisse", M); if (bouchon) Y(L, [0, 0.24, 0], [0.11, 0.07, 0.11], "#F2A92A", "lisse", M); }
export function gateau(L: ListeO, p: V3, T: number, allume: number): void {
  Y(L, [p[0], p[1] + 0.03, p[2]], [1.3, 0.05, 1.3], "#FFF8EC", "lisse"); Y(L, [p[0], p[1] + 0.22, p[2]], [1.12, 0.34, 1.12], "#F6C9D2", "papier"); Y(L, [p[0], p[1] + 0.4, p[2]], [1.16, 0.06, 1.16], "#FFFDF4", "papier"); for (let i = 0; i < 16; i++) { const a = (i * PI) / 8; S(L, [p[0] + Math.sin(a) * 0.56, p[1] + 0.42, p[2] + Math.cos(a) * 0.56], [0.13, 0.12, 0.13], i % 2 ? "#D8303A" : "#FFFDF4", "lisse"); }
  for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 0.09 + 0.36 * Math.sqrt((i + 0.5) / 24), x = p[0] + Math.sin(a) * r, z = p[2] + Math.cos(a) * r * 0.9; if (z > p[2] + 0.2 && Math.abs(x - p[0]) < 0.34) continue; Y(L, [x, p[1] + 0.52, z], [0.035, 0.2, 0.035], ["#2FA08E", "#F2A92A", "#5A8AE0"][i % 3], "lisse"); const f = allume * (0.85 + 0.15 * Math.sin(T * 13 + i)); if (f > 0.05) S(L, [x, p[1] + 0.66 + 0.01 * Math.sin(T * 17 + i), z], [0.055 * f, 0.1 * f, 0.055 * f], "#FFC24A", "lum", null, undefined, 1.35); }
}
/** Lacets énormes d'une chaussure (repère du pied) ; `n` 0..1 = noués. */
export function lacets(L: ListeO, P: M4, T: number, n: number, c = "#FFFFFF"): void { for (let i = 0; i < 3; i++) B(L, [0, 0.045 - i * 0.012, 0.06 + i * 0.09], [0.36, 0.045, 0.055], c, "tissu", P, [0, i % 2 ? 0.25 : -0.25, 0]); for (const s of [-1, 1]) { const v = 0.04 * Math.sin(T * 5 + s); for (let i = 0; i < 4; i++) { const u = i / 4, w = (i + 1) / 4, f = (k: number): V3 => (n > 0.5 ? [s * 0.34 * Math.sin(PI * k * 0.92), 0.08 + 0.16 * Math.sin(PI * k) + v * k, 0.12 - 0.12 * k] : [s * (0.1 + 0.34 * k), 0.07 - 0.17 * k, 0.12 + 0.3 * k * (0.6 + 0.4 * s) + v * k]); TU(L, P, f(u), f(w), 0.055, c, "tissu"); } } S(L, [0, 0.085, 0.12], [0.13, 0.1, 0.1], c, "tissu", P); }

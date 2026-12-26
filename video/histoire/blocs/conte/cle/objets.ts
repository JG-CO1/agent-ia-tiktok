/** « Règle n°38 » (regle-cle) — LA PORTE (une seule démarche, son battant, sa boîte aux lettres), ses cousines, les mains, la clé, le radiateur en fonte, le panneau, les cartons, la maison qui se déplie. PUR. */
import * as THREE from "three";
import type { Fam } from "../atelier/dessin";
import { pt, tr, type M4, type Sq } from "../fleurs/poses";
import { teinte } from "./couleurs";
import { PI, alea, borne, k01, lisse, mel, type V3 } from "./histoire";
import { bx, cy, pq, sp, tube, type ListeO } from "./outils";
import { texBruit, texCarton, texCoeur, texDemain, texPlaque, texRegle, texToilettes } from "./toile";

export type { M4, Sq };
export { pt, tr };
export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, false);
export const Y = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, false);
export const S = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => sp(L, p, s, c, k, r, M, lum);
/** Tube dans un repère. */
export const TU = (L: ListeO, M: M4 | null, a: V3, b: V3, e: number, c: string, k: Fam = "lisse", lum?: number): void => (M ? tube(L, pt(M, a), pt(M, b), e * Math.hypot(M.elements[0], M.elements[1], M.elements[2]), c, k, lum) : tube(L, a, b, e, c, k, lum));
export const m3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
/** Mélange de deux repères : un objet passe d'une main à l'autre sans saut. */
export function melM(a: M4, b: M4, k: number): M4 { if (k <= 0) return a; if (k >= 1) return b; const p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(), P = new THREE.Vector3(), Q = new THREE.Quaternion(), R = new THREE.Vector3(); a.decompose(p, q, s); b.decompose(P, Q, R); return new THREE.Matrix4().compose(p.lerp(P, k), q.slerp(Q, k), s.lerp(R, k)); }
const frac = (x: number): number => x - Math.floor(x);

// ------------------------------------------------------------------ LA DÉMARCHE (la seule : porte bleue, portail, toilettes, maison)
/** `s` = distance parcourue (u), `v` = vitesse, `n` = longueur d'un pas. Le pied d'appui reste fixe au sol ; le corps bascule au-dessus de lui, l'autre côté passe devant. */
export type Allure = { g: [number, number]; d: [number, number]; roulis: number; lacet: number; haut: number; a: number };
export function demarche(s: number, v: number, n = 0.52, fort = 1): Allure {
  const a = lisse(borne(v / 0.6)), u = s / (2 * n);
  const pied = (dec: number): [number, number] => { const q = frac(u + dec); if (q < 0.5) return [n * (0.5 - 2 * q) * a, 0]; const w = (q - 0.5) * 2; return [n * (lisse(w) - 0.5) * a, Math.sin(PI * w) * 0.36 * n * a]; };
  const q = frac(u), r = Math.sin(2 * PI * q); return { g: pied(0), d: pied(0.5), roulis: -0.12 * a * r * fort, lacet: -0.17 * a * Math.cos(2 * PI * q) * fort, haut: 0.1 * a * Math.abs(r) * fort, a };
}

// ------------------------------------------------------------------ LA PORTE
/** Battant (largeur, hauteur), hauteur du seuil au-dessus du sol, montants. */
export const LW = 1.56, LH = 3.0, PY = 0.32, JW = 0.19, PH = PY + 0.1 + LH + 0.3, PLARG = LW + 2 * JW;
const BLEU = "#1F74D6", BLEUC = "#3E92EC", BLEUF = "#165AB0", CADRE = "#FFF0D0", BOIS = "#C98A4B", LAITON = "#F0B440";
export type EtatPorte = { p: V3; ry: number; /** démarche */ al?: Allure; /** penchée sur le côté, en avant ; tassée (0..1) */ rz?: number; rx?: number; tasse?: number; /** battant (rad, vers l'intérieur) */ ouv?: number; /** clapet de la boîte aux lettres 0..1 */ boite?: number; /** sonnette enfoncée 0..1 */ presse?: number; cle?: boolean; algue?: boolean; /** encastrée dans un mur : pas de pieds */ mur?: boolean; ech?: number; T?: number; plateau?: number; bal?: number };
/** Repère du corps de la porte (origine : milieu du seuil, y = 0 en bas du cadre). */
export function corpsPorte(q: EtatPorte): { base: M4; corps: M4 } {
  const a = q.al, base = tr(null, q.p, [0, q.ry, 0], q.ech ?? 1), ta = q.tasse ?? 0;
  return { base, corps: tr(base, [-0.3 * ((a?.roulis ?? 0) + (q.rz ?? 0)), (q.mur ? 0 : PY) + (a?.haut ?? 0) - 0.13 * ta, 0], [q.rx ?? 0, a?.lacet ?? 0, (a?.roulis ?? 0) + (q.rz ?? 0)], [1, 1 - 0.03 * ta, 1]) };
}
/** Repère du battant (charnière) et point de la poignée, de la sonnette, de la serrure. */
export const battant = (M: M4, ouv = 0): M4 => tr(M, [-LW / 2, 0.1, 0.03], [0, ouv, 0]);
export const POIGNEE: V3 = [LW - 0.2, 1.52, 0.2], SERRURE: V3 = [LW - 0.2, 1.2, 0.09], SONNETTE: V3 = [LW / 2 + JW / 2, 1.98, 0.17];
const ECL: Array<[number, number, number, number]> = [[0.1, 2.72, 0.13, 0.17], [1.42, 2.3, 0.12, 0.22], [0.76, 1.62, 0.1, 0.3], [0.12, 1.02, 0.1, 0.13], [1.46, 0.74, 0.11, 0.16], [0.3, 0.12, 0.2, 0.09], [1.18, 0.14, 0.24, 0.1], [0.42, 2.42, 0.12, 0.07], [1.1, 1.9, 0.09, 0.13], [0.36, 0.78, 0.08, 0.11], [1.06, 2.86, 0.16, 0.07], [0.09, 1.86, 0.08, 0.15], [1.16, 0.62, 0.12, 0.07]];
/** Un pied de bois tourné : cheville reliée au cadre, boule, semelle au sol. */
function piedBois(L: ListeO, base: M4, corps: M4, x: number, off: number, h: number, c = BOIS): void {
  const haut = pt(corps, [x, 0.03, 0]), cheville = pt(base, [x, h + 0.17, off]); tube(L, haut, cheville, 0.17, c, "bois");
  S(L, [x, h + 0.105, off + 0.1], [0.34, 0.22, 0.52], c, "bois", base); B(L, [x, h + 0.022, off + 0.1], [0.27, 0.042, 0.44], teinte(c, 0.62), "bois", base); Y(L, [x, h + 0.2, off], [0.235, 0.05, 0.235], teinte(c, 1.18), "bois", base); S(L, [x, h + 0.15, off + 0.3], [0.1, 0.05, 0.08], "#F2D6A8", "sans", base);
}
export function porteBleue(L: ListeO, q: EtatPorte): M4 {
  const { base, corps: M } = corpsPorte(q), ouv = q.ouv ?? 0, a = q.al, nom = q.mur ? false : "porte bleue", X = LW / 2 + JW / 2;
  if (!q.mur) { piedBois(L, base, M, 0.6, a?.g[0] ?? 0, a?.g[1] ?? 0); piedBois(L, base, M, -0.6, a?.d[0] ?? 0, a?.d[1] ?? 0); }
  // le cadre, sa peinture crème écaillée
  bx(L, [0, 0.05, 0.02], [PLARG, 0.1, 0.4], "#B87A40", "bois", undefined, M, undefined, false); for (const s of [-1, 1]) bx(L, [s * X, 0.1 + LH / 2, 0], [JW, LH, 0.32], CADRE, "bois", undefined, M, undefined, nom); bx(L, [0, 0.1 + LH + 0.1, 0], [PLARG, 0.2, 0.34], CADRE, "bois", undefined, M, undefined, false); B(L, [0, 0.1 + LH + 0.24, 0.03], [PLARG + 0.16, 0.09, 0.44], "#FFF9E6", "bois", M);
  for (const [x, y, w, h] of [[-X, 0.5, 0.1, 0.2], [X, 0.36, 0.12, 0.26], [-X - 0.02, 2.5, 0.09, 0.16], [X + 0.02, 2.75, 0.1, 0.12], [0.5, LH + 0.2, 0.2, 0.09]]) B(L, [x, y, 0.163], [w, h, 0.012], "#C08A52", "bois", M, [0, 0, 0.12]);
  B(L, [0, LH + 0.21, 0.18], [0.44, 0.27, 0.03], "#FFFFFF", "lisse", M); pq(L, [0, LH + 0.21, 0.2], [0.4, 0.24], texPlaque("7"), { M, rug: 0.4 });
  // le battant
  const V = battant(M, ouv); bx(L, [LW / 2, LH / 2, 0], [LW - 0.03, LH - 0.03, 0.13], BLEU, "bois", undefined, V, undefined, ouv > 0.02 || q.mur ? false : nom);
  for (const z of [0.068, -0.068]) { const f = Math.sign(z); for (const s of [-1, 1]) for (const [y, h] of [[2.2, 1.16], [0.86, 0.56]]) { const x = LW / 2 + s * 0.36; B(L, [x, y, z], [0.58, h, 0.03], BLEUF, "bois", V); B(L, [x, y, z + f * 0.012], [0.48, h - 0.1, 0.03], BLEUC, "bois", V); B(L, [x, y, z + f * 0.024], [0.36, h - 0.24, 0.03], BLEU, "bois", V); } S(L, [POIGNEE[0], POIGNEE[1], f * 0.19], [0.21, 0.21, 0.17], LAITON, "metal", V); Y(L, [POIGNEE[0], POIGNEE[1], f * 0.09], [0.15, 0.07, 0.15], "#C8882A", "metal", V, [PI / 2, 0, 0]); }
  for (const [x, y, w, h] of ECL) { B(L, [x, y, 0.07], [w + 0.05, h + 0.045, 0.012], "#9CCBF6", "sans", V, [0, 0, 0.35 * (alea(x * 9 + y) - 0.5)]); B(L, [x + 0.008, y - 0.006, 0.077], [w, h, 0.012], "#D2A266", "bois", V, [0, 0, 0.5 * (alea(x * 5 + y) - 0.5)]); }
  // la boîte aux lettres : plaque de laiton, fente, clapet
  const by = 1.31, xb = LW / 2 - 0.13; B(L, [xb, by, 0.08], [0.72, 0.25, 0.04], LAITON, "metal", V); B(L, [xb, by - 0.01, 0.1], [0.56, 0.13, 0.015], "#2A1C14", "sans", V); { const C = tr(V, [xb, by + 0.065, 0.118], [-1.15 * (q.boite ?? 0), 0, 0]); B(L, [0, -0.07, 0], [0.58, 0.15, 0.028], "#FFD06A", "metal", C); B(L, [0, -0.12, 0.02], [0.2, 0.025, 0.02], "#B8741E", "metal", C); }
  // la serrure (et la clé)
  B(L, [SERRURE[0], SERRURE[1], 0.076], [0.15, 0.27, 0.03], "#D89A32", "metal", V); S(L, [SERRURE[0], SERRURE[1] + 0.03, 0.09], [0.065, 0.065, 0.02], "#1C1410", "sans", V); B(L, [SERRURE[0], SERRURE[1] - 0.03, 0.091], [0.034, 0.09, 0.012], "#1C1410", "sans", V);
  if (q.cle) cle(L, tr(V, [SERRURE[0], SERRURE[1] + 0.03, 0.1], [0, PI / 2, 0.05 + (q.bal ?? 0)]), { algue: q.algue, T: q.T });
  // la sonnette : rosace de laiton, bouton de porcelaine
  { const [x, y, z] = SONNETTE; Y(L, [x, y, z], [0.19, 0.05, 0.19], LAITON, "metal", M, [PI / 2, 0, 0]); Y(L, [x, y, z + 0.03], [0.145, 0.03, 0.145], "#FFD884", "metal", M, [PI / 2, 0, 0]); S(L, [x, y, z + 0.055 - 0.028 * (q.presse ?? 0)], [0.095, 0.095, 0.075], "#FFFDF6", "lisse", M); }
  // tout en bas, à hauteur d'enfant : le cœur gravé
  pq(L, [LW / 2, 0.36, 0.0795], [0.42, 0.42], texCoeur(), { M: V, alpha: true, rug: 0.8 });
  if (q.plateau) { const P = tr(V, [POIGNEE[0] - 0.02, POIGNEE[1] + 0.13, 0.3], [0.02, 0, 0.03]); plateau(L, P); }
  return M;
}
/** La porte des toilettes de l'école : blanche et verte d'eau, très digne ; petit sac à main au bouton, papier coincé sous le pied. */
export function porteToilettes(L: ListeO, q: EtatPorte): M4 {
  const { base, corps: M } = corpsPorte(q), a = q.al, X = LW / 2 + JW / 2, T = q.T ?? 0; piedBois(L, base, M, 0.6, a?.g[0] ?? 0, a?.g[1] ?? 0, "#A86A3E"); piedBois(L, base, M, -0.6, a?.d[0] ?? 0, a?.d[1] ?? 0, "#A86A3E");
  B(L, [0, 0.05, 0.02], [PLARG, 0.1, 0.4], "#2F8C98", "bois", M); for (const s of [-1, 1]) bx(L, [s * X, 0.1 + LH / 2, 0], [JW, LH, 0.32], "#5CC0B4", "bois", undefined, M, undefined, "porte des toilettes"); B(L, [0, 0.1 + LH + 0.1, 0], [PLARG, 0.2, 0.34], "#5CC0B4", "bois", M);
  const V = battant(M, q.ouv ?? 0); bx(L, [LW / 2, LH / 2, 0], [LW - 0.03, LH - 0.03, 0.13], "#FFFDF4", "bois", undefined, V, undefined, "porte des toilettes"); B(L, [LW / 2, 0.42, 0.07], [LW - 0.2, 0.5, 0.03], "#DCEDE6", "bois", V); for (let i = 0; i < 6; i++) B(L, [LW / 2, 0.26 + i * 0.065, 0.085], [LW - 0.4, 0.03, 0.02], "#A8CFC6", "bois", V);
  B(L, [LW / 2, 2.05, 0.07], [0.78, 0.96, 0.02], "#FFFFFF", "lisse", V); pq(L, [LW / 2, 2.05, 0.083], [0.72, 0.9], texToilettes(), { M: V, rug: 0.5 });
  Y(L, [POIGNEE[0], 1.2, 0.09], [0.2, 0.05, 0.2], "#D8DEE8", "metal", V, [PI / 2, 0, 0]); B(L, [POIGNEE[0], 1.2, 0.12], [0.05, 0.13, 0.03], "#E2503A", "lisse", V); S(L, [POIGNEE[0], 1.5, 0.19], [0.2, 0.2, 0.17], "#E6EAF0", "metal", V);
  // le petit sac à main, pendu au bouton
  { const P = tr(V, [POIGNEE[0], 1.5, 0.22], [0, 0, (q.bal ?? 0) * 1.4 + 0.04 * Math.sin(T * 2.2)]); for (const s of [-1, 1]) TU(L, P, [s * 0.015, 0.05, 0.03], [s * 0.2, -0.34, 0.05], 0.045, "#8E1E32", "cuir"); B(L, [0, -0.56, 0.06], [0.58, 0.44, 0.2], "#D83A4E", "cuir", P); B(L, [0, -0.42, 0.17], [0.6, 0.2, 0.03], "#B8283C", "cuir", P); S(L, [0, -0.52, 0.2], [0.09, 0.09, 0.05], LAITON, "metal", P); }
  { const f = a?.d[0] ?? 0, h = a?.d[1] ?? 0; for (let i = 0; i < 4; i++) B(L, [-0.6 - 0.02 * i, 0.016 + 0.4 * h * Math.exp(-i) + 0.012 * (i % 2), f - 0.28 - i * 0.24], [0.2, 0.014, 0.25], i % 2 ? "#FFFFFF" : "#F2F0EA", "papier", base, [0.05 * Math.sin(i + T * 3), 0.1 * Math.sin(i * 2), 0]); }
  return M;
}
/** Un portail de jardin, tout rouillé, qui attend au coin de la rue. */
export function portail(L: ListeO, q: EtatPorte): M4 {
  const { base, corps: M } = corpsPorte(q), a = q.al, C = "#3E9A5C"; piedBois(L, base, M, 0.6, a?.g[0] ?? 0, a?.g[1] ?? 0, "#4A5A50"); piedBois(L, base, M, -0.6, a?.d[0] ?? 0, a?.d[1] ?? 0, "#4A5A50");
  for (const s of [-1, 1]) { bx(L, [s * 0.88, 1.05, 0], [0.16, 2.1, 0.18], C, "tole", undefined, M, undefined, "portail"); S(L, [s * 0.88, 2.2, 0], [0.24, 0.24, 0.24], "#F2C24A", "metal", M); }
  const V = tr(M, [-0.8, 0.1, 0], [0, q.ouv ?? 0, 0]); for (const y of [0.14, 1.1]) B(L, [0.8, y, 0], [1.56, 0.1, 0.09], C, "tole", V); for (let i = 0; i < 7; i++) { const x = 0.12 + i * 0.227, h = 1.42 + 0.34 * Math.sin((i / 6) * PI); B(L, [x, h / 2, 0], [0.075, h, 0.07], teinte(C, i % 2 ? 1.12 : 0.94), "tole", V); S(L, [x, h + 0.06, 0], [0.12, 0.18, 0.1], "#F2C24A", "metal", V); } B(L, [1.42, 0.98, 0.07], [0.14, 0.22, 0.06], "#8A6A3A", "metal", V);
  B(L, [0.8, 0.66, 0.06], [0.62, 0.36, 0.03], "#FFF8E6", "tole", V); pq(L, [0.8, 0.66, 0.08], [0.56, 0.3], texPlaque("CHIEN GENTIL", "#FFF8E6", "#2A3A30", 420, 220), { M: V, rug: 0.7 }); for (let i = 0; i < 6; i++) S(L, [0.2 + i * 0.24, 0.3 + 0.2 * alea(i + 3), 0.07], [0.26, 0.2, 0.12], i % 2 ? "#4FA04A" : "#6AB85A", "mat", V);
  return M;
}

// ------------------------------------------------------------------ La clé
/** Clé de laiton : l'axe x du repère va de la serrure (0) vers l'anneau. `algue` : elle sort du canal. */
export function cle(L: ListeO, M: M4, o: { algue?: boolean; T?: number; s?: number } = {}): void {
  const s = o.s ?? 1, N = tr(M, [0, 0, 0], [0, 0, 0], s), c = "#FFC23E", d = "#C98A22";
  B(L, [-0.2, 0, 0], [0.52, 0.055, 0.05], c, "metal", N); B(L, [-0.4, -0.075, 0], [0.07, 0.11, 0.035], c, "metal", N); B(L, [-0.29, -0.062, 0], [0.05, 0.085, 0.035], c, "metal", N); Y(L, [0.05, 0, 0], [0.09, 0.04, 0.09], d, "metal", N, [0, 0, PI / 2]);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; B(L, [0.2 + 0.115 * Math.cos(a), 0.115 * Math.sin(a), 0], [0.048, 0.072, 0.05], i % 3 ? c : "#FFDC86", "metal", N, [0, 0, a]); }
  TU(L, N, [0.3, -0.05, 0], [0.32, -0.2, 0.01], 0.02, "#E8E4DA", "tissu"); B(L, [0.33, -0.33, 0.01], [0.15, 0.26, 0.035], "#E2503A", "cuir", N, [0, 0, 0.12]); S(L, [0.325, -0.28, 0.032], [0.06, 0.06, 0.01], "#FFF1D2", "sans", N);
  if (o.algue) { const T = o.T ?? 0; for (let k = 0; k < 3; k++) { let q: V3 = [0.12 + 0.09 * k, k === 1 ? 0.1 : -0.08, 0.035]; for (let i = 0; i < 6; i++) { const n: V3 = [q[0] + 0.035 * Math.sin(i * 1.3 + k * 2 + T * 1.6), q[1] - 0.1, q[2] + 0.012 * Math.cos(i + k)]; TU(L, N, q, n, 0.06 - 0.006 * i, i % 2 ? "#2F9A4E" : "#4FB85A", "lisse"); if (i % 2) S(L, [n[0] + 0.035, n[1] + 0.04, n[2]], [0.08, 0.06, 0.025], "#58C066", "lisse", N, [0, 0, 0.6]); q = n; } } }
}

// ------------------------------------------------------------------ Les mains
/** Retire la main de base d'un personnage (bloc et pouce) : on la redessine en détail. */
export function sansMain(L: ListeO, K: M4, s: 1 | -1): void {
  const P = [pt(K, [0, -0.43, 0.01]), pt(K, [-s * 0.13, -0.4, 0.19])];
  for (let i = L.b.length - 1, n = 0; i >= 0 && n < 2; i--) { const b = L.b[i]; if (b.k !== "peau") continue; const e = b.m.elements; if (P.some((p) => Math.abs(p[0] - e[12]) + Math.abs(p[1] - e[13]) + Math.abs(p[2] - e[14]) < 1e-3)) { L.b.splice(i, 1); n++; } }
}
/** `plie` : doigts repliés 0..1 (index, majeur, annulaire, auriculaire) ; `ec` : écartés ; `pouce` 0 = ouvert, 1 = refermé ; `gros` : doigts un peu plus larges. */
export type Main = { plie?: number | number[]; ec?: number; pouce?: number; gros?: number };
const XF = [0.118, 0.039, -0.04, -0.118], LF = [0.215, 0.245, 0.225, 0.18];
export function main(L: ListeO, K: M4, s: 1 | -1, peau: string, o: Main = {}): void {
  const w = 0.073 + (o.gros ?? 0), plie = (i: number) => (Array.isArray(o.plie) ? o.plie[i] : (o.plie ?? 0.2)); B(L, [0, -0.435, 0.01], [0.325, 0.185, 0.29], peau, "peau", K);
  const doigt = (F: M4, l: number, l2: number, pli: number, W: number) => { const G = tr(F, [0, -l, 0], [pli, 0, 0]); B(L, [0, -l / 2 + 0.008, 0], [W, l + 0.022, W + 0.018], peau, "peau", F); B(L, [0, -l2 / 2 + 0.008, 0], [W * 0.97, l2 + 0.022, W + 0.016], peau, "peau", G); };
  for (let i = 0; i < 4; i++) { const p = plie(i); doigt(tr(K, [-s * XF[i], -0.522, 0.015], [-1.2 * p, 0, s * (o.ec ?? 0.05) * (i - 1.5)]), LF[i] * 0.52, LF[i] * 0.5, -1.05 * p, w); }
  const t = o.pouce ?? 0.3; doigt(tr(K, [-s * 0.15, -0.39, 0.09], [-0.55 - 0.55 * t, 0, -s * mel(0.85, 0.05, t)], undefined, "YXZ"), 0.115, 0.1, -0.25 - 0.5 * t, w + 0.012);
}
/** Les deux mains d'un personnage (à appeler dans `plus`, juste après le dessin du corps). */
export function mains(L: ListeO, sq: Sq, peau: string, g: Main = {}, d: Main = {}): void { sansMain(L, sq.coudeG, 1); sansMain(L, sq.coudeD, -1); main(L, sq.coudeG, 1, peau, g); main(L, sq.coudeD, -1, peau, d); }
/** Point du monde au creux de la main (objet tenu). */
export const creux = (sq: Sq, cote: "g" | "d", p: V3 = [0, 0, 0]): V3 => pt(cote === "g" ? sq.coudeG : sq.coudeD, [p[0], -0.56 + p[1], 0.14 + p[2]]);

// ------------------------------------------------------------------ Petits objets
export function plateau(L: ListeO, M: M4): void {
  B(L, [0, 0, 0], [1.1, 0.05, 0.72], "#F28A2E", "lisse", M); for (const s of [-1, 1]) { B(L, [s * 0.54, 0.04, 0], [0.05, 0.08, 0.74], "#D8721E", "lisse", M); B(L, [0, 0.04, s * 0.35], [1.1, 0.08, 0.05], "#D8721E", "lisse", M); }
  Y(L, [-0.2, 0.05, 0.02], [0.52, 0.05, 0.52], "#FFFDF4", "lisse", M); for (let i = 0; i < 6; i++) S(L, [-0.2 + 0.1 * Math.sin(i * 1.05), 0.11 + 0.03 * (i % 2), 0.02 + 0.1 * Math.cos(i * 1.05)], [0.16, 0.13, 0.16], i % 2 ? "#F6D27A" : "#F2C24A", "mat", M); S(L, [-0.32, 0.12, 0.1], [0.12, 0.1, 0.12], "#D8402E", "mat", M); Y(L, [0.33, 0.13, -0.16], [0.17, 0.23, 0.17], "#8FD0F4", "lisse", M); S(L, [0.36, 0.1, 0.16], [0.2, 0.18, 0.2], "#E2402E", "lisse", M); B(L, [0.36, 0.2, 0.16], [0.02, 0.06, 0.02], "#5A7A2A", "mat", M);
}
/** Carton de déménagement : inscription à la main, ruban brun, rabats ouverts si `o` > 0. */
export function carton(L: ListeO, p: V3, s: V3, ry = 0, texte = "", o = 0, nom: string | false = "carton"): void {
  const M = tr(null, p, [0, ry, 0]), c = ["#D8A468", "#CF985A", "#E0B078"][Math.floor(Math.abs(p[0] * 7 + p[1] * 3 + p[2] * 5)) % 3]; bx(L, [0, s[1] / 2, 0], s, c, "papier", undefined, M, undefined, nom);
  B(L, [0, s[1] / 2, s[2] / 2 + 0.006], [0.15, s[1] + 0.005, 0.012], "#B8783A", "papier", M); if (o <= 0) B(L, [0, s[1] + 0.006, 0], [0.15, 0.012, s[2] + 0.01], "#B8783A", "papier", M);
  else { B(L, [0, s[1] + 0.004, 0], [s[0] - 0.1, 0.012, s[2] - 0.1], "#6A4426", "sans", M); for (const q of [-1, 1]) { const F = tr(M, [q * s[0] / 2, s[1], 0], [0, 0, -q * mel(1.5, 0.55, o)]); B(L, [q * 0.2, 0, 0], [0.42, 0.03, s[2] - 0.02], teinte(c, 1.06), "papier", F); } const F = tr(M, [0, s[1], s[2] / 2], [mel(0, 1.05, o), 0, 0]); B(L, [0, 0, 0.17], [s[0] - 0.04, 0.03, 0.34], teinte(c, 0.95), "papier", F); }
  if (texte) pq(L, [0, s[1] * 0.62, s[2] / 2 + 0.018], [Math.min(s[0] * 0.8, 1.0), Math.min(s[0] * 0.8, 1.0) * 0.39], texCarton(texte), { M, alpha: true, rug: 0.9 });
}
/** Le radiateur en fonte : colonnes rondes, pieds de lion, robinet de laiton ; il tressaille quand il claque (`k`). */
export function fonte(L: ListeO, M0: M4, l = 1.62, h = 1.3, k = 0, T = 0): void {
  const M = tr(M0, [0.012 * k * Math.sin(T * 130), 0.012 * k * Math.abs(Math.sin(T * 90)), 0]), n = 7, w = l / n, c = "#4E7C8C", c2 = "#6A9CAC";
  bx(L, [0, 0.12 + h / 2, 0], [l - 0.1, h - 0.16, 0.16], "#38606E", "metal", undefined, M, undefined, "radiateur"); for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * w; for (const z of [-0.12, 0.12]) { Y(L, [x, 0.14 + h / 2, z], [w * 0.8, h - 0.2, 0.17], i % 2 ? c : c2, "lisse", M); S(L, [x, h + 0.03, z], [w * 0.92, 0.17, 0.2], c2, "lisse", M); S(L, [x, 0.24, z], [w * 0.92, 0.17, 0.2], c, "lisse", M); } B(L, [x, h + 0.06, 0], [w * 0.8, 0.1, 0.3], i % 2 ? c2 : c, "lisse", M); }
  for (const s of [-1, 1]) for (const z of [-0.12, 0.12]) { B(L, [s * (l / 2 - 0.13), 0.1, z], [0.13, 0.2, 0.13], "#38606E", "lisse", M); S(L, [s * (l / 2 - 0.13), 0.045, z + 0.05], [0.2, 0.09, 0.22], "#38606E", "lisse", M); }
  TU(L, M, [l / 2 - 0.05, 0.3, 0], [l / 2 + 0.2, 0.3, 0], 0.09, "#C8882A", "metal"); TU(L, M, [l / 2 + 0.2, 0.36, 0], [l / 2 + 0.2, 0.0, 0], 0.09, "#C8882A", "metal"); Y(L, [l / 2 + 0.2, 0.44, 0], [0.21, 0.1, 0.21], "#D8402E", "lisse", M);
}
/** Le petit mot « clac » / « toc » qui saute près de la chose qui sonne ; face à la caméra, jamais clignotant (il monte et s'efface). */
export function motBruit(L: ListeO, T: number, t0: number, p: V3, cam: V3, l: string, o: { s?: number; dx?: number; duree?: number; encre?: string } = {}): void {
  const d = o.duree ?? 0.62, u = (T - t0) / d; if (u < 0 || u > 1) return; const k = lisse(borne(u / 0.14)) * (1 - k01(u, 0.7, 1)), s = (o.s ?? 1) * mel(0.6, 1, lisse(borne(u / 0.18))), ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  pq(L, [p[0] + (o.dx ?? 0) * Math.cos(ry), p[1] + 0.32 * u, p[2] - (o.dx ?? 0) * Math.sin(ry)], [1.1 * s, 0.55 * s], texBruit(l, o.encre), { r: [0, ry, 0.08], alpha: true, opac: k, brut: 1 });
}
/** Le panneau de la règle ; `demain` 0..1 : il se retourne sur celui de demain. */
export function panneau(L: ListeO, p: V3, ry: number, demain = 0, h = 2.05): void {
  const M = tr(null, p, [0, ry, 0]); cy(L, [0, (h + 1.2) / 2, -0.12], [0.15, h + 1.2, 0.15], "#46546E", "metal", undefined, M, undefined, "poteau"); Y(L, [0, 0.05, -0.12], [0.5, 0.1, 0.5], "#46546E", "metal", M); const A = tr(M, [0, h + 1.02, 0], [0, PI * lisse(demain), 0]);
  B(L, [0, 0, 0], [1.96, 2.28, 0.1], "#1B2440", "tole", A); pq(L, [0, 0, 0.056], [1.86, 2.18], texRegle(), { M: A, rug: 0.55 }); pq(L, [0, 0, -0.056], [1.86, 2.18], texDemain(), { M: A, r: [0, PI, 0], rug: 0.55 });
}
/** Poubelle de rue à couvercle. */
export function poubelle(L: ListeO, p: V3): void { const M = tr(null, p); cy(L, [0, 0.52, 0], [0.86, 1.04, 0.86], "#5E8A72", "tole", undefined, M, undefined, "poubelle"); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; B(L, [Math.sin(a) * 0.435, 0.52, Math.cos(a) * 0.435], [0.09, 0.86, 0.04], "#4A7260", "tole", M, [0, a, 0]); } Y(L, [0, 1.06, 0], [0.96, 0.09, 0.96], "#3E6252", "tole", M); Y(L, [0, 1.108, 0], [0.74, 0.02, 0.74], "#1E2A26", "sans", M); }

// ------------------------------------------------------------------ L'ANCIENNE MAISON, qui se déplie derrière sa porte
/** Hauteurs : rez, étage, toit ; largeur, profondeur. */
export const ML = 5.6, MPR = 3.4, MH = 2.95, FENP: V3 = [1.45, PY + 0.12 + MH + 0.6 + 1.42, -0.2];
export type EtatMaison = { p: V3; ry: number; al: Allure; cap: number; k: number; T: number; volet: number; ech?: number; lum?: number; rideau?: boolean; /** pieds déjà sortis (0..1) */ pieds?: number };
/** Repère de la maison (sol, face avant vers +z ; la porte bleue est au milieu de la façade). */
export function repereMaison(q: EtatMaison): { base: M4; M: M4 } { const e = q.ech ?? 1, base = tr(null, q.p, [0, q.cap, 0], e), a = q.al; return { base, M: tr(null, [q.p[0], q.p[1] + a.haut * 1.6 * e, q.p[2]], [0, q.ry + a.lacet * 0.35, a.roulis * 0.42], e, "YXZ") }; }
/** Un battement 0..1 avec un léger dépassement (dépliage). */
const saute = (k: number): number => { const x = borne(k); return x >= 1 ? 1 : 1 - (1 - x) ** 3 * Math.cos(x * 5.2) * 1; };
/** `k` 0..1 : rez-de-chaussée, étage, toit, cheminée, jardin, l'un après l'autre. Les fenêtres s'allument en douceur, une fois. */
export function maisonBleue(L: ListeO, q: EtatMaison): M4 {
  const { base, M } = repereMaison(q), K = (a: number, b: number) => saute(borne((q.k - a) / (b - a))), a = q.al, z = -0.2, lum = q.lum ?? 1, MUR = "#F6B07E", MUR2 = "#F9C296", y0 = PY + 0.02, W = ML, D = MPR, sol = K(0, 0.12);
  if (q.k <= 0) return M;
  // plancher et grands pieds de bois
  B(L, [0, y0 + 0.02, z - D / 2], [W * sol, 0.2, D * sol], "#A8683A", "bois", M); if ((q.pieds ?? 1) > 0.02) for (const s of [-1, 1]) for (const zz of [-0.75, -2.7]) { const f = (zz > -1.5 ? (s > 0 ? a.g : a.d) : s > 0 ? a.d : a.g), x = s * (W / 2 - 0.55) * sol, H = pt(M, [x, y0, zz]), P0 = pt(M, [x, 0, zz]), g = q.ech ?? 1, P: V3 = [P0[0] + Math.sin(q.cap) * f[0] * 1.5 * g, q.p[1] + (f[1] * 1.6 + 0.2) * g, P0[2] + Math.cos(q.cap) * f[0] * 1.5 * g]; TU(L, null, H, P, 0.3 * g, "#C98A4B", "bois"); const F = tr(null, [P[0], q.p[1] + f[1] * 1.6 * g, P[2]], [0, q.cap, 0], g); S(L, [0, 0.13, 0.1], [0.52, 0.28, 0.78], "#C98A4B", "bois", F); }
  void base;
  const pan2 = (y: number, h: number, kk: number, e: number) => {
    if (kk <= 0.01) return; // quatre murs qui se relèvent autour du plancher
    const incl = -(1 - kk) * 1.45, ouvre = (x: number, yy: number, l: number, hh: number, F: M4, i: number, lampe = 1) => { const lu = lisse(borne((kk - 0.75) / 0.25)) * lum * lampe; B(L, [x, yy, 0.03], [l + 0.22, hh + 0.22, 0.1], "#FFF6E0", "bois", F); if (lu > 0.02) B(L, [x, yy, 0.06], [l, hh, 0.08], i % 2 ? "#FFD27A" : "#FFC45E", "lum", F, undefined, 0.35 + 0.95 * lu); else B(L, [x, yy, 0.06], [l, hh, 0.08], "#5A78A0", "lisse", F); B(L, [x, yy, 0.115], [0.06, hh, 0.04], "#FFF6E0", "bois", F); B(L, [x, yy + 0.05, 0.115], [l, 0.06, 0.04], "#FFF6E0", "bois", F); };
    const A = tr(M, [0, y, z], [incl, 0, 0]), G = tr(M, [-W / 2, y, z - D / 2], [0, -PI / 2, 0]), DR = tr(M, [W / 2, y, z - D / 2], [0, PI / 2, 0]), AR = tr(M, [0, y, z - D], [0, PI, 0]), c = e ? MUR2 : MUR;
    if (e === 0) { const o = PLARG / 2 + 0.03; for (const s of [-1, 1]) B(L, [s * (W / 2 + o) / 2, h / 2, -0.1], [W / 2 - o, h, 0.2], c, "platre", A); B(L, [0, h + 0.2, -0.1], [W, 0.9, 0.2], c, "platre", A); for (const s of [-1, 1]) ouvre(s * 1.95, 1.5, 0.95, 1.15, A, s > 0 ? 0 : 1); }
    else { B(L, [0, h / 2, -0.1], [W, h, 0.2], c, "platre", A); }
    for (const [F, l, i] of [[tr(G, [0, 0, 0], [incl, 0, 0]), D, 1], [tr(DR, [0, 0, 0], [incl, 0, 0]), D, 0], [tr(AR, [0, 0, 0], [incl, 0, 0]), W, 1]] as Array<[M4, number, number]>) { B(L, [0, h / 2, -0.1], [l, h, 0.2], teinte(c, 0.93), "platre", F); ouvre(0, 1.5, 1.0, 1.1, F, i, 0.9); }
    if (e === 1) { // l'étage : deux fenêtres à volets ; celle de droite est la chambre (volet qui salue)
      ouvre(-1.45, 1.42, 1.15, 1.3, A, 1); { const x = FENP[0], yy = 1.42; B(L, [x, yy, 0.03], [1.4, 1.55, 0.1], "#FFF6E0", "bois", A); B(L, [x, yy, 0.05], [1.18, 1.32, 0.08], "#FFD98E", "lum", A, undefined, 0.3 + 0.8 * lisse(borne((kk - 0.75) / 0.25)) * lum); for (const [dx, dy, r] of [[-0.34, 0.3, 0.4], [0.36, 0.12, -0.4]]) { B(L, [x + dx, yy + dy, 0.095], [0.13, 0.27, 0.01], "#2A6FD6", "sans", A, [0, 0, r]); } }
      for (const [x, s, v] of [[-1.45, -1, 0], [-1.45, 1, 0], [FENP[0], -1, 0], [FENP[0], 1, 1]]) { const C = tr(A, [x + s * 0.7, 1.42, 0.12], [0, s * (v ? q.volet : 0.1) * -1, 0]); B(L, [s * 0.28, 0, 0], [0.54, 1.5, 0.07], "#1F74D6", "bois", C); for (let i = 0; i < 5; i++) B(L, [s * 0.28, -0.5 + i * 0.25, 0.04], [0.42, 0.1, 0.03], "#3E92EC", "bois", C); }
    }
  };
  const k1 = K(0.04, 0.3), k2 = K(0.28, 0.56), k3 = K(0.52, 0.76), k4 = K(0.72, 0.88), k5 = K(0.62, 1); pan2(y0 + 0.1, MH, k1, 0); pan2(y0 + 0.1 + MH + 0.6, MH - 0.1, k2, 1);
  const yt = y0 + 0.1 + MH + 0.6 + MH - 0.1; if (k2 > 0.4) B(L, [0, y0 + 0.1 + MH + 0.55, z + 0.02], [W + 0.16, 0.16, 0.26], "#FFF6E0", "bois", M);
  // le toit : deux pans qui se referment, pignons, cheminée qui saute
  if (k3 > 0.02) { const t = 0.72, lp = (D / 2 + 0.42) / Math.cos(t); for (const s of [1, -1]) { const F = tr(M, [0, yt - 0.06, z - D / 2 + s * (D / 2 + 0.42)], [s * mel(-1.5, t, k3), 0, 0]); B(L, [0, 0.1, -s * lp / 2], [W + 0.7, 0.2, lp + 0.1], "#D8503A", "brique", F); for (let i = 0; i < 4; i++) B(L, [0, 0.215, -s * (0.3 + i * (lp / 4))], [W + 0.72, 0.05, 0.1], "#B83E2C", "brique", F); } if (k3 > 0.85) { const g = (D / 2) * Math.tan(t); for (const s of [-1, 1]) for (let i = 0; i < 5; i++) B(L, [s * (W / 2 - 0.1), yt + (g * (i + 0.45)) / 5, z - D / 2], [0.2, g / 5 + 0.03, D * (1 - (i + 0.6) / 5)], MUR2, "platre", M); } }
  if (k4 > 0.02) { const y = yt + 1.35 * k4; B(L, [-1.6, y, z - D * 0.62], [0.72, 1.9 * k4, 0.72], "#C06A4A", "brique", M); B(L, [-1.6, y + 0.98 * k4, z - D * 0.62], [0.88, 0.16, 0.88], "#8A4430", "brique", M); }
  // le jardin : barrière, buissons, un petit arbre, posés sur des rallonges du plancher
  if (k5 > 0.02) for (const s of [-1, 1]) { const J = tr(M, [s * (W / 2), y0, z - 1.0], [0, 0, s * (1 - k5) * 1.5]); B(L, [s * 0.62, 0, 0], [1.24, 0.16, 2.2], "#5EA84A", "herbe", J); for (let i = 0; i < 4; i++) B(L, [s * (0.18 + i * 0.32), 0.42, 1.02], [0.15, 0.7, 0.07], "#FFFDF4", "bois", J); for (const y of [0.3, 0.58]) B(L, [s * 0.64, y, 1.0], [1.2, 0.08, 0.05], "#FFFDF4", "bois", J); for (let i = 0; i < 3; i++) S(L, [s * (0.3 + 0.34 * i), 0.28, 0.45 - 0.3 * i], [0.55, 0.5, 0.5], i % 2 ? "#6ABE56" : "#4C9A46", "mat", J); if (s < 0) { Y(L, [-0.7, 0.7, -0.4], [0.18, 1.2, 0.18], "#7A4A2A", "bois", J); for (const [x, y, r] of [[-0.7, 1.6, 1.15], [-0.4, 1.3, 0.75], [-1.0, 1.35, 0.8]]) S(L, [x, y, -0.4], [r, r * 0.92, r], "#58B04E", "mat", J); for (let i = 0; i < 6; i++) S(L, [-0.7 + 0.5 * Math.sin(i * 1.1), 1.5 + 0.35 * Math.cos(i * 2.3), 0.12], [0.14, 0.14, 0.14], "#E2402E", "lisse", J); } }
  return M;
}
export { bx, cy, pq, sp, tube };

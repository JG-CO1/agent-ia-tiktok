/** « La salle d'arcade » (arcade-souvenir) — les lieux fixes : la salle au plafond en miroir, l'escalier, la rangée de trois bornes, le jardin de la cabane. */
import { memoLieu } from "../atelier/Scene";
import type { Bt, Fam, ListeO } from "../atelier/dessin";
import * as THREE from "three";
import { affiche, arbre, bx, cy, fondre, liste, mur, pq, sol, sp, touffes } from "./outils";
import { cabinet, borne, consoleN, pupitre } from "./borne";
import { CAB_N, E_RANG, ESC, K, MUR, PI, PLAF, PLANCHE, RANG, RYK, RYN, RYS, S, alea, tr, type M4, type V3 } from "./histoire";
import { RATIO_NEON, texAfficheA, texMoquette, texNeon } from "./toile";

const VIO = "#B45CFF", TURQ = "#2FE0D0", ROSE = "#FF5CA8", NOIR = "#171028", MURC = "#2C2158";
// ------------------------------------------------------------------ Le plafond en miroir : tout est redessiné, tête en bas, au-dessus
const FY = new THREE.Matrix4().makeScale(1, -1, 1), FX = new THREE.Matrix4().makeScale(-1, 1, 1);
export function refleter(src: ListeO, Y = PLAF): ListeO {
  const L = liste(), S0 = new THREE.Matrix4().makeTranslation(0, 2 * Y, 0).multiply(FY), k2 = (k?: Fam): Fam => (k === "lum" || k === "verre" || k === "metal" ? k : "sans");
  const f = (a: Bt[], b: Bt[]) => { for (const x of a) if (x.m.elements[13] < Y - 0.03) b.push({ m: S0.clone().multiply(x.m).multiply(FY), c: x.c, k: k2(x.k), lum: x.lum === undefined ? undefined : x.lum * 0.72, nom: false }); };
  f(src.b, L.b); f(src.c, L.c); f(src.s, L.s);
  for (const x of src.p) if (x.m.elements[13] < Y - 0.03) L.p.push({ ...x, m: S0.clone().multiply(x.m).multiply(FX), brut: x.brut === undefined ? undefined : x.brut * 0.7 });
  return L;
}
/** Néon droit le long d'un mur, en tronçons courts. */
const neon = (L: ListeO, a: V3, b: V3, c: string, k = 1.35, ep = 0.07): void => { const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]), n = Math.max(1, Math.ceil(l / 3.4)); for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, q: V3 = [Math.abs(b[0] - a[0]) / n || ep, Math.abs(b[1] - a[1]) / n || ep, Math.abs(b[2] - a[2]) / n || ep]; bx(L, [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u], [Math.max(ep, q[0] - 0.1), Math.max(ep, q[1] - (b[1] === a[1] ? 0 : 0.1)), Math.max(ep, q[2] - 0.1)], c, "lum", undefined, null, k, false); } };
export function enseigne(L: ListeO, t: string, p: V3, ry: number, l: number, c: string, brut = 1.25): void { const M = tr(null, p, [0, ry, 0]), h = l * RATIO_NEON; bx(L, [0, 0, -0.06], [l + 0.16, h + 0.16, 0.1], NOIR, "lisse", undefined, M, undefined, false); pq(L, [0, 0, 0.02], [l, h], texNeon(t, c), { M, brut }); }
/** Moquette à étoiles, posée en dalles (la même dans toute la salle). */
function moquette(L: ListeO, x0: number, x1: number, z0: number, z1: number): void {
  const l = x1 - x0, p = z1 - z0; sol(L, (x0 + x1) / 2, (z0 + z1) / 2, l, p, "#1B1446", "tissu", 0, 0.3);
  const nx = Math.ceil(l / 4.4), nz = Math.ceil(p / 4.4), q = 4.4; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) pq(L, [x0 + (i + 0.5) * q, 0.012, z0 + (j + 0.5) * q], [q, q], texMoquette([1.5, 1.5]), { r: [-PI / 2, 0, 0], rug: 0.95, lum: 0.32 });
}
function murs(L: ListeO): void {
  const { x0, x1, z0, z1 } = MUR, h = PLAF;
  mur(L, [x0, z0], [x1, z0], h, { c: MURC, k: "platre", plinthe: null, corniche: null }); mur(L, [x0, z1], [x0, z0], h, { c: "#33246A", k: "platre", plinthe: null, corniche: null }); mur(L, [x1, z0], [x1, z1], h, { c: "#33246A", k: "platre", plinthe: null, corniche: null });
  bx(L, [(x0 + x1) / 2, h / 2, z1 + 0.1], [x1 - x0, h, 0.2], MURC, "sans", undefined, null, undefined, "mur");
  neon(L, [x0 + 0.2, 0.16, z0 + 0.14], [x1 - 0.2, 0.16, z0 + 0.14], TURQ); neon(L, [x0 + 0.2, h - 0.2, z0 + 0.14], [x1 - 0.2, h - 0.2, z0 + 0.14], VIO); neon(L, [x0 + 0.14, h - 0.2, z0 + 0.2], [x0 + 0.14, h - 0.2, z1 - 0.2], TURQ); neon(L, [x1 - 0.14, h - 0.2, z0 + 0.2], [x1 - 0.14, h - 0.2, z1 - 0.2], ROSE);
  neon(L, [x0 + 0.14, 0.16, z0 + 0.2], [x0 + 0.14, 0.16, z1 - 0.2], VIO); neon(L, [x1 - 0.14, 0.16, z0 + 0.2], [x1 - 0.14, 0.16, z1 - 0.2], TURQ);
}
/** Dalles du plafond : verre fumé, joints clairs. */
function plafond(L: ListeO): void {
  const { x0, x1, z0, z1 } = MUR, q = 2.2; for (let x = x0; x < x1 - 0.1; x += 4.4) for (let z = z0; z < z1 - 0.1; z += 4.3) bx(L, [Math.min(x + 2.2, x1 - 2.2), PLAF + 0.03, Math.min(z + 2.15, z1 - 2.15)], [4.38, 0.05, 4.28], "#5A54A0", "verre", undefined, null, undefined, false);
  for (let x = x0 + q; x < x1; x += q) for (let z = z0; z < z1 - 0.1; z += 4.3) bx(L, [x, PLAF, z + 2.1], [0.05, 0.06, 4.25], "#8A84C8", "sans", undefined, null, undefined, false);
  for (let z = z0 + q; z < z1; z += q) for (let x = x0; x < x1 - 0.1; x += 4.4) bx(L, [x + 2.2, PLAF, z], [4.35, 0.06, 0.05], "#8A84C8", "sans", undefined, null, undefined, false);
}
/** Vingt petites bornes : huit au fond, cinq à gauche, six à droite, et celle de Naël (dans `salle`). */
export const POSTES: Array<{ p: V3; ry: number; i: number }> = [
  ...[-5.55, -4.2, -2.85, -1.5, -0.15, 1.2, 2.55, 3.9].map((x, i) => ({ p: [x, 0, MUR.z0 + 0.62] as V3, ry: 0, i })),
  ...[-4.1, -2.5, -0.9, 0.7, 2.3].map((z, i) => ({ p: [MUR.x0 + 0.62, 0, z] as V3, ry: PI / 2, i: i + 8 })),
  ...[-4.6, -3.0, 1.2, 2.8, 4.4, 6.0].map((z, i) => ({ p: [MUR.x1 - 0.62, 0, z] as V3, ry: -PI / 2, i: i + 13 })),
];
const poste = (L: ListeO, q: { p: V3; ry: number; i: number }) => cabinet(L, tr(null, q.p, [0, q.ry, 0]), q.i);
function salle(): ListeO {
  const L = liste(); moquette(L, MUR.x0, MUR.x1, MUR.z0, MUR.z1); murs(L); for (const q of POSTES) poste(L, q); consoleN(L, tr(null, CAB_N, [0, RYN + PI, 0]));
  enseigne(L, "SALLE D'ARCADE", [-1.6, 4.42, MUR.z0 + 0.22], 0, 3.9, TURQ); enseigne(L, "1 PARTIE = 1 SOUVENIR", [MUR.x1 - 0.22, 4.3, 0.2], -PI / 2, 4.4, ROSE); affiche(L, [MUR.x0 + 0.14, 3.9, 3.9], PI / 2, [1.0, 1.4], texAfficheA(0)); affiche(L, [MUR.x1 - 0.14, 2.3, -0.9], -PI / 2, [1.0, 1.4], texAfficheA(1)); affiche(L, [MUR.x0 + 0.14, 2.3, 4.6], PI / 2, [1.0, 1.4], texAfficheA(2));
  // le tube qui relie le pupitre à la grosse borne, au ras du sol
  const n = 7; for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, x = S[0] + 0.75 + (K[0] - S[0] - 0.95) * u, z = S[2] + 0.45 + (K[2] - S[2] - 0.45) * u; cy(L, [x, 0.07, z], [0.13, 0.17, 0.13], i % 2 ? "#E8B24A" : "#8E1630", "metal", [PI / 2, 0, Math.atan2(-(K[0] - S[0] - 0.95), K[2] - S[2] - 0.45)], null, undefined, false); }
  fondre(L, refleter(L)); plafond(L); return L;
}
function rangee(): ListeO {
  const L = liste(); moquette(L, MUR.x0, MUR.x1, MUR.z0, MUR.z1); murs(L); for (const q of POSTES) if (q.ry !== 0 || q.p[0] > 2 || q.p[0] < -2) poste(L, q);
  enseigne(L, "SALLE D'ARCADE", [0.2, 4.42, MUR.z0 + 0.22], 0, 3.9, TURQ); fondre(L, refleter(L)); plafond(L); return L;
}
// ------------------------------------------------------------------ L'escalier : du jour, tout en haut ; des néons, en bas
function escalier(): ListeO {
  const L = liste(), H = 11, n = ESC.n, zf = ESC.z - n * ESC.p, yh = n * ESC.h, X = 1.75;
  moquette(L, -4.2, 4.2, ESC.z, 10.4);
  for (let i = 0; i < n; i++) { const y = (i + 1) * ESC.h, z = ESC.z - (i + 0.5) * ESC.p; bx(L, [0, y / 2, z], [X * 2, y, ESC.p], i % 2 ? "#3A2E6E" : "#352A66", "beton", undefined, null, undefined, "marche"); bx(L, [0, y + 0.004, z + ESC.p / 2 - 0.03], [X * 2 - 0.2, 0.05, 0.06], i % 2 ? TURQ : VIO, "lum", undefined, null, 0.95, false); }
  bx(L, [0, yh / 2, zf - 1.5], [X * 2, yh, 3.0], "#8A84A8", "beton", undefined, null, undefined, "marche");
  // la cage : deux murs, un fond avec la porte ouverte sur le jour, un plafond
  for (const s of [-1, 1]) { bx(L, [s * (X + 0.1), H / 2, (ESC.z + zf - 3) / 2], [0.2, H, ESC.z - zf + 3], "#40307C", "platre", undefined, null, undefined, "mur"); for (let i = 0; i < n; i += 1) bx(L, [s * (X - 0.09), 1.35 + (i + 0.5) * ESC.h, ESC.z - (i + 0.5) * ESC.p], [0.07, 0.07, ESC.p + 0.05], "#E8B24A", "metal", [Math.atan2(ESC.h, ESC.p), 0, 0], null, undefined, false); }
  bx(L, [0, H / 2, zf - 3.1], [X * 2, H, 0.2], "#4A3A88", "platre", undefined, null, undefined, "mur"); bx(L, [0, yh + 1.55, zf - 2.97], [1.9, 3.1, 0.06], "#FFF3D2", "lum", undefined, null, 1.55, false); bx(L, [0, yh + 3.2, zf - 2.95], [2.2, 0.2, 0.16], "#E8B24A", "metal", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [s * 1.05, yh + 1.6, zf - 2.95], [0.2, 3.2, 0.16], "#E8B24A", "metal", undefined, null, undefined, false);
  bx(L, [0, H, (ESC.z + zf - 3) / 2], [X * 2 + 0.4, 0.2, ESC.z - zf + 3], "#2A2058", "sans", undefined, null, undefined, false);
  // la salle, en bas : l'arche, l'enseigne, les murs, deux bornes
  const zA = ESC.z + 0.1, ha = 4.5; for (const s of [-1, 1]) { bx(L, [s * 3.05, H / 2, zA], [2.4, H, 0.3], MURC, "platre", undefined, null, undefined, "mur"); bx(L, [s * 4.3, H / 2, 4.6], [0.2, H, 11.4], "#33246A", "platre", undefined, null, undefined, "mur"); neon(L, [s * 1.8, 0.1, zA + 0.2], [s * 1.8, ha, zA + 0.2], TURQ, 1.4, 0.09); neon(L, [s * 4.16, 0.16, zA + 0.3], [s * 4.16, 0.16, 9.8], VIO); cabinet(L, tr(null, [s * 2.72, 0, zA + 0.68], [0, 0, 0]), s > 0 ? 2 : 3); }
  bx(L, [0, (H + ha) / 2, zA], [3.7, H - ha, 0.3], MURC, "platre", undefined, null, undefined, "mur"); neon(L, [-1.8, ha, zA + 0.2], [1.8, ha, zA + 0.2], TURQ, 1.4, 0.09); enseigne(L, "SALLE D'ARCADE", [0, 5.25, zA + 0.24], 0, 3.9, ROSE, 1.3);
  bx(L, [0, H + 0.1, 4.6], [8.8, 0.2, 11.4], "#2A2058", "sans", undefined, null, undefined, false); bx(L, [0, H / 2, 10.4], [8.8, H, 0.2], MURC, "sans", undefined, null, undefined, "mur");
  return L;
}
// ------------------------------------------------------------------ Le jardin, soleil bas : la cabane, de travers
function jardin(): ListeO {
  const L = liste(); sol(L, 0, -4, 44, 40, "#6E9E3E", "herbe", 0, 0.4);
  for (const [x, z, l, h] of [[-14, -20, 18, 3.4], [6, -22, 22, 4.4], [19, -18, 14, 3.0]] as Array<[number, number, number, number]>) sp(L, [x, -0.6, z], [l, h * 2, 9], "#7E9A48", "herbe");
  for (let i = 0; i < 17; i++) { const x = -9.6 + i * 1.2; bx(L, [x, 0.72, -7.4], [0.86, 1.44 + 0.12 * alea(i), 0.12], i % 3 ? "#D8A468" : "#C89054", "bois", [0, 0, 0.03 * (alea(i * 3) - 0.5)], null, undefined, "cloture"); } for (const y of [0.5, 1.1]) for (let k = 0; k < 4; k++) bx(L, [-7.4 + k * 4.95, y, -7.31], [4.9, 0.12, 0.08], "#B07A44", "bois", undefined, null, undefined, false);
  arbre(L, [-4.7, 0, -4.6], 7.0, 0, { c: "#7EA03A", g: 1.2 }); arbre(L, [5.2, 0, -5.4], 6.0, 0, { c: "#8AA83E", g: 3.1 });
  for (const s of [-1, 1]) { bx(L, [PLANCHE[0] + s * 1.66, 0.62, PLANCHE[2] - 0.13], [0.16, 1.24 + 0.14 * s, 0.14], "#8A5626", "bois", [0, 0, 0.03 * s], null, undefined, "poteau"); }
  cabane(L); touffes(L, 0, -2.0, 15, 9, 130, 0, "#6E9E3E", 0, 4); touffes(L, 0, 3.4, 9, 3.2, 46, 0, "#7EAE48", 0, 91); return L;
}
/** La cabane des deux petits : quatre planches, un toit de travers, un drapeau. La planche qu'ils clouent est dans `mobile`. */
function cabane(L: ListeO): void {
  const M: M4 = tr(null, [0.05, 0, -2.0], [0, 0.0, 0]), P = ["#C8853E", "#B8742E", "#D8964E", "#A8662A"];
  for (const [x, z, h] of [[-1.75, 0.8, 3.0], [1.75, 0.8, 3.3], [-1.75, -1.0, 2.8], [1.75, -1.0, 3.1]]) bx(L, [x, h / 2, z], [0.18, h, 0.18], "#8A5626", "bois", undefined, M, undefined, "poteau");
  for (let i = 0; i < 6; i++) bx(L, [0, 0.3 + i * 0.46, -1.02], [3.7, 0.42, 0.1], P[i % 4], "bois", [0, 0, 0.02 * (alea(i * 7) - 0.5)], M, undefined, i ? false : "planche");
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) bx(L, [s * 1.77, 0.3 + i * 0.46, -0.1], [0.1, 0.42, 1.8], P[(i + 2) % 4], "bois", undefined, M, undefined, i ? false : "planche");
  for (let i = 0; i < 6; i++) bx(L, [-1.95 + i * 0.78, 3.16 + i * 0.06, -0.1], [0.72, 0.1, 2.5 + 0.2 * alea(i)], P[(i + 1) % 4], "bois", [0, 0.05 * (alea(i * 5) - 0.5), 0.085], M, undefined, false);
  cy(L, [1.95, 3.9, 0.8], [0.06, 1.3, 0.06], "#8A5626", "bois", undefined, M, undefined, false); bx(L, [1.58, 4.3, 0.8], [0.7, 0.42, 0.03], "#58D8AC", "tissu", [0, 0.1, 0.04], M, undefined, false); bx(L, [1.58, 4.3, 0.82], [0.7, 0.14, 0.03], "#FF8A2E", "tissu", [0, 0.1, 0.04], M, undefined, false);
}
export const PLANCHE_C = ["#E0A254", "#A8662A"] as const;
export const fixe = memoLieu((ou) => (ou === "escalier" ? escalier() : ou === "rangee" ? rangee() : ou === "jardin" ? jardin() : salle()));
void borne; void pupitre; void E_RANG; void RANG; void RYK; void RYS; void PLANCHE;

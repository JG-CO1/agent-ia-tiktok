/** « Le chat à la cravate » (cravate) — les pièces d'échecs tournées dans le bois, du petit jeu de la chambre aux géantes de l'infini. PUR. */
import { bx, cy, sp, type Fam, type ListeO } from "../atelier/dessin";
import { PI, tr, type M4, type V3 } from "../fleurs/poses";
import type { Type } from "./histoire";

const CLAIR = ["#F4DDAE", "#E2C289"], FONCE = ["#6E3B22", "#8E5230"];
/** Pièce posée à l'origine de `M` ; `e` = largeur d'une case. */
export function piece(L: ListeO, M: M4 | null, t: Type, n: boolean, e: number): void {
  const [c, c2] = n ? FONCE : CLAIR, k: Fam = "lisse";
  const C = (y: number, d: number, h: number, q = c) => cy(L, [0, y * e, 0], [d * e, h * e, d * e], q, k, undefined, M, undefined, false);
  const S = (y: number, d: number, h = d, q = c) => sp(L, [0, y * e, 0], [d * e, h * e, d * e], q, k, undefined, M);
  C(0.05, 0.74, 0.1, c2); C(0.15, 0.62, 0.12); C(0.26, 0.48, 0.12, c2);
  const h = { pion: 0.42, tour: 0.52, cavalier: 0.36, fou: 0.72, dame: 0.9, roi: 0.98 }[t];
  C(0.3 + h / 2, 0.34, h); C(0.3 + h, 0.5, 0.08, c2);
  const y = 0.34 + h;
  if (t === "pion") S(y + 0.18, 0.42);
  else if (t === "tour") { C(y + 0.12, 0.56, 0.24); for (let i = 0; i < 6; i++) { const a = (i / 6) * 2 * PI; bx(L, [Math.sin(a) * 0.22 * e, (y + 0.3) * e, Math.cos(a) * 0.22 * e], [0.15 * e, 0.14 * e, 0.12 * e], c2, k, [0, a, 0], M, undefined, false); } }
  else if (t === "cavalier") {
    bx(L, [0, (y + 0.24) * e, -0.04 * e], [0.3 * e, 0.62 * e, 0.34 * e], c, k, [0.22, 0, 0], M, undefined, false); bx(L, [0, (y + 0.48) * e, 0.16 * e], [0.27 * e, 0.27 * e, 0.54 * e], c, k, [0.42, 0, 0], M, undefined, false);
    bx(L, [0, (y + 0.36) * e, -0.23 * e], [0.1 * e, 0.62 * e, 0.12 * e], c2, k, [0.22, 0, 0], M, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.09 * e, (y + 0.7) * e, 0.0], [0.08 * e, 0.2 * e, 0.1 * e], c2, k, [0.2, 0, 0], M, undefined, false); sp(L, [s * 0.14 * e, (y + 0.52) * e, 0.16 * e], [0.06 * e, 0.08 * e, 0.08 * e], n ? "#F4DDAE" : "#5A3020", k, undefined, M); }
  } else if (t === "fou") { S(y + 0.2, 0.4, 0.52); S(y + 0.5, 0.13, 0.13, c2); bx(L, [0.07 * e, (y + 0.3) * e, 0.12 * e], [0.05 * e, 0.26 * e, 0.2 * e], c2, k, [0, 0, -0.6], M, undefined, false); }
  else if (t === "dame") { C(y + 0.12, 0.44, 0.2); for (let i = 0; i < 7; i++) { const a = (i / 7) * 2 * PI; sp(L, [Math.sin(a) * 0.21 * e, (y + 0.28) * e, Math.cos(a) * 0.21 * e], [0.14 * e, 0.16 * e, 0.14 * e], c2, k, undefined, M); } S(y + 0.3, 0.26, 0.26); S(y + 0.46, 0.14, 0.14, n ? "#E8B84A" : "#D89A3A"); }
  else { C(y + 0.13, 0.46, 0.24); S(y + 0.26, 0.4, 0.2, c2); const g = n ? "#E8B84A" : "#D89A3A"; bx(L, [0, (y + 0.5) * e, 0], [0.09 * e, 0.34 * e, 0.09 * e], g, k, undefined, M, undefined, false); bx(L, [0, (y + 0.53) * e, 0], [0.26 * e, 0.09 * e, 0.09 * e], g, k, undefined, M, undefined, false); }
}
export const HAUT: Record<Type, number> = { pion: 1.15, tour: 1.2, cavalier: 1.5, fou: 1.65, dame: 1.78, roi: 2.05 };
export const poseP = (p: V3, ry = 0, pen = 0, axe = 0): M4 => tr(null, p, [Math.cos(axe) * pen, ry, Math.sin(axe) * pen], 1, "XYZ");

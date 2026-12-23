/**
 * « La treize » (laverie) — ce qui jaillit, mousse, goutte et flotte. Tout est fonction du temps (aucun hasard) ; l'explosion suit le temps « vécu »
 * (ralenti) de histoire.ts.
 */
import { PI, alea, borne, fen, k01, lisse, mel, pt, tr, type V3 } from "../fleurs/poses";
import { bx, cy, pq, sp, type ListeO } from "../atelier/dessin";
import { devant, eclats } from "../atelier/decors";
import type { Donnees } from "../atelier/temps";
import { E, vecu } from "./histoire";
import { HUB, OR, baseTreize, habit, texHaloDe, type EtatTreize, type Habit } from "./monde";

type Cam = { pos: V3; look: V3; fov: number };
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
const BLANC = ["#FFFFFF", "#FFF6E2", "#F2FAFF", "#FFEFCC"];
/** Grappe de mousse : gros nuages ronds, petites bulles brillantes dessus. */
export function grappe(L: ListeO, p: V3, r: number, g: number, n = 7, dore = 0): void {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + g, q = r * Math.sqrt((i + 0.4) / n), e = r * (0.62 + 0.5 * alea(g + i * 3)) * (1 - (0.35 * i) / n);
    sp(L, [p[0] + Math.cos(a) * q, p[1] + e * 0.3 + r * 0.32 * alea(g + i * 5) * (1 - i / n), p[2] + Math.sin(a) * q], [e, e * 0.82, e], dore > 0.5 && i % 3 === 0 ? "#FFE2A0" : BLANC[(i + Math.floor(g)) % 4], "mat");
  }
  for (let i = 0; i < n; i++) { const a = i * 1.9 + g * 3, q = r * alea(g + i * 11) * 0.9; sp(L, [p[0] + Math.cos(a) * q, p[1] + r * (0.45 + 0.35 * alea(g + i * 13)) * (1.05 - (q / r) * 0.5), p[2] + Math.sin(a) * q], [r * 0.17, r * 0.17, r * 0.17], "#FFFFFF", "lisse"); }
}
/** Bulles de savon qui montent en se balançant. */
export function bulles(L: ListeO, T: number, c: V3, s: V3, n: number, e = 0.12, v = 0.35): void {
  for (let i = 0; i < n; i++) {
    const y = ((alea(i * 3) * s[1] + T * v * (0.6 + 0.8 * alea(i * 5))) % s[1]) - s[1] / 2, q = e * (0.4 + 1.1 * alea(i * 7));
    const p: V3 = [c[0] + (alea(i) - 0.5) * s[0] + 0.12 * Math.sin(T * 1.7 + i), c[1] + y, c[2] + (alea(i * 9) - 0.5) * s[2] + 0.1 * Math.cos(T * 1.3 + i * 2)];
    sp(L, p, [q, q, q], ["#BFE6FF", "#FFD8F0", "#FFF0B0"][i % 3], "verre");
    sp(L, [p[0] - q * 0.2, p[1] + q * 0.24, p[2] + q * 0.3], [q * 0.18, q * 0.18, q * 0.12], "#FFFFFF", "lum", undefined, null, 1.1);
  }
}
/** Image 0 : la mousse gicle par le joint du hublot, en éventail, et s'entasse au pied. */
export function giclee(L: ListeO, T: number, e: EtatTreize): void {
  const M = baseTreize(e);
  for (let i = 0; i < 300; i++) {
    const per = 0.55 + 0.3 * alea(i * 3), n = Math.floor(T / per + alea(i)), u = (T / per + alea(i)) % 1, g = i * 7 + n * 131;
    // le joint fuit surtout en haut et sur les côtés, en éventails serrés
    const j = Math.floor(alea(g) * 7), a = [0.3, 0.95, 1.6, 2.3, 2.95, 3.8, 5.6][j] + (alea(g + 1) - 0.5) * 0.42, v = 1.5 + 2.0 * alea(g + 2) ** 1.5;
    const o = pt(M, [Math.cos(a) * 0.72, HUB[1] + Math.sin(a) * 0.72, 0.9]), w = u * per * 1.35;
    const p: V3 = [o[0] + Math.cos(a) * v * w, o[1] + Math.sin(a) * v * w + 0.9 * w - 3.6 * w * w, o[2] + (0.1 + 0.9 * alea(g + 3)) * w];
    // le « 13 » peint reste dégagé
    if (p[1] < 0.05 || (Math.abs(p[0] - e.dx + 0.66) < 0.52 && Math.abs(p[1] - e.saut - 2.06) < 0.42)) continue;
    const q = (0.06 + 0.19 * alea(g + 4) ** 1.5) * lisse(borne(u / 0.12)) * (1 - 0.5 * u);
    sp(L, p, [q, q * (1.1 + 0.5 * alea(g + 5)), q], i % 5 === 0 ? "#FFD98A" : BLANC[i % 4], "mat", [0, 0, a]);
  }
  for (let i = 0; i < 15; i++) { const a = -0.2 + (i / 14) * (PI + 0.4); grappe(L, [Math.cos(a) * (1.3 + 0.3 * alea(i)), 0, -5.45 + Math.sin(a) * (0.4 + 0.45 * alea(i * 3))], 0.26 + 0.2 * alea(i * 5) + 0.02 * Math.sin(T * 6 + i), i * 7, 12, 1); }
}
/** Suintement discret avant l'explosion : trois bulles et un filet de mousse au joint. */
export function suinte(L: ListeO, T: number, e: EtatTreize): void {
  const M = baseTreize(e);
  for (let i = 0; i < 9; i++) { const a = 3.7 + i * 0.24, k = 0.5 + 0.5 * Math.sin(T * 2 + i * 1.7), p = pt(M, [Math.cos(a) * 0.71, HUB[1] + Math.sin(a) * 0.71, 0.9]); sp(L, p, [0.08 + 0.06 * k, 0.08 + 0.05 * k, 0.07], "#FFFFFF", "mat"); }
  bulles(L, T, [0, 1.9, -5.2], [1.8, 2.6, 0.7], 7, 0.13, 0.3);
}
const LINGE: Array<[Habit, string]> = [["tshirt", "#58B0E0"], ["chaussette", "#E8604A"], ["serviette", "#F2C84A"], ["calecon", "#E05A8A"], ["pantalon", "#4A62A8"], ["chaussette", "#58B87A"], ["tshirt", "#F2EDE0"], ["serviette", "#7AD0C0"], ["chaussette", "#B06AD0"], ["calecon", "#4AA0D8"], ["tshirt", "#F08A3A"], ["pantalon", "#8A5A48"], ["chaussette", "#F2D048"], ["serviette", "#E88AA8"]];
/** L'explosion : éclair doré, vague de mousse, gouttes, bulles, linge. `loin` : rien à moins de cette distance de l'objectif. */
export function explosion(L: ListeO, d: Donnees, T: number, cam: Cam, loin: number, visage?: V3): void {
  const e = E(d), u = T - e.boum, s = vecu(d, T);
  if (u < 0 || s > 4) return;
  // couloir interdit entre l'objectif et le visage : un cône qui s'ouvre jusqu'à la tête (`g` = taille de l'objet)
  const f3 = visage ? ([visage[0] - cam.pos[0], visage[1] - cam.pos[1], visage[2] - cam.pos[2]] as V3) : null, l2 = f3 ? f3[0] ** 2 + f3[1] ** 2 + f3[2] ** 2 : 1;
  const gene = (p: V3, g: number) => {
    if (!f3) return false;
    const w: V3 = [p[0] - cam.pos[0], p[1] - cam.pos[1], p[2] - cam.pos[2]], k = (w[0] * f3[0] + w[1] * f3[1] + w[2] * f3[2]) / l2;
    return k > 0 && k < 1.12 && Math.hypot(w[0] - k * f3[0], w[1] - k * f3[1], w[2] - k * f3[2]) < 0.6 * k + g * 0.55 + 0.04;
  };
  const vu = (p: V3, m = loin, g = 0.5) => p[1] > 0.02 && dist(p, cam.pos) > m && !gene(p, g);
  // éclair doré
  const f = Math.exp(-s / 0.35);
  if (f > 0.03) pq(L, [HUB[0], HUB[1] + 0.2, HUB[2] + 0.5 + s * 2], [5 + 9 * lisse(s / 0.3), 5 + 9 * lisse(s / 0.3)], texHaloDe(OR), { alpha: true, additif: true, brut: 1.1, opac: Math.round(f * 20) / 20 });
  // jet : boules de mousse lancées en cône
  for (let i = 0; i < 250; i++) {
    const a = alea(i) * 2 * PI, o = 0.62 * Math.sqrt(alea(i * 3)), v = 4.5 + 9 * alea(i * 5), t0 = 0.5 * alea(i * 7) ** 2, q = s - t0;
    if (q < 0) continue;
    const r = q / (1 + 0.35 * q), p: V3 = [Math.cos(a) * (0.45 + o * v * r), HUB[1] + Math.sin(a) * (0.35 + o * v * r) + 1.6 * r - 3.6 * q * q, HUB[2] + v * r];
    if (Math.abs(p[0]) > 4.2 || p[1] > 4.4 || !vu(p)) continue;
    const g = (0.16 + 0.34 * alea(i * 11)) * lisse(borne(q / 0.12)) * (1 - 0.6 * k01(q, 0.7, 1.6));
    sp(L, p, [g, g * (1 - 0.15 * alea(i)), g], i % 5 === 0 ? "#FFD27A" : BLANC[i % 4], i % 5 === 0 ? "lum" : "mat", undefined, null, 1.15);
  }
  // gouttes dorées, étirées par la vitesse
  for (let i = 0; i < 330; i++) {
    const a = alea(i * 13) * 2 * PI, o = 0.75 * Math.sqrt(alea(i * 17)), v = 5 + 11 * alea(i * 19), q = s - 0.42 * alea(i * 23) ** 2;
    if (q < 0) continue;
    const r = q / (1 + 0.3 * q), p: V3 = [Math.cos(a) * (0.4 + o * v * r), HUB[1] + Math.sin(a) * o * v * r + 2.2 * r - 4.4 * q * q, HUB[2] + v * r * 0.9];
    if (Math.abs(p[0]) > 4.2 || p[1] > 4.4 || !vu(p, Math.min(loin, 0.9), 0.16)) continue;
    const g = 0.045 + 0.085 * alea(i * 29) ** 2;
    sp(L, p, [g, g * 1.25, g * 1.5], i % 3 ? "#FFC860" : "#FFF2C8", i % 3 ? "lum" : "lisse", [0, 0, a], null, 1.35);
  }
  for (let i = 0; i < 46; i++) {
    const a = alea(i * 31) * 2 * PI, v = 2.4 + 5.5 * alea(i * 37), r = s / (1 + 0.8 * s), g = 0.12 + 0.24 * alea(i * 41) ** 2;
    const p: V3 = [Math.cos(a) * (0.4 + 0.55 * v * r), HUB[1] + 0.3 + Math.sin(a) * 0.45 * v * r + 0.7 * s, HUB[2] + v * r];
    if (Math.abs(p[0]) > 4.1 || p[1] > 4.3 || !vu(p, 1.0, 0.36) || s > 2.6 + alea(i)) continue;
    sp(L, p, [g, g, g], ["#BFE6FF", "#FFD8F0", "#FFF0B0"][i % 3], "verre");
    sp(L, [p[0] - g * 0.2, p[1] + g * 0.24, p[2] + g * 0.2], [g * 0.17, g * 0.17, g * 0.12], "#FFFFFF", "lum", undefined, null, 1.2);
  }
  // la vague : une crête qui remonte l'allée, la mousse qui s'étale derrière
  const zf = -5.4 + 7.2 * (1 - Math.exp(-1.35 * s));
  for (let i = 0; i < 230; i++) {
    const x = -3.0 + 6.0 * alea(i * 43), w = alea(i * 47) ** 1.4, z = mel(zf, -5.5, w) - 0.25 * Math.abs(x) * (1 - w), h = (0.95 * Math.exp(-s / 1.1) * Math.exp(-w * 5) + 0.26 * Math.exp(-s / 3)) * (0.6 + 0.5 * alea(i * 53));
    const p: V3 = [x, h * 0.8 * (0.3 + 0.7 * alea(i * 59)) + 0.05, z];
    if (!vu(p) || s < 0.03) continue;
    const g = (0.24 + 0.36 * alea(i * 61)) * (0.55 + 0.75 * Math.min(1, h * 1.4));
    sp(L, p, [g, g * 0.8, g], i % 7 === 0 ? "#FFE0A0" : BLANC[i % 4], "mat");
  }
  // le linge qui vole en tournoyant
  LINGE.forEach(([k, c], i) => {
    const a = (i / LINGE.length) * 2 * PI + 0.4, q = s - 0.04 - 0.02 * i;
    if (q < 0) return;
    const v = 3.2 + 4.2 * alea(i * 67), r = q / (1 + 0.5 * q), p: V3 = [borne(Math.cos(a) * (0.3 + 1.9 * r) * (0.8 + 0.6 * alea(i)), -2.8, 2.8), Math.max(0.09, HUB[1] + 0.3 + (1.9 + 1.7 * alea(i * 71)) * r + Math.sin(a) * r - 1.75 * q * q), HUB[2] + v * r];
    if (!vu(p, 1.25, 0.9)) return;
    const sol = p[1] <= 0.1;
    habit(L, tr(null, p, sol ? [-PI / 2, 0, i] : [q * (2.5 + alea(i) * 4) + i, q * 3 * (alea(i * 3) - 0.3) + i * 2, q * 2 + i]), k, c, k === "chaussette" ? 1.15 : 0.95);
  });
  if (!visage) eclats(L, s, 0.01, [HUB[0], HUB[1], HUB[2] + 0.2], { n: 42, v: 6, dir: [0, 0.35, 1], c: ["#DFF4FF", "#FFFFFF", "#FFE6B0"], k: "verre", e: 0.12, sol: 0.02 });
}
/** Mur de mousse contre l'objectif : remplit l'écran juste avant la coupe. */
export function mur2mousse(L: ListeO, cam: Cam, k: number): void {
  if (k <= 0) return;
  for (let i = 0; i < 74; i++) {
    const a = i * 2.39996, r = Math.sqrt((i + 0.5) / 74), q = borne(k * 1.55 - 0.55 * r * (0.7 + 0.5 * alea(i)));
    if (q <= 0) continue;
    const p = devant(cam, Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.2 - 0.1, 2.1 - 0.7 * alea(i * 3)), g = (0.2 + 0.34 * alea(i * 7)) * lisse(q);
    sp(L, p, [g, g, g], i % 5 === 0 ? "#FFDD98" : BLANC[i % 4], "mat");
  }
}
/** Ce qui reste après la vague : îlots de mousse qui dérivent et fondent, linge échoué. `k` 1 → 0. */
const ILOTS: Array<[number, number, number]> = [[-2.4, -4.6, 0.5], [2.5, -3.9, 0.55], [-2.5, -2.2, 0.42], [2.3, -1.6, 0.36], [-0.95, -0.1, 0.44], [0.95, 0.15, 0.38], [-2.3, 0.6, 0.4], [2.5, 1.3, 0.45], [1.7, -5.2, 0.5], [-1.5, -5.4, 0.46], [2.7, -5.6, 0.4], [-2.6, 2.6, 0.32], [0.9, -2.5, 0.24], [-1.0, -3.6, 0.22]];
export function restes(L: ListeO, T: number, k: number): void {
  ILOTS.forEach(([x, z, r], i) => grappe(L, [x + 0.05 * Math.sin(T * 0.6 + i), 0, z + 0.05 * Math.cos(T * 0.5 + i * 2)], r * (0.55 + 0.45 * k), i * 5 + 3, 8));
  const S: Array<[Habit, string, number, number, number]> = [["tshirt", "#58B0E0", -1.9, -1.2, 0.5], ["chaussette", "#E8604A", 1.6, -2.3, 2.1], ["serviette", "#F2C84A", 2.35, -0.2, 1.1], ["calecon", "#E05A8A", -2.2, -3.4, 2.6], ["chaussette", "#58B87A", 0.75, -3.3, 0.4], ["pantalon", "#4A62A8", -1.8, 2.5, 1.7]];
  for (const [h, c, x, z, a] of S) habit(L, tr(null, [x, 0.05, z], [-PI / 2, 0, a]), h, c, 0.95);
}
/** Gouttes qui tombent une à une de `p`, avec leur rond dans l'eau. */
export function goutte(L: ListeO, T: number, p: V3, periode: number, ph = 0, c = "#CFE8FF", sol = 0.02): void {
  const u = (T / periode + ph) % 1, h = Math.sqrt((2 * (p[1] - sol)) / 16) / periode;
  if (u < 0.35) { const g = 0.05 + 0.05 * (u / 0.35); sp(L, [p[0], p[1] - 0.03, p[2]], [g, g * 1.3, g], c, "lisse"); return; }
  const q = u - 0.35;
  if (q < h) { const y = p[1] - 8 * (q * periode) ** 2; sp(L, [p[0], y, p[2]], [0.075, 0.13, 0.075], c, "lum", undefined, null, 0.85); return; }
  const w = ((q - h) * periode) / 0.8;
  if (w < 1) {
    for (let i = 0; i < 20; i++) { const a = (i / 20) * 2 * PI, r = 0.06 + 0.42 * w; bx(L, [p[0] + Math.cos(a) * r, sol + 0.004, p[2] + Math.sin(a) * r], [0.03 * (1 - w) + 0.006, 0.008, r * 0.34], c, "lum", [0, -a, 0], null, 0.6 * (1 - w), false); }
    if (w < 0.3) for (let i = 0; i < 5; i++) { const a = i * 1.26, v = w / 0.3; sp(L, [p[0] + Math.cos(a) * 0.16 * v, sol + 0.34 * v * (1 - v) * 1.6, p[2] + Math.sin(a) * 0.16 * v], [0.035, 0.035, 0.035], c, "lum", undefined, null, 0.8); }
  }
}
/** Gerbe d'eau sous un pied. */
export function gerbe(L: ListeO, T: number, t0: number, p: V3, f = 1): void {
  const u = T - t0;
  if (u < 0 || u > 0.55) return;
  for (let i = 0; i < 20; i++) { const a = i * 2.4, v = (0.9 + 1.4 * alea(i * 3)) * f, q = 0.1 * (0.5 + alea(i * 5)) * (1 - u); const y = 0.03 + (2.1 + 1.5 * alea(i * 7)) * f * u - 6.5 * u * u; if (y > 0.01) sp(L, [p[0] + Math.cos(a) * v * u, y, p[2] + Math.sin(a) * v * u], [q, q * 1.3, q], i % 3 ? "#D8F0FF" : "#FFFFFF", i % 3 ? "verre" : "lisse"); }
}
/** Néons au plafond : `on` 0..1 ; celui du milieu grésille. */
export const NEONS: V3[] = [[0, 4.34, -4.3], [0, 4.34, -0.7], [0, 4.34, 2.9]];
export const gresille = (T: number) => (alea(Math.floor(T * 17)) > 0.8 || (T % 3.1 > 2.75 && alea(Math.floor(T * 30)) > 0.4) ? 0.25 : 1);
export function neons(L: ListeO, T: number, on: number): void {
  NEONS.forEach((p, i) => {
    const k = on * (i === 1 ? gresille(T) : 1);
    bx(L, [p[0], p[1] + 0.08, p[2]], [2.1, 0.08, 0.34], "#8A969A", "metal", undefined, null, undefined, false);
    for (const z of [-0.09, 0.09]) cy(L, [p[0], p[1], p[2] + z], [0.09, 1.9, 0.09], k > 0.05 ? "#E4FBFF" : "#7A8A92", k > 0.05 ? "lum" : "lisse", [0, 0, PI / 2], null, 0.35 + 1.25 * k, false);
  });
}
/** Parapluie ouvert au-dessus de la main `M` (manche vertical). */
export function parapluie(L: ListeO, p: V3, c: string, T: number): void {
  const M = tr(null, p, [0.05, T * 0.1, 0.06]);
  cy(L, [0, 0.55, 0], [0.05, 1.3, 0.05], "#3A2A22", "bois", undefined, M, undefined, false);
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 2 * PI; bx(L, [0, 1.12, 0.5], [0.66, 0.035, 1.02], i % 2 ? c : "#F2EAD8", "tissu", [0.36, 0, 0], tr(M, [0, 0, 0], [0, a, 0]), undefined, false); }
}
export { fen };
/** Ronds et éclats de pluie sur la rue mouillée. */
export function ronds(L: ListeO, T: number): void {
  for (let i = 0; i < 60; i++) {
    const k = T * 2.6 + alea(i) * 7, u = k - Math.floor(k), g = Math.floor(k) * 13 + i, x = (alea(g) - 0.5) * 11, z = 8 + 7 * alea(g * 3), y = z > 10.3 ? -0.13 : 0;
    cy(L, [x, y, z], [0.5 * u + 0.04, 0.006, (0.5 * u + 0.04) * 0.9], "#BFD4F0", "verre", undefined, null, undefined, false);
    for (let q = 0; q < 3; q++) { const a = q * 2.1 + i, r = 0.16 * u; sp(L, [x + Math.sin(a) * r, y + 0.7 * u * (1 - u), z + Math.cos(a) * r], [0.022, 0.04, 0.022], "#DCE8F6", "lisse"); }
  }
}

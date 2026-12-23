/** Décors de la cité (jour, nuit) et du mur aux ombres : barres d'immeubles à balcons, tour, linge, mer entre deux façades, terrain de béton, voitures, vélo, chats. Lieu stylisé, sans marque ni inscription réelle. PUR. */
import { arbre, banc, lampadaire, touffes } from "../../../atelier/decors";
import { poseVelo, velo } from "../../../ali/lieux/louisville/velo";
import { PI, alea, bx, cy, linge, nuance, pq, sp, tr, tube, type ListeO, type M4, type Piece, type V3 } from "./outils";
import { texFrise, texLune } from "./toile";

/** Barre du fond : façade en z = BARRE.z, de x0 à x0 + nx × l. */
export const CELL = { l: 4.2, h: 3.5 };
export const BARRE = { x0: -25.2, z: -13, nx: 8, ny: 7 };
export const TOIT = BARRE.ny * CELL.h + 0.9;
const PASTEL = ["#D8A25A", "#6E9AB4", "#C8705A", "#7FA07A", "#D8C08A"];
/** Façade à balcons dans le repère `M` : elle regarde +z, le corps du bâtiment est derrière. `fin` = balcons détaillés. */
function immeuble(L: ListeO, M: M4, nx: number, ny: number, o: { c: string; nuit: boolean; g: number; fin?: boolean; hall?: number }): void {
  const { l, h } = CELL, W = nx * l, H = ny * h, B = (p: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "platre", nom: string | false = false, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, nom);
  B([0, H / 2, -4], [W, H, 8], o.c, "beton", "immeuble"); B([0, H + 0.45, -4], [W + 0.3, 0.9, 8.3], nuance(o.c, 0.9), "beton", "immeuble");
  B([0, 0.65, 0.05], [W + 0.1, 1.3, 0.2], nuance(o.c, 0.62), "beton", "immeuble");
  for (let j = 1; j < ny; j++) for (let i = 0; i < Math.ceil(W / 6); i++) { const w = W / Math.ceil(W / 6); B([-W / 2 + w * (i + 0.5), j * h - 0.05, 0.04], [w, 0.22, 0.14], nuance(o.c, 0.84), "beton"); }
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const x = -W / 2 + l * (i + 0.5), y = j * h, q = o.g + i * 13 + j * 37, a = alea(q), on = o.nuit && alea(q * 3) < 0.46, tele = on && alea(q * 5) < 0.2, lum = on ? (tele ? 0.75 : 0.8 + 0.7 * alea(q * 7)) : undefined;
    const vitre = on ? (tele ? "#7FA8E8" : alea(q * 9) < 0.5 ? "#FFC870" : "#FFE0A8") : o.nuit ? "#1A2238" : ["#4A6478", "#3E5468", "#5E7A8A"][Math.floor(a * 3)], vk = on ? "lum" as const : "lisse" as const;
    if (j === 0 && o.hall === i) { // le hall : auvent, deux portes vitrées
      B([x, 1.35, 0.06], [2.5, 2.7, 0.12], "#5A6E7A", "tole"); for (const s of [-1, 1]) B([x + s * 0.6, 1.35, 0.13], [1.0, 2.45, 0.04], o.nuit ? "#FFD890" : "#8FB4C0", o.nuit ? "lum" : "lisse", false, undefined, 0.9);
      B([x, 2.95, 0.9], [3.6, 0.22, 1.8], "#C8C0B0", "beton"); for (const s of [-1, 1]) B([x + s * 1.6, 1.45, 1.6], [0.18, 2.9, 0.18], "#8E98A6", "metal", "poteau"); continue;
    }
    // porte-fenêtre et petite fenêtre
    const p1 = x - 0.75, p2 = x + 1.15, yb = j ? y + 0.12 : y + 1.4, hb = j ? 2.35 : 1.5;
    B([p1, yb + hb / 2, 0.05], [1.72, hb + 0.18, 0.1], "#EDE6D6", "bois"); B([p1, yb + hb / 2, 0.1], [1.5, hb, 0.04], vitre, vk, false, undefined, lum); B([p1, yb + hb / 2, 0.13], [0.09, hb, 0.04], "#EDE6D6", "bois");
    B([p2, y + 1.9, 0.05], [0.98, 1.32, 0.1], "#EDE6D6", "bois"); B([p2, y + 1.9, 0.1], [0.8, 1.14, 0.04], alea(q * 11) < 0.6 ? (o.nuit ? "#1A2238" : "#4A6478") : vitre, alea(q * 11) < 0.6 ? "lisse" : vk, false, undefined, lum);
    if (a < 0.42) B([p1, yb + hb - 0.38 - 0.35 * a, 0.15], [1.56, 0.8 + 0.7 * a, 0.07], PASTEL[(i + j * 2) % 5], "bois"); // store baissé
    if (on && alea(q * 13) < 0.35) B([p1 - 0.5, yb + hb / 2, 0.14], [0.42, hb, 0.03], "#B85A4A", "tissu"); // rideau
    if (!j) continue;
    // balcon
    const c = PASTEL[(i * 2 + Math.floor(o.g)) % 5];
    B([x, y, 0.72], [l - 0.4, 0.18, 1.4], nuance(o.c, 0.94), "beton", o.fin ? "balcon" : false);
    if ((i + j) % 3) B([x, y + 0.58, 1.38], [l - 0.4, 0.9, 0.09], c, "tole");
    else { B([x, y + 1.02, 1.38], [l - 0.4, 0.08, 0.08], "#4A5260", "metal"); for (let k = 0; k < (o.fin ? 9 : 5); k++) B([x - (l - 0.5) / 2 + (k * (l - 0.5)) / (o.fin ? 8 : 4), y + 0.55, 1.38], [0.06, 0.9, 0.06], "#4A5260", "metal"); }
    for (const s of [-1, 1]) B([x + s * (l / 2 - 0.2), y + 1.7, 0.7], [0.12, h - 0.1, 1.36], nuance(o.c, 0.9), "beton");
    if (o.fin && alea(q * 17) < 0.4) { B([x + 1.3, y + 0.3, 1.0], [0.6, 0.36, 0.3], "#B8603A", "beton"); for (let k = 0; k < 3; k++) sp(L, [x + 1.1 + k * 0.2, y + 0.64 + 0.08 * (k % 2), 1.0], [0.3, 0.34, 0.3], k % 2 ? "#D84A5A" : "#4E8E3E", "herbe", undefined, M); }
  }
  // le toit : machinerie de l'ascenseur, antennes râteau
  B([-W * 0.2, H + 1.9, -4], [4.6, 2.2, 4], nuance(o.c, 0.86), "beton"); B([W * 0.28, H + 1.5, -3.4], [2.4, 1.4, 2.6], nuance(o.c, 0.8), "beton");
  for (let i = 0; i < (o.fin ? 5 : 2); i++) { const p: V3 = [-W * 0.42 + i * W * 0.2, H + 0.8, -1.4 - 1.6 * alea(o.g + i)]; B([p[0], p[1] + 1.1, p[2]], [0.07, 2.4, 0.07], "#5A626E", "metal"); for (let k = 0; k < 4; k++) B([p[0], p[1] + 1.5 + k * 0.24, p[2]], [1.1 - k * 0.16, 0.05, 0.05], "#5A626E", "metal", false, [0, 0.4, 0]); }
}
/** Voiture carrée des années soixante-dix (aucune marque). Avant vers +z. */
export function voiture(L: ListeO, M: M4, c: string): void {
  const B = (p: V3, s: V3, k: string, f: Parameters<typeof bx>[4] = "tole", nom: string | false = false, r?: V3) => bx(L, p, s, k, f, r, M, undefined, nom);
  B([0, 0.86, 0], [2.4, 0.72, 5.9], c, "tole", "voiture"); B([0, 1.52, -0.25], [2.08, 0.72, 2.9], nuance(c, 1.04), "tole", "voiture"); B([0, 1.93, -0.25], [2.0, 0.1, 2.7], "#F2EEE4", "tole");
  for (const s of [-1, 1]) { for (const z of [-0.95, 0.42]) B([s * 1.05, 1.53, z], [0.03, 0.52, 1.18], "#33475A", "lisse"); for (const z of [-1.9, 1.85]) { cy(L, [s * 1.1, 0.42, z], [0.86, 0.26, 0.86], "#1E1E22", "mat", [0, 0, PI / 2], M, undefined, false); cy(L, [s * 1.22, 0.42, z], [0.44, 0.06, 0.44], "#C8CCD4", "metal", [0, 0, PI / 2], M, undefined, false); } sp(L, [s * 0.82, 0.96, 2.95], [0.44, 0.44, 0.16], "#FFF4D0", "lisse", undefined, M); B([s * 0.86, 0.98, -2.97], [0.4, 0.24, 0.05], "#C0302A", "lisse"); }
  B([0, 1.53, 1.21], [1.86, 0.54, 0.05], "#33475A", "lisse", false, [-0.18, 0, 0]); B([0, 1.53, -1.71], [1.86, 0.54, 0.05], "#33475A", "lisse", false, [0.18, 0, 0]);
  for (const z of [-3.0, 3.0]) B([0, 0.62, z], [2.46, 0.2, 0.16], "#C8CCD4", "metal"); B([0, 0.96, 2.97], [1.1, 0.26, 0.05], "#2A2E36", "lisse");
}
/** Petit chat. `T` : queue qui bat, oreille qui frémit. Assis, tourné vers +z local. */
export function chat(L: ListeO, M: M4, T: number, c = "#D8863A", c2 = "#F4E4CC"): void {
  const B = (p: V3, s: V3, k: string, r?: V3) => bx(L, p, s, k, "laine", r, M, undefined, false);
  B([0, 0.26, -0.05], [0.3, 0.44, 0.34], c, [0.3, 0, 0]); B([0, 0.16, -0.16], [0.36, 0.3, 0.36], c); B([0, 0.28, 0.14], [0.18, 0.3, 0.08], c2); for (const s of [-1, 1]) B([s * 0.09, 0.1, 0.18], [0.09, 0.2, 0.12], c2);
  const H = tr(M, [0, 0.56, 0.08], [0.06, 0.35 * Math.sin(T * 0.8), 0]), C = (p: V3, s: V3, k: string, r?: V3) => bx(L, p, s, k, "laine", r, H, undefined, false);
  C([0, 0, 0], [0.32, 0.27, 0.27], c); C([0, -0.06, 0.13], [0.17, 0.11, 0.07], c2); for (const s of [-1, 1]) { C([s * 0.11, 0.17, 0], [0.1, 0.13, 0.05], c, [0, 0, s * -0.25 + (s > 0 ? 0.12 * Math.max(0, Math.sin(T * 5)) : 0)]); C([s * 0.075, 0.03, 0.137], [0.05, 0.06, 0.02], "#2E5A3A"); } C([0, -0.025, 0.17], [0.045, 0.03, 0.02], "#C86A6A");
  for (let i = 0; i < 4; i++) B([0.14 + 0.09 * i, 0.07 + 0.02 * i * (1 + Math.sin(T * 2.4)), -0.3 + 0.09 * i], [0.14, 0.09, 0.09], i === 3 ? c2 : c, [0, -0.7, 0]);
}
/** Pin parasol. */
function pin(L: ListeO, p: V3, h: number, T: number, g = 0): void {
  const v = 0.03 * Math.sin(T * 0.8 + g); bx(L, [p[0], p[1] + h * 0.42, p[2]], [0.5, h * 0.86, 0.5], "#7A5638", "bois", [0, g, 0.05], null, undefined, "tronc");
  for (let i = 0; i < 9; i++) { const a = g + i * 2.4, r = i ? h * 0.26 * (0.5 + 0.5 * alea(g + i)) : 0; bx(L, [p[0] + Math.sin(a) * r + v * h, p[1] + h * (0.88 + 0.08 * alea(i + g)), p[2] + Math.cos(a) * r], [h * 0.34, h * 0.13, h * 0.34], nuance("#4A7E42", 0.82 + 0.36 * alea(g + i * 5)), "herbe", [0, a, 0], null, undefined, "~feuillage"); }
}
/** Mer, îles blanches, voiles, collines de calcaire. */
function horizon(L: ListeO, nuit: boolean): void {
  bx(L, [40, -9.2, -330], [900, 1, 520], nuit ? "#16264A" : "#2E7FB8", "lisse", undefined, null, undefined, false);
  for (let i = 0; i < 26; i++) bx(L, [-60 + 200 * alea(i * 3), -8.66, -90 - 260 * alea(i * 5)], [9 + 16 * alea(i), 0.06, 0.8], nuit ? "#3A5488" : "#8CC8E8", "lisse", undefined, null, undefined, false);
  for (const [x, z, l, h] of [[2, -250, 46, 12], [46, -270, 60, 16], [84, -240, 30, 8]] as const) { sp(L, [x, -9, z], [l, h * 1.6, 22], nuit ? "#2A3454" : "#E0D8C4", "pierre"); sp(L, [x + l * 0.2, -9, z + 4], [l * 0.5, h * 2.1, 14], nuit ? "#252E4C" : "#D2C8B0", "pierre"); }
  for (let i = 0; i < 5; i++) { const x = 6 + i * 11 + 5 * alea(i), z = -120 - 60 * alea(i * 3); bx(L, [x, -8.3, z], [2.6, 0.5, 0.8], "#F4F0E6", "mat", undefined, null, undefined, false); bx(L, [x, -6.4, z], [1.7, 3.2, 0.12], "#FFFFFF", "tissu", [0, 0, 0.12], null, undefined, false); }
  for (const [x, z, l, h] of [[-70, 95, 90, 40], [0, 120, 110, 30], [70, 100, 90, 46], [-110, 20, 60, 34]] as const) { sp(L, [x, -4, z], [l, h, 40], nuit ? "#1E2846" : "#CFC4AA", "pierre"); sp(L, [x + 12, -6, z - 10], [l * 0.8, h * 0.72, 34], nuit ? "#1A243E" : "#8FA074", "herbe"); }
}
/** La cité, de jour ou de nuit. Le terrain de béton : 24 × 16 u autour de l'origine. */
export function cite(L: ListeO, nuit: boolean): void {
  horizon(L, nuit);
  bx(L, [0, -0.2, 4], [92, 0.3, 66], "#A89E8E", "beton", undefined, null, undefined, "sol"); bx(L, [0, -4.4, 2], [96, 8, 70], "#9A8E74", "pierre", undefined, null, undefined, false);
  bx(L, [0, -0.04, 0], [25, 0.08, 17], "#C6BEAE", "beton", undefined, null, undefined, "sol"); // le terrain
  for (const x of [-6.2, 0, 6.2]) bx(L, [x, 0.004, 0], [0.05, 0.012, 17], "#9A917F", "beton", undefined, null, undefined, false); bx(L, [0, 0.004, 0], [25, 0.012, 0.05], "#9A917F", "beton", undefined, null, undefined, false);
  const W = (x: number, z: number, sx: number, sz: number) => bx(L, [x, 0.008, z], [sx, 0.016, sz], "#E4DECE", "mat", undefined, null, undefined, false);
  for (const s of [-1, 1]) { W(0, s * 7.7, 23, 0.12); W(s * 11.5, 0, 0.12, 15.4); } W(0, 0, 0.12, 15.4); for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; if (i % 5 !== 3) bx(L, [2.6 * Math.sin(a), 0.008, 2.6 * Math.cos(a)], [0.6, 0.016, 0.1], "#E4DECE", "mat", [0, a, 0], null, undefined, false); }
  // les façades
  immeuble(L, tr(null, [BARRE.x0 + (BARRE.nx * CELL.l) / 2, 0, BARRE.z]), BARRE.nx, BARRE.ny, { c: "#E6D4B2", nuit, g: 1, fin: true, hall: 5 });
  immeuble(L, tr(null, [34, 0, -25], [0, -0.22, 0]), 4, 10, { c: "#DCC8A8", nuit, g: 5 });
  immeuble(L, tr(null, [-33, 0, 10], [0, PI / 2, 0]), 6, 6, { c: "#D8CDB8", nuit, g: 9 });
  immeuble(L, tr(null, [36, 0, 16], [0, -PI / 2, 0]), 6, 5, { c: "#E4D0AC", nuit, g: 13 });
  immeuble(L, tr(null, [-10, 0, 40], [0, PI, 0]), 6, 4, { c: "#DCC8A8", nuit, g: 17 });
  // muret peint au bout du terrain (côté sud), bancs, arbres, réverbères
  for (let i = 0; i < 5; i++) { const x = -12 + i * 5; bx(L, [x, 0.75, 11.4], [4.9, 1.5, 0.5], ["#D8A25A", "#6E9AB4", "#E8DCC4", "#C8705A", "#7FA07A"][i], "platre", undefined, null, undefined, "muret"); bx(L, [x, 1.55, 11.4], [5, 0.14, 0.66], "#D8CDB8", "beton", undefined, null, undefined, false); }
  pq(L, [-2, 0.78, 11.14], [4.6, 1.2], texFrise(), { r: [0, PI, 0], rug: 0.95 });
  banc(L, tr(null, [-14.6, 0, -1], [0, PI / 2, 0]), 2.8); banc(L, tr(null, [-14.6, 0, 4.4], [0, PI / 2, 0]), 2.8);
  pin(L, [18.4, 0, 10.4], 9, 0, 1); pin(L, [-17.8, 0, 8.6], 8, 0, 3); pin(L, [13.4, 0, 14.8], 8.4, 0, 5); arbre(L, [-6, 0, 16], 6.4, 0, { g: 2, c: "#6E9A56" }); arbre(L, [4.6, 0, 17], 5.6, 0, { g: 4, c: "#5E8E4A" }); pin(L, [23.6, 0, -15], 8.4, 0, 7);
  lampadaire(L, [13.6, 0, -6.6], -PI / 2, nuit ? 1 : 0); lampadaire(L, [-13.6, 0, 9.6], PI / 2, nuit ? 1 : 0);
  touffes(L, 0, -9.4, 22, 0.8, 34, 0, "#8A9A54"); touffes(L, 14.6, 0, 2, 12, 26, 0, "#8A9A54", 0, 40); touffes(L, -4, 13.4, 24, 2, 40, 0, "#7E9450", 0, 80);
  voiture(L, tr(null, [-19.4, 0, -4.4], [0, 0.04, 0]), "#C8504A"); voiture(L, tr(null, [21.4, 0, -9.4], [0, PI / 2 + 0.05, 0]), "#5E92B4"); voiture(L, tr(null, [20.6, 0, 8.6], [0, 0.1, 0]), "#E8C86A");
  // vélo appuyé, cageots, ballons crevés, tuyau, bassine
  velo(L, poseVelo([12.9, 0, 5.4], 0.1, -0.13), { bequille: true }, true);
  for (const [x, y, z, r] of [[-11.2, 0.22, -9.6, 0.1], [-10.2, 0.22, -9.8, -0.2], [-10.7, 0.66, -9.7, 0.3]] as const) cageot(L, tr(null, [x, y - 0.22, z], [0, r, 0]));
  cy(L, [-7.6, 0.2, -10.4], [1.1, 0.4, 1.1], "#5E9AC8", "tole", undefined, null, undefined, "bassine");
}
/** Cagette en bois (0,9 × 0,44 × 0,7). */
export function cageot(L: ListeO, M: M4, c = "#D8B47A", nom: string | false = "cagette"): void {
  bx(L, [0, 0.22, 0], [0.8, 0.36, 0.6], nuance(c, 0.55), "bois", undefined, M, undefined, nom);
  for (const y of [0.1, 0.24, 0.38]) { for (const s of [-1, 1]) { bx(L, [0, y, s * 0.33], [0.92, 0.1, 0.04], c, "bois", undefined, M, undefined, false); bx(L, [s * 0.44, y, 0], [0.04, 0.1, 0.68], c, "bois", undefined, M, undefined, false); } }
  for (const x of [-1, 1]) for (const z of [-1, 1]) bx(L, [x * 0.41, 0.23, z * 0.3], [0.08, 0.46, 0.08], nuance(c, 0.86), "bois", undefined, M, undefined, false);
}
const LINGE: Piece[][] = [
  [{ l: 0.9, h: 1.1, c: "#F4F0E6", chemise: true }, { l: 0.7, h: 1.0, c: "#5E92B4" }, { l: 0.8, h: 1.1, c: "#D86A5A", chemise: true }],
  [{ l: 1.5, h: 1.5, c: "#F8F4EA" }, { l: 0.7, h: 0.9, c: "#E8B83A", chemise: true }],
  [{ l: 0.6, h: 0.8, c: "#7FA07A" }, { l: 0.6, h: 0.8, c: "#F4F0E6" }, { l: 0.9, h: 1.2, c: "#8A5A9A" }, { l: 0.5, h: 0.7, c: "#D8A25A" }],
];
/** Balcons (colonne, étage) où sèche le linge. */
const CORDES: Array<[number, number]> = [[6, 1], [7, 2], [5, 2], [4, 1], [3, 3], [2, 1], [6, 3], [1, 2], [4, 4], [7, 4], [5, 5], [2, 5], [6, 5], [3, 6]];
export const balcon = (i: number, j: number): V3 => [BARRE.x0 + CELL.l * (i + 0.5), j * CELL.h, BARRE.z + 1.62];
/** Ce qui bouge dans la cité : linge aux balcons, grande corde entre deux poteaux, chats, goélands. */
export function vieCite(L: ListeO, T: number, nuit = false): void {
  for (const [i, j] of CORDES) { const b = balcon(i, j); linge(L, T, [b[0] - 1.7, b[1] + 2.15, b[2]], [b[0] + 1.7, b[1] + 2.15, b[2]], LINGE[(i + j) % 3].map((p) => (nuit ? { ...p, c: nuance(p.c, 0.8) } : p)), 1, i * 3 + j); }
  for (const x of [-9.4, -1.6]) bx(L, [x, 1.6, -10.6], [0.14, 3.2, 0.14], "#8E98A6", "metal", undefined, null, undefined, false);
  linge(L, T, [-9.4, 3.1, -10.6], [-1.6, 3.1, -10.6], [{ l: 1.7, h: 1.7, c: nuit ? "#B8B8C8" : "#F8F4EA" }, { l: 0.9, h: 1.1, c: "#C8504A", chemise: true }, { l: 1.7, h: 1.6, c: "#8CB4CC" }, { l: 0.8, h: 1.0, c: "#E8C86A", chemise: true }], 1, 5);
  chat(L, tr(null, [-5.6, 1.62, 11.4], [0, PI, 0]), T); chat(L, tr(null, [balcon(6, 1)[0] - 1.4, balcon(6, 1)[1] + 0.1, BARRE.z + 1.0], [0, 0, 0], 0.9), T + 3, "#4A4A52", "#E8E4DC");
  if (!nuit) for (let i = 0; i < 5; i++) goeland(L, [6 + 9 * Math.sin(T * 0.3 + i * 1.7) + i * 3, 13 + 3 * Math.sin(T * 0.5 + i) + i * 1.4, -26 + 8 * Math.cos(T * 0.3 + i * 1.7)], T * 0.3 + i * 1.7 + PI / 2, T, i);
}
/** Goéland : corps, ailes qui battent par moments. */
export function goeland(L: ListeO, p: V3, cap: number, T: number, g = 0, e = 1): void {
  const M = tr(null, p, [0, cap, 0], e), a = 0.35 * Math.sin(T * 6 + g) * (0.4 + 0.6 * Math.max(0, Math.sin(T * 0.9 + g))) + 0.15;
  bx(L, [0, 0, 0], [0.24, 0.22, 0.9], "#FBFBF8", "mat", undefined, M, undefined, false); bx(L, [0, 0.05, 0.55], [0.18, 0.18, 0.26], "#FBFBF8", "mat", undefined, M, undefined, false); bx(L, [0, 0.02, 0.74], [0.07, 0.07, 0.18], "#F2B030", "mat", undefined, M, undefined, false);
  for (const s of [-1, 1]) { const A = tr(M, [s * 0.1, 0.06, 0.05], [0, 0, s * a]); bx(L, [s * 0.5, 0, 0], [0.95, 0.05, 0.42], "#D8DCE2", "mat", undefined, A, undefined, false); const C = tr(A, [s * 0.95, 0, 0], [0, 0, s * -a * 0.8]); bx(L, [s * 0.38, 0, -0.06], [0.75, 0.05, 0.28], "#8E98A6", "mat", undefined, C, undefined, false); }
}
/** La grosse Lune, au bout du regard `de` → `par`. */
export function lune(L: ListeO, de: V3, par: V3, k = 9, r = 46): void {
  const d: V3 = [par[0] - de[0], par[1] - de[1], par[2] - de[2]], p: V3 = [de[0] + d[0] * k, de[1] + d[1] * k, de[2] + d[2] * k];
  L.p.push({ m: tr(null, p, [Math.atan2(d[1], Math.hypot(d[0], d[2])), Math.atan2(-d[0], -d[2]), 0], [r, r, 1], "YXZ"), tex: texLune(), alpha: true, brut: 1.25 });
}

// ------------------------------------------------------------------ Le mur aux ombres
export const MUR = { z: -3.4, l: 22, h: 11 };
export function murOmbres(L: ListeO): void {
  bx(L, [0, -0.15, 0], [44, 0.3, 30], "#C6B89E", "beton", undefined, null, undefined, "sol"); for (const x of [-7.4, 0, 7.4]) bx(L, [x, 0.004, 0], [0.05, 0.012, 24], "#A8987E", "beton", undefined, null, undefined, false);
  bx(L, [0, MUR.h / 2, MUR.z - 0.4], [MUR.l * 2, MUR.h, 0.8], "#EBC48E", "platre", undefined, null, undefined, "mur");
  for (let i = -3; i <= 3; i++) bx(L, [i * 6, MUR.h + 0.15, MUR.z - 0.4], [6, 0.3, 1.1], "#D8A86E", "beton", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) bx(L, [-16 + 32 * alea(i * 3), 0.6 + 8 * alea(i * 5), MUR.z + 0.01], [0.7 + 1.6 * alea(i), 0.5 + 0.9 * alea(i * 7), 0.03], nuance("#EBC48E", 0.9 + 0.14 * alea(i * 9)), "platre", undefined, null, undefined, false);
  cageot(L, tr(null, [-6.8, 0, MUR.z + 1], [0, 0.3, 0])); cageot(L, tr(null, [-6.7, 0.46, MUR.z + 1], [0, -0.1, 0])); touffes(L, 0, MUR.z + 0.25, 26, 0.3, 36, 0, "#A8A05A");
  tube(L, [9.4, 0, MUR.z + 0.2], [9.4, MUR.h, MUR.z + 0.2], 0.24, "#B88A56", "metal"); velo(L, poseVelo([7.4, 0, MUR.z + 0.75], PI / 2, 0.12), {}, true);
}

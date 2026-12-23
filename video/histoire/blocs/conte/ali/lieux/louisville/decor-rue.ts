/**
 * La rue de l'enfance, à Louisville : la même en janvier 1942 (`rue42` : arbres nus, neige), en 1954 (`rue` : été, linge, voitures rondes) et en juin 2016
 * (`rue16` : le cortège, la foule). Repères : la maison d'enfance (rose, à véranda) en x = 0 ; la petite salle de boxe en briques en x = 24 ; le lycée en x = −46 ;
 * chaussée z = 0..10, trottoirs de chaque côté. PUR.
 */
import { arbre, lampadaire, maison, mur, repere, sol, touffes, pancarte } from "../../../atelier/decors";
import { liste, pq } from "../../../atelier/dessin";
import { memoLieu } from "../../../atelier/Scene";
import { texAfficheBoxe, texEnseigne } from "./toile";
import { PI, bx, cy, nuance, pt, sp, tr, tube, voiture, type ListeO, type M4, type V3 } from "./outils";

export const TROTTOIR = 0.14;
/** Maison d'enfance : bois peint en rose pâle, pignon sur rue, véranda. Façade à z = 0 local, véranda devant (z 0..2,5), plancher à 0,55. */
export const FACADE = -7, VERANDA = 0.55 + 0.1;
export function maisonEnfance(L: ListeO, M: M4, hiver = false): void {
  const l = 8.2, h = 4.3, p = 9.5, R = "#EDB4A8", BL = "#FBF6EC", y0 = 0.55, B = (q: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "bois", r?: V3, nom: string | false = false, lum?: number) => bx(L, q, s, c, k, r, M, lum, nom);
  B([0, y0 / 2, -p / 2], [l - 0.2, y0, p - 0.2], "#8A8078", "brique", undefined, "soubassement");
  B([0, y0 + h / 2, -p / 2], [l, h, p], R, "bois", undefined, "maison");
  for (let i = 0; i < 15; i++) { const y = y0 + 0.15 + i * 0.285; B([0, y, 0.015], [l + 0.02, 0.035, 0.05], nuance(R, 0.84), "bois"); for (const s of [-1, 1]) B([s * (l / 2 + 0.01), y, -p / 2], [0.05, 0.035, p], nuance(R, 0.84), "bois"); }
  for (const s of [-1, 1]) B([s * (l / 2 - 0.02), y0 + h / 2, 0.02], [0.2, h, 0.12], BL);
  // pignon : planches décroissantes, œil-de-bœuf, toit à deux pans (faîte vers la rue)
  const pente = 0.62, H = (l / 2 + 0.1) * Math.tan(pente), n = 9;
  for (let i = 0; i < n; i++) { const w = l * (1 - (i + 0.4) / n); B([0, y0 + h + (H * (i + 0.5)) / n, -p / 2], [w, H / n + 0.02, p - 0.1], i % 2 ? R : nuance(R, 0.94), "bois"); }
  B([0, y0 + h + 0.95, 0.02], [1.0, 1.0, 0.08], "#5A6A7A", "lisse"); for (const [x, y, a, b] of [[0, 0, 0.07, 1], [0, 0, 1, 0.07], [-0.52, 0, 0.1, 1.12], [0.52, 0, 0.1, 1.12], [0, 0.52, 1.14, 0.1], [0, -0.52, 1.2, 0.12]]) B([x, y0 + h + 0.95 + y, 0.07], [a, b, 0.08], BL);
  const lp = (l / 2 + 0.55) / Math.cos(pente);
  for (const s of [-1, 1]) {
    B([(s * (l / 2 + 0.55)) / 2, y0 + h + H / 2 + 0.02 - 0.12, -p / 2 + 0.1], [lp, 0.16, p + 1.0], hiver ? "#E8EEF4" : "#5E6470", hiver ? "neige" : "beton", [0, 0, -s * pente]);
    B([(s * (l / 2 + 0.55)) / 2, y0 + h + H / 2 - 0.16, 0.56], [lp, 0.24, 0.1], BL, "bois", [0, 0, -s * pente]);
    for (let i = 0; i < 8; i++) { const u = (i + 0.5) / 8; B([s * (l / 2 + 0.55) * u, y0 + h + H * (1 - u) - 0.0, -p / 2 + 0.1], [0.05, 0.05, p + 1], hiver ? "#D0DAE4" : "#4A505C", "beton"); }
  }
  bx(L, [2.2, y0 + h + 2.4, -p * 0.62], [0.8, 2.6, 0.8], "#A85A42", "brique", undefined, M, undefined, false);
  // véranda : plancher, poteaux, balustrade, toit plat incliné, marches
  B([0, y0 / 2, 1.25], [l, y0, 2.5], "#9A9088", "bois", undefined, "veranda"); B([0, y0 + 0.05, 1.27], [l + 0.12, 0.1, 2.6], "#A89880", "parquet", undefined, "veranda");
  for (const x of [-l / 2 + 0.2, -1.25, 1.25, l / 2 - 0.2]) { B([x, y0 + 1.75, 2.3], [0.2, 3.3, 0.2], BL, "bois", undefined, "poteau"); B([x, y0 + 0.2, 2.3], [0.32, 0.3, 0.32], BL); B([x, y0 + 3.2, 2.3], [0.32, 0.2, 0.32], BL); }
  B([0, y0 + 3.62, 1.35], [l + 0.5, 0.14, 2.9], hiver ? "#E8EEF4" : "#5E6470", hiver ? "neige" : "beton", [0.13, 0, 0]); B([0, y0 + 3.4, 2.36], [l + 0.2, 0.28, 0.12], BL);
  for (const [a, b] of [[-l / 2 + 0.2, -1.25], [1.25, l / 2 - 0.2]]) { B([(a + b) / 2, y0 + 1.0, 2.3], [b - a, 0.1, 0.12], BL, "bois", undefined, "balustrade"); B([(a + b) / 2, y0 + 0.28, 2.3], [b - a, 0.08, 0.08], BL); const m = Math.round((b - a) / 0.24); for (let i = 1; i < m; i++) B([a + ((b - a) * i) / m, y0 + 0.64, 2.3], [0.06, 0.7, 0.06], BL); }
  for (let i = 0; i < 2; i++) B([0, (y0 * (2 - i)) / 6 + 0.0, 2.72 + i * 0.4], [2.3, (y0 * (2 - i)) / 3, 0.42], "#A89880", "bois", undefined, "marche");
  // porte moustiquaire, deux fenêtres à rideaux, numéro, suspension, boîte aux lettres
  B([0, y0 + 1.65, 0.04], [1.7, 3.2, 0.12], BL); B([0, y0 + 1.6, 0.09], [1.35, 3.0, 0.1], "#3E7A72"); B([0, y0 + 2.2, 0.15], [1.0, 1.3, 0.03], hiver ? "#FFD890" : "#9AB0B8", hiver ? "lum" : "lisse", undefined, false, 1.2); B([0, y0 + 0.9, 0.15], [1.0, 0.8, 0.03], "#2F625C"); sp(L, pt(M, [0.52, y0 + 1.5, 0.2]), [0.13, 0.13, 0.13], "#D8B44A", "metal");
  for (const x of [-2.7, 2.7]) {
    B([x, y0 + 1.95, 0.03], [1.7, 1.9, 0.08], hiver ? "#FFD28A" : "#6A8090", hiver ? "lum" : "lisse", undefined, false, 1.35);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B([x + s * (0.68 - i * 0.16), y0 + 1.95, 0.08], [0.17, 1.8, 0.03], i % 2 ? "#F2E2C8" : "#FFF6E4", "tissu");
    for (const [a, b, c, d] of [[0, 0, 0.08, 1.9], [0, 0.1, 1.7, 0.08], [-0.88, 0, 0.14, 2.1], [0.88, 0, 0.14, 2.1], [0, 1.02, 1.94, 0.16], [0, -1.02, 2.0, 0.14]]) B([x + a, y0 + 1.95 + b, 0.1], [c, d, 0.1], BL);
  }
  // rocking-chair et pot de fleurs
  const C = tr(M, [-2.7, y0 + 0.1, 1.1], [0, 0.25, 0]);
  for (const s of [-1, 1]) { bx(L, [s * 0.4, 0.06, 0], [0.08, 0.07, 1.2], "#7A4A2A", "bois", undefined, C, undefined, false); for (const z of [-0.32, 0.34]) bx(L, [s * 0.38, 0.5, z], [0.08, 0.9, 0.08], "#7A4A2A", "bois", undefined, C, undefined, false); bx(L, [s * 0.4, 0.86, 0.02], [0.1, 0.07, 0.86], "#7A4A2A", "bois", undefined, C, undefined, false); }
  bx(L, [0, 0.5, 0], [0.84, 0.08, 0.8], "#8A5632", "bois", undefined, C, undefined, "rocking-chair"); for (let i = 0; i < 5; i++) bx(L, [-0.3 + i * 0.15, 1.05, -0.36], [0.07, 1.0, 0.05], "#8A5632", "bois", [-0.12, 0, 0], C, undefined, false); bx(L, [0, 1.56, -0.42], [0.84, 0.16, 0.07], "#7A4A2A", "bois", [-0.12, 0, 0], C, undefined, false);
  for (const x of [1.75, 3.5]) { cy(L, [x, y0 + 0.32, 1.9], [0.5, 0.45, 0.5], "#B8583A", "beton", undefined, M, undefined, false); if (!hiver) for (let i = 0; i < 9; i++) sp(L, pt(M, [x + 0.2 * Math.sin(i * 2.4), y0 + 0.66 + 0.09 * (i % 3), 1.9 + 0.2 * Math.cos(i * 2.4)]), [0.2, 0.18, 0.2], i % 3 ? "#D8405A" : "#4E8E3E", "tissu"); }
}
/** La petite salle : briques, grande baie à petits carreaux dépolis, enseigne peinte. Façade à z = 0 local ; le trou de la porte est à x = −2,6. */
export const SALLE_X = 24, SALLE_Z = -4.2, PORTE_SALLE = { x: SALLE_X - 2.6, l: 1.9, h: 3.5 };
function salleExterieure(L: ListeO): void {
  const M = repere([SALLE_X, TROTTOIR, SALLE_Z]), l = 9.4, h = 5.3, p = 9, B = (q: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "brique", r?: V3, nom: string | false = false, lum?: number) => bx(L, q, s, c, k, r, M, lum, nom);
  const BR = "#A4523C";
  mur(L, [SALLE_X - l / 2, SALLE_Z], [SALLE_X + l / 2, SALLE_Z], h, { c: BR, k: "brique", ep: 0.4, y: TROTTOIR, plinthe: "#5A4A44", corniche: "#D8CDB8", cadre: "#E8DCC4", ouv: [{ d: l / 2 - 2.6 - 0.95, l: 1.9, h: 3.5 }, { d: l / 2 - 0.6, l: 4.4, h: 2.3, y: 1.25 }] });
  B([0, h / 2, -p / 2 - 0.4], [l - 0.4, h, p - 0.8], "#3A2A24", "beton", undefined, false);
  for (const s of [-1, 1]) B([s * (l / 2 - 0.1), h / 2, -p / 2], [0.3, h, p], BR, "brique", undefined, "mur"); B([0, h + 0.2, -p / 2], [l + 0.1, 0.5, p + 0.2], BR, "brique"); B([0, h + 0.5, 0], [l + 0.3, 0.16, 0.6], "#D8CDB8", "pierre");
  // baie : petits carreaux chauds
  for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) B([-0.6 + 0.37 + i * 0.735, 1.25 + 0.38 + k * 0.77, 0.02], [0.68, 0.72, 0.05], (i * 3 + k) % 5 === 1 ? "#F0D8A0" : "#E2C486", "lum", undefined, false, 0.78);
  for (let i = 0; i <= 6; i++) B([-0.6 + i * 0.735, 2.4, 0.07], [0.07, 2.3, 0.1], "#3A3A40", "metal"); for (let k = 0; k <= 3; k++) B([1.6, 1.25 + k * 0.77, 0.07], [4.4, 0.07, 0.1], "#3A3A40", "metal");
  B([-2.6, 1.75, -0.35], [2.2, 3.6, 0.05], "#FFDFA0", "lum", undefined, false, 1.7); // l'intérieur, plein de lumière, derrière le battant
  // enseignes
  B([0.0, 4.45, 0.27], [6.6, 1.0, 0.14], "#2A2622", "bois"); pq(L, [0, 4.45, 0.35], [6.4, 0.9], texEnseigne("SALLE DE BOXE", "#F2E6CC", "#A8242C", 0.14), { M, rug: 0.7 });
  tube(L, pt(M, [-4.2, 4.4, 0.2]), pt(M, [-4.2, 4.4, 1.7]), 0.07, "#2A2A30", "metal"); const E = tr(M, [-4.2, 3.72, 1.1], [0, PI / 2, 0]);
  bx(L, [0, 0, 0], [1.3, 1.2, 0.1], "#F2E6CC", "tole", undefined, E, undefined, false); for (const s of [-1, 1]) { sp(L, pt(E, [0.04, 0.12, s * 0.07]), [0.66, 0.66, 0.12], "#B8242C", "lisse"); bx(L, [0.02, -0.34, s * 0.07], [0.44, 0.22, 0.06], "#B8242C", "lisse", undefined, E, undefined, false); sp(L, pt(E, [-0.3, 0.02, s * 0.08]), [0.24, 0.36, 0.1], "#D8404A", "lisse"); }
  [[-4.1, 2.1, 0], [4.2, 2.3, 1]].forEach(([x, y, g]) => pq(L, [x, y, 0.22], [0.85, 1.2], texAfficheBoxe(g), { M, r: [0, 0, 0.03 * (g ? 1 : -1)], rug: 0.9 }));
  B([-2.6, 0.03, 0.75], [2.3, 0.08, 1.0], "#A8A49A", "pierre", undefined, false);
  for (let i = 0; i < 2; i++) { cy(L, [3.6 + i * 0.0, 0.45, 0.75], [0.8, 0.9, 0.8], "#8A9098", "tole", undefined, M, undefined, i ? false : "poubelle"); }
}
/** Le lycée : briques, colonnes, marches, grandes fenêtres. */
export const LYCEE_X = -46;
function lycee(L: ListeO): void {
  const M = repere([LYCEE_X, TROTTOIR, -5.2]), B = (q: V3, s: V3, c: string, k: Parameters<typeof bx>[4] = "brique", nom: string | false = false, lum?: number) => bx(L, q, s, c, k, undefined, M, lum, nom);
  B([0, 5, -6], [26, 10, 12], "#9A4E3A", "brique", "lycee"); B([0, 10.2, -6], [26.6, 0.5, 12.6], "#E2D8C4", "pierre"); B([0, 0.7, 0.05], [26.2, 1.4, 0.3], "#D0C6B2", "pierre");
  B([0, 5.4, 0.7], [8.4, 10.4, 1.6], "#A8563F", "brique", "lycee"); B([0, 8.3, 1.75], [8.8, 1.3, 1.4], "#E8DEC8", "pierre"); for (let i = 0; i < 5; i++) B([0, 9.05 + i * 0.32, 1.7], [8.6 * (1 - i / 5), 0.34, 1.2], "#E8DEC8", "pierre");
  for (const x of [-3.4, -1.7, 1.7, 3.4]) cy(L, [x, 4.6, 2.2], [0.62, 6.2, 0.62], "#F0E8D6", "pierre", undefined, M, undefined, "colonne");
  for (let i = 0; i < 3; i++) B([0, 0.2 * (3 - i), 2.2 + i * 0.5], [8.6, 0.4 * (3 - i), i ? 0.55 : 1.4], "#D8CEBA", "pierre", "marche");
  B([0, 3.4, 1.55], [2.8, 4.4, 0.1], "#3E5A4A", "bois"); B([0, 3.6, 1.62], [2.3, 3.2, 0.05], "#C8DCE4", "lisse"); B([0, 3.4, 1.66], [0.12, 4.4, 0.06], "#2E463A", "bois");
  pq(L, [0, 8.3, 2.47], [7.4, 1.05], texEnseigne("LYCÉE", "#E8DEC8", "#3A3028", 0.142), { M, rug: 0.8 });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const x = s * (5.4 + i * 2.1), y = 3.1 + k * 4; B([x, y, 0.04], [1.4, 2.6, 0.1], "#8AA4B4", "lisse"); for (const [a, b, c, d] of [[0, 0, 0.09, 2.6], [0, 0.4, 1.4, 0.09], [0, -0.4, 1.4, 0.09]]) B([x + a, y + b, 0.11], [c, d, 0.07], "#F4EEDF", "bois"); B([x, y - 1.4, 0.16], [1.7, 0.16, 0.36], "#E2D8C4", "pierre"); }
}
export const POTEAU: V3 = [5.2, TROTTOIR, -0.75];
export const rue = memoLieu((ou) => {
  const L = liste(), H = ou === "rue42", F = ou === "rue16", HERBE = H ? "#E4EAF0" : F ? "#6AA04A" : "#78A850", FE = H ? undefined : F ? "#4E8E3E" : "#5A9A3E";
  sol(L, 0, 0, 260, 200, HERBE, H ? "neige" : "herbe", -0.02, 0.4);
  sol(L, 0, 5, 200, 10, F ? "#4E5158" : "#7E7A76", "beton", 0, 0.3);
  for (const z of [-1.5, 11.5]) sol(L, 0, z, 200, 3, H ? "#D8DCE0" : "#C4BCAC", "carrelage", TROTTOIR, 0.3);
  if (F) for (let i = 0; i < 40; i++) bx(L, [-78 + i * 4, 0.01, 5], [1.8, 0.012, 0.14], "#E8D88A", "mat", undefined, null, undefined, false);
  if (H) { for (let i = 0; i < 60; i++) { const a = Math.sin(i * 71.3) * 43758.5, q = a - Math.floor(a); sp(L, [-50 + i * 1.7, 0.02, i % 2 ? 0.25 : 9.8], [1.5 + q, 0.22 + 0.2 * q, 0.6], "#F2F6FA", "neige"); } for (const z of [3.6, 6.4]) for (let i = -8; i <= 8; i++) bx(L, [i * 5.9, -0.019, z], [5.91, 0.06, 0.5], "#6E6A68", "beton", undefined, null, undefined, false); }
  // allées, maisons
  bx(L, [0, 0.06, -3.6], [1.9, 0.12, 1.6], "#B8B0A0", "pierre", undefined, null, undefined, "allee");
  maisonEnfance(L, repere([0, -0.0, FACADE]), H);
  const T0 = H ? "#DCE4EC" : "#6A5048";
  maison(L, repere([-14, 0, -7]), { l: 8.4, h: 4.6, p: 8, c: "#9DB4C0", toit: T0, k: "bois", volets: "#F2EEE4", etages: 1, porte: "#8A3A2E", lum: H ? (i) => (i === 1 ? 0.8 : 0) : undefined });
  maison(L, repere([12.4, 0, -7.4]), { l: 8, h: 4.4, p: 8, c: "#E8D49A", toit: H ? "#DCE4EC" : "#5A6A5A", k: "bois", volets: "#4A7A5A", etages: 1, porte: "#3A5A7A", lum: H ? (i) => (i === 0 ? 0.7 : 0) : undefined });
  maison(L, repere([-27, 0, -7]), { l: 8.4, h: 6.4, p: 8, c: "#D8CDB8", toit: T0, k: "bois", volets: "#7A4A3A", etages: 2 });
  maison(L, repere([36, 0, -7]), { l: 8.6, h: 5, p: 8, c: "#B8C8A8", toit: H ? "#DCE4EC" : "#6A6A74", k: "bois", volets: "#F2EEE4", etages: 1 });
  for (const [x, c, i] of [[-22, "#C8A890", 0], [-9.5, "#A8BCA8", 1], [3, "#E0D8C8", 2], [15.5, "#C89A8A", 3], [28, "#A8B4C8", 4]] as Array<[number, string, number]>) maison(L, repere([x, 0, 20], PI), { l: 8.4, h: 4.6 + (i % 2), p: 8, c, toit: i % 2 ? T0 : H ? "#D4DCE6" : "#4E5866", k: "bois", volets: i % 2 ? "#F2EEE4" : "#5A6A7A", etages: 1 });
  salleExterieure(L);
  if (F) lycee(L); else maison(L, repere([-40, 0, -7]), { l: 8.6, h: 5, p: 8, c: "#C8B49A", toit: T0, k: "bois", volets: "#4A5A6A", etages: 1 });
  // arbres, haies, clôtures, lampadaires, poteaux et fils
  const A = (x: number, z: number, h: number, g: number) => arbre(L, [x, -0.02, z], h, 0, { c: FE, g, nu: H });
  A(-6.6, -5.2, F ? 9 : 7, 1); A(7.2, -8.4, 8, 2); A(-20.4, -4.8, 7.6, 3); A(18.0, -8.2, 8.4, 4); A(31, -5.4, 7.4, 5); A(-33.5, -4.8, F ? 6 : 8, 6); A(-3.4, 15.4, 7, 7); A(9.4, 15, 8, 8); A(22, 15.2, 7.6, 9); A(-15.8, 15.2, 8, 10);
  for (let i = 0; i < 18; i++) arbre(L, [-84 + i * 10 + 3 * Math.sin(i * 7), -0.02, -30 - 6 * ((i * 7) % 3)], 9 + 3 * ((i * 5) % 3), 0, { c: H ? "#6A5A52" : nuance("#5A8A4A", 0.85 + 0.1 * (i % 3)), g: i, nu: H });
  if (!H) { for (const [x, l] of [[-3.0, 2.6], [3.0, 2.6]]) for (let i = 0; i < 4; i++) sp(L, [x - l / 2 + (i + 0.5) * (l / 4), 0.32, -3.95], [0.9, 0.8, 0.75], i % 2 ? "#4E8E3E" : "#5EA04A", "herbe"); touffes(L, 0, -5.4, 60, 3, 90, 0, "#6AA84A", -0.02, 3); touffes(L, 0, 14, 60, 2, 40, 0, "#6AA84A", -0.02, 9); }
  for (let i = 0; i < 26; i++) { const x = -9.6 + (i % 13) * 0.32, z = i < 13 ? -3.6 : -3.6; if (i < 13) bx(L, [x, 0.5, z], [0.2, 1.0, 0.07], "#FBF6EC", "bois", undefined, null, undefined, i % 4 ? false : "cloture"); } for (const y of [0.32, 0.76]) bx(L, [-7.7, y, -3.66], [4.1, 0.09, 0.06], "#F2EBDC", "bois", undefined, null, undefined, false);
  for (const x of [-25, -10.4, 17.2, 33]) { cy(L, [x, 4.4, -2.7], [0.26, 8.8, 0.26], "#6A5240", "bois", undefined, null, undefined, "poteau"); bx(L, [x, 8.1, -2.7], [0.16, 0.16, 2.2], "#6A5240", "bois", undefined, null, undefined, false); }
  for (const [a, b] of [[-25, -10.4], [-10.4, 17.2], [17.2, 33]]) for (const z of [-3.6, -1.8]) { let q: V3 = [a, 8.2, z]; for (let i = 1; i <= 12; i++) { const u = i / 12, r: V3 = [a + (b - a) * u, 8.2 - (b - a) * 0.035 * 4 * u * (1 - u), z]; tube(L, q, r, 0.03, "#2A2A30"); q = r; } }
  lampadaire(L, POTEAU, 0, H ? 0.6 : 0, 5.2); lampadaire(L, [-16.6, TROTTOIR, -0.75], 0, H ? 0.6 : 0, 5.2); lampadaire(L, [29.4, TROTTOIR, -0.75], 0, 0, 5.2); lampadaire(L, [-4, TROTTOIR, 10.8], PI, H ? 0.6 : 0, 5.2);
  // boîte aux lettres sur pied, bouche d'incendie, plaque de rue
  tube(L, [2.2, 0, -3.3], [2.2, 1.35, -3.3], 0.1, "#FBF6EC", "bois"); bx(L, [2.2, 1.5, -3.3], [0.36, 0.34, 0.66], "#3E6A8A", "tole", undefined, null, undefined, "boite aux lettres"); bx(L, [2.42, 1.62, -3.4], [0.03, 0.3, 0.08], "#D0282E", "lisse", undefined, null, undefined, false);
  cy(L, [9.3, 0.5, -0.6], [0.36, 0.8, 0.36], "#C83028", "tole", undefined, null, undefined, "bouche d'incendie"); sp(L, [9.3, 0.94, -0.6], [0.4, 0.3, 0.4], "#C83028", "tole"); for (const s of [-1, 1]) cy(L, [9.3 + s * 0.2, 0.62, -0.6], [0.18, 0.16, 0.18], "#A8241E", "tole", [0, 0, PI / 2], null, undefined, false);
  // voitures garées (jamais en 2016 : la rue est au cortège)
  if (!F) {
    voiture(L, repere([-15, 0, 8.6], -PI / 2), { c: H ? "#3A4A5A" : "#4A8A8E", toit: H ? "#EDF1F5" : "#F2EAD8" }); voiture(L, repere([19.6, 0, 8.6], -PI / 2), { c: H ? "#5A3A34" : "#C8A24A", toit: H ? "#EDF1F5" : "#F6EEDC" }); voiture(L, repere([32, 0, 1.5], PI / 2), { c: "#2E3A4A", toit: H ? "#EDF1F5" : undefined }); voiture(L, repere([-29, 0, 1.5], PI / 2), { c: H ? "#2E3440" : "#A84A44" });
    if (H) pancarteNeige(L);
  }
  void pancarte;
  return L;
});
function pancarteNeige(L: ListeO): void { for (const [x, z] of [[3.4, -4.4], [-4.6, -4.2]]) { sp(L, [x, 0.35, z], [0.95, 0.85, 0.95], "#F6F9FC", "neige"); sp(L, [x, 0.98, z], [0.66, 0.6, 0.66], "#F6F9FC", "neige"); sp(L, [x, 1.44, z], [0.46, 0.44, 0.46], "#F6F9FC", "neige"); for (const s of [-1, 1]) sp(L, [x + s * 0.09, 1.5, z + 0.21], [0.05, 0.05, 0.05], "#22201E"); tube(L, [x, 1.44, z + 0.2], [x, 1.42, z + 0.42], 0.05, "#E8803A"); if (x < 0) break; } }

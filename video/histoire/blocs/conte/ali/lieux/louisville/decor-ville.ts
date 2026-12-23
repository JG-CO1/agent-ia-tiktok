/** Décors de la médaille et de la fin : avenue de New York, défilé à Louisville, restaurant, façade et hall du centre. PUR. */
import { ASSISE, affiche, arbre, banc, chaise, lampadaire, mur, plante, repere, sol, suspension, table, tasse, touffes } from "../../../atelier/decors";
import { liste, pq } from "../../../atelier/dessin";
import { memoLieu } from "../../../atelier/Scene";
import { texPanneau } from "../../../atelier/toile";
import { ceinture, gantsPendus } from "../../commun";
import { dansChampion, texAfficheBoxe, texEnseigne, texFenetres, texLettres } from "./toile";
import { PI, bx, cy, nuance, pt, sp, tr, tube, voiture, type ListeO, type V3 } from "./outils";

/** Immeuble : corps, bandeaux, fenêtres dessinées (façades vers ±x et ±z), acrotère. */
function immeuble(L: ListeO, x: number, z: number, l: number, p: number, h: number, c: string, g: number, o: { allume?: string; part?: number; y?: number; ny?: number; brut?: number } = {}): void {
  const y = o.y ?? 0, T = texFenetres(g, c, o.allume ?? "#FFD890", nuance(c, 0.55), Math.max(4, Math.round(l / 1.6)), o.ny ?? Math.max(4, Math.round(h / 2.6)), o.part ?? 0.35);
  bx(L, [x, y + h / 2, z], [l, h, p], c, "beton", undefined, null, undefined, "immeuble");
  for (const [dx, dz, r, w] of [[0, p / 2 + 0.03, 0, l], [l / 2 + 0.03, 0, PI / 2, p], [-l / 2 - 0.03, 0, -PI / 2, p], [0, -p / 2 - 0.03, PI, l]] as Array<[number, number, number, number]>) pq(L, [x + dx, y + h / 2 + 0.8, z + dz], [w - 0.3, h - 2.4], T, { r: [0, r, 0], rug: 0.5 });
  bx(L, [x, y + h + 0.15, z], [l + 0.4, 0.5, p + 0.4], nuance(c, 1.15), "pierre", undefined, null, undefined, false);
}
// ------------------------------------------------------------------ New York, 1960 : fin d'après-midi dorée, avenue le long de z
export const newyork = memoLieu(() => {
  const L = liste();
  sol(L, 0, -40, 11, 140, "#4A4A50", "beton"); for (const s of [-1, 1]) sol(L, s * 9, -40, 7, 140, "#A8A29A", "carrelage", 0.16); for (let i = 0; i < 30; i++) bx(L, [0, 0.006, 24 - i * 4.4], [0.16, 0.012, 2.2], "#E8D88A", "mat", undefined, null, undefined, false);
  for (let i = 0; i < 8; i++) bx(L, [-4.6 + i * 1.3, 0.006, 2.4], [0.7, 0.012, 2.6], "#E4E0D6", "mat", undefined, null, undefined, false);
  const C = ["#8A5A48", "#B8A48A", "#7A6A64", "#A87A5A", "#6A7078", "#C0AE92"];
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const q = (i * 7 + (s > 0 ? 3 : 0)) % 6, h = 15 + ((i * 13 + (s > 0 ? 5 : 0)) % 7) * 5.2, z = 10 - i * 11.5; immeuble(L, s * (17 + (i % 2)), z, 9.4, 11, h, C[q], i * 3 + (s > 0 ? 50 : 0), { part: 0.3 }); if (i % 3 === 1) { bx(L, [s * 17, h + 3, z], [5, 6, 6], C[q], "beton", undefined, null, undefined, false); bx(L, [s * 17, h + 8, z], [2.6, 5, 3], nuance(C[q], 1.1), "beton", undefined, null, undefined, false); }
    // rez-de-chaussée : vitrines chaudes, stores
    bx(L, [s * 12.75, 1.9, z], [0.12, 2.9, 7.4], "#FFD69A", "lum", undefined, null, 0.95, false); for (let k = 0; k < 4; k++) bx(L, [s * 12.68, 1.9, z - 3.7 + k * 2.47], [0.2, 3.1, 0.18], "#2E2A2A", "metal", undefined, null, undefined, false); bx(L, [s * 12.0, 3.75, z], [1.7, 0.12, 7.8], ["#A8323A", "#2E6A5A", "#C8A03A"][i % 3], "tissu", [0, 0, s * 0.3], null, undefined, false); }
  // deux gratte-ciel au fond de l'avenue
  immeuble(L, -5, -118, 16, 12, 62, "#8A8C94", 91, { part: 0.5, ny: 30 }); bx(L, [-5, 68, -118], [9, 14, 8], "#94969E", "beton", undefined, null, undefined, false); bx(L, [-5, 78, -118], [4.4, 9, 4], "#A0A2AA", "beton", undefined, null, undefined, false); tube(L, [-5, 82, -118], [-5, 96, -118], 0.7, "#C8CCD4", "metal"); immeuble(L, 13, -112, 13, 12, 44, "#7A6458", 93, { part: 0.4, ny: 22 });
  const E = (l: string, s: number, z: number, y: number, f: string, e: string) => { const M = tr(null, [s * 11.0, y, z], [0, 0, 0]); bx(L, [0, 0, 0], [2.7, 1.0, 0.24], "#22222A", "metal", undefined, M, undefined, false); pq(L, [0, 0, 0.14], [2.5, 0.82], texEnseigne(l, f, e, 0.33), { M, lum: 1.1 }); };
  E("HÔTEL", -1, -7, 5.4, "#7A1E2A", "#FFE8B0"); E("CINÉMA", 1, -13, 6.2, "#1E3A6A", "#FFF0C0"); E("CAFÉ", -1, -24, 5.6, "#2A5A3A", "#FFF0C0");
  for (const [s, z] of [[-1, -3], [1, -9], [-1, -20], [1, -28]]) lampadaire(L, [s * 6.1, 0.16, z], s > 0 ? -PI / 2 : PI / 2, 1, 6.2);
  cy(L, [-6.4, 0.6, 1.0], [0.4, 0.9, 0.4], "#C83028", "tole", undefined, null, undefined, "bouche d'incendie"); sp(L, [-6.4, 1.1, 1.0], [0.44, 0.34, 0.44], "#C83028", "tole"); cy(L, [1.6, 0.01, -3.4], [1.3, 0.02, 1.3], "#2E2E34", "metal", undefined, null, undefined, false);
  voiture(L, repere([4.1, 0, -16], PI), { c: "#3A5A7A", toit: "#E8E0D0" }); voiture(L, repere([4.1, 0, 6.5], PI), { c: "#7A2E34" });
  return L;
});
// ------------------------------------------------------------------ Le défilé à Louisville : briques, balcons, guirlandes
export const PUBLIC_DEFILE = [{ c: [-6.0, 0.16, -6] as V3, ry: PI / 2, rangs: 4, parRang: 40, energie: 1, g: 21, marche: 0.16, nuit: 0.1 }, { c: [6.0, 0.16, -6] as V3, ry: -PI / 2, rangs: 4, parRang: 40, energie: 1, g: 821, marche: 0.16, nuit: 0.1 }];
export const defile = memoLieu(() => {
  const L = liste();
  sol(L, 0, -20, 10.4, 90, "#6E6A68", "beton"); for (const s of [-1, 1]) sol(L, s * 8.4, -20, 6.4, 90, "#C0B6A4", "carrelage", 0.16);
  const C = ["#A4563E", "#C8A078", "#8E4A3A", "#D8C09A", "#9A6248"];
  for (const s of [-1, 1]) for (let i = 0; i < 7; i++) { const z = 12 - i * 9.4, h = 9 + ((i * 5 + (s > 0 ? 2 : 0)) % 4) * 1.6, c = C[(i + (s > 0 ? 2 : 0)) % 5]; immeuble(L, s * 15.6, z, 7.6, 9.2, h, c, 200 + i + (s > 0 ? 20 : 0), { part: 0.12, allume: "#D8ECF4", ny: 4 }); bx(L, [s * 11.4, 3.3, z], [1.2, 0.12, 8.2], i % 2 ? "#F2EEE4" : "#C8323A", "tissu", [0, 0, s * 0.35], null, undefined, false); for (let k = 0; k < 4; k++) bx(L, [s * 11.68, h * 0.62, z - 3 + k * 2], [0.06, 0.6, 1.5], ["#C8323A", "#F6F2E6", "#2E5AA8", "#F6F2E6"][k], "tissu", undefined, null, undefined, false); }
  for (let r = 0; r < 5; r++) { const z = 4 - r * 8; let q: V3 = [-11.6, 9.4, z]; for (let i = 1; i <= 18; i++) { const u = i / 18, p: V3 = [-11.6 + 23.2 * u, 9.4 - 2.2 * 4 * u * (1 - u), z]; tube(L, q, p, 0.03, "#F6F2E6"); bx(L, [p[0], p[1] - 0.3, p[2]], [0.5, 0.6, 0.02], ["#C8323A", "#F2C23C", "#2E5AA8", "#F6F2E6"][(i + r) % 4], "tissu", [0, 0, PI / 4], null, undefined, false); q = p; } }
  bx(L, [0, 7.0, -14], [11, 1.5, 0.08], "#F6F0E0", "tissu", undefined, null, undefined, false); pq(L, [0, 7.0, -13.94], [10.6, 1.3], texEnseigne("BIENVENUE CHAMPION", "#F6F0E0", "#B8282E", 0.123), { rug: 0.9 });
  bx(L, [0, 6, -66], [40, 14, 2], "#A8B8C0", "beton", undefined, null, undefined, false);
  return L;
});
// ------------------------------------------------------------------ Le restaurant : damier, comptoir, tables ; devanture côté +z, trottoir dehors
export const RESTO = { zv: 5.0, porte: { x0: 3.0, l: 1.8 }, table: [0.9, 0, 1.55] as V3 };
export const TABLES: Array<{ p: V3; sieges: Array<[number, number, number]> }> = [
  { p: [-3.6, 0, 1.7], sieges: [[-5.05, 1.7, PI / 2], [-2.15, 1.7, -PI / 2]] }, { p: [-3.9, 0, -1.2], sieges: [[-5.35, -1.2, PI / 2], [-2.45, -1.2, -PI / 2]] }, { p: [4.7, 0, -0.9], sieges: [[4.7, -2.2, 0], [4.7, 0.4, PI]] },
];
export const restaurant = memoLieu(() => {
  const L = liste(), zv = RESTO.zv;
  for (let i = 0; i < 14; i++) for (let k = 0; k < 11; k++) bx(L, [-6.5 + i, -0.038, -4.9 + k * 0.95], [1.0, 0.1, 0.95], (i + k) % 2 ? "#F2EAD8" : "#8A2A2E", "carrelage", undefined, null, undefined, false); sol(L, 0, 0, 14, 10, "#6A5A4A", "beton", -0.08); bx(L, [0, -0.14, 0], [14, 0.28, 10], "#6A5A4A", "beton", undefined, null, undefined, "sol");
  mur(L, [-7, -5], [7, -5], 5.2, { c: "#E8D4A8", soubassement: { h: 1.6, c: "#3E6A62", k: "bois" } }); mur(L, [-7, zv], [-7, -5], 5.2, { c: "#E4CEA0", soubassement: { h: 1.6, c: "#3E6A62", k: "bois" } }); mur(L, [7, -5], [7, zv], 5.2, { c: "#E4CEA0", soubassement: { h: 1.6, c: "#3E6A62", k: "bois" } });
  mur(L, [-7, zv], [7, zv], 5.2, { c: "#7A3A2E", k: "brique", cadre: "#2E4A44", plinthe: "#4A2A22", ouv: [{ d: 1.4, l: 7.4, h: 2.9, y: 1.15 }, { d: 10.0, l: 1.8, h: 3.5 }] });
  // comptoir, tabourets, tartes sous cloche, étagères à verres, ardoise
  bx(L, [-0.9, 0.78, -3.0], [9.4, 1.56, 0.9], "#3E6A62", "bois", undefined, null, undefined, "comptoir"); bx(L, [-0.9, 1.62, -2.98], [9.6, 0.12, 1.1], "#F2EAD8", "lisse", undefined, null, undefined, "comptoir"); bx(L, [-0.9, 1.56, -2.44], [9.6, 0.05, 0.04], "#D8DCE2", "metal", undefined, null, undefined, false);
  for (const x of [-4.6, -3.0, 1.8]) { cy(L, [x, 0.42, -1.95 - 0.1], [0.12, 0.84, 0.12], "#C8CCD4", "metal", undefined, null, undefined, false); cy(L, [x, 0.86, -2.05], [0.62, 0.14, 0.62], "#B8323A", "cuir", undefined, null, undefined, "tabouret"); cy(L, [x, 0.03, -2.05], [0.5, 0.06, 0.5], "#C8CCD4", "metal", undefined, null, undefined, false); }
  for (const x of [-0.6, 0.7]) { cy(L, [x, 1.74, -3.0], [0.62, 0.1, 0.62], "#E8E0D0", "lisse", undefined, null, undefined, false); cy(L, [x, 1.84, -3.0], [0.52, 0.12, 0.52], x > 0 ? "#C8843A" : "#A84A34", "mat", undefined, null, undefined, false); sp(L, [x, 1.96, -3.0], [0.66, 0.62, 0.66], "#DDEEF2", "verre"); }
  bx(L, [-0.9, 2.55, -4.65], [8.8, 0.1, 0.5], "#6A4630", "bois", undefined, null, undefined, false); bx(L, [-0.9, 3.5, -4.65], [8.8, 0.1, 0.5], "#6A4630", "bois", undefined, null, undefined, false); for (let i = 0; i < 30; i++) cy(L, [-5.0 + i * 0.28, (i % 2 ? 2.72 : 3.7), -4.62], [0.17, 0.26, 0.17], ["#E8F0F2", "#C8E0E4", "#F2D8A0"][i % 3], i % 3 === 2 ? "lisse" : "verre", undefined, null, undefined, false);
  affiche(L, [5.4, 3.2, -4.82], 0, [1.7, 1.9], texPanneau({ titre: "MENU", lignes: ["Soupe", "Poulet", "Tarte"], ratio: 1.1, fond: "#2A2E2C", encre: "#F4F2E6", bord: "#C8A04A", neuf: true }), 0);
  // tables à nappe
  for (const t of [...TABLES, { p: RESTO.table, sieges: [[RESTO.table[0] - 1.45, RESTO.table[2], PI / 2]] as Array<[number, number, number]> }]) {
    table(L, repere(t.p), [1.5, 1.16, 1.4], "#7A5232"); bx(L, [t.p[0], 1.165, t.p[2]], [1.62, 0.03, 1.52], "#FBF7EC", "tissu", undefined, null, undefined, false); for (const s of [-1, 1]) { bx(L, [t.p[0] + s * 0.81, 1.02, t.p[2]], [0.02, 0.3, 1.52], "#F4EEDE", "tissu", undefined, null, undefined, false); bx(L, [t.p[0], 1.02, t.p[2] + s * 0.76], [1.62, 0.3, 0.02], "#F4EEDE", "tissu", undefined, null, undefined, false); }
    cy(L, [t.p[0], 1.28, t.p[2] - 0.45], [0.16, 0.22, 0.16], "#C8E0E4", "verre", undefined, null, undefined, false); sp(L, [t.p[0], 1.46, t.p[2] - 0.45], [0.18, 0.16, 0.18], "#D8404A", "tissu");
    for (const [x, z, r] of t.sieges) { chaise(L, repere([x, 0, z], r), ASSISE(), "#5A3622", "bois", "#A8323A"); const a: V3 = [x + Math.sin(r) * 1.0, 1.185, z + Math.cos(r) * 1.0]; cy(L, [a[0], a[1] + 0.015, a[2]], [0.54, 0.03, 0.54], "#FFFFFF", "lisse", undefined, null, undefined, false); cy(L, [a[0], a[1] + 0.03, a[2]], [0.38, 0.02, 0.38], "#ECE8DE", "lisse", undefined, null, undefined, false); }
  }
  plante(L, [6.3, 0, 3.9 - 7.8], 1.9, 0, "#7A5A3A", 5); plante(L, [-6.3, 0, 4.2], 1.7, 0, "#B8583A", 2);
  for (const [x, z] of [[-3.6, 0.3], [0.9, 1.5], [4.6, -0.9]]) suspension(L, [x, 3.7, z], 5.2, "#A8323A", 1);
  // dehors : trottoir mouillé, façades sombres, réverbère, voiture
  sol(L, 0, 8.2, 60, 6, "#6A6A72", "carrelage", 0); sol(L, 0, 18, 60, 14, "#3A3C44", "beton", -0.14); bx(L, [0, 4.75, zv + 0.35], [9.4, 0.12, 1.5], "#7A2A2E", "tissu", [0.32, 0, 0], null, undefined, false); for (const y of [4.6]) { bx(L, [-1.9, y + 0.75, zv + 0.24], [6.4, 1.0, 0.12], "#22302E", "bois", undefined, null, undefined, false); pq(L, [-1.9, y + 0.75, zv + 0.32], [6.1, 0.84], texEnseigne("RESTAURANT", "#22302E", "#F2D89A", 0.138), { lum: 0.9 }); }
  for (let i = 0; i < 5; i++) immeuble(L, -26 + i * 13, 32, 12, 8, 12 + (i % 3) * 3, ["#3A3440", "#2E3444", "#40343A"][i % 3], 300 + i, { part: 0.22, allume: "#FFCF80", ny: 5 });
  lampadaire(L, [6.4, 0, 10.4], PI, 1, 5.6);
  return L;
});
// ------------------------------------------------------------------ Le centre (2005) : volumes de verre et de cuivre, esplanade, fleuve
export const centre = memoLieu(() => {
  const L = liste();
  sol(L, 0, 4, 90, 34, "#D2CCC0", "carrelage"); sol(L, 0, -40, 220, 60, "#7AA0B8", "lisse", -0.6); sol(L, 0, -14, 90, 10, "#D2CCC0", "carrelage", -0.02);
  // corps de verre, toit en aile, bloc à mosaïque
  bx(L, [2, 5.5, -7], [20, 11, 10], "#C8D4DA", "lisse", undefined, null, undefined, "centre"); for (let i = 0; i < 12; i++) for (let k = 0; k < 5; k++) if (!(k < 2 && Math.abs(i - 5.5) < 1.3)) bx(L, [-7.2 + i * 1.67, 1.3 + k * 2.1, -1.96], [1.58, 2.0, 0.06], ["#8FB8CE", "#A8CCDC", "#7FA8C2", "#B8D8E4"][(i * 3 + k * 5) % 4], "lisse", undefined, null, undefined, false);
  for (let i = 0; i <= 12; i++) bx(L, [-8.03 + i * 1.67, 5.6, -1.9], [0.09, 10.8, 0.12], "#E8ECF0", "metal", undefined, null, undefined, false);
  bx(L, [1.5, 11.6, -5.5], [26, 0.4, 14], "#B87A4A", "metal", [0.03, 0, -0.07], null, undefined, false); bx(L, [1.5, 11.2, -5.5], [25, 0.24, 13], "#F2EEE6", "platre", [0.03, 0, -0.07], null, undefined, false);
  bx(L, [-13.2, 7, -6.5], [11, 14, 10], "#E8E2D6", "platre", undefined, null, undefined, "centre"); const P = ["#E8B03A", "#C84A34", "#2E6A9A", "#F2E6CC", "#D8743A", "#3E8A8A", "#8A2A34"];
  for (let i = 0; i < 15; i++) for (let k = 0; k < 19; k++) { const q = Math.sin(i * 12.9 + k * 78.2) * 43758.5, a = q - Math.floor(q); bx(L, [-18.3 + i * 0.73, 0.5 + k * 0.73, -1.46], [0.68, 0.68, 0.08 + 0.06 * a], P[Math.floor(a * 7)], "carrelage", undefined, null, undefined, false); }
  // porche, nom, portes (les battants sont mobiles)
  bx(L, [2.0, 4.6, -0.7], [8.4, 0.34, 3.0], "#B87A4A", "metal", undefined, null, undefined, false); for (const s of [-1, 1]) cy(L, [2.0 + s * 3.8, 2.3, 0.5], [0.3, 4.6, 0.3], "#E8ECF0", "metal", undefined, null, undefined, "colonne"); bx(L, [2.0, 2.15, -2.3], [3.9, 4.3, 0.6], "#FFE6B8", "lum", undefined, null, 1.25, false);
  pq(L, [2.0, 6.2, -1.7], [12.4, 1.24], texLettres("CENTRE MUHAMMAD ALI", "#2A2E3A", 0.1), { alpha: true }); bx(L, [2.0, 6.2, -1.84], [13, 1.5, 0.1], "#F4F0E8", "platre", undefined, null, undefined, false);
  // esplanade : bancs, arbres, bassin, drapeaux unis de couleur
  for (const [x, z, h] of [[12, 3, 7], [16.5, 7, 7.6], [-9, 6.5, 6.6], [-17, 5, 7.4], [22, 1, 8]]) { arbre(L, [x, 0, z], h, 0, { c: "#5EA04A", g: x }); bx(L, [x, 0.12, z], [2.4, 0.24, 2.4], "#B8B0A2", "pierre", undefined, null, undefined, false); } banc(L, repere([9.2, 0, 4.2], -0.4), 2.8); banc(L, repere([-5.6, 0, 5.2], 0.4), 2.8); for (let i = 0; i < 3; i++) { const x = 9.5 + i * 1.7; tube(L, [x, 0, 0.6], [x, 7.4, 0.6], 0.09, "#E8ECF0", "metal"); }
  // pont et rive d'en face
  for (let i = 0; i < 9; i++) { const x = 8 + i * 9; tube(L, [x, 1.0, -46], [x, 11 - 0.0 * i, -46], 0.6, "#8A98A4", "metal"); tube(L, [x, 11, -46], [x + 4.5, 3.2, -46], 0.3, "#8A98A4", "metal"); tube(L, [x + 4.5, 3.2, -46], [x + 9, 11, -46], 0.3, "#8A98A4", "metal"); } bx(L, [48, 3.0, -46], [84, 0.7, 2.4], "#8A98A4", "metal", undefined, null, undefined, false); bx(L, [48, 11, -46], [84, 0.5, 1.4], "#8A98A4", "metal", undefined, null, undefined, false); for (let i = 0; i < 26; i++) sp(L, [-100 + i * 8, 0.5, -70 - 5 * (i % 3)], [12, 7 + (i % 4) * 2, 6], i % 2 ? "#6A9A6A" : "#5E8E62", "herbe");
  touffes(L, 12, 8.5, 20, 3, 40, 0, "#6AA84A");
  return L;
});
// ------------------------------------------------------------------ Le hall : vitrines, grand mur mosaïque
export const MUR_M = { x: 0, z: -7.6, nx: 34, ny: 21, e: 0.5 };
export const hall = memoLieu(() => {
  const L = liste();
  sol(L, 0, 0, 26, 24, "#5A4A44", "lisse"); mur(L, [-11, -8], [11, -8], 11, { c: "#2E3444", k: "platre", plinthe: "#1E2230" }); mur(L, [-11, 12], [-11, -8], 11, { c: "#38405A", plinthe: "#1E2230", ouv: [{ d: 3, l: 3.4, h: 6, y: 2.6 }, { d: 8, l: 3.4, h: 6, y: 2.6 }] }); mur(L, [11, -8], [11, 12], 11, { c: "#38405A", plinthe: "#1E2230" });
  mur(L, [11, 12], [-11, 12], 11, { c: "#38405A", plinthe: "#1E2230", ouv: [{ d: 8.6, l: 4.8, h: 5 }] }); bx(L, [0, 2.5, 12.6], [4.8, 5, 0.05], "#FFE8C0", "lum", undefined, null, 1.5, false); for (const x of [-2.4, 0, 2.4]) bx(L, [x, 2.5, 12.1], [0.12, 5, 0.12], "#E8ECF0", "metal", undefined, null, undefined, false);
  for (const z of [7.3, 2.3]) { bx(L, [-11.3, 5.6, z], [0.05, 6, 3.4], "#FFE8C0", "lum", undefined, null, 1.6, false); for (let i = 1; i < 3; i++) bx(L, [-11, 5.6, z - 1.7 + i * 1.13], [0.2, 6, 0.08], "#E8ECF0", "metal", undefined, null, undefined, false); }
  // vitrines : peignoir et gants, ceinture ; photo-affiche
  const V = (x: number, z: number, ry: number) => { const M = repere([x, 0, z], ry); bx(L, [0, 0.5, 0], [2.0, 1.0, 1.4], "#1E222E", "lisse", undefined, M, undefined, "vitrine"); bx(L, [0, 2.3, 0], [1.9, 2.6, 1.3], "#DCEBF2", "verre", undefined, M, undefined, "vitrine"); for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [a * 0.94, 2.3, b * 0.64], [0.05, 2.6, 0.05], "#C8A04A", "metal", undefined, M, undefined, false); bx(L, [0, 3.64, 0], [2.0, 0.1, 1.4], "#1E222E", "lisse", undefined, M, undefined, false); bx(L, [0, 3.56, 0], [1.4, 0.04, 0.9], "#FFF0D0", "lum", undefined, M, 1.8, false); return M; };
  const A = V(-6.6, 3.4, 0.5); bx(L, [0, 1.9, -0.2], [0.1, 1.8, 0.1], "#8A6A3A", "bois", undefined, A, undefined, false); bx(L, [0, 2.65, -0.2], [1.3, 0.24, 0.3], "#F6F3EA", "tissu", undefined, A, undefined, false); bx(L, [0, 2.0, -0.2], [1.1, 1.35, 0.34], "#F6F3EA", "tissu", undefined, A, undefined, false); for (const s of [-1, 1]) { bx(L, [s * 0.68, 2.2, -0.2], [0.28, 0.95, 0.3], "#F6F3EA", "tissu", [0, 0, s * 0.12], A, undefined, false); bx(L, [s * 0.16, 2.2, 0.0], [0.13, 0.95, 0.05], "#1A1A1E", "lisse", [0, 0, -s * 0.2], A, undefined, false); } gantsPendus(L, pt(A, [0.62, 2.6, 0.28]), 0, "#A82028", 0.8);
  const B = V(-3.4, 5.4, 0.2); ceinture(L, tr(B, [0, 2.0, 0.1], [-0.3, 0, 0]), 1.0); bx(L, [0, 1.4, 0.1], [1.0, 0.7, 0.7], "#5A2A2E", "tissu", undefined, B, undefined, false);
  affiche(L, [10.8, 3.6, 3.5], -PI / 2, [2.4, 3.4], texAfficheBoxe(3), 0); affiche(L, [10.8, 3.6, -0.5], -PI / 2, [2.4, 3.4], texAfficheBoxe(0), 0); banc(L, repere([7.6, 0, 6.2], -PI / 2), 2.8, "#3A3E4A"); void tasse;
  return L;
});
/** Mosaïque de carreaux qui s'allument de bas en haut : la silhouette du champion, bras levés. `k` 0..1. */
export function mosaique(L: ListeO, T: number, k: number): void {
  const { nx, ny, e } = MUR_M, OR = ["#FFC24A", "#FFD878", "#FF9E3A", "#FFE8B0"], FD = ["#2E4A7A", "#3A5A8E", "#26406A", "#345488"];
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const q = Math.sin(i * 12.9898 + j * 78.233) * 43758.5453, a = q - Math.floor(q), u = 0.5 + ((i + 0.5) / nx - 0.5) * ((nx / ny) * (640 / 512)) * 0.98, v = 1 - (j + 0.5) / ny, d = u > 0 && u < 1 && dansChampion(u, v);
    const seuil = (j / ny) * 0.75 + a * 0.2, on = Math.max(0, Math.min(1, (k - seuil) / 0.08)), x = MUR_M.x + (i - (nx - 1) / 2) * e, y = 0.45 + j * e, z = MUR_M.z - 0.2 + 0.05 * a + 0.12 * Math.sin(PI * on);
    if (d && on > 0.5) bx(L, [x, y, z + 0.05], [e - 0.05, e - 0.05, 0.12], OR[Math.floor(a * 4)], "lum", undefined, null, 1.0 + 0.35 * Math.sin(T * 2.4 + a * 9) * on, false);
    else bx(L, [x, y, z], [e - 0.05, e - 0.05, 0.1], d ? "#4A5A80" : FD[Math.floor(a * 4)], "carrelage", undefined, null, undefined, false);
  }
}

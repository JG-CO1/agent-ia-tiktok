/** « Le chat à la cravate » (cravate) — les lieux : l'entrée de Jade, le palier, le refuge, le salon, la rue du réveillon, l'accueil et l'étage des Tilleuls, l'échiquier infini, l'entrée de Marcel. */
import { PI, alea, mel, tr, type V3 } from "../fleurs/poses";
import { banc, bx, cable, cadre, canape, chaise, commode, cy, etagere, fenetre, lampadaire, lampadaireSalon, liste, lit, maison, mur, nuance, pileLivres, plante, porte, pq, radiateur, repere, sol, sp, suspension, table, tapis, tasse, tube, type ListeO } from "./outils";
import type { M4 } from "../fleurs/poses";
import { ALBERT, BONHOMME, BOUTON, POTEAU, RY_A, RY_C, SIEGE_C, TBL, TROTTOIR } from "./histoire";
import { texAccueil, texDamier, texEnseigne, texSigne, texVisiteur, texNuit, texPhoto, texPlaque, texTilleuls, texVitrine } from "./toile";
import { texPanneau, texture } from "../atelier/toile";

export type Lieu = "entree" | "palier" | "refuge" | "salon" | "rue" | "accueil" | "etage" | "passe" | "infini" | "marcel" | /** la chambre vue de loin, sans le mur du couloir */ "chambre" | /** l'entrée de Marcel vue depuis son miroir */ "depart";
const GUI = ["#FFD27A", "#FF7A6A", "#7AE0FF", "#FFE9B0", "#8CF09A", "#FF9AD0"];
export const boule = (L: ListeO, p: V3, d: number | V3, c: string, k: Parameters<typeof sp>[4] = "lisse", M: M4 | null = null, lum?: number): void => { const n = L.s.length; sp(L, p, typeof d === "number" ? [d, d, d] : d, c, k, undefined, M, lum); for (let i = n; i < L.s.length; i++) L.s[i] = { ...L.s[i], nom: false }; };
/** Guirlande d'ampoules. */
export function guirlande(L: ListeO, a: V3, b: V3, creux: number, n: number, e = 0.11, lum = 1.6): void {
  cable(L, a, b, creux, 0.024, "#1E3A2A", 8);
  for (let i = 0; i <= n; i++) { const u = i / n; boule(L, [mel(a[0], b[0], u), mel(a[1], b[1], u) - creux * 4 * u * (1 - u) - 0.08, mel(a[2], b[2], u)], [e, e * 1.25, e], GUI[i % 6], "lum", null, lum); }
}
/** Sapin de Noël décoré. */
export function sapin(L: ListeO, p: V3, h: number, g = 0, neige = false): void {
  cy(L, [p[0], p[1] + h * 0.07, p[2]], [h * 0.13, h * 0.14, h * 0.13], "#C8503A", "brique", undefined, null, undefined, false);
  for (let i = 0; i < 7; i++) {
    const u = i / 7, l = h * 0.5 * (1 - u) + 0.1, y = p[1] + h * (0.2 + 0.76 * u);
    for (const a of [0, PI / 4]) bx(L, [p[0], y, p[2]], [l, h * 0.1, l], i % 2 ? "#2C6A48" : "#235A3C", "herbe", [0, a + g + i * 0.3, 0], null, undefined, "~sapin");
    if (neige) bx(L, [p[0], y + h * 0.055, p[2]], [l * 0.84, 0.06, l * 0.84], "#EEF4FF", "neige", [0, g + i * 0.3 + 0.4, 0], null, undefined, false);
    for (let k = 0; k < 8 - i; k++) { const a = g + k * 2.4 + i, r = l * 0.61; boule(L, [p[0] + Math.sin(a) * r, y - h * 0.02, p[2] + Math.cos(a) * r], h * 0.032 + 0.02, GUI[(i + k) % 6], k % 2 ? "lum" : "lisse", null, 1.5); }
  }
  boule(L, [p[0], p[1] + h * 1.0, p[2]], h * 0.075 + 0.03, "#FFE27A", "lum", null, 1.9);
}
/** Paquet cadeau. */
const paquet = (L: ListeO, p: V3, s: V3, c: string, r: string, ry = 0): void => { const M = repere(p, ry); bx(L, [0, s[1] / 2, 0], s, c, "papier", undefined, M, undefined, "paquet"); bx(L, [0, s[1] / 2, 0], [0.09, s[1] + 0.02, s[2] + 0.02], r, "tissu", undefined, M, undefined, false); bx(L, [0, s[1] / 2, 0], [s[0] + 0.02, s[1] + 0.02, 0.09], r, "tissu", undefined, M, undefined, false); for (const q of [-1, 1]) bx(L, [q * 0.09, s[1] + 0.07, 0], [0.17, 0.11, 0.08], r, "tissu", [0, 0, q * 0.5], M, undefined, false); };
/** Couronne de houx. */
const couronneH = (L: ListeO, p: V3, r: number): void => { for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI; boule(L, [p[0] + Math.sin(a) * r, p[1] + Math.cos(a) * r, p[2]], [0.19, 0.19, 0.14], i % 2 ? "#2C6A48" : "#3A8456", "herbe"); if (i % 3 === 0) boule(L, [p[0] + Math.sin(a) * r, p[1] + Math.cos(a) * r, p[2] + 0.08], 0.08, "#D8342E"); } for (const s of [-1, 1]) bx(L, [p[0] + s * 0.1, p[1] - r, p[2] + 0.1], [0.2, 0.13, 0.06], "#D8342E", "tissu", [0, 0, s * 0.5], null, undefined, false); };
/** Manteau pendu. */
const manteau = (L: ListeO, p: V3, c: string, ry = 0): void => { const M = repere(p, ry); boule(L, [0, 0.02, 0.05], 0.1, "#C8A060", "metal", M); bx(L, [0, -0.62, 0.12], [0.62, 1.2, 0.2], c, "tissu", undefined, M, undefined, "~manteau"); for (const s of [-1, 1]) bx(L, [s * 0.36, -0.6, 0.12], [0.19, 0.96, 0.19], nuance(c, 0.86), "tissu", [0, 0, s * 0.07], M, undefined, false); bx(L, [0, -0.08, 0.14], [0.34, 0.16, 0.24], nuance(c, 1.18), "tissu", undefined, M, undefined, false); };
/** Fauteuil d'Albert. */
function fauteuil(L: ListeO, M: M4, h: number, c: string): void {
  bx(L, [0, h / 2 - 0.02, 0], [1.3, h - 0.14, 1.1], nuance(c, 0.86), "tissu", undefined, M, undefined, "fauteuil"); bx(L, [0, h - 0.07, 0.04], [1.14, 0.14, 1.06], c, "tissu", undefined, M, undefined, "~assise");
  bx(L, [0, h + 0.62, -0.62], [1.36, 1.6, 0.26], c, "tissu", [-0.1, 0, 0], M, undefined, "~dossier"); for (const s of [-1, 1]) { bx(L, [s * 0.58, h + 1.05, -0.5], [0.2, 0.62, 0.3], nuance(c, 1.08), "tissu", [-0.1, 0, 0], M, undefined, false); bx(L, [s * 0.8, h * 0.72, -0.1], [0.22, h + 0.42, 1.0], nuance(c, 0.94), "tissu", undefined, M, undefined, "accoudoir"); }
  bx(L, [0, h + 1.3, -0.52], [0.76, 0.34, 0.06], "#FFF6E4", "tissu", [-0.1, 0, 0], M, undefined, false);
  for (const x of [-0.55, 0.55]) for (const z of [-0.42, 0.42]) bx(L, [x, 0.05, z], [0.1, 0.1, 0.1], "#5A3420", "bois", undefined, M, undefined, false);
}
/** La chaise du chat : un annuaire et deux coussins. */
export function chaiseChat(L: ListeO): void {
  const M = repere([SIEGE_C[0], 0, SIEGE_C[2]], RY_C); chaise(L, M, 0.46, "#9A6236", "bois");
  bx(L, [0, 0.56, 0.02], [0.66, 0.2, 0.6], "#E8C84A", "papier", [0, 0.08, 0], M, undefined, false); bx(L, [0, 0.56, 0.32], [0.62, 0.15, 0.02], "#FFF8E8", "papier", [0, 0.08, 0], M, undefined, false);
  bx(L, [0, 0.745, 0], [0.76, 0.17, 0.7], "#B83A48", "laine", undefined, M, undefined, false); bx(L, [0, 0.905, 0], [0.7, 0.15, 0.66], "#3E7A8A", "laine", [0, 0.1, 0], M, undefined, false);
}

// ------------------------------------------------------------------ Chez Jade
function entree(): ListeO {
  const L = liste();
  sol(L, 0, 2.6, 8, 14, "#B88452", "parquet"); tapis(L, [0, 0, 2.6], [1.9, 3.0], "#C8503A", "#F2D8A0");
  mur(L, [2.0, 4.6], [2.0, -1], 4.6, { c: "#3E8A86", k: "papier", plinthe: "#F2EAD8" }); mur(L, [-2.0, -1], [-2.0, 4.6], 4.6, { c: "#3E8A86", k: "papier", plinthe: "#F2EAD8" });
  mur(L, [2.0, 4.6], [-2.0, 4.6], 4.6, { c: "#479892", k: "papier", plinthe: "#F2EAD8", cadre: "#F6F0E2", ouv: [{ d: 2.36, l: 1.24, h: 3.3 }] });
  // le salon derrière : lumière chaude, petit sapin
  mur(L, [3.6, 9.4], [-3.6, 9.4], 4.6, { c: "#E8B878", k: "platre" }); mur(L, [-3.4, 4.8], [-3.4, 9.4], 4.6, { c: "#E0AC6C", k: "platre" }); sapin(L, [-1.95, 0, 7.6], 2.6, 1);
  guirlande(L, [1.9, 4.2, 4.45], [0.05, 4.2, 4.45], 0.14, 9); guirlande(L, [0.05, 4.2, 4.45], [-1.95, 4.2, 4.45], 0.12, 10); guirlande(L, [-1.86, 4.1, 0.6], [-1.86, 4.1, 4.4], 0.2, 12); guirlande(L, [1.86, 4.1, 0.6], [1.86, 4.1, 4.4], 0.2, 12);
  bx(L, [1.0, 2.86, 4.42], [1.5, 0.14, 0.1], "#8A5A34", "bois", undefined, null, undefined, false); manteau(L, [0.62, 2.8, 4.36], "#7B46C8", PI); manteau(L, [1.36, 2.8, 4.36], "#E8A03A", PI);
  bx(L, [1.62, 0.8, 2.6], [0.62, 0.08, 1.5], "#8A5A34", "bois", undefined, null, undefined, "console"); for (const z of [1.95, 3.25]) bx(L, [1.62, 0.4, z], [0.5, 0.8, 0.08], "#7A4A2A", "bois", undefined, null, undefined, "console"); plante(L, [1.62, 0.84, 3.0], 0.8, 0, "#E8DCC4", 3); pileLivres(L, [1.6, 0.84, 2.2], 3, 4);
  cadre(L, [-1.9, 2.5, 2.5], PI / 2, [0.9, 0.72], texPhoto(3), "#F2D48A"); bx(L, [-1.55, 0.2, 4.0], [0.5, 0.28, 0.24], "#E8503A", "cuir", [0, 0.2, 0], null, undefined, false); bx(L, [1.2, 0.14, 4.15], [0.24, 0.22, 0.52], "#F2EEE6", "cuir", [0, 0.1, 0], null, undefined, false); bx(L, [0.88, 0.14, 4.15], [0.24, 0.22, 0.52], "#F2EEE6", "cuir", [0, -0.1, 0], null, undefined, false);
  return L;
}
function palier(): ListeO {
  const L = liste();
  sol(L, 0, 3, 16, 12, "#C8A47A", "carrelage"); sol(L, 0, -2.4, 6, 4.6, "#B88452", "parquet", 0.005);
  for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) bx(L, [-4 + i, 0.006, 0.65 + j], [1, 0.01, 1], "#8E5A44", "carrelage", undefined, null, undefined, false);
  mur(L, [-6, 0], [6, 0], 5, { c: "#E8C890", k: "platre", plinthe: "#7A4A2A", cadre: "#7A4A2A", ouv: [{ d: 5.26, l: 1.62, h: 3.3 }], soubassement: { h: 1.3, c: "#B8683E", k: "bois" } });
  mur(L, [-1.6, -4.4], [2.0, -4.4], 4.6, { c: "#479892", k: "papier", plinthe: "#F2EAD8" }); mur(L, [-1.5, 0], [-1.5, -4.4], 4.6, { c: "#3E8A86", k: "papier" }); mur(L, [2.0, -4.4], [2.0, 0], 4.6, { c: "#3E8A86", k: "papier" });
  cadre(L, [0.3, 2.5, -4.2], 0, [1.2, 0.9], texPhoto(3), "#F2D48A"); bx(L, [0.2, 4.7, -2.3], [4.2, 0.2, 4.6], "#F6EEDC", "platre", undefined, null, undefined, false); guirlande(L, [-1.4, 4.0, -4.2], [1.9, 4.0, -4.2], 0.2, 12); sapin(L, [-0.95, 0, -3.4], 2.3, 2);
  porte(L, [-0.74, 0, -0.1], 0, 1.75, { c: "#C84A3A" });
  bx(L, [0.06, 0.03, 1.0], [1.5, 0.05, 0.9], "#8A6A3A", "laine", undefined, null, undefined, false); bx(L, [0.06, 0.04, 1.0], [1.3, 0.05, 0.7], "#A8824A", "laine", undefined, null, undefined, false);
  // la voisine : porte verte, couronne ; plante, porte-parapluies, rampe
  bx(L, [-3.3, 1.65, 0.16], [1.5, 3.3, 0.1], "#2E6A5A", "bois", undefined, null, undefined, "porte"); boule(L, [-2.75, 1.5, 0.28], 0.13, "#D8B44A", "metal"); couronneH(L, [-3.3, 2.35, 0.28], 0.36); couronneH(L, [2.35, 2.6, 0.24], 0.4);
  plante(L, [1.65, 0, 0.75], 1.5, 0, "#3E6A9A", 5); pq(L, [1.38, 1.9, 0.14], [0.28, 0.22], texPlaque("4"), {}); guirlande(L, [-1.1, 3.75, 0.2], [1.3, 3.75, 0.2], 0.12, 12); guirlande(L, [1.3, 3.75, 0.2], [5.2, 3.9, 0.2], 0.3, 16); guirlande(L, [-1.1, 3.75, 0.2], [-5.2, 3.9, 0.2], 0.3, 16);
  for (let i = 0; i < 9; i++) cy(L, [3.3, 0.7, 0.4 + i * 0.5], [0.06, 1.4, 0.06], "#2E2A30", "metal", undefined, null, undefined, "rampe"); bx(L, [3.3, 1.44, 2.4], [0.14, 0.1, 4.6], "#7A4A2A", "bois", undefined, null, undefined, "rampe");
  return L;
}
function refuge(): ListeO {
  const L = liste();
  sol(L, 0, 2, 14, 12, "#A8BCC0", "carrelage"); mur(L, [-7, -1.5], [7, -1.5], 5.4, { c: "#BFE0D0", k: "carrelage" });
  const X = [-3.15, -1.05, 1.15, 3.25], Y = [0.05, 1.36, 2.86, 4.3], bar = "#8A98A4";
  for (const y of Y) bx(L, [0.05, y, -0.75], [6.5, 0.1, 1.25], "#5A8A8E", "metal", undefined, null, undefined, "cage"); for (const x of X) bx(L, [x, 2.15, -0.75], [0.1, 4.3, 1.25], "#5A8A8E", "metal", undefined, null, undefined, "cage"); bx(L, [0.05, 2.15, -1.34], [6.4, 4.3, 0.06], "#4A7478", "metal", undefined, null, undefined, false);
  for (let r = 0; r < 3; r++) for (let q = 0; q < 3; q++) {
    const a = X[q] + 0.05, b = X[q + 1] - 0.05, y0 = Y[r] + 0.05, y1 = Y[r + 1] - 0.05, milieu = r === 1 && q === 1; bx(L, [(a + b) / 2, y0 + 0.03, -0.75], [b - a - 0.1, 0.07, 1.05], ["#E8A05A", "#7AA0D8", "#E88AA0", "#C8B06A"][(r + q * 2) % 4], "laine", undefined, null, undefined, false);
    if (milieu) continue; const n = 9; for (let i = 0; i <= n; i++) cy(L, [mel(a, b, i / n), (y0 + y1) / 2, -0.13], [0.032, y1 - y0, 0.032], bar, "metal", undefined, null, undefined, false); for (const y of [y0 + 0.02, (y0 + y1) / 2, y1 - 0.02]) bx(L, [(a + b) / 2, y, -0.12], [b - a, 0.045, 0.04], bar, "metal", undefined, null, undefined, false); cy(L, [b - 0.4, y0 + 0.12, -0.36], [0.3, 0.12, 0.3], "#E8503A", "lisse", undefined, null, undefined, false);
  }
  // la porte ouverte de sa cage, son ardoise
  const M = tr(null, [1.1, 0, -0.12], [0, -1.15, 0]); for (let i = 0; i <= 9; i++) cy(L, [i * 0.22, 2.11, 0], [0.032, 1.36, 0.032], bar, "metal", undefined, M, undefined, false); for (const y of [1.44, 2.11, 2.78]) bx(L, [1.0, y, 0], [2.0, 0.045, 0.04], bar, "metal", undefined, M, undefined, false);
  pq(L, [-0.12, 1.1, -0.09], [1.2, 0.4], texPanneau({ lignes: ["PATATE"], fond: "#24443E", encre: "#FFF6E0", bord: "#C89A5A", ratio: 0.336, neuf: true }), {});
  cy(L, [-0.66, 1.5, -0.4], [0.32, 0.12, 0.32], "#3A86D8", "lisse", undefined, null, undefined, false);
  suspension(L, [-1.6, 4.3, 1.6], 5.6, "#F2F2EE"); suspension(L, [2.0, 4.3, 1.6], 5.6, "#F2F2EE"); bx(L, [3.0, 0.5, 1.4], [1.2, 1.0, 0.8], "#D8A05A", "papier", [0, 0.3, 0], null, undefined, "carton"); bx(L, [-3.6, 0.35, 1.2], [0.9, 0.7, 0.6], "#E8DCC4", "papier", [0, -0.3, 0], null, undefined, "sac");
  return L;
}
function salon(): ListeO {
  const L = liste();
  sol(L, 0, 2, 12, 10, "#C08A56", "parquet"); tapis(L, [0.1, 0, 2.0], [4.4, 2.6], "#E8D2A8", "#D8703A");
  mur(L, [-5, -1.35], [5, -1.35], 5, { c: "#D88A5A", k: "platre", plinthe: "#F6EEDC" }); mur(L, [-5, 6], [-5, -1.35], 5, { c: "#C87A4C", k: "platre" }); mur(L, [5, -1.35], [5, 6], 5, { c: "#C87A4C", k: "platre" });
  canape(L, repere([0, 0, -0.06]), 3.9, "#3E7A8A", 0.5, ["#F2C84A", "#E8604A"]);
  sapin(L, [-3.3, 0, -0.1], 3.4, 0.5); paquet(L, [-2.75, 0, 0.95], [0.6, 0.45, 0.5], "#E84A4A", "#FFF2D0", 0.3); paquet(L, [-3.5, 0, 1.15], [0.5, 0.35, 0.45], "#3A86D8", "#F2D44A", -0.2); paquet(L, [-3.0, 0, 1.6], [0.36, 0.26, 0.36], "#3AA66A", "#FFFFFF", 0.7);
  lampadaireSalon(L, [2.7, 0, -0.6], 1); fenetreNuit(L, [3.9, 2.6, -1.22], 0, 1.7, 2.2, "#F2EAD8", "#B8483A"); cadre(L, [-1.5, 3.0, -1.22], 0, [1.0, 0.8], texPhoto(3), "#5A3A22", 0.02); plante(L, [4.2, 0, 0.6], 1.8, 0, "#E8DCC4", 2);
  cy(L, [1.55, 0.05, 2.42], [0.46, 0.1, 0.46], "#E84A4A", "lisse", undefined, null, undefined, false); cy(L, [1.55, 0.1, 2.42], [0.38, 0.03, 0.38], "#8A5230", "mat", undefined, null, undefined, false); for (let i = 0; i < 14; i++) boule(L, [1.55 + 0.14 * Math.sin(i * 2.4) * Math.sqrt(i / 14), 0.13, 2.42 + 0.14 * Math.cos(i * 2.4) * Math.sqrt(i / 14)], 0.06, i % 2 ? "#A8683A" : "#7A4426", "mat");
  cy(L, [1.0, 0.05, 2.2], [0.4, 0.09, 0.4], "#7AC0E8", "lisse", undefined, null, undefined, false); boule(L, [0.9, 0.12, 3.2], 0.24, "#E8503A", "laine"); cable(L, [0.9, 0.02, 3.3], [2.4, 0.02, 3.6], 0, 0.03, "#E8503A");
  guirlande(L, [-4.9, 4.4, -1.15], [0, 4.4, -1.15], 0.35, 18); guirlande(L, [0, 4.4, -1.15], [4.9, 4.4, -1.15], 0.35, 18);
  return L;
}
/** Fenêtre donnant sur la nuit enneigée. */
function fenetreNuit(L: ListeO, p: V3, ry: number, l: number, h: number, c: string, rideau: string): void {
  const M = tr(null, p, [0, ry, 0]); pq(L, [0, 0, -0.04], [l, h], texNuit(), { M, brut: 0.85 }); fenetre(L, p, ry, l, h, { c, dehors: "#22346E", lum: 0.4, rideau });
  bx(L, [0, -h / 2 + 0.05, 0.05], [l, 0.1, 0.08], "#F2F6FF", "neige", undefined, M, undefined, false);
}

// ------------------------------------------------------------------ La rue
function boutique(L: ListeO, x: number, z: number, n: number, nom: string, c: string): void {
  const M = repere([x, 0.14, z], PI), l = 6.2; bx(L, [0, 3.6, -1.4], [l, 7.2, 2.6], nuance(c, 0.96), "brique", undefined, M, undefined, "boutique");
  bx(L, [0, 1.6, -0.06], [l - 0.3, 3.2, 0.12], nuance(c, 0.55), "bois", undefined, M, undefined, "boutique"); pq(L, [-1.0, 1.75, 0.03], [3.5, 2.3], texVitrine(n), { M, brut: 1.02 }); bx(L, [1.95, 1.55, 0.03], [1.25, 2.9, 0.06], nuance(c, 0.42), "bois", undefined, M, undefined, false); bx(L, [1.95, 1.9, 0.07], [0.9, 1.7, 0.02], "#FFD890", "lum", undefined, M, 0.95, false);
  bx(L, [0, 3.5, 0.06], [l - 0.2, 0.78, 0.16], nuance(c, 0.5), "bois", undefined, M, undefined, false); pq(L, [0, 3.5, 0.15], [4.3, 0.74], texEnseigne(nom, nuance(c, 0.5)), { M, lum: 0.8 });
  for (let i = 0; i < 10; i++) bx(L, [-l / 2 + 0.35 + (i * (l - 0.7)) / 9, 3.02, 0.55], [(l - 0.7) / 9.1, 0.05, 1.0], i % 2 ? "#FFF6EA" : c, "tissu", [0.42, 0, 0], M, undefined, false); bx(L, [0, 3.98, 0.12], [l, 0.16, 0.5], "#EEF4FF", "neige", undefined, M, undefined, false);
  for (const y of [4.95, 6.6]) for (const s of [-1.9, 0, 1.9]) { bx(L, [s, y, -0.07], [1.0, 1.15, 0.06], "#FFF2D0", "bois", undefined, M, undefined, false); const on = alea(x * 3 + y + s) > 0.35; bx(L, [s, y, -0.02], [0.8, 0.95, 0.04], on ? "#FFC870" : "#2A3A66", on ? "lum" : "lisse", undefined, M, 0.95, false); bx(L, [s, y - 0.62, 0.04], [1.1, 0.12, 0.2], "#EEF4FF", "neige", undefined, M, undefined, false); }
  bx(L, [0, 7.3, -1.2], [l + 0.2, 0.3, 3.0], "#EEF4FF", "neige", undefined, M, undefined, false); guirlande(L, [x - l / 2 + 0.2, 4.35, z - 0.2], [x + l / 2 - 0.2, 4.35, z - 0.2], 0.16, 16);
}
function voiture(L: ListeO, p: V3, ry: number, c: string): void {
  const M = repere(p, ry); bx(L, [0, 0.62, 0], [1.75, 0.62, 3.9], c, "lisse", undefined, M, undefined, "voiture"); bx(L, [0, 1.15, -0.15], [1.5, 0.6, 2.1], "#24304E", "lisse", undefined, M, undefined, "voiture"); bx(L, [0, 1.52, -0.15], [1.6, 0.22, 2.2], "#EEF4FF", "neige", undefined, M, undefined, false); bx(L, [0, 0.98, 1.4], [1.6, 0.14, 1.0], "#EEF4FF", "neige", undefined, M, undefined, false);
  for (const x of [-0.8, 0.8]) for (const z of [-1.2, 1.2]) cy(L, [x, 0.34, z], [0.68, 0.26, 0.68], "#1C1E26", "lisse", [0, 0, PI / 2], M, undefined, false); for (const x of [-0.6, 0.6]) bx(L, [x, 0.68, 1.96], [0.34, 0.2, 0.04], "#FFF2C8", "lisse", undefined, M, undefined, false);
}
export function feu(L: ListeO, p: V3, ry: number): M4 {
  const M = repere(p, ry); cy(L, [0, 1.7, 0], [0.16, 3.4, 0.16], "#2A303C", "metal", undefined, M, undefined, "poteau"); bx(L, [0, 3.0, 0.12], [0.52, 1.0, 0.3], "#181C24", "metal", undefined, M, undefined, "feu"); bx(L, [0, 3.56, 0.12], [0.6, 0.12, 0.42], "#EEF4FF", "neige", undefined, M, undefined, false); return M;
}
function rue(): ListeO {
  const L = liste();
  sol(L, 0, 0, 90, 90, "#5A6480", "pave", -0.0); for (let i = 0; i < 15; i++) bx(L, [-42 + i * 6, -0.02, 0], [6, 0.06, 5.6], "#6A7492", "beton", undefined, null, undefined, false);
  for (const [z, w] of [[8.4, 10.1], [-9.4, 12.1]] as Array<[number, number]>) bx(L, [0, TROTTOIR / 2, z], [90, TROTTOIR, w], "#C4D0E8", "neige", undefined, null, undefined, false);
  for (const z of [3.38, -3.38]) bx(L, [0, TROTTOIR / 2 - 0.004, z], [90, TROTTOIR, 0.22], "#9AA4BC", "beton", undefined, null, undefined, false); for (const z of [2.7, -2.7]) for (let i = 0; i < 34; i++) { const x = -33 + i * 2 + alea(i); if (Math.abs(x - 0.5) > 2) bx(L, [x, 0.08, z + 0.3 * alea(i * 3) * Math.sign(z)], [1.7, 0.16 + 0.2 * alea(i * 5), 0.7], "#D8E2F6", "neige", [0, alea(i * 7), 0], null, undefined, false); }
  for (let i = 0; i < 7; i++) bx(L, [0.5, -0.004, -2.75 + i * 0.92], [3.2, 0.06, 0.5], "#F2F6FF", "beton", undefined, null, undefined, false);
  // vitrines derrière le trottoir de départ
  boutique(L, -22.6, 9.6, 1, "JOUETS", "#C85A3A"); boutique(L, -16.2, 9.6, 2, "LIBRAIRIE", "#3E7A8A"); boutique(L, -9.8, 9.6, 0, "BOULANGERIE", "#D88A3A"); boutique(L, -3.4, 9.6, 1, "JOUETS", "#B8484A"); boutique(L, 3.0, 9.6, 2, "LIBRAIRIE", "#3E6A9A"); boutique(L, 9.4, 9.6, 0, "PÂTISSERIE", "#9A4A7A");
  // lampadaires, sapins, voitures, banc
  for (const x of [-14.5, -7.2, 7.4]) lampadaire(L, [x, TROTTOIR, 3.75], PI, 1, 5.2); for (const x of [-9.5, 6.4]) lampadaire(L, [x, TROTTOIR, -3.8], 0, 1, 5.2); for (const [x, z, h] of [[-12.4, 7.9, 3.2], [-6.4, 7.8, 2.7], [6.2, 7.8, 3.0], [-3.9, -7.7, 3.4], [3.9, -7.7, 3.4], [10.5, -6.4, 4.2], [-11.5, -6.6, 4.4]]) sapin(L, [x, TROTTOIR, z], h, x, true);
  voiture(L, [-9.4, 0, 2.1], PI / 2, "#C84A3A"); voiture(L, [-15.2, 0, 2.1], PI / 2, "#3A6AA8"); voiture(L, [8.4, 0, -2.1], -PI / 2, "#E8B84A"); banc(L, repere([-0.4, TROTTOIR, 8.3], PI), 2.2, "#8A5A3A"); bx(L, [-0.4, TROTTOIR + 0.5, 8.3], [2.1, 0.08, 0.6], "#EEF4FF", "neige", undefined, null, undefined, false);
  // feux piétons : celui du bouton, celui d'en face
  feu(L, POTEAU, PI); feu(L, [-1.5, TROTTOIR, -3.95], 0); const B = tr(null, BOUTON, [0, -0.95, 0]); bx(L, [0, 0, -0.09], [0.26, 0.42, 0.16], "#F2C22E", "metal", undefined, B, undefined, "boîtier"); cy(L, [0, 0, 0.0], [0.19, 0.05, 0.19], "#22262E", "metal", [PI / 2, 0, 0], B, undefined, false);
  bonhommeNeige(L); bx(L, [2.12, 2.0, 4.13], [0.66, 0.44, 0.05], "#F2F6FF", "tole", undefined, null, undefined, false); pq(L, [2.12, 2.0, 4.095], [0.62, 0.4], texSigne(["PIÉTONS", "SEULEMENT"], "#1E4E9A", "#FFFFFF", 0.62 / 0.4), { M: null, r: [0, PI, 0], lum: 0.35 });
  // la façade des Tilleuls
  mur(L, [-8, -10], [8, -10], 8.4, { c: "#C8704A", k: "brique", y: TROTTOIR, plinthe: "#E8DCC4", corniche: "#F2EAD8", cadre: "#F6F0E2", ouv: [{ d: 6.5, l: 3.0, h: 3.5 }, { d: 2.0, l: 2.0, h: 1.9, y: 1.3 }, { d: 12.0, l: 2.0, h: 1.9, y: 1.3 }, { d: 0.9, l: 1.6, h: 1.7, y: 5.6 }, { d: 13.5, l: 1.6, h: 1.7, y: 5.6 }] });
  for (const [x, y, l, h] of [[-5, 2.39, 2.0, 1.9], [5, 2.39, 2.0, 1.9], [-6.3, 6.59, 1.6, 1.7], [6.3, 6.59, 1.6, 1.7]]) { fenetre(L, [x, y, -10], 0, l, h, { dehors: "#FFC878", lum: 0.95, c: "#F6F0E2" }); bx(L, [x, y - h / 2 - 0.06, -9.78], [l + 0.4, 0.14, 0.34], "#EEF4FF", "neige", undefined, null, undefined, false); boule(L, [x - 0.4, y - 0.2, -10.02], [0.4, 0.6, 0.06], "#B8683A", "lum", null, 0.55); }
  bx(L, [0, 5.55, -9.7], [5.0, 1.94, 0.18], "#F2D48A", "metal", undefined, null, undefined, false); pq(L, [0, 5.55, -9.59], [4.8, 1.8], texTilleuls(), { lum: 0.95 }); bx(L, [0, 6.59, -9.62], [5.1, 0.16, 0.4], "#EEF4FF", "neige", undefined, null, undefined, false);
  bx(L, [0, 3.86, -9.0], [4.2, 0.16, 2.0], "#2E5A4C", "metal", undefined, null, undefined, false); bx(L, [0, 3.98, -9.0], [4.2, 0.14, 2.0], "#EEF4FF", "neige", undefined, null, undefined, false); for (const x of [-1.95, 1.95]) cy(L, [x, 2.0, -8.15], [0.14, 3.7, 0.14], "#2E5A4C", "metal", undefined, null, undefined, "colonne"); guirlande(L, [-2.05, 3.8, -8.0], [2.05, 3.8, -8.0], 0.1, 15);
  bx(L, [0, 0.12, -11.2], [3.4, 0.16, 3.6], "#D8B888", "carrelage", undefined, null, undefined, false); bx(L, [0, 0.21, -9.6], [2.4, 0.03, 1.0], "#8E3A3A", "laine", undefined, null, undefined, false); mur(L, [-3, -13.4], [3, -13.4], 4.2, { c: "#F2C88A", k: "platre", y: 0.14 }); sapin(L, [1.05, 0.2, -12.6], 2.3, 2); bx(L, [0, 3.6, -11.6], [2.6, 0.06, 0.7], "#FFE8B8", "lum", undefined, null, 1.3, false);
  bx(L, [0, 8.7, -10.6], [16.6, 0.4, 2.4], "#EEF4FF", "neige", undefined, null, undefined, false); for (const [x, c, i] of [[-13.4, "#8A9AC0", 1], [13.4, "#B88A6A", 2], [-21, "#A87A6A", 3], [21, "#7A9AA0", 4]] as Array<[number, string, number]>) maison(L, repere([x, 0.1, -13]), { l: 6.6, h: 6.4 + (i % 2), p: 5, c, toit: "#EEF4FF", k: "brique", porte: "#5A3A2A", lum: (k) => (alea(k * 3 + i) > 0.4 ? 1 : 0), etages: 2, cheminee: true });
  guirlande(L, [-9.6, 5.4, 3.8], [-9.4, 5.6, -3.8], 0.8, 16, 0.14); guirlande(L, [7.4, 5.4, 3.8], [6.4, 5.4, -3.8], 0.8, 16, 0.14); guirlande(L, [-14.5, 5.3, 3.9], [-7.2, 5.3, 3.9], 0.7, 18, 0.13); guirlande(L, [-7.2, 5.3, 3.9], [2.2, 5.0, 4.3], 0.9, 20, 0.13); guirlande(L, [-22, 5.3, 3.9], [-14.5, 5.3, 3.9], 0.7, 18, 0.13);
  for (let i = 0; i < 40; i++) { const x = -30 + 60 * alea(i * 3), s = i % 2 ? 1 : -1, z = s > 0 ? 6.6 + 2.2 * alea(i * 5) : -5.6 - 3.4 * alea(i * 5); if (s < 0 && Math.abs(x) < 3.4) continue; bx(L, [x, TROTTOIR + 0.03, z], [0.8 + alea(i), 0.12 + 0.12 * alea(i * 7), 0.6 + 0.6 * alea(i * 9)], "#DCE6F8", "neige", [0, alea(i) * 3, 0], null, undefined, false); }
  return L;
}
function bonhommeNeige(L: ListeO): void {
  const M = repere(BONHOMME, PI - 0.25); for (const [y, r] of [[0.5, 1.24], [1.32, 0.94], [1.98, 0.7]]) { sp(L, [0, y, 0], [r, r * 0.94, r], "#F2F6FF", "neige", undefined, M); }
  boule(L, [0, 1.95, 0.42], [0.1, 0.1, 0.42], "#F08A2A", "mat", M); for (const s of [-1, 1]) boule(L, [s * 0.14, 2.1, 0.32], 0.09, "#1C1E26", "lisse", M); for (let i = 0; i < 5; i++) boule(L, [-0.16 + i * 0.08, 1.8 - 0.03 * Math.sin((i / 4) * PI), 0.31], 0.05, "#1C1E26", "lisse", M); for (const y of [1.15, 1.42]) boule(L, [0, y, 0.46], 0.1, "#1C1E26", "lisse", M);
  cy(L, [0, 1.68, 0], [0.72, 0.16, 0.72], "#E84A4A", "laine", undefined, M, undefined, false); bx(L, [0.22, 1.4, 0.4], [0.17, 0.5, 0.08], "#E84A4A", "laine", [-0.1, 0, 0.1], M, undefined, false); for (const s of [-1, 1]) tube(L, ...(([[s * 0.4, 1.32, 0.1], [s * 0.86, 0.98, 0.3]] as V3[]).map((v) => ptM(M, v)) as [V3, V3]), 0.06, "#6A4426", "bois");
  cy(L, [0, 2.34, 0], [0.74, 0.07, 0.74], "#2A2E3E", "tissu", undefined, M, undefined, false); cy(L, [0, 2.54, 0], [0.5, 0.4, 0.5], "#2A2E3E", "tissu", undefined, M, undefined, false); cy(L, [0, 2.42, 0], [0.52, 0.1, 0.52], "#E84A4A", "tissu", undefined, M, undefined, false);
}
const ptM = (M: M4, v: V3): V3 => { const e = M.elements; return [e[0] * v[0] + e[4] * v[1] + e[8] * v[2] + e[12], e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13], e[2] * v[0] + e[6] * v[1] + e[10] * v[2] + e[14]]; };

// ------------------------------------------------------------------ Les Tilleuls
function accueil(): ListeO {
  const L = liste();
  sol(L, 0, 1, 14, 14, "#E8D2A8", "carrelage"); for (let i = 0; i < 12; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2) bx(L, [-5.5 + i, 0.005, -4 + j], [1, 0.01, 1], "#C88A5A", "carrelage", undefined, null, undefined, false);
  mur(L, [-6, -4.2], [6, -4.2], 7, { c: "#F2C27A", k: "platre", plinthe: "#8A5A34", soubassement: { h: 1.3, c: "#4A8A7A", k: "bois" } }); mur(L, [-6, 6], [-6, -4.2], 7, { c: "#E8B468", k: "platre", ouv: [{ d: 3.2, l: 2.4, h: 3.4 }] }); mur(L, [6, -4.2], [6, 6], 7, { c: "#E8B468", k: "platre" });
  bx(L, [0.75, 0.76, -0.95], [3.4, 1.52, 0.74], "#A8643A", "bois", undefined, null, undefined, "comptoir"); bx(L, [0.75, 1.55, -0.95], [3.6, 0.09, 0.9], "#F2DDB4", "bois", undefined, null, undefined, "comptoir"); for (let i = 0; i < 4; i++) bx(L, [-0.52 + i * 0.85, 0.78, -0.57], [0.68, 1.1, 0.04], "#C07A48", "bois", undefined, null, undefined, false); guirlande(L, [-0.95, 1.52, -0.46], [2.45, 1.52, -0.46], 0.1, 16, 0.09);
  sapin(L, [2.05, 1.6, -1.0], 1.0, 1); cy(L, [-0.5, 1.64, -0.9], [0.2, 0.07, 0.2], "#D8B44A", "metal", undefined, null, undefined, false); boule(L, [-0.5, 1.7, -0.9], [0.17, 0.12, 0.17], "#F2D06A", "metal"); tasse(L, [1.62, 1.6, -0.8], "#E8503A"); pileLivres(L, [-0.78, 1.6, -1.1], 2, 3);
  bx(L, [0.75, 2.5, -4.0], [3.0, 1.6, 0.2], "#8A5A34", "bois", undefined, null, undefined, false); for (let r = 0; r < 4; r++) for (let q = 0; q < 8; q++) { bx(L, [-0.56 + q * 0.375, 1.92 + r * 0.38, -3.93], [0.33, 0.33, 0.1], "#5A3420", "bois", undefined, null, undefined, false); if (alea(r * 9 + q) > 0.45) bx(L, [-0.56 + q * 0.375, 1.86 + r * 0.38, -3.87], [0.2, 0.2, 0.02], ["#FFF8E8", "#F2D8A0", "#D8E8F2"][(q + r) % 3], "papier", [0, 0, 0.2 * (alea(q) - 0.5)], null, undefined, false); }
  pq(L, [0.6, 4.12, -4.04], [2.1, 0.53], texAccueil(), {}); bx(L, [-1.62, 3.55, -4.08], [1.62, 1.9, 0.08], "#D8A83E", "metal", undefined, null, undefined, false); pq(L, [-1.62, 3.55, -4.03], [1.46, 1.734], texVisiteur(), { lum: 0.35 }); guirlande(L, [-5.9, 5.0, -4.0], [0, 5.0, -4.0], 0.3, 20); guirlande(L, [0, 5.0, -4.0], [5.9, 5.0, -4.0], 0.3, 20);
  fauteuil(L, repere([-3.35, 0, -3.35], 0.5), 0.46, "#7A5AA8"); plante(L, [-4.7, 0, -3.3], 1.9, 0, "#3E6A9A", 4); suspension(L, [-0.6, 3.6, 0.2], 5, "#E8803A"); suspension(L, [2.2, 3.6, 0.2], 5, "#E8803A"); fenetreNuit(L, [4.1, 2.6, -4.07], 0, 1.7, 2.1, "#F6F0E2", "#4A8A7A"); radiateur(L, repere([4.1, 0, -3.9], 0), 1.7, 1.0); sapin(L, [-1.75, 0, -3.35], 2.6, 3);
  tapis(L, [-1.6, 0, 1.2], [4.6, 1.9], "#8E3A3A", "#D8A05A");
  return L;
}
function etage(passe: boolean, loin = false): ListeO {
  const L = liste();
  if (loin) sol(L, 0, 2.4, 8.2, 12.2, "#B07A48", "parquet"); else sol(L, 0, -0.1, 8.2, 7.2, "#B07A48", "parquet"); if (!loin) sol(L, 0, 5.3, 24, 3.4, "#D8C49A", "carrelage"); for (const x of [-9, -3, 3, 9]) { bx(L, [x, -0.008, 5.2], [6, 0.06, 1.7], "#7A3A3E", "laine", undefined, null, undefined, false); bx(L, [x, -0.004, 5.2], [6, 0.06, 1.4], "#A84E4A", "laine", undefined, null, undefined, false); }
  const p1 = passe ? "#D8A868" : "#86AE92", p2 = passe ? "#C89858" : "#7AA286";
  mur(L, [-4, -3.6], [4, -3.6], loin ? 7 : 5, { c: p1, k: "papier", plinthe: "#F2EAD8", cadre: "#F6F0E2", ouv: [{ d: 2.7, l: 2.6, h: 2.3, y: 1.35 }] }); mur(L, [-4, 3.5], [-4, -3.6], loin ? 7 : 5, { c: p2, k: "papier", plinthe: "#F2EAD8" }); mur(L, [4, -3.6], [4, 3.5], loin ? 7 : 5, { c: p2, k: "papier", plinthe: "#F2EAD8" });
  if (!loin) mur(L, [-12, 3.55], [12, 3.55], 5, { c: "#E8C890", k: "platre", ep: 0.24, plinthe: "#8A5A34", cadre: "#8A5A34", ouv: [{ d: 12.3, l: 1.7, h: 3.3 }] }); mur(L, [12, 7.05], [-12, 7.05], 5, { c: "#E8C890", k: "platre", plinthe: "#8A5A34", soubassement: { h: 1.2, c: "#5A8A7A", k: "bois" } });
  if (!loin) { porte(L, [2.0, 0, 3.7], PI, -1.72, { c: "#7A4A2A", l: 1.6 }); mur(L, [-12, 3.55], [-12, 7.05], 5, { c: "#D8B478", k: "platre", plinthe: "#8A5A34", soubassement: { h: 1.2, c: "#5A8A7A", k: "bois" } }); bx(L, [0, 4.95, 5.3], [24, 0.14, 3.6], "#F6EEDC", "platre", undefined, null, undefined, false); cadre(L, [-11.8, 2.6, 5.3], PI / 2, [1.2, 0.95], texPhoto(3), "#D8B44A"); }
  fenetreNuit(L, [0, 2.5, -3.6], 0, 2.6, 2.3, "#F6F0E2", passe ? "#C8703A" : "#B8483A"); bx(L, [0, 1.3, -3.35], [2.9, 0.1, 0.4], "#F2EAD8", "bois", undefined, null, undefined, "tablette"); radiateur(L, repere([0, 0, -3.4], 0), 2.0, 1.0);
  tapis(L, [-0.2, 0, -0.5], [5.0, 4.0], "#8E3440", "#E0B26A"); fauteuil(L, repere(ALBERT, RY_A), 0.52, "#4A7A5A");
  table(L, repere([TBL.x, 0, TBL.z]), [TBL.l, TBL.h, TBL.p], "#9A5E34", "bois", "table");
  if (!passe) suspension(L, [TBL.x, 4.35, TBL.z], loin ? 7 : 5, "#C8503A"); lampadaireSalon(L, [-3.3, 0, -1.4], 1, "#FFE0A8"); lit(L, repere([3.05, 0, -1.7], 0), [1.7, 3.4], "#7A4A2A", "#F2ECE0", passe ? "#C85A4A" : "#5A7AB0"); commode(L, repere([-3.55, 0, 1.5], PI / 2), [1.9, 1.35, 0.7], "#7A4A2C", 3); etagere(L, repere([-2.6, 0, -3.25], 0), [1.4, 3.3, 0.5], 4, "#7A4A2C", 5);
  for (const [i, z] of [[0, 1.0], [1, 1.55], [2, 2.05]] as Array<[number, number]>) { const M = tr(null, [-3.55, 1.4 + 0.3, z], [-0.12, PI / 2 + 0.2 * (i - 1), 0], 1, "YXZ"); bx(L, [0, 0, -0.02], [0.52, 0.44, 0.04], i % 2 ? "#D8B44A" : "#5A3420", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.006], [0.44, 0.35], texPhoto(i), { M }); }
  cadre(L, [-3.86, 3.0, 0.3], PI / 2, [1.1, 0.86], texPhoto(0), "#8A5A34"); cadre(L, [-3.86, 3.1, 1.7], PI / 2, [0.8, 0.64], texPhoto(1), "#D8B44A", 0.03); cadre(L, [-3.86, 2.95, -1.3 - 1.4], PI / 2, [0.7, 0.56], texPhoto(3), "#8A5A34"); cadre(L, [3.0, 3.2, -3.45], 0, [1.2, 0.9], texPhoto(1), "#8A5A34"); plante(L, [1.75, 0, -3.05], 1.5, 0, "#C86A3E", 6);
  sapin(L, [-1.0, 1.36, -3.32], 0.8, 2); if (!passe) guirlande(L, [-3.9, 4.3, -3.4], [3.9, 4.3, -3.4], 0.35, 24); pileLivres(L, [1.0, 1.36, -3.32], 3, 5);
  table(L, repere([3.3, 0, 0.75]), [0.9, 0.85, 0.7], "#7A4A2C", "bois", "chevet"); tasse(L, [3.2, 0.86, 0.7], "#3E7A8A"); bx(L, [3.45, 1.04, 0.85], [0.4, 0.34, 0.2], "#C86A3E", "bois", [0, -0.5, 0], null, undefined, false);
  if (passe) chaise(L, repere([1.12, 0, -0.95], -1.12), 0.52, "#9A6236", "bois", "#B83A48"); else chaiseChat(L);
  if (loin) return L;
  // le couloir : rampes, portes numérotées, appliques, guirlandes
  for (const z of [3.8, 6.8]) { const S = z > 5 ? [[-12, 12]] : [[-12, 0.1], [2.2, 12]]; for (const [a, b] of S) { cy(L, [(a + b) / 2, 1.42, z], [0.12, b - a, 0.12], "#B8783E", "bois", [0, 0, PI / 2], null, undefined, "rampe"); for (let x = a + 0.4; x < b; x += 1.6) bx(L, [x, 1.38, z + (z > 5 ? 0.1 : -0.1)], [0.08, 0.1, 0.2], "#D8B44A", "metal", undefined, null, undefined, false); } }
  for (const [x, n] of [[-8.6, "8"], [-5.2, "9"], [-1.8, "10"], [5.2, "14"]] as Array<[number, string]>) { bx(L, [x, 1.65, 6.9], [1.5, 3.3, 0.14], "#7A4A2A", "bois", undefined, null, undefined, "porte"); pq(L, [x, 2.5, 6.81], [0.42, 0.33], texPlaque(n), { M: tr(null, [0, 0, 0]) }); L.p[L.p.length - 1] = { ...L.p[L.p.length - 1], m: tr(null, [x, 2.5, 6.81], [0, PI, 0], [0.42, 0.33, 1]) }; }
  for (const [x, n] of [[-7.0, "11"], [5.4, "13"]] as Array<[number, string]>) { bx(L, [x, 1.65, 3.7], [1.5, 3.3, 0.14], "#7A4A2A", "bois", undefined, null, undefined, "porte"); pq(L, [x, 2.5, 3.79], [0.42, 0.33], texPlaque(n), {}); }
  pq(L, [-0.1, 2.35, 3.69], [0.6, 0.47], texPlaque("12"), {}); for (const x of [-9, -5.4, -2.2, 3.4, 7.2]) { bx(L, [x, 3.3, 3.76], [0.3, 0.44, 0.16], "#FFE2A8", "lum", undefined, null, 1.25, false); } guirlande(L, [-12, 4.5, 3.8], [-4, 4.5, 3.8], 0.35, 20); guirlande(L, [-4, 4.5, 3.8], [4, 4.5, 3.8], 0.35, 20); guirlande(L, [-12, 4.5, 6.8], [-4, 4.5, 6.8], 0.35, 20); guirlande(L, [-4, 4.5, 6.8], [4, 4.5, 6.8], 0.35, 20);
  { const M = tr(null, [-8.4, 3.62, 5.6], [0, PI / 2, 0]); bx(L, [0, 0, 0], [1.86, 1.0, 0.07], "#6A3E22", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.042], [1.74, 0.88], texSigne(["SILENCE", "ON JOUE"], "#2E6A5A", "#FFF2D0", 1.74 / 0.88), { M, lum: 0.3 }); for (const s of [-1, 1]) bx(L, [s * 0.7, 0.9, 0], [0.04, 0.8, 0.04], "#3A2A20", "metal", undefined, M, undefined, false); }
  chaise(L, repere([-9.4, 0, 4.4], 0.5), 0.46, "#5A7AA8", "tissu"); plante(L, [-6.2, 0, 6.3], 1.5, 0, "#C86A3E", 8); suspension(L, [-6.4, 4.0, 5.3], 5, "#F2D8A0"); suspension(L, [-1.2, 4.0, 5.3], 5, "#F2D8A0");
  return L;
}
function infini(): ListeO {
  const L = liste(); pq(L, [0, 0, 0], [312, 312], texDamier(60), { r: [-PI / 2, 0, 0], rug: 0.35 }); bx(L, [0, -0.3, 0], [312, 0.5, 312], "#7E4A2C", "bois", undefined, null, undefined, "sol"); return L;
}
function marcel(miroir = false): ListeO {
  const L = liste();
  sol(L, 0, 2.6, 13, 8, "#8E5A36", "parquet"); tapis(L, [0.1, 0, 2.5], [2.3, 3.2], "#3E5A8A", "#D8B470");
  mur(L, [6, 5.2], [-6, 5.2], 5, { c: "#C8A46A", k: "papier", plinthe: "#5A3420", cadre: "#6A4024", ouv: [{ d: 4.6, l: 1.9, h: 3.4 }], soubassement: { h: 1.25, c: "#7A4A2C", k: "bois" } }); if (!miroir) mur(L, [-5.2, 0], [6, 0], 5, { c: "#C8A46A", k: "papier", plinthe: "#5A3420", soubassement: { h: 1.25, c: "#7A4A2C", k: "bois" } }); mur(L, [-5.2, 5.2], [-5.2, 0], 5, { c: "#B8945A", k: "papier" }); mur(L, [6, 0], [6, 5.2], 5, { c: "#B8945A", k: "papier" });
  bx(L, [0.45, 1.6, 9.2], [9, 6, 0.1], "#F2C88A", "lum", undefined, null, 0.7, false); sol(L, 0.45, 7.2, 9, 4, "#C8A47A", "carrelage");
  // meuble d'entrée où grimpe le chaton, patères, chapeau, pendule, photos
  bx(L, [-1.25, 0.68, 0.6], [1.5, 1.24, 0.66], "#6A3E22", "bois", undefined, null, undefined, "meuble"); bx(L, [-1.25, 1.33, 0.6], [1.62, 0.07, 0.76], "#8A5630", "bois", undefined, null, undefined, "meuble");
  bx(L, [-1.35, 3.0, 5.06], [1.7, 0.14, 0.1], "#6A3E22", "bois", undefined, null, undefined, false); manteau(L, [-1.75, 2.95, 4.98], "#6A5A44", PI); boule(L, [-1.0, 3.12, 4.9], [0.6, 0.2, 0.5], "#4A4038", "tissu"); cy(L, [-1.0, 3.08, 4.9], [0.8, 0.05, 0.7], "#4A4038", "tissu", undefined, null, undefined, false);
  cadre(L, [2.4, 2.7, 5.06], PI, [1.1, 0.88], texPhoto(1), "#8A5A34"); cadre(L, [3.6, 2.8, 5.06], PI, [0.8, 0.64], texPhoto(3), "#D8B44A"); plante(L, [2.3, 0, 4.4], 1.6, 0, "#C86A3E", 7); if (!miroir) { cadre(L, [0.05, 2.5, 0.12], 0, [1.5, 2.1], texNuitMiroir(), "#D8B060"); cadre(L, [-1.9, 3.1, 0.12], 0, [0.8, 0.64], texPhoto(2), "#8A5A34"); } lampadaireSalon(L, [4.6, 0, 4.4], 1);
  // la commode du tiroir (corps ouvert en haut : le tiroir est dessiné à part)
  bx(L, [-3.3, 0.21, 1.55], [0.72, 0.42, 1.7], "#7A4628", "bois", undefined, null, undefined, "commode"); bx(L, [-3.62, 0.62, 1.55], [0.08, 0.4, 1.7], "#7A4628", "bois", undefined, null, undefined, false); for (const z of [0.72, 2.38]) bx(L, [-3.3, 0.62, z], [0.72, 0.4, 0.06], "#7A4628", "bois", undefined, null, undefined, false);
  bx(L, [-4.6, 1.8, 3.4], [0.7, 3.6, 1.6], "#6A3E22", "bois", undefined, null, undefined, "armoire");
  return L;
}
const texNuitMiroir = () => texture("cra-miroir", 256, 384, (c) => { const g = c.createLinearGradient(0, 0, 256, 384); g.addColorStop(0, "#DCE8EC"); g.addColorStop(0.45, "#A8BCC4"); g.addColorStop(0.55, "#C4D4DA"); g.addColorStop(1, "#7A8E98"); c.fillStyle = g; c.fillRect(0, 0, 256, 384); });
const FAB: Record<Lieu, () => ListeO> = { entree, palier, refuge, salon, rue, accueil, etage: () => etage(false), passe: () => etage(true), infini, marcel: () => marcel(), chambre: () => etage(false, true), depart: () => marcel(true) };
const memo = new Map<string, ListeO>();
export const fixe = (ou: string): ListeO => { let l = memo.get(ou); if (!l) memo.set(ou, (l = FAB[ou as Lieu]())); return l; };

/** Humour-cache-cache — les lieux fixes : la cuisine et son frigo (de face, puis vue depuis le frigo), le placard, la salle de bains carrelée, la grande rue, la salle des mariés, le mur de Gégé, la place, le mur de profil. PUR. */
import { memoLieu } from "../atelier/Scene";
import { ASSISE, B, C, S, alea, arbre, banc, bx, cable, carton, cy, etagere, fenetre, lampadaire, liste, mur, nuance, pancarte, pq, repere, sol, sp, suspension, tapis, touffes, tr, tube, type ListeO, type M4, type V3 } from "./outils";
import { ARBRE, BOITE, FR, H_BAC, H_FR, H_TR, LAMPE, L_FR, PIANO, PI, PL, RANG, RX, STATUE, X_BORD, Z_MUR, Z_TR } from "./histoire";
import { CARRO, CARRO2 } from "./styles";
import { texBanderole, texBatons, texEnseigne, texFeutre, texNuages, texSigne, type Trou } from "./toile";

// ------------------------------------------------------------------ Petites choses
export function yaourt(L: ListeO, M: M4 | null, p: V3, c: string, e = 1, r?: V3): void { const Q = tr(M, p, r, e); C(L, [0, 0.14, 0], [0.28, 0.28, 0.28], "#FFFDF6", "lisse", Q); C(L, [0, 0.13, 0], [0.292, 0.14, 0.292], c, "papier", Q); C(L, [0, 0.29, 0], [0.32, 0.03, 0.32], "#DCE6F0", "metal", Q); S(L, [0.05, 0.14, 0.14], [0.1, 0.1, 0.03], "#FFFFFF", "lisse", Q); }
const COUL = ["#F0507A", "#FFB02E", "#6AC04A", "#7A6AE0", "#F2703A"];
/** Une pile de cartons de déménagement, écrits au feutre. */
function cartons(L: ListeO, x: number, z: number, ry: number, l: Array<[number, number, number, string?]>): void { let y = 0; l.forEach(([a, b, c, t], i) => { const r = ry + 0.12 * (alea(i + x * 7) - 0.5); carton(L, [x, y, z], [a, b, c], r); if (t) pq(L, [0, y + b / 2, c / 2 + 0.013], [a * 0.8, a * 0.32], texFeutre(t), { M: repere([x, 0, z], r), alpha: true }); y += b; }); }
/** Dalle de couleur posée à plat (dessus à 14 mm). */
const motif = (L: ListeO, x: number, z: number, l: number, p: number, c: string, ry = 0, M: M4 | null = null, y = 0.004): void => bx(L, [x, y, z], [l, 0.02, p], c, "pave", ry ? [0, ry, 0] : undefined, M, undefined, false);

// ------------------------------------------------------------------ La cuisine
/** La caisse du frigo (sans porte) ; `ouvert` : sans le fond, pour regarder la cuisine depuis l'intérieur. */
function caisseFrigo(L: ListeO, dos = true): void {
  const M = tr(null, FR), l = L_FR, h = H_FR, R = "#F0604A", I = "#F4FBFF";
  for (const s of [-1, 1]) { bx(L, [s * (l / 2 - 0.08), h / 2, -0.78], [0.16, h, 1.5], R, "lisse", undefined, M, undefined, "frigo"); B(L, [s * (l / 2 - 0.185), h / 2, -0.76], [0.05, h - 0.3, 1.4], I, "lisse", M); }
  bx(L, [0, h - 0.08, -0.78], [l - 0.33, 0.16, 1.5], R, "lisse", undefined, M, undefined, "frigo"); bx(L, [0, 0.08, -0.78], [l - 0.33, 0.14, 1.5], R, "lisse", undefined, M, undefined, "frigo"); B(L, [0, h - 0.2, -0.76], [l - 0.44, 0.05, 1.4], I, "lisse", M);
  if (!dos) return;
  bx(L, [0, h / 2, -1.5], [l - 0.33, h - 0.32, 0.1], I, "lisse", undefined, M, undefined, "frigo"); B(L, [0, h - 0.25, -0.62], [l - 0.9, 0.04, 0.5], "#F2FCFF", "lum", M, undefined, 1.5);
  // le bac à légumes : c'est son siège
  bx(L, [0, 0.16 + (H_BAC - 0.16) / 2, -0.8], [l - 0.46, H_BAC - 0.16, 1.2], "#BFEAD8", "lisse", undefined, M, undefined, "bac"); B(L, [0, 0.48, -0.185], [l - 0.6, 0.44, 0.04], "#D8F6EA", "lisse", M); B(L, [0, 0.62, -0.15], [0.7, 0.08, 0.05], "#6AB89E", "lisse", M); for (let i = 0; i < 7; i++) S(L, [-1.0 + i * 0.33, 0.4, -0.16], [0.24, 0.2, 0.05], ["#F2703A", "#6AC04A", "#E8344A"][i % 3], "mat", M);
  // la clayette du haut, celles des côtés, les yaourts bien rangés
  bx(L, [0, 3.42, -0.82], [l - 0.46, 0.06, 1.14], "#CFEFFA", "lisse", undefined, M, undefined, false); [-0.98, -0.62, 0.62, 0.98].forEach((x, i) => yaourt(L, M, [x, 3.46, -0.42 - 0.04 * (i % 2)], COUL[i % 5]));
  C(L, [-0.2, 3.7, -0.7], [0.3, 0.46, 0.3], "#FFFDF6", "lisse", M); B(L, [0.24, 3.58, -0.7], [0.42, 0.24, 0.34], "#FFC93A", "mat", M, [0, 0.4, 0]);
  for (const s of [-1, 1]) for (const [y, j] of [[1.42, 0], [2.42, 1]] as const) { bx(L, [s * (l / 2 - 0.42), y, -0.84], [0.42, 0.05, 1.1], "#CFEFFA", "lisse", undefined, M, undefined, false); for (let i = 0; i < 3; i++) yaourt(L, M, [s * (l / 2 - 0.41), y + 0.03, -0.42 - i * 0.36], COUL[(i + j * 2 + (s > 0 ? 1 : 3)) % 5], 1.08); }
}
function cuisine(): ListeO {
  const L = liste(), z = -2.35;
  sol(L, 0, 2, 16, 12, "#F2D2A6", "carrelage"); for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) if ((i + j) % 2) motif(L, -4.8 + i * 1.2, -1.2 + j * 1.2, 1.18, 1.18, "#E89A6A", 0, null, 0.002);
  bx(L, [0, 3.4, z - 0.15], [16, 6.8, 0.3], "#8AD0C0", "platre", undefined, null, undefined, "mur"); B(L, [0, 0.95, z + 0.03], [16, 1.9, 0.08], "#FFF4E0", "carrelage"); B(L, [0, 1.94, z + 0.07], [16, 0.1, 0.14], "#F0A04A", "bois");
  caisseFrigo(L);
  // à droite : le plan de travail, l'évier, la machine à laver, des cartons partout
  bx(L, [3.35, 0.72, z + 0.62], [4.2, 1.44, 1.1], "#FFF0D8", "bois", undefined, null, undefined, "meuble"); bx(L, [3.35, 1.5, z + 0.64], [4.3, 0.12, 1.24], "#B06A3E", "bois", undefined, null, undefined, "plan"); for (let i = 0; i < 2; i++) { B(L, [1.85 + i * 2.6, 0.74, z + 1.19], [0.95, 1.12, 0.05], "#F6C878", "bois"); S(L, [1.55 + i * 2.6, 0.86, z + 1.24], [0.1, 0.1, 0.1], "#8A5A2E", "metal"); }
  bx(L, [3.15, 0.72, z + 1.18], [1.2, 1.24, 0.08], "#F4F8FA", "lisse", undefined, null, undefined, false); C(L, [3.15, 0.68, z + 1.23], [0.92, 0.08, 0.92], "#A8B4C0", "metal", null, [PI / 2, 0, 0]); C(L, [3.15, 0.68, z + 1.255], [0.74, 0.08, 0.74], "#1E2A3A", "lisse", null, [PI / 2, 0, 0]);
  carton(L, [1.62, 1.57, z + 0.62], [0.95, 0.72, 0.8], 0.15, true); pq(L, [0, 1.93, 0.42], [0.8, 0.32], texFeutre("CUISINE"), { M: repere([1.62, 0, z + 0.62], 0.15), alpha: true }); cartons(L, 3.0, z + 0.62, -0.1, []);
  for (const y of [3.6]) { bx(L, [2.9, y, z + 0.3], [2.9, 0.12, 0.6], "#B06A3E", "bois", undefined, null, undefined, "étagère"); [0, 1, 2, 3].forEach((i) => { C(L, [1.8 + i * 0.62, y + 0.32, z + 0.32], [0.4, 0.52, 0.4], ["#E8486A", "#FFC23A", "#4A9ED8", "#7ABE62"][i], "lisse"); C(L, [1.8 + i * 0.62, y + 0.6, z + 0.32], [0.44, 0.08, 0.44], "#FFF6E4", "bois"); }); }
  cartons(L, -3.3, -0.6, 0.2, [[1.5, 1.1, 1.2, "LIVRES"], [1.3, 0.9, 1.1, "FRAGILE"], [1.0, 0.7, 0.9]]); suspension(L, [1.7, 4.9, 0.0], 6.8, "#F2B93A", 1);
  tapis(L, [0.6, 0.012, 2.4], [3.6, 1.9], "#4A9ED8", "#FFF0D0", 0.05); for (let i = 0; i < 3; i++) C(L, [-1.7 + i * 0.12, 0.02 + i * 0.03, 3.6], [0.34 - i * 0.1, 0.05, 0.34 - i * 0.1], "#F0D060", "mat");
  return L;
}
/** La même cuisine, regardée depuis le frigo : la clayette et les yaourts au bord de l'image, la fenêtre et les cartons au fond. */
function cuisine2(): ListeO {
  const L = liste(), z = 8.2;
  sol(L, 0, 3, 16, 14, "#F2D2A6", "carrelage"); for (let i = 0; i < 9; i++) for (let j = 0; j < 8; j++) if ((i + j) % 2) motif(L, -4.8 + i * 1.2, 0.2 + j * 1.2, 1.18, 1.18, "#E89A6A", 0, null, 0.002);
  bx(L, [0, 3.6, z + 0.15], [18, 7.2, 0.3], "#FFD08A", "platre", undefined, null, undefined, "mur"); B(L, [0, 0.95, z - 0.03], [18, 1.9, 0.08], "#FFF4E0", "carrelage"); B(L, [0, 1.94, z - 0.07], [18, 0.1, 0.14], "#4AA898", "bois"); for (const s of [-1, 1]) bx(L, [s * 5.4, 3.6, 3.6], [0.3, 7.2, 10], "#F6C070", "platre", undefined, null, undefined, "mur");
  // la fenêtre : grand ciel ; dehors, deux yeux sur le toit d'en face (voir effets)
  pq(L, [1.5, 4.0, z - 0.05], [2.5, 2.3], texNuages(), { r: [0, PI, 0], brut: 0.9 }); fenetre(L, [1.5, 4.0, z - 0.1], PI, 2.6, 2.4, { rideau: "#F2607A" });
  // la porte d'entrée, restée entrouverte ; le porte-manteau
  bx(L, [-2.3, 1.9, z - 0.06], [1.9, 3.8, 0.12], "#3E8A8E", "bois", undefined, null, undefined, "porte"); B(L, [-2.3, 1.9, z - 0.14], [1.5, 3.3, 0.06], "#4FA2A4", "bois"); S(L, [-3.0, 1.8, z - 0.24], [0.16, 0.16, 0.16], "#FFD060", "metal"); pq(L, [-2.3, 2.9, z - 0.18], [1.2, 0.46], texFeutre("CHEZ NAYA", "#FFF4DC"), { r: [0, PI, 0], alpha: true });
  cartons(L, 3.3, 5.9, PI + 0.15, [[1.7, 1.3, 1.4, "FRAGILE"], [1.5, 1.0, 1.2, "HABITS"], [1.1, 0.8, 1.0, "DIVERS"]]); cartons(L, -3.5, 5.4, PI - 0.25, [[1.6, 1.2, 1.3, "LIVRES"], [1.3, 0.9, 1.1, "JEUX"]]); cartons(L, -0.6, 7.2, PI + 0.05, [[1.5, 1.0, 1.1, "BAZAR"]]);
  tapis(L, [0.1, 0.012, 3.1], [3.4, 2.0], "#4A9ED8", "#FFF0D0", 0.05); suspension(L, [0.2, 5.6, 4.6], 7.2, "#F2B93A", 1);
  caisseFrigo(L, false); const M = tr(null, FR); [-1.05, -0.7, 0.72, 1.06].forEach((x, i) => yaourt(L, M, [x, 0.17, -0.5], COUL[i % 5], 1.25)); bx(L, [0, 3.92, -0.5], [L_FR - 0.46, 0.05, 0.8], "#CFEFFA", "lisse", undefined, M, undefined, false);
  return L;
}
// ------------------------------------------------------------------ Le couloir et son placard
export const LP = 1.86, HP = 3.75;
function couloir(): ListeO {
  const L = liste(), z = PL[2];
  sol(L, 0, 2, 16, 12, "#D8965A", "parquet"); bx(L, [-4.9, 3.4, z - 0.15], [6.4, 6.8, 0.3], "#F2A0A8", "papier", undefined, null, undefined, "mur"); const a = PL[0] - LP / 2, b = PL[0] + LP / 2;
  L.b.length = 1; for (const [x0, x1, y0, y1] of [[-8, a, 0, 6.8], [b, 8, 0, 6.8], [a, b, HP, 6.8]]) bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, z - 0.15], [x1 - x0, y1 - y0, 0.3], "#F4A09A", "platre", undefined, null, undefined, "mur");
  for (let i = 0; i < 15; i++) { const x = -6.6 + i * 0.95; if (x > a - 0.4 && x < b + 0.4) continue; B(L, [x, 3.6, z + 0.012], [0.3, 6.2, 0.02], "#F8B8AE", "papier"); } for (const [x0, x1] of [[-8, a - 0.16], [b + 0.16, 8]]) B(L, [(x0 + x1) / 2, 0.55, z + 0.03], [x1 - x0, 1.1, 0.1], "#FFF0DC", "bois");
  for (const x of [a - 0.08, b + 0.08]) bx(L, [x, HP / 2, z], [0.16, HP + 0.1, 0.42], "#FFF6E6", "bois", undefined, null, undefined, "cadre"); bx(L, [PL[0], HP + 0.08, z], [LP + 0.4, 0.18, 0.46], "#FFF6E6", "bois", undefined, null, undefined, "cadre");
  // l'intérieur du placard : étroit, plein de sacs de farine
  bx(L, [PL[0], 1.9, z - 1.5], [LP + 0.3, 3.9, 0.12], "#B8794A", "bois", undefined, null, undefined, "fond"); for (const x of [a - 0.06, b + 0.06]) bx(L, [x, 1.9, z - 0.9], [0.12, 3.9, 1.2], "#A86A3E", "bois", undefined, null, undefined, "côté"); bx(L, [PL[0], 3.42, z - 0.95], [LP, 0.08, 1.0], "#D89A62", "bois", undefined, null, undefined, "tablette"); for (let i = 0; i < 3; i++) { B(L, [a + 0.36 + i * 0.58, 3.6, z - 0.75], [0.46, 0.28, 0.4], ["#FFF4DE", "#F2607A", "#4A9ED8"][i], "tissu"); }
  // à droite : une console, un miroir, un porte-parapluie ; à gauche : des cartons
  bx(L, [3.0, 1.35, z + 0.45], [1.9, 0.12, 0.7], "#8A4E2E", "bois", undefined, null, undefined, "console"); for (const x of [2.2, 3.8]) bx(L, [x, 0.66, z + 0.45], [0.12, 1.3, 0.5], "#8A4E2E", "bois", undefined, null, undefined, "console"); C(L, [2.9, 3.4, z + 0.06], [1.6, 0.1, 1.6], "#F2C24A", "metal", null, [PI / 2, 0, 0]); C(L, [2.9, 3.4, z + 0.09], [1.36, 0.1, 1.36], "#CFEAF6", "lisse", null, [PI / 2, 0, 0]);
  C(L, [3.4, 1.62, z + 0.45], [0.3, 0.44, 0.3], "#4A9ED8", "lisse"); for (let i = 0; i < 5; i++) S(L, [3.4 + 0.2 * Math.sin(i * 1.3), 2.0 + 0.1 * (i % 2), z + 0.45 + 0.16 * Math.cos(i * 1.3)], [0.3, 0.3, 0.3], ["#FFC23A", "#E8486A"][i % 2], "laine");
  cartons(L, -3.4, 0.4, 0.3, [[1.5, 1.1, 1.2, "HABITS"], [1.2, 0.9, 1.0, "BAZAR"]]); tapis(L, [0.4, 0.012, 1.3], [4.6, 1.7], "#5A6AC8", "#FFE0A0", 0); suspension(L, [0.6, 5.0, 0.6], 6.8, "#FFF0D8", 1);
  return L;
}
// ------------------------------------------------------------------ La salle de bains : tout est du même carrelage
function bain(): ListeO {
  const L = liste();
  sol(L, 0, 2, 18, 14, "#F6F0E4", "carrelage"); for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) if ((i + j) % 2) motif(L, -5.4 + i * 1.2, -0.6 + j * 1.2, 1.18, 1.18, "#6ABCC0", 0, null, 0.002);
  bx(L, [0, 4, -3.2], [18, 8, 0.3], CARRO, "carrelage", undefined, null, undefined, "mur"); B(L, [0, 5.9, -3.02], [18, 0.3, 0.08], "#FF8A6A", "carrelage"); for (const s of [-1, 1]) bx(L, [s * 3.35, 4, -1.7], [0.3, 8, 2.7], CARRO2, "carrelage", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * 6.4, 4, -0.5], [5.8, 8, 0.3], CARRO, "carrelage", undefined, null, undefined, "mur");
  // la baignoire, longue ; les gradins cachés derrière son bord
  bx(L, [0, 0.42, -0.42], [6.1, 0.84, 0.26], "#FFFDF8", "lisse", undefined, null, undefined, "baignoire"); B(L, [0, 0.86, -0.42], [6.3, 0.12, 0.42], "#FFFFFF", "lisse"); for (const x of [-2.5, 2.5]) S(L, [x, 0.1, -0.24], [0.4, 0.3, 0.4], "#F2C24A", "metal");
  for (let r = 0; r < 3; r++) { const [, y, z] = RANG(r); bx(L, [0, y / 2, z], [6.2, y, 0.52], CARRO2, "carrelage", undefined, null, undefined, "gradin"); }
  tube(L, [-3.3, H_TR, Z_TR], [3.3, H_TR, Z_TR], 0.1, "#D8E0E8", "metal"); tube(L, [2.9, 5.2, -2.95], [2.9, 6.4, -2.95], 0.09, "#D8E0E8", "metal"); C(L, [2.9, 6.4, -2.6], [0.8, 0.12, 0.8], "#D8E0E8", "metal");
  // à droite, le lavabo ; à gauche, le tabouret ; au sol, un tapis, des canards
  bx(L, [4.4, 0.75, 0.35], [0.5, 1.5, 0.5], "#FFFDF8", "lisse", undefined, null, undefined, "lavabo"); bx(L, [4.4, 1.6, 0.35], [1.5, 0.3, 1.0], "#FFFDF8", "lisse", undefined, null, undefined, "lavabo"); bx(L, [4.3, 3.9, -0.3], [1.5, 2.0, 0.08], "#D0ECF6", "lisse", undefined, null, undefined, false); tapis(L, [0.4, 0.012, 1.5], [3.8, 1.6], "#FF9A7A", "#FFF4E4", 0);
  bx(L, [-3.0, 0.62, 1.0], [0.9, 0.1, 0.7], "#C87A3E", "bois", undefined, null, undefined, "tabouret"); for (const x of [-3.34, -2.66]) bx(L, [x, 0.3, 1.0], [0.1, 0.6, 0.56], "#A85E2E", "bois", undefined, null, undefined, "tabouret"); for (let i = 0; i < 3; i++) B(L, [-3.0, 0.74 + i * 0.16, 1.0], [0.74, 0.15, 0.56], ["#FFFFFF", "#FFC23A", "#F2607A"][i], "tissu");
  for (const [x, z, g] of [[-1.9, 2.7, 0.6], [2.5, 2.3, -0.7], [-1.5, 0.35, 0.2]] as const) { const M = repere([x, 0, z], g, 0.8); S(L, [0, 0.2, 0], [0.5, 0.4, 0.6], "#FFD23A", "lisse", M); S(L, [0, 0.5, 0.14], [0.34, 0.34, 0.34], "#FFD23A", "lisse", M); B(L, [0, 0.47, 0.34], [0.18, 0.08, 0.16], "#FF7A2E", "lisse", M); for (const s of [-1, 1]) S(L, [s * 0.09, 0.56, 0.29], [0.06, 0.07, 0.04], "#1A1420", "lisse", M); }
  return L;
}
// ------------------------------------------------------------------ La grande rue
type Fac = { t: string; c: string; a: string; m: string };
const FAC: Fac[] = [{ t: "LE BON PAIN", c: "#F6B86A", a: "#E8443A", m: "#7A3A2E" }, { t: "FLEURS", c: "#F2909A", a: "#3AA88E", m: "#8A2E56" }, { t: "PIANOS", c: "#9ACAF0", a: "#FFB02E", m: "#2E4A7A" }, { t: "JOUETS", c: "#FFD868", a: "#5A7AE0", m: "#B04A2E" }, { t: "COIFFEUR", c: "#B8E0A8", a: "#F0607A", m: "#2E6A4E" }, { t: "RIDEAUX", c: "#D0B4F0", a: "#F2803A", m: "#5A3A8A" }];
/** Maison-boutique à deux étages : arche vitrée, store rond, balcon fleuri. Origine : milieu de la façade ; +z = vers la rue. */
function facade(L: ListeO, M: M4, b: Fac, h = 7.4, l = 5.6, nuit = 0): void {
  const V = nuit ? "#FFD486" : "#A8D8F0", K = nuit ? "lum" as const : "lisse" as const;
  bx(L, [0, h / 2, -1.5], [l, h, 3], b.c, "platre", undefined, M, undefined, "maison"); B(L, [0, h + 0.14, -1.35], [l + 0.4, 0.3, 3.4], "#FFF4E0", "pierre", M); for (let i = 0; i < 3; i++) B(L, [0, h + 0.5 + i * 0.42, -1.5], [l - 0.2 - i * 0.9, 0.44, 2.9 - i * 0.7], i % 2 ? "#C8543E" : "#D8664A", "beton", M);
  B(L, [0, 0.36, 0.03], [l + 0.05, 0.72, 0.12], b.m, "bois", M); B(L, [-0.8, 1.75, 0.03], [l - 2.5, 2.0, 0.08], V, K, M, undefined, 0.8); for (const x of [-l / 2 + 0.38, l / 2 - 2.02]) B(L, [x, 1.75, 0.1], [0.16, 2.1, 0.14], b.m, "bois", M); B(L, [-0.8, 2.82, 0.1], [l - 2.3, 0.18, 0.16], b.m, "bois", M); B(L, [-0.8, 1.75, 0.09], [0.08, 2.0, 0.08], b.m, "bois", M);
  for (let i = 0; i < 5; i++) { const x = -l / 2 + 0.85 + i * 0.52; if (Math.abs(x + 0.8) < 0.16) continue; B(L, [x, 0.98, 0.11], [0.36, 0.34 + 0.22 * alea(i + l + b.t.length), 0.1], ["#E8584A", "#FFC23A", "#4AA88A", "#F2F0E8", "#8A6AD0"][(i + b.t.length) % 5], "lisse", M); }
  B(L, [l / 2 - 1.02, 1.42, 0.05], [1.3, 2.84, 0.14], b.a, "bois", M); C(L, [l / 2 - 1.02, 2.0, 0.12], [0.8, 0.06, 0.8], V, K, M, [PI / 2, 0, 0], 0.7); S(L, [l / 2 - 1.5, 1.3, 0.18], [0.14, 0.14, 0.14], "#FFD060", "metal", M);
  const n = 9; for (let i = 0; i < n; i++) { const x = -l / 2 + (i + 0.5) * (l / n), c = i % 2 ? "#FFF6E4" : b.a; B(L, [x, 3.26, 0.6], [l / n, 0.08, 1.3], c, "tissu", M, [0.42, 0, 0]); C(L, [x, 2.93, 1.19], [l / n - 0.02, 0.06, 0.42], c, "tissu", M, [PI / 2, 0, 0]); }
  B(L, [0, 3.98, 0.1], [l * 0.84, 0.8, 0.14], b.m, "bois", M); pq(L, [0, 3.98, 0.18], [l * 0.8, 0.7], texEnseigne(b.t, b.m, "#FFF4DC", 0.156), { M });
  for (const x of [-l / 4, l / 4]) { B(L, [x, 5.75, 0.02], [1.15, 1.6, 0.08], nuit ? "#FFD080" : "#40586E", K, M, undefined, 0.6); B(L, [x, 5.75, 0.08], [0.08, 1.6, 0.06], "#FFF6E8", "bois", M); B(L, [x, 6.6, 0.1], [1.4, 0.14, 0.2], "#FFF6E8", "pierre", M); for (const s of [-1, 1]) B(L, [x + s * 0.86, 5.75, 0.07], [0.44, 1.64, 0.08], b.a, "bois", M); B(L, [x, 4.88, 0.24], [1.36, 0.24, 0.4], b.m, "bois", M); for (let i = 0; i < 5; i++) S(L, [x - 0.5 + i * 0.25, 5.06, 0.28], [0.3, 0.28, 0.3], ["#E8486A", "#5AAE50", "#FFC23A"][(i + n) % 3], "laine", M); }
}
const fanions = (L: ListeO, a: V3, b: V3, n = 9): void => cable(L, a, b, 0.6, 0.04, "#5A5A6A", n).forEach((q, i) => B(L, [q[0], q[1] - 0.2, q[2]], [0.36, 0.36, 0.03], ["#E8453A", "#FFC32E", "#35A898", "#7A5AC8"][i % 4], "tissu", null, [0, 0, PI / 4]));
/** Une marelle à la craie et des flèches : le sol raconte le jeu, il n'est jamais vide. */
function marelle(L: ListeO, x: number, z: number, ry: number): void { const M = repere([x, 0, z], ry); [[0, 0], [0, 0.62], [-0.32, 1.24], [0.32, 1.24], [0, 1.86], [-0.32, 2.48], [0.32, 2.48]].forEach(([a, b], i) => { B(L, [a, 0.006, -b], [0.58, 0.02, 0.56], ["#FFF4DC", "#FFB8C4", "#BFE8F6", "#FFE08A"][i % 4], "sans", M); }); }
/** Rue droite dans le repère `M` : axe vers -z, façades à x = ±5, de z = 7 à z = 7 - 6 n. */
function chaussee(L: ListeO, M: M4 | null, n: number, nuit = 0, g = 0, z0 = 7): void {
  for (let i = 0; i < n; i++) { const z = z0 - 3 - i * 6; bx(L, [0, -0.15, z], [5.4, 0.3, 6], i % 2 ? "#C2A888" : "#CDB494", "pave", undefined, M, undefined, "sol"); for (const s of [-1, 1]) { bx(L, [s * 4.6, -0.145, z], [3.8, 0.3, 6], i % 2 ? "#EBDCC0" : "#F2E6CE", "beton", undefined, M, undefined, "sol"); B(L, [s * 2.72, 0.02, z], [0.16, 0.07, 5.98], "#FFF6E4", "pierre", M); }
    for (let k = 0; k < 3; k++) for (let j = -1; j <= 1; j++) motif(L, j * 1.63, z - 1.8 + k * 2, 1.62, 0.16, "#E0CDAE", 0, M); for (const s of [-1, 1]) facade(L, tr(M, [s * 5, 0, z], [0, -s * PI / 2, 0]), FAC[(i * 2 + (s > 0 ? 3 : 0) + g) % 6], 7.2 + 0.6 * ((i + (s > 0 ? 1 : 0)) % 2), 5.7, nuit); }
}
export const POT: V3 = [2.45, 0, -1.2], BANC: V3 = [-3.55, 0, -4.4], POT_S: V3 = [3.95, 0, -1.2], BANC_S: V3 = [-4.2, 0, -4.4], VOIT: V3 = [2.0, 0, -6.2], POUB: V3 = [-2.3, 0, -1.9], PLAQ: V3 = [-0.75, 0, 2.7];
export const bac = (L: ListeO, p: V3, l = 1.3): void => { cy(L, [p[0], 0.36, p[2]], [l, 0.72, l], "#D8683E", "mat", undefined, null, undefined, "bac"); C(L, [p[0], 0.7, p[2]], [l + 0.14, 0.14, l + 0.14], "#E88050", "mat"); };
/** La voiture jaune : on voit dessous. */
export function voiture(L: ListeO, p: V3, ry: number, c = "#FFC02E"): void {
  const M = repere(p, ry); bx(L, [0, 0.92, 0], [1.7, 0.62, 3.5], c, "tole", undefined, M, undefined, "voiture"); bx(L, [0, 1.5, -0.15], [1.5, 0.6, 1.9], nuance(c, 1.08), "tole", undefined, M, undefined, "voiture"); B(L, [0, 1.5, 0.81], [1.32, 0.46, 0.04], "#BFE6F6", "lisse", M, [-0.0, 0, 0]); for (const s of [-1, 1]) B(L, [s * 0.76, 1.5, -0.15], [0.03, 0.42, 1.6], "#BFE6F6", "lisse", M);
  for (const s of [-1, 1]) for (const z of [-1.1, 1.1]) { C(L, [s * 0.8, 0.4, z], [0.8, 0.26, 0.8], "#2A2A34", "mat", M, [0, 0, PI / 2]); C(L, [s * 0.94, 0.4, z], [0.4, 0.04, 0.4], "#E8ECF0", "metal", M, [0, 0, PI / 2]); } for (const s of [-1, 1]) { C(L, [s * 0.6, 0.98, 1.76], [0.32, 0.06, 0.32], "#FFF8DC", "lisse", M, [PI / 2, 0, 0]); } B(L, [0, 0.7, 1.77], [1.74, 0.16, 0.1], "#E8ECF0", "metal", M);
}
/** La boîte aux lettres sur pied ; sa façade s'ouvre (voir effets). */
function boite(L: ListeO): void { const M = tr(null, BOITE); cy(L, [0, 0.62, 0], [0.2, 1.24, 0.2], "#4A4458", "metal", undefined, M, undefined, "pied"); C(L, [0, 0.05, 0], [0.6, 0.1, 0.6], "#4A4458", "metal", M); bx(L, [0, 1.72, -0.06], [1.42, 0.98, 0.8], "#F0483E", "tole", undefined, M, undefined, "boîte"); C(L, [0, 2.2, -0.06], [0.8, 1.43, 0.8], "#F0483E", "tole", M, [0, 0, PI / 2]); B(L, [0, 1.84, 0.35], [1.2, 0.72, 0.04], "#1A1626", "mat", M); pq(L, [0, 1.24, 0.38], [1.1, 0.3], texSigne(["PAS DE CHAT"], "#FFF4DC", "#B0203A", 0.27), { M }); B(L, [0, 1.24, 0.352], [1.18, 0.36, 0.03], "#8A2A2E", "tole", M); }
function rue(v: "jour" | "lampe" | "pluie" | "soir"): ListeO {
  const L = liste(), n = v === "jour" || v === "lampe" ? 0 : 1, S = v === "soir"; chaussee(L, null, 6, n, 0, 10);
  facade(L, tr(null, [-1.3, 0, -26]), FAC[5], 7.6, 6.2, n); bx(L, [4.4, 7, -28], [3.2, 14, 2.6], "#F6D89A", "pierre", undefined, null, undefined, "tour"); B(L, [4.4, 14.4, -28], [3.8, 0.5, 3.2], "#C8543E", "beton"); C(L, [4.4, 11.6, -26.66], [2.1, 0.12, 2.1], "#FFF9EA", "lisse", null, [PI / 2, 0, 0]); B(L, [4.4, 12.0, -26.55], [0.13, 0.8, 0.05], "#2A2430"); B(L, [4.66, 11.6, -26.55], [0.6, 0.13, 0.05], "#2A2430");
  // passage piéton, marelle, plaque : le premier plan vit
  for (let i = 0; i < 7; i++) motif(L, -2.31 + i * 0.77, 4.6, 0.44, 1.9, "#FFF8E8"); marelle(L, v === "jour" ? 1.6 : -1.5, 3.2, v === "jour" ? 0.12 : -0.1);
  // le soir, le mobilier est rangé contre les façades : la rue est libre pour la foule
  bac(L, S ? POT_S : POT); bac(L, [S ? -4.15 : -3.3, 0, 1.6], 1.1); banc(L, repere(S ? BANC_S : BANC, PI / 2 - (S ? 0 : 0.25)), 2.2, "#C87A3E", ASSISE(0.95)); lampadaire(L, [S ? 3.75 : 3.15, 0, -9], -1.4, n, 5.4); lampadaire(L, [S ? -3.75 : -3.15, 0, -12], 1.4, n, 5.4);
  arbre(L, [S ? -4.0 : -3.5, 0, -8.6], 4.8, 0, { c: "#6AB85A", g: 3 }); arbre(L, [3.6, 0, -13], 5, 0, { c: "#7AC862", g: 5 });
  if (v === "jour") { boite(L); pancarte(L, [1.85, 0, -2.5], -0.15, [1.6, 0.98], texSigne(["VILLE VIDE", "(PROMIS)"], "#2E7A8E", "#FFF4DC", 0.61), 2.9); fanions(L, [-5, 6.2, -7], [5, 6.4, -7], 11); voiture(L, VOIT, 0.12); }
  if (v === "pluie") { for (const [x, z, a, b] of [[-1.7, 2.2, 1.7, 0.9], [1.9, 3.8, 1.5, 0.8], [0.2, 5.4, 1.9, 0.9], [-2.0, -2.8, 1.8, 1.0]]) C(L, [x, 0.008, z], [a, 0.02, b], "#9AC0E0", "verre"); }
  if (v === "lampe") { fanions(L, [-5, 6.2, -7], [5, 6.4, -7], 11); voiture(L, VOIT, 0.12); }
  if (S) fanions(L, [-5, 6.4, -9], [5, 6.2, -9], 11);
  return L;
}
/** Le socle de l'homme-lampadaire. */
export const SOCLE = (L: ListeO): void => { cy(L, [LAMPE[0], 0.12, LAMPE[2]], [1.6, 0.24, 1.6], "#3A4258", "metal", undefined, null, undefined, "socle"); cy(L, [LAMPE[0], 0.37, LAMPE[2]], [1.2, 0.26, 1.2], "#4A5470", "metal", undefined, null, undefined, "socle"); };
// ------------------------------------------------------------------ La salle des mariés
function salle(): ListeO {
  const L = liste();
  sol(L, 0, 2, 16, 14, "#E0A062", "parquet"); bx(L, [0, 4, -3.0], [16, 8, 0.3], "#FFE2C0", "platre", undefined, null, undefined, "mur"); for (let i = 0; i < 9; i++) B(L, [-6.4 + i * 1.6, 2.2, -2.8], [1.3, 3.6, 0.06], "#FFF2DE", "bois"); B(L, [0, 4.3, -2.78], [16, 0.16, 0.16], "#F2B07A", "bois");
  // la tringle et son arche de fleurs
  tube(L, [-3.0, 4.7, Z0], [3.0, 4.7, Z0], 0.12, "#F2C24A", "metal"); for (const x of [-3, 3]) { bx(L, [x, 2.35, Z0], [0.2, 4.7, 0.2], "#FFF8EC", "bois", undefined, null, undefined, "montant"); S(L, [x, 4.8, Z0], [0.3, 0.3, 0.3], "#F2C24A", "metal"); }
  for (let i = 0; i < 34; i++) { const u = i / 33, x = -3.1 + 6.2 * u; S(L, [x, 4.86 + 0.34 * Math.sin(u * PI) + 0.14 * (i % 2), Z0 + 0.08 * (i % 3)], [0.44, 0.4, 0.42], ["#FFFFFF", "#FF8AA4", "#6ABE5A", "#FFD23A"][i % 4], "laine"); }
  // l'allée, deux tables à nappe (des invités dessous, voir effets), la pièce montée
  B(L, [0, 0.012, 3.2], [2.3, 0.02, 7.4], "#F0506A", "tissu"); for (const s of [-1, 1]) B(L, [s * 1.2, 0.014, 3.2], [0.1, 0.024, 7.4], "#F2C24A", "tissu"); for (let i = 0; i < 26; i++) S(L, [-1.0 + 2 * alea(i * 3), 0.05, 0.9 + 5.4 * alea(i * 7)], [0.16, 0.03, 0.13], i % 2 ? "#FFFFFF" : "#FFC0CC", "mat");
  fanions(L, [-6, 6.6, -2.6], [6, 6.6, -2.6], 15); pq(L, [0, 6.0, -2.6], [4.2, 0.69], texBanderole("VIVE LES CACHÉS", "#F0506A"), {});
  return L;
}
const Z0 = 0.02;
// ------------------------------------------------------------------ Le mur de Gégé
/** Pose les plaques de bâtons sur une face : `n` colonnes de 3 u, `r` rangées, à partir du sol. */
function batons(L: ListeO, M: M4, n: number, r: number, propre: number, trou: Trou): void { for (let j = 0; j < r; j++) for (let i = 0; i < n; i++) pq(L, [(i - (n - 1) / 2) * 3, 0.35 + 1.5 + j * 3, 0.012], [3, 3], texBatons((i * 5 + j * 3) % 6, j > 1, j === 0 && i === propre ? trou : undefined), { M, alpha: true, rug: 0.95 }); }
export const HMUR = 13.2;
function murG(): ListeO {
  const L = liste(); chaussee(L, null, 3, 0, 1, 11);
  bx(L, [0, HMUR / 2, Z_MUR - 0.5], [15, HMUR, 1], "#D8744E", "brique", undefined, null, undefined, "mur"); B(L, [0, 0.16, Z_MUR + 0.06], [6.6, 0.32, 0.14], "#A8503A", "pierre"); batons(L, tr(null, [0, 0, Z_MUR]), 4, 4, 2, [0, 1, 1, 2]);
  // au pied du mur : douze ans de vie. Craies usées, tasses, pantoufles, plaid, pousses entre les pavés
  for (let i = 0; i < 26; i++) B(L, [-2.4 + 4.8 * alea(i * 3), 0.05, Z_MUR + 0.35 + 0.7 * alea(i * 5)], [0.09, 0.08, 0.24], ["#FFFFFF", "#FFE08A", "#FFB8C4"][i % 3], "mat", null, [0, 3 * alea(i), 0]); for (let i = 0; i < 6; i++) { C(L, [1.75 + 0.02 * i, 0.14 + i * 0.22, Z_MUR + 0.6], [0.32, 0.22, 0.32], ["#4A9ED8", "#FFC23A", "#F0607A"][i % 3], "lisse"); }
  touffes(L, -2.2, Z_MUR + 0.5, 1.6, 0.6, 14, 0, "#5EAE46"); touffes(L, 2.4, Z_MUR + 0.5, 1.0, 0.6, 9, 0, "#6ABE50", 0, 4); bac(L, [-3.6, 0, 1.2], 1.1); for (let i = 0; i < 7; i++) motif(L, -2.31 + i * 0.77, 7.0, 0.44, 1.9, "#FFF8E8");
  arbre(L, [-3.9, 0, 3.4], 4.4, 0, { c: "#6AB85A", g: 2 }); marelle(L, -0.7, 1.9, -0.12); return L;
}
/** La rue vue depuis le mur : elle file vers +z. */
function face(): ListeO {
  const L = liste(), M = tr(null, [0, 0, -1.0], [0, PI, 0]); chaussee(L, M, 5, 0, 1, 1); facade(L, tr(null, [0.8, 0, 27], [0, PI, 0]), FAC[3], 7.6, 6.4); marelle(L, -1.5, 2.6, 0.1 + PI); bac(L, [3.3, 0, 3.2], 1.2); banc(L, repere([-3.5, 0, 6], -PI / 2), 2.2, "#C87A3E", ASSISE(0.95)); arbre(L, [3.6, 0, 11], 4.8, 0, { c: "#6AB85A", g: 2 }); lampadaire(L, [-3.2, 0, 10], 1.4, 0, 5.4); fanions(L, [-5, 6.2, 8], [5, 6.4, 8], 11); return L;
}
/** Le mur de profil : à gauche, la brique et ses bâtons ; derrière, la petite place où tout le monde se recache. */
function bord(): ListeO {
  const L = liste(); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) sol(L, -4 + i * 5, 5 - j * 5, 5, 5, (i + j) % 2 ? "#D8BE98" : "#E4CCA8", "pave");
  bx(L, [X_BORD - 0.5, HMUR / 2, 1.0], [1, HMUR, 9], "#D8744E", "brique", undefined, null, undefined, "mur"); B(L, [X_BORD + 0.05, 0.16, 1.0], [0.12, 0.32, 9], "#A8503A", "pierre"); batons(L, tr(null, [X_BORD, 0, 1.0], [0, PI / 2, 0]), 3, 5, 1, [2, 2, 2, 3]);
  for (let i = 0; i < 4; i++) facade(L, tr(null, [-7.4 + i * 5.7, 0, -13]), FAC[(i + 1) % 6], 7.4 + 0.5 * (i % 2), 5.6, 1); for (let i = 0; i < 2; i++) facade(L, tr(null, [7.6, 0, -8 + i * 6], [0, -PI / 2, 0]), FAC[(i + 4) % 6], 7.2, 5.8, 1);
  marelle(L, 0.95, 4.3, -0.12); arbre(L, [-3.6, 0, -8.8], 5, 0, { c: "#7AC862", g: 1 }); lampadaire(L, [2.75, 0, -2.75], -0.5, 1, 5.4); bac(L, [3.4, 0, -4.8], 1.2); banc(L, repere([1.0, 0, -8.2], 0.1), 2.4, "#C87A3E", ASSISE(0.95)); touffes(L, X_BORD + 0.4, -1.6, 0.6, 2.2, 12, 0, "#5EAE46"); fanions(L, [-8, 6.6, -11.6], [8, 6.6, -11.6], 17);
  for (let i = 0; i < 9; i++) B(L, [X_BORD + 0.35 + 0.5 * alea(i * 3), 0.05, 0.2 + 2.2 * alea(i * 5)], [0.09, 0.08, 0.24], ["#FFFFFF", "#FFE08A", "#FFB8C4"][i % 3], "mat", null, [0, 3 * alea(i), 0]); return L;
}
// ------------------------------------------------------------------ La place : l'arbre, le piano, la statue
function place(): ListeO {
  const L = liste(); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) sol(L, -18 + i * 6, 6 - j * 6, 6, 6, (i + j) % 2 ? "#DCC29A" : "#E8D0AC", "pave");
  for (const [x, z] of [[ARBRE[0], ARBRE[2]], [PIANO[0], PIANO[2]], [STATUE[0], STATUE[2]]]) for (const [r, n, c, c2] of [[2.7, 24, "#F0A07A", "#F8C8A0"], [4.2, 34, "#8AC8BC", "#BCE2D4"]] as Array<[number, number, string, string]>) for (let i = 0; i < n; i++) { const a = (i / n) * 2 * PI; motif(L, x + r * Math.sin(a), z + r * Math.cos(a), ((2 * PI * r) / n) * 0.9, 0.44, i % 2 ? c : c2, a); }
  for (let i = 0; i < 7; i++) facade(L, tr(null, [-18.6 + i * 6.2, 0, -11]), FAC[i % 6], 7.4 + 0.5 * (i % 2), 5.9, 1);
  for (const x of [-15.4, -6.4, -4.2, 4.6, 6.6, 15.4]) arbre(L, [x, 0, -7.4], 4.8, 0, { c: x % 2 ? "#6AB85A" : "#82CC68", g: Math.round(x) }); fanions(L, [-16, 6.6, -9.4], [-5.6, 6.8, -9.4], 11); fanions(L, [-5.6, 6.8, -9.4], [5.6, 6.6, -9.4], 11); fanions(L, [5.6, 6.6, -9.4], [16, 6.8, -9.4], 11);
  pancarte(L, [ARBRE[0] + 1.9, 0, 0.5], -0.25, [1.45, 0.86], texSigne(["ARBRE", "NORMAL"], "#3E8A4E", "#FFF4DC", 0.59), 1.5); pancarte(L, [PIANO[0] - 1.75, 0, 1.15], 0.25, [1.4, 0.84], texSigne(["PIANO", "VIDE"], "#5A3A8A", "#FFF4DC", 0.6), 1.5);
  // le socle de la statue : il s'ouvre par devant (voir effets)
  const M = tr(null, STATUE); for (const s of [-1, 1]) bx(L, [s * 1.42, 0.9, 0], [0.24, 1.8, 2.2], "#E8DCC8", "pierre", undefined, M, undefined, "socle"); bx(L, [0, 0.9, -1.0], [2.6, 1.8, 0.2], "#E8DCC8", "pierre", undefined, M, undefined, "socle"); bx(L, [0, 1.9, 0], [3.2, 0.24, 2.4], "#F6EDDC", "pierre", undefined, M, undefined, "socle"); B(L, [0, 0.9, -0.86], [2.5, 1.7, 0.06], "#3A2A3E", "mat", M);
  for (const x of [STATUE[0] - 2.5, STATUE[0] + 2.5]) bac(L, [x, 0, -1.2], 1.0); return L;
}
const LIEUX: Record<string, () => ListeO> = { cuisine, cuisine2, couloir, bain, rue: () => rue("jour"), pluie: () => { const L = rue("pluie"); SOCLE(L); return L; }, lampe: () => { const L = rue("lampe"); SOCLE(L); return L; }, salle, mur: murG, face, soirrue: () => rue("soir"), place, bord };
export const fixe = memoLieu((ou: string) => LIEUX[ou]());
export { ASSISE, RX, etagere, sp, mur };

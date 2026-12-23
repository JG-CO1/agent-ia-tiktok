/** « Garantie » — les lieux : comptoir des retours, rayon d'ados en boîte, chambre rangée au carré, parking rangé par couleurs, maison la nuit ; objets mobiles solides ; lumières. */
import { PI, alea, k01, tr, type V3 } from "../fleurs/poses";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { affiche, arbre, lampadaire, lit, maison, mur, nuance, repere, sol, suspension, tapis } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { texPanneau } from "../atelier/toile";
import { BOITE, E, H, HC, LIT_H, PAS, PC, SOCLE, TAPIS, V3P, YB, type Donnees, type Lieu } from "./histoire";
import { caddie, boite, noeud, pile, plate, voiture } from "./objets";
import { caddieDe, ctx } from "./acteurs";
import { texPromo } from "./toile";

const N = false as const, PLAF = 6.6;
const COUL = ["#F01E36", "#FF8A1E", "#FFD21E", "#2EB85A", "#2E8AE8", "#8A4AD8", "#FF5AA0"];
/** guirlande fatiguée : une ampoule sur trois est morte, elle pend de travers */
function guirlande(L: ListeO, a: V3, b: V3, creux: number, n = 15, g = 0, sauf: (x: number) => boolean = () => false): void { cable(L, a, b, creux, 0.035, "#2A6A4A", n).forEach((q, i) => { if (sauf(q[0])) return; const on = (i + g) % 3 !== 1; sp(L, [q[0], q[1] - 0.1, q[2]], [0.15, 0.2, 0.15], on ? COUL[(i + g) % 7] : "#7A7E88", on ? "lum" : "lisse", [0, 0, 0.3 * Math.sin(i * 3)], null, 1.1); }); }
/** gondole de produits : boîtes de couleur bien alignées */
function gondole(L: ListeO, p: V3, ry: number, l: number, h: number, g = 0, n = 4): void {
  const M = repere(p, ry), hh = h / n; bx(L, [0, h / 2, -0.38], [l, h, 0.08], "#E8ECF4", "tole", undefined, M, undefined, "gondole");
  for (let i = 0; i <= n; i++) { bx(L, [0, i * hh + 0.05, 0], [l, 0.09, 0.8], "#FFFFFF", "tole", undefined, M, undefined, i === 1 ? "gondole" : N); if (i < n) bx(L, [0, i * hh + 0.06, 0.42], [l, 0.13, 0.03], "#FFD21E", "lisse", undefined, M, undefined, N); }
  for (let i = 0; i < n; i++) { let x = -l / 2 + 0.2; for (let k = 0; x < l / 2 - 0.3; k++) { const q = g + i * 13 + k, w = 0.3 + 0.35 * alea(q * 3), b = (hh - 0.2) * (0.55 + 0.4 * alea(q * 5)), c = COUL[Math.floor(alea(q * 7) * 7)]; bx(L, [x + w / 2, i * hh + 0.1 + b / 2, 0.02], [w - 0.04, b, 0.56], c, "papier", undefined, M, undefined, N); if (k % 2) bx(L, [x + w / 2, i * hh + 0.1 + b * 0.55, 0.305], [w * 0.6, b * 0.34, 0.01], "#FFFFFF", "papier", undefined, M, undefined, N); x += w + 0.03; } }
}
const neons = (L: ListeO, z0: number, z1: number, x = [-3.2, 0, 3.2]) => { bx(L, [0, PLAF + 0.1, (z0 + z1) / 2], [18, 0.2, Math.abs(z1 - z0)], "#E8EEF8", "platre", undefined, null, undefined, N); for (const X of x) for (let z = z0 + 1.4; z < z1; z += 3.4) bx(L, [X, PLAF - 0.05, z], [0.34, 0.08, 2.4], "#FFFFFF", "lum", undefined, null, 1.35, N); };

// ------------------------------------------------------------------ Le comptoir des retours
function retours(): ListeO {
  const L = liste();
  sol(L, 0, -2, 20, 26, "#E6E2F2", "carrelage"); neons(L, -14, 11);
  // allée rouge jusqu'au comptoir, flèches
  bx(L, [-0.9, 0.006, -7.4], [2.9, 0.012, 12.6], "#F2596C", "sans", undefined, null, undefined, N);
  mur(L, [-8, -14.5], [8, -14.5], PLAF, { c: "#6AC4EC", soubassement: { h: 1.1, c: "#FFFFFF", k: "lisse" }, ouv: [{ d: 1.6, l: 3.4, h: 2.9, y: 1.5 }, { d: 11.0, l: 3.4, h: 2.9, y: 1.5 }] });
  for (const x of [-4.7, 4.7]) bx(L, [x, 2.95, -14.7], [3.4, 2.9, 0.05], "#D8F0FF", "lum", undefined, null, 1.15, N);
  mur(L, [-8, 11], [-8, -14.5], PLAF, { c: "#7ACCF0", soubassement: { h: 1.1, c: "#FFFFFF", k: "lisse" } }); mur(L, [8, -14.5], [8, 11], PLAF, { c: "#7ACCF0", soubassement: { h: 1.1, c: "#FFFFFF", k: "lisse" } });
  for (const z of [-11.5, -7.6, -3.7]) { gondole(L, [-6.9, 0, z], PI / 2, 3.4, 3.7, z + 40); gondole(L, [3.9, 0, z - 1.2], -PI / 2, 3.4, 3.7, z + 80); }
  gondole(L, [0.4, 0, -13.7], 0, 5.2, 3.4, 12);
  for (const [x, y, z, r, s] of [[-7.78, 4.7, -5.5, PI / 2, "SOLDES"], [-7.78, 4.7, -9.8, PI / 2, "−50 %"], [0.4, 4.9, -14.28, 0, "ADOS REPRIS ICI"]] as Array<[number, number, number, number, string]>) affiche(L, [x, y, z], r, [3.4, 1.15], texPanneau({ lignes: [s], fond: "#F01E36", encre: "#FFFFFF", bord: "#FFFFFF", ratio: 0.34, neuf: true }), 0.02);
  // suspensions allumées au-dessus de l'allée
  for (const z of [-4.6, -7.8, -11.0]) for (const x of [-2.5, 1.9]) suspension(L, [x, 4.75, z], PLAF, x < 0 ? "#F01E36" : "#FFD21E");
  // poteaux et sangles de la file
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const z = -2.7 - i * 2.2, x = -0.55 - 0.32 * i + s * 1.35; cy(L, [x, 0.04, z], [0.5, 0.08, 0.5], "#8A92A4", "metal", undefined, null, undefined, N); cy(L, [x, 0.7, z], [0.1, 1.4, 0.1], "#C8CEDA", "metal", undefined, null, undefined, N); sp(L, [x, 1.44, z], [0.16, 0.16, 0.16], "#C8CEDA", "metal"); if (i < 4) cable(L, [x, 1.3, z], [x - 0.32, 1.3, z - 2.2], 0.14, 0.07, "#2E5AD8", 6); }
  // panneau RETOURS suspendu juste derrière le comptoir
  for (const x of [-1.2, 1.2]) tube(L, [x, 4.74, -1.9], [x, PLAF, -1.9], 0.05, "#8A92A4", "metal");
  bx(L, [0, 4.33, -1.9], [3.2, 0.84, 0.14], "#F01E36", "lisse", undefined, null, undefined, N); pq(L, [0, 4.33, -1.82], [3.1, 0.76], texPanneau({ lignes: ["RETOURS"], fond: "#F01E36", encre: "#FFFFFF", bord: "#FFFFFF", ratio: 0.245, neuf: true }), { lum: 0.35 });
  // comptoir : plateau blanc, façade rouge et blanche
  bx(L, [0, HC / 2 - 0.04, 0], [5.6, HC - 0.08, 2 * PC - 0.06], "#F6F8FC", "lisse", undefined, null, undefined, "comptoir"); bx(L, [0, HC - 0.05, 0], [5.8, 0.1, 2 * PC], "#FFFFFF", "lisse", undefined, null, undefined, "comptoir");
  for (const s of [-1, 1]) { bx(L, [0, 0.72, s * (PC - 0.02)], [5.6, 0.5, 0.03], "#F01E36", "lisse", undefined, null, undefined, N); bx(L, [0, 0.1, s * (PC - 0.02)], [5.62, 0.2, 0.05], "#2A2C3A", "mat", undefined, null, undefined, N); }
  // caisse, terminal, sonnette, stylo, tasse
  bx(L, [-2.2, HC + 0.16, -0.1], [0.9, 0.3, 0.66], "#3A3E4E", "lisse", undefined, null, undefined, N); bx(L, [-2.2, HC + 0.68, -0.22], [0.86, 0.6, 0.07], "#2A2C3A", "lisse", [-0.2, 0.3, 0], null, undefined, N); bx(L, [-2.18, HC + 0.68, -0.18], [0.76, 0.5, 0.02], "#8AF0C0", "lum", [-0.2, 0.3, 0], null, 0.9, N);
  cy(L, [-0.98, HC + 0.03, -0.26], [0.3, 0.05, 0.3], "#2A2C3A", "lisse", undefined, null, undefined, N); sp(L, [-0.98, HC + 0.08, -0.26], [0.27, 0.2, 0.27], "#FFC82E", "metal"); sp(L, [-0.98, HC + 0.2, -0.26], [0.07, 0.07, 0.07], "#FFC82E", "metal");
  // les cadeaux déjà rendus : pull hideux, cactus, grille-pain, nain
  bx(L, [2.0, HC + 0.12, -0.12], [0.8, 0.22, 0.6], "#3AB85A", "laine", [0, 0.15, 0], null, undefined, N); bx(L, [2.0, HC + 0.235, -0.12], [0.3, 0.02, 0.61], "#F01E36", "laine", [0, 0.15, 0], null, undefined, N); bx(L, [2.02, HC + 0.36, -0.12], [0.6, 0.26, 0.42], "#C8CEDA", "metal", [0, -0.2, 0], null, undefined, N); for (const x of [-0.12, 0.12]) bx(L, [2.02 + x, HC + 0.54, -0.1], [0.1, 0.18, 0.3], "#E8B070", "papier", [0, -0.2, 0], null, undefined, N);
  cy(L, [2.62, HC + 0.12, -0.05], [0.3, 0.24, 0.3], "#E0743A", "beton", undefined, null, undefined, N); cy(L, [2.62, HC + 0.46, -0.05], [0.2, 0.5, 0.2], "#2E9A4A", "mat", undefined, null, undefined, N); cy(L, [2.75, HC + 0.5, -0.05], [0.11, 0.24, 0.11], "#2E9A4A", "mat", undefined, null, undefined, N); noeud(L, tr(null, [2.62, HC + 0.74, -0.05]), 0.32);
  // guirlandes fatiguées ; un bout s'est décroché
  guirlande(L, [-7.6, 5.7, -4.5], [-0.5, 6.2, -5.2], 0.7, 16, 0); guirlande(L, [-0.5, 6.2, -5.2], [7.4, 5.6, -4.5], 0.8, 16, 1); guirlande(L, [-7.6, 5.4, -9.5], [2.6, 6.1, -9.8], 0.9, 20, 2); cable(L, [2.6, 6.1, -9.8], [3.0, 3.4, -9.6], 0.05, 0.035, "#2A6A4A", 6);
  guirlande(L, [-2.75, 1.02, PC + 0.03], [-0.1, 1.05, PC + 0.03], 0.2, 9, 0); guirlande(L, [-0.1, 1.05, PC + 0.03], [2.75, 1.0, PC + 0.03], 0.24, 9, 1, (x) => x > 0.42 && x < 1.2 /* le ticket de caisse passe là */);
  // portail et tapis roulant (sortie des produits), à droite
  const x = TAPIS.x, z0 = TAPIS.z0 - 0.1; mur(L, [3.5, z0], [8, z0], PLAF, { c: "#7A3FD0", corniche: null, ouv: [{ d: 0.62, l: 1.76, h: 3.35, y: 0.55 }], cadre: "#FFD21E" });
  for (let i = 0; i < 26; i++) { const u = i / 25, q: V3 = u < 0.36 ? [x - 1.0, 0.75 + (u / 0.36) * 3.35, z0 + 0.24] : u < 0.64 ? [x - 1.0 + ((u - 0.36) / 0.28) * 2, 4.1, z0 + 0.24] : [x + 1.0, 4.1 - ((u - 0.64) / 0.36) * 3.35, z0 + 0.24]; sp(L, q, [0.17, 0.17, 0.12], i % 2 ? "#FFF2C0" : "#FFC82E", "lum", undefined, null, 1.5); }
  bx(L, [x, 3.15, z0 - 4.6], [3.6, 6, 0.1], "#FFF4D8", "lum", undefined, null, 1.25, N); bx(L, [x, 4.75, z0 + 0.2], [2.6, 0.72, 0.1], "#FFD21E", "lisse", undefined, null, undefined, N); pq(L, [x, 4.75, z0 + 0.26], [2.5, 0.64], texPanneau({ lignes: ["PRÊTS"], fond: "#FFD21E", encre: "#7A3FD0", bord: "#7A3FD0", ratio: 0.256, neuf: true }), {});
  const zc = (TAPIS.z0 - 4 + TAPIS.z1) / 2, lz = TAPIS.z1 - TAPIS.z0 + 4; bx(L, [x, TAPIS.y - 0.06, zc], [1.4, 0.12, lz], "#2A2C36", "mat", undefined, null, undefined, "tapis"); bx(L, [x, TAPIS.y - 0.36, zc], [1.3, 0.46, lz - 0.1], "#5A6070", "tole", undefined, null, undefined, "tapis");
  for (const s of [-1, 1]) { bx(L, [x + s * 0.78, TAPIS.y - 0.08, zc], [0.13, 0.28, lz], "#FFD21E", "lisse", undefined, null, undefined, N); for (let z = TAPIS.z0; z < TAPIS.z1; z += 1.8) bx(L, [x + s * 0.6, 0.12, z], [0.14, 0.3, 0.14], "#8A92A4", "metal", undefined, null, undefined, N); }
  cy(L, [x, TAPIS.y - 0.16, TAPIS.z1], [0.32, 1.4, 0.32], "#C8CEDA", "metal", [0, 0, PI / 2], null, undefined, N);
  return L;
}
// ------------------------------------------------------------------ Le rayon « ados »
export const NOMS: Array<[number, string, string, string, string]> = [[-2, "#2EB85A", "ADO 15 ANS", "SOUPIRE TOUT SEUL", "−20 %"], [-1, "#8A4AD8", "ADO 16 ANS", "DORT 14 HEURES", "−50 %"], [0, "#2E8AE8", "ADO 14 ANS", "RÉPOND TOUT SEUL", ""], [1, "#FF4A90", "ADO 15 ANS", "PILES À PLAT", "−30 %"]];
function rayonS(): ListeO {
  const L = liste();
  sol(L, 0, 3.5, 20, 13, "#E6E2F2", "carrelage"); neons(L, -1, 10, [-2.6, 2.6]);
  bx(L, [0, 3.4, -0.95], [15, 7, 0.16], "#F6E8FF", "tole", undefined, null, undefined, "fond"); bx(L, [0, YB / 2 - 0.04, 0], [15, YB - 0.08, 1.5], "#FFFFFF", "tole", undefined, null, undefined, "plateau"); bx(L, [0, YB - 0.13, 0.78], [15, 0.24, 0.05], "#FFD21E", "lisse", undefined, null, undefined, N);
  for (const x of [-3.3, -1.1, 1.1, 3.3, 5.5, -5.5]) bx(L, [x, 3.4, -0.3], [0.09, 6.9, 1.1], "#C8CEDA", "metal", undefined, null, undefined, N);
  for (const [i, c, n, a, pr] of NOMS) { const M = tr(null, [i * PAS, YB, 0]); boite(L, M, c, n, a); if (pr) pq(L, [i * PAS + 0.5, YB + BOITE[1] - 0.28, 0.76], [1.1, 0.69], texPromo(pr), { alpha: true, r: [0, 0, 0.12], rug: 0.7 }); }
  for (const x of [2 * PAS, 3 * PAS, -3 * PAS]) boite(L, tr(null, [x, YB, 0]), x > 5 ? "#FF8A1E" : "#FFB01E", "ADO 17 ANS", "VENDU !");
  // étagère du haut : cartons de couleur
  bx(L, [0, YB + 3.42, 0], [15, 0.12, 1.4], "#FFFFFF", "tole", undefined, null, undefined, N); bx(L, [0, YB + 3.42, 0.72], [15, 0.2, 0.04], "#FFD21E", "lisse", undefined, null, undefined, N);
  for (let i = 0; i < 17; i++) { const h = 0.9 + 0.7 * alea(i * 3), x = -6.4 + i * 0.8; bx(L, [x, YB + 3.48 + h / 2, -0.1], [0.72, h, 0.8], COUL[i % 7], "papier", undefined, null, undefined, N); bx(L, [x, YB + 3.48 + h * 0.55, 0.305], [0.44, h * 0.4, 0.012], "#FFFFFF", "papier", undefined, null, undefined, N); }
  // l'allée d'en face (vue de l'intérieur de la boîte)
  bx(L, [0, 3.4, 8.9], [18, 7, 0.2], "#7ACCF0", "platre", undefined, null, undefined, "mur"); for (const x of [-4.6, 0, 4.6]) gondole(L, [x, 0, 8.2], PI, 4.3, 4.1, 30 + x);
  for (const x of [-1.2, 1.2]) tube(L, [-0.5 + 0.7 * x, 4.1, 6.9], [-0.5 + 0.7 * x, PLAF, 6.9], 0.04, "#8A92A4", "metal");
  bx(L, [-0.5, 3.86, 6.9], [2.2, 0.6, 0.08], "#FFD21E", "lisse", undefined, null, undefined, N); pq(L, [-0.5, 3.86, 6.85], [2.12, 0.545], texPanneau({ lignes: ["NE PAS NOURRIR"], fond: "#FFD21E", encre: "#1A1C24", bord: "#1A1C24", ratio: 0.257, neuf: true }), { r: [0, PI, 0] });
  guirlande(L, [-6, 5.9, 6.4], [6, 5.8, 6.4], 0.9, 22, 0);
  for (const s of [-1, 1]) { bx(L, [s * 8.6, 3.4, 3.5], [0.2, 7, 13], "#8AD4F4", "platre", undefined, null, undefined, "mur"); }
  // une main tendue de panier et des cartons au bout du rayon
  for (const [x, z, c] of [[3.9, 1.5, "#FF8A1E"], [4.5, 2.1, "#2EB85A"], [-4.6, 1.5, "#2E8AE8"]] as Array<[number, number, string]>) { bx(L, [x, 0.4, z], [0.9, 0.8, 0.8], c, "papier", [0, 0.3 * x, 0], null, undefined, "carton"); noeud(L, tr(null, [x, 0.8, z]), 0.6, "#FFFFFF"); }
  return L;
}
// ------------------------------------------------------------------ La chambre, rangée au carré
export const REVEIL: V3 = [-0.86, 1.36, 3.3];
const CADRES: Array<[number, number, string]> = [[-2.3, 3.55, "#FFB0C8"], [-1.35, 3.55, "#8AD0F0"], [1.35, 3.55, "#FFD88A"], [2.3, 3.55, "#A8E0B0"]];
function chambre(): ListeO {
  const L = liste();
  sol(L, 0, 0.8, 7.6, 9.4, "#A86A44", "parquet"); bx(L, [0, 5.3, 0.8], [7.8, 0.2, 9.4], "#D8C8E8", "platre", undefined, null, undefined, N); tapis(L, [0, 0, 1.6], [4.4, 2.2], "#E84A7A", "#FFD0DE");
  mur(L, [-3.8, -3.6], [3.8, -3.6], 5.2, { c: "#B89AE0" }); mur(L, [3.8, 5.2], [-3.8, 5.2], 5.2, { c: "#B89AE0" }); mur(L, [-3.8, 5.4], [-3.8, -3.8], 5.2, { c: "#A88AD4" }); mur(L, [3.8, -3.8], [3.8, 5.4], 5.2, { c: "#A88AD4" });
  lit(L, repere([0, 0, -1.55], 0), [2.7, 3.7], "#8A4A2A", "#FFF6FA", "#E84A7A", LIT_H); bx(L, [0, LIT_H + 0.22, -0.7], [1.25, 0.34, 1.7], "#E84A7A", "tissu", [0.03, 0, 0], null, undefined, N);
  // tables de nuit, verre d'eau
  for (const s of [-1, 1]) { bx(L, [s * 1.95, 0.45, -2.9], [0.8, 0.9, 0.7], "#8A4A2A", "bois", undefined, null, undefined, "chevet"); bx(L, [s * 1.95, 0.93, -2.9], [0.88, 0.07, 0.78], "#A85E36", "bois", undefined, null, undefined, N); }
  // le mur d'en face : tout est au carré
  const Z = 4.72; for (const x of [-2.55, 2.55]) { bx(L, [x, 1.6, Z], [1.9, 3.2, 0.7], "#F4EEFA", "bois", undefined, null, undefined, "armoire"); for (let i = 0; i < 4; i++) { bx(L, [x, 0.12 + i * 0.77, Z - 0.02], [1.94, 0.07, 0.76], "#C8B0E0", "bois", undefined, null, undefined, N); for (let k = 0; k < 4; k++) for (let j = 0; j < 3; j++) bx(L, [x - 0.67 + k * 0.45, 0.28 + i * 0.77 + j * 0.19, Z - 0.4], [0.4, 0.16, 0.12], nuance(COUL[k + (x > 0 ? 3 : 0)], 1.1 - 0.12 * j), "tissu", undefined, null, undefined, N); } }
  bx(L, [0, 0.5, Z - 0.1], [2.6, 1.0, 0.8], "#8A4A2A", "bois", undefined, null, undefined, "commode"); bx(L, [0, 1.03, Z - 0.1], [2.7, 0.07, 0.9], "#A85E36", "bois", undefined, null, undefined, N);
  for (let i = 0; i < 9; i++) bx(L, [-1.06 + i * 0.1, 1.06 + (0.3 + 0.05 * i) / 2, Z - 0.1], [0.085, 0.3 + 0.05 * i, 0.5], COUL[i % 7], "papier", undefined, null, undefined, N);
  // le chat, rangé au carré lui aussi
  { const M = tr(null, [0.72, 1.06, Z - 0.16], [0, PI, 0]); bx(L, [0, 0.28, 0], [0.56, 0.56, 0.56], "#F09A3E", "laine", undefined, M, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 0.18, 0.62, 0.16], [0.15, 0.15, 0.08], "#F09A3E", "laine", [0, 0, PI / 4], M, undefined, N); sp(L, [s * 0.13, 0.36, 0.28], [0.17, 0.19, 0.05], "#FFFFFF", "lisse", undefined, M); sp(L, [s * 0.13, 0.36, 0.305], [0.07, 0.1, 0.03], "#16181E", "lisse", undefined, M); bx(L, [s * 0.14, 0.02, 0.26], [0.18, 0.1, 0.12], "#FFE0B8", "laine", undefined, M, undefined, N); } bx(L, [0, 0.22, 0.29], [0.08, 0.05, 0.03], "#E8607A", "mat", undefined, M, undefined, N); for (let i = 0; i < 3; i++) bx(L, [0, 0.565, -0.16 + i * 0.13], [0.5, 0.01, 0.05], "#C8702A", "laine", undefined, M, undefined, N); }
  // corde à linge : les plantes repassées, pincées par le pot
  { const P = cable(L, [-3.6, 3.95, 3.5], [3.6, 3.95, 3.5], 0.16, 0.03, "#F4F4F6", 12); [2, 4, 6, 8, 10].forEach((i, k) => { const q = P[i]; plate(L, tr(null, [q[0], q[1] - 0.62, q[2]], [0, PI, 0.03 * (k - 2)]), 0.72, k * 7, ["#3A8AD0", "#E8B02E", "#E8304A", "#8A5AC0", "#3AA88A"][k]); for (const s of [-1, 1]) bx(L, [q[0] + s * 0.16, q[1] + 0.02, q[2] - 0.03], [0.05, 0.2, 0.06], "#F0C070", "bois", undefined, null, undefined, N); }); }
  // table à repasser et pile de crêpes végétales
  { const x = -1.62, z = 2.35; bx(L, [x, 1.16, z], [0.86, 0.09, 1.9], "#FF8AB0", "tissu", undefined, null, undefined, "planche"); for (const s of [-1, 1]) tube(L, [x - 0.3 * s, 0.02, z - 0.7], [x + 0.3 * s, 1.12, z + 0.6], 0.06, "#C8CEDA", "metal"); pile(L, [x + 0.02, 1.22, z + 0.05], 8); }
  for (let i = 0; i < 4; i++) bx(L, [1.5 + (i % 2) * 0.34, 0.09, 3.1 + Math.floor(i / 2) * 0.5], [0.26, 0.16, 0.42], i < 2 ? "#2E6AE0" : "#E84A7A", "cuir", undefined, null, undefined, N);
  return L;
}
export const CADRES8 = CADRES;
// ------------------------------------------------------------------ La maison la nuit
function dehors(): ListeO {
  const L = liste(); sol(L, 0, 0, 44, 44, "#C8D8F4", "neige"); maison(L, repere([0, 0, 0], 0), { l: 7.4, h: 6.4, p: 6, c: "#E89A8A", toit: "#5A6AA0", volets: "#3A8A9A", porte: "#E84A5A", lum: () => 1 });
  maison(L, repere([-10.4, 0, -3], 0.12), { l: 6.6, h: 6.0, p: 6, c: "#8AA8D8", toit: "#4A5A8A", volets: "#FFFFFF", porte: "#3A5A8A", lum: () => 0 }); maison(L, repere([10.4, 0, -3], -0.12), { l: 6.6, h: 6.2, p: 6, c: "#A8D0B0", toit: "#4A6A7A", volets: "#FFFFFF", porte: "#3A7A5A", lum: () => 0 });
  arbre(L, [-5.0, 0, 2.6], 4.6, 0, { c: "#4A7A8A", g: 2 }); arbre(L, [5.2, 0, 1.6], 5.2, 0, { c: "#4A7A8A", g: 5 });
  for (let i = 0; i < 12; i++) sp(L, [-3.6 + 0.65 * i, 6.62, 0.3], [0.8, 0.34, 0.7], "#FFFFFF", "neige"); lampadaire(L, [3.4, 0, 5.2], PI, 1, 5.4);
  for (let i = 0; i < 9; i++) bx(L, [-3.6 + i * 0.9, 0.45, 5.9], [0.14, 0.9, 0.1], "#FFFFFF", "bois", undefined, null, undefined, N); bx(L, [0, 0.62, 5.9], [7.6, 0.1, 0.06], "#FFFFFF", "bois", undefined, null, undefined, N);
  return L;
}
// ------------------------------------------------------------------ Le parking, rangé
function parking(): ListeO {
  const L = liste(); sol(L, 0, -6, 50, 46, "#6A7488", "beton");
  for (let i = 0; i < 13; i++) bx(L, [-10.5 + i * 1.75, 0.008, -6.2], [0.1, 0.014, 4.4], "#FFFFFF", "sans", undefined, null, undefined, N);
  // debout comme des livres, dans l'ordre de l'arc-en-ciel
  for (let i = 0; i < 9; i++) voiture(L, tr(null, [-7.0 + i * 1.75, 1.68, -7.0], [-PI / 2, 0, PI]), COUL[(i + 5) % 7]);
  // et pliées en piles, comme des pulls
  for (let i = 0; i < 7; i++) for (let k = 0; k < 4; k++) voiture(L, tr(null, [-9.6 + i * 3.2, k * 1.36, -13.4], [0, PI / 2, 0]), nuance(COUL[i], 1.12 - 0.12 * k), N);
  // la façade du magasin, à droite de l'allée ; caddies emboîtés
  bx(L, [0, 3.3, -21], [40, 6.6, 0.6], "#6AC4EC", "platre", undefined, null, undefined, N); bx(L, [0, 6.3, -20.6], [40, 0.9, 0.3], "#F01E36", "lisse", undefined, null, undefined, N); for (let i = 0; i < 8; i++) bx(L, [-15.7 + i * 4.5, 3.6, -20.66], [3.6, 4.2, 0.1], "#FFF0C8", "lum", undefined, null, 0.95, N);
  for (let i = 0; i < 7; i++) caddie(L, tr(null, [-4.6, 0, 0.6 - i * 0.62], [0, 0, 0]));
  for (let i = 0; i < 34; i++) { const s = i % 2 ? 1 : -1, g = i * 3.1; sp(L, [s * (5.9 + 1.4 * alea(g)), 0.1, 5 - i * 0.7], [1.3 + alea(g * 3), 0.6 + 0.5 * alea(g * 5), 1.4], "#FFFFFF", "neige"); }
  for (const [x, z, r] of [[-5.9, -3.6, PI / 2], [5.9, -3.2, -PI / 2]]) lampadaire(L, [x, 0, z], r, 0, 6.2);
  // panneau de parking (dessin seul, pas de marque)
  tube(L, [3.9, 0, -4.4], [3.9, 4.0, -4.4], 0.14, "#8A92A4", "metal"); bx(L, [3.9, 4.0, -4.36], [1.4, 1.4, 0.1], "#2E6AE0", "lisse", undefined, null, undefined, N); pq(L, [3.9, 4.0, -4.29], [1.3, 1.3], texPanneau({ lignes: ["P"], fond: "#2E6AE0", encre: "#FFFFFF", bord: "#FFFFFF", ratio: 1, neuf: true }), {});
  return L;
}
const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO {
  let L = cache.get(ou);
  if (!L) { const f: Record<Lieu, () => ListeO> = { retours, matin: retours, rayon: rayonS, rayonMatin: rayonS, chambre, dehors, parking, sortie: parking, noir: liste }; cache.set(ou, (L = f[ou as Lieu]())); }
  return L;
}

// ------------------------------------------------------------------ Objets mobiles SOLIDES
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), c = ctx(d, T), p = c.p, K = caddieDe(c);
  if (K && ou !== "noir") caddie(L, tr(null, K.K, [0, K.ry, 0]), K.roue);
  if (p === "s3p3" || p === "s4p1" || p === "s4p2" || p === "s5p2") { const [x, y, z] = V3P; bx(L, [x, y - 0.06, z], [1.0, 0.12, 0.8], "#FFD21E", "lisse", [0, 0.6, 0], null, undefined, "marchepied"); bx(L, [x, y / 2 - 0.06, z], [0.8, y - 0.1, 0.6], "#E8A81E", "lisse", [0, 0.6, 0], null, undefined, "marchepied"); }
  if (p === "s6p4") { const [x, y, z] = SOCLE; cy(L, [x, y - 0.05, z], [1.24, 0.1, 1.24], "#FFFFFF", "lisse", undefined, null, undefined, "socle"); cy(L, [x, y / 2 - 0.05, z], [1.12, y - 0.1, 1.12], "#FFD21E", "lisse", undefined, null, undefined, "socle"); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI + T * 0.8; sp(L, [x + 0.62 * Math.sin(a), y - 0.12, z + 0.62 * Math.cos(a)], [0.1, 0.1, 0.1], "#FFF2C0", "lum", undefined, null, 1.6); } }
  if (ou === "dehors") return L;
  if (ou === "chambre" || ou === "noir") return L;
  return L;
}

// ------------------------------------------------------------------ Lumières
export function lumiere(d: Donnees, T: number, ou: string): Eclairage {
  const p = H.seg(d, T), e = E(d), J = ECLAIRAGES.jour, I = ECLAIRAGES.interieur;
  const mag: Eclairage = { ...I, envI: 0.42, hemi: ["#FFFFFF", "#C8B0D8", 0.84], soleil: { dir: [0.55, 0.8, 0.62], c: "#FFEFD4", i: 2.15, ombre: 0.78 }, appoint: ["#FFF6EC", 0.24], lampes: [{ p: [-0.6, 4.6, 2.6], c: "#FFF2E0", i: 12, dd: 9 }, { p: [0, 4.8, -5.2], c: "#FFF6F0", i: 14, dd: 10 }] };
  if (ou === "noir") return { ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#010104", mil: "#010104", hor: "#020208", nuit: 0, nuages: 0, halo: 0, disque: 0 }, envI: 0.0, hemi: ["#05060C", "#020206", 0.05], soleil: { dir: [0, 1, 0.2], c: "#101830", i: 0, ombre: 0 }, appoint: ["#101830", 0] };
  if (ou === "chambre") { const v = 1 + 0.1 * Math.sin(T * 41) * (T > e.cri ? 1 : 0), k = p === "s8p2" ? k01(T, e.lampe, e.lampe + 0.09) : 1; return { ...ECLAIRAGES.interieurNuit, envI: 0.26, hemi: ["#D8C0F0", "#A86A7A", 0.72 * k], soleil: { dir: p === "s8p2" ? [-0.3, 0.85, -0.7] : [0.35, 0.85, 0.65], c: "#FFD8A8", i: 1.25 * k * v, ombre: 0.55 }, appoint: ["#FFE2C0", 0.3 * k], lampes: [{ p: [-1.95, 2.0, -2.7], c: "#FFC070", i: 9 * k * v, dd: 7 }, { p: [1.95, 2.0, -2.7], c: "#FFC070", i: 9 * k * v, dd: 7 }, { p: [0, 3.9, 2.5], c: "#FFE6C8", i: 11 * k, dd: 8 }] }; }
  if (ou === "dehors") return { ...ECLAIRAGES.nuit, ciel: { ...ECLAIRAGES.nuit.ciel, zen: "#0E1848", mil: "#2A3E86", hor: "#5A6EB8", nuages: 0.85, halo: 0.5, disque: 1 }, envI: 0.35, hemi: ["#8AA0E8", "#4A5A9A", 0.85], soleil: { dir: [-0.5, 0.8, 0.6], c: "#C0D0FF", i: 1.35, ombre: 0.6 }, lampes: [{ p: [0, 2.2, 3.4], c: "#FFC870", i: 26, dd: 12 }, { p: [3.4, 4.6, 5.0], c: "#FFD8A0", i: 14, dd: 9 }] };
  if (ou === "parking" || ou === "sortie") return { ...J, ciel: { ...J.ciel, zen: "#2E78D0", mil: "#7ABCEE", hor: "#FFE8C8", nuages: 0.95, halo: 0.4 }, envI: 0.5, hemi: ["#CFE6FF", "#B0A4C0", 0.8], soleil: { dir: [0.72, 0.46, 0.66], c: "#FFDDA4", i: 2.7, ombre: 0.8 }, appoint: ["#FFF6EA", 0.2] };
  if (ou === "rayon" || ou === "rayonMatin") { const m = ou === "rayonMatin"; return { ...mag, hemi: ["#FFFFFF", m ? "#D8C0C8" : "#C8B8E0", 0.84], soleil: { dir: p === "s7p3" ? [-0.4, 0.8, -0.6] : [-0.45, 0.72, 0.85], c: "#FFEFD4", i: 2.05, ombre: 0.74 }, lampes: [{ p: [0, 2.9, 0.42], c: "#FFF2DC", i: p === "s7p3" ? 2 : 3.2, dd: 4 }, { p: [-PAS, 2.9, 0.42], c: "#FFF2DC", i: 2.6, dd: 4 }, { p: [PAS, 2.9, 0.42], c: "#FFF2DC", i: 2.6, dd: 4 }, { p: [0.4, 4.6, 3.4], c: "#FFF6EC", i: 12, dd: 8 }] }; }
  // la vitrine s'allume autour du modèle parfait
  if (p === "s5p4" || p === "s6p1") return { ...mag, hemi: ["#FFF2FF", "#B8A0D8", 0.8], soleil: { dir: [-0.4, 0.9, 0.9], c: "#FFF6E0", i: 1.7, ombre: 0.5 }, lampes: [{ p: [TAPIS.x, 3.6, TAPIS.z0 - 1.6], c: "#FFE8A8", i: 30, dd: 10 }, { p: [TAPIS.x - 1.6, 4.2, 4.4], c: "#FFF6E4", i: 14, dd: 8 }] };
  if (p === "s4p1") return { ...mag, lampes: [...mag.lampes!, { p: [0, 2.15, 1.0], c: "#8AD0FF", i: 1.6, dd: 3 }] };
  if (ou === "matin") return { ...mag, hemi: ["#FFF6EC", "#C8A8D0", 0.8], soleil: { dir: [0.62, 0.62, 0.68], c: "#FFDFAE", i: 2.35, ombre: 0.8 } };
  return mag;
}

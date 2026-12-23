/** Lieu « epreuves » — décors de 1981 à 1998 : vestiaire, table de l'annonce, avion, salle de jeux de l'hôpital, stade d'Atlanta, remise de la médaille, messager de la paix. PUR. */
import { ASSISE, PLATEAU, affiche, chaise, fenetre, mur, plante, repere, sol, table, tapis } from "../../../atelier/decors";
import { liste, type ListeO } from "../../../atelier/dessin";
import { PI, alea, bx, cy, microTable, pq, pt, sp, tr, tube, type Fam, type Place, rangs, type V3 } from "./outils";
import { texAffiche, texDate, texDessin, texPanneau2, texPelouse } from "./toile";

const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, nom: string | false = false, lum?: number) => bx(L, p, s, c, k, r, null, lum, nom);

// ------------------------------------------------------------------ 1981 : le vestiaire
export const CLOU: V3 = [-1.42, 2.62, -1.5];
export const TABLEAU: V3 = [1.7, 2.75, -4.02];
function vestiaire(): ListeO {
  const L = liste();
  sol(L, 0, 0, 16, 12, "#8A8478", "carrelage"); mur(L, [-7.6, -4.2], [7.6, -4.2], 5.4, { c: "#B4A88E", soubassement: { h: 2.0, c: "#4E7A78", k: "carrelage" } }); mur(L, [-7.6, 6], [-7.6, -4.2], 5.4, { c: "#A89C84", soubassement: { h: 2.0, c: "#4E7A78", k: "carrelage" } }); mur(L, [7.6, -4.2], [7.6, 6], 5.4, { c: "#A89C84", soubassement: { h: 2.0, c: "#4E7A78", k: "carrelage" } });
  B(L, [0, 5.5, 0.8], [16, 0.2, 10.4], "#6E6656", "sans");
  // pilier de brique et le clou
  B(L, [CLOU[0] - 0.62, 2.7, CLOU[2]], [1.2, 5.4, 1.2], "#9A5A42", "brique", undefined, "pilier"); B(L, [CLOU[0] - 0.62, 0.3, CLOU[2]], [1.34, 0.6, 1.34], "#6A4032", "brique"); B(L, [CLOU[0] - 0.01, CLOU[1], CLOU[2]], [0.06, 0.5, 0.9], "#7A5232", "bois"); cy(L, [CLOU[0] + 0.07, CLOU[1], CLOU[2]], [0.05, 0.2, 0.05], "#C8CCD2", "metal", [0, 0, PI / 2 + 0.3]);
  // casiers, un entrouvert, serviette, chaussures, banc, seau, peignoir
  for (let i = 0; i < 4; i++) { const x = -6.6 + i * 1.1; if (i > 2) continue; B(L, [x, 1.75, -3.6], [1.06, 3.5, 1.0], i % 2 ? "#3E6A72" : "#46747C", "tole", undefined, "casier"); for (let k = 0; k < 4; k++) B(L, [x, 2.9 - k * 0.11, -3.08], [0.5, 0.035, 0.04], "#2A4A50", "mat"); B(L, [x + 0.36, 1.8, -3.06], [0.07, 0.24, 0.07], "#C8CCD2", "metal"); }
  for (let i = 0; i < 3; i++) { const x = 4.6 + i * 1.1; B(L, [x, 1.75, -3.6], [1.06, 3.5, 1.0], i % 2 ? "#46747C" : "#3E6A72", "tole", undefined, "casier"); for (let k = 0; k < 4; k++) B(L, [x, 2.9 - k * 0.11, -3.08], [0.5, 0.035, 0.04], "#2A4A50", "mat"); B(L, [x - 0.36, 1.8, -3.06], [0.07, 0.24, 0.07], "#C8CCD2", "metal"); }
  B(L, [2.2, ASSISE(1.02) - 0.05, -2.2], [4.4, 0.1, 0.8], "#9A6E44", "bois", undefined, "banc"); for (const x of [0.4, 4.0]) B(L, [x, 0.19, -2.2], [0.12, 0.38, 0.7], "#4A5058", "tole"); B(L, [1.3, 0.52, -2.2], [0.9, 0.12, 0.6], "#F2EEE4", "tissu", [0, 0.2, 0]); for (const s of [0, 0.42]) { B(L, [0.7 + s, 0.14, -1.55], [0.3, 0.28, 0.6], "#EDE8DC", "cuir", [0, 0.15, 0]); }
  B(L, [TABLEAU[0], TABLEAU[1], TABLEAU[2]], [3.5, 2.46, 0.1], "#7A5434", "bois"); B(L, [TABLEAU[0], TABLEAU[1] - 1.26, TABLEAU[2] + 0.12], [3.4, 0.08, 0.24], "#7A5434", "bois"); B(L, [TABLEAU[0] + 0.7, TABLEAU[1] - 1.19, TABLEAU[2] + 0.14], [0.2, 0.06, 0.07], "#F6F2E8", "mat");
  affiche(L, [-3.2, 3.2, -4.02], 0, [1.2, 1.7], texAffiche(1), 0.03); cy(L, [5.4, 0.28, -1.6], [0.6, 0.54, 0.6], "#8A9096", "tole", undefined, null, undefined, "seau"); tube(L, [-7.4, 4.9, -3.9], [7.4, 4.9, -3.9], 0.14, "#8E867A"); tube(L, [3.9, 4.9, -3.9], [3.9, 2.0, -3.9], 0.1, "#8E867A");
  // fenêtre haute, soir doré
  fenetre(L, [-7.4, 3.9, 0.6], PI / 2, 2.6, 1.7, { dehors: "#F2B870", lum: 1.05, c: "#6A6256" });
  return L;
}

// ------------------------------------------------------------------ 1984 : la table de l'annonce
export const NAPPE = { y: PLATEAU(1.02), z: 0.55 };
function tableAnnonce(): ListeO {
  const L = liste();
  sol(L, 0, 0, 18, 15, "#8A5E3E", "parquet"); mur(L, [-8, -4.6], [8, -4.6], 6, { c: "#8E9CA6", soubassement: { h: 1.6, c: "#6E4A30", k: "bois" }, cadre: "#E8E2D4", ouv: [{ d: 1.6, l: 3.4, h: 3.2, y: 1.7 }, { d: 11, l: 3.4, h: 3.2, y: 1.7 }] }); mur(L, [-8, 6.5], [-8, -4.6], 6, { c: "#86949E", soubassement: { h: 1.6, c: "#6E4A30", k: "bois" } }); mur(L, [8, -4.6], [8, 6.5], 6, { c: "#86949E", soubassement: { h: 1.6, c: "#6E4A30", k: "bois" } });
  B(L, [0, 6.1, 1], [16.4, 0.2, 11.4], "#A8A298", "sans"); B(L, [0, 3.4, -7.4], [20, 8, 0.1], "#D8DCD4", "lum", undefined, false, 0.88);
  for (const x of [-4.7, 4.7]) { for (let i = 0; i < 3; i++) sp(L, [x - 1.4 + i * 1.4, 2.0 + 0.5 * alea(i + x), -6.6], [2.0, 1.8, 1.4], i % 2 ? "#7A9A72" : "#8AA880", "herbe"); for (const q of [-0.57, 0.57]) B(L, [x + q, 3.3, -4.6], [0.08, 3.2, 0.1], "#E8E2D4", "bois"); B(L, [x, 3.9, -4.6], [3.4, 0.08, 0.1], "#E8E2D4", "bois"); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(L, [x + s * (2.15 - i * 0.2), 3.0, -4.25 + 0.06 * (i % 2)], [0.22, 4.4, 0.12], i % 2 ? "#6A3E3A" : "#7A4A44", "tissu"); B(L, [x, 5.3, -4.25], [5.0, 0.16, 0.16], "#C8A04A", "lisse"); }
  table(L, repere([0, 0, NAPPE.z], 0), [5.0, NAPPE.y, 1.7], "#7A5030"); B(L, [0, NAPPE.y + 0.004, NAPPE.z], [5.06, 0.02, 1.76], "#3E5A78", "tissu"); B(L, [0, NAPPE.y / 2 + 0.04, NAPPE.z + 0.89], [5.06, NAPPE.y - 0.02, 0.03], "#3E5A78", "tissu");
  chaise(L, repere([0, 0, -0.98], 0), ASSISE(1.02), "#5A3420", "bois", "#7A3A34");
  for (const [x, a] of [[-0.95, 0.3], [0.95, -0.3], [-1.35, 0.4]] as const) microTable(L, [x, NAPPE.y + 0.01, NAPPE.z + 0.42], a + PI, 0.4); cy(L, [1.75, NAPPE.y + 0.22, NAPPE.z - 0.1], [0.3, 0.42, 0.3], "#CFE4EA", "verre"); cy(L, [1.75, NAPPE.y + 0.13, NAPPE.z - 0.1], [0.27, 0.22, 0.27], "#A8D0E0", "lisse"); cy(L, [-1.95, NAPPE.y + 0.4, NAPPE.z - 0.2], [0.42, 0.78, 0.42], "#CFE4EA", "verre"); cy(L, [-1.95, NAPPE.y + 0.26, NAPPE.z - 0.2], [0.38, 0.5, 0.38], "#A8D0E0", "lisse");
  B(L, [0, 3.7, -4.4], [2.6, 1.9, 0.08], "#C8A04A", "lisse"); B(L, [0, 3.7, -4.35], [2.36, 1.66, 0.05], "#7AA0B8", "platre"); B(L, [0, 3.35, -4.32], [2.36, 0.94, 0.03], "#6E8E62", "platre"); sp(L, [0.6, 3.98, -4.32], [0.42, 0.42, 0.04], "#F2D28A", "mat"); for (const x of [-7, 7]) plante(L, [x, 0, -3.6], 2.8, 0, "#8A5A3E", x);
  tapis(L, [0, 0, 2.2], [9, 5], "#6A3A3A", "#C8A87A");
  return L;
}

// ------------------------------------------------------------------ Le voyage : un avion blanc sans marque, vu du ciel
export const HUBLOT: V3 = [0, 0, 0];
function avion(): ListeO {
  const L = liste(), bl = "#F0F2F4", n = 9, pas = 2.5;
  // fuselage : bandeau de hublots (pièces autour des ouvertures), dos rond, ventre, filet de couleur
  for (let i = 0; i <= n; i++) B(L, [(i - n / 2) * pas, 0, 0.0], [pas - 1.0, 1.5, 0.3], bl, "lisse"); B(L, [0, 1.16, 0], [n * pas + 4, 0.86, 0.3], bl, "lisse"); B(L, [0, -1.12, 0], [n * pas + 4, 0.78, 0.3], bl, "lisse");
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const a = ((i + 0.5) / 7) * (PI / 2), y = s * (1.5 + 1.75 * Math.sin(a)), z = -1.72 + 1.75 * Math.cos(a); B(L, [0, y, z], [n * pas + 4, 0.46, 0.12], s > 0 ? bl : "#D2D9E0", "lisse", [-s * a, 0, 0]); } B(L, [0, -0.98, 0.165], [n * pas + 4, 0.2, 0.03], "#D8683A", "lisse"); B(L, [0, -1.22, 0.165], [n * pas + 4, 0.1, 0.03], "#2E5A8A", "lisse");
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * pas, M = tr(null, [x, 0, 0.16]);
    for (const s of [-1, 1]) { bx(L, [s * 0.52, 0, 0], [0.13, 1.42, 0.14], "#C2CAD2", "lisse", undefined, M, undefined, false); bx(L, [0, s * 0.71, 0], [1.16, 0.13, 0.14], "#C2CAD2", "lisse", undefined, M, undefined, false); for (const t of [-1, 1]) bx(L, [s * 0.44, t * 0.63, 0], [0.24, 0.12, 0.12], "#C2CAD2", "lisse", [0, 0, -s * t * 0.8], M, undefined, false); }
    if (i !== (n - 1) / 2) { B(L, [x, 0, -0.5], [1.0, 1.4, 0.04], "#D8B684", "lum", undefined, false, 0.62); if (i % 3) { B(L, [x + 0.05, -0.34, -0.34], [0.56, 0.7, 0.2], ["#4A6A8A", "#8A4A4A", "#5A7A5A"][i % 3], "tissu"); B(L, [x + 0.05, 0.16, -0.32], [0.38, 0.4, 0.3], ["#D8A070", "#7A5038", "#F0C8A4"][i % 3], "peau"); B(L, [x + 0.05, 0.4, -0.34], [0.42, 0.14, 0.36], "#2A1E18", "mat"); } }
  }
  // cabine derrière lui : paroi chaude, dossiers, liseuse
  B(L, [0, 0.1, -3.0], [2.6, 3.0, 0.1], "#D8BC94", "platre"); B(L, [-1.16, 0, -1.5], [0.1, 3, 3], "#C8AC84", "platre"); B(L, [1.16, 0, -1.5], [0.1, 3, 3], "#C8AC84", "platre"); B(L, [0, 1.42, -1.5], [2.4, 0.1, 3], "#E0CCA8", "platre"); B(L, [-0.42, -0.1, -2.1], [1.5, 1.6, 0.3], "#3E5A7A", "tissu", [0.1, 0.35, 0]); B(L, [0.3, 1.3, -1.6], [0.7, 0.05, 0.3], "#FFE2B0", "lum", undefined, false, 1.4);
  // aile et réacteur
  const A = tr(null, [5.2, -1.75, 0.2], [0, -0.42, 0.05]); bx(L, [0, 0, 4.2], [3.4, 0.28, 9], "#DCE2E8", "lisse", undefined, A, undefined, false); bx(L, [1.4, 0.03, 4.2], [0.5, 0.24, 9], "#B8C2CC", "lisse", undefined, A, undefined, false); cy(L, [-0.5, -0.7, 3.0], [1.25, 2.9, 1.25], "#E8ECF0", "lisse", [0, 0, PI / 2], A, undefined, false); cy(L, [-1.98, -0.7, 3.0], [1.1, 0.1, 1.1], "#3A4450", "metal", [0, 0, PI / 2], A, undefined, false); bx(L, [0.4, 0.5, 8.7], [1.6, 1.2, 0.14], "#D8683A", "lisse", [0, 0, 0.2], A, undefined, false);
  return L;
}

// ------------------------------------------------------------------ La salle de jeux de l'hôpital
export const TABOURET: V3 = [-0.75, 0, -0.35];
function hopital(): ListeO {
  const L = liste();
  sol(L, 0, 0, 16, 13, "#D8C49A", "parquet"); mur(L, [-7, -4.6], [7, -4.6], 5.2, { c: "#F0DDB4", soubassement: { h: 1.5, c: "#8CC4B8", k: "platre" }, cadre: "#FFFFFF", ouv: [{ d: 1.3, l: 3.6, h: 2.6, y: 1.5 }] }); mur(L, [-7, 6], [-7, -4.6], 5.2, { c: "#E8D2A6", soubassement: { h: 1.5, c: "#8CC4B8", k: "platre" } }); mur(L, [7, -4.6], [7, 6], 5.2, { c: "#E8D2A6", soubassement: { h: 1.5, c: "#8CC4B8", k: "platre" } }); B(L, [0, 5.3, 0.6], [14.4, 0.2, 10.8], "#E4DCC8", "sans");
  // jardin derrière la fenêtre
  B(L, [-3.9, 3, -8.4], [12, 8, 0.1], "#A8D4EE", "lum", undefined, false, 0.95); for (let i = 0; i < 4; i++) sp(L, [-6.4 + i * 1.7, 1.5 + 0.6 * alea(i * 3), -7], [2.2, 2.2, 1.6], i % 2 ? "#7AB064" : "#8CC074", "herbe"); for (const x of [-4.1, -3.7]) B(L, [x + 0.0, 2.8, -4.6], [0.06, 2.6, 0.1], "#FFFFFF", "bois"); B(L, [-3.9, 3.3, -4.6], [3.6, 0.07, 0.1], "#FFFFFF", "bois"); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(L, [-3.9 + s * (2.25 - i * 0.24), 2.8, -4.26 + 0.05 * (i % 2)], [0.26, 3.4, 0.1], i % 2 ? "#F2A65A" : "#F6BA78", "tissu");
  // mur peint : collines, soleil, dessins d'enfants, toise girafe
  for (let i = 0; i < 6; i++) sp(L, [0.6 + i * 1.15, 1.55, -4.42], [2.1, 1.3 + 0.5 * alea(i * 7), 0.1], i % 2 ? "#A8D08A" : "#92C47C", "mat"); sp(L, [5.3, 3.7, -4.44], [1.3, 1.3, 0.1], "#F6C64A", "mat"); for (let i = 0; i < 10; i++) { const a = (i * PI) / 5; B(L, [5.3 + Math.sin(a) * 0.95, 3.7 + Math.cos(a) * 0.95, -4.42], [0.12, 0.36, 0.05], "#F6C64A", "mat", [0, 0, -a]); }
  for (let i = 0; i < 3; i++) affiche(L, [0.5 + i * 1.32, 3.35 + 0.14 * (i % 2), -4.4], 0, [1.15, 0.9], texDessin(i), 0.05 * (i - 1)); for (let i = 0; i < 3; i++) affiche(L, [-6.8, 3.0, -2.4 + i * 1.5], PI / 2, [1.15, 0.9], texDessin(i + 1), 0.04);
  tapis(L, [0, 0, 0.4], [7.4, 5.0], "#E8705A", "#F6D27A"); cy(L, [TABOURET[0], 0.24, TABOURET[2]], [0.95, 0.48, 0.95], "#4A9AC8", "lisse", undefined, null, undefined, "tabouret"); cy(L, [TABOURET[0], 0.46, TABOURET[2]], [1.0, 0.08, 1.0], "#F6C64A", "tissu");
  // jouets : cubes, ballon, étagère basse, cerceau, pied à perfusion, lit
  for (const [x, y, z, c, a] of [[3.4, 0.25, -2.6, "#E8604A", 0.2], [3.95, 0.25, -2.5, "#4A9AC8", -0.1], [3.68, 0.75, -2.55, "#F6C64A", 0.4], [4.5, 0.25, -2.7, "#6AB47A", 0.1], [-5.2, 0.25, 1.4, "#8A6AC0", 0.5]] as const) B(L, [x, y, z], [0.5, 0.5, 0.5], c, "lisse", [0, a, 0], "cube"); sp(L, [5.2, 0.4, 0.4], [0.8, 0.8, 0.8], "#F6C64A", "lisse"); sp(L, [5.2, 0.4, 0.4], [0.815, 0.24, 0.815], "#E8604A", "lisse");
  B(L, [-5.2, 0.7, -4.0], [3.0, 1.3, 0.8], "#F4EFE2", "bois", undefined, "étagère"); for (let i = 0; i < 8; i++) B(L, [-6.4 + i * 0.32, 0.72, -3.6], [0.22, 0.7 + 0.2 * alea(i), 0.1], ["#E8604A", "#4A9AC8", "#F6C64A", "#6AB47A", "#8A6AC0"][i % 5], "papier"); sp(L, [-4.6, 1.62, -4.0], [0.5, 0.56, 0.44], "#B07A4A", "laine"); sp(L, [-4.6, 2.02, -3.98], [0.4, 0.4, 0.38], "#B07A4A", "laine"); for (const s of [-1, 1]) sp(L, [-4.6 + s * 0.16, 2.2, -3.98], [0.16, 0.16, 0.1], "#8A5A34", "laine");
  tube(L, [2.35, 0, -2.2], [2.35, 2.9, -2.2], 0.05, "#C8D0D6", "lisse"); for (const s of [-1, 1]) tube(L, [2.35, 2.86, -2.2], [2.35 + s * 0.24, 2.8, -2.2], 0.04, "#C8D0D6", "lisse"); B(L, [2.12, 2.5, -2.2], [0.28, 0.42, 0.1], "#D8EEF4", "lisse"); for (let i = 0; i < 4; i++) { const a = (i * PI) / 2; tube(L, [2.35, 0.1, -2.2], [2.35 + 0.34 * Math.sin(a), 0.05, -2.2 + 0.34 * Math.cos(a)], 0.05, "#8A949C", "lisse"); }
  for (let i = 0; i < 9; i++) { const x = -6.4 + i * 1.6; B(L, [x, 4.72 - 0.16 * Math.sin((i / 8) * PI) - 0.1, -4.3], [0.42, 0.42, 0.03], ["#E8604A", "#4A9AC8", "#F6C64A", "#6AB47A"][i % 4], "tissu", [0, 0, PI / 4]); }
  return L;
}

// ------------------------------------------------------------------ Atlanta, 19 juillet 1996 : le stade, la nuit
export const STADE = { c: [0, -17, 58] as V3, r: [46, 53, 60.5], y: [-14.2, -4.2, 6.6], h: [9.4, 9.8, 8.8], prof: [6.6, 6.6, 6.4], n: 44 };
export const VASQUE: V3 = [-7.6, 17.2, -9.5];
export const MECHE: V3 = [-1.05, 3.86, 0.2];
export const RAMPE = { z0: 3.6, z1: 26, y1: -9 };
/** Hauteur du sol sur la plateforme et la rampe. */
export const stadeY = (_x: number, z: number): number => (z <= RAMPE.z0 ? 0 : ((z - RAMPE.z0) / (RAMPE.z1 - RAMPE.z0)) * RAMPE.y1 + 0.17 * Math.min(1, (z - RAMPE.z0) / 0.5));
/** Pan de tribune i de l'étage e : repère et largeur. */
export function pan(e: number, i: number): { M: import("three").Matrix4; l: number; a: number } {
  const a = ((i + 0.5) / STADE.n) * 2 * PI, r = STADE.r[e] + STADE.prof[e] / 2, x = STADE.c[0] + Math.sin(a) * r, z = STADE.c[2] + Math.cos(a) * r;
  return { M: tr(null, [x, STADE.y[e] + STADE.h[e] / 2, z], [0, a + PI, 0]), l: 2 * Math.tan(PI / STADE.n) * (r + STADE.prof[e] / 2), a };
}
/** Pans laissés libres derrière la plateforme (la rampe et la tour y passent). */
export const libre = (e: number, i: number): boolean => { const a = Math.abs((((i + 0.5) / STADE.n) * 360 + 180) % 360 - 180); return a > (e === 0 ? 171 : e === 1 ? 163 : 158); };
export const PLACES_STADE: Place[] = [...rangs({ c: [-7.4, -0.9, 1.4], ry: PI / 2 - 0.5, rangs: 5, par: 9, h: 0.5, g: 40, nuit: 0.25 }), ...rangs({ c: [8.6, -0.9, 1.0], ry: -PI / 2 + 0.5, rangs: 5, par: 9, h: 0.5, g: 900, nuit: 0.25 }), ...rangs({ c: [6.2, 0, -6.6], ry: -0.5, rangs: 4, par: 8, h: 0.5, g: 1700, nuit: 0.3 })];
function stade(): ListeO {
  const L = liste(), g = "#3E466A";
  pq(L, [STADE.c[0], STADE.c[1] + 0.1, STADE.c[2]], [94, 94], texPelouse(), { r: [-PI / 2, 0, 0], rug: 0.95 }); B(L, [0, -17.3, 58], [150, 0.4, 150], "#232A48", "sans");
  for (let e = 0; e < 3; e++) for (let i = 0; i < STADE.n; i++) { if (libre(e, i)) continue; const { M, l } = pan(e, i); bx(L, [0, -STADE.h[e] / 2 - 0.6, STADE.prof[e] / 2 + 0.2], [l + 0.2, 1.7, 0.5], i % 2 ? "#6A74A8" : "#5E689A", "sans", undefined, M, undefined, false); bx(L, [0, -STADE.h[e] / 2 + 0.3, STADE.prof[e] / 2 + 0.2], [l + 0.2, 0.14, 0.6], "#C8D0F0", "sans", undefined, M, undefined, false); bx(L, [0, 0, -STADE.prof[e] / 2 - 0.5], [l + 0.4, STADE.h[e] + 2, 0.4], g, "sans", undefined, M, undefined, false); }
  // mâts de lumière
  for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * 2 * PI, x = Math.sin(a) * 71, z = STADE.c[2] + Math.cos(a) * 71; if (Math.cos(a) < -0.9) continue; tube(L, [x, 12, z], [x, 27, z], 0.8, "#5A648A", "sans"); const M = tr(null, [x, 28.4, z], [0.25, a + PI, 0], undefined, "YXZ"); bx(L, [0, 0, 0], [8.4, 4.0, 0.5], "#4A5478", "sans", undefined, M, undefined, false); for (let u = 0; u < 6; u++) for (let v = 0; v < 3; v++) sp(L, pt(M, [-3.4 + u * 1.36, -1.25 + v * 1.25, 0.4]), [0.8, 0.8, 0.8], "#EEF2FF", "lum", undefined, null, 1.55); }
  // écran géant : la date
  B(L, [0, 26, 124], [54, 22, 1.2], "#2A3254", "sans"); pq(L, [0, 26, 123.3], [51, 20.4], texDate(), { r: [0, PI, 0], brut: 1.25 }); for (const x of [-12, 12]) tube(L, [x, 8, 124], [x, 16, 124], 1, "#3E466A", "sans");
  // plateforme : estrade ronde, garde-corps, rampe
  cy(L, [0, -0.3, -1.2], [11.4, 0.6, 11.4], "#D8D4CC", "mat", undefined, null, undefined, "sol"); cy(L, [0, -0.06, -1.2], [11.6, 0.1, 11.6], "#C89A4A", "lisse"); cy(L, [0, 0.004, -1.2], [8.2, 0.012, 8.2], "#B8C0D4", "mat"); cy(L, [0, 0.012, -1.2], [7.7, 0.012, 7.7], "#E0DCD4", "mat"); cy(L, [0, -5, -1.2], [9.6, 9.2, 9.6], "#6A74A0", "mat");
  B(L, [0, -4.5, 14.8], [5.2, 0.3, Math.hypot(22.4, 9)], "#D0CCC4", "mat", [Math.atan2(9, 22.4), 0, 0], "rampe"); for (const s of [-1, 1]) { B(L, [s * 2.6, -4.05, 14.8], [0.2, 0.7, Math.hypot(22.4, 9)], "#C89A4A", "lisse", [Math.atan2(9, 22.4), 0, 0]); for (let i = 0; i < 9; i++) { const z = 4.4 + i * 2.5; sp(L, [s * 2.6, stadeY(0, z) + 0.72, z], [0.26, 0.26, 0.26], "#FFE6B0", "lum", undefined, null, 1.5); } }
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI; if (Math.cos(a) > 0.82) continue; const x = Math.sin(a) * 5.5, z = -1.2 + Math.cos(a) * 5.5; cy(L, [x, 0.55, z], [0.09, 1.1, 0.09], "#C8CEDC", "lisse"); const b = ((i + 1) / 26) * 2 * PI; if (Math.cos(b) <= 0.82) tube(L, [x, 1.1, z], [Math.sin(b) * 5.5, 1.1, -1.2 + Math.cos(b) * 5.5], 0.09, "#C89A4A", "lisse"); }
  pq(L, [0, -1.62, 4.62], [8.6, 1.5], texPanneau2("atlanta", [["ATLANTA", 1, "#F6E6B8"]], 0.174, "#22305C", "#C89A4A"), { lum: 0.7 });
  for (const s of [-1, 1]) { const M = tr(null, [s * (s > 0 ? 8.6 : 7.4), 0, s > 0 ? 1.0 : 1.4], [0, s > 0 ? -PI / 2 + 0.5 : PI / 2 - 0.5, 0]); for (let i = 0; i < 5; i++) bx(L, [0, -1.4 + i * 0.25, -i * 1.05], [10, 1.0 + i * 0.5, 1.05], "#4E5888", "sans", undefined, M, undefined, false); bx(L, [0, -0.5, 0.62], [10, 1.5, 0.12], "#6A74A8", "lisse", undefined, M, undefined, false); }
  // le pupitre de la mèche : potelet et câble (dessiné dans `effets`)
  cy(L, [MECHE[0] - 0.75, 1.9, MECHE[2] - 0.75], [0.14, 3.8, 0.14], "#C8CEDC", "lisse", undefined, null, undefined, "potelet"); tube(L, [MECHE[0] - 0.75, 3.76, MECHE[2] - 0.75], [MECHE[0], MECHE[1], MECHE[2]], 0.07, "#C8CEDC", "lisse"); cy(L, MECHE, [0.24, 0.2, 0.24], "#D8B45A", "lisse");
  // la tour et la vasque
  const [vx, vy, vz] = VASQUE; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) for (let i = 0; i < 7; i++) { const y0 = -6 + i * 3.1, k0 = 1.9 - i * 0.16, k1 = 1.9 - (i + 1) * 0.16; tube(L, [vx + a * k0, y0, vz + b * k0], [vx + a * k1, y0 + 3.1, vz + b * k1], 0.26, "#D0D6E6", "mat"); tube(L, [vx + a * k0, y0, vz + b * k0], [vx + (b === a ? -a : a) * k1, y0 + 3.1, vz + (b === a ? b : -b) * k1], 0.13, "#A8B0CC", "mat"); }
  for (let i = 0; i < 22; i++) { const a = (i / 22) * 2 * PI, M = tr(null, [vx, vy, vz], [0, a, 0]); bx(L, [0, -0.5, 1.75], [0.62, 2.0, 0.2], i % 2 ? "#D8A848" : "#E8C060", "lisse", [0.62, 0, 0], M, undefined, false); bx(L, [0, 0.42, 2.5], [0.76, 0.22, 0.34], "#F2D480", "lisse", undefined, M, undefined, false); }
  cy(L, [vx, vy - 1.35, vz], [2.4, 0.5, 2.4], "#C89A3A", "lisse"); cy(L, [vx, vy - 0.3, vz], [3.6, 0.2, 3.6], "#7A5A2A", "mat");
  return L;
}

// ------------------------------------------------------------------ La médaille rendue
export const ECRIN: V3 = [-14, 1.22, 0];
export const PLACES_REMISE: Place[] = [...rangs({ c: [0, 0.4, -7.2], ry: 0, rangs: 9, par: 25, h: 0.55, g: 60, nuit: 0.35 }), ...rangs({ c: [-8.2, 0.4, -1], ry: 1.1, rangs: 6, par: 10, h: 0.55, g: 2600, nuit: 0.35, vide: (x) => x < -11 }), ...rangs({ c: [9.4, 0.4, -1], ry: -1.1, rangs: 7, par: 12, h: 0.55, g: 4100, nuit: 0.35 })];
function remise(): ListeO {
  const L = liste();
  sol(L, 0, 0, 42, 24, "#C08A50", "parquet"); for (const [x, z, l, p] of [[0, 2.6, 15, 0.1], [0, -4.4, 15, 0.1], [-7.4, -0.9, 0.1, 7], [7.4, -0.9, 0.1, 7]]) B(L, [x, 0.006, z], [l, 0.012, p], "#F2EEE4", "mat"); cy(L, [0, 0.006, -0.6], [5.2, 0.012, 5.2], "#2E5A8A", "mat"); cy(L, [0, 0.01, -0.6], [4.9, 0.012, 4.9], "#D09A60", "mat");
  B(L, [0, 0.14, -0.9], [5.0, 0.28, 2.6], "#2E4A7A", "tissu", undefined, "estrade"); B(L, [0, 0.285, -0.9], [4.8, 0.02, 2.4], "#3A5A90", "tissu");
  for (let i = 0; i < 9; i++) B(L, [0, 0.2 + i * 0.275, -7.2 - i * 1.05], [27, 0.4 + i * 0.55, 1.05], i % 2 ? "#4A3A44" : "#423440", "sans"); B(L, [0, 6.5, -17.6], [40, 14, 0.4], "#5E3E4A", "sans"); for (let i = 0; i < 9; i++) B(L, [-13 + i * 3.25, 9.0, -17.3], [2.0, 3.6, 0.1], ["#C8963A", "#A83A44", "#3A6A9A"][i % 3], "tissu");
  for (const x of [-6, 0, 6]) { B(L, [x, 10.6, -5], [4.2, 0.3, 0.5], "#2A222A", "sans"); for (let i = 0; i < 4; i++) sp(L, [x - 1.5 + i, 10.36, -4.9], [0.6, 0.4, 0.6], "#FFF0D0", "lum", undefined, null, 1.6); }
  // l'écrin vide : table drapée, velours, rideau
  B(L, [ECRIN[0], 0.55, 0], [4.0, 1.1, 2.4], "#3A2230", "tissu", undefined, "table"); B(L, [ECRIN[0], 1.12, 0], [4.2, 0.08, 2.6], "#4A2C3C", "tissu"); for (let i = 0; i < 16; i++) B(L, [ECRIN[0] - 6 + i * 0.8, 3.4, -4.2 + 0.12 * (i % 2)], [0.84, 7, 0.3], i % 2 ? "#5E2A36" : "#70323E", "tissu"); B(L, [ECRIN[0] - 5.6, 3.4, 0], [0.3, 7, 9], "#5E2A36", "tissu");
  const E = tr(null, [ECRIN[0], 1.2, 0.35]); bx(L, [0, 0.14, 0], [1.9, 0.28, 1.4], "#6A2028", "cuir", undefined, E, undefined, false); bx(L, [0, 0.285, 0], [1.72, 0.03, 1.22], "#1E2A4A", "tissu", undefined, E, undefined, false); cy(L, [0, 0.305, 0.14], [0.8, 0.02, 0.8], "#0E1630", "tissu", undefined, E, undefined, false); for (const s of [-1, 1]) bx(L, [s * 0.2, 0.303, -0.36], [0.14, 0.02, 0.5], "#0E1630", "tissu", [0, -s * 0.45, 0], E, undefined, false);
  bx(L, [0, 0.14, 0.66], [1.9, 0.26, 1.4], "#6A2028", "cuir", undefined, tr(E, [0, 0.3, -0.72], [-1.2, 0, 0]), undefined, false); bx(L, [0, 0.0, 0.66], [1.7, 0.03, 1.2], "#E8DCC4", "tissu", undefined, tr(E, [0, 0.3, -0.72], [-1.2, 0, 0]), undefined, false);
  bx(L, [0, 0.12, 0.73], [0.9, 0.18, 0.03], "#D8B45A", "lisse", undefined, E, undefined, false); pq(L, [0, 0.12, 0.75], [0.86, 0.15], texPanneau2("rome", [["ROME 1960", 1, "#3A2418"]], 0.174, "#E8C872", "#B88A34"), { M: E });
  return L;
}

// ------------------------------------------------------------------ 1998 : messager de la paix
export const GLOBE: V3 = [0, 4.6, -4.6];
export const PLACES_PAIX: Place[] = [...rangs({ c: [-7.4, 0, -0.6], ry: 1.15, rangs: 4, par: 7, h: 0.45, g: 77, nuit: 0.2 }), ...rangs({ c: [7.4, 0, -0.6], ry: -1.15, rangs: 4, par: 7, h: 0.45, g: 1377, nuit: 0.2 })];
function paix(): ListeO {
  const L = liste();
  sol(L, 0, 0, 34, 24, "#8A9AAC", "carrelage"); B(L, [0, 0.12, -1.0], [6.4, 0.24, 4.2], "#C8D4DE", "mat", undefined, "estrade"); B(L, [0, 0.245, -1.0], [6.0, 0.02, 3.8], "#5A8AB8", "tissu");
  for (let i = 0; i < 19; i++) { const a = -1.25 + (i / 18) * 2.5, r = 15; B(L, [Math.sin(a) * r, 5.4, 3 - Math.cos(a) * r], [1.95, 10.8, 0.4], i % 2 ? "#A8C0D4" : "#96B0C8", "sans", [0, -a, 0]); if (i % 2) B(L, [Math.sin(a) * (r - 0.3), 5.4, 3 - Math.cos(a) * (r - 0.3)], [0.24, 10.2, 0.1], "#DCEBF8", "lum", [0, -a, 0], false, 0.95); }
  B(L, [0, 11, -2], [34, 0.2, 24], "#8094A8", "sans"); for (let i = 0; i < 14; i++) { const a = -1.1 + (i / 13) * 2.2, x = Math.sin(a) * 11.6, z = 3 - Math.cos(a) * 11.6; tube(L, [x, 0, z], [x, 4.0, z], 0.07, "#E8ECF0", "lisse"); B(L, [x + 0.42 * Math.cos(a), 3.35, z + 0.42 * Math.sin(a)], [0.8, 1.2, 0.05], ["#E8A05A", "#6AB48A", "#E8D07A", "#D8788A", "#7AA8D8", "#B08AC8", "#F2EEE4"][i % 7], "tissu", [0, -a + 0.2, 0]); }
  for (const s of [-1, 1]) { const M = tr(null, [s * 7.4, 0, -0.6], [0, -s * 1.15, 0]); for (let i = 0; i < 4; i++) bx(L, [0, i * 0.225 - 0.02, -i * 1.05], [7.6, 0.04 + i * 0.45, 1.05], "#6E8298", "sans", undefined, M, undefined, false); }
  for (const s of [-1, 1]) { cy(L, [s * 3.9, 0.5, -2.2], [0.9, 1.0, 0.9], "#E8ECF0", "lisse", undefined, null, undefined, "bac"); for (let i = 0; i < 9; i++) sp(L, [s * 3.9 + 0.34 * Math.sin(i * 2.4), 1.2 + 0.3 * alea(i), -2.2 + 0.34 * Math.cos(i * 2.4)], [0.42, 0.4, 0.42], i % 3 ? "#5E9A5E" : "#FFFFFF", i % 3 ? "herbe" : "mat"); }
  return L;
}
export const DECOR_B = { vestiaire, table: tableAnnonce, avion, hopital, stade, remise, paix };

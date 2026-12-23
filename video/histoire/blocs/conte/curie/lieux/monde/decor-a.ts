/** Lieu « monde » — décors 1 : la salle de l'Académie, le salon d'hôtel de Bruxelles (Solvay), le bureau de Marie, celui d'Einstein. PUR. */
import { ASSISE, chaise, etagere, fenetre, mur, porte, radiateur, repere, sol, table, tapis } from "../../../atelier/decors";
import { texNom, texLettre } from "../../toile";
import { PI, alea, bx, cy, encrier, etiquette, liste, livres, nuance, pq, sp, tr, tube, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texNotes, texPlaque, texTableau } from "./toile";

export const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, nom: string | false = false, lum?: number, M: M4 | null = null) => bx(L, p, s, c, k, r, M, lum, nom);
export const C = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number, nom: string | false = false) => cy(L, p, s, c, k, r, M, lum, nom);
const OR = "#C8A050", BOISF = "#5A3822", BOIS = "#7A4C2C";
/** Colonne à base et chapiteau. */
export function colonne(L: ListeO, p: V3, h: number, d = 0.8, c = "#E4D8BC"): void {
  B(L, [p[0], p[1] + 0.2, p[2]], [d * 1.5, 0.4, d * 1.5], nuance(c, 0.9), "platre", undefined, "colonne"); C(L, [p[0], p[1] + h / 2, p[2]], [d, h - 0.6, d], c, "platre", undefined, null, undefined, "colonne");
  for (let i = 0; i < 8; i++) { const a = (i * PI) / 4 + 0.2; B(L, [p[0] + Math.cos(a) * d * 0.49, p[1] + h / 2, p[2] + Math.sin(a) * d * 0.49], [0.06, h - 1, 0.06], nuance(c, 0.86), "platre"); }
  B(L, [p[0], p[1] + h - 0.35, p[2]], [d * 1.35, 0.3, d * 1.35], OR, "metal"); B(L, [p[0], p[1] + h - 0.1, p[2]], [d * 1.6, 0.24, d * 1.6], nuance(c, 1.04), "platre");
}
/** Panneau mural mouluré. */
export function panneau(L: ListeO, p: V3, ry: number, l: number, h: number, c: string, or = OR): void {
  const M = tr(null, p, [0, ry, 0]); bx(L, [0, 0, 0.01], [l, h, 0.05], c, "platre", undefined, M, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * (l / 2), 0, 0.05], [0.07, h + 0.07, 0.07], or, "metal", undefined, M, undefined, false); bx(L, [0, s * (h / 2), 0.05], [l + 0.07, 0.07, 0.07], or, "metal", undefined, M, undefined, false); }
}
/** Tableau encadré : paysage peint en quelques blocs (aucun portrait). */
export function peinture(L: ListeO, p: V3, ry: number, l: number, h: number, g = 0): void {
  const M = tr(null, p, [0, ry, 0]), F = (x: number, y: number, z: number, a: number, b: number, c: string, r = 0) => bx(L, [x, y, z], [a, b, 0.03], c, "papier", [0, 0, r], M, undefined, false);
  bx(L, [0, 0, 0.03], [l + 0.34, h + 0.34, 0.12], "#B0843A", "metal", undefined, M, undefined, false); F(0, 0, 0.09, l, h, ["#8FA8B8", "#C8A878", "#7A90A0"][g % 3]); F(0, -h * 0.3, 0.1, l, h * 0.4, ["#6E7E54", "#8A6A44", "#4E6A72"][g % 3]); F(-l * 0.18, -h * 0.06, 0.105, l * 0.5, h * 0.2, ["#55683E", "#6A5236", "#3A5662"][g % 3], 0.1); F(l * 0.24, h * 0.2, 0.105, l * 0.14, l * 0.14, "#F0DCA8");
}
/** Lustre à globes ; renvoie son centre. */
export function lustre(L: ListeO, p: V3, plafond: number, n = 8, r = 1.1, on = 1): V3 {
  tube(L, [p[0], plafond, p[2]], [p[0], p[1] + 0.3, p[2]], 0.06, OR, "metal"); sp(L, [p[0], p[1] + 0.2, p[2]], [0.4, 0.5, 0.4], OR, "metal"); sp(L, [p[0], p[1] - 0.2, p[2]], [0.22, 0.26, 0.22], OR, "metal");
  for (let i = 0; i < n; i++) { const a = (i * 2 * PI) / n, x = p[0] + Math.cos(a) * r, z = p[2] + Math.sin(a) * r; tube(L, [p[0], p[1] + 0.05, p[2]], [x, p[1] - 0.08, z], 0.05, OR, "metal"); C(L, [x, p[1] - 0.02, z], [0.2, 0.08, 0.2], OR, "metal"); sp(L, [x, p[1] + 0.16, z], [0.24, 0.3, 0.24], "#FFE4B0", "lum", undefined, null, 0.6 + 0.6 * on); }
  return p;
}
/** Papiers posés à plat autour d'un point. */
export function papiers(L: ListeO, p: V3, n: number, e: number, g = 0, tex = true): void {
  for (let i = 0; i < n; i++) { const x = p[0] + (alea(g + i * 3) - 0.5) * e, z = p[2] + (alea(g + i * 7) - 0.5) * e * 0.5, r = 0.9 * (alea(g + i * 5) - 0.5), y = p[1] + 0.006 + i * 0.006; B(L, [x, y, z], [0.5, 0.008, 0.66], "#F4ECD6", "papier", [0, r, 0]); if (tex) pq(L, [x, y + 0.006, z], [0.46, 0.62], texNotes(i % 3), { r: [-PI / 2, 0, r], rug: 0.95 }); }
}

// ------------------------------------------------------------------ L'Académie : la grande porte (−z), l'immense table (+z), les savants tournés vers la porte
export const ACA = { porte: -8, l: 1.72, h: 5.2, table: { z: 1.55, p: 1.9, l: 15.4, y: 1.18 }, rang: 3.2, urne: [-0.55, 1.18, 1.3] as V3, tubes: [0.92, 1.18, 1.18] as V3, ecart: 0.62 };
export const SAV_X = Array.from({ length: 9 }, (_, i) => -6.48 + i * 1.62);
function academie(): ListeO {
  const L = liste(), mu = "#6E7F78", S = { h: 1.9, c: BOISF, k: "bois" as Fam };
  sol(L, 0, 0, 22, 18, "#7A5232", "parquet"); sol(L, 0, -11, 8, 6, "#C8B898", "carrelage"); B(L, [0, 0.012, -3.4], [3.0, 0.02, 9.2], "#7A2430", "laine"); for (const s of [-1, 1]) B(L, [s * 1.36, 0.02, -3.4], [0.1, 0.02, 9.2], OR, "laine");
  mur(L, [-10.5, -8], [10.5, -8], 8.4, { c: mu, soubassement: S, cadre: OR, ouv: [{ d: 10.5 - ACA.l, l: ACA.l * 2, h: ACA.h }] });
  mur(L, [-10.5, 8.4], [-10.5, -8], 8.4, { c: nuance(mu, 0.95), soubassement: S }); mur(L, [10.5, -8], [10.5, 8.4], 8.4, { c: nuance(mu, 0.95), soubassement: S }); mur(L, [10.5, 8.4], [-10.5, 8.4], 8.4, { c: mu, soubassement: S });
  B(L, [0, 8.5, 0], [22, 0.2, 18], "#A89878", "sans"); for (const z of [-5.4, 0, 5.4]) B(L, [0, 8.2, z], [21, 0.4, 0.5], "#C8B48A", "sans");
  // au-dessus de la porte : fronton doré, plaque ; le couloir clair derrière
  B(L, [0, 5.62, -7.78], [4.4, 0.34, 0.42], OR, "metal"); pq(L, [0, 6.32, -7.8], [4.6, 0.9], texPlaque([["ACADÉMIE DES SCIENCES", 1]], 0.1957), { rug: 0.6 }); B(L, [0, 6.32, -7.86], [4.8, 1.08, 0.1], BOISF, "bois"); B(L, [0, 6.94, -7.78], [4.4, 0.16, 0.4], OR, "metal");
  mur(L, [-4, -13.6], [4, -13.6], 6.4, { c: "#E8D8B0", soubassement: { h: 1.2, c: "#B89868", k: "platre" } }); mur(L, [-4, -8.2], [-4, -13.6], 6.4, { c: "#E0CFA6" }); mur(L, [4, -13.6], [4, -8.2], 6.4, { c: "#E0CFA6" }); B(L, [0, 6.4, -11], [8, 0.2, 6], "#D8C8A0", "sans");
  fenetre(L, [0, 3.0, -13.4], 0, 2.6, 3.6, { c: "#F0E6CC", dehors: "#F6E4B8", lum: 0.95 }); for (const s of [-1, 1]) colonne(L, [s * 2.9, 0, -12.6], 6, 0.6);
  // murs : colonnes, peintures, bibliothèques, appliques
  for (const x of [-9.4, -5.6, 5.6, 9.4]) colonne(L, [x, 0, -7.35], 8.0, 0.7); for (const x of [-7.5, 7.5]) { peinture(L, [x, 4.6, -7.82], 0, 2.2, 2.6, x > 0 ? 1 : 0); }
  for (const x of [-3.4, 3.4]) { B(L, [x, 3.5, -7.74], [0.16, 0.6, 0.2], OR, "metal"); sp(L, [x, 3.95, -7.6], [0.34, 0.42, 0.34], "#FFE2B0", "lum", undefined, null, 1.05); }
  for (const x of [-7.7, -2.6, 2.6, 7.7]) { etagere(L, repere([x, 0, 7.75], PI), [4.2, 4.6, 0.8], 11 + Math.round(x), BOISF, 6, 0.96); panneau(L, [x, 6.4, 8.22], PI, 3.8, 2.2, nuance(mu, 1.12)); }
  for (const x of [-5.15, 0, 5.15]) { colonne(L, [x, 0, 7.55], 8.0, 0.66); } B(L, [0, 7.3, 7.0], [1.5, 1.5, 0.2], BOISF, "bois"); C(L, [0, 7.3, 6.86], [1.24, 0.1, 1.24], "#F2EAD4", "mat", [PI / 2, 0, 0]); for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; B(L, [Math.sin(a) * 0.5, 7.3 + Math.cos(a) * 0.5, 6.79], [0.05, 0.12, 0.02], "#2A2620", "mat", [0, 0, -a]); } B(L, [0.12, 7.42, 6.78], [0.06, 0.38, 0.02], "#1E1A18", "mat", [0, 0, -0.8]); B(L, [-0.08, 7.5, 6.77], [0.045, 0.52, 0.02], "#1E1A18", "mat", [0, 0, 0.2]);
  for (const s of [-1, 1]) for (const z of [-4.2, 0, 4.2]) { panneau(L, [s * 10.3, 5.0, z], -s * PI / 2, 2.8, 4.4, nuance(mu, 1.08)); B(L, [s * 10.1, 4.6, z], [0.2, 0.6, 0.16], OR, "metal"); sp(L, [s * 9.95, 5.05, z], [0.32, 0.4, 0.32], "#FFE2B0", "lum", undefined, null, 1.05); }
  // la table immense, son tapis vert, encriers, dossiers, chaises
  const t = ACA.table; B(L, [0, t.y - 0.06, t.z], [t.l, 0.12, t.p], BOIS, "bois", undefined, "table"); B(L, [0, t.y / 2 - 0.05, t.z - t.p / 2 + 0.1], [t.l - 0.3, t.y - 0.14, 0.1], nuance(BOIS, 0.86), "bois", undefined, "table"); for (let i = 0; i < 9; i++) { B(L, [SAV_X[i], 0.6, t.z - t.p / 2 + 0.03], [1.2, 0.76, 0.05], nuance(BOIS, 1.06), "bois"); B(L, [SAV_X[i], 0.6, t.z - t.p / 2], [0.9, 0.5, 0.04], nuance(BOIS, 0.92), "bois"); }
  B(L, [0, t.y + 0.006, t.z], [t.l - 0.3, 0.012, t.p - 0.26], "#2E5444", "laine"); for (const s of [-1, 1]) B(L, [0, t.y + 0.01, t.z + s * (t.p / 2 - 0.16)], [t.l - 0.3, 0.012, 0.05], OR, "laine"); B(L, [0, 0.05, t.z - t.p / 2 + 0.06], [t.l - 0.2, 0.1, 0.2], BOISF, "bois");
  for (const [i, x] of SAV_X.entries()) { chaise(L, repere([x, 0, ACA.rang + 0.05], PI), ASSISE(), "#6A3A2A", "bois", "#7A2430"); if (Math.abs(x - ACA.tubes[0]) > 1.2) encrier(L, [x + 0.42, t.y + 0.012, 1.25], 1.1); papiers(L, [x - 0.1, t.y + 0.012, 1.75], 2 + (i % 2), 0.6, i * 11); if (i % 3 === 0) livres(L, [x - 0.62, t.y + 0.012, 1.2], 2 + (i % 2), i * 5); }
  // l'urne de bronze et le présentoir : deux tubes de verre (dessinés avec les boules dans `mobile`)
  const u = ACA.urne, U = (y: number): V3 => [u[0], u[1] + y, u[2]]; C(L, U(0.06), [0.5, 0.12, 0.5], "#6A4A2A", "metal"); C(L, U(0.2), [0.2, 0.2, 0.2], "#8A6234", "metal"); sp(L, U(0.58), [0.74, 0.74, 0.74], "#9A7038", "metal"); C(L, U(0.92), [0.5, 0.16, 0.5], "#B0843A", "metal"); C(L, U(1.02), [0.62, 0.06, 0.62], "#C8A050", "metal"); for (const s of [-1, 1]) { tube(L, [u[0] + s * 0.36, u[1] + 0.7, u[2]], [u[0] + s * 0.56, u[1] + 0.86, u[2]], 0.06, "#B0843A", "metal"); tube(L, [u[0] + s * 0.56, u[1] + 0.86, u[2]], [u[0] + s * 0.3, u[1] + 0.98, u[2]], 0.06, "#B0843A", "metal"); }
  lustre(L, [-4.6, 6.4, -2.2], 8.4, 8, 1.1); lustre(L, [4.6, 6.4, -2.2], 8.4, 8, 1.1);
  B(L, [0, 0.12, 5.1], [15.6, 0.24, 1.7], BOISF, "bois", undefined, "estrade");
  return L;
}
/** Un battant de la grande porte : `s` = −1 gauche, +1 droite ; `a` = angle d'ouverture vers l'intérieur. */
export function battant(L: ListeO, s: 1 | -1, a: number): void {
  const M = tr(null, [s * ACA.l, 0, ACA.porte + 0.06], [0, s > 0 ? PI + a : -a, 0]), l = ACA.l - 0.02, h = ACA.h - 0.04, c = "#7A4A2A";
  bx(L, [l / 2, h / 2, 0], [l, h, 0.16], c, "bois", undefined, M, undefined, "porte");
  for (const z of [-0.1, 0.1]) { for (const [y, e] of [[0.95, 1.3], [2.55, 1.5], [4.2, 1.4]]) { bx(L, [l / 2, y, z], [l - 0.4, e, 0.05], nuance(c, 1.16), "bois", undefined, M, undefined, false); bx(L, [l / 2, y, z * 1.25], [l - 0.7, e - 0.3, 0.04], nuance(c, 0.92), "bois", undefined, M, undefined, false); } sp(L, [l - 0.16, 1.9, z * 1.7], [0.15, 0.15, 0.15], "#E0B45A", "metal", undefined, M); bx(L, [l - 0.16, 1.9, z * 1.1], [0.16, 0.5, 0.04], OR, "metal", undefined, M, undefined, false); }
}

// ------------------------------------------------------------------ Bruxelles : le salon d'hôtel du congrès
export const SOLV = { table: { z: 0.55, p: 1.5, l: 13.2, y: 1.18 }, assis: -0.98, m1: 0.35, z1: -2.55, m2: 0.8, z2: -4.05, X0: Array.from({ length: 8 }, (_, i) => -5.775 + i * 1.65), X1: Array.from({ length: 9 }, (_, i) => -6.48 + i * 1.62), X2: Array.from({ length: 7 }, (_, i) => -4.86 + i * 1.62), marie: 6, einstein: 5, chevalet: [-7.6, 0, 3.4] as V3, papier: [3.5, 1.2, 0.12] as V3 };
function solvay(): ListeO {
  const L = liste(), mu = "#A88A62", pan = "#6A4630";
  sol(L, 0, 0, 24, 20, "#8A5E3A", "parquet"); tapis(L, [0, 0, 2.6], [17, 9], "#7A2A34", "#8E3A40"); for (let i = 0; i < 9; i++) B(L, [-6.4 + i * 1.6, 0.05, 3.4], [0.7, 0.012, 0.7], "#C89A5A", "laine", [0, PI / 4, 0]);
  mur(L, [-11, -6.4], [11, -6.4], 7.6, { c: mu, soubassement: { h: 2.0, c: pan, k: "bois" }, cadre: "#F0E6CC", ouv: [{ d: 2.7, l: 2.8, h: 4.4, y: 1.5 }, { d: 9.6, l: 2.8, h: 4.4, y: 1.5 }, { d: 16.5, l: 2.8, h: 4.4, y: 1.5 }] });
  mur(L, [-11, 9], [-11, -6.4], 7.6, { c: nuance(mu, 0.95), soubassement: { h: 2.0, c: pan, k: "bois" } }); mur(L, [11, -6.4], [11, 9], 7.6, { c: nuance(mu, 0.95), soubassement: { h: 2.0, c: pan, k: "bois" } }); mur(L, [11, 9], [-11, 9], 7.6, { c: mu, soubassement: { h: 2.0, c: pan, k: "bois" } });
  B(L, [0, 7.7, 0], [24, 0.2, 20], "#D8CAA8", "sans"); for (const z of [-4, 1.5, 7]) B(L, [0, 7.4, z], [22, 0.36, 0.44], "#E4D8BA", "sans");
  // fenêtres sur la ville, rideaux lie-de-vin
  for (const x of [-6.9, 0, 6.9]) { B(L, [x, 3.7, -7.4], [4, 5.6, 0.02], "#C8D4DC", "lum", undefined, false, 0.8); for (let i = 0; i < 3; i++) B(L, [x - 1.1 + i * 1.1, 2.4 + 0.5 * alea(x + i), -7.2], [0.9, 2.0, 0.1], ["#8E9AA6", "#A8A8A0", "#98A0AC"][i], "lum", undefined, false, 0.55); for (const k of [-1, 0, 1]) B(L, [x + k * 0.93, 3.7, -6.4], [0.09, 4.4, 0.12], "#F0E6CC", "bois"); for (const y of [2.6, 4.2]) B(L, [x, y, -6.4], [2.8, 0.09, 0.12], "#F0E6CC", "bois"); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(L, [x + s * (1.35 + i * 0.17), 3.5, -6.05 + 0.05 * (i % 2)], [0.18, 5.4, 0.2], i % 2 ? "#7E2834" : "#8E3040", "tissu"); B(L, [x, 6.25, -6.0], [4.0, 0.5, 0.3], "#8E3040", "tissu"); B(L, [x, 6.0, -5.86], [4.0, 0.07, 0.1], OR, "metal"); }
  for (const x of [-3.45, 3.45]) { panneau(L, [x, 4.4, -6.2], 0, 1.9, 3.8, "#B89A70"); B(L, [x, 3.6, -6.0], [0.18, 0.6, 0.2], OR, "metal"); for (const s of [-1, 1]) { tube(L, [x, 3.6, -5.95], [x + s * 0.36, 3.8, -5.8], 0.05, OR, "metal"); sp(L, [x + s * 0.36, 4.0, -5.8], [0.26, 0.34, 0.26], "#FFE2B0", "lum", undefined, null, 1.1); } }
  for (const s of [-1, 1]) for (const z of [-3.5, 1, 5.5]) panneau(L, [s * 10.8, 4.6, z], -s * PI / 2, 3.2, 4.0, "#B89A70"); peinture(L, [-10.75, 4.6, 1], PI / 2, 2.4, 1.9, 0); peinture(L, [10.75, 4.6, 1], -PI / 2, 2.4, 1.9, 2);
  // gradins du photographe
  B(L, [0, SOLV.m1 / 2, -2.55], [14.2, SOLV.m1, 1.5], "#5A3A26", "bois", undefined, "gradin"); B(L, [0, SOLV.m2 / 2, -4.1], [14.2, SOLV.m2, 1.6], "#5A3A26", "bois", undefined, "gradin"); for (const [y, z] of [[SOLV.m1, -1.8], [SOLV.m2, -3.3]]) B(L, [0, y - 0.03, z], [14.2, 0.07, 0.06], OR, "metal");
  // la table : nappe, dossiers, verres, carafes
  const t = SOLV.table; B(L, [0, t.y - 0.06, t.z], [t.l, 0.12, t.p], BOIS, "bois", undefined, "table"); B(L, [0, t.y + 0.004, t.z], [t.l + 0.06, 0.02, t.p + 0.06], "#3E5A52", "laine"); B(L, [0, t.y - 0.34, t.z + t.p / 2 + 0.02], [t.l + 0.06, 0.7, 0.04], "#3E5A52", "laine"); B(L, [0, t.y - 0.67, t.z + t.p / 2 + 0.03], [t.l + 0.06, 0.06, 0.05], OR, "laine"); for (const x of [-6.2, 6.2]) B(L, [x, 0.52, t.z], [0.3, 1.04, 1.1], BOISF, "bois", undefined, "table");
  for (const [i, x] of SOLV.X0.entries()) { chaise(L, repere([x, 0, SOLV.assis - 0.05], 0), ASSISE(), "#6A3A2A", "bois", "#8E3040"); if (i !== SOLV.marie) papiers(L, [x, t.y + 0.016, 0.45], 2, 0.5, i * 13); C(L, [x + 0.62, t.y + 0.17, 0.9], [0.2, 0.32, 0.2], "#CFE4EA", "verre"); if (i % 3 === 1) { C(L, [x + 0.75, t.y + 0.24, 0.42], [0.3, 0.46, 0.3], "#CFE4EA", "verre"); C(L, [x + 0.75, t.y + 0.55, 0.42], [0.12, 0.2, 0.12], "#CFE4EA", "verre"); } if (i % 3 === 0) { C(L, [x - 0.6, t.y + 0.04, 0.95], [0.34, 0.06, 0.34], "#B08A3E", "metal"); } }
  // chevalet et plaque du congrès, tableau noir, plantes, lustres
  const M = tr(null, SOLV.chevalet, [0, 0.42, 0]); for (const s of [-1, 1]) tube(L, [SOLV.chevalet[0] + s * 0.9, 0, SOLV.chevalet[2] + 0.25], [SOLV.chevalet[0] + s * 0.25, 3.7, SOLV.chevalet[2] - 0.12], 0.1, BOISF, "bois"); bx(L, [0, 2.35, 0.1], [2.9, 1.9, 0.1], BOISF, "bois", undefined, M, undefined, "chevalet"); pq(L, [0, 2.35, 0.17], [2.7, 1.7], texPlaque([["CONGRÈS SOLVAY", 1.5], ["BRUXELLES", 1.2], ["1911", 1.2]], 0.6296, "#F2E6C6", "#4A2A1E"), { M, rug: 0.9 }); bx(L, [0, 1.33, 0.2], [3.0, 0.1, 0.26], BOISF, "bois", undefined, M, undefined, false);
  const N = tr(null, [8.6, 0, -3.6], [0, -0.55, 0]); bx(L, [0, 2.7, 0], [3.7, 2.0, 0.12], BOISF, "bois", undefined, N, undefined, "tableau"); pq(L, [0, 2.7, 0.07], [3.5, 1.75], texTableau(0), { M: N, rug: 0.95 }); for (const s of [-1, 1]) { bx(L, [s * 1.6, 1.4, 0], [0.12, 2.8, 0.12], BOISF, "bois", undefined, N, undefined, false); bx(L, [s * 1.6, 0.06, 0], [0.14, 0.12, 1.0], BOISF, "bois", undefined, N, undefined, false); } bx(L, [0, 1.66, 0.12], [3.4, 0.06, 0.2], BOISF, "bois", undefined, N, undefined, false);
  for (const [x, z, g] of [[-9.6, -4.6, 1], [9.9, 2.2, 5]] as const) { C(L, [x, 0.4, z], [0.9, 0.8, 0.9], "#B0843A", "metal", undefined, null, undefined, "pot"); for (let i = 0; i < 12; i++) { const a = i * 2.4 + g, h = 1.2 + 1.5 * alea(i + g); for (let k = 0; k < 4; k++) { const u = (k + 0.5) / 4; B(L, [x + Math.cos(a) * u * u * 1.0, 0.8 + h * u * (1.25 - 0.5 * u), z + Math.sin(a) * u * u * 1.0], [0.1, h * 0.32, 0.2], i % 2 ? "#4E7044" : "#5E8450", "herbe", [Math.sin(a) * u * 1.3, -a, -Math.cos(a) * u * 1.3]); } } }
  lustre(L, [-4.4, 5.9, 1.4], 7.6, 9, 1.2); lustre(L, [4.4, 5.9, 1.4], 7.6, 9, 1.2); radiateur(L, repere([-3.45, 0, -6.1], 0), 1.6, 1.1);
  return L;
}

// ------------------------------------------------------------------ Le bureau de Marie, à Paris
export const BUR = { y: 1.2, p: 1.9, l: 4.0, z: -1.32, lettre: [0, 1.95, -0.32] as V3 };
function bureau(): ListeO {
  const L = liste(), mu = "#7E8E9A";
  sol(L, 0, 0, 14, 12, "#7A5638", "parquet"); tapis(L, [0, 0, 0.4], [7.2, 5.2], "#5A3A4A", "#6E4A58");
  mur(L, [-7, -4.4], [7, -4.4], 6, { c: mu, soubassement: { h: 1.4, c: "#5E4634", k: "bois" } }); mur(L, [-7, 6], [-7, -4.4], 6, { c: nuance(mu, 0.95), soubassement: { h: 1.4, c: "#5E4634", k: "bois" }, cadre: "#EDE4D0", ouv: [{ d: 5.6, l: 2.4, h: 3.4, y: 1.4 }] }); mur(L, [7, -4.4], [7, 6], 6, { c: nuance(mu, 0.95), soubassement: { h: 1.4, c: "#5E4634", k: "bois" } }); B(L, [0, 6.1, 0], [14, 0.2, 12], "#B8B2A2", "sans");
  B(L, [-7.9, 3.1, -0.8], [0.02, 4.6, 4], "#C4CED6", "lum", undefined, false, 0.9); for (const z of [-0.8]) { B(L, [-7, 3.1, z], [0.12, 3.4, 0.09], "#EDE4D0", "bois"); B(L, [-7, 3.5, z], [0.12, 0.09, 2.4], "#EDE4D0", "bois"); } for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(L, [-6.7, 3.2, -0.8 + s * (1.3 + i * 0.18)], [0.18, 4.4, 0.2], i % 2 ? "#4E5E72" : "#5A6C82", "tissu");
  table(L, repere([0, 0, 0], 0), [BUR.l, BUR.y, BUR.p], "#7A4C2C"); B(L, [0, 0.68, 0.72], [3.6, 0.9, 0.08], "#6E4428", "bois"); B(L, [0, BUR.y + 0.008, 0], [2.4, 0.016, 1.4], "#3A2A2A", "cuir"); chaise(L, repere([0, 0, BUR.z - 0.06], 0), ASSISE(), "#5E3A24", "bois", "#4E5E72");
  etagere(L, repere([-3.4, 0, -3.95], 0), [3.0, 4.4, 0.8], 3, "#5A3A26", 6, 0.95); etagere(L, repere([3.4, 0, -3.95], 0), [3.0, 4.4, 0.8], 27, "#5A3A26", 6, 0.92); pq(L, [0, 3.7, -4.22], [2.5, 1.25], texTableau(1), { rug: 0.95 }); B(L, [0, 3.7, -4.26], [2.7, 1.44, 0.08], "#5A3A26", "bois");
  livres(L, [1.62, BUR.y, -0.5], 5, 4); livres(L, [-1.66, BUR.y, -0.55], 3, 9); encrier(L, [1.1, BUR.y + 0.01, -0.6], 1.2);
  // portemanteau, poêle, fauteuil vide près de la fenêtre
  C(L, [5.6, 1.9, -2.8], [0.12, 3.8, 0.12], "#4A2E1C", "bois", undefined, null, undefined, "portemanteau"); C(L, [5.6, 0.06, -2.8], [0.9, 0.12, 0.9], "#4A2E1C", "bois"); for (let i = 0; i < 4; i++) { const a = i * PI / 2 + 0.4; tube(L, [5.6, 3.5, -2.8], [5.6 + Math.cos(a) * 0.36, 3.75, -2.8 + Math.sin(a) * 0.36], 0.07, "#4A2E1C", "bois"); } B(L, [5.6, 2.55, -2.5], [0.9, 1.9, 0.3], "#2E2E38", "tissu", [0.05, 0, 0]); C(L, [5.6, 3.95, -2.8], [0.66, 0.2, 0.66], "#26262E", "laine"); C(L, [5.6, 3.86, -2.8], [0.95, 0.05, 0.95], "#26262E", "laine");
  chaise(L, repere([-4.9, 0, 0.6], 1.2), ASSISE(), "#6A4228", "bois", "#6E4A58");
  return L;
}

// ------------------------------------------------------------------ Le bureau d'Einstein : papiers partout, tableau noir
export const EIN = { y: 1.2, p: 1.7, l: 3.9, z: -1.24 };
function einstein(): ListeO {
  const L = liste(), mu = "#B09A74";
  sol(L, 0, 0, 13, 11, "#8A6240", "parquet"); mur(L, [-6.5, -3.8], [6.5, -3.8], 5.6, { c: mu, soubassement: { h: 1.2, c: "#6E5238", k: "bois" } }); mur(L, [-6.5, 5.5], [-6.5, -3.8], 5.6, { c: nuance(mu, 0.95), soubassement: { h: 1.2, c: "#6E5238", k: "bois" } }); mur(L, [6.5, -3.8], [6.5, 5.5], 5.6, { c: nuance(mu, 0.95), soubassement: { h: 1.2, c: "#6E5238", k: "bois" }, cadre: "#EDE4D0", ouv: [{ d: 1.6, l: 2.4, h: 3.2, y: 1.4 }] }); B(L, [0, 5.7, 0], [13, 0.2, 11], "#C8BC9E", "sans");
  B(L, [-0.6, 3.35, -3.62], [5.0, 2.5, 0.1], "#5A3A26", "bois"); pq(L, [-0.6, 3.35, -3.56], [4.8, 2.4], texTableau(2), { rug: 0.95 }); B(L, [-0.6, 2.06, -3.5], [4.8, 0.08, 0.26], "#5A3A26", "bois"); for (let i = 0; i < 4; i++) C(L, [-2.2 + i * 0.7, 2.14, -3.48], [0.07, 0.3, 0.07], ["#F4F0E4", "#F0D080", "#F4F0E4", "#A0C8E8"][i], "mat", [0, 0, PI / 2]);
  B(L, [7.3, 3.0, -1.0], [0.02, 4.4, 4], "#D4DCE0", "lum", undefined, false, 0.9); B(L, [6.5, 3.0, -1.0], [0.12, 3.2, 0.09], "#EDE4D0", "bois"); B(L, [6.5, 3.3, -1.0], [0.12, 0.09, 2.4], "#EDE4D0", "bois");
  table(L, repere([0, 0, 0], 0), [EIN.l, EIN.y, EIN.p], "#8A5C34"); chaise(L, repere([0, 0, EIN.z - 0.06], 0), ASSISE(), "#6A4228"); papiers(L, [-1.25, EIN.y, 0.1], 5, 0.9, 3); papiers(L, [1.35, EIN.y, -0.2], 4, 0.6, 33); livres(L, [1.55, EIN.y, 0.46], 3, 7); livres(L, [-1.6, EIN.y + 0.03, -0.45], 4, 2); encrier(L, [0.86, EIN.y, 0.2], 1.3);
  C(L, [-0.95, EIN.y + 0.13, 0.55], [0.26, 0.24, 0.26], "#E8E4DA", "lisse"); C(L, [-0.95, EIN.y + 0.252, 0.55], [0.21, 0.012, 0.21], "#5A3420", "lisse"); C(L, [-0.95, EIN.y + 0.015, 0.55], [0.46, 0.03, 0.46], "#E8E4DA", "lisse");
  // l'enveloppe : un nom
  const E = tr(null, [0.42, EIN.y + 0.02, 0.56], [-PI / 2, 0, 0.1]); etiquette(L, E, 1.12, texNom("Marie Curie", 1)); for (let i = 0; i < 9; i++) B(L, [-3.6 + i * 0.8 + 0.4 * alea(i), 0.02, 1.4 + 1.4 * alea(i * 3)], [0.5, 0.01, 0.66], "#EFE7D0", "papier", [0, alea(i * 5) * 3, 0]);
  etagere(L, repere([-4.9, 0, -3.35], 0), [2.4, 4.2, 0.8], 5, "#6A4228", 5, 0.9); etagere(L, repere([4.4, 0, -3.35], 0), [2.2, 3.4, 0.8], 15, "#6A4228", 4, 0.8);
  return L;
}
export const LETTRE = () => texLettre(["1911", "Marie Curie"]);
export const DECOR_A = { academie, solvay, bureau, einstein };
void porte;

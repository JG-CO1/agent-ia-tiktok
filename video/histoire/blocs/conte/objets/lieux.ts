/** « Les objets ont la rage » (humour-objets) — les lieux fixes : la cuisine la nuit, la rue, le couloir, le salon, la salle de bains, la chambre. Les objets VIVANTS sont dans `jeu.ts`. */
import { PI, alea, tr, type V3 } from "../fleurs/poses";
import { arbre, bx, cadre, commode, cy, etagere, fenetre, liste, lit, maison, mur, nuance, pileLivres, porte, pq, radiateur, repere, sol, sp, suspension, tapis, tasse, touffes, tube, type ListeO } from "./outils";
import { CHAISE, H_NUIT, LIT, MACHINE, NUIT, PORTE_Z, TABOURET, type Lieu } from "./histoire";
import { texArdoise, texCadre, texHeure, texNote, texNuit, texPapier, texPetit } from "./toile";

const damier = (L: ListeO, x0: number, z0: number, nx: number, nz: number, a: number, c: string): void => { for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) if ((i + j) % 2) bx(L, [x0 + (i + 0.5) * a, 0.006, z0 + (j + 0.5) * a], [a, 0.012, a], c, "carrelage", undefined, null, undefined, false); };
/** Papier peint à motifs posé sur un mur droit (face +z). */
const papier = (L: ListeO, x: number, y: number, z: number, l: number, h: number, fond: string, motif: string, pois = false, ry = 0): void => { const n = Math.max(1, Math.round(l / 2.6)); const M = tr(null, [x, y, z], [0, ry, 0]); for (let i = 0; i < n; i++) for (let j = 0; j < Math.max(1, Math.round(h / 2.6)); j++) { const w = l / n, k = h / Math.max(1, Math.round(h / 2.6)); pq(L, [-l / 2 + (i + 0.5) * w, -h / 2 + (j + 0.5) * k, 0], [w, k], texPapier(fond, motif, pois), { M, rug: 0.95 }); } };

// ------------------------------------------------------------------ La cuisine, trois heures du matin
/** L'ardoise des visites, sur le placard à balais. */
export const ARDOISE: V3 = [-2.18, 2.56, -0.955];
function cuisine(bac: boolean): ListeO {
  const L = liste();
  sol(L, 0, 2.2, 12, 10.6, "#F0DDAE", "carrelage"); damier(L, -5, -2.4, 14, 13, 0.72, "#C9683E");
  mur(L, [-5, -2.6], [5, -2.6], 8, { c: "#E9B540", k: "platre", plinthe: "#F6EEDC", ouv: [{ d: 6.35, l: 1.7, h: 1.6, y: 1.95 }] }); mur(L, [-3.3, 6.5], [-3.3, -2.6], 5, { c: "#DFA834", k: "platre", plinthe: "#F6EEDC" }); mur(L, [3.6, -2.6], [3.6, 6.5], 5, { c: "#DFA834", k: "platre", plinthe: "#F6EEDC" });
  // la ville la nuit
  pq(L, [2.2, 2.75, -2.85], [2.2, 2.0], texNuit(), { brut: 1 }); for (const x of [2.2]) bx(L, [x, 2.75, -2.6], [0.08, 1.6, 0.1], "#F6EEDC", "bois", undefined, null, undefined, false); bx(L, [2.2, 2.75, -2.6], [1.6, 0.08, 0.1], "#F6EEDC", "bois", undefined, null, undefined, false); for (let i = 0; i < 6; i++) bx(L, [1.45 + i * 0.3, 3.72, -2.36], [0.28, 0.5, 0.06], i % 2 ? "#E8564A" : "#F6EEDC", "tissu", undefined, null, undefined, false);
  // plan de travail, évier, plaque de cuisson avec son heure verte
  bx(L, [2.05, 0.62, -1.95], [3.0, 1.24, 1.0], "#3E8F86", "bois", undefined, null, undefined, "meuble"); bx(L, [2.05, 1.29, -1.93], [3.1, 0.1, 1.1], "#F2E8D4", "pierre", undefined, null, undefined, "plan"); for (let i = 0; i < 3; i++) { bx(L, [1.05 + i, 0.66, -1.43], [0.9, 1.0, 0.05], "#4CA398", "bois", undefined, null, undefined, false); sp(L, [1.36 + i, 1.0, -1.38], [0.1, 0.1, 0.1], "#F2C46A", "metal"); }
  for (let i = 0; i < 9; i++) for (let j = 0; j < 2; j++) bx(L, [0.68 + i * 0.34, 1.5 + j * 0.27, -2.42], [0.32, 0.25, 0.03], (i + j) % 2 ? "#F4EEDC" : "#7CC4BA", "carrelage", undefined, null, undefined, false);
  tube(L, [2.2, 1.34, -2.2], [2.2, 1.86, -2.2], 0.08, "#C8D0D6", "metal"); tube(L, [2.2, 1.86, -2.2], [2.2, 1.82, -1.85], 0.08, "#C8D0D6", "metal"); tasse(L, [1.55, 1.34, -1.7], "#E8564A"); tasse(L, [1.3, 1.34, -1.85], "#F6EEDC", "#F6EEDC"); for (let i = 0; i < 3; i++) cy(L, [2.75 + i * 0.32, 1.34 + 0.2 + 0.04 * i, -2.05], [0.24, 0.42 + 0.08 * i, 0.24], ["#E9B540", "#E8564A", "#F4EEDC"][i], "lisse", undefined, null, undefined, false); pq(L, [0.98, 1.12, -1.4], [0.42, 0.18], texHeure("3:00"), { brut: 1 });
  // étagère et petites lampes
  bx(L, [0.55, 3.3, -2.28], [1.3, 0.09, 0.4], "#8A5A34", "bois", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [0.1 + i * 0.3, 3.5 + 0.03 * (i % 2), -2.28], [0.22, 0.34, 0.22], ["#7CC4BA", "#F4EEDC", "#E8564A", "#E9B540"][i], "lisse", undefined, null, undefined, false);
  // la niche vide du frigo, et le placard à balais avec l'ardoise
  bx(L, [-1.0, 1.75, -2.4], [1.7, 3.4, 0.04], "#C08A28", "platre", undefined, null, undefined, false); bx(L, [-1.0, 0.02, -2.0], [1.6, 0.02, 0.9], "#9A5A3A", "carrelage", undefined, null, undefined, false);
  bx(L, [-2.21, 1.9, -1.72], [1.4, 3.8, 1.45], "#3E8F86", "bois", undefined, null, undefined, "placard"); bx(L, [-2.21, 1.9, -0.98], [1.26, 3.6, 0.04], "#4CA398", "bois", undefined, null, undefined, false); sp(L, [-1.71, 1.25, -0.93], [0.12, 0.12, 0.12], "#F2C46A", "metal"); bx(L, [ARDOISE[0], ARDOISE[1], ARDOISE[2] - 0.01], [1.34, 1.0, 0.05], "#C88A4A", "bois", undefined, null, undefined, false); pq(L, [ARDOISE[0], ARDOISE[1], ARDOISE[2] + 0.02], [1.22, 0.89], texArdoise(), { rug: 0.95 });
  suspension(L, [2.0, 4.0, 0.9], 5, "#E8564A", 0.4); suspension(L, [2.4, 3.7, -1.5], 5, "#E8564A", 0.6);
  if (bac) { mur(L, [5, 5.4], [-5, 5.4], 5, { c: "#E9B540", k: "platre", plinthe: "#F6EEDC", cadre: "#F6EEDC", ouv: [{ d: 3.0, l: 1.5, h: 3.3 }] }); bx(L, [1.2, 1.7, 7.2], [3.4, 3.8, 0.1], "#F2A85A", "lum", undefined, null, 0.5); cadre(L, [3.0, 2.5, 5.2], PI, [0.9, 1.1], texCadre(1), "#8A5A34"); suspension(L, [2.6, 3.6, 3.6], 5, "#E8564A", 0.8); }
  return L;
}

// ------------------------------------------------------------------ La rue, le matin
export const REVERBERE: V3 = [-1.5, 0, -1.5], BOITE: V3 = [-1.62, 0, 0.1], BANC: V3 = [1.62, 0, -0.75], POUBELLE: V3 = [1.72, 0, -2.9], FEU: V3 = [1.55, 0, -5.4];
function rue(): ListeO {
  const L = liste();
  sol(L, 0, -4, 5.4, 26, "#D8CBB4", "pave", 0, 0.3); sol(L, -6.2, -4, 7, 26, "#7E8492", "pave", -0.14, 0.2); bx(L, [-2.72, -0.05, -4], [0.12, 0.14, 26], "#EFE7D6", "pierre", undefined, null, undefined, false); for (let i = 0; i < 44; i++) bx(L, [i % 2 ? -1.325 : 1.325, -0.017, -15 + (i >> 1) * 1.1], [2.65, 0.052, 0.05], "#B8A88C", "pave", undefined, null, undefined, false); for (let i = 0; i < 7; i++) bx(L, [-6.2, -0.03, -14 + i * 3], [0.18, 0.012, 1.5], "#F6F0E0", "mat", undefined, null, undefined, false);
  sol(L, 5.0, -4, 4.8, 26, "#86B45E", "herbe", 0.02); touffes(L, 4.2, -4, 3, 20, 60, 0, "#6EA04A", 0.02, 2);
  const M: Array<[number, number, string, string, string, string]> = [[5.4, -1.4, "#F2A65A", "#B8483A", "#3E8F86", "#7E48C4"], [5.4, -7.2, "#F4D06A", "#4A6A9A", "#E8564A", "#3E8F86"], [5.4, -13, "#9AD0C4", "#B8483A", "#F6EEDC", "#E8564A"]];
  for (const [x, z, c, t, v, p] of M) maison(L, tr(null, [x, 0, z], [0, -PI / 2, 0]), { l: 5, h: 4.6, p: 3.4, c, toit: t, volets: v, porte: p, lum: (i) => (i % 3 ? 0 : 0.6), cheminee: true });
  for (let i = 0; i < 4; i++) maison(L, tr(null, [-11.6, -0.1, 2 - i * 5.8], [0, PI / 2, 0]), { l: 5, h: 4.8 + (i % 2), p: 3.4, c: ["#F0B8A0", "#BFD8E8", "#F6DE9A", "#C8E0B0"][i], toit: ["#4A6A9A", "#B8483A", "#7A5A48", "#B8483A"][i], volets: ["#F6EEDC", "#3E8F86", "#E8564A", "#4A6A9A"][i], porte: "#7E48C4", lum: () => 0 });
  maison(L, tr(null, [-0.6, 0, -19], [0, 0, 0]), { l: 8, h: 6, p: 4, c: "#F0C27A", toit: "#B8483A", volets: "#3E8F86", porte: "#4A6A9A", lum: () => 0 });
  arbre(L, [3.2, 0, -10], 5.4, 0, { c: "#7EB84E", g: 2 }); arbre(L, [-3.6, -0.1, -11], 5, 0, { c: "#8CC45A", g: 4 }); return L;
}

// ------------------------------------------------------------------ Le couloir : la porte du salon est au bout
export const PORTE_C = -6.2;
function couloir(): ListeO {
  const L = liste();
  sol(L, 0, -1, 3.6, 13, "#B06A44", "parquet"); for (let i = 0; i < 12; i++) bx(L, [-1.5 + (i % 4) * 0.98, -0.018, -6 + i], [0.05, 0.052, 1.4], "#7A4228", "parquet", undefined, null, undefined, false); for (const z of [-3.35, 1.35]) bx(L, [0, 0.0, z], [1.5, 0.06, 4.7], "#E8564A", "laine", undefined, null, undefined, false); for (let i = 0; i < 12; i++) bx(L, [0, 0.03, -5.4 + i * 0.8], [1.3, 0.012, 0.2], i % 2 ? "#F4D48A" : "#7CC4BA", "laine", undefined, null, undefined, false);
  for (const s of [-1, 1]) { mur(L, s < 0 ? [-1.8, 5] : [1.8, PORTE_C - 0.2], s < 0 ? [-1.8, PORTE_C - 0.2] : [1.8, 5], 4.6, { c: "#57A79B", k: "platre", plinthe: "#F4EAD2", soubassement: { h: 1.2, c: "#F0E2C0", k: "bois" } }); }
  mur(L, [-1.8, PORTE_C], [1.8, PORTE_C], 4.6, { c: "#4E9A8E", k: "platre", plinthe: "#F4EAD2", cadre: "#F4EAD2", ouv: [{ d: 0.95, l: 1.7, h: 3.3 }] }); porte(L, [-0.76, 0, PORTE_C + 0.02], 0, 0, { l: 1.52, h: 3.26, c: "#E9A93A" }); pq(L, [0.2, 2.24, PORTE_C + 0.17], [1.02, 1.2], texNote(), { r: [0, 0, 0.04], rug: 0.9 }); for (const s of [-1, 1]) bx(L, [0.2 + s * 0.46, 2.8, PORTE_C + 0.19], [0.3, 0.12, 0.012], "#7CC4BA", "papier", [0, 0, -s * 0.6], null, undefined, false);
  bx(L, [0, 4.55, -1], [3.6, 0.1, 13], "#F6EEDC", "platre", undefined, null, undefined, false);
  bx(L, [1.42, 0.72, -3.4], [0.46, 0.08, 1.3], "#8A5A34", "bois", undefined, null, undefined, "console"); for (const z of [-3.95, -2.85]) bx(L, [1.42, 0.35, z], [0.4, 0.7, 0.07], "#7A4A2A", "bois", undefined, null, undefined, "console"); pileLivres(L, [1.44, 0.76, -3.7], 3, 2); return L;
}

// ------------------------------------------------------------------ Le salon
function salon(ou: Lieu): ListeO {
  const L = liste(), jour = ou === "salon", porteAv = ou === "seuil";
  sol(L, 0, 2.4, 10, 13.6, "#C07A4C", "parquet"); for (let i = 0; i < 52; i++) bx(L, [-4.6 + (i % 13) * 0.76, -0.018, -1.05 + 3.3 * Math.floor(i / 13)], [0.05, 0.052, 3.3], "#8E5232", "parquet", undefined, null, undefined, false);
  mur(L, [-4.6, -3.2], [4.6, -3.2], 8.5, { c: "#3F7DA8", k: "platre", plinthe: "#F4EAD2" }); mur(L, [-3.5, 8.6], [-3.5, -3.2], 5.2, { c: "#39739C", k: "platre", plinthe: "#F4EAD2" }); mur(L, [3.5, -3.2], [3.5, 8.6], 5.2, { c: "#39739C", k: "platre", plinthe: "#F4EAD2" }); papier(L, 0, 4.4, -3.035, 6.9, 6.4, "#3F7DA8", "#5C9AC4");
  tapis(L, [jour ? 0 : -0.1, 0, jour ? 1.0 : 1.0], [3.8, 2.8], "#E8564A", "#F4D48A");
  if (jour) { fenetre(L, [-2.35, 2.9, -2.98], 0, 1.3, 1.8, { dehors: "#CFEAFF", lum: 1.1, rideau: "#F4D48A" }); cadre(L, [0.9, 3.35, -3.0], 0, [0.8, 1.0], texCadre(0), "#F2C46A", 0.05); cadre(L, [2.05, 3.0, -3.0], 0, [0.62, 0.78], texCadre(2), "#8A5A34", -0.04); commode(L, repere([2.75, 0, -2.4], 0), [1.2, 1.2, 0.7], "#7A4A2A", 3); pileLivres(L, [2.6, 1.22, -2.4], 4, 3); }
  else { cadre(L, [-2.75, 3.3, -3.0], 0, [0.7, 0.88], texCadre(0), "#F2C46A", 0.06); cadre(L, [2.7, 3.6, -3.0], 0, [0.66, 0.82], texCadre(2), "#8A5A34", -0.05); pq(L, [-0.85, 3.75, -3.0], [1.5, 1.2], texNuit(), { brut: 1 }); for (const x of [-1.62, -0.85, -0.08]) bx(L, [x, 3.75, -2.97], [0.1, 1.24, 0.1], "#F4EAD2", "bois", undefined, null, undefined, false); for (const y of [3.14, 4.36]) bx(L, [-0.85, y, -2.97], [1.64, 0.1, 0.1], "#F4EAD2", "bois", undefined, null, undefined, false); }
  if (porteAv) { mur(L, [3.5, PORTE_Z], [-3.5, PORTE_Z], 5.2, { c: "#3F7DA8", k: "platre", plinthe: "#F4EAD2", cadre: "#F4EAD2", ouv: [{ d: 2.65, l: 1.7, h: 3.3 }] }); mur(L, [1.4, 8.4], [-1.4, 8.4], 4.6, { c: "#57A79B", k: "platre", plinthe: "#F4EAD2" }); bx(L, [0, 0.02, 7.0], [1.4, 0.03, 2.4], "#E8564A", "laine", undefined, null, undefined, false); cadre(L, [0.75, 2.6, 8.2], PI, [0.6, 0.76], texCadre(1), "#F2C46A"); etagere(L, repere([-2.7, 0, 5.2], PI), [1.3, 3.4, 0.5], 3); radiateur(L, repere([2.45, 0, 5.3], PI), 1.4, 1.0); }
  return L;
}

// ------------------------------------------------------------------ La salle de bains
function bain(concert: boolean): ListeO {
  const L = liste();
  sol(L, 0, 2, 9, 10.4, "#F2EADA", "carrelage"); damier(L, -4.2, -2.6, 14, 14, 0.6, "#5AB0A8"); const c = "#F0A8A0"; mur(L, [-4, -2.8], [4, -2.8], 8, { c, k: "platre", soubassement: { h: 2.0, c: "#F4EEE0", k: "carrelage" } }); mur(L, [-2.7, 7], [-2.7, -2.8], 5, { c: "#E89C94", k: "platre", soubassement: { h: 2.0, c: "#F4EEE0", k: "carrelage" } }); mur(L, [2.7, -2.8], [2.7, 7], 5, { c: "#E89C94", k: "platre", soubassement: { h: 2.0, c: "#F4EEE0", k: "carrelage" } });
  for (let i = 0; i < 18; i++) for (let j = 0; j < 3; j++) if ((i + j) % 3 === 0) bx(L, [-2.5 + i * 0.3, 1.0 + j * 0.3, -2.61], [0.28, 0.28, 0.02], "#5AB0A8", "carrelage", undefined, null, undefined, false);
  // lavabo, miroir rond, étagère, serviettes
  bx(L, [-1.75, 1.12, -2.2], [1.1, 0.24, 0.8], "#FBF7EE", "lisse", undefined, null, undefined, "lavabo"); bx(L, [-1.75, 0.5, -2.3], [0.34, 1.0, 0.4], "#F2EADA", "lisse", undefined, null, undefined, "lavabo"); tube(L, [-1.75, 1.24, -2.5], [-1.75, 1.56, -2.46], 0.07, "#C8D0D6", "metal"); tube(L, [-1.75, 1.56, -2.46], [-1.75, 1.52, -2.2], 0.07, "#C8D0D6", "metal"); cy(L, [-1.75, 2.75, -2.62], [1.2, 0.06, 1.2], "#F2C46A", "metal", [PI / 2, 0, 0], null, undefined, false); cy(L, [-1.75, 2.75, -2.58], [1.06, 0.04, 1.06], "#CFE6EE", "lisse", [PI / 2, 0, 0], null, undefined, false);
  bx(L, [1.65, 2.75, -2.45], [1.4, 0.08, 0.45], "#8A5A34", "bois", undefined, null, undefined, false); for (let i = 0; i < 4; i++) cy(L, [1.15 + i * 0.32, 2.98, -2.45], [0.2, 0.38 - 0.06 * (i % 2), 0.2], ["#7E48C4", "#F6BE22", "#5AB0A8", "#F0568C"][i], "lisse", undefined, null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [2.52, 2.1, -1.4 + i * 0.95], [0.08, 1.2, 0.72], ["#F6BE22", "#FBF7EE", "#5AB0A8"][i], "laine", undefined, null, undefined, false); tube(L, [2.5, 2.74, -1.9], [2.5, 2.74, 0.9], 0.06, "#C8D0D6", "metal");
  // tapis de bain, bassine de linge
  if (!concert) bx(L, [0.0, 0.025, 0.5], [1.6, 0.05, 1.0], "#7E48C4", "laine", undefined, null, undefined, false);
  cy(L, [-1.55, 0.2, -1.15], [0.8, 0.4, 0.8], "#F6BE22", "lisse", undefined, null, undefined, "bassine"); for (let i = 0; i < 6; i++) sp(L, [-1.55 + 0.22 * Math.sin(i * 2.4), 0.42 + 0.05 * (i % 2), -1.15 + 0.22 * Math.cos(i * 2.4)], [0.34, 0.24, 0.32], ["#F0568C", "#FBF7EE", "#5AB0A8", "#E8564A", "#7E48C4", "#F2E4C8"][i], "tissu"); void MACHINE; return L;
}
/** Tabouret de la salle de bains (déplacé pour le concert). */
export function tabouret(L: ListeO, p: V3, h = 0.5): void { cy(L, [p[0], h - 0.05, p[2]], [0.8, 0.1, 0.8], "#E8564A", "cuir", undefined, null, undefined, "~tabouret"); for (const x of [-1, 1]) for (const z of [-1, 1]) tube(L, [p[0] + x * 0.24, h - 0.1, p[2] + z * 0.24], [p[0] + x * 0.32, 0.02, p[2] + z * 0.32], 0.07, "#C8D0D6", "metal"); }
export { TABOURET };

// ------------------------------------------------------------------ La chambre
export const H_LIT = 0.72;
function chambre(): ListeO {
  const L = liste();
  sol(L, 0, 2, 9, 10.4, "#C98A5C", "parquet"); mur(L, [-4, -2.8], [4, -2.8], 8, { c: "#8E78C8", k: "platre", plinthe: "#F4EAD2" }); mur(L, [-3.0, 7], [-3.0, -2.8], 5, { c: "#836DBE", k: "platre", plinthe: "#F4EAD2" }); mur(L, [2.9, -2.8], [2.9, 7], 5, { c: "#836DBE", k: "platre", plinthe: "#F4EAD2" }); papier(L, 0, 4.2, -2.635, 5.8, 6.2, "#8E78C8", "#B4A2E2", true);
  lit(L, repere(LIT), [1.9, 3.3], "#E8B45A", "#F6F0E2", "#F6F0E2", H_LIT); tapis(L, [0.6, 0, 1.9], [2.8, 1.5], "#F6BE22", "#F4EAD2");
  bx(L, [NUIT[0], H_NUIT / 2, NUIT[2]], [0.95, H_NUIT, 0.8], "#5AB0A8", "bois", undefined, null, undefined, "table de nuit"); bx(L, [NUIT[0], H_NUIT * 0.62, NUIT[2] + 0.41], [0.76, 0.3, 0.03], "#74C4BC", "bois", undefined, null, undefined, false); sp(L, [NUIT[0], H_NUIT * 0.62, NUIT[2] + 0.45], [0.09, 0.09, 0.09], "#F2C46A", "metal");
  fenetre(L, [2.05, 3.1, -2.58], 0, 1.1, 1.5, { dehors: "#FFD9A0", lum: 1.0, rideau: "#F0568C" }); cadre(L, [-1.9, 3.2, -2.6], 0, [0.8, 1.0], texCadre(3), "#F2C46A", 0.05); cadre(L, [-0.5, 3.45, -2.6], 0, [0.6, 0.76], texCadre(1), "#F6F0E2", -0.05); etagere(L, repere([-2.45, 0, -1.2], PI / 2), [1.4, 2.6, 0.5], 5);
  // un sweat jeté par terre, une basket
  bx(L, [1.4, 0.1, 0.9], [0.8, 0.18, 0.6], "#35B27A", "tissu", [0, 0.5, 0.05], null, undefined, false); bx(L, [2.1, 0.1, 1.6], [0.24, 0.2, 0.56], "#F6F0E2", "cuir", [0, 0.9, 0], null, undefined, false); return L;
}
const memo = new Map<string, ListeO>();
export function fixe(ou: string): ListeO {
  const k = ou === "palier" ? "couloir" : ou === "deluge" ? "reunion" : ou, deja = memo.get(k); if (deja) return deja;
  const L = k === "cuisine" || k === "bac" ? cuisine(k === "bac") : k === "rue" ? rue() : k === "couloir" ? couloir() : k === "bain" || k === "concert" ? bain(k === "concert") : k === "chambre" ? chambre() : salon(k as Lieu); memo.set(k, L); return L;
}
export { CHAISE, alea, nuance, texPetit };

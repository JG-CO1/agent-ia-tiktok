/** « La mer a sonné » — les lieux fixes : la rue de Lila (entrée comprise) jusqu'à la plage, la plage, l'appartement du voisin, la boulangerie, la chambre, la jetée. PUR. */
import { arbre, banc, cadre, affiche, commode, fenetre, lampadaire, lit, maison, mur, nuance, pileLivres, plante, radiateur, repere, sol, suspension, tapis, tasse } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { tr, type M4 } from "../fleurs/poses";
import { PENTE, PI, PX, PY, YMER, Z0, Z1, alea, solVille, type V3 } from "./histoire";
import { texDessin, texEnseigne, texMamie, texNumero, texPaillasson, texPassage, texRegle } from "./toile";

export type Lieu = "ville" | "plage" | "voisin" | "boulangerie" | "chambre" | "jetee";
const F = false as const;
export const boule = (L: ListeO, p: V3, d: number | V3, c: string, k: Fam = "lisse", M: M4 | null = null, lum?: number): void => { const n = L.s.length; sp(L, p, typeof d === "number" ? [d, d, d] : d, c, k, undefined, M, lum); for (let i = n; i < L.s.length; i++) L.s[i] = { ...L.s[i], nom: false }; };
const manteau = (L: ListeO, p: V3, c: string, ry = 0, h = 1.2): void => { const M = repere(p, ry); boule(L, [0, 0.02, 0.05], 0.1, "#C8A060", "metal", M); bx(L, [0, -h / 2, 0.12], [0.6, h, 0.2], c, "tissu", undefined, M, undefined, F); for (const s of [-1, 1]) bx(L, [s * 0.35, -h * 0.46, 0.12], [0.18, h * 0.8, 0.2], nuance(c, 0.9), "tissu", [0, 0, s * 0.08], M, undefined, F); };
const botte = (L: ListeO, p: V3, c: string, ry = 0): void => { const M = repere(p, ry); bx(L, [0, 0.26, 0], [0.22, 0.52, 0.24], c, "lisse", undefined, M, undefined, F); bx(L, [0, 0.08, 0.1], [0.23, 0.17, 0.42], c, "lisse", undefined, M, undefined, F); bx(L, [0, 0.5, 0], [0.25, 0.06, 0.27], "#FFF6E0", "lisse", undefined, M, undefined, F); };
export const coquillage = (L: ListeO, p: V3, e: number, r: V3 = [0, 0, 0], M: M4 | null = null): void => {
  const Q = tr(M, p, r, e, "YXZ"); // une conque : spire en boules qui diminuent, pavillon rose, pointe
  for (let i = 0; i < 6; i++) { const u = i / 5; cy(L, [0, -0.1 + u * 0.62, 0], [0.62 * (1 - u) + 0.1, 0.15, 0.56 * (1 - u) + 0.1], i % 2 ? "#F6E2C6" : "#E8A584", "lisse", [0.12, i, 0.1], Q, undefined, F); }
  boule(L, [0.05, -0.2, 0.04], [0.62, 0.6, 0.56], "#F4D8B8", "lisse", Q); boule(L, [0.16, -0.24, 0.17], [0.42, 0.62, 0.36], "#F28E86", "lisse", Q); boule(L, [0.2, -0.24, 0.27], [0.24, 0.42, 0.2], "#C8505E", "lisse", Q);
  for (let i = 0; i < 5; i++) { const a = -0.9 + i * 0.75; boule(L, [Math.sin(a) * 0.33, 0.0, Math.cos(a) * 0.3], 0.13, "#F6E2C6", "lisse", Q); }
};
export const algue = (L: ListeO, p: V3, n: number, g: number, h = 0.3, c = "#2E6A3E"): void => { for (let i = 0; i < n; i++) { const a = g + i * 1.7; bx(L, [p[0] + Math.sin(a) * h * 0.4, p[1] + 0.02 + 0.015 * (i % 3), p[2] + Math.cos(a) * h * 0.4], [0.07, 0.025, h * (0.8 + 0.7 * alea(g + i))], nuance(c, 0.8 + 0.5 * alea(i + g)), "lisse", [0.1 * Math.sin(i), a, 0], null, undefined, F); } };
export const flaque = (L: ListeO, p: V3, r: number, g = 0): void => { for (let i = 0; i < 4; i++) { const a = g + i * 1.8, q = i ? r * 0.55 : 0; cy(L, [p[0] + Math.sin(a) * q, p[1] + 0.012 + i * 0.002, p[2] + Math.cos(a) * q], [r * (i ? 1.0 : 1.9), 0.012, r * (i ? 0.8 : 1.5)], "#8FC2D6", "lisse", undefined, null, undefined, F); } };
const etoile = (L: ListeO, p: V3, e: number, c = "#F08A4A", ry = 0): void => { for (let i = 0; i < 5; i++) bx(L, [p[0] + Math.sin(ry + i * 1.2566) * e * 0.3, p[1] + 0.03, p[2] + Math.cos(ry + i * 1.2566) * e * 0.3], [e * 0.24, 0.06, e * 0.62], c, "mat", [0, ry + i * 1.2566, 0], null, undefined, F); };

// ------------------------------------------------------------------ La maison de Lila
function entree(L: ListeO): void {
  const X = 2.7, Z = -6.6, H = 4.9;
  sol(L, 0, Z / 2 - 0.1, 2 * X, -Z + 0.2, "#EADBC0", "sans"); // damier
  for (let i = 0; i < 9; i++) for (let j = 0; j < 11; j++) if ((i + j) % 2) bx(L, [-X + 0.3 + i * 0.6, 0.004, -0.42 - j * 0.6], [0.6, 0.012, 0.6], "#C4694C", "sans", undefined, null, undefined, F);
  const M = { c: "#EBB675", k: "platre" as Fam, soubassement: { h: 1.5, c: "#3C6B5C", k: "bois" as Fam }, plinthe: "#2C5246" };
  mur(L, [X, 0], [X, Z], H, M); mur(L, [-X, Z], [-X, 0], H, M); mur(L, [X, Z], [-X, Z], H, { ...M, ouv: [{ d: 1.9, l: 1.6, h: 3.5 }] });
  bx(L, [0, H + 0.1, Z / 2], [2 * X, 0.2, -Z], "#F4E8D0", "platre", undefined, null, undefined, F);
  // à gauche en regardant dehors (x > 0) : portemanteau, bancs à bottes ; à droite : console, miroir, dessin
  bx(L, [X - 0.2, 3.1, -2.2], [0.1, 0.22, 2.2], "#7A4A2A", "bois", undefined, null, undefined, F); manteau(L, [X - 0.25, 3.05, -1.5], "#3A6EA8", -PI / 2, 1.5); manteau(L, [X - 0.25, 3.05, -2.2], "#C8503A", -PI / 2, 1.3); boule(L, [X - 0.36, 3.2, -2.9], [0.5, 0.32, 0.56], "#F2EAD6", "laine");
  bx(L, [X - 0.42, 0.42, -2.2], [0.56, 0.1, 2.0], "#8A5A34", "bois", undefined, null, undefined, "banc"); for (const z of [-3.1, -1.3]) bx(L, [X - 0.42, 0.2, z], [0.5, 0.38, 0.1], "#7A4A2A", "bois", undefined, null, undefined, "banc");
  for (const [z, c] of [[-1.6, "#D8303A"], [-1.9, "#D8303A"], [-2.5, "#2E5A8A"], [-2.8, "#2E5A8A"]] as Array<[number, string]>) botte(L, [X - 0.42, 0.0, z], c, -PI / 2);
  bx(L, [-X + 0.38, 1.28, -3.3], [0.5, 0.1, 1.7], "#8A5A34", "bois", undefined, null, undefined, "console"); for (const z of [-4.05, -2.55]) bx(L, [-X + 0.38, 0.62, z], [0.4, 1.24, 0.1], "#7A4A2A", "bois", undefined, null, undefined, "console");
  plante(L, [-X + 0.42, 1.33, -3.75], 0.8, 0, "#2E7A8A", 4); pileLivres(L, [-X + 0.4, 1.33, -2.85], 3, 2); cadre(L, [-X + 0.17, 2.75, -3.2], PI / 2, [1.15, 0.82], texDessin(), "#C8503A");
  cadre(L, [X - 0.17, 2.7, -4.7], -PI / 2, [0.9, 1.06], texMamie(), "#F2D48A"); tapis(L, [0, 0, -4.3], [1.7, 2.6], "#2E6A7A", "#F2D8A0");
  suspension(L, [0, 3.95, -3.4], H, "#E8503A", 0.7); cy(L, [X - 0.45, 0.45, -0.75], [0.46, 0.9, 0.46], "#C88A3A", "metal", undefined, null, undefined, F); tube(L, [X - 0.4, 0.4, -0.75], [X - 0.55, 1.75, -0.65], 0.09, "#D8303A", "tissu"); tube(L, [X - 0.5, 0.4, -0.8], [X - 0.35, 1.7, -0.95], 0.09, "#2E5A8A", "tissu");
}
function facade(L: ListeO): void {
  const C = "#E9A06F", X = 4.6, H = 8.2;
  mur(L, [-X, 0], [X, 0], H, { c: C, k: "platre", ep: 0.36, plinthe: "#8A6A5A", corniche: "#F6EAD2", cadre: "#FFF6E4", ouv: [{ d: X - PX, l: 2 * PX, h: PY }], soubassement: { h: 0.7, c: "#A88470", k: "pierre" } });
  bx(L, [0, H / 2, -8.9], [2 * X, H, 4.4], C, "platre", undefined, null, undefined, F); for (const s of [-1, 1]) bx(L, [s * (X - 0.1), H / 2, -4], [0.2, H, 7.6], C, "platre", undefined, null, undefined, F);
  for (const q of [-1, 1]) bx(L, [0, H + 1.65, -5 + q * 2.6], [2 * X + 0.7, 0.24, 7.1], "#B0503A", "beton", [q * 0.56, 0, 0], null, undefined, F);
  for (const s of [-1, 1]) for (const y of [2.5, 6.0]) { fenetre(L, [s * 3.05, y, 0.2], 0, 1.3, 1.7, { dehors: "#F8D79A", lum: 0.55 }); for (const q of [-1, 1]) bx(L, [s * 3.05 + q * 0.98, y, 0.24], [0.6, 1.8, 0.08], "#2F6F78", "bois", undefined, null, undefined, F); bx(L, [s * 3.05, y - 1.0, 0.42], [1.5, 0.28, 0.42], "#8A4A32", "bois", undefined, null, undefined, F); for (let i = 0; i < 6; i++) boule(L, [s * 3.05 - 0.6 + i * 0.24, y - 0.75, 0.44], [0.24, 0.24, 0.24], ["#4E8E4A", "#D8405E", "#4E8E4A", "#F2B83A"][i % 4], "herbe"); }
  fenetre(L, [0, 6.2, 0.2], 0, 1.5, 1.7, { dehors: "#F8D79A", lum: 0.55 });
  // marquise et cloche de bord (la cloche elle-même bouge : voir effets)
  bx(L, [0, 4.72, 0.78], [3.6, 0.14, 1.5], "#2F6F78", "tole", [0.1, 0, 0], null, undefined, F); for (const s of [-1, 1]) { tube(L, [s * 1.7, 4.0, 0.2], [s * 1.7, 4.66, 1.3], 0.08, "#24565E", "metal"); }
  tube(L, [-0.86, 4.7, 0.5], [-0.86, 3.86, 0.5], 0.05, "#3A3230", "metal");
  // lanterne, numéro, boîte aux lettres
  bx(L, [1.86, 3.25, 0.34], [0.28, 0.44, 0.28], "#FFD890", "lum", undefined, null, 1.5, F); bx(L, [1.86, 3.52, 0.34], [0.36, 0.08, 0.36], "#24343A", "metal", undefined, null, undefined, F); bx(L, [1.86, 3.0, 0.34], [0.34, 0.06, 0.34], "#24343A", "metal", undefined, null, undefined, F);
  bx(L, [-1.9, 1.75, 0.3], [0.6, 0.5, 0.26], "#D8303A", "tole", undefined, null, undefined, F); bx(L, [-1.9, 1.84, 0.44], [0.4, 0.05, 0.02], "#2A1010", "mat", undefined, null, undefined, F);
  // seuil et paillasson
  bx(L, [0, 0.02, 0.1], [2 * PX + 0.2, 0.07, 0.6], "#CDBFA8", "pierre", undefined, null, undefined, F); bx(L, [0, 0.03, 1.12], [2.3, 0.06, 1.26], "#9A6A3A", "laine", undefined, null, undefined, F); pq(L, [0, 0.064, 1.12], [2.2, 1.2], texPaillasson(), { r: [-PI / 2, 0, 0], rug: 0.95 });
  for (const s of [-1, 1]) { cy(L, [s * 2.05, 0.36, 0.72], [0.72, 0.72, 0.72], "#3E7A8A", "beton", undefined, null, undefined, "pot"); for (let i = 0; i < 9; i++) boule(L, [s * 2.05 + 0.24 * Math.sin(i * 2.4), 0.86 + 0.18 * (i % 3), 0.72 + 0.24 * Math.cos(i * 2.4)], [0.42, 0.4, 0.42], ["#3E7A48", "#4E9058", "#356B40"][i % 3], "herbe"); }
}
const PASTEL = ["#E8B45E", "#7FAFC0", "#D98A78", "#A9C08A", "#E6C9A0", "#C98AA0", "#8FB4A8", "#E0A050"], TOITS = ["#9A4A38", "#5A6474", "#8A5240", "#6A5A6A"];
function ville(): ListeO {
  const L = liste(), xs = (z: number) => solVille(0, z);
  entree(L); facade(L);
  // trottoir devant la porte, rue du bas, rue qui descend
  bx(L, [0, -0.17, 1.75], [60, 0.34, 3.0], "#C9BDAA", "pave", undefined, null, undefined, "sol"); bx(L, [0, -0.09, 3.28], [60, 0.18, 0.2], "#E4DCCB", "pierre", undefined, null, undefined, F);
  bx(L, [0, -0.3, 5.1], [60, 0.4, 3.8], "#6E737C", "beton", undefined, null, undefined, "sol"); for (let i = 0; i < 6; i++) bx(L, [-2.0 + i * 0.8, -0.092, 5.1], [0.46, 0.014, 3.0], "#F2F0E8", "sans", undefined, null, undefined, F);
  const lp = Z1 - Z0, a = Math.atan(PENTE), ym = -0.1 - (PENTE * lp) / 2, zm = (Z0 + Z1) / 2, lg = lp / Math.cos(a) + 0.04;
  bx(L, [0, ym - 0.2, zm], [5.0, 0.4, lg], "#8C857E", "pave", [a, 0, 0], null, undefined, "sol"); for (const s of [-1, 1]) { bx(L, [s * 3.35, ym - 0.1, zm], [1.7, 0.4, lg], "#CDC1AE", "pave", [a, 0, 0], null, undefined, "sol"); bx(L, [s * 16, ym - 0.25, zm], [24, 0.4, lg], "#A89E8A", "pave", [a, 0, 0], null, undefined, "sol"); }
  // maisons du même côté que Lila, puis les deux rangées qui descendent
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) maison(L, repere([s * (8.4 + i * 7.2), 0, 0.1], 0), { l: 6.4, h: 6.4 + 1.4 * alea(i * 3 + s), p: 7, c: PASTEL[(i * 2 + (s > 0 ? 1 : 4)) % 8], toit: TOITS[(i + (s > 0 ? 0 : 1)) % 4], volets: ["#3E6E8A", "#B8503A", "#4A7A5A"][(i + s + 3) % 3], porte: ["#2E5A7A", "#8A3A2A"][i % 2], lum: (k) => ((k + i) % 3 === 0 ? 0.7 : 0) });
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const z = 10.2 + i * 5.7; maison(L, repere([s * 4.5, xs(z + 2.4), z], (-s * PI) / 2), { l: 5.4, h: 5.6 + 1.5 * alea(i * 7 + s * 2 + 4), p: 6.5, c: PASTEL[(i * 3 + (s > 0 ? 0 : 2)) % 8], toit: TOITS[(i * 3 + (s > 0 ? 2 : 0)) % 4], volets: ["#3E6E8A", "#4A7A5A", "#B8503A", "#6A5A8A"][(i + (s > 0 ? 0 : 2)) % 4], porte: ["#A8402E", "#2E5A7A", "#3E6A4A"][(i + (s > 0 ? 0 : 1)) % 3], lum: (k) => ((k * 2 + i) % 3 === 0 ? 0.75 : 0) }); }
  // linge et fanions entre les façades
  for (const [z, y, g] of [[18.6, 3.9, 3]]) { cable(L, [-4.4, y, z], [4.4, y, z], 0.5, 0.03, "#5A5048", 8); for (let i = 0; i < 9; i++) { const u = (i + 0.5) / 9; bx(L, [-4.4 + 8.8 * u, y - 0.5 * 4 * u * (1 - u) - 0.24, z], [0.42, 0.46, 0.03], ["#E8503A", "#F6EAD0", "#2F9AA8", "#F2B83A"][(i + g) % 4], "tissu", [0, 0, 0.06 * Math.sin(i * 2 + g)], null, undefined, F); } }
  for (const [x, z] of [[-3.7, 8.6], [3.7, 16.4], [-3.7, 24.6]]) lampadaire(L, [x, xs(z) + 0.1, z], x < 0 ? PI / 2 : -PI / 2, 0, 4.9);
  // panneau « passage de vagues » au coin du passage piéton
  const P = repere([2.72, -0.1 + 0.02, 7.5], PI); cy(L, [0, 1.5, 0], [0.11, 3.0, 0.11], "#7A8088", "metal", undefined, P, undefined, "poteau"); bx(L, [0, 3.0, 0.03], [1.36, 1.72, 0.07], "#E8ECEA", "tole", undefined, P, undefined, F); pq(L, [0, 3.0, 0.07], [1.28, 1.64], texPassage(), { M: P, rug: 0.5 }); pq(L, [0, 3.0, -0.012], [1.28, 1.64], texPassage(), { M: P, r: [0, PI, 0], rug: 0.5 });
  for (const [x, z] of [[3.4, 2.7], [6.5, 2.7], [-6.8, 2.6]]) { cy(L, [x, 0.42, z], [0.2, 0.84, 0.2], "#2E4A5A", "metal", undefined, null, undefined, "borne"); boule(L, [x, 0.9, z], 0.26, "#F2EEE0", "lisse"); }
  banc(L, repere([-6.3, 0, 1.0], 0), 2.3, "#A8743E"); arbre(L, [9.4, -0.1, 7.6], 5.6, 0, { nu: true, g: 1 }); arbre(L, [-9.6, -0.1, 7.6], 5.2, 0, { nu: true, g: 4 });
  plage(L, Z1); return L;
}
/** Sable, rambarde, cabines, barques : du bout de la rue à l'eau. */
function plage(L: ListeO, z0: number): void {
  const y0 = solVille(0, z0); const a = Math.atan(0.075);
  bx(L, [0, y0 - 0.075 * 7.5 - 0.42, z0 + 7.4], [150, 0.8, 15.6], "#E3C692", "sans", [a, 0, 0], null, undefined, "sol"); bx(L, [0, YMER - 0.95, z0 + 60], [150, 0.8, 96], "#C9AE80", "sans", undefined, null, undefined, F);
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const x = s * (5.2 + i * 2.6); bx(L, [x, y0 + 0.55, z0 + 0.1], [0.12, 1.1, 0.12], "#F4F0E4", "bois", undefined, null, undefined, F); for (const y of [0.5, 1.02]) bx(L, [x + s * 1.3, y0 + y, z0 + 0.1], [2.6, 0.1, 0.09], "#F4F0E4", "bois", undefined, null, undefined, F); }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const M = repere([s * (7 + i * 2.7), y0 - 0.3, z0 + 3.4], PI); bx(L, [0, 1.35, 0], [1.9, 2.7, 1.9], ["#3E9AB0", "#F0B848", "#E86A54", "#F4EEDC"][(i + (s > 0 ? 0 : 2)) % 4], "bois", undefined, M, undefined, F); for (const q of [-1, 1]) bx(L, [q * 0.56, 2.98, 0], [1.4, 0.12, 2.2], "#F4EEDC", "bois", [0, 0, -q * 0.62], M, undefined, F); }
  for (let i = 0; i < 26; i++) { const x = (alea(i * 3) - 0.5) * 26, z = z0 + 1.5 + alea(i * 7) * 8; if (Math.abs(x) < 1.4) continue; const y = y0 - 0.075 * (z - z0); if (i % 3 === 0) algue(L, [x, y, z], 4, i, 0.4); else boule(L, [x, y + 0.03, z], [0.2 + 0.2 * alea(i), 0.12, 0.2], ["#B8A890", "#8E8A88", "#F2E6D2"][i % 3], "mat"); }
}
// ------------------------------------------------------------------ La plage (repère à part : l'eau commence vers z = 3,4)
export const PANNEAU: V3 = [-1.55, 0, 0.35];
function plageSeule(): ListeO {
  const L = liste(), a = Math.atan(0.05);
  bx(L, [0, -0.41, 0], [90, 0.8, 24], "#E6CA98", "sans", [a, 0, 0], null, undefined, "sol"); bx(L, [0, -1.5, 50], [160, 0.8, 90], "#C9AE80", "sans", undefined, null, undefined, F);
  // panneau de la règle : il regarde la ville (−z)
  const M = tr(null, [PANNEAU[0], 0, PANNEAU[2]], [0.02, PI + 0.16, 0.03]); for (const s of [-1, 1]) bx(L, [s * 0.62, 1.35, -0.08], [0.15, 2.9, 0.13], "#8A6238", "bois", undefined, M, undefined, "poteau");
  bx(L, [0, 2.15, 0], [1.86, 2.16, 0.1], "#F4EEDC", "tole", undefined, M, undefined, "panneau"); pq(L, [0, 2.15, 0.056], [1.74, 2.04], texRegle("25"), { M, rug: 0.5 }); bx(L, [0, 0.86, 0.0], [1.86, 0.34, 0.08], "#E8503A", "bois", undefined, M, undefined, F); pq(L, [0, 0.86, 0.045], [1.78, 0.3], texEnseigne("MERCI DE TOUT LAISSER", "#E8503A", "#FFF6E0", 1024, 176), { M, rug: 0.7 });
  // cabines, barque, rochers, algues, galets
  for (let i = 0; i < 4; i++) { const s = i < 2 ? -1 : 1, Q = repere([s * (6.4 + (i % 2) * 2.6), 0, 1.2 + (i % 2) * 0.7], PI - s * 0.35); bx(L, [0, 1.3, 0], [1.9, 2.6, 1.9], ["#3E9AB0", "#F0B848", "#E86A54", "#5AA88A"][i], "bois", undefined, Q, undefined, F); for (const q of [-1, 1]) bx(L, [q * 0.56, 2.9, 0], [1.4, 0.12, 2.2], "#F4EEDC", "bois", [0, 0, -q * 0.62], Q, undefined, F); bx(L, [0, 1.05, 0.98], [0.8, 2.0, 0.06], "#F4EEDC", "bois", undefined, Q, undefined, F); }
  for (const [x, z, e] of [[9, 7, 2.2], [11, 9, 3], [-12, 8, 2.6], [-14, 11, 3.6], [13.5, 7, 1.6]]) bx(L, [x, -0.2, z], [e, e * 0.8, e * 0.9], "#7C7A80", "beton", [0.2, x, 0.15], null, undefined, F);
  for (let i = 0; i < 54; i++) { const x = (alea(i * 3) - 0.5) * 15, z = -3.4 + alea(i * 7) * 6.6; if (Math.hypot(x - 1, z - 1) < 0.9) continue; const y = -0.05 * z - 0.0; if (i % 6 === 0) algue(L, [x, y, z], 4, i, 0.36); else boule(L, [x, y + 0.02, z], [0.12 + 0.2 * alea(i), 0.1, 0.12 + 0.14 * alea(i * 5)], ["#B8A890", "#8E8A88", "#F2E6D2", "#C98A70"][i % 4], "mat"); }
  etoile(L, [2.6, -0.02, -0.7], 0.55); etoile(L, [-3.4, -0.06, 1.2], 0.45, "#E8604A", 0.6); return L;
}

// ------------------------------------------------------------------ Chez le voisin : inondé jusqu'aux genoux, tout flotte
export const YEAU = 1.0;
function voisin(): ListeO {
  const L = liste(), X = 4.3, Z = 3.6, H = 5.0;
  sol(L, 0, 4.2, 2 * X, 2 * Z + 8.4, "#C08A50", "parquet"); const M = { c: "#8FB0A6", k: "papier" as Fam, plinthe: "#F2EAD8" };
  bx(L, [0, H + 0.1, 0.4], [2 * X + 0.3, 0.2, 2 * Z + 1.2], "#E6E2D2", "platre", undefined, null, undefined, F);
  mur(L, [X, -Z], [-X, -Z], H, { ...M, cadre: "#FFF6E4", ouv: [{ d: 1.1, l: 2.0, h: 2.3, y: 1.65 }] }); mur(L, [X, Z + 8.4], [X, -Z], H, M); mur(L, [-X, -Z], [-X, Z + 8.4], H, M);
  bx(L, [2.2, 2.8, -Z - 0.1], [2.0, 2.3, 0.02], "#BFE0F2", "lum", undefined, null, 0.95, F); for (const x of [1.2, 2.2, 3.2]) bx(L, [x, 2.8, -Z], [0.09, 2.3, 0.12], "#FFF6E4", "bois", undefined, null, undefined, F); bx(L, [2.2, 2.9, -Z], [2.0, 0.09, 0.12], "#FFF6E4", "bois", undefined, null, undefined, F);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [2.2 + s * (1.2 + i * 0.17), 2.7, -Z + 0.3 + 0.05 * (i % 2)], [0.2, 3.0, 0.1], i % 2 ? "#D88A3A" : "#E89A48", "tissu", undefined, null, undefined, F);
  // le panneau du voisin, fier de son parquet
  affiche(L, [-0.9, 3.45, -Z + 0.17], 0, [2.2, 0.8], texEnseigne("ATTENTION|PARQUET NEUF", "#FFE27A", "#2A2018", 1024, 372), -0.03);
  cadre(L, [-3.1, 3.5, -Z + 0.17], 0, [0.8, 0.8], texNumero("⚓", "#EAF2F0", "#2E5A7A"), "#5A3A22"); suspension(L, [0.3, 4.1, 0.2], H, "#C8503A", 0.8, 0.12);
  radiateur(L, repere([-X + 0.32, 0, -1.2], PI / 2), 1.6, 1.0); bx(L, [-X + 0.42, 1.1, 1.3], [0.62, 2.2, 1.5], "#7A4A2A", "bois", undefined, null, undefined, "buffet"); bx(L, [-X + 0.42, 2.24, 1.3], [0.7, 0.1, 1.6], "#8A5A34", "bois", undefined, null, undefined, "buffet"); plante(L, [-X + 0.45, 2.28, 1.7], 0.9, 0, "#E8DCC4", 7); tasse(L, [-X + 0.5, 2.29, 0.95], "#D8303A");
  // ligne d'eau sur les murs
  for (const q of [[0, YEAU + 0.06, -Z + 0.17, 2 * X, 0.03], [X - 0.17, YEAU + 0.06, 0, 0.03, 2 * Z], [-X + 0.17, YEAU + 0.06, 0, 0.03, 2 * Z]]) bx(L, [q[0], q[1], q[2]], [q[3], 0.2, q[4]], "#5E8A88", "sans", undefined, null, undefined, F);
  return L;
}

// ------------------------------------------------------------------ La boulangerie « Au pain salé »
export const COMPTOIR = { x: -2.6, z: -0.7, h: 1.72 };
function boulangerie(): ListeO {
  const L = liste(), X = 6.4, Z = 3.4, H = 5.2;
  sol(L, 0, 0, 2 * X, 2 * Z + 3, "#EFE3CB", "carrelage"); for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) if ((i + j) % 2) bx(L, [-X + 0.4 + i * 0.8, 0.003, -Z + 0.2 + j * 0.8], [0.8, 0.01, 0.8], "#8FB8AE", "sans", undefined, null, undefined, F);
  const M = { c: "#F0C88C", k: "platre" as Fam, soubassement: { h: 1.3, c: "#B2663E", k: "bois" as Fam }, plinthe: "#7A4228" };
  bx(L, [0, H + 0.1, 0.9], [2 * X + 0.3, 0.2, 2 * Z + 2.2], "#F4E4C8", "platre", undefined, null, undefined, F); for (let i = 0; i < 6; i++) bx(L, [-5.4 + i * 2.16, H - 0.12, 0.9], [0.26, 0.26, 2 * Z + 2.0], "#8A5230", "bois", undefined, null, undefined, F);
  mur(L, [X, -Z], [-X, -Z], H, { ...M, cadre: "#7A4228", ouv: [{ d: 0.7, l: 3.1, h: 2.6, y: 1.2 }] }); mur(L, [-X, -Z], [-X, Z + 1], H, M); mur(L, [X, Z + 1], [X, -Z], H, M);
  // vitrine sur la rue
  bx(L, [X - 2.25, 2.5, -Z - 0.5], [3.4, 2.7, 0.05], "#CFE4EE", "lum", undefined, null, 0.8, F); for (let i = 0; i < 3; i++) bx(L, [X - 3.4 + i * 1.15, 1.9 + 0.3 * (i % 2), -Z - 0.4], [1.0, 1.5 + 0.6 * (i % 2), 0.06], ["#D98A78", "#7FAFC0", "#E8B45E"][i], "lum", undefined, null, 0.5, F); for (const x of [0.75, 2.25, 3.75]) bx(L, [X - x, 2.5, -Z], [0.1, 2.6, 0.16], "#7A4228", "bois", undefined, null, undefined, F);
  // enseigne, afficheur de tickets
  bx(L, [-2.7, 4.42, -Z + 0.24], [4.4, 0.98, 0.14], "#7A2E22", "bois", undefined, null, undefined, F); pq(L, [-2.7, 4.42, -Z + 0.32], [4.2, 0.84], texEnseigne("AU PAIN SALÉ", "#8E3426", "#FFE9BC", 1120, 224), { rug: 0.7, lum: 0.12 });
  // étagères à pain
  for (let k = 0; k < 3; k++) { bx(L, [-2.7, 1.75 + k * 0.78, -Z + 0.42], [4.2, 0.08, 0.6], "#8A5A34", "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 9; i++) { const x = -4.5 + i * 0.45; if (k === 1) cy(L, [x, 1.79 + k * 0.78 + 0.34, -Z + 0.42], [0.17, 0.78, 0.17], ["#D8963E", "#C88430"][i % 2], "beton", [0.16, 0, 0.1 * Math.sin(i)], null, undefined, F); else boule(L, [x, 1.79 + k * 0.78 + 0.13, -Z + 0.44], [0.42, 0.3, 0.42], ["#D8963E", "#B87430", "#E0A650"][(i + k) % 3], "beton"); } }
  // comptoir vitré
  const C = COMPTOIR; bx(L, [C.x - 0.5, 0.5, C.z], [4.6, 1.0, 1.0], "#9A5436", "bois", undefined, null, undefined, "comptoir"); bx(L, [C.x - 0.5, 1.66, C.z], [4.7, 0.1, 1.06], "#F4E6CC", "pierre", undefined, null, undefined, "comptoir"); bx(L, [C.x - 0.5, 1.31, C.z + 0.47], [4.56, 0.6, 0.05], "#CFE4EA", "verre", undefined, null, undefined, F);
  for (let i = 0; i < 9; i++) { const x = C.x - 2.5 + i * 0.5; cy(L, [x, 1.08, C.z + 0.2], [0.34, 0.13, 0.34], ["#E8B878", "#F2D8E0", "#7A4228"][i % 3], "beton", undefined, null, undefined, F); boule(L, [x, 1.19, C.z + 0.2], [0.24, 0.16, 0.24], ["#D8303A", "#F6EAD2", "#E8B45E"][i % 3], "lisse"); } for (let i = 0; i < 4; i++) bx(L, [C.x - 2.2 + i * 1.15, 0.5, C.z + 0.52], [0.9, 0.7, 0.05], "#B2663E", "bois", undefined, null, undefined, F);
  bx(L, [C.x - 2.3, 1.95, C.z - 0.1], [0.62, 0.5, 0.5], "#3E4A56", "tole", undefined, null, undefined, F); bx(L, [C.x - 2.3, 2.26, C.z - 0.12], [0.5, 0.2, 0.06], "#8FE0B0", "lum", undefined, null, 0.7, F);
  for (const x of [-3.7, -1.2, 2.6]) suspension(L, [x, 4.0, 0.3], H, "#C8503A", 0.8);
  // distributeur de tickets, porte-parapluie, paniers
  cy(L, [4.9, 0.8, -2.2], [0.12, 1.6, 0.12], "#7A8088", "metal", undefined, null, undefined, "borne"); bx(L, [4.9, 1.75, -2.2], [0.46, 0.5, 0.34], "#D8303A", "tole", undefined, null, undefined, F); for (const [x, z] of [[-5.6, 1.9], [-5.7, 2.9]]) { cy(L, [x, 0.4, z], [0.9, 0.8, 0.9], "#B88A4A", "laine", undefined, null, undefined, "panier"); for (let i = 0; i < 5; i++) cy(L, [x + 0.16 * Math.sin(i * 1.3), 1.05, z + 0.16 * Math.cos(i * 1.3)], [0.17, 1.1, 0.17], "#D8963E", "beton", [0.14 * Math.cos(i), 0, 0.14 * Math.sin(i)], null, undefined, F); }
  return L;
}

// ------------------------------------------------------------------ La chambre de Lila, le soir
export const LIT: V3 = [1.2, 0, -0.75];
function chambre(): ListeO {
  const L = liste(), X = 3.6, Z = 2.8, H = 4.6;
  sol(L, 0, 0, 2 * X, 2 * Z + 2, "#A8703E", "parquet"); const M = { c: "#4E6E9A", k: "papier" as Fam, plinthe: "#E8E0D0", soubassement: { h: 1.2, c: "#E6D9C0", k: "bois" as Fam } };
  bx(L, [0, H + 0.1, 0.6], [2 * X + 0.3, 0.2, 2 * Z + 1.6], "#E8DCC8", "platre", undefined, null, undefined, F);
  mur(L, [X, -Z], [-X, -Z], H, { ...M, cadre: "#F2EAD8", ouv: [{ d: 4.45, l: 1.9, h: 2.0, y: 1.6 }] }); mur(L, [-X, -Z], [-X, Z + 1], H, M); mur(L, [X, Z + 1], [X, -Z], H, M);
  for (const x of [-1.8, -0.9 - 0.85 + 0.0, -2.75]) void x; for (const x of [-2.75, -1.8, -0.85]) bx(L, [x, 2.6, -Z], [0.09, 2.0, 0.12], "#F2EAD8", "bois", undefined, null, undefined, F); bx(L, [-1.8, 2.62, -Z], [1.9, 0.08, 0.12], "#F2EAD8", "bois", undefined, null, undefined, F);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [-1.8 + s * (1.12 + i * 0.15), 2.5, -Z + 0.28 + 0.05 * (i % 2)], [0.18, 2.7, 0.1], i % 2 ? "#C8503A" : "#D8624A", "tissu", undefined, null, undefined, F);
  const Q = repere([LIT[0] + 0.4, 0, -1.05], -PI / 2); lit(L, Q, [2.2, 3.7], "#8A5A34", "#F2ECE0", "#E8A03A", 0.72); tapis(L, [-0.6, 0, 1.0], [2.6, 1.7], "#2E7A8A", "#F2D8A0");
  // le portrait de mamie, la vague, les cartes postales
  affiche(L, [0.35, 2.9, -Z + 0.17], 0, [0.9, 1.08], texMamie(), 0.04); affiche(L, [1.75, 3.0, -Z + 0.17], 0, [1.2, 0.84], texDessin(), -0.05); for (let i = 0; i < 4; i++) affiche(L, [2.75 + 0.05 * (i % 2), 3.4 - i * 0.42, -Z + 0.17], 0, [0.46, 0.32], texEnseigne(["BISOUS", "DE LÀ-BAS", "TA MAMIE", "À BIENTÔT"][i], ["#F2B83A", "#7FB8C8", "#E88A78", "#A9C08A"][i], "#22303A", 460, 320), 0.05 * (i % 2 ? 1 : -1));
  // table de nuit, lampe, téléphone, coquillages
  commode(L, repere([-0.55, 0, -2.3], 0), [1.0, 1.1, 0.8], "#7A4A2A", 2); cy(L, [-0.8, 1.32, -2.4], [0.14, 0.42, 0.14], "#E8DCC4", "lisse", undefined, null, undefined, F); cy(L, [-0.8, 1.68, -2.4], [0.5, 0.42, 0.5], "#FFD08A", "lum", undefined, null, 1.15, F);
  bx(L, [X - 0.5, 1.5, 1.5], [0.7, 0.1, 1.5], "#8A5A34", "bois", undefined, null, undefined, F); plante(L, [-X + 0.55, 0, -2.0], 1.4, 0, "#C86A3E", 2); pileLivres(L, [-0.25, 1.14, -2.2], 3, 5); for (let i = 0; i < 9; i++) boule(L, [-X + 0.4 + i * 0.86, H - 0.7 - 0.12 * Math.sin((i * PI) / 4), -Z + 0.3], 0.13, ["#FFD27A", "#FF9A6A", "#FFE9B0"][i % 3], "lum", null, 1.3);
  return L;
}
// ------------------------------------------------------------------ La jetée de ses six ans : du bois, et rien autour
export const JETEE = { y: 0.9, z: 0 };
function jetee(): ListeO {
  const L = liste(); for (let i = 0; i < 44; i++) bx(L, [0, JETEE.y - 0.06, JETEE.z - 0.17 - i * 0.36], [2.5, 0.12, 0.33], nuance("#A88460", 0.86 + 0.26 * alea(i)), "bois", [0, 0.01 * (alea(i * 3) - 0.5), 0], null, undefined, F);
  bx(L, [0, JETEE.y - 0.13, -8], [2.4, 0.14, 15.9], "#5E4630", "bois", undefined, null, undefined, "sol");
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { cy(L, [s * 1.2, 0.1, -0.4 - i * 2.9], [0.3, 2.7, 0.3], "#6A4E38", "bois", undefined, null, undefined, "pieu"); boule(L, [s * 1.2, 1.46, -0.4 - i * 2.9], [0.34, 0.16, 0.34], "#8A6A4E", "bois"); if (i < 5) cable(L, [s * 1.2, 1.3, -0.4 - i * 2.9], [s * 1.2, 1.3, -3.3 - i * 2.9], 0.24, 0.07, "#D8C8A0", 6); }
  bx(L, [0, JETEE.y - 0.32, -8], [0.05 * 2, 0.3, 15.4], "#6A4E38", "bois", undefined, null, undefined, F); botte(L, [-0.8, JETEE.y, -1.9], "#D8303A", 0.4); return L;
}
const M = new Map<string, ListeO>();
export function fixe(ou: string): ListeO { let l = M.get(ou); if (!l) M.set(ou, (l = ({ ville, plage: plageSeule, voisin, boulangerie, chambre, jetee } as Record<string, () => ListeO>)[ou]())); return l; }

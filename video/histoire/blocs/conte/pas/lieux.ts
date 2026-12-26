/** « Les pas de mon frère » — les lieux fixes. PUR. Le sable et l'eau sont des maillages (Sable.tsx, Eau.tsx) ; ici, les croquis et la physique en ont une version en blocs, sous le nom « sable ». */
import { fenetre, lampadaire, maison, mur, nuance, pancarte, repere } from "../atelier/decors";
import { bx, cable, cy, liste, pq, tube, type ListeO } from "../atelier/dessin";
import { PI, PORTE_Z, alea, ligne, tr, type Lieu, type V3 } from "./histoire";
import { NON, b0, boule, c0, cabineRayee, oyats, phare } from "./objets";
import { relief } from "./sable";
import { texCadran, texEnfant, texEnseigne, texRegle } from "./toile";

const F = NON;
/** L'école, façade vers +z (z = 0 au ras du mur) : crème, porte bleue, un clocheton. `ouverte` : le trou de la porte est vrai (la porte est dessinée à part). */
export const ECOLE = { l: 13, h: 6.4, p: 7, pl: 2.1, ph: 3.5 } as const;
export function ecole(L: ListeO, p: V3, ry: number, ouverte: boolean, e = 1): void {
  const { l, h, p: pr, pl, ph } = ECOLE, M = repere(p, ry, e), C = "#F6E4C2";
  if (!ouverte) { bx(L, [0, h / 2, -pr / 2], [l, h, pr], C, "platre", undefined, M, undefined, "ecole"); b0(L, [0, ph / 2, 0.05], [pl, ph, 0.12], "#1F5FAE", "bois", undefined, M); for (const y of [0.95, 2.55]) for (const x of [-0.46, 0.46]) b0(L, [x, y, 0.13], [0.66, 1.2, 0.06], "#3E82D0", "bois", undefined, M); }
  b0(L, [0, 0.4, 0.03], [l + 0.12, 0.8, 0.1], "#D8A878", "pierre", undefined, M); if (ouverte) { b0(L, [0, 0.4, 0.05], [pl, 0.8, 0.11], C, "platre", undefined, M); L.b.pop(); }
  for (const q of [-1, 1]) { b0(L, [0, h + 1.34, -pr / 2 + q * 1.95], [l + 0.8, 0.22, 4.75], "#C8583E", "beton", [q * 0.62, 0, 0], M); for (let i = 0; i < 5; i++) b0(L, [0, h + 0.42 + 0.5 * i, -pr / 2 + q * (3.5 - 0.7 * i)], [l + 0.82, 0.07, 0.12], "#A84430", "beton", [q * 0.62, 0, 0], M); }
  for (const s of [-1, 1]) b0(L, [s * (pl / 2 + 0.14), ph / 2, 0.07], [0.26, ph + 0.1, 0.24], "#FFF9EE", "pierre", undefined, M); b0(L, [0, ph + 0.18, 0.07], [pl + 0.62, 0.32, 0.26], "#FFF9EE", "pierre", undefined, M); b0(L, [0, 0.03, 0.55], [pl + 1.0, 0.1, 1.0], "#CDBFA8", "pierre", undefined, M);
  b0(L, [0, 4.72, 0.06], [4.3, 1.04, 0.1], "#1F5FAE", "bois", undefined, M); pq(L, [0, 4.72, 0.115], [4.2, 1.0], texEnseigne("ÉCOLE", "#1F5FAE"), { M, rug: 0.7 });
  for (const x of [-4.6, -2.7, 2.7, 4.6]) { b0(L, [x, 2.7, 0.03], [1.36, 1.9, 0.1], "#8EC4E8", "lisse", undefined, M); for (const [dx, dy, a, b] of [[0, 0, 0.09, 1.9], [0, 0, 1.36, 0.09], [-0.7, 0, 0.12, 2.06], [0.7, 0, 0.12, 2.06], [0, 1.0, 1.5, 0.13]]) b0(L, [x + dx, 2.7 + dy, 0.09], [a, b, 0.1], "#FFFFFF", "bois", undefined, M); b0(L, [x, 1.64, 0.2], [1.6, 0.14, 0.36], "#FFF9EE", "pierre", undefined, M); pq(L, [x + (x > 0 ? 0.33 : -0.33), 2.24, 0.1], [0.56, 0.56], texEnfant(Math.round(x * 10) + 60), { M, rug: 0.9 }); }
  // clocheton
  b0(L, [0, h + 2.6, -pr / 2], [1.5, 1.5, 1.5], "#FFF9EE", "platre", undefined, M); for (const x of [-0.58, 0.58]) for (const z of [-0.58, 0.58]) b0(L, [x, h + 4.0, -pr / 2 + z], [0.18, 1.5, 0.18], "#FFF9EE", "bois", undefined, M); for (let i = 0; i < 4; i++) b0(L, [0, h + 4.85 + i * 0.3, -pr / 2], [1.9 - i * 0.46, 0.32, 1.9 - i * 0.46], "#C8583E", "beton", undefined, M);
}
/** Là où la cloche se balance (repère de l'école). */
export const CLOCHE: V3 = [0, ECOLE.h + 4.35, -ECOLE.p / 2];
export const ECOLE_LOIN: V3 = [ligne(-66), 0.9, -67.5];

const COUL = ["#F2A07A", "#F6D27A", "#8FC0D8", "#E88A86", "#B8D09A", "#F0E0C0", "#C8A8D8"];
/** La plage : cabines rayées à droite, dunes, digue et maisons claires au bout (z > 0), phare au large, l'école de l'autre côté. */
function plage(L: ListeO, o: { sud?: boolean; nord?: boolean } = {}): void {
  // le sable (croquis, physique)
  bx(L, [-20, -0.15, -20], [60, 0.3, 150], "#E2B47C", "sans", undefined, null, undefined, "sable"); for (let i = 0; i < 6; i++) bx(L, [12 + i * 4, relief(12 + i * 4, 0) - 0.5, -20], [4, 1, 150], nuance("#E8BE88", 1 + 0.02 * i), "sans", undefined, null, undefined, "sable");
  // cabines
  for (let i = 0; i < 11; i++) { const z = 9 - i * 5.4 + 0.5 * alea(i), x = 13.2 + 0.7 * alea(i * 3); cabineRayee(L, [x, relief(x, z) - 0.1, z], -PI / 2 + 0.12 * (alea(i * 7) - 0.5), ["#E2503A", "#2E7AB8", "#F2B632", "#2F9A7A", "#D86A9A"][i % 5], i === 4); }
  for (let i = 0; i < 26; i++) { const z = 13 - i * 3.1, x = 18 + 4 * alea(i * 3); boule(L, [x, relief(x, z) - 0.3, z], [7 + 3 * alea(i), 2.4 + 1.4 * alea(i * 5), 6], ["#EBCB96", "#E4C08A", "#F0D4A4"][i % 3], "sans"); oyats(L, x - 2.6 + 1.6 * alea(i * 11), relief(x - 2, z) + 0.5, z + alea(i) * 2, 9, 0, i * 3, 0.7); }
  if (o.sud !== false) {
    for (let i = 0; i < 9; i++) bx(L, [-24 + i * 6, 1.25, 20.4], [6.02, 2.7, 1.2], i % 2 ? "#D0C0AC" : "#C8B6A0", "pierre", undefined, null, undefined, "digue"); for (let i = 0; i < 9; i++) b0(L, [-24 + i * 6, 2.68, 20.3], [6.04, 0.2, 1.5], "#EADFCC", "pierre"); for (let i = 0; i < 28; i++) c0(L, [-26 + i * 2, 3.2, 20.0], [0.07, 0.95, 0.07], "#FFFFFF", "metal"); for (let i = 0; i < 9; i++) for (const y of [3.3, 3.68]) b0(L, [-24 + i * 6, y, 20.0], [6.0, 0.07, 0.07], "#FFFFFF", "metal");
    for (let i = 0; i < 7; i++) { const l = 5.2 + 1.4 * alea(i), h = 5.4 + 2.6 * alea(i * 3); maison(L, repere([-21 + i * 7.2, 2.4, 25 + 1.2 * alea(i * 5)], PI), { l, h, p: 5, c: COUL[i % 7], toit: i % 2 ? "#B8523C" : "#6E7E92", volets: ["#2E6E8E", "#FFFFFF", "#4E8E6A"][i % 3], porte: ["#2E5E9A", "#B8402E", "#3E7A5A"][i % 3], lum: (k) => ((k + i) % 3 === 0 ? 0.35 : 0) }); }
    phare(L, [-30, -0.2, 34], 13);
  }
  if (o.nord !== false) { ecole(L, ECOLE_LOIN, 0.02, false, 1); for (let i = 0; i < 9; i++) { const a = i * 1.1; boule(L, [ECOLE_LOIN[0] + (i % 2 ? 1 : -1) * (9 + 4.5 * (i >> 1)), 0.3, -72 - 3 * Math.sin(a)], [13, 4.6 + 2 * Math.sin(a), 8], i % 3 ? "#DDBF8C" : "#9CAE72", "sans"); } phare(L, [-34, -0.2, -88], 15); }
  for (const [x, z] of [[-9.5, -13], [-12.4, -30], [6.2, 6], [5.4, -19]] as Array<[number, number]>) for (let i = 0; i < 4; i++) boule(L, [x + Math.sin(i * 2.1) * 0.55, 0.05, z + Math.cos(i * 1.7) * 0.5], [0.7 + 0.5 * alea(i + x), 0.5 + 0.3 * alea(i * 3 + x), 0.7], i % 2 ? "#8A7E7C" : "#9C8E88", "pierre");
  for (let i = 0; i < 22; i++) { const x = 2.7 + 4.6 * alea(i * 3 + 1), z = 8 - 34 * alea(i * 7 + 2); if (i % 3) boule(L, [x, 0.03, z], [0.2, 0.09, 0.16], ["#FFF4E4", "#F2B8A0", "#E8D0B0"][i % 3], "lisse"); else for (let k = 0; k < 5; k++) b0(L, [x + Math.sin(k * 1.2566) * 0.1, 0.03, z + Math.cos(k * 1.2566) * 0.1], [0.07, 0.05, 0.2], "#F08A4A", "mat", [0, k * 1.2566, 0]); }
}
export const PANNEAU: V3 = [0.98, 0, -0.75];
/** L'esplanade : dalles sablées entre les maisons claires ; à droite la mer. */
function ville(L: ListeO): void {
  bx(L, [0, -0.15, 0], [46, 0.3, 40], "#E2B884", "sans", undefined, null, undefined, "sable");
  const M: Array<[number, number, number, string, string, string, string]> = [[-10.4, 6.4, 6.8, "#F2A07A", "#B8523C", "POSTE", "#8A3E6A"], [-3.4, 6.8, 7.6, "#F6E0B4", "#6E7E92", "LACETS & CIE", "#2F7A6A"], [3.8, 6.8, 6.6, "#9CC8DA", "#B8523C", "SEMELLES NEUVES", "#C8402E"], [10.8, 6.4, 7.8, "#F0B0A0", "#6E7E92", "BAINS", "#2E6EA8"]];
  M.forEach(([x, l, h, c, t, ens, ce], i) => { const Q = repere([x, 0, -8.6], 0); maison(L, Q, { l, h, p: 6, c, toit: t, volets: ["#2E6E8E", "#4E8E6A", "#FFFFFF", "#2E6E8E"][i], porte: ["#2E5E9A", "#B8402E", "#3E7A5A", "#7A4A8A"][i], lum: (k) => (k % 3 === 0 ? 0.3 : 0) }); b0(L, [0, 3.95, 0.22], [4.5, 0.86, 0.14], ce, "bois", undefined, Q); pq(L, [0, 3.95, 0.3], [4.4, 0.8], texEnseigne(ens, ce, "#FFFFFF", 0.182), { M: Q, rug: 0.7 }); for (let k = 0; k < 6; k++) b0(L, [-1.9 + k * 0.76, 3.3, 0.72], [0.76, 0.07, 1.1], k % 2 ? "#FFFFFF" : ce, "tissu", [0.32, 0, 0], Q); });
  for (const x of [-6.9, 0.2, 7.4]) { lampadaire(L, [x, 0, -7.75], 0, 0, 5.2); } for (let i = 0; i < 3; i++) cable(L, [-6.9 + i * 7.1 - 0.1, 5.2, -7.75], [0.2 + i * 7.1, 5.2, -7.75], 0.7, 0.03, "#5A4A40", 8).forEach((p, k) => { if (k % 2) b0(L, [p[0], p[1] - 0.22, p[2]], [0.34, 0.4, 0.02], ["#E2503A", "#F2B632", "#2E7AB8", "#2F9A7A"][(k + i) % 4], "tissu", [0, 0, 0.1]); });
  for (const [x, z] of [[-5.9, -7.6], [6.1, -7.6], [1.3, -7.7]] as Array<[number, number]>) { cy(L, [x, 0.4, z], [0.8, 0.8, 0.8], "#C86A3E", "beton", undefined, null, undefined, "pot"); for (let i = 0; i < 9; i++) boule(L, [x + 0.3 * Math.sin(i * 2.4), 1.0 + 0.16 * (i % 3), z + 0.3 * Math.cos(i * 2.4)], 0.42, ["#4E8E4A", "#5E9E56", "#F28AA0"][i % 3], "herbe"); }
}
/** Le panneau de la règle, planté au milieu de l'esplanade. */
function panneau(L: ListeO): void {
  const P = PANNEAU, Q = repere(P, -0.16); for (const x of [-0.72, 0.72]) cy(L, [x, 1.75, -0.08], [0.13, 3.5, 0.13], "#6A6E76", "metal", undefined, Q, undefined, "poteau"); bx(L, [0, 2.86, 0], [2.02, 2.4, 0.1], "#E8E4DA", "tole", undefined, Q, undefined, "panneau"); pq(L, [0, 2.86, 0.056], [1.92, 2.3], texRegle(), { M: Q, rug: 0.5 }); for (let i = 0; i < 5; i++) boule(L, [P[0] - 0.7 + (i % 2) * 1.44 + 0.1 * Math.sin(i), 0.05, P[2] + 0.1 * Math.cos(i)], [0.44, 0.22, 0.4], "#EBCB96", "sans");
}
/** Le toit : le faîte est à y = 0, le long de x ; deux pans de tuiles ; les toits voisins, la mer. */
export const PENTE = 0.72;
function toit(L: ListeO): void {
  const T1 = "#C8583E"; for (const q of [-1, 1]) { bx(L, [0, -2.62, q * 2.86], [15, 0.24, 7.9], T1, "beton", [q * PENTE, 0, 0], null, undefined, "toit"); for (let r = 0; r < 12; r++) { const s = 0.36 + r * 0.6, y = -s * Math.sin(PENTE) - 0.02, z = q * s * Math.cos(PENTE); for (let i = 0; i < 24; i++) b0(L, [-6.9 + i * 0.6 + (r % 2) * 0.3, y + 0.05, z], [0.54, 0.08, 0.64], nuance(T1, 0.84 + 0.3 * alea(i * 7 + r * 13 + q)), "beton", [q * (PENTE - 0.08), 0, 0]); } }
  for (let i = 0; i < 13; i++) bx(L, [-7.2 + i * 1.2, -0.12, 0], [1.16, 0.24, 0.5], i % 2 ? "#B04A34" : "#BC5238", "beton", undefined, null, undefined, "faite");
  bx(L, [-3.3, 0.6, -0.7], [1.1, 3.0, 1.0], "#B4604A", "brique", undefined, null, undefined, "cheminee"); b0(L, [-3.3, 2.16, -0.7], [1.34, 0.22, 1.24], "#E8DCC8", "pierre"); for (const x of [-3.55, -3.05]) c0(L, [x, 2.5, -0.7], [0.3, 0.6, 0.3], "#C8683E", "beton");
  for (let i = 0; i < 9; i++) { const l = 5 + 2 * alea(i), z = -13 - 7 * (i % 3) - 2 * alea(i * 3); maison(L, repere([-17 + i * 4.6, -10.5 + 2 * alea(i * 5), z], 0.2 * (alea(i) - 0.5)), { l, h: 6 + 2 * alea(i * 7), p: 5, c: COUL[(i * 3) % 7], toit: ["#B8523C", "#6E7E92", "#C8784E"][i % 3], volets: "#FFFFFF", porte: "#2E5E9A" }); }
  bx(L, [0, -10.6, -150], [420, 0.3, 230], "#3E92B8", "sans", undefined, null, undefined, F); for (let i = 0; i < 14; i++) b0(L, [-60 + i * 9 + 5 * alea(i), -10.35, -52 - 9 * i], [14 + 8 * alea(i * 3), 0.1, 0.5], "#CFEAF0", "sans"); phare(L, [15, -10.4, -46], 12); bx(L, [0, -10.8, -20], [90, 0.4, 44], "#E2B884", "sans", undefined, null, undefined, F);
}
/** L'arrêt du bus, au bord de la plage. */
function quai(L: ListeO): void {
  bx(L, [0, -0.15, 4.2], [40, 0.3, 11.2], "#E4D6BE", "pave", undefined, null, undefined, "trottoir"); bx(L, [0, -0.33, -4.4], [60, 0.3, 6.1], "#6A6E78", "beton", undefined, null, undefined, "route"); b0(L, [0, -0.09, -1.42], [40, 0.22, 0.24], "#F2EBDC", "pierre"); for (let i = 0; i < 12; i++) b0(L, [-22 + i * 4, -0.17, -6.1], [2, 0.03, 0.16], "#FFFFFF", "sans");
  for (let i = 0; i < 9; i++) bx(L, [-24 + i * 6, 0.35, -8.1], [6.02, 1.1, 0.7], i % 2 ? "#D0C0AC" : "#C8B6A0", "pierre", undefined, null, undefined, "muret"); bx(L, [0, -0.6, -24], [90, 0.3, 32], "#E8C48E", "sans", undefined, null, undefined, F); bx(L, [0, -0.62, -140], [420, 0.4, 206], "#4C9CBE", "sans", undefined, null, undefined, F); for (let i = 0; i < 12; i++) b0(L, [-50 + i * 9 + 5 * alea(i), -0.36, -40 - 6 * i], [12 + 8 * alea(i * 3), 0.06, 0.5], "#DCF0F2", "sans"); phare(L, [-15, -0.6, -52], 13);
  for (let i = 0; i < 5; i++) cabineRayee(L, [6.5 + i * 3.3, -0.55, -15 - 1.4 * i], 0.1, ["#E2503A", "#2E7AB8", "#F2B632", "#2F9A7A", "#D86A9A"][i]);
  const x = -2.35, z = -0.75; cy(L, [x, 1.9, z], [0.12, 3.8, 0.12], "#2F6FB0", "metal", undefined, null, undefined, "poteau"); b0(L, [x, 3.55, z + 0.02], [1.5, 0.96, 0.1], "#2F6FB0", "tole"); pq(L, [x, 3.55, z + 0.075], [1.42, 0.88], texEnseigne("PLAGE", "#2F6FB0", "#FFFFFF", 0.62), { rug: 0.6 });
}
/** L'entrepôt, la nuit : rayonnages, néons pendus au plafond, une grande horloge. */
export const HORLOGE: V3 = [-0.75, 6.0, -5.84];
function entrepot(L: ListeO): void {
  const X = 7.4, Z = -6, Y = 11; bx(L, [0, -0.15, 2], [2 * X, 0.3, 17], "#7E8694", "beton", undefined, null, undefined, "sol"); mur(L, [X, Z], [-X, Z], Y, { c: "#5E7290", k: "tole", soubassement: { h: 1.4, c: "#D8A02E", k: "tole" } }); mur(L, [-X, Z], [-X, 10], Y, { c: "#56698A", k: "tole" }); mur(L, [X, 10], [X, Z], Y, { c: "#56698A", k: "tole" }); bx(L, [0, Y + 0.1, 2], [2 * X, 0.2, 17], "#3E4A62", "tole", undefined, null, undefined, "plafond"); for (let i = 0; i < 4; i++) b0(L, [0, Y - 0.35, -4.6 + i * 3.6], [2 * X, 0.5, 0.35], "#2E3850", "metal");
  for (const s of [-1, 1]) for (let k = 0; k < 3; k++) { const x = s * 5.5, z = -4.4 + k * 3.5; for (const dx of [-1.1, 1.1]) for (const dz of [-1.5, 1.5]) bx(L, [x + dx, 3.6, z + dz], [0.14, 7.2, 0.14], "#E2703A", "metal", undefined, null, undefined, "rack"); for (let e = 0; e < 4; e++) { bx(L, [x, 0.3 + e * 1.95, z], [2.4, 0.12, 3.2], "#C85A2A", "metal", undefined, null, undefined, "rack"); for (let i = 0; i < 4; i++) { const g = k * 31 + e * 7 + i + (s > 0 ? 100 : 0), h = 0.7 + 0.8 * alea(g); if (alea(g * 3) > 0.18) { bx(L, [x + (i % 2 ? 0.55 : -0.55), 0.37 + e * 1.95 + h / 2, z + (i > 1 ? 0.75 : -0.75)], [0.98, h, 1.3], ["#C89A62", "#B88850", "#D8AC72"][g % 3], "papier", [0, 0.12 * (alea(g) - 0.5), 0], null, undefined, "carton"); b0(L, [x + (i % 2 ? 0.55 : -0.55), 0.375 + e * 1.95 + h, z + (i > 1 ? 0.75 : -0.75)], [0.16, 0.012, 1.3], "#EAD8B0", "lisse"); } } } }
  for (const z of [-3.6, 0.2, 4]) for (const x of [-2.1, 2.1]) { b0(L, [x, 7.4, z], [0.34, 0.14, 2.9], "#EEF2F6", "metal"); b0(L, [x, 7.3, z], [0.16, 0.08, 2.7], "#E4F2FF", "lum", undefined, null, 1.7); for (const q of [-1.2, 1.2]) tube(L, [x, 7.46, z + q], [x, Y, z + q], 0.03, "#2A3040", "metal"); }
  cy(L, HORLOGE, [2.5, 0.16, 2.5], "#20242E", "metal", [PI / 2, 0, 0], null, undefined, F); pq(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.09], [2.26, 2.26], texCadran(), { alpha: true, brut: 0.86 }); const a = (h: number, l: number, w: number, dz: number) => { b0(L, [HORLOGE[0] + Math.sin(h) * l * 0.42, HORLOGE[1] + Math.cos(h) * l * 0.42, HORLOGE[2] + dz], [w, l, 0.03], "#14161C", "mat", [0, 0, -h]); }; a((5 / 12) * 2 * PI, 0.62, 0.12, 0.13); a(0, 0.94, 0.08, 0.16); boule(L, [HORLOGE[0], HORLOGE[1], HORLOGE[2] + 0.16], 0.16, "#DA2F2A", "lisse");
}
/** Devant l'école : la façade, la plage derrière nous ; par la porte ouverte, le couloir et ses manteaux. */
function devantEcole(L: ListeO): void {
  const Z = PORTE_Z, { l, h, pl, ph } = ECOLE; bx(L, [0, -0.15, 18], [90, 0.3, 44], "#E2B47C", "sans", undefined, null, undefined, "sable"); bx(L, [0, -0.15, -8], [30, 0.3, 8.6], "#C8A06C", "parquet", undefined, null, undefined, "sol"); for (let i = 0; i < 8; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) b0(L, [-1.75 + i * 0.5, 0.006, -4.1 - j * 0.5], [0.5, 0.012, 0.5], "#F2E6CC", "sans");
  // le mur de façade percé, puis tout ce qui l'habille
  mur(L, [-l / 2, Z - 0.16], [l / 2, Z - 0.16], h, { c: "#F6E4C2", k: "platre", ep: 0.3, ouv: [{ d: (l - pl) / 2, l: pl, h: ph }] }); const S = liste(); ecole(S, [0, 0, Z], 0, true); S.b.forEach((q) => { const e = q.m.elements; if (q.c === "#D8A878") return; if (e[13] < 0.5 && Math.abs(e[12]) < 0.1 && e[14] < Z + 0.2) return; L.b.push(q); }); L.p.push(...S.p); L.s.push(...S.s); for (const s of [-1, 1]) b0(L, [s * (pl / 2 + (l - pl) / 4), 0.4, Z + 0.03], [(l - pl) / 2, 0.8, 0.1], "#D8A878", "pierre");
  // le couloir (vu de l'intérieur) : murs jusqu'à 11 m, plafond, patères
  for (const s of [-1, 1]) { mur(L, s > 0 ? [2, Z - 0.32] : [-2, -12.2], s > 0 ? [2, -12.2] : [-2, Z - 0.32], 11, { c: "#BFDCE8", k: "platre", soubassement: { h: 1.5, c: "#F2C872", k: "bois" }, plinthe: "#8A5A34" }); b0(L, [s * 1.84, 2.3, -7], [0.08, 0.16, 5.2], "#8A5A34", "bois"); for (let i = 0; i < 6; i++) { const z = -4.9 - i * 0.82, c = ["#E2503A", "#2E7AB8", "#F2B632", "#2F9A7A", "#D86A9A", "#8A5AC8"][(i + (s > 0 ? 2 : 0)) % 6]; boule(L, [s * 1.74, 2.3, z], 0.1, "#F2C14A", "metal"); b0(L, [s * 1.68, 1.72, z], [0.2, 1.0, 0.5], c, "tissu", [0, 0, 0]); b0(L, [s * 1.66, 1.8, z + 0.28], [0.17, 0.72, 0.16], nuance(c, 0.88), "tissu", [0.08, 0, 0]); } pq(L, [s * 1.845, 3.5, -5.6], [1.0, 1.0], texEnfant(s > 0 ? 4 : 6), { r: [0, -s * PI / 2, 0], rug: 0.9 }); pq(L, [s * 1.845, 3.5, -7.4], [1.0, 1.0], texEnfant(s > 0 ? 9 : 8), { r: [0, -s * PI / 2, 0], rug: 0.9 }); }
  bx(L, [0, 11.1, -7.9], [4.3, 0.2, 8.8], "#E8E0CC", "platre", undefined, null, undefined, F); b0(L, [0, 7.4, Z - 0.36], [4, 7.6, 0.1], "#BFDCE8", "platre"); for (const s of [-1, 1]) b0(L, [s * 1.52, 1.75, Z - 0.36], [0.94, 3.7, 0.1], "#BFDCE8", "platre");
  // la plage, derrière : la mer, les cabines, le phare
  for (let i = 0; i < 6; i++) { const z = 10 + i * 4.6; cabineRayee(L, [10.5 + 0.7 * alea(i), 0, z], -PI / 2 - 0.35, ["#2E7AB8", "#F2B632", "#2F9A7A", "#E2503A", "#D86A9A", "#2E7AB8"][i]); } for (let i = 0; i < 9; i++) { boule(L, [15 + 3 * alea(i), 0.2, 6 + i * 4.4], [8, 3.2 + alea(i * 3), 6], i % 2 ? "#EBCB96" : "#E4C08A", "sans"); oyats(L, 9.3 + 1.2 * alea(i * 5), 0.1, 6 + i * 3.8, 9, 0, i * 3, 0.6); }
  phare(L, [-22, -0.2, 58], 14); for (let i = 0; i < 7; i++) maison(L, repere([-14 + i * 6.6, 1.2, 62], PI), { l: 5.6, h: 6 + 2 * alea(i), p: 5, c: COUL[i % 7], toit: i % 2 ? "#B8523C" : "#6E7E92", volets: "#FFFFFF", porte: "#2E5E9A" });
}
const memo = new Map<string, ListeO>();
/** `blocs` : avec le sable et les empreintes en boîtes (croquis, physique). */
export function fixe(ou: Lieu, blocs = true): ListeO {
  const cle = `${ou}|${blocs}`; let L = memo.get(cle); if (L) return L; L = liste();
  switch (ou) { case "affiche": ville(L); panneau(L); break; case "ville": ville(L); break; case "toit": toit(L); break; case "quai": quai(L); break; case "entrepot": entrepot(L); break; case "ecole": devantEcole(L); break; case "vague": plage(L, { sud: false }); break; case "bouton": case "finale": plage(L); break; default: plage(L); }
  if (!blocs) L.b = L.b.filter((q) => q.nom !== "sable");
  memo.set(cle, L); return L;
}
void fenetre; void pancarte; void tr;

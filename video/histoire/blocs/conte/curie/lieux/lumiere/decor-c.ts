/**
 * Lieu « lumiere », décor 3 : la grande porte de Varsovie (importée telle quelle) et, derrière, la RUE DU NOM : façades, plaques, tableaux noirs, cahiers sur
 * un fil, dans toutes les écritures, jusqu'à la colline. Façade z = 0 ; la rue du nom s'étend vers -z, sol à y = 0,6. Chaque nom s'allume à son tour. PUR.
 */
import type * as THREE from "three";
import { maison, repere } from "../../../atelier/decors";
import { facade, solPorte } from "../varsovie/porte";
import { PI, alea, bx, cy, k01, liste, mel, nuance, pq, sp, tr, tube, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texCahier, texCraie, texEnseigne, texTableau, type Enseigne } from "./toile";

/** Hauteur du sol : marches et parvis devant, rue du nom à 0,6 derrière. */
export const solRue = (x: number, z: number): number => (z < 0 ? 0.6 : solPorte(x, z));
export const Y = 0.6, MARIA_Z = -24;
/** Montée de la colline au loin. */
const relief = (z: number) => Y + Math.max(0, -z - 62) * 0.2;

type Nom = { M: M4; l: number; h: number; tex: () => THREE.Texture; z: number; g: number; alpha?: boolean };
export const NOMS: Nom[] = [];
const ens = (l: string[], s: Enseigne["s"]) => () => texEnseigne({ l, s });
/** Plaque sur sa planche : déclare la texture (allumée plus tard) et dessine le support. */
const COINS: Array<{ M: M4; l: number; h: number; c: string }> = [];
const plaque = (p: V3, l: number, h: number, tex: () => THREE.Texture, c = "#6E4A34", ry = 0, r: V3 = [0, ry, 0]) => { const M = tr(null, p, r); COINS.push({ M, l, h, c }); NOMS.push({ M: tr(M, [0, 0, 0.065]), l, h, tex, z: p[2], g: NOMS.length }); };
const ECRITURES: Array<[string, boolean]> = [["Мария Кюри", true], ["玛丽·居里", true], ["ماري كوري", false], ["Μαρί Κιουρί", true], ["マリ・キュリー", true], ["마리 퀴리", true], ["मैरी क्यूरी", false], ["מארי קירי", false]];
const LIEUX: Array<[string[], Enseigne["s"]]> = [[["ÉCOLE", "MARIE CURIE"], "creme"], [["RUE", "MARIE CURIE"], "email"], [["LYCÉE", "MARIE CURIE"], "nuit"], [["SCHOOL", "MARIE CURIE"], "brique"], [["BIBLIOTHÈQUE", "MARIE CURIE"], "prune"], [["PLACE", "MARIE CURIE"], "email"], [["ESCUELA", "MARIE CURIE"], "creme"], [["SZKOŁA", "MARIA SKŁODOWSKA-CURIE"], "nuit"], [["COLLÈGE", "MARIE CURIE"], "brique"], [["SCUOLA", "MARIE CURIE"], "prune"], [["AVENUE", "MARIE CURIE"], "email"], [["SCHULE", "MARIE CURIE"], "creme"]];
/** Tableaux noirs de la rue : [x, z, nom, séparé]. Un enfant se tient à côté de chacun. */
export const TABLEAUX: Array<[number, number, string, boolean]> = [[-3.5, -12.2, "Marie Curie", true], [3.5, -15.2, "Мария Кюри", true], [-3.6, -19.4, "玛丽·居里", true], [3.7, -29.5, "ماري كوري", false], [-3.7, -32, "Marie Curie", true]];
{
  // enseignes en drapeau, des deux côtés, à des hauteurs différentes
  for (let i = 0; i < 7; i++) for (const s of [-1, 1] as const) {
    const k = i * 2 + (s > 0 ? 1 : 0), z = -5.2 - i * 7.8 - (s > 0 ? 2.6 : 0), [l, st] = LIEUX[k % 12], [n] = ECRITURES[k % 8];
    plaque([s * 4.95, 4.7 + 0.9 * (i % 2), z], 2.7, 1.35, ens(l, st), "#5A3A2A"); plaque([s * 5.05, 7.3 + 0.7 * ((i + 1) % 2), z - 2.2], 2.5, 0.625, ens([n], (["nuit", "brique", "email", "prune"] as const)[k % 4]), "#5A3A2A");
    plaque([s * 6.28, 3.95, z - 1.4], 3.4, 0.85, ens([k % 3 ? "MARIE CURIE" : n], k % 2 ? "pierre" : "creme"), "#8E7E62", -s * PI / 2);
  }
  // grands bandeaux au-dessus de la rue
  for (const [z, y, l] of [[-8.5, 7.3, "MARIE CURIE"], [-37, 6.3, "MARIE CURIE"], [-58, 7.6, "MARIE CURIE"]] as Array<[number, number, string]>) plaque([0, y, z], 6.4, 1.6, ens([l], z === -37 ? "email" : "nuit"), "#4A3228");
  for (const [x, z, n, q] of TABLEAUX) NOMS.push({ M: tr(null, [x, Y + 1.72, z + 0.09], [-0.12, -Math.sign(x) * 0.22, 0]), l: 1.86, h: 1.16, tex: () => texTableau(n, q), z, g: NOMS.length });
  for (const [z, x0, n] of [[-17.4, -4.4, 9], [-28.4, -4.4, 9], [-44, -4.6, 9]] as number[][]) for (let i = 0; i < n; i++) { const u = (i + 0.5) / n, [m, q] = i % 2 ? (["Marie Curie", true] as [string, boolean]) : ECRITURES[(i / 2 + Math.round(-z)) % 8]; NOMS.push({ M: tr(null, [mel(x0, -x0, u), 6.5 - 1.1 * 4 * u * (1 - u) - 0.52, z], [0, 0, 0.12 * (alea(i + z) - 0.5)]), l: 0.74, h: 0.95, tex: () => texCahier(m, q), z, g: NOMS.length }); }
  // au loin, sur la colline : encore des plaques, lisibles pour les premières
  for (let j = 0; j < 3; j++) for (let i = 0; i < 7; i++) { const x = -21 + i * 7 + 2 * alea(i + j * 9), z = -68 - j * 13; plaque([x, relief(z) + 4.6 + 1.6 * alea(i * 3 + j), z + 0.2], 4.6, 1.15, ens([(i + j) % 3 ? "MARIE CURIE" : ECRITURES[(i * 3 + j) % 8][0]], (["nuit", "creme", "email", "brique"] as const)[(i + j) % 4]), "#4A3A34"); }
}
/** Petites lumières d'or de l'horizon (plaques trop loin pour être lues). */
const LOIN: Array<[number, number, number, number]> = []; for (let j = 0; j < 7; j++) for (let i = 0; i < 34; i++) { const z = -106 - j * 9, x = (i - 16.5) * 4.6 + 3 * alea(i * 3 + j * 7); LOIN.push([x, relief(z) + 1.6 + 3.4 * alea(i + j * 13), z, 1.5 + 1.5 * alea(i * 5 + j)]); }

export function porteEtRue(): ListeO {
  const L = liste(); facade(L, { lum: 0.42, neige: true, rue: "#C4CEDE" });
  const B = (p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, nom: string | false = false, lum?: number) => bx(L, p, s, c, k, r, null, lum, nom);
  // dehors, de part et d'autre : façades sombres de la ville d'hiver
  for (const s of [-1, 1]) for (let i = 0; i < 2; i++) maison(L, tr(null, [s * (19.5), 0, 6 + i * 9], [0, -s * PI / 2, 0]), { l: 8.6, h: 9 + 2 * i, p: 6, c: ["#7E7A86", "#8E8482"][i], toit: "#D8E0EC", etages: 3, lum: (k) => (alea(k * 3 + i + s) > 0.55 ? 0.5 : 0) });
  // revers de la grande façade, vu depuis la rue du nom
  B([0, Y - 0.16, -32], [60, 0.3, 62], "#B8AFA8", "pave", undefined, "sol"); B([0, Y - 0.004, -33], [6.6, 0.03, 60], "#D2C8BC", "pierre"); for (const s of [-1, 1]) B([s * 3.4, Y + 0.02, -33], [0.2, 0.08, 60], "#E4DACB", "pierre"); for (let i = 0; i < 26; i++) B([0, Y + 0.013, -4 - i * 2.2], [6.5, 0.008, 0.04], "#B4AA9E");
  pq(L, [0, Y + 0.02, -19.6], [5.4, 1.58], texCraie("Marie Curie"), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.95 });
  // façades : écoles, bibliothèques, maisons
  const C = ["#D8B490", "#B8C0D0", "#E0C8A4", "#C89A88", "#C8C4B0", "#D0B0B4", "#B0BCC4"];
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = -6.2 - i * 7.9, c = C[(i * 2 + (s > 0 ? 1 : 0)) % 7]; maison(L, tr(null, [s * 6.5, Y, z], [0, -s * PI / 2, 0]), { l: 7.7, h: 8.6 + 2.6 * alea(i * 3 + s), p: 6, c, toit: ["#6A5A5E", "#5E6474", "#7E5648"][(i + (s > 0 ? 1 : 0)) % 3], volets: i % 2 ? "#5E7A8E" : "#8A5A4A", porte: ["#7A3A30", "#2E4A6A", "#6A4A2A"][i % 3], etages: 3, lum: (k) => (alea(k * 5 + i * 3 + s) > 0.3 ? 0.35 + 0.5 * alea(k + i) : 0) }); }
  for (const { M, l, h, c } of COINS) { bx(L, [0, 0, 0], [l + 0.16, h + 0.16, 0.1], c, "bois", undefined, M, undefined, false); }
  for (let i = 0; i < 7; i++) for (const s of [-1, 1]) { const z = -5.2 - i * 7.8 - (s > 0 ? 2.6 : 0); tube(L, [s * 6.4, 5.5 + 0.9 * (i % 2), z], [s * 3.6, 5.5 + 0.9 * (i % 2), z], 0.08, "#2E2C30", "metal"); tube(L, [s * 6.4, 7.75 + 0.7 * ((i + 1) % 2), z - 2.2], [s * 3.8, 7.75 + 0.7 * ((i + 1) % 2), z - 2.2], 0.07, "#2E2C30", "metal"); }
  for (const [z, y] of [[-8.5, 7.3], [-37, 6.3], [-58, 7.6]]) { for (const s of [-1, 1]) { tube(L, [s * 6.4, y + 1.2, z], [s * 3.2, y + 0.7, z], 0.06, "#2E2C30", "metal"); tube(L, [s * 6.4, y - 0.6, z], [s * 3.2, y - 0.5, z], 0.05, "#2E2C30", "metal"); } }
  // cahiers sur un fil, tableaux sur chevalet, réverbères à globe, bacs de fleurs
  for (const [z, x0] of [[-17.4, -4.4], [-28.4, -4.4], [-44, -4.6]]) { let a: V3 = [-6.4, 7.0, z]; for (let i = 0; i <= 14; i++) { const u = i / 14, x = mel(-6.4, 6.4, u), v = (x - x0) / (-2 * x0), y = v > 0 && v < 1 ? 6.5 - 4.4 * v * (1 - v) : mel(7.0, 6.5, Math.min(1, Math.min(u, 1 - u) * 6.4)), b: V3 = [x, y, z]; if (i) tube(L, a, b, 0.03, "#4A3A30"); a = b; } }
  for (const [x, z] of TABLEAUX) { const M = tr(null, [x, Y, z], [-0.12, -Math.sign(x) * 0.22, 0]); bx(L, [0, 1.72, 0.0], [2.04, 1.34, 0.09], "#8A5A34", "bois", undefined, M, undefined, "tableau"); for (const s of [-1, 1]) bx(L, [s * 0.86, 1.1, -0.08], [0.1, 2.3, 0.1], "#7A4E2C", "bois", undefined, M, undefined, false); bx(L, [0, 1.0, 0.1], [1.9, 0.06, 0.18], "#8A5A34", "bois", undefined, M, undefined, false); for (let i = 0; i < 3; i++) bx(L, [-0.5 + i * 0.3, 1.05, 0.12], [0.14, 0.04, 0.04], ["#FFFFFF", "#F0D070", "#F0A0A0"][i], "papier", undefined, M, undefined, false); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -10.2 - i * 9; cy(L, [s * 4.35, Y + 1.7, z], [0.12, 3.4, 0.12], "#2E3036", "metal", undefined, null, undefined, "réverbère"); cy(L, [s * 4.35, Y + 0.16, z], [0.36, 0.32, 0.36], "#2E3036", "metal", undefined, null, undefined, false); cy(L, [s * 4.35, Y + 3.44, z], [0.3, 0.08, 0.3], "#2E3036", "metal", undefined, null, undefined, false); B([s * 5.4, Y + 0.24, z - 3.4], [1.5, 0.46, 0.5], "#8A5A3A", "bois", undefined, "bac"); for (let k = 0; k < 10; k++) sp(L, [s * 5.4 - 0.62 + k * 0.138, Y + 0.56 + 0.12 * alea(k + i), z - 3.4 + 0.24 * (alea(k * 3) - 0.5)], [0.2, 0.2, 0.2], ["#F4E8D0", "#E89AA0", "#F0C860", "#7A9A5E", "#C89AD8"][(k + i) % 5], "tissu"); }
  // la colline : terrasses de toits, à perte de vue
  for (let j = 0; j < 11; j++) { const z = -66 - j * 9.4, y = relief(z); B([0, y - 4, z - 4.6], [190, 8, 9.6], ["#9A8E94", "#A0949A"][j % 2], "sans"); for (let i = 0; i < 24; i++) { const x = (i - 11.5) * 7.4 + 3 * alea(i * 3 + j), h = 3.4 + 3.6 * alea(i * 7 + j * 3), c = nuance(C[(i + j) % 7], 0.86); B([x, y + h / 2, z - 2.4], [5.6, h, 3.6], c, "sans"); B([x, y + h + 0.3, z - 2.4], [6.1, 0.7, 4.0], ["#6A5A5E", "#5E6474", "#7E5648"][(i + j) % 3], "sans"); for (let q = 0; q < 3; q++) if (alea(i * 5 + j * 11 + q) > 0.45) B([x - 1.6 + q * 1.6, y + h * 0.42, z - 0.56], [0.6, 0.8, 0.06], "#FFD890", "lum", undefined, false, 0.7); } }
  return L;
}
/** Les noms : chacun s'allume quand l'onde de lumière l'atteint (départ à la porte, `t0`). `aube` 0..1 : le jour prend le relais. */
export function noms(L: ListeO, T: number, t0: number, aube: number): void {
  const onde = (z: number, g: number) => { const a = t0 + 0.18 + Math.max(0, -z - 4) / 30 + 0.1 * alea(g); return k01(T, a, a + 0.22) * (1 + 0.35 * Math.exp(-Math.max(0, T - a) * 5)); };
  for (const n of NOMS) { const k = onde(n.z, n.g), b = Math.round((0.2 + (0.72 + 0.12 * aube) * k) * 20) / 20; pq(L, [0, 0, 0], [n.l, n.h], n.tex(), { M: n.M, brut: b }); }
  for (const { M, l, h } of COINS) { const e = M.elements, k = onde(e[14], 1); if (k > 0.05) bx(L, [0, h / 2 + 0.13, 0.07], [l * 0.94, 0.05, 0.05], "#FFD070", "lum", undefined, M, 1.6 * Math.min(1.2, k) * (1 - 0.45 * aube), false); }
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const z = -10.2 - i * 9, k = Math.min(1, onde(z, i)); sp(L, [s * 4.35, Y + 3.72, z], [0.5, 0.5, 0.5], k > 0.1 ? "#FFE2A4" : "#A8A49C", k > 0.1 ? "lum" : "lisse", undefined, null, mel(1.5, 0.95, aube) * k); }
  LOIN.forEach(([x, y, z, l], i) => { const k = Math.min(1, onde(z * 0.82, i)); if (k > 0.05) { bx(L, [x, y, z], [l, l * 0.3, 0.1], "#2A2A4A", "sans", undefined, null, undefined, false); const v = 0.86 + 0.14 * Math.sin(T * 1.4 + i * 2.1); for (const s of [-1, 1]) bx(L, [x + s * l * 0.22, y, z + 0.08], [l * 0.36, l * 0.11, 0.05], "#FFD98A", "lum", undefined, null, 1.35 * k * v, false); } });
}
/** Feuilles de cahier emportées par le vent, dans toute la rue ; `k` = force. */
export function feuillets(L: ListeO, T: number, k: number, n = 26): void {
  for (let i = 0; i < n; i++) { const u = (T * (0.05 + 0.04 * alea(i)) + alea(i * 3)) % 1, z = -6 - 46 * alea(i * 7), x = -9 + 18 * u + 0.7 * Math.sin(T * 0.9 + i), y = 3.2 + 6 * alea(i * 5) + 0.8 * Math.sin(T * 1.1 + i * 2), e = 0.36 * k * Math.sin(PI * u); if (e < 0.03 || (Math.abs(x) < 2 && y < 4.4)) continue; const M = tr(null, [x, y, z], [Math.sin(T * 1.7 + i) * 0.8, T * 0.7 + i, Math.cos(T * 1.3 + i) * 0.6]); bx(L, [0, 0, 0], [e, 0.012, e * 1.3], "#FBF3DE", "papier", undefined, M, undefined, false); for (let q = 0; q < 3; q++) bx(L, [0, 0.009, (-0.36 + q * 0.3) * e], [e * 0.7, 0.004, e * 0.06], "#5A6A9A", "mat", undefined, M, undefined, false); }
}
export { repere };

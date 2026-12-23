/** Lieu « monde » — décors 3 : la cour des voitures sous la pluie, le départ des vingt voitures, la route de nuit, le foyer, la colline, les lumières à perte de vue. PUR. */
import { repere, sol } from "../../../atelier/decors";
import { B, C } from "./decor-a";
import { PI, alea, bx, cy, k01, liste, mel, nuance, pq, sp, tr, tube, type Fam, type ListeO, type M4, type V3 } from "./outils";
import { texHaloChaud } from "../../../atelier/toile";
import { voiture } from "./voiture";

const OR = "#C8A050";
/** Long bâtiment à fenêtres (façade vers +z local). `lum(i)` = lumière de la fenêtre i. */
export function batiment(L: ListeO, M: M4, l: number, h: number, c: string, toit: string, lum: (i: number) => number, nom = "batiment"): void {
  const b = (p: V3, s: V3, k: string, f: Fam = "pierre", r?: V3, n: string | false = false, u?: number) => bx(L, p, s, k, f, r, M, u, n);
  b([0, h / 2, -1.5], [l, h, 3], c, "platre", undefined, nom); b([0, 0.5, 0.05], [l, 1.0, 0.2], nuance(c, 0.75)); b([0, h, 0.12], [l + 0.4, 0.3, 0.5], nuance(c, 1.15), "platre"); b([0, h + 1.0, -1.0], [l + 0.2, 2.4, 0.3], toit, "tole", [-0.5, 0, 0]); b([0, h + 2.0, -2.2], [l, 0.3, 2.2], nuance(toit, 0.9), "tole");
  const n = Math.max(1, Math.round(l / 2.6)), et = Math.max(1, Math.floor((h - 1) / 2.6)); let i = 0;
  for (let e = 0; e < et; e++) for (let x = 0; x < n; x++) { const X = -l / 2 + (l * (x + 0.5)) / n, Y = 2.2 + e * 2.7, f = lum(i++); b([X, Y, 0.03], [1.26, 1.76, 0.08], nuance(c, 1.18), "platre"); b([X, Y, 0.08], [1.0, 1.5, 0.04], f > 0.04 ? "#FFCB7A" : "#3E4C64", f > 0.04 ? "lum" : "lisse", undefined, false, 0.3 + 0.75 * f); b([X, Y, 0.12], [0.07, 1.5, 0.04], "#E4DCC8", "bois"); b([X, Y + 0.2, 0.12], [1.0, 0.06, 0.04], "#E4DCC8", "bois"); b([X, Y - 0.86, 0.16], [1.4, 0.12, 0.3], nuance(c, 1.1), "pierre"); }
  for (let k = 0; k < Math.ceil(n / 4); k++) { const X = -l / 2 + 2 + k * 9; b([X, h + 2.6, -2], [1.1, 1.8, 0.7], "#8A5A4A", "brique"); }
}
/** Bec de gaz d'époque ; renvoie la flamme. */
export function gaz(L: ListeO, p: V3, h = 4.4): V3 {
  const V = "#26302E"; C(L, [p[0], p[1] + 0.25, p[2]], [0.44, 0.5, 0.44], V, "metal", undefined, null, undefined, "reverbere"); C(L, [p[0], p[1] + h / 2, p[2]], [0.15, h, 0.15], V, "metal", undefined, null, undefined, "reverbere"); B(L, [p[0], p[1] + h + 0.05, p[2]], [0.4, 0.1, 0.4], V, "metal"); B(L, [p[0], p[1] + h + 0.42, p[2]], [0.46, 0.62, 0.46], "#FFD998", "lum", undefined, false, 1.05); for (const a of [-1, 1]) for (const b of [-1, 1]) B(L, [p[0] + a * 0.25, p[1] + h + 0.42, p[2] + b * 0.25], [0.05, 0.7, 0.05], V, "metal"); B(L, [p[0], p[1] + h + 0.8, p[2]], [0.62, 0.12, 0.62], V, "metal"); sp(L, [p[0], p[1] + h + 0.94, p[2]], [0.24, 0.24, 0.24], V, "metal"); return [p[0], p[1] + h + 0.4, p[2]];
}
const flaques = (L: ListeO, x: number, z: number, l: number, p: number, n: number, g = 0) => { for (let i = 0; i < n; i++) C(L, [x + (alea(g + i * 3) - 0.5) * l, 0.008 + 0.002 * (i % 3), z + (alea(g + i * 7) - 0.5) * p], [0.8 + 1.8 * alea(g + i), 0.012, 0.5 + 1.0 * alea(g + i * 5)], "#5E6E86", "lisse", [0, alea(i) * 3, 0]); };
const arbreNu = (L: ListeO, p: V3, h: number, g: number, c = "#3E342C") => { tube(L, p, [p[0] + 0.1, p[1] + h * 0.6, p[2]], 0.3 * (h / 6), c, "bois"); for (let i = 0; i < 9; i++) { const a = i * 2.4 + g, y = h * (0.35 + 0.06 * i), l = h * (0.34 - 0.024 * i), q: V3 = [p[0] + 0.06 + Math.cos(a) * l * 0.7, p[1] + y + l * 0.85, p[2] + Math.sin(a) * l * 0.7]; tube(L, [p[0] + 0.06, p[1] + y, p[2]], q, 0.09 * (h / 6), c, "bois"); for (let k = 0; k < 2; k++) tube(L, [mel(p[0] + 0.06, q[0], 0.55), mel(p[1] + y, q[1], 0.55), mel(p[2], q[2], 0.55)], [q[0] + (alea(i + k + g) - 0.5) * l * 0.7, q[1] + 0.12 * h * alea(i * 3 + k), q[2] + (alea(i * 5 + k) - 0.5) * l * 0.7], 0.045 * (h / 6), c, "bois"); } };

// ------------------------------------------------------------------ La cour (voiture principale, arrière vers +z)
export const VP = { M: (): M4 => repere([0.1, 0, 0], PI), arriere: 3.56 };
function cour(): ListeO {
  const L = liste(); sol(L, 0, 2, 44, 44, "#7C7F86", "pave"); flaques(L, 0, 5, 26, 16, 22, 3);
  batiment(L, repere([0, 0, -9], 0), 34, 9.4, "#B0A692", "#5A6472", (i) => (i * 7) % 5 < 2 ? 0.75 : i % 3 ? 0.35 : 0); batiment(L, repere([-14, 0, 3], PI / 2), 24, 8, "#A89E8C", "#5A6472", (i) => (i % 3 === 0 ? 0.7 : 0)); batiment(L, repere([14, 0, 3], -PI / 2), 24, 8, "#A89E8C", "#5A6472", (i) => (i % 4 === 1 ? 0.7 : 0.15));
  for (const [x, z] of [[-6.4, -5.4], [6.6, -5.4], [-9.5, 6]] as const) gaz(L, [x, 0, z]); arbreNu(L, [9.2, 0, -2.5], 7, 2); arbreNu(L, [-9.6, 0, -2.0], 6.4, 5);
  // deux autres voitures, bâchées plus loin ; caisses, bidons, seau, échelle
  voiture(L, repere([-6.8, 0, -1.6], 0.25), { loin: true, c: "#7E8892" }); voiture(L, repere([6.6, 0, -2.2], -0.3), { loin: true, c: "#8A8C8A" });
  for (const [x, z, h, r] of [[7.8, 4.5, 0.9, 0.3], [8.8, 4.2, 0.7, -0.2], [8.2, 4.35, 0, 0]] as const) if (h) { B(L, [x, h / 2, z], [0.95, h, 0.8], "#8A6236", "bois", [0, r, 0], "caisse"); B(L, [x, h - 0.1, z], [0.98, 0.1, 0.83], "#6A4A2A", "bois", [0, r, 0]); } C(L, [7.9, 1.1, 4.5], [0.36, 0.4, 0.36], "#8E3A2E", "tole"); C(L, [7.0, 0.35, 5.4], [0.55, 0.7, 0.55], "#5E6672", "tole", undefined, null, undefined, "bidon");
  return L;
}

// ------------------------------------------------------------------ Le départ : quatre rangs de cinq voitures, phares vers +z
export const DEP = { x: [-10.4, -5.2, 0, 5.2, 10.4], z: [0, -9.6, -19.2, -28.8] };
function depart(): ListeO {
  const L = liste(); sol(L, 0, -8, 90, 100, "#74777E", "pave"); flaques(L, 0, 4, 34, 24, 34, 5); flaques(L, 0, -20, 34, 30, 26, 9);
  batiment(L, repere([0, 0, -42], 0), 62, 12, "#A89E8C", "#525C6A", (i) => (i * 5) % 7 < 3 ? 0.75 : 0.2); batiment(L, repere([-21, 0, -12], PI / 2), 58, 10, "#A0968A", "#525C6A", (i) => (i % 3 ? 0.2 : 0.75)); batiment(L, repere([21, 0, -12], -PI / 2), 58, 10, "#A0968A", "#525C6A", (i) => (i % 4 ? 0.15 : 0.75));
  for (const s of [-1, 1]) for (const z of [4, -9, -22, -35]) gaz(L, [s * 15.4, 0, z], 5);
  return L;
}

// ------------------------------------------------------------------ La route : le décor défile, la voiture reste à l'origine
export const ROUTE_V = 7.2;
function route(): ListeO {
  const L = liste(); sol(L, 0, -207, 420, 420, "#4E4A3E", "herbe", -0.03, 4); // tronçons de 15 u, épais (enfoncés) et tous devant la caméra : une lame de 420 u sur 1 cm qui traverse l'objectif donne des pixels invalides (NaN), étalés en noir par le bloom
  for (let i = 0; i < 9; i++) { const z = -4.6 - i * 15; B(L, [0, -0.247, z], [7.4, 0.5, 15.02], i % 2 ? "#5A4A38" : "#584837", "beton"); for (const s of [-1, 1]) { B(L, [s * 1.42, -0.186, z], [0.62, 0.4, 15.02], "#46382A", "lisse"); B(L, [s * 4.2, 0.02, z], [1.2, 0.5, 15.02], "#4A4636", "herbe"); } }
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 2 * PI, r = 150 + 20 * alea(i); sp(L, [Math.cos(a) * r, -4, Math.sin(a) * r], [64, 26 + 16 * alea(i * 3), 40], i % 2 ? "#2A3450" : "#303A58", "sans", [0, -a, 0]); }
  return L;
}
/** Ce qui défile : arbres, bornes, flaques, clôtures ; lueurs lointaines sur l'horizon (jamais plus près). */
export function defile(L: ListeO, T: number): void {
  const l = 90, s = (i: number, pas: number, d = 0) => { const n = Math.round(l / pas); return ((((i * pas + d - T * ROUTE_V) % (n * pas)) + n * pas) % (n * pas)) - l * 0.62; };
  for (let i = 0; i < 20; i++) { const z = s(i % 10, 9, i < 10 ? 0 : 4.5), x = i < 10 ? -6.4 : 6.6; arbreNu(L, [x + 0.6 * alea(i), 0, z], 7.5 + 2 * alea(i * 3), i, "#4A4038"); }
  for (let i = 0; i < 15; i++) { const z = s(i, 6, 2); C(L, [(alea(i) - 0.5) * 5.6, 0.014, z], [1.0 + alea(i * 3), 0.012, 1.4 + 1.5 * alea(i * 5)], "#6E7C98", "lisse", [0, alea(i) * 3, 0]); }
  for (let i = 0; i < 30; i++) { const z = s(i, 3); B(L, [-5.0, 0.6, z], [0.12, 1.2, 0.12], "#5A4A38", "bois"); } for (const y of [0.5, 0.95]) for (let i = 0; i < 6; i++) B(L, [-5.0, y, -2 - i * 9], [0.08, 0.1, 9.02], "#5A4A38", "bois"); for (let i = 0; i < 6; i++) { const z = s(i, 15, 6); B(L, [4.5, 0.4, z], [0.4, 0.8, 0.3], "#D8D2C0", "pierre"); B(L, [4.5, 0.7, z], [0.42, 0.24, 0.32], "#B84A3A", "pierre"); }
}
export function lueurs(L: ListeO, T: number, z = -138): void { for (let i = 0; i < 7; i++) { const u = (T * 0.42 + alea(i * 3) * 5) % 1, k = Math.exp(-u * 4.2) * (0.6 + 0.4 * alea(i + Math.floor(T * 0.42 + alea(i * 3) * 5))), x = -120 + i * 38 + 10 * alea(i); const o = Math.round((0.12 + 0.5 * k) * 16) / 16; pq(L, [x, 13, z], [64, 34], texHaloChaud(), { alpha: true, additif: true, opac: o, brut: 0.8 }); } }

// ------------------------------------------------------------------ Le foyer : une fenêtre, vue de la rue
export const FOY = { y: 1.35, l: 4.6, h: 3.3 };
function foyer(): ListeO {
  const L = liste(), c = "#7A8496"; sol(L, 0, 5, 26, 14, "#6A6E78", "pave"); sol(L, 0, -2.2, 9, 4.2, "#7A5232", "parquet", 0.3);
  // façade percée
  for (const s of [-1, 1]) B(L, [s * (FOY.l / 2 + 3), 4, 0], [6, 8, 0.4], c, "platre", undefined, "facade"); B(L, [0, FOY.y / 2, 0], [FOY.l, FOY.y, 0.4], c, "platre", undefined, "facade"); B(L, [0, FOY.y + FOY.h + 1.7, 0], [FOY.l, 3.4, 0.4], c, "platre", undefined, "facade"); B(L, [0, 0.4, 0.06], [17, 0.8, 0.4], nuance(c, 0.75), "pierre"); B(L, [0, FOY.y - 0.06, 0.26], [FOY.l + 0.5, 0.16, 0.6], "#C8C0AC", "pierre"); B(L, [0, FOY.y + FOY.h + 0.14, 0.14], [FOY.l + 0.6, 0.3, 0.4], "#C8C0AC", "pierre"); for (const s of [-1, 1]) { B(L, [s * (FOY.l / 2 + 0.12), FOY.y + FOY.h / 2, 0.14], [0.26, FOY.h, 0.36], "#C8C0AC", "pierre"); B(L, [s * (FOY.l / 2 + 1.0), FOY.y + FOY.h / 2, 0.3], [1.4, FOY.h + 0.1, 0.12], "#4E6A7A", "bois", undefined, false); for (let i = 0; i < 11; i++) B(L, [s * (FOY.l / 2 + 1.0), FOY.y + 0.2 + i * 0.29, 0.38], [1.2, 0.06, 0.05], "#5E7C8C", "bois"); }
  for (let i = 0; i < 5; i++) { const x = -1.9 + i * 0.95; B(L, [x, FOY.y + 0.16, 0.42], [0.8, 0.28, 0.3], "#A8623E", "beton"); for (let k = 0; k < 5; k++) sp(L, [x - 0.3 + k * 0.15, FOY.y + 0.36 + 0.08 * alea(i + k), 0.44], [0.17, 0.17, 0.17], ["#E86A5A", "#F0C850", "#F4EEDC", "#5E8450"][(i + k) % 4], "mat"); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) B(L, [s * (FOY.l / 2 - 0.14 - i * 0.16), FOY.y + FOY.h / 2, -0.32 + 0.04 * (i % 2)], [0.18, FOY.h, 0.12], i % 2 ? "#C8725A" : "#D88468", "tissu"); B(L, [0, FOY.y + FOY.h - 0.16, -0.3], [FOY.l, 0.4, 0.14], "#D88468", "tissu");
  // la pièce : papier peint, buffet, assiettes, poêle, table
  B(L, [0, 3, -4.0], [9, 6, 0.2], "#D8B484", "platre", undefined, "mur"); for (let i = 0; i < 15; i++) B(L, [-4.2 + i * 0.6, 3, -3.88], [0.1, 6, 0.02], "#C89C6A", "platre"); for (const s of [-1, 1]) B(L, [s * 4.4, 3, -2], [0.2, 6, 4], "#CCA678", "platre", undefined, "mur"); B(L, [0, 5.9, -2], [9, 0.2, 4.2], "#D8C8A4", "sans"); B(L, [1.9, 1.5, -3.5], [1.8, 2.4, 0.7], "#7A4C2C", "bois", undefined, "buffet"); for (let k = 0; k < 2; k++) for (let i = 0; i < 3; i++) C(L, [1.35 + i * 0.55, 3.0 + k * 0.62, -3.72], [0.46, 0.05, 0.46], i % 2 ? "#E8E4DA" : "#A8C0D4", "lisse", [PI / 2, 0, 0]); for (let k = 0; k < 2; k++) B(L, [1.9, 2.74 + k * 0.62, -3.66], [1.9, 0.06, 0.3], "#6A4228", "bois");
  B(L, [-2.6, 3.7, -3.86], [1.1, 0.9, 0.08], "#8A5A34", "bois"); B(L, [-2.6, 3.7, -3.81], [0.92, 0.72, 0.03], "#A8C0C8", "papier"); B(L, [-2.6, 3.52, -3.79], [0.92, 0.34, 0.02], "#7A8E5A", "papier");
  B(L, [-1.42, 0.65, -1.2], [0.95, 0.7, 0.9], "#8A5A34", "bois", undefined, "marchepied"); gaz(L, [6.4, 0, 2.2], 4.2); return L;
}

// ------------------------------------------------------------------ La colline : les deux femmes, la voiture, face aux lumières
export const COL = { voiture: [3.7, 0, -5.2] as V3, ry: -0.42 };
function colline(): ListeO {
  const L = liste(); sol(L, 0, -20, 160, 70, "#4A5444", "herbe"); for (let i = 0; i < 90; i++) { const x = (alea(i * 3) - 0.5) * 22, z = -12 + 14.5 * alea(i * 7), h = 0.12 + 0.24 * alea(i); if (Math.abs(x) < 1.8 && z > -0.5) continue; for (let k = 0; k < 3; k++) B(L, [x + 0.05 * k, h / 2, z], [0.045, h, 0.03], nuance("#5E7050", 0.8 + 0.5 * alea(i + k)), "herbe", [0, i, 0.25 * (k - 1)]); }
  voiture(L, repere(COL.voiture, COL.ry), { boue: 1, phares: 0.55 }); arbreNu(L, [-6.4, 0, -7], 8, 3, "#3A3634"); arbreNu(L, [9.5, 0, -11], 9, 7, "#3A3634"); for (let i = 0; i < 9; i++) sp(L, [-70 + i * 18, -3, -52 - 10 * alea(i)], [34, 15 + 8 * alea(i * 3), 16], i % 2 ? "#2C3856" : "#33405F", "sans"); for (let i = 0; i < 12; i++) { const x = -9 + i * 0.95; B(L, [x, 0.55, -6.2], [0.12, 1.1, 0.12], "#5A4A38", "bois"); } for (const y of [0.45, 0.9]) B(L, [-3.8, y, -6.2], [10.6, 0.08, 0.06], "#5A4A38", "bois");
  return L;
}

// ------------------------------------------------------------------ Un million : des toits et des fenêtres jusqu'à l'horizon
export const LUM = { rangs: 30, cols: 25, pas: 6.2, prof: 7.4 };
const maisonXZ = (i: number, k: number): [number, number] => [(i - (LUM.cols - 1) / 2) * LUM.pas * (1 + k * 0.035) + (k % 2 ? 3.1 : 0) + 0.8 * (alea(i * 3 + k) - 0.5), -k * LUM.prof * (1 + k * 0.03)];
function lumieres(): ListeO {
  const L = liste(); sol(L, 0, -260, 1400, 620, "#1E2844", "sans", -0.1, 8); const MU = ["#5E6A8A", "#6A6480", "#56627E", "#70687C"], TO = ["#3A4260", "#463C54", "#343E5C"];
  for (let k = 0; k < LUM.rangs; k++) for (let i = 0; i < LUM.cols; i++) { const [x, z] = maisonXZ(i, k), g = i * 31 + k * 17, h = 3.2 + 2.6 * alea(g), l = 4.2 + 0.8 * alea(g * 3); B(L, [x, h / 2, z], [l, h, 4.2], MU[g % 4], k < 6 ? "platre" : "mat"); for (const s of [-1, 1]) B(L, [x, h + 0.75, z + s * 1.12], [l + 0.4, 0.2, 2.9], TO[g % 3], k < 6 ? "tole" : "mat", [s * 0.62, 0, 0]); if (k < 9) B(L, [x + l * 0.28, h + 1.5, z], [0.6, 1.5, 0.6], "#5A4A54", "brique"); if (k < 5) B(L, [x - l * 0.3, 0.85, z + 2.12], [0.8, 1.7, 0.06], "#3A3040", "bois"); }
  for (let i = 0; i < 15; i++) sp(L, [-560 + i * 80, -14, -470 - 30 * alea(i)], [130, 52 + 30 * alea(i * 3), 60], i % 2 ? "#26325A" : "#2C3962", "sans");
  return L;
}
/** Les fenêtres : une vague de lumière part du premier rang et gagne l'horizon. `T0` = départ, `T1` = instant où tout est allumé. */
export function fenetresAllumees(L: ListeO, T: number, T0: number, T1: number): void {
  const u = (z: number) => T0 + (T1 - T0) * Math.pow(Math.min(1, -z / 430), 0.55), CH = ["#FFC46A", "#FFD48A", "#FFB454", "#FFDFA6"];
  for (let k = 0; k < LUM.rangs; k++) for (let i = 0; i < LUM.cols; i++) { const [x, z] = maisonXZ(i, k), g = i * 31 + k * 17, h = 3.2 + 2.6 * alea(g), l = 4.2 + 0.8 * alea(g * 3), n = h > 4.4 ? 4 : 2; for (let w = 0; w < n; w++) { const o = k01(T, u(z) + 0.5 * alea(g + w * 7) - 0.1, u(z) + 0.5 * alea(g + w * 7) + 0.12); if (o < 0.03) continue; const s = 1 + k * 0.035; B(L, [x + (w % 2 ? 1 : -1) * l * 0.23, h * (n > 2 ? (w < 2 ? 0.34 : 0.72) : 0.55), z + 2.12], [0.72 * s, 0.94 * s, 0.05], CH[(g + w) % 4], "lum", undefined, false, 0.95 * o + 0.1); } }
  for (let i = 0; i < 3400; i++) { const v = i / 3400, z = -300 - 190 * v, x = (alea(i * 3) - 0.5) * (330 + 700 * v), o = k01(T, u(z) + 0.35 * alea(i * 7), u(z) + 0.35 * alea(i * 7) + 0.1); if (o < 0.05) continue; const e = 0.5 + 0.5 * alea(i * 5); B(L, [x, 0.8 + 7 * v * v + 2 * alea(i * 11), z], [e, e, 0.1], CH[i % 4], "lum", undefined, false, 1.0 * o); }
}
export const DECOR_C = { cour, depart, route, foyer, colline, lumieres };
void cy; void OR; void tr;

/** La petite rue de marché : pavés, façades de couleur, auvents rayés, étals (cages à nuages, fleurs, fruits), fanions, gros nuages ronds et montgolfières. */
import { PI, alea, borne, k01, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { banc, maison, nuance, repere, touffes } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import type { Eclairage } from "../atelier/Scene";
import { BANC, E, ETAL, ETAL_F, H, RY_BANC, RY_ETAL, SOLEIL, Z_PENTE, PENTE, hSol, type Donnees } from "./histoire";
import { texEnseigne, texEnvole } from "./toile";

/** Auvent rayé : bandes de toile en pente (de y à y − pente), feston rond devant. Repère : +z = vers le client. */
function auvent(L: ListeO, M: M4, l: number, prof: number, y: number, chute: number, a: string, b: string): void {
  const n = Math.round(l / 0.29), w = l / n, an = Math.atan2(chute, prof), lg = Math.hypot(chute, prof);
  for (let i = 0; i < n; i++) { const x = -l / 2 + w * (i + 0.5), c = i % 2 ? a : b; bx(L, [x, y - chute / 2, prof / 2], [w + 0.004, 0.055, lg], c, "tissu", [an, 0, 0], M, undefined, "~auvent"); cy(L, [x, y - chute - 0.1, prof + 0.01], [w * 0.98, 0.05, 0.3], c, "tissu", [PI / 2, 0, 0], M, undefined, false); }
}
const etalBois = (L: ListeO, M: M4, l: number, p: number, h: number, c: string, jupe: string): void => {
  bx(L, [0, h - 0.05, 0], [l, 0.1, p], c, "bois", undefined, M, undefined, "étal"); bx(L, [0, h / 2 - 0.05, p / 2 - 0.06], [l - 0.08, h - 0.12, 0.06], jupe, "tissu", undefined, M, undefined, "étal"); bx(L, [0, h / 2 - 0.05, -p / 2 + 0.06], [l - 0.08, h - 0.12, 0.06], jupe, "tissu", undefined, M, undefined, "étal");
  for (const x of [-1, 1]) bx(L, [x * (l / 2 - 0.06), h / 2 - 0.05, 0], [0.09, h - 0.1, p - 0.1], c, "bois", undefined, M, undefined, "étal");
};
/** Cage à nuage, vide : barreaux ronds, dôme, anneau ; porte ouverte. */
export function cage(L: ListeO, M: M4, c = "#E8B84A", texte = false): void {
  cy(L, [0, 0.03, 0], [0.62, 0.07, 0.62], c, "metal", undefined, M, undefined, false); cy(L, [0, 0.52, 0], [0.6, 0.05, 0.6], c, "metal", undefined, M, undefined, false);
  const m = (p: V3) => pt(M, p); for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI, x = 0.28 * Math.sin(a), z = 0.28 * Math.cos(a); tube(L, m([x, 0.04, z]), m([x, 0.52, z]), 0.026, c, "metal"); tube(L, m([x, 0.52, z]), m([x * 0.62, 0.7, z * 0.62]), 0.026, c, "metal"); tube(L, m([x * 0.62, 0.7, z * 0.62]), m([0, 0.79, 0]), 0.026, c, "metal"); }
  sp(L, [0, 0.82, 0], [0.09, 0.09, 0.09], c, "metal", undefined, M); sp(L, [0, 0.1, 0], [0.4, 0.08, 0.4], "#F4F8FF", "laine", undefined, M);
  if (texte) { bx(L, [0, 0.28, 0.33], [0.6, 0.25, 0.04], "#7A4A2A", "bois", [-0.1, 0, 0], M, undefined, false); pq(L, [0, 0.282, 0.354], [0.56, 0.219], texEnvole(), { M, r: [-0.1, 0, 0], rug: 0.7 }); }
}
function etalNuages(L: ListeO): void {
  const M = repere(ETAL, RY_ETAL); etalBois(L, M, 2.5, 0.85, 1.05, "#A8683A", "#FFF0D0");
  for (let i = 0; i < 8; i++) bx(L, [-1.09 + i * 0.311, 0.5, 0.41], [0.15, 0.9, 0.04], "#6EC3F2", "tissu", undefined, M, undefined, false);
  for (const x of [-1, 1]) for (const z of [-0.36, 0.36]) cy(L, [x * 1.2, 1.5, z], [0.09, 3.0, 0.09], "#8A5230", "bois", undefined, M, undefined, "poteau");
  for (const x of [-1, 1]) cy(L, [x * 0.95, 4.3, -0.3], [0.1, 2.6, 0.1], "#8A5230", "bois", undefined, M, undefined, "poteau");
  auvent(L, tr(M, [0, 0, -0.5]), 2.75, 1.35, 3.42, 0.42, "#E8404A", "#FFF6E6");
  cage(L, tr(M, [-0.82, 1.05, 0.02], [0, 0.2, 0]), "#E8B84A"); cage(L, tr(M, [0.02, 1.05, 0.08]), "#D88A3E", true); cage(L, tr(M, [0.84, 1.05, 0.0], [0, -0.3, 0]), "#E8B84A");
  // la grande enseigne, inclinée vers la rue
  const S = tr(M, [0, 4.85, -0.14], [0.14, 0, 0]); bx(L, [0, 0, 0], [2.5, 1.34, 0.1], "#8A4A24", "bois", undefined, S, undefined, false); pq(L, [0, 0, 0.056], [2.36, 1.19], texEnseigne(), { M: S, rug: 0.6 });
  for (let i = 0; i < 9; i++) sp(L, [-1.18 + i * 0.295, 0.72, 0.04], [0.11, 0.11, 0.11], "#FFE2A0", "lum", undefined, S, 1.15);
}
const FLEURS = ["#FF5A7A", "#FFC93A", "#FF8A3A", "#B06AE8", "#FFFFFF", "#F03A4A", "#FF9AC4"];
function etalFleurs(L: ListeO): void {
  const M = repere(ETAL_F, -0.3); etalBois(L, M, 2.4, 0.8, 0.9, "#8A5A3A", "#CDE8C4");
  for (const x of [-1, 1]) for (const z of [-0.35, 0.35]) cy(L, [x * 1.14, 1.45, z], [0.08, 2.9, 0.08], "#4A8A5A", "bois", undefined, M, undefined, "poteau");
  auvent(L, tr(M, [0, 0, -0.5]), 2.6, 1.3, 3.2, 0.4, "#3FA060", "#FFF6E6");
  for (let i = 0; i < 5; i++) { const x = -0.96 + i * 0.48, c = FLEURS[i]; bouquet(L, tr(M, [x, 0.9, 0.1]), c, i); }
  for (let i = 0; i < 4; i++) { bouquet(L, tr(M, [-0.9 + i * 0.6, 0, 0.72]), FLEURS[(i + 3) % 7], i + 9); }
}
export function bouquet(L: ListeO, M: M4, c: string, g: number, seau = true): void {
  if (seau) cy(L, [0, 0.14, 0], [0.3, 0.28, 0.3], ["#C8D4DC", "#E8A04A", "#6AB0C8"][g % 3], "metal", undefined, M, undefined, false);
  sp(L, [0, 0.36, 0], [0.36, 0.3, 0.36], "#4E9A4A", "herbe", undefined, M); for (let i = 0; i < 11; i++) { const a = i * 2.4, r = 0.05 + 0.125 * Math.sqrt(i / 3); sp(L, [r * Math.cos(a), 0.5 - 0.16 * r + 0.05 * alea(i + g), r * Math.sin(a)], [0.13, 0.11, 0.13], i % 4 === 3 ? nuance(c, 1.2) : c, "tissu", undefined, M); }
}
function etalFruits(L: ListeO, p: V3, ry: number): void {
  const M = repere(p, ry); etalBois(L, M, 2.6, 0.9, 0.85, "#A8683A", "#FFE4B0");
  for (const x of [-1, 1]) for (const z of [-0.38, 0.38]) cy(L, [x * 1.24, 1.45, z], [0.08, 2.9, 0.08], "#8A5230", "bois", undefined, M, undefined, "poteau");
  auvent(L, tr(M, [0, 0, -0.5]), 2.8, 1.35, 3.2, 0.42, "#F2A02E", "#FFF6E6");
  const F: Array<[string, number]> = [["#FF8A1E", 0.17], ["#D8232E", 0.16], ["#FFD93A", 0.15], ["#8AC43A", 0.16], ["#7A3A9A", 0.12]];
  F.forEach(([c, r], k) => { const B = tr(M, [-1.02 + k * 0.51, 0.88, 0.02], [0.2, 0, 0]); bx(L, [0, 0.05, 0], [0.48, 0.14, 0.74], "#C8965A", "bois", undefined, B, undefined, false); for (let i = 0; i < 12; i++) sp(L, [-0.15 + (i % 3) * 0.15 + 0.02 * alea(i + k), 0.15 + 0.04 * alea(i * 3 + k), -0.26 + Math.floor(i / 3) * 0.17], [r, r, r], c, "lisse", undefined, B); });
}
/** Gros nuage rond du ciel (loin : posé en boules, le flou fait le reste). */
function gros(L: ListeO, p: V3, e: number, g: number): void {
  const n = 11; for (let i = 0; i < n; i++) { const u = (i / (n - 1)) * 2 - 1, r = e * (0.34 + 0.3 * (1 - u * u) + 0.1 * alea(g + i)); sp(L, [p[0] + u * e * 1.25, p[1] + r * 0.55 + e * 0.1 * alea(g + i * 3), p[2] + e * 0.4 * (alea(g + i * 5) - 0.5)], [2 * r, 1.8 * r, 2 * r], i % 3 ? "#FFF6EC" : "#FFE9D6", "sans"); }
  sp(L, [p[0], p[1] + e * 0.12, p[2]], [e * 2.7, e * 0.6, e], "#F2DCE0", "sans");
}
function montgolfiere(L: ListeO, p: V3, e: number, a: string, b: string): void {
  for (let i = 0; i < 8; i++) sp(L, p, [e * 0.72, e * 2.2, e * 2.02], i % 2 ? a : b, "sans", [0, (i / 8) * PI, 0]); cy(L, [p[0], p[1] - e * 1.12, p[2]], [e * 0.5, e * 0.35, e * 0.5], b, "sans", undefined, null, undefined, false); bx(L, [p[0], p[1] - e * 1.65, p[2]], [e * 0.38, e * 0.3, e * 0.38], "#8A5230", "sans", undefined, null, undefined, false);
}
const GAUCHE: Array<[number, string, string, string, string, number]> = [[4.4, "#F2A65A", "#B5523A", "#3E8F8A", "#2E6A6A", 6.0], [5.2, "#EE7F72", "#9A4632", "#FFF0D8", "#7A3A2A", 5.4], [4.6, "#FFD27A", "#B5523A", "#4A7AB8", "#C8463A", 6.6], [5.0, "#7CC0BC", "#8A4A3A", "#FFF0D8", "#E8963A", 5.6], [4.8, "#F4B8A8", "#A84C38", "#5A8A5A", "#3A5A7A", 6.2], [5.4, "#F2C46A", "#9A4632", "#C8565A", "#5A3A2A", 5.6], [5, "#E88A6A", "#B5523A", "#FFF0D8", "#3E6A8A", 6.4], [6, "#8FBBD8", "#8A4A3A", "#FFF0D8", "#A8463A", 5.8]];
export function decor(): ListeO {
  const L = liste();
  bx(L, [0, -0.15, -1.5], [60, 0.3, 15 + 6], "#B49A86", "pave", undefined, null, undefined, "sol");
  { const n = 12, z1 = Z_PENTE, lg = 60, a = Math.atan(PENTE), dz = lg / n; for (let i = 0; i < n; i++) { const z = z1 - dz * (i + 0.5); bx(L, [0, hSol(z) - 0.15 / Math.cos(a), z], [60, 0.3, dz / Math.cos(a) + 0.02], "#B49A86", "pave", [a, 0, 0], null, undefined, "sol"); } }
  // pavés bombés, chauds, un peu irréguliers (près de l'action)
  for (let j = 0; j < 46; j++) for (let i = 0; i < 17; i++) { const z = 5.4 - j * 0.33, x = -3.1 + i * 0.385 + (j % 2) * 0.19, g = i * 13 + j * 7; bx(L, [x, 0.002 + 0.012 * alea(g), z], [0.36, 0.045, 0.3], ["#C4A890", "#B89A88", "#CDB49C", "#A98E80", "#BFA08E"][Math.floor(alea(g * 3) * 5)], "pierre", [0.03 * (alea(g) - 0.5), 0.05 * (alea(g * 5) - 0.5), 0], null, undefined, false); }
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) bx(L, [s * 3.52, 0.07, 3 - i * 2.4], [0.7, 0.16, 2.36], "#D8C8B4", "pierre", undefined, null, undefined, "trottoir");
  // façades
  for (const s of [-1, 1]) { let z = s < 0 ? 4.6 : 5.4; GAUCHE.forEach((_, i) => { const [l, c, toit, vol, po, h] = GAUCHE[(i + (s > 0 ? 3 : 0)) % 8]; const zc = z - l / 2; z -= l + 0.12; maison(L, tr(null, [s * 4.0, hSol(zc) - 0.02, zc], [0, -s * PI / 2, 0]), { l, h, p: 5, c, toit, volets: vol, porte: po, lum: (k) => (alea(i * 7 + k + s) > 0.72 ? 0.5 : 0) }); }); }
  etalNuages(L); etalFleurs(L); etalFruits(L, [-2.75, 0, -5.4], 0.85); etalFruits(L, [2.9, 0, -8.3], -0.9);
  banc(L, repere(BANC, RY_BANC), 1.7, "#4A9A72");
  // jardinières, pots, enseignes rondes, fanions
  for (const [x, z, g] of [[-3.3, 1.2, 1], [-3.35, -1.2, 2], [3.4, 1.5, 3], [3.4, 0.4, 5], [-3.3, -7.6, 6]] as const) { cy(L, [x, 0.36, z], [0.62, 0.5, 0.62], "#C8683E", "pierre", undefined, null, undefined, "pot"); sp(L, [x, 0.86, z], [0.86, 0.7, 0.86], "#4E9A4A", "herbe"); for (let i = 0; i < 9; i++) sp(L, [x + 0.36 * Math.cos(i * 2.4 + g), 0.98 + 0.16 * alea(i + g), z + 0.36 * Math.sin(i * 2.4 + g)], [0.15, 0.13, 0.15], FLEURS[(i + g) % 7], "tissu"); }
  for (const [z, y, g] of [[-7.4, 5.0, 0], [-11.5, 5.7, 3], [-17, 6.6, 5]] as const) { const P = cable(L, [-4, y, z], [4, y + 0.15, z], 0.75, 0.05, "#F4EEE2", 12); for (let i = 1; i < P.length - 1; i++) { bx(L, [P[i][0], P[i][1] - 0.19, z], [0.3, 0.32, 0.05], FLEURS[(i + g) % 7], "tissu", [0, 0, PI / 4], null, undefined, false); } }
  // au bout de la rue : colline, arbres ronds, ciel
  bx(L, [0, 5.6, -78], [170, 6, 24], "#8FBE7A", "herbe", undefined, null, undefined, false); for (let i = 0; i < 16; i++) { const x = -46 + i * 6.2 + 3 * alea(i), r = 5 + 3 * alea(i * 3); sp(L, [x, 8.6 + 0.3 * r, -74], [r * 1.5, r * 1.3, r * 1.5], i % 2 ? "#7CB46A" : "#6AA662", "sans"); }
  gros(L, [-46, 44, -230], 26, 1); gros(L, [52, 62, -250], 34, 4); gros(L, [6, 100, -260], 30, 8); gros(L, [-88, 92, -260], 40, 12); gros(L, [96, 128, -270], 44, 15); gros(L, [-24, 160, -260], 46, 21); gros(L, [34, 30, -240], 17, 25);
  montgolfiere(L, [-17, 39, -140], 3.2, "#F2454A", "#FFF0D0"); montgolfiere(L, [12, 52, -150], 2.6, "#FFC93A", "#3E8FD0"); montgolfiere(L, [24, 33, -165], 2.2, "#8A5AC8", "#FFD8EC");
  touffes(L, -3.3, -3.4, 0.5, 3, 5, 0, "#5E9A46", 0.14, 3);
  return L;
}
/** Lumière : soir doré à contre-jour ; il gonfle : l'ombre ; il pleure : gris bleu, soleil bas dans les gouttes ; puis l'or revient, tout propre. */
export function lumiere(d: Donnees, T: number): Eclairage {
  const e = E(d), p = H.seg(d, T), o = p === "s5p2" ? 0.55 * k01(T, e.enorme, e.enorme + 0.9) : p === "s6p1" ? 0.8 : p[1] === "7" ? 0 : 0.0, m = (a: string, b: string) => melC(a, b, borne(o));
  return {
    ciel: { zen: m("#3F7ECC", "#3E5480"), mil: m("#9CC8EE", "#8496B4"), hor: m("#FFDDA4", "#F2C088"), sol: SOLEIL, solC: "#FFCE8C", halo: 0.42, disque: 1.6, nuages: 0.18, eclair: 0, nuit: 0 },
    envI: mel(0.5, 0.42, o), hemi: [m("#E4E6FF", "#B4C2E4"), m("#E0A884", "#8E8AA0"), mel(1.02, 0.9, o)],
    soleil: { dir: [-0.42, 0.5, -0.76], c: m("#FFD09A", "#FFD9B4"), i: mel(2.9, 1.7, o), ombre: 0.62 }, appoint: [m("#FFE8D2", "#E8ECFF"), 0.3],
  };
}
const melC = (a: string, b: string, k: number): string => { const A = parseInt(a.slice(1), 16), C = parseInt(b.slice(1), 16), f = (s: number) => Math.round(mel((A >> s) & 255, (C >> s) & 255, k)).toString(16).padStart(2, "0"); return `#${f(16)}${f(8)}${f(0)}`; };

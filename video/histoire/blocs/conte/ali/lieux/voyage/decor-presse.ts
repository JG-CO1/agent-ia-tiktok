/** Lieu « voyage » : le ring anonyme, le mur d'affiches, la salle de presse, le grand panneau du nom. PUR. */
import { chaise, mur, nuance, repere, sol, suspension, table } from "../../../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type M4, type V3 } from "../../../fleurs/poses";
import { gradins, micro, ring } from "../../commun";
import { texArdoise } from "./toile";

export type SpecRingV = { tapis: string; tapis2: string; jupe: string; cordes: string[]; fond: string };
export const RINGV: Record<string, SpecRingV> = {
  ring: { tapis: "#D8C8A4", tapis2: "#B8503A", jupe: "#8A2E2A", cordes: ["#D8402E", "#F2E8D0", "#D8402E"], fond: "#3E3A5A" },
  ring2: { tapis: "#BFD0D4", tapis2: "#2E6A9A", jupe: "#23415E", cordes: ["#F2C23C", "#F2E8D0", "#3E8AC0"], fond: "#2E4A5E" },
};
export function ringL(q: SpecRingV): ListeO {
  const L = liste(); sol(L, 0, 0, 46, 46, "#5A4A44", "bois"); ring(L, [0, 0, 0], q);
  for (const [ry, c] of [[0, [0, 0, -8]], [PI / 2, [-8, 0, 0]], [-PI / 2, [8, 0, 0]]] as Array<[number, V3]>) gradins(L, { c, ry, rangs: 7, parRang: 22 }, "#4A4656");
  for (const [x, z, l, p] of [[0, -17, 40, 0.6], [-17, 0, 0.6, 40], [17, 0, 0.6, 40]]) bx(L, [x, 17, z], [l, 34, p], q.fond, "brique", undefined, null, undefined, "mur");
  for (let i = 0; i < 7; i++) bx(L, [-12 + i * 4, 7.6, -16.6], [1.6, 2.6, 0.2], "#F2C27A", "lum", undefined, null, 0.7, false);
  return L;
}

// ================================================================= Le mur d'affiches
export const AFF = { x: (i: number) => -4.7 + i * 2.15, y: 2.75, l: 1.75, h: 2.44, z: -0.42, n: 7 };
export function affichesL(): ListeO {
  const L = liste(); sol(L, 0, 6, 44, 14, "#8E8A84", "pave"); bx(L, [0, -0.06, 11], [44, 0.2, 8], "#5E5C62", "beton", undefined, null, undefined, "sol"); mur(L, [-20, -0.6], [20, -0.6], 7.2, { c: "#B0644A", k: "brique", plinthe: "#7A4636", corniche: "#D8C4A2" });
  for (let i = 0; i < 26; i++) bx(L, [-12 + 24 * alea(i), 0.6 + 5 * alea(i * 3), -0.44], [0.5, 0.18, 0.02], i % 3 ? "#9A523C" : "#C87A5C", "brique", undefined, null, undefined, false);
  // vieux papiers arrachés sous les affiches neuves
  for (let i = 0; i < AFF.n; i++) { bx(L, [AFF.x(i) + 0.1, AFF.y - 0.1, -0.442], [1.9, 2.6, 0.01], ["#D8C8A4", "#C8B894", "#CDBE9C"][i % 3], "papier", [0, 0, 0.05 * (alea(i) - 0.5)], null, undefined, false); bx(L, [AFF.x(i) - 0.5, AFF.y - 1.3, -0.43], [0.5, 0.3, 0.01], "#B8503A", "papier", [0, 0, 0.3], null, undefined, false); }
  for (const x of [-9.4, 11.8]) { cy(L, [x, 2.7, 1.9], [0.16, 5.4, 0.16], "#2E3440", "metal", undefined, null, undefined, "lampadaire"); cy(L, [x, 0.3, 1.9], [0.44, 0.6, 0.44], "#2E3440", "metal", undefined, null, undefined, "lampadaire"); sp(L, [x, 5.6, 1.9], [0.6, 0.7, 0.6], "#FFE2A0", "lum", undefined, null, 1.2); }
  cy(L, [9.3, 0.55, 0.7], [0.5, 1.1, 0.5], "#C8362E", "tole", undefined, null, undefined, "borne"); sp(L, [9.3, 1.14, 0.7], [0.54, 0.36, 0.54], "#C8362E", "tole"); cy(L, [9.3, 0.7, 0.98], [0.22, 0.2, 0.22], "#E8B84A", "metal", [PI / 2, 0, 0], null, undefined, false);
  // seau de colle et brosse
  cy(L, [7.9, 0.28, 0.6], [0.5, 0.56, 0.5], "#9AA2AA", "tole", undefined, null, undefined, "seau"); cy(L, [7.9, 0.565, 0.6], [0.44, 0.02, 0.44], "#EDE4CC", "lisse", undefined, null, undefined, false); tube(L, [7.95, 0.4, 0.6], [8.25, 1.7, 0.1], 0.07, "#8A5A34", "bois");
  return L;
}

// ================================================================= La salle de presse
export const TABLE_P = { h: 1.18, z: 0, l: 4.8, p: 1.05 };
/** Journalistes : [x, z, assis]. Ils entourent la table sur les côtés et devant. */
export const PLACES_P: Array<{ p: V3; assis: boolean }> = [
  { p: [-3.6, 0, 0.9], assis: false }, { p: [3.6, 0, 0.9], assis: false }, { p: [-3.3, 0, 3.0], assis: true }, { p: [3.3, 0, 3.0], assis: true }, { p: [-1.35, 0, 3.7], assis: true }, { p: [1.35, 0, 3.7], assis: true }, { p: [-4.9, 0, 2.5], assis: false }, { p: [4.9, 0, 2.5], assis: false },
];
export const versTable = (p: V3) => Math.atan2(-p[0], -0.9 - p[2]);
/** Têtes des micros posés sur la table (x, y, z), tournées vers l'orateur. */
export const MICROS: V3[] = [[-1.5, 1.82, -0.1], [-1.08, 1.98, 0.1], [-0.72, 1.72, -0.18], [-0.42, 1.95, 0.16], [-0.14, 1.7, -0.12], [0.2, 1.92, 0.12], [0.5, 1.74, -0.16], [0.84, 2.0, 0.14], [1.2, 1.76, -0.06], [1.62, 1.9, 0.08]];
export const BONNETTES = ["#C8CCD4", "#D8483A", "#3A3E48", "#E8B03A", "#3E7AB0", "#C8CCD4", "#3E9A78", "#3A3E48", "#D8763A", "#C8CCD4"];
/** `bas` : micros de table abaissés (plan en contre-plongée : aucun ne passe devant la bouche). */
export function presseL(calme: boolean, micros = true, bas = 0): ListeO {
  const L = liste(), C1 = calme ? "#2F6B70" : "#2C7278", C2 = calme ? "#275A60" : "#235F66";
  sol(L, 0, 2, 20, 15, "#9A6C42"); mur(L, [-9, -4.4], [9, -4.4], 10.6, { c: "#C9A878", k: "bois", soubassement: { h: 1.3, c: "#7A5232", k: "bois" }, corniche: "#E8D8B4" }); mur(L, [-9, 9], [-9, -4.4], 10.6, { c: "#C2A070", soubassement: { h: 1.3, c: "#7A5232", k: "bois" } }); mur(L, [9, -4.4], [9, 9], 10.6, { c: "#C2A070", soubassement: { h: 1.3, c: "#7A5232", k: "bois" } });
  for (let i = 0; i < 26; i++) bx(L, [-5.2 + i * 0.416, 3.1, -4.05 + 0.07 * (i % 2)], [0.42, 6.0, 0.2], i % 2 ? C1 : C2, "tissu", undefined, null, undefined, i % 6 ? false : "~rideau"); bx(L, [0, 6.1, -3.9], [11.2, 0.5, 0.4], nuance(C2, 0.8), "tissu", undefined, null, undefined, false); for (let i = 0; i < 22; i++) sp(L, [-5.3 + i * 0.505, 5.8, -3.72], [0.2, 0.26, 0.14], "#E0B04A", "metal");
  table(L, repere([0, 0, TABLE_P.z]), [TABLE_P.l, TABLE_P.h, TABLE_P.p], "#8A5A34"); bx(L, [0, 0.62, 0.55], [TABLE_P.l + 0.04, 1.14, 0.04], "#A83A34", "tissu", undefined, null, undefined, false); bx(L, [0, TABLE_P.h + 0.008, 0], [TABLE_P.l + 0.06, 0.02, TABLE_P.p + 0.08], "#B8443C", "tissu", undefined, null, undefined, false);
  // carafe, verres, papiers
  cy(L, [2.05, 1.42, 0.1], [0.26, 0.42, 0.26], "#BFE0EA", "verre", undefined, null, undefined, false); cy(L, [2.05, 1.34, 0.1], [0.22, 0.26, 0.22], "#9AC8DC", "lisse", undefined, null, undefined, false); cy(L, [-2.0, 1.3, 0.16], [0.16, 0.22, 0.16], "#BFE0EA", "verre", undefined, null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [-1.9 + 0.04 * i, 1.2 + i * 0.012, -0.24], [0.42, 0.01, 0.54], "#E6DECA", "papier", [0, 0.2 * i, 0], null, undefined, false);
  if (calme) micro(L, [0.0, 1.19, -0.02], 0.42); else if (micros) MICROS.map((q): V3 => [q[0], q[1] - bas, q[2]]).forEach((q, i) => { cy(L, [q[0], 1.22, q[2] + 0.06], [0.3, 0.05, 0.3], "#2E3038", "metal", undefined, null, undefined, false); tube(L, [q[0], 1.2, q[2] + 0.06], [q[0], q[1] - 0.12, q[2] + 0.02], 0.045, "#A8ACB4", "metal"); if (i % 3 === 1) { bx(L, [q[0], q[1] + 0.02, q[2]], [0.22, 0.32, 0.2], BONNETTES[i], "metal", [-0.35, 0, 0], null, undefined, false); for (let k = 0; k < 3; k++) bx(L, [q[0], q[1] - 0.06 + k * 0.08, q[2]], [0.24, 0.02, 0.22], "#3A3C44", "metal", [-0.35, 0, 0], null, undefined, false); } else { sp(L, q, [0.22, 0.26, 0.22], BONNETTES[i], "laine"); cy(L, [q[0], q[1] - 0.16, q[2] + 0.03], [0.13, 0.12, 0.13], "#8A8E96", "metal", [-0.3, 0, 0], null, undefined, false); } });
  for (const q of PLACES_P) if (q.assis) chaise(L, repere(q.p, versTable(q.p)), 0.46, "#8E5E36");
  // projecteurs de presse, horloge, portemanteau, radiateur
  for (const s of [-1, 1]) { const x = s * 6.6; for (let i = 0; i < 3; i++) tube(L, [x, 1.4, -1.6], [x + 0.6 * Math.sin(i * 2.1), 0, -1.6 + 0.6 * Math.cos(i * 2.1)], 0.07, "#3A3E48", "metal"); tube(L, [x, 1.3, -1.6], [x, 4.4, -1.6], 0.08, "#3A3E48", "metal"); const M = tr(null, [x, 4.6, -1.5], [0.35, -s * 1.1, 0], 1, "YXZ"); cy(L, [0, 0, 0], [0.9, 0.5, 0.9], "#2A2C34", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0, 0.26], [0.74, 0.03, 0.74], "#FFEBC4", "lum", [PI / 2, 0, 0], M, calme ? 0.9 : 1.5, false); }
  cy(L, [7.2, 4.4, -4.15], [1.2, 0.1, 1.2], "#5A3A22", "bois", [PI / 2, 0, 0], null, undefined, false); cy(L, [7.2, 4.4, -4.08], [1.04, 0.04, 1.04], "#EFE4CC", "papier", [PI / 2, 0, 0], null, undefined, false); bx(L, [7.2, 4.58, -4.04], [0.06, 0.38, 0.02], "#22201E", "mat", undefined, null, undefined, false); bx(L, [7.34, 4.36, -4.04], [0.3, 0.05, 0.02], "#22201E", "mat", [0, 0, -0.3], null, undefined, false);
  suspension(L, [-3.4, 5.2, 2.4], 10.6, "#C8A05A", calme ? 0.7 : 1); suspension(L, [3.4, 5.2, 2.4], 10.6, "#C8A05A", calme ? 0.7 : 1);
  if (calme) { const p: V3 = [3.15, 0, -2.5]; for (const x of [-0.8, 0.8]) tube(L, [p[0] + x, 0, p[2] - 0.04], [p[0] + x * 0.7, 3.9, p[2] - 0.34], 0.1, "#8A5A34", "bois"); const M = tr(null, [p[0], 2.75, p[2] + 0.1], [-0.08, -0.16, 0], 1, "YXZ"); bx(L, [0, 0, -0.03], [2.5, 1.76, 0.08], "#8A5A34", "bois", undefined, M, undefined, "ardoise"); pq(L, [0, 0, 0.02], [2.3, 1.58], texArdoise(["26 FÉVRIER", "1964"]), { M, rug: 0.95 }); bx(L, [0, -0.92, 0.08], [2.3, 0.07, 0.2], "#6E4628", "bois", undefined, M, undefined, false); }
  return L;
}

// ================================================================= Le nom, en lettres de métal
const LETTRES: Record<string, string[]> = {
  A: ["01110", "10001", "10001", "11111", "10001", "10001", "10001"], C: ["01111", "10000", "10000", "10000", "10000", "10000", "01111"], D: ["11110", "10001", "10001", "10001", "10001", "10001", "11110"], H: ["10001", "10001", "10001", "11111", "10001", "10001", "10001"],
  I: ["111", "010", "010", "010", "010", "010", "111"], L: ["10000", "10000", "10000", "10000", "10000", "10000", "11111"], M: ["10001", "11011", "10101", "10101", "10001", "10001", "10001"], S: ["01111", "10000", "10000", "01110", "00001", "00001", "11110"], U: ["10001", "10001", "10001", "10001", "10001", "10001", "01110"], Y: ["10001", "10001", "01010", "00100", "00100", "00100", "00100"],
};
export const PAN = { y: 4.15, h: 4.7, l: 10.8, z: -0.5, e: 0.196 };
export type Lettre = { ch: string; x: number; y: number; l: number; ligne: number; i: number };
/** Places des lettres d'un nom sur deux lignes, centrées. */
export function lettres(noms: [string, string], e = PAN.e): Lettre[] {
  const out: Lettre[] = []; let i = 0;
  noms.forEach((n, ligne) => { const W = [...n].map((c) => LETTRES[c][0].length * e), tot = W.reduce((a, b) => a + b, 0) + (n.length - 1) * e * 1.05; let x = -tot / 2; [...n].forEach((ch, k) => { out.push({ ch, x: x + W[k] / 2, y: PAN.y + (ligne ? -1.02 : 1.02), l: W[k], ligne, i: i++ }); x += W[k] + e * 1.05; }); });
  return out;
}
export const AVANT_NOM = lettres(["CASSIUS", "CLAY"]);
export const APRES_NOM = lettres(["MUHAMMAD", "ALI"]);
export const CREME = "#E9DDC2";
/** Une lettre en relief (repère `M` au centre). `lum` > 0 : éclairée. */
export function lettre(L: ListeO, M: M4, ch: string, c: string, lum = 0, e = PAN.e): void {
  const G = LETTRES[ch], w = G[0].length, mt = c === CREME ? "mat" : "metal"; // l'ancien nom est peint, mat : aucun reflet brûlé
  // barres horizontales puis colonnes : moins de blocs, faces continues
  G.forEach((r, y) => { let a = -1; for (let x = 0; x <= w; x++) { if (r[x] === "1") { if (a < 0) a = x; } else if (a >= 0) { bx(L, [((a + x) / 2 - w / 2) * e, (3 - y) * e, 0], [(x - a) * e, e + 0.002, 0.2], c, lum > 0.02 ? "lum" : mt, undefined, M, lum > 0.02 ? lum : undefined, false); bx(L, [((a + x) / 2 - w / 2) * e, (3 - y) * e, -0.08], [(x - a) * e + 0.05, e + 0.05, 0.12], nuance(c, 0.42), "metal", undefined, M, undefined, false); a = -1; } } });
}
export const PLANCHE: V3 = [-5.6, 2.95, 0.5];
/** `tour` : l'échafaudage est là (on démonte et on remonte le nom). */
export function nomL(tour: boolean): ListeO {
  const L = liste(); sol(L, 0, 3, 34, 18, "#5E6E88", "bois"); mur(L, [-16, -1.2], [16, -1.2], 9.5, { c: "#5C6C94", k: "brique", plinthe: "#3E4A6A", corniche: "#D8B26A" });
  bx(L, [0, PAN.y, -0.8], [PAN.l, PAN.h, 0.3], "#22335C", "bois", undefined, null, undefined, "panneau"); for (let i = 0; i < 9; i++) bx(L, [0, PAN.y - PAN.h / 2 + 0.28 + i * 0.52, -0.645], [PAN.l - 0.1, 0.5, 0.02], i % 2 ? "#263A68" : "#22335C", "bois", undefined, null, undefined, false);
  for (const s of [-1, 1]) { bx(L, [0, PAN.y + s * (PAN.h / 2 + 0.06), -0.72], [PAN.l + 0.5, 0.24, 0.42], "#D8A83E", "metal", undefined, null, undefined, false); bx(L, [s * (PAN.l / 2 + 0.12), PAN.y, -0.72], [0.24, PAN.h + 0.3, 0.42], "#D8A83E", "metal", undefined, null, undefined, false); for (const x of [-3.6, 3.6]) bx(L, [x, 0.9, -0.85], [0.3, 1.8, 0.3], "#3E4A6A", "metal", undefined, null, undefined, "poteau"); }
  // crochets
  for (const l of [...AVANT_NOM, ...APRES_NOM]) sp(L, [l.x, l.y + 0.5, -0.6], [0.09, 0.09, 0.12], "#C8CCD4", "metal");
  // caisse à lettres, seau, plantes de hall
  bx(L, [5.7, 0.42, 1.0], [1.5, 0.84, 1.0], "#A87A48", "bois", undefined, null, undefined, "caisse"); for (let i = 0; i < 4; i++) bx(L, [5.25 + i * 0.3, 0.92, 1.0], [0.18, 0.3, 0.7], "#C8CCD4", "metal", [0, 0, 0.2 * (i % 2)], null, undefined, false);
  for (const s of [-1, 1]) { cy(L, [s * 8.6, 0.5, 0.4], [1.1, 1.0, 1.1], "#C8763E", "beton", undefined, null, undefined, "pot"); for (let i = 0; i < 12; i++) bx(L, [s * 8.6 + Math.sin(i * 2.4) * 0.4, 1.7 + 0.5 * alea(i), 0.4 + Math.cos(i * 2.4) * 0.4], [0.3, 1.5, 0.06], i % 2 ? "#4E8A56" : "#6AA868", "mat", [0.4 * Math.cos(i * 2.4), i, 0.4 * Math.sin(i * 2.4)], null, undefined, false); }
  if (tour) { const [x, y, z] = PLANCHE; bx(L, [x + 0.4, y - 0.07, z], [3.4, 0.14, 1.3], "#C89A5E", "bois", undefined, null, undefined, "planche"); for (const a of [-1.1, 1.9]) for (const b of [-0.55, 0.55]) { bx(L, [x + a, (y - 0.14) / 2, z + b], [0.12, y - 0.14, 0.12], "#D8763A", "metal", undefined, null, undefined, "echafaudage"); } for (const b of [-0.55, 0.55]) { tube(L, [x - 1.1, 0.3, z + b], [x + 1.9, y - 0.3, z + b], 0.08, "#D8763A", "metal"); tube(L, [x + 1.9, 0.3, z + b], [x - 1.1, y - 0.3, z + b], 0.08, "#D8763A", "metal"); } }
  return L;
}

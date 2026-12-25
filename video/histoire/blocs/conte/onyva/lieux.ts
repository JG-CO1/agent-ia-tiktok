/** Humour-on-y-va — les lieux : le couloir (qui s'allonge à chaque scène jusqu'à devenir une ville), le salon, la rue, l'allée et la voiture. PUR. */
import { memoLieu } from "../atelier/Scene";
import { PI, alea, tr, type M4, type V3 } from "../fleurs/poses";
import { banc, bx, cadre, canape, chaise, commode, cy, etagere, fenetre, lampadaire, lampadaireSalon, liste, maison, nuance, pancarte, plante, pq, radiateur, repere, sol, sp, suspension, table, tapis, tasse, touffes, tube, type Fam, type ListeO } from "./outils";
import { CONSOLE_Z, COULOIRS, FAUTEUIL, H_FAUT, H_PORTE, H_SIEGE, L_PORTE, PLAF, PLANCHER, RETOUR, REHAUSSE, THERMO, VM, Y_POIGNEE, type Couloir } from "./histoire";
import { BONNETS, CREME, MANTEAUX } from "./styles";
import { texThermo, texArret, texCadran, texEtapes, texJours, texPapier, texSigne, texSourire, texTableau, texToise, texVille } from "./toile";

export const PAP = "#5A64BC", MOTIF = "#7078D0", SOUB = "#3A4192", PORTE_C = "#EA4F38", PARQ = "#D9984F", TAPIS = "#E4583F", TAPIS2 = "#FFE9C4", PLAFC = "#F4ECE0";
const N = false as const;
const H_SOUB = 1.3, TU = 2.95;
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number) => bx(L, p, s, c, k, r, M, lum, N);

// ------------------------------------------------------------------ Murs tapissés
/** Pan de mur tapissé sur toute la hauteur, face vers `ry`, de largeur `l`, bas gauche en `p`. Deux étages de papier, soubassement, plinthe, moulure, corniche. */
function pan(L: ListeO, p: V3, ry: number, l: number, o: { ep?: number; loin?: boolean; bas?: number; pap?: string; motif?: string; soub?: string } = {}): void {
  const M = tr(null, p, [0, ry, 0]), ep = o.ep ?? 0.3, b = o.bas ?? 0, c = o.pap ?? PAP, so = o.soub ?? SOUB, h0 = Math.max(b, H_SOUB);
  if (b < H_SOUB) { bx(L, [l / 2, (b + H_SOUB) / 2, -ep / 2], [l, H_SOUB - b, ep], so, "bois", undefined, M, undefined, "mur"); }
  bx(L, [l / 2, (h0 + PLAF) / 2, -ep / 2 - 0.02], [l, PLAF - h0, ep], c, "platre", undefined, M, undefined, "mur");
  const n = Math.max(1, Math.ceil(l / 6));
  for (let i = 0; i < n; i++) { const w = l / n, x = (i + 0.5) * w; if (b < 0.1) B0(L, [x, 0.13, 0.03], [w, 0.26, 0.08], CREME, "bois", M); if (b < H_SOUB) B0(L, [x, H_SOUB, 0.03], [w, 0.1, 0.1], CREME, "bois", M); B0(L, [x, PLAF - 0.14, 0.05], [w, 0.28, 0.14], CREME, "platre", M); }
  if (b < H_SOUB) { const q = Math.max(1, Math.round(l / 1.45)), w = l / q; if (!o.loin) for (let i = 0; i < q; i++) B0(L, [(i + 0.5) * w, 0.77, 0.012], [w - 0.24, 0.72, 0.05], nuance(so, 1.16), "bois", M); }
  const hh = PLAF - 0.28 - h0, e = hh / Math.max(1, Math.round(hh / TU)), q = Math.max(1, Math.round(l / e)), w = l / q, tx = texPapier(c, o.motif ?? MOTIF);
  for (let i = 0; i < q; i++) for (let j = 0; j < Math.round(hh / e); j++) pq(L, [(i + 0.5) * w, h0 + (j + 0.5) * e, 0.004], [w, e], tx, { M, rug: 0.9 });
}
/** Suspension tenue au vrai plafond. */
const suspendu = (L: ListeO, x: number, y: number, z: number, c = "#F2B83A") => { suspension(L, [x, y, z], PLAF, c, 1); cy(L, [x, PLAF - 0.04, z], [0.34, 0.08, 0.34], CREME, "metal", undefined, null, undefined, N); };
/** Applique au mur : `s` = 1 mur de gauche, −1 mur de droite. */
const applique = (L: ListeO, x: number, z: number, s: number, y = 3.9) => { B0(L, [x + s * 0.06, y, z], [0.1, 0.4, 0.22], "#D8A83A", "metal"); sp(L, [x + s * 0.26, y + 0.12, z], [0.34, 0.42, 0.34], "#FFE4A8", "lum", undefined, null, 1.5); };
/** Porte d'appartement sur un mur de côté, avec auvent rayé, numéro et boîte aux lettres : une façade. */
function facade(L: ListeO, x: number, z: number, s: number, i: number): void {
  const M = tr(null, [x, 0, z], [0, s * PI / 2, 0]), c = ["#2EA88E", "#F2A62A", "#E0508E", "#4A8AE0"][i % 4], c2 = ["#E8443A", "#2E6AB8", "#2EA86A", "#F2862A"][i % 4];
  bx(L, [0, 1.65, 0.03], [1.5, 3.3, 0.1], c, "bois", undefined, M, undefined, N); for (const y of [0.9, 2.45]) B0(L, [0, y, 0.095], [1.06, y < 1 ? 1.1 : 1.3, 0.04], nuance(c, 1.16), "bois", M);
  for (const u of [-1, 1]) B0(L, [u * 0.82, 1.68, 0.05], [0.16, 3.4, 0.16], CREME, "bois", M); B0(L, [0, 3.42, 0.05], [1.9, 0.18, 0.18], CREME, "bois", M); sp(L, [0.56, 1.5, 0.16], [0.15, 0.15, 0.15], "#F0C24A", "metal", undefined, M);
  for (let k = 0; k < 6; k++) B0(L, [-0.85 + k * 0.34, 3.72, 0.36], [0.34, 0.06, 0.74], k % 2 ? "#FFF6E4" : c2, "tissu", M, [0.42, 0, 0]);
  if (i % 2) { B0(L, [1.28, 1.95, 0.08], [0.42, 0.5, 0.16], "#C8D0DC", "tole", M); B0(L, [1.28, 2.05, 0.165], [0.3, 0.05, 0.02], "#3A4252", "mat", M); }
}
/** Petites chaussures alignées, `n` paires. */
export function chaussures(L: ListeO, p: V3, ry: number, n: number, g = 0, pas = 0.46): void { const M = repere(p, ry), C = ["#E8443A", "#2E6AB8", "#F2B83A", "#3AA86A", "#8A5AC8", "#F28AB0", "#6A4A3A"]; for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const x = (i - (n - 1) / 2) * pas + s * 0.1, r = 0.16 * (alea(g + i * 3 + s) - 0.5), c = C[(g + i) % 7]; B0(L, [x, 0.09, 0], [0.16, 0.13, 0.36], c, "cuir", M, [0, r, 0]); B0(L, [x, 0.17, -0.09], [0.15, 0.1, 0.17], nuance(c, 0.86), "cuir", M, [0, r, 0]); B0(L, [x, 0.02, 0.01], [0.18, 0.04, 0.4], "#F4F0E6", "mat", M, [0, r, 0]); } }
/** Cartable d'écolier. */
export function cartable(L: ListeO, p: V3, ry: number, c: string): void { const M = repere(p, ry); B0(L, [0, 0.36, 0], [0.7, 0.66, 0.28], c, "tissu", M, [-0.1, 0, 0]); B0(L, [0, 0.46, 0.15], [0.72, 0.36, 0.06], nuance(c, 1.2), "tissu", M, [-0.1, 0, 0]); for (const s of [-1, 1]) B0(L, [s * 0.2, 0.3, 0.2], [0.09, 0.13, 0.04], "#F0C24A", "metal", M); B0(L, [0, 0.74, -0.04], [0.24, 0.07, 0.07], nuance(c, 0.7), "tissu", M); }
/** Manteau pendu à une patère (`p` = le crochet). */
function pendu(L: ListeO, p: V3, ry: number, c: string, h = 1.15, M0: M4 | null = null): void { const M = tr(M0, p, [0, ry, 0]); B0(L, [0, -h / 2 - 0.04, 0.02], [0.62, h, 0.26], c, "tissu", M); for (const s of [-1, 1]) B0(L, [s * 0.36, -0.12 - h * 0.36, 0.03], [0.2, h * 0.74, 0.22], nuance(c, 0.88), "tissu", M, [0, 0, s * 0.09]); B0(L, [0, -0.1, 0.05], [0.4, 0.16, 0.26], nuance(c, 1.2), "laine", M); B0(L, [0, -h / 2, 0.155], [0.05, h * 0.9, 0.02], "#F4ECDC", "metal", M); }
/** Le porte-manteau perroquet, devenu réverbère. */
export function reverbere(L: ListeO, p: V3, i = 0, on = 1.7): void {
  cy(L, [p[0], 0.07, p[2]], [0.86, 0.14, 0.86], "#6A3E22", "bois", undefined, null, undefined, "porte-manteau"); cy(L, [p[0], 0.2, p[2]], [0.44, 0.14, 0.44], "#7E4C2A", "bois", undefined, null, undefined, N);
  cy(L, [p[0], 2.0, p[2]], [0.15, 3.9, 0.15], "#7E4C2A", "bois", undefined, null, undefined, "porte-manteau"); cy(L, [p[0], 3.95, p[2]], [0.34, 0.1, 0.34], "#F0C24A", "metal", undefined, null, undefined, N); sp(L, [p[0], 4.28, p[2]], [0.62, 0.62, 0.62], "#FFE6AE", "lum", undefined, null, on);
  for (let k = 0; k < 4; k++) { const a = k * PI / 2 + 0.4, x = p[0] + 0.34 * Math.sin(a), z = p[2] + 0.34 * Math.cos(a); tube(L, [p[0], 3.05, p[2]], [x, 3.3, z], 0.07, "#6A3E22", "bois"); sp(L, [x, 3.33, z], [0.12, 0.12, 0.12], "#F0C24A", "metal"); if (k < 3) { if ((k + i) % 3 === 2) { B0(L, [x, 3.32, z], [0.4, 0.3, 0.4], BONNETS[(i + k) % 8], "laine"); sp(L, [x, 3.54, z], [0.2, 0.2, 0.2], "#FFFFFF", "laine"); } else pendu(L, [x, 3.28, z], a, MANTEAUX[(i * 3 + k) % 10], 1.2); } }
}
/** Banquette à chaussures le long d'un mur : c'est là qu'ils attendent. */
function banquette(L: ListeO, x: number, z: number, l: number, g: number): void { bx(L, [x, 0.42, z], [0.72, 0.09, l], "#B87A42", "bois", undefined, null, undefined, "banquette"); for (const u of [-1, 1]) B0(L, [x, 0.19, z + u * (l / 2 - 0.1)], [0.66, 0.38, 0.1], "#8E5A2E", "bois"); chaussures(L, [x, 0.0, z], x < 0 ? PI / 2 : -PI / 2, Math.floor(l / 0.62), g, 0.56); }

// ------------------------------------------------------------------ Le couloir
type OC = { /** le mur en retour, à gauche, face à nous */ retour?: { x1: number; z: number; ep: number }; tapis?: [number, number]; lampes?: number[]; clair?: boolean };
/** Sol, tapis, murs, plafond fermé, mur du fond percé de la porte d'entrée. */
function couloir(L: ListeO, C: Couloir, o: OC = {}): void {
  const l = C.z1 - C.zp, zc = (C.z1 + C.zp) / 2, cx = (C.x0 + C.x1) / 2, w = C.x1 - C.x0;
  sol(L, cx, zc, w + 0.6, l + 0.6, PARQ); bx(L, [cx, PLAF + 0.1, zc - 1.2], [w + 0.9, 0.2, l + 3], PLAFC, "sans", undefined, null, undefined, N);
  pan(L, [C.x0, 0, C.z1], PI / 2, l); pan(L, [C.x1, 0, C.zp], -PI / 2, l);
  pan(L, [C.x0, 0, C.zp], 0, C.dx - C.x0); if (C.x1 - C.dx - L_PORTE > 0.05) pan(L, [C.dx + L_PORTE, 0, C.zp], 0, C.x1 - C.dx - L_PORTE); pan(L, [C.dx, 0, C.zp], 0, L_PORTE, { bas: H_PORTE });
  for (const x of [C.dx - 0.07, C.dx + L_PORTE + 0.07]) bx(L, [x, H_PORTE / 2, C.zp + 0.03], [0.2, H_PORTE, 0.32], CREME, "bois", undefined, null, undefined, "cadre"); bx(L, [C.dx + L_PORTE / 2, H_PORTE + 0.07, C.zp + 0.03], [L_PORTE + 0.44, 0.22, 0.36], CREME, "bois", undefined, null, undefined, "cadre");
  bx(L, [C.dx + L_PORTE / 2, 0.012, C.zp - 0.9], [L_PORTE + 1.2, 0.03, 1.8], "#C89A6A", "parquet", undefined, null, undefined, N); B0(L, [C.dx + L_PORTE / 2, 2, C.zp - 1.9], [L_PORTE + 2.4, 4.6, 0.1], "#FFDFA0", "lum", null, undefined, 1.5);
  // le tapis de l'entrée, devenu avenue : une ligne blanche au milieu
  const [tx, tl] = o.tapis ?? [cx, 1.9], z1 = C.z1 - 0.5, z0 = C.zp + 1.7, n = Math.ceil((z1 - z0) / 5.5); for (let i = 0; i < n; i++) { const p = (z1 - z0) / n, z = z0 + (i + 0.5) * p; B0(L, [tx, 0.025, z], [tl, 0.05, p], TAPIS, "laine"); for (const s of [-1, 1]) B0(L, [tx + s * (tl / 2 - 0.12), 0.034, z], [0.09, 0.05, p], TAPIS2, "laine"); } for (let z = z0 + 0.6; z < z1 - 0.4; z += 1.5) B0(L, [tx, 0.034, z], [0.13, 0.05, 0.8], TAPIS2, "laine");
  B0(L, [C.dx + L_PORTE / 2, 0.035, C.zp + 0.85], [L_PORTE - 0.1, 0.07, 0.9], "#8A6A3A", "laine");
  (o.lampes ?? []).forEach((z, i) => suspendu(L, tx, 5.15, z, ["#F2B83A", "#2FB3A6", "#EA4F38"][i % 3]));
  if (o.retour) { const r = o.retour; pan(L, [C.x0, 0, r.z], 0, r.x1 - C.x0); pan(L, [r.x1, 0, r.z], PI / 2, r.ep); B0(L, [r.x1 - 0.03, H_SOUB / 2 + 2.9, r.z - 0.01], [0.12, PLAF - H_SOUB - 0.1, 0.1], CREME, "bois"); bx(L, [(C.x0 + r.x1) / 2, PLAF / 2, r.z - r.ep + 0.1], [r.x1 - C.x0, PLAF, 0.2], PAP, "platre", undefined, null, undefined, "mur"); }
}
/** Le battant de l'entrée : charnière à droite, grosse poignée dorée. `a` = ouverture vers le palier. */
export function battant(L: ListeO, C: Couloir, a: number): void {
  const M = tr(null, [C.dx + L_PORTE - 0.03, 0, C.zp + 0.02], [0, -a, 0]), l = L_PORTE - 0.06;
  bx(L, [-l / 2, H_PORTE / 2 - 0.01, 0], [l, H_PORTE - 0.05, 0.14], PORTE_C, "bois", undefined, M, undefined, "porte"); for (const [y, h] of [[0.95, 1.2], [2.55, 1.35]]) { B0(L, [-l / 2, y, 0.085], [l * 0.62, h, 0.05], nuance(PORTE_C, 1.16), "bois", M); B0(L, [-l / 2, y, 0.105], [l * 0.5, h - 0.18, 0.03], nuance(PORTE_C, 0.94), "bois", M); }
  cy(L, [-l / 2, 2.62, 0.13], [0.17, 0.05, 0.17], "#F0C24A", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [-l / 2, 2.62, 0.16], [0.09, 0.03, 0.09], "#1A2030", "lisse", [PI / 2, 0, 0], M, undefined, N);
  const x = -l + 0.21; B0(L, [x, Y_POIGNEE, 0.09], [0.22, 0.66, 0.05], "#E8B43A", "metal", M); cy(L, [x, Y_POIGNEE, 0.17], [0.13, 0.16, 0.13], "#F4C84A", "metal", [PI / 2, 0, 0], M, undefined, N); B0(L, [x + 0.15, Y_POIGNEE, 0.27], [0.46, 0.12, 0.12], "#FFD45A", "metal", M); cy(L, [x, Y_POIGNEE - 0.23, 0.12], [0.06, 0.04, 0.06], "#3A2A1E", "metal", [PI / 2, 0, 0], M, undefined, N);
}
/** Vie du couloir : façades, banquettes, réverbères, cadres, de `za` à `zb`. */
function quartier(L: ListeO, C: Couloir, za: number, zb: number, o: { g?: number; sans?: boolean; rev?: boolean } = {}): void {
  const g = o.g ?? 0; let i = 0;
  for (let z = za; z > zb; z -= 4.4, i++) { const q = i + g; facade(L, C.x0 + 0.02, z - 1.0, 1, q); facade(L, C.x1 - 0.02, z - 3.2, -1, q + 2); applique(L, C.x0, z - 3.2, 1); applique(L, C.x1, z - 1.0, -1); cadreCote(L, C.x1, z - 1.0, -1, q); cadreCote(L, C.x0, z - 3.2, 1, q + 1);
    if (!o.sans) { banquette(L, C.x0 + 0.44, z - 1.1, 2.0, q); banquette(L, C.x1 - 0.44, z - 1.1, 2.0, q + 3); } if (o.rev !== false) { reverbere(L, [C.x0 + 0.62, 0, z - 3.0], q); reverbere(L, [C.x1 - 0.62, 0, z - 3.0], q + 5); } }
}
const cadreCote = (L: ListeO, x: number, z: number, s: number, i: number) => cadre(L, [x + s * 0.03, 2.7, z], s * PI / 2, [0.9, 0.66], i % 3 ? texSourire() : texSigne(["ON Y VA", "DANS 5 MIN"], "#FFF6DC", "#D8372E", 0.72), "#D8A83A");

// ------------------------------------------------------------------ Les lieux
/** Le thermomètre du mur (la plaque ; le tube et ses éclats sont dans effets). */
const thermo = (L: ListeO) => { bx(L, [THERMO[0], THERMO[1], THERMO[2] + 0.02], [0.98, 1.72, 0.08], "#B8452A", "bois", undefined, null, undefined, N); pq(L, [THERMO[0], THERMO[1], THERMO[2] + 0.078], [0.9, 1.64], texThermo(), { alpha: true }); };
/** Horloge murale (les aiguilles sont dans effets). */
export const HORL: V3 = [-2.05, 3.7, 0.05];
function entree(L: ListeO): void {
  const C = COULOIRS.entree; couloir(L, C, { retour: { x1: RETOUR.x1, z: 0, ep: RETOUR.ep }, tapis: [2.1, 1.9], lampes: [-2.9, 3.4] }); thermo(L);
  cy(L, HORL, [0.98, 0.1, 0.98], "#D8372E", "lisse", [PI / 2, 0, 0], null, undefined, N); pq(L, [HORL[0], HORL[1], HORL[2] + 0.055], [0.84, 0.84], texCadran(), { alpha: true, brut: 0.7 });
  // les patères de l'entrée, chargées
  B0(L, [C.x1 - 0.06, 3.0, -2.2], [0.1, 0.24, 2.7], "#8E5A2E", "bois"); [0, 1, 2].forEach((i) => pendu(L, [C.x1 - 0.2, 2.98, -1.2 - i * 0.92], -PI / 2, MANTEAUX[[0, 2, 1][i]], 1.35)); chaussures(L, [C.x1 - 0.34, 0, -2.2], -PI / 2, 4, 2, 0.56);
  // devant, au sol : la vie d'une entrée pleine d'invités
  tapis(L, [-0.9, 0.0, 1.7], [2.5, 1.5], "#2FB3A6", "#FFE9C4"); chaussures(L, [-2.25, 0, 1.2], 0.25, 2, 1, 0.5); cartable(L, [-2.35, 0, 0.42], 0.3, "#8A5AC8"); chaussures(L, [0.85, 0, 2.7], -0.3, 2, 4, 0.52); chaussures(L, [-1.6, 0, 3.0], 0.4, 2, 5, 0.52);
  cadre(L, [0.98, 3.1, C.zp + 0.02], 0, [0.8, 0.6], texSourire(), "#D8A83A"); applique(L, C.x0, 2.2, 1); applique(L, C.x1, 1.4, -1);
}
function salon(L: ListeO): void {
  const zf = -2.5; sol(L, 0, 4, 13, 13.4, PARQ); bx(L, [0, PLAF + 0.1, 3], [14, 0.2, 16], PLAFC, "sans", undefined, null, undefined, N); const S = { pap: "#E8915A", motif: "#F2A974", soub: "#A8482E" }; pan(L, [-6.4, 0, zf], 0, 12.8, S); pan(L, [-6.4, 0, 11], PI / 2, 13.5, S); pan(L, [6.4, 0, zf], -PI / 2, 13.5, S);
  tapis(L, [0, 0, 1.1], [5.0, 3.2], "#2A7A86", "#F6DFA6"); suspendu(L, 2.4, 4.9, 0.4, "#2FB3A6"); etagere(L, repere([-2.75, 0, zf + 0.32], 0), [1.7, 3.9, 0.5], 7, "#8A4E2A", 5); cadre(L, [0.1, 3.75, zf + 0.03], 0, [1.7, 1.25], texSourire(), "#D8A83A");
  // le fauteuil de papa
  const F = tr(null, FAUTEUIL, [0, 0, 0]), c = "#3E9A7A"; bx(L, [0, H_FAUT / 2 - 0.02, 0], [1.5, H_FAUT - 0.1, 1.25], nuance(c, 0.8), "tissu", undefined, F, undefined, "fauteuil"); bx(L, [0, H_FAUT - 0.06, 0.05], [1.36, 0.14, 1.2], c, "tissu", undefined, F, undefined, "~assise"); bx(L, [0, H_FAUT + 0.72, -0.62], [1.6, 1.65, 0.26], c, "tissu", [-0.12, 0, 0], F, undefined, "~dossier"); for (const s of [-1, 1]) { bx(L, [s * 0.98, 0.42, 0.02], [0.3, 0.84, 1.3], nuance(c, 0.92), "tissu", undefined, F, undefined, "accoudoir"); cy(L, [s * 0.98, 0.86, 0.02], [0.36, 1.3, 0.36], nuance(c, 1.08), "tissu", [PI / 2, 0, 0], F, undefined, N); }
  canape(L, repere([3.0, 0, -1.2], -0.3), 3.0, "#D8A03A", H_FAUT, ["#E8504A", "#2FB3A6"]); table(L, repere([1.55, 0, 1.75], 0.1), [1.3, 0.62, 0.8], "#A8683A", "bois", "table basse"); tasse(L, [1.35, 0.62, 1.75], "#FFF6E4"); tasse(L, [1.8, 0.62, 1.62], "#E8504A"); cy(L, [1.62, 0.66, 1.98], [0.44, 0.06, 0.44], "#FFFFFF", "lisse", undefined, null, undefined, N); for (let i = 0; i < 5; i++) B0(L, [1.55 + 0.07 * i - 0.06, 0.72, 1.98 + 0.05 * (i % 2)], [0.13, 0.05, 0.13], "#D89A4A", "mat", null, [0, i, 0]);
  lampadaireSalon(L, [-1.55, 0, -1.55], 1); plante(L, [-3.75, 0, -1.4], 2.1, 0, "#E8504A", 3); chaussures(L, [-1.9, 0, 3.0], 0.5, 2, 3); cartable(L, [-2.35, 0, 1.2], 0.5, "#E0508E"); B0(L, [0.35, 0.06, 3.1], [0.5, 0.1, 0.36], "#3A86E0", "lisse", null, [0, 0.4, 0]); for (const s of [-0.16, 0.16]) cy(L, [0.35 + s, 0.09, 3.28], [0.18, 0.07, 0.18], "#23252E", "cuir", [PI / 2, 0, 0.4], null, undefined, N);
}
/** La rue de « ma ville » : trois maisons, trois portes, trois parents qui partent. */
export const RUE: V3[] = [[-3.05, 0, -1.2], [1.08, 0, -1.2], [5.2, 0, -1.2]];
function rue(L: ListeO): void {
  sol(L, 0, 2.2, 34, 7.6, "#C8BEB0", "pave"); sol(L, 0, 10, 34, 8, "#5A6074", "beton", -0.08); sol(L, 0, -9, 34, 16, "#7AA860", "herbe", -0.05); (["#F2D49A", "#8AC0E0", "#F0A08A"] as const).forEach((c, i) => maison(L, repere(RUE[i]), { l: 4.1, h: 3.9, p: 3.6, c, toit: ["#B84A3A", "#4A5A8A", "#8A4A6A"][i], volets: ["#3A8A6A", "#E8504A", "#3A6AB8"][i], porte: [PORTE_C, "#F2A62A", "#2EA88E"][i], lum: () => 0.8, etages: 1 }));
  for (const [x, i] of [[-7.6, 0], [9.8, 1]] as const) maison(L, repere([x, 0, -1.6]), { l: 4.4, h: 4.6, p: 4, c: i ? "#E8D0A8" : "#C8B0D8", toit: "#7A4A3A", volets: "#4A6AB8", porte: "#2EA88E", lum: () => 0.7, etages: 1 }); lampadaire(L, [3.6, 0, 1.0], 0, 1, 5.2); touffes(L, 0, -0.75, 13, 0.5, 40, 0, "#5E9A46"); for (const x of [-4.4, 0.35, 4.3]) { bx(L, [x, 0.42, -0.7], [0.9, 0.84, 0.7], "#4E9A4A", "herbe", undefined, null, undefined, "~haie"); }
  cartable(L, [-1.35, 0, 2.6], 0.4, "#E0508E"); chaussures(L, [1.2, 0, 3.2], -0.3, 2, 2);
  // une marelle à la craie, de la porte à la rue : personne n'est jamais parti assez vite pour la finir
  for (const [i, x] of [[0, 0], [1, 0], [2, -0.33], [2, 0.33], [3, 0], [4, -0.33], [4, 0.33]] as const) { const z = 3.3 + i * 0.62, X = -0.25 + x; for (const s of [-1, 1]) { B0(L, [X + s * 0.31, 0.012, z], [0.05, 0.025, 0.6], "#FFF6E4", "papier"); B0(L, [X, 0.012, z + s * 0.31], [0.6, 0.025, 0.05], "#FFF6E4", "papier"); } } sp(L, [0.1, 0.05, 4.55], [0.16, 0.08, 0.14], "#E8504A", "mat");
}
function long(L: ListeO): void { const C = COULOIRS.long; couloir(L, C, { lampes: [6, -1, -8, -15, -22, -29, -36, -43] }); quartier(L, C, 8, -52); pq(L, [0, 4.35, -3.2], [2.0, 1.02], texVille(), { rug: 0.5 }); B0(L, [0, 4.35, -3.25], [2.1, 1.12, 0.08], "#D8DCE4", "tole"); for (const s of [-0.8, 0.8]) tube(L, [s, 4.9, -3.25], [s, PLAF, -3.25], 0.05, "#8A90A0", "metal"); }
/** Le coin de l'ancien : son tabouret, sa toise, ses jours comptés au feutre. */
export const ANC: V3 = [-0.75, 0, -0.42], H_TAB = 0.42;
function ancien(L: ListeO): void {
  const C = COULOIRS.ancien; couloir(L, C, { retour: { x1: 0.95, z: -1.4, ep: 2.2 }, tapis: [2.1, 1.7], lampes: [2.6, -5, -11, -17] }); quartier(L, { ...C, x0: -9 }, -4, -26, { g: 1 });
  bx(L, [ANC[0], H_TAB - 0.05, ANC[2]], [0.86, 0.1, 0.7], "#E8443A", "bois", undefined, null, undefined, "tabouret"); for (const x of [-0.32, 0.32]) for (const z of [-0.24, 0.24]) B0(L, [ANC[0] + x, 0.18, ANC[2] + z], [0.1, 0.36, 0.1], "#B8322A", "bois");
  const zf = -1.4; pq(L, [0.42, 2.45, zf + 0.06], [0.92, 3.3], texToise(), { rug: 0.8 }); B0(L, [0.42, 2.45, zf + 0.03], [1.0, 3.38, 0.05], "#C8743A", "bois"); for (const [x, y] of [[-1.05, 3.35], [-2.35, 3.35], [-2.35, 2.1]] as const) pq(L, [x, y, zf + 0.012], [1.2, 1.2], texJours(), { alpha: true, opac: 0.9, brut: 0.5 });
  commode(L, repere([-2.3, 0, -1.0], 0), [1.05, 1.0, 0.6], "#A8683A", 2); for (let i = 0; i < 6; i++) tasse(L, [-2.55 + 0.25 * (i % 3), 1.0 + 0.22 * Math.floor(i / 3), -1.0], ["#FFF6E4", "#2FB3A6", "#F2B83A"][i % 3], "#7A5A3A"); tapis(L, [-0.6, 0, 1.6], [2.8, 3.1], "#8A5AC8", "#FFE9C4"); cartable(L, [-1.35, 0, 3.75], 0.5, "#2FB3A6"); chaussures(L, [0.25, 0, 3.7], 0.3, 1, 4); chaussures(L, [-2.2, 0, 0.7], 0.3, 2, 2); chaussures(L, [0.9, 0, 1.9], -0.3, 2, 6);
}
export const CONSOLE: V3 = [-0.95, 0, CONSOLE_Z];
function ecole(L: ListeO): void {
  const C = COULOIRS.ecole; couloir(L, C, { retour: { x1: 0.95, z: -1.7, ep: 2.0 }, tapis: [2.0, 1.7], lampes: [3.0, -5, -11] }); quartier(L, { ...C, x0: -9 }, -4, -23, { g: 3 }); const [x, , z] = CONSOLE;
  // la console de l'entrée : son plateau sert de toit à l'école
  bx(L, [x, 2.72, z], [3.66, 0.14, 1.35], "#A8683A", "bois", undefined, null, undefined, "console"); B0(L, [x, 2.56, z], [3.4, 0.2, 1.2], "#8E5430", "bois"); for (const s of [-1, 1]) for (const q of [-1, 1]) { bx(L, [x + s * 1.68, 1.33, z + q * 0.52], [0.2, 2.66, 0.2], "#8E5430", "bois", undefined, null, undefined, "pied de console"); sp(L, [x + s * 1.68, 0.1, z + q * 0.52], [0.28, 0.2, 0.28], "#A8683A", "bois"); }
  // dessus : ce qu'on pose toujours sur une console d'entrée
  cy(L, [x + 1.0, 2.86, z + 0.2], [0.7, 0.12, 0.7], "#2FB3A6", "lisse", undefined, null, undefined, N); for (let i = 0; i < 4; i++) B0(L, [x + 0.86 + 0.09 * i, 2.95, z + 0.2 + 0.06 * (i % 2)], [0.07, 0.05, 0.26], "#E8B43A", "metal", null, [0, i * 0.9, 0]); cy(L, [x - 1.1, 3.12, z], [0.42, 0.66, 0.42], "#E8504A", "lisse", undefined, null, undefined, N); for (let i = 0; i < 6; i++) { const a = i * 1.05; tube(L, [x - 1.1, 3.4, z], [x - 1.1 + 0.36 * Math.sin(a), 4.0 + 0.12 * (i % 3), z + 0.2 * Math.cos(a)], 0.04, "#3E7A3A"); sp(L, [x - 1.1 + 0.36 * Math.sin(a), 4.05 + 0.12 * (i % 3), z + 0.2 * Math.cos(a)], [0.26, 0.24, 0.26], ["#FFD23A", "#FF7AB0", "#FFFFFF"][i % 3], "tissu"); }
  B0(L, [x, 1.93, -1.62], [2.86, 1.12, 0.07], "#B8854A", "bois"); pq(L, [x, 1.93, -1.57], [2.78, 1.06], texTableau(), { rug: 0.9 }); pq(L, [x, 3.02, z + 0.7], [1.5, 0.44], texSigne(["ÉCOLE"], "#FFE07A", "#B8322A", 0.29), { rug: 0.5 }); B0(L, [x, 3.02, z + 0.66], [1.58, 0.52, 0.06], "#B8322A", "bois");
  tapis(L, [-0.6, 0, 1.7], [3.4, 3.1], "#F2A62A", "#FFF0D0"); sp(L, [0.35, 0.24, 3.8], [0.48, 0.48, 0.48], "#E8443A", "lisse"); sp(L, [0.35, 0.24, 3.8], [0.5, 0.13, 0.5], "#FFF6E4", "lisse", [0.5, 0, 0.4]); for (let i = 0; i < 5; i++) B0(L, [-1.6 + 0.24 * i, 0.03, 3.75 + 0.14 * alea(i * 5)], [0.07, 0.05, 0.42], ["#E8443A", "#3A86E0", "#F2C22A", "#3AA86A", "#8A5AC8"][i], "bois", null, [0, 0.5 * i, 0]); chaussures(L, [-1.3, 0, 2.5], 0.2, 3, 1); cartable(L, [0.75, 0, 0.35], -0.4, "#E8443A"); cartable(L, [-2.5, 0, 0.9], 0.4, "#3AA86A"); reverbere(L, [2.45, 0, -2.6], 1);
}
export const ETAL: V3 = [-0.9, 0, 0.1], H_ETAL = 1.12;
function marche(L: ListeO): void {
  const C = COULOIRS.marche; couloir(L, { ...C, dx: 0.9 }, { retour: { x1: 0.75, z: -1.7, ep: 2.0 }, tapis: [1.95, 1.7], lampes: [3.2, -5, -11] }); quartier(L, { ...C, x0: -9 }, -4, -21, { g: 2 }); const [x, , z] = ETAL;
  // le meuble à chaussures : des portillons, des souliers qui dépassent, et le marché dessus
  bx(L, [x, H_ETAL / 2, z], [3.1, H_ETAL - 0.04, 0.8], "#E8D8BC", "bois", undefined, null, undefined, "meuble"); bx(L, [x, H_ETAL - 0.03, z], [3.24, 0.09, 0.92], "#B87A42", "bois", undefined, null, undefined, "meuble"); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) { B0(L, [x - 1.02 + i * 1.02, 0.31 + j * 0.47, z + 0.42], [0.94, 0.4, 0.05], "#F6EAD2", "bois"); sp(L, [x - 1.02 + i * 1.02, 0.4 + j * 0.47, z + 0.47], [0.1, 0.1, 0.1], "#E8B43A", "metal"); } B0(L, [x + 1.02, 0.36, z + 0.55], [0.94, 0.4, 0.05], "#F6EAD2", "bois", null, [0.55, 0, 0]); chaussures(L, [x + 1.02, 0.3, z + 0.44], 0, 2, 3);
  for (const s of [-1, 1]) bx(L, [x + s * 1.5, 2.12, z - 0.3], [0.09, 2.0, 0.09], "#7E4C2A", "bois", undefined, null, undefined, "poteau"); for (let i = 0; i < 9; i++) { B0(L, [x - 1.48 + i * 0.37, 3.28, z + 0.1], [0.37, 0.07, 1.25], i % 2 ? "#FFF6E4" : "#EA4F38", "tissu", null, [0.26, 0, 0]); B0(L, [x - 1.48 + i * 0.37, 3.02, z + 0.7], [0.35, 0.22, 0.05], i % 2 ? "#FFF6E4" : "#EA4F38", "tissu"); }
  // paquets de chips, clémentines, olives
  const P = ["#F2C22A", "#E8443A", "#3AA86A"]; for (let i = 0; i < 6; i++) { const X = x - 1.28 + i * 0.27; B0(L, [X, H_ETAL + 0.26, z + 0.16 - 0.14 * (i % 2)], [0.27, 0.46, 0.14], P[i % 3], "lisse", null, [-0.14, 0.12 * (alea(i) - 0.5), 0]); sp(L, [X, H_ETAL + 0.25, z + 0.24 - 0.14 * (i % 2)], [0.15, 0.13, 0.04], "#FFF0B0", "mat"); }
  B0(L, [x + 0.88, H_ETAL + 0.1, z + 0.08], [0.86, 0.18, 0.56], "#A8683A", "bois"); for (let i = 0; i < 12; i++) sp(L, [x + 0.6 + 0.18 * (i % 4), H_ETAL + 0.24 + 0.05 * (i % 2), z - 0.08 + 0.17 * Math.floor(i / 4)], [0.18, 0.17, 0.18], "#FF9A2A", "lisse");
  pq(L, [x + 0.05, 3.72, z + 0.62], [1.7, 0.5], texSigne(["MARCHÉ"], "#2FB3A6", "#FFFFFF", 0.29), { rug: 0.5 }); B0(L, [x + 0.05, 3.72, z + 0.58], [1.8, 0.58, 0.06], "#1E7A72", "bois");
  tapis(L, [-0.7, 0, 2.1], [3.4, 2.6], "#3A6AB8", "#FFE9C4"); B0(L, [-0.1, 0.17, 4.1], [0.95, 0.3, 0.6], "#A8683A", "bois", null, [0, 0.2, 0]); for (let i = 0; i < 11; i++) sp(L, [-0.42 + 0.21 * (i % 4), 0.37 + 0.06 * (i % 2), 3.94 + 0.17 * Math.floor(i / 4) - 0.04 * (i % 4)], [0.2, 0.19, 0.2], "#FF9A2A", "lisse"); cartable(L, [-2.5, 0, 1.3], 0.5, "#F2A62A"); chaussures(L, [-1.2, 0, 3.0], 0.2, 3, 5);
}
/** Le terrain : deux porte-manteaux font les poteaux, une écharpe la barre. */
export const BUT_Z = -3.2;
function foot(L: ListeO): void {
  const C = COULOIRS.foot; couloir(L, C, { lampes: [4, -6, -12, -18], tapis: [0, 3.4] }); quartier(L, C, -5.2, -25, { g: 4 }); facade(L, C.x0 + 0.02, 0.4, 1, 1); facade(L, C.x1 - 0.02, 0.8, -1, 2);
  for (const s of [-1, 1]) reverbere(L, [s * 1.95, 0, BUT_Z], s > 0 ? 3 : 0); for (let i = 0; i < 8; i++) B0(L, [-1.62 + i * 0.463, 2.86 - 0.12 * Math.sin((PI * (i + 0.5)) / 8), BUT_Z], [0.48, 0.3, 0.09], i % 2 ? "#FFF6E4" : "#E8443A", "laine", null, [0, 0, 0.09 * Math.cos((PI * (i + 0.5)) / 8)]);
  cy(L, [0, 0.055, 0.4], [2.5, 0.02, 2.5], TAPIS2, "laine", undefined, null, undefined, N); cy(L, [0, 0.062, 0.4], [2.28, 0.02, 2.28], TAPIS, "laine", undefined, null, undefined, N); chaussures(L, [-2.3, 0, 2.3], 0.5, 2, 1); chaussures(L, [2.2, 0, 2.6], -0.5, 2, 4);
}
function ville(L: ListeO): void { const C = COULOIRS.ville; couloir(L, C, { lampes: [4.6, -3, -9, -15, -21, -27] }); quartier(L, C, 3.4, -29, { g: 5 }); chaussures(L, [-1.7, 0, 3.0], 0.5, 2, 3); chaussures(L, [1.75, 0, 2.2], -0.4, 2, 6); cartable(L, [1.95, 0, 0.9], -0.5, "#8A5AC8"); }
function seuil(L: ListeO): void {
  const C = COULOIRS.seuil; couloir(L, C, { lampes: [-3.4, 3, 9, 15, 21, 27] }); quartier(L, C, 30, -3, { g: 6 }); reverbere(L, [C.x0 + 0.62, 0, -6.6], 2); pq(L, [-0.55, 3.0, C.zp + 0.06], [1.5, 1.07], texArret(), { rug: 0.5 }); B0(L, [-0.55, 3.0, C.zp + 0.02], [1.6, 1.17, 0.05], "#D8DCE4", "tole"); cadre(L, [-2.1, 2.9, C.zp + 0.02], 0, [0.8, 0.6], texSourire(), "#D8A83A");
  chaussures(L, [-1.45, 0, 1.4], 0.5, 2, 2); chaussures(L, [1.5, 0, 2.0], -0.4, 2, 6);
}
/** Le mur du fond du couloir côté chambre : le bout du monde quand on regarde vers +z. */
const fondSeuil = (L: ListeO) => { const C = COULOIRS.seuil; pan(L, [C.x1, 0, C.z1], PI, C.x1 - C.x0); };

// ------------------------------------------------------------------ L'allée, la voiture
export const TOIT = 3.06, CEINTURE = 1.42;
function voiture(L: ListeO): void {
  const c = "#2FB3A6", c2 = nuance(c, 0.82), M = VM, n = "voiture", G = (p: V3, s: V3, k: string, f: Fam = "lisse", r?: V3) => B0(L, p, s, k, f, M, r);
  bx(L, [0, 0.36, -0.2], [3.3, 0.16, 5.4], "#2A2E3A", "lisse", undefined, M, undefined, N); for (const s of [-1, 1]) { bx(L, [s * 1.62, 0.86, -0.7], [0.18, 1.1, 3.5], c, "lisse", undefined, M, undefined, n); G([s * 1.72, 0.86, 0.28], [0.03, 0.78, 1.5], nuance(c, 1.1)); G([s * 1.75, 1.2, -0.3], [0.06, 0.08, 0.32], "#E8ECF2", "metal"); bx(L, [s * 1.62, 0.8, 2.1], [0.18, 0.9, 2.0], c, "lisse", undefined, M, undefined, n); G([s * 1.62, CEINTURE + 0.02, -0.7], [0.24, 0.07, 3.5], "#E8ECF2", "metal"); }
  // capot, calandre, phares, pare-chocs, plaque sans numéro
  bx(L, [0, 1.12, 2.1], [3.1, 0.24, 1.95], c, "lisse", [0.07, 0, 0], M, undefined, n); G([0, 1.26, 2.05], [0.5, 0.05, 1.8], "#FFF6E4", "lisse", [0.07, 0, 0]); bx(L, [0, 0.72, 3.02], [3.36, 0.74, 0.16], c2, "lisse", undefined, M, undefined, n); G([0, 0.78, 3.11], [1.5, 0.36, 0.06], "#23283A", "metal"); for (let i = 0; i < 4; i++) G([0, 0.66 + i * 0.09, 3.15], [1.44, 0.03, 0.04], "#D8DEE8", "metal"); for (const s of [-1, 1]) { cy(L, [s * 1.18, 0.84, 3.12], [0.52, 0.12, 0.52], "#E8ECF2", "metal", [PI / 2, 0, 0], M, undefined, N); cy(L, [s * 1.18, 0.84, 3.19], [0.42, 0.04, 0.42], "#FFF2C0", "lum", [PI / 2, 0, 0], M, 1.6, N); } G([0, 0.36, 3.16], [3.5, 0.22, 0.24], "#D8DEE8", "metal"); G([0, 0.38, 3.3], [0.86, 0.2, 0.03], "#FFFFFF", "lisse"); sp(L, [-0.12, 0.38, 3.32], [0.1, 0.1, 0.02], "#E8443A", "lisse", undefined, M); G([0.06, 0.38, 3.32], [0.16, 0.05, 0.02], "#3A4252", "lisse");
  // montants, toit (ouvert au-dessus de la passagère), pare-brise suggéré par son cadre
  for (const s of [-1, 1]) { bx(L, [s * 1.52, 2.2, 0.93], [0.13, 1.7, 0.14], c2, "lisse", [-0.25, 0, 0], M, undefined, N); bx(L, [s * 1.54, 2.22, -0.72], [0.13, 1.62, 0.2], c2, "lisse", undefined, M, undefined, N); bx(L, [s * 1.52, 2.22, -2.2], [0.14, 1.62, 0.2], c2, "lisse", [0.14, 0, 0], M, undefined, N); G([s * 1.5, TOIT - 0.02, -0.65], [0.2, 0.14, 2.9], c); }
  bx(L, [0.78, TOIT + 0.04, -0.7], [1.6, 0.12, 2.9], c, "lisse", undefined, M, undefined, "toit"); bx(L, [-0.76, TOIT + 0.04, -1.6], [1.56, 0.12, 1.1], c, "lisse", undefined, M, undefined, "toit"); G([-0.76, TOIT + 0.04, 0.62], [1.56, 0.12, 0.28], c); G([-0.76, TOIT + 0.13, -1.5], [1.2, 0.05, 1.0], "#2A3450", "lisse"); G([0, CEINTURE - 0.02, 1.16], [3.1, 0.12, 0.3], "#2A3040", "cuir"); G([0, 1.3, 0.98], [3.0, 0.3, 0.3], "#3A3240", "cuir");
  bx(L, [0, 1.1, -2.45], [3.2, 1.3, 0.2], c, "lisse", undefined, M, undefined, n); G([0, 2.1, -2.42], [2.9, 0.9, 0.05], "#BFD8E8", "verre");
  // sièges, rehausseur, volant, plancher
  bx(L, [0, PLANCHER - 0.05, -0.2], [3.1, 0.1, 3.0], "#3A3240", "laine", undefined, M, undefined, "plancher"); for (const s of [-1, 1]) { bx(L, [s * 0.8, PLANCHER + H_SIEGE / 2 - 0.02, -0.42], [1.2, H_SIEGE - 0.06, 1.0], "#C8844A", "cuir", undefined, M, undefined, "~siege"); bx(L, [s * 0.8, PLANCHER + H_SIEGE + 0.62, -0.98], [1.2, 1.4, 0.24], "#C8844A", "cuir", [-0.1, 0, 0], M, undefined, "~dossier"); for (const y of [0.4, 0.75]) G([s * 0.8, PLANCHER + H_SIEGE + y, -0.85], [1.0, 0.04, 0.05], "#A86A36", "cuir"); }
  bx(L, [-0.8, PLANCHER + H_SIEGE - 0.05 + REHAUSSE / 2, -0.36], [0.98, REHAUSSE, 0.86], "#F2C23A", "laine", undefined, M, undefined, "~rehausseur"); G([-0.8, PLANCHER + H_SIEGE - 0.05 + REHAUSSE / 2, 0.08], [0.98, 0.06, 0.04], "#E8504A", "laine");
  cy(L, [0.8, 1.62, 0.72], [0.78, 0.07, 0.78], "#2A2430", "cuir", [1.15, 0, 0], M, undefined, N); cy(L, [0.8, 1.63, 0.73], [0.6, 0.075, 0.6], "#C8844A", "cuir", [1.15, 0, 0], M, undefined, N); tube(L, ...([[0.8, 1.6, 0.76], [0.8, 1.35, 1.05]].map((q) => { const v = M.elements; return [v[0] * q[0] + v[4] * q[1] + v[8] * q[2] + v[12], q[1], v[2] * q[0] + v[6] * q[1] + v[10] * q[2] + v[14]] as V3; }) as [V3, V3]), 0.12, "#2A2430", "metal");
  for (const s of [-1, 1]) for (const z of [1.9, -1.7]) { cy(L, [s * 1.62, 0.44, z], [0.88, 0.32, 0.88], "#23252E", "cuir", [0, 0, PI / 2], M, undefined, N); cy(L, [s * 1.8, 0.44, z], [0.46, 0.03, 0.46], "#E8ECF2", "metal", [0, 0, PI / 2], M, undefined, N); G([s * 1.64, 0.92, z], [0.3, 0.12, 1.12], c2); }
  for (const s of [-1, 1]) { G([s * 1.86, 1.58, 0.92], [0.34, 0.26, 0.12], c); G([s * 1.86, 1.58, 0.86], [0.28, 0.2, 0.02], "#BFD8E8", "metal"); }
}
function allee(L: ListeO): void {
  sol(L, 0, 2, 12, 22, "#8A8494", "pave"); sol(L, -14, 0, 16, 34, "#6FA05A", "herbe", -0.04); sol(L, 14, 0, 16, 34, "#6FA05A", "herbe", -0.04); maison(L, repere([-0.6, 0, -6.6]), { l: 9.4, h: 6.9, p: 5, c: "#F2D49A", toit: "#B84A3A", volets: "#3A6AB8", porte: PORTE_C, lum: () => 0.9, etages: 2 });
  for (const x of [-7.4, 7.6]) maison(L, repere([x * 1.35, 0, -8.6]), { l: 6.2, h: 4.6, p: 4, c: x < 0 ? "#C8B0D8" : "#8AC0E0", toit: "#6A4A5A", volets: "#E8504A", lum: () => 0.7, etages: 1 }); for (const [x, z] of [[-4.6, -4.6], [4.7, -4.4], [5.6, -1.5], [-5.6, -1.2]]) bx(L, [x, 0.5, z], [1.6, 1.0, 1.0], "#4E9A4A", "herbe", undefined, null, undefined, "~haie"); lampadaire(L, [-5.2, 0, -3.0], 0.4, 1, 5.0); voiture(L); touffes(L, -6.8, 2, 2, 8, 30, 0, "#5E9A46"); chaussures(L, [-3.0, 0, 3.4], 0.6, 1, 0); cartable(L, [-1.7, 0, 4.3], 0.3, "#8A5AC8"); for (let i = 0; i < 16; i++) B0(L, [-3.4 + 7 * alea(i * 3), 0.015, 2.6 + 4.4 * alea(i * 7)], [0.24, 0.02, 0.16], ["#E8A83A", "#D8693A", "#F2C85A"][i % 3], "papier", null, [0, i, 0]); for (let i = 0; i < 6; i++) B0(L, [-0.2 + 0.5 * i, 0.012, 5.2], [0.3, 0.02, 0.3], "#F4ECE0", "beton");
  // les restes qu'on emporte toujours : une boîte et un sac de courges sur le capot
  B0(L, [0.9, 1.4, 1.9], [0.66, 0.24, 0.46], "#F2F6FA", "lisse", VM); B0(L, [0.9, 1.54, 1.9], [0.7, 0.06, 0.5], "#E8443A", "lisse", VM);
}
/** Panneau « les trois étapes » (lieu entrée, plan 2 de la scène 3). */
export function etapes(L: ListeO, p: V3, ry: number): void { pancarte(L, p, ry, [1.75, 2.14], texEtapes(), 2.35); }

export const fixe = memoLieu((ou) => {
  const L = liste();
  ({ entree, salon, rue, long, ancien, ecole, marche, foot, ville, seuil, allee } as Record<string, (L: ListeO) => void>)[ou]?.(L);
  if (ou === "seuil") fondSeuil(L);
  return L;
});
void [chaise, fenetre, radiateur, REHAUSSE];

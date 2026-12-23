/**
 * « Le mur » — les décors fixes : l'impasse et son mur immense (soir, neige), le jardin secret et ses deux ans de traces de roues, le jardin en fête une fois le mur
 * tombé, le terrain de la vieille photo (gris, puis en couleur). PUR, gardés en mémoire par lieu.
 */
import { arbre, banc, lampadaire, nuance, touffes } from "../atelier/decors";
import { bx, cable, cy, fondre, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { PI, alea, mel, tr, type M4, type V3 } from "../fleurs/poses";
import { poseVelo, velo } from "../ali/lieux/louisville/velo";
import { BANC, BUT, CHAISE_L, EP, FENTE, GANTS0, HM, LAMPE, ROSA_L } from "./histoire";
import { C, cage, plancheIci, poubelle } from "./objets";
import { texCarton, texInterdit, texMarques, texScore } from "./toile";

export type Lieu = "rue" | "rueNeige" | "crete" | "jardin" | "tout" | "boum" | "fete" | "photoNB" | "photoC";
const N = false as const;
const B = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", r?: V3, M: M4 | null = null, lum?: number, nom: string | false = N) => bx(L, p, s, c, k, r, M, lum, nom);

// ------------------------------------------------------------------ Les traces de roues, comme un schéma d'entraîneur
export type P2 = [number, number];
const arc = (x: number, z: number, r: number, a: number, b: number, n = 26): P2[] => Array.from({ length: n + 1 }, (_, i) => { const u = mel(a, b, i / n); return [x + r * Math.sin(u), z + r * Math.cos(u)] as P2; });
export const TRACES: P2[][] = [
  arc(0, BUT.z, 3.5, -1.42, 1.42), // l'arc devant le but
  Array.from({ length: 61 }, (_, i) => { const u = (i / 60) * 2 * PI; return [5.4 * Math.sin(u), -3.55 + 1.75 * Math.sin(2 * u)] as P2; }), // un grand huit
  arc(-7.0, -3.4, 1.35, 0, 2 * PI), arc(7.2, -6.6, 1.5, 0, 2 * PI), // demi-tours
  [[-8.6, -1.35], [-6, -1.3], [-3.2, -1.45], [-0.4, -1.3], [2.6, -1.4], [5.4, -1.3], [8.4, -1.4]], // le long du mur
  [[3.4, -10.4], [3.7, -9.2], [4.6, -8.2], [5.7, -7.5], [6.3, -6.2], [5.4, -4.6], [4.6, -2.7]], // de la porte au terrain
  arc(-5.6, -8.0, 1.15, -0.4, 5.6), [[-4.6, -7.4], [-3.6, -6.6], [-2.6, -5.9]],
];
function pasDe(T: P2[], pas: number): Array<{ x: number; z: number; a: number }> {
  const r: Array<{ x: number; z: number; a: number }> = [];
  for (let i = 0; i < T.length - 1; i++) { const [a, b] = [T[i], T[i + 1]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / pas)), an = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < n; k++) r.push({ x: mel(a[0], b[0], (k + 0.5) / n), z: mel(a[1], b[1], (k + 0.5) / n), a: an }); }
  return r;
}
const POINTS = TRACES.map((q) => pasDe(q, 0.32));
const loinTrace = (x: number, z: number) => { let m = 9; for (const Q of POINTS) for (const p of Q) { const d = (p.x - x) ** 2 + (p.z - z) ** 2; if (d < m) m = d; } return Math.sqrt(m); };

// ------------------------------------------------------------------ Le mur
const LEZARDE: Array<[number, number, number, number]> = [[-6.3, 3.6, 3.6, 3.4], [-4.2, 4.7, 1.9, 1.7], [5.9, 1.5, 3.2, 2.4], [6.6, 3.1, 2.0, 1.4], [4.7, 5.0, 2.4, 1.2]];
function lierre(L: ListeO, x0: number, x1: number, y1: number, n: number, z: number, g: number, neige = false): void {
  for (let i = 0; i < n; i++) { const u = alea(g + i * 1.3), x = mel(x0, x1, u), y = y1 - (y1 * 0.92) * Math.pow(alea(g + i * 2.7), 1.5) * (0.5 + 0.5 * Math.sin(u * 9 + g)), s = 0.2 + 0.2 * alea(i * 3.1); B(L, [x, y, z + 0.04 * alea(i)], [s, s * 0.9, 0.09], neige && i % 3 === 0 ? "#F4F8FF" : nuance("#3E7A34", 0.7 + 0.6 * alea(i * 5.3)), "herbe", [0.3 * (alea(i) - 0.5), 0.4 * (alea(i * 7) - 0.5), alea(i * 9) * 1.5]); }
}
/** Une tranche de mur de x0 à x1, avec son chaperon. */
function pan(L: ListeO, x0: number, x1: number, neige = false): void {
  const n = Math.max(1, Math.round((x1 - x0) / 5)), l = (x1 - x0) / n;
  for (let i = 0; i < n; i++) { const x = x0 + l * (i + 0.5); bx(L, [x, HM / 2 - 0.08, 0], [l, HM - 0.16, EP * 2], "#B4583C", "brique", undefined, null, undefined, "mur"); }
  const m = Math.round((x1 - x0) / 0.9), q = (x1 - x0) / m;
  for (let i = 0; i < m; i++) { const x = x0 + q * (i + 0.5); bx(L, [x, HM - 0.04, 0], [q - 0.03, 0.2, EP * 2 + 0.22], nuance("#C9B9A2", 0.92 + 0.16 * alea(i * 3)), "pierre", [0, 0, 0.012 * (alea(i) - 0.5)], null, undefined, "mur"); if (neige) sp(L, [x, HM + 0.1, 0], [q * 1.25, 0.34, EP * 2 + 0.34], "#FFFFFF", "neige"); }
}
/** Le panneau du mur et la marque à la craie : au-dessus du but dessiné, lisibles dans tous les plans du mur. */
export const PANNEAU: V3 = [-1.3, 4.42, 0], SCORE: V3 = [1.35, 4.4, 0];
export function panneau(L: ListeO, M: M4): void { bx(L, [0, 0, 0], [2.0, 1.34, 0.07], "#D8D4CA", "tole", undefined, M, undefined, N); pq(L, [0, 0, 0.042], [1.92, 1.28], texInterdit(), { M, rug: 0.5 }); }
function murRue(L: ListeO, neige = false): void {
  pan(L, -10, 10, neige);
  for (const [x, y, l, h] of LEZARDE) { B(L, [x, y, EP + 0.03], [l, h, 0.06], "#DCC6A2", "platre"); for (let i = 0; i < 7; i++) B(L, [x + (alea(i + x) - 0.5) * l, y + (i % 2 ? 0.5 : -0.5) * h, EP + 0.03], [0.4 + 0.4 * alea(i), 0.26, 0.055], "#DCC6A2", "platre", [0, 0, 0.5 * (alea(i * 3) - 0.5)]); }
  pq(L, [0, 2.8, EP + 0.075], [14, 5.6], texMarques(), { alpha: true, rug: 0.95 });
  pq(L, [SCORE[0], SCORE[1], EP + 0.085], [1.75, 1.1], texScore(), { alpha: true, rug: 0.95, r: [0, 0, 0.04] });
  panneau(L, tr(null, [PANNEAU[0], PANNEAU[1], EP + 0.1], [0, 0, -0.04]));
  lierre(L, 6.2, 10, HM - 0.1, 150, EP + 0.09, 3, neige); lierre(L, -10, -7.4, HM - 0.1, 90, EP + 0.09, 8, neige); lierre(L, 3.6, 7, HM, 46, EP + 0.1, 21, neige);
  // la fente entre deux briques
  B(L, [FENTE[0], FENTE[1], EP + 0.005], [0.62, 0.3, 0.05], "#5E2E22", "mat"); B(L, [FENTE[0], FENTE[1], EP + 0.02], [0.5, 0.22, 0.05], "#0A080A", "sans");
}

// ------------------------------------------------------------------ La maison de madame Rosa : trois étages, volets clos ou ouverts
function maisonRosa(L: ListeO, ouverte = false, neige = false): void {
  const x0 = 0.6, l = 8.6, h = 11.7, z = -11, c = ouverte ? "#F6E2B8" : "#D9C6A4";
  bx(L, [x0, h / 2, z - 2.5], [l, h, 5], c, "platre", undefined, null, undefined, "maison"); B(L, [x0, 0.45, z - 2.5], [l + 0.12, 0.9, 5.12], nuance(c, 0.72), "pierre");
  B(L, [x0, h + 0.05, z + 0.1], [l + 0.5, 0.24, 0.5], "#EFE4CE", "pierre");
  const pente = 0.66, lp = 3.1 / Math.cos(pente);
  for (const q of [-1, 1]) { B(L, [x0, h + 1.05, z - 2.5 + q * 1.5], [l + 0.9, 0.2, lp + 0.4], neige ? "#FFFFFF" : "#A84E36", neige ? "neige" : "beton", [q * pente, 0, 0]); if (!neige) for (let i = 0; i < 7; i++) B(L, [x0, h + 0.18 + 1.9 * (1 - (i + 0.5) / 7), z - 2.5 + q * 3.0 * ((i + 0.5) / 7)], [l + 0.92, 0.07, 0.12], "#8E3E2A", "beton", [q * pente, 0, 0]); }
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) B(L, [x0 + s * (l / 2 - 0.1), h + 0.2 + i * 0.4, z - 2.5], [0.2, 0.42, 5 * (1 - i / 5)], c, "platre");
  B(L, [x0 + 2.7, h + 2.1, z - 3.2], [0.7, 2.2, 0.7], "#A05238", "brique"); B(L, [x0 + 2.7, h + 3.25, z - 3.2], [0.9, 0.16, 0.9], "#D8CDB8", "pierre");
  const vol = ouverte ? "#3FA08E" : "#4E7E86";
  for (let e = 0; e < 3; e++) for (let i = 0; i < 2; i++) {
    const x = x0 + (i ? 2.05 : -2.05), y = [2.15, 5.7, 9.75][e];
    if (e === 0 && i === 1) { // porte-fenêtre et marche plate
      B(L, [x + 0.7, 1.55, z + 0.03], [2.0, 3.1, 0.1], "#FFE2A8", ouverte ? "lum" : "lisse", undefined, null, ouverte ? 0.9 : undefined); for (const dx of [-0.98, 0, 0.98]) B(L, [x + 0.7 + dx, 1.55, z + 0.1], [0.12, 3.1, 0.1], "#F4EEE0", "bois"); for (const dy of [0.9, 2.0, 3.08]) B(L, [x + 0.7, dy, z + 0.1], [2.0, 0.1, 0.1], "#F4EEE0", "bois");
      B(L, [x + 0.7, 0.05, z + 0.7], [2.4, 0.1, 1.4], "#C8BDA8", "pierre"); continue;
    }
    B(L, [x, y, z + 0.02], [1.7, 2.1, 0.08], ouverte ? "#FFE0A0" : "#4A4E58", ouverte ? "lum" : "lisse", undefined, null, ouverte ? 1.0 : undefined); B(L, [x, y - 1.12, z + 0.16], [2.1, 0.14, 0.36], "#EFE4CE", "pierre"); B(L, [x, y + 1.14, z + 0.08], [2.0, 0.16, 0.2], "#EFE4CE", "pierre");
    for (const s of [-1, 1]) {
      const M = tr(null, [x + s * (ouverte ? 1.32 : 0.43), y, z + 0.13]); B(L, [0, 0, 0], [0.83, 2.06, 0.1], vol, "bois", undefined, M); for (let k = 0; k < 9; k++) B(L, [0, -0.86 + k * 0.215, 0.06], [0.64, 0.07, 0.05], nuance(vol, 0.78), "bois", [0.4, 0, 0], M);
    }
    if (!ouverte) B(L, [x, y, z + 0.24], [0.9, 0.12, 0.05], "#3A3E46", "metal"); else { for (const dx of [0, -0.8, 0.8]) B(L, [x + dx, y, z + 0.08], [0.09, 2.0, 0.07], "#FFFDF4", "bois"); for (let k = 0; k < 7; k++) sp(L, [x - 0.8 + k * 0.27, y - 0.9 + 0.08 * alea(k), z + 0.34], [0.26, 0.24, 0.24], ["#E8364A", "#FF8AA8", "#3E9A46"][k % 3], "herbe"); }
  }
}

// ------------------------------------------------------------------ L'impasse
function pavillon(L: ListeO, x: number, z: number, ry: number, l: number, h: number, c: string, toit: string, vol: string, lum: number, neige = false): void {
  const M = tr(null, [x, 0, z], [0, ry, 0]), p = 5;
  bx(L, [0, h / 2, -p / 2], [l, h, p], c, "platre", undefined, M, undefined, "maison"); B(L, [0, 0.35, -p / 2], [l + 0.1, 0.7, p + 0.1], nuance(c, 0.7), "pierre", undefined, M);
  for (const q of [-1, 1]) B(L, [0, h + 0.95, -p / 2 + q * 1.45], [l + 0.6, 0.22, 3.7], neige ? "#FFFFFF" : toit, neige ? "neige" : "beton", [q * 0.66, 0, 0], M); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) B(L, [s * (l / 2 - 0.1), h + 0.2 + i * 0.45, -p / 2], [0.2, 0.47, p * (1 - i / 4.4)], c, "platre", undefined, M);
  B(L, [l * 0.28, h + 1.8, -p * 0.6], [0.6, 1.7, 0.6], "#A85A42", "brique", undefined, M);
  const n = Math.max(2, Math.round(l / 2.4)), et = h > 4.6 ? 2 : 1;
  for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) {
    const X = -l / 2 + (l * (i + 0.5)) / n, y = 1.95 + e * 2.8, al = alea(x * 3 + i * 5 + e * 11) < lum;
    if (!e && i === Math.floor(n / 2)) { B(L, [X, 1.45, 0.04], [1.3, 2.9, 0.12], vol, "bois", undefined, M); B(L, [X, 3.0, 0.1], [1.7, 0.14, 0.5], toit, "beton", undefined, M); B(L, [X, 0.08, 0.4], [1.7, 0.16, 0.8], "#B8B2A4", "pierre", undefined, M); sp(L, [X + 0.45, 1.4, 0.13], [0.12, 0.12, 0.12], "#E8C050", "metal", undefined, M); continue; }
    B(L, [X, y, 0.03], [1.15, 1.35, 0.08], al ? "#FFD486" : "#47566A", al ? "lum" : "lisse", undefined, M, al ? 1.35 : undefined); for (const [dx, dy, a, b] of [[0, 0, 0.08, 1.35], [0, 0.1, 1.15, 0.08], [0, 0.72, 1.35, 0.12], [0, -0.74, 1.4, 0.12]]) B(L, [X + dx, y + dy, 0.09], [a, b, 0.12], "#F6EFE0", "bois", undefined, M); for (const q of [-1, 1]) B(L, [X + q * 0.9, y, 0.08], [0.52, 1.4, 0.08], vol, "bois", undefined, M);
  }
}
function impasse(L: ListeO, neige = false): void {
  const sol = neige ? "#F2F6FC" : "#8E8A92", f: Fam = neige ? "neige" : "beton";
  for (const x of [-9, -3, 3, 9]) for (const z of [3.35, 9.35, 15.35]) bx(L, [x, -0.15, z], [6, 0.3, 6], x === -3 || x === 3 ? sol : nuance(sol, 0.97), f, undefined, null, undefined, "sol");
  B(L, [0, 0.02, 0.85], [20, 0.1, 1.0], neige ? "#FFFFFF" : "#C2B6A6", neige ? "neige" : "pave"); 
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { B(L, [s * 7.6, 0.06, 2.9 + i * 4], [1.9, 0.12, 3.98], neige ? "#FFFFFF" : "#B8ACA0", neige ? "neige" : "pave"); B(L, [s * 6.6, 0.07, 2.9 + i * 4], [0.16, 0.15, 3.9], neige ? "#EAF0FA" : "#D8D2C6", "pierre"); }
  if (!neige) {
    cy(L, [1.9, 0.0, 8.7], [1.1, 0.04, 1.1], "#5E5C64", "metal", undefined, null, undefined, N); for (let i = 0; i < 5; i++) B(L, [1.9, 0.025, 8.35 + i * 0.17], [0.7, 0.02, 0.05], "#4A4850", "metal");
    // marelle à la craie, lignes au sol
    for (let i = 0; i < 5; i++) for (const [dx, dz, a, b] of [[0, 0, 0.8, 0.045], [-0.4, 0.4, 0.045, 0.8], [0.4, 0.4, 0.045, 0.8]]) B(L, [4.2 + dx, 0.012, 6.2 + i * 0.8 + dz], [a, 0.03, b], "#FFF9E8", "mat");
    for (let i = 0; i < 34; i++) B(L, [-6 + 12 * alea(i * 3.3), 0.02, 0.6 + 13 * alea(i * 5.7) ** 1.4], [0.17, 0.02, 0.12], ["#D8893A", "#B8542E", "#E8B84A"][i % 3], "papier", [0.2 * alea(i), alea(i) * 6, 0.1]);
    for (const [x, z, a, b] of [[-3.6, 6.9, 1.9, 1.1], [3.0, 3.2, 1.4, 0.8]]) cy(L, [x, 0.004, z], [a, 0.02, b], "#7E8CA8", "verre", undefined, null, undefined, N);
  } else {
    // un petit bonhomme de neige, coiffé d'un vieux ballon crevé
    const S: V3 = [2.35, 0, 6.4]; sp(L, [S[0], 0.5, S[2]], [1.25, 1.1, 1.25], "#FFFFFF", "neige"); sp(L, [S[0], 1.25, S[2]], [0.85, 0.8, 0.85], "#FFFFFF", "neige"); B(L, [S[0] - 0.1, 1.25, S[2] - 0.46], [0.09, 0.09, 0.3], "#F08A2A", "lisse"); for (const q of [-1, 1]) sp(L, [S[0] + q * 0.14, 1.42, S[2] - 0.38], [0.1, 0.1, 0.1], "#1E1E24", "lisse"); sp(L, [S[0], 1.68, S[2]], [0.62, 0.24, 0.62], C.orange, "lisse");
    for (let i = 0; i < 16; i++) sp(L, [-6 + 12 * alea(i * 3), 0.02, 1.5 + 11 * alea(i * 7)], [1.0 + alea(i), 0.22, 0.8 + alea(i * 2)], "#FFFFFF", "neige");
  }
  // maisons au fond de l'impasse, garages et haies sur les côtés
  pavillon(L, -7.4, 19.5, PI, 6.6, 5.6, "#E9B98C", "#8E4A3A", "#3E6E8A", 0.6, neige); pavillon(L, 0.1, 21, PI, 7.2, 6.0, "#CFE0D2", "#5E6A78", "#B8483A", 0.55, neige); pavillon(L, 7.7, 19.5, PI, 6.4, 5.2, "#F2D9A2", "#94503A", "#4A8A5A", 0.7, neige);
  for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, z = 3 + i * 1.55; B(L, [s * 9.7, 0.95, z], [1.3, 1.9 + 0.2 * alea(i), 3.0], nuance(neige ? "#DDE8E4" : "#4E7E3E", 0.86 + 0.24 * alea(i * 3)), "herbe"); }
  arbre(L, [-9.6, 0, 8.2], 7.5, 0, { nu: true, g: 1 }); arbre(L, [9.4, 0, 11.8], 8.2, 0, { nu: true, g: 4 }); arbre(L, [-3.6, 0, 24.5], 10, 0, { c: "#5E7E4A", g: 2 }); arbre(L, [5, 0, 26], 11, 0, { c: "#6E8648", g: 6 });
  lampadaire(L, [7.0, 0, 12.6], -PI / 2, 1);
  poubelle(L, [5.5, 0, 1.25], 0.08, "#3E9A46", neige); poubelle(L, [6.6, 0, 1.3], -0.12, "#F2C42E", neige);
  velo(L, tr(poseVelo([-5.2, 0.05, 1.15], PI / 2 - 0.05, 0.16), [0, 0, 0], undefined, 1.5), { roue: 0.4, ped: 0.4 }, true);
  if (neige) for (let i = 0; i < 6; i++) sp(L, [-6.2 + i * 0.4, 0.1, 1.2], [0.6, 0.3, 0.6], "#FFFFFF", "neige");
}
/** Cartons oubliés par le camion : « FRAGILE, MEILLEUR POTE ». */
export function cartons(L: ListeO): void {
  const M = tr(null, [-1.75, 0, 9.9], [0, PI - 0.38, 0]); B(L, [0, 0.52, 0], [1.3, 1.04, 0.9], "#C89A62", "papier", undefined, M, undefined, "carton"); pq(L, [0, 0.52, 0.456], [1.24, 0.99], texCarton(), { M, rug: 0.85 }); B(L, [0, 1.05, 0], [1.3, 0.02, 0.2], "#E8D2A0", "papier", undefined, M);
}

// ------------------------------------------------------------------ Le jardin
function solJardin(L: ListeO, c: string): void { for (const x of [-7.5, -2.5, 2.5, 7.5]) for (const z of [-3.1, -8.4]) bx(L, [x, -0.15, z], [5, 0.3, z > -5 ? 5.5 : 5.3], c, "herbe", undefined, null, undefined, "sol"); }
function herbesHautes(L: ListeO): void {
  for (const Q of POINTS) for (const p of Q) {
    const M = tr(null, [p.x, 0, p.z], [0, p.a, 0]); B(L, [0, 0.012, 0], [1.42, 0.03, 0.4], "#C9BC72", "herbe", undefined, M);
    for (const s of [-1, 1]) B(L, [s * 0.52, 0.03, 0], [0.24, 0.035, 0.4], "#7A5530", "mat", undefined, M);
  }
  // l'herbe couchée autour d'elle, et sous le fauteuil
  cy(L, [ROSA_L[0] - 0.35, 0.02, ROSA_L[2] - 1.3], [4.4, 0.04, 4.6], "#B9B25E", "herbe", undefined, null, undefined, N); cy(L, [CHAISE_L[0], 0.018, CHAISE_L[2]], [2.6, 0.04, 2.6], "#B0AC58", "herbe", undefined, null, undefined, N);
  const pas = 0.36; let i = 0;
  for (let x = -9.6; x < 9.8; x += pas) for (let z = -10.6; z < -0.75; z += pas) {
    i++; const X = x + (alea(i * 1.7) - 0.5) * 0.3, Z = z + (alea(i * 2.9) - 0.5) * 0.3;
    if (loinTrace(X, Z) < 0.86 || Math.hypot(X + 0.1, (Z + 2.9) * 0.45) < 0.95) continue;
    if (Math.hypot(X - ROSA_L[0] + 0.35, (Z - ROSA_L[2] + 1.3) * 0.95) < 2.15 || Math.hypot(X - CHAISE_L[0], Z - CHAISE_L[2]) < 1.25 || Math.abs(X) < BUT.l + 0.2 && Z < BUT.z + 0.4) continue;
    const h = 0.55 + 0.75 * alea(i * 3.3), c = ["#8CB244", "#7CA23C", "#A8BC4C", "#C4BC5C"][Math.floor(alea(i * 5.1) * 4)];
    for (let k = 0; k < 2; k++) B(L, [X + 0.09 * k, h * 0.5, Z + 0.07 * k], [0.12, h * (k ? 0.8 : 1), 0.06], nuance(c, 0.86 + 0.26 * alea(i + k)), "herbe", [0.36 * (alea(i * 7 + k) - 0.5), alea(i + k * 3) * 3, 0.5 * (alea(i * 11 + k) - 0.5)]);
    if (i % 23 === 0) sp(L, [X, h + 0.03, Z], [0.16, 0.12, 0.16], ["#FFFFFF", "#FFD23A", "#E86A9A"][i % 3], "herbe");
  }
}
function clotures(L: ListeO): void {
  for (const s of [-1, 1]) for (let i = 0; i < 12; i++) { bx(L, [s * 9.95, 1.15, -0.9 - i * 0.88], [0.1, 2.3 + 0.12 * alea(i), 0.8], nuance("#9A7450", 0.85 + 0.3 * alea(i * 3 + s)), "bois", undefined, null, undefined, "palissade"); }
  arbre(L, [-8.3, 0, -9.6], 6.6, 0, { c: "#6E9A48", g: 2 }); arbre(L, [8.6, 0, -3.0], 5.4, 0, { c: "#88A84E", g: 5 });
}
/** Le mur vu du jardin : nu, moussu, un vieux banc au pied. */
function murJardin(L: ListeO): void { pan(L, -10, 10); lierre(L, -10, -4, HM, 190, -EP - 0.06, 31); lierre(L, 4.6, 10, HM, 170, -EP - 0.06, 44); lierre(L, -4, 4.6, HM, 60, -EP - 0.06, 57); for (let i = 0; i < 26; i++) { const a = alea(i * 3.7), b = alea(i * 8.1); cy(L, [-3 + 6 * a, 1.2 + 3.4 * b, -EP - 0.005], [0.52, 0.02, 0.52], "#8E4632", "brique", [PI / 2, 0, 0], null, undefined, N); } }

// ------------------------------------------------------------------ La fête
function tondu(L: ListeO): void {
  for (let i = 0; i < 9; i++) bx(L, [0, -0.15, -0.95 - i * 1.15], [20, 0.3, 1.16], i % 2 ? "#6CB43C" : "#82C848", "herbe", undefined, null, undefined, "sol");
  for (const p of pasDe(arc(0, BUT.z, 3.5, -1.55, 1.55), 0.32)) B(L, [p.x, 0.012, p.z], [0.1, 0.03, 0.34], "#FFFFFF", "mat", [0, p.a, 0]);
  for (let i = 0; i < 26; i++) sp(L, [-9 + 18 * alea(i * 3), 0.05, -1 - 9 * alea(i * 7)], [0.13, 0.08, 0.13], ["#FFFFFF", "#FFD23A"][i % 2], "herbe");
}
/** Ce qui reste du mur : deux pans en escalier et, au milieu, un rang de briques devenu banc. */
function restes(L: ListeO): void {
  for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { const x = s * (5.55 + i * 0.62), h = [1.4, 2.7, 3.9, 4.9, 5.7][i]; bx(L, [x, h / 2, 0], [0.62, h, EP * 2], "#B4583C", "brique", undefined, null, undefined, "mur"); }
  pan(L, 8.35, 10); pan(L, -10, -8.35);
  for (let r = 0; r < 2; r++) for (let i = 0; i < 3; i++) bx(L, [BANC.x - 0.57 + i * 0.57 + (r ? 0 : 0.0), 0.13 + r * 0.26, BANC.z], [0.56, 0.25, EP * 2], nuance("#BE5E40", 0.9 + 0.2 * alea(i + r * 3)), "pierre", undefined, null, undefined, "banc de briques");
}
function decorFete(L: ListeO): void {
  tondu(L); clotures(L); maisonRosa(L, true); cage(L, 0, true); restes(L); plancheIci(L);
  cable(L, [-5.5, 1.6, -0.1], [-3.6, 6.8, -10.9], 0.9, 0.045, "#FFF4DC", 9); cable(L, [5.5, 1.6, -0.1], [4.7, 6.8, -10.9], 0.9, 0.045, "#FFF4DC", 9); cable(L, [-3.6, 6.8, -10.8], [4.7, 6.8, -10.8], 0.7, 0.045, "#FFF4DC", 9);
  const col = ["#F47A1C", "#2B62D8", "#F6C62C", "#E4506A", "#3FA08E"];
  for (const [a, b, cr] of [[[-5.5, 1.6, -0.1], [-3.6, 6.8, -10.9], 0.9], [[5.5, 1.6, -0.1], [4.7, 6.8, -10.9], 0.9], [[-3.6, 6.8, -10.8], [4.7, 6.8, -10.8], 0.7]] as Array<[V3, V3, number]>) for (let i = 1; i < 14; i++) { const u = i / 14; B(L, [mel(a[0], b[0], u), mel(a[1], b[1], u) - cr * 4 * u * (1 - u) - 0.2, mel(a[2], b[2], u)], [0.32, 0.34, 0.03], col[i % 5], "tissu", [0, a[2] === b[2] ? 0 : PI / 2, PI / 4]); }
  // table du goûter
  bx(L, [-6.2, 0.98, -7.4], [2.2, 0.1, 1.1], "#FFFFFF", "tissu", [0, 0.3, 0], null, undefined, "table"); for (const q of [-1, 1]) B(L, [-6.2 + q * 0.8, 0.48, -7.4], [0.12, 0.96, 0.12], "#9A6A3E", "bois"); for (let i = 0; i < 5; i++) cy(L, [-6.9 + i * 0.34, 1.2, -7.35 + 0.2 * alea(i)], [0.17, 0.34, 0.17], col[i], "lisse", undefined, null, undefined, N);
}

// ------------------------------------------------------------------ Le terrain de la photo
function photo(nb: boolean): ListeO {
  const L = liste(), g = (c: string) => { if (!nb) return c; const n = parseInt(c.slice(1), 16), v = Math.round(0.3 * ((n >> 16) & 255) + 0.55 * ((n >> 8) & 255) + 0.15 * (n & 255)).toString(16).padStart(2, "0"); return `#${v}${v}${v}`; };
  for (let i = 0; i < 6; i++) bx(L, [0, -0.15, 3.4 - i * 1.6], [16, 0.3, 1.61], g(i % 2 ? "#5AA83A" : "#72BE46"), "herbe", undefined, null, undefined, "sol");
  for (const s of [-1, 1]) cy(L, [s * 3.1, 1.75, -1.6], [0.2, 3.5, 0.2], g("#FFFFFF"), "lisse", undefined, null, undefined, "poteau"); tube(L, [-3.2, 3.5, -1.6], [3.2, 3.5, -1.6], 0.2, g("#FFFFFF"), "lisse");
  for (let i = 0; i <= 12; i++) tube(L, [-3.1 + i * 0.517, 3.5, -1.6], [-3.1 + i * 0.517, 0, -3.1], 0.03, g("#E8E8E8")); for (let j = 0; j < 7; j++) tube(L, [-3.1, 0.5 * j, -3.1 + 0.214 * j], [3.1, 0.5 * j, -3.1 + 0.214 * j], 0.03, g("#E8E8E8"));
  for (let r = 0; r < 5; r++) { bx(L, [0, 0.5 + r * 0.55, -5 - r * 0.85], [16, 1.0 + r * 1.1, 0.85], g("#C8B49A"), "bois", undefined, null, undefined, N); for (let i = 0; i < 17; i++) { const x = -7.6 + i * 0.95 + (r % 2) * 0.4, y = 1.5 + r * 1.1, k = r * 17 + i, h = g(["#C8323A", "#2E5AA8", "#F2D24A", "#3E8A5A", "#F0EADC", "#B85A8A"][Math.floor(alea(k * 3.1) * 6)]); B(L, [x, y, -5 - r * 0.85], [0.62, 0.7, 0.4], h, "tissu"); sp(L, [x, y + 0.62, -5 - r * 0.85], [0.44, 0.5, 0.44], g(["#F2C8AC", "#D8A070", "#A06A44"][k % 3]), "peau"); if (k % 3 === 0) B(L, [x, y + 0.86, -5 - r * 0.85], [0.5, 0.16, 0.5], g(["#5A3A26", "#3A3A44"][k % 2]), "tissu"); } }
  for (const s of [-1, 1]) { arbre(L, [s * 6.4, 0, -8], 9, 0, { c: g("#4E8E3E"), tronc: g("#6A4A32"), g: s + 2 }); }
  for (let i = 0; i < 5; i++) B(L, [-6 + i * 3, 0.45, -4.3], [2.7, 0.9, 0.12], g(["#F6E8C8", "#F2D24A"][i % 2]), "bois");
  return L;
}

export const fixe = memoLieu((ou: string): ListeO => {
  const L = liste();
  if (ou === "photoNB" || ou === "photoC") return photo(ou === "photoNB");
  if (ou === "rue" || ou === "rueNeige" || ou === "crete" || ou === "tout") { impasse(L, ou === "rueNeige"); murRue(L, ou === "rueNeige"); }
  if (ou === "rue" || ou === "rueNeige") maisonRosa(L, false, ou === "rueNeige");
  if (ou === "crete") {
    // côté jardin : le mystère, une masse d'ombre d'où sortent deux gants
    bx(L, [0, -0.15, -5.5], [20, 0.3, 10.2], "#0C1420", "sans", undefined, null, undefined, N);
    for (let i = 0; i < 150; i++) { const x = -5 + 15 * alea(i * 3.1), z = -1.1 - 7.5 * alea(i * 5.3) ** 1.3, s = 1.1 + 1.0 * alea(i * 7.9), pres = Math.hypot(x - GANTS0[0], z - GANTS0[2]), y = 0.5 + 1.9 * alea(i * 2.3) - (pres < 1.3 ? 0.9 : 0); sp(L, [x, Math.min(y, pres < 1.5 ? 1.0 : 2.6), z], [s, s * 0.8, s], ["#121E2C", "#16273A", "#0E1824", "#1A2C3A"][i % 4], "sans"); }
  }
  if (ou === "jardin" || ou === "tout") { solJardin(L, "#8A8A44"); herbesHautes(L); clotures(L); maisonRosa(L); cage(L, 0); plancheIci(L); if (ou === "jardin") murJardin(L); }
  if (ou === "boum" || ou === "fete") {
    impasse(L); decorFete(L);
    if (ou === "fete") for (let i = 0; i < 54; i++) { const s = i % 2 ? 1 : -1, x = s * (2.4 + 3.2 * alea(i * 3.7)), z = 1.7 * (alea(i * 5.9) - 0.35); bx(L, [x, 0.12 + 0.16 * (i % 5 === 0 ? 1 : 0), z], [0.56, 0.25, 0.32], nuance("#BE5E40", 0.82 + 0.3 * alea(i)), "pierre", [0.3 * (alea(i) - 0.5), alea(i * 7) * 3, 0.3 * (alea(i * 2) - 0.5)], null, undefined, N); }
  }
  touffes(L, -7.6, 1.3, 2.4, 0.5, 14, 0, "#6E9A46", 0, 5); touffes(L, 1.8, 0.55, 5, 0.25, 26, 0, "#7EA24A", 0.05, 9);
  if (ou !== "boum" && ou !== "fete" && ou !== "jardin") void banc;
  return L;
});
void LAMPE; void fondre;

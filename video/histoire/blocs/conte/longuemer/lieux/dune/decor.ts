/**
 * Lieu « dune » : les décors FIXES, un par variante, gardés en mémoire. La mer est vers −z, la ville vers +z ; la cabane de papa est à z ≈ 64. PUR.
 * `fete` et `vieux` reprennent tels quels les décors du chapitre 6 (`rochers/decor.ts`) : même ville, même dune, même cabane (planche jaune, un seul œil peint, liston bleu). On n'y ajoute que
 * le sol de la dune, qui porte les pas (le sable modelé vient avec `champs`).
 */
import { fenetre, maison, mur, repere, table, touffes, tapis } from "../../../atelier/decors";
import { bx, cy, liste, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { CABANE, FACE_MER, Y_PROM, maisonDos, oeil, plage, villeSoir, dune as duneCommune, ySable, yDune } from "../../commun";
import { barque } from "../ponton/barque";
import { fixe as ponton } from "../ponton/decor";
import { fixe as rochers } from "../rochers/decor";
import type { Ou } from "./coupe";

const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };
/** Une liste, moins ce que `garde` refuse (centre et taille de chaque pièce). */
export function filtre(L: ListeO, src: ListeO, garde: (p: V3, s: V3) => boolean): void {
  const ok = (m: M4) => { const e = m.elements; return garde([e[12], e[13], e[14]], [Math.hypot(e[0], e[1], e[2]), Math.hypot(e[4], e[5], e[6]), Math.hypot(e[8], e[9], e[10])]); };
  for (const k of ["b", "c", "s"] as const) for (const x of src[k]) if (ok(x.m)) L[k].push(x);
  for (const x of src.p) if (ok(x.m)) L.p.push(x);
}
/** Le sol de la dune : même relief que le sable modelé, 7 cm dessous. */
function solDune(L: ListeO): void {
  const px = 2.4, pz = 1.2;
  for (let z = 39.6; z < 80; z += pz) for (let x = -43.2; x < 43.3; x += px) {
    const a = Math.atan((yDune(x, z + pz / 2) - yDune(x, z - pz / 2)) / pz), b = Math.atan((yDune(x + px / 2, z) - yDune(x - px / 2, z)) / px), e = 0.5;
    bx(L, [x, yDune(x, z) - 0.07 - (e / 2) * Math.cos(a), z + (e / 2) * Math.sin(a)], [px + 0.03, e, pz / Math.cos(a) + 0.02], "#D9C394", "platre", [-a, 0, b], null, undefined, "sable");
  }
}
/** Herbes qui gêneraient la course (la piste, à côté du sentier) ou la vue sur la cabane. */
const piste = (p: V3): boolean => p[2] > 39 && p[2] < 62.2 && p[0] > 0.9 && p[0] < 4.1;

// ------------------------------------------------------------------ La cabane, dedans
/** Pièce : x de −4,6 à 4,6, z de 0 (ouvert vers nous, côté mer) à 4,6 ; le banc à z = 2,3. */
export const CH = { x: 4.6, z: 4.6, h: 3.7, banc: 0.52, zb: 2.32, papa: [-0.78, 0, 2.28] as V3, garcon: [0.72, 0, 2.28] as V3, lampe: [-2.55, 0.92, 2.0] as V3, poele: [3.35, 0, 3.0] as V3 };
function cabane(L: ListeO): void {
  const { x: X, z: Z, h } = CH, bois = "#7A6250", clair = "#8E745E", sombre = "#5A4838";
  bx(L, [0, -0.15, Z / 2 - 0.8], [2 * X + 0.6, 0.3, Z + 2.4], "#6A5240", "parquet", undefined, null, undefined, "sol"); bx(L, [0, h + 0.1, Z / 2 - 0.4], [2 * X + 0.4, 0.2, Z + 1.4], "#4E4034", "bois", undefined, null, undefined, false);
  for (let i = 0; i < 26; i++) bx(L, [-X + 0.18 + i * 0.355, h / 2, Z + 0.06], [0.345, h, 0.12], [bois, clair, "#6E5848"][(i * 5) % 3], "bois", undefined, null, undefined, i ? false : "mur"); bx(L, [0, h / 2, Z + 0.2], [2 * X, h, 0.12], sombre, "bois", undefined, null, undefined, "mur");
  for (const s of [-1, 1]) { bx(L, [s * (X + 0.1), h / 2, Z / 2 - 0.4], [0.2, h, Z + 1.4], bois, "bois", undefined, null, undefined, "mur"); for (let i = 0; i < 15; i++) bx(L, [s * (X - 0.02), h / 2, -0.9 + i * 0.38], [0.06, h, 0.03], sombre, "sans", undefined, null, undefined, false); }
  for (const z of [0.4, 2.0, 3.6]) bx(L, [0, h - 0.16, z], [2 * X, 0.24, 0.2], sombre, "bois", undefined, null, undefined, false);
  // le banc : un bordé du bateau sur deux caisses
  bx(L, [0, CH.banc - 0.05, CH.zb], [3.9, 0.1, 0.66], "#F2C21E", "bois", undefined, null, undefined, "banc"); bx(L, [0, CH.banc - 0.13, CH.zb - 0.32], [3.9, 0.12, 0.05], "#2F5F8A", "bois", undefined, null, undefined, false);
  for (const s of [-1, 1]) { bx(L, [s * 1.62, (CH.banc - 0.1) / 2, CH.zb], [0.52, CH.banc - 0.1, 0.56], "#A8743E", "bois", undefined, null, undefined, "caisse"); for (const y of [0.1, 0.3]) bx(L, [s * 1.62, y, CH.zb - 0.29], [0.54, 0.07, 0.03], "#8A5A36", "bois", undefined, null, undefined, false); }
  // sept hivers : sept encoches dans la planche, à côté du filet
  bx(L, [1.75, 2.35, Z - 0.05], [1.5, 0.62, 0.06], "#A98A66", "bois", [0, 0, 0.02], null, undefined, false); for (let i = 0; i < 7; i++) bx(L, [1.2 + i * 0.18, 2.35, Z - 0.09], [0.05, 0.42, 0.03], "#3A2A20", "sans", [0, 0, 0.12 * (alea(i) - 0.5)], null, undefined, false);
  // le filet pendu, ses flotteurs
  for (let i = 0; i < 9; i++) { tube(L, [-3.9 + i * 0.3, 3.2 - 0.25 * Math.sin((i / 8) * PI), Z - 0.1], [-3.75 + i * 0.26, 1.35, Z - 0.12], 0.02, "#7E9A8A"); if (i < 7) tube(L, [-3.9 + 0.05 * i, 3.0 - i * 0.24, Z - 0.13], [-1.5 - 0.06 * i, 3.05 - i * 0.24, Z - 0.13], 0.02, "#7E9A8A"); if (i % 2) sp(L, [-3.8 + i * 0.28, 1.36, Z - 0.16], [0.2, 0.24, 0.2], "#E8703A", "lisse"); }
  // le hamac, l'autre rame, l'étagère et ses coquillages
  tube(L, [4.35, 2.5, 4.3], [4.35, 2.5, 0.6], 0.035, "#C8B48A"); tube(L, [0.35, 0.05, Z - 0.16], [0.62, 3.3, Z - 0.08], 0.08, "#C8925A", "bois"); bx(L, [0.64, 3.3, Z - 0.1], [0.28, 0.6, 0.05], "#F4F0E4", "bois", [0, 0, -0.08], null, undefined, false);
  bx(L, [-X + 0.34, 1.75, 2.3], [0.5, 0.07, 2.0], sombre, "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 6; i++) sp(L, [-X + 0.36, 1.88, 1.5 + 0.32 * i], [0.2, 0.17, 0.24], ["#F2C6BA", "#F4ECD8", "#E8B08A", "#D8CCE6", "#F4ECD8", "#9CC4DC"][i], "lisse");
  // la table basse de la lampe, le poêle et son tuyau, une couverture, un seau
  const [lx, , lz] = CH.lampe; bx(L, [lx, 0.3, lz], [0.72, 0.6, 0.62], "#8A5A36", "bois", undefined, null, undefined, "caisse"); for (const y of [0.14, 0.44]) bx(L, [lx, y, lz - 0.32], [0.74, 0.09, 0.03], "#6A4228", "bois", undefined, null, undefined, false);
  const [px, , pz] = CH.poele; cy(L, [px, 0.72, pz], [0.86, 1.1, 0.86], "#33363E", "metal", undefined, null, undefined, "poele"); cy(L, [px, 2.6, pz], [0.24, 2.8, 0.24], "#3E424C", "metal", undefined, null, undefined, false); for (const a of [0.8, 2.4, 4.0]) cy(L, [px + 0.3 * Math.cos(a), 0.1, pz + 0.3 * Math.sin(a)], [0.08, 0.22, 0.08], "#24262C", "metal", undefined, null, undefined, false);
  bx(L, [px - 0.1, 0.72, pz - 0.44], [0.42, 0.34, 0.06], "#1E2026", "metal", undefined, null, undefined, false); bx(L, [px - 0.1, 0.72, pz - 0.475], [0.32, 0.22, 0.02], "#FF9A3A", "lum", undefined, null, 1.5, false);
  bx(L, [-3.7, 0.3, 3.7], [1.4, 0.5, 1.2], "#3E6E9A", "laine", [0, 0.1, 0], null, undefined, false); bx(L, [-3.7, 0.6, 3.75], [1.3, 0.14, 1.0], "#C2452F", "laine", [0, 0.16, 0], null, undefined, false);
  cy(L, [2.55, 0.2, 1.2], [0.44, 0.4, 0.44], "#8A9098", "metal", undefined, null, undefined, false); tapis(L, [0, 0.012, 1.0], [3.6, 1.5], "#5A6E7A", "#D8CCB0");
}

// ------------------------------------------------------------------ L'autre côté de la dune
/** La mer est vers −z, la dune monte vers +z jusqu'à la crête (z = 34) : de l'autre côté, il y a la ville. */
export const VER = { zc: 34, yc: 12.5, bateau: [2.9, 5.0] as [number, number] };
export const yVersant = (_x: number, z: number): number => { if (z < 9) return ySable(z); const k = Math.min(1, (z - 9) / (VER.zc - 9)), s = k * k * (3 - 2 * k); return mel(ySable(9), VER.yc, s) - 0.12 * Math.max(0, z - VER.zc); };
/** Le bateau jaune en deux morceaux : l'avant (et ses deux yeux) d'un côté, l'arrière de l'autre. */
const bateauCasse = (L: ListeO): void => {
  const J = liste(); barque(J, tr(null, [0, 0, 0]), { oeil: 2 }); const [x, z] = VER.bateau, y = ySable(z), A = tr(null, [x - 0.5, y + 0.42, z - 0.6], [-0.1, PI - 0.5, 0.34], 1, "YXZ"), B = tr(null, [x + 1.5, y + 0.36, z + 1.3], [0.12, PI - 1.1, -0.5], 1, "YXZ");
  for (const k of ["b", "c", "s"] as const) for (const q of J[k]) { const zz = q.m.elements[14]; if (Math.abs(q.m.elements[14] + 0.4) < 0.1 && k === "b") continue; L[k].push({ ...q, m: (zz > -0.3 ? A : B).clone().multiply(q.m), nom: false }); }
  for (const q of J.p) L.p.push({ ...q, m: A.clone().multiply(q.m) });
  // la cassure : des bordés qui dépassent, des planches sur le sable, une seule rame
  for (let i = 0; i < 8; i++) { const p = pt(A, [(-0.9 + 0.26 * i), 0.1 + 0.32 * alea(i), -0.5 - 0.3 * alea(i * 3)]); bx(L, p, [0.2, 0.07, 0.7 + 0.5 * alea(i)], i % 2 ? "#F2C21E" : "#C89A5E", "bois", [0.4 * (alea(i) - 0.5), PI - 0.5 + 0.5 * (alea(i * 5) - 0.5), 0.3], null, undefined, false); }
  for (let i = 0; i < 9; i++) { const X = x - 3.6 + 7.4 * alea(i * 7), Z = z - 2.2 + 3.4 * alea(i * 3 + 1); if (Math.abs(X + 0.6) < 1.3) continue; bx(L, [X, ySable(Z) + 0.06, Z], [1.1 + 0.6 * alea(i), 0.07, 0.2], ["#F2C21E", "#C89A5E", "#2F5F8A"][i % 3], "bois", [0.05, alea(i * 9) * 3, 0.04], null, undefined, false); }
  tube(L, [x - 4.9, ySable(z + 0.6) + 0.1, z + 0.6], [x - 2.4, ySable(z + 1.5) + 0.1, z + 1.5], 0.08, "#C8925A", "bois");
};
function versant(L: ListeO): void {
  plage(L, { c: "#B8A888" });
  const px = 3, pz = 1.25; for (let z = 9; z < 46; z += pz) for (let x = -48; x < 49; x += px) { const a = Math.atan((yVersant(x, z + pz / 2) - yVersant(x, z - pz / 2)) / pz), e = 0.6; bx(L, [x, yVersant(x, z) - 0.02 - (e / 2) * Math.cos(a), z + (e / 2) * Math.sin(a)], [px + 0.04, e, pz / Math.cos(a) + 0.03], ["#B0A084", "#A8987C", "#B4A488"][(Math.round(x + z * 3) % 3 + 3) % 3], "platre", [-a, 0, 0], null, undefined, "sable"); }
  for (let i = 0; i < 260; i++) { const x = -40 + 80 * alea(i * 3 + 1), z = 12 + 27 * alea(i * 7 + 2); if (Math.abs(x + 0.6) < 1.8) continue; const y = yVersant(x, z); for (let k = 0; k < 3; k++) bx(L, [x + (k - 1) * 0.13, y + 0.34, z], [0.05, 0.8 + 0.4 * alea(i + k), 0.05], i % 2 ? "#6E7A4A" : "#858A58", "herbe", [0.22, k * 0.7, (k - 1) * 0.35 - 0.2], null, undefined, false); }
  // le sentier : la même file de planches que de l'autre côté
  for (let z = 10.5; z < VER.zc - 0.6; z += 0.95) { const x = -0.6 + 0.5 * Math.sin(z * 0.3), a = Math.atan2(yVersant(x, z + 0.5) - yVersant(x, z - 0.4), 0.9); bx(L, [x, yVersant(x, z) + 0.03, z], [1.1, 0.06, 0.28], "#6E5E48", "bois", [-a, 0, 0], null, undefined, false); }
  // en haut, la vieille cabane, noire et vide, vue de dos ; des rochers au bord
  const [cx, cyy, cz] = [2.6, VER.yc - 0.25, VER.zc + 1.4]; bx(L, [cx, cyy + 1.45, cz], [4.2, 2.9, 3.2], "#3E3A3C", "bois", undefined, null, undefined, "cabane"); bx(L, [cx, cyy + 3.05, cz], [4.9, 0.14, 4.0], "#343842", "tole", [-0.12, 0, 0], null, undefined, false); for (let i = 0; i < 12; i++) bx(L, [cx - 2.0 + i * 0.36, cyy + 1.45, cz - 1.62], [0.04, 2.9, 0.03], "#2A282C", "sans", undefined, null, undefined, false);
  bateauCasse(L);
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, x = s * (9 + 2.2 * i * 0.6 + 2 * alea(i)), z = -3 + 9 * alea(i * 5); bx(L, [x, ySable(z) + 0.4 * alea(i) + 0.1, z], [1.4 + 1.4 * alea(i), 1.6 + 1.2 * alea(i * 3), 1.4 + alea(i * 7)], ["#383B47", "#434652", "#31343F"][i % 3], "beton", [0.1, alea(i * 11) * 2, 0.1], null, undefined, "rocher"); }
}

// ------------------------------------------------------------------ Une façade, sa porte, sa fenêtre (« vers nos maisons ») : la mer est du côté de la caméra
export const PO = { y0: 0.42, porte: { x: 1.75, l: 1.3, h: 2.6 }, fen: { x: -1.3, y: 1.1, l: 2.5, h: 2.35 }, piece: 3.4 };
function porte(L: ListeO): void {
  const y = PO.y0, { porte: P, fen: Fe } = PO, mu = "#F2DDA4", X = 4.1, H = 4.4;
  bx(L, [0, -0.3, -9], [60, 0.6, 18.2], "#B9AC94", "pave", undefined, null, undefined, "sol"); bx(L, [0, y - 0.21, PO.piece / 2 + 0.1], [2 * X, 0.42, PO.piece + 0.3], "#A8743E", "parquet", undefined, null, undefined, "sol");
  mur(L, [-X, 0], [X, 0], H, { c: mu, k: "platre", y, plinthe: null, corniche: null, ouv: [{ d: X + Fe.x - Fe.l / 2, l: Fe.l, h: Fe.h, y: Fe.y }, { d: X + P.x - P.l / 2, l: P.l, h: P.h }] }); bx(L, [0, y / 2, 0.0], [2 * X, y, 0.3], "#B8AC96", "pierre", undefined, null, undefined, "mur");
  bx(L, [0, H + y + 1.9, 0], [2 * X, 3.8, 0.24], mu, "platre", undefined, null, undefined, "mur"); bx(L, [0, H + y + 0.05, -0.16], [2 * X, 0.16, 0.12], "#F8F2E2", "platre", undefined, null, undefined, false);
  // la porte bleue, fermée ; la marche ; le paillasson
  bx(L, [P.x, y + P.h / 2, -0.02], [P.l - 0.04, P.h - 0.03, 0.1], "#2E6A8A", "bois", undefined, null, undefined, "porte"); for (const [dy, h] of [[0.62, 0.8], [1.75, 1.05]]) for (const s of [-1, 1]) bx(L, [P.x + s * 0.3, y + dy, -0.08], [0.42, h, 0.04], "#3E7E9E", "bois", undefined, null, undefined, false); sp(L, [P.x - 0.5, y + 1.25, -0.13], [0.13, 0.13, 0.13], "#D8B24A", "metal"); bx(L, [P.x, y + 2.05, -0.1], [0.2, 0.26, 0.04], "#D8B24A", "metal", undefined, null, undefined, false);
  bx(L, [P.x, y / 2 - 0.02, -0.55], [1.9, y - 0.04, 0.84], "#C8BEA8", "pierre", undefined, null, undefined, "marche"); bx(L, [P.x, y - 0.02, -0.55], [1.1, 0.05, 0.5], "#8A6A3E", "laine", undefined, null, undefined, false);
  // la fenêtre : appui, montant, rideaux, une jardinière
  { const J = liste(); fenetre(J, [Fe.x, y + Fe.y + Fe.h / 2, 0], PI, Fe.l, Fe.h, {}); for (const q of J.b) if (q.k !== "verre") L.b.push(q); } /* ouverte sur eux : pas de vitre devant les visages */ bx(L, [Fe.x, y + Fe.y - 0.05, -0.24], [Fe.l + 0.3, 0.1, 0.34], "#F8F2E2", "pierre", undefined, null, undefined, "appui"); bx(L, [Fe.x, y + Fe.y - 0.24, -0.3], [Fe.l - 0.2, 0.26, 0.28], "#8A5A36", "bois", undefined, null, undefined, false); for (let i = 0; i < 14; i++) sp(L, [Fe.x - 1.05 + i * 0.16, y + Fe.y - 0.06 + 0.06 * alea(i), -0.34], [0.2, 0.2, 0.2], i % 3 ? "#4E8A46" : ["#E0506A", "#F2C21E"][i % 2], "tissu");
  for (const s of [-1, 1]) bx(L, [Fe.x + s * (Fe.l / 2 + 0.62), y + Fe.y + Fe.h / 2, -0.17], [1.12, Fe.h + 0.1, 0.08], "#3E8AA0", "bois", undefined, null, undefined, false);
  // la pièce derrière : murs, plafond, une lampe, un cadre
  bx(L, [0, y + H / 2, PO.piece + 0.15], [2 * X, H, 0.2], "#D8B890", "platre", undefined, null, undefined, "mur"); for (const s of [-1, 1]) bx(L, [s * X, y + H / 2, PO.piece / 2], [0.2, H, PO.piece], "#C8A880", "platre", undefined, null, undefined, "mur"); bx(L, [0, y + H - 0.4, PO.piece / 2 + 0.1], [2 * X, 0.2, PO.piece], "#E8D8BC", "platre", undefined, null, undefined, false);
  bx(L, [-2.5, y + 2.7, PO.piece + 0.02], [0.8, 0.6, 0.06], "#5A3A22", "bois", undefined, null, undefined, false); bx(L, [-2.5, y + 2.7, PO.piece - 0.02], [0.66, 0.46, 0.03], "#9CC4DC", "papier", undefined, null, undefined, false); table(L, repere([-0.2, y, PO.piece - 0.7], 0), [1.8, 1.05, 0.7], "#8A5A36"); bx(L, [Fe.x + 0.6, y + 0.31, 0.84], [0.8, 0.62, 0.66], "#A8743E", "bois", undefined, null, undefined, "marchepied");
  // les voisines : deux façades, une ruelle, des volets clos
  for (const [x, c, t, v] of [[-8.9, "#BFD8E8", "#5A6270", "#3E6E9A"], [8.9, "#F2C6BA", "#A8644A", "#5E8A5A"]] as const) maisonDos(L, [x, 0, 0.25], { l: 8.4, h: 7.2, p: 6, c, toit: t, volets: v, porte: "#8A4A3A", etages: 2 });
  bx(L, [0, H + y + 4.05, 1.4], [2 * X + 0.6, 0.26, 4.2], "#B4583A", "brique", [-0.42, 0, 0], null, undefined, false);
  void maison; void touffes; void FACE_MER;
}

// ------------------------------------------------------------------ La fenêtre de la cabane, vue de dedans (un seul cadre pour sept hivers)
export const CARREAU = { x: -0.35, y: 1.1, l: 3.0, h: 1.85 };
function carreau(L: ListeO): void {
  const C = CARREAU, bois = "#7A6250", clair = "#8E745E", sombre = "#4E3E32", x0 = -4.6, x1 = 4.6, h = 4.0;
  bx(L, [0, -0.15, 1.8], [10, 0.3, 4.4], "#6A5240", "parquet", undefined, null, undefined, "sol");
  mur(L, [x0, 0], [x1, 0], h, { c: bois, k: "bois", ep: 0.24, plinthe: sombre, corniche: null, cadre: "#C8BCA4", ouv: [{ d: C.x - C.l / 2 - x0, l: C.l, h: C.h, y: C.y }] });
  for (let i = 0; i < 27; i++) { const x = x0 + 0.17 + i * 0.345; for (const [a, b] of Math.abs(x - C.x) < C.l / 2 + 0.1 ? [[0.12, C.y - 0.06], [C.y + C.h + 0.1, h]] : [[0.12, h]]) bx(L, [x, (a + b) / 2, 0.125], [0.33, b - a, 0.03], [bois, clair, "#6E5848"][(i * 5) % 3], "bois", undefined, null, undefined, false); }
  bx(L, [C.x, C.y - 0.04, 0.26], [C.l + 0.3, 0.09, 0.42], "#C8BCA4", "bois", undefined, null, undefined, "appui"); bx(L, [C.x, C.y + C.h / 2, 0.0], [0.07, C.h, 0.08], "#C8BCA4", "bois", undefined, null, undefined, false);
  for (const s of [-1, 1]) bx(L, [s * 4.65, h / 2, 1.8], [0.2, h, 4], sombre, "bois", undefined, null, undefined, "mur");
  bx(L, [1.42, 0.3, 1.62], [0.62, 0.56, 0.52], "#6A5240", "bois", undefined, null, undefined, "tabouret"); // son tabouret
  tube(L, [2.6, 3.7, 0.2], [2.75, 0.6, 0.35], 0.07, "#C8925A", "bois"); bx(L, [2.59, 3.6, 0.2], [0.26, 0.6, 0.05], "#F4F0E4", "bois", [0, 0, 0.05], null, undefined, false); // l'autre rame
  for (let i = 0; i < 5; i++) { tube(L, [3.1 + 0.22 * i, 3.3 - 0.06 * i, 0.18], [3.2 + 0.2 * i, 1.7, 0.2], 0.018, "#7E9A8A"); if (i < 4) tube(L, [3.05, 3.1 - 0.35 * i, 0.19], [4.1, 3.0 - 0.35 * i, 0.19], 0.018, "#7E9A8A"); } sp(L, [3.6, 1.66, 0.24], [0.2, 0.24, 0.2], "#E8703A", "lisse");
}

export function fixe(ou: string): ListeO {
  switch (ou as Ou) {
    case "fete": return garder("fete", (L) => { filtre(L, rochers("fige"), (p, s) => !(piste(p) && s[0] < 0.3 && s[1] > 0.3)); solDune(L); });
    // la ville des sept ans : la promenade du chapitre 3 devant, les maisons abaissées, la dune et la cabane du chapitre 6 derrière
    case "vieux": return garder("vieux", (L) => { filtre(L, rochers("jour"), (p) => p[2] <= 29.45); filtre(L, rochers("fige"), (p, s) => p[2] > 29.45 && !((piste(p) || (Math.abs(p[0]) < 5 && p[2] > 55.5 && p[2] < 61.8)) && s[0] < 0.3 && s[1] > 0.3)); filtre(L, villeSoir(), (p) => p[2] <= 29.45); solDune(L); });
    case "cabane": return garder("cabane", cabane);
    case "souvenir": return ponton("mer");
    case "versant": return garder("versant", versant);
    case "porte": return garder("porte", porte);
    case "fenetre": return garder("fenetre", carreau);
    default: return liste();
  }
}
void CABANE; void Y_PROM; void oeil; void duneCommune; void cy;

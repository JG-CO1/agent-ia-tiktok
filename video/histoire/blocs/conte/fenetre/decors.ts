/**
 * « Règle n°22 » (fenetre) — LES LIEUX : la ville des règles la nuit de Noël. Toits épais de neige, cheminées qui fument, volets clos (des familles derrière,
 * la lumière filtre) et quelques fenêtres NOIRES (quelqu'un, tout seul) ; la chambre sous les toits ; la salle à manger de mamie et ses deux assiettes. PUR.
 */
import { ASSISE, banc, chaise, etagere, lampadaire, mur, nuance, pileLivres, plante as plantePot, radiateur, repere, sol, table, tapis, cadre } from "../atelier/decors";
import { bx, cy, liste, pq, sp, tube, type Fam, type ListeO } from "../atelier/dessin";
import { PI, alea, mel, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { BOUL, CHAISE_N, DAME, FAC, FEN, FEN_CH, FEN_MA, LIT_CH, MAMIE, MUR_X, PENTE, PORTE_MA, RENE, RUE_CH, TABLE } from "./histoire";
import { memo } from "./outils";
import { texEmpreinte, texEnseigneB, texGivre, texPapi, texPrenom } from "./toile";

const F = false as const;
export const NEIGE = "#EEF4FF", NEIGE2 = "#D3E0F6";

// ------------------------------------------------------------------ Maisons
export type Vitre = { /** centre, +z vers la rue */ M: M4; l: number; h: number; m: string; noir: boolean; g: number };
type SpecM = { id: string; l: number; h: number; p: number; c: string; volets: string; porte?: string | null; k?: Fam; pignon?: boolean; g: number; /** fenêtres noires (quelqu'un est seul) */ seul?: boolean; et?: number; vitrine?: boolean; grenier?: boolean; simple?: boolean };
/** Pan de toit et sa neige (repère de la maison, façade en z = 0). */
function toit(L: ListeO, M: M4, s: SpecM): number {
  const { l, h, p, g } = s, B = (q: V3, t: V3, c: string, k: Fam, r?: V3, nom: string | false = F) => bx(L, q, t, c, k, r, M, undefined, nom);
  const T = ["#5A4A46", "#4E5666", "#5E5048"][g % 3], tan = Math.tan(PENTE), co = Math.cos(PENTE);
  if (s.pignon) {
    const a = l / 2 + 0.5, lp = a / co;
    for (let i = 0; i < 12; i++) { const u = (i + 0.5) / 12; B([0, h + (l / 2) * tan * u, -p / 2], [l * (1 - u) + 0.02, ((l / 2) * tan) / 12 + 0.02, p - 0.04], s.c, s.k ?? "platre", undefined, i % 4 === 0 ? "pignon" : F); }
    for (const q of [-1, 1]) {
      B([(q * a) / 2, h - 0.1 + (a / 2) * tan, -p / 2 + 0.05], [lp, 0.16, p + 0.8], T, "bois", [0, 0, -q * PENTE]);
      B([(q * a) / 2, h + 0.17 + (a / 2) * tan, -p / 2 + 0.05], [lp + 0.1, 0.4, p + 0.95], NEIGE, "neige", [0, 0, -q * PENTE], "toit");
      if (!s.simple) for (let i = 0; i < 6; i++) sp(L, [q * (a - 0.1 - (i * a) / 6), h + 0.1 + ((i * a) / 6) * tan, 0.5], [0.8, 0.5, 0.36], NEIGE, "neige", undefined, M);
    }
    return h + a * tan;
  }
  const a = p / 2 + 0.55, lp = a / co;
  for (const q of [-1, 1]) {
    const z = q > 0 ? 0.55 - a / 2 : -p - 0.55 + a / 2;
    B([0, h - 0.1 + (a / 2) * tan, z], [l + 0.34, 0.16, lp], T, "bois", [q * PENTE, 0, 0]);
    B([0, h + 0.17 + (a / 2) * tan, z], [l + 0.42, 0.4, lp + 0.08], NEIGE, "neige", [q * PENTE, 0, 0], "toit");
  }
  for (let i = 0; i < 6; i++) { const u = (i + 0.5) / 6; for (const x of [-1, 1]) B([x * (l / 2 - 0.1), h + (p / 2) * tan * u, -p / 2], [0.2, ((p / 2) * tan) / 6 + 0.02, p * (1 - u)], s.c, s.k ?? "platre"); }
  if (!s.simple) {
    for (let i = 0; i < 7; i++) sp(L, [-l / 2 + 0.2 + (i * (l - 0.4)) / 6, h + 0.02, 0.66], [l / 4.6, 0.46 + 0.14 * alea(g + i), 0.42], NEIGE, "neige", undefined, M);
    for (let i = 0; i < 11; i++) { const e = 0.16 + 0.44 * alea(g * 3 + i); cy(L, [-l / 2 + 0.25 + (i * (l - 0.5)) / 10, h - 0.2 - e / 2, 0.62], [0.055, e, 0.055], "#DDF0FF", "lisse", undefined, M, undefined, F); }
  }
  return h + a * tan;
}
/** Volet plein à lattes, charnière en x = 0, longueur `l` vers +x ; `a` = angle. */
export function volet(L: ListeO, M: M4, l: number, h: number, c: string, coeur = false): void {
  bx(L, [l / 2, 0, 0], [l, h, 0.08], c, "bois", undefined, M, undefined, F);
  for (let j = 0; j < 7; j++) if (!coeur || j < 4) bx(L, [l / 2, -h * 0.4 + (j * h * 0.8) / 6, 0.05], [l * 0.8, h * 0.06, 0.05], nuance(c, 0.8), "bois", [0.4, 0, 0], M, undefined, F);
  for (const y of [-0.46, 0.46]) bx(L, [l / 2, y * h, 0.05], [l, h * 0.07, 0.06], nuance(c, 1.12), "bois", undefined, M, undefined, F);
}
/** Une maison de la rue. Rend ses vitres (dessinées à part : noires, puis or). */
export function maisonV(L: ListeO, M: M4, s: SpecM): Vitre[] {
  const R: Vitre[] = [], { l, h, p, g } = s, k = s.k ?? "platre", B = (q: V3, t: V3, c: string, f: Fam, nom: string | false = F, r?: V3, lum?: number) => bx(L, q, t, c, f, r, M, lum, nom);
  B([0, h / 2, -p / 2], [l, h, p], s.c, k, "maison");
  B([0, 0.35, -p / 2], [l + 0.14, 0.7, p + 0.14], nuance(s.c, 0.6), "pierre");
  for (const x of [-l / 2 + 0.12, l / 2 - 0.12]) B([x, h / 2, 0.03], [0.22, h, 0.1], nuance(s.c, 0.58), "bois");
  const fa = toit(L, M, s);
  const xc = s.pignon ? l * 0.26 : l * 0.3, zc = -p * 0.55, hc = s.pignon ? h + (l / 2 - xc) * Math.tan(PENTE) + 0.5 : fa - 0.6;
  B([xc, hc, zc], [0.8, 2.2, 0.8], "#8A6E62", "brique"); B([xc, hc + 1.2, zc], [0.96, 0.26, 0.96], NEIGE, "neige");
  const et = s.et ?? Math.max(1, Math.floor(h / 2.7)), he = h / et, n = Math.max(2, Math.round(l / 2.3));
  const fenetreM = (x: number, y: number, w: number, hh: number, noir: boolean, gg: number) => {
    const Q = tr(M, [x, y, 0.05]);
    R.push({ M: Q, l: w, h: hh, m: s.id, noir, g: gg });
    for (const [dx, dy, a, b] of [[-w / 2, 0, 0.12, hh + 0.12], [w / 2, 0, 0.12, hh + 0.12], [0, hh / 2, w + 0.12, 0.12], [0, 0.1, w, 0.06], [0, 0, 0.06, hh]]) bx(L, [dx, dy, 0.05], [a, b, 0.12], "#EFE7D6", "bois", undefined, Q, undefined, F);
    bx(L, [0, -hh / 2 - 0.06, 0.16], [w + 0.4, 0.12, 0.34], "#D8CDB8", "bois", undefined, Q, undefined, F); bx(L, [0, -hh / 2 + 0.06, 0.18], [w + 0.3, 0.15, 0.3], NEIGE, "neige", undefined, Q, undefined, F);
    if (noir) for (const q of [-1, 1]) volet(L, tr(Q, [q * (w / 2 + 0.06), 0, 0.08], [0, q > 0 ? 0.12 : PI - 0.12, 0]), w / 2, hh, s.volets);
    else { for (const q of [-1, 1]) volet(L, tr(Q, [q * (w / 2), 0, 0.14], [0, q > 0 ? PI : 0, 0]), w / 2 - 0.025, hh, s.volets); }
  };
  for (let e = 0; e < et; e++) for (let i = 0; i < n; i++) {
    const x = -l / 2 + (l * (i + 0.5)) / n, y = e * he + he * 0.56 + (e ? 0 : 0.25);
    if (!e && (s.vitrine || (s.porte !== null && Math.abs(x - (n % 2 ? 0 : l / n / 2)) < 0.8))) continue;
    fenetreM(x, y, 1.05, Math.min(1.45, he * 0.56), !!s.seul && (s.id !== "dame" || e === et - 1), g * 7 + e * 3 + i);
  }
  if (s.grenier) fenetreM(0, h + 1.05, 1.5, 1.5, true, g);
  if (s.porte !== null) {
    const x = n % 2 ? 0 : l / n / 2, c = s.porte ?? "#5A4636";
    if (!s.vitrine) { B([x, 1.6, 0.03], [1.5, 3.1, 0.12], c, "bois"); for (const [y, q] of [[0.85, 1.0], [2.2, 1.2]]) B([x, y, 0.1], [1.05, q, 0.05], nuance(c, 1.16), "bois"); couronne(L, tr(M, [x, 2.3, 0.16]), 0.34); for (const q of [-0.8, 0.8]) B([x + q, 1.6, 0.06], [0.16, 3.2, 0.24], "#EDE4D0", "bois"); B([x, 3.24, 0.12], [1.9, 0.2, 0.4], "#EDE4D0", "bois"); B([x, 3.42, 0.16], [1.96, 0.2, 0.46], NEIGE, "neige"); sp(L, [x + 0.52, 1.5, 0.16], [0.14, 0.14, 0.14], "#D8B44A", "metal", undefined, M); }
  }
  if (s.vitrine) {
    B([-0.9, 1.75, 0.05], [l - 3.2, 2.3, 0.1], "#1C2844", "lisse"); R.push({ M: tr(M, [-0.9, 1.75, 0.11]), l: l - 3.4, h: 2.1, m: s.id, noir: true, g });
    for (const x of [-l / 2 + 0.7, -0.9, l / 2 - 2.5]) B([x, 1.75, 0.16], [0.12, 2.4, 0.12], "#2F5A4C", "bois"); B([-0.9, 0.55, 0.2], [l - 3.1, 0.2, 0.4], "#2F5A4C", "bois");
    B([l / 2 - 1.45, 1.55, 0.05], [1.4, 3.0, 0.12], "#2F5A4C", "bois"); B([l / 2 - 1.45, 2.0, 0.12], [1.0, 1.5, 0.04], "#22304E", "lisse");
    pq(L, [-0.1, 3.48, 0.24], [l - 1.4, 0.98], texEnseigneB(), { M }); B([-0.1, 3.48, 0.12], [l - 1.2, 1.1, 0.2], "#24463C", "bois");
    for (let i = 0; i < 9; i++) B([-l / 2 + 0.7 + i * ((l - 1.4) / 9) + 0.38, 3.0, 0.62], [(l - 1.4) / 9, 0.08, 1.0], i % 2 ? "#F2EAD8" : "#C8743A", "tissu", F, [0.42, 0, 0]); B([-0.1, 3.16, 0.6], [l - 1.3, 0.16, 0.92], NEIGE, "neige", F, [0.42, 0, 0]);
    for (let i = 0; i < 6; i++) sp(L, [-l / 2 + 1.1 + i * 0.75, 0.86, 0.26], [0.5, 0.3, 0.26], ["#C8843A", "#D89A4A", "#B87430"][i % 3], "mat", undefined, M);
  }
  return R;
}
export function couronne(L: ListeO, M: M4, r: number): void {
  for (let i = 0; i < 12; i++) { const a = (i / 12) * 2 * PI; sp(L, [Math.cos(a) * r, Math.sin(a) * r, 0], [0.22, 0.22, 0.17], i % 3 ? "#2E6A44" : "#3E8456", "herbe", undefined, M); if (i % 3 === 1) sp(L, [Math.cos(a) * r, Math.sin(a) * r, 0.09], [0.09, 0.09, 0.09], i % 2 ? "#F2C850" : "#D8493A", "lisse", undefined, M); }
  for (const q of [-1, 1]) bx(L, [q * 0.12, -r, 0.09], [0.22, 0.13, 0.06], "#D8493A", "lisse", [0, 0, q * 0.5], M, undefined, F);
}
export function sapin(L: ListeO, p: V3, h: number, g = 0, c = "#2F6B4A"): void {
  bx(L, [p[0], p[1] + h * 0.09, p[2]], [h * 0.09, h * 0.2, h * 0.09], "#5E4230", "bois", undefined, null, undefined, "tronc");
  for (let i = 0; i < 6; i++) { const u = i / 6, w = h * 0.52 * (1 - u * 0.88), y = p[1] + h * (0.2 + 0.76 * u); bx(L, [p[0], y, p[2]], [w, h * 0.12, w], nuance(c, 0.85 + 0.3 * alea(g + i)), "herbe", [0, g + i * 0.75, 0], null, undefined, i ? F : "~sapin"); bx(L, [p[0], y + h * 0.062, p[2]], [w * 0.86, h * 0.04, w * 0.86], NEIGE, "neige", [0, g + i * 0.75, 0], null, undefined, F); }
}
/** Grand sapin décoré, étoile. */
export function sapinNoel(L: ListeO, p: V3, h: number, T: number, on = 1): void {
  sapin(L, p, h, 5);
  for (let i = 0; i < 44; i++) { const u = i / 44, a = i * 2.4 + 0.3, r = h * 0.28 * (1 - u * 0.9) + 0.06; sp(L, [p[0] + Math.cos(a) * r, p[1] + h * (0.2 + 0.76 * u), p[2] + Math.sin(a) * r], [h * 0.03, h * 0.03, h * 0.03], ["#FFC24A", "#FFE9A8", "#7AD8C0", "#FF8A7A", "#8AB8FF"][i % 5], "lum", undefined, null, (1.6 + 0.6 * Math.sin(T * 4 + i)) * on + 0.25); }
  for (const r of [0, PI / 4]) bx(L, [p[0], p[1] + h * 1.02, p[2]], [h * 0.075, h * 0.075, 0.12], "#FFD84A", "lum", [0, 0, r], null, 0.5 + 1.8 * on, F);
}
const tas = (L: ListeO, x: number, z: number, e: number, g: number, y = 0) => { for (let i = 0; i < 4; i++) sp(L, [x + (alea(g + i) - 0.5) * e, y + 0.04, z + (alea(g + i * 3) - 0.5) * e], [e * (0.7 + 0.5 * alea(g + i * 5)), e * 0.42 * (0.6 + 0.6 * alea(g + i * 7)), e * (0.7 + 0.5 * alea(g + i * 9))], i % 2 ? NEIGE : NEIGE2, "neige"); };
/** Empreinte posée au sol. */
export const empreinte = (L: ListeO, x: number, z: number, ry: number, c: 1 | -1, y = 0.02, e = 1, opac = 0.9): void => pq(L, [x, y, z], [1.45 * e * c, 2.95 * e], texEmpreinte(), { r: [-PI / 2, 0, ry + PI], alpha: true, opac });

// ------------------------------------------------------------------ La rue de Noël
const CM = ["#E6C98E", "#B9CBB8", "#C6D3E2", "#EADFC6", "#D9B27A", "#C9BFD6", "#D8C2A4", "#B6C8D4", "#E8D6A8", "#DDB8A0"], CV = ["#3A6A78", "#6A5A86", "#3E7A5E", "#4A5E8A", "#8A5A3E", "#2E5E6A"], CP = ["#2E6A72", "#4A4A7A", "#3E6E4A", "#A8763A", "#6A4636"];
export const VITRES: Vitre[] = [];
export type MaisonR = { id: string; s: 1 | -1; z: number; l: number; h: number };
/** Placement : maisons à gauche (x < 0) et à droite (x > 0) de la rue. */
export const MAISONS: Array<MaisonR & Partial<SpecM>> = [
  { id: "g0", s: -1, z: -46, l: 7, h: 6.4 }, { id: "g1", s: -1, z: -38.6, l: 7.4, h: 5.6, pignon: true }, { id: "g2", s: -1, z: -30.6, l: 7.8, h: 7.0 }, { id: "g3", s: -1, z: -22.6, l: 7.6, h: 5.4, pignon: true },
  { id: "rene", s: -1, z: RENE.z, l: RENE.l, h: RENE.h, c: "#D8B98A", volets: "#4E7A8A", porte: "#7A4A32", seul: true, et: 1 }, { id: "g5", s: -1, z: -5.4, l: 8.6, h: 7.2, pignon: true },
  { id: "boul", s: -1, z: BOUL.z, l: BOUL.l, h: BOUL.h, c: "#EAD8B4", volets: "#2F5A4C", vitrine: true, seul: true, et: 2 },
  { id: "d0", s: 1, z: -46, l: 7.6, h: 5.8, pignon: true }, { id: "d1", s: 1, z: -38, l: 7.6, h: 7.0 }, { id: "d2", s: 1, z: -29.8, l: 8, h: 5.6 }, { id: "d3", s: 1, z: -21.2, l: 8, h: 6.6, pignon: true }, { id: "d4", s: 1, z: -12.4, l: 8.6, h: 5.8 },
  { id: "dame", s: 1, z: DAME.z, l: DAME.l, h: DAME.h, c: "#C6A9A0", volets: "#4A5E8A", porte: "#3E4E6E", seul: true, et: 5, k: "brique" }, { id: "d6", s: 1, z: 6, l: 9.6, h: 6.6 },
  { id: "mamie", s: 1, z: MAMIE.z, l: MAMIE.l, h: MAMIE.h, c: "#EFD9A2", volets: "#2F7A62", porte: "#2F7A62", pignon: true, seul: true, et: 3, grenier: true }, { id: "d8", s: 1, z: 26.4, l: 8, h: 6.4 },
];
export const repMaison = (id: string): M4 => { const q = MAISONS.find((x) => x.id === id)!; return tr(null, [q.s * FAC, 0, q.z], [0, -q.s * (PI / 2), 0]); };
function solRue(L: ListeO): void {
  sol(L, 0, -10, 150, 130, NEIGE2, "neige", 0);
  bx(L, [0, 0.008, -10], [7.4, 0.02, 120], "#BFD0EE", "neige", undefined, null, undefined, F);
  for (const x of [-2.2, -1.5, 1.5, 2.2]) bx(L, [x, 0.02, -10], [0.26, 0.02, 120], "#A8BCE2", "neige", undefined, null, undefined, F);
  for (let i = 0; i < 66; i++) { const s = i % 2 ? 1 : -1; tas(L, s * (4.3 + 0.7 * alea(i * 3)), 30 - i * 1.25, 0.9 + 0.7 * alea(i * 7), i * 11); }
}
const rue = memo(() => {
  const L = liste(); solRue(L); VITRES.length = 0;
  MAISONS.forEach((q, i) => { const g = i * 3 + 2; VITRES.push(...maisonV(L, repMaison(q.id), { p: 7, c: CM[(i * 7) % 10], volets: CV[(i * 5) % 6], porte: CP[i % 5], k: i % 4 === 1 ? "bois" : i % 5 === 2 ? "brique" : "platre", g, ...q })); });
  for (const [x, z] of [[-5.6, -26.6], [5.6, -17], [5.7, 1.2], [-5.7, 12], [5.6, 25.6]] as Array<[number, number]>) lampadaire(L, [x, 0, z], x < 0 ? PI / 2 : -PI / 2, 1, 5.2);
  // derrière la rue : église, collines, sapins
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1; bx(L, [s * (22 + 5 * alea(i)), 2.6, 26 - i * 5.4], [8.5, 5.4 + 2 * alea(i * 3), 7], CM[(i * 3) % 10], "platre", undefined, null, undefined, F); bx(L, [s * (22 + 5 * alea(i)), 6.4 + alea(i * 3), 26 - i * 5.4], [6.6, 2.2, 7.4], NEIGE, "neige", [0, 0, PI / 4], null, undefined, F); }
  bx(L, [-3, 7, -72], [6, 14, 6], "#8E9CC0", "pierre", undefined, null, undefined, F); for (let i = 0; i < 6; i++) bx(L, [-3, 14.6 + i * 1.5, -72], [5.6 * (1 - i / 6.2), 1.55, 5.6 * (1 - i / 6.2)], i % 2 ? "#5A6A98" : NEIGE2, "neige", undefined, null, undefined, F); bx(L, [-3, 11, -68.9], [1.4, 2.4, 0.1], "#FFC868", "lum", undefined, null, 1.3, F);
  for (let i = 0; i < 11; i++) sp(L, [-90 + i * 18, -3, -112 - 8 * alea(i)], [40, 22 + 12 * alea(i * 5), 26], "#7E94CC", "neige");
  for (let i = 0; i < 22; i++) sapin(L, [(i % 2 ? 1 : -1) * (4 + 30 * alea(i * 3)), 0, -60 - 22 * alea(i * 7)], 5 + 4 * alea(i * 11), i, "#234A50");
  bonhomme(L, [5.9, 0, 11.2], -0.9);
  return L;
});
export function bonhomme(L: ListeO, p: V3, ry: number): void { const M = tr(null, p, [0, ry, 0]); for (const [y, e] of [[0.45, 1.1], [1.15, 0.82], [1.72, 0.6]]) sp(L, [0, y, 0], [e, e, e], NEIGE, "neige", undefined, M); bx(L, [0, 1.7, 0.38], [0.08, 0.08, 0.3], "#E8843A", "mat", undefined, M, undefined, F); for (const x of [-0.12, 0.12]) sp(L, [x, 1.82, 0.27], [0.08, 0.08, 0.05], "#22242C", "mat", undefined, M); cy(L, [0, 2.06, 0], [0.62, 0.08, 0.62], "#3A3E50", "tissu", undefined, M, undefined, F); cy(L, [0, 2.26, 0], [0.4, 0.4, 0.4], "#3A3E50", "tissu", undefined, M, undefined, F); cy(L, [0, 1.44, 0], [0.52, 0.12, 0.52], "#D8493A", "laine", undefined, M, undefined, F); }

// ------------------------------------------------------------------ La fenêtre (même objet dans la chambre et dans la salle à manger)
/** Cadre de bois peint, vitre givrée dans les coins, rebord ; mur en z = 0. `y` = centre. `sens` = +1 : la pièce est en z > 0. */
function vitrage(L: ListeO, y: number, bois: string, givre: number): void {
  const { l, h } = FEN;
  for (const z of [0.17, -0.17]) { for (const s of [-1, 1]) bx(L, [s * (l / 2 + 0.07), y, z], [0.2, h + 0.34, 0.12], bois, "bois", undefined, null, undefined, F); for (const s of [-1, 1]) bx(L, [0, y + s * (h / 2 + 0.07), z], [l + 0.34, 0.2, 0.12], bois, "bois", undefined, null, undefined, F); }
  for (const s of [-1, 1]) { bx(L, [s * (l / 2 - 0.05), y, 0], [0.1, h, 0.12], nuance(bois, 1.06), "bois", undefined, null, undefined, F); bx(L, [0, y + s * (h / 2 - 0.05), 0], [l, 0.1, 0.12], nuance(bois, 1.06), "bois", undefined, null, undefined, F); }
  bx(L, [0, y - h / 2 - 0.05, 0.24], [l + 0.5, 0.1, 0.36], nuance(bois, 1.1), "bois", undefined, null, undefined, F);
  bx(L, [0, y - h / 2 - 0.02, -0.28], [l + 0.4, 0.14, 0.36], NEIGE, "neige", undefined, null, undefined, F); for (const s of [-1, 1]) sp(L, [s * l * 0.36, y - h / 2 + 0.05, -0.24], [0.8, 0.3, 0.3], NEIGE, "neige");
  pq(L, [0, y, 0.03], [l - 0.12, h - 0.12], texGivre(givre), { alpha: true, opac: 0.92, brut: 0.75 });
}
const coin = (L: ListeO, a: V3, b: V3, ep: number, c: string) => tube(L, a, b, ep, c, "bois");
// ------------------------------------------------------------------ La chambre sous les toits
const chambre = memo(() => {
  const L = liste(), W = 3.1, D = 7.4, c = "#5F7FB2";
  sol(L, 0, D / 2, W * 2, D + 0.4, "#9A6A40", "parquet", 0);
  mur(L, [-W, 0], [W, 0], 5.6, { c, ouv: [{ d: W - FEN.l / 2, l: FEN.l, h: FEN.h, y: FEN_CH - FEN.h / 2 }], cadre: "#E9E0CC", corniche: null });
  mur(L, [-W, D], [-W, 0], 2.9, { c: "#5877A8", corniche: null }); mur(L, [W, 0], [W, D], 2.9, { c: "#5877A8", corniche: null });
  for (const s of [-1, 1]) { bx(L, [s * (W - 0.85), 4.0, D / 2], [0.16, 3.0, D + 0.4], "#6C8ABA", "bois", [0, 0, s * 0.72], null, undefined, F); for (let i = 0; i < 4; i++) bx(L, [s * (W - 0.98), 3.95, 0.5 + i * 2.1], [0.2, 3.1, 0.2], "#7A4E2E", "bois", [0, 0, s * 0.72], null, undefined, F); }
  bx(L, [0, 5.06, D / 2], [2.9, 0.16, D + 0.4], "#6C8ABA", "bois", undefined, null, undefined, F);
  vitrage(L, FEN_CH, "#EFE6D2", 1);
  // lit sous la fenêtre : matelas, couette à étoiles, oreillers
  const [x, h, z] = LIT_CH;
  bx(L, [x, h / 2 - 0.06, z], [4.3, h - 0.12, 1.5], "#7A4E2E", "bois", undefined, null, undefined, "lit"); bx(L, [x, h - 0.06, z], [4.2, 0.22, 1.44], "#F2EDE2", "tissu", undefined, null, undefined, "~matelas");
  bx(L, [x + 0.35, h + 0.03, z + 0.03], [3.1, 0.1, 1.5], "#2F6E8E", "tissu", undefined, null, undefined, "~couette"); bx(L, [x + 0.35, h - 0.24, z + 0.76], [3.1, 0.5, 0.07], "#2F6E8E", "tissu", undefined, null, undefined, F);
  for (let i = 0; i < 9; i++) { const q: V3 = [x - 0.95 + (i % 5) * 0.62, h - 0.12 - 0.22 * (i > 4 ? 1 : 0), z + 0.8]; for (const r of [0, PI / 4]) bx(L, q, [0.12, 0.12, 0.02], "#FFE08A", "mat", [0, 0, r], null, undefined, F); }
  bx(L, [x - 1.75, h + 0.2, z - 0.1], [0.62, 0.34, 1.1], "#F6F1E6", "tissu", [0, 0, 0.2], null, undefined, "~oreiller"); bx(L, [x + 1.98, 0.72, z], [0.12, 1.4, 1.5], "#6A4226", "bois", undefined, null, undefined, F); bx(L, [x - 2.12, 0.85, z], [0.12, 1.7, 1.5], "#6A4226", "bois", undefined, null, undefined, F);
  // peluche, livres, chevet et lampe
  sp(L, [x + 1.5, h + 0.3, z - 0.25], [0.5, 0.5, 0.44], "#C89A62", "laine"); sp(L, [x + 1.5, h + 0.68, z - 0.22], [0.4, 0.38, 0.38], "#C89A62", "laine"); for (const s of [-1, 1]) { sp(L, [x + 1.5 + s * 0.16, h + 0.86, z - 0.22], [0.16, 0.16, 0.1], "#B8844E", "laine"); sp(L, [x + 1.5 + s * 0.08, h + 0.72, z - 0.04], [0.05, 0.05, 0.03], "#22201E", "lisse"); }
  bx(L, [2.5, 0.42, 2.4], [0.9, 0.84, 0.8], "#8A5A36", "bois", undefined, null, undefined, "chevet"); cy(L, [2.5, 1.0, 2.4], [0.12, 0.34, 0.12], "#D8B44A", "metal", undefined, null, undefined, F); cy(L, [2.5, 1.3, 2.4], [0.52, 0.38, 0.52], "#FFCB7A", "lum", undefined, null, 1.5, F); pileLivres(L, [2.32, 0.84, 2.62], 2);
  etagere(L, repere([-2.72, 0, 4.4], PI / 2), [1.7, 2.6, 0.5], 4); tapis(L, [0.1, 0, 3.6], [3.4, 2.6], "#C8743A", "#F0DCB0");
  // guirlande d'ampoules le long du mur, boule accrochée à la fenêtre
  let a: V3 = [-2.4, 4.3, 0.24]; for (let i = 1; i <= 12; i++) { const u = i / 12, b: V3 = [-2.4 + 4.8 * u, 4.62 + 0.36 * Math.sin(u * PI) - 0.16 * Math.abs(Math.sin(u * PI * 3)), 0.24]; tube(L, a, b, 0.025, "#23402E"); sp(L, [b[0], b[1] - 0.07, b[2]], [0.11, 0.13, 0.11], ["#FFC24A", "#FF8A6A", "#7AD8C0", "#FFE9A8"][i % 4], "lum", undefined, null, 1.7); a = b; }
  // dehors : toits d'en face, plus bas ; la rue
  bx(L, [0, RUE_CH - 0.1, -30], [90, 0.2, 60], "#A9BEE8", "neige", undefined, null, undefined, F);
  for (let i = 0; i < 26; i++) { const r = Math.floor(i / 9), X = -26 + (i % 9) * 6.6 + 2 * alea(i), Z = -15.5 - r * 11 - 2 * alea(i * 3), hh = 4.4 + 2.4 * alea(i * 5), M = tr(null, [X, RUE_CH, Z], [0, 0.1 * (alea(i) - 0.5), 0]); bx(L, [0, hh / 2, -3], [5.6, hh, 6], CM[(i * 3) % 10], "platre", undefined, M, undefined, F); toit(L, M, { id: "", l: 5.6, h: hh, p: 6, c: CM[(i * 3) % 10], volets: "", g: i, simple: true, pignon: i % 3 === 0 }); for (let j = 0; j < 2; j++) bx(L, [-1.3 + j * 2.6, hh * 0.6, 0.03], [0.9, 1.1, 0.06], alea(i * 7 + j) > 0.55 ? "#FFC868" : "#22305A", alea(i * 7 + j) > 0.55 ? "lum" : "lisse", undefined, M, 0.9, F); }
  return L;
});

// ------------------------------------------------------------------ La salle à manger de mamie
export const H_AS = 1.14;
export function assiette(L: ListeO, p: V3, c = "#F6F3EA", bord = "#3E7E9E"): void { cy(L, [p[0], p[1] + 0.02, p[2]], [0.62, 0.04, 0.62], bord, "lisse", undefined, null, undefined, F); cy(L, [p[0], p[1] + 0.035, p[2]], [0.56, 0.04, 0.56], c, "lisse", undefined, null, undefined, F); cy(L, [p[0], p[1] + 0.05, p[2]], [0.36, 0.02, 0.36], nuance(c, 0.94), "lisse", undefined, null, undefined, F); }
export function verreEau(L: ListeO, p: V3, e = 1, niveau = 0.6): void { cy(L, [p[0], p[1] + 0.19 * e, p[2]], [0.25 * e, 0.38 * e, 0.25 * e], "#DCEEFA", "verre", undefined, null, undefined, F); cy(L, [p[0], p[1] + 0.02 + 0.17 * e * niveau, p[2]], [0.215 * e, 0.34 * e * niveau, 0.215 * e], "#C4ECFF", "lum", undefined, null, 0.62, F); for (const a of [-0.7, 0.9, 2.6]) cy(L, [p[0] + Math.sin(a) * 0.122 * e, p[1] + 0.2 * e, p[2] + Math.cos(a) * 0.122 * e], [0.014 * e, 0.34 * e, 0.014 * e], "#FFFFFF", "lum", undefined, null, 1.1, F); cy(L, [p[0], p[1] + 0.02 * e, p[2]], [0.25 * e, 0.035 * e, 0.25 * e], "#EAF8FF", "lum", undefined, null, 0.7, F); for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI; bx(L, [p[0] + Math.cos(a) * 0.122 * e, p[1] + 0.38 * e, p[2] + Math.sin(a) * 0.122 * e], [0.016 * e, 0.014 * e, 0.058 * e], "#FFFFFF", "lum", [0, -a, 0], null, 0.95, F); } }
const manger = memo(() => {
  const L = liste(), W = MUR_X, D = 8.2, c = "#D9A56C";
  sol(L, 0, D / 2 - 0.1, W * 2, D + 0.2, "#9A6238", "parquet", 0);
  const sb = { h: 1.18, c: "#4E7A68", k: "bois" as const };
  mur(L, [-W, 0], [W, 0], 4.6, { c, soubassement: undefined, ouv: [{ d: W - FEN.l / 2, l: FEN.l, h: FEN.h, y: FEN_MA - FEN.h / 2 }], cadre: "#F2EAD8" });
  for (const s of [-1, 1]) bx(L, [s * (W / 2 + FEN.l / 4), 0.59, 0.17], [W - FEN.l / 2, 1.18, 0.06], sb.c, "bois", undefined, null, undefined, F); bx(L, [0, 0.59, 0.17], [FEN.l, 1.18, 0.06], sb.c, "bois", undefined, null, undefined, F);
  mur(L, [-W, D], [-W, 0], 4.6, { c: "#D09A62", soubassement: sb }); mur(L, [W, 0], [W, D], 4.6, { c: "#D09A62", soubassement: sb, ouv: [{ d: PORTE_MA, l: 1.6, h: 3.2 }] });
  vitrage(L, FEN_MA, "#F2EAD8", 2);
  // façade côté rue : crépi, volets rabattus, lierre de guirlande, neige au pied du mur
  bx(L, [0, 4.9, -0.2], [W * 2, 0.7, 0.1], "#EFD9A2", "platre", undefined, null, undefined, F);
  for (const s of [-1, 1]) { bx(L, [s * (W / 2 + FEN.l / 4 + 0.05), 2.3, -0.2], [W - FEN.l / 2, 4.8, 0.1], "#EFD9A2", "platre", undefined, null, undefined, F); volet(L, tr(null, [s * (FEN.l / 2 + 0.24), FEN_MA, -0.32], [0, s > 0 ? 0.16 : PI - 0.16, 0], 1), 1.0, FEN.h, "#2F7A62"); }
  bx(L, [0, 0.55, -0.2], [FEN.l + 0.1, 1.35, 0.1], "#EFD9A2", "platre", undefined, null, undefined, F); bx(L, [0, 4.15, -0.2], [FEN.l + 0.1, 1.4, 0.1], "#EFD9A2", "platre", undefined, null, undefined, F); bx(L, [0, 0.3, -0.24], [W * 2, 0.7, 0.14], "#A8957A", "pierre", undefined, null, undefined, F);
  for (let i = 0; i < 17; i++) { const u = i / 16, x = -1.75 + 3.5 * u; sp(L, [x, 3.62 - 0.2 * Math.sin(u * PI * 2) ** 2, -0.36], [0.34, 0.28, 0.26], "#2E6A44", "herbe"); if (i % 2) sp(L, [x, 3.5 - 0.2 * Math.sin(u * PI * 2) ** 2, -0.48], [0.13, 0.15, 0.13], ["#FFC24A", "#FF7A5A", "#FFE9A8"][i % 3], "lum", undefined, null, 1.7); }
  bx(L, [0, 0.06, -20.3], [70, 0.2, 40], NEIGE2, "neige", undefined, null, undefined, "neige"); for (let i = 0; i < 14; i++) if (Math.abs(-6.5 + i) > 1.6) tas(L, -6.5 + i, -0.9, 0.9, i * 5, 0.12);
  for (let i = 0; i < 7; i++) { const X = -19 + i * 6.6, M = tr(null, [X, 0.1, -17 - 2 * alea(i)], [0, 0, 0]); maisonV(L, M, { id: "", l: 6, h: 5 + 2 * alea(i * 3), p: 6, c: CM[(i * 3) % 10], volets: CV[i % 6], porte: CP[i % 5], g: i, pignon: i % 2 === 0 }); }
  lampadaire(L, [-3.6, 0.16, -9.6], 0.2, 1, 5.2); sapin(L, [3.8, 0.16, -8], 4.4, 3);
  // table dressée pour deux, chaises, suspension, buffet, photo de papi, petit sapin
  const [tx, th, tz] = TABLE;
  table(L, repere([tx, 0, tz]), [1.95, th, 1.5], "#A8683A"); bx(L, [tx, th + 0.012, tz], [2.06, 0.03, 1.58], "#F4EBDA", "tissu", undefined, null, undefined, F); for (const s of [-1, 1]) { bx(L, [tx, th - 0.13, tz + s * 0.79], [2.06, 0.3, 0.025], "#F4EBDA", "tissu", undefined, null, undefined, F); bx(L, [tx, th - 0.22, tz + s * 0.805], [2.06, 0.06, 0.02], "#C8493A", "tissu", undefined, null, undefined, F); }
  chaise(L, repere([-1.2, 0, tz], PI / 2), ASSISE(0.94), "#8A5230", "bois", "#C8743A"); chaise(L, repere(CHAISE_N, -PI / 2), 0.62, "#8A5230", "bois", "#C8743A");
  bx(L, [-3.72, 0.66, 1.2], [1.0, 1.3, 1.9], "#7A4A2C", "bois", undefined, null, undefined, "buffet"); bx(L, [-3.72, 1.34, 1.2], [1.08, 0.08, 2.0], "#8E5A36", "bois", undefined, null, undefined, F); for (const z of [0.76, 1.64]) { bx(L, [-3.2, 0.7, z], [0.04, 0.9, 0.78], "#8E5A36", "bois", undefined, null, undefined, F); sp(L, [-3.16, 0.75, z + (z < 1 ? 0.26 : -0.26)], [0.09, 0.09, 0.09], "#D8B44A", "metal"); }
  cadre(L, [-2.7, 2.75, 0.17], 0, [0.92, 1.15], texPapi(), "#B8863A");
  sapin(L, [3.45, 0, 1.0], 2.9, 2); for (let i = 0; i < 26; i++) { const u = i / 26, a = i * 2.4, r = 2.9 * 0.27 * (1 - u * 0.88) + 0.05; sp(L, [3.45 + Math.cos(a) * r, 2.9 * (0.2 + 0.76 * u), 1.0 + Math.sin(a) * r], [0.13, 0.13, 0.13], ["#FFC24A", "#FF7A5A", "#7AD8C0", "#FFE9A8"][i % 4], i % 2 ? "lum" : "lisse", undefined, null, 1.6); } for (const r of [0, PI / 4]) bx(L, [3.45, 3.0, 1.0], [0.24, 0.24, 0.06], "#FFD84A", "lum", [0, 0, r], null, 1.9, F);
  radiateur(L, repere([-4.1, 0, 5.2], PI / 2)); plantePot(L, [3.7, 0, 7.2], 1.5, 0); tapis(L, [0.1, 0, tz + 0.2], [5.2, 3.6], "#8A3E3A", "#E8C890");
  pq(L, [tx + 0.6, th + 0.1, tz + 0.5], [0.26, 0.13], texPrenom(), { r: [-0.5, 0, 0], brut: 0.9 });
  coin(L, [-W + 0.2, 4.5, 0.3], [W - 0.2, 4.5, 0.3], 0.1, "#8E5A36");
  return L;
});

// ------------------------------------------------------------------ Chez René
const rene = memo(() => {
  const L = liste(), W = 3.6;
  sol(L, 0, 1.2, W * 2, 8, "#7E5638", "parquet", 0);
  mur(L, [-W, -2.6], [W, -2.6], 4.4, { c: "#7E9A94", soubassement: { h: 1.2, c: "#5A6E70", k: "bois" } }); mur(L, [-W, 5], [-W, -2.6], 4.4, { c: "#76928C", soubassement: { h: 1.2, c: "#5A6E70", k: "bois" } }); mur(L, [W, -2.6], [W, 5], 4.4, { c: "#76928C", soubassement: { h: 1.2, c: "#5A6E70", k: "bois" } });
  table(L, repere([0, 0, 0.95]), [2.2, 1.16, 1.2], "#8A5A36"); chaise(L, repere([0, 0, -0.35], 0), ASSISE(0.98), "#6E4428");
  cy(L, [0, 1.2, 0.72], [0.6, 0.1, 0.6], "#E8E2D2", "lisse", undefined, null, undefined, F); cy(L, [0, 1.255, 0.72], [0.5, 0.03, 0.5], "#D88A3A", "lisse", undefined, null, undefined, F); // soupe
  bx(L, [-0.62, 1.22, 0.85], [0.44, 0.14, 0.24], "#C8843A", "mat", [0, 0.4, 0], null, undefined, F); verreEau(L, [0.55, 1.16, 0.75], 0.9);
  cy(L, [2.5, 0.55, -1.9], [0.9, 1.1, 0.9], "#3A3E48", "metal", undefined, null, undefined, "poêle"); bx(L, [2.5, 0.55, -1.42], [0.4, 0.34, 0.06], "#FF9A4A", "lum", undefined, null, 0.8, F); cy(L, [2.5, 2.7, -2.0], [0.2, 3.3, 0.2], "#3A3E48", "metal", undefined, null, undefined, F);
  etagere(L, repere([-2.4, 0, -2.2]), [1.6, 3.0, 0.5], 9); cadre(L, [0.75, 2.9, -2.43], 0, [0.8, 0.8], texGivre(3), "#5A3A22", 0.05);
  sapin(L, [-1.0, 0.0, -1.95], 1.3, 9);
  return L;
});

// ------------------------------------------------------------------ La façade aux volets
export type Baie = { x: number; y: number; c: string };
export const BAIES: Baie[] = [{ x: -1.75, y: 5.2, c: "#3A6A78" }, { x: 1.75, y: 5.2, c: "#8A5A3E" }, { x: -1.75, y: 1.95, c: "#6A5A86" }, { x: 1.75, y: 1.95, c: "#3E7A5E" }];
export const BAIE = { l: 1.9, h: 1.95 };
const facade = memo(() => {
  const L = liste(), W = 9;
  bx(L, [0, 0.0, 8], [40, 0.2, 18], NEIGE2, "neige", undefined, null, undefined, "neige");
  for (const e of [0, 1]) { const y0 = e ? 3.6 : 0.1, y1 = e ? 7.4 : 3.6, yb = e ? 5.2 : 1.95, xs = [-W, -1.75 - BAIE.l / 2, -1.75 + BAIE.l / 2, 1.75 - BAIE.l / 2, 1.75 + BAIE.l / 2, W], c = e ? "#D9A878" : "#CE9C6C"; for (let i = 0; i < 5; i++) { const w = xs[i + 1] - xs[i], x = (xs[i] + xs[i + 1]) / 2; if (i % 2) { bx(L, [x, (y0 + yb - BAIE.h / 2) / 2, -0.2], [w, yb - BAIE.h / 2 - y0, 0.4], c, "platre", undefined, null, undefined, F); bx(L, [x, (y1 + yb + BAIE.h / 2) / 2, -0.2], [w, y1 - yb - BAIE.h / 2, 0.4], c, "platre", undefined, null, undefined, F); } else bx(L, [x, (y0 + y1) / 2, -0.2], [w, y1 - y0, 0.4], c, "platre", undefined, null, undefined, F); } }
  bx(L, [0, 3.55, 0.06], [W * 2, 0.22, 0.2], "#7A4E2E", "bois", undefined, null, undefined, F); for (const x of [-3.6, 0, 3.6]) bx(L, [x, 3.7, 0.04], [0.24, 7.4, 0.14], "#7A4E2E", "bois", undefined, null, undefined, F);
  for (const b of BAIES) { bx(L, [b.x, b.y - BAIE.h / 2 - 0.08, 0.16], [BAIE.l + 0.5, 0.16, 0.5], "#E4D8C0", "bois", undefined, null, undefined, F); for (const s of [-1, 1]) sp(L, [b.x + s * 0.6, b.y - BAIE.h / 2 + 0.05, 0.22], [1.1, 0.24, 0.36], NEIGE, "neige"); for (const s of [-1, 1]) bx(L, [b.x + s * (BAIE.l / 2), b.y, 0.02], [0.14, BAIE.h + 0.1, 0.16], "#EFE7D6", "bois", undefined, null, undefined, F); bx(L, [b.x, b.y + BAIE.h / 2, 0.02], [BAIE.l + 0.14, 0.14, 0.16], "#EFE7D6", "bois", undefined, null, undefined, F); bx(L, [b.x, b.y - 0.1, -2.6], [2.9, 3.0, 0.1], "#F0B060", "platre", undefined, null, undefined, F); for (const s of [-1, 1]) bx(L, [b.x + s * 1.45, b.y - 0.1, -1.5], [0.1, 3.0, 2.3], "#D08A48", "platre", undefined, null, undefined, F); bx(L, [b.x, b.y - BAIE.h / 2 - 0.12, -1.4], [2.9, 0.1, 2.4], "#8A5A36", "bois", undefined, null, undefined, F); }
  bx(L, [0, 7.7, 0.35], [W * 2, 0.5, 1.5], NEIGE, "neige", [0.3, 0, 0], null, undefined, F); for (let i = 0; i < 20; i++) { const e = 0.2 + 0.5 * alea(i * 3); if (Math.abs(-6 + i * 0.62) < 2.1) continue; /* place de l'écriteau */ cy(L, [-6 + i * 0.62, 7.3 - e / 2, 0.8], [0.07, e, 0.07], "#DDF0FF", "lisse", undefined, null, undefined, F); }
  for (let i = 0; i < 25; i++) { const u = i / 24, x = -4.2 + 8.4 * u, y = 3.62 - 0.22 * Math.abs(Math.sin(u * PI * 3)); sp(L, [x, y, 0.24], [0.36, 0.26, 0.24], "#2E6A44", "herbe"); if (i % 2) sp(L, [x, y - 0.12, 0.36], [0.14, 0.16, 0.14], ["#FFC24A", "#FF7A5A", "#7AD8C0"][i % 3], "lum", undefined, null, 1.7); }
  for (let i = 0; i < 9; i++) tas(L, -6 + i * 1.5, 0.7, 0.9, i * 7, 0.1);
  return L;
});

// ------------------------------------------------------------------ La place (le jour ; la nuit de Noël)
export const SOCLE: V3 = [0, 0, -6], H_SOCLE = 2.0;
const place = memo(() => {
  const L = liste();
  sol(L, 0, -4, 110, 90, NEIGE2, "neige", 0);
  for (let i = 0; i < 40; i++) { const a = (i / 40) * 2 * PI; bx(L, [SOCLE[0] + Math.cos(a) * 6.4, 0.015, SOCLE[2] + Math.sin(a) * 6.4], [0.9, 0.03, 1.4], "#B4C6E6", "neige", [0, -a, 0], null, undefined, F); }
  for (const [y, w, h] of [[0.3, 5.6, 0.6], [0.9, 4.9, 0.7], [1.6, 4.4, 0.8]]) bx(L, [SOCLE[0], y, SOCLE[2]], [w, h, w], "#A9B4B4", "pierre", undefined, null, undefined, "socle"); bx(L, [SOCLE[0], 0.66, SOCLE[2] + 2.7], [5.6, 0.14, 0.36], NEIGE, "neige", undefined, null, undefined, F); for (let i = 0; i < 9; i++) sp(L, [-2.6 + i * 0.65, 0.68, SOCLE[2] + 2.62], [0.9, 0.26, 0.5], NEIGE, "neige");
  bx(L, [0, 1.35, SOCLE[2] + 2.47], [1.7, 0.5, 0.06], "#8E7A4A", "metal", undefined, null, undefined, F);
  for (let i = 0; i < 9; i++) { const X = -26 + i * 6.5; maisonV(L, tr(null, [X, 0, -19 - 1.2 * Math.abs(i - 4) * -0.6], [0, (4 - i) * 0.05, 0]), { id: "p", l: 6.2, h: 5.4 + 2.6 * alea(i * 3), p: 6, c: CM[(i * 7) % 10], volets: CV[(i * 5) % 6], porte: CP[i % 5], g: i * 3, pignon: i % 3 === 1, k: i % 4 === 2 ? "brique" : "platre", seul: false }); }
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) maisonV(L, tr(null, [s * 15.5, 0, -11 + i * 7], [0, -s * PI / 2, 0]), { id: "p", l: 6.6, h: 5.2 + 2 * alea(i * 5 + s), p: 6, c: CM[(i * 3 + 5 + s) % 10], volets: CV[(i + 2) % 6], porte: CP[i % 5], g: i * 5 + 40, pignon: i === 1 });
  for (const [x, z] of [[-6.4, -2.2], [6.4, -2.2], [-7, -12], [7, -12]] as Array<[number, number]>) lampadaire(L, [x, 0, z], x < 0 ? PI / 2 : -PI / 2, 1, 5.2);
  banc(L, repere([-4.6, 0, -4.4], 0.5)); for (let i = 0; i < 5; i++) sp(L, [-5.4 + i * 0.4, 0.72, -4.5 + 0.02 * i], [0.6, 0.18, 0.5], NEIGE, "neige");
  for (let i = 0; i < 12; i++) tas(L, (i % 2 ? 1 : -1) * (7.4 + 2 * alea(i)), 6 - i * 1.7, 1.2, i * 13);
  return L;
});
/** L'aube : relief de neige (dessiné à part), le sol physique est au fond des traces. */
export const FOND_TRACE = -0.62;
const matin = memo(() => {
  const L = liste();
  bx(L, [0, FOND_TRACE - 0.1, -20], [90, 0.2, 90], "#C9D6F0", "neige", undefined, null, undefined, "sol");
  for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1, r = Math.floor(i / 2); maisonV(L, tr(null, [s * (8.6 + 0.4 * alea(i)), -0.05, -3 - r * 7.6], [0, -s * PI / 2, 0]), { id: "m", l: 7, h: 5 + 2.2 * alea(i * 3), p: 6.4, c: CM[(i * 7 + 2) % 10], volets: CV[(i * 5) % 6], porte: CP[i % 5], g: i * 3 + 1, pignon: i % 3 === 1, k: i % 4 === 1 ? "bois" : "platre" }); }
  for (let i = 0; i < 9; i++) sp(L, [-72 + i * 18, -4, -92 - 8 * alea(i)], [40, 20 + 10 * alea(i * 5), 26], "#D9B9CC", "neige");
  for (let i = 0; i < 16; i++) sapin(L, [(i % 2 ? 1 : -1) * (5 + 24 * alea(i * 3)), -0.1, -52 - 16 * alea(i * 7)], 5 + 4 * alea(i * 11), i, "#4A7468");
  return L;
});

// ------------------------------------------------------------------ La ville vue de haut
export type Lueur = { p: V3; ry: number; s: number; l: number; h: number };
/** L'avenue où elle passe : point et direction à l'abscisse s (0 = loin, 1 = près de nous). */
export const avenue = (s: number): { p: [number, number]; ry: number } => { const f = (q: number): [number, number] => [9 * Math.sin(q * 5.2 + 0.4) * (1 - 0.35 * q), mel(-78, 22, q)], a = f(s), b = f(s + 0.01); return { p: a, ry: Math.atan2(b[0] - a[0], b[1] - a[1]) }; };
export const LUEURS: Lueur[] = [];
const haut = memo(() => {
  const L = liste(); LUEURS.length = 0;
  sol(L, 0, -30, 200, 190, "#A6BAE4", "neige", 0);
  const petite = (x: number, z: number, ry: number, l: number, h: number, g: number, simple: boolean, s = -1) => {
    const M = tr(null, [x, 0, z], [0, ry, 0]), c = CM[(g * 7) % 10]; bx(L, [0, h / 2, -2.6], [l, h, 5.2], c, "platre", undefined, M, undefined, F); toit(L, M, { id: "", l, h, p: 5.2, c, volets: "", g, simple, pignon: g % 3 === 0 }); bx(L, [l * 0.28, h + 2.2, -3], [0.7, 1.8, 0.7], "#8A6E62", "brique", undefined, M, undefined, F);
    const n = 2; for (let e = 0; e < (h > 4.6 ? 2 : 1); e++) for (let i = 0; i < n; i++) { const q: V3 = [(i - 0.5) * l * 0.48, 1.5 + e * 2.3, 0.05]; bx(L, q, [1.24, 1.46, 0.1], "#EFE7D6", "bois", undefined, M, undefined, F); if (s >= 0) LUEURS.push({ p: pt(M, [q[0], q[1], 0.12]), ry, s: s + 0.012 * i + 0.006 * e, l: 1.05, h: 1.3 }); else bx(L, [q[0], q[1], 0.06], [1.05, 1.28, 0.08], "#1C2A54", "lisse", undefined, M, undefined, F); }
  };
  for (let i = 0; i < 15; i++) { const s = (i + 0.4) / 15, a = avenue(s); for (const c of [-1, 1]) { const w = 6.6 + 0.6 * alea(i * 3 + c), n: V3 = [Math.cos(a.ry) * c * w, 0, -Math.sin(a.ry) * c * w]; petite(a.p[0] + n[0], a.p[1] + n[2], a.ry - c * (PI / 2), 5.6, 4 + 1.8 * alea(i * 5 + c), i * 2 + (c > 0 ? 1 : 0) + 3, false, s); } }
  for (let i = 0; i < 90; i++) { const z = 34 - (i % 15) * 8.4 + 2 * alea(i), k = Math.floor(i / 15), c = k % 2 ? 1 : -1, a = avenue(Math.min(1, Math.max(0, (z + 78) / 100))), x = a.p[0] + c * (17 + Math.floor(k / 2) * 10.5 + 1.5 * alea(i * 3)); petite(x, z, (c > 0 ? -1 : 1) * (alea(i * 7) > 0.4 ? PI / 2 : 0.1), 5.6, 3.8 + 2.2 * alea(i * 5), i, true); }
  for (let i = 0; i < 46; i++) { const a = avenue(alea(i * 3)), c = i % 2 ? 1 : -1, w = 11.6 + 26 * alea(i * 5); sapin(L, [a.p[0] + c * w, 0, a.p[1] + 4 * alea(i)], 3 + 2.4 * alea(i * 7), i, "#234A50"); }
  return L;
});
export const LIEUX: Record<string, () => ListeO> = { chambre, manger, rue, rene, facade, "place-jour": place, "place-nuit": place, matin, haut };
export const fixe = (ou: string): ListeO => (LIEUX[ou] ?? rue)();

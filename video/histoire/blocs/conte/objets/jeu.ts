/** « Les objets ont la rage » (humour-objets) — le JEU des objets, plan par plan : qui est là, ce qu'il ressent, qui il regarde, quand il ouvre la bouche. PUR. */
import { PI, alea, fen, k01, mel, pt, sursaut, tr, type M4, type V3 } from "../fleurs/poses";
import { bx, chaise, cy, liste, nuance, porte, repere, sp, tube, type ListeO } from "./outils";
import { CH2, NOUR8, cuillere, mainN, teteN } from "./acteurs";
import { CANAPE1, CANAPE2, CHAISE, E, EC2, FRIGO1, FRIGO2, H, H_NUIT, H_PANIER, HS, LAMPE, LIT, MACHINE, NUIT, PANIER, PORTE_Z, RC2, RF1, RF2, RN9, TABOURET, bouche, cause, eau, lieuDe, type Donnees, type Lieu, type Plan } from "./histoire";
import { ARDOISE, BANC, BOITE, FEU, POUBELLE, REVERBERE, H_LIT, tabouret } from "./lieux";
import { texArdoise, texNote, texPetit } from "./toile";
import { pq } from "./outils";
import { BF, balai, bouilloire, brosse, canape, chaussette, citron, corpsFrigo, frigo, lampe, mixB, plantePot, repereCanape, reveil, yaourt, yeux, type Humeur, type Vivant } from "./vivants";
export { CH2 };

const h = (T: number, f: number, g = 0) => Math.sin(T * f + g);
const CAM = (z: number, y = 2.2, x = 0): V3 => [x, y, z];
type C = { d: Donnees; T: number; e: ReturnType<typeof E>; p: Plan; n: V3 };

// ------------------------------------------------------------------ La cuisine : le frigo l'a prise sur le fait
/** Pointe de la craie : le sixième bâton. */
const CRAIE = (k: number): V3 => [ARDOISE[0] + 0.24 - 0.03 * k, ARDOISE[1] + 0.02 - 0.36 * k, ARDOISE[2] + 0.1];
/** Frigo de la cuisine. */
export function frigoCuisine(c: C): Vivant {
  const { d, T, e, p, n } = c, o = bouche(d, T, "frigo"), B = (q: Parameters<typeof corpsFrigo>[0]) => corpsFrigo(q).clone().invert();
  if (p === "s1p1" || p === "s1p2") {
    const k = k01(T, e.c("s1p2") - 0.05, e.c("s1p2") + 0.22), tr_ = k01(T, e.baton, e.baton + 0.2), fin = k01(T, e.baton + 0.3, e.baton + 0.6), pen = mel(0.17, 0.05, k) + 0.02 * h(T, 21) * o + 0.05 * (1 - k01(T, 0, 0.35)), base = { p: FRIGO1, ry: mel(RF1, 0.12, k), pen, roulis: mel(0.03, 0.05, k) };
    const cr = pt(B(base), CRAIE(tr_)), main: V3 = [cr[0] + 0.1, cr[1] - 0.56, cr[2] + 0.12], claque = e.c("s1p1") + 0.98;
    return frigo({ ...base, saut: 0.05 * Math.max(0, sursaut(T, claque, 20, 0.12)), o, porte: 2.35 * (1 - k01(T, claque - 0.2, claque)) , lum: 1.2, T, sujet: true, hum: { cible: k > 0.5 && fin < 0.5 ? CRAIE(tr_) : n, col: 0.75, paup: 0.12 }, tape: 0.5 + 0.5 * h(T, 13), g: BF.hanche(1), d: mixB(BF.hanche(-1), mixB(BF.vers(main, [-1.32, 1.42, 0.45], [0, 0, PI - 0.12]), BF.hanche(-1), fin), k), dedans: (L, Q) => provisions(L, Q, c, true) });
  }
  if (p === "s2p1") return frigo({ p: FRIGO1, ry: 0.42, pen: 0.03, roulis: 0.02 * h(T, 2), o: 0, lum: 0.3, T, sujet: false, hum: { cible: n, col: 0.6, paup: 0.42 }, tape: 0.5 + 0.5 * h(T, 9), g: BF.croise(1), d: BF.croise(-1) });
  const k = k01(T, e.ouvre, e.ouvre + 0.28), reb = 0.12 * sursaut(T, e.ouvre + 0.28, 16, 0.16);
  return frigo({ p: FRIGO1, ry: RF1, pen: 0.02, o, porte: 2.2 * k + reb, lum: p === "s2p3" ? 0.5 : 1.25 * k + 0.2, T, sujet: p === "s2p2", sansDos: p === "s2p3", hum: { cible: n, col: 0.35, paup: 0.5 }, tape: 0.5 + 0.5 * h(T, 9), g: mixB(BF.hanche(1), BF.vers([0.92, 1.3 + 0.05 * h(T, 6), 0.95], [1.25, 1.4, 0.3], [-1.1, 0, 0.3]), k), d: BF.hanche(-1), dedans: (L, Q) => provisions(L, Q, c, false) });
}
/** L'intérieur : presque rien. Un citron, un yaourt, un oignon. */
function provisions(L: ListeO, B: M4, c: C, pris: boolean): void {
  const { T, e } = c, k = k01(T, e.tourne, e.tourne + 0.28), C_ = tr(B, [pris ? -0.1 : 0.27, 1.02 + 0.09 * Math.sin(PI * k), 0.12], [0, PI * k + (k > 0.02 && k < 0.98 ? 0.1 * h(T, 40) : 0), 0], 1.15);
  void pris; citron(L, C_, { cible: c.n, col: 0.7, paup: 0.42 + 0.06 * k }, T);
  if (c.p !== "s2p3") { sp(L, [0.44, 1.68, 0.05], [0.26, 0.24, 0.26], "#E8D2B0", "lisse", undefined, B); cy(L, [-0.42, 1.72, 0.0], [0.24, 0.3, 0.24], "#F6E4E6", "lisse", undefined, B, undefined, false); } sp(L, [0.3, 0.45, 0.1], [0.4, 0.3, 0.4], "#5E9A46", "mat", undefined, B);
}

// ------------------------------------------------------------------ La rue
/** La ville : réverbère, boîte aux lettres, banc, poubelle, feu : ils se penchent pour se parler, et se figent quand elle se retourne. */
function rue(L: ListeO, c: C): void {
  const { T, e, n } = c, can = k01(T, e.cancan, e.cancan + 0.22), fige = fen(T, e.cancan + 0.5, e.cancan + 0.6, e.cancan + 1.2, e.cancan + 1.35), k = can * (1 - fige), hum: Humeur = { cible: fige > 0.5 ? [n[0], n[1] + 3, n[2] + 2] : n, col: 0.35, paup: fige > 0.5 ? 0.05 : 0.3 }, chu = 0.05 * k * h(T, 17);
  { const M = tr(null, REVERBERE, [0.05 * k, 0, 0]), S = tr(M, [0, 1.9, 0], [0.16 * k + chu, 0, 0.02]), T_ = tr(S, [0, 1.6, 0], [0.5 * k + chu, 0.5, 0]); cy(L, [0, 0.12, 0], [0.42, 0.24, 0.42], "#2E5A58", "metal", undefined, M, undefined, "reverbere"); cy(L, [0, 1.0, 0], [0.17, 1.9, 0.17], "#2E5A58", "metal", undefined, M, undefined, "reverbere"); cy(L, [0, 0.8, 0], [0.15, 1.7, 0.15], "#2E5A58", "metal", undefined, S, undefined, false); bx(L, [0, 0.3, 0], [0.56, 0.62, 0.5], "#F6E2A8", "lum", undefined, T_, 0.7); for (const s of [-1, 1]) for (const z of [-1, 1]) bx(L, [s * 0.28, 0.3, z * 0.25], [0.06, 0.66, 0.06], "#2E5A58", "metal", undefined, T_, undefined, false); bx(L, [0, -0.03, 0], [0.62, 0.08, 0.56], "#2E5A58", "metal", undefined, T_, undefined, false); bx(L, [0, 0.66, 0], [0.72, 0.13, 0.66], "#2E5A58", "metal", undefined, T_, undefined, false); sp(L, [0, 0.78, 0], [0.22, 0.24, 0.22], "#2E5A58", "metal", undefined, T_); yeux(L, T_, [0, 0.36, 0.25], 0.13, 0.115, hum, T, "#E8C870", 1); }
  { const M = tr(null, BOITE, [-0.26 * k - chu, 0.75, 0]); cy(L, [0, 0.42, 0], [0.13, 0.84, 0.13], "#3A3E48", "metal", undefined, M, undefined, "boite"); bx(L, [0, 1.12, 0], [0.62, 0.72, 0.46], "#F2B020", "lisse", undefined, M, undefined, "boite"); cy(L, [0, 1.48, 0], [0.46, 0.62, 0.3], "#F2B020", "lisse", [0, 0, PI / 2], M, undefined, false); bx(L, [0, 1.0, 0.235], [0.4, 0.06, 0.02], "#2A2430", "mat", undefined, M, undefined, false); bx(L, [0.06, 0.94 + 0.02 * h(T, 13), 0.26], [0.28, 0.16, 0.02], "#FBF7EE", "papier", [0.25, 0, 0.08], M, undefined, false); yeux(L, M, [0, 1.32, 0.235], 0.14, 0.12, hum, T, "#F2B020", 2); }
  { const M = tr(null, [BANC[0], 0, BANC[2]], [0, -1.05, 0]); for (const x of [-0.75, 0.75]) { bx(L, [x, 0.26, 0], [0.12, 0.52, 0.7], "#2E5A58", "metal", undefined, M, undefined, "banc"); bx(L, [x, 0.95, -0.36], [0.1, 0.95, 0.1], "#2E5A58", "metal", [-0.12, 0, 0], M, undefined, false); } for (let i = 0; i < 3; i++) bx(L, [0, 0.56, -0.22 + i * 0.22], [1.9, 0.08, 0.18], i % 2 ? "#D8743E" : "#E8894A", "bois", undefined, M, undefined, "banc"); for (let i = 0; i < 2; i++) bx(L, [0, 0.92 + i * 0.36, -0.36 - 0.04 * i], [1.9, 0.27, 0.08], i % 2 ? "#D8743E" : "#E8894A", "bois", [-0.12, 0, 0], M, undefined, "banc"); yeux(L, M, [0, 1.3, -0.33], 0.2, 0.15, { ...hum, col: 0.9 }, T, "#D8743E", 3); pq(L, [0, 0.8, 0.12], [1.36, 0.6], texPetit(["BANC", "SUSCEPTIBLE"], "#FFF6DC", "#C83028", 0.44), { M, r: [-0.12, 0, 0.04], rug: 0.8 }); bx(L, [0, 0.8, 0.1], [1.42, 0.66, 0.03], "#8A5A34", "bois", [-0.12, 0, 0.04], M, undefined, false); }
  { const M = tr(null, POUBELLE, [0, -0.7 + 0.2 * k, 0.12 * k + chu]), O = tr(M, [0, 1.2, -0.3], [-0.12 - 0.2 * k * Math.abs(h(T, 11)), 0, 0]); cy(L, [0, 0.6, 0], [0.76, 1.16, 0.76], "#4FA05A", "lisse", undefined, M, undefined, "poubelle"); for (const y of [0.25, 0.95]) cy(L, [0, y, 0], [0.8, 0.07, 0.8], "#3A7A46", "lisse", undefined, M, undefined, false); cy(L, [0, 0.05, 0.3], [0.84, 0.1, 0.84], "#3A7A46", "lisse", undefined, O, undefined, false); sp(L, [0, 0.14, 0.3], [0.16, 0.12, 0.16], "#2E5A38", "lisse", undefined, O); yeux(L, M, [0, 0.72, 0.36], 0.16, 0.14, hum, T, "#4FA05A", 4); }
  { const M = tr(null, FEU, [0, -0.35, -0.1 * k]); cy(L, [0, 1.4, 0], [0.13, 2.8, 0.13], "#3A3E48", "metal", undefined, M, undefined, "feu"); bx(L, [0, 3.1, 0.05], [0.5, 1.3, 0.4], "#2A2C34", "lisse", undefined, M, undefined, false); const v = Math.floor(T * 1.5) % 2; for (let i = 0; i < 3; i++) sp(L, [0, 3.5 - i * 0.4, 0.25], [0.32, 0.32, 0.16], ["#F0483A", "#F6B82A", "#4AD07A"][i], i === (v ? 0 : 1) ? "lum" : "lisse", undefined, M, 1.2); yeux(L, M, [0, 3.92, 0.18], 0.13, 0.12, hum, T, "#2A2C34", 5); }
}

// ------------------------------------------------------------------ Le couloir : les regards la suivent
function couloir(L: ListeO, c: C, soir: boolean): Vivant[] {
  const { T, e, n } = c, hum: Humeur = { cible: n, col: 0.5, paup: 0.35 };
  // cadres vivants : le portrait n'a plus que deux yeux
  for (let i = 0; i < 3; i++) for (const s of [-1, 1]) { if (s > 0 && i === 1) continue; const z = -4.4 + i * 2.3 + (s > 0 ? 0.7 : 0), M = tr(null, [s * 1.62, 2.75 + 0.12 * (i % 2), z], [0, -s * PI / 2, 0.03 * h(T, 7, i)]), c1 = ["#E8564A", "#F6BE22", "#7E48C4"][(i + (s > 0 ? 1 : 0)) % 3]; bx(L, [0, 0, 0.02], [0.82, 0.96, 0.1], c1, "bois", undefined, M, undefined, false); bx(L, [0, 0, 0.06], [0.62, 0.76, 0.05], "#F6EEDC", "papier", undefined, M, undefined, false); yeux(L, M, [0, 0.08, 0.09], 0.15, 0.125, hum, T, "#E6D2A4", i + 3 * s); }
  // porte-manteau
  { const M = tr(null, [-1.3, 0, -2.4], [0, 0.9, 0.03 * h(T, 5)]); cy(L, [0, 0.05, 0], [0.6, 0.1, 0.6], "#7A4A2A", "bois", undefined, M, undefined, "porte-manteau"); cy(L, [0, 1.35, 0], [0.12, 2.6, 0.12], "#8A5A34", "bois", undefined, M, undefined, "porte-manteau"); sp(L, [0, 2.75, 0], [0.42, 0.42, 0.36], "#8A5A34", "bois", undefined, M); yeux(L, M, [0, 2.78, 0.16], 0.1, 0.1, hum, T, "#8A5A34", 9); for (const s of [-1, 1]) tube(L, pt(M, [0, 2.3, 0]), pt(M, [s * 0.34, 2.5, 0.1]), 0.07, "#8A5A34", "bois"); bx(L, [-0.3, 1.9, 0.1], [0.3, 1.1, 0.3], "#E8894A", "tissu", undefined, M, undefined, false); }
  const V: Vivant[] = [plantePot([1.35, 0, -0.3], -0.8, hum, T, 1.3), bouilloire([1.42, 0.76, -3.1], -1.2, hum, T, 0, 0.8)];
  // le balai colle le mot sur la porte, puis fait semblant de rien
  if (!soir) { const k = k01(T, e.c("s3p3") + 0.5, e.c("s3p3") + 0.8); V.push(balai([1.12, 0, -5.55], mel(-2.2, -0.25, k), { ...hum, cible: k > 0.5 ? n : [0, 2, -6] }, T, 2.4, 0.12 * (1 - k))); }
  return V;
}

// ------------------------------------------------------------------ Le canapé
function canape1(c: C): Vivant {
  const { d, T, e, p, n } = c, o = bouche(d, T, "canape"), re = p === "s4p2" ? k01(T, e.ressort, e.ressort + 0.09) * (1 + 0.45 * sursaut(T, e.ressort + 0.09, 22, 0.3)) : p === "s4p3" ? 1 - k01(T, e.pouf, e.pouf + 0.15) : 0, pouf = p === "s4p3" ? k01(T, e.pouf, e.pouf + 0.18) * (1 + 0.7 * sursaut(T, e.pouf + 0.18, 17, 0.2)) : 0;
  return canape({ p: CANAPE1, ry: 0, roulis: 0.012 * h(T, 21) * (o > 0.1 ? 1 : 0), o, T, sujet: true, miettes: p !== "s4p3" || T < e.pouf, ressort: re, moule: p === "s4p3" ? 1 - k01(T, e.pouf, e.pouf + 0.18) : 0.3, gonfle: pouf - 0.3 * (p === "s4p3" ? 1 - k01(T, e.pouf, e.pouf + 0.18) : 1), hum: { cible: n, col: p === "s4p3" && T > e.pouf ? -0.6 : -0.35, paup: p === "s4p2" && re > 0.5 ? 0.12 : p === "s4p3" && T > e.pouf ? 0.72 : 0.5 } });
}

// ------------------------------------------------------------------ La salle de bains
const HUBLOT: V3 = [MACHINE[0], 0.72, MACHINE[2] + 0.55];
export const H_MACH = 1.42;
function machine(L: ListeO, c: C): void {
  const { T, e, p, n } = c, M = tr(null, [MACHINE[0] + 0.012 * h(T, 43) * (p === "s5p3" ? 1 : 0.3), 0, MACHINE[2]]), siffle = p === "s5p3" ? 1 : 0, av = p === "s5p3" ? k01(T, e.slurp, e.slurp + 0.22) : p === "s5p4" || p === "s6p2" ? 1 : 0, sou: V3 = [n[0] * 0.2, 3.4, 4];
  bx(L, [0, 0.72, 0], [1.3, 1.38, 1.1], "#FBF7EE", "lisse", undefined, M, undefined, "machine"); bx(L, [0, 1.24, 0.56], [1.22, 0.26, 0.04], "#7CD0C4", "lisse", undefined, M, undefined, false); cy(L, [0.42, 1.24, 0.6], [0.18, 0.07, 0.18], "#E8564A", "lisse", [PI / 2, 0, 0], M, undefined, false); bx(L, [-0.38, 1.24, 0.585], [0.34, 0.12, 0.02], "#2A4A4A", "lisse", undefined, M, undefined, false); for (const x of [-0.5, 0.5]) cy(L, [x, 0.03, 0.4], [0.14, 0.06, 0.14], "#3A3E48", "mat", undefined, M, undefined, false);
  cy(L, [0, 0.62, 0.56], [0.92, 0.08, 0.92], "#C8D0D6", "metal", [PI / 2, 0, 0], M, undefined, false); cy(L, [0, 0.62, 0.59], [0.72, 0.07, 0.72], "#28506A", "lisse", [PI / 2, 0, 0], M, undefined, false); for (let i = 0; i < 5; i++) { const a = T * 2.4 + i * 1.26; sp(L, [0.2 * Math.cos(a), 0.62 + 0.2 * Math.sin(a), 0.62], [0.2, 0.16, 0.05], ["#F0568C", "#7CD0C4", "#FBF7EE", "#F6BE22", "#8A6AD0"][i], "tissu", undefined, M); }
  yeux(L, M, [0, 1.24, 0.6], 0.16, 0.13, { cible: siffle ? sou : n, col: siffle ? -0.3 : 0.2, paup: siffle ? 0.2 : 0.3 }, T, "#7CD0C4", 21); if (siffle) sp(L, [0, 1.02, 0.585], [0.15 + 0.03 * h(T, 12), 0.13 + 0.03 * h(T, 12), 0.05], "#C85A6A", "lisse", undefined, M);
  // la sœur : un bout de chaussette rayée qui dépasse du hublot… slurp
  if (av < 0.98) for (let i = 0; i < 7; i++) { const u = i / 6, k = 1 - av; if (u > k + 0.01) continue; sp(L, [0.12 + 0.05 * Math.sin(T * 6 + i), 0.44 - 0.42 * u * k - 0.03, 0.66 + 0.18 * Math.sin(u * 2.4) * k], [0.24, 0.12, 0.17], i % 2 ? "#F2E4C8" : "#F0568C", "laine", undefined, M); }
}
export function chaussetteB(c: C): Vivant {
  const { d, T, e, p, n } = c, o = bouche(d, T, "chaussette"), et = p === "s5p2" ? k01(T, e.etire, e.etire + 0.16) : 0, c1 = p === "s5p2" ? 0.18 * fen(T, e.crie1, e.crie1 + 0.08, e.crie1 + 0.7, e.crie1 + 0.9) : 0, ecr = p === "s5p2" ? 0.35 * fen(T, e.etire - 0.24, e.etire - 0.08, e.etire - 0.06, e.etire + 0.04) : 0, pl = p === "s5p4" ? k01(T, e.c("s5p4") + 0.3, e.c("s5p4") + 0.7) : 0, dr = Math.atan2(n[0] - PANIER[0], n[2] - PANIER[2]);
  return chaussette({ p: [PANIER[0], H_PANIER, PANIER[2]], ry: mel(dr, 0.5, 0.4), o: Math.min(1, o * (p === "s5p2" ? 1.15 : 0.8)), T, h: 1 + 0.85 * et + c1 - ecr - 0.22 * pl, pli: mel(0.35, 0.75, et) + 0.35 * pl, tord: 0.12 * h(T, 6) * (1 - pl), tremble: p === "s5p2" ? 1 : p === "s5p4" ? 0.6 : 0.3, pleure: pl, sujet: true, hum: { cible: p === "s5p3" ? [MACHINE[0], 0.8, MACHINE[2]] : n, col: pl > 0.5 ? -0.9 : 0.9, paup: pl > 0.5 ? 0.35 : 0.05 } });
}
function panier(L: ListeO): void { const M = tr(null, [PANIER[0], 0, PANIER[2]]); for (let i = 0; i < 6; i++) cy(L, [0, 0.09 + i * 0.155, 0], [0.84 + 0.03 * i, 0.15, 0.84 + 0.03 * i], i % 2 ? "#C8924A" : "#DDAA62", "bois", undefined, M, undefined, "panier"); cy(L, [0, 0.95, 0], [1.02, 0.07, 1.02], "#B07C3A", "bois", undefined, M, undefined, false); }
/** Brosse : en main (concert, « merci »), ou debout sur la machine. */
export function brosseV(c: C): Vivant {
  const { d, T, e, p, n } = c, o = bouche(d, T, "brosse");
  if (p === "s6p1") { const m = mainN(d, T, "d"); return brosse({ M: tr(null, [m[0], m[1] - 0.24, m[2]], [0.06, -0.1 + 0.05 * h(T, 11), 0.2 + 0.05 * h(T, 11)], 0.8, "YXZ"), o, T, sujet: true, hum: { cible: n, col: 0.8, paup: 0.25 }, herisse: 0.8 }); }
  if (p === "s6p2") { const k = k01(T, e.fc("s6p2") - 0.34, e.fc("s6p2") - 0.08); return brosse({ M: tr(null, [MACHINE[0] - 0.12, H_MACH, MACHINE[2] + 0.22], [0.02, mel(0.3, -1.15, k), 0.04 * h(T, 3)], 1.0, "YXZ"), o, T, sujet: true, hum: { cible: n, col: 1, paup: mel(0.36, 0.95, k) }, herisse: 0.35 }); }
  const m = mainN(d, T, "d"), k = k01(T, e.micro, e.micro + 0.35); return brosse({ M: tr(null, [m[0], m[1] - 0.24, m[2]], [0, 0.25, 0.06 * h(T, 5) + 0.12 * k], 0.84, "YXZ"), o: 0, T, hum: { cible: n, col: mel(0.5, -0.5, k), paup: mel(0.35, 0.6, k) }, rougit: k, herisse: 0.5 * fen(T, e.micro, e.micro + 0.1, e.micro + 0.3, e.micro + 0.7), sujet: true });
}

// ------------------------------------------------------------------ La chambre
function reveilV(c: C): Vivant {
  const { d, T, e, p, n } = c, o = bouche(d, T, "reveil"), so = p === "s7p1" ? fen(T, e.sonne, e.sonne + 0.04, e.tape - 0.06, e.tape - 0.01) : 0, ec = p === "s7p1" ? k01(T, e.tape - 0.04, e.tape + 0.02) * (1 - 0.65 * k01(T, e.tape + 0.4, e.tape + 0.7)) : 0.06 * (1 - k01(T, e.soupir, e.soupir + 0.3)), saut = so * 0.16 * Math.abs(h(T, 19));
  return reveil({ p: [NUIT[0], H_NUIT + saut, NUIT[2]], ry: p === "s7p2" ? 0.0 : -0.3, ech: 1.05, o: Math.max(o, so * 0.0), sonne: so, ecrase: ec, T, sujet: true, hum: { cible: p === "s7p2" && T > e.soupir + 1.0 ? CAM(4, 2, 1) : n, col: p === "s7p2" ? -0.45 : 0.6, paup: p === "s7p2" ? 0.42 : ec > 0.4 ? 0.95 : 0.1 }, cernes: 1 });
}

// ------------------------------------------------------------------ La réunion
const PERCHE = (x: number): V3 => { const M = repereCanape({ p: CANAPE2, ry: RC2, ech: EC2 }); return pt(M, [x, 2.16, -0.78]); };
const POLES: V3 = [-2.5, 0, 0.25], PLANTE: V3 = [2.35, 0, 0.75], BOUIL: V3 = [-2.0, 0, 1.5];
type Etat = { deluge: number; flot: number; bob: (g: number) => number };
function flots(c: C): Etat { const { d, T, e, p } = c, on = p === "s11p3" || p === "s12p1" || p === "s12p2" || p === "s13p1"; return { deluge: on ? k01(T, e.craque, e.craque + 0.25) : 0, flot: on ? eau(d, T) : 0, bob: (g) => (on ? k01(T, e.craque + 0.5, e.craque + 1.3) * (0.05 * h(T, 2.3, g) + 0.05) : 0) }; }
/** Ce que chacun regarde pendant la réunion. */
function regards(c: C): { cible: V3; paup: number; col: number; tourne: number } {
  const { T, e, p, n } = c;
  if (p === "s8p2") { const k = k01(T, e.entre + 0.55, e.entre + 0.8); return { cible: k > 0.5 ? [0, 2.0, 7.4] : [0.2, 1.4, -0.4], paup: k > 0.5 ? 0.3 : 0.55, col: 0.8, tourne: k }; }
  if (p === "s8p3") return { cible: n, paup: 0.3, col: 0.8, tourne: 1 };
  if (p === "s9p2") { const k = k01(T, e.pieds, e.pieds + 0.25); return { cible: k > 0.5 ? [0.2, -6, 3.0] : n, paup: mel(0.35, 0.62, k), col: mel(0.4, -0.7, k), tourne: 1 }; }
  if (p.startsWith("s10")) return { cible: n, paup: 0.2, col: -0.5, tourne: 1 };
  if (p === "s11p1" || p === "s11p2") return { cible: pt(tr(null, FRIGO2, [0, RF2, 0]), [0, 2.7, 0.6]), paup: 0.1, col: -0.4, tourne: 1 };
  if (p === "s11p3") return { cible: [0.6, 1.4, 0.6], paup: 0, col: -0.8, tourne: 1 };
  if (p === "s12p2") return { cible: pt(tr(null, FRIGO2, [0, RF2, 0]), YAO), paup: 0, col: -0.3, tourne: 1 };
  if (p === "s13p1") return { cible: T > e.regard + 1.4 ? [0.1, 2.0, 7] : n, paup: 0.12, col: -0.2, tourne: 1 };
  return { cible: n, paup: 0.3, col: p === "s12p1" ? -0.5 : 0.55, tourne: 1 };
}
/** Le yaourt, sur la main gauche du frigo (repère du frigo). */
export const YAO: V3 = [-0.5, 1.16, 1.55];
export function frigoReunion(c: C): Vivant {
  const { d, T, e, p, n } = c, o = bouche(d, T, "frigo"), base = { p: FRIGO2, ry: RF2, T, o, lum: 0.35 }, r = regards(c), F_ = flots(c);
  const cou: Humeur = { cible: r.cible, col: r.col, paup: r.paup };
  if (p === "s8p2" || p === "s8p3") return frigo({ ...base, ry: mel(RF2 - 0.5, RF2 + 0.35, r.tourne), sujet: p === "s8p2", hum: { ...cou, col: 0.9 }, g: BF.croise(1), d: BF.croise(-1), tape: 0.5 + 0.5 * h(T, 9) });
  if (p === "s8p4") { const k = k01(T, e.assied - 0.35, e.assied), q = k01(T, e.fige - 0.12, e.fige + 0.06); return frigo({ ...base, sujet: true, pen: 0.03 + 0.05 * q, hum: { ...cou, col: 0.95, paup: 0.14 }, g: BF.hanche(1), d: mixB(BF.croise(-1), BF.vers([-1.12, 2.08 + 0.1 * q, 0.95 + 0.08 * h(T, 16) * q], [-1.3, 1.62, 0.4], [-1.45, 0.3, 0]), Math.max(k, q)), tape: 0.5 + 0.5 * h(T, 9) }); }
  if (p === "s9p1") { const b = 0.1 * h(T, 5); return frigo({ ...base, sujet: true, pen: 0.05 + 0.02 * h(T, 3), roulis: 0.02 * h(T, 2.4), hum: { ...cou, col: 0.1, paup: 0.3 }, g: BF.vers([0.62, 1.42 + b, 1.02], [1.22, 1.35, 0.5], [-1.0, 0, 0.6]), d: BF.vers([-0.62, 1.42 - b, 1.02], [-1.22, 1.35, 0.5], [-1.0, 0, -0.6]) }); }
  if (p === "s9p2") { const k = k01(T, e.pieds, e.pieds + 0.4); return frigo({ ...base, sujet: true, ry: RF2 + 0.1 * k, pen: 0.04 + 0.05 * k, roulis: -0.03 * k, hum: { cible: r.cible, col: mel(-0.2, -0.95, k), paup: mel(0.3, 0.55, k) }, g: BF.ballant(1), d: mixB(BF.coeur(-1), BF.ballant(-1), k) }); }
  if (p === "s10p1") return frigo({ ...base, pen: 0.03, hum: { ...cou, col: -0.5, paup: 0.3 }, g: BF.coeur(1), d: BF.ballant(-1) });
  if (p === "s10p2") { const k = k01(T, e.m1 + 0.2, e.m1 + 0.6); return frigo({ ...base, sujet: true, pen: 0.07 * k, roulis: 0.05 * k, hum: { ...cou, col: mel(-0.3, -0.95, k), paup: mel(0.05, 0.3, k) }, pleure: 0.16 * k01(T, e.m1 + 0.6, e.m1 + 0.9), tremble: 0.6 * k, g: BF.coeur(1), d: BF.ballant(-1) }); }
  if (p === "s10p3" || p === "s10p4") return frigo({ ...base, hum: { ...cou, col: -0.95 }, pleure: 0.25, tremble: 0.6, g: BF.coeur(1), d: BF.coeur(-1) });
  if (p === "s11p1") { const k = k01(T, e.pleure + 0.05, e.pleure + 0.35); return frigo({ ...base, sujet: true, ry: RF2 + 0.42 * k, pen: 0.12 - 0.08 * k, hum: { cible: k > 0.4 ? [2.6, 3.6, 3] : n, col: -0.95, paup: 0.3 }, pleure: 0.4, tremble: 1, g: BF.coeur(1), d: BF.ballant(-1) }); }
  if (p === "s11p2") return frigo({ ...base, sujet: true, ry: RF2 + 0.42, pen: 0.03 + 0.012 * h(T, 47), hum: { cible: [2.6, 3.4, 3], col: -0.95, paup: 0.15 }, pleure: 0.55, tremble: 1.6, g: BF.hanche(1), d: BF.vers([-0.72, 1.75 + 0.12 * h(T, 22), 1.0], [-1.25, 1.4, 0.45], [-2.9, 0, 0.3 * h(T, 22)]) });
  if (p === "s11p3") return frigo({ ...base, sujet: true, ry: RF2 + 0.12, pen: -0.08 * F_.deluge + 0.02 * h(T, 40), roulis: 0.03 * h(T, 34) * (1 - F_.deluge), saut: 0.12 * fen(T, e.craque, e.craque + 0.08, e.craque + 0.12, e.craque + 0.3), porte: 2.3 * k01(T, e.craque, e.craque + 0.14) + 0.12 * h(T, 13) * F_.deluge + 0.09 * Math.abs(h(T, 30)) * (1 - F_.deluge), lum: 1.3, hum: { cible: [0.4, 4.4, 4], col: -1, paup: 0.05 }, pleure: mel(0.6, 1, F_.deluge), trav: F_.deluge, tremble: 1, g: BF.vers([1.35, 2.75 + 0.1 * h(T, 15), 0.3], [1.35, 2.1, 0.1], [PI, 0, -0.3]), d: BF.vers([-1.35, 2.75 + 0.1 * h(T, 15, 2), 0.3], [-1.35, 2.1, 0.1], [PI, 0, 0.3]) });
  // après le déluge : il renifle et tend le dernier yaourt
  const k = p === "s12p1" ? k01(T, e.tend, e.tend + 0.3) : 1, ferme = p === "s13p1" ? k01(T, e.ferme + 0.25, e.ferme + 0.75) : 0, ran = p === "s13p1" ? k01(T, e.ferme - 0.15, e.ferme + 0.25) : 0, rn = p === "s12p1" ? fen(T, e.renifle, e.renifle + 0.12, e.renifle + 0.25, e.renifle + 0.5) : 0, M0: V3 = [YAO[0], YAO[1] - 0.03, YAO[2] - 0.12], M1: V3 = [0.1, 1.1, 0.5];
  const main = mixB(BF.vers(M0, [-1.2, 1.3, 0.7], [-PI / 2, 0, 0]), BF.vers(M1, [-1.05, 1.35, 0.7], [-PI / 2, 0, 0]), ran);
  return frigo({ ...base, sujet: true, pen: 0.04 - 0.1 * rn, porte: mel(2.25, 0, ferme), lum: 0.9, trav: 1, pleure: 0.12, hum: { cible: p === "s13p1" ? (T > e.ferme + 0.7 ? [0.1, 2.1, 7] : n) : p === "s12p2" ? pt(tr(null, FRIGO2, [0, RF2, 0]), YAO) : n, col: p === "s13p1" ? mel(-0.3, 0.75, ferme) : -0.6, paup: p === "s13p1" ? mel(0.15, 0.48, ferme) : 0.12 }, g: BF.coeur(1), d: mixB(mixB(BF.coeur(-1), main, k), BF.croise(-1), k01(T, e.ferme + 0.3, e.ferme + 0.7) * (p === "s13p1" ? 1 : 0)) });
}
export function yaourtV(c: C): Vivant | null {
  const { d, T, e, p, n } = c; if (p !== "s12p1" && p !== "s12p2" && p !== "s13p1") return null; if (p === "s13p1" && T > e.ferme + 0.7) return null;
  const k = p === "s12p1" ? k01(T, e.tend, e.tend + 0.3) : 1, ran = p === "s13p1" ? k01(T, e.ferme - 0.15, e.ferme + 0.25) : 0; if (k < 0.05) return null;
  const B = corpsFrigo({ p: FRIGO2, ry: RF2, pen: 0.04 }), q: V3 = [mel(YAO[0], 0.1, ran), mel(YAO[1], 1.12, ran) + 0.02, mel(YAO[2], 0.62, ran) - 0.4 * (1 - k)], so = p === "s12p2" ? 0.12 * fen(T, e.pardon, e.pardon + 0.08, e.pardon + 0.12, e.pardon + 0.28) : 0, o = p === "s12p2" ? bouche(d, T, "yaourt") : 0, rep = pt(B, [0, 0, 0]); void rep;
  return yaourt({ M: tr(B, [q[0], q[1] + so, q[2]], [0, 0.55 + (p === "s12p2" ? -0.35 : 0), 0], 1.62), o: Math.max(o, p === "s13p1" ? 0.16 : 0), T, tremble: p === "s12p2" ? 1 : 0.25, hum: { cible: p === "s13p1" ? [0.1, 2.1, 7] : p === "s12p1" && T < e.cuillere ? [0, 2, 6] : n, col: p === "s12p1" && T < e.cuillere ? -0.2 : 1, paup: 0 }, sujet: p === "s12p2" });
}
/** Le canapé de la réunion ; il flotte pendant le dégivrage. */
const canapeR = (c: C): Vivant => { const { T, e, p } = c, r = regards(c), F_ = flots(c), b = p === "s10p3" ? k01(T, e.m2 + 0.3, e.m2 + 0.6) : 0; return canape({ p: [CANAPE2[0], F_.flot * 0.75 + F_.bob(1), CANAPE2[2]], ry: RC2, ech: EC2, roulis: 0.05 * h(T, 1.9) * F_.deluge, pen: 0.03 * h(T, 2.3) * F_.deluge, o: 0, T, sujet: p === "s8p4" || p === "s10p3", moule: p === "s8p4" || p === "s10p3" ? 0.4 : 0, gonfle: 0.2 + 0.4 * b, hum: { cible: r.cible, col: p === "s8p4" ? 0.75 : mel(r.col, -0.9, b), paup: p === "s8p4" ? mel(0.5, 0.18, k01(T, e.fige - 0.1, e.fige + 0.1)) : Math.max(0.32, b * 0.97) } }); };
function reunion(c: C, tous = true): Vivant[] {
  const { T, e, p } = c, r = regards(c), F_ = flots(c), y = F_.flot * 0.75 + F_.bob(1), hum: Humeur = { cible: r.cible, col: r.col, paup: r.paup }, tomb = p === "s9p2" ? 0.5 * k01(T, e.pieds + 0.05, e.pieds + 0.4) : 0, V: Vivant[] = [frigoReunion(c), canapeR(c)];
  if (!tous) return V; const a1 = PERCHE(-1.05), a2 = PERCHE(0.02), a3 = PERCHE(1.0), up = F_.deluge;
  V.push(chaussette({ p: [a1[0], a1[1] + y, a1[2]], ry: 0.3, ech: 0.72, o: 0, T, h: 1 + 0.25 * up - 0.3 * tomb, pli: 0.4 + 0.6 * tomb, tremble: 0.35 + up, pleure: up * 0.7, hum }));
  V.push(reveil({ p: [a2[0], a2[1] + y, a2[2]], ry: 0.2, ech: 0.72, o: 0, T, pen: 0.3 * tomb, sonne: p === "s12p2" ? fen(T, e.pardon + 0.1, e.pardon + 0.15, e.pardon + 0.4, e.pardon + 0.5) : 0.6 * up * (p === "s11p3" ? 1 : 0), hum: { ...hum, paup: Math.max(0.35, r.paup) } }));
  if (p !== "s10p4") V.push(brosse({ M: tr(null, [a3[0], a3[1] + y, a3[2]], [0.4 * tomb, 0.1, 0.04 * h(T, 2)], 0.68, "YXZ"), o: 0, T, hum, herisse: up }));
  // la lampe préside ; elle éclaire la chaise, puis ouvre un parapluie
  const al = p === "s8p2" ? k01(T, e.lampe, e.lampe + 0.06) : 1; V.push(lampe({ p: LAMPE, ry: mel(0.05, 0.1, al), h: 3.05, on: al, T, hoche: p === "s8p2" ? mel(0.1, 0.42, al) : 0.3 + 0.7 * tomb + (p === "s9p1" ? 0.09 * h(T, 6.5) : 0), hum, parapluie: p === "s11p3" ? k01(T, e.craque + 0.3, e.craque + 0.55) : up }));
  V.push(balai([POLES[0], F_.flot * 0.5 + F_.bob(3), POLES[2]], mel(0.2, 0.55, r.tourne), { ...hum, paup: Math.max(0.05, r.paup) }, T, 2.35 - 0.0, 0.06 * h(T, 1.7) + 0.2 * up * h(T, 2.6) - 0.12 * tomb));
  V.push(plantePot([PLANTE[0], F_.flot * 0.6 + F_.bob(5), PLANTE[2]], -0.55, hum, T, 1.4)); V.push(bouilloire([BOUIL[0], 0.62 + F_.flot * 0.4 + F_.bob(7), BOUIL[2]], 0.7, hum, T, p === "s11p3" || p === "s8p2" ? 0.8 : 0, 0.8)); return V;
}

// ------------------------------------------------------------------ Tout le monde
const memo = new WeakMap<Donnees, Map<number, Vivant[]>>();
const ctx = (d: Donnees, T: number): C => ({ d, T, e: E(d), p: H.seg(d, T), n: H.seg(d, T) === "s8p2" ? [0, 2, 7] : teteN(d, T) });
export function vivants(d: Donnees, T: number): Vivant[] {
  let m = memo.get(d); if (!m) memo.set(d, (m = new Map())); const deja = m.get(T); if (deja) return deja; if (m.size > 60) m.clear();
  const c = ctx(d, T), { p } = c, s = Number(/^s(\d+)/.exec(p)![1]); let V: Vivant[] = [];
  if (s <= 2) V = [frigoCuisine(c)]; else if (s === 4) { V = [canape1(c), lampe({ p: [2.35, 0, -1.55], ry: -0.55, h: 3.0, on: 0.5, T, hoche: 0.25 + 0.1 * h(T, 3) * (p === "s4p1" ? 1 : 0), hum: { cible: c.n, paup: 0.2 } }), plantePot([-2.45, 0, -1.7], 0.5, { cible: c.n, paup: 0.3 }, T, 1.6)]; }
  else if (s === 5) V = [chaussetteB(c)]; else if (s === 6) V = [brosseV(c)]; else if (s === 7) V = [reveilV(c)];
  else if (s >= 8 && p !== "s8p1") { V = reunion(c); if (p === "s10p4") V.push(brosseV(c)); const y = yaourtV(c); if (y) V.push(y); }
  m.set(T, V); return V;
}
/** La lampe d'interrogatoire, et son balancement. */
export const LAMPE_I = (T: number): V3 => [0.42 + 0.16 * h(T, 2.6), 3.45, 0.62];
/** Objets qui bougent (solides). */
export function mobile(d: Donnees, T: number, ou: string): ListeO {
  const L = liste(), c = ctx(d, T), { e, p } = c, l = ou as Lieu; for (const v of vivants(d, T)) v.dessine(L);
  if (l === "cuisine" && (p === "s1p1" || p === "s1p2") && T > e.lache) { const u = T - e.lache, y = Math.max(0.05, 1.7 - 9 * u * u) + (u > 0.43 ? 0.22 * Math.abs(Math.sin((u - 0.43) * 9)) * Math.exp(-(u - 0.43) * 4) : 0); cuillere(L, tr(null, [0.42 - 0.18 * Math.min(u, 0.9), y, 1.0 + 0.4 * Math.min(u, 0.7)], [u < 0.7 ? u * 14 : 0, 0.7, 0])); }
  // l'ardoise des visites tombe en place au début du plan (ailleurs, elle serait coupée par le bord du cadre)
  if (l === "cuisine" && p === "s1p2") { const u = k01(T, e.c("s1p2") - 0.04, e.c("s1p2") + 0.14), y = ARDOISE[1] + 1.5 * (1 - u) * (1 - u) + 0.05 * sursaut(T, e.c("s1p2") + 0.14, 24, 0.1), r = 0.04 * sursaut(T, e.c("s1p2") + 0.14, 18, 0.14); bx(L, [ARDOISE[0], y, ARDOISE[2] - 0.01], [1.34, 1.0, 0.05], "#C88A4A", "bois", [0, 0, r], null, undefined, false); pq(L, [ARDOISE[0], y, ARDOISE[2] + 0.02], [1.22, 0.89], texArdoise(), { r: [0, 0, r], rug: 0.95 }); }
  if (l === "cuisine" && p === "s1p2") { const k = k01(T, e.baton, e.baton + 0.2), a = CRAIE(0), b = CRAIE(k); if (k > 0.02) tube(L, [a[0], a[1], ARDOISE[2] + 0.03], [b[0], b[1], ARDOISE[2] + 0.03], 0.035, "#FFFFFF", "lum", 0.9); if (T < e.baton + 0.5) cy(L, [b[0] + 0.02, b[1] + 0.06, b[2]], [0.06, 0.2, 0.06], "#FBF7EE", "mat", [0.5, 0, -0.4], null, undefined, false); }
  if (l === "rue") rue(L, c);
  if (l === "couloir" || l === "palier") { for (const v of couloir(L, c, l === "palier")) v.dessine(L); }
  if (l === "bain" || l === "concert") {
    machine(L, c); if (l === "bain" && p !== "s6p2") { tabouret(L, TABOURET); panier(L); const q = LAMPE_I(T); tube(L, [0.42, 5, 0.62], [q[0], q[1] + 0.3, q[2]], 0.04, "#22201E"); cy(L, [q[0], q[1] + 0.24, q[2]], [0.3, 0.22, 0.3], "#2A2C34", "metal", undefined, null, undefined, false); cy(L, [q[0], q[1] + 0.06, q[2]], [0.62, 0.18, 0.62], "#2A2C34", "metal", undefined, null, undefined, false); cy(L, [q[0], q[1] - 0.06, q[2]], [0.84, 0.1, 0.84], "#2A2C34", "metal", undefined, null, undefined, false); sp(L, [q[0], q[1] - 0.1, q[2]], [0.34, 0.3, 0.34], "#FFF2C8", "lum", undefined, null, 1.7); }
    else if (l === "bain") { panier(L); }
    else { // le public : la serviette, les brosses à dents, le canard, qui tapent la mesure
      for (let i = 0; i < 5; i++) { const x = [-1.42, -1.05, 1.3, 1.62, 0.92][i], y = 0.1 * Math.abs(h(T, 11, i * 0.6)), M = tr(null, [x, y, 1.15 + 0.25 * (i % 2)], [0, PI + 0.1 * (2 - i), 0.12 * h(T, 11, i)], i === 2 ? 0.62 : 0.6), k = ["#F6BE22", "#5AB0A8", "#E8564A", "#7E48C4", "#F0568C"][i]; if (i === 2) { sp(L, [0, 0.28, 0], [0.62, 0.5, 0.7], "#F6BE22", "lisse", undefined, M); sp(L, [0, 0.66, 0.16], [0.42, 0.4, 0.4], "#F6BE22", "lisse", undefined, M); bx(L, [0, 0.62, 0.4], [0.2, 0.07, 0.16], "#E8743A", "lisse", undefined, M, undefined, false); } else { cy(L, [0, 0.35, 0], [0.13, 0.7, 0.1], k, "lisse", undefined, M, undefined, false); bx(L, [0, 0.86, 0], [0.17, 0.36, 0.11], k, "lisse", undefined, M, undefined, false); for (let j = 0; j < 3; j++) bx(L, [0, 0.76 + j * 0.1, 0.12], [0.15, 0.07, 0.15], "#FBF7EE", "mat", undefined, M, undefined, false); } } }
  }
  if (l === "chambre") { // la couette sur ses jambes
    const M = repere(LIT); for (let i = 0; i < 5; i++) sp(L, [-0.05 + 0.18 * h(i, 2.1), H_LIT + 0.17, -0.3 + i * 0.36], [1.5 - 0.1 * i, 0.5 - 0.05 * i, 0.75], i % 2 ? "#F6BE22" : "#F8CC48", "laine", undefined, M); for (const x of L.s.slice(-5)) (x as { nom?: string | false }).nom = "~couette"; }
  if (l === "reunion" || l === "seuil" || l === "deluge") {
    const F_ = flots(c), M = tr(null, [-1.15 - 0.5 * F_.deluge, F_.flot * 0.6 + F_.bob(9), 0.5 - 0.4 * F_.deluge], [0.06 * h(T, 2) * F_.deluge, RN9 + 0.7 * F_.deluge, 0.08 * h(T, 1.7) * F_.deluge]); const sur = p === "s8p2" || p === "s8p3" || p === "s8p4" || p === "s9p1" || p === "s9p2" || p === "s10p1"; chaise(L, l === "deluge" ? M : repere(p === "s8p4" ? [1.0, 0, 1.1] : p === "s8p2" ? [0.4, 0, 1.3] : sur ? CHAISE : p === "s10p3" ? [1.0, 0, 0.9] : [-1.15, 0, 0.5], sur ? RN9 : 0.9), 0.5, "#E8B45A", "bois", "#7E48C4");
    { const B_ = tr(null, [BOUIL[0], F_.flot * 0.4 + F_.bob(7), BOUIL[2]]); cy(L, [0, 0.58, 0], [0.74, 0.08, 0.74], "#8A5A34", "bois", undefined, B_, undefined, "gueridon"); cy(L, [0, 0.3, 0], [0.12, 0.56, 0.12], "#7A4A2A", "bois", undefined, B_, undefined, false); cy(L, [0, 0.03, 0], [0.5, 0.06, 0.5], "#7A4A2A", "bois", undefined, B_, undefined, false); }
    if (l === "seuil") porte(L, [0.76, 0, PORTE_Z + 0.02], PI, -2.0 * k01(T, e.c("s8p3") - 0.6, e.c("s8p3") - 0.1), { l: 1.52, h: 3.26, c: "#E9A93A" });
  }
  return L;
}
void NOUR8; void cause; void lieuDe; void alea; void nuance; void HS; void texNote;

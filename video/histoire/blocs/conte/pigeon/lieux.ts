/** « Pigeon » — les sept lieux (décor fixe, plein jour, couleurs vives) : rue commerçante, boulangerie, bureau, terrasse, ruelle du marché, grande place, avenue des géants. */
import { PI, alea, pt, tr, type M4, type V3 } from "../fleurs/poses";
import { ASSISE, affiche, arbre, banc, carton, chaise, etagere, fenetre, lampadaire, maison, mur, nuance, pancarte, pileLivres, plante, prise, radiateur, repere, sol, suspension, table, tapis, tasse, touffes } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { ECLAIRAGES, type Eclairage } from "../atelier/Scene";
import { PIGEONS, REPOS, cage, mallette, oiseau, plumesAuSol } from "../atelier/oiseaux";
import { BANC6, CAISSE, CHAISEJC, ENZO4, ENZO5, INES5, PATRON, RY5, type Lieu } from "./histoire";
import { texDiplome, texEnseigne, texEtiquette, texPanneau } from "./toile";

// ------------------------------------------------------------------ Façades
type SpecB = { l: number; h: number; c: string; store: [string, string]; nom: string; k?: "platre" | "brique"; volets?: string; g?: number; fond?: string; prof?: number };
/** Boutique : vitrine garnie et éclairée, store rayé, enseigne, étages à volets et jardinières. Façade vers +z local. */
function boutique(L: ListeO, M: M4, s: SpecB): void {
  const g = s.g ?? 0, B = (p: V3, d: V3, c: string, k: Parameters<typeof bx>[4] = "mat", r?: V3, nom: string | false = false, lum?: number) => bx(L, p, d, c, k, r, M, lum, nom);
  const pr = s.prof ?? 3;
  B([0, s.h / 2, -pr / 2], [s.l, s.h, pr], s.c, s.k ?? "platre", undefined, "maison");
  B([0, 0.3, 0.02], [s.l, 0.6, 0.12], nuance(s.c, 0.62), "pierre");
  B([0, 1.75, 0.04], [s.l - 0.5, 3.1, 0.14], s.store[0], "bois");
  const lv = s.l - 2.3, xv = -0.72;
  B([xv, 1.85, 0.1], [lv, 2.0, 0.06], "#FFEBC4", "lum", undefined, false, 0.62);
  const C = ["#E8504A", "#F2B83C", "#4AA8D8", "#6AC07A", "#C878C8", "#F08A4A", "#FFFFFF"];
  for (let e = 0; e < 2; e++) {
    B([xv, 0.98 + e * 0.86, 0.17], [lv, 0.07, 0.16], nuance(s.store[0], 0.7), "bois");
    for (let i = 0; i < 7; i++) { const h = 0.24 + 0.34 * alea(g + i * 3 + e * 11), x = xv - lv / 2 + (lv * (i + 0.5)) / 7; if (alea(g + i * 7 + e) < 0.5) B([x, 1.02 + e * 0.86 + h / 2, 0.17], [0.28, h, 0.13], C[Math.floor(alea(g + i * 5 + e * 3) * 7)], "mat"); else sp(L, [x, 1.02 + e * 0.86 + h / 2, 0.17], [0.3, h, 0.14], C[Math.floor(alea(g + i * 5 + e * 3) * 7)], "mat", undefined, M); }
  }
  for (const x of [xv - lv / 2, xv, xv + lv / 2]) B([x, 1.85, 0.2], [0.09, 2.05, 0.1], nuance(s.store[0], 1.18), "bois");
  B([s.l / 2 - 0.98, 1.55, 0.1], [1.14, 2.9, 0.1], nuance(s.store[0], 0.78), "bois");
  B([s.l / 2 - 0.98, 1.95, 0.16], [0.78, 1.7, 0.04], "#BFE4F4", "lisse");
  sp(L, [s.l / 2 - 1.42, 1.4, 0.2], [0.12, 0.12, 0.12], "#E8C050", "metal", undefined, M);
  // store rayé
  const n = Math.round((s.l - 0.4) / 0.46), w = (s.l - 0.4) / n;
  for (let i = 0; i < n; i++) { const x = -(s.l - 0.4) / 2 + w * (i + 0.5), c = s.store[1 - (i % 2)]; B([x, 3.42, 0.62], [w, 0.06, 1.24], c, "tissu", [0.42, 0, 0]); B([x, 3.05, 1.18], [w, 0.26, 0.05], c, "tissu"); }
  // enseigne
  B([0, 4.16, 0.1], [s.l - 0.6, 0.86, 0.16], nuance(s.fond ?? s.store[0], 0.7), "bois");
  pq(L, [0, 4.16, 0.19], [s.l - 0.8, (s.l - 0.8) * 0.15], texEnseigne(s.nom, s.fond ?? s.store[0], "#FFFFFF", 0.15), { M, rug: 0.5 });
  // étages
  const et = Math.max(1, Math.floor((s.h - 4.6) / 2.6)), nf = Math.max(2, Math.round(s.l / 2.2));
  for (let e = 0; e < et; e++) for (let i = 0; i < nf; i++) {
    const x = -s.l / 2 + (s.l * (i + 0.5)) / nf, y = 6.0 + e * 2.6;
    B([x, y, 0.02], [0.96, 1.4, 0.08], alea(g + i + e * 3) > 0.7 ? "#FFE8B0" : "#5A86A8", "lisse");
    for (const [dx, dy, a, b] of [[0, 0, 0.07, 1.4], [0, 0.12, 0.96, 0.07], [-0.5, 0, 0.09, 1.5], [0.5, 0, 0.09, 1.5], [0, 0.74, 1.1, 0.1]]) B([x + dx, y + dy, 0.07], [a, b, 0.09], "#FFFFFF", "bois");
    const v = s.volets ?? "#3A8A9A";
    for (const q of [-1, 1]) B([x + q * 0.78, y, 0.08], [0.44, 1.46, 0.07], v, "bois", [0, q * -0.12, 0]);
    B([x, y - 0.78, 0.2], [1.1, 0.22, 0.32], "#B8643C", "bois");
    for (let k = 0; k < 5; k++) sp(L, [x - 0.42 + k * 0.21, y - 0.6 + 0.05 * (k % 2), 0.22], [0.24, 0.24, 0.24], ["#E83A5A", "#FFD84A", "#5EB04A", "#FF8AB0", "#5EB04A"][(k + i) % 5], "mat", undefined, M);
  }
  B([0, s.h - 0.1, 0.1], [s.l + 0.16, 0.26, 0.34], "#FFF6E4", "platre");
  B([0, 4.86, 0.06], [s.l + 0.06, 0.14, 0.2], "#FFF6E4", "platre");
}
/** Immeuble simple à grille de fenêtres (avenue, fonds). */
function immeuble(L: ListeO, M: M4, l: number, h: number, c: string, g: number, prof = 7): void {
  bx(L, [0, h / 2, -prof / 2], [l, h, prof], c, alea(g) > 0.6 ? "brique" : "platre", undefined, M, undefined, "maison");
  bx(L, [0, 1.6, 0.05], [l - 0.6, 3.0, 0.14], nuance(c, 0.55), "bois", undefined, M, undefined, false);
  bx(L, [0, 1.7, 0.13], [l - 1.4, 2.1, 0.05], "#CFEAF6", "lisse", undefined, M, undefined, false);
  bx(L, [0, 3.35, 0.6], [l - 0.4, 0.1, 1.3], ["#E8504A", "#F2B83C", "#3AA0B8", "#6AB05A"][Math.floor(alea(g + 2) * 4)], "tissu", [0.3, 0, 0], M, undefined, false);
  const nx = Math.max(2, Math.round(l / 2.1)), ny = Math.max(1, Math.floor((h - 4.2) / 2.5));
  for (let e = 0; e < ny; e++) for (let i = 0; i < nx; i++) {
    const x = -l / 2 + (l * (i + 0.5)) / nx, y = 5.3 + e * 2.5;
    bx(L, [x, y, 0.03], [1.05, 1.4, 0.08], alea(g + i * 3 + e) > 0.75 ? "#FFE8B0" : "#4E7C9E", "lisse", undefined, M, undefined, false);
    bx(L, [x, y - 0.78, 0.18], [1.3, 0.12, 0.34], "#FFF6E4", "pierre", undefined, M, undefined, false);
    bx(L, [x, y, 0.09], [0.07, 1.4, 0.05], "#FFFFFF", "bois", undefined, M, undefined, false);
  }
  bx(L, [0, h, 0.02], [l + 0.3, 0.4, 0.5], "#FFF6E4", "platre", undefined, M, undefined, false);
}
const FANION = ["#E8504A", "#FFD84A", "#3AA0E0", "#5EC07A", "#FF8AB0", "#FF9A3C"];
function fanions(L: ListeO, a: V3, b: V3, n = 12): void {
  const P = cable(L, a, b, 0.7, 0.035, "#3A3A44", n);
  for (let i = 0; i < n; i++) bx(L, [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2 - 0.24, (P[i][2] + P[i + 1][2]) / 2], [0.34, 0.34, 0.03], FANION[i % 6], "tissu", [0, Math.atan2(-(b[2] - a[2]), b[0] - a[0]), PI / 4], null, undefined, false);
}
function bac(L: ListeO, p: V3, l = 1.4, ry = 0, g = 0): void {
  const M = repere(p, ry);
  bx(L, [0, 0.28, 0], [l, 0.56, 0.6], "#A8623C", "bois", undefined, M, undefined, "bac");
  for (let i = 0; i < 9; i++) sp(L, [-l / 2 + 0.12 + ((l - 0.24) * i) / 8, 0.62 + 0.12 * alea(g + i), 0.12 * (i % 3 - 1)], [0.3, 0.32, 0.3], ["#5EB04A", "#E83A5A", "#FFD84A", "#4E9A3E", "#FF8AB0", "#FFFFFF"][(i + g) % 6], "mat", undefined, M);
}
function poubelle(L: ListeO, p: V3): void { cy(L, [p[0], p[1] + 0.5, p[2]], [0.62, 1.0, 0.62], "#2E7A5A", "tole", undefined, null, undefined, "poubelle"); cy(L, [p[0], p[1] + 1.03, p[2]], [0.7, 0.1, 0.7], "#1E5A40", "tole", undefined, null, undefined, false); }
const NOMS = ["FLEURS", "FROMAGES", "CHAPEAUX POUR PIGEONS", "LIVRES", "COIFFEUR", "CAFÉ", "JOUETS", "GRAINES", "PÂTISSERIE", "PRESSING", "PERCHOIRS & CIE", "ÉPICERIE", "VÉLOS", "OPTIQUE"];
const MURS = ["#FFC46A", "#FF9E8A", "#8ED8E0", "#FFE08A", "#C8B0F0", "#A8E0A0", "#FFB0C8"];
const STORES: Array<[string, string]> = [["#D8383E", "#FFFFFF"], ["#2E8AC8", "#FFFFFF"], ["#7A4AB8", "#FFE08A"], ["#2E9A5A", "#FFFFFF"], ["#E8782E", "#FFF4D8"], ["#C8387A", "#FFFFFF"], ["#1E7A8A", "#FFE08A"]];
const rangee = (L: ListeO, n: number, f: (i: number) => [V3, number], g: number, l = 5.4): void => {
  for (let i = 0; i < n; i++) { const [p, ry] = f(i), k = (i + g) % 7; boutique(L, repere(p, ry), { l, h: 7.4 + 2.6 * Math.floor(2 * alea(g + i * 3)) + 0.5 * alea(i + g), c: MURS[k], store: STORES[(k * 3 + g) % 7], nom: NOMS[(i + g) % 14], k: alea(g * 3 + i) > 0.7 ? "brique" : "platre", volets: ["#2E7A9A", "#C84A3E", "#4A8A4E", "#7A5AA8"][(i + g) % 4], g: g * 13 + i * 5 }); }
};

// ------------------------------------------------------------------ Lieux
function rue(): ListeO {
  const L = liste();
  sol(L, 0, -6, 8.8, 48, "#D2C2A8", "pave");
  for (const s of [-1, 1]) sol(L, s * 6.2, -6, 3.6, 48, "#F0E2CA", "carrelage");
  rangee(L, 7, (i) => [[-6.7, 0, 13.4 - i * 5.6], PI / 2], 0);
  rangee(L, 7, (i) => [[6.7, 0, 13.4 - i * 5.6], -PI / 2], 7);
  maison(L, repere([0, 0, -28]), { l: 14, h: 10, p: 6, c: "#FFD9A0", toit: "#C84A3A", volets: "#3A8A9A" });
  for (const z of [-3.5, -10.5, -17.5, 5]) fanions(L, [-6.6, 6.6, z], [6.6, 6.9, z - 0.6]);
  for (const z of [-6.4, -17]) for (const s of [-1, 1]) lampadaire(L, [s * 5.9, 0, z], -s * PI / 2, 0, 5.2);
  for (const [x, z, g] of [[-5.75, -1.2, 1], [5.75, -3.4, 2], [-5.75, -11, 3], [5.75, -12.5, 4], [5.75, 6.8, 5]]) bac(L, [x, 0, z], 1.6, PI / 2, g);
  poubelle(L, [-5.8, 0, 0.7]);
  banc(L, repere(BANC6, PI / 2), 2.9, "#B8763E");
  pancarte(L, [5.7, 0, 0.9], -PI / 2 - 0.5, [1.5, 1.0], texPanneau({ lignes: ["PRIORITÉ", "AUX PIGEONS"], fond: "#FFFFFF", bord: "#D0202E", encre: "#1A1A20", ratio: 0.67, neuf: true }), 2.7);
  // un pigeon « bénévole » dort sur chaque lampadaire
  for (const [x, z] of [[-4.95, -6.4], [4.95, -17]]) oiseau(L, tr(null, [x, 5.24, z], [0, x > 0 ? -1.2 : 1.2, 0], 0.84), PIGEONS[3], { ...REPOS, paupiere: 1, gonfle: 0.8 });
  return L;
}
const croute = ["#D89A4A", "#C8843A", "#E0A858", "#B8742E"];
function boulangerie(): ListeO {
  const L = liste();
  sol(L, 0.8, 0, 14, 11, "#F4E2C0", "carrelage");
  mur(L, [-6, -5.2], [7.6, -5.2], 7, { c: "#FFD9A0", soubassement: { h: 1.2, c: "#C86A4A", k: "carrelage" } });
  mur(L, [-6, 5], [-6, -5.2], 7, { c: "#FFCF92", soubassement: { h: 1.2, c: "#C86A4A", k: "carrelage" }, ouv: [{ d: 3.6, l: 2.4, h: 2.2, y: 1.6 }] });
  fenetre(L, [-6, 2.7, 0.2], PI / 2, 2.4, 2.2, { dehors: "#CDEBFF", lum: 1.2, rideau: "#E8504A" });
  mur(L, [7.6, -5.2], [7.6, 5], 7, { c: "#FFCF92", soubassement: { h: 1.2, c: "#C86A4A", k: "carrelage" } });
  mur(L, [7.6, 5], [-6, 5], 7, { c: "#FFD9A0", soubassement: { h: 1.0, c: "#C86A4A", k: "carrelage" }, ouv: [{ d: 3.0, l: 3.4, h: 2.6, y: 1.0 }, { d: 7.2, l: 1.7, h: 3.4 }] });
  // rue vue par la vitrine
  sol(L, 0, 11, 30, 11.6, "#D2C2A8", "pave", -0.02);
  rangee(L, 4, (i) => [[-8.4 + i * 5.6, 0, 15], PI], 3);
  // étagères à pain, derrière la boulangère
  for (const [y, n] of [[1.3, 10], [2.25, 12], [3.2, 9]] as Array<[number, number]>) {
    bx(L, [0.4, y, -4.75], [6.6, 0.1, 0.72], "#A8683A", "bois", undefined, null, undefined, "etagere");
    for (let i = 0; i < n; i++) {
      const x = -2.6 + (6.0 * (i + 0.5)) / n, q = alea(i * 3 + y * 7), c = croute[Math.floor(q * 4)];
      if (y < 2) { bx(L, [x, y + 0.2, -4.7], [0.5, 0.3, 0.46], "#C8945A", "laine", undefined, null, undefined, false); for (let k = 0; k < 3; k++) sp(L, [x - 0.14 + 0.14 * k, y + 0.38, -4.68 + 0.06 * (k % 2)], [0.24, 0.17, 0.3], c, "mat"); }
      else if (y < 3) { bx(L, [x, y + 0.42, -4.8], [0.15, 0.8, 0.15], c, "mat", [-0.12, 0, 0.16 * (q - 0.5)], null, undefined, false); for (let k = 0; k < 3; k++) bx(L, [x, y + 0.2 + k * 0.2, -4.715], [0.12, 0.035, 0.03], "#F4D8A0", "mat", [0, 0, 0.5], null, undefined, false); }
      else { sp(L, [x, y + 0.2, -4.7], [0.46, 0.32, 0.42], c, "mat"); bx(L, [x, y + 0.34, -4.62], [0.24, 0.04, 0.04], "#F8E4B8", "mat", [0, 0.6, 0], null, undefined, false); }
    }
  }
  pq(L, [0.4, 4.55, -5.02], [3.6, 0.72], texEnseigne("PAIN CHAUD", "#C8382E", "#FFF4D8", 0.2), { rug: 0.6 });
  affiche(L, [4.9, 2.9, -5.03], 0, [1.5, 1.9], texPanneau({ titre: "AUJOURD'HUI", lignes: ["TARTE AUX", "GRAINES", "BISCOTTES"], fond: "#2E3A34", encre: "#FFF4D8", bord: "#F2C23C", ratio: 1.27 }), 0.02);
  // comptoir et vitrine
  bx(L, [0.3, 0.62, 0], [5.6, 1.24, 0.86], "#B8622E", "bois", undefined, null, undefined, "comptoir");
  for (let i = 0; i < 6; i++) for (const s of [-1, 1]) bx(L, [-2.05 + i * 0.94, 0.62, s * 0.445], [0.74, 0.86, 0.03], "#D07A3E", "bois", undefined, null, undefined, false);
  bx(L, [0.3, 1.28, 0], [5.8, 0.1, 1.02], "#FFF0D8", "pierre", undefined, null, undefined, "comptoir");
  bx(L, [-1.75, 1.72, 0.06], [1.5, 0.78, 0.74], "#CFF0FA", "verre", undefined, null, undefined, false);
  for (let e = 0; e < 2; e++) for (let i = 0; i < 4; i++) sp(L, [-2.25 + i * 0.33, 1.42 + e * 0.36, 0.06], [0.28, 0.18, 0.34], ["#D89A4A", "#E8506A", "#F2C23C", "#8A4A2A"][(i + e) % 4], "mat");
  bx(L, [-1.75, 1.68, 0.06], [1.44, 0.03, 0.68], "#FFFFFF", "verre", undefined, null, undefined, false);
  bx(L, [2.3, 1.6, -0.05], [0.8, 0.5, 0.6], "#3A4250", "metal", undefined, null, undefined, "caisse"); bx(L, [2.3, 1.92, 0.12], [0.6, 0.26, 0.1], "#9AE8B0", "lum", [0.3, 0, 0], null, 0.9, false);
  cy(L, [1.35, 1.5, 0.1], [0.34, 0.34, 0.34], "#C8945A", "laine", undefined, null, undefined, false);
  for (let i = 0; i < 5; i++) bx(L, [1.35 + 0.07 * (i - 2), 1.86, 0.1 + 0.05 * (i % 2)], [0.09, 0.6, 0.09], croute[i % 4], "mat", [0, 0, -0.09 * (i - 2)], null, undefined, false);
  // sacs de farine, chaise, perchoir
  for (const [x, z, h] of [[-5.0, -3.9, 1.3], [-4.1, -4.4, 1.1], [6.4, -4.2, 1.35]]) { bx(L, [x, h / 2, z], [0.86, h, 0.66], "#F0E6D0", "tissu", [0, x, 0], null, undefined, "farine"); bx(L, [x, h + 0.08, z], [0.4, 0.22, 0.3], "#F0E6D0", "tissu", [0, x, 0], null, undefined, false); }
  plante(L, [-5.1, 0, 4.0], 2.0, 0, "#C8503A");
  suspension(L, [-1.4, 4.2, 0.1], 7, "#E8504A", 1); suspension(L, [1.6, 4.2, 0.1], 7, "#E8504A", 1);
  return L;
}
function bureau(): ListeO {
  const L = liste();
  sol(L, 0, 0.2, 12.4, 10, "#C88A52", "parquet");
  mur(L, [-6, -4.4], [6, -4.4], 7, { c: "#8AC8D8", ouv: [{ d: 1.1, l: 3.0, h: 2.6, y: 1.5 }] });
  fenetre(L, [-3.4, 2.8, -4.4], 0, 3.0, 2.6, { rideau: "#FFD06A" });
  mur(L, [-6, 5], [-6, -4.4], 7, { c: "#7ABACC" });
  mur(L, [6, -4.4], [6, 5], 7, { c: "#7ABACC" });
  mur(L, [6, 5], [-6, 5], 7, { c: "#8AC8D8", ouv: [{ d: 3.0, l: 1.6, h: 3.4 }] });
  bx(L, [2.2, 1.7, 5.05], [1.5, 3.36, 0.12], "#E8784A", "bois", undefined, null, undefined, "porte"); sp(L, [1.6, 1.6, 4.9], [0.16, 0.16, 0.16], "#E8C050", "metal");
  // la ville par la fenêtre
  for (let i = 0; i < 4; i++) immeuble(L, repere([-11 + i * 5.2, -8, -15 - 2 * (i % 2)]), 4.8, 13 + 3 * alea(i * 3), MURS[(i * 2) % 7], i + 3);
  tapis(L, [0, 0, 0.3], [5.4, 5.4], "#3A6AA8", "#F2DCA8");
  // mur des diplômes… du pigeon
  const dip = (x: number, y: number, z: number, ry: number, l: number, a: string, b: string) => { const M = tr(null, [x, y, z], [0, ry, 0]); bx(L, [0, 0, 0], [l + 0.16, l * 0.72 + 0.16, 0.08], "#8A5A2E", "bois", undefined, M, undefined, false); pq(L, [0, 0, 0.05], [l, l * 0.72], texDiplome(a, b), { M, rug: 0.5 }); };
  dip(1.35, 3.6, -4.2, 0, 1.5, "DIPLÔME", "PIGEON DIRECTEUR"); dip(3.2, 3.75, -4.2, 0, 1.2, "MAÎTRISE", "ROUCOULEMENT"); dip(3.15, 2.55, -4.2, 0, 1.2, "1er PRIX", "VOL EN RÉUNION");
  dip(-1.6, 3.5, 4.8, PI, 1.3, "DIPLÔME", "PIGEON COMPTABLE"); dip(-3.4, 3.3, 4.8, PI, 1.3, "DIPLÔME", "PIGEON VENDEUR");
  table(L, repere([0, 0, 0]), [3.0, 1.16, 1.5], "#A85E32", "bois", "bureau");
  bx(L, [0, 0.62, 0.62], [2.7, 0.9, 0.08], "#8A4A26", "bois", undefined, null, undefined, "bureau");
  chaise(L, repere(PATRON), ASSISE(1.04), "#3A3A48", "cuir", "#C8383E"); chaise(L, repere(ENZO4, PI), ASSISE(), "#C88A4A", "bois", "#F2B83C");
  // sur le bureau
  bx(L, [-1.05, 1.5, -0.25], [0.86, 0.56, 0.06], "#2A2E38", "lisse", [-0.18, 0.5, 0], null, undefined, false); bx(L, [-1.05, 1.19, -0.2], [0.4, 0.04, 0.3], "#2A2E38", "lisse", undefined, null, undefined, false);
  tasse(L, [1.12, 1.16, 0.3], "#E8504A"); pileLivres(L, [1.15, 1.16, -0.35], 4, 2);
  bx(L, [-0.55, 1.24, 0.5], [0.72, 0.16, 0.1], "#D8B04A", "metal", [0.3, 0, 0], null, undefined, false);
  mallette(L, repere([1.0, 1.16, 0.62], 0.4, 1.4), [0, 0, 0], "#8A4A22");
  etagere(L, repere([5.35, 0, -2.6], -PI / 2), [2.6, 3.6, 0.6], 5, "#A8683A");
  plante(L, [-5.0, 0, -3.4], 2.4, 0, "#FFFFFF", 2); plante(L, [5.0, 0, 3.9], 2.1, 0, "#FFFFFF", 5);
  radiateur(L, repere([-3.4, 0, -4.05]), 2.2, 0.8); prise(L, [4.0, 0.4, -4.24], 0);
  // perchoir-portemanteau
  cy(L, [-5.0, 1.4, 3.6], [0.1, 2.8, 0.1], "#6A4028", "bois", undefined, null, undefined, "portemanteau"); bx(L, [-5.0, 2.7, 3.6], [1.2, 0.09, 0.09], "#6A4028", "bois", [0, 0.6, 0], null, undefined, false);
  return L;
}
function terrasse(): ListeO {
  const L = liste();
  sol(L, 0, 0, 26, 26, "#EBD9BC", "carrelage");
  rangee(L, 3, (i) => [[-5.6 + i * 5.6, 0, -5.4], 0], 1); // le restaurant est au centre
  boutique(L, repere([0, 0, -5.2]), { l: 5.7, h: 10.5, c: "#FFB48A", store: ["#C8283E", "#FFFFFF"], nom: "AU BEC FIN", volets: "#2E7A5A", g: 77, prof: 1 });
  rangee(L, 4, (i) => [[-11.5, 0, 8 - i * 5.6], PI / 2], 4); rangee(L, 4, (i) => [[11.5, 0, 8 - i * 5.6], -PI / 2], 9); rangee(L, 4, (i) => [[-8.4 + i * 5.6, 0, 12.5], PI], 2);
  const rond = (x: number, z: number, nappe: string) => {
    cy(L, [x, 1.1, z], [1.72, 0.1, 1.72], "#FFFFFF", "tissu", undefined, null, undefined, "table"); cy(L, [x, 1.12, z], [1.76, 0.07, 1.76], nappe, "tissu", undefined, null, undefined, false);
    cy(L, [x, 0.55, z], [0.14, 1.06, 0.14], "#2E3440", "metal", undefined, null, undefined, "pied de table"); cy(L, [x, 0.04, z], [0.8, 0.08, 0.8], "#2E3440", "metal", undefined, null, undefined, false);
  };
  rond(0, 0, "#E8384A"); rond(-4.4, -2.9, "#2E8AC8"); rond(4.5, -2.7, "#F2B83C");
  chaise(L, repere(ENZO5, RY5), ASSISE(), "#F4EFE4", "tole", "#E8384A"); chaise(L, repere(INES5, -RY5), ASSISE(0.95), "#F4EFE4", "tole", "#E8384A");
  for (const [x, z, c] of [[-4.4, -2.9, "#2E8AC8"], [4.5, -2.7, "#F2B83C"]] as Array<[number, number, string]>) for (const s of [-1, 1]) chaise(L, repere([x + s * 1.42, 0, z], -s * PI / 2), ASSISE(), "#F4EFE4", "tole", c);
  // SA chaise haute
  const c = "#C8283E", [x, y, z] = CHAISEJC;
  for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) tube(L, [x + a * 0.34, 0.02, z + b * 0.32], [x + a * 0.2, y - 0.06, z + b * 0.2], 0.07, "#E8A84A", "bois");
  bx(L, [x, y - 0.04, z], [0.58, 0.08, 0.56], c, "bois", undefined, null, undefined, false); bx(L, [x, y + 0.42, z - 0.36], [0.56, 0.5, 0.07], c, "bois", [-0.1, 0, 0], null, undefined, false);
  for (const s of [-1, 1]) bx(L, [x + s * 0.27, y + 0.18, z - 0.36], [0.06, 0.5, 0.06], "#E8A84A", "bois", undefined, null, undefined, false);
  for (const h of [0.4, 0.75]) bx(L, [x, h, z + 0.27], [0.58, 0.06, 0.06], "#E8A84A", "bois", undefined, null, undefined, false);
  // parasols, guirlande, jardinières
  for (const [px, pz, k] of [[-4.4, -2.9, "#2E8AC8"], [4.5, -2.7, "#F2B83C"]] as Array<[number, number, string]>) { cy(L, [px, 2.6, pz], [0.08, 3.0, 0.08], "#FFFFFF", "metal", undefined, null, undefined, false); for (let i = 0; i < 8; i++) bx(L, [px + Math.sin(i * PI / 4) * 0.86, 4.0, pz + Math.cos(i * PI / 4) * 0.86], [1.32, 0.06, 1.9], i % 2 ? "#FFFFFF" : k, "tissu", [0.36, i * PI / 4, 0], null, undefined, false); }
  for (const [a, b] of [[[-6, 5.4, -4.6], [0, 5.0, 3.2]], [[0, 5.0, 3.2], [6, 5.4, -4.6]]] as Array<[V3, V3]>) cable(L, a, b, 0.5, 0.03, "#3A3A44", 12).forEach((p, i) => sp(L, [p[0], p[1] - 0.12, p[2]], [0.18, 0.2, 0.18], ["#FFE08A", "#FF9A8A", "#9AE0FF"][i % 3], "lum", undefined, null, 1.3));
  for (const [px, pz, r] of [[-7, 2.4, PI / 2], [7, 2.4, PI / 2], [-6.6, -0.6, PI / 2], [6.8, -0.4, PI / 2]]) bac(L, [px, 0, pz], 2.2, r, px + 9);
  arbre(L, [-8.4, 0, 5.4], 6.4, 0, { c: "#5EB04A" }); arbre(L, [8.6, 0, 5.2], 6.8, 0, { c: "#6ABB4E", g: 3 });
  return L;
}
function ruelle(): ListeO {
  const L = liste();
  sol(L, 0, -4, 5.2, 26, "#A89C94", "pave"); sol(L, 0, -24, 26, 14.2, "#D2C2A8", "pave");
  mur(L, [-2.55, 8], [-2.55, -17], 10, { c: "#C8684A", k: "brique", ep: 0.3, plinthe: null, corniche: null });
  mur(L, [2.55, -17], [2.55, 8], 10, { c: "#D88A5A", k: "brique", ep: 0.3, plinthe: null, corniche: null });
  mur(L, [2.6, 7.8], [-2.6, 7.8], 10, { c: "#B8604A", k: "brique", plinthe: null });
  bx(L, [0.2, 1.65, 7.6], [1.5, 3.3, 0.12], "#2E7A8A", "tole", undefined, null, undefined, "porte"); sp(L, [0.75, 1.6, 7.5], [0.14, 0.14, 0.14], "#D8B44A", "metal");
  affiche(L, [-1.5, 2.6, 7.62], PI, [1.2, 1.5], texPanneau({ titre: "PERDU", lignes: ["PIGEON GRIS", "TRÈS DÉÇU"], ratio: 1.2 }), 0.05);
  affiche(L, [2.38, 2.7, -3.6], -PI / 2, [1.3, 1.0], texPanneau({ lignes: ["MARCHÉ", "PAR LÀ"], fond: "#FFE08A", ratio: 0.75 }), -0.04);
  affiche(L, [-2.38, 2.4, 2.6], PI / 2, [1.1, 1.4], texPanneau({ titre: "GRAND BAL", lignes: ["DES", "PIGEONS"], fond: "#FFD0DC", bord: "#A82A5A", ratio: 1.27 }), 0.03);
  // caisses et cageots
  const cag = (x: number, y: number, z: number, c: string, r = 0) => { const M = repere([x, y, z], r); for (const s of [-1, 1]) { bx(L, [0, 0.2, s * 0.3], [0.84, 0.32, 0.05], "#D8AC6A", "bois", undefined, M, undefined, false); bx(L, [s * 0.42, 0.2, 0], [0.05, 0.36, 0.62], "#C89A5A", "bois", undefined, M, undefined, false); } bx(L, [0, 0.05, 0], [0.84, 0.06, 0.62], "#C89A5A", "bois", undefined, M, undefined, "cageot"); for (let i = 0; i < 6; i++) sp(L, [-0.28 + 0.28 * (i % 3), 0.3, i > 2 ? 0.14 : -0.14], [0.26, 0.24, 0.26], c, "mat", undefined, M); };
  cag(-1.95, 0, -6.6, "#E8503A"); cag(-1.95, 0.4, -6.55, "#F2A83C", 0.1); cag(1.95, 0, -8.4, "#6AB04A"); cag(-1.95, 0, 3.4, "#F2C23C", 1.5); cag(-1.95, 0.4, 3.4, "#E8503A", 1.6); cag(-1.95, 0.8, 3.45, "#6AB04A", 1.5);
  carton(L, [1.75, 0, 5.2], [1.1, 1.0, 0.9], 0.2, true); carton(L, [1.8, 0, 6.5], [1.0, 1.5, 0.8], -0.1); carton(L, [-1.7, 0, 6.2], [1.2, 1.2, 1.0], 0.1);
  poubelle(L, [1.95, 0, -5.6]);
  // la caisse où trône la marchandise
  const [cx, cyy, cz] = CAISSE;
  bx(L, [cx, cyy / 2, cz], [0.86, cyy, 0.74], "#B8783E", "bois", [0, 0.2, 0], null, undefined, "caisse"); for (const y of [0.2, 0.92]) bx(L, [cx, y, cz], [0.92, 0.14, 0.8], "#8A5426", "bois", [0, 0.2, 0], null, undefined, false);
  { const M = tr(null, [cx - 0.1, 0.58, cz - 0.4], [0, PI + 0.2, 0.05]); bx(L, [0, 0, 0], [0.62, 0.42, 0.04], "#FFFFFF", "papier", undefined, M, undefined, false); pq(L, [0, 0, 0.024], [0.6, 0.4], texEtiquette("LUXE", "300"), { M }); }
  // cages suspendues, linge, gouttières, climatiseur
  for (const [a, y, z] of [[2.0, 3.3, 3.3], [-1.9, 3.7, 1.0], [1.95, 4.0, -2.6]]) { tube(L, [a, y + 1.0, z], [a, y + 2.4, z], 0.03, "#3A3A44"); cage(L, null, [a, y, z], 1.0); }
  for (const [y, z] of [[6.2, -6], [7.0, -1.5]]) { const P = cable(L, [-2.5, y, z], [2.5, y + 0.2, z - 0.4], 0.35, 0.03, "#E8E4DA", 8); for (let i = 1; i < 7; i++) bx(L, [P[i][0], P[i][1] - 0.4, P[i][2]], [0.5, 0.76, 0.03], ["#FFFFFF", "#FF8AB0", "#5AB0E8", "#FFD84A", "#8AE0A0", "#FFFFFF"][i % 6], "tissu", [0.05, 0, 0.02 * (i - 3)], null, undefined, false); }
  for (const z of [-2.0, 4.4]) tube(L, [-2.32, 0.1, z], [-2.32, 9.6, z], 0.14, "#6A6E76", "metal");
  bx(L, [2.2, 4.4, 1.2], [0.5, 0.7, 1.1], "#E4E0D6", "tole", undefined, null, undefined, false);
  // le marché en plein soleil, au bout
  for (let i = 0; i < 4; i++) { const x = -4.5 + i * 3, c = ["#E8384A", "#F2B83C", "#2E9A5A", "#2E8AC8"][i]; bx(L, [x, 0.6, -23.5], [2.4, 1.2, 1.2], "#C89A5A", "bois", undefined, null, undefined, "etal"); for (let k = 0; k < 6; k++) { bx(L, [x - 1.1 + k * 0.44, 3.1, -23.3], [0.44, 0.07, 2.0], k % 2 ? "#FFFFFF" : c, "tissu", [0.3, 0, 0], null, undefined, false); sp(L, [x - 1.0 + k * 0.4, 1.36, -23.2], [0.4, 0.4, 0.4], ["#E8503A", "#F2A83C", "#6AB04A"][(k + i) % 3], "mat"); } for (const s of [-1, 1]) tube(L, [x + s * 1.15, 0, -22.6], [x + s * 1.15, 2.9, -22.6], 0.07, "#8A8E96", "metal"); }
  rangee(L, 5, (i) => [[-11.2 + i * 5.6, 0, -29], 0], 5);
  return L;
}
/** Statue de la place : un pigeon de pierre… avec un petit bonhomme sur la tête (l'indice de la fin). */
function statue(L: ListeO, p: V3): void {
  const M = repere(p), st = "#B8B4AA";
  cy(L, [0, 0.35, 0], [5.4, 0.7, 5.4], "#D8D0C0", "pierre", undefined, M, undefined, "fontaine"); cy(L, [0, 0.72, 0], [4.7, 0.06, 4.7], "#5AC0E8", "lisse", undefined, M, undefined, false);
  bx(L, [0, 1.6, 0], [1.7, 2.2, 1.7], "#CFC6B4", "pierre", undefined, M, undefined, "socle"); bx(L, [0, 2.75, 0], [2.1, 0.22, 2.1], "#DCD4C4", "pierre", undefined, M, undefined, "socle");
  const gris = { espece: "pigeon" as const, corps: st, aile: "#C4C0B6", barre: "#98948A", cou: "#ACA89E", poitrine: "#C0BCB2", iris: "#A8A49A", bec: "#8A867C", patte: "#A8A49A", acc: [] };
  const q = tr(M, [0, 2.86, 0], undefined, 3.4); oiseau(L, q, gris, { ...REPOS, paupiere: 0.2 });
  const [hx, hy, hz] = pt(q, [0, 1.06, 0.18]), B = (a: V3, s: V3) => bx(L, [hx + a[0], hy + a[1], hz + a[2]], s, st, "pierre", undefined, null, undefined, false);
  for (const s of [-1, 1]) { B([s * 0.12, 0.2, 0], [0.18, 0.4, 0.2]); B([s * 0.32, 0.66, 0.05], [0.16, 0.44, 0.2]); }
  B([0, 0.65, 0], [0.46, 0.52, 0.28]); B([0, 1.1, 0], [0.4, 0.4, 0.4]);
}
function place(sale: boolean): ListeO {
  const L = liste();
  sol(L, 0, -4, 40, 46, "#DCCBAE", "pave");
  for (let i = 0; i < 28; i++) { const a = (i * PI) / 14; bx(L, [Math.sin(a) * 7.4, 0.004, Math.cos(a) * 7.4], [1.7, 0.02, 0.4], i % 2 ? "#C8785A" : "#E8D8B8", "pierre", [0, a, 0], null, undefined, false); }
  rangee(L, 7, (i) => [[-16.8 + i * 5.6, 0, -25], 0], 2); rangee(L, 7, (i) => [[-19, 0, 14 - i * 5.6], PI / 2], 6); rangee(L, 7, (i) => [[19, 0, 14 - i * 5.6], -PI / 2], 10); rangee(L, 7, (i) => [[-16.8 + i * 5.6, 0, 18], PI], 12);
  statue(L, [0, 0, -16]);
  for (const [x, z, g] of [[-12.5, -13, 0], [12.6, -14, 2], [-13.5, 6, 4], [13.8, 7, 6]]) { arbre(L, [x, 0, z], 7.2, 0, { c: g % 4 ? "#6ABB4E" : "#5EB04A", g }); touffes(L, x, z, 2.4, 2.4, 14, 0, "#6AB04A", 0, g); }
  for (const [x, z] of [[-10.8, -14.5], [10.8, -15.5]]) lampadaire(L, [x, 0, z], x < 0 ? PI / 2 : -PI / 2, 0, 6);
  for (const [a, b] of [[[-10.8, 6, -14.5], [-1.4, 7.4, -16]], [[1.4, 7.4, -16], [10.8, 6, -15.5]], [[-18.8, 7.4, -8], [-10.8, 6, -14.5]], [[10.8, 6, -15.5], [18.8, 7.4, -8]]] as Array<[V3, V3]>) fanions(L, a, b, 12);
  pancarte(L, [-11.6, 0, -9.4], 0.3, [1.7, 1.1], texPanneau({ lignes: ["TÊTE NUE", "INTERDITE ?"], fond: "#FFFFFF", bord: "#2E6AB8", encre: "#1A1A20", ratio: 0.65, neuf: true }), 2.8);
  if (sale) {
    plumesAuSol(L, { c: [0, 0, -3], s: [22, 26] }, 320, 0.5, 3); plumesAuSol(L, { c: [0, 0, 1], s: [7, 9] }, 90, 0.5, 71);
    // chapeaux et sacs abandonnés
    for (const [x, z, c, r] of [[-2.2, -1.6, "#C8504A", 0.3], [2.5, -3.4, "#3A5AA8", 1.2], [-3.8, -6.2, "#F2C23C", 2.1], [1.7, 1.6, "#4A3A34", 0.8]]) { const x0 = x as number, z0 = z as number; cy(L, [x0, 0.04, z0], [1.1, 0.06, 1.1], c as string, "tissu", undefined, null, undefined, false); cy(L, [x0, 0.26, z0], [0.72, 0.42, 0.72], c as string, "tissu", [0, r as number, 0], null, undefined, false); }
    for (const [x, z, c] of [[3.2, -0.8, "#E8782E"], [-3.0, 1.1, "#8A4AB8"]] as Array<[number, number, string]>) { bx(L, [x, 0.26, z], [0.66, 0.5, 0.3], c, "cuir", [0, x, 0.1], null, undefined, false); bx(L, [x, 0.6, z], [0.3, 0.22, 0.05], nuance(c, 0.7), "cuir", [0, x, 0.1], null, undefined, false); }
  }
  return L;
}
function avenue(): ListeO {
  const L = liste();
  sol(L, 0, -10, 17, 120, "#8E939C", "beton"); for (const s of [-1, 1]) sol(L, s * 12.5, -10, 8, 120, "#EBDCC2", "carrelage", 0.02);
  for (let i = 0; i < 22; i++) bx(L, [0, 0.006, 44 - i * 5], [0.4, 0.02, 2.4], "#FFFFFF", "sans", undefined, null, undefined, false);
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) { const g = i * 2 + (s > 0 ? 1 : 0), h = 8.5 + 8.5 * alea(g * 7 + 1); immeuble(L, repere([s * 14.2, 0, 40 - i * 7.6], -s * PI / 2), 7.2, h, MURS[(g * 3) % 7], g); }
  for (let i = 0; i < 6; i++) immeuble(L, repere([-17.5 + i * 7, 0, -62]), 6.8, 12 + 7 * alea(i * 11), MURS[(i * 2 + 1) % 7], 40 + i);
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) arbre(L, [s * 10.6, 0, 34 - i * 11], 3.6 + alea(i + s), 0, { c: i % 2 ? "#5EB04A" : "#6ABB4E", g: i });
  // petites voitures rangées : l'échelle
  for (const [x, z, c] of [[-7.2, 3, "#E8384A"], [7.2, -3, "#2E8AC8"], [-7.2, -12, "#F2B83C"], [7.2, -19, "#FFFFFF"], [7.2, 14, "#5EC07A"], [-7.2, 20, "#C878C8"]] as Array<[number, number, string]>) {
    bx(L, [x, 0.72, z], [1.9, 0.7, 3.9], c, "lisse", undefined, null, undefined, "voiture"); bx(L, [x, 1.32, z - 0.1], [1.65, 0.66, 2.1], "#BFE4F4", "lisse", undefined, null, undefined, "voiture"); bx(L, [x, 1.68, z - 0.1], [1.7, 0.1, 2.0], c, "lisse", undefined, null, undefined, false);
    for (const a of [-1, 1]) for (const b of [-1, 1]) cy(L, [x + a * 0.92, 0.36, z + b * 1.2], [0.72, 0.26, 0.72], "#22242A", "mat", [0, 0, PI / 2], null, undefined, false);
  }
  return L;
}
const cache = new Map<string, ListeO>();
export function decor(ou: string): ListeO {
  let L = cache.get(ou);
  if (!L) { const f: Record<string, () => ListeO> = { rue, boulangerie, bureau, terrasse, ruelle, place: () => place(false), placeSale: () => place(true), geant: avenue }; cache.set(ou, (L = f[ou]())); }
  return L;
}

// ------------------------------------------------------------------ Lumières (toujours le plein jour ; chaque lieu a sa couleur)
const J = ECLAIRAGES.jour;
const ciel = { ...J.ciel, zen: "#2E86E8", mil: "#7CC4F8", hor: "#DDF2FF", nuages: 0.45 };
export function lumiere(ou: string): Eclairage {
  switch (ou as Lieu | "placeSale") {
    case "boulangerie": return { ...ECLAIRAGES.interieur, ciel, hemi: ["#FFF0D4", "#D8A070", 0.95], soleil: { dir: [0.5, 0.95, 0.35], c: "#FFE2B0", i: 1.9, ombre: 0.55 }, appoint: ["#FFF2E0", 0.24], lampes: [{ p: [-1.4, 3.6, 0.8], c: "#FFC070", i: 9, dd: 9 }, { p: [1.6, 3.6, 0.8], c: "#FFC070", i: 9, dd: 9 }] };
    case "bureau": return { ...ECLAIRAGES.interieur, ciel, hemi: ["#E4F4FF", "#B89878", 0.95], soleil: { dir: [-0.45, 0.95, 0.5], c: "#FFF2D8", i: 1.9, ombre: 0.55 }, appoint: ["#FFF6EC", 0.24], lampes: [{ p: [-3.2, 3.2, -3.4], c: "#CDE8FF", i: 8, dd: 9 }] };
    case "terrasse": return { ...J, ciel: { ...ciel, mil: "#8CC8F4", hor: "#FFEBD0" }, hemi: ["#FFE8D4", "#D8A888", 0.95], soleil: { dir: [-0.5, 0.8, 0.7], c: "#FFE0A8", i: 2.7, ombre: 0.6 }, appoint: ["#FFEEDC", 0.2] };
    case "ruelle": return { ...J, ciel, hemi: ["#C4DCF8", "#C89878", 1.0], soleil: { dir: [-0.22, 0.95, -0.3], c: "#FFE8C0", i: 2.3, ombre: 0.62 }, appoint: ["#FFF0DC", 0.34], lampes: [{ p: [0.4, 3.4, 3.6], c: "#FFC890", i: 7, dd: 8 }] };
    case "geant": return { ...J, ciel, hemi: ["#D8ECFF", "#D8C4A0", 1.0], soleil: { dir: [0.5, 0.8, 0.6], c: "#FFF0D0", i: 2.7, ombre: 0.62 }, appoint: ["#FFF6EA", 0.16] };
    default: return { ...J, ciel, hemi: ["#D8ECFF", "#DCC49C", 1.0], soleil: { dir: [0.45, 0.85, 0.6], c: "#FFF0D0", i: 2.6, ombre: 0.62 }, appoint: ["#FFF6EA", 0.2] };
  }
}

/**
 * Lieu « rue » : les décors. PUR. `rue()` = tout ce qui ne change jamais (pavés, trottoirs, perron, ville au loin) ; `facades(k)` = les maisons, plus ou moins fanées, une par une ;
 * `cour()` = la cour de l'école. Aucun rouge (briques ocre, tuiles bleutées ou brunes), aucun or.
 */
import { arbre, banc, nuance, repere, touffes } from "../../../atelier/decors";
import { bx, cable, cy, fondre, liste, pq, sp, tube, type Fam, type ListeO } from "../../../atelier/dessin";
import { PI, alea, pt, tr, type M4, type V3 } from "../../../fleurs/poses";
import { fane, teinter } from "./couleur";
import { GRILLE, H_TROT, PENTE, PERRON, X_FAC, X_ROUTE, Y_PLACE, Z_BOUL, Z_HAUT, Z_MAISON, Z_VOISINE, au, yRue } from "./geo";
import { RATIO_BOUL, texBoulangerie, texEnseigne, texHorloge, texMarelle, texPenseBete, texRegle, texRondCraie } from "./toile";

const PIERRE = "#D9CFBC", CREME = "#F2EADA", ZINC = "#6E7686", BOIS = "#8E6A48";
const memo = new Map<string, ListeO>();
const garder = (cle: string, f: (L: ListeO) => void): ListeO => { let L = memo.get(cle); if (!L) { L = liste(); f(L); memo.set(cle, L); } return L; };

// ------------------------------------------------------------------ Les façades
type Genre = "maison" | "boulangerie" | "voisine" | "objets" | "nino" | "horloger" | "laverie";
export type Fac = { id: string; cote: -1 | 1 | 0; z: number; l: number; h: number; p: number; c: string; toit: string; v: string; porte: string; et: number; genre?: Genre; g: number };
const F = (id: string, cote: -1 | 1, z: number, l: number, h: number, c: string, toit: string, v: string, porte: string, et: number, g: number, genre?: Genre): Fac => ({ id, cote, z, l, h, p: 7, c, toit, v, porte, et, g, genre });
/** De bas en haut de la rue. Couleurs ENTIÈRES (k = 1) : celles que la rue avait avant, et qu'elle retrouve à la fin. */
export const FACADES: Fac[] = [
  { id: "nino", cote: 0, z: Z_MAISON, l: 9.4, h: 7.0, p: 7.4, c: "#F3E2C2", toit: "#5F7FA6", v: "#3F8FA8", porte: "#2F6F9A", et: 2, genre: "nino", g: 1 },
  F("g1", -1, 5.2, 8.6, 7.6, "#A9CDE8", "#7A6A62", "#3E78B4", "#3F8F86", 2, 2), F("g2", -1, -3.1, 7.8, 9.4, "#C6DDA8", "#56728E", "#4E9A62", "#3E7A4E", 3, 3, "horloger"),
  F("boul", -1, Z_BOUL, 8.6, 7.8, "#EDC58A", "#7C6450", "#B0763E", "#9A6636", 2, 4, "boulangerie"), F("g4", -1, -20.0, 8.4, 9.8, "#B9B2E4", "#5A6E88", "#6E62BE", "#5A4E9E", 3, 5),
  F("g5", -1, -28.6, 8.6, 7.4, "#BFE4DC", "#7A6A5C", "#2E9A8C", "#227A70", 2, 6), F("g6", -1, -37.0, 8.0, 9.0, "#F1D2A6", "#5C7690", "#C98A3A", "#3E7AA8", 3, 7), F("g7", -1, -45.4, 8.6, 7.8, "#B4D4F0", "#7C6A5A", "#4A86C8", "#3E7E6C", 2, 8), F("g8", -1, -53.0, 6.4, 8.8, "#D4E6B4", "#5E7488", "#62A25A", "#4E7E46", 3, 9),
  F("d1", 1, 5.6, 7.6, 8.8, "#D9CBEA", "#5C7088", "#8068BE", "#5E4E96", 3, 11), F("vois", 1, Z_VOISINE, 10.2, 7.4, "#CFE6EE", "#7E6C5E", "#8C7CC8", "#9A84CE", 2, 12, "voisine"),
  F("objets", 1, -13.0, 8.8, 9.2, "#F0D9B0", "#587090", "#4A8C92", "#3A7278", 3, 13, "objets"), F("d4", 1, -21.6, 8.2, 7.4, "#B8DCC0", "#7A6856", "#4A9668", "#E2AE62", 2, 14), F("d5", 1, -30.0, 8.4, 9.6, "#B2CCEC", "#66707E", "#3E70B0", "#305A94", 3, 15, "laverie"),
  F("d6", 1, -38.4, 8.2, 7.8, "#F2DDB8", "#5A7490", "#B8843E", "#8E6430", 2, 16), F("d7", 1, -46.6, 8.0, 9.2, "#C2BCE8", "#7A6A5E", "#7468C0", "#574C9C", 3, 17), F("d8", 1, -53.4, 5.6, 7.4, "#BEE2E0", "#5C7086", "#349896", "#2A7C7A", 2, 18),
];
export const fac = (id: string): Fac => FACADES.find((f) => f.id === id)!;
/** Repère d'une façade : origine au milieu du bas du mur, +z local vers la rue. */
export const repFac = (f: Fac): M4 => (f.cote ? repere([f.cote * X_FAC, yRue(f.z) + H_TROT, f.z], -f.cote * (PI / 2)) : repere([0, 0, f.z], PI));

/** Fenêtre à petits carreaux, volets ouverts, appui, jardinière. `lum` 0..1 : éclairée de l'intérieur. */
function fenetreRue(L: ListeO, M: M4, x: number, y: number, w: number, h: number, v: string, g: number, lum: number, volets = true, bac = true): void {
  const on = lum > 0.04, B = (p: V3, s: V3, c: string, k: Fam = "bois", r?: V3) => bx(L, p, s, c, k, r, M, undefined, false);
  bx(L, [x, y, 0.03], [w, h, 0.08], on ? "#FFD79A" : "#7C93AA", on ? "lum" : "lisse", undefined, M, 0.35 + 0.85 * lum, false);
  if (!on) B([x - w * 0.22, y + 0.02, 0.075], [w * 0.4, h * 0.9, 0.012], "#C8D6E0", "lisse", [0, 0, 0.0]); // rideau clair
  for (const dx of [-0.5, 0, 0.5]) B([x + dx * w, y, 0.09], [dx ? 0.13 : 0.07, h + 0.12, 0.12], CREME);
  for (const dy of [-0.5, 0.08, 0.5]) B([x, y + dy * h, 0.09], [w + 0.12, dy === 0.08 ? 0.07 : 0.13, 0.12], CREME);
  B([x, y + h / 2 + 0.2, 0.1], [w + 0.5, 0.24, 0.2], PIERRE, "pierre"); B([x, y - h / 2 - 0.12, 0.16], [w + 0.4, 0.13, 0.34], PIERRE, "pierre");
  if (volets) for (const s of [-1, 1]) { const X = x + s * (w * 0.75 + 0.1); B([X, y, 0.1], [w * 0.5, h + 0.06, 0.09], v); for (let i = 0; i < 6; i++) B([X, y - h * 0.4 + i * h * 0.16, 0.155], [w * 0.4, 0.06, 0.03], nuance(v, 0.82)); }
  if (bac) { B([x, y - h / 2 + 0.06, 0.36], [w + 0.16, 0.26, 0.28], nuance(v, 0.75)); for (let i = 0; i < 9; i++) { const X = x - w * 0.46 + (i * w * 0.92) / 8, H = 0.12 + 0.14 * alea(g + i * 3); B([X, y - h / 2 + 0.2 + H / 2, 0.36], [0.05, H, 0.05], "#5E9E56", "herbe"); sp(L, [X, y - h / 2 + 0.26 + H, 0.38], [0.2, 0.19, 0.2], ["#F2A65A", "#FFFFFF", "#8E7AD8", "#F7E3B4"][(i + g) % 4], "tissu", undefined, M); } }
}
/** Porte d'entrée : pierre autour, imposte, poignée, lanterne. `ouverte` : on devine l'entrée chaude, derrière. */
function porteRue(L: ListeO, M: M4, x: number, c: string, o: { ouverte?: boolean; h?: number; lum?: number; num?: string } = {}): void {
  const h = o.h ?? 3.3, B = (p: V3, s: V3, col: string, k: Fam = "bois", r?: V3, m: M4 = M) => bx(L, p, s, col, k, r, m, undefined, false);
  for (const s of [-1, 1]) B([x + s * 0.98, h / 2 + 0.2, 0.07], [0.3, h + 0.5, 0.22], PIERRE, "pierre"); B([x, h + 0.56, 0.08], [2.4, 0.28, 0.3], PIERRE, "pierre");
  if (o.ouverte) {
    bx(L, [x, h / 2 + 0.06, 0.035], [1.66, h, 0.05], "#D8CEBE", "lum", undefined, M, 0.62, false); bx(L, [x, 0.28, 0.066], [1.66, 0.44, 0.02], "#A8947C", "lum", undefined, M, 0.5, false); // l'entrée éclairée, son parquet
    B([x + 0.28, h * 0.62, 0.07], [0.6, 0.9, 0.02], "#E8D4AE", "mat"); B([x + 0.28, h * 0.62, 0.075], [0.46, 0.74, 0.02], "#8FB0C4", "mat"); for (let i = 0; i < 2; i++) B([x - 0.42 + i * 0.26, h * 0.5, 0.08], [0.2, 0.86, 0.04], i ? "#7A90A8" : "#B8A888", "tissu");
    const P = tr(M, [x - 0.83, 0.06, 0.1], [0, -1.98, 0]); B([0.76, h / 2, 0], [1.5, h, 0.1], c, "bois", undefined, P); for (const [y, q] of [[h * 0.27, h * 0.36], [h * 0.72, h * 0.38]]) B([0.76, y, 0.06], [1.0, q, 0.04], nuance(c, 1.14), "bois", undefined, P); sp(L, [1.36, h * 0.46, 0.12], [0.15, 0.15, 0.15], "#C8CCD4", "metal", undefined, P);
  } else {
    B([x, h / 2 + 0.04, 0.06], [1.66, h, 0.1], c); for (const [y, q] of [[h * 0.27, h * 0.36], [h * 0.68, h * 0.34]]) B([x, y, 0.12], [1.14, q, 0.04], nuance(c, 1.14)); B([x, h * 0.94, 0.12], [1.3, 0.26, 0.03], "#BFD2DE", "lisse"); sp(L, [x + 0.62, h * 0.46, 0.18], [0.15, 0.15, 0.15], "#C8CCD4", "metal", undefined, M);
  }
  const l = o.lum ?? 0; B([x + 1.36, h * 0.82, 0.16], [0.08, 0.08, 0.3], "#3A4250", "metal"); bx(L, [x + 1.36, h * 0.76, 0.34], [0.24, 0.38, 0.24], l > 0.04 ? "#FFD79A" : "#E8EDEE", l > 0.04 ? "lum" : "lisse", undefined, M, 0.8 + 1.2 * l, false); B([x + 1.36, h * 0.76 + 0.24, 0.34], [0.34, 0.08, 0.34], "#3A4250", "metal");
}
/** Vitrine en avancée : panneaux de bois, étagères, vitres. Le contenu est dessiné par l'appelant. */
function vitrine(L: ListeO, M: M4, x: number, w: number, c: string, lum: number): void {
  const B = (p: V3, s: V3, col: string, k: Fam = "bois", nom: string | false = false) => bx(L, p, s, col, k, undefined, M, undefined, nom);
  B([x, 0.5, 0.3], [w + 0.2, 1.0, 0.6], c, "bois", "vitrine"); for (let i = 0; i < 3; i++) B([x + (i - 1) * (w / 3), 0.5, 0.62], [w / 3 - 0.24, 0.62, 0.04], nuance(c, 1.16)); B([x, 1.03, 0.36], [w + 0.34, 0.1, 0.8], nuance(c, 0.86));
  bx(L, [x, 2.16, 0.04], [w, 2.2, 0.06], "#F6E2BC", "lum", undefined, M, 0.42 + 0.5 * lum, false); for (const y of [1.78, 2.5]) B([x, y, 0.28], [w - 0.06, 0.06, 0.42], nuance(c, 1.2));
  for (const s of [-1, -0.33, 0.33, 1]) B([x + (s * w) / 2, 2.14, 0.6], [Math.abs(s) === 1 ? 0.16 : 0.06, 2.2, 0.12], c); B([x, 3.3, 0.36], [w + 0.34, 0.2, 0.8], nuance(c, 0.92)); bx(L, [x, 2.14, 0.6], [w, 2.14, 0.03], "#D8E8F0", "verre", undefined, M, undefined, false);
}
const pain = (L: ListeO, M: M4, p: V3, sorte: number, g: number): void => {
  const c = ["#C98E4E", "#D9A35E", "#B87C40"][g % 3];
  if (sorte === 0) { sp(L, p, [0.44, 0.3, 0.4], c, "platre", undefined, M); for (const d of [-0.09, 0.05]) bx(L, [p[0] + d, p[1] + 0.13, p[2]], [0.03, 0.03, 0.26], "#F2DDB4", "platre", [0, 0.4, 0], M, undefined, false); }
  else if (sorte === 1) { sp(L, p, [0.17, 0.17, 1.05], c, "platre", [-0.95, 0, 0.12], M); }
  else for (const s of [-1, 0, 1]) sp(L, [p[0] + s * 0.11, p[1] - 0.03 * Math.abs(s), p[2] + 0.06 * Math.abs(s)], [0.17, 0.17, 0.2], c, "platre", [0, s * 0.6, 0], M);
};
/** Store rayé au-dessus d'une vitrine. */
const store = (L: ListeO, M: M4, x: number, w: number, y: number, a: string, b: string): void => { const n = Math.round(w / 0.5); for (let i = 0; i < n; i++) { const X = x - w / 2 + (w * (i + 0.5)) / n; bx(L, [X, y, 0.95], [w / n, 0.07, 1.7], i % 2 ? a : b, "tissu", [0.42, 0, 0], M, undefined, false); bx(L, [X, y - 0.48, 1.72], [w / n, 0.3, 0.05], i % 2 ? a : b, "tissu", undefined, M, undefined, false); } };

/** Une façade entière, dans sa couleur (avant `teinter`). `nuit` : fenêtres allumées. */
function facade(L: ListeO, M: M4, f: Fac, nuit: boolean): void {
  const { l, h, p, c, v, et, g } = f, B = (q: V3, s: V3, col: string, k: Fam = "platre", r?: V3, nom: string | false = false) => bx(L, q, s, col, k, r, M, undefined, nom), dh = (h - 0.3) / et, sombre = nuance(c, 0.86), lu = (i: number) => (nuit && alea(g * 13 + i * 5) > 0.34 ? 0.6 + 0.4 * alea(i + g) : 0);
  B([0, -0.9, -p / 2], [l, 2.0, p], "#B8AE9C", "pierre", undefined, "maison"); B([0, h / 2, -p / 2], [l, h, p], c, "platre", undefined, "maison"); B([0, 0.4, 0.02], [l + 0.03, 0.8, 0.12], "#C6BBA6", "pierre");
  for (const s of [-1, 1]) for (let i = 0; i < Math.floor(h / 0.62); i++) B([s * (l / 2 - (i % 2 ? 0.17 : 0.25)), 0.32 + i * 0.62, 0.05], [i % 2 ? 0.36 : 0.52, 0.54, 0.12], PIERRE, "pierre"); // chaînes d'angle
  for (let e = 1; e < et; e++) B([0, e * dh + 0.42, 0.06], [l, 0.16, 0.18], CREME, "pierre"); B([0, h - 0.12, 0.14], [l + 0.16, 0.26, 0.4], CREME, "pierre"); B([0, h + 0.08, 0.26], [l + 0.3, 0.14, 0.7], nuance(PIERRE, 0.92), "pierre");
  const pente = 0.68, lp = (p / 2 + 0.55) / Math.cos(pente), T = Math.tan(pente); // toit à deux pans, rangs de tuiles, zinc
  for (const q of [-1, 1]) { B([0, h + 0.12 + (p / 4) * T + 0.1, -p / 2 + (q * (p / 2 + 0.55)) / 2], [l + 0.36, 0.18, lp], f.toit, "beton", [q * pente, 0, 0]); for (let i = 0; i < 9; i++) B([0, h + 0.33 + (p / 2) * T * (1 - (i + 0.5) / 9), -p / 2 + (q * (p / 2 + 0.5) * (i + 0.5)) / 9], [l + 0.4, 0.07, 0.12], nuance(f.toit, i % 2 ? 0.86 : 1.12), "beton", [q * pente, 0, 0]); }
  for (let i = 0; i < 6; i++) B([0, h + (p / 2) * T * ((i + 0.5) / 6), -p / 2], [l - 0.04, ((p / 2) * T) / 6 + 0.02, p * (1 - (i + 0.5) / 6)], c, "platre"); B([0, h + (p / 2) * T + 0.24, -p / 2], [l + 0.4, 0.16, 0.4], nuance(f.toit, 0.78), "beton");
  tube(L, pt(M, [-l / 2 - 0.1, h - 0.02, 0.52]), pt(M, [l / 2 + 0.1, h - 0.02, 0.52]), 0.17, ZINC, "metal"); tube(L, pt(M, [l / 2 - 0.12, h - 0.1, 0.24]), pt(M, [l / 2 - 0.12, 0.2, 0.24]), 0.13, ZINC, "metal");
  const xc = l * (g % 2 ? 0.27 : -0.24); B([xc, h + (p / 2) * T + 0.3, -p * 0.62], [0.9, 2.2, 0.7], "#CDB48A", "brique"); B([xc, h + (p / 2) * T + 1.44, -p * 0.62], [1.06, 0.14, 0.86], PIERRE, "pierre"); for (const s of [-1, 1]) cy(L, [xc + s * 0.22, h + (p / 2) * T + 1.7, -p * 0.62], [0.26, 0.46, 0.26], "#B99A6A", "beton", undefined, M, undefined, false);
  if (g % 3 !== 1) { const xd = -xc * 0.9, y = h + 0.75, z = -0.72; B([xd, y + 0.24, z], [1.5, 1.5, 1.3], c); bx(L, [xd, y + 0.3, z + 0.66], [0.9, 0.96, 0.05], lu(77) ? "#FFD79A" : "#7C93AA", lu(77) ? "lum" : "lisse", undefined, M, 1, false); for (const s of [-1, 1]) B([xd + s * 0.5, y + 0.3, z + 0.69], [0.12, 1.1, 0.08], CREME, "bois"); B([xd, y + 0.3, z + 0.69], [0.07, 1.0, 0.06], CREME, "bois"); for (const s of [-1, 1]) B([xd + s * 0.42, y + 1.22, z], [1.06, 0.12, 1.6], f.toit, "beton", [0, 0, -s * 0.62]); }
  // les étages
  const n = Math.max(2, Math.round(l / 2.9)), w = 1.14, hf = Math.min(1.75, dh * 0.56); let id = 0;
  for (let e = f.genre && f.genre !== "maison" && f.genre !== "voisine" && f.genre !== "nino" ? 1 : 0; e < et; e++) for (let i = 0; i < n; i++) {
    const x = -l / 2 + (l * (i + 0.5)) / n, y = e * dh + (e ? 0.52 + dh * 0.46 : 1.95); id++;
    if (e === 0 && i === Math.floor(n / 2) && (f.genre ?? "maison") === "maison") { porteRue(L, M, x, f.porte, { lum: nuit ? 0.7 : 0 }); continue; }
    if (e === 0 && (f.genre === "voisine" || f.genre === "nino") && Math.abs(x) < 1.7) continue;
    fenetreRue(L, M, x, y, w, hf, v, g * 7 + id, lu(id), true, (g + i + e) % 3 !== 0);
  }
  switch (f.genre) {
    case "boulangerie": {
      B([0, 1.7, 0.06], [l - 0.9, 3.5, 0.16], "#9A7448", "bois"); vitrine(L, M, -1.3, 4.0, "#8A6238", nuit ? 1 : 0.55);
      for (let i = 0; i < 5; i++) pain(L, M, [-2.85 + i * 0.78, 1.24, 0.36], 0, i); for (let i = 0; i < 7; i++) pain(L, M, [-2.9 + i * 0.53, 2.0, 0.3], i % 2 ? 2 : 0, i + 2); for (let i = 0; i < 6; i++) pain(L, M, [-2.8 + i * 0.6, 2.86, 0.26], 1, i);
      porteRue(L, M, 2.45, "#8A6238", { lum: nuit ? 0.8 : 0 }); store(L, M, -1.3, 4.6, 3.66, "#F6EEDC", "#D9A860");
      bx(L, [0, 4.62, 0.16], [7.0, 1.74, 0.16], "#6E5030", "bois", undefined, M, undefined, false); pq(L, [0, 4.62, 0.25], [6.76, 6.76 * RATIO_BOUL], texBoulangerie(), { M, rug: 0.7 });
      tube(L, pt(M, [3.7, 6.3, 0.1]), pt(M, [3.7, 6.3, 1.7]), 0.07, "#3A4250", "metal"); { const E = tr(M, [3.7, 5.72, 1.05]); sp(L, [0, 0, 0], [0.34, 0.66, 1.16], "#C98E4E", "bois", undefined, E); for (let i = 0; i < 3; i++) bx(L, [0, 0.16, -0.3 + i * 0.3], [0.36, 0.05, 0.22], "#F0DAB0", "bois", [0.5, 0, 0], E, undefined, false); for (const z of [-0.3, 0.3]) bx(L, [0, 0.42, z], [0.03, 0.3, 0.03], "#3A4250", "metal", undefined, E, undefined, false); }
      break; }
    case "voisine": {
      porteRue(L, M, 0, f.porte, { ouverte: true, lum: nuit ? 0.8 : 0.0 }); B([0, -0.02, 0.62], [3.0, 0.24, 1.25], "#CFC5B2", "pierre", undefined, "marche");
      for (const s of [-1, 1]) B([s * 1.7, 4.18, 0.62], [0.1, 0.1, 1.2], "#3A4250", "metal"); for (let i = 0; i < 7; i++) B([-1.8 + i * 0.6, 4.26, 0.66], [0.58, 0.08, 1.5], i % 2 ? "#F4F0EA" : "#A898DC", "tissu", [0.16, 0, 0]);
      const E = tr(M, [-1.78, 2.42, 0.16], [0, 0, 0.05]); pq(L, [0, 0, 0], [1.02, 0.785], texPenseBete(), { M: E, rug: 0.9 }); for (const s of [-1, 1]) bx(L, [s * 0.4, 0.38, 0.012], [0.26, 0.1, 0.01], "#EADFB4", "papier", [0, 0, s * 0.5], E, undefined, false);
      for (const x of [2.35, -2.75]) { cy(L, [x, 0.34, 0.6], [0.76, 0.68, 0.76], "#B98E5E", "beton", undefined, M, undefined, "pot"); for (let i = 0; i < 12; i++) { const a = i * 2.4, r = 0.3 * Math.sqrt(alea(i + g)); sp(L, [x + Math.sin(a) * r, 0.86 + 0.34 * alea(i * 3), 0.6 + Math.cos(a) * r], [0.36, 0.34, 0.36], i % 3 ? "#5E9E56" : ["#B8A4F0", "#FFFFFF"][i % 2], "herbe", undefined, M); } }
      break; }
    case "objets": {
      B([0, 1.7, 0.06], [l - 0.9, 3.5, 0.16], "#3E7074", "bois"); vitrine(L, M, 1.0, 4.4, "#34666C", nuit ? 1 : 0.45); porteRue(L, M, -2.75, "#34666C");
      const O: Array<[number, number, string, number]> = [[-0.8, 1.3, "#7A92B8", 0], [-0.2, 1.24, "#C8B48A", 1], [0.5, 1.3, "#8E7AC0", 2], [1.2, 1.26, "#6EA88A", 0], [1.9, 1.24, "#D8C8A8", 1], [2.7, 1.3, "#5A8AA8", 2], [-0.6, 2.02, "#B8A070", 1], [0.2, 2.06, "#7AA8B8", 0], [1.0, 2.0, "#A894C8", 1], [1.8, 2.06, "#88A878", 2], [2.6, 2.02, "#C0A880", 0], [-0.4, 2.74, "#8A9AB8", 2], [0.6, 2.74, "#B8A888", 0], [1.6, 2.74, "#78A0A0", 1], [2.5, 2.74, "#9A8AC0", 2]];
      for (const [x, y, k, s] of O) { if (s === 0) { cy(L, [x, y - 0.06, 0.34], [0.5, 0.05, 0.5], k, "tissu", undefined, M, undefined, false); cy(L, [x, y + 0.08, 0.34], [0.3, 0.26, 0.3], k, "tissu", undefined, M, undefined, false); } else if (s === 1) { bx(L, [x, y + 0.02, 0.34], [0.5, 0.36, 0.3], k, "cuir", undefined, M, undefined, false); bx(L, [x, y + 0.26, 0.34], [0.24, 0.08, 0.05], nuance(k, 0.7), "cuir", undefined, M, undefined, false); } else { sp(L, [x, y + 0.06, 0.34], [0.36, 0.38, 0.3], k, "laine", undefined, M); sp(L, [x, y + 0.3, 0.36], [0.28, 0.26, 0.26], k, "laine", undefined, M); for (const q of [-1, 1]) sp(L, [x + q * 0.1, y + 0.43, 0.36], [0.1, 0.1, 0.08], k, "laine", undefined, M); } }
      for (let i = 0; i < 5; i++) { const x = -1.32 + 0.05 * i; bx(L, [x, 0.85 + 0.05 * i, 0.82 + 0.06 * i], [0.07, 1.6, 0.07], ["#5A7AA8", "#8A7AB8", "#6A9A88", "#B8986A", "#7A8AA0"][i], "tissu", [-0.16, 0, 0.12 * (i - 2)], M, undefined, false); }
      bx(L, [0.2, 4.2, 0.16], [7.2, 1.16, 0.16], "#2E565C", "bois", undefined, M, undefined, false); pq(L, [0.2, 4.2, 0.25], [7.0, 7.0 * 0.142], texEnseigne("OBJETS TROUVÉS", "#EFE6D2", "#2E565C", 0.142), { M, rug: 0.7 }); break; }
    case "horloger": case "laverie": {
      const s = f.genre === "horloger" ? "HORLOGER" : "BLANCHISSERIE", q = f.genre === "horloger" ? "#4E8A5C" : "#4468A0"; B([0, 1.7, 0.06], [l - 0.9, 3.5, 0.16], q, "bois"); vitrine(L, M, -1.0, 3.6, nuance(q, 0.85), nuit ? 1 : 0.4); porteRue(L, M, 2.35, nuance(q, 0.8));
      for (let i = 0; i < 8; i++) { const x = -2.4 + (i % 4) * 0.92, y = i < 4 ? 1.4 : 2.2; if (f.genre === "horloger") { cy(L, [x, y, 0.4], [0.5, 0.1, 0.5], "#EFE8D6", "lisse", [PI / 2, 0, 0], M, undefined, false); bx(L, [x, y + 0.08, 0.46], [0.03, 0.18, 0.02], "#2E3440", "mat", undefined, M, undefined, false); bx(L, [x + 0.06, y, 0.46], [0.14, 0.03, 0.02], "#2E3440", "mat", undefined, M, undefined, false); } else bx(L, [x, y - 0.06, 0.34], [0.66, 0.34, 0.36], ["#F2F2F0", "#D4E0EC", "#E8E2D4", "#DCD4EC"][i % 4], "tissu", undefined, M, undefined, false); }
      bx(L, [0, 4.2, 0.16], [5.9, 1.0, 0.16], nuance(q, 0.7), "bois", undefined, M, undefined, false); pq(L, [0, 4.2, 0.25], [5.7, 5.7 * 0.15], texEnseigne(s, "#EFE6D2", nuance(q, 0.6), 0.15), { M, rug: 0.7 }); break; }
    case "nino": porteRue(L, M, 0, f.porte, { ouverte: true, h: 3.3 + PERRON.y, lum: nuit ? 0.9 : 0.25 }); break;
    default: break;
  }
  void sombre;
}
/** Une façade à la couleur `k` (0 gris pâle … 1 entière), de jour ou de nuit. Gardée en mémoire (pas de 0,04). */
export const maFacade = (id: string, k: number, nuit = false): ListeO => { const q = Math.round(Math.min(1.24, Math.max(0, k)) * 25) / 25; return garder(`fac|${id}|${q}|${nuit}`, (L) => { const f = fac(id), base = garder(`fac|${id}|base|${nuit}`, (X) => facade(X, repFac(f), f, nuit)); fondre(L, teinter(base, q)); }); };

// ------------------------------------------------------------------ La rue
/** Réverbère ancien à deux bras. */
export const H_REV = 5.2;
export const REVERBERES: V3[] = [[-4.75, 0, 1.0], [4.75, 0, -8.6], [-4.75, 0, -17.0], [4.75, 0, -25.8], [-4.75, 0, -33.0], [4.75, 0, -42.4], [-4.75, 0, -49.4]].map(([x, , z]) => au(x, z));
function reverbere(L: ListeO, p: V3, on: number): void {
  const M = repere(p), c = "#46556A"; cy(L, [0, 0.24, 0], [0.5, 0.48, 0.5], c, "metal", undefined, M, undefined, "réverbère"); cy(L, [0, 0.56, 0], [0.32, 0.18, 0.32], c, "metal", undefined, M, undefined, false); cy(L, [0, H_REV / 2, 0], [0.16, H_REV, 0.16], c, "metal", undefined, M, undefined, "réverbère");
  cy(L, [0, H_REV + 0.02, 0], [0.5, 0.1, 0.5], c, "metal", undefined, M, undefined, false); bx(L, [0, H_REV + 0.42, 0], [0.42, 0.66, 0.42], on > 0.04 ? "#FFDCA0" : "#E6ECEC", on > 0.04 ? "lum" : "lisse", undefined, M, 0.9 + 1.0 * on, false);
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [a * 0.22, H_REV + 0.42, b * 0.22], [0.05, 0.7, 0.05], c, "metal", undefined, M, undefined, false); bx(L, [0, H_REV + 0.8, 0], [0.64, 0.1, 0.64], c, "metal", undefined, M, undefined, false); bx(L, [0, H_REV + 0.93, 0], [0.38, 0.18, 0.38], c, "metal", undefined, M, undefined, false);
}
const A_P = Math.atan(PENTE);
/** Dalle en pente, dessus au niveau de la rue + `dy`, de z0 à z1. */
const dalle = (L: ListeO, x: number, l: number, z0: number, z1: number, dy: number, c: string, k: Fam, nom: string | false, ep = 0.8): void => { const n = Math.ceil((z1 - z0) / 24); for (let i = 0; i < n; i++) { const a = z0 + ((z1 - z0) * i) / n, b = z0 + ((z1 - z0) * (i + 1)) / n, m = (a + b) / 2; bx(L, [x, PENTE * (Z_MAISON - m) + dy - (ep / 2) * Math.cos(A_P), m - (ep / 2) * Math.sin(A_P)], [l, ep, (b - a) / Math.cos(A_P) + 0.004], c, k, [A_P, 0, 0], null, undefined, nom); } };
const cadreTexte = (L: ListeO, M: M4, s: [number, number], tex: Parameters<typeof pq>[3], c = "#3A4A62"): void => { bx(L, [0, 0, 0], [s[0] + 0.14, s[1] + 0.14, 0.09], c, "metal", undefined, M, undefined, false); for (const f of [0, PI]) pq(L, [0, 0, f ? -0.052 : 0.052], s, tex, { M, r: [0, f, 0], rug: 0.45 }); };
/** Panneau en drapeau, accroché à une façade, lisible quand on remonte la rue : `x` = son bord libre. */
function drapeau(L: ListeO, cote: -1 | 1, z: number, y: number, s: [number, number], tex: Parameters<typeof pq>[3]): void {
  const x = cote * (X_FAC - 0.3 - s[0] / 2), y0 = yRue(z) + y, M = tr(null, [x, y0, z]); cadreTexte(L, M, s, tex); tube(L, [cote * X_FAC, y0 + s[1] / 2 + 0.24, z], [x - cote * (s[0] / 2), y0 + s[1] / 2 + 0.24, z], 0.09, "#46556A", "metal"); for (const u of [-1, 1]) bx(L, [u * s[0] * 0.38, s[1] / 2 + 0.16, 0], [0.05, 0.2, 0.05], "#46556A", "metal", undefined, M, undefined, false);
}
/** La ville autour : des dizaines de maisons simples sur la colline, pour les vues d'en haut et le bout de la rue. */
function ville(L: ListeO, nuit: boolean): void {
  const C = ["#D3DCE4", "#DDD6C8", "#CDD8CE", "#D4D0DE", "#D9D2C2", "#C8D4DC"], T = ["#8494A8", "#978A7E", "#7E8FA2", "#A09488"]; let n = 0;
  const mais = (x: number, z: number, y: number, e: number, ry: number) => {
    const i = n++, l = 6 + 3 * alea(i * 3), p = 6 + 2.5 * alea(i * 5), h = (5 + 5.5 * alea(i * 7)) * e, M = repere([x, y, z], ry), c = C[i % 6], t = T[(i * 3) % 4]; bx(L, [0, h / 2 - 1.5, 0], [l, h + 3, p], c, "platre", undefined, M, undefined, false);
    for (const q of [-1, 1]) bx(L, [0, h + p * 0.18, q * p * 0.26], [l + 0.5, 0.2, p * 0.66], t, "beton", [q * 0.62, 0, 0], M, undefined, false); bx(L, [l * 0.28, h + p * 0.4, 0], [0.7, 1.8, 0.7], "#C2B08C", "pierre", undefined, M, undefined, false); bx(L, [0, h + p * 0.1, 0], [l - 0.2, p * 0.24, p * 0.5], c, "platre", undefined, M, undefined, false);
    for (const f of [1, -1]) for (let k = 0; k < 4; k++) { const on = nuit && alea(i * 11 + k * 3 + f) > 0.45; bx(L, [(k % 2 ? 1 : -1) * l * 0.25, h * (k < 2 ? 0.34 : 0.72), f * (p / 2 + 0.02)], [0.95, 1.25, 0.06], on ? "#FFD79A" : "#8FA2B4", on ? "lum" : "lisse", undefined, M, 1, false); }
  };
  for (let r = 0; r < 7; r++) for (let k = 0; k < 17; k++) for (const s of [-1, 1]) { const x = s * (19 + r * 11.5 + 3 * (alea(r * 40 + k * 3 + s) - 0.5)), z = 34 - k * 9.6 + 4 * (alea(r * 17 + k * 7 + s) - 0.5); if (z < -58 && Math.abs(x) < 24) continue; mais(x, z, yRue(z) + Math.max(0, -56 - z) * 0.04, 1, (Math.floor(alea(r + k * 5) * 4) * PI) / 2 + 0.2 * (alea(k + r * 3) - 0.5)); }
  for (let k = 0; k < 9; k++) for (let r = 0; r < 3; r++) mais((k - 4) * 9.5 + (r % 2) * 4.5, 26 + r * 11, -1 - r, 0.8, PI * (k % 2)); // derrière la maison de Nino
  for (let k = 0; k < 22; k++) { const a = -1.15 + (2.3 * k) / 21; for (let r = 0; r < 3; r++) { const R = 27 + r * 11; if (Math.abs(a) < 0.16) continue; mais(Math.sin(a) * R * 1.25, -68 - Math.cos(a) * R, Y_PLACE + r * 1.2, 1.05, a + PI); } } // en couronne autour de la place
}
function chaussee(L: ListeO): void {
  dalle(L, 0, X_ROUTE * 2, Z_HAUT, 11, 0, "#BEB8AC", "pave", "sol"); dalle(L, 0, 0.5, Z_HAUT, 7.8, 0.012, "#A9A498", "pierre", false, 0.1); for (const s of [-1, 1]) { dalle(L, s * (X_FAC + X_ROUTE + 0.3) * 0.5, X_FAC - X_ROUTE + 0.3, Z_HAUT, 11, H_TROT, "#CFC8BA", "pierre", "trottoir"); dalle(L, s * (X_ROUTE + 0.08), 0.2, Z_HAUT, 11, H_TROT + 0.015, "#E2DCCE", "pierre", false, 0.24); }
  bx(L, [0, -1.6, 32], [220, 2, 48], "#B4B6A4", "platre", undefined, null, undefined, false); for (const s of [-1, 1]) dalle(L, s * 61, 108, Z_HAUT, 11, -0.5, "#B4B6A4", "platre", false, 1); bx(L, [0, Y_PLACE - 1.5, -125], [230, 2, 138], "#B4B6A4", "platre", undefined, null, undefined, false);
  // la place, en haut
  bx(L, [0, Y_PLACE - 0.4, -72.5], [34, 0.8, 33], "#C6C0B4", "pave", undefined, null, undefined, "sol"); cy(L, [0, Y_PLACE + 0.012, -74], [22, 0.03, 22], "#D4CDBE", "pierre", undefined, null, undefined, false); cy(L, [0, Y_PLACE + 0.02, -74], [17, 0.03, 17], "#BEB8AC", "pave", undefined, null, undefined, false);
}
/** Le perron : trois marches larges devant la porte de Nino. */
function perron(L: ListeO): void { for (let i = 0; i < 3; i++) { const h = PERRON.y - i * 0.18, z0 = PERRON.z0 - i * 0.42; bx(L, [0, h / 2 - 0.2, (z0 + PERRON.z1) / 2], [PERRON.l + i * 0.5, h + 0.4, PERRON.z1 - z0], i % 2 ? "#D2C8B6" : "#DCD3C2", "pierre", undefined, null, undefined, "marche"); } for (const s of [-1, 1]) { cy(L, [s * 2.55, 0.42, 9.2], [0.8, 0.8, 0.8], "#B98E5E", "beton", undefined, null, undefined, "pot"); for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.34 * Math.sqrt(alea(i)); sp(L, [s * 2.55 + Math.sin(a) * r, 0.98 + 0.4 * alea(i * 3), 9.2 + Math.cos(a) * r], [0.36, 0.34, 0.36], i % 4 ? "#7E9E80" : "#F2EEE0", "herbe"); } } }
/** Mobilier de la rue : murets, bancs, caisses, vélo, arbres en pot, poteau des directions. */
function mobilier(L: ListeO): void {
  for (const s of [-1, 1]) { bx(L, [s * 5.9, 0.85, 9.9], [2.6, 1.9, 0.4], "#CFC5B2", "pierre", undefined, null, undefined, "muret"); bx(L, [s * 5.9, 1.86, 9.9], [2.7, 0.14, 0.56], "#E2DCCE", "pierre", undefined, null, undefined, false); for (let i = 0; i < 8; i++) sp(L, [s * (4.9 + i * 0.28), 2.05 + 0.18 * alea(i + s), 10.1], [0.6, 0.6, 0.6], i % 3 ? "#8AA688" : "#9CB496", "herbe"); }
  const tab = (x: number, z: number, h: number, g: number) => { const p = au(x, z); bx(L, [p[0], p[1] + 0.34, p[2]], [0.95, 0.72, 0.95], "#A8977C", "bois", undefined, null, undefined, "bac"); arbre(L, [p[0], p[1] + 0.55, p[2]], h, 0, { c: "#90AE8C", tronc: "#7E6A56", g }); }; tab(-5.4, -25.4, 3.6, 1); tab(5.45, -17.4, 3.4, 3); tab(5.4, -34.6, 3.6, 5); tab(-5.4, -41.6, 3.6, 2);
  banc(L, repere(au(5.45, 1.9), -PI / 2), 2.6, "#9C8666"); banc(L, repere(au(-5.4, -29.8), PI / 2), 2.6, "#9C8666");
  for (const [x, z, y] of [[-5.55, -6.2, 0], [-5.55, -5.3, 0], [-5.5, -5.75, 0.62]] as const) { const p = au(x, z); bx(L, [p[0], p[1] + y + 0.31, p[2]], [0.72, 0.6, 0.84], "#B49468", "bois", [0, y ? 0.2 : 0, 0], null, undefined, y ? false : "caisse"); for (let i = 0; i < 4; i++) bx(L, [p[0], p[1] + y + 0.1 + i * 0.15, p[2]], [0.76, 0.05, 0.88], "#8E7450", "bois", [0, y ? 0.2 : 0, 0], null, undefined, false); }
  // vélo appuyé contre le mur, oublié là depuis longtemps (du lierre dans les roues)
  { const p = au(-5.86, -15.9), M = repere(p, 0); for (const z of [-0.72, 0.72]) { for (let i = 0; i < 12; i++) { const a = (i * PI) / 6; bx(L, [0, 0.52 + Math.sin(a) * 0.48, z + Math.cos(a) * 0.48], [0.07, 0.27, 0.07], "#3E4654", "mat", [-a, 0, 0], M, undefined, false); } for (let i = 0; i < 6; i++) sp(L, [0.04, 0.24 + 0.5 * alea(i * 3 + z), z + 0.5 * (alea(i * 5 + z) - 0.5)], [0.2, 0.18, 0.2], "#8AA688", "herbe", undefined, M); } const T = (a: V3, b: V3) => tube(L, pt(M, a), pt(M, b), 0.075, "#7E9AB4", "metal"); T([0, 0.52, -0.72], [0, 1.12, -0.3]); T([0, 1.12, -0.3], [0, 1.16, 0.5]); T([0, 0.52, 0.72], [0, 1.36, 0.46]); T([0, 0.5, 0], [0, 1.16, 0.5]); T([0, 0.5, 0], [0, 1.3, -0.36]); T([0, 0.52, -0.72], [0, 0.5, 0]); bx(L, [0, 1.36, -0.38], [0.24, 0.09, 0.44], "#5A4A3E", "cuir", undefined, M, undefined, false); bx(L, [0, 1.42, 0.42], [0.72, 0.06, 0.06], "#3E4654", "metal", undefined, M, undefined, false); }
  // poteau des directions, au bord du trottoir de gauche
  { const p = au(-4.45, 5.4), M = repere(p, 0); cy(L, [0, 1.9, 0], [0.13, 3.8, 0.13], "#46556A", "metal", undefined, M, undefined, "poteau"); sp(L, [0, 3.86, 0], [0.22, 0.22, 0.22], "#46556A", "metal", undefined, M); }
}
/** Tout ce qui ne change pas de couleur. `nuit` : lampes et fenêtres au loin. */
export const rue = (nuit: boolean): ListeO => garder(`rue|${nuit}`, (L) => {
  chaussee(L); perron(L); mobilier(L); ville(L, nuit); REVERBERES.forEach((p) => reverbere(L, p, nuit ? 1 : 0));
  drapeau(L, -1, 0.6, 5.3, [2.7, 1.62], texRegle(["UN SOUVENIR", "=", "UN NIVEAU"], 0.6)); drapeau(L, 1, -8.0, 5.3, [2.9, 1.5], texRegle(["NE DONNEZ RIEN", "À PERSONNE"], 0.52, "#4A5A78"));
});
export const facadesFixes = (k: number, nuit: boolean): ListeO => garder(`facs|${k}|${nuit}`, (L) => FACADES.forEach((f) => fondre(L, maFacade(f.id, k, nuit))));

// ------------------------------------------------------------------ La voiture de la rue (générique, 5 u de long), avant vers +z local
export function voiture(L: ListeO, M: M4, c = "#8FB6CC", nom: string | false = "voiture"): void {
  const B = (p: V3, s: V3, col: string, k: Fam = "lisse", r?: V3, n: string | false = false) => bx(L, p, s, col, k, r, M, undefined, n), W = 2.2;
  B([0, 0.82, 0], [W, 0.72, 4.7], c, "lisse", undefined, nom); B([0, 1.2, 1.55], [W - 0.24, 0.3, 1.5], nuance(c, 1.05), "lisse", [0.07, 0, 0]); B([0, 1.18, -1.9], [W - 0.24, 0.26, 0.86], nuance(c, 1.05), "lisse", [-0.08, 0, 0]);
  B([0, 1.66, -0.4], [W - 0.34, 0.86, 2.5], "#5E7488", "lisse", undefined, nom); B([0, 2.12, -0.42], [W - 0.26, 0.16, 2.4], "#F2EEE2"); for (const z of [-1.62, -0.4, 0.82]) for (const s of [-1, 1]) B([s * (W / 2 - 0.16), 1.66, z], [0.08, 0.9, 0.14], c); B([0, 0.42, 0], [W - 0.4, 0.2, 4.3], "#3E444E", "mat");
  for (const s of [-1, 1]) { for (const z of [-1.5, 1.5]) { cy(L, [s * (W / 2 - 0.1), 0.48, z], [0.96, 0.32, 0.96], "#3A3E46", "cuir", [0, 0, PI / 2], M, undefined, false); cy(L, [s * (W / 2 + 0.07), 0.48, z], [0.5, 0.03, 0.5], "#D8DCE0", "metal", [0, 0, PI / 2], M, undefined, false); B([s * (W / 2 - 0.02), 0.98, z], [0.14, 0.2, 1.18], nuance(c, 0.92)); } B([s * (W / 2 + 0.01), 1.12, -0.3], [0.03, 0.05, 3.4], "#E4E8EC", "metal"); B([s * (W / 2 + 0.02), 1.0, 0.1], [0.04, 0.05, 0.28], "#E4E8EC", "metal"); sp(L, [s * 0.76, 0.92, 2.34], [0.42, 0.42, 0.2], "#FFF6DC", "lisse", undefined, M); B([s * 0.86, 0.9, -2.36], [0.24, 0.24, 0.06], "#F0B45A"); B([s * (W / 2 + 0.14), 1.42, 0.86], [0.24, 0.16, 0.1], c); }
  for (const z of [-1, 1]) B([0, 0.56, z * 2.4], [W + 0.06, 0.2, 0.16], "#DCE0E4", "metal"); for (let i = 0; i < 4; i++) B([0, 0.8 + i * 0.09, 2.36], [0.86, 0.04, 0.05], "#DCE0E4", "metal"); B([0, 0.6, 2.5], [0.62, 0.18, 0.02], "#FBF8EE", "mat");
}

// ------------------------------------------------------------------ La cour de l'école
export const cour = (): ListeO => garder("cour", (L) => {
  const B = (p: V3, s: V3, c: string, k: Fam = "platre", r?: V3, nom: string | false = false) => bx(L, p, s, c, k, r, null, undefined, nom);
  B([0, -0.4, 1], [60, 0.8, 34], "#B9BDC0", "beton", undefined, "sol"); B([0, -0.55, -70], [220, 0.8, 110], "#B4B6A4"); for (let i = 0; i < 4; i++) B([-9 + i * 6, 0.006, 3.4], [0.1, 0.02, 14], "#E6E8E6", "mat", [0, 0, 0]);
  // l'école : pierre claire, toit d'ardoise, préau, horloge
  B([0, 4.4, -15.5], [27, 8.8, 7], "#E9DFC8", "platre", undefined, "école"); B([0, 0.5, -11.95], [27.1, 1.0, 0.14], "#C6BBA6", "pierre"); for (const y of [4.5, 8.7]) B([0, y, -11.9], [27.2, 0.2, 0.3], PIERRE, "pierre"); for (const q of [-1, 1]) { B([0, 10.6, -15.5 + q * 2.1], [27.8, 0.2, 5.3], "#6E86A2", "beton", [q * 0.72, 0, 0]); for (let i = 0; i < 7; i++) B([0, 9.0 + 3.3 * (1 - (i + 0.5) / 7) + 0.1, -15.5 + (q * 4.1 * (i + 0.5)) / 7], [27.9, 0.07, 0.12], "#5E7690", "beton", [q * 0.72, 0, 0]); }
  for (let e = 0; e < 2; e++) for (let i = 0; i < 8; i++) { const x = -11.4 + i * 3.26; if (Math.abs(x) < 1.7) continue; const y = e ? 6.5 : 2.5; B([x, y, -11.95], [1.6, 2.3, 0.1], "#8CA6BC", "lisse"); for (const dx of [-0.8, 0, 0.8]) B([x + dx, y, -11.88], [dx ? 0.14 : 0.07, 2.42, 0.12], CREME, "bois"); for (const dy of [-1.15, 0.2, 1.15]) B([x, y + dy, -11.88], [1.74, 0.1, 0.12], CREME, "bois"); B([x, y - 1.28, -11.78], [2.0, 0.14, 0.4], PIERRE, "pierre"); if (!e) for (let k = 0; k < 3; k++) B([x - 0.5 + k * 0.5, y - 0.5 + 0.1 * (k % 2), -11.86], [0.34, 0.42, 0.02], ["#F2EEDC", "#D4E4EC", "#E4DCEC"][k], "papier", [0, 0, 0.1 * (k - 1)]); }
  B([0, 1.9, -11.9], [2.5, 3.7, 0.16], "#3E7E94", "bois"); for (const s of [-1, 1]) { B([s * 0.6, 1.9, -11.8], [0.96, 3.2, 0.06], "#4E92A8", "bois"); B([s * 1.6, 2.1, -11.8], [0.42, 4.2, 0.36], PIERRE, "pierre"); } B([0, 4.35, -11.7], [4.4, 0.36, 0.8], PIERRE, "pierre");
  B([0, 5.5, -11.8], [6.6, 1.5, 0.12], "#3E5A78", "bois"); pq(L, [0, 5.5, -11.73], [6.4, 1.34], texEnseigne("ÉCOLE", "#F2EADA", "#2E4A68", 0.21), { rug: 0.7 }); cy(L, [0, 7.6, -11.86], [1.8, 0.16, 1.8], "#46556A", "metal", [PI / 2, 0, 0], null, undefined, false); pq(L, [0, 7.6, -11.76], [1.56, 1.56], texHorloge(), { alpha: true, rug: 0.5 });
  // murs, grille ouverte à droite, tilleul, bancs, marelle, rond de craie, panneau
  for (const z of [-6.2, 8.4]) B([11.4, 1.3, z], [0.5, 2.6, z < 0 ? 11.4 : 11.0], "#D6CCB8", "pierre", undefined, "mur"); for (const z of [-6.2, 8.4]) B([11.4, 2.66, z], [0.7, 0.16, z < 0 ? 11.5 : 11.1], "#E6DECE", "pierre"); B([-15, 1.3, -1], [0.5, 2.6, 22], "#D6CCB8", "pierre", undefined, "mur"); B([-15, 2.66, -1], [0.7, 0.16, 22.1], "#E6DECE", "pierre");
  for (const z of [GRILLE[2] - 1.75, GRILLE[2] + 1.75]) { B([11.4, 1.7, z], [0.9, 3.4, 0.8], "#E2D9C6", "pierre", undefined, "pilier"); B([11.4, 3.48, z], [1.1, 0.18, 1.0], "#EEE8DA", "pierre"); sp(L, [11.4, 3.84, z], [0.6, 0.6, 0.6], "#E2D9C6", "pierre"); }
  for (const s of [-1, 1]) { const P = tr(null, [11.7, 0, GRILLE[2] + s * 1.35], [0, s > 0 ? -0.1 : PI + 0.1, 0]); for (let i = 0; i < 6; i++) { bx(L, [0.14 + i * 0.24, 1.5, 0], [0.06, 2.7, 0.06], "#4A6A84", "metal", undefined, P, undefined, false); sp(L, [0.14 + i * 0.24, 2.92, 0], [0.12, 0.2, 0.12], "#4A6A84", "metal", undefined, P); } for (const y of [0.4, 2.4]) bx(L, [0.75, y, 0], [1.44, 0.08, 0.08], "#4A6A84", "metal", undefined, P, undefined, false); }
  arbre(L, [-10.2, 0, -6.4], 8.4, 0, { c: "#96B48E", tronc: "#7E6A56", g: 2 }); cy(L, [-10.2, 0.16, -6.4], [2.8, 0.32, 2.8], "#CFC5B2", "pierre", undefined, null, undefined, "margelle"); cy(L, [-10.2, 0.33, -6.4], [2.4, 0.02, 2.4], "#8E7E6A", "beton", undefined, null, undefined, false); arbre(L, [16.5, 0, -7.5], 7.4, 0, { c: "#A2BA94", tronc: "#7E6A56", g: 5 }); arbre(L, [17, 0, 9], 7.0, 0, { c: "#8CAC8E", tronc: "#7E6A56", g: 7 });
  banc(L, repere([7.4, 0, -9.6], 0), 3.0, "#8FAEBE"); banc(L, repere([-6.2, 0, -10.2], 0), 3.0, "#8FAEBE"); touffes(L, -14.2, -2, 0.9, 18, 40, 0, "#8AAA82", 0, 4); touffes(L, 10.8, -6, 0.6, 10, 26, 0, "#8AAA82", 0, 9);
  pq(L, [-6.6, 0.022, 1.0], [1.9, 5.7], texMarelle(), { r: [-PI / 2, 0, 0.16], alpha: true, rug: 0.95 }); pq(L, [-0.6, 0.02, 0.6], [4.6, 4.6], texRondCraie(), { r: [-PI / 2, 0, 0], alpha: true, rug: 0.95 });
  { const M = repere([5.6, 0, -10.9], 0); for (const x of [-1.2, 1.2]) cy(L, [x, 1.4, -0.08], [0.12, 2.8, 0.12], "#46556A", "metal", undefined, M, undefined, "poteau"); bx(L, [0, 2.3, 0], [3.0, 1.5, 0.1], "#46556A", "metal", undefined, M, undefined, false); pq(L, [0, 2.3, 0.06], [2.84, 1.36], texRegle(["DONNER, C'EST", "GRANDIR"], 0.48, "#2E6A74"), { M, rug: 0.5 }); }
  for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, x = s * (22 + 9 * (i % 7)), z = -6 - 12 * Math.floor(i / 7) - 5 * alea(i), h = 6 + 5 * alea(i * 3), M = repere([x, 0, z], 0.2 * alea(i)); bx(L, [0, h / 2, 0], [7.5, h, 7], ["#D3DCE4", "#DDD6C8", "#CDD8CE", "#D4D0DE"][i % 4], "platre", undefined, M, undefined, false); for (const q of [-1, 1]) bx(L, [0, h + 1.3, q * 1.9], [8, 0.2, 4.6], ["#8494A8", "#978A7E"][i % 2], "beton", [q * 0.62, 0, 0], M, undefined, false); for (let k = 0; k < 4; k++) bx(L, [(k % 2 ? 1 : -1) * 1.9, h * (k < 2 ? 0.34 : 0.72), 3.53], [0.95, 1.25, 0.06], "#8FA2B4", "lisse", undefined, M, undefined, false); }
});
/** Draps qui sèchent en travers de la rue (à mettre dans les effets : ils bougent). */
export function lessive(L: ListeO, T: number, z: number, y: number, k = 0.5): void {
  const Y = yRue(z) + y, P = cable(L, [-X_FAC, Y, z], [X_FAC, Y + 0.2, z + 0.5], 0.5, 0.05, "#8A94A2", 12), C = ["#FFFFFF", "#A9CDE8", "#F1D2A6", "#FFFFFF", "#C2BCE8", "#C6DDA8", "#FFFFFF"];
  for (let i = 0; i < 7; i++) { const q = P[2 + i + (i > 3 ? 1 : 0)] ?? P[6], w = 0.7 + 0.5 * alea(i * 3 + z), h = 0.8 + 0.7 * alea(i * 5 + z), a = 0.16 * Math.sin(T * 1.7 + i * 0.9 + z) + 0.1; const M = tr(null, q, [a, 0, 0]); bx(L, [0, -h * 0.25, 0], [w, h * 0.5, 0.04], fane(C[i], k), "tissu", undefined, M, undefined, false); bx(L, [0, -h * 0.25, 0], [w, h * 0.5, 0.04], fane(C[i], k), "tissu", [a * 0.9, 0, 0], tr(M, [0, -h * 0.5, 0]), undefined, false); for (const s of [-1, 1]) bx(L, [s * w * 0.4, 0.02, 0], [0.06, 0.16, 0.08], "#B49468", "bois", undefined, M, undefined, false); }
}

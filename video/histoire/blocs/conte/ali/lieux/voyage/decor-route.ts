/** Lieu « voyage » : décors du chemin de Rome (maison, piste d'aviation, cabine, surplus, village). Chaque décor est centré sur l'origine. PUR. */
import { chaise, etagere, fenetre, mur, nuance, plante, porte, repere, sol, suspension, table, tapis, tasse, banc, cadre, pileLivres, carton } from "../../../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../../../atelier/dessin";
import { PI, alea, tr, type V3 } from "../../../fleurs/poses";
import { parachute, valise } from "./outils";
import { texCalendrier, texNappe, texPochoir } from "./toile";

// ================================================================= La maison de Louisville
export const FENTE: V3 = [1.4, 1.6, -2.9];
export function maisonL(): ListeO {
  const L = liste();
  sol(L, 0, 0.8, 10.4, 8, "#B48654"); mur(L, [-5, -3], [5, -3], 4.9, { c: "#86B4A2", soubassement: { h: 1.15, c: "#EADFC6", k: "bois" }, corniche: "#F0E6D0", cadre: "#F0E6D0", ouv: [{ d: 1.2, l: 2.2, h: 1.9, y: 1.55 }, { d: 5.6, l: 1.6, h: 3.4 }] });
  mur(L, [-5, 4.6], [-5, -3], 4.9, { c: "#7EAC9A", corniche: "#F0E6D0" }); mur(L, [5, -3], [5, 4.6], 4.9, { c: "#7EAC9A", corniche: "#F0E6D0" });
  porte(L, [0.6, 0, -3], 0, 0, { l: 1.6, h: 3.38, c: "#B24E36" });
  bx(L, [1.4, 1.6, -2.915], [1.12, 0.24, 0.05], "#D8AE4A", "metal", undefined, null, undefined, false); bx(L, [1.4, 1.6, -2.888], [0.94, 0.08, 0.03], "#17120E", "mat", undefined, null, undefined, false); bx(L, [1.4, 1.69, -2.87], [1.0, 0.1, 0.03], "#E8C46A", "metal", [-0.5, 0, 0], null, undefined, false);
  fenetre(L, [-2.7, 2.5, -3], 0, 2.0, 1.8, { c: "#F0E6D0", dehors: "#CFE6F2", lum: 0.95, rideau: "#E8A84A" });
  // calendrier 1960 et porte-manteau
  bx(L, [3.35, 2.72, -2.83], [1.12, 1.44, 0.04], "#6A4A30", "bois", undefined, null, undefined, false); pq(L, [3.35, 2.72, -2.8], [1.02, 1.31], texCalendrier(), { rug: 0.9 }); sp(L, [3.35, 3.5, -2.8], [0.08, 0.08, 0.08], "#C8CCD4", "metal");
  // paillasson, tapis
  bx(L, [1.4, 0.025, -2.0], [1.7, 0.05, 1.0], "#8A6A3E", "laine", undefined, null, undefined, false); for (const x of [-1, 1]) bx(L, [1.4 + x * 0.72, 0.03, -2.0], [0.1, 0.05, 0.94], "#B24E36", "laine", undefined, null, undefined, false);
  tapis(L, [0, 0, 1.6], [4.4, 2.8], "#A84A3A", "#E8C88A");
  // table du petit déjeuner : poste de radio, tasses, fleurs
  const M = repere([-3.2, 0, -1.6]); table(L, M, [2.2, 1.18, 1.3], "#A06A3C"); pq(L, [-3.2, 1.19, -1.6], [2.0, 1.16], texNappe(), { r: [-PI / 2, 0, 0], rug: 0.9 });
  bx(L, [-3.6, 1.6, -1.85], [1.0, 0.74, 0.42], "#8A4E2C", "bois", undefined, null, undefined, false); bx(L, [-3.78, 1.62, -1.62], [0.5, 0.5, 0.04], "#D8B87A", "tissu", undefined, null, undefined, false); cy(L, [-3.34, 1.7, -1.62], [0.26, 0.05, 0.26], "#F2E2B0", "lum", [PI / 2, 0, 0], null, 0.8, false); for (const x of [-0.08, 0.08]) cy(L, [-3.34 + x * 1.2, 1.42, -1.61], [0.1, 0.06, 0.1], "#E8D8B0", "lisse", [PI / 2, 0, 0], null, undefined, false);
  tasse(L, [-2.6, 1.19, -1.4], "#E8E0CC"); tasse(L, [-2.95, 1.19, -1.22], "#C86A4A"); cy(L, [-2.4, 1.36, -1.85], [0.24, 0.36, 0.24], "#6A9ABA", "lisse", undefined, null, undefined, false); for (let i = 0; i < 6; i++) { const a = i * 1.05; tube(L, [-2.4, 1.5, -1.85], [-2.4 + Math.sin(a) * 0.17, 1.9 + 0.08 * (i % 2), -1.85 + Math.cos(a) * 0.17], 0.025, "#4E8A46"); sp(L, [-2.4 + Math.sin(a) * 0.17, 1.94 + 0.08 * (i % 2), -1.85 + Math.cos(a) * 0.17], [0.19, 0.15, 0.19], i % 2 ? "#F2C23C" : "#F4EEDF", "mat"); }
  chaise(L, repere([-3.2, 0, -0.35], PI), 0.46, "#8A5A34");
  // meuble bas, livres, photos de famille, plante, patère
  bx(L, [4.0, 0.62, -0.7], [1.0, 1.24, 2.2], "#7A5232", "bois", undefined, null, undefined, "buffet"); for (const z of [-1.2, -0.2]) { bx(L, [3.48, 0.66, z], [0.04, 0.9, 0.9], "#8E6440", "bois", undefined, null, undefined, false); sp(L, [3.44, 0.7, z + 0.3], [0.09, 0.09, 0.09], "#D8B44A", "metal"); }
  pileLivres(L, [3.9, 1.24, -1.3], 4, 2); plante(L, [4.0, 1.24, -0.2], 0.9, 0, "#C86A3E", 3);
  for (let i = 0; i < 3; i++) { bx(L, [4.82, 2.5 + 0.3 * (i % 2), -1.5 + i * 1.1], [0.06, 0.9, 0.7], "#5A3A22", "bois", undefined, null, undefined, false); bx(L, [4.78, 2.5 + 0.3 * (i % 2), -1.5 + i * 1.1], [0.04, 0.72, 0.54], ["#D8B88A", "#A8BCC4", "#E0C8A0"][i], "papier", undefined, null, undefined, false); sp(L, [4.76, 2.56 + 0.3 * (i % 2), -1.5 + i * 1.1], [0.04, 0.26, 0.22], ["#6A4630", "#7A5038", "#5E3C2A"][i], "mat"); }
  bx(L, [-0.5, 2.5, -2.8], [1.3, 0.14, 0.06], "#7A5232", "bois", undefined, null, undefined, false); for (let i = 0; i < 3; i++) { bx(L, [-0.92 + i * 0.42, 2.46, -2.72], [0.06, 0.06, 0.18], "#D8B44A", "metal", undefined, null, undefined, false); if (i !== 1) bx(L, [-0.92 + i * 0.42, 1.9, -2.7], [0.34, 1.05, 0.14], i ? "#B0523A" : "#4A6A8A", "laine", [0, 0, 0.03], null, undefined, false); }
  suspension(L, [-0.4, 3.75, -0.6], 4.9, "#E8C06A", 0.6);
  return L;
}

// ================================================================= L'aérodrome : un avion à quatre hélices, énorme
/** Porte de l'avion et passerelle. */
export const PORTE_AVION: V3 = [-3.15, 4.4, -7.2];
export const MOTEURS: V3[] = [[-13, 5.15, -9.6], [-7, 4.95, -8.6], [7, 4.95, -8.6], [13, 5.15, -9.6]];
export function avionGeant(L: ListeO): void {
  const y = 5.7, ZR: V3 = [PI / 2, 0, 0], C = "#EFE9DA", G = "#B9C0C8", R = "#C8452E";
  cy(L, [0, y, -14.5], [5.2, 21, 5.2], C, "lisse", ZR, null, undefined, "fuselage"); sp(L, [0, y, -4], [5.2, 5.2, 7.4], C, "lisse"); cy(L, [0, y + 0.5, -28], [3.6, 7, 3.6], C, "lisse", [PI / 2 + 0.12, 0, 0], null, undefined, false); sp(L, [0, y + 0.9, -31.4], [3.5, 3.5, 5.5], C, "lisse");
  // une seule coque : aucun raccord blanc/gris à faire coïncider ; un carénage de ventre, étroit et franchement en saillie
  bx(L, [0, y - 2.62, -14.8], [1.7, 0.3, 17], G, "metal", undefined, null, undefined, false);
  // nez : radôme, pare-brise en facettes, « yeux »
  sp(L, [0, y - 0.3, -1.1], [2.5, 2.4, 2.2], "#2E3A56", "lisse"); for (let i = -2; i <= 2; i++) bx(L, [i * 0.72, y + 1.72 - Math.abs(i) * 0.09, -2.55 - i * i * 0.22], [0.66, 0.62, 0.16], "#26384E", "lisse", [-0.72, i * 0.36, 0], null, undefined, false);
  for (const s of [-1, 1]) {
    // filet rouge et hublots
    bx(L, [s * 2.585, y + 0.02, -15], [0.06, 0.34, 21], R, "lisse", undefined, null, undefined, false); bx(L, [s * 2.53, y + 0.36, -15], [0.06, 0.1, 21], "#2E3A56", "lisse", undefined, null, undefined, false);
    for (let i = 0; i < 13; i++) if (!(s < 0 && i === 0)) { bx(L, [s * 2.52, y + 0.86, -7.2 - i * 1.32], [0.1, 0.66, 0.6], "#D8D2C2", "metal", undefined, null, undefined, false); bx(L, [s * 2.56, y + 0.86, -7.2 - i * 1.32], [0.08, 0.5, 0.44], "#2A3E58", "lisse", undefined, null, undefined, false); }
    // aile, bord d'attaque, train principal
    bx(L, [s * 11, y - 0.75, -12.4], [18, 0.5, 4.6], "#C4CAD0", "metal", [0, s * 0.07, s * 0.035], null, undefined, "aile"); bx(L, [s * 11, y - 0.72, -10.1], [18, 0.34, 0.3], R, "lisse", [0, s * 0.07, s * 0.035], null, undefined, false);
    for (const x of [-0.5, 0.5]) cy(L, [s * 7 + x, 0.75, -11.4], [1.5, 0.44, 1.5], "#26262C", "mat", [0, 0, PI / 2], null, undefined, "roue"); tube(L, [s * 7, 0.7, -11.4], [s * 7, 4.6, -11.6], 0.36, "#8A929C", "metal"); tube(L, [s * 7, 1.9, -11.4], [s * 7, 4.4, -13.2], 0.18, "#8A929C", "metal");
    bx(L, [s * 4.6, y + 2.4, -30.4], [6, 0.32, 2.4], "#C4CAD0", "metal", undefined, null, undefined, false);
  }
  bx(L, [0, y + 5.2, -30.4], [0.4, 6.4, 3.8], C, "lisse", [-0.25, 0, 0], null, undefined, false); bx(L, [0, y + 6.6, -30.7], [0.44, 1.7, 3.6], R, "lisse", [-0.25, 0, 0], null, undefined, false);
  for (const s of [-0.4, 0.4]) cy(L, [s, 0.58, -4.6], [1.16, 0.34, 1.16], "#26262C", "mat", [0, 0, PI / 2], null, undefined, "roue"); tube(L, [0, 0.6, -4.6], [0, 3.6, -4.9], 0.28, "#8A929C", "metal");
  for (const [x, my, z] of MOTEURS) { cy(L, [x, my, z - 2.0], [1.95, 4.0, 1.95], "#D8D4C8", "metal", ZR, null, undefined, "moteur"); cy(L, [x, my, z - 0.05], [2.1, 0.5, 2.1], R, "lisse", ZR, null, undefined, false); cy(L, [x, my, z + 0.24], [1.6, 0.1, 1.6], "#1E2028", "mat", ZR, null, undefined, false); for (let i = 0; i < 8; i++) { const a = (i * PI) / 4; bx(L, [x + Math.cos(a) * 0.55, my + Math.sin(a) * 0.55, z + 0.3], [0.2, 0.26, 0.14], "#6A7078", "metal", [0, 0, a], null, undefined, false); } }
  // porte ouverte
  bx(L, [-2.44, 5.86, -7.2], [0.2, 2.94, 1.54], "#C8C2B2", "metal", undefined, null, undefined, false); bx(L, [-2.5, 5.84, -7.2], [0.14, 2.76, 1.34], "#F2C27A", "lum", undefined, null, 0.7, false); bx(L, [-2.75, 5.86, -8.62], [0.9, 2.84, 0.14], C, "lisse", [0, 0.35, 0], null, undefined, false);
}
/** Hélices : `v` = angle à l'instant T ; `flou` 0..1 = disque de vitesse. */
export function helices(L: ListeO, a: number, flou = 0): void {
  MOTEURS.forEach(([x, y, z], i) => {
    const M = tr(null, [x, y, z + 0.5], [0, 0, a * (i % 2 ? 1 : -1) + i * 0.5]); sp(L, [0, 0, 0], [0.7, 0.7, 1.0], "#E8B03A", "lisse", undefined, M);
    for (let k = 0; k < 4; k++) { const N = tr(M, [0, 0, 0], [0, 0, (k * PI) / 2]); bx(L, [0, 1.25, 0], [0.4, 2.1, 0.1], "#3A3E48", "lisse", [0, 0.4, 0], N, undefined, false); bx(L, [0, 2.2, 0], [0.4, 0.3, 0.11], "#F2B83A", "lisse", [0, 0.4, 0], N, undefined, false); }
    if (flou > 0.02) cy(L, [0, 0, -0.02], [4.5, 0.03, 4.5], "#C8CCD4", "verre", [PI / 2, 0, 0], M, undefined, false);
  });
}
export const POUBELLE: V3 = [11.05, 0, 5.0];
export function pisteL(): ListeO {
  const L = liste();
  sol(L, 0, -8, 150, 120, "#A39C90", "beton"); for (const [x, z, l, p] of [[-46, -30, 50, 60], [48, -34, 44, 60]]) bx(L, [x, 0.03, z], [l, 0.06, p], "#7E9A56", "herbe", undefined, null, undefined, false);
  for (let i = -7; i < 8; i++) bx(L, [i * 5, 0.012, 9.4], [2.8, 0.024, 0.34], "#E8DDBE", "mat", undefined, null, undefined, false); for (let i = 0; i < 3; i++) bx(L, [0, -0.006, -1 + i * 4], [0.34, 0.06, 4.01], "#E0B23A", "mat", undefined, null, undefined, false); for (let i = 0; i < 22; i++) bx(L, [(alea(i) - 0.5) * 50, 0.008, (alea(i * 3) - 0.6) * 34], [0.06 + 2.4 * alea(i * 5), 0.016, 0.07], "#8A8478", "mat", [0, alea(i * 7) * 3, 0], null, undefined, false);
  avionGeant(L);
  // passerelle
  const n = 15, x0 = -4.0, x1 = -9.7; bx(L, [-3.35, 4.28, -7.2], [1.5, 0.24, 2.0], "#E0B23A", "metal", undefined, null, undefined, "palier");
  for (let i = 0; i < n; i++) { const k = (i + 0.5) / n; bx(L, [x0 + (x1 - x0) * k, 4.4 * (1 - (i + 1) / (n + 0.0)) + 0.14, -7.2], [0.42, 0.16, 1.8], "#D8D2C4", "metal", undefined, null, undefined, "marche"); }
  for (const s of [-1, 1]) { const z = -7.2 + s * 0.98; tube(L, [x0, 4.3, z], [x1, 0.1, z], 0.26, "#E0B23A", "metal"); tube(L, [x0, 5.6, z], [x1, 1.45, z], 0.1, "#F0EADC", "metal"); tube(L, [-2.7, 5.6, z], [x0, 5.6, z], 0.1, "#F0EADC", "metal"); for (let i = 0; i <= 5; i++) { const k = i / 5; tube(L, [x0 + (x1 - x0) * k, 4.3 - 4.2 * k, z], [x0 + (x1 - x0) * k, 5.6 - 4.15 * k, z], 0.07, "#F0EADC", "metal"); } }
  bx(L, [-3.6, 2.1, -7.2], [0.9, 4.1, 1.4], "#5A6472", "metal", undefined, null, undefined, "pied de passerelle"); for (const x of [-3.2, -4.2]) for (const s of [-1, 1]) cy(L, [x, 0.3, -7.2 + s * 0.9], [0.6, 0.2, 0.6], "#26262C", "mat", [PI / 2, 0, 0], null, undefined, false);
  // hangar, tour, manche à air, camion, collines
  bx(L, [-30, 5.2, -36], [20, 10.4, 12], "#B8A88A", "tole", undefined, null, undefined, "hangar"); cy(L, [-30, 10.2, -36], [12.4, 20.4, 7], "#8E5A44", "tole", [0, 0, PI / 2], null, undefined, false); bx(L, [-30, 4.2, -29.9], [13, 8.2, 0.2], "#3A3E48", "mat", undefined, null, undefined, false); for (let i = 0; i < 6; i++) bx(L, [-35.4 + i * 2.16, 9.2, -29.8], [1.5, 0.8, 0.1], "#A8CCE0", "lisse", undefined, null, undefined, false);
  bx(L, [27, 5.5, -32], [4.4, 11, 4.4], "#D8C8A6", "platre", undefined, null, undefined, "tour"); bx(L, [27, 12.1, -32], [6.6, 2.4, 6.6], "#3E6A86", "lisse", undefined, null, undefined, false); bx(L, [27, 13.6, -32], [7.4, 0.6, 7.4], "#C8452E", "tole", undefined, null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [27, 2.4 + i * 2.2, -29.75], [1.2, 1.1, 0.1], "#5A7A92", "lisse", undefined, null, undefined, false);
  bx(L, [42, 3.4, -38], [26, 6.8, 10], "#E0D2B2", "platre", undefined, null, undefined, "aerogare"); for (let i = 0; i < 9; i++) bx(L, [31 + i * 2.7, 3.6, -32.9], [1.9, 3.2, 0.1], "#6A94AE", "lisse", undefined, null, undefined, false); bx(L, [42, 7.1, -37], [28, 0.5, 13], "#C8452E", "tole", undefined, null, undefined, false);
  for (let i = 0; i < 9; i++) sp(L, [-80 + i * 20, -3, -92], [46, 18 + 10 * alea(i * 3), 20], i % 2 ? "#7E9C74" : "#8CA888", "mat");
  bx(L, [18.6, 1.5, -4.6], [5.2, 2.3, 2.3], "#D8A03A", "tole", undefined, null, undefined, "camion"); bx(L, [15.2, 1.35, -4.6], [1.7, 2.0, 2.2], "#C8452E", "tole", undefined, null, undefined, "camion"); bx(L, [14.6, 1.8, -4.6], [0.7, 0.8, 1.9], "#A8CCE0", "lisse", undefined, null, undefined, false); for (const x of [15.2, 17.6, 20.2]) for (const s of [-1, 1]) cy(L, [x, 0.5, -4.6 + s * 1.05], [1.0, 0.34, 1.0], "#26262C", "mat", [PI / 2, 0, 0], null, undefined, false);
  // chariot de valises
  bx(L, [-15.9, 0.62, -10.2], [3.4, 0.16, 1.7], "#7A8088", "metal", undefined, null, undefined, "chariot"); for (const x of [-17.1, -14.7]) for (const s of [-1, 1]) cy(L, [x, 0.28, -10.2 + s * 0.8], [0.56, 0.16, 0.56], "#26262C", "mat", [PI / 2, 0, 0], null, undefined, false); [["#A8683A", 1.2, -17, 0], ["#5A7A92", 1.0, -15.8, 0], ["#8A3A3A", 1.1, -14.8, 0], ["#C8A05A", 1.0, -16.3, 0.82]].forEach(([c, l, x, h]) => valise(L, tr(null, [x as number, 1.62 + (h as number), -10.2]), [l as number, 0.8, 0.5], c as string));
  // corbeille en fil de fer, banc
  const P = POUBELLE; cy(L, [P[0], 0.5, P[2]], [0.86, 1.0, 0.86], "#4A6A5A", "tole", undefined, null, undefined, "corbeille"); cy(L, [P[0], 1.0, P[2]], [0.96, 0.08, 0.96], "#D8D2C4", "metal", undefined, null, undefined, false); cy(L, [P[0], 1.045, P[2]], [0.8, 0.01, 0.8], "#1E221E", "mat", undefined, null, undefined, false); for (let i = 0; i < 5; i++) sp(L, [P[0] + (alea(i) - 0.5) * 0.44, 1.05, P[2] + (alea(i * 3) - 0.5) * 0.44], [0.26, 0.16, 0.24], i % 2 ? "#D8CDB4" : "#C8B088", "papier");
  return L;
}

// ================================================================= La cabine : sièges face à la caméra (+z), allée au milieu
export const RANGS = [0, -2.9, -5.8, -8.7];
export const SIEGES_X = [-3.3, -1.38, 1.38, 3.3];
export function cabineL(orage = false): ListeO {
  const L = liste(), P = orage ? "#8A93A0" : "#E6DCC6", P2 = orage ? "#6E7886" : "#CDBF9F";
  sol(L, 0, -4, 9.4, 20, orage ? "#4A5668" : "#6A8AA0", "laine"); for (let i = 0; i < 4; i++) bx(L, [0, -0.006, -11.5 + i * 5], [1.5, 0.06, 5], orage ? "#7A3A3A" : "#B8503E", "laine", undefined, null, undefined, false);
  for (const s of [-1, 1]) {
    bx(L, [s * 4.6, 1.45, -4], [0.3, 2.9, 20], P, "platre", undefined, null, undefined, "paroi"); bx(L, [s * 4.42, 0.5, -4], [0.08, 1.0, 20], P2, "tissu", undefined, null, undefined, false); bx(L, [s * 4.15, 3.4, -4], [0.24, 1.35, 20], P, "platre", [0, 0, s * 0.62], null, undefined, false); bx(L, [s * 2.3, 4.02, -4], [3.4, 0.2, 20], P, "platre", [0, 0, -s * 0.1], null, undefined, false);
    // porte-bagages en filet, sacs
    bx(L, [s * 3.65, 3.02, -4], [1.15, 0.08, 20], "#8A6A44", "bois", undefined, null, undefined, false); tube(L, [s * 3.08, 3.24, 6], [s * 3.08, 3.24, -14], 0.07, "#D8B45A", "metal"); for (let i = 0; i < 10; i++) tube(L, [s * 3.08, 3.02, 5 - i * 2], [s * 3.08, 3.24, 5 - i * 2], 0.05, "#D8B45A", "metal");
    for (let i = 0; i < 9; i++) if (!(orage && i === 1)) bx(L, [s * 3.62, 3.3, 3.6 - i * 1.75 + 0.3 * alea(i + s)], [0.66, 0.46, 0.9 + 0.3 * alea(i * 3 + s)], ["#A8683A", "#5A7A92", "#8A3A3A", "#C8A05A", "#4A6A4A"][(i + (s > 0 ? 2 : 0)) % 5], i % 3 ? "cuir" : "tissu", undefined, null, undefined, false);
    for (let i = 0; i < 9; i++) { const z = 3.4 - i * 1.75; bx(L, [s * 4.45, 2.0, z], [0.08, 0.92, 0.86], P2, "platre", undefined, null, undefined, false); for (const q of [-1, 1]) bx(L, [s * 4.37, 2.0, z + q * 0.5], [0.06, 1.05, 0.2], orage ? "#5A6A86" : "#E0A04A", "tissu", undefined, null, undefined, false); }
  }
  bx(L, [0, 4.12, -4], [1.5, 0.1, 20], P2, "platre", undefined, null, undefined, false); for (let i = 0; i < 6; i++) { cy(L, [0, 4.04, 3 - i * 2.6], [0.62, 0.08, 0.62], orage ? "#9AA8C0" : "#FFE6B0", "lum", undefined, null, orage ? 0.5 : 1.3, false); }
  // cloison du fond et rideau
  bx(L, [0, 2, -13], [9.4, 4.2, 0.3], P2, "bois", undefined, null, undefined, "cloison"); for (let i = 0; i < 7; i++) bx(L, [-0.72 + i * 0.24, 1.75, -12.78], [0.24, 3.4, 0.14 + 0.06 * (i % 2)], i % 2 ? "#B0503E" : "#C8604A", "tissu", undefined, null, undefined, false);
  RANGS.forEach((z, r) => SIEGES_X.forEach((x, i) => {
    const M = tr(null, [x, 0, z]), c = orage ? "#4E6A7E" : (r + i) % 2 ? "#4E7E8A" : "#5A8A96";
    bx(L, [0, 0.36, 0.04], [1.2, 0.2, 1.0], c, "tissu", undefined, M, undefined, "~siege"); bx(L, [0, 0.14, 0], [1.0, 0.26, 0.7], "#6A7078", "metal", undefined, M, undefined, false); bx(L, [0, 1.12, -0.6], [1.14, 1.5, 0.22], c, "tissu", [-0.08, 0, 0], M, undefined, "~dossier"); bx(L, [0, 1.64, -0.49], [0.76, 0.42, 0.04], "#EDE4D0", "tissu", [-0.08, 0, 0], M, undefined, false);
    for (const s of [-1, 1]) { bx(L, [s * 0.62, 0.86, 0.02], [0.12, 0.09, 0.9], "#8A5A34", "bois", undefined, M, undefined, false); bx(L, [s * 0.62, 0.56, -0.2], [0.1, 0.56, 0.3], "#6A7078", "metal", undefined, M, undefined, false); }
  }));
  return L;
}
/** Hublots : ciel de jour, ou nuit d'orage éclairée par la foudre (`e` 0..1). À dessiner dans `effets`. */
export function hublots(L: ListeO, T: number, orage: boolean, e = 0): void {
  for (const s of [-1, 1]) for (let i = 0; i < 9; i++) {
    const z = 3.4 - i * 1.75; bx(L, [s * 4.405, 2.0, z], [0.03, 0.74, 0.68], orage ? (e > 0.3 ? "#DCE6FF" : "#2A3860") : "#9ACBEC", "lum", undefined, null, orage ? 0.6 + 1.6 * e : 1.0, false);
    if (!orage) { const u = ((T * 0.8 + i * 0.37) % 1.4) - 0.7; if (Math.abs(u) < 0.26) sp(L, [s * 4.39, 1.86 + 0.1 * (i % 3), z + u * 0.7], [0.03, 0.18, 0.36], "#F2F6F8", "mat"); }
    else for (let k = 0; k < 4; k++) { const v = (T * 5 + k * 0.29 + i * 0.7) % 1; bx(L, [s * 4.385, 2.34 - v * 0.68, z - 0.26 + 0.17 * k], [0.02, 0.2, 0.025], "#B8D0F4", "lisse", [0.5, 0, 0], null, undefined, false); }
  }
}

// ================================================================= Le surplus de l'armée
export const COMPTOIR: V3 = [1.25, 1.2, 0.2];
/** Voilure de parachute ouverte, pendue au plafond : 10 fuseaux de toile. */
function voilure(L: ListeO, p: V3, r: number, c1: string, c2: string): void {
  for (let i = 0; i < 12; i++) { const a = (i * PI) / 6, M = tr(null, p, [0, a, 0]), c = i % 2 ? c1 : c2; bx(L, [0, 0.0, r * 0.3], [r * 0.34, 0.05, r * 0.66], c, "tissu", [0.22, 0, 0], M, undefined, false); bx(L, [0, -0.36 * r * 0.55, r * 0.74], [r * 0.5, 0.05, r * 0.46], c, "tissu", [0.85, 0, 0], M, undefined, false); tube(L, [p[0] + Math.sin(a) * r * 0.88, p[1] - r * 0.38, p[2] + Math.cos(a) * r * 0.88], [p[0], p[1] - r * 1.05, p[2]], 0.025, "#E8DCC0", "tissu"); }
}
export function surplusL(): ListeO {
  const L = liste(), casque = (p: V3, c: string) => { sp(L, [p[0], p[1], p[2]], [0.62, 0.52, 0.66], c, "tole"); cy(L, [p[0], p[1] - 0.05, p[2]], [0.72, 0.05, 0.78], nuance(c, 0.86), "tole", undefined, null, undefined, false); };
  sol(L, 0, 0.6, 12, 10, "#8E6A44"); mur(L, [-6, -4], [6, -4], 7.4, { c: "#B7A277", soubassement: { h: 1.2, c: "#6E6A44", k: "bois" }, cadre: "#5A5234", ouv: [{ d: 1.3, l: 1.7, h: 3.5 }] }); mur(L, [6, -4], [6, 5.5], 7.4, { c: "#AC976C" }); mur(L, [-6, 5.5], [-6, -4], 7.4, { c: "#AC976C" });
  // la rue vue par la porte
  bx(L, [-3.85, 1.8, -5.2], [3.2, 3.6, 0.1], "#CFE2EA", "lum", undefined, null, 0.9, false);
  pq(L, [1.45, 4.42, -3.8], [5.6, 1.12], texPochoir(["SURPLUS DE L'ARMÉE"], "#5C6238", "#F2DE9E", 0.2), { rug: 0.9 }); bx(L, [1.45, 4.42, -3.84], [5.8, 1.3, 0.06], "#3E4226", "bois", undefined, null, undefined, false);
  // étagères du fond : casques, gourdes, bottes, couvertures roulées
  for (let e = 0; e < 3; e++) { const y = 0.95 + e * 1.0; bx(L, [2.4, y, -3.4], [6.6, 0.1, 0.9], "#6E4E30", "bois", undefined, null, undefined, "etagere"); for (let i = 0; i < 7; i++) { const x = -0.45 + i * 0.95, q = (i + e * 3) % 5; if (q === 0 || q === 3) casque([x, y + 0.27, -3.35], q ? "#6A7444" : "#5E6A48"); else if (q === 1) { cy(L, [x, y + 0.34, -3.35], [0.46, 0.5, 0.3], "#8A8A58", "tole", undefined, null, undefined, false); cy(L, [x, y + 0.66, -3.35], [0.14, 0.14, 0.14], "#3A3A30", "lisse", undefined, null, undefined, false); } else if (q === 2) for (const s of [-1, 1]) { bx(L, [x + s * 0.17, y + 0.4, -3.4], [0.24, 0.62, 0.26], "#5A3A24", "cuir", undefined, null, undefined, false); bx(L, [x + s * 0.17, y + 0.14, -3.28], [0.25, 0.18, 0.5], "#4A2E1C", "cuir", undefined, null, undefined, false); } else for (let k = 0; k < 3; k++) cy(L, [x, y + 0.2 + (k === 2 ? 0.26 : 0), -3.35 + (k === 2 ? 0 : k * 0.3 - 0.15)], [0.3, 0.76, 0.3], ["#7C8450", "#A89A6A", "#6A7444"][k], "laine", [0, 0, PI / 2], null, undefined, false); } }
  for (const x of [-0.85, 5.65]) bx(L, [x, 1.75, -3.4], [0.12, 3.5, 0.9], "#5E4228", "bois", undefined, null, undefined, "etagere");
  // comptoir vitré le long de z
  bx(L, [COMPTOIR[0], 0.56, 0.2], [1.2, 1.12, 4.0], "#7A5634", "bois", undefined, null, undefined, "comptoir"); bx(L, [COMPTOIR[0], 1.16, 0.2], [1.36, 0.08, 4.2], "#A87A48", "bois", undefined, null, undefined, "comptoir"); for (let i = 0; i < 4; i++) bx(L, [COMPTOIR[0] - 0.62, 0.58, -1.3 + i * 1.0], [0.04, 0.8, 0.84], "#8E6840", "bois", undefined, null, undefined, false); for (let i = 0; i < 4; i++) bx(L, [COMPTOIR[0] + (i - 1.5) * 0.3, 0.58, 2.22], [0.26, 0.9, 0.04], "#8E6840", "bois", undefined, null, undefined, false);
  // caisse enregistreuse, boussoles
  bx(L, [1.3, 1.46, -1.4], [0.76, 0.5, 0.66], "#8A6A3A", "metal", undefined, null, undefined, false); bx(L, [1.3, 1.84, -1.5], [0.7, 0.34, 0.3], "#A8823E", "metal", undefined, null, undefined, false); for (let i = 0; i < 8; i++) sp(L, [1.62, 1.44 + 0.13 * Math.floor(i / 4), -1.62 + (i % 4) * 0.14], [0.07, 0.07, 0.07], "#F0E6CC", "lisse");
  for (let i = 0; i < 2; i++) { cy(L, [1.5, 1.24, 1.5 + i * 0.34], [0.26, 0.08, 0.26], "#C8A24A", "metal", undefined, null, undefined, false); cy(L, [1.5, 1.285, 1.5 + i * 0.34], [0.2, 0.01, 0.2], "#F2EAD2", "papier", undefined, null, undefined, false); }
  // parachutes : un ouvert au plafond, deux sacs pendus
  voilure(L, [-2.2, 5.0, 1.0], 2.5, "#E8DCC0", "#D8803A"); for (const [x, y, z] of [[4.9, 2.6, 1.6], [5.0, 2.7, 3.2]]) parachute(L, tr(null, [x, y, z], [0, PI / 2, 0]), 0.9);
  // filet, jerricans, caisses, mannequin de caisses
  for (let i = 0; i < 9; i++) tube(L, [-5.8, 4.6 - i * 0.32, -3.2], [-5.8, 4.4 - i * 0.32, 1.6], 0.045, "#6A7444", "tissu"); for (let i = 0; i < 12; i++) tube(L, [-5.78, 4.7, -3.1 + i * 0.42], [-5.78, 1.9, -3.2 + i * 0.42], 0.045, "#7C8450", "tissu");
  for (let i = 0; i < 3; i++) { bx(L, [-5.2, 0.6, -2.5 + i * 0.72], [0.9, 1.1, 0.42], i % 2 ? "#7A3A2E" : "#6A7444", "tole", undefined, null, undefined, "jerrican"); bx(L, [-5.2, 1.2, -2.5 + i * 0.72], [0.5, 0.12, 0.16], "#3A3E2A", "tole", undefined, null, undefined, false); }
  bx(L, [-4.9, 0.5, 1.8], [1.5, 1.0, 1.3], "#7C7A4A", "bois", undefined, null, undefined, "caisse"); bx(L, [-4.9, 1.35, 1.9], [1.1, 0.7, 1.0], "#8E8A58", "bois", [0, 0.3, 0], null, undefined, "caisse"); casque([-4.9, 1.95, 1.9], "#6A7444"); carton(L, [4.6, 0, -1.4], [1.2, 0.9, 1.0], 0.2, true);
  suspension(L, [1.2, 4.75, 0.9], 7.4, "#5C6238", 0.9); suspension(L, [-3.6, 3.95, -1.6], 7.4, "#5C6238", 0.7);
  return L;
}

// ================================================================= Rome : le village des athlètes
export const SOCLE = 0.62;
export const MUR_FONTAINE: V3 = [0, 0, -4.4];
function pin(L: ListeO, p: V3, h: number, g: number): void {
  tube(L, p, [p[0] + 0.3 * Math.sin(g), p[1] + h * 0.8, p[2]], 0.42, "#8A5A3C", "bois"); for (let i = 0; i < 9; i++) { const a = i * 2.4 + g, r = i ? h * 0.27 * (0.6 + 0.5 * alea(i + g)) : 0; sp(L, [p[0] + Math.sin(a) * r, p[1] + h * (0.86 + 0.08 * alea(i * 3 + g)), p[2] + Math.cos(a) * r], [h * 0.36, h * 0.17, h * 0.36], nuance("#4E8A46", 0.86 + 0.3 * alea(i * 5 + g)), "herbe"); }
}
export function villageL(): ListeO {
  const L = liste();
  sol(L, 0, -10, 110, 80, "#CDB98E", "pave"); for (const [x, z, l, p] of [[-15, -8, 14, 14], [15, -8, 14, 14]]) { bx(L, [x, 0.06, z], [l, 0.12, p], "#86A65A", "herbe", undefined, null, undefined, false); }
  // pavillons sur pilotis, balcons, volets
  [[-17, -23, 17, "#E0A56E"], [3.5, -28, 20, "#E8CB98"], [24, -22, 16, "#D98E62"]].forEach(([x, z, l, c], b) => {
    const X = x as number, Z = z as number, W = l as number, C = c as string; for (let e = 0; e < 3; e++) { bx(L, [X, 3.9 + e * 2.7, Z], [W, 2.5, 6], e % 2 ? nuance(C, 1.05) : C, "platre", undefined, null, undefined, e ? false : "pavillon"); bx(L, [X, 5.24 + e * 2.7, Z + 0.3], [W + 0.6, 0.22, 7.2], "#EFE4CC", "beton", undefined, null, undefined, false); for (let i = 0; i < Math.floor(W / 2.2); i++) { const u = X - W / 2 + 1.3 + i * 2.2; bx(L, [u, 3.9 + e * 2.7, Z + 3.03], [1.0, 1.5, 0.08], "#5E8AA4", "lisse", undefined, null, undefined, false); for (const s of [-1, 1]) bx(L, [u + s * 0.68, 3.9 + e * 2.7, Z + 3.06], [0.32, 1.56, 0.1], ["#3E7A5A", "#B8503A", "#3E6A92"][b], "bois", undefined, null, undefined, false); if ((i + e) % 2) { bx(L, [u, 3.2 + e * 2.7, Z + 3.7], [1.8, 0.7, 0.08], "#F0E2C4", "tole", undefined, null, undefined, false); if (alea(i * 3 + e + b) > 0.45) bx(L, [u - 0.2, 3.1 + e * 2.7, Z + 3.78], [0.7, 0.9, 0.05], ["#E8C04A", "#C8503A", "#4A9AA8", "#EFE4CC"][(i + e) % 4], "tissu", undefined, null, undefined, false); } } }
    for (let i = 0; i < 6; i++) bx(L, [X - W / 2 + 0.8 + (i * (W - 1.6)) / 5, 1.3, Z + 2.2], [0.5, 2.7, 0.5], "#EFE4CC", "beton", undefined, null, undefined, "pilotis"); bx(L, [X, 11.4, Z], [W - 6, 1.2, 3], nuance(C, 0.9), "platre", undefined, null, undefined, false);
  });
  pin(L, [-9.5, 0, -14.5], 8.5, 1); pin(L, [11.5, 0, -15.5], 9.5, 2.4); pin(L, [-24, 0, -14], 8, 3); pin(L, [22, 0, -12], 7.5, 5); for (const [x, z, h] of [[-12.6, -18, 7.5], [-6.6, -20, 8.6], [7.2, -21, 8.2], [15.8, -18, 7.2], [-20, -17, 8]]) for (let i = 0; i < 4; i++) bx(L, [x, 0.6 + h * (0.14 + i * 0.24), z], [1.3 - i * 0.26, h * 0.26, 1.3 - i * 0.26], nuance("#3C6E44", 0.9 + 0.08 * i), "herbe", [0, i * 0.4, 0], null, undefined, false);
  // fontaine ronde et sa margelle : l'estrade du maire
  const F = MUR_FONTAINE; cy(L, [0, 0.31, F[2] - 1.9], [6.4, 0.62, 6.4], "#D8C6A2", "pierre", undefined, null, undefined, "margelle"); cy(L, [0, 0.63, F[2] - 1.9], [4.9, 0.03, 4.9], "#5AA8C4", "lisse", undefined, null, undefined, false); cy(L, [0, 1.1, F[2] - 1.9], [0.8, 1.6, 0.8], "#E4D4B2", "pierre", undefined, null, undefined, "vasque"); cy(L, [0, 1.95, F[2] - 1.9], [2.4, 0.26, 2.4], "#D8C6A2", "pierre", undefined, null, undefined, "vasque"); sp(L, [0, 2.2, F[2] - 1.9], [0.5, 0.6, 0.5], "#E4D4B2", "pierre");
  // mâts et fanions unis, sans pays
  const M: V3[] = [[-8.6, 6.4, -9], [-3, 7.2, -11.5], [3.4, 7.2, -11.5], [9, 6.4, -9]]; for (const q of M) { cy(L, [q[0], q[1] / 2, q[2]], [0.16, q[1], 0.16], "#EFE8D8", "metal", undefined, null, undefined, "mat"); sp(L, q, [0.32, 0.32, 0.32], "#E8B84A", "metal"); }
  for (let k = 0; k < 3; k++) cable(L, M[k], M[k + 1], 0.9, 0.03, "#EFE8D8", 9).slice(1, -1).forEach((q, i) => bx(L, [q[0], q[1] - 0.34, q[2]], [0.44, 0.6, 0.03], ["#E8503A", "#F2B83A", "#3E9A8A", "#F0E6D0", "#8A5AA8", "#4A8AC8"][(i + k * 2) % 6], "tissu", [0, 0, 0.05 * (i - 4)], null, undefined, false));
  // bancs, massifs, vélo de facteur
  banc(L, repere([-6.4, 0, -5.4], 0.5)); banc(L, repere([6.6, 0, -5.6], -0.5)); for (const s of [-1, 1]) { bx(L, [s * 5.4, 0.3, -8.6], [2.4, 0.6, 0.9], "#C8875A", "pierre", undefined, null, undefined, "jardiniere"); for (let i = 0; i < 14; i++) sp(L, [s * 5.4 + (alea(i) - 0.5) * 2.1, 0.78 + 0.16 * alea(i * 3), -8.6 + (alea(i * 5) - 0.5) * 0.6], [0.34, 0.3, 0.34], ["#E8503A", "#F2B83A", "#5E9A46", "#F0E6D0", "#5E9A46"][i % 5], "herbe"); }
  return L;
}
void etagere; void cadre;

/** Humour-pouce — LE SALON (table devant, table poussée, après le parc), LE PARC du dimanche, LA VITRINE des pouces levés. PUR. */
import { memoLieu } from "../atelier/Scene";
import type { M4 } from "../fleurs/poses";
import { arbre, banc, bx, cadre, cy, etagere, fenetre, lampadaire, liste, nuance, pq, repere, sol, sp, suspension, table, tapis, touffes, tube, type Fam, type ListeO } from "./outils";
import { ARBRE, BANC, CAL, CAN, HA, H_BANC, PI, PLAF, PO, SAL, TB, TB2, XC, XD, alea, tr, type V3 } from "./histoire";
import { CORAIL, CREME, JAUNE } from "./styles";
import { enseigne } from "./petits";
import { texBlanc, texMois, texPapier, texTableau, texToile } from "./toile";

const N = false as const, SOUB = 1.15, TU = 2.42, MUR = "#1E7E84", BOISERIE = "#135A66";
const B0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => bx(L, p, s, c, k, r, M, lum, N);
const C0 = (L: ListeO, p: V3, s: V3, c: string, k: Fam = "mat", M: M4 | null = null, r?: V3, lum?: number): void => cy(L, p, s, c, k, r, M, lum, N);

/** Pan de mur tapissé sur 11 u ; `bas` : au-dessus d'une ouverture. */
function pan(L: ListeO, p: V3, ry: number, l: number, bas = 0): void {
  const M = tr(null, p, [0, ry, 0]), ep = 0.3, h0 = bas || SOUB, n = Math.max(1, Math.ceil(l / 5.5));
  if (!bas) bx(L, [l / 2, SOUB / 2, -ep / 2], [l, SOUB, ep], BOISERIE, "bois", undefined, M, undefined, "mur");
  bx(L, [l / 2, (h0 + PLAF) / 2, -ep / 2 - 0.02], [l, PLAF - h0, ep], MUR, "platre", undefined, M, undefined, "mur");
  for (let i = 0; i < n; i++) { const w = l / n, x = (i + 0.5) * w; if (!bas) { B0(L, [x, 0.13, 0.03], [w, 0.26, 0.08], CREME, "bois", M); B0(L, [x, SOUB, 0.03], [w, 0.1, 0.1], CREME, "bois", M); } B0(L, [x, PLAF - 0.14, 0.05], [w, 0.28, 0.14], CREME, "platre", M); }
  if (!bas) { const q = Math.max(1, Math.round(l / 1.25)), w = l / q; for (let i = 0; i < q; i++) B0(L, [(i + 0.5) * w, 0.69, 0.012], [w - 0.22, 0.62, 0.05], nuance(BOISERIE, 1.3), "bois", M); }
  const hh = PLAF - 0.28 - h0, e = hh / Math.max(1, Math.round(hh / TU)), q = Math.max(1, Math.round(l / e)), w = l / q, tx = texPapier(MUR, "#4FB8A8", "#FFD98A");
  for (let i = 0; i < q; i++) for (let j = 0; j < Math.round(hh / e); j++) pq(L, [(i + 0.5) * w, h0 + (j + 0.5) * e, 0.004], [w, e], tx, { M, rug: 0.92 });
}
/** Le canapé corail d'Ambre. */
function canape(L: ListeO): void {
  const l = CAN.l, pr = CAN.av - CAN.ar, zc = (CAN.av + CAN.ar) / 2, f = nuance(CORAIL, 0.86); bx(L, [XC, 0.18, zc], [l, 0.22, pr], f, "tissu", undefined, null, undefined, "canape");
  for (const s of [-1, 1]) { bx(L, [XC + (s * l) / 4, 0.34, (CAN.av + CAN.dos) / 2 + 0.01], [l / 2 - 0.02, 0.12, CAN.av - CAN.dos + 0.02], CORAIL, "tissu", undefined, null, undefined, "~assise"); bx(L, [XC + (s * l) / 4, 0.86, CAN.dos - 0.17], [l / 2 - 0.02, 0.92, 0.34], CORAIL, "tissu", undefined, null, undefined, "~dossier"); bx(L, [XC + s * (l / 2 + 0.17), 0.5, zc + 0.02], [0.36, 0.84, pr + 0.06], CORAIL, "tissu", undefined, null, undefined, "accoudoir"); C0(L, [XC + s * (l / 2 + 0.17), 0.9, zc + 0.02], [0.42, pr + 0.08, 0.42], nuance(CORAIL, 1.06), "tissu", null, [PI / 2, 0, 0]); for (const z of [CAN.av - 0.1, CAN.ar + 0.1]) C0(L, [XC + s * (l / 2), 0.05, z], [0.12, 0.1, 0.12], "#6A3A1E", "bois"); }
  B0(L, [XC, 0.8, CAN.ar + 0.02], [l + 0.1, 1.0, 0.1], f, "tissu"); B0(L, [XC - 1.36, 0.72, CAN.dos + 0.14], [0.6, 0.6, 0.2], JAUNE, "tissu", null, [-0.2, 0.25, 0.12]); B0(L, [XC + 1.4, 0.72, CAN.dos + 0.14], [0.6, 0.6, 0.2], "#28B8C8", "tissu", null, [-0.2, -0.25, -0.1]);
}
/** Le grand tapis : des taches de couleur, comme des cailloux dans un ruisseau. */
function tapisRond(L: ListeO): void {
  const z = 1.0; B0(L, [XC, 0.012, z], [6.2, 0.03, 4.9], "#FFF1DA", "laine"); for (const s of [-1, 1]) { B0(L, [XC + s * 3.0, 0.016, z], [0.22, 0.034, 4.9], "#FF7A14", "laine"); B0(L, [XC, 0.016, z + s * 2.36], [6.2, 0.034, 0.2], "#FF7A14", "laine"); }
  const Q = ["#FFC93C", "#28B8C8", "#FF8FB4", "#FF7A14", "#8A5AD0", "#7ACB3A"]; for (const [i, x, d, l, p] of [[0, -1.9, -0.7, 1.7, 1.2], [1, -0.2, -0.5, 1.5, 1.1], [2, 1.7, -0.6, 1.8, 1.3], [3, -2.2, 0.8, 1.3, 1.1], [4, -0.8, 0.85, 1.3, 1.0], [0, 0.75, 0.75, 1.6, 1.2], [1, 2.3, 0.95, 1.1, 1.2], [2, -1.5, 1.85, 1.6, 0.8], [5, 0.2, 1.8, 1.5, 0.8], [3, 1.9, 1.95, 1.2, 0.7]] as const) { C0(L, [XC + x, 0.022, z + d], [l, 0.03, p], Q[i], "laine"); C0(L, [XC + x + 0.05, 0.026, z + d], [l * 0.55, 0.032, p * 0.5], nuance(Q[i], 1.18), "laine"); }
}
/** Ce qui traîne : ses chaussons, du pop-corn, des livres jamais ouverts, une balle. */
function bazar(L: ListeO, ou: string): void {
  const dv = ou === "salon", bol = (x: number, z: number, y = 0.03): void => { C0(L, [x, y + 0.11, z], [0.46, 0.2, 0.46], "#E3202B", "lisse"); C0(L, [x, y + 0.2, z], [0.52, 0.05, 0.52], "#FFFFFF", "lisse"); for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.2 * Math.sqrt(alea(i)); sp(L, [x + r * Math.sin(a), y + 0.25 + 0.06 * alea(i * 3), z + r * Math.cos(a)], [0.12, 0.1, 0.12], i % 3 ? "#FFF1C8" : "#FFE08A", "neige"); } for (let i = 0; i < 5; i++) sp(L, [x + 0.34 + 0.16 * alea(i), y + 0.03, z + 0.4 * (alea(i * 7) - 0.3)], [0.1, 0.07, 0.1], "#FFF1C8", "neige"); };
  const lapin = (x: number, z: number, ry: number): void => { const M = tr(null, [x, 0.03, z], [0, ry, 0]); for (const s of [-1, 1]) { B0(L, [s * 0.17, 0.05, 0], [0.24, 0.1, 0.5], "#FF8FB4", "laine", M); sp(L, [s * 0.17, 0.13, 0.12], [0.27, 0.2, 0.3], "#FF8FB4", "laine", undefined, M); for (const q of [-1, 1]) { sp(L, [s * 0.17 + q * 0.06, 0.27, 0.08], [0.07, 0.22, 0.05], "#FFC1D4", "laine", [-0.3, 0, -q * 0.2], M); sp(L, [s * 0.17 + q * 0.055, 0.15, 0.26], [0.035, 0.035, 0.03], "#23202E", "lisse", undefined, M); } } };
  const livres = (x: number, z: number, n: number, g: number, y = 0.03): void => { for (let i = 0; i < n; i++) B0(L, [x + 0.05 * (alea(g + i) - 0.5), y + 0.045 + i * 0.09, z], [0.56, 0.085, 0.42], ["#2F6FE0", "#FFC81E", "#1FA84C", "#E8336F", "#8A5AD0"][(i + g) % 5], "papier", null, [0, 0.5 * (alea(g + i * 3) - 0.5), 0]); };
  if (dv) { const y = TB.h; C0(L, [TB.x - 1.08, y + 0.14, 0.72], [0.24, 0.28, 0.24], "#28B8C8", "lisse"); C0(L, [TB.x - 1.08, y + 0.275, 0.72], [0.2, 0.02, 0.2], "#6A3A1E", "lisse"); B0(L, [TB.x - 0.62, y + 0.03, 0.8], [0.16, 0.06, 0.46], "#23202E", "lisse", null, [0, 0.5, 0]); for (let i = 0; i < 4; i++) sp(L, [TB.x - 0.66 + 0.03 * i, y + 0.065, 0.72 + 0.05 * i], [0.04, 0.02, 0.04], ["#E3202B", "#FFC81E", "#7ACB3A", "#FFFFFF"][i], "lisse"); lapin(XC + 0.75, 1.85, 0.3); bol(XC - 0.9, 1.85); livres(XC + 1.75, 1.35, 4, 1); livres(TB.x - 1.05, -0.62, 3, 4, y); }
  else { lapin(XC + 0.85, 0.5, 0.4); bol(XC - 1.05, 0.42); livres(XC + 1.6, 1.15, 4, 1); sp(L, [XC - 0.35, 0.24, 1.5], [0.44, 0.44, 0.44], "#2F6FE0", "lisse"); C0(L, [XC - 0.35, 0.24, 1.5], [0.45, 0.08, 0.45], "#FFFFFF", "lisse", null, [0.5, 0, 0.4]); livres(XC - 1.75, 1.3, 3, 3); C0(L, [XC + 1.6, 0.52, 1.15], [0.24, 0.24, 0.24], "#28B8C8", "lisse"); }
}
/** Derrière la porte : un bout de parc, plein de lumière. */
function dehors(L: ListeO): void {
  const z0 = SAL.zf - 0.3, z1 = -12; bx(L, [XD, -0.17, (z0 + z1) / 2], [12, 0.3, z0 - z1], "#7ACB4A", "herbe", undefined, null, undefined, "sol"); B0(L, [XD, -0.01, (z0 + z1) / 2], [1.7, 0.03, z0 - z1], "#FFE3A8", "beton"); bx(L, [XD, 4.2, z1], [14, 9, 0.2], "#8FD8FF", "lum", undefined, null, 1.0, N);
  for (let i = 0; i < 5; i++) sp(L, [XD - 4.6 + i * 2.3, 0.1, z1 + 0.6], [3.2, 2.2 + 0.8 * alea(i), 1], ["#5AB84A", "#7ACB4A"][i % 2], "herbe"); for (const s of [-1, 1]) { C0(L, [XD + s * 1.35, 0.9, -8.4], [0.24, 1.8, 0.24], "#8A5A34", "bois"); for (let k = 0; k < 4; k++) sp(L, [XD + s * (1.35 + 0.3 * Math.sin(k * 2)), 2.1 + 0.42 * k, -8.4 + 0.2 * Math.cos(k * 3)], [1.3 - 0.12 * k, 1.1, 1.2], ["#4EB83A", "#6CD04A"][k % 2], "herbe"); }
  for (const [x, y, s] of [[-0.5, 3.0, 1], [0.7, 3.6, 0.7]] as const) for (let k = 0; k < 3; k++) sp(L, [XD + x + (k - 1) * 0.42 * s, y + (k % 2) * 0.12, z1 + 0.5], [0.8 * s, 0.5 * s, 0.3], "#FFFFFF", "lum", undefined, null, 1.05);
}
function salon(ou: string): ListeO {
  const L = liste(), w = SAL.x1 - SAL.x0, l = SAL.z1 - SAL.zf; pan(L, [SAL.x0, 0, SAL.z1], PI / 2, l); pan(L, [SAL.x1, 0, SAL.zf], -PI / 2, l); pan(L, [SAL.x0, 0, SAL.zf], 0, PO.x0 - SAL.x0); pan(L, [PO.x1, 0, SAL.zf], 0, SAL.x1 - PO.x1); pan(L, [PO.x0, 0, SAL.zf], 0, PO.x1 - PO.x0, PO.h);
  sol(L, 0, (SAL.zf + SAL.z1) / 2, w + 0.6, l + 0.6, "#E0A25A", "parquet"); bx(L, [0, PLAF + 0.1, (SAL.zf + SAL.z1) / 2 - 3], [w + 0.9, 0.2, l + 8], "#FFF6E6", "sans", undefined, null, undefined, N); dehors(L);
  for (const x of [PO.x0 - 0.09, PO.x1 + 0.09]) bx(L, [x, PO.h / 2 + 0.05, SAL.zf - 0.02], [0.2, PO.h + 0.1, 0.44], CREME, "bois", undefined, null, undefined, "cadre"); bx(L, [XD, PO.h + 0.09, SAL.zf - 0.02], [PO.x1 - PO.x0 + 0.38, 0.2, 0.46], CREME, "bois", undefined, null, undefined, "cadre"); B0(L, [XD, 0.03, SAL.zf + 0.62], [1.4, 0.05, 0.8], "#E8336F", "laine");
  tapisRond(L); canape(L); bazar(L, ou);
  if (ou === "salon") table(L, repere([TB.x, 0, TB.z]), [TB.l, TB.h, TB.p], "#A8632E", "bois"); else table(L, repere(TB2), [TB.l, TB.h, TB.p], "#A8632E", "bois");
  // la fenêtre : rideaux tirés avant, ouverts après
  fenetre(L, [-4.7, 3.0, SAL.zf + 0.04], 0, 1.7, 2.1, { dehors: "#9FE0FF", lum: 1.05, rideau: ou === "salonC" ? "#FF9E1B" : undefined }); tube(L, [-5.95, 4.35, SAL.zf + 0.2], [-3.45, 4.35, SAL.zf + 0.2], 0.07, "#FFC81E", "metal");
  if (ou !== "salonC") for (let i = 0; i < 12; i++) B0(L, [-5.8 + i * 0.2, 2.95, SAL.zf + 0.2 + 0.03 * (i % 2)], [0.22, 2.75, 0.07], i % 2 ? "#FF9E1B" : "#F08A10", "tissu");
  // murs : deux tableaux (des paysages que personne ne regarde), le calendrier resté en juillet
  cadre(L, [0.55, 3.15, SAL.zf + 0.02], 0, [1.0, 1.24], texTableau(1), JAUNE, 0.03); cadre(L, [4.75, 3.2, SAL.zf + 0.02], 0, [1.1, 1.36], texTableau(0), CORAIL, -0.03); cadre(L, [-1.0, 3.55, SAL.zf + 0.02], 0, [0.78, 0.96], texTableau(2), "#FFFFFF", -0.02);
  { const [x, y, z] = CAL; B0(L, [x, y, z], [1.28, 1.58, 0.05], "#FFFFFF", "papier"); pq(L, [x, y, z + 0.03], [1.22, 1.487], texMois(), { rug: 0.9 }); for (const s of [-1, 1]) C0(L, [x + s * 0.34, y + 0.78, z + 0.04], [0.07, 0.16, 0.07], "#D8DEE8", "metal"); if (ou !== "salonC") pq(L, [x + 0.3, y + 0.45, z + 0.06], [0.95, 0.95], texToile(), { alpha: true, rug: 0.9, r: [0, 0, -PI / 2] }); }
  // à droite : un banc à chaussures, un portemanteau ; contre le mur : la bibliothèque
  bx(L, [4.85, 0.24, SAL.zf + 0.42], [1.7, 0.48, 0.6], "#FFC81E", "bois", undefined, null, undefined, "banquette"); B0(L, [4.85, 0.52, SAL.zf + 0.42], [1.66, 0.1, 0.58], "#E8336F", "tissu"); for (const [x, c] of [[4.45, "#28B8C8"], [5.1, "#FFFFFF"]] as const) for (const s of [0, 0.22]) B0(L, [x + s, 0.07, SAL.zf + 0.95], [0.17, 0.13, 0.4], c, "cuir");
  etagere(L, repere([SAL.x1 - 0.34, 0, 0.4], -PI / 2), [2.6, 3.6, 0.6], 3, "#A8632E"); etagere(L, repere([SAL.x0 + 0.34, 0, 5.2], PI / 2), [2.6, 3.6, 0.6], 8, "#A8632E");
  for (const [x, y, z, c] of [[XC, 5.7, 0.4, "#FF7A14"], [3.4, 5.4, 0.8, "#FFC81E"]] as const) { suspension(L, [x, y, z], PLAF, c, 1); C0(L, [x, PLAF - 0.04, z], [0.34, 0.08, 0.34], CREME, "metal"); }
  return L;
}

// ------------------------------------------------------------------ Le parc
/** Les grosses touffes du grand arbre : centre (depuis le pied), diamètre. */
export const TOUFFES: Array<[V3, number]> = Array.from({ length: 24 }, (_, i) => { const a = i * 2.4, q = i / 23, r = HA * (0.34 - 0.2 * q) * (0.55 + 0.45 * alea(i * 3)) * (i ? 1 : 0); return [[Math.sin(a) * r, HA * (0.5 + 0.44 * q) + 0.4 * alea(i * 7), Math.cos(a) * r] as V3, HA * (0.27 - 0.08 * q)] as [V3, number]; });
export const VERTS = ["#3FA83A", "#5BC44A", "#7AD65A", "#2F9440", "#A4E05A"];
function grandArbre(L: ListeO): void {
  const [x, , z] = ARBRE, tc = "#9A6236"; bx(L, [x, HA * 0.24, z], [0.8, HA * 0.48, 0.8], tc, "bois", [0, 0.5, 0], null, undefined, "tronc"); for (let i = 0; i < 9; i++) C0(L, [x, HA * 0.05 * (i + 0.5), z], [1.3 - 0.06 * i + (i ? 0 : 0.35), HA * 0.052, 1.3 - 0.06 * i + (i ? 0 : 0.35)], nuance(tc, 0.94 + 0.05 * (i % 3)), "bois");
  for (let i = 0; i < 6; i++) { const a = i * 1.05 + 0.3; tube(L, [x + Math.sin(a) * 0.4, 0.5, z + Math.cos(a) * 0.4], [x + Math.sin(a) * 1.5, 0.02, z + Math.cos(a) * 1.5], 0.34, tc, "bois"); } for (let i = 0; i < 8; i++) { const [c] = TOUFFES[i * 2 + 2]; tube(L, [x, HA * (0.34 + 0.02 * i), z], [x + c[0], c[1], z + c[2]], 0.34 - 0.02 * i, tc, "bois"); }
  TOUFFES.forEach(([c, s], i) => sp(L, [x + c[0], c[1], z + c[2]], [s, s * 0.8, s], VERTS[i % 4], "herbe"));
  // des feuilles par centaines, posées sur les touffes
  for (let i = 0; i < 620; i++) { const [c, s] = TOUFFES[i % 24], a = i * 2.39996, b = Math.acos(1 - 2 * alea(i * 3)), r = s * 0.5; const p: V3 = [x + c[0] + Math.sin(b) * Math.sin(a) * r, c[1] + Math.cos(b) * r * 0.8, z + c[2] + Math.sin(b) * Math.cos(a) * r]; B0(L, p, [0.24, 0.05, 0.42], VERTS[i % 5], "sans", null, [b - 0.6, a, alea(i) * 2]); }
}
/** Le chemin de sable. */
export const CHEMIN: Array<[number, number]> = [[0.4, 14], [0.4, 8], [0.7, 3], [0.2, -1.5], [2.4, -5.5], [2.8, -10], [-0.5, -14.5], [-6, -17], [-12, -15], [-17, -9], [-24, -7]];
function parc(): ListeO {
  const L = liste(); sol(L, 0, -30, 220, 200, "#6CC24A", "herbe"); for (let i = 0; i < 26; i++) { const x = (alea(i) - 0.5) * 60, z = 10 - alea(i * 3) * 50, s = 5 + 8 * alea(i * 5); C0(L, [x, 0.004 + 0.0006 * i, z], [s, 0.01, s * 0.7], ["#7ACF50", "#62B844", "#88D858"][i % 3], "herbe"); }
  for (let i = 1; i < CHEMIN.length; i++) { const [a, b] = [CHEMIN[i - 1], CHEMIN[i]], n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3), ry = Math.atan2(b[0] - a[0], b[1] - a[1]); for (let k = 0; k < n; k++) { const q = (k + 0.5) / n, l = Math.hypot(b[0] - a[0], b[1] - a[1]) / n; B0(L, [a[0] + (b[0] - a[0]) * q, 0.03, a[1] + (b[1] - a[1]) * q], [2.0, 0.05, l + 0.02], "#FFE0A0", "beton", null, [0, ry, 0]); } C0(L, [b[0], 0.031, b[1]], [2.0, 0.05, 2.0], "#FFE0A0", "beton"); }
  grandArbre(L); const P: Array<[number, number, number]> = [[-9, -4.5, 6], [8.5, -7, 6.6], [12.5, -2, 5.4], [-13, 1.5, 6.4], [13, -17, 7], [5.5, -21, 6.2], [-8, -23, 7.4], [-16, -20, 6.6], [18, -10, 7], [-20, -13, 7.2], [0, -27, 6.8], [10, -28, 7.6], [21, -23, 7], [-25, -2, 7], [15.5, 5, 6]];
  P.forEach(([x, z, h], i) => { arbre(L, [x, 0, z], h, 0, { c: ["#58B840", "#7ACB3A", "#3F9E46"][i % 3], tronc: "#9A6236", g: i }); sp(L, [x, h * 0.78, z], [h * 0.62, h * 0.5, h * 0.62], ["#4EAE3C", "#6CC23A", "#3A9444"][i % 3], "herbe"); });
  // l'étang et ses canards
  cy(L, [9.5, 0.012, -14.5], [10.5, 0.05, 7.5], "#E8DCC0", "beton", undefined, null, undefined, N); cy(L, [9.5, 0.03, -14.5], [9.8, 0.05, 6.8], "#3FB8E8", "lisse", undefined, null, undefined, N); for (let i = 0; i < 5; i++) { const x = 7 + i * 1.3, z = -14.6 + 1.6 * Math.sin(i * 2), Q = tr(null, [x, 0.08, z], [0, i * 1.4, 0]); sp(L, [0, 0.12, 0], [0.4, 0.3, 0.6], i % 2 ? "#FFFFFF" : "#FFC81E", "mat", undefined, Q); sp(L, [0, 0.38, 0.24], [0.24, 0.24, 0.24], i % 2 ? "#FFFFFF" : "#FFC81E", "mat", undefined, Q); B0(L, [0, 0.36, 0.4], [0.12, 0.06, 0.16], "#FF7A14", "mat", Q); }
  // le banc, la corbeille, le lampadaire ; le chariot de glaces
  banc(L, repere(BANC), 2.8, "#E0823A", H_BANC); banc(L, repere([-4.2, 0, 0.4], 0.5), 2.4, "#E0823A", H_BANC); banc(L, repere([6.0, 0, -9.6], 0.2), 2.4, "#E0823A", H_BANC); lampadaire(L, [5.6, 0, 1.2], -PI / 2, 0, 5.2); lampadaire(L, [-6.4, 0, -2.2], PI / 2, 0, 5.2); chariot(L);
  // fleurs, herbes, collines, ville au loin, nuages
  touffes(L, 0, 0, 22, 12, 90, 0, "#4EAE3C"); for (let i = 0; i < 90; i++) { const x = (alea(i * 11) - 0.5) * 24, z = 5 - alea(i * 13) * 20; if (Math.abs(x - 1) < 2.2) continue; C0(L, [x, 0.12, z], [0.025, 0.24, 0.025], "#3A8A3A"); sp(L, [x, 0.26, z], [0.15, 0.1, 0.15], ["#FFFFFF", "#FF5FA2", "#FFC81E", "#FF7A14", "#8A5AD0"][i % 5], "sans"); }
  for (let i = 0; i < 13; i++) sp(L, [-72 + i * 12, -2, -62 - 12 * alea(i)], [30, 15 + 10 * alea(i * 3), 20], ["#7CC86A", "#93D67A", "#68B860"][i % 3], "sans");
  for (let i = 0; i < 26; i++) { const x = -52 + i * 4.1, h = 4 + 9 * alea(i * 5); B0(L, [x, h / 2, -50 - 4 * alea(i)], [3.2, h, 3], ["#F6C8A0", "#F2A08A", "#FFE0B0", "#B8D8E8", "#E8B8C8"][i % 5], "sans"); for (let k = 0; k < Math.floor(h / 1.7); k++) for (const s of [-1, 0, 1]) B0(L, [x + s * 0.9, 1.4 + k * 1.6, -48.4 - 4 * alea(i)], [0.5, 0.8, 0.1], "#6A8AA8", "sans"); }
  NUAGES.forEach(([p, s], i) => nuage(L, p, s, i)); return L;
}
export const NUAGES: Array<[V3, number]> = [[[-15, 21, -44], 5], [[14, 25, -46], 6.4], [[0, 31, -50], 7.4], [[-30, 27, -48], 6], [[31, 22, -48], 5.6], [[6, 18, -52], 4.4]];
export function nuage(L: ListeO, p: V3, s: number, g = 0): void { for (let k = 0; k < 9; k++) { const x = (k - 4) * 0.3, e = 0.95 - 0.13 * Math.abs(k - 4); sp(L, [p[0] + x * s, p[1] + 0.16 * s * alea(g + k * 3) + 0.12 * s * e, p[2] + 0.2 * s * (alea(g + k) - 0.5)], [e * s * 0.72, e * s * 0.6, s * 0.5], "#FFFFFF", "sans"); } B0(L, [p[0], p[1] - 0.05 * s, p[2]], [2.3 * s, 0.16 * s, 0.4 * s], "#F4F8FF", "sans"); }
function chariot(L: ListeO): void {
  const Q = repere([7.4, 0, -1.6], -0.45); bx(L, [0, 0.85, 0], [2.2, 1.0, 1.1], "#FF8FB4", "lisse", undefined, Q, undefined, "chariot"); for (let i = 0; i < 6; i++) B0(L, [-0.92 + i * 0.37, 0.85, 0.56], [0.18, 1.0, 0.02], "#FFFFFF", "lisse", Q); for (const s of [-1, 1]) { C0(L, [s * 0.75, 0.32, 0.6], [0.64, 0.1, 0.64], "#5A3A2A", "lisse", Q, [PI / 2, 0, 0]); C0(L, [s * 0.75, 0.32, 0.62], [0.3, 0.12, 0.3], JAUNE, "lisse", Q, [PI / 2, 0, 0]); C0(L, [s * 1.0, 2.0, 0], [0.07, 1.4, 0.07], "#FFFFFF", "metal", Q); }
  for (let i = 0; i < 8; i++) B0(L, [-1.12 + i * 0.32, 2.76, 0.05], [0.31, 0.1, 1.5], i % 2 ? "#FFFFFF" : "#E8336F", "tissu", Q, [0.14, 0, 0]); enseigne(L, tr(Q, [0, 3.2, 0.3]), [2.2, 0.62], "GLACES", "#FFF1DA", "#E8336F", "#28B8C8"); for (let i = 0; i < 4; i++) { C0(L, [-0.7 + i * 0.46, 1.42, 0.1], [0.36, 0.16, 0.36], "#E8EEF6", "metal", Q); sp(L, [-0.7 + i * 0.46, 1.52, 0.1], [0.3, 0.22, 0.3], ["#FF8FB4", "#FFF1C8", "#7FE0B8", "#8A4A2A"][i], "neige", undefined, Q); }
}

// ------------------------------------------------------------------ La vitrine du dimanche
export const VIT = { l: 1.52, h: 1.2, y: [5.35, 4.15, 2.95], haut: 7.02, z: 0 };
export const caseDe = (i: number): V3 => (i >= 9 ? [0, VIT.haut, 0] : [((i % 3) - 1) * VIT.l, VIT.y[Math.floor(i / 3)], 0]);
export const FONDS = ["#8FD8FF", "#FFC81E", "#FF8FB4", "#28B8C8", "#7ACB3A", "#8A5AD0", "#FF7A14", "#BFE4FF", "#E8336F"];
function vitrine(): ListeO {
  const L = liste(), b = "#A8632E"; pan(L, [-9, 0, -1.4], 0, 18); sol(L, 0, 5, 22, 13, "#E0A25A", "parquet"); tapis(L, [0, 0, 1.6], [6.4, 3], "#E8336F", "#FFC1D4"); const w = 3 * VIT.l + 0.24, y0 = VIT.y[2], y1 = VIT.y[0] + VIT.h;
  bx(L, [0, y0 / 2 + 0.02, -0.1], [w, y0 - 0.1, 1.3], b, "bois", undefined, null, undefined, "meuble"); for (const s of [-1, 1]) { B0(L, [s * w * 0.25, 1.52, 0.57], [w / 2 - 0.2, 2.3, 0.08], nuance(b, 1.18), "bois"); sp(L, [s * 0.2, 1.6, 0.66], [0.17, 0.17, 0.17], JAUNE, "metal"); for (const x of [-1, 1]) C0(L, [s * w * 0.42, 0.05, 0.4], [0.2, 0.12 + 0.001 * x, 0.2], b, "bois"); }
  for (let i = 0; i < 4; i++) B0(L, [(i - 1.5) * VIT.l, (y0 + y1) / 2, -0.1], [0.1, y1 - y0 + 0.1, 1.3], b, "bois"); for (let j = 0; j < 4; j++) B0(L, [0, y0 + j * VIT.h - 0.03, -0.1], [w, 0.08, 1.3], b, "bois");
  for (let i = 0; i < 9; i++) { const [x, y] = caseDe(i); B0(L, [x, y + VIT.h / 2, -0.62], [VIT.l, VIT.h, 0.06], FONDS[i], "platre"); }
  bx(L, [0, y1 + 0.24, -0.05], [w + 0.2, 0.44, 1.4], "#E8336F", "lisse", undefined, null, undefined, N); enseigne(L, tr(null, [0, y1 + 0.24, 0.7]), [3.4, 0.44], "DIMANCHE", "#E8336F", "#FFFFFF", "#FFC81E");
  return L;
}
export const fixe = memoLieu((ou) => (ou === "parc" ? parc() : ou === "vitrine" ? vitrine() : salon(ou)));
export { texBlanc };

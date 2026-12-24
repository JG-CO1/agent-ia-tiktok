/**
 * « Le bus » (bus) — LE VÉHICULE (repère local : nez z = 0 vers −z, arrière z = 20, plancher y = 0, rue y = −0,95, porte avant du côté +x) : coque bleu nuit à bande jaune, guirlande d'ampoules,
 * vitres, poste de conduite (volant, compteurs, photos d'Ilyan scotchées au pare-brise), sièges colorés, barres jaunes, boutons STOP, grand rétroviseur. PUR.
 */
import { bx, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { N, PI, alea, garde, memo, nuance, type V3 } from "./outils";
import { texDosPhoto, texGir, texPhoto, texStop } from "./toile";

/** Demi-largeurs, longueur, bande vitrée, porte, siège du conducteur, rangées. */
export const W = 2.55, WI = 2.42, LG = 20, VB = 1.12, VH = 3.35, HP = 4.15, PORTE: [number, number] = [0.55, 2.35];
export const SIEGE: V3 = [-1.35, 0, 1.92], HS = 0.55, ASS = 0.5, VOLANT: V3 = [-1.35, 1.3, 1.02], RETRO: V3 = [0.15, 3.02, 0.5];
/** Rangées de sièges : centre z de l'assise ; à droite, l'avant est libre (strapontin). */
export const RANGS = [5.6, 7.9, 10.2, 12.5, 14.8, 17.1], STRAP: V3 = [1.72, 0, 3.72];
export const BLEU = "#213F92", BLEU2 = "#18306E", JAUNE = "#F7C338", CREME = "#EDE4CF";
const COUL = ["#2FA7A0", "#F08A3C", "#F2C040", "#E0566A"];
export const assise = (c: 1 | -1, i: number): V3 => [c * 1.58, 0, RANGS[i] + 0.16];

function siege(L: ListeO, x: number, z: number, c: string): void {
  bx(L, [x, ASS - 0.07, z], [1.36, 0.14, 0.86], c, "tissu", undefined, null, undefined, "siège");
  bx(L, [x, 0.18, z + 0.05], [0.9, 0.36, 0.5], "#3A4152", "mat", undefined, null, undefined, "pied de siège");
  bx(L, [x, ASS + 0.6, z + 0.5], [1.34, 1.16, 0.14], c, "tissu", undefined, null, undefined, "dossier");
  bx(L, [x, ASS + 0.6, z + 0.59], [1.3, 1.1, 0.05], "#3A4152", "mat", undefined, null, undefined, N);
  bx(L, [x, ASS + 0.72, z + 0.425], [1.0, 0.42, 0.025], nuance(c, 1.2), "tissu", undefined, null, undefined, N);
  cy(L, [x, ASS + 1.24, z + 0.5], [0.09, 1.1, 0.09], JAUNE, "metal", [0, 0, PI / 2], null, undefined, N);
}
function dedans(L: ListeO): void {
  // plancher moucheté, marches de la porte
  for (const [z0, z1] of [[2.35, 6.5], [6.5, 11], [11, 15.5], [15.5, 19.9]]) bx(L, [0, -0.08, (z0 + z1) / 2], [2 * WI, 0.16, z1 - z0], "#5B6478", "carrelage", undefined, null, undefined, "plancher");
  bx(L, [-0.42, -0.08, 1.24], [4.0, 0.16, 2.22], "#5B6478", "carrelage", undefined, null, undefined, "plancher");
  bx(L, [1.86, -0.35, 1.45], [0.56, 0.16, 1.8], "#4A5266", "mat", undefined, null, undefined, "marche"); bx(L, [2.3, -0.62, 1.45], [0.5, 0.16, 1.8], "#4A5266", "mat", undefined, null, undefined, "marche");
  for (const [x, y] of [[1.55, 0.012], [2.12, -0.262], [2.53, -0.532]]) bx(L, [x, y, 1.45], [0.07, 0.03, 1.78], JAUNE, "mat", undefined, null, undefined, N);
  for (const x of [-0.5, 0.5]) for (let i = 0; i < 8; i++) bx(L, [x, -0.012, 4 + i * 2], [0.07, 0.074, 1.9], "#8E98AC", "metal", undefined, null, undefined, N);
  // plafond lumineux, réclames unies, mains courantes
  for (let i = 0; i < 8; i++) for (const s of [-1, 1]) { bx(L, [s * 0.95, HP - 0.05, 1.8 + i * 2.35], [0.5, 0.07, 1.9], "#FFE2A8", "lum", undefined, null, 1.12, N); bx(L, [s * 0.95, HP - 0.025, 1.8 + i * 2.35], [0.66, 0.05, 2.08], "#C9C2B2", "mat", undefined, null, undefined, N); }
  for (const s of [-1, 1]) {
    for (let i = 0; i < 4; i++) { cy(L, [s * 0.86, 3.62, 5.2 + i * 4.4], [0.08, 4.3, 0.08], JAUNE, "metal", [PI / 2, 0, 0], null, undefined, "~barre"); bx(L, [s * 2.36, 3.75, 4.6 + i * 4.4], [0.05, 0.55, 3.6], ["#F0D9A0", "#BFDCD6", "#EFC0AE", "#CFD2EE"][i], "papier", undefined, null, undefined, N); }
  }
  for (const s of [1, -1] as const) RANGS.forEach((z, i) => {
    if (s > 0 && i === 0) return;
    siege(L, s * 1.6, z, COUL[(i + (s > 0 ? 1 : 3)) % 4]);
    if (i % 2 === (s > 0 ? 1 : 0)) { cy(L, [s * 0.82, 2.05, z + 0.62], [0.085, 4.1, 0.085], JAUNE, "metal", undefined, null, undefined, "~barre"); bx(L, [s * 0.82, 1.98, z + 0.55], [0.17, 0.24, 0.1], "#D8262E", "lisse", undefined, null, undefined, N); pq(L, [s * 0.82, 1.98, z + 0.492], [0.15, 0.15], texStop(), { r: [0, PI, 0], brut: 0.9 }); }
    for (let k = 0; k < 2; k++) if ((i + k) % 2) tube(L, [s * 0.86, 3.6, z - 0.4 + k * 0.8], [s * 0.86, 3.25, z - 0.4 + k * 0.8], 0.045, "#E8E0CC", "tissu");
  });
  // strapontin de devant, barre jaune près de la porte
  bx(L, [STRAP[0], 0.4, STRAP[2]], [1.2, 0.12, 0.74], "#E0566A", "tissu", undefined, null, undefined, "siège"); bx(L, [STRAP[0] + 0.05, 0.17, STRAP[2]], [1.0, 0.33, 0.55], "#3A4152", "mat", undefined, null, undefined, "pied de siège"); bx(L, [STRAP[0], 1.0, STRAP[2] + 0.46], [1.2, 1.05, 0.12], "#E0566A", "tissu", undefined, null, undefined, "dossier");
  cy(L, [0.98, 2.05, 2.62], [0.085, 4.1, 0.085], JAUNE, "metal", undefined, null, undefined, "~barre"); bx(L, [0.98, 2.05, 2.55], [0.17, 0.24, 0.1], "#D8262E", "lisse", undefined, null, undefined, N); pq(L, [0.98, 2.05, 2.492], [0.15, 0.15], texStop(), { r: [0, PI, 0], brut: 0.9 }); pq(L, [0.98, 2.05, 2.612], [0.15, 0.15], texStop(), { brut: 0.9 });
}
function poste(L: ListeO): void {
  bx(L, [-1.35, 0.5, 0.42], [2.1, 1.0, 0.46], "#2E3446", "mat", undefined, null, undefined, "tableau de bord");
  bx(L, [-1.35, 1.03, 0.56], [2.0, 0.08, 0.4], "#3B4258", "cuir", [0.42, 0, 0], null, undefined, N);
  for (const [x, c] of [[-1.62, "#8FE0FF"], [-1.35, "#FFD27A"], [-1.08, "#8FE0FF"]] as const) cy(L, [x, 1.05, 0.585], [0.2, 0.05, 0.2], c, "lum", [0.42, 0, 0], null, 0.9, N);
  for (let i = 0; i < 5; i++) bx(L, [-0.76 + 0.1 * i, 1.04, 0.62], [0.06, 0.05, 0.06], ["#FF6A4A", "#8AE08A", "#FFD27A", "#8AB8FF", "#FF9AC0"][i], "lum", [0.42, 0, 0], null, 0.95, N);
  // siège du conducteur, cloison basse derrière lui
  bx(L, [SIEGE[0], HS - 0.08, SIEGE[2]], [1.1, 0.16, 0.85], "#30384E", "cuir", undefined, null, undefined, "siège"); bx(L, [SIEGE[0], 0.2, SIEGE[2] + 0.05], [0.5, 0.4, 0.4], "#20242F", "metal", undefined, null, undefined, "pied de siège"); bx(L, [SIEGE[0], HS + 0.72, SIEGE[2] + 0.36], [1.05, 1.4, 0.16], "#30384E", "cuir", undefined, null, undefined, "dossier");
  bx(L, [-1.72, 0.62, 2.72], [1.4, 1.24, 0.08], CREME, "mat", undefined, null, undefined, "cloison"); bx(L, [-1.72, 1.28, 2.72], [1.42, 0.08, 0.12], JAUNE, "metal", undefined, null, undefined, "cloison");
}
/** Volant (douze blocs) : gardé même quand le nez est retiré. */
function volant(L: ListeO): void {
  tube(L, [-1.35, 0.98, 0.7], VOLANT, 0.09, "#20242F", "metal");
  for (let i = 0; i < 14; i++) { const a = (i / 14) * 2 * PI, y = 0.44 * Math.sin(a); bx(L, [VOLANT[0] + 0.44 * Math.cos(a), VOLANT[1] + y * 0.62, VOLANT[2] - y * 0.62], [0.09, 0.21, 0.08], "#1C1F29", "cuir", [-0.78, 0, a], null, undefined, N); }
  for (const a of [0.2, 2.94, 4.71]) tube(L, VOLANT, [VOLANT[0] + 0.42 * Math.cos(a), VOLANT[1] + 0.42 * Math.sin(a) * 0.62, VOLANT[2] - 0.42 * Math.sin(a) * 0.62], 0.06, "#2A2F3E", "metal");
}
/** Photos et dessins : [x, y, penché, largeur, numéro]. L'image regarde la cabine, le dos se devine de dehors. */
export const PHOTOS: Array<[number, number, number, number, number]> = [[-2.12, 1.42, 0.08, 0.42, 0], [-1.66, 1.5, -0.07, 0.46, 1], [-0.42, 1.46, 0.06, 0.5, 3], [0.14, 1.5, -0.05, 0.46, 2], [0.66, 1.42, 0.09, 0.44, 4], [1.18, 1.5, -0.06, 0.48, 5], [1.74, 1.45, 0.05, 0.5, 6]];
function nez(L: ListeO, photos = true): void {
  bx(L, [0, 0.33, 0.09], [2 * W, 1.6, 0.18], BLEU, "lisse", undefined, null, undefined, "nez du bus"); bx(L, [0, 0.86, -0.01], [2 * W + 0.01, 0.2, 0.05], JAUNE, "lisse", undefined, null, undefined, N);
  bx(L, [0, -0.62, 0.02], [2 * W + 0.02, 0.46, 0.44], "#2B3040", "lisse", undefined, null, undefined, "pare-chocs");
  for (let i = 0; i < 9; i++) bx(L, [-2.2 + i * 0.55, -0.36 + 0.04 * alea(i), -0.1 - 0.05 * alea(i * 3)], [0.62, 0.16 + 0.16 * alea(i * 5), 0.36], "#EEF4FF", "neige", [0.1 * alea(i), 0.3 * (alea(i * 7) - 0.5), 0.12 * (alea(i * 9) - 0.5)], null, undefined, N);
  for (let i = 0; i < 4; i++) bx(L, [0, 0.02 + i * 0.17, -0.01], [2.2, 0.08, 0.05], "#121A34", "metal", undefined, null, undefined, N);
  for (const s of [-1, 1]) {
    cy(L, [s * 1.78, 0.36, 0], [0.86, 0.12, 0.86], "#C9D2E2", "metal", [PI / 2, 0, 0], null, undefined, N); cy(L, [s * 2.33, 0.42, 0], [0.26, 0.1, 0.26], "#F08A3C", "lum", [PI / 2, 0, 0], null, 0.8, N);
    bx(L, [s * (W - 0.09), 2.24, 0.1], [0.18, 2.3, 0.2], BLEU, "lisse", undefined, null, undefined, "montant");
    tube(L, [s * 2.5, 3.2, 0.05], [s * 2.86, 3.0, -0.25], 0.08, "#2B3040", "metal"); bx(L, [s * 2.88, 2.62, -0.24], [0.26, 0.86, 0.14], "#2B3040", "lisse", undefined, null, undefined, N); bx(L, [s * 2.88, 2.62, -0.155], [0.2, 0.78, 0.03], "#9DB4DC", "metal", undefined, null, undefined, N);
    bx(L, [s * 1.2, 2.24, 0.06], [2.28, 2.22, 0.05], "#3A4C80", "verre", undefined, null, undefined, "pare-brise");
  }
  bx(L, [0, 1.13, 0.08], [2 * W - 0.1, 0.08, 0.2], "#2B3040", "mat", undefined, null, undefined, N); bx(L, [0, 2.24, 0.06], [0.07, 2.24, 0.07], "#2B3040", "mat", undefined, null, undefined, N);
  bx(L, [0, 3.86, 0.18], [2 * W, 1.02, 0.36], "#141A30", "lisse", undefined, null, undefined, "girouette");
  for (let i = 0; i < 9; i++) sp(L, [-2.2 + i * 0.55, 4.3, -0.05], [0.13, 0.13, 0.13], "#FFD98A", "lum", undefined, null, 1.5);
  if (photos) for (const [x, y, r, l, n] of PHOTOS) { pq(L, [x, y, 0.1], [l, l * 1.2], texPhoto(n), { r: [0, 0, r], rug: 0.7 }); pq(L, [x, y, 0.03], [l, l * 1.2], texDosPhoto(), { r: [0, PI, -r], rug: 0.8 }); bx(L, [x, y + l * 0.6, 0.112], [0.16, 0.07, 0.012], "#F2E4A8", "papier", [0, 0, r + 0.3], null, undefined, N); }
  // grand rétroviseur intérieur
  tube(L, [RETRO[0], 3.42, 0.34], [RETRO[0], RETRO[1] + 0.3, RETRO[2] - 0.05], 0.07, "#20242F", "metal"); bx(L, [RETRO[0], RETRO[1], RETRO[2] - 0.05], [1.62, 0.86, 0.1], "#20242F", "lisse", undefined, null, undefined, "rétroviseur");
}
function flancs(L: ListeO): void {
  for (const s of [-1, 1]) {
    const Z = s > 0 ? [2.35, 6.7, 11.1, 15.5, 19.9] : [0.18, 5, 10, 15, 19.9];
    for (let i = 0; i < 4; i++) { const zc = (Z[i] + Z[i + 1]) / 2, l = Z[i + 1] - Z[i];
      bx(L, [s * (W - 0.06), 0.27, zc], [0.12, 1.72, l], BLEU, "lisse", undefined, null, undefined, "flanc"); bx(L, [s * W, 0.72, zc], [0.05, 0.22, l], JAUNE, "lisse", undefined, null, undefined, N); bx(L, [s * (WI - 0.01), 0.55, zc], [0.05, 1.1, l], CREME, "mat", undefined, null, undefined, "flanc"); }
    const Q = s > 0 ? [2.42, 5.3, 8.2, 11.1, 14.0, 16.9, 19.8] : [0.3, 2.9, 5.3, 8.2, 11.1, 14.0, 16.9, 19.8];
    Q.forEach((z, i) => { bx(L, [s * (W - 0.07), (VB + VH) / 2, z], [0.14, VH - VB, 0.2], BLEU2, "lisse", undefined, null, undefined, "montant"); if (i < Q.length - 1) bx(L, [s * (W - 0.05), (VB + VH) / 2, (z + Q[i + 1]) / 2], [0.05, VH - VB, Q[i + 1] - z - 0.2], "#3A4C80", "verre", undefined, null, undefined, "vitre"); });
    for (let i = 0; i < 4; i++) { bx(L, [s * (W - 0.06), (VH + HP) / 2 + 0.03, 0.36 + (i + 0.5) * 4.89], [0.12, HP - VH + 0.08, 4.88], BLEU, "lisse", undefined, null, undefined, "flanc"); bx(L, [s * (WI - 0.01), (VH + HP) / 2, 0.36 + (i + 0.5) * 4.89], [0.04, HP - VH, 4.88], CREME, "mat", undefined, null, undefined, N); }
    for (let i = 0; i < 26; i++) sp(L, [s * (W + 0.04), 3.47 - 0.07 * Math.abs(Math.sin(i * 0.9)), 0.6 + i * 0.76], [0.13, 0.13, 0.13], ["#FFD98A", "#FFB45A", "#FFE9B8"][i % 3], "lum", undefined, null, 1.5);
    for (const z of [3.05, 14.5]) { cy(L, [s * (W - 0.19), -0.27, z], [1.36, 0.46, 1.36], "#15171E", "mat", [0, 0, PI / 2], null, undefined, "roue"); cy(L, [s * (W + 0.05), -0.27, z], [0.72, 0.06, 0.72], "#B8C2D4", "metal", [0, 0, PI / 2], null, undefined, N); cy(L, [s * (W + 0.005), -0.12, z], [1.72, 0.03, 1.72], "#0E1222", "mat", [0, 0, PI / 2], null, undefined, N); }
  }
}
function arriere(L: ListeO): void {
  bx(L, [0, 0.27, 19.94], [2 * W, 1.72, 0.14], BLEU, "lisse", undefined, null, undefined, "arrière"); bx(L, [0, 0.72, 20.02], [2 * W, 0.22, 0.04], JAUNE, "lisse", undefined, null, undefined, N);
  bx(L, [0, 2.24, 19.94], [2 * W - 0.6, 2.2, 0.05], "#3A4C80", "verre", undefined, null, undefined, "vitre"); for (const s of [-1, 1]) { bx(L, [s * (W - 0.17), 2.24, 19.94], [0.34, 2.24, 0.14], BLEU2, "lisse", undefined, null, undefined, "montant"); for (let k = 0; k < 3; k++) cy(L, [s * 2.25, 0.05 + k * 0.42, 20.03], [0.34, 0.06, 0.34], k === 1 ? "#FFB040" : "#FF3A32", "lum", [PI / 2, 0, 0], null, 1.05, N); }
  bx(L, [0, 3.75, 19.92], [2 * W, 0.86, 0.18], BLEU, "lisse", undefined, null, undefined, "arrière"); bx(L, [0, 3.74, 20.02], [1.5, 0.6, 0.05], "#0B0C12", "lisse", undefined, null, undefined, N); pq(L, [0, 3.74, 20.052], [1.3, 0.5], texGir("", "12"), { brut: 1.1 });
  bx(L, [0, -0.64, 19.98], [2 * W, 0.36, 0.3], "#2B3040", "lisse", undefined, null, undefined, "pare-chocs");
}
function toit(L: ListeO): void {
  for (let i = 0; i < 4; i++) bx(L, [0, HP + 0.12, (i + 0.5) * 5], [2 * W, 0.24, 5], BLEU2, "lisse", undefined, null, undefined, "toit");
  for (let i = 0; i < 24; i++) bx(L, [-1.8 + 1.2 * (i % 4), HP + 0.29, 1.7 + 3.3 * Math.floor(i / 4) + 0.6 * alea(i)], [1.4 + 0.5 * alea(i * 3), 0.16 + 0.14 * alea(i * 5), 3.2 + 0.4 * alea(i * 9)], "#EAF1FF", "neige", [0, 0.1 * (alea(i * 7) - 0.5), 0], null, undefined, N);
}
/** Le bus entier, sans ses parties mobiles (essuie-glaces, porte, texte de la girouette, phares). */
export const entier = memo(() => { const L = liste(); dedans(L); poste(L); volant(L); nez(L); flancs(L); arriere(L); toit(L); return L; });
/** Bus vu de loin : sans l'intérieur (moins de blocs). */
export const dehors = entier;
/** Sans le flanc droit : la caméra est dans la rue, côté porte. */
export const sansDroite = memo(() => garde(entier(), (c, h) => !(c[0] > 2.2 && h[0] < 0.4)));
/** Sans le nez : la caméra regarde l'habitacle de face. Volant, siège et rétroviseur restent. */
const ouvert = (photos: boolean) => { const L = liste(); dedans(L); poste(L); nez(L, photos); flancs(L); arriere(L); toit(L); const G = garde(L, (c, h) => !(c[2] < 0.85 && c[1] < 3.3 && c[1] > -0.05 && h[2] < 0.5 && Math.abs(c[0]) < 2.4)); volant(G); bx(G, [RETRO[0], RETRO[1], RETRO[2] - 0.05], [1.62, 0.6, 0.1], "#20242F", "lisse", undefined, null, undefined, "rétroviseur"); return G; };
export const sansNez = memo(() => ouvert(true)), sansPhotos = memo(() => ouvert(false));
/** Vu du volant (« crie ») : pare-brise et photos retirés, on voit Ilyan net. */
export const sansVitre = memo(() => garde((() => { const L = liste(); dedans(L); poste(L); volant(L); nez(L, false); flancs(L); arriere(L); toit(L); return L; })(), (c, h) => !(Math.abs(c[2] - 0.06) < 0.03 && Math.abs(c[1] - 2.24) < 0.01 && h[0] > 1)));
/** Sans le nez ni le toit : vue plongeante. */
export const sansToit = memo(() => garde(sansNez(), (c) => c[1] < 3.3));
export const texteGir = (g: "chez" | "sans" | "coucou") => (g === "chez" ? texGir("12", "PAR CHEZ TOI") : g === "sans" ? texGir("12", "SANS ARRÊT") : texGir("12", "COUCOU ILYAN"));

/** « Règle n°29 » (retourne) — décors : le perron et le portail (vus de la rue, vus de la porte), la rue des règles, la maison, la cabane, le train, la chambre trop rangée, l'immeuble, le quai. PUR. */
import { ASSISE, affiche, arbre, banc, cadre, canape, chaise, commode, etagere, lampadaire, lampadaireSalon, maison, mur, nuance, pancarte, pileLivres, plante, porte, sol, table, tapis, tasse, touffes } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { memoLieu } from "../atelier/Scene";
import { tr, type M4 } from "../fleurs/poses";
import { ASS, BANQ, HLIT, HM, HP, HPR, LIT, PANNEAU, PCH, PERRONS, PI, SOFA, XG, XPORTE, XTOISE, ZG, ZMAR, ZPER, alea, mel, type V3 } from "./histoire";
import { ARC, BLEU, JAUNE, N, ROUGE, rep, teinter } from "./objets";
import { TOISE_H, TOISE_L, texBoite, texDessin, texDroit, texEnseigne, texRegle, texToise } from "./toile";

const S = (L: ListeO, p: V3, s: V3, c: string, M: M4 | null = null): void => sp(L, p, s, c, "mat", undefined, M);
const GLY = ["#A98AE0", "#C2A4F0", "#8E6ED0", "#D8C0F8"], FEU = ["#5E9A4E", "#74B05C", "#4E8A48"];
// ------------------------------------------------------------------ Le perron, le jardin, le portail
/** Grappes de glycine le long d'une poutre. */
function glycine(L: ListeO, x0: number, x1: number, y: number, z: number, g = 0, n = 22): void { for (let i = 0; i < n; i++) { const x = mel(x0, x1, (i + 0.5 * alea(g + i)) / n), q = 0.35 + 0.5 * alea(g + i * 3); S(L, [x, y + 0.08 * alea(i), z + 0.18 * (alea(g + i * 5) - 0.5)], [0.42, 0.34, 0.42], FEU[i % 3]); if (i % 2) for (let k = 0; k < 4; k++) S(L, [x + 0.03 * k, y - 0.16 - q * 0.24 * k, z + 0.1], [0.27 - 0.045 * k, 0.24, 0.27 - 0.045 * k], GLY[(i + k) % 4]); } }
/** Barrière basse à lattes blanches, entre deux abscisses. */
function barriere(L: ListeO, x0: number, x1: number, z: number, h = 0.82): void { const n = Math.max(1, Math.round((x1 - x0) / 0.34)); for (let i = 0; i < n; i++) { const x = x0 + ((x1 - x0) * (i + 0.5)) / n; bx(L, [x, h / 2, z], [0.2, h, 0.09], "#FFF9EE", "bois", undefined, null, undefined, N); bx(L, [x, h, z], [0.15, 0.15, 0.085], "#FFF9EE", "bois", [0, 0, PI / 4], null, undefined, N); } for (const y of [0.26, 0.6]) bx(L, [(x0 + x1) / 2, y, z - 0.07], [x1 - x0, 0.09, 0.06], "#E8DFCC", "bois", undefined, null, undefined, y < 0.5 ? "barriere" : N); }
function perron(L: ListeO): void {
  for (let i = 0; i < 9; i++) bx(L, [-2.4 + i * 0.6, HP - 0.05, -0.4 + ZPER / 2 - 0.35], [0.575, 0.1, ZPER + 1.5], i % 2 ? "#D8A468" : "#E0AE74", "bois", undefined, null, undefined, i ? N : N);
  bx(L, [0, HP / 2 - 0.05, ZPER / 2 - 0.75], [5.4, HP - 0.1, ZPER + 1.5], "#B4824A", "bois", undefined, null, undefined, "perron"); bx(L, [0, HM / 2, (ZPER + ZMAR) / 2], [5.4, HM, ZMAR - ZPER], "#C8945A", "bois", undefined, null, undefined, "marche"); bx(L, [0, HM - 0.02, ZMAR - 0.02], [5.44, 0.06, 0.1], "#E8BE88", "bois", undefined, null, undefined, N); bx(L, [0, HP - 0.02, ZPER - 0.02], [5.44, 0.07, 0.1], "#F0CA94", "bois", undefined, null, undefined, N);
}
function jardinet(L: ListeO, cloture = true): void {
  for (const s of [-1, 1]) sol(L, s * 5.3, 1.6, 9.4, 9.4, "#8CC46E", "herbe"); sol(L, -0.3, 4.6, 2.3, 3.4, "#8CC46E", "herbe", 0.012);
  // allée de dalles jusqu'au portail
  for (let i = 0; i < 5; i++) bx(L, [XG + (i === 0 ? 0.35 : 0.08 * (i % 2)), 0.02, ZMAR + 0.42 + i * 0.6], [1.5 - 0.12 * (i % 2), 0.07, 0.52], i % 2 ? "#E2D6C0" : "#D4C6AE", "pierre", [0, 0.05 * (i % 3 - 1), 0], null, undefined, N);
  if (cloture) barriere(L, -7, XG - 1.25, ZG); if (cloture) barriere(L, XG + 1.25, 7, ZG);
  if (cloture) for (const s of [-1, 1]) { bx(L, [XG + s * 1.2, 0.85, ZG], [0.3, 1.7, 0.3], "#F2E6D0", "pierre", undefined, null, undefined, "pilier"); bx(L, [XG + s * 1.2, 1.74, ZG], [0.4, 0.12, 0.4], "#D8C4A0", "pierre", undefined, null, undefined, N); S(L, [XG + s * 1.2, 1.92, ZG], [0.26, 0.26, 0.26], JAUNE); }
  touffes(L, 3.6, 3.2, 5.6, 4, 40, 0, "#7AB45E"); touffes(L, -4.4, 3.2, 4, 4, 30, 0, "#7AB45E", 0, 7);
  for (let i = 0; i < 26; i++) { const x = i % 2 ? 1.0 + 4.6 * alea(i) : -6 + 3.2 * alea(i), z = ZMAR + 0.7 + 1.6 * alea(i * 3); S(L, [x, 0.3, z], [0.16, 0.13, 0.16], ["#FFFFFF", "#FFC61E", "#F06A8A", "#A98AE0"][i % 4]); bx(L, [x, 0.14, z], [0.035, 0.28, 0.035], "#4E8A48", "mat", undefined, null, undefined, N); }
}
function boite(L: ListeO, x: number, z: number, ry: number): void { const M = rep([x, 0, z], ry); cy(L, [0, 0.6, 0], [0.11, 1.2, 0.11], "#8A5A34", "bois", undefined, M, undefined, N); bx(L, [0, 1.36, 0], [0.92, 0.6, 0.5], "#2E8A7A", "tole", undefined, M, undefined, N); bx(L, [0, 1.7, 0], [1.0, 0.1, 0.58], "#1F6A5E", "tole", undefined, M, undefined, N); pq(L, [0, 1.36, 0.257], [0.8, 0.49], texBoite(), { M }); bx(L, [0.5, 1.6, 0.05], [0.05, 0.34, 0.12], ROUGE, "tole", undefined, M, undefined, N); }
/** La rue devant chez elles : trottoir, chaussée, maisons d'en face. */
function enFace(L: ListeO): void {
  for (let i = 0; i < 3; i++) { sol(L, (i - 1) * 7, ZG + 1.75, 7, 3.1, i % 2 ? "#DDD6C8" : "#D6CFC0", "beton", 0.024); sol(L, (i - 1) * 7, ZG + 6.0, 7, 5.4, i % 2 ? "#A2A8B0" : "#9AA0AA", "pave", -0.06); sol(L, (i - 1) * 7, ZG + 10.2, 7, 3.0, "#D8D2C4", "beton"); } bx(L, [0, -0.01, ZG + 3.32], [21, 0.1, 0.16], "#EFEAE0", "pierre", undefined, null, undefined, N);
  const G: Array<[number, number, number, string, string, string]> = [[-8.3, 7.0, 6.2, "#E8A07A", "#5E4A66", "#F2E6D0"], [-1.2, 7.0, 6.9, "#F2D08A", "#8A4438", "#3E8A8E"], [5.9, 7.0, 6.0, "#A9CFE0", "#7A4438", "#F2E6D0"]]; G.forEach(([x, l, h, c, t, v], i) => maison(L, rep([x, 0, ZG + 11.6], PI), { l: l - 0.3, h, p: 4.4, c, toit: t, volets: v, porte: ["#7A3A2E", "#2E6A5E", "#5A2350"][i], lum: (k) => (k % 3 === 0 ? 0.35 : 0), etages: 2 }));
  arbre(L, [3.9, 0, ZG + 3.0], 4.8, 0, { g: 2, c: "#6AA84E" }); arbre(L, [-6.2, 0, ZG + 3.0], 5.2, 0, { g: 5, c: "#7AB45A" }); lampadaire(L, [-3.9, 0, ZG + 3.0], PI, 0, 5.0);
  { const M = rep([1.55, 0, ZG + 9.3], PI + 0.2); bx(L, [0, 1.9, 0], [2.7, 1.0, 0.1], "#5A2350", "bois", undefined, M, undefined, N); pq(L, [0, 1.9, 0.06], [2.6, 0.9], texEnseigne("TOUT DROIT !", "#5A2350", "#FFF3DA", 1024, 350), { M }); for (const x of [-1, 1]) cy(L, [x, 0.8, -0.05], [0.1, 1.6, 0.1], "#6A6E76", "metal", undefined, M, undefined, N); }
}
function seuil(L: ListeO): void {
  perron(L); jardinet(L); enFace(L); boite(L, 2.35, ZG - 0.1, PI - 0.1);
  // paillasson rayé devant la porte : il donne un premier plan au sol, et fait lire le mouvement de la caméra
  for (let i = 0; i < 6; i++) bx(L, [-0.3, HP + 0.03, -1.52 + i * 0.2], [3.3, 0.06, 0.2], ["#D8583E", "#FFF0D0", "#2E8A7A", "#FFF0D0", "#F2B92E", "#FFF0D0"][i], "laine", undefined, null, undefined, N);
  // poteaux et poutre du perron, glycine qui retombe en haut de l'image
  for (const x of [-2.55, 2.55]) bx(L, [x, 2.42, ZPER - 0.15], [0.2, 3.94, 0.2], "#FFF9EE", "bois", undefined, null, undefined, "poteau"); bx(L, [0, 4.45, ZPER - 0.15], [5.6, 0.26, 0.26], "#FFF9EE", "bois", undefined, null, undefined, N); glycine(L, -2.8, 2.8, 4.36, ZPER - 0.1, 3);
}
/** `cloture` false : la caméra est à la place du portail (barrière et piliers retirés). */
function facade(L: ListeO, cloture = true): void {
  perron(L); jardinet(L, cloture); enFace2(L); if (cloture) boite(L, 2.35, ZG + 0.12, -0.12);
  mur(L, [-5.2, 0], [5.2, 0], 7.2, { c: "#FFE0A6", ouv: [{ d: 5.2 + XPORTE - 0.8, l: 1.6, h: 3.3 + HP }], cadre: "#FFF9EE", plinthe: "#C8945A" }); bx(L, [XPORTE, 2.1, -1.5], [2.6, 4.2, 0.1], "#F2B868", "lum", undefined, null, 0.45, N); porte(L, [XPORTE - 0.72, HP, -0.08], 0, 1.35, { c: "#2E8A7A", h: 3.25 });
  for (const [x, y] of [[3.55, 2.55], [-3.75, 2.55], [-1.5, 5.75], [1.9, 5.75], [4.4, 5.75]] as const) { bx(L, [x, y, 0.16], [1.3, 1.6, 0.08], "#8FC4E4", "lisse", undefined, null, undefined, N); for (const q of [-0.65, 0, 0.65]) bx(L, [x + q, y, 0.21], [0.1, 1.66, 0.09], "#FFF9EE", "bois", undefined, null, undefined, N); for (const q of [-0.82, 0.05, 0.82]) bx(L, [x, y + q, 0.21], [1.4, 0.1, 0.1], "#FFF9EE", "bois", undefined, null, undefined, N); for (const q of [-1, 1]) bx(L, [x + q * 0.98, y, 0.2], [0.5, 1.7, 0.08], "#2E8A7A", "bois", undefined, null, undefined, N); }
  for (const s of [-1, 1]) bx(L, [0, 7.9, -1.5 + s * 1.2], [11.2, 0.2, 3.2], "#B8583E", "beton", [s * 0.6, 0, 0], null, undefined, N);
  // auvent, glycine, toise clouée à côté de la porte, paillasson, bottes, arrosoir
  for (const x of [-2.55, 2.55]) bx(L, [x, 2.35, ZPER - 0.15], [0.2, 3.7, 0.2], "#FFF9EE", "bois", undefined, null, undefined, "poteau"); bx(L, [0, 4.32, ZPER - 0.15], [5.6, 0.26, 0.26], "#FFF9EE", "bois", undefined, null, undefined, N); for (let i = 0; i < 6; i++) bx(L, [-2.4 + i * 0.96, 4.46, 1.1], [0.16, 0.14, 2.5], "#F4E8D2", "bois", undefined, null, undefined, N); glycine(L, -2.8, 2.8, 4.42, ZPER - 0.05, 3);
  bx(L, [XTOISE, HP + TOISE_H / 2, 0.18], [TOISE_L + 0.1, TOISE_H + 0.1, 0.05], "#B4824A", "bois", undefined, null, undefined, N); pq(L, [XTOISE, HP + TOISE_H / 2, 0.215], [TOISE_L, TOISE_H], texToise(), { rug: 0.8 });
  bx(L, [XPORTE, HP + 0.03, 0.75], [1.4, 0.06, 0.8], "#8A5A34", "laine", undefined, null, undefined, N); cy(L, [2.2, HP + 0.22, 0.5], [0.34, 0.44, 0.34], "#3E8ACB", "tole", undefined, null, undefined, N); for (const x of [-2.42, -2.2]) bx(L, [x, HP + 0.2, 0.42], [0.17, 0.4, 0.34], JAUNE, "lisse", undefined, null, undefined, N);
}
/** Rue côté maison (vue de la rue : on n'a besoin que du trottoir). */
const enFace2 = (L: ListeO): void => { for (let i = 0; i < 3; i++) { sol(L, (i - 1) * 7, ZG + 1.75, 7, 3.1, i % 2 ? "#DDD6C8" : "#D6CFC0", "beton", 0.024); sol(L, (i - 1) * 7, ZG + 6.0, 7, 5.4, i % 2 ? "#A2A8B0" : "#9AA0AA", "pave", -0.06); } arbre(L, [4.6, 0, 3.9], 4.4, 0, { g: 2, c: "#6AA84E" }); arbre(L, [-6.0, 0, 2.6], 5.0, 0, { g: 5, c: "#7AB45A" }); };

// ------------------------------------------------------------------ La rue des règles
export function rue(L: ListeO, fin = false): void {
  for (let i = 0; i < 6; i++) { const z = 5 - i * 7; sol(L, 0, z - 0.5, 4.8, 7, i % 2 ? "#9AA0AA" : "#A2A8B0", "pave", 0, 0.3); for (const s of [-1, 1]) { sol(L, s * 4.4, z - 0.5, 4.0, 7, i % 2 ? "#D8D2C4" : "#DDD6C8", "beton", 0.005, 0.3); bx(L, [s * 2.42, 0.02, z - 0.5], [0.14, 0.07, 6.98], "#EFEAE0", "pierre", undefined, null, undefined, N); } }
  // des flèches blanches peintes au sol : tout droit
  for (let i = 0; i < 4; i++) { const z = -4.8 - i * 5.2; bx(L, [0.1, 0.012, z], [0.26, 0.03, 1.7], "#F6F2E8", "beton", undefined, null, undefined, N); for (const s of [-1, 1]) bx(L, [0.1 + s * 0.27, 0.013, z - 0.72], [0.24, 0.03, 0.86], "#F6F2E8", "beton", [0, s * 0.75, 0], null, undefined, N); }
  const G: Array<[number, number, number, number, string, string, string]> = [[-6.4, 3.4, 6.2, 5.8, "#9CC8D8", "#8A4438", "#F2E6D0"], [-6.4, -3.0, 6.3, 6.6, "#F2B87A", "#5E4A66", "#2E8A7A"], [-6.4, -9.6, 6.5, 6.0, "#E88A8A", "#8A4438", "#F2E6D0"], [-6.4, -16.6, 7.0, 7.2, "#F2DCA8", "#4E5E7A", "#B8504A"], [6.4, 0.6, 6.4, 6.4, "#B8D8A8", "#7A4438", "#F2E6D0"], [6.4, -5.9, 6.4, 6.0, "#F0CFA0", "#4E5E7A", "#C8447A"], [6.4, -12.8, 7.0, 6.8, "#C0B0E8", "#8A4438", "#5A4A86"], [6.4, -20.0, 7.0, 5.8, "#F0B8A0", "#4E5E7A", "#3E7A6A"]];
  G.forEach(([x, z, l, h, c, t, v], i) => maison(L, rep([x < 0 ? -4.6 : 4.6, 0, z], x < 0 ? PI / 2 : -PI / 2), { l, h, p: 4.4, c, toit: t, volets: v, porte: ["#2E6A5E", "#7A3A2E", "#5A2350"][i % 3], lum: (k) => ((k + i) % 3 === 0 ? 0.35 : 0), etages: 2 }));
  // les perrons où quelque chose est resté
  PERRONS.forEach(([x, z], i) => { bx(L, [x + Math.sign(x) * 0.1, HPR / 2, z], [2.0, HPR, 2.2], ["#D8A468", "#C8945A", "#D8A468"][i], "bois", undefined, null, undefined, "perron"); bx(L, [x - Math.sign(x) * 0.94, HPR - 0.02, z], [0.12, 0.06, 2.24], "#F0CA94", "bois", undefined, null, undefined, N); cy(L, [x + Math.sign(x) * 0.7, HPR + 0.24, z - 0.8], [0.44, 0.48, 0.44], "#C86A3E", "mat", undefined, null, undefined, N); for (let k = 0; k < 6; k++) S(L, [x + Math.sign(x) * 0.7 + 0.18 * Math.sin(k * 2), HPR + 0.62 + 0.14 * alea(k), z - 0.8 + 0.18 * Math.cos(k * 2)], [0.3, 0.28, 0.3], k % 2 ? "#F06A8A" : "#5E9A4E"); });
  // la mairie au bout, avec sa grande flèche verte
  { const M = rep([0, 0, -31]); bx(L, [0, 4.2, -2], [11, 8.4, 4], "#F2E2C4", "pierre", undefined, M, undefined, "maison"); bx(L, [0, 8.6, -2], [11.6, 0.5, 4.6], "#C8A87E", "pierre", undefined, M, undefined, N); bx(L, [0, 10.9, -1.6], [4.2, 5.2, 3.4], "#F2E2C4", "pierre", undefined, M, undefined, N); bx(L, [0, 13.7, -1.6], [4.8, 0.5, 4.0], "#C8A87E", "pierre", undefined, M, undefined, N); for (let i = 0; i < 4; i++) bx(L, [0, 14.4 + i * 0.75, -1.6], [3.8 - i * 0.95, 0.8, 3.0 - i * 0.75], "#5E4A66", "beton", undefined, M, undefined, N); pq(L, [0, 11.2, 0.16], [2.9, 3.67], texDroit(), { M }); for (const x of [-3.9, -1.9, 1.9, 3.9]) for (const y of [2.6, 6]) bx(L, [x, y, 0.03], [1.0, 1.9, 0.1], "#4A5A70", "lisse", undefined, M, undefined, N); bx(L, [0, 1.8, 0.05], [2.0, 3.6, 0.16], "#5A2350", "bois", undefined, M, undefined, N); }
  if (!fin) pancarte(L, PANNEAU, 0.16, [1.92, 2.25], texRegle("29"), 2.62);
  { const M = rep([2.45, 4.0, -16], -0.1); bx(L, [0, 0, 0], [2.5, 0.72, 0.09], "#1F4E8C", "tole", undefined, M, undefined, N); pq(L, [0, 0, 0.055], [2.42, 0.64], texEnseigne("RUE DES DÉPARTS", "#1F4E8C", "#FFFFFF", 1024, 270), { M }); cy(L, [1.0, -1.95, -0.08], [0.12, 4.6, 0.12], "#6A6E76", "metal", undefined, M, undefined, "poteau"); }
  lampadaire(L, [-2.75, 0, -6.2], 1.2, 0, 5.4); lampadaire(L, [2.75, 0, -19], -1.2, 0, 5.4); lampadaire(L, [-2.75, 0, -20], 1.2, 0, 5.4);
  for (const [x, z, g] of [[-3.5, -12.8, 1], [3.6, -12.4, 2], [3.55, 1.2, 3], [-3.5, 1.4, 4]] as const) arbre(L, [x, 0, z], 4.4, 0, { g, c: ["#6AA84E", "#7AB45A"][g % 2] });
  const P = cable(L, [-4.5, 5.2, -11], [4.6, 5.4, -11], 0.75, 0.04, "#4A4A5A", 8); P.forEach((q, i) => bx(L, [q[0], q[1] - 0.22, q[2]], [0.42, 0.4, 0.03], [ROUGE, JAUNE, "#2FA35A", BLEU][i % 4], "tissu", [0, 0, PI / 4], null, undefined, N));
}

// ------------------------------------------------------------------ La maison : salon et cuisine
function piece(L: ListeO, soir: boolean): void {
  sol(L, 0, 0.6, 7.4, 7.6, "#CF9A62", "parquet"); const M0 = { c: "#FFD9A0", soubassement: { h: 1.2, c: "#4AA08A", k: "bois" as const } };
  mur(L, [-3.4, -2.9], [3.4, -2.9], 7, { ...M0, ouv: [{ d: 3.15, l: 1.3, h: 1.7, y: 1.7 }] }); mur(L, [-3.4, 4.2], [-3.4, -2.9], 7, M0); mur(L, [3.4, -2.9], [3.4, 4.2], 7, M0);
  bx(L, [0.4, 2.55, -3.4], [1.9, 2.3, 0.1], soir ? "#3A4AA0" : "#BFE6FA", "lum", undefined, null, soir ? 0.5 : 0.95, N); for (const x of [-0.25, 0.4, 1.05]) bx(L, [x, 2.55, -2.85], [0.08, 1.7, 0.08], "#FFF9EE", "bois", undefined, null, undefined, N); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) bx(L, [0.4 + s * (0.98 - i * 0.14), 2.5, -2.66 + 0.04 * (i % 2)], [0.17, 2.3, 0.09], i % 2 ? "#E8604A" : "#F07A5E", "tissu", undefined, null, undefined, N);
  canape(L, rep(SOFA), 2.7, "#3E7AC8", ASS, [JAUNE, "#F07A5E"]); tapis(L, [0.1, 0, 0.75], [4.6, 2.9], "#C8447A", "#FFD98A");
  cadre(L, [-2.35, 3.05, -2.72], 0, [0.8, 0.62], texDessin(0), "#FFF9EE"); cadre(L, [-1.35, 2.85, -2.72], 0, [0.92, 0.72], texDessin(5), JAUNE); affiche(L, [-0.65, 3.35, -2.72], 0, [0.6, 0.48], texDessin(3), 0.1);
  // coin cuisine : plan de travail, four, étagère à bols
  bx(L, [2.35, 0.6, -2.2], [1.9, 1.2, 1.0], "#F2A03E", "lisse", undefined, null, undefined, "meuble"); bx(L, [2.35, 1.26, -2.18], [2.0, 0.12, 1.12], "#FFF6E4", "pierre", undefined, null, undefined, "plan"); for (const x of [1.9, 2.8]) { bx(L, [x, 0.62, -1.68], [0.84, 1.0, 0.05], "#FFB45A", "lisse", undefined, null, undefined, N); bx(L, [x, 0.98, -1.63], [0.36, 0.06, 0.06], "#FFF6E4", "metal", undefined, null, undefined, N); }
  bx(L, [2.3, 2.75, -2.5], [1.8, 0.1, 0.55], "#A8743E", "bois", undefined, null, undefined, N); for (let i = 0; i < 4; i++) cy(L, [1.65 + i * 0.44, 2.92, -2.46], [0.32, 0.24, 0.32], ["#E2352B", "#2A8BE8", "#FFC61E", "#35A85A"][i], "lisse", undefined, null, undefined, N); cy(L, [2.75, 1.44, -2.2], [0.5, 0.24, 0.5], "#2A8BE8", "lisse", undefined, null, undefined, N); for (let i = 0; i < 5; i++) cy(L, [1.95, 1.35 + i * 0.045, -2.1], [0.56 - 0.02 * i, 0.04, 0.56 - 0.02 * i], i % 2 ? "#EBB45A" : "#D99238", "papier", undefined, null, undefined, N);
  lampadaireSalon(L, [-2.92, 0, -2.15], soir ? 1 : 0); plante(L, [-2.85, 0, 0.35], 1.8, 0, "#4AA08A", 2); etagere(L, rep([3.0, 0, -0.35], -PI / 2), [1.5, 2.6, 0.5], 3); pileLivres(L, [-2.7, 0, 1.6], 4, 1);
}
/** Jouets de la petite sur le tapis, le soir. */
function jouets(L: ListeO): void { const C = ["#E2352B", "#FFC61E", "#2A8BE8", "#35A85A"]; for (let i = 0; i < 7; i++) bx(L, [0.55 + 0.24 * (i % 3) - 0.05 * Math.floor(i / 3), 0.16 + 0.2 * Math.floor(i / 3), 0.95 + 0.05 * (i % 2)], [0.21, 0.2, 0.21], C[i % 4], "bois", [0, 0.2 * i, 0], null, undefined, N); }

// ------------------------------------------------------------------ La cabane de draps
export const FAITE = 3.3, PAN = 2.3, ZC0 = -2.1, ZC1 = 0.75;
/** Un pan de draps cousus ; `k` 0 = roulé en haut, 1 = tombé jusqu'à l'herbe. */
export function pan(L: ListeO, s: 1 | -1, k: number, vent = 0): void {
  const l = Math.hypot(FAITE, PAN), a = Math.atan2(PAN, FAITE), M = tr(null, [0, FAITE, 0], [0, 0, s * a]), C = s < 0 ? ["#FFF6E4", "#8ACBE8", "#FFD98A", "#F2A0B8"] : ["#F07A5E", "#FFF6E4", "#8AC87A", "#C2A4F0"], n = 7;
  for (let i = 0; i < n; i++) for (let j = 0; j < 4; j++) { const u = ((j + 0.5) / 4) * k, z = ZC0 + ((ZC1 - ZC0) * (i + 0.5)) / n; bx(L, [0.03 * s * Math.sin(i * 1.9 + j + vent), -l * u, z], [0.05, (l * k) / 4 + 0.02, (ZC1 - ZC0) / n + 0.02], nuance(C[(Math.floor(i / 2) + j) % 4], i % 2 ? 0.95 : 1.04), "tissu", [0, 0, 0.04 * Math.sin(i + vent * 2 + j)], M, undefined, N); }
}
function jardin(L: ListeO, nuit: boolean): void {
  for (let i = 0; i < 3; i++) sol(L, (i - 1) * 6, 0, 6, 16, nuit ? "#6A9A6A" : "#8CC46E", "herbe"); maison(L, rep([-0.4, 0, -7.6], 0), { l: 11, h: 6.2, p: 4.4, c: "#FFE0A6", toit: "#B8583E", volets: "#2E8A7A", porte: "#2E8A7A", lum: (k) => (nuit ? (k % 2 ? 0.8 : 0) : 0), etages: 2 });
  for (const s of [-1, 1]) for (const z of [ZC0, ZC1]) tube(L, [s * PAN * 1.02, 0, z], [-s * 0.16, FAITE + 0.2, z], 0.13, "#8A5A34", "bois"); tube(L, [0, FAITE, ZC0 - 0.2], [0, FAITE, ZC1 + 0.25], 0.12, "#A8743E", "bois"); pan(L, -1, 1); if (nuit) pan(L, 1, 1); bx(L, [0, 1.3, ZC0 - 0.06], [2.7, 2.6, 0.06], "#FFE9B8", "tissu", undefined, null, undefined, N);
  { const M = rep([0, FAITE + 0.12, ZC1 + 0.2]); bx(L, [0, 0, 0], [2.0, 0.6, 0.08], "#8A5A34", "bois", [0, 0, 0.05], M, undefined, N); pq(L, [0, 0, 0.055], [1.88, 0.5], texEnseigne("CABANE SECRÈTE", "#8A5A34", "#FFF3DA", 1024, 272), { M, r: [0, 0, 0.05] }); }
  // tapis, coussins, cageots, livres, lanterne
  bx(L, [0, 0.03, -0.55], [3.2, 0.06, 2.5], "#C8447A", "laine", undefined, null, undefined, N); for (const [x, z, c] of [[-1.15, -1.2, JAUNE], [-0.35, -1.35, "#F07A5E"], [0.5, -1.35, "#8ACBE8"], [1.2, -1.15, "#8AC87A"]] as const) bx(L, [x, 0.42, z], [0.8, 0.8, 0.36], c, "laine", [-0.28, 0, 0.1 * Math.sin(x * 3)], null, undefined, N);
  for (const [x, z, r] of [[-2.7, 1.5, 0.3], [2.75, 1.1, -0.3]] as const) { const M = rep([x, 0, z], r); for (let i = 0; i < 3; i++) { bx(L, [0, 0.12 + i * 0.22, 0.34], [1.0, 0.16, 0.06], "#D8A468", "bois", undefined, M, undefined, i ? N : "cageot"); bx(L, [0, 0.12 + i * 0.22, -0.34], [1.0, 0.16, 0.06], "#C8945A", "bois", undefined, M, undefined, N); for (const s of [-1, 1]) bx(L, [s * 0.47, 0.12 + i * 0.22, 0], [0.06, 0.16, 0.66], "#C8945A", "bois", undefined, M, undefined, N); } for (let i = 0; i < 5; i++) S(L, [-0.3 + 0.16 * i, 0.72, 0.1 * Math.sin(i * 3)], [0.27, 0.26, 0.27], i % 2 ? "#E2352B" : "#8AC83E", M); }
  const P = cable(L, [-3.6, 3.9, 0.95], [3.6, 3.7, 0.95], 0.6, 0.035, "#4A4A5A", 9); P.forEach((q, i) => { S(L, [q[0], q[1] - 0.14, q[2]], [0.01, 0.01, 0.01], "#FFE2A0"); sp(L, [q[0], q[1] - 0.14, q[2]], [0.19, 0.23, 0.19], ["#FFD070", "#FF9A7A", "#9AE0A0", "#9ACBFF"][i % 4], "lum", undefined, null, nuit ? 1.5 : 0.7); });
  arbre(L, [-4.0, 0, -1.5], 6.2, 0, { g: 1, c: nuit ? "#4E7E5A" : "#6AA84E" }); arbre(L, [4.2, 0, -2.2], 5.6, 0, { g: 3, c: nuit ? "#4E7E5A" : "#7AB45A" }); touffes(L, 0, 2.6, 8, 3.4, 60, 0, nuit ? "#5E8E62" : "#7AB45E");
  if (nuit) { cy(L, [1.35, 0.1, 0.35], [0.4, 0.2, 0.4], "#3A3230", "metal", undefined, null, undefined, N); cy(L, [1.35, 0.4, 0.35], [0.32, 0.42, 0.32], "#FFD88A", "lum", undefined, null, 1.1, N); cy(L, [1.35, 0.66, 0.35], [0.4, 0.1, 0.4], "#3A3230", "metal", undefined, null, undefined, N); }
}

// ------------------------------------------------------------------ La chambre du dernier étage
export const FEN: V3 = [0.45, 2.55, -2.86], FL = 1.9, FH = 1.8;
/** La chambre avec toutes ses couleurs, en petits carreaux (l'onde les repeint un à un). `porteOuverte` : trou de la porte dans le mur de gauche. */
export function chambreVive(L: ListeO, porteOuverte: boolean): void {
  const Q = 0.725, C = ["#FFBE7A", "#FFD08E"], q = (p: V3, s: V3, c: string, n: string | false) => bx(L, p, s, c, "platre", undefined, null, undefined, n);
  for (let i = 0; i < 8; i++) for (let k = 0; k < 8; k++) bx(L, [-2.54 + i * Q, -0.1, -2.45 + k * 1.02], [Q - 0.01, 0.2, 1.01], (i + k) % 2 ? "#D8924E" : "#E2A05C", "parquet", undefined, null, undefined, "sol");
  for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) { const x = -2.54 + i * Q, y = 0.36 + j * 0.74; if (Math.abs(x - FEN[0]) < FL / 2 - 0.1 && Math.abs(y - FEN[1]) < FH / 2 - 0.06) continue; q([x, y, -2.95], [Q, 0.74, 0.18], j === 0 ? "#3EA090" : C[i % 2], "mur"); }
  for (const s of [-1, 1]) for (let i = 0; i < 8; i++) for (let j = 0; j < 12; j++) { const z = -2.5 + i * Q, y = 0.36 + j * 0.74; if (s < 0 && porteOuverte && z > PCH[2] - 0.05 && z < PCH[2] + 1.5 && y < 3.2) continue; q([s * 2.99, y, z], [0.18, 0.74, Q], j === 0 ? "#3EA090" : C[i % 2], "mur"); }
  // fenêtre
  for (const x of [-FL / 2, FL / 2]) bx(L, [FEN[0] + x, FEN[1], FEN[2]], [0.13, FH + 0.12, 0.3], "#FFF9EE", "bois", undefined, null, undefined, N); for (const y of [-FH / 2, FH / 2]) bx(L, [FEN[0], FEN[1] + y, FEN[2]], [FL + 0.24, 0.13, 0.34], "#FFF9EE", "bois", undefined, null, undefined, N);
  // lit au carré, bureau vide, étagère vide, lampe, tapis
  const M = rep(LIT, PI / 2); bx(L, [0, HLIT * 0.38, 0], [1.44, HLIT * 0.6, 3.0], "#C8803E", "bois", undefined, M, undefined, "lit"); bx(L, [0, HLIT - 0.12, 0], [1.4, 0.24, 2.92], "#FFF6E4", "tissu", undefined, M, undefined, "~matelas"); for (let i = 0; i < 4; i++) bx(L, [0, HLIT + 0.0, 0.92 - i * 0.55], [1.5, 0.1, 0.55], ["#2A8BE8", "#FFC61E", "#E2352B", "#35A85A"][i], "tissu", undefined, M, undefined, "~couette"); bx(L, [0, HLIT + 0.12, -1.18], [1.0, 0.24, 0.5], "#FFFFFF", "tissu", undefined, M, undefined, "~oreiller"); bx(L, [0, HLIT * 0.95, -1.55], [1.5, HLIT * 1.9, 0.13], "#C8803E", "bois", undefined, M, undefined, "tete de lit");
  table(L, rep([2.45, 0, 0.35], -PI / 2), [1.7, 1.15, 0.85], "#D8924E", "bois", "bureau"); chaise(L, rep([1.85, 0, 0.95], PI / 2 + 0.3), 0.46, "#C8803E", "bois", "#F07A5E"); cy(L, [2.55, 1.2, -0.2], [0.34, 0.08, 0.34], "#2A8BE8", "tole", undefined, null, undefined, N); tube(L, [2.55, 1.2, -0.2], [2.5, 1.85, -0.1], 0.05, "#2A8BE8", "metal"); cy(L, [2.42, 1.86, 0.0], [0.42, 0.26, 0.42], "#FFC61E", "tole", [0.4, 0, 0.4], null, undefined, N);
  tapis(L, [-0.1, 0, 0.55], [3.0, 1.9], "#E8508A", "#FFE2A0");
}
const chambreFroide = (o: boolean): ListeO => { const L = liste(); chambreVive(L, o); return teinter(L, () => 1); };

// ------------------------------------------------------------------ Le train
export const ZW = -1.12;
function train(L: ListeO): void {
  sol(L, -0.4, 1.4, 3.7, 6.4, "#7A6AA0", "laine"); const c = "#F4E6C8", b = "#C8503E";
  // paroi du fond : grande vitre derrière elles ; à droite, une vitre toute proche
  for (const [x, y, w, h] of [[-0.4, 0.6, 3.6, 1.2], [-0.4, 4.75, 3.6, 3.3], [-2.05, 2.1, 0.32, 2.0], [1.2, 2.1, 0.2, 2.0]] as const) bx(L, [x, y, ZW], [w, h, 0.16], y < 1 ? b : c, "lisse", undefined, null, undefined, "paroi");
  for (const y of [1.18, 3.12]) bx(L, [-0.4, y, ZW + 0.05], [3.3, 0.1, 0.24], "#8A93A6", "metal", undefined, null, undefined, N); bx(L, [-0.42, 2.15, ZW + 0.02], [0.09, 1.9, 0.12], "#8A93A6", "metal", undefined, null, undefined, N);
  for (const [z, y, w, h] of [[1.2, 0.6, 5.0, 1.2], [1.2, 4.75, 5.0, 3.3], [-0.95, 2.1, 0.3, 2.0], [1.75, 2.1, 0.24, 2.0]] as const) bx(L, [1.38, y, z], [0.16, h, w], y < 1 ? b : c, "lisse", undefined, null, undefined, "paroi"); bx(L, [1.34, 1.2, 0.4], [0.26, 0.09, 2.6], "#8A93A6", "metal", undefined, null, undefined, N);
  for (const [z, y, w, h] of [[1.2, 0.6, 5.0, 1.2], [1.2, 3.8, 5.0, 5.2]] as const) bx(L, [-2.2, y, z], [0.16, h, w], y < 1 ? b : c, "lisse", undefined, null, undefined, "paroi"); bx(L, [-2.1, 2.4, 0.3], [0.06, 1.2, 0.9], "#FFFDF4", "papier", undefined, null, undefined, N);
  // banquette
  bx(L, [-0.4, BANQ / 2 - 0.04, -0.28], [3.3, BANQ - 0.08, 1.1], "#3A4A86", "tissu", undefined, null, undefined, "banquette"); for (let i = 0; i < 3; i++) { bx(L, [-1.5 + i * 1.08, BANQ - 0.07, -0.2], [1.05, 0.16, 1.2], "#4A62B0", "tissu", undefined, null, undefined, "~assise"); bx(L, [-1.5 + i * 1.08, BANQ + 0.42, -0.86], [1.05, 0.9, 0.22], "#5A72C0", "tissu", [-0.1, 0, 0], null, undefined, "~dossier"); }
  // porte-bagages, afficheur (le texte change : effets), tablette
  for (const y of [3.3]) for (const z of [-0.95, -0.7, -0.45]) tube(L, [-2.1, y, z], [1.25, y, z], 0.05, "#C8CCD4", "metal"); bx(L, [-1.35, 3.62, -0.72], [0.9, 0.5, 0.5], "#8A5A34", "cuir", undefined, null, undefined, N); bx(L, [-1.35, 3.62, -0.72], [0.14, 0.52, 0.52], "#F2D9A8", "cuir", undefined, null, undefined, N);
  bx(L, [0.28, 3.62, -0.86], [1.9, 0.44, 0.14], "#22283A", "metal", undefined, null, undefined, N);
}

// ------------------------------------------------------------------ L'immeuble, étage après étage
export const ETH = 2.9, NET = 6, XF = [-3.3, 0, 3.3];
export function immeubleVif(L: ListeO): void {
  const C = ["#FFB86A", "#F78A6A", "#FFD27A", "#8AD0B0", "#9AC0F2", "#D8A8F0"];
  for (let e = 0; e < NET; e++) { for (let i = 0; i < 10; i++) for (let j = 0; j < 4; j++) { const x = -4.5 + i * 1.0, y = e * ETH + 0.36 + j * 0.725; if (e !== 2 && XF.some((q) => Math.abs(x - q) < 0.72) && j > 0 && j < 3) continue; if (e === 2 && Math.abs(x) < 1.6 && j < 3) continue; if (e === 2 && Math.abs(Math.abs(x) - 3.3) < 0.72 && j > 0 && j < 3) continue; bx(L, [x, y, 0], [1.0, 0.725, 0.4], nuance(C[e], i % 2 ? 1 : 0.95), "platre", undefined, null, undefined, "facade"); } bx(L, [0, (e + 1) * ETH, 0.06], [10.3, 0.2, 0.62], "#FFF6E4", "pierre", undefined, null, undefined, N); }
  // balcon du milieu : dalle, garde-corps
  bx(L, [0, 2 * ETH - 0.1, 0.75], [4.4, 0.2, 1.7], "#FFF6E4", "pierre", undefined, null, undefined, "balcon"); for (let i = 0; i < 12; i++) bx(L, [-2.1 + i * 0.382, 2 * ETH + 0.42, 1.52], [0.07, 0.84, 0.07], "#2E8A7A", "metal", undefined, null, undefined, N); bx(L, [0, 2 * ETH + 0.86, 1.52], [4.4, 0.1, 0.12], "#2E8A7A", "metal", undefined, null, undefined, N); for (const x of [-1.5, 1.5]) for (let k = 0; k < 6; k++) S(L, [x + 0.16 * (k - 2.5), 2 * ETH + 0.96 + 0.08 * (k % 2), 1.55], [0.24, 0.24, 0.24], ["#E2352B", "#5E9A4E", "#FFC61E"][k % 3]);
  // jardinières et volets
  for (let e = 0; e < NET; e++) for (const x of XF) { if (e === 2 && x === 0) continue; for (const s of [-1, 1]) bx(L, [x + s * 0.98, e * ETH + 1.45, 0.26], [0.46, 1.5, 0.1], ["#2E8A7A", "#C8447A", "#2A6BDB"][(e + (x > 0 ? 1 : 0)) % 3], "bois", undefined, null, undefined, N); bx(L, [x, e * ETH + 0.62, 0.36], [1.5, 0.2, 0.4], "#A85A34", "bois", undefined, null, undefined, N); for (let k = 0; k < 5; k++) S(L, [x - 0.56 + k * 0.28, e * ETH + 0.8, 0.4], [0.24, 0.22, 0.24], [ARC[(k + e) % 7], "#5E9A4E"][k % 2]); }
  sol(L, 0, 4, 14, 8, "#D8D2C4", "beton");
}
// ------------------------------------------------------------------ Le quai
function quai(L: ListeO): void {
  for (let i = 0; i < 5; i++) { sol(L, 0.55, 6 - i * 6, 5.1, 6, i % 2 ? "#D8CDBA" : "#E0D6C4", "carrelage"); bx(L, [-1.72, 0.012, 6 - i * 6], [0.3, 0.05, 5.96], JAUNE, "beton", undefined, null, undefined, N); bx(L, [-2.0, -0.02, 6 - i * 6], [0.14, 0.14, 6], "#F6F2E8", "pierre", undefined, null, undefined, N); } sol(L, -5, -6, 5.8, 34, "#8A7E74", "pierre", -0.9);
  // le train bleu et crème, le long du quai
  for (let i = 0; i < 4; i++) { const z = 5.6 - i * 7.6; bx(L, [-3.75, 1.0, z], [3.0, 2.2, 7.3], "#C8503E", "lisse", undefined, null, undefined, "train"); bx(L, [-3.75, 2.75, z], [3.02, 1.3, 7.3], "#F4E6C8", "lisse", undefined, null, undefined, "train"); bx(L, [-3.75, 3.6, z], [2.8, 0.42, 7.2], "#8A93A6", "metal", undefined, null, undefined, N); for (let k = 0; k < 4; k++) { const Z = z - 2.7 + k * 1.8; if (k === 1) { bx(L, [-2.22, 1.55, Z], [0.08, 2.8, 1.15], "#3A4A86", "lisse", undefined, null, undefined, N); bx(L, [-2.16, 2.2, Z], [0.05, 1.0, 0.76], "#FFE3B4", "lum", undefined, null, 0.6, N); } else { bx(L, [-2.22, 2.35, Z], [0.07, 1.0, 1.3], "#FFE3B4", "lum", undefined, null, 0.55, N); for (const q of [-0.68, 0.68]) bx(L, [-2.19, 2.35, Z + q], [0.08, 1.1, 0.1], "#8A93A6", "metal", undefined, null, undefined, N); } } }
  // la gare : mur de briques, fenêtres, horloge, bancs
  for (let i = 0; i < 4; i++) { bx(L, [3.55, 2.4, 4.5 - i * 7], [0.5, 4.8, 6.98], i % 2 ? "#D8785A" : "#E08466", "brique", undefined, null, undefined, "gare"); bx(L, [3.28, 0.5, 4.5 - i * 7], [0.12, 1.0, 6.98], "#8A4A3A", "carrelage", undefined, null, undefined, N); for (const q of [-1.8, 1.8]) { bx(L, [3.27, 2.5, 4.5 - i * 7 + q], [0.08, 1.7, 1.4], "#FFE3B4", "lum", undefined, null, 0.5, N); for (const k of [-0.74, 0, 0.74]) bx(L, [3.23, 2.5, 4.5 - i * 7 + q + k], [0.1, 1.8, 0.1], "#FFF9EE", "bois", undefined, null, undefined, N); } }
  banc(L, rep([2.55, 0, -2.2], -PI / 2), 2.4, "#2E8A7A", ASSISE(0.93)); banc(L, rep([2.55, 0, -10.4], -PI / 2), 2.4, "#2E8A7A", ASSISE(0.93));
  for (const z of [1.6, -7.6, -14]) { cy(L, [2.1, 2.2, z], [0.2, 4.4, 0.2], "#2E5A6E", "metal", undefined, null, undefined, "pilier"); bx(L, [1.0, 4.45, z], [5.0, 0.18, 0.2], "#2E5A6E", "metal", undefined, null, undefined, N); for (const s of [-1, 1]) tube(L, [2.1, 3.6, z], [2.1 + s * 0.8, 4.4, z], 0.1, "#2E5A6E", "metal"); } for (let i = 0; i < 8; i++) bx(L, [1.1, 4.62, 3.4 - i * 2.9], [4.9, 0.12, 2.86], i % 2 ? "#F4E6C8" : "#EAD8B4", "tole", [0, 0, 0.05], null, undefined, N);
  { const M = rep([0.35, 3.72, -8.4]); for (const x of [-1.3, 1.3]) cy(L, [x, 0.5, 0], [0.06, 0.6, 0.06], "#2E5A6E", "metal", undefined, M, undefined, N); bx(L, [0, 0, 0], [3.3, 0.76, 0.12], "#2FA35A", "tole", undefined, M, undefined, N); pq(L, [0, 0, 0.07], [3.2, 0.68], texEnseigne("TOUT DROIT", "#2FA35A", "#FFFFFF", 1024, 218), { M }); }
  pancarte(L, [-1.32, 0, -9.2], 0.2, [0.92, 1.08], texRegle("29"), 1.95);
  for (const [x, z] of [[2.72, -5.6], [2.72, 0.9]] as const) { cy(L, [x, 0.34, z], [0.72, 0.68, 0.72], "#C86A3E", "mat", undefined, null, undefined, "pot"); for (let i = 0; i < 9; i++) S(L, [x + 0.25 * Math.sin(i * 2.4), 0.84 + 0.25 * alea(i), z + 0.25 * Math.cos(i * 2.4)], [0.36, 0.34, 0.36], ["#5E9A4E", "#F06A8A", "#74B05C"][i % 3]); }
  // au bout du quai : collines et ville
  for (let i = 0; i < 7; i++) S(L, [-14 + i * 5, -1.5, -34 - 3 * (i % 2)], [11, 9 + 3 * (i % 3), 8], ["#8AB88A", "#9AC898", "#7AA88A"][i % 3]);
}

export const fixe = memoLieu((ou) => {
  const L = liste();
  switch (ou) {
    case "seuil": seuil(L); break;
    case "facade": facade(L); break;
    case "perron": facade(L, false); break;
    case "rue": rue(L); break;
    case "rueFin": rue(L, true); break;
    case "piece": piece(L, false); break;
    case "pieceSoir": piece(L, true); jouets(L); break;
    case "jardin": jardin(L, false); break;
    case "jardinNuit": jardin(L, true); break;
    case "chambre": return chambreFroide(false);
    case "chambreP": return chambreFroide(true);
    case "train": train(L); break;
    case "quai": quai(L); break;
    default: break; // chambreV et immeuble : repeints image par image (effets.ts)
  }
  return L;
});
export { N, commode, tasse };

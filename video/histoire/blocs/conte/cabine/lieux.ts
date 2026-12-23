/** « Cabine » — les lieux fixes : cabine photo (intérieur et extérieur), hall de la gare un lendemain de Noël, voie de chemin de fer en maquette, compartiment de train. PUR. */
import { PI, alea, tr, type M4, type V3 } from "../fleurs/poses";
import { ASSISE, affiche, banc, cadre, carton, nuance, repere, sol } from "../atelier/decors";
import { bx, cable, cy, liste, pq, sp, tube, type ListeO } from "../atelier/dessin";
import { CX, ENT, HC, MONNAIE_V, SIEGE, ZF, ZR, ZV } from "./histoire";
import { texBande, texDeparts, texFeuille, texHorloge, texTexte } from "./toile";

export type Lieu = "face" | "vitre" | "dos" | "coupe" | "gare" | "gareApres" | "voie" | "maquette" | "train";
const MURINT = "#D3E0E6", CAB = "#17808C", CAB2 = "#F4EAD2", INOX = "#B9C2CC";
export const FOND = "#BDB0E2";

/** Tabouret à vis : socle, vis filetée, assise ronde rouge brique. */
export function tabouret(L: ListeO): void {
  cy(L, [0, 0.05, 0], [0.78, 0.09, 0.78], "#5A626E", "metal", undefined, null, undefined, false);
  cy(L, [0, 0.3, 0], [0.13, 0.5, 0.13], INOX, "metal", undefined, null, undefined, false);
  for (let i = 0; i < 8; i++) cy(L, [0, 0.13 + i * 0.048, 0], [0.18, 0.018, 0.18], "#8C96A2", "metal", [0.1, 0, 0], null, undefined, false);
  cy(L, [0, SIEGE - 0.13, 0], [0.74, 0.05, 0.74], "#5A626E", "metal", undefined, null, undefined, false);
  cy(L, [0, SIEGE - 0.055, 0], [1.2, 0.11, 1.2], "#2B3648", "cuir", undefined, null, undefined, "tabouret");
  cy(L, [0, SIEGE - 0.07, 0], [1.23, 0.03, 1.23], INOX, "metal", undefined, null, undefined, false);
}
/** La cabine. `avant` : panneau de la vitre ; `droite` : paroi +x (ôtée pour la coupe) ; `dehors` : habillage extérieur et enseigne. */
function cabine(L: ListeO, o: { avant?: boolean; droite?: boolean; fond?: boolean; dehors?: boolean }): void {
  const zc = (ZF + ZV) / 2, lz = ZV - ZF, F = false as const;
  bx(L, [0, -0.03, zc], [2 * CX, 0.084, lz], "#59626E", "carrelage", undefined, null, undefined, "sol");
  // parois : intérieur clair, bas en tôle, plinthe
  if (o.droite !== false) {
    bx(L, [CX + 0.05, HC / 2, zc], [0.1, HC, lz], MURINT, "tole", undefined, null, undefined, "paroi");
    bx(L, [CX - 0.012, 0.5, zc], [0.03, 1.0, lz], "#5E7C8A", "tole", undefined, null, undefined, F);
    bx(L, [CX - 0.02, 1.01, zc], [0.05, 0.05, lz], INOX, "metal", undefined, null, undefined, F);
    if (!o.dehors) affiche(L, [CX - 0.012, 2.05, -0.28], -PI / 2, [0.72, 0.9], texTexte("4poses", 512, 640, "#FFE9A8", [["4 POSES", 1.2, "#C22A3A"], ["SOURIEZ !", 0.8, "#1E3A5A"], ["2 €", 1.4, "#1E3A5A"]], { bord: "#C22A3A" }), -0.02);
    for (let i = 0; i < 6; i++) bx(L, [CX - 0.012, 2.72 + i * 0.05, 0.62], [0.03, 0.022, 0.5], "#7C8C98", "metal", undefined, null, undefined, F);
    bx(L, [CX - 0.05, 2.35, -0.86], [0.1, 0.06, 0.06], INOX, "metal", undefined, null, undefined, F);
  }
  for (const [z0, z1, y0, y1] of [[ENT.z1, ZV, 0, HC], [ZF, ENT.z0, 0, HC], [ENT.z0, ENT.z1, ENT.haut + 0.06, HC]] as Array<[number, number, number, number]>) {
    bx(L, [-CX - 0.05, (y0 + y1) / 2, (z0 + z1) / 2], [0.1, y1 - y0, z1 - z0], MURINT, "tole", undefined, null, undefined, "paroi");
    if (y0 === 0) bx(L, [-CX + 0.012, 0.5, (z0 + z1) / 2], [0.03, 1.0, z1 - z0], "#5E7C8A", "tole", undefined, null, undefined, F);
  }
  for (const z of [ENT.z0, ENT.z1]) bx(L, [-CX - 0.05, HC / 2, z], [0.18, HC, 0.07], INOX, "metal", undefined, null, undefined, F);
  tube(L, [-CX - 0.02, ENT.haut, ENT.z0], [-CX - 0.02, ENT.haut, ENT.z1], 0.05, INOX, "metal");
  if (o.fond !== false) bx(L, [0, HC / 2, ZF - 0.05], [2 * CX, HC, 0.1], MURINT, "tole", undefined, null, undefined, "paroi");
  // tringle du rideau rouge, plafond et dalle lumineuse
  tube(L, [-CX, 3.06, ZR], [CX, 3.06, ZR], 0.06, INOX, "metal");
  bx(L, [0, HC + 0.05, zc], [2 * CX + 0.2, 0.1, lz], "#C2CED6", "tole", undefined, null, undefined, F);
  bx(L, [0, HC - 0.02, 0.25], [1.5, 0.05, 0.8], "#FFF6E4", "lum", undefined, null, 1.05, F);
  for (const x of [-0.8, 0.8]) bx(L, [x, HC - 0.02, 0.25], [0.06, 0.07, 0.86], INOX, "metal", undefined, null, undefined, F);
  // tube néon au-dessus du rideau rouge : la source de lumière se voit
  bx(L, [0, HC - 0.05, ZR + 0.34], [2.1, 0.07, 0.16], INOX, "metal", undefined, null, undefined, F); cy(L, [0, HC - 0.12, ZR + 0.34], [0.075, 1.94, 0.075], "#FFF4DC", "lum", [0, 0, PI / 2], null, 1.3, F);
  tabouret(L);
  if (o.avant) panneau(L);
  if (o.dehors) dehors(L);
}
/** Côté machine : vitre noire de l'objectif, réflecteurs, consignes, monnayeur, fente chromée. */
function panneau(L: ListeO): void {
  const F = false as const, z = ZV;
  bx(L, [0, HC / 2, z + 0.05], [2 * CX, HC, 0.1], "#8FA3AF", "tole", undefined, null, undefined, "panneau");
  bx(L, [0, 0.52, z - 0.02], [2 * CX, 1.04, 0.05], "#4E6875", "tole", undefined, null, undefined, F);
  bx(L, [0, 1.88, z - 0.03], [1.12, 1.12, 0.07], INOX, "metal", undefined, null, undefined, F);
  bx(L, [0, 1.88, z - 0.06], [0.98, 0.98, 0.05], "#070A12", "lisse", undefined, null, undefined, F);
  cy(L, [0, 1.98, z - 0.09], [0.3, 0.04, 0.3], "#1C2536", "lisse", [PI / 2, 0, 0], null, undefined, F);
  cy(L, [0, 1.98, z - 0.11], [0.17, 0.04, 0.17], "#35507E", "lisse", [PI / 2, 0, 0], null, undefined, F);
  sp(L, [0.045, 2.03, z - 0.13], [0.04, 0.04, 0.02], "#EAF4FF", "lum", undefined, null, 1.2);
  for (const x of [-0.5, 0.5]) for (let i = 0; i < 5; i++) sp(L, [x * 0.86, 1.5 + i * 0.19, z - 0.095], [0.075, 0.075, 0.03], "#FFF2D8", "lum", undefined, null, 1.1);
  for (const x of [-0.72, 0.72]) bx(L, [x, 2.15, z - 0.03], [0.2, 1.3, 0.06], "#FFF4E2", "lum", undefined, null, 0.95, F);
  for (let i = 0; i < 4; i++) pq(L, [0.36 - i * 0.24, 2.66, z - 0.012], [0.18, 0.2], texTexte(`n${i}`, 128, 142, "#F4EAD2", [[String(i + 1), 1, "#1E3A5A"]], { bord: "#1E3A5A" }), { r: [0, PI, 0] });
  // monnayeur
  const [mx, my] = MONNAIE_V;
  bx(L, [mx, my - 0.06, z - 0.05], [0.44, 0.72, 0.12], "#2F3B4C", "tole", undefined, null, undefined, "monnayeur");
  bx(L, [mx, my, z - 0.115], [0.24, 0.24, 0.03], INOX, "metal", undefined, null, undefined, F);
  bx(L, [mx, my, z - 0.135], [0.034, 0.15, 0.014], "#0A0C12", "mat", undefined, null, undefined, F);
  cy(L, [mx, my - 0.27, z - 0.12], [0.14, 0.05, 0.14], "#D8303A", "lisse", [PI / 2, 0, 0], null, undefined, F);
  pq(L, [mx, my + 0.24, z - 0.115], [0.36, 0.17], texTexte("2e", 256, 120, "#FFD23A", [["2 €", 1, "#14202E"]]), { r: [0, PI, 0] });
  // fente des photos
  bx(L, [0.84, 1.36, z - 0.05], [0.42, 0.6, 0.12], "#2F3B4C", "tole", undefined, null, undefined, F);
  bx(L, [0.84, 1.5, z - 0.12], [0.34, 0.12, 0.05], INOX, "metal", undefined, null, undefined, F);
  bx(L, [0.84, 1.49, z - 0.15], [0.26, 0.05, 0.02], "#0A0C12", "mat", undefined, null, undefined, F);
}
/** Habillage extérieur (face −x surtout) : tôle turquoise, bande crème, enseigne lumineuse, exemples de photos. */
function dehors(L: ListeO): void {
  const F = false as const, x = -CX - 0.13, zc = (ZF + ZV) / 2, R = -PI / 2;
  const peau = (z0: number, z1: number, y0: number, y1: number, c = CAB) => bx(L, [x, (y0 + y1) / 2, (z0 + z1) / 2], [0.07, y1 - y0, z1 - z0], c, "tole", undefined, null, undefined, F);
  peau(ENT.z1, ZV + 0.1, 0, HC); peau(ZF - 0.1, ENT.z0, 0, HC); peau(ENT.z0, ENT.z1, ENT.haut, HC);
  bx(L, [x - 0.03, 0.12, (ENT.z1 + ZV + 0.1) / 2], [0.05, 0.24, ZV + 0.1 - ENT.z1], "#0E4E58", "tole", undefined, null, undefined, F);
  bx(L, [x - 0.03, 0.12, (ZF - 0.1 + ENT.z0) / 2], [0.05, 0.24, ENT.z0 - ZF + 0.1], "#0E4E58", "tole", undefined, null, undefined, F);
  bx(L, [x - 0.03, HC - 0.1, zc], [0.05, 0.16, ZV - ZF + 0.2], CAB2, "tole", undefined, null, undefined, F);
  for (const z of [ZV + 0.14, ZF - 0.14]) { bx(L, [0, HC / 2, z], [2 * CX + 0.34, HC, 0.08], CAB, "tole", undefined, null, undefined, "paroi"); bx(L, [0, HC - 0.1, z * 1.01], [2 * CX + 0.36, 0.16, 0.08], CAB2, "tole", undefined, null, undefined, F); }
  bx(L, [CX + 0.15, HC / 2, zc], [0.08, HC, ZV - ZF + 0.2], CAB, "tole", undefined, null, undefined, "paroi");
  bx(L, [0, HC + 0.12, zc], [2 * CX + 0.4, 0.12, ZV - ZF + 0.36], CAB2, "tole", undefined, null, undefined, "toit");
  // petite plaque émaillée au-dessus de l'entrée : la règle que les deux frères n'ont jamais respectée
  bx(L, [x - 0.075, 2.925, 0], [0.05, 0.36, 1.36], "#17303C", "tole", undefined, null, undefined, F);
  pq(L, [x - 0.103, 2.925, 0], [1.3, 0.31], texTexte("max", 1024, 244, "#EBD9AE", [["1 PERSONNE MAX", 1, "#A01422"]], { bord: "#17303C" }), { r: [0, R, 0], rug: 0.95 });
  // enseigne
  bx(L, [-CX + 0.05, HC + 0.58, zc], [0.34, 0.78, 3.0], "#C8303C", "tole", undefined, null, undefined, F);
  pq(L, [-CX - 0.13, HC + 0.58, zc], [2.8, 0.6], texTexte("photos", 1024, 220, "#FFF3D0", [["PHOTOS", 1, "#C8202E"]]), { r: [0, R, 0], lum: 0.95 });
  for (let i = 0; i < 13; i++) for (const s of [-1, 1]) sp(L, [-CX - 0.14, HC + 0.58 + s * 0.35, zc - 1.44 + i * 0.24], [0.09, 0.09, 0.09], i % 2 ? "#FFD27A" : "#FFF0C0", "lum", undefined, null, 1.35);
  cadre(L, [x - 0.045, 1.86, 1.16], R, [0.34, 1.29], texBande("s1"), "#F4EAD2");
  affiche(L, [x - 0.045, 1.95, -1.58], R, [1.1, 1.3], texTexte("ext", 640, 756, "#FFD94A", [["4 PHOTOS", 1.1, "#17303C"], ["2 €", 1.7, "#C8202E"], ["EN 3 MINUTES", 0.7, "#17303C"]], { bord: "#17303C" }), 0.02);
  bx(L, [x - 0.05, 0.92, 1.16], [0.1, 0.2, 0.44], INOX, "metal", undefined, null, undefined, F);
  bx(L, [x - 0.1, 0.92, 1.16], [0.03, 0.06, 0.34], "#0A0C12", "mat", undefined, null, undefined, F);
}

/** Valise à roulettes : poignée tirée, sangle, autocollants. */
export function valise(L: ListeO, M: M4, c: string, c2 = "#F2E2CC", h = 1.05): void {
  bx(L, [0, h / 2 + 0.09, 0], [0.74, h, 0.42], c, "lisse", undefined, M, undefined, "~valise");
  for (let i = -2; i <= 2; i++) bx(L, [i * 0.14, h / 2 + 0.09, 0], [0.045, h * 0.9, 0.45], nuance(c, 0.84), "lisse", undefined, M, undefined, false);
  bx(L, [0, h * 0.62, 0], [0.77, 0.09, 0.45], c2, "tissu", undefined, M, undefined, false);
  for (const x of [-0.26, 0.26]) { cy(L, [x, 0.06, 0.12], [0.13, 0.07, 0.13], "#1E2026", "mat", [0, 0, PI / 2], M, undefined, false); cy(L, [x, 0.06, -0.12], [0.13, 0.07, 0.13], "#1E2026", "mat", [0, 0, PI / 2], M, undefined, false); }
}
function sapin(L: ListeO, p: V3, h: number): void {
  const G = ["#FFD27A", "#E8483C", "#6AC8F0", "#FFE9B0", "#F0A83A"];
  cy(L, [p[0], 0.4, p[2]], [1.3, 0.8, 1.3], "#A8303A", "tole", undefined, null, undefined, "pot");
  bx(L, [p[0], h * 0.13, p[2]], [0.36, h * 0.2, 0.36], "#5A3E2A", "bois", undefined, null, undefined, "tronc");
  for (let i = 0; i < 7; i++) {
    const u = i / 7, l = h * 0.52 * (1 - u) + 0.2, y = h * (0.2 + 0.77 * u);
    for (const a of [0, PI / 6, PI / 3]) bx(L, [p[0], y, p[2]], [l, h * 0.11, l], ["#2A6B45", "#235C3B", "#317A4F"][(i + Math.round(a * 2)) % 3], "herbe", [0, a + i * 0.3, 0], null, undefined, "~sapin");
    for (let k = 0; k < 9 - i; k++) { const a = k * 2.4 + i, r = l * 0.6; sp(L, [p[0] + Math.sin(a) * r, y - 0.05, p[2] + Math.cos(a) * r], [0.2, 0.2, 0.2], G[(i + k) % 5], k % 2 ? "lum" : "lisse", undefined, null, 1.25); }
  }
  bx(L, [p[0], h * 0.99, p[2]], [0.42, 0.42, 0.12], "#FFD95A", "lum", [0, PI / 2, PI / 4], null, 1.3, false);
  // les paquets déjà ouverts : lendemain de Noël
  for (let i = 0; i < 5; i++) { const a = 0.7 + i * 1.2; carton(L, [p[0] + Math.sin(a) * 2.1, 0, p[2] + Math.cos(a) * 2.1], [0.6 + 0.2 * alea(i), 0.4 + 0.2 * alea(i * 3), 0.6], a, i % 2 === 0); }
}
/** Hall : grande verrière en arc, horloge, panneaux, sapin, bancs, bagages. Axe du hall = x (la cabine regarde vers −x). */
function hall(L: ListeO): void {
  const F = false as const, X0 = -20, X1 = 11, Z = 11, xc = (X0 + X1) / 2, lx = X1 - X0;
  sol(L, xc, 0, lx, 2 * Z, "#CFC6B6", "carrelage");
  for (const z of [-3.6, 3.6]) bx(L, [xc, 0.004, z], [lx, 0.012, 0.5], "#8C7F76", "carrelage", undefined, null, undefined, F);
  for (let i = 0; i < 6; i++) bx(L, [X0 + 3 + i * 5, 0.003, 0], [0.4, 0.01, 2 * Z], "#A89C90", "carrelage", undefined, null, undefined, F);
  // verrière : arcs d'acier, vitres claires
  const N = 10, Y0 = 6.4, H1 = 5.6, P = (k: number): [number, number] => { const a = PI * (k / N); return [-Math.cos(a) * Z, Y0 + Math.sin(a) * H1]; };
  for (let k = 0; k < N; k++) {
    const [z0, y0] = P(k), [z1, y1] = P(k + 1), l = Math.hypot(z1 - z0, y1 - y0);
    bx(L, [xc, (y0 + y1) / 2 + 0.16, (z0 + z1) / 2], [lx, 0.04, l * 1.01], ["#A9CFEA", "#B9D9EE", "#C8E2F2"][k % 3], "lum", [-Math.atan2(y1 - y0, z1 - z0), 0, 0], null, 0.82, F);
    for (let i = 0; i <= 8; i++) { const x = X0 + (i / 8) * lx; tube(L, [x, y0, z0], [x, y1, z1], 0.24, "#3E6A66", "metal"); }
    tube(L, [X0, y0, z0], [X1, y0, z0], 0.12, "#4C7A76", "metal");
  }
  for (const x of [X0, X1]) {
    // pignons : pierre claire et grande baie en arc
    const s = x === X0 ? 1 : -1;
    bx(L, [x - s * 0.2, 1.6, 0], [0.4, 3.2, 2 * Z], "#D9C8AC", "pierre", undefined, null, undefined, "mur");
    for (const q of [-1, 1]) bx(L, [x - s * 0.2, 5, q * 9.4], [0.4, 10, 3.2], "#D9C8AC", "pierre", undefined, null, undefined, "mur");
    bx(L, [x - s * 0.32, 6.6, 0], [0.1, 9.8, 16.4], "#B8D8EC", "lum", undefined, null, 0.86, F);
    for (let i = -7; i <= 7; i++) bx(L, [x - s * 0.2, 6.6, i * 1.12], [0.14, 9.8, 0.11], "#3E6A66", "metal", undefined, null, undefined, F);
    for (let i = 0; i < 6; i++) bx(L, [x - s * 0.18, 3.3 + i * 1.5, 0], [0.14, 0.11, 16.4], "#3E6A66", "metal", undefined, null, undefined, F);
  }
  for (const q of [-1, 1]) {
    bx(L, [xc, 3.2, q * (Z + 0.2)], [lx, 6.4, 0.4], "#DCCBB0", "pierre", undefined, null, undefined, "mur");
    bx(L, [xc, 6.2, q * (Z - 0.1)], [lx, 0.4, 0.5], "#C2AE90", "pierre", undefined, null, undefined, F);
    for (let i = 0; i < 6; i++) {
      const x = X0 + 2.8 + i * 5.1, c = ["#C8503C", "#2E6A8A", "#D89A2E", "#4C8A5A"][(i + (q > 0 ? 1 : 0)) % 4];
      bx(L, [x, 1.7, q * (Z - 0.05)], [3.2, 3.4, 0.2], "#5A4438", "bois", undefined, null, undefined, F);
      bx(L, [x, 1.6, q * (Z - 0.17)], [2.8, 2.6, 0.08], "#FFE2AE", "lum", undefined, null, 0.8, F);
      for (const k of [-1, 0, 1]) bx(L, [x + k * 0.93, 1.6, q * (Z - 0.23)], [0.08, 2.6, 0.06], "#5A4438", "bois", undefined, null, undefined, F);
      for (let k = 0; k < 7; k++) bx(L, [x - 1.38 + k * 0.46, 3.24, q * (Z - 0.62)], [0.46, 0.08, 1.0], k % 2 ? "#F6EEDC" : c, "tissu", [q * 0.32, 0, 0], null, undefined, F);
    }
  }
  // horloge suspendue, panneaux des départs
  const h: V3 = [-9.2, 6.3, -2.6];
  tube(L, [h[0], 11.2, h[2]], [h[0], h[1] + 1.0, h[2]], 0.14, "#2E3440", "metal");
  cy(L, h, [2.2, 0.36, 2.2], "#2E3440", "metal", [0, 0, PI / 2], null, undefined, F);
  for (const s of [-1, 1]) {
    pq(L, [h[0] + s * 0.19, h[1], h[2]], [2.0, 2.0], texHorloge(), { r: [0, s * PI / 2, 0], alpha: true });
    const M = tr(null, [h[0] + s * 0.22, h[1], h[2]], [0, s * PI / 2, 0]);
    bx(L, [0.2, 0.17, 0], [0.09, 0.62, 0.03], "#1E2430", "mat", [0, 0, -0.9], M, undefined, F); bx(L, [-0.27, 0.27, 0.01], [0.06, 0.86, 0.03], "#1E2430", "mat", [0, 0, 0.8], M, undefined, F);
  }
  for (const [x, z, ry] of [[-15.5, 2.8, PI / 2], [6.8, -5.2, -PI / 2]]) {
    const M = tr(null, [x, 5.4, z], [0, ry, 0]);
    bx(L, [0, 0, 0], [4.6, 2.9, 0.26], "#232A36", "tole", undefined, M, undefined, F);
    pq(L, [0, 0, 0.14], [4.4, 2.72], texDeparts(), { M, lum: 0.85 });
    for (const k of [-1.7, 1.7]) tube(L, [x, 6.8, z + (ry > 0 ? -k : k)], [x, 11, z + (ry > 0 ? -k : k)], 0.09, "#2E3440", "metal");
  }
  // suspensions allumées : la lumière du hall a une source visible
  for (const [px, pz] of [[-5.6, -3.4], [-5.6, 3.4], [-10.4, -3.4], [-10.4, 3.4], [1.6, -3.6], [1.6, 3.6]]) {
    tube(L, [px, 10.6, pz], [px, 5.75, pz], 0.05, "#2E3440", "metal"); cy(L, [px, 5.62, pz], [0.9, 0.24, 0.9], "#1F4C48", "tole", undefined, null, undefined, F); cy(L, [px, 5.74, pz], [0.44, 0.2, 0.44], "#1F4C48", "tole", undefined, null, undefined, F);
    sp(L, [px, 5.45, pz], [0.5, 0.42, 0.5], "#FFE6B0", "lum", undefined, null, 1.35);
  }
  sapin(L, [-12.2, 0, -5.4], 7);
  banc(L, repere([-5.4, 0, 5.6], PI), 3.2, "#8A5A34"); banc(L, repere([-11, 0, 6.2], PI), 3.2, "#8A5A34"); banc(L, repere([3.6, 0, -6.6], 0), 3.0, "#8A5A34");
  valise(L, repere([-3.4, 0, 5.4], 0.5), "#3A6AA8"); valise(L, repere([-13.2, 0, 5.4], 1.9), "#D8843A"); valise(L, repere([-13.9, 0, 4.7], 1.4), "#4C8A5A", "#F2E2CC", 0.8);
  // poubelle qui déborde de papier cadeau
  cy(L, [3.4, 0.6, 3.2], [0.86, 1.2, 0.86], "#3A5A52", "tole", undefined, null, undefined, "poubelle");
  for (let i = 0; i < 9; i++) bx(L, [3.4 + 0.5 * (alea(i) - 0.5), 1.24 + 0.2 * alea(i * 3), 3.2 + 0.5 * (alea(i * 5) - 0.5)], [0.34, 0.04, 0.3], ["#E8483C", "#F2C23C", "#5AA8D8", "#F6EEDC"][i % 4], "papier", [alea(i) * 2, i, alea(i * 7) * 2], null, undefined, F);
  for (let i = 0; i < 7; i++) bx(L, [-10.6 + 3 * alea(i * 3), 0.03, -4.4 + 3.4 * alea(i * 5)], [0.36, 0.03, 0.28], ["#E8483C", "#F2C23C", "#5AA8D8"][i % 3], "papier", [0.2, i, 0.15], null, undefined, F);
  // guirlandes entre les arcs
  for (const [a, b] of [[[-20, 6.6, -10], [-9, 7.4, -10]], [[-9, 7.4, -10], [2, 6.8, -10]], [[2, 6.8, -10], [11, 7.2, -10]], [[-20, 6.6, 10], [-9, 7.4, 10]], [[-9, 7.4, 10], [2, 6.8, 10]], [[2, 6.8, 10], [11, 7.2, 10]]] as V3[][]) cable(L, a, b, 1.1, 0.16, "#2F7A4C", 10).forEach((q, i) => sp(L, [q[0], q[1] - 0.12, q[2]], [0.24, 0.24, 0.24], ["#FFD27A", "#E8483C", "#FFF0C0"][i % 3], "lum", undefined, null, 1.3));
}
/** Les bandes retombées au sol, après l'emballement. */
export function jonchee(L: ListeO, c: V3, l: number, p: number, n: number, evite?: (x: number, z: number) => boolean): void {
  const K = ["s0", "s1", "s2", "s3", "s4", "s5"] as const;
  for (let i = 0; i < n; i++) {
    const x = c[0] + (alea(i * 3 + 1) - 0.5) * l, z = c[2] + (alea(i * 7 + 2) - 0.5) * p;
    if (evite?.(x, z)) continue;
    const M = tr(null, [x, c[1] + 0.02 + 0.004 * (i % 5), z], [-PI / 2, 0, i * 2.1]), dos = i % 4 === 0;
    bx(L, [0, 0, 0], [0.26, 0.98, 0.012], dos ? "#F2EDE0" : "#FBF8F0", "papier", undefined, M, undefined, false);
    if (!dos) pq(L, [0, 0, 0.0085], [0.255, 0.97], texBande(K[i % 6]), { M, rug: 0.5 });
  }
}
function voie(L: ListeO): void {
  const F = false as const;
  bx(L, [0, -0.2, -20], [60, 0.4, 70], FOND, "mat", undefined, null, undefined, "sol");
  bx(L, [0.75, 0.03, -5.6], [1.7, 0.06, 13.4], "#8E8598", "beton", undefined, null, undefined, F);
  for (let i = 0; i < 20; i++) bx(L, [0.75, 0.075, 0.6 - i * 0.64], [1.5, 0.07, 0.24], "#7A5238", "bois", undefined, null, undefined, F);
  for (const x of [0.3, 1.2]) bx(L, [x, 0.15, -5.6], [0.09, 0.1, 13.4], "#C8D0DA", "metal", undefined, null, undefined, F);
  for (let i = 0; i < 6; i++) { const z = -1.6 - i * 1.9; bx(L, [1.95, 0.22, z], [0.26, 0.44, 0.16], "#FBF6EA", "mat", undefined, null, undefined, F); bx(L, [1.95, 0.46, z], [0.26, 0.1, 0.16], "#D8303A", "mat", undefined, null, undefined, F); }
  bx(L, [0.75, 0.42, -12.35], [1.5, 0.3, 0.2], "#D8303A", "mat", undefined, null, undefined, F); for (const x of [0.2, 1.3]) bx(L, [x, 0.25, -12.4], [0.14, 0.5, 0.2], "#4A5262", "metal", undefined, null, undefined, F);
  for (let i = 0; i < 11; i++) { const s = i % 2 ? 1 : -1, x = s > 0 ? 3 + 1.8 * alea(i) : -2.7 - 2 * alea(i), z = -3 - i * 1.9, h = 1.3 + alea(i * 3); cy(L, [x, h * 0.2, z], [0.16, h * 0.4, 0.16], "#7A5238", "bois", undefined, null, undefined, F); sp(L, [x, h * 0.72, z], [h * 0.72, h * 0.86, h * 0.72], ["#5AAE6A", "#4C9A5E", "#74C07A"][i % 3], "herbe"); }
}
function train(L: ListeO): void {
  const F = false as const;
  sol(L, 0.4, 0, 6, 4, "#6A5A66", "tissu");
  // paroi et grande fenêtre (le paysage défile derrière : effets)
  bx(L, [0.4, 0.55, -1.0], [6, 1.1, 0.16], "#E4DCCB", "tole", undefined, null, undefined, "paroi");
  bx(L, [0.4, 3.35, -1.0], [6, 0.9, 0.16], "#E4DCCB", "tole", undefined, null, undefined, "paroi");
  for (const x of [-1.5, 2.3]) bx(L, [x, 2, -1.0], [0.42, 2, 0.2], "#D4CAB6", "tole", undefined, null, undefined, "paroi");
  bx(L, [0.4, 1.1, -0.93], [3.6, 0.09, 0.12], "#8C96A2", "metal", undefined, null, undefined, F); bx(L, [0.4, 2.9, -0.93], [3.6, 0.09, 0.12], "#8C96A2", "metal", undefined, null, undefined, F);
  bx(L, [-1.62, 2.0, -0.85], [0.5, 1.9, 0.14], "#3E7A8A", "tissu", undefined, null, undefined, "~rideau"); 
  // banquette d'Enzo (dossier côté −x) et celle d'en face
  const siege = (x: number, s: number) => {
    bx(L, [x, 0.3, 0.05], [0.95, 0.34, 1.75], "#2F6F7E", "tissu", undefined, null, undefined, "banquette");
    bx(L, [x - s * 0.52, 1.25, 0.05], [0.24, 1.9, 1.75], "#2F6F7E", "tissu", [0, 0, s * 0.06], null, undefined, "dossier");
    bx(L, [x - s * 0.4, 1.95, 0.05], [0.14, 0.42, 1.1], "#F2E6CE", "tissu", [0, 0, s * 0.06], null, undefined, F);
    bx(L, [x, 0.07, 0.05], [0.8, 0.14, 1.5], "#3A4250", "metal", undefined, null, undefined, F);
  };
  siege(-0.12, 1);
  // tablette : feuilles, feutre, goûter
  bx(L, [0.98, 0.98, -0.2], [0.78, 0.06, 1.3], "#D8B88A", "bois", undefined, null, undefined, "tablette");
  bx(L, [1.02, 0.5, -0.78], [0.12, 0.96, 0.12], "#8C96A2", "metal", undefined, null, undefined, F);
  // filet à bagages, valise
  for (const z of [-0.8, -0.1]) tube(L, [-1.6, 3.15, z], [2.4, 3.15, z], 0.06, "#8C96A2", "metal");
  bx(L, [-0.4, 3.4, -0.45], [1.0, 0.44, 0.6], "#F0761C", "cuir", undefined, null, undefined, F);
  void ASSISE;
}
export function feuilleObjet(L: ListeO, M: M4, s: string, l = 0.62): void {
  bx(L, [0, 0, 0], [l, l * 0.62, 0.01], "#F6F4EC", "papier", undefined, M, undefined, false);
  pq(L, [0, 0, 0.008], [l, l * 0.62], texFeuille(s), { M, rug: 0.95 });
}

const memo = new Map<string, ListeO>();
export function fixe(ou: string): ListeO {
  const k = memo.get(ou);
  if (k) return k;
  const L = liste();
  if (ou === "face") cabine(L, {});
  else if (ou === "vitre") cabine(L, { avant: true });
  else if (ou === "dos") cabine(L, { avant: true, fond: false });
  else if (ou === "coupe") cabine(L, { droite: false });
  else if (ou === "gare" || ou === "gareApres") { hall(L); cabine(L, { avant: true, dehors: true }); if (ou === "gareApres") jonchee(L, [-6, 0, 0], 11, 11, 110, (x, z) => x > -1.6 && Math.abs(z) < 2.6); }
  else if (ou === "voie") voie(L);
  else if (ou === "maquette") { bx(L, [0, -0.86, -6], [60, 0.4, 50], FOND, "mat", undefined, null, undefined, "sol"); }
  else train(L);
  memo.set(ou, L);
  return L;
}

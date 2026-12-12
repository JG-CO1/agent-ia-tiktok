/**
 * « Règle n°9 » (fleurs) — les décors (listes de boîtes et de plaques, cf. objets.tsx) et ce qui bouge autour des personnages (chapeau arraché, porte qui
 * grince, vase qui déborde, pétales de cerisier, pot cassé de la fillette).
 *   lieu 0 : la ville de printemps : place pavée crème et ocre, fontaine, cerisiers en fleurs, café, panneau « RÈGLE N°9 » ; l'école (grille en fer,
 *            arche « ÉCOLE », cour de sable, marelle, bâtiment crème à volets verts) ; la mairie (perron, balcon fleuri) ; la rue en pente pavée, maisons
 *            crème et terre cuite à volets verts et balcons, arche « RÈGLE N°10 — DEMAIN » tout en haut ;
 *   lieu 1 : la cuisine (fenêtre au soleil du matin, table, pot de terre, semis) ; lieu 2 : la chambre du narrateur (lit, réveil « 6:00 », porte) ;
 *   lieu 3 : la chambre de la mère (commode, VASE qui déborde, outils de jardin) ; lieu 4 : le cabinet du dentiste (fauteuil, scialytique).
 */
import { CHEVET, CABINET, CERISIERS, CHAMBRE, CHAMBRE_MERE, COMMODE, CUISINE, ECOLE, FONTAINE, LIT, LIT_MERE, MAIRIE, MAISONS, PANNEAU10, PANNEAU9, PENTE, PLACE, PORTE_CH, POT_TERRE, RUE, TABLE_COUR, TABLE_CUISINE, VASE, type Maison, type Piece } from "./monde";
import { E, FILLETTE, FLEURS_NARR, bout, chapeauLibre, chutes, fleursVase, type Act, type DonneesF } from "./histoire";
import { bx, liste, pq, seg, type Liste } from "./objets";
import { ECH_COUCHE, chapeau, fleur, mainGauche, repereFleurCouche } from "./persos";
import { PI, alea, k01, lisse, mel, pt, tr, type V3 } from "./poses";
import { texEnseigne, texEtiquette, texEtiquetteFond, texHerbe, texParquet, texPave, texRegle10, texRegle9, texReveil, texSable } from "./toile";
import { ETIQ_VASE } from "./monde";

const CREME = "#F1E4C8";
const TERRE_CUITE = "#C9734E";
const VOLET = "#5F9A6A";
const FER = "#26332C";

// ================================================================== Briques communes
function fenetreFacade(L: Liste, c: V3, l: number, h: number, nx: number, nz: number, volet: string, ouvert = 0.6): void {
  // c = centre de l'ouverture sur la façade ; (nx, nz) = normale sortante de la façade
  const ry = Math.atan2(nx, nz);
  const M = tr(null, c, [0, ry, 0]);
  bx(L, [0, 0, -0.02], [l, h, 0.08], "#5C7894", "lisse", undefined, M);
  bx(L, [0, 0, 0.05], [l + 0.24, 0.12, 0.1], "#F7F2E6", "mat", undefined, tr(M, [0, h / 2, 0]));
  bx(L, [0, -h / 2 - 0.08, 0.12], [l + 0.36, 0.12, 0.3], "#F7F2E6", "mat", undefined, M);
  bx(L, [0, 0, 0.04], [0.06, h, 0.06], "#F7F2E6", "mat", undefined, M);
  bx(L, [0, h * 0.15, 0.04], [l, 0.06, 0.06], "#F7F2E6", "mat", undefined, M);
  for (const s of [-1, 1]) {
    const P = tr(M, [s * l / 2, 0, 0.06], [0, s * ouvert * 1.3, 0]);
    bx(L, [s * l * 0.27, 0, 0.02], [l * 0.52, h + 0.06, 0.06], volet, "mat", undefined, P);
    for (let k = 0; k < 5; k++) bx(L, [s * l * 0.27, -h / 2 + (k + 0.5) * (h / 5), 0.06], [l * 0.46, 0.04, 0.03], volet, "mat", undefined, P);
  }
}
/** Jardinière fleurie (bac + fleurs) centrée en c, orientée par ry. */
function jardiniere(L: Liste, c: V3, l: number, ry: number, g: number): void {
  const M = tr(null, c, [0, ry, 0]);
  bx(L, [0, 0, 0], [l, 0.3, 0.34], TERRE_CUITE, "mat", undefined, M);
  bx(L, [0, 0.16, 0], [l - 0.06, 0.04, 0.28], "#5A3E2A", "mat", undefined, M);
  const cols = ["#E0475A", "#F2C230", "#F08AB0", "#8E5BC9", "#F7F5EF", "#F08A3C"];
  const n = Math.max(2, Math.round(l / 0.22));
  for (let i = 0; i < n; i++) {
    const x = -l / 2 + 0.12 + (i / Math.max(1, n - 1)) * (l - 0.24);
    bx(L, [x, 0.26, (alea(g + i) - 0.5) * 0.12], [0.2, 0.18, 0.2], "#5FA04A", "mat", [0, i, 0], M);
    bx(L, [x, 0.38, (alea(g * 3 + i) - 0.5) * 0.12], [0.13, 0.1, 0.13], cols[(g + i) % cols.length], "mat", [0, i * 0.7, 0], M);
  }
}
function cerisier(L: Liste, p: V3, g: number, h = 4.6): void {
  bx(L, [p[0], p[1] + h * 0.32, p[2]], [0.42, h * 0.64, 0.42], "#6A4A3A");
  bx(L, [p[0] + 0.5, p[1] + h * 0.62, p[2]], [0.18, 1.2, 0.18], "#6A4A3A", "mat", [0, 0, -0.7]);
  bx(L, [p[0] - 0.45, p[1] + h * 0.66, p[2] + 0.2], [0.18, 1.1, 0.18], "#6A4A3A", "mat", [0.3, 0, 0.7]);
  const roses = ["#F6C6D4", "#F2B2C6", "#FAD8E2", "#EFA4BC"];
  for (let i = 0; i < 9; i++) {
    const a = alea(g * 3 + i) * PI * 2;
    const r = 0.5 + alea(g * 5 + i) * 1.1;
    const s = 1.0 + alea(g * 7 + i) * 0.9;
    bx(L, [p[0] + Math.cos(a) * r, p[1] + h * 0.8 + (alea(g * 11 + i) - 0.3) * 1.2, p[2] + Math.sin(a) * r], [s, s * 0.8, s], roses[i % 4], "mat", [0, a, 0]);
  }
}
/** Mur droit (axe x : z constant ; axe z : x constant) de `de` à `a`, avec ouvertures [u0, u1, y0, y1]. */
function mur(L: Liste, axe: "x" | "z", fixe: number, de: number, a: number, h: number, ep: number, c: string, trous: Array<[number, number, number, number]> = [], y0 = 0): void {
  const box = (u0: number, u1: number, v0: number, v1: number) => {
    if (u1 - u0 < 0.01 || v1 - v0 < 0.01) return;
    const u = (u0 + u1) / 2;
    const v = y0 + (v0 + v1) / 2;
    if (axe === "x") bx(L, [u, v, fixe], [u1 - u0, v1 - v0, ep], c);
    else bx(L, [fixe, v, u], [ep, v1 - v0, u1 - u0], c);
  };
  const T = [...trous].sort((p, q) => p[0] - q[0]);
  let u = de;
  for (const [u0, u1, v0, v1] of T) {
    box(u, u0, 0, h);
    box(u0, u1, 0, v0);
    box(u0, u1, v1, h);
    u = u1;
  }
  box(u, a, 0, h);
}
function toit(L: Liste, c: V3, l: number, p: number, couleur: string, axe: "x" | "z", marches = 5): void {
  for (let k = 0; k < marches; k++) {
    const r = k * 0.55;
    if (axe === "x") bx(L, [c[0], c[1] + 0.22 + k * 0.4, c[2]], [l + 0.6, 0.44, Math.max(0.3, p + 0.6 - 2 * r)], couleur, "lisse");
    else bx(L, [c[0], c[1] + 0.22 + k * 0.4, c[2]], [Math.max(0.3, p + 0.6 - 2 * r), 0.44, l + 0.6], couleur, "lisse");
  }
}
function plaqueSurPieds(L: Liste, p: V3, ry: number, w: number, h: number, haut: number, tex: ReturnType<typeof texRegle9>): void {
  const M = tr(null, p, [0, ry, 0]);
  for (const s of [-1, 1]) bx(L, [s * (w / 2 - 0.1), (haut + h / 2) / 2, -0.06], [0.12, haut + h / 2, 0.12], FER, "metal", undefined, M);
  bx(L, [0, haut, -0.05], [w + 0.1, h + 0.1, 0.06], "#1F4D38", "lisse", undefined, M);
  pq(L, [0, haut, 0.0], [w, h], tex, { M, rug: 0.35 });
  pq(L, [0, haut, -0.085], [w, h], tex, { M: tr(M, [0, 0, 0], [0, PI, 0]), rug: 0.35 });
}

// ================================================================== Lieu 0 : la ville
function facadeMaison(L: Liste, m: Maison): void {
  const s = m.cote;
  const F = RUE.trot;
  const zc = (m.za + m.zb) / 2;
  const lz = m.zb - m.za;
  const base = PENTE * (zc - RUE.z0);
  const X = (dd: number) => s * (F + dd);
  // corps (descend sous la pente), soubassement de pierre
  bx(L, [X(3.2), base + (m.h - 3) / 2, zc], [6.4, m.h + 3, lz], m.mur);
  bx(L, [X(-0.04), base - 0.6, zc], [0.12, 2.2, lz + 0.02], "#B8AC98");
  // porte, fenêtres, balcon
  const ry = s > 0 ? -PI / 2 : PI / 2;
  const n: [number, number] = [-s, 0];
  bx(L, [X(-0.06), base + 1.15, zc - lz * 0.25], [0.1, 2.3, 1.1], "#F7F2E6");
  bx(L, [X(-0.1), base + 1.1, zc - lz * 0.25], [0.08, 2.1, 0.9], m.volet, "lisse");
  fenetreFacade(L, [X(-0.04), base + 1.7, zc + lz * 0.2], 1.0, 1.3, n[0], n[1], m.volet, 0.7);
  for (const dz of [-0.22, 0.22]) fenetreFacade(L, [X(-0.04), base + 4.3, zc + dz * lz], 0.95, 1.35, n[0], n[1], m.volet, 0.65);
  if (m.balcon) {
    bx(L, [X(-0.5), base + 3.5, zc], [1.0, 0.12, lz * 0.7], "#E8DCC4");
    for (let i = 0; i <= 10; i++) bx(L, [X(-0.95), base + 3.95, zc - lz * 0.35 + (i / 10) * lz * 0.7], [0.05, 0.8, 0.05], FER, "metal");
    bx(L, [X(-0.95), base + 4.36, zc], [0.08, 0.06, lz * 0.7], FER, "metal");
    jardiniere(L, [X(-0.82), base + 3.72, zc], lz * 0.55, ry, Math.round(m.za));
  } else jardiniere(L, [X(-0.2), base + 0.92, zc + lz * 0.2], 1.0, ry, Math.round(m.za) + 3);
  toit(L, [X(3.2), base + m.h, zc], 6.4, lz, m.toit, "z", 5);
}
function ecole(L: Liste): void {
  const { grille: zg, porte, facade: zf, x: X, h } = ECOLE;
  // sol de la cour (sable), murets latéraux
  pq(L, [0, 0.006, (zg + zf) / 2], [2 * X + 0.4, zg - zf], texSable([6, 3]), { r: [-PI / 2, 0, 0], rug: 0.95 });
  for (const s of [-1, 1]) bx(L, [s * (X + 0.3), 1.1, (zg + zf) / 2], [0.5, 2.2, zg - zf], "#E6D4B0");
  // grille : soubassement de pierre, barreaux à pointes, piliers, portail ouvert
  for (const s of [-1, 1]) {
    const a = porte + 0.3;
    bx(L, [s * (a + X) / 2, 0.22, zg], [X - a, 0.44, 0.42], "#D8C8A8");
    for (let x = a + 0.2; x < X; x += 0.32) {
      bx(L, [s * x, 1.35, zg], [0.06, 1.9, 0.06], FER, "metal");
      bx(L, [s * x, 2.36, zg], [0.09, 0.12, 0.09], "#C9A24A", "metal", [0, PI / 4, 0]);
    }
    bx(L, [s * (a + X) / 2, 0.62, zg], [X - a, 0.08, 0.08], FER, "metal");
    bx(L, [s * (a + X) / 2, 2.12, zg], [X - a, 0.08, 0.08], FER, "metal");
    for (const x of [a, X]) {
      bx(L, [s * x, 1.45, zg], [0.62, 2.9, 0.62], "#E8D8B8");
      bx(L, [s * x, 2.98, zg], [0.76, 0.18, 0.76], "#D8C8A8");
      bx(L, [s * x, 3.18, zg], [0.34, 0.24, 0.34], TERRE_CUITE);
    }
    // battant du portail, ouvert vers la cour
    const M = tr(null, [s * porte, 0, zg], [0, s * 1.35, 0]);
    for (let k = 0; k < 6; k++) bx(L, [-s * (0.15 + k * 0.28), 1.25, 0], [0.05, 1.8, 0.05], FER, "metal", undefined, M);
    bx(L, [-s * 0.82, 0.45, 0], [1.6, 0.07, 0.07], FER, "metal", undefined, M);
    bx(L, [-s * 0.82, 2.05, 0], [1.6, 0.07, 0.07], FER, "metal", undefined, M);
  }
  // arche « ÉCOLE » au-dessus du portail
  const ya = 3.65;
  bx(L, [0, ya, zg], [2 * (porte + 0.3), 0.08, 0.08], FER, "metal");
  bx(L, [0, ya + 0.9, zg], [2 * (porte + 0.3), 0.08, 0.08], FER, "metal");
  for (let i = 0; i < 9; i++) {
    const x = -porte - 0.2 + (i / 8) * (2 * porte + 0.4);
    bx(L, [x, ya + 0.45 + 0.08 * Math.sin((i / 8) * PI), zg], [0.05, 0.9, 0.05], FER, "metal");
  }
  bx(L, [0, ya + 0.47, zg - 0.04], [2.6, 0.66, 0.05], "#1F4D38", "lisse");
  pq(L, [0, ya + 0.47, zg + 0.005], [2.5, 0.56], texEnseigne("ÉCOLE", "#2E6B4E", "#F6EEDA", 1024, 230), { rug: 0.4 });
  pq(L, [0, ya + 0.47, zg - 0.07], [2.5, 0.56], texEnseigne("ÉCOLE", "#2E6B4E", "#F6EEDA", 1024, 230), { r: [0, PI, 0], rug: 0.4 });
  // bâtiment : façade crème, deux rangs de fenêtres à volets verts, porte, horloge, toit de tuiles
  const pf = ECOLE.p;
  bx(L, [0, h / 2, zf - pf / 2], [2 * X, h, pf], CREME);
  bx(L, [0, 0.35, zf + 0.05], [2 * X, 0.7, 0.1], "#D8C8A8");
  bx(L, [0, 3.55, zf + 0.06], [2 * X, 0.16, 0.12], "#E6D4B0");
  for (let i = -4; i <= 4; i++) {
    if (i === 0) continue;
    fenetreFacade(L, [i * 2.5, 1.9, zf + 0.04], 1.1, 1.6, 0, 1, VOLET, 0.75);
    fenetreFacade(L, [i * 2.5, 5.2, zf + 0.04], 1.1, 1.5, 0, 1, VOLET, 0.75);
  }
  bx(L, [0, 1.35, zf + 0.06], [2.0, 2.7, 0.12], "#F7F2E6");
  bx(L, [0, 1.3, zf + 0.1], [1.7, 2.6, 0.1], "#3F7A5E", "lisse");
  bx(L, [0, 5.4, zf + 0.12], [1.3, 1.3, 0.12], "#F7F2E6", "lisse");
  bx(L, [0, 5.4, zf + 0.2], [0.06, 0.5, 0.04], "#2A2A30");
  bx(L, [0.14, 5.45, zf + 0.21], [0.3, 0.05, 0.04], "#2A2A30");
  pq(L, [0, 6.75, zf + 0.08], [4.6, 0.8], texEnseigne("ÉCOLE DES PRIMEVÈRES", "#F1E4C8", "#2E6B4E", 1400, 240), { rug: 0.6 });
  toit(L, [0, h, zf - pf / 2], 2 * X, pf, "#B4553A", "x", 6);
  // cour : marelle, banc, table de la maîtresse (pile de cahiers), cerisiers
  for (let i = 0; i < 7; i++) {
    const z = -14.6 - i * 0.75;
    const dbl = i === 2 || i === 5;
    for (const dx of dbl ? [-0.38, 0.38] : [0]) bx(L, [-4.6 + dx, 0.012, z], [0.72, 0.012, 0.7], i % 2 ? "#F7F5EF" : "#F2C6CF");
  }
  bx(L, [-9.4, 0.45, -19.5], [0.5, 0.08, 3.2], "#8A5A3A");
  bx(L, [-9.4, 0.22, -19.5], [0.4, 0.44, 0.12], "#5A3E2A");
  {
    const [x, , z] = TABLE_COUR;
    bx(L, [x, 0.75, z], [1.3, 0.08, 0.8], "#A86A3E", "lisse");
    for (const [dx, dz] of [[-0.55, -0.32], [0.55, -0.32], [-0.55, 0.32], [0.55, 0.32]]) bx(L, [x + dx, 0.37, z + dz], [0.07, 0.74, 0.07], "#7A4E2A");
    for (let k = 0; k < 6; k++) bx(L, [x - 0.25, 0.82 + k * 0.035, z], [0.42, 0.03, 0.54], ["#E0475A", "#4C8BD6", "#F2B632", "#7FC9A0"][k % 4], "mat", [0, k * 0.08, 0]);
  }
}
function mairie(L: Liste): void {
  const { x: X0, z: Z, h, p } = MAIRIE;
  bx(L, [X0 + p / 2, h / 2, 0], [p, h, 2 * Z], "#EFD9B0");
  bx(L, [X0 + p / 2, h + 0.3, 0], [p + 0.3, 0.6, 2 * Z + 0.3], "#E2C89A");
  toit(L, [X0 + p / 2, h + 0.6, 0], 2 * Z, p, "#9E4A34", "z", 5);
  // perron : trois marches
  for (let k = 0; k < 3; k++) bx(L, [13.6 + k * 0.8 + (3 - k) * 0.4, (k + 1) * 0.1, 0], [(3 - k) * 0.8, (k + 1) * 0.2, 8.4], "#D8D0C0");
  // colonnes, porte, balcon fleuri, fenêtres, enseigne
  for (const z of [-3.6, -1.3, 1.3, 3.6]) {
    bx(L, [X0 - 0.35, 0.6 + 2.2, z], [0.5, 4.4, 0.5], "#F4EBD6");
    bx(L, [X0 - 0.35, 5.1, z], [0.7, 0.2, 0.7], "#E2C89A");
  }
  bx(L, [X0 - 0.6, 5.3, 0], [1.4, 0.24, 8.4], "#E2C89A");
  bx(L, [X0 - 0.05, 2.0, 0], [0.1, 2.8, 1.7], "#F7F2E6");
  bx(L, [X0 - 0.1, 1.95, 0], [0.08, 2.6, 1.4], "#5A3420", "lisse");
  for (let i = 0; i <= 14; i++) bx(L, [X0 - 1.2, 5.8, -3.5 + i * 0.5], [0.05, 0.8, 0.05], FER, "metal");
  bx(L, [X0 - 1.2, 6.22, 0], [0.08, 0.06, 7.2], FER, "metal");
  jardiniere(L, [X0 - 1.0, 5.6, -2], 2.6, -PI / 2, 11);
  jardiniere(L, [X0 - 1.0, 5.6, 2], 2.6, -PI / 2, 17);
  for (const z of [-6, 6]) {
    fenetreFacade(L, [X0 - 0.04, 2.0, z], 1.1, 1.7, -1, 0, VOLET, 0.7);
    fenetreFacade(L, [X0 - 0.04, 6.0, z], 1.1, 1.6, -1, 0, VOLET, 0.7);
  }
  for (const z of [-2.4, 2.4]) fenetreFacade(L, [X0 - 0.04, 6.6, z], 0.9, 1.0, -1, 0, VOLET, 0.6);
  pq(L, [X0 - 0.08, 8.2, 0], [4.2, 0.9], texEnseigne("MAIRIE", "#F1E4C8", "#2E6B4E", 1024, 220), { r: [0, -PI / 2, 0], rug: 0.6 });
  // deux grands pots fleuris au pied du perron
  for (const z of [-4.8, 4.8]) {
    bx(L, [13.2, 0.45, z], [0.9, 0.9, 0.9], TERRE_CUITE);
    bx(L, [13.2, 1.1, z], [1.0, 0.5, 1.0], "#5FA04A");
    for (let k = 0; k < 6; k++) bx(L, [13.2 + (alea(k + z) - 0.5) * 0.7, 1.4, z + (alea(k * 3 + z) - 0.5) * 0.7], [0.18, 0.12, 0.18], ["#E0475A", "#F2C230", "#F7F5EF"][k % 3]);
  }
}
function maisonPlace(L: Liste, x0: number, x1: number, z0: number, z1: number, h: number, mur: string, toitC: string, nx: number, nz: number, g: number, enseigne?: string): void {
  const c: V3 = [(x0 + x1) / 2, 0, (z0 + z1) / 2];
  bx(L, [c[0], h / 2, c[2]], [x1 - x0, h, z1 - z0], mur);
  toit(L, [c[0], h, c[2]], nx !== 0 ? z1 - z0 : x1 - x0, nx !== 0 ? x1 - x0 : z1 - z0, toitC, nx !== 0 ? "z" : "x", 5);
  // façade : sur le côté de normale (nx, nz)
  const fx = nx > 0 ? x1 : nx < 0 ? x0 : 0;
  const fz = nz > 0 ? z1 : nz < 0 ? z0 : 0;
  const l = nx !== 0 ? z1 - z0 : x1 - x0;
  const n = Math.max(2, Math.floor(l / 2.6));
  for (let i = 0; i < n; i++) {
    const u = -l / 2 + (i + 0.5) * (l / n);
    const p = (y: number): V3 => (nx !== 0 ? [fx + nx * 0.04, y, c[2] + u] : [c[0] + u, y, fz + nz * 0.04]);
    fenetreFacade(L, p(4.3), 0.95, 1.35, nx, nz, VOLET, 0.65);
    if (i === 0 && enseigne) {
      // vitrine du rez-de-chaussée
      const q = p(1.4);
      bx(L, [q[0] + nx * 0.05, 1.4, q[2] + nz * 0.05], nx !== 0 ? [0.1, 2.2, l / n - 0.4] : [l / n - 0.4, 2.2, 0.1], "#FFE2B0", "lum", undefined, null, 0.9);
      pq(L, [q[0] + nx * 0.12, 2.85, q[2] + nz * 0.12], [l / n - 0.3, 0.5], texEnseigne(enseigne, "#2E6B4E", "#F6EEDA", 1024, 200), { r: [0, Math.atan2(nx, nz), 0], rug: 0.5 });
      // store rayé
      for (let k = 0; k < 8; k++) {
        const w = (l / n - 0.2) / 8;
        const uu = u - (l / n - 0.2) / 2 + (k + 0.5) * w;
        const pp: V3 = nx !== 0 ? [fx + nx * 0.7, 3.25, c[2] + uu] : [c[0] + uu, 3.25, fz + nz * 0.7];
        bx(L, pp, nx !== 0 ? [1.3, 0.08, w] : [w, 0.08, 1.3], k % 2 ? "#F7F2E6" : "#5F9A6A", "mat", nx !== 0 ? [0, 0, nx * 0.35] : [-nz * 0.35, 0, 0]);
      }
    } else fenetreFacade(L, p(1.7), 0.95, 1.35, nx, nz, VOLET, 0.65);
    if (i % 2 === 1) jardiniere(L, nx !== 0 ? [fx + nx * 0.25, 3.52, c[2] + u] : [c[0] + u, 3.52, fz + nz * 0.25], 1.1, Math.atan2(nx, nz), g + i);
  }
}
function rueEnPente(L: Liste): void {
  const ang = Math.atan(PENTE);
  const lz = RUE.z1 - RUE.z0;
  const lp = lz / Math.cos(ang);
  const zc = (RUE.z0 + RUE.z1) / 2;
  const yc = (PENTE * lz) / 2;
  // chaussée pavée inclinée, trottoirs, bordures
  bx(L, [0, yc - 0.35, zc], [2 * RUE.x, 0.7, lp], "#9A8C78", "mat", [-ang, 0, 0]);
  pq(L, [0, yc + 0.006, zc], [2 * RUE.x, lp], texPave([2 * RUE.x / 4, lp / 4]), { r: [-PI / 2 - ang, 0, 0], rug: 0.75 });
  for (const s of [-1, 1]) {
    bx(L, [s * (RUE.x + RUE.trot) / 2, yc + 0.14 - 0.35, zc], [RUE.trot - RUE.x + 0.1, 0.7, lp], "#CFC4B0", "mat", [-ang, 0, 0]);
    bx(L, [s * (RUE.x + 0.1), yc + 0.15 - 0.36, zc], [0.22, 0.72, lp], "#B8AC98", "mat", [-ang, 0, 0]);
  }
  for (const m of MAISONS) facadeMaison(L, m);
  // réverbères le long de la rue
  for (let z = RUE.z0 + 5; z < RUE.z1 - 4; z += 11) for (const s of [-1, 1]) {
    const x = s * (RUE.x + 0.55);
    const y = PENTE * (z + (s > 0 ? 3 : 0) - RUE.z0) + 0.14;
    const zz = z + (s > 0 ? 3 : 0);
    bx(L, [x, y + 1.9, zz], [0.14, 3.8, 0.14], FER, "metal");
    bx(L, [x, y + 3.95, zz], [0.36, 0.5, 0.36], "#FFF2D0", "lisse");
    bx(L, [x, y + 4.25, zz], [0.5, 0.12, 0.5], FER, "metal");
  }
  // arche « RÈGLE N°10 — DEMAIN » en haut de la rue
  const [px, py, pz] = PANNEAU10;
  for (const s of [-1, 1]) bx(L, [s * (RUE.x - 0.1), py + 2.6, pz], [0.18, 5.2, 0.18], FER, "metal");
  bx(L, [0, py + 5.1, pz], [2 * RUE.x, 0.12, 0.12], FER, "metal");
  bx(L, [0.0, py + 4.0, pz + 0.05], [3.6, 2.02, 0.07], "#1F4D38", "lisse");
  pq(L, [0, py + 4.0, pz - 0.0], [3.5, 1.91], texRegle10(), { r: [0, PI, 0], rug: 0.35 });
  pq(L, [0, py + 4.0, pz + 0.09], [3.5, 1.91], texRegle10(), { rug: 0.35 });
  for (const s of [-1, 1]) seg(L, [s * 1.6, py + 5.05, pz], [s * 1.6, py + 5.0, pz], 0.04, FER, "metal");
  void px;
}
function decorVille(): Liste {
  const L = liste();
  // sol au-delà de la ville (pelouse) et place pavée
  bx(L, [0, -0.6, 0], [180, 1.18, 180], "#7FA860");
  pq(L, [0, 0.004, 0], [2 * PLACE.x + 6, 2 * PLACE.z + 2.2], texPave([(2 * PLACE.x + 6) / 4, (2 * PLACE.z + 2.2) / 4]), { r: [-PI / 2, 0, 0], rug: 0.75 });
  pq(L, [0, 0.002, 0], [120, 120], texHerbe([30, 30]), { r: [-PI / 2, 0, 0], rug: 0.95 });
  ecole(L);
  mairie(L);
  // maisons de la place : à l'ouest (façades vers l'est), au sud de part et d'autre de la rue (façades vers le nord)
  maisonPlace(L, -24, -15, -12, -3.2, 7.4, "#EFD9B0", "#B4553A", 1, 0, 1, "CAFÉ");
  maisonPlace(L, -24, -15, -2.8, 5.6, 8.2, "#D98A5E", "#9E4A34", 1, 0, 2);
  maisonPlace(L, -24, -15, 6.0, 14, 7.0, "#F4EBD6", "#C0643E", 1, 0, 3);
  maisonPlace(L, -15, -RUE.trot - 0.1, 13, 22, 7.6, "#E3A37A", "#A85A40", 0, -1, 4, "FLEURISTE");
  maisonPlace(L, RUE.trot + 0.1, 15.5, 13, 22, 8.0, "#F1E4C8", "#B4553A", 0, -1, 5);
  maisonPlace(L, 15.5, 26, 9, 22, 7.2, "#EADBB8", "#9E4A34", -1, 0, 6);
  maisonPlace(L, 16, 26, -24, -8.6, 7.8, "#D98A5E", "#B4553A", -1, 0, 7);
  rueEnPente(L);
  // fontaine (bassin octogonal, colonne, vasque, eau)
  {
    const [x, , z] = FONTAINE;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * PI * 2;
      bx(L, [x + Math.cos(a) * 1.55, 0.35, z + Math.sin(a) * 1.55], [1.32, 0.7, 0.3], "#D8CDB8", "mat", [0, -a + PI / 2, 0]);
    }
    bx(L, [x, 0.5, z], [2.9, 0.06, 2.9], "#6FA8C8", "lisse", [0, PI / 8, 0]);
    bx(L, [x, 1.2, z], [0.4, 2.2, 0.4], "#D8CDB8");
    bx(L, [x, 2.3, z], [1.3, 0.2, 1.3], "#D8CDB8", "mat", [0, PI / 4, 0]);
    bx(L, [x, 2.42, z], [1.1, 0.05, 1.1], "#8CC0DC", "lisse", [0, PI / 4, 0]);
    jardiniere(L, [x, 2.55, z], 0.6, 0, 9);
  }
  plaqueSurPieds(L, PANNEAU9, PI / 2, 2.4, 1.5, 2.3, texRegle9());
  for (let i = 0; i < CERISIERS.length; i++) cerisier(L, CERISIERS[i], i + 1);
  // massifs fleuris au bord de la place
  for (const [x, z, l, ry] of [[-13.2, -8, 3.6, PI / 2], [-13.2, 8.4, 3.6, PI / 2], [9.8, 11.4, 3.2, 0], [-9.6, 11.4, 3.2, 0]] as Array<[number, number, number, number]>) {
    bx(L, [x, 0.25, z], ry ? [0.9, 0.5, l] : [l, 0.5, 0.9], "#D8CDB8");
    jardiniere(L, [x, 0.42, z], l - 0.3, ry, Math.round(x * 3 + z));
  }
  // bancs, terrasse du café
  for (const [x, z] of [[-11.6, -5.5], [-11.6, 1.5]]) {
    bx(L, [x + 1.4, 0.8, z], [0.7, 0.06, 0.7], "#F4F1E8", "lisse");
    bx(L, [x + 1.4, 0.4, z], [0.08, 0.8, 0.08], FER, "metal");
    for (const dz of [-0.6, 0.6]) bx(L, [x + 1.4, 0.45, z + dz], [0.45, 0.9, 0.45], "#5F9A6A");
  }
  return L;
}

// ================================================================== Intérieurs
function boite(L: Liste, P: Piece, murC: string, solTeinte: string, plafond = "#F4EEE2"): void {
  bx(L, [0, -0.25, 0], [2 * P.x + 1, 0.5, 2 * P.z + 1], solTeinte, "lisse");
  pq(L, [0, 0.004, 0], [2 * P.x, 2 * P.z], texParquet([P.x / 1.5, P.z / 1.5], solTeinte), { r: [-PI / 2, 0, 0], rug: 0.55 });
  bx(L, [0, P.h + 0.25, 0], [2 * P.x + 1, 0.5, 2 * P.z + 1], plafond, "sans");
  // plinthes et lambris bas
  for (const s of [-1, 1]) {
    bx(L, [0, 0.08, s * (P.z - 0.03)], [2 * P.x, 0.16, 0.06], "#F7F2E6");
    bx(L, [s * (P.x - 0.03), 0.08, 0], [0.06, 0.16, 2 * P.z], "#F7F2E6");
  }
  void murC;
}
function cadre(L: Liste, c: V3, ry: number, l: number, h: number, fond: string, g: number): void {
  const M = tr(null, c, [0, ry, 0]);
  bx(L, [0, 0, 0], [l, h, 0.05], "#8A5A3A", "lisse", undefined, M);
  bx(L, [0, 0, 0.03], [l - 0.12, h - 0.12, 0.02], fond, "mat", undefined, M);
  // un dessin d'enfant : une fleur, un soleil
  bx(L, [0, -h * 0.12, 0.045], [0.03, h * 0.4, 0.01], "#4E8A3E", "mat", undefined, M);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * PI * 2;
    bx(L, [Math.cos(a) * 0.07, h * 0.1 + Math.sin(a) * 0.07, 0.045], [0.07, 0.07, 0.01], ["#E0475A", "#F2C230", "#8E5BC9"][g % 3], "mat", undefined, M);
  }
  bx(L, [l * 0.28, h * 0.28, 0.045], [0.1, 0.1, 0.01], "#F2C230", "mat", undefined, M);
}
function decorCuisine(): Liste {
  const L = liste();
  const P = CUISINE;
  const mc = "#F2E3C2";
  boite(L, P, mc, "#B07A4E");
  // fenêtre au fond (z = -P.z), soleil du matin dehors
  const F = { a: -1.0, b: 1.4, y0: 1.35, y1: 3.0 };
  mur(L, "x", -P.z - 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc, [[F.a, F.b, F.y0, F.y1]]);
  bx(L, [0.2, 2.2, -P.z - 3.0], [6, 4.4, 0.2], "#FFF1D2", "lum", undefined, null, 1.15);
  bx(L, [0.2, 0.9, -P.z - 2.2], [6, 1.6, 0.3], "#7FBF6A", "lum", undefined, null, 0.6);
  for (let k = 0; k < 4; k++) bx(L, [-1.6 + k * 1.2, 2.8 + (k % 2) * 0.5, -P.z - 2.6], [1.0, 1.0, 0.3], "#F6C6D4", "lum", undefined, null, 0.8);
  bx(L, [(F.a + F.b) / 2, (F.y0 + F.y1) / 2, -P.z - 0.04], [0.07, F.y1 - F.y0, 0.07], "#F7F2E6");
  bx(L, [(F.a + F.b) / 2, (F.y0 + F.y1) / 2, -P.z - 0.04], [F.b - F.a, 0.07, 0.07], "#F7F2E6");
  bx(L, [(F.a + F.b) / 2, F.y0 - 0.06, -P.z + 0.12], [F.b - F.a + 0.3, 0.1, 0.32], "#F7F2E6");
  for (let k = 0; k < 3; k++) {
    const x = F.a + 0.4 + k * 0.8;
    bx(L, [x, F.y0 + 0.12, -P.z + 0.12], [0.24, 0.2, 0.24], TERRE_CUITE);
    fleur(L, tr(null, [x, F.y0 + 0.22, -P.z + 0.12]), k === 1 ? "tulipe" : "fleur", ["#E0475A", "#F2C230", "#F08AB0"][k], 0.35, 1, 1.1);
  }
  // rideaux vichy
  for (const x of [F.a - 0.35, F.b + 0.35]) bx(L, [x, 2.3, -P.z + 0.15], [0.55, 2.2, 0.06], "#E89AA8");
  mur(L, "x", P.z + 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc);
  mur(L, "z", -P.x - 0.25, -P.z, P.z, P.h, 0.5, mc);
  mur(L, "z", P.x + 0.25, -P.z, P.z, P.h, 0.5, mc, [[-0.6, 0.6, 0, 2.4]]);
  // plan de travail, placards, évier, cuisinière
  bx(L, [-2.85, 0.48, -P.z + 0.35], [2.5, 0.96, 0.66], "#7FAF8A");
  bx(L, [-2.85, 0.99, -P.z + 0.35], [2.6, 0.06, 0.72], "#F4EEE2", "lisse");
  bx(L, [-2.4, 0.98, -P.z + 0.35], [0.7, 0.04, 0.45], "#B8C4CC", "metal");
  bx(L, [-2.85, 2.6, -P.z + 0.22], [2.5, 0.9, 0.42], "#7FAF8A");
  bx(L, [2.9, 0.48, -P.z + 0.38], [1.4, 0.96, 0.72], "#F4F1E8", "lisse");
  bx(L, [2.9, 0.99, -P.z + 0.38], [1.4, 0.04, 0.72], "#3A3A40", "lisse");
  // étagère : bocaux de graines, sachets
  bx(L, [P.x - 0.2, 2.2, 0.6], [0.3, 0.05, 2.0], "#8A5A3A");
  for (let k = 0; k < 6; k++) bx(L, [P.x - 0.2, 2.38, -0.2 + k * 0.32], [0.2, 0.3, 0.2], ["#DCEBF2", "#F2E3C2", "#DCEBF2"][k % 3], k % 2 ? "mat" : "verre");
  cadre(L, [-P.x + 0.03, 2.2, 0.5], PI / 2, 0.8, 0.6, "#F7F5EF", 1);
  // la table : nappe, pot de terre, transplantoir, semis, bol, tasse
  {
    const [x, , z] = TABLE_CUISINE;
    bx(L, [x, 0.98, z], [2.2, 0.08, 1.2], "#A86A3E", "lisse");
    for (const [dx, dz] of [[-0.95, -0.5], [0.95, -0.5], [-0.95, 0.5], [0.95, 0.5]]) bx(L, [x + dx, 0.48, z + dz], [0.08, 0.96, 0.08], "#7A4E2A");
    bx(L, [x, 1.025, z], [1.6, 0.012, 1.25], "#F2D6DA");
    const [px, py, pz] = POT_TERRE;
    bx(L, [px, py + 0.14, pz], [0.36, 0.28, 0.36], TERRE_CUITE);
    bx(L, [px, py + 0.3, pz], [0.4, 0.05, 0.4], "#B8603E");
    bx(L, [px, py + 0.3, pz], [0.32, 0.05, 0.32], "#4A3020");
    for (let k = 0; k < 9; k++) bx(L, [px - 0.4 + alea(k) * 0.55, py + 0.02, pz + 0.25 + alea(k * 3) * 0.2], [0.05, 0.03, 0.05], "#4A3020");
    bx(L, [px + 0.35, py + 0.03, pz + 0.18], [0.3, 0.03, 0.08], "#8A929C", "metal", [0, 0.5, 0]);
    bx(L, [px + 0.18, py + 0.03, pz + 0.27], [0.18, 0.05, 0.06], "#5A3A2A", "lisse", [0, 0.5, 0]);
    for (let k = 0; k < 3; k++) {
      const q: V3 = [x - 0.75 + k * 0.28, py + 0.06, z - 0.3];
      bx(L, q, [0.2, 0.12, 0.2], "#8A5A3A");
      fleur(L, tr(null, [q[0], q[1] + 0.06, q[2]]), "fleur", "#5FA04A", 0.12 + 0.04 * k, 0.42, 1);
    }
    bx(L, [x - 0.5, py + 0.05, z + 0.35], [0.3, 0.1, 0.3], "#F4F1E8", "lisse");
    bx(L, [x + 0.6, py + 0.07, z + 0.4], [0.14, 0.14, 0.14], "#5F9A6A", "lisse");
    for (const dx of [-0.6, 0.7]) {
      bx(L, [x + dx, 0.55, z + 1.0], [0.5, 0.06, 0.5], "#7A4E2A");
      bx(L, [x + dx, 1.0, z + 1.22], [0.5, 0.9, 0.06], "#7A4E2A");
    }
  }
  // suspension
  bx(L, [0, P.h - 0.08, 0.1], [0.9, 0.16, 0.9], "#F2C230");
  bx(L, [0, P.h - 0.18, 0.1], [0.6, 0.06, 0.6], "#FFE6B0", "lum", undefined, null, 1.2);
  return L;
}
function decorChambre(): Liste {
  const L = liste();
  const P = CHAMBRE;
  const mc = "#9FB8D8";
  boite(L, P, mc, "#9A7A5A", "#DCE6F0");
  // fenêtre au fond (nuit bleue), porte à droite (couloir chaud)
  const F = { a: 0.4, b: 2.1, y0: 1.4, y1: 3.0 };
  mur(L, "x", -P.z - 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc, [[F.a, F.b, F.y0, F.y1]]);
  bx(L, [1.25, 2.2, -P.z - 2.6], [5, 4, 0.2], "#2E4A7A", "lum", undefined, null, 0.55);
  for (let k = 0; k < 14; k++) bx(L, [0.2 + alea(k) * 2.2, 1.9 + alea(k * 3) * 1.6, -P.z - 2.4], [0.04, 0.04, 0.04], "#F4F6FF", "lum", undefined, null, 2.0);
  bx(L, [1.9, 2.75, -P.z - 2.3], [0.36, 0.36, 0.1], "#EEF2FF", "lum", undefined, null, 1.6);
  bx(L, [(F.a + F.b) / 2, (F.y0 + F.y1) / 2, -P.z - 0.04], [0.07, F.y1 - F.y0, 0.07], "#F7F2E6");
  bx(L, [(F.a + F.b) / 2, (F.y0 + F.y1) / 2, -P.z - 0.04], [F.b - F.a, 0.07, 0.07], "#F7F2E6");
  for (const x of [F.a - 0.3, F.b + 0.3]) bx(L, [x, 2.25, -P.z + 0.15], [0.5, 2.1, 0.06], "#5A6A9A");
  mur(L, "x", P.z + 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc);
  mur(L, "z", -P.x - 0.25, -P.z, P.z, P.h, 0.5, mc);
  mur(L, "z", P.x + 0.25, -P.z, P.z, P.h, 0.5, mc, [[PORTE_CH.z0, PORTE_CH.z1, 0, 2.5]]);
  // couloir derrière la porte (lumière chaude)
  bx(L, [P.x + 2.2, 1.6, (PORTE_CH.z0 + PORTE_CH.z1) / 2], [0.2, 3.2, 3], "#FFD9A0", "lum", undefined, null, 0.95);
  bx(L, [P.x + 1.1, -0.2, (PORTE_CH.z0 + PORTE_CH.z1) / 2], [2.2, 0.4, 3], "#8A6A4A");
  bx(L, [P.x + 0.06, 1.25, PORTE_CH.z0 - 0.08], [0.18, 2.6, 0.12], "#F7F2E6");
  bx(L, [P.x + 0.06, 1.25, PORTE_CH.z1 + 0.08], [0.18, 2.6, 0.12], "#F7F2E6");
  // le lit : cadre de bois, matelas, couverture à carreaux verts, oreiller
  {
    const { x, z, l, L: lg, h } = LIT;
    bx(L, [x, h / 2 - 0.12, z], [l + 0.12, h - 0.24, lg + 0.1], "#8A5A3A", "lisse");
    bx(L, [x, h - 0.12, z], [l, 0.24, lg], "#F4F1E8");
    bx(L, [x, 0.9, z - lg / 2 - 0.02], [l + 0.2, 1.8, 0.12], "#8A5A3A", "lisse");
    bx(L, [x, h + 0.08, z - lg / 2 + 0.42], [l * 0.78, 0.2, 0.6], "#F7F5EF");
    // couverture (du ventre aux pieds) — le corps sous la couverture est suggéré par son relief
    bx(L, [x, h + 0.5, z + 0.55], [l + 0.08, 0.5, lg - 1.25], "#5F9A6A");
    bx(L, [x, h + 0.5, z + 0.55], [l + 0.1, 0.06, lg - 1.3], "#4E8A56");
    for (let k = 0; k < 4; k++) bx(L, [x - l / 2 + 0.2 + k * 0.43, h + 0.755, z + 0.55], [0.06, 0.01, lg - 1.3], "#7FBF8A");
    bx(L, [x, h + 0.62, z - 0.12], [l + 0.06, 0.3, 0.14], "#F4F1E8");
  }
  // table de chevet, réveil « 6:00 », veilleuse allumée, verre d'eau
  {
    const [x, , z] = CHEVET;
    bx(L, [x, 0.36, z], [0.7, 0.72, 0.6], "#8A5A3A", "lisse");
    bx(L, [x, 0.74, z], [0.74, 0.04, 0.64], "#7A4E2A", "lisse");
    bx(L, [x - 0.1, 0.89, z + 0.02], [0.4, 0.26, 0.2], "#3A3A44", "lisse", [0, 0.5, 0]);
    pq(L, [x - 0.1 + Math.sin(0.5) * 0.105, 0.89, z + 0.02 + Math.cos(0.5) * 0.105], [0.34, 0.17], texReveil("6:00"), { r: [0, 0.5, 0], lum: 2.6 });
    bx(L, [x + 0.24, 0.86, z + 0.18], [0.1, 0.2, 0.1], "#DCEBF2", "verre");
    bx(L, [x + 0.2, 0.8, z - 0.16], [0.14, 0.06, 0.14], "#C9A24A", "metal");
    bx(L, [x + 0.2, 0.92, z - 0.16], [0.04, 0.2, 0.04], "#C9A24A", "metal");
    bx(L, [x + 0.2, 1.1, z - 0.16], [0.26, 0.2, 0.26], "#FFD9A0", "lum", undefined, null, 0.9);
  }
  // affiche (dessin d'enfant), tapis, jouets
  cadre(L, [-P.x + 0.03, 2.3, 1.2], PI / 2, 0.9, 0.7, "#F7F5EF", 2);
  bx(L, [0.4, 0.012, 0.6], [2.2, 0.02, 1.6], "#C98A4A");
  bx(L, [1.4, 0.18, 2.6], [0.36, 0.36, 0.36], "#E0475A", "lisse", [0, 0.4, 0]);
  bx(L, [1.8, 0.12, 2.8], [0.24, 0.24, 0.24], "#4C8BD6", "lisse", [0, 0.8, 0]);
  return L;
}
function decorChambreMere(): Liste {
  const L = liste();
  const P = CHAMBRE_MERE;
  const mc = "#C9B8D8";
  boite(L, P, mc, "#9A7A5A", "#E8E0EC");
  mur(L, "x", -P.z - 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc);
  mur(L, "x", P.z + 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc);
  // fenêtre à gauche (aube bleutée), porte à droite
  const F = { a: -0.2, b: 1.6, y0: 1.3, y1: 3.0 };
  mur(L, "z", -P.x - 0.25, -P.z, P.z, P.h, 0.5, mc, [[F.a, F.b, F.y0, F.y1]]);
  bx(L, [-P.x - 2.6, 2.2, (F.a + F.b) / 2], [0.2, 4, 5], "#6A86B8", "lum", undefined, null, 0.7);
  bx(L, [-P.x - 0.04, (F.y0 + F.y1) / 2, (F.a + F.b) / 2], [0.07, F.y1 - F.y0, 0.07], "#F7F2E6");
  bx(L, [-P.x - 0.04, (F.y0 + F.y1) / 2, (F.a + F.b) / 2], [0.07, 0.07, F.b - F.a], "#F7F2E6");
  for (const z of [F.a - 0.3, F.b + 0.3]) bx(L, [-P.x + 0.15, 2.25, z], [0.06, 2.1, 0.5], "#E8C8D0");
  mur(L, "z", P.x + 0.25, -P.z, P.z, P.h, 0.5, mc, [[0.8, 2.1, 0, 2.5]]);
  bx(L, [P.x + 2.2, 1.6, 1.45], [0.2, 3.2, 3], "#FFD9A0", "lum", undefined, null, 0.8);
  bx(L, [P.x + 1.1, -0.2, 1.45], [2.2, 0.4, 3], "#8A6A4A");
  // le lit de la mère (couvre-lit fleuri), petit tapis
  {
    const { x, z, l, L: lg, h } = LIT_MERE;
    bx(L, [x, h / 2 - 0.1, z], [l + 0.1, h - 0.2, lg + 0.1], "#7A4E2A", "lisse");
    bx(L, [x, h, z], [l, 0.24, lg], "#E8D8C8");
    bx(L, [x, h + 0.16, z + 0.35], [l + 0.06, 0.1, lg - 0.7], "#B85A6A");
    for (let k = 0; k < 10; k++) bx(L, [x - l / 2 + 0.2 + alea(k) * (l - 0.4), h + 0.215, z - 0.6 + alea(k * 3) * (lg - 1.2)], [0.14, 0.01, 0.14], ["#F2C230", "#F7F5EF", "#F08AB0"][k % 3]);
    bx(L, [x, 1.0, z - lg / 2 - 0.02], [l + 0.2, 2.0, 0.12], "#7A4E2A", "lisse");
    bx(L, [x, h + 0.22, z - lg / 2 + 0.4], [l * 0.8, 0.2, 0.5], "#F7F5EF");
  }
  bx(L, [0.6, 0.012, 0.2], [2.0, 0.02, 1.4], "#8E6A9A");
  // la commode, la lampe, le vase (dessiné à part, il déborde), outils de jardin, sachets de graines
  {
    const [x, , z] = COMMODE;
    bx(L, [x, 0.5, z], [2.1, 1.0, 0.66], "#8A5A3A", "lisse");
    for (let k = 0; k < 3; k++) {
      bx(L, [x, 0.2 + k * 0.3, z + 0.335], [1.9, 0.24, 0.02], "#9A6A44", "lisse");
      for (const dx of [-0.45, 0.45]) bx(L, [x + dx, 0.2 + k * 0.3, z + 0.355], [0.12, 0.04, 0.03], "#C9A24A", "metal");
    }
    bx(L, [x, 1.02, z], [2.14, 0.04, 0.7], "#7A4E2A", "lisse");
    // lampe (abat-jour chaud)
    bx(L, [x + 0.8, 1.2, z - 0.1], [0.16, 0.32, 0.16], "#C9A24A", "metal");
    bx(L, [x + 0.8, 1.55, z - 0.1], [0.46, 0.36, 0.46], "#FFE2B0", "lum", undefined, null, 0.5);
    // sachets de graines, petit sécateur posé
    for (let k = 0; k < 3; k++) bx(L, [x - 0.75 + k * 0.14, 1.06, z + 0.18], [0.12, 0.02, 0.18], ["#F2C230", "#E0475A", "#5F9A6A"][k], "mat", [0, k * 0.2, 0]);
    // le vase : verre bleuté, eau
    const [vx, vy, vz] = VASE;
    bx(L, [vx, vy + 0.31, vz], [0.42, 0.62, 0.42], "#BFD8EC", "verre");
    bx(L, [vx, vy + 0.22, vz], [0.36, 0.42, 0.36], "#7FB0D8", "lisse");
    bx(L, [vx, vy + 0.64, vz], [0.48, 0.06, 0.48], "#A8C8E0", "verre");
  }
  cadre(L, [P.x - 0.03, 2.2, -1.4], -PI / 2, 0.7, 0.9, "#F7F5EF", 3);
  // tablier et outils accrochés près de la porte
  bx(L, [P.x - 0.06, 1.9, -0.4], [0.06, 0.06, 0.06], "#8A929C", "metal");
  bx(L, [P.x - 0.1, 1.35, -0.4], [0.04, 1.0, 0.6], "#CDB78C");
  return L;
}
function decorCabinet(): Liste {
  const L = liste();
  const P = CABINET;
  const mc = "#8FCFC4";
  boite(L, P, mc, "#AFC0C8", "#EEF2F4");
  mur(L, "x", -P.z - 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc, [[1.0, 2.8, 1.3, 2.9]]);
  bx(L, [1.9, 2.1, -P.z - 2.5], [5, 4, 0.2], "#E6F2FA", "lum", undefined, null, 1.1);
  bx(L, [1.9, 2.1, -P.z - 0.04], [0.07, 1.6, 0.07], "#F7F2E6");
  mur(L, "x", P.z + 0.25, -P.x - 0.5, P.x + 0.5, P.h, 0.5, mc);
  mur(L, "z", -P.x - 0.25, -P.z, P.z, P.h, 0.5, mc);
  mur(L, "z", P.x + 0.25, -P.z, P.z, P.h, 0.5, mc);
  // carrelage mural
  for (let i = -6; i <= 6; i++) bx(L, [i * 0.6, 0.6, -P.z + 0.02], [0.02, 1.2, 0.02], "#B8D0D0");
  // fauteuil dentaire : socle, assise, dossier incliné, appui-tête, accoudoirs
  bx(L, [0, 0.2, 0.1], [0.9, 0.4, 1.0], "#E8ECF0", "lisse");
  bx(L, [0, 0.62, 0.45], [1.0, 0.22, 1.1], "#3FA7A0", "lisse");
  bx(L, [0, 0.78, 1.25], [0.9, 0.16, 0.9], "#3FA7A0", "lisse", [-0.35, 0, 0]);
  bx(L, [0, 1.25, -0.35], [1.0, 1.5, 0.22], "#3FA7A0", "lisse", [-0.42, 0, 0]);
  bx(L, [0, 2.0, -0.78], [0.6, 0.36, 0.2], "#3FA7A0", "lisse", [-0.42, 0, 0]);
  for (const s of [-1, 1]) bx(L, [s * 0.6, 0.95, 0.35], [0.14, 0.08, 0.8], "#E8ECF0", "lisse");
  // scialytique (bras, lampe), plateau d'instruments, crachoir
  bx(L, [-1.5, 1.6, -1.0], [0.12, 3.2, 0.12], "#E8ECF0", "lisse");
  seg(L, [-1.5, 3.0, -1.0], [-0.35, 2.85, 0.35], 0.08, "#E8ECF0", "lisse");
  bx(L, [-0.3, 2.72, 0.4], [0.6, 0.22, 0.4], "#E8ECF0", "lisse", [0.3, 0.5, 0]);
  bx(L, [-0.3, 2.6, 0.42], [0.46, 0.05, 0.28], "#FFFBEE", "lum", undefined, null, 2.4);
  bx(L, [-1.1, 1.15, 0.9], [0.7, 0.04, 0.45], "#D8DCE2", "metal");
  for (let k = 0; k < 5; k++) bx(L, [-1.35 + k * 0.12, 1.19, 0.9], [0.03, 0.02, 0.32], "#B8C0C8", "metal");
  bx(L, [-1.1, 0.6, 0.9], [0.06, 1.1, 0.06], "#E8ECF0", "lisse");
  bx(L, [1.1, 0.95, -0.95], [0.36, 0.12, 0.36], "#F4F6F8", "lisse");
  bx(L, [1.1, 0.45, -0.95], [0.1, 0.9, 0.1], "#E8ECF0", "lisse");
  // affiche : une dent qui sourit (dessin inventé) ; plaque « DENTISTE »
  {
    const M = tr(null, [-1.9, 2.3, -P.z + 0.04], [0, 0, 0]);
    bx(L, [0, 0, 0], [1.1, 1.3, 0.03], "#8CC8E8", "mat", undefined, M);
    bx(L, [0, 0.1, 0.03], [0.6, 0.5, 0.03], "#F7F5EF", "mat", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 0.17, -0.24, 0.03], [0.22, 0.34, 0.03], "#F7F5EF", "mat", undefined, M);
    bx(L, [0, 0.0, 0.05], [0.24, 0.04, 0.01], "#2A2030", "mat", undefined, M);
  }
  pq(L, [P.x - 0.04, 2.6, -0.6], [1.8, 0.4], texEnseigne("DENTISTE", "#F4F6F8", "#2E6B8A", 1024, 230), { r: [0, -PI / 2, 0], rug: 0.5 });
  // éclairage plafond (dalles lumineuses)
  for (const x of [-1.6, 1.6]) bx(L, [x, P.h - 0.02, 0], [1.2, 0.04, 0.6], "#F4FAFF", "lum", undefined, null, 0.9);
  return L;
}

const memo: Array<Liste | undefined> = [];
/** Décor fixe d'un lieu (calculé une fois). */
export function decor(lieu: number): Liste {
  return (memo[lieu] ??= lieu === 1 ? decorCuisine() : lieu === 2 ? decorChambre() : lieu === 3 ? decorChambreMere() : lieu === 4 ? decorCabinet() : decorVille());
}

// ================================================================== Ce qui bouge
/** Pétales de cerisier qui tombent doucement autour d'un point (déterministe). */
function petales(L: Liste, T: number, centre: V3, n: number): void {
  for (let i = 0; i < n; i++) {
    const per = 6 + 3 * alea(i * 1.7);
    const ph = ((T / per + alea(i * 2.9)) % 1 + 1) % 1;
    const x = centre[0] + (alea(i * 3.3) - 0.5) * 16 + Math.sin(T * 0.8 + i) * 0.6;
    const z = centre[2] + (alea(i * 4.7) - 0.5) * 16 + Math.cos(T * 0.6 + i) * 0.6;
    const y = centre[1] + 6.5 - ph * 7;
    if (y < 0.05) continue;
    bx(L, [x, y, z], [0.09, 0.012, 0.07], i % 3 ? "#F6C6D4" : "#FAD8E2", "sans", [T * 2 + i, T * 1.3 + i, 0]);
  }
}
export function accessoires(d: DonneesF, T: number, lieu: number, acts: Act[], cam: V3): Liste {
  const L = liste();
  const e = E(d);
  void acts;
  if (lieu === 0) {
    const h = chapeauLibre(d, T, 0);
    if (h) chapeau(L, tr(null, h.p, h.r));
    // le pot cassé de la fillette (scène 1)
    if (T < e.s3) {
      const [x, , z] = FILLETTE;
      for (let k = 0; k < 5; k++) bx(L, [x + 0.7 + (alea(k) - 0.5) * 0.6, 0.06, z + 0.5 + (alea(k * 3) - 0.5) * 0.5], [0.16, 0.1, 0.12], TERRE_CUITE, "mat", [alea(k) * 2, k, 0.4]);
      bx(L, [x + 0.7, 0.03, z + 0.5], [0.6, 0.05, 0.5], "#5A3E2A", "mat", [0, 0.6, 0]);
      fleur(L, tr(null, [x + 0.75, 0.05, z + 0.55], [1.4, 0.5, 0]), "fleur", "#F08AB0", 0.3, 1, 1.1);
    }
    petales(L, T, [cam[0], 0, cam[2]], 60);
    return L;
  }
  if (lieu === 2) {
    // la porte (pivote vers l'intérieur) : « ma porte grince »
    const k = k01(T, e.porte - 0.05, e.grince + 0.5);
    const M = tr(null, [CHAMBRE.x - 0.06, 0, PORTE_CH.z0], [0, -1.25 * k, 0]);
    const l = PORTE_CH.z1 - PORTE_CH.z0;
    bx(L, [0, 1.2, l / 2], [0.08, 2.4, l - 0.04], "#E8DCC8", "lisse", undefined, M);
    bx(L, [-0.07, 1.15, l - 0.18], [0.08, 0.08, 0.08], "#C9A24A", "metal", undefined, M);
    // chaque « clac » : la fleur coupée tombe de la tête de l'enfant dans la main gauche de la mère
    const narr = acts.find((a) => a.id === "narr");
    const mere = acts.find((a) => a.id === "mere");
    if (narr && mere) {
      for (const { i, u } of chutes(d, T)) {
        const fl = FLEURS_NARR[i];
        const p0 = pt(repereFleurCouche(narr, fl), [0, 0, 0]);
        const p1 = mainGauche(mere);
        const v = lisse(u);
        const pos: V3 = [mel(p0[0], p1[0], v), mel(p0[1], p1[1], u * u) + 0.22 * Math.sin(PI * Math.min(1, u * 1.4)), mel(p0[2], p1[2], v)];
        const ech = narr.ech ?? 1;
        fleur(L, tr(null, pos, [-0.37 - 1.6 * u, 0.8 * u, (i - 1) * 0.7 * u]), fl.k, fl.c, fl.h * ech, 1, ECH_COUCHE * ech);
      }
    }
    return L;
  }
  if (lieu === 3) {
    // le vase qui déborde (fleurs coupées depuis toujours), les trois étiquettes héros
    for (const fv of fleursVase()) {
      const up = fv.dir;
      // repère : +y le long de la tige
      const ax = Math.atan2(up[2], up[1]);
      const az = -Math.atan2(up[0], Math.hypot(up[1], up[2]));
      fleur(L, tr(null, fv.p, [ax, 0, az]), fv.k, fv.c, fv.h, 1, fv.etiq !== undefined ? 1.25 : 1);
      if (fv.etiq !== undefined) {
        const b = bout(fv);
        const c: V3 = [b[0] + 0.02, b[1] - 0.24, b[2] + 0.1];
        seg(L, [c[0] - 0.12, c[1] + 0.06, c[2]], [b[0], b[1] - 0.05, b[2]], 0.006, "#8A7050");
        pq(L, c, [0.3, 0.176], texEtiquette(ETIQ_VASE[fv.etiq]), { r: [-0.12, 0, (fv.etiq - 1) * 0.06], alpha: true, rug: 0.85 });
        pq(L, [c[0], c[1], c[2] - 0.004], [0.3, 0.176], texEtiquetteFond(fv.etiq + 3), { r: [-0.12, PI, 0], alpha: true, rug: 0.85 });
      }
    }
    // petites étiquettes de fond sur quelques tiges du vase
    const fs = fleursVase();
    for (let i = 0; i < 18; i++) {
      const fv = fs[i * 7 + 2];
      const b = bout(fv);
      pq(L, [b[0], b[1] - 0.12, b[2] + 0.02], [0.12, 0.072], texEtiquetteFond(i), { r: [0, Math.atan2(fv.dir[0], fv.dir[2]), 0], alpha: true, rug: 0.85 });
    }
    const h = chapeauLibre(d, T, 3);
    if (h) chapeau(L, tr(null, h.p, h.r));
    return L;
  }
  return L;
}
export { CHEVET, VASE, texEnseigne };

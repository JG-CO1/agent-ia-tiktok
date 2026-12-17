/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — construction du décor en listes de boîtes et de plaques.
 * `decorFixe()` (calculé une fois) : le MAGASIN « MARCHÉ DU PONT » (façade vitrée, enseigne, auvent, carrelage brillant, rayons et produits sans marque,
 * étiquettes de prix, têtes de gondole et affiches, étal des fruits, boulangerie, chambre froide, rangée de caisses, la caisse 7 au bout, plafond) ;
 * le PARKING (trottoir, places, voitures sans marque, abris à caddies, lampadaires, arbres, panneau de la règle) ; la COLLINE et sa route ; les
 * collines au loin ; la RUE du voisin (maisons de ville, trottoirs, réverbères).
 * `decorVivant()` (chaque image) : les portes automatiques, la porte de la chambre froide et son givre, les néons (une rangée sur deux le soir),
 * les numéros lumineux des caisses, la lampe de la caisse 7, les saisons de la caisse 7 (S8), la porte et la fenêtre du voisin, les réverbères,
 * les caddies rangés dans les abris, les caddies et personnages (dessinés à part).
 */
import type * as THREE from "three";
import { ABRI, ABRI2, ALLEES, C7, CAISSES, COL, FROIDE, GONDOLES, LAMPADAIRES, LAMPE7, MAG, PENTE, PORTES, PORTE_V, RAYON, REGLE, RUE, TABOURET, TROTTOIR, VOITURES, Z_CAISSE, type V3 } from "./monde";
import { annee, dedans, fenetreVoisin, givre, lieu, porteFroide, portesAuto, porteVoisin, type DonneesS, type Lieu } from "./histoire";
import { bx, cy, liste, pq, type Liste } from "./objets";
import { PI, alea, mel, tr, type M4 } from "./poses";
import { caddie } from "./persos";
import { MOIS_ANNEES, RATIO_AFFICHE, RATIO_CAL, RATIO_ENSEIGNE, RATIO_NUM, RATIO_PANCARTE, RATIO_REGLE, texAffiche, texCalendrier, texEnseigne, texFenetre, texGivre, texGivrePorte, texHalo, texNum, texPancarte, texRegle, texVerre } from "./toile";

const BITUME = "#4C4E52";
const TROT = "#A8A49C";
const BLANC = "#ECEAE2";
const MUR_INT = "#E8E2D4";
const MUR_EXT = "#E4DCC8";
const VERT = "#1E7A4A";
const METAL = "#B8BCC0";
const HERBE = "#6A8A48";

// ================================================================== Briques
function voiture(L: Liste, p: V3, ry: number, c: string): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0.62, 0], [1.8, 0.62, 4.2], c, "lisse", undefined, M);
  bx(L, [0, 1.18, -0.25], [1.6, 0.56, 2.2], c, "lisse", undefined, M);
  bx(L, [0, 1.2, -0.25], [1.64, 0.44, 2.0], "#2A3440", "lisse", undefined, M);
  bx(L, [0, 1.2, -0.25], [1.5, 0.46, 2.24], "#2A3440", "lisse", undefined, M);
  for (const [x, z] of [[-0.82, 1.35], [0.82, 1.35], [-0.82, -1.35], [0.82, -1.35]]) cy(L, [x, 0.36, z], [0.7, 0.26, 0.7], "#1A1A1C", "lisse", [0, 0, PI / 2], M);
  for (const s of [-1, 1]) {
    bx(L, [s * 0.62, 0.72, 2.11], [0.36, 0.16, 0.04], "#F4F0DC", "lum", undefined, M, 1.1);
    bx(L, [s * 0.62, 0.72, -2.11], [0.36, 0.14, 0.04], "#C82A2A", "lum", undefined, M, 0.9);
  }
  bx(L, [0, 0.42, 2.13], [1.5, 0.14, 0.06], "#2A2A2E", "lisse", undefined, M);
  bx(L, [0, 0.42, -2.13], [1.5, 0.14, 0.06], "#2A2A2E", "lisse", undefined, M);
}
function arbre(L: Liste, p: V3, s: number, g: number): void {
  cy(L, [p[0], p[1] + 1.4 * s, p[2]], [0.4 * s, 2.8 * s, 0.4 * s], "#5A4430", "mat");
  const cols = ["#3E6A34", "#4A7A3A", "#355E2E", "#5A8A40"];
  for (let i = 0; i < 9; i++) {
    const a = alea(g * 31 + i) * PI * 2;
    const r = (0.3 + alea(g * 17 + i) * 1.0) * s;
    bx(L, [p[0] + Math.cos(a) * r, p[1] + (3.0 + alea(g * 7 + i) * 1.8) * s, p[2] + Math.sin(a) * r], [1.5 * s, 1.2 * s, 1.5 * s], cols[(i + g) % cols.length], "mat", [alea(i) * 0.4, a, 0]);
  }
}
/** Abri à caddies : poteaux, toit incliné, barres de guidage. Ouvert côté −x. */
function abri(L: Liste, c: V3): void {
  const M = tr(null, c);
  for (const x of [-4, 0, 4]) for (const z of [-1.4, 1.4]) bx(L, [x, 1.15, z], [0.12, 2.3, 0.12], "#2A6A4A", "metal", undefined, M);
  bx(L, [0, 2.42, 0], [8.5, 0.1, 3.4], "#D8DCD4", "lisse", [0.08, 0, 0], M);
  bx(L, [0, 2.35, -1.45], [8.4, 0.18, 0.1], VERT, "lisse", undefined, M);
  for (const z of [-1.4, 0, 1.4]) bx(L, [0.3, 0.75, z], [7.6, 0.06, 0.06], "#9AA0A6", "metal", undefined, M);
}
/** Lampadaire de parking (tête allumée la nuit : décor vivant). */
function lampadaire(L: Liste, p: V3): void {
  cy(L, [p[0], 3.0, p[2]], [0.18, 6.0, 0.18], "#4A4E54", "metal");
  bx(L, [p[0], 6.0, p[2] + 0.6], [0.12, 0.12, 1.3], "#4A4E54", "metal");
  bx(L, [p[0], 5.95, p[2] + 1.15], [0.5, 0.14, 0.7], "#3A3E44", "metal");
}
/** Maison de ville (rue du voisin) : face +z si `sud` est faux. */
function maison(L: Liste, x: number, zFace: number, sud: boolean, i: number, voisin = false): void {
  const s = sud ? -1 : 1;
  const prof = 6;
  const l = 6.6;
  const h = 5.4 + (i % 3) * 0.6;
  const cols = ["#D8C8A8", "#C8A88A", "#E0D4BC", "#B8A08A", "#D4B8A0", "#C8C0B0"];
  const c = cols[i % cols.length];
  const zc = zFace - (s * prof) / 2;
  bx(L, [x, h / 2, zc], [l, h, prof], c, "mat");
  bx(L, [x, h + 0.9, zc], [l + 0.4, 2.0, prof * 0.72], "#6A3A2E", "mat", [0, 0, 0]);
  bx(L, [x, h + 0.15, zFace + s * 0.15], [l + 0.3, 0.2, 0.3], "#8A7A6A", "mat");
  // porte, marche, fenêtres (vitres sombres ; les éclairées sont dans le décor vivant)
  bx(L, [x, 0.08, zFace + s * 0.4], [1.6, 0.16, 0.8], "#9A948A", "mat");
  if (!voisin) bx(L, [x, 1.15, zFace + s * 0.03], [1.2, 2.3, 0.06], ["#4A3A2E", "#2E4A5A", "#5A2E2E"][i % 3], "lisse");
  for (const [fx, fy] of [[-1.6, 3.8], [1.6, 3.8], [1.4 - (i % 2) * 2.8, 1.5]] as Array<[number, number]>) {
    bx(L, [x + fx, fy, zFace + s * 0.05], [1.2, 1.4, 0.12], "#2A3442", "lisse");
    bx(L, [x + fx, fy - 0.78, zFace + s * 0.15], [1.4, 0.12, 0.3], "#E8E0D0", "mat");
  }
}

// ================================================================== Produits des rayons
const RAYONS: Array<{ cols: string[]; forme: "boite" | "canette" | "bouteille" | "sac"; froid?: boolean }> = [
  { cols: ["#E8C040", "#D84A3A", "#2A6AB8", "#F2E6B8"], forme: "boite" },
  { cols: ["#C83A3A", "#E8803A", "#4A8A3A", "#D8C84A"], forme: "canette" },
  { cols: ["#3A8A4A", "#2A5AA8", "#E8E4DA", "#A82A3A"], forme: "bouteille" },
  { cols: ["#F2E6C8", "#C89A5A", "#E8B84A", "#8A5A3A"], forme: "sac" },
  { cols: ["#E8F0F8", "#4A8AC8", "#C8E0F0", "#2A5A9A"], forme: "boite", froid: true },
  { cols: ["#D84A8A", "#F2C230", "#5AB8A8", "#8A5AC8"], forme: "boite" },
];
/** Une face de gondole (x de la face, sens `s` vers l'allée), 4 étagères garnies, étiquettes de prix. */
function faceRayon(L: Liste, xf: number, s: number, cat: number, g: number): void {
  const R = RAYONS[cat % RAYONS.length];
  const ys = [0.18, 0.75, 1.32, 1.89];
  for (let k = 0; k < ys.length; k++) {
    const y = ys[k];
    bx(L, [xf + s * 0.28, y - 0.03, (RAYON.z0 + RAYON.z1) / 2], [0.56, 0.05, RAYON.z1 - RAYON.z0 - 0.2], METAL, "lisse");
    // bande d'étiquettes et étiquettes jaunes
    bx(L, [xf + s * 0.57, y - 0.06, (RAYON.z0 + RAYON.z1) / 2], [0.03, 0.08, RAYON.z1 - RAYON.z0 - 0.2], "#F4F2EC", "mat");
    for (let z = RAYON.z0 + 0.6; z < RAYON.z1 - 0.4; z += 1.5) bx(L, [xf + s * 0.59, y - 0.06, z], [0.02, 0.07, 0.16], k % 2 ? "#F2D23A" : "#F06A3A", "mat");
    if (R.froid) bx(L, [xf + s * 0.5, y + 0.5, (RAYON.z0 + RAYON.z1) / 2], [0.02, 0.04, RAYON.z1 - RAYON.z0 - 0.4], "#CDEBFF", "lum", undefined, null, 1.3);
    let z = RAYON.z0 + 0.25;
    let i = 0;
    while (z < RAYON.z1 - 0.3) {
      const r = alea(g * 1000 + k * 97 + i * 13);
      const c = R.cols[Math.floor(r * R.cols.length)];
      const nf = 2 + Math.floor(alea(g * 31 + i * 7 + k) * 3);
      const lz = R.forme === "canette" ? 0.18 : R.forme === "bouteille" ? 0.16 : R.forme === "sac" ? 0.34 : 0.26;
      const h = R.forme === "canette" ? 0.2 : R.forme === "bouteille" ? 0.44 : R.forme === "sac" ? 0.36 : 0.34 + 0.06 * (i % 3);
      const run = nf * lz;
      if (z + run > RAYON.z1 - 0.3) break;
      for (let j = 0; j < nf; j++) {
        const zz = z + j * lz + lz / 2;
        for (let d = 0; d < 2; d++) {
          const xx = xf + s * (0.2 + d * 0.22);
          if (R.forme === "canette" || R.forme === "bouteille") cy(L, [xx, y + h / 2, zz], [lz * 0.9, h, lz * 0.9], c, R.forme === "bouteille" ? "lisse" : "metal");
          else bx(L, [xx, y + h / 2, zz], [0.2, h, lz * 0.92], c, R.forme === "sac" ? "mat" : "lisse");
        }
        if (R.forme === "boite" && d0(j)) bx(L, [xf + s * 0.425, y + h * 0.6, zz], [0.01, h * 0.35, lz * 0.6], "#FFFFFF", "mat");
      }
      z += run + 0.04;
      i++;
    }
  }
}
const d0 = (j: number) => j % 2 === 0;

// ================================================================== Le décor fixe
let MEMO: Liste | null = null;
export function decorFixe(): Liste {
  if (MEMO) return MEMO;
  const L = liste();
  // ---------------------------------------------------------------- sol du magasin : carrelage brillant (dalles 2 × 2 en damier)
  for (let x = MAG.x0; x < MAG.x1 - 0.01; x += 2)
    for (let z = MAG.z0; z < MAG.z1 - 0.01; z += 2) bx(L, [x + 1, -0.05, z + 1], [2, 0.1, 2], ((x + z) / 2) % 2 === 0 ? "#E6E2D8" : "#D2CEC4", "lisse");
  // ---------------------------------------------------------------- murs, plafond (le plafond laisse passer la lumière principale)
  bx(L, [0, MAG.h + 0.15, (MAG.z0 + FROIDE.z0) / 2 + (MAG.z1 - FROIDE.z0) / 2], [MAG.x1 - MAG.x0 + 0.8, 0.3, MAG.z1 - FROIDE.z0 + 0.4], "#F0EEE8", "sans");
  bx(L, [MAG.x0 - 0.2, MAG.h / 2 + 0.15, (MAG.z0 + MAG.z1) / 2], [0.4, MAG.h + 0.3, MAG.z1 - MAG.z0], MUR_INT, "mat");
  bx(L, [MAG.x1 + 0.2, MAG.h / 2 + 0.15, (MAG.z0 + MAG.z1) / 2], [0.4, MAG.h + 0.3, MAG.z1 - MAG.z0], MUR_INT, "mat");
  // mur du fond, avec l'ouverture de la chambre froide
  const xf0 = FROIDE.x - FROIDE.l / 2;
  const xf1 = FROIDE.x + FROIDE.l / 2;
  bx(L, [(MAG.x0 + xf0) / 2, MAG.h / 2 + 0.15, MAG.z0 - 0.2], [xf0 - MAG.x0, MAG.h + 0.3, 0.4], MUR_INT, "mat");
  bx(L, [(xf1 + MAG.x1) / 2, MAG.h / 2 + 0.15, MAG.z0 - 0.2], [MAG.x1 - xf1, MAG.h + 0.3, 0.4], MUR_INT, "mat");
  bx(L, [FROIDE.x, (FROIDE.h + MAG.h) / 2 + 0.15, MAG.z0 - 0.2], [FROIDE.l, MAG.h - FROIDE.h + 0.3, 0.4], MUR_INT, "mat");
  // plinthes vertes, bande verte en haut des murs
  for (const x of [MAG.x0 + 0.02, MAG.x1 - 0.02]) {
    bx(L, [x, 0.15, (MAG.z0 + MAG.z1) / 2], [0.06, 0.3, MAG.z1 - MAG.z0], VERT, "lisse");
    bx(L, [x, 5.2, (MAG.z0 + MAG.z1) / 2], [0.06, 0.4, MAG.z1 - MAG.z0], VERT, "lisse");
  }
  bx(L, [0, 5.2, MAG.z0 + 0.02], [MAG.x1 - MAG.x0, 0.4, 0.06], VERT, "lisse");
  // ---------------------------------------------------------------- la façade (vitrée en bas, bandeau plein en haut), l'enseigne, l'auvent
  const dx0 = PORTES.x - PORTES.l / 2;
  const dx1 = PORTES.x + PORTES.l / 2;
  bx(L, [0, (3.6 + MAG.h + 0.3) / 2, 0], [MAG.x1 - MAG.x0 + 0.8, MAG.h + 0.3 - 3.6, 0.4], MUR_EXT, "mat");
  bx(L, [0, 4.0, 0.22], [MAG.x1 - MAG.x0 + 0.8, 0.3, 0.06], VERT, "lisse");
  bx(L, [0, MAG.h + 0.35, 0], [MAG.x1 - MAG.x0 + 1.0, 0.3, 0.6], "#CFC6B0", "mat");
  for (let x = MAG.x0; x <= MAG.x1 + 0.01; x += 2.2) if (x < dx0 - 0.05 || x > dx1 + 0.05) bx(L, [x, 1.8, 0], [0.16, 3.6, 0.24], "#5A6068", "metal");
  for (const x of [dx0, dx1]) bx(L, [x, 1.8, 0], [0.22, 3.6, 0.3], "#5A6068", "metal");
  bx(L, [0, 3.55, 0], [MAG.x1 - MAG.x0, 0.14, 0.26], "#5A6068", "metal");
  bx(L, [0, 0.12, 0], [MAG.x1 - MAG.x0, 0.24, 0.3], "#5A6068", "metal");
  const verre = texVerre();
  for (const [a, b] of [[MAG.x0, dx0], [dx1, MAG.x1]] as Array<[number, number]>) {
    const w = b - a;
    pq(L, [(a + b) / 2, 1.85, 0.02], [w, 3.3], verre, { opac: 0.5, rug: 0.1, metal: 0.4 });
    pq(L, [(a + b) / 2, 1.85, -0.02], [w, 3.3], verre, { opac: 0.35, rug: 0.1, metal: 0.4, r: [0, PI, 0] });
  }
  // rails des portes automatiques, boîtier
  bx(L, [PORTES.x, PORTES.h + 0.2, 0.05], [PORTES.l + 0.4, 0.4, 0.5], "#4A5058", "metal");
  // auvent vert au-dessus de l'entrée
  bx(L, [PORTES.x, 3.85, 1.4], [6.6, 0.22, 2.8], VERT, "lisse");
  // auvent en console : deux tirants obliques accrochés au bandeau (pas de poteau au sol : le caddie 7 du souvenir est posé là)
  for (const s of [-1, 1]) bx(L, [PORTES.x + s * 3.1, 4.575, 1.45], [0.1, 0.1, 2.8], "#4A5058", "metal", [0.464, 0, 0]);
  // enseigne lumineuse
  bx(L, [3.0, 5.3, 0.3], [12.4, 2.2, 0.2], "#16502E", "lisse");
  pq(L, [3.0, 5.3, 0.42], [12.0, 12.0 / RATIO_ENSEIGNE], texEnseigne(), { lum: 1.25 });
  // ---------------------------------------------------------------- dehors du magasin : côtés et dos
  for (const x of [MAG.x0 - 0.42, MAG.x1 + 0.42]) bx(L, [x, MAG.h / 2 + 0.15, (MAG.z0 + MAG.z1) / 2], [0.04, MAG.h + 0.3, MAG.z1 - MAG.z0], MUR_EXT, "mat");
  // ---------------------------------------------------------------- les rayons (gondoles) et leurs produits
  GONDOLES.forEach((x, gi) => {
    const zc = (RAYON.z0 + RAYON.z1) / 2;
    const lz = RAYON.z1 - RAYON.z0;
    bx(L, [x, RAYON.h / 2, zc], [0.1, RAYON.h, lz], "#D8D4CC", "lisse");
    bx(L, [x, 0.08, zc], [RAYON.l, 0.16, lz], "#6A6E74", "lisse");
    bx(L, [x, RAYON.h + 0.06, zc], [RAYON.l, 0.1, lz], "#5A5E64", "lisse");
    for (const z of [RAYON.z0, RAYON.z1]) bx(L, [x, RAYON.h / 2, z], [RAYON.l, RAYON.h, 0.08], "#5A5E64", "lisse");
    faceRayon(L, x - 0.06, -1, gi * 2, gi * 2 + 1);
    faceRayon(L, x + 0.06, 1, gi * 2 + 1, gi * 2 + 2);
    // tête de gondole (côté de l'allée de devant) : pile de promotion et affiche
    const M = tr(null, [x, 0, RAYON.z1 + 0.65]);
    bx(L, [0, 0.45, 0], [1.2, 0.9, 1.0], "#C8302A", "lisse", undefined, M);
    for (let i = 0; i < 6; i++) bx(L, [-0.36 + (i % 3) * 0.36, 1.05 + Math.floor(i / 3) * 0.32, 0], [0.32, 0.3, 0.6], RAYONS[(gi + i) % RAYONS.length].cols[i % 4], "lisse", undefined, M);
    bx(L, [0, 2.05, -0.3], [0.9, 1.1, 0.05], "#F4F2EC", "mat", undefined, M);
    pq(L, [0, 2.05, -0.26], [0.8, 0.8 / RATIO_AFFICHE], texAffiche(gi), { M, rug: 0.7 });
  });
  // pancartes suspendues (double face)
  const pancarte = (mot: string, p: V3, l: number) => {
    for (const s of [-1, 1]) cy(L, [p[0] + s * l * 0.4, (p[1] + MAG.h) / 2 + 0.3, p[2]], [0.03, MAG.h - p[1] - 0.2, 0.03], "#8A8E94", "metal");
    bx(L, [p[0], p[1], p[2]], [l, l / RATIO_PANCARTE, 0.06], "#F4F2EC", "mat");
    pq(L, [p[0], p[1], p[2] + 0.04], [l * 0.98, (l * 0.98) / RATIO_PANCARTE], texPancarte(mot), { rug: 0.7 });
    pq(L, [p[0], p[1], p[2] - 0.04], [l * 0.98, (l * 0.98) / RATIO_PANCARTE], texPancarte(mot), { rug: 0.7, r: [0, PI, 0] });
  };
  pancarte("FRUITS", [-19.2, 4.4, -6.4], 2.6);
  pancarte("ÉPICERIE", [ALLEES[2], 4.3, RAYON.z1 - 0.6], 2.6);
  pancarte("BOISSONS", [ALLEES[3], 4.3, RAYON.z1 - 0.6], 2.6);
  pancarte("SURGELÉS", [ALLEES[5], 4.3, RAYON.z1 - 0.6], 2.6);
  pancarte("BOULANGERIE", [-15.0, 4.3, MAG.z0 + 1.6], 3.2);
  // ---------------------------------------------------------------- l'étal des fruits (cagettes inclinées) près de l'entrée
  for (const [z, t] of [[-4.2, 0], [-8.0, 1], [-11.8, 2]] as Array<[number, number]>) {
    const M = tr(null, [-19.8, 0, z]);
    bx(L, [0, 0.45, 0], [2.4, 0.9, 3.0], "#8A6A44", "mat", undefined, M);
    for (let i = 0; i < 6; i++) {
      const cx = -0.6 + (i % 2) * 1.2;
      const cz = -1.0 + Math.floor(i / 2) * 1.0;
      const C = tr(M, [cx, 1.0, cz], [0, 0, 0.18]);
      bx(L, [0, 0, 0], [1.1, 0.2, 0.9], "#C8A06A", "mat", undefined, C);
      const fc = [["#D83A2A", "#E8B030", "#5AA83A"], ["#F2C230", "#E8702A", "#8AB83A"], ["#B82A4A", "#E8D04A", "#4A8A2A"]][t][i % 3];
      for (let j = 0; j < 9; j++) cy(L, [-0.36 + (j % 3) * 0.36, 0.17, -0.28 + Math.floor(j / 3) * 0.28], [0.24, 0.2, 0.24], fc, "lisse", undefined, C);
    }
  }
  // ---------------------------------------------------------------- la boulangerie (comptoir, pains), au fond à gauche
  {
    const M = tr(null, [-15.0, 0, MAG.z0 + 1.4]);
    bx(L, [0, 0.55, 0.3], [8.0, 1.1, 0.9], "#8A5A34", "lisse", undefined, M);
    bx(L, [0, 1.15, 0.3], [8.1, 0.08, 1.0], "#D8C8A8", "lisse", undefined, M);
    for (let i = 0; i < 18; i++) cy(L, [-3.6 + i * 0.42, 1.3, 0.3 + (i % 2) * 0.2], [0.24, 0.24, 0.24], i % 3 ? "#C88A3A" : "#A86A2A", "mat", [PI / 2, 0, (i % 2) * 0.3], M);
    for (let r = 0; r < 3; r++) {
      bx(L, [0, 1.8 + r * 0.6, -0.55], [8.0, 0.06, 0.5], "#6A4A2A", "mat", undefined, M);
      for (let i = 0; i < 26; i++) cy(L, [-3.8 + i * 0.3, 1.9 + r * 0.6, -0.55], [0.1, 0.5, 0.1], "#D8A050", "mat", [0.25, 0, PI / 2 - 0.15], M);
    }
  }
  // ---------------------------------------------------------------- la chambre froide (pièce derrière le mur du fond)
  {
    const c = "#D8E4EC";
    const zc = (FROIDE.z0 + FROIDE.z1) / 2;
    const L2 = FROIDE.z1 - FROIDE.z0;
    bx(L, [FROIDE.x0 - 0.15, MAG.h / 2, zc - 0.2], [0.3, MAG.h, L2], c, "mat");
    bx(L, [FROIDE.x1 + 0.15, MAG.h / 2, zc - 0.2], [0.3, MAG.h, L2], c, "mat");
    bx(L, [FROIDE.x, MAG.h / 2, FROIDE.z0 - 0.15], [FROIDE.x1 - FROIDE.x0 + 0.6, MAG.h, 0.3], c, "mat");
    bx(L, [FROIDE.x, -0.05, zc - 0.2], [FROIDE.x1 - FROIDE.x0 + 0.6, 0.1, L2 + 0.4], "#B8C8D4", "lisse");
    bx(L, [FROIDE.x, 3.2, zc], [FROIDE.x1 - FROIDE.x0, 0.1, L2], "#C8D8E4", "sans");
    for (const x of [FROIDE.x0 + 0.5, FROIDE.x1 - 0.5])
      for (let r = 0; r < 3; r++) {
        bx(L, [x, 0.5 + r * 0.8, zc - 0.5], [0.8, 0.05, L2 - 2], "#9AA8B4", "metal");
        for (let i = 0; i < 9; i++) bx(L, [x, 0.7 + r * 0.8, zc - 3.8 + i * 0.85], [0.6, 0.36, 0.6], ["#E8EEF4", "#C8D8E8", "#A8C0D8"][(i + r) % 3], "mat");
      }
    // cadre de porte métallique, givre au bas des murs
    for (const x of [FROIDE.x - FROIDE.l / 2 - 0.12, FROIDE.x + FROIDE.l / 2 + 0.12]) bx(L, [x, FROIDE.h / 2, MAG.z0 + 0.06], [0.2, FROIDE.h, 0.14], "#8A949E", "metal");
    bx(L, [FROIDE.x, FROIDE.h + 0.1, MAG.z0 + 0.06], [FROIDE.l + 0.44, 0.2, 0.14], "#8A949E", "metal");
    bx(L, [FROIDE.x + 2.3, FROIDE.h + 0.25, MAG.z0 + 0.2], [5.0, 0.1, 0.12], "#6A747E", "metal");
  }
  // ---------------------------------------------------------------- la rangée de caisses (1 à 6, 8 ; la 7 au bout, à l'écart)
  for (const k of CAISSES) {
    const M = tr(null, [k.x, 0, Z_CAISSE]);
    const sept = k.n === 7;
    bx(L, [0, 0.42, 0], [0.8, 0.84, 2.8], sept ? "#B8B0A0" : "#C8C4BC", "lisse", undefined, M);
    bx(L, [0, 0.87, -0.3], [0.62, 0.06, 2.1], "#1E1E22", "lisse", undefined, M);
    bx(L, [0, 0.9, 1.15], [0.7, 0.04, 0.45], "#9AA0A6", "metal", undefined, M);
    bx(L, [-0.32, 1.12, 0.75], [0.32, 0.34, 0.36], "#3A3E44", "lisse", undefined, M);
    bx(L, [-0.32, 1.32, 0.75], [0.3, 0.04, 0.32], "#1E2A3A", "lisse", undefined, M);
    // tabouret de la caissière
    cy(L, [-1.0, 0.36, 0.7], [0.08, 0.72, 0.08], "#4A4E54", "metal", undefined, M);
    cy(L, [-1.0, 0.74, 0.7], [0.46, 0.08, 0.46], "#2A2A30", "lisse", undefined, M);
    // poteau du numéro
    cy(L, [0.45, 1.7, -1.55], [0.08, 3.4, 0.08], "#6A6E74", "metal", undefined, M);
    bx(L, [0.45, 3.65, -1.55], [0.9, 0.7, 0.18], "#2A2A30", "lisse", undefined, M);
    // séparateur de file
    bx(L, [1.45, 0.5, -0.3], [0.05, 1.0, 2.0], "#8A9096", "metal", undefined, M);
    if (sept) {
      // la lampe chaude de la caisse 7 (abat-jour, câble)
      cy(L, [LAMPE7[0], (LAMPE7[1] + MAG.h) / 2 + 0.15, LAMPE7[2]], [0.03, MAG.h - LAMPE7[1], 0.03], "#2A2A2E", "metal");
      cy(L, [LAMPE7[0], LAMPE7[1] + 0.12, LAMPE7[2]], [0.9, 0.36, 0.9], "#8A2A22", "lisse");
    }
  }
  // le mur de droite près de la caisse 7 : affiches, horloge
  for (const [z, i] of [[-3.2, 0], [-12.5, 1]] as Array<[number, number]>) {
    bx(L, [MAG.x1 - 0.06, 2.4, z], [0.06, 1.5, 1.15], "#F4F2EC", "mat");
    pq(L, [MAG.x1 - 0.1, 2.4, z], [1.0, 1.0 / RATIO_AFFICHE], texAffiche(i + 2), { r: [0, -PI / 2, 0], rug: 0.7 });
  }
  cy(L, [MAG.x1 - 0.08, 4.2, -8.0], [0.9, 0.08, 0.9], "#F4F2EC", "lisse", [0, 0, PI / 2]);
  bx(L, [MAG.x1 - 0.14, 4.32, -8.0], [0.02, 0.3, 0.04], "#1E1E22", "mat");
  bx(L, [MAG.x1 - 0.14, 4.2, -7.9], [0.02, 0.04, 0.22], "#1E1E22", "mat");
  // ---------------------------------------------------------------- le parking : trottoir, bitume, places, bordure
  bx(L, [0, -0.1, TROTTOIR / 2], [100, 0.2, TROTTOIR], TROT, "mat");
  bx(L, [0, 0.06, TROTTOIR], [100, 0.12, 0.25], "#C8C4BC", "mat");
  bx(L, [0, -0.1, (TROTTOIR + COL.z0) / 2], [100, 0.2, COL.z0 - TROTTOIR], BITUME, "mat");
  for (const z0 of [6.6, 24.6]) {
    for (let x = -36; x <= 36; x += 3) bx(L, [x, 0.02, z0 + 2.4], [0.12, 0.04, 4.8], BLANC, "mat");
    bx(L, [0, 0.02, z0 + 4.8], [72, 0.04, 0.12], BLANC, "mat");
  }
  // passage piéton devant l'entrée
  for (let i = 0; i < 6; i++) bx(L, [PORTES.x, 0.02, 3.9 + i * 0.8], [3.6, 0.04, 0.4], BLANC, "mat");
  for (const v of VOITURES) voiture(L, v.p, v.ry, v.c);
  abri(L, ABRI);
  abri(L, ABRI2);
  for (const p of LAMPADAIRES) lampadaire(L, p);
  for (const [x, z, s] of [[-40, 6, 1.1], [40, 8, 1.2], [-42, 30, 1.0], [42, 34, 1.15], [-34, 44, 1.0], [34, 45, 1.1], [24, 4.5, 0.8], [-27, 4.5, 0.8]] as Array<[number, number, number]>) arbre(L, [x, 0, z], s, Math.round(x + z));
  // panneau de la règle (près de l'entrée, tourné vers le parking)
  {
    const M = tr(null, REGLE, [0, 0.12, 0]);
    for (const x of [-1.3, 1.3]) bx(L, [x, 1.2, -0.12], [0.12, 2.4, 0.12], "#3A3E44", "metal", undefined, M);
    bx(L, [0, 1.85, -0.1], [3.1, 1.5, 0.1], "#2A2A2E", "lisse", undefined, M);
    pq(L, [0, 1.85, -0.03], [3.0, 3.0 / RATIO_REGLE], texRegle(), { M, rug: 0.6 });
  }
  // un enclos à caddies devant l'entrée (à gauche des portes), caddies neufs emboîtés
  for (let i = 0; i < 5; i++) caddie(L, { id: `e${i}`, p: [-19.6 + i * 0.36, 0, 1.9], ry: PI / 2, roue: 0, vire: 0, poignee: i % 2 ? "#2A6ACB" : "#D8402A" });
  bx(L, [-18.6, 0.5, 1.35], [3.2, 0.06, 0.06], "#9AA0A6", "metal");
  bx(L, [-18.6, 0.5, 2.45], [3.2, 0.06, 0.06], "#9AA0A6", "metal");
  // ---------------------------------------------------------------- herbe autour du parking, la colline et sa route, le plateau
  bx(L, [-72, -0.1, 24], [44, 0.2, 60], HERBE, "mat");
  bx(L, [72, -0.1, 24], [44, 0.2, 60], HERBE, "mat");
  bx(L, [0, -0.22, -60], [240, 0.2, 40], HERBE, "mat");
  {
    const lz = Math.hypot(COL.z1 - COL.z0, COL.h);
    const zc = (COL.z0 + COL.z1) / 2;
    const ep = 2;
    const cP = Math.cos(PENTE);
    const sP = Math.sin(PENTE);
    // centre de la dalle : la face supérieure passe par la pente
    const yTop = (zc - COL.z0) * Math.tan(PENTE);
    const yc = yTop - (ep / 2) * cP;
    const zcc = zc + (ep / 2) * sP;
    bx(L, [0, yc, zcc], [200, ep, lz], "#6E8C4A", "mat", [-PENTE, 0, 0]);
    // la route sur la pente (0,05 au-dessus)
    bx(L, [COL.xRoute, yTop, zc], [4.6, 0.1, lz + 0.4], "#5A5C60", "mat", [-PENTE, 0, 0]);
    bx(L, [COL.xRoute, yTop + 0.04, zc], [0.18, 0.1, lz], "#E8E4D0", "mat", [-PENTE, 0, 0]);
    // le plateau
    bx(L, [0, COL.h - 1, COL.z1 + 30], [200, 2, 60], "#6A8A48", "mat");
    bx(L, [COL.xRoute, COL.h + 0.05, COL.z1 + 10], [4.6, 0.1, 20], "#5A5C60", "mat");
    // glissières, arbres et maisons sur la colline
    for (let z = COL.z0 + 2; z < COL.z1; z += 3) for (const s of [-1, 1]) bx(L, [COL.xRoute + s * 2.6, ((z - COL.z0) / (COL.z1 - COL.z0)) * COL.h + 0.4, z], [0.1, 0.8, 0.1], "#B8BCC0", "metal");
    for (let i = 0; i < 26; i++) {
      const x = -90 + alea(i * 3 + 7) * 180;
      if (Math.abs(x - COL.xRoute) < 6) continue;
      const z = COL.z0 + 6 + alea(i * 5 + 1) * 80;
      const y = z < COL.z1 ? ((z - COL.z0) / (COL.z1 - COL.z0)) * COL.h : COL.h;
      arbre(L, [x, y - 0.2, z], 1.0 + 0.4 * alea(i), i);
    }
    for (let i = 0; i < 9; i++) {
      const x = -70 + i * 17 + alea(i) * 5;
      const z = COL.z1 + 10 + alea(i * 3) * 18;
      bx(L, [x, COL.h + 2.4, z], [7, 4.8, 6], ["#E0D4BC", "#D8C8A8", "#C8B89A"][i % 3], "mat");
      bx(L, [x, COL.h + 5.4, z], [5.2, 5.2, 6.4], "#8A4A3A", "mat", [0, 0, PI / 4]);
    }
  }
  // collines au loin (bleutées), dans toutes les directions
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * PI * 2;
    const r = 300 + alea(i * 5) * 80;
    const w = 150 + alea(i) * 90;
    cy(L, [Math.cos(a) * r, -20, Math.sin(a) * r], [w, 60 + alea(i * 3) * 30, w * 0.7], i % 2 ? "#6A7E8A" : "#748896", "mat");
  }
  // ---------------------------------------------------------------- la rue du voisin
  {
    const x0 = RUE.x - 30;
    const x1 = RUE.x + 30;
    bx(L, [RUE.x, -0.1, 0], [x1 - x0, 0.2, 7.6], "#3E4044", "mat");
    bx(L, [RUE.x, -0.4, 0], [260, 0.2, 260], "#34363A", "mat");
    for (const s of [-1, 1]) {
      bx(L, [RUE.x, -0.1, s * 5.3], [x1 - x0, 0.2, 3.0], "#9A968E", "mat");
      bx(L, [RUE.x, 0.05, s * 3.95], [x1 - x0, 0.14, 0.25], "#B8B4AC", "mat");
    }
    for (let x = x0 + 2; x < x1; x += 4) bx(L, [x, 0.02, 0], [2.0, 0.04, 0.14], BLANC, "mat");
    for (let i = 0; i < 9; i++) {
      const x = RUE.x + (i - 4) * 7.4;
      maison(L, x, RUE.zMaisonsN, false, i, i === 4);
      maison(L, x + 3.2, RUE.zMaisonsS, true, i + 3);
    }
    // bouts de la rue : immeubles qui ferment la perspective
    for (const s of [-1, 1]) bx(L, [RUE.x + s * 36, 6, 0], [6, 12, 30], "#5A5450", "mat");
    // la maison du voisin : porte d'entrée en retrait, marche, boîte aux lettres
    bx(L, [PORTE_V[0], 0.08, PORTE_V[2] + 0.5], [1.8, 0.16, 1.0], "#9A948A", "mat");
    bx(L, [PORTE_V[0] + 1.3, 1.1, RUE.zMaisonsN + 0.12], [0.36, 0.26, 0.2], "#3A5A8A", "lisse");
    for (let i = 0; i < 5; i++) {
      const x = x0 + 6 + i * 12;
      cy(L, [x, 2.6, 4.4], [0.14, 5.2, 0.14], "#2A2E34", "metal");
      bx(L, [x, 5.2, 4.0], [0.4, 0.3, 0.7], "#2A2E34", "metal");
    }
    for (let i = 0; i < 7; i++) bx(L, [RUE.x - 54 + i * 18, -1, -24 - alea(i) * 10], [14, 12 + alea(i * 3) * 14, 10], "#3A3E4A", "mat");
  }
  MEMO = L;
  return L;
}

// ================================================================== Le décor vivant
/** Plaque tournée vers la caméra (halo). */
function face(L: Liste, p: V3, s: number, cam: V3, tex: THREE.Texture, brut: number): void {
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  const b = Math.round(brut * 10) / 10;
  if (b <= 0) return;
  L.p.push({ m: tr(null, p, [rx, ry, 0], [s, s, 1], "YXZ"), tex, brut: b, additif: true });
}
/** Niveau des néons par lieu : 1 = tous allumés ; « soir » : une rangée sur deux. */
function neons(l: Lieu): { on: number; soir: boolean } {
  if (l === "magSoir") return { on: 1, soir: true };
  return { on: 1, soir: false };
}
export function decorVivant(d: DonneesS, T: number, cam: V3): Liste {
  const L = liste();
  const l = lieu(d, T);
  const ded = dedans(l);
  const nuit = l === "rueNuit";
  // ---------------------------------------------------------------- portes automatiques (deux vantaux vitrés qui coulissent)
  {
    const k = portesAuto(d, T);
    const verre = texVerre();
    for (const s of [-1, 1]) {
      const x = PORTES.x + s * (PORTES.l / 4 + k * (PORTES.l / 2 - 0.1));
      const M = tr(null, [x, 0, 0.12]);
      bx(L, [0, PORTES.h / 2, 0], [PORTES.l / 2, 0.08, 0.06], "#5A6068", "metal", undefined, M);
      bx(L, [0, PORTES.h - 0.04, 0], [PORTES.l / 2, 0.08, 0.06], "#5A6068", "metal", undefined, M);
      bx(L, [s * (PORTES.l / 4 - 0.04), PORTES.h / 2, 0], [0.08, PORTES.h, 0.06], "#5A6068", "metal", undefined, M);
      bx(L, [-s * (PORTES.l / 4 - 0.04), PORTES.h / 2, 0], [0.08, PORTES.h, 0.06], "#5A6068", "metal", undefined, M);
      pq(L, [0, PORTES.h / 2, 0.035], [PORTES.l / 2 - 0.1, PORTES.h - 0.12], verre, { M, opac: 0.4, rug: 0.1, metal: 0.4 });
      pq(L, [0, PORTES.h / 2, -0.035], [PORTES.l / 2 - 0.1, PORTES.h - 0.12], verre, { M, opac: 0.3, rug: 0.1, metal: 0.4, r: [0, PI, 0] });
    }
    // voyant du détecteur
    bx(L, [PORTES.x, PORTES.h + 0.2, 0.32], [0.3, 0.1, 0.04], k > 0.05 ? "#5AF07A" : "#2A5A3A", k > 0.05 ? "lum" : "lisse", undefined, null, 2);
  }
  // ---------------------------------------------------------------- la porte de la chambre froide (coulisse vers +x), givre, lumière bleue
  {
    const k = porteFroide(d, T);
    const x = FROIDE.x + k * 2.3;
    const M = tr(null, [x, 0, MAG.z0 + 0.22]);
    bx(L, [0, FROIDE.h / 2, 0], [FROIDE.l, FROIDE.h, 0.12], "#A8B4C0", "metal", undefined, M);
    bx(L, [-FROIDE.l / 2 + 0.25, 1.2, 0.1], [0.1, 0.6, 0.08], "#4A5058", "metal", undefined, M);
    for (const y of [0.5, 2.1]) bx(L, [0, y, 0.07], [FROIDE.l - 0.2, 0.06, 0.03], "#8A949E", "metal", undefined, M);
    pq(L, [0, 0.9, 0.075], [FROIDE.l - 0.1, 1.7], texGivrePorte(), { M, alpha: true, rug: 0.4 });
    const gv = givre(d, T);
    if (gv > 0.02)
      for (let i = 0; i < 4; i++) face(L, [FROIDE.x + (alea(i) - 0.5) * 2.4, 0.4 + alea(i * 3) * 1.6 + 0.3 * gv, MAG.z0 + 0.9 + alea(i * 5) * 0.8], 1.4 + i * 0.2, cam, texGivre(), 0.22 * gv);
    // lumière bleutée de la chambre froide (plafonnier)
    bx(L, [FROIDE.x, 3.1, (FROIDE.z0 + FROIDE.z1) / 2], [2.4, 0.06, 0.4], "#CFE6FF", "lum", undefined, null, 2.2);
  }
  // ---------------------------------------------------------------- néons du plafond (le soir : une rangée sur deux)
  if (ded || l === "matin" || l === "parking" || l === "flash" || l === "colline") {
    const n = neons(l);
    const rangs = [...ALLEES, -19.8];
    rangs.forEach((x, i) => {
      const on = !n.soir || i % 2 === 0 ? 1 : 0;
      for (let z = MAG.z0 + 3; z < -1; z += 5) {
        bx(L, [x, 6.25, z], [0.5, 0.1, 3.6], "#B8BCC0", "lisse");
        bx(L, [x, 6.18, z], [0.32, 0.05, 3.4], on ? "#F4F8FF" : "#8A8E94", on ? "lum" : "lisse", undefined, null, on ? (n.soir ? 1.7 : 2.0) : undefined);
      }
    });
  }
  // ---------------------------------------------------------------- numéros des caisses (le soir : seule la 7 est allumée)
  for (const k of CAISSES) {
    const allume = l !== "magSoir" || k.n === 7;
    const tex = texNum(k.n, allume);
    const p: V3 = [k.x + 0.45, 3.65, Z_CAISSE - 1.55];
    pq(L, [p[0], p[1], p[2] + 0.1], [0.8, 0.8 / RATIO_NUM], tex, allume ? { lum: 1.3 } : { rug: 0.6 });
    pq(L, [p[0], p[1], p[2] - 0.1], [0.8, 0.8 / RATIO_NUM], tex, allume ? { lum: 1.3, r: [0, PI, 0] } : { rug: 0.6, r: [0, PI, 0] });
  }
  // ---------------------------------------------------------------- la lampe chaude de la caisse 7 (ampoule, halo le soir)
  {
    const soir = l === "magSoir";
    bx(L, [LAMPE7[0], LAMPE7[1] - 0.08, LAMPE7[2]], [0.4, 0.1, 0.4], "#FFE2B0", "lum", undefined, null, soir ? 3.0 : 1.6);
    if (soir) face(L, [LAMPE7[0], LAMPE7[1] - 0.25, LAMPE7[2]], 1.6, cam, texHalo(), 0.35);
  }
  // ---------------------------------------------------------------- S8 : la caisse 7 au fil des saisons (calendrier, décorations)
  {
    const a = l === "annees" ? annee(d, T) : 2;
    const M = tr(null, [C7.x, 0, Z_CAISSE]);
    // calendrier sur un petit chevalet au bout du tapis (tourné vers l'allée)
    const P = tr(M, [-0.05, 1.18, 1.25], [0, -PI / 2 + 0.35, 0]);
    bx(L, [0, 0, -0.02], [0.4, 0.48, 0.03], "#3A3A40", "lisse", undefined, P);
    pq(L, [0, 0, 0.0], [0.36, 0.36 / RATIO_CAL], texCalendrier(MOIS_ANNEES[a]), { M: P, rug: 0.7 });
    bx(L, [0, -0.24, -0.12], [0.06, 0.06, 0.24], "#3A3A40", "lisse", undefined, P);
    if (l === "annees" && a === 0) {
      // l'hiver : guirlande dorée sur le poteau, petit sapin sur la caisse
      for (let i = 0; i < 14; i++) bx(L, [0.45 + 0.5 * Math.cos(i * 0.9), 3.1 - i * 0.18, -1.55 + 0.5 * Math.sin(i * 0.9)], [0.14, 0.1, 0.14], i % 2 ? "#E8C040" : "#D83A2A", "lum", undefined, M, 1.4);
      cy(L, [0.0, 1.05, 0.4], [0.06, 0.2, 0.06], "#5A3A22", "mat", undefined, M);
      for (let i = 0; i < 3; i++) cy(L, [0.0, 1.2 + i * 0.14, 0.4], [0.36 - i * 0.1, 0.16, 0.36 - i * 0.1], "#2E6A34", "mat", undefined, M);
    } else if (l === "annees" && a === 1) {
      // le printemps : un pot de fleurs
      cy(L, [0.0, 1.0, 0.45], [0.22, 0.22, 0.22], "#B8603A", "mat", undefined, M);
      for (let i = 0; i < 7; i++) bx(L, [-0.1 + (i % 3) * 0.1, 1.2 + (i % 2) * 0.08, 0.4 + Math.floor(i / 3) * 0.06], [0.08, 0.08, 0.08], ["#E84A7A", "#F2D23A", "#FFFFFF"][i % 3], "mat", undefined, M);
    } else {
      // l'automne et aujourd'hui : un vieux mug, une petite plante
      cy(L, [0.05, 0.98, 0.45], [0.12, 0.14, 0.12], "#E8DCC8", "lisse", undefined, M);
      cy(L, [-0.15, 1.0, -0.6], [0.2, 0.18, 0.2], "#6A4A3A", "mat", undefined, M);
      for (let i = 0; i < 5; i++) bx(L, [-0.15 + (i - 2) * 0.05, 1.18, -0.6], [0.06, 0.2, 0.03], "#4A7A3A", "mat", [0, i, (i - 2) * 0.3], M);
      if (l === "annees") for (let i = 0; i < 8; i++) bx(L, [-0.5 + alea(i) * 1.2, 0.02, 1.6 + alea(i * 3) * 1.4], [0.18, 0.03, 0.12], ["#C8642A", "#E09A3A", "#A0442A"][i % 3], "mat", [0, i, 0], M);
    }
  }
  // ---------------------------------------------------------------- caddies rangés dans les abris (neufs, emboîtés)
  for (let i = 0; i < 9; i++) caddie(L, { id: `a${i}`, p: [ABRI[0] - 2.6 + i * 0.36, 0, ABRI[2] + 0.7], ry: PI / 2, roue: 0, vire: 0, poignee: i % 3 ? "#2A6ACB" : "#D8402A" });
  for (let i = 0; i < 6; i++) caddie(L, { id: `b${i}`, p: [ABRI2[0] - 2.0 + i * 0.36, 0, ABRI2[2] - 0.7], ry: PI / 2, roue: 0, vire: 0, poignee: "#2A6ACB" });
  // ---------------------------------------------------------------- la rue du voisin : sa porte, sa fenêtre, les réverbères, quelques fenêtres
  if (l === "rueSoir" || l === "rueNuit") {
    const k = porteVoisin(d, T);
    const M = tr(null, [PORTE_V[0] - 0.65, 0, RUE.zMaisonsN + 0.14], [0, -1.6 * k, 0]);
    bx(L, [0.65, 1.15, 0], [1.3, 2.3, 0.1], "#2E5A8A", "lisse", undefined, M);
    for (const y of [0.6, 1.7]) bx(L, [0.65, y, 0.06], [1.0, 0.7, 0.03], "#25496E", "lisse", undefined, M);
    bx(L, [1.15, 1.1, 0.08], [0.06, 0.06, 0.08], "#C8A040", "metal", undefined, M);
    if (k > 0.05) bx(L, [PORTE_V[0], 1.15, RUE.zMaisonsN + 0.03], [1.3, 2.3, 0.02], "#FFD08A", "lum", undefined, null, Math.round(0.6 * k * 10) / 10);
    const fv = fenetreVoisin(d, T);
    const tf = texFenetre();
    if (fv > 0.05) pq(L, [PORTE_V[0] - 1.6, 3.8, RUE.zMaisonsN + 0.13], [1.1, 1.3], tf, { lum: Math.round(1.6 * fv * 10) / 10 });
    const allum = l === "rueNuit" ? [1, 6, 11, 15] : [0, 2, 3, 5, 7, 10, 12, 14, 16];
    for (const i of allum) {
      const sud = i >= 9;
      const x = sud ? RUE.x + (i - 13) * 7.4 + 1.6 : RUE.x + (i - 4) * 7.4 + 1.6;
      pq(L, [x, 3.8, sud ? RUE.zMaisonsS - 0.13 : RUE.zMaisonsN + 0.13], [1.1, 1.3], tf, { lum: l === "rueNuit" ? 1.4 : 1.1, r: sud ? [0, PI, 0] : undefined });
    }
    for (let i = 0; i < 5; i++) {
      const x = RUE.x - 24 + i * 12;
      bx(L, [x, 5.05, 4.0], [0.3, 0.06, 0.5], "#FFE0A0", "lum", undefined, null, nuit ? 3 : 1.6);
      face(L, [x, 4.9, 4.0], 2.2, cam, texHalo(), nuit ? 0.45 : 0.25);
    }
  }
  // ---------------------------------------------------------------- les lampadaires du parking (allumés le soir), les fenêtres du magasin
  if (l === "flash" || l === "parking" || l === "colline" || l === "matin") {
    for (const p of LAMPADAIRES) bx(L, [p[0], 5.85, p[2] + 1.15], [0.4, 0.05, 0.56], "#DDE4EC", "lisse");
  }
  void mel;
  void TABOURET;
  return L;
}
/** Le bébé, les caddies et les personnages sont dessinés par Decor.tsx. */
export type _M = M4;

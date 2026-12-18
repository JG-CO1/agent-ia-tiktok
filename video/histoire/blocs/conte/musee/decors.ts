/**
 * « Dans ce musée, on expose le battement de cœur de chaque visiteur » (musee) — construction du décor en listes de boîtes, de plaques et de verre.
 * `decorFixe()` (calculé une fois) : le HALL (damier de marbre, colonnes, verrière, mezzanine et ses deux volées d'escalier, tableaux, cordons rouges,
 * banquettes de velours, sculptures, la borne, le panneau de la règle, l'écran d'alerte, l'enseigne) ; la GRANDE SALLE (murs de vitrines sur trois
 * niveaux, balcons, tours de vitrines, la 214 sur son socle, banquettes, la verrière du plafond) ; la GALERIE (tapis rouge, tableaux, fenêtres hautes,
 * porte de service) ; la FAÇADE et le parvis ; le COULOIR D'HÔPITAL (souvenir).
 * `decorVivant()` (chaque image) : les CŒURS qui battent (chacun son rythme, puis tous avec la 214), la lumière qui vole, le cône de la 214,
 * l'alarme (gyrophares, écran), la borne (plaque, ligne de lumière), les torches, les rayons de lune (neige, pluie : les années), la porte de service,
 * la lueur dorée du souvenir, la poitrine qui bat (S9).
 */
import * as THREE from "three";
import { ALERTE, BANCS, BANC_HOP, BORNE, COLONNES_HALL, COUVEUSE, CUBE214, ENTREE, GAL, GYRO214, HALL, HOP, MEZZ, PAS_COL, PORTE_SALLE, PORTE_SERVICE, REGLE, SALLE, SOCLE, THEO_HOP, TOURS, TOUR, V214, VERRIERE_SALLE, BALCONS, PROF_BALCON, COEUR214, type V3 } from "./monde";
import { alarme, annee, balayage, borneOn, cibleS2, arriveeS2, faisceaux, force214, gyro, intensite, lieu, lueurPoitrine, lueurS2, lueurS7, nuit, porteService, poitrine, pouls, pouls214, spot214, souvenir, vitrines, acteur, type DonneesM, type Vitrine } from "./histoire";
import { bx, cy, listeV, pq, vr, type ListeV } from "./objets";
import { PI, alea, mel, tr, type M4 } from "./poses";
import { bebeObjet } from "./persos";
import { RATIO_ALERTE, RATIO_ENSEIGNE, RATIO_ETIQ, RATIO_REGLE, TABLEAUX, texAlerte, texBorne, texCone, texCoeurLueur, texEnseigne, texEtiquette214, texFenetreHop, texHaloBlanc, texHaloCyan, texHaloLune, texHaloOr, texHaloRouge, texMoquette, texRegle, texTableau } from "./toile";

const MARBRE = "#F2EEE6";
const MARBRE_N = "#2C2A30";
const CREME = "#E6D8C2";
const BOIS = "#5A3A2A";
const LAITON = "#C9A24A";
const VELOURS = "#7A1428";
const MUR_SALLE = "#221A20";
const ROUGE_COEUR = "#E8162E";

// ================================================================== Briques
/** Colonne de marbre (base, fût, chapiteau). */
function colonne(L: ListeV, p: V3, h: number, r = 0.45, c = MARBRE): void {
  bx(L, [p[0], p[1] + 0.2, p[2]], [r * 2.7, 0.4, r * 2.7], c, "lisse");
  cy(L, [p[0], p[1] + h / 2, p[2]], [r * 2, h - 0.6, r * 2], c, "lisse");
  bx(L, [p[0], p[1] + h - 0.18, p[2]], [r * 2.7, 0.36, r * 2.7], c, "lisse");
  bx(L, [p[0], p[1] + h - 0.42, p[2]], [r * 2.3, 0.12, r * 2.3], LAITON, "metal");
}
/** Tableau encadré accroché à un mur : centre, lacet (face vers l'avant), largeur. */
function tableau(L: ListeV, p: V3, ry: number, l: number, i: number): void {
  const t = TABLEAUX[i % TABLEAUX.length];
  const ratio = t.portrait ? 0.8 : 1.25;
  const h = l / ratio;
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0, 0.06], [l + 0.26, h + 0.26, 0.12], LAITON, "metal", undefined, M);
  bx(L, [0, 0, 0.1], [l + 0.06, h + 0.06, 0.06], "#3A2A1A", "lisse", undefined, M);
  pq(L, [0, 0, 0.135], [l, h], texTableau(i), { M, rug: 0.75 });
  // lampe de tableau
  bx(L, [0, h / 2 + 0.3, 0.3], [l * 0.5, 0.06, 0.08], LAITON, "metal", undefined, M);
}
/** Cordon rouge entre deux poteaux de laiton (le cordon pend un peu). */
function cordon(L: ListeV, a: V3, b: V3): void {
  for (const p of [a, b]) {
    cy(L, [p[0], 0.5, p[2]], [0.08, 1.0, 0.08], LAITON, "metal");
    cy(L, [p[0], 0.03, p[2]], [0.36, 0.06, 0.36], LAITON, "metal");
    bx(L, [p[0], 1.04, p[2]], [0.14, 0.1, 0.14], LAITON, "metal");
  }
  const n = 6;
  for (let i = 0; i < n; i++) {
    const u0 = i / n;
    const u1 = (i + 1) / n;
    const y = (u: number) => 0.95 - 0.2 * Math.sin(PI * u);
    const x0 = mel(a[0], b[0], u0);
    const z0 = mel(a[2], b[2], u0);
    const x1 = mel(a[0], b[0], u1);
    const z1 = mel(a[2], b[2], u1);
    const l = Math.hypot(x1 - x0, y(u1) - y(u0), z1 - z0);
    const ry = Math.atan2(x1 - x0, z1 - z0);
    const rx = -Math.atan2(y(u1) - y(u0), Math.hypot(x1 - x0, z1 - z0));
    L.b.push({ m: tr(null, [(x0 + x1) / 2, (y(u0) + y(u1)) / 2, (z0 + z1) / 2], [rx, ry, 0], [0.06, 0.06, l + 0.02], "YXZ"), c: "#B0182A", k: "mat" });
  }
}
/** Banquette de velours (assise, pieds de bois). */
function banquette(L: ListeV, p: V3, ry: number, l = 2.4): void {
  const M = tr(null, p, [0, ry, 0]);
  bx(L, [0, 0.42, 0], [l, 0.2, 0.8], VELOURS, "mat", undefined, M);
  bx(L, [0, 0.3, 0], [l - 0.1, 0.06, 0.7], BOIS, "lisse", undefined, M);
  for (const x of [-l / 2 + 0.15, l / 2 - 0.15]) for (const z of [-0.3, 0.3]) bx(L, [x, 0.15, z], [0.1, 0.3, 0.1], BOIS, "lisse", undefined, M);
  for (let i = 0; i < 4; i++) bx(L, [-l / 2 + 0.3 + i * ((l - 0.6) / 3), 0.53, 0], [0.06, 0.02, 0.06], LAITON, "metal", undefined, M);
}
/** Sculpture abstraite (blocs empilés et tournés) sur un socle. */
function sculpture(L: ListeV, p: V3, g: number): void {
  bx(L, [p[0], 0.5, p[2]], [1.0, 1.0, 1.0], MARBRE, "lisse");
  bx(L, [p[0], 1.02, p[2]], [1.1, 0.04, 1.1], LAITON, "metal");
  const cols = ["#B8893A", "#3A3A42", "#C84A3A", "#E8E2D8"];
  let y = 1.04;
  for (let i = 0; i < 4; i++) {
    const h = 0.3 + alea(g * 7 + i) * 0.4;
    const s = 0.7 - i * 0.12;
    bx(L, [p[0] + (alea(g * 3 + i) - 0.5) * 0.2, y + h / 2, p[2]], [s, h, s * 0.8], cols[(g + i) % cols.length], i % 2 ? "metal" : "lisse", [0, alea(g + i) * 1.4, (alea(g * 5 + i) - 0.5) * 0.3]);
    y += h;
  }
  cy(L, [p[0], y + 0.25, p[2]], [0.4, 0.5, 0.4], cols[(g + 1) % cols.length], "metal", [0.4, 0, 0.3]);
}
/** Arbre en blocs (parvis). */
function arbre(L: ListeV, p: V3, s: number, g: number): void {
  cy(L, [p[0], p[1] + 1.4 * s, p[2]], [0.4 * s, 2.8 * s, 0.4 * s], "#5A4430", "mat");
  const cols = ["#3E6A34", "#4A7A3A", "#355E2E", "#5A8A40"];
  for (let i = 0; i < 9; i++) {
    const a = alea(g * 31 + i) * PI * 2;
    const r = (0.3 + alea(g * 17 + i) * 1.0) * s;
    bx(L, [p[0] + Math.cos(a) * r, p[1] + (3.0 + alea(g * 7 + i) * 1.8) * s, p[2] + Math.sin(a) * r], [1.5 * s, 1.2 * s, 1.5 * s], cols[(i + g) % cols.length], "mat", [alea(i) * 0.4, a, 0]);
  }
}
/** Réverbère (parvis). */
function reverbere(L: ListeV, p: V3): void {
  cy(L, [p[0], 2.2, p[2]], [0.16, 4.4, 0.16], "#2A2A30", "metal");
  bx(L, [p[0], 4.6, p[2]], [0.5, 0.5, 0.5], "#2A2A30", "metal");
  bx(L, [p[0], 4.6, p[2]], [0.38, 0.38, 0.38], "#FFE6B0", "lum", undefined, null, 1.2);
}
/** Mur plein (boîte) entre deux coins, épaisseur e, de y0 à y1. */
function mur(L: ListeV, x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, c: string, k: "mat" | "lisse" | "sans" = "mat"): void {
  bx(L, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), y1 - y0, Math.abs(z1 - z0)], c, k);
}

// ================================================================== Le cœur en blocs
/** Cœur de pixels 5 × 5 : 5 boîtes. Repère M (face vers +z), taille s, famille lum (lum = intensité) ou mat (éteint). */
function coeur(L: ListeV, M: M4, s: number, c: string, lum: number | undefined): void {
  const u = s / 5;
  const k = lum === undefined ? "lisse" : "lum";
  const ep = u * 1.4;
  bx(L, [-u, 2 * u, 0], [u, u, ep], c, k, undefined, M, lum);
  bx(L, [u, 2 * u, 0], [u, u, ep], c, k, undefined, M, lum);
  bx(L, [0, 0.5 * u, 0], [5 * u, 2 * u, ep], c, k, undefined, M, lum);
  bx(L, [0, -u, 0], [3 * u, u, ep], c, k, undefined, M, lum);
  bx(L, [0, -2 * u, 0], [u, u, ep], c, k, undefined, M, lum);
}

// ================================================================== Le décor fixe
let MEMO: ListeV | null = null;
export function decorFixe(): ListeV {
  if (MEMO) return MEMO;
  const L = listeV();
  hall(L);
  salle(L);
  galerie(L);
  facade(L);
  hopital(L);
  MEMO = L;
  return L;
}

function hall(L: ListeV): void {
  const H = HALL;
  // ---------------------------------------------------------------- sol : marbre en damier (dalles 2 × 2)
  for (let x = H.x0; x < H.x1 - 0.01; x += 2) for (let z = H.z0; z < H.z1 - 0.01; z += 2) bx(L, [x + 1, -0.05, z + 1], [2, 0.1, 2], ((x - H.x0 + z - H.z0) / 2) % 2 === 0 ? "#EFEAE2" : MARBRE_N, "lisse");
  // ---------------------------------------------------------------- murs (lambris sombre, corniche dorée)
  const e = H.ep;
  for (const s of [-1, 1]) {
    const x = s * (H.x1 + e / 2);
    mur(L, x - e / 2, x + e / 2, H.z0, H.z1, 0, H.h, CREME);
    bx(L, [s * (H.x1 - 0.06), 0.6, (H.z0 + H.z1) / 2], [0.12, 1.2, H.z1 - H.z0], BOIS, "lisse");
    bx(L, [s * (H.x1 - 0.1), H.h - 0.4, (H.z0 + H.z1) / 2], [0.2, 0.3, H.z1 - H.z0], LAITON, "metal");
  }
  // mur du fond (porte de la salle au milieu, sous la mezzanine)
  const zf = H.z0 - e / 2;
  mur(L, H.x0 - e, -PORTE_SALLE.l / 2, zf - e / 2, zf + e / 2, 0, H.h, CREME);
  mur(L, PORTE_SALLE.l / 2, H.x1 + e, zf - e / 2, zf + e / 2, 0, H.h, CREME);
  mur(L, -PORTE_SALLE.l / 2, PORTE_SALLE.l / 2, zf - e / 2, zf + e / 2, PORTE_SALLE.h, H.h, CREME);
  // chambranle de la porte (laiton), arc en blocs
  for (const s of [-1, 1]) bx(L, [s * (PORTE_SALLE.l / 2 + 0.15), PORTE_SALLE.h / 2, H.z0 + 0.05], [0.3, PORTE_SALLE.h, 0.2], LAITON, "metal");
  bx(L, [0, PORTE_SALLE.h + 0.1, H.z0 + 0.05], [PORTE_SALLE.l + 0.6, 0.3, 0.2], LAITON, "metal");
  // passage entre le hall et la salle (murs latéraux et plafond)
  for (const s of [-1, 1]) mur(L, s * PORTE_SALLE.l / 2, s * (PORTE_SALLE.l / 2 + 0.4), SALLE.z1, H.z0 - e, 0, PORTE_SALLE.h, "#3A2A30");
  mur(L, -PORTE_SALLE.l / 2 - 0.4, PORTE_SALLE.l / 2 + 0.4, SALLE.z1, H.z0 - e, PORTE_SALLE.h, PORTE_SALLE.h + 0.4, "#2A1E24");
  // mur de l'entrée (portes au milieu)
  const zs = H.z1 + e / 2;
  mur(L, H.x0 - e, -ENTREE.l / 2, zs - e / 2, zs + e / 2, 0, H.h, CREME);
  mur(L, ENTREE.l / 2, H.x1 + e, zs - e / 2, zs + e / 2, 0, H.h, CREME);
  mur(L, -ENTREE.l / 2, ENTREE.l / 2, zs - e / 2, zs + e / 2, ENTREE.h, H.h, CREME);
  for (const s of [-1, 1]) bx(L, [s * (ENTREE.l / 2 + 0.15), ENTREE.h / 2, H.z1 - 0.06], [0.3, ENTREE.h, 0.16], LAITON, "metal");
  // hautes fenêtres de l'entrée (vitrées)
  for (const x of [-7.5, 7.5]) {
    bx(L, [x, 5.0, H.z1 - 0.08], [3.2, 5.4, 0.12], "#3A3E44", "metal");
    vr(L, [x, 5.0, H.z1 - 0.18], [2.9, 5.1, 0.04], "#DCEFFF");
  }
  // ---------------------------------------------------------------- plafond : bandeaux pleins autour de la verrière, poutres de la verrière
  const vx = 8.6;
  const vz0 = MEZZ.z1 + 0.6;
  const vz1 = H.z1 - 1.6;
  mur(L, H.x0 - e, -vx, H.z0 - e, H.z1 + e, H.h, H.h + 0.4, "#DCD2C2");
  mur(L, vx, H.x1 + e, H.z0 - e, H.z1 + e, H.h, H.h + 0.4, "#DCD2C2");
  mur(L, -vx, vx, H.z0 - e, vz0, H.h, H.h + 0.4, "#DCD2C2");
  mur(L, -vx, vx, vz1, H.z1 + e, H.h, H.h + 0.4, "#DCD2C2");
  for (let x = -vx; x <= vx + 0.01; x += 2.15) bx(L, [x, H.h + 0.2, (vz0 + vz1) / 2], [0.14, 0.3, vz1 - vz0], "#3A3E44", "metal");
  for (let z = vz0; z <= vz1 + 0.01; z += 3.0) bx(L, [0, H.h + 0.2, z], [2 * vx, 0.3, 0.14], "#3A3E44", "metal");
  vr(L, [0, H.h + 0.36, (vz0 + vz1) / 2], [2 * vx, 0.04, vz1 - vz0], "#E8F4FF");
  // toit en bâtière au-dessus de la verrière (arêtes)
  for (const s of [-1, 1]) for (let z = vz0; z <= vz1 + 0.01; z += 3.0) bx(L, [s * vx * 0.5, H.h + 1.3, z], [vx * 1.1, 0.12, 0.12], "#3A3E44", "metal", [0, 0, s * -0.38]);
  bx(L, [0, H.h + 2.3, (vz0 + vz1) / 2], [0.16, 0.16, vz1 - vz0], "#3A3E44", "metal");
  // ---------------------------------------------------------------- colonnes
  for (const p of COLONNES_HALL) colonne(L, p, H.h);
  // ---------------------------------------------------------------- mezzanine et escaliers
  bx(L, [0, MEZZ.y + 0.15, (MEZZ.z0 + MEZZ.z1) / 2], [2 * H.x1, 0.3, MEZZ.z1 - MEZZ.z0], MARBRE, "lisse");
  bx(L, [0, MEZZ.y - 0.05, MEZZ.z1 + 0.02], [2 * H.x1, 0.2, 0.1], LAITON, "metal");
  for (let x = -H.x1 + 0.3; x <= H.x1 - 0.3; x += 0.6) if (Math.abs(x) > -1) cy(L, [x, MEZZ.y + 0.8, MEZZ.z1 - 0.15], [0.1, 1.0, 0.1], MARBRE, "lisse");
  bx(L, [0, MEZZ.y + 1.35, MEZZ.z1 - 0.15], [2 * H.x1, 0.12, 0.22], LAITON, "metal");
  for (const s of [-1, 1]) {
    const x = s * 10.5;
    const n = 14;
    const run = 0.47;
    const rise = MEZZ.y / n;
    for (let i = 0; i < n; i++) {
      const z = 6.0 - i * run - run / 2;
      const h = (i + 1) * rise;
      bx(L, [x, h / 2, z], [2.2, h, run], MARBRE, "lisse");
      bx(L, [x, h + 0.015, z], [1.4, 0.03, run], "#8A1A2A", "mat");
    }
    // rampe (côté intérieur)
    const z0 = 6.0;
    const z1 = 6.0 - n * run;
    const yb = 1.0;
    const yt = MEZZ.y + 1.0;
    const l = Math.hypot(z0 - z1, yt - yb);
    bx(L, [x - s * 1.08, (yb + yt) / 2 + 0.1, (z0 + z1) / 2], [0.1, 0.1, l], LAITON, "metal", [Math.atan2(yt - yb, z0 - z1), 0, 0]);
    for (let i = 0; i < n; i += 2) cy(L, [x - s * 1.08, (i + 1) * rise + 0.5, 6.0 - i * run - run / 2], [0.06, 1.0, 0.06], LAITON, "metal");
  }
  // ---------------------------------------------------------------- l'enseigne du musée (mur du fond, au-dessus de la mezzanine)
  bx(L, [0, 7.65, H.z0 + 0.25], [6.3, 1.2, 0.1], "#1A1418", "lisse");
  pq(L, [0, 7.65, H.z0 + 0.32], [6.1, 6.1 / RATIO_ENSEIGNE], texEnseigne(), { lum: 0.9 });
  // ---------------------------------------------------------------- tableaux, cordons, banquettes, sculptures
  [6.8, 12.5, 17.6].forEach((z, i) => {
    tableau(L, [H.x0 + 0.02, 3.2, z], PI / 2, i === 1 ? 2.6 : 1.9, i);
    tableau(L, [H.x1 - 0.02, 3.2, z], -PI / 2, i === 1 ? 2.6 : 1.9, i + 3);
  });
  for (const s of [-1, 1]) {
    cordon(L, [s * 10.7, 0, 5.4], [s * 10.7, 0, 8.4]);
    cordon(L, [s * 10.7, 0, 10.8], [s * 10.7, 0, 14.2]);
    cordon(L, [s * 10.7, 0, 16.2], [s * 10.7, 0, 19.0]);
    banquette(L, [s * 5.8, 0, 13.2], 0);
    sculpture(L, [s * 5.6, 0, 3.4], s > 0 ? 1 : 2);
    sculpture(L, [s * 5.6, 0, 18.0], s > 0 ? 3 : 4);
  }
  // ---------------------------------------------------------------- la borne (colonne, plaque inclinée : la texture est dans le décor vivant)
  {
    const M = tr(null, BORNE);
    bx(L, [0, 0.03, 0], [0.9, 0.06, 0.9], LAITON, "metal", undefined, M);
    bx(L, [0, 0.5, 0], [0.44, 1.0, 0.36], "#1E2228", "lisse", undefined, M);
    bx(L, [0, 1.02, 0.04], [0.76, 0.08, 0.6], LAITON, "metal", [0.55, 0, 0], M);
    for (const s of [-1, 1]) bx(L, [s * 0.18, 0.5, 0.185], [0.04, 0.9, 0.02], "#5AD8F0", "lum", undefined, M, 1.3);
  }
  // ---------------------------------------------------------------- le panneau de la règle (sur pied)
  {
    const M = tr(null, REGLE, [0, 0.25, 0]);
    for (const s of [-1, 1]) cy(L, [s * 0.62, 1.1, -0.04], [0.08, 2.2, 0.08], LAITON, "metal", undefined, M);
    bx(L, [0, 1.85, -0.04], [1.5, 1.2, 0.06], "#2A2226", "lisse", undefined, M);
    pq(L, [0, 1.85, 0.0], [1.42, 1.42 / RATIO_REGLE], texRegle(), { M, rug: 0.7 });
    cy(L, [0, 0.03, -0.04], [0.9, 0.06, 0.5], LAITON, "metal", undefined, M);
  }
  // ---------------------------------------------------------------- l'écran d'alerte (sur pied, à côté de la borne)
  {
    const M = tr(null, ALERTE_P, [0, -0.25, 0]);
    for (const s of [-1, 1]) cy(L, [s * 0.9, 1.2, -0.06], [0.1, 2.4, 0.1], "#2A2A30", "metal", undefined, M);
    bx(L, [0, 2.75, -0.06], [2.5, 1.12, 0.1], "#141016", "lisse", undefined, M);
  }
  void ALERTE;
}
/** L'écran d'alerte (pieds) : à droite de la borne, tourné vers l'entrée. */
export const ALERTE_P: V3 = [2.9, 0, 7.2];

function salle(L: ListeV): void {
  const S = SALLE;
  // ---------------------------------------------------------------- sol sombre en damier
  for (let x = S.x0; x < S.x1 - 0.01; x += 2) for (let z = S.z0; z < S.z1 - 0.01; z += 2) bx(L, [x + 1, -0.05, z + 1], [2, 0.1, 2], ((x - S.x0 + z - S.z0) / 2) % 2 === 0 ? "#1E1A20" : "#2A2430", "lisse");
  // allée centrale : tapis rouge sombre jusqu'à la 214
  bx(L, [0, 0.02, (S.z1 + V214[2] + 2.4) / 2], [2.2, 0.04, S.z1 - V214[2] - 2.4], "#4A0E18", "mat");
  // ---------------------------------------------------------------- murs, plafond (avec la verrière étroite)
  const e = 0.5;
  mur(L, S.x0 - e, S.x0, S.z0 - e, S.z1 + e, 0, S.h, MUR_SALLE);
  mur(L, S.x1, S.x1 + e, S.z0 - e, S.z1 + e, 0, S.h, MUR_SALLE);
  mur(L, S.x0 - e, S.x1 + e, S.z0 - e, S.z0, 0, S.h, MUR_SALLE);
  mur(L, S.x0 - e, -PORTE_SALLE.l / 2, S.z1, S.z1 + e, 0, S.h, MUR_SALLE);
  mur(L, PORTE_SALLE.l / 2, S.x1 + e, S.z1, S.z1 + e, 0, S.h, MUR_SALLE);
  mur(L, -PORTE_SALLE.l / 2, PORTE_SALLE.l / 2, S.z1, S.z1 + e, PORTE_SALLE.h, S.h, MUR_SALLE);
  const V = VERRIERE_SALLE;
  mur(L, S.x0 - e, V.x0, S.z0 - e, S.z1 + e, S.h, S.h + 0.4, "#141016");
  mur(L, V.x1, S.x1 + e, S.z0 - e, S.z1 + e, S.h, S.h + 0.4, "#141016");
  mur(L, V.x0, V.x1, S.z0 - e, V.z0, S.h, S.h + 0.4, "#141016");
  mur(L, V.x0, V.x1, V.z1, S.z1 + e, S.h, S.h + 0.4, "#141016");
  for (let z = V.z0; z <= V.z1 + 0.01; z += 2.0) bx(L, [0, S.h + 0.2, z], [V.x1 - V.x0, 0.24, 0.12], "#2A2A30", "metal");
  bx(L, [0, S.h + 0.2, (V.z0 + V.z1) / 2], [0.12, 0.24, V.z1 - V.z0], "#2A2A30", "metal");
  vr(L, [0, S.h + 0.34, (V.z0 + V.z1) / 2], [V.x1 - V.x0, 0.04, V.z1 - V.z0], "#BFD6FF");
  // corniche dorée et frises lumineuses très douces (sous chaque balcon)
  for (const s of [-1, 1]) bx(L, [s * (S.x1 - 0.1), S.h - 0.3, (S.z0 + S.z1) / 2], [0.2, 0.3, S.z1 - S.z0], LAITON, "metal");
  // ---------------------------------------------------------------- balcons (deux niveaux, est et ouest), colonnettes, garde-corps
  for (const s of [-1, 1]) {
    const xb = s * (S.x1 - PROF_BALCON / 2);
    const xr = s * (S.x1 - PROF_BALCON + 0.1);
    for (const B of BALCONS) {
      bx(L, [xb, B + 0.15, (S.z0 + S.z1) / 2], [PROF_BALCON, 0.3, S.z1 - S.z0], "#3A2A30", "lisse");
      bx(L, [xr - s * 0.06, B - 0.05, (S.z0 + S.z1) / 2], [0.12, 0.3, S.z1 - S.z0], LAITON, "metal");
      for (let z = S.z0 + 0.8; z < S.z1 - 0.4; z += 1.4) cy(L, [xr, B + 0.85, z], [0.07, 1.1, 0.07], LAITON, "metal");
      bx(L, [xr, B + 1.42, (S.z0 + S.z1) / 2], [0.12, 0.1, S.z1 - S.z0], LAITON, "metal");
    }
    for (let z = S.z0 + 4; z < S.z1 - 1; z += 8) {
      cy(L, [s * (S.x1 - PROF_BALCON - 0.1), BALCONS[0] / 2, z], [0.5, BALCONS[0], 0.5], "#3A3036", "lisse");
      cy(L, [s * (S.x1 - PROF_BALCON - 0.1), (BALCONS[0] + 0.3 + BALCONS[1]) / 2, z], [0.42, BALCONS[1] - BALCONS[0] - 0.3, 0.42], "#3A3036", "lisse");
    }
  }
  // ---------------------------------------------------------------- étagères des murs de vitrines (planches, séparations), verre et étiquettes de chaque vitrine
  const V_ = vitrines();
  const rangsParMur = new Map<string, Set<number>>();
  for (const v of V_) {
    if (v.mur === "t") continue;
    const cle = v.mur;
    if (!rangsParMur.has(cle)) rangsParMur.set(cle, new Set());
    rangsParMur.get(cle)!.add(Math.round(v.p[1] * 100) / 100);
  }
  for (const [m, ys] of rangsParMur) {
    for (const y of ys) {
      if (m === "o" || m === "e") {
        const s = m === "o" ? -1 : 1;
        bx(L, [s * (S.x1 - 0.42), y - 0.43, (S.z0 + S.z1) / 2], [0.84, 0.06, S.z1 - S.z0 - 1.0], "#3A2A22", "lisse");
        bx(L, [s * (S.x1 - 0.85), y - 0.47, (S.z0 + S.z1) / 2], [0.04, 0.04, S.z1 - S.z0 - 1.0], LAITON, "lum", undefined, null, 0.55);
      } else {
        const z = m === "n" ? S.z0 + 0.42 : S.z1 - 0.42;
        const zl = m === "n" ? S.z0 + 0.85 : S.z1 - 0.85;
        if (m === "n") {
          bx(L, [0, y - 0.43, z], [S.x1 - S.x0 - 4.8, 0.06, 0.84], "#3A2A22", "lisse");
          bx(L, [0, y - 0.47, zl], [S.x1 - S.x0 - 4.8, 0.04, 0.04], LAITON, "lum", undefined, null, 0.55);
        } else
          for (const sx of [-1, 1]) {
            const a = 3.6;
            const b = S.x1 - 2.4;
            bx(L, [sx * (a + b) / 2, y - 0.43, z], [b - a, 0.06, 0.84], "#3A2A22", "lisse");
            bx(L, [sx * (a + b) / 2, y - 0.47, zl], [b - a, 0.04, 0.04], LAITON, "lum", undefined, null, 0.55);
          }
      }
    }
  }
  for (const v of V_) {
    const M = tr(null, v.p, [0, v.ry, 0]);
    // la vitrine : un cube de verre, une étiquette, un petit socle
    vr(L, [0, 0, 0.02], [0.9, 0.84, 0.62], "#D8ECF6", undefined, M);
    bx(L, [0, -0.36, 0.0], [0.34, 0.08, 0.3], "#1A1418", "lisse", undefined, M);
    bx(L, [0, -0.38, 0.34], [0.26, 0.07, 0.02], "#C8B48A", "lisse", undefined, M);
    if (v.mur !== "t") bx(L, [0.5, 0, 0], [0.05, 0.86, 0.74], "#2A1E1A", "lisse", undefined, M);
  }
  // ---------------------------------------------------------------- les tours de vitrines
  for (const c of TOURS) {
    bx(L, [c[0], TOUR.h / 2, c[2]], [0.62, TOUR.h, 0.62], "#2A1E22", "lisse");
    for (let k = 0; k <= TOUR.etages; k++) bx(L, [c[0], 0.3 + k * 1.05, c[2]], [TOUR.l + 0.1, 0.06, TOUR.l + 0.1], "#3A2A22", "lisse");
    bx(L, [c[0], 0.15, c[2]], [TOUR.l + 0.2, 0.3, TOUR.l + 0.2], "#1A1418", "lisse");
    bx(L, [c[0], TOUR.h + 0.12, c[2]], [TOUR.l + 0.2, 0.2, TOUR.l + 0.2], LAITON, "metal");
  }
  // ---------------------------------------------------------------- la 214 : socle de marbre, cube de verre, étiquette, cordons, lampe au plafond
  {
    const M = tr(null, V214);
    bx(L, [0, SOCLE.h / 2, 0], [SOCLE.l, SOCLE.h, SOCLE.l], "#CFC6B8", "mat", undefined, M);
    bx(L, [0, 0.06, 0], [SOCLE.l + 0.2, 0.12, SOCLE.l + 0.2], LAITON, "metal", undefined, M);
    bx(L, [0, SOCLE.h - 0.03, 0], [SOCLE.l + 0.1, 0.06, SOCLE.l + 0.1], LAITON, "metal", undefined, M);
    bx(L, [0, CUBE214.y + 0.06, 0], [0.4, 0.12, 0.4], "#1A1418", "lisse", undefined, M);
    vr(L, [0, CUBE214.y + CUBE214.h / 2, 0], [CUBE214.l, CUBE214.h, CUBE214.l], "#E2F2FF", undefined, M);
    for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(L, [(x * CUBE214.l) / 2, CUBE214.y + CUBE214.h / 2, (z * CUBE214.l) / 2], [0.04, CUBE214.h, 0.04], LAITON, "metal", undefined, M);
    bx(L, [0, CUBE214.y + CUBE214.h + 0.02, 0], [CUBE214.l + 0.04, 0.04, CUBE214.l + 0.04], LAITON, "metal", undefined, M);
    // étiquette (face +z) sur un petit pupitre incliné devant le socle
    const P = tr(M, [0, 0.62, SOCLE.l / 2 + 0.06], [-0.25, 0, 0]);
    bx(L, [0, 0, -0.02], [0.98, 0.34, 0.04], "#6A4E1A", "metal", undefined, P);
    pq(L, [0, 0, 0.005], [0.92, 0.92 / RATIO_ETIQ], texEtiquette214(), { M: P, rug: 0.35, metal: 0.4 });
    cordon(L, [V214[0] - 1.5, 0, V214[2] + 0.2], [V214[0] - 1.5, 0, V214[2] - 1.5]);
    cordon(L, [V214[0] - 1.5, 0, V214[2] - 1.5], [V214[0] + 1.5, 0, V214[2] - 1.5]);
    cordon(L, [V214[0] + 1.5, 0, V214[2] - 1.5], [V214[0] + 1.5, 0, V214[2] + 0.2]);
    // lampe suspendue (le cône est dans le décor vivant)
    cy(L, [V214[0], 12.0, V214[2]], [0.04, 7.6, 0.04], "#2A2A30", "metal");
    cy(L, [V214[0], 8.0, V214[2]], [0.7, 0.5, 0.7], "#2A2A30", "metal");
  }
  // gyrophare de la 214 (sur un mât noir)
  cy(L, [GYRO214[0], GYRO214[1] / 2, GYRO214[2]], [0.14, GYRO214[1], 0.14], "#2A2A30", "metal");
  cy(L, [GYRO214[0], 0.04, GYRO214[2]], [0.5, 0.08, 0.5], "#2A2A30", "metal");
  for (const p of BANCS) banquette(L, p, 0, 2.6);
}

function galerie(L: ListeV): void {
  const G_ = GAL;
  // parquet, tapis rouge
  for (let x = G_.x0; x < G_.x1 - 0.01; x += 0.7) bx(L, [x + 0.35, -0.05, (G_.z0 + G_.z1) / 2], [0.68, 0.1, G_.z1 - G_.z0], alea(x * 7) > 0.5 ? "#6A4A32" : "#5E422C", "lisse");
  bx(L, [(G_.x0 + G_.x1) / 2, 0.02, (G_.z0 + G_.z1) / 2], [2.6, 0.04, G_.z1 - G_.z0 - 0.6], "#8A1424", "mat");
  pq(L, [(G_.x0 + G_.x1) / 2, 0.045, (G_.z0 + G_.z1) / 2], [2.4, G_.z1 - G_.z0 - 0.8], texMoquette([2, 26], "#7A1020", "#C9A24A"), { r: [-PI / 2, 0, 0], rug: 0.9 });
  const e = 0.4;
  // mur est (contre la salle), mur ouest avec fenêtres hautes, bout nord, mur sud avec la porte de service
  mur(L, G_.x1, G_.x1 + e, G_.z0, G_.z1, 0, G_.h, "#4A1E26");
  for (let z = G_.z0; z < G_.z1 - 0.01; z += 5.5) {
    mur(L, G_.x0 - e, G_.x0, z, z + 5.5, 0, 3.8, "#4A1E26");
    mur(L, G_.x0 - e, G_.x0, z, z + 5.5, 5.4, G_.h, "#4A1E26");
    mur(L, G_.x0 - e, G_.x0, z, z + 1.2, 3.8, 5.4, "#4A1E26");
    mur(L, G_.x0 - e, G_.x0, z + 4.3, z + 5.5, 3.8, 5.4, "#4A1E26");
    vr(L, [G_.x0 - e / 2, 4.6, z + 2.75], [0.06, 1.6, 3.1], "#BFD6FF");
  }
  mur(L, G_.x0 - e, G_.x1 + e, G_.z0 - e, G_.z0, 0, G_.h, "#4A1E26");
  const xp = PORTE_SERVICE[0];
  mur(L, G_.x0 - e, xp - 0.8, G_.z1, G_.z1 + e, 0, G_.h, "#4A1E26");
  mur(L, xp + 0.8, G_.x1 + e, G_.z1, G_.z1 + e, 0, G_.h, "#4A1E26");
  mur(L, xp - 0.8, xp + 0.8, G_.z1, G_.z1 + e, 2.6, G_.h, "#4A1E26");
  bx(L, [(G_.x0 + G_.x1) / 2, G_.h + 0.2, (G_.z0 + G_.z1) / 2], [G_.x1 - G_.x0 + 2 * e, 0.4, G_.z1 - G_.z0 + 2 * e], "#2A1A1E", "mat");
  // lambris et cimaise dorée
  for (const x of [G_.x0 + 0.06, G_.x1 - 0.06]) {
    bx(L, [x, 0.55, (G_.z0 + G_.z1) / 2], [0.12, 1.1, G_.z1 - G_.z0], BOIS, "lisse");
    bx(L, [x, 3.55, (G_.z0 + G_.z1) / 2], [0.1, 0.08, G_.z1 - G_.z0], LAITON, "metal");
  }
  // tableaux (les deux murs), banquettes, une sculpture
  let i = 0;
  for (let z = G_.z1 - 4; z > G_.z0 + 2; z -= 5.5) {
    tableau(L, [G_.x1 - 0.02, 2.2, z], -PI / 2, (i % 2 ? 1.5 : 1.9), i + 1);
    tableau(L, [G_.x0 + 0.02, 2.0, z - 2.75], PI / 2, (i % 2 ? 1.9 : 1.4), i + 4);
    i++;
  }
  banquette(L, [(G_.x0 + G_.x1) / 2 - 1.9, 0, 0], PI / 2, 2.2);
  sculpture(L, [(G_.x0 + G_.x1) / 2 + 2.0, 0, -12], 5);
  // le dehors, derrière la porte de service : sol, un réverbère
  bx(L, [xp, -0.06, G_.z1 + 6], [12, 0.1, 12], "#3A3A40", "mat");
  reverbere(L, [xp + 3.5, 0, G_.z1 + 4.2]);
}

function facade(L: ListeV): void {
  // parvis (dalles), sol tout autour du musée
  bx(L, [0, -0.08, 40], [90, 0.1, 40], "#BDB4A6", "lisse");
  bx(L, [0, -0.12, -20], [160, 0.1, 120], "#5A5A50", "mat");
  for (let z = 22; z < 60; z += 3) bx(L, [0, -0.02, z], [90, 0.02, 0.06], "#A8A090", "mat");
  // portique : colonnes, entablement, fronton, enseigne
  const zc = HALL.z1 + 1.6;
  bx(L, [0, 0.1, zc], [26, 0.2, 3.4], "#CFC6B8", "lisse");
  for (const x of [-11, -7.4, -3.8, 3.8, 7.4, 11]) colonne(L, [x, 0.2, zc], 8.2, 0.5, "#EAE4D8");
  bx(L, [0, 9.0, zc], [26, 1.4, 3.0], "#E2DACC", "lisse");
  bx(L, [0, 9.75, zc - 0.2], [26.6, 0.2, 3.4], LAITON, "metal");
  for (let k = 0; k < 6; k++) bx(L, [0, 10.1 + k * 0.42, zc - 0.4], [24 - k * 4.0, 0.42, 2.4], "#E2DACC", "lisse");
  bx(L, [0, 9.0, zc + 1.56], [8.6, 1.2, 0.1], "#1A1418", "lisse");
  pq(L, [0, 9.0, zc + 1.62], [8.2, 8.2 / RATIO_ENSEIGNE], texEnseigne(), { lum: 0.8 });
  // arbres, réverbères, bancs du parvis
  for (const [x, z, s, g] of [[-17, 30, 1.0, 1], [17, 31, 1.1, 2], [-24, 40, 1.2, 3], [24, 42, 1.0, 4], [-14, 48, 0.9, 5], [15, 50, 1.1, 6]] as Array<[number, number, number, number]>) arbre(L, [x, 0, z], s, g);
  for (const x of [-10, 10]) reverbere(L, [x, 0, 33]);
  banquette(L, [-12, 0, 34], 0, 2.6);
  banquette(L, [12, 0, 34], 0, 2.6);
  // immeubles de l'autre côté de la place
  for (let k = 0; k < 7; k++) bx(L, [-36 + k * 12, 6 + alea(k) * 3, 64], [11, 12 + alea(k) * 6, 6], ["#D8C8A8", "#C8A88A", "#E0D4BC", "#B8A08A"][k % 4], "mat");
}

function hopital(L: ListeV): void {
  const H = HOP;
  // sol clair, murs, plinthe et bande vert pâle, main courante, plafond et luminaires
  bx(L, [(H.x0 + H.x1) / 2, -0.05, 0], [H.x1 - H.x0, 0.1, H.z1 - H.z0], "#E8E4DA", "lisse");
  for (const s of [-1, 1]) {
    const z = s * (H.z1 + 0.2);
    mur(L, H.x0, H.x1, z - 0.2, z + 0.2, 0, H.h, "#F2EEE6");
    bx(L, [(H.x0 + H.x1) / 2, 1.0, s * (H.z1 - 0.04)], [H.x1 - H.x0, 0.9, 0.08], "#BFD8C8", "mat");
    bx(L, [(H.x0 + H.x1) / 2, 0.95, s * (H.z1 - 0.14)], [H.x1 - H.x0, 0.08, 0.08], "#B8946A", "lisse");
  }
  mur(L, H.x0 - 0.4, H.x0, H.z0 - 0.4, H.z1 + 0.4, 0, H.h, "#F2EEE6");
  mur(L, H.x1, H.x1 + 0.4, H.z0 - 0.4, H.z1 + 0.4, 0, H.h, "#F2EEE6");
  bx(L, [(H.x0 + H.x1) / 2, H.h + 0.2, 0], [H.x1 - H.x0 + 0.8, 0.4, H.z1 - H.z0 + 0.8], "#E8E4DC", "mat");
  for (let x = H.x0 + 3; x < H.x1 - 1; x += 5) bx(L, [x, H.h - 0.03, 0], [1.4, 0.04, 0.8], "#FFF6E4", "lum", undefined, null, 1.5);
  // fenêtres côté sud (lumière douce), une au bout ouest derrière Théo
  for (let x = H.x0 + 4.5; x < 211; x += 6) pq(L, [x, 2.1, H.z1 - 0.02], [1.6, 2.0], texFenetreHop(), { lum: 0.9, r: [0, PI, 0] });
  pq(L, [H.x0 + 0.02, 2.0, 0], [1.6, 2.2], texFenetreHop(), { lum: 0.7, r: [0, PI / 2, 0] });
  // le banc (contre le mur nord)
  {
    const M = tr(null, BANC_HOP);
    bx(L, [0, 0.44, 0], [2.4, 0.08, 0.6], "#8AA8B8", "lisse", undefined, M);
    bx(L, [0, 0.8, -0.27], [2.4, 0.6, 0.06], "#8AA8B8", "lisse", undefined, M);
    for (const x of [-1.05, 1.05]) bx(L, [x, 0.22, 0], [0.06, 0.44, 0.5], "#9AA0A6", "metal", undefined, M);
  }
  // la chambre vitrée au bout est : cloison vitrée, porte ; la couveuse (chariot, plateau, capot de verre), un moniteur
  const xc = 212;
  bx(L, [xc, 0.45, 0], [0.16, 0.9, H.z1 - H.z0], "#E8E4DC", "lisse");
  for (const z of [-2.2, 0, 2.2]) bx(L, [xc, 2.3, z], [0.12, 2.8, 0.1], "#C8CCD2", "metal");
  vr(L, [xc, 2.3, 0], [0.04, 2.8, H.z1 - H.z0 - 0.2], "#E8F6FF");
  bx(L, [xc, 3.75, 0], [0.16, 0.9, H.z1 - H.z0], "#E8E4DC", "lisse");
  {
    const M = tr(null, COUVEUSE);
    for (const [x, z] of [[-0.5, -0.3], [0.5, -0.3], [-0.5, 0.3], [0.5, 0.3]]) cy(L, [x, 0.35, z], [0.06, 0.7, 0.06], "#C8CCD2", "metal", undefined, M);
    bx(L, [0, 0.75, 0], [1.3, 0.12, 0.8], "#F2F2EE", "lisse", undefined, M);
    bx(L, [0, 0.85, 0], [1.1, 0.06, 0.66], "#DDEAF2", "mat", undefined, M);
    for (const [x, z] of [[-0.56, -0.34], [0.56, -0.34], [-0.56, 0.34], [0.56, 0.34]]) bx(L, [x, 1.12, z], [0.03, 0.5, 0.03], "#C8CCD2", "metal", undefined, M);
    for (const z of [-0.34, 0.34]) bx(L, [0, 1.37, z], [1.15, 0.03, 0.03], "#C8CCD2", "metal", undefined, M);
    for (const x of [-0.56, 0.56]) bx(L, [x, 1.37, 0], [0.03, 0.03, 0.7], "#C8CCD2", "metal", undefined, M);
    bx(L, [0.75, 1.3, -0.25], [0.08, 1.2, 0.08], "#C8CCD2", "metal", undefined, M);
    bx(L, [0.75, 1.9, -0.25], [0.12, 0.4, 0.5], "#2A2E34", "lisse", undefined, M);
    bx(L, [0.69, 1.9, -0.25], [0.01, 0.3, 0.4], "#7AF0A0", "lum", undefined, M, 1.1);
  }
  void THEO_HOP;
}

// ================================================================== Le décor vivant
/** Plaque tournée vers la caméra (halo additif). */
function face(L: ListeV, p: V3, s: number, cam: V3, tex: THREE.Texture, brut: number): void {
  const b = Math.round(brut * 20) / 20;
  if (b <= 0.02) return;
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  L.p.push({ m: tr(null, p, [rx, ry, 0], [s, s, 1], "YXZ"), tex, brut: b, additif: true });
}
/** Rayon de lumière (plaque additive allongée de `o` le long de `dir`, tournée vers la caméra autour de son axe). */
function rayon(L: ListeV, o: V3, dir: V3, long: number, larg: number, cam: V3, tex: THREE.Texture, brut: number): void {
  const b = Math.round(brut * 20) / 20;
  if (b <= 0.02) return;
  const up = new THREE.Vector3(-dir[0], -dir[1], -dir[2]).normalize();
  const mid = new THREE.Vector3(o[0] + (dir[0] * long) / 2, o[1] + (dir[1] * long) / 2, o[2] + (dir[2] * long) / 2);
  const vc = new THREE.Vector3(cam[0], cam[1], cam[2]).sub(mid);
  const n = vc.sub(up.clone().multiplyScalar(vc.dot(up))).normalize();
  if (n.lengthSq() < 1e-6) return;
  const x = new THREE.Vector3().crossVectors(up, n).normalize();
  const m = new THREE.Matrix4().makeBasis(x.multiplyScalar(larg), up.clone().multiplyScalar(long), n).setPosition(mid);
  L.p.push({ m, tex, brut: b, additif: true });
}
const r1 = (x: number) => Math.round(x * 10) / 10;

export function decorVivant(d: DonneesM, T: number, cam: V3): ListeV {
  const L = listeV();
  const l = lieu(d, T);
  const sv = souvenir(l);
  // ---------------------------------------------------------------- LES CŒURS
  if (!sv) {
    const I = intensite(d, T);
    const cible = cibleS2();
    const tArr = arriveeS2(d);
    const nuitS = nuit(l);
    for (const v of vitrines()) {
      const M = tr(null, v.p, [0, v.ry, 0]);
      let b = pouls(d, v, T);
      if (v.i === cible.i && T < tArr && l !== "salleNuit") {
        coeur(L, M, v.s, "#3A1A20", undefined);
        continue;
      }
      if (v.i === cible.i && T >= tArr && T < tArr + 1.2) b = Math.max(b, 1 - (T - tArr) / 1.2);
      const loin = vLoin(v, cam);
      const lum = r1((nuitS ? 1.3 : 1.2) * I * (0.75 + 1.15 * b) * loin);
      coeur(L, tr(M, [0, 0, 0], undefined, 1 + 0.12 * b), v.s, ROUGE_COEUR, lum);
    }
    // la 214
    const b = pouls214(T);
    const k = force214(d, T);
    const M = tr(null, [COEUR214[0], COEUR214[1] - 0.05, COEUR214[2]], [0, 0, 0], 1 + 0.16 * b * Math.min(1.5, k));
    coeur(L, M, 0.5, ROUGE_COEUR, r1((0.7 + 1.1 * b) * k * 1.1));
    if (spot214(d, T) > 0.02) face(L, [COEUR214[0], COEUR214[1], COEUR214[2] + 0.05], 1.0 + 0.5 * b * Math.min(1.6, k), cam, texHaloRouge(), 0.35 * b * Math.min(1.6, k) * spot214(d, T));
    // le cône de lumière (lampe suspendue)
    const sp = spot214(d, T);
    if (sp > 0.02) {
      bx(L, [V214[0], 7.72, V214[2]], [0.5, 0.06, 0.5], "#FFF4E0", "lum", undefined, null, 2.6);
      rayon(L, [V214[0], 7.7, V214[2]], [0, -1, 0], 7.6, 4.2, cam, texCone("blanc"), 0.3 * sp * (nuitS ? 1.15 : 1));
      face(L, [V214[0], 0.06, V214[2] + 0.4], 4.2, [V214[0], 40, V214[2] + 0.4], texHaloBlanc(), 0.1 * sp);
    } else bx(L, [V214[0], 7.72, V214[2]], [0.5, 0.06, 0.5], "#3A3A40", "lisse");
  }
  // ---------------------------------------------------------------- S2 : la lumière qui vole de la borne à la vitrine
  {
    const p = lueurS2(d, T);
    if (p) {
      face(L, p, 0.9, cam, texCoeurLueur(false), 1.0);
      face(L, p, 2.6, cam, texHaloRouge(), 0.55);
      for (let i = 1; i <= 5; i++) {
        const q = lueurS2(d, T - i * 0.05);
        if (q) face(L, q, 0.7 - i * 0.08, cam, texHaloRouge(), 0.4 - i * 0.06);
      }
    }
  }
  // ---------------------------------------------------------------- la borne : plaque (allumée quand une main est posée), ligne qui balaie
  {
    const on = borneOn(d, T);
    const M = tr(null, BORNE);
    const P = tr(M, [0, 1.07, 0.04], [-PI / 2 + 0.55, 0, 0]);
    pq(L, [0, 0, 0.0], [0.62, 0.62 / 0.8], texBorne(on > 0.5), { M: P, lum: on > 0.5 ? 1.3 : 0.8 });
    const u = balayage(d, T);
    if (u >= 0) {
      bx(L, [0, mel(0.36, -0.36, u), 0.012], [0.6, 0.025, 0.01], "#BFFAFF", "lum", undefined, P, 3);
      face(L, [BORNE[0], 1.2, BORNE[2] + 0.1], 1.4, cam, texHaloCyan(), 0.3);
    }
  }
  // ---------------------------------------------------------------- l'alarme : écran, gyrophares (hall et salle)
  {
    const a = alarme(d, T);
    const g = gyro(T);
    const M = tr(null, ALERTE_P, [0, -0.25, 0]);
    if (a > 0.5) pq(L, [0, 2.75, 0.0], [2.36, 2.36 / RATIO_ALERTE], texAlerte(true), { M, lum: r1(1.1 + 0.6 * g) });
    const gyros: V3[] = [...COLONNES_HALL.map((p) => [p[0] + (p[0] > 0 ? -0.62 : 0.62), 6.4, p[2]] as V3), [-15.7, 4.9, -12], [15.7, 4.9, -12], [-15.7, 4.9, -28], [15.7, 4.9, -28], [-15.7, 4.9, -48], [15.7, 4.9, -48], [0, 6.0, -6.4]];
    for (const p of gyros) {
      const on = a > 0.05;
      bx(L, p, [0.34, 0.34, 0.34], on ? "#FF2A20" : "#4A2A2A", on ? "lum" : "lisse", undefined, null, on ? r1(1.0 + 2.6 * g) : undefined);
      if (on) face(L, p, 2.8, cam, texHaloRouge(), 0.5 * g * a);
    }
    // le gyrophare de la 214 : éteint (sauf pendant l'alarme)
    const p214: V3 = [GYRO214[0], GYRO214[1] + 0.2, GYRO214[2]];
    const on = a > 0.05;
    bx(L, p214, [0.4, 0.4, 0.4], on ? "#FF2A20" : "#5A3434", on ? "lum" : "lisse", undefined, null, on ? r1(1.0 + 2.6 * g) : undefined);
    bx(L, [p214[0], p214[1] - 0.26, p214[2]], [0.5, 0.12, 0.5], "#2A2A30", "metal");
    if (on) face(L, p214, 3.2, cam, texHaloRouge(), 0.5 * g);
  }
  // ---------------------------------------------------------------- les torches (faisceau, tache au sol)
  for (const f of faisceaux(d, T)) {
    const vc: V3 = [cam[0] - f.o[0], cam[1] - f.o[1], cam[2] - f.o[2]];
    const dc = Math.hypot(...vc) || 1;
    const vers = (vc[0] * f.dir[0] + vc[1] * f.dir[1] + vc[2] * f.dir[2]) / dc;
    // vu de face (la torche pointe vers la caméra) ou de trop près : on ne dessine que la tache au sol
    if (dc > 2.5 && vers < 0.5) rayon(L, f.o, f.dir, 3.2, 1.2, cam, texCone("blanc"), 0.1);
    if (dc > 2.5) face(L, f.o, 0.26, cam, texHaloBlanc(), 0.35);
    if (f.dir[1] < -0.05) {
      const k = -f.o[1] / f.dir[1];
      if (k > 0 && k < 14) {
        const p: V3 = [f.o[0] + f.dir[0] * k, 0.07, f.o[2] + f.dir[2] * k];
        L.p.push({ m: tr(null, p, [-PI / 2, 0, 0], [1.6, 1.6, 1]), tex: texHaloBlanc(), brut: 0.12, additif: true });
      }
    }
  }
  // ---------------------------------------------------------------- rayons de lune par la verrière de la salle, la nuit (neige, pluie : les années)
  if (l === "salleNuit" || l === "annees") {
    const an = l === "annees" ? annee(d, T) : 2;
    const dir: V3 = [0.32, -1, -0.12];
    const n = Math.hypot(...dir);
    const dn: V3 = [dir[0] / n, dir[1] / n, dir[2] / n];
    for (const z of [-14, -21, -28, -35, -46]) rayon(L, [-1.2, 16.2, z], dn, 17, 5.5, cam, texCone("lune"), an === 1 ? 0.07 : 0.11);
    if (l === "annees" && an === 0) {
      // neige qui tombe dans les rayons, neige sur la verrière
      for (let i = 0; i < 150; i++) {
        const x0 = (alea(i * 3) - 0.5) * 9;
        const z0 = -46 + alea(i * 7) * 34;
        const v = 0.7 + alea(i * 11) * 0.5;
        const y = 16 - (((T * v + alea(i * 13) * 16) % 16) + 16) % 16;
        bx(L, [x0 + 0.3 * Math.sin(T * 0.8 + i), y, z0], [0.06, 0.06, 0.06], "#EEF4FF", "lum", undefined, null, 1.1);
      }
      for (let z = VERRIERE_SALLE.z0; z < VERRIERE_SALLE.z1; z += 2) bx(L, [0, SALLE.h + 0.42, z + 1], [5.6, 0.1, 1.6], "#E8EEF6", "mat");
    }
    if (l === "annees" && an === 1) {
      // pluie sur la verrière : traits qui tombent
      for (let i = 0; i < 120; i++) {
        const x0 = (alea(i * 5) - 0.5) * 8;
        const z0 = -46 + alea(i * 9) * 34;
        const y = 16 - (((T * 9 + alea(i * 3) * 16) % 16) + 16) % 16;
        bx(L, [x0, y, z0], [0.02, 0.5, 0.02], "#9FB4D8", "lum", undefined, null, 0.9);
      }
    }
  }
  if (l === "galerie") {
    const dir: V3 = [0.7, -0.62, -0.18];
    const n = Math.hypot(...dir);
    for (let z = GAL.z0 + 2.75; z < GAL.z1; z += 5.5) rayon(L, [GAL.x0 - 0.2, 4.6, z], [dir[0] / n, dir[1] / n, dir[2] / n], 6.5, 3.0, cam, texCone("lune"), 0.14);
  }
  // ---------------------------------------------------------------- porte de service (galerie) et portes d'entrée du hall
  {
    const k = porteService(d, T);
    const xp = PORTE_SERVICE[0];
    const M = tr(null, [xp - 0.75, 0, GAL.z1 + 0.2], [0, -1.7 * k, 0]);
    bx(L, [0.75, 1.3, 0], [1.5, 2.6, 0.1], "#3A2A22", "lisse", undefined, M);
    bx(L, [1.3, 1.2, 0.08], [0.08, 0.08, 0.1], LAITON, "metal", undefined, M);
    const ouvert = !nuit(l) && !sv;
    for (const s of [-1, 1]) {
      const N = tr(null, [s * ENTREE.l / 2, 0, HALL.z1 + 0.1], [0, ouvert ? s * 1.35 : 0, 0]);
      bx(L, [-s * ENTREE.l / 4, ENTREE.h / 2, 0], [ENTREE.l / 2, ENTREE.h, 0.12], "#3A2A22", "lisse", undefined, N);
      vr(L, [-s * ENTREE.l / 4, ENTREE.h / 2 + 0.6, 0], [ENTREE.l / 2 - 0.5, ENTREE.h - 2.2, 0.16], "#DCEFFF", undefined, N);
    }
  }
  // ---------------------------------------------------------------- souvenir : la lueur dorée (cœur), Théo doré, le bébé dans la couveuse
  if (l === "hopital") {
    const p = lueurS7(d, T);
    const M = tr(null, COUVEUSE);
    bebeObjet(L, tr(M, [0, 0.88, 0], [0, PI / 2, 0]));
    if (p) {
      face(L, p, 0.8, cam, texCoeurLueur(true), 0.9);
      face(L, p, 2.2, cam, texHaloOr(), 0.35);
      const arrive = T > E_bebe(d) ? Math.min(1, (T - E_bebe(d)) / 0.6) : 0;
      if (arrive > 0) face(L, [COUVEUSE[0], 1.15, COUVEUSE[2]], 2.6 + 0.4 * Math.sin(T * 7.6), cam, texHaloOr(), 0.2 * arrive);
    }
    const th = acteur(d, T, "theoOr");
    if (th) face(L, [THEO_HOP[0], 0.9, THEO_HOP[2]], 2.6, cam, texHaloOr(), 0.22 * (th.or ?? 0));
  }
  // ---------------------------------------------------------------- S9 : la poitrine du narrateur s'allume au rythme de la 214
  {
    const k = lueurPoitrine(d, T);
    const n = k > 0 ? acteur(d, T, "nar") : undefined;
    if (n && k > 0.02) {
      const p = poitrine(n);
      const b = pouls214(T);
      face(L, [p[0], p[1], p[2] + 0.05], (0.9 + 0.5 * b) * k, cam, texHaloRouge(), (0.25 + 0.55 * b) * k);
      face(L, [p[0], p[1], p[2] + 0.08], 0.45 * (1 + 0.15 * b), cam, texCoeurLueur(false), (0.3 + 0.6 * b) * k);
    }
  }
  // ---------------------------------------------------------------- le soir sur le parvis (souvenir) : rien ; le jour, lumière de la lune sur la galerie : rien
  void texHaloLune;
  void PAS_COL;
  void BANCS;
  return L;
}
/** Atténuation des cœurs très lointains (lisibilité : la profondeur reste sombre). */
function vLoin(v: Vitrine, cam: V3): number {
  const dd = Math.hypot(v.p[0] - cam[0], v.p[1] - cam[1], v.p[2] - cam[2]);
  return 1 - 0.35 * Math.min(1, Math.max(0, (dd - 18) / 40));
}
const E_bebe = (d: DonneesM) => d.mw[6]?.[24]?.[0] ?? 0;
void MARBRE_N;

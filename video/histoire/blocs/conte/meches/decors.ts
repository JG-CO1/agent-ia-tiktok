/**
 * « Règle n°15 » (meches) — le décor : une petite ville ORIGINALE au bord d'un lac, en fin d'automne, en listes de boîtes, cylindres, sphères
 * et plaques (cf. objets.tsx). La PLACE pavée et ses maisons à COLOMBAGES (crépis crème, ocre, rose ; poutres brunes ; toits de tuiles rouges
 * ou d'ardoise ; volets de couleur), platanes cuivrés, feuilles mortes, fontaine, panneau « RÈGLE N°15 », abri du bus blanc, affiche
 * « RÈGLE N°16 / DEMAIN » ; l'ÉCOLE en briques, sa cour, l'APPENTIS et le tas de feuilles, le marronnier ; le quai, le PONTON et le LAC
 * gelé (glace bleutée, eau libre au loin), les collines de l'autre rive ; la RUELLE qui monte vers la COLLINE et la MAISON DU CALME ;
 * la maison du narrateur (chambre, salle de bains et miroir) ; la chambre de Sacha (à part).
 * Ce qui s'anime (fonction de l'image) : le bus blanc (portes, départ), le BMX, les feuilles qui volent, les fissures de la glace, le carnet,
 * la porte de la chambre de Sacha, les fenêtres allumées la nuit, les étincelles des mèches.
 */
import * as THREE from "three";
import { ABRI, AFFICHE16, AFF_L, APPENTIS, ARRET, BUREAU, BUS_H, BUS_L, BUS_W, CALME, CALME_H, CALME_P, CALME_W, CARNET, CHAMBRE_N, CLOCHE, COUR, ECOLE, EAU_Y, ETAGE_Y, FEN_CHAMBRE, FEN_SDB, FONTAINE, GLACE_Z1, H_BUREAU, H_PANNEAU, H_REV, LAMPE, MAISONS, MARRONNIER, MIROIR, NARR, NARR_Y, PANNEAU15, PLACE, PLATANES, PONTON, PORTE_S, QUAI, REVERBERES, RUE_L, RY_PANNEAU15, SACHA, SDB, TAS, al, solY, toitAppentis, type Maison, type V3 } from "./monde";
import { E, etatBus, etatCarnet, etatVelo, fissures, periode, porteSacha, scene, surBus, type DonneesM } from "./histoire";
import { bx, cy, face, liste, pq, sp, tube, type ListeO } from "./objets";
import { PI, alea, tr, type M4 } from "./poses";
import { bmx } from "./persos";
import { RATIO_A16, RATIO_ARRET, RATIO_BUS, RATIO_CARNET, RATIO_GIROUETTE, RATIO_P15, RATIO_PAGES, texAffiche16, texArret, texBrique, texBusFlanc, texCarrelage, texCouverture, texCrepi, texFeuillesSol, texFissure, texGirouette, texGlace, texHaloChaud, texPages, texPanneau15, texPapierPeint, texPaves, texTuiles } from "./toile";

const PIERRE = "#A49A8A";
const PIERRE_F = "#7E7468";
const FER = "#26282E";
const BOIS = "#6A4A30";
const BOIS_C = "#9A7250";
const BLANC = "#F4F2EC";
const VERRE = "#3A4A5C";
const CUIVRES = ["#C8561E", "#E07A2A", "#B23E1E", "#E8A23A", "#D86A28", "#A8401C"];

// ================================================================== Maisons à colombages
function toit(L: ListeO, M: M4, w: number, p: number, h: number, couleur: string, pignon: string, tex: boolean, losange = true): void {
  const R = 0.55 * p;
  const th = Math.atan2(R, p / 2);
  const lg = Math.hypot(R, p / 2) + 0.55;
  for (const s of [1, -1]) {
    const zc = s > 0 ? -p / 4 + 0.12 : -0.75 * p - 0.12;
    bx(L, [0, h + R / 2, zc], [w + 0.5, 0.22, lg], couleur, "mat", [s * th, 0, 0], M);
    if (tex && s > 0) {
      const n: V3 = [0, Math.cos(th), Math.sin(th)];
      pq(L, [0, h + R / 2 + n[1] * 0.12, zc + n[2] * 0.12], [w + 0.5, lg], texTuiles(couleur, [Math.max(1, Math.round(w / 2)), Math.max(1, Math.round(lg / 2))]), { M, r: [th - PI / 2, 0, 0], rug: 0.8 });
    }
  }
  if (losange) {
    const Pg = tr(M, [0, h, -p / 2], undefined, [1, (R / (p / 2)) * 0.97, 0.97]);
    bx(L, [0, 0, 0], [w - 0.04, p / Math.SQRT2, p / Math.SQRT2], pignon, "mat", [PI / 4, 0, 0], Pg);
  } else for (let k = 0; k < 5; k++) bx(L, [0, h + (R * (k + 0.5)) / 5, -p / 2], [w - 0.04, R / 5, p * (1 - (k + 0.5) / 5) * 0.97], pignon, "mat", undefined, M);
  bx(L, [0, h + R + 0.1, -p / 2], [w + 0.6, 0.2, 0.4], couleur, "mat", undefined, M);
}
/** Fenêtre à petits bois + volets ouverts (repère de la façade, face +z). */
function fenetre(L: ListeO, M: M4, x: number, y: number, l: number, h: number, volet: string, lum: number | null, chaud = "#FFD08A"): void {
  if (lum !== null) bx(L, [x, y, 0.04], [l, h, 0.06], chaud, "lum", undefined, M, lum);
  else bx(L, [x, y, 0.04], [l, h, 0.06], VERRE, "lisse", undefined, M);
  bx(L, [x, y, 0.1], [0.06, h, 0.04], BLANC, "mat", undefined, M);
  bx(L, [x, y + h * 0.12, 0.1], [l, 0.06, 0.04], BLANC, "mat", undefined, M);
  bx(L, [x, y - h / 2 - 0.05, 0.14], [l + 0.3, 0.1, 0.2], PIERRE, "mat", undefined, M);
  for (const s of [-1, 1]) bx(L, [x + s * (l / 2 + 0.3), y, 0.1], [0.55, h + 0.05, 0.06], volet, "mat", undefined, M);
}
function maison(L: ListeO, m: Maison): void {
  const M = tr(null, [m.cx, m.y0, m.cz], [0, m.ry, 0]);
  const { w, p, h } = m;
  const pied = m.y0 > 0.5 ? 4 : 1;
  bx(L, [0, (h - pied) / 2, -p / 2], [w, h + pied, p], m.crepi, "mat", undefined, M);
  pq(L, [0, h / 2 + 0.25, 0.02], [w, h - 0.5], texCrepi(m.crepi, [Math.max(1, Math.round(w / 3)), Math.max(1, Math.round(h / 3))]), { M, rug: 0.95 });
  // soubassement de pierre
  bx(L, [0, 0.25 - pied / 2, 0.06], [w + 0.06, 0.9 + pied, 0.14], PIERRE, "mat", undefined, M);
  const h1 = 3.3;
  const ep = 0.22;
  const B = (p0: V3, s: V3, r?: V3) => bx(L, p0, s, m.poutre, "mat", r, M);
  // poutres : sablière basse, poutres d'étage, sablière haute, poteaux d'angle
  B([0, 0.75, 0.08], [w, ep, 0.1]);
  for (let y = h1; y < h - 1; y += 3.0) B([0, y, 0.08], [w, ep, 0.1]);
  B([0, h - 0.12, 0.08], [w, ep, 0.1]);
  for (const s of [-1, 1]) B([s * (w / 2 - 0.11), h / 2, 0.08], [ep, h, 0.1]);
  // rez-de-chaussée : porte et fenêtre (ou vitrine)
  const nf = Math.max(1, Math.floor((w - 1.2) / 2.3));
  const pasX = (w - 0.6) / nf;
  const xPorte = -w / 2 + 0.3 + pasX * (nf - 0.5);
  if (m.detail) {
    bx(L, [xPorte, 1.25, 0.05], [1.1, 2.3, 0.08], m.porte, "mat", undefined, M);
    bx(L, [xPorte, 2.48, 0.09], [1.3, 0.16, 0.1], m.poutre, "mat", undefined, M);
    sp(L, [xPorte + 0.35, 1.2, 0.12], [0.08, 0.08, 0.08], "#C8A040", "metal", undefined, M);
    for (let i = 0; i < nf - 1; i++) fenetre(L, M, -w / 2 + 0.3 + pasX * (i + 0.5), 1.8, 1.1, 1.3, m.volet, null);
  }
  // étages : fenêtres entre les poteaux, croix de Saint-André entre elles
  for (let et = 1, y = h1; y < h - 2; et++, y += 3.0) {
    for (let i = 0; i < nf; i++) {
      const x = -w / 2 + 0.3 + pasX * (i + 0.5);
      fenetre(L, M, x, y + 1.45, 1.0, 1.35, m.volet, null);
      if (i < nf) B([x + pasX / 2, y + 1.4, 0.08], [ep * 0.9, 2.8, 0.1]);
      if (m.detail && i < nf - 1) {
        const xm = x + pasX / 2;
        const lg = Math.hypot(pasX * 0.4, 2.6);
        const a = Math.atan2(pasX * 0.4, 2.6);
        B([xm - pasX * 0.2, y + 1.4, 0.09], [0.14, lg * 0.55, 0.08], [0, 0, a]);
        B([xm + pasX * 0.2, y + 1.4, 0.09], [0.14, lg * 0.55, 0.08], [0, 0, -a]);
      }
    }
    void et;
  }
  if (!m.detail) bx(L, [0, 1.5, 0.05], [1.0, 2.1, 0.08], m.porte, "mat", undefined, M);
  toit(L, M, w, p, h, m.toit, m.crepi, m.detail);
  // cheminée
  if (alea(m.id * 4.1) > 0.35) {
    const cx = (alea(m.id) > 0.5 ? 1 : -1) * w * 0.28;
    bx(L, [cx, h + 0.55 * p * 0.85, -p * 0.62], [0.7, 2.0, 0.7], "#8A5A4A", "mat", undefined, M);
    bx(L, [cx, h + 0.55 * p * 0.85 + 1.05, -p * 0.62], [0.84, 0.12, 0.84], "#5A4E4A", "mat", undefined, M);
  }
}

// ================================================================== Arbres d'automne (platanes, marronnier, bosquets de la colline)
function arbre(L: ListeO, p: V3, h: number, g: number, dense = 1): void {
  const tronc = "#6A5A48";
  tube(L, p, [p[0], p[1] + h * 0.55, p[2]], 0.38 * (h / 8), tronc, "mat");
  for (let k = 0; k < 3; k++) {
    const a = g + k * 2.1;
    tube(L, [p[0], p[1] + h * 0.45, p[2]], [p[0] + Math.cos(a) * h * 0.18, p[1] + h * 0.68, p[2] + Math.sin(a) * h * 0.18], 0.16 * (h / 8), tronc, "mat");
  }
  // feuillage : grappes de petites boules et de « feuilles » plates, du cuivre au jaune (une couronne irrégulière, aérée)
  const n = Math.round(26 * dense);
  for (let k = 0; k < n; k++) {
    const a = alea(g * 7 + k) * PI * 2;
    const u = alea(g * 3 + k * 1.7);
    const r = h * (0.06 + 0.26 * Math.sqrt(u));
    const y = p[1] + h * (0.6 + 0.34 * alea(g * 5 + k * 2.3) - 0.12 * u);
    const s = h * (0.07 + 0.06 * alea(g + k * 4.1));
    const c = CUIVRES[(k + Math.round(g * 3)) % CUIVRES.length];
    sp(L, [p[0] + Math.cos(a) * r, y, p[2] + Math.sin(a) * r], [s * 1.3, s * 0.9, s * 1.3], c, "mat", [alea(k) * 0.5, a, 0]);
    if (k % 2 === 0) bx(L, [p[0] + Math.cos(a + 0.4) * r * 1.08, y + s * 0.4, p[2] + Math.sin(a + 0.4) * r * 1.08], [s * 0.9, s * 0.12, s * 0.7], CUIVRES[(k + 2) % CUIVRES.length], "mat", [alea(k * 3) * 1.2, a, alea(k * 5) * 1.2]);
  }
}

// ================================================================== La place
function place(L: ListeO): void {
  // pavés : la place et ses abords
  pq(L, [-9.5, 0.02, 0.5], [53, 29], texPaves([11, 6]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  pq(L, [32.5, 0.02, 13.4], [31, 2.6], texPaves([6, 0.6]), { r: [-PI / 2, 0, 0], rug: 0.9 });
  // le quai : mur de pierre, chaperon, bittes d'amarrage, garde-corps
  bx(L, [0, -0.5, QUAI + 0.4], [140, 1.1, 0.8], PIERRE_F, "mat");
  bx(L, [0, 0.06, QUAI + 0.2], [140, 0.16, 1.0], PIERRE, "mat");
  for (let x = -26; x <= 26; x += 6.5) {
    if (Math.abs(x - PONTON.x) < 2 || Math.abs(x) < 4) continue;
    cy(L, [x, 0.4, QUAI + 0.35], [0.36, 0.7, 0.36], FER, "metal");
  }
  // fontaine (vasque de pierre, colonne, eau)
  const fo = FONTAINE;
  cy(L, [fo[0], 0.4, fo[2]], [3.4, 0.8, 3.4], PIERRE, "mat");
  cy(L, [fo[0], 0.78, fo[2]], [3.0, 0.06, 3.0], "#5A86A8", "lisse");
  cy(L, [fo[0], 1.4, fo[2]], [0.5, 2.0, 0.5], PIERRE, "mat");
  cy(L, [fo[0], 2.45, fo[2]], [1.2, 0.2, 1.2], PIERRE, "mat");
  // panneau « RÈGLE N°15 » sur deux poteaux, plaque émaillée
  {
    const M = tr(null, PANNEAU15, [0, RY_PANNEAU15, 0]);
    const l = 3.2;
    const h = l / RATIO_P15;
    for (const s of [-1, 1]) cy(L, [s * (l / 2 - 0.15), (H_PANNEAU + h) / 2, -0.12], [0.14, H_PANNEAU + h, 0.14], FER, "metal", undefined, M);
    bx(L, [0, H_PANNEAU, -0.06], [l + 0.12, h + 0.12, 0.08], "#3A1A1E", "mat", undefined, M);
    pq(L, [0, H_PANNEAU, 0.0], [l, h], texPanneau15(), { M, rug: 0.4 });
  }
  // abri du bus : toit, montants, banc, plaque « ARRÊT »
  {
    const M = tr(null, ABRI, [0, -PI / 2, 0]);
    bx(L, [0, 2.75, 0], [3.6, 0.12, 1.6], "#E8ECEE", "lisse", undefined, M);
    for (const s of [-1, 1]) cy(L, [s * 1.7, 1.35, -0.6], [0.1, 2.7, 0.1], FER, "metal", undefined, M);
    bx(L, [0, 1.35, -0.72], [3.4, 2.4, 0.05], "#CFE0EA", "pale", undefined, M);
    bx(L, [0, 0.5, -0.45], [2.8, 0.1, 0.45], BOIS_C, "mat", undefined, M);
    cy(L, [-2.1, 1.3, 0.2], [0.1, 2.6, 0.1], FER, "metal", undefined, M);
    pq(L, [-2.1, 2.5, 0.27], [0.9, 0.9 / RATIO_ARRET], texArret(), { M, rug: 0.5 });
  }
  // affiche « RÈGLE N°16 / DEMAIN » sur la façade nord
  {
    const h = AFF_L / RATIO_A16;
    bx(L, [AFFICHE16[0], AFFICHE16[1], AFFICHE16[2] - 0.05], [AFF_L + 0.18, h + 0.18, 0.06], "#5A3A2A", "mat");
    pq(L, AFFICHE16, [AFF_L, h], texAffiche16(), { rug: 0.85 });
  }
  // platanes, bancs, réverbères, tapis de feuilles mortes
  PLATANES.forEach((p, i) => {
    arbre(L, p, 9.5, i * 1.7, 1.2);
    cy(L, [p[0], 0.08, p[2]], [2.2, 0.12, 2.2], PIERRE_F, "mat");
    pq(L, [p[0] + 0.5, 0.06, p[2] + 0.5], [7, 7], texFeuillesSol(), { r: [-PI / 2, 0, i], alpha: true, rug: 0.9 });
  });
  for (const [x, z, r] of [[-14.0, 7.2, PI / 2], [12.5, -3.0, 0.4], [-14.2, -4.5, PI / 2]] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, r, 0]);
    bx(L, [0, 0.5, 0], [2.4, 0.1, 0.6], BOIS_C, "mat", undefined, M);
    bx(L, [0, 0.9, -0.28], [2.4, 0.5, 0.08], BOIS_C, "mat", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 1.0, 0.25, 0], [0.1, 0.5, 0.5], FER, "metal", undefined, M);
  }
  for (const [x, z, s, r] of [[3, 6, 6, 0.3], [-9, -5, 5, 1.2], [9, -3, 5.5, 2], [-2, -9, 4.5, 0.7], [14, 3, 5, 1.6], [-14, 8, 5, 2.4], [4.5, -11.5, 4, 0.2], [21, -9, 5, 0.9], [24.5, 2, 4.5, 2.1]] as Array<[number, number, number, number]>) {
    pq(L, [x, 0.05, z], [s, s], texFeuillesSol(), { r: [-PI / 2, 0, r], alpha: true, rug: 0.9 });
  }
  for (const p of REVERBERES) {
    cy(L, [p[0], p[1] + H_REV / 2, p[2]], [0.16, H_REV, 0.16], FER, "metal");
    bx(L, [p[0], p[1] + H_REV + 0.3, p[2]], [0.42, 0.52, 0.42], "#E8E2D0", "lisse");
    bx(L, [p[0], p[1] + H_REV + 0.62, p[2]], [0.56, 0.12, 0.56], FER, "metal");
  }
  // ruelle qui monte vers la colline (pavés sur la pente, par tronçons de 2 u) ; murets
  for (let z = PLACE.z0 - 2; z > -76; z -= 2) {
    const ya = solY(0, z);
    const yb = solY(0, z - 2);
    const a = Math.atan2(yb - ya, 2);
    pq(L, [0, (ya + yb) / 2 + 0.05, z - 1], [RUE_L * 2, Math.hypot(2, yb - ya) + 0.06], texPaves([1.4, 0.4]), { r: [-PI / 2 + a, 0, 0], rug: 0.9 });
    if (z < -16) for (const s of [-1, 1]) bx(L, [s * (RUE_L + 0.3), (ya + yb) / 2 + 0.35, z - 1], [0.5, 0.8, 2.05], PIERRE, "mat", [a, 0, 0]);
  }
}

// ================================================================== L'école, la cour, l'appentis
function ecole(L: ListeO): void {
  const { x0, x1, z0, z1, h } = ECOLE;
  const cxE = (x0 + x1) / 2;
  const czE = (z0 + z1) / 2;
  const brique = "#B4583A";
  bx(L, [cxE, h / 2, czE], [x1 - x0, h, z1 - z0], brique, "mat");
  // façade ouest (vers la cour) : briques, deux rangées de grandes fenêtres, porte centrale, horloge, toit d'ardoise, clocheton
  const M = tr(null, [x0, 0, czE], [0, -PI / 2, 0]);
  pq(L, [0, h / 2, 0.02], [z1 - z0, h], texBrique(brique, [6, 3]), { M, rug: 0.9 });
  for (let i = 0; i < 6; i++) {
    const x = -(z1 - z0) / 2 + 1.6 + i * 2.95;
    if (i === 2 || i === 3) continue;
    for (const y of [2.0, 5.4]) {
      bx(L, [x, y, 0.05], [1.6, 1.9, 0.06], VERRE, "lisse", undefined, M);
      bx(L, [x, y, 0.1], [0.08, 1.9, 0.04], BLANC, "mat", undefined, M);
      bx(L, [x, y - 1.0, 0.14], [1.8, 0.14, 0.22], "#D8CCB8", "mat", undefined, M);
      bx(L, [x, y + 1.02, 0.1], [1.8, 0.16, 0.12], "#D8CCB8", "mat", undefined, M);
    }
  }
  bx(L, [0, 1.4, 0.06], [2.6, 2.8, 0.08], "#2E4A6A", "mat", undefined, M);
  bx(L, [0, 3.0, 0.1], [3.0, 0.3, 0.14], "#D8CCB8", "mat", undefined, M);
  bx(L, [0, 3.7, 0.1], [4.2, 0.7, 0.1], "#F2EAD6", "mat", undefined, M);
  bx(L, [0, 5.4, 0.06], [1.5, 1.5, 0.06], "#F2F0E8", "lisse", undefined, M);
  bx(L, [0, 5.4, 0.1], [0.08, 0.6, 0.04], FER, "mat", [0, 0, 0.6], M);
  bx(L, [0, 5.4, 0.1], [0.06, 0.45, 0.04], FER, "mat", [0, 0, -1.2], M);
  // toit (deux pans le long de z) et clocheton
  const R = 3.2;
  const th = Math.atan2(R, (x1 - x0) / 2);
  const lg = Math.hypot(R, (x1 - x0) / 2) + 0.6;
  for (const s of [1, -1]) bx(L, [cxE + s * (x1 - x0) * 0.25 + s * 0.1, h + R / 2, czE], [lg, 0.24, z1 - z0 + 0.6], "#4E525C", "mat", [0, 0, -s * th]);
  bx(L, [cxE, h + R / 2 - 0.1, czE], [x1 - x0 - 0.4, R * 0.95, z1 - z0 - 0.2], brique, "mat");
  bx(L, [CLOCHE[0], h + R + 0.9, CLOCHE[2]], [1.6, 1.8, 1.6], "#F2EAD6", "mat");
  bx(L, [CLOCHE[0], h + R + 2.0, CLOCHE[2]], [2.0, 0.25, 2.0], "#4E525C", "mat");
  cy(L, [CLOCHE[0], h + R + 0.75, CLOCHE[2]], [0.7, 0.8, 0.7], "#B8902A", "metal");
  // la cour : sol (asphalte beige), mur bas (avec la grille à l'ouest), marronnier, bancs, marelle
  bx(L, [(COUR.x0 + COUR.x1) / 2, 0.03, (COUR.z0 + COUR.z1) / 2], [COUR.x1 - COUR.x0, 0.06, COUR.z1 - COUR.z0], "#B4A890", "mat");
  for (const [za, zb] of [[COUR.z0, -1.8], [1.8, COUR.z1]] as Array<[number, number]>) {
    bx(L, [COUR.x0, 0.65, (za + zb) / 2], [0.5, 1.3, zb - za], brique, "mat");
    bx(L, [COUR.x0, 1.36, (za + zb) / 2], [0.62, 0.14, zb - za + 0.1], "#D8CCB8", "mat");
  }
  bx(L, [(COUR.x0 + COUR.x1) / 2, 0.65, COUR.z1], [COUR.x1 - COUR.x0, 1.3, 0.5], brique, "mat");
  bx(L, [(COUR.x0 + COUR.x1) / 2, 1.36, COUR.z1], [COUR.x1 - COUR.x0 + 0.1, 0.14, 0.62], "#D8CCB8", "mat");
  bx(L, [(COUR.x0 + COUR.x1) / 2, 0.65, COUR.z0], [COUR.x1 - COUR.x0, 1.3, 0.5], brique, "mat");
  for (const s of [-1, 1]) cy(L, [COUR.x0, 1.1, s * 1.9], [0.5, 2.2, 0.5], brique, "mat");
  for (let k = 0; k < 7; k++) cy(L, [COUR.x0 - 0.05, 0.9, -1.5 + k * 0.5 + (k > 2 ? 0.0 : 0)], [0.06, 1.8, 0.06], FER, "metal");
  arbre(L, MARRONNIER, 11, 3.3, 1.4);
  pq(L, [MARRONNIER[0], 0.08, MARRONNIER[2]], [9, 9], texFeuillesSol(), { r: [-PI / 2, 0, 1], alpha: true, rug: 0.9 });
  for (let i = 0; i < 6; i++) bx(L, [19.0 + (i % 2) * 0.9, 0.07, -7 + Math.floor(i / 2) * 0.9], [0.8, 0.02, 0.8], "#F2F2EE", "mat", undefined, null);
  // l'appentis (le « toit ») : murs de pierre, toit de tuiles en pente vers le sud, gouttière
  {
    const { x0: ax0, x1: ax1, z0: az0, z1: az1, hN, hS } = APPENTIS;
    const cxA = (ax0 + ax1) / 2;
    const czA = (az0 + az1) / 2;
    bx(L, [cxA, (hN + hS) / 4, czA], [ax1 - ax0, (hN + hS) / 2, az1 - az0], "#C8B8A0", "mat");
    pq(L, [cxA, 1.2, az0 - 0.02], [ax1 - ax0, 2.4], texBrique("#C8B8A0", [2, 1]), { r: [0, PI, 0], rug: 0.9 });
    bx(L, [cxA, hN - 0.3, az0 + 0.6], [ax1 - ax0 - 0.02, 0.6, 1.2], "#C8B8A0", "mat");
    bx(L, [cxA + 1.5, 1.1, az0 - 0.04], [1.4, 2.2, 0.08], "#5A4030", "mat");
    const a = Math.atan2(hN - hS, az1 - az0);
    const lg = Math.hypot(hN - hS, az1 - az0) + 0.6;
    bx(L, [cxA, (hN + hS) / 2, czA], [ax1 - ax0 + 0.5, 0.2, lg], "#A83E2A", "mat", [a, 0, 0]);
    pq(L, [cxA, (hN + hS) / 2 + 0.11 * Math.cos(a), czA + 0.11 * Math.sin(a)], [ax1 - ax0 + 0.5, lg], texTuiles("#A83E2A", [3, 2]), { r: [a - PI / 2, 0, 0], rug: 0.8 });
    cy(L, [cxA, hS - 0.1, az1 + 0.35], [0.18, ax1 - ax0 + 0.4, 0.18], "#8A8E96", "metal", [0, 0, PI / 2]);
    // une vieille échelle posée contre le mur nord
    const M = tr(null, [ax0 + 0.9, 0, az0 - 0.55], [-0.22, 0, 0]);
    for (const s of [-1, 1]) bx(L, [s * 0.3, 2.0, 0], [0.08, 4.0, 0.08], BOIS, "mat", undefined, M);
    for (let k = 0; k < 7; k++) bx(L, [0, 0.4 + k * 0.52, 0], [0.62, 0.06, 0.06], BOIS, "mat", undefined, M);
  }
  // le tas de feuilles mortes au pied de l'appentis
  for (let k = 0; k < 40; k++) {
    const a = alea(k * 2.3) * PI * 2;
    const r = 1.5 * Math.sqrt(alea(k * 3.7));
    const y = 0.15 + 0.8 * (1 - r / 1.6) * (0.6 + 0.4 * alea(k));
    sp(L, [TAS[0] + Math.cos(a) * r * 1.2, y, TAS[2] + Math.sin(a) * r * 0.9], [0.9, 0.5, 0.9], CUIVRES[k % CUIVRES.length], "mat", [alea(k) * 0.4, a, 0]);
  }
  pq(L, [TAS[0], 0.08, TAS[2]], [5, 4], texFeuillesSol(), { r: [-PI / 2, 0, 0.5], alpha: true, rug: 0.9 });
}

// ================================================================== Le lac, le ponton, l'autre rive
function lac(L: ListeO): void {
  pq(L, [0, -0.55, (QUAI + 0.8 + GLACE_Z1) / 2], [420, GLACE_Z1 - QUAI - 0.8], texGlace([36, 6]), { r: [-PI / 2, 0, 0], rug: 0.25, metal: 0.05 });
  bx(L, [0, EAU_Y - 0.05, 160], [600, 0.1, 170], "#22405E", "lisse");
  // le ponton : planches, pieux
  const { x, z0, z1, l } = PONTON;
  bx(L, [x, 0.0, (z0 + z1) / 2], [l, 0.16, z1 - z0], BOIS_C, "mat");
  for (let z = z0; z < z1; z += 0.5) bx(L, [x, 0.09, z + 0.25], [l + 0.02, 0.02, 0.04], BOIS, "mat");
  for (let z = z0 + 1; z <= z1; z += 2.6) for (const s of [-1, 1]) cy(L, [x + s * (l / 2), -0.1, z], [0.24, 1.4, 0.24], BOIS, "mat");
  // l'autre rive : collines basses, bosquets cuivrés, quelques maisons
  for (let k = 0; k < 14; k++) {
    const xk = -280 + k * 42 + alea(k) * 18;
    sp(L, [xk, -6, 200 + alea(k * 3) * 30], [90 + 40 * alea(k * 2), 40 + 26 * alea(k * 5), 50], ["#7A7A48", "#8A6A3A", "#6A7048", "#9A7A44"][k % 4], "mat");
  }
  for (let k = 0; k < 10; k++) {
    const xk = -90 + k * 20 + alea(k * 7) * 6;
    bx(L, [xk, 3, 172 + alea(k) * 6], [5, 6, 5], ["#EADBBE", "#E7B8A6", "#DCC9A2"][k % 3], "mat");
    bx(L, [xk, 6.6, 172 + alea(k) * 6], [5.6, 1.4, 5.6], "#A83E2A", "mat", [0, 0, 0]);
  }
  // collines de part et d'autre du lac (ferment l'horizon)
  for (const s of [-1, 1]) for (let k = 0; k < 4; k++) sp(L, [s * (150 + k * 30), -4, 60 + k * 40], [80, 40 + 10 * k, 70], ["#7A6A40", "#8A7448"][k % 2], "mat");
}

// ================================================================== La Maison du Calme (sur la colline)
function maisonCalme(L: ListeO): void {
  const M = tr(null, CALME, [0, 0, 0]);
  const w = CALME_W;
  const p = CALME_P;
  const h = CALME_H;
  const B = "#F6F6F2";
  bx(L, [0, h / 2 - 1, -p / 2], [w, h + 2, p], B, "mat", undefined, M);
  // deux étages de hautes fenêtres à volets blancs, porte centrale, perron, marquise
  for (const y of [2.2, 6.0]) for (let i = 0; i < 6; i++) {
    const x = -w / 2 + 1.6 + i * ((w - 3.2) / 5);
    if (y < 3 && (i === 2 || i === 3)) continue;
    bx(L, [x, y, 0.05], [1.1, 1.9, 0.06], "#7A8494", "lisse", undefined, M);
    for (const s of [-1, 1]) bx(L, [x + s * 0.88, y, 0.1], [0.62, 1.95, 0.08], "#FFFFFF", "mat", undefined, M);
    bx(L, [x, y - 1.05, 0.15], [1.4, 0.12, 0.24], "#E8E8E2", "mat", undefined, M);
  }
  bx(L, [0, 1.5, 0.06], [1.8, 3.0, 0.08], "#E8E8E2", "mat", undefined, M);
  bx(L, [0, 3.3, 0.6], [3.0, 0.15, 1.3], "#DADAD4", "mat", undefined, M);
  for (let k = 0; k < 3; k++) bx(L, [0, 0.12 + k * 0.24 - 0.5, 1.0 + (2 - k) * 0.4], [3.2, 0.24, 0.8], "#E8E8E2", "mat", undefined, M);
  // toit à quatre pans (gris très pâle), lucarnes
  const R = 4.0;
  bx(L, [0, h + R / 2 - 0.2, -p / 2], [w - 1.2, R, p - 2.4], "#C8CCD2", "mat", undefined, M);
  for (const s of [1, -1]) bx(L, [0, h + R / 2, -p / 2 + s * (p / 4)], [w + 0.4, 0.22, Math.hypot(R, p / 2) + 0.4], "#C8CCD2", "mat", [s * Math.atan2(R, p / 2), 0, 0], M);
  for (const s of [1, -1]) bx(L, [s * (w / 2 - 1.2), h + R / 2 - 0.1, -p / 2], [Math.hypot(R, 2.2) + 0.2, 0.22, p - 0.6], "#C8CCD2", "mat", [0, 0, -s * Math.atan2(R, 2.2)], M);
  for (const x of [-4.5, 0, 4.5]) {
    bx(L, [x, h + 1.4, -1.6], [1.4, 1.6, 1.2], B, "mat", undefined, M);
    bx(L, [x, h + 1.4, -1.0], [0.8, 1.0, 0.06], "#7A8494", "lisse", undefined, M);
  }
  for (const s of [-1, 1]) bx(L, [s * (w / 2 - 2), h + R + 0.6, -p / 2], [0.8, 2.0, 0.8], B, "mat", undefined, M);
  // jardin : mur blanc, grille, cyprès sombres, allée
  for (const s of [-1, 1]) bx(L, [s * (w / 2 + 2) / 2 + s * 1.2, 0.7, 6.5], [w / 2 - 0.2, 1.4, 0.4], B, "mat", undefined, M);
  for (const s of [-1, 1]) {
    cy(L, [s * 2.0, 1.2, 6.5], [0.5, 2.4, 0.5], B, "mat", undefined, M);
    for (let k = 0; k < 3; k++) {
      cy(L, [s * (w / 2 + 1.5), 2.5 + k * 2.2, 3.5], [2.0 - k * 0.5, 3.2, 2.0 - k * 0.5], "#2A3A2A", "mat", undefined, M);
    }
  }
  bx(L, [0, 0.04, 3.4], [2.4, 0.08, 6.0], "#E6E2D8", "mat", undefined, M);
}

// ================================================================== La maison du narrateur (chambre et salle de bains à l'étage)
function maisonNarr(L: ListeO): void {
  const { cx, cz, w, p, h1, h2 } = NARR;
  const y0 = NARR_Y;
  const crepi = "#E8CFA8";
  const poutre = "#4A2E1E";
  const zN = cz - p;
  // rez-de-chaussée plein (fondations qui descendent dans la pente)
  bx(L, [cx, y0 + (h1 + 0.4) / 2 - 2, cz - p / 2], [w, h1 + 0.4 + 4, p], crepi, "mat");
  bx(L, [cx, y0 + 1.3, cz + 0.05], [1.1, 2.3, 0.08], "#3A5A84", "mat");
  for (const x of [-3, 3]) fenetre(L, tr(null, [cx, y0, cz], [0, 0, 0]), x, 2.0, 1.1, 1.3, "#3A5A84", null);
  const yE = ETAGE_Y;
  // plancher et plafond de l'étage
  bx(L, [cx, yE - 0.12, cz - p / 2], [w, 0.25, p], "#8A6A4A", "mat");
  bx(L, [cx, yE + h2 + 0.12, cz - p / 2], [w, 0.25, p], "#F2EEE4", "mat");
  const ep = 0.25;
  // murs est et ouest
  for (const s of [-1, 1]) bx(L, [cx + s * (w / 2 - ep / 2), yE + h2 / 2, cz - p / 2], [ep, h2 + 0.3, p], crepi, "mat");
  // mur sud (avec fenêtres extérieures factices côté rue ; dedans : le miroir)
  bx(L, [cx, yE + h2 / 2, cz - ep / 2], [w, h2 + 0.3, ep], crepi, "mat");
  for (const x of [-2.5, 2.5]) fenetre(L, tr(null, [cx, yE, cz], [0, 0, 0]), x, 1.6, 1.0, 1.3, "#3A5A84", null);
  // mur nord percé de deux fenêtres (chambre : grande ; salle de bains : petite)
  const ouvertures: Array<[number, number, number, number]> = [
    [FEN_CHAMBRE[0] - cx, FEN_CHAMBRE[1] - yE, 1.7, 1.5],
    [FEN_SDB[0] - cx, FEN_SDB[1] - yE, 1.2, 1.6],
  ];
  const xs = [-w / 2, ...ouvertures.flatMap(([x, , l]) => [x - l / 2, x + l / 2]), w / 2];
  for (let i = 0; i < xs.length - 1; i += 2) bx(L, [cx + (xs[i] + xs[i + 1]) / 2, yE + h2 / 2, zN + ep / 2], [xs[i + 1] - xs[i], h2 + 0.3, ep], crepi, "mat");
  for (const [x, y, l, h] of ouvertures) {
    bx(L, [cx + x, yE + (y - h / 2) / 2, zN + ep / 2], [l, y - h / 2, ep], crepi, "mat");
    bx(L, [cx + x, yE + (y + h / 2 + h2) / 2, zN + ep / 2], [l, h2 - y - h / 2, ep], crepi, "mat");
    // encadrement de bois (dedans et dehors)
    for (const dz of [-0.02, ep + 0.02]) {
      bx(L, [cx + x, yE + y - h / 2 - 0.05, zN + dz], [l + 0.2, 0.1, 0.06], "#F2EEE4", "mat");
      bx(L, [cx + x, yE + y + h / 2 + 0.05, zN + dz], [l + 0.2, 0.1, 0.06], "#F2EEE4", "mat");
      for (const s of [-1, 1]) bx(L, [cx + x + s * (l / 2 + 0.05), yE + y, zN + dz], [0.1, h + 0.2, 0.06], "#F2EEE4", "mat");
    }
    bx(L, [cx + x, yE + y - h / 2 - 0.02, zN + ep + 0.15], [l + 0.1, 0.06, 0.32], "#F2EEE4", "mat");
  }
  // cloison entre la chambre et la salle de bains (avec une porte)
  bx(L, [cx, yE + h2 / 2, cz - p / 2 - 1.3], [0.16, h2, p - 2.6 - ep], "#EDE6D6", "mat");
  bx(L, [cx, yE + h2 / 2, cz - 0.65], [0.16, h2, 1.3 - ep], "#EDE6D6", "mat");
  bx(L, [cx, yE + h2 - 0.4, cz - 1.95], [0.16, 0.8, 1.3], "#EDE6D6", "mat");
  // poutres extérieures (colombages) et toit
  const M = tr(null, [cx, y0, cz], [0, 0, 0]);
  for (const s of [-1, 1]) bx(L, [s * (w / 2 - 0.11), (h1 + h2 + 0.6) / 2, 0.08], [0.22, h1 + h2 + 0.6, 0.1], poutre, "mat", undefined, M);
  bx(L, [0, h1 + 0.5, 0.08], [w, 0.22, 0.1], poutre, "mat", undefined, M);
  bx(L, [0, h1 + h2 + 0.55, 0.08], [w, 0.22, 0.1], poutre, "mat", undefined, M);
  const Mt = tr(null, [cx, yE - 0.15 - h1 * 0 + h2 - 0.0, cz], [0, 0, 0]);
  toit(L, Mt, w, p, 0.45, "#A83E2A", crepi, true, false);
  // intérieur de la CHAMBRE : papier peint chaud, lit, bureau, affiches (formes colorées), tapis
  {
    const c = CHAMBRE_N;
    pq(L, [c[0], yE + h2 / 2, cz - ep - 0.01], [w / 2 - 0.3, h2], texPapierPeint([2, 1]), { r: [0, PI, 0], rug: 0.9 });
    bx(L, [c[0] - 1.4, yE + 0.35, cz - 1.4], [1.6, 0.6, 2.4], "#C8342C", "mat");
    bx(L, [c[0] - 1.4, yE + 0.7, cz - 0.6], [1.5, 0.2, 0.6], "#F2EEE4", "mat");
    bx(L, [c[0] + 1.6, yE + 0.75, cz - 1.0], [1.2, 0.08, 0.7], BOIS_C, "mat");
    for (const [x, y, col] of [[c[0] - 1.8, 2.0, "#3AB04A"], [c[0] + 1.8, 2.1, "#E8A23A"]] as Array<[number, number, string]>) bx(L, [x, yE + y, zN + ep + 0.02], [0.7, 0.9, 0.03], col, "mat");
    bx(L, [c[0], yE + 0.03, c[2] + 0.4], [2.2, 0.03, 1.6], "#3A5A84", "mat");
  }
  // la SALLE DE BAINS : carrelage, lavabo, MIROIR (cadre blanc), serviette, étagère
  {
    const s = SDB;
    pq(L, [s[0], yE + 1.6, cz - ep - 0.01], [w / 2 - 0.3, 3.2], texCarrelage([3, 3]), { r: [0, PI, 0], rug: 0.4 });
    pq(L, [s[0] - 0.4, yE + 1.6, zN + ep + 0.01], [w / 2 - 0.4, 3.2], texCarrelage([3, 3]), { rug: 0.4 });
    bx(L, [MIROIR[0], MIROIR[1], MIROIR[2] + 0.04], [1.24, 1.04, 0.06], "#F4F2EC", "lisse");
    bx(L, [MIROIR[0], MIROIR[1], MIROIR[2] - 0.0], [1.08, 0.88, 0.04], "#B8CCD8", "metal");
    bx(L, [MIROIR[0], yE + 0.85, MIROIR[2] - 0.32], [1.0, 0.22, 0.6], "#F6F6F2", "lisse");
    cy(L, [MIROIR[0], yE + 0.4, MIROIR[2] - 0.25], [0.3, 0.8, 0.3], "#F6F6F2", "lisse");
    cy(L, [MIROIR[0], yE + 1.08, MIROIR[2] - 0.1], [0.06, 0.25, 0.06], "#C8CCD4", "metal");
    bx(L, [s[0] + 1.7, yE + 1.3, cz - 1.5], [0.1, 1.0, 0.6], "#E8742A", "mat");
    bx(L, [MIROIR[0], yE + 1.45, MIROIR[2] - 0.12], [0.9, 0.05, 0.2], "#F4F2EC", "mat");
    cy(L, [MIROIR[0] - 0.25, yE + 1.56, MIROIR[2] - 0.12], [0.1, 0.18, 0.1], "#3AB04A", "lisse");
    cy(L, [MIROIR[0] + 0.2, yE + 1.56, MIROIR[2] - 0.12], [0.08, 0.2, 0.08], "#3A8AC8", "lisse");
  }
}

// ================================================================== La chambre de Sacha (décor à part)
function chambreSacha(L: ListeO): void {
  const { cx, cz, w, p, h } = SACHA;
  const x0 = cx - w / 2;
  const x1 = cx + w / 2;
  const z0 = cz - p / 2;
  const z1 = cz + p / 2;
  const ep = 0.25;
  bx(L, [cx, -0.12, cz], [w, 0.25, p], "#8A6444", "mat");
  for (let k = 0; k < 12; k++) bx(L, [x0 + 0.3 + k * 0.6, 0.012, cz], [0.02, 0.02, p], "#6A4A30", "mat");
  bx(L, [cx, h + 0.12, cz], [w, 0.25, p], "#EEE8DC", "mat");
  // murs (papier peint), fenêtre au nord, porte au sud-est
  const fenX = cx - 1.0;
  const fl = 1.8;
  const fy = 1.95;
  const fh = 1.4;
  bx(L, [x0 - ep / 2, h / 2, cz], [ep, h, p + 0.5], "#8A9CB8", "mat");
  bx(L, [x1 + ep / 2, h / 2, cz], [ep, h, p + 0.5], "#8A9CB8", "mat");
  pq(L, [x0 + 0.01, h / 2, cz], [p, h], texPapierPeint([3, 1.5]), { r: [0, PI / 2, 0], rug: 0.9 });
  pq(L, [x1 - 0.01, h / 2, cz], [p, h], texPapierPeint([3, 1.5]), { r: [0, -PI / 2, 0], rug: 0.9 });
  bx(L, [(x0 + fenX - fl / 2) / 2, h / 2, z0 - ep / 2], [fenX - fl / 2 - x0, h, ep], "#8A9CB8", "mat");
  bx(L, [(x1 + fenX + fl / 2) / 2, h / 2, z0 - ep / 2], [x1 - fenX - fl / 2, h, ep], "#8A9CB8", "mat");
  bx(L, [fenX, (fy - fh / 2) / 2, z0 - ep / 2], [fl, fy - fh / 2, ep], "#8A9CB8", "mat");
  bx(L, [fenX, (fy + fh / 2 + h) / 2, z0 - ep / 2], [fl, h - fy - fh / 2, ep], "#8A9CB8", "mat");
  pq(L, [(x0 + fenX - fl / 2) / 2, h / 2, z0 + 0.01], [fenX - fl / 2 - x0, h], texPapierPeint([1.5, 1.5]), { rug: 0.9 });
  pq(L, [(x1 + fenX + fl / 2) / 2, h / 2, z0 + 0.01], [x1 - fenX - fl / 2, h], texPapierPeint([1.5, 1.5]), { rug: 0.9 });
  for (const dy of [-fh / 2 - 0.05, fh / 2 + 0.05]) bx(L, [fenX, fy + dy, z0 + 0.03], [fl + 0.2, 0.1, 0.08], "#F2EEE4", "mat");
  for (const s of [-1, 1]) bx(L, [fenX + s * (fl / 2 + 0.05), fy, z0 + 0.03], [0.1, fh + 0.2, 0.08], "#F2EEE4", "mat");
  bx(L, [fenX, fy, z0 + 0.0], [0.06, fh, 0.05], "#F2EEE4", "mat");
  // rideaux
  for (const s of [-1, 1]) bx(L, [fenX + s * (fl / 2 + 0.3), fy - 0.1, z0 + 0.12], [0.4, fh + 0.7, 0.06], "#C8A050", "mat");
  // mur sud avec la porte
  const px = PORTE_S[0];
  const pl = 1.1;
  bx(L, [(x0 + px - pl / 2) / 2, h / 2, z1 + ep / 2], [px - pl / 2 - x0, h, ep], "#8A9CB8", "mat");
  bx(L, [(x1 + px + pl / 2) / 2, h / 2, z1 + ep / 2], [x1 - px - pl / 2, h, ep], "#8A9CB8", "mat");
  bx(L, [px, (2.3 + h) / 2, z1 + ep / 2], [pl, h - 2.3, ep], "#8A9CB8", "mat");
  pq(L, [(x0 + px - pl / 2) / 2, h / 2, z1 - 0.01], [px - pl / 2 - x0, h], texPapierPeint([2.5, 1.5]), { r: [0, PI, 0], rug: 0.9 });
  // couloir sombre derrière la porte
  bx(L, [px, h / 2, z1 + 2.2], [3, h, 0.2], "#3A3440", "mat");
  bx(L, [px, -0.1, z1 + 1.2], [3, 0.2, 2.2], "#5A4636", "mat");
  // le bureau contre le mur ouest, étagères, livres, cadre photo ; la chaise ; le lit
  bx(L, [BUREAU[0] - 0.1, H_BUREAU - 0.04, BUREAU[2] + 0.4], [1.1, 0.08, 2.2], BOIS_C, "mat");
  for (const [dx, dz] of [[-0.55, -0.6], [0.4, -0.6], [-0.55, 1.4], [0.4, 1.4]]) bx(L, [BUREAU[0] - 0.1 + dx * 0.9, H_BUREAU / 2, BUREAU[2] + dz], [0.08, H_BUREAU, 0.08], BOIS, "mat");
  for (const y of [2.1, 2.75]) {
    bx(L, [x0 + 0.2, y, BUREAU[2] + 0.4], [0.36, 0.05, 1.8], BOIS_C, "mat");
    for (let k = 0; k < 9; k++) bx(L, [x0 + 0.2, y + 0.2, BUREAU[2] - 0.35 + k * 0.17], [0.26, 0.34 + 0.08 * alea(k + y), 0.12], ["#C8342C", "#3A5A84", "#E8A23A", "#3AB04A", "#7A5AA0"][k % 5], "mat");
  }
  bx(L, [x0 + 0.06, 1.75, BUREAU[2] + 1.15], [0.04, 0.5, 0.4], "#F2EEE4", "mat");
  bx(L, [x0 + 0.08, 1.75, BUREAU[2] + 1.15], [0.03, 0.4, 0.3], "#6A8AB0", "mat");
  // lampe de bureau (pied, bras, abat-jour)
  cy(L, [LAMPE[0] - 0.1, H_BUREAU + 0.03, LAMPE[2]], [0.3, 0.05, 0.3], "#2A2E36", "metal");
  tube(L, [LAMPE[0] - 0.1, H_BUREAU + 0.03, LAMPE[2]], [LAMPE[0] + 0.05, LAMPE[1] + 0.15, LAMPE[2]], 0.04, "#2A2E36", "metal");
  // chaise
  bx(L, [BUREAU[0] + 1.05, 0.6, BUREAU[2]], [0.6, 0.08, 0.6], "#B83A2E", "mat");
  for (const [dx, dz] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.25], [0.25, 0.25]]) bx(L, [BUREAU[0] + 1.05 + dx, 0.3, BUREAU[2] + dz], [0.06, 0.6, 0.06], FER, "metal");
  // lit le long du mur nord-est, couette bleue, oreiller
  bx(L, [x1 - 1.0, 0.35, z0 + 1.3], [1.7, 0.7, 2.4], BOIS, "mat");
  bx(L, [x1 - 1.0, 0.75, z0 + 1.45], [1.6, 0.2, 2.1], "#3A5A84", "mat");
  bx(L, [x1 - 1.0, 0.85, z0 + 0.45], [1.3, 0.2, 0.5], "#F2EEE4", "mat");
  // tapis
  bx(L, [cx + 0.4, 0.02, cz + 0.6], [2.6, 0.03, 1.8], "#C8A050", "mat");
  // dehors (vu par la fenêtre) : quelques toits et fenêtres allumées au crépuscule
  for (let k = 0; k < 7; k++) {
    const xk = cx - 14 + k * 4.5;
    const zk = z0 - 14 - alea(k) * 6;
    const hk = 5 + alea(k * 2) * 3;
    bx(L, [xk, hk / 2 - 2, zk], [3.6, hk, 3.6], "#2A2440", "mat");
    bx(L, [xk, hk - 1.2, zk + 1.85], [0.7, 0.8, 0.05], "#FFC870", "lum", undefined, null, 1.4);
    bx(L, [xk, hk - 1.6, zk], [4.2, 0.3, 4.2], "#1E1A30", "mat", [0, 0, 0.35]);
  }
}

// ================================================================== La ville entière (fixe)
function ville(): ListeO {
  const L = liste();
  place(L);
  for (const m of MAISONS) maison(L, m);
  ecole(L);
  lac(L);
  maisonCalme(L);
  maisonNarr(L);
  chambreSacha(L);
  // bosquets d'automne sur la colline et autour
  for (let k = 0; k < 46; k++) {
    const x = (alea(k * 3.3) - 0.5) * 180;
    const z = -20 - alea(k * 5.1) * 90;
    if (Math.abs(x) < 7) continue;
    if (Math.abs(x - CALME[0]) < 14 && Math.abs(z - CALME[2]) < 10) continue;
    if (Math.abs(x - NARR.cx) < 8 && Math.abs(z - (NARR.cz - NARR.p / 2)) < 7) continue;
    if (MAISONS.some((m) => Math.abs(m.cx - x) < m.w / 2 + 2.5 && z < m.cz + 3 && z > m.cz - m.p - 3)) continue;
    arbre(L, [x, solY(x, z) - 0.2, z], 6 + 4 * alea(k), k * 1.3, 0.9);
  }
  // les toits lointains à l'est et à l'ouest de la place (ferment le décor)
  for (const [x, z, w, h] of [[-40, -4, 8, 8], [-40, 6, 8, 7], [-34, -16, 7, 8], [48, -4, 8, 8], [48, 8, 8, 7], [36, 12, 6, 6], [-38, 15, 6, 6]] as Array<[number, number, number, number]>) {
    bx(L, [x, h / 2 - 0.5, z], [w, h + 1, 7], CREPIS_LOIN[(Math.abs(x + z) | 0) % CREPIS_LOIN.length], "mat");
    bx(L, [x, h + 1.0, z], [w + 0.5, 2.0, 7.4], "#A83E2A", "mat", [0.0, 0, 0]);
  }
  return L;
}
const CREPIS_LOIN = ["#EADBBE", "#E7B8A6", "#DCC9A2", "#E8C9A0"];

let cache: ListeO | null = null;
/** Décor fixe (construit une fois). */
export function decor(): ListeO {
  if (!cache) cache = ville();
  return cache;
}

// ================================================================== Le sol de la colline (grille de hauteurs)
export function solColline(x: number, z: number, out: { y: number; c: THREE.Color }): void {
  out.y = solY(x, z) - 0.3;
  const n = alea(Math.round(x * 0.5) * 13 + Math.round(z * 0.5) * 7);
  const lointain = z < -95;
  const base = lointain ? [0.42, 0.4, 0.22] : [0.56 + 0.1 * n, 0.5 + 0.06 * n, 0.26];
  out.c.setRGB(base[0], base[1], base[2]);
  if (z > -16) out.c.setRGB(0.42, 0.38, 0.32);
}

// ================================================================== Ce qui s'anime
export type Anime = { L: ListeO; H: ListeO };
export function anime(d: DonneesM, T: number, cam: V3): Anime {
  const L = liste();
  const Hh = liste();
  const e = E(d);
  decor();
  const per = periode(d, T);
  const nuit = per === "nuit";
  // ---------------- fenêtres : la Maison du Calme s'allume la nuit (blanc pâle) ; la chambre du narrateur aussi
  {
    const M = tr(null, CALME, [0, 0, 0]);
    if (nuit || per === "soir") {
      for (const y of [2.2, 6.0]) for (let i = 0; i < 6; i++) {
        const x = -CALME_W / 2 + 1.6 + i * ((CALME_W - 3.2) / 5);
        if (y < 3 && (i === 2 || i === 3)) continue;
        bx(L, [x, y, 0.09], [1.1, 1.9, 0.04], "#EAF2FF", "lum", undefined, M, nuit ? 2.2 : 1.2);
      }
      bx(L, [0, 3.55, 0.9], [0.4, 0.3, 0.4], "#FFF2D0", "lum", undefined, M, 2.4);
      if (Math.hypot(cam[0] - CALME[0], cam[2] - CALME[2]) > 20) face(Hh, [CALME[0], CALME[1] + 4.5, CALME[2] + 1.5], 26, nuit ? 0.45 : 0.25, cam, texHaloChaud());
    }
    if (nuit) {
      // la lampe de chevet de la chambre du narrateur (vue du dehors : fenêtre chaude)
      bx(L, [CHAMBRE_N[0] + 1.6, ETAGE_Y + 1.15, NARR.cz - 1.0], [0.3, 0.35, 0.3], "#FFD08A", "lum", undefined, null, 2.2);
    }
  }
  // ---------------- réverbères (allumés le soir et la nuit, éteints le jour)
  for (const p of REVERBERES) bx(L, [p[0], p[1] + H_REV + 0.3, p[2]], [0.34, 0.42, 0.34], nuit ? "#FFD8A0" : "#D8DCE0", nuit ? "lum" : "lisse", undefined, null, 1.6);
  // ---------------- le bus blanc
  const b = etatBus(d, T);
  if (b.la) bus(L, Hh, b, cam, per === "matin");
  // ---------------- le BMX
  const v = etatVelo(d, T);
  if (v.la) bmx(L, tr(null, v.p, [-v.rx, v.ry, 0], undefined, "YXZ"), v.roue);
  // ---------------- fissures de la glace
  for (const fi of fissures(d, T)) {
    const q = Math.round(fi.k * 10);
    if (q > 0) pq(L, [fi.p[0], -0.53, fi.p[2]], [3.2, 3.2], texFissure(q), { r: [-PI / 2, 0, fi.r], alpha: true, rug: 0.3 });
  }
  // ---------------- le carnet de Sacha sur le bureau (fermé, puis ouvert ; pages qui tournent) ; la lampe ; la porte
  {
    const c = etatCarnet(d, T);
    const tenu = scene(d, T).acts.some((a) => a.id === "narr" && a.tient?.carnet);
    if (!tenu) {
      const M = tr(null, CARNET, [0, -PI / 2 + 0.15, 0]);
      if (!c.ouvert) {
        bx(L, [0, 0.02, 0], [0.5, 0.05, 0.66], "#2A4E8E", "mat", undefined, M);
        pq(L, [0, 0.051, 0], [0.5, 0.5 / RATIO_CARNET], texCouverture(), { M, r: [-PI / 2, 0, 0], rug: 0.8 });
      } else {
        bx(L, [0, 0.01, 0], [1.04, 0.03, 0.7], "#2A4E8E", "mat", undefined, M);
        const tex = texPages(c.page === 2 ? "lac" : c.page === 3 ? "velo" : "toit");
        pq(L, [0, 0.031, 0], [1.0, 1.0 / RATIO_PAGES], tex, { M, r: [-PI / 2, 0, 0], rug: 0.85 });
        if (c.tourne > 0.02) {
          // la page qui tourne : demi-page qui pivote autour du dos
          const a = PI * c.tourne;
          const Mp = tr(M, [0, 0.035, 0], [0, 0, -a]);
          bx(L, [0.25, 0.0, 0], [0.5, 0.008, 0.66], "#F6F0DE", "mat", undefined, Mp);
        }
      }
    }
    // abat-jour de la lampe (allumé le soir)
    cy(L, [LAMPE[0] + 0.05, LAMPE[1] + 0.1, LAMPE[2]], [0.42, 0.3, 0.42], "#2E6A4E", "lisse", [0, 0, 0.5]);
    bx(L, [LAMPE[0] + 0.12, LAMPE[1] - 0.02, LAMPE[2]], [0.2, 0.04, 0.2], "#FFE2A8", "lum", undefined, null, 2.6);
    // porte
    const a = porteSacha(d, T);
    const Mp = tr(null, [PORTE_S[0] - 0.55, 0, PORTE_S[2]], [0, -a, 0]);
    bx(L, [0.55, 1.15, 0.0], [1.08, 2.28, 0.06], "#F2EEE4", "mat", undefined, Mp);
    sp(L, [0.95, 1.05, 0.06], [0.08, 0.08, 0.08], "#C8A040", "metal", undefined, Mp);
  }
  // ---------------- feuilles qui volent et étincelles des mèches
  const sc = scene(d, T);
  sc.feuilles.forEach((f, i) => sp(L, f.p, [0.3, 0.06, 0.2], f.c ?? CUIVRES[i % CUIVRES.length], "mat", [alea(i) * 3 + T * 4 * f.k, alea(i * 2) * 3 + T * 3 * f.k, 0]));
  for (const g of sc.eclats) {
    const dc = Math.hypot(cam[0] - g.p[0], cam[1] - g.p[1], cam[2] - g.p[2]);
    const kp = Math.min(1, Math.max(0.35, (dc - 0.8) / 4));
    face(Hh, g.p, (0.9 + 0.5 * Math.min(1, dc / 12)) * (0.6 + 0.4 * g.k), Math.min(1, 0.95 * g.k) * kp, cam, texEtoileTeinte(g.c));
    face(Hh, g.p, 0.35 * (0.6 + 0.4 * g.k), Math.min(1, g.k) * kp, cam, texHaloChaud());
  }
  void e;
  return { L, H: Hh };
}
import { texEtoile } from "./toile";
const texEtoileTeinte = (c?: string) => (c === "#FFB070" ? texHaloChaud() : texEtoile());

/** Le bus blanc : caisse, vitres teintées, pare-brise, roues, portes pneumatiques, inscription « MAISON DU CALME », girouette, phares. */
function bus(L: ListeO, Lh: ListeO, b: ReturnType<typeof etatBus>, cam: V3, phares: boolean): void {
  const M = tr(null, b.p, [-b.rx, b.ry, 0], undefined, "YXZ");
  // repère du bus : +z = AVANT, -x = côté droit (portes) — même repère que surBus()
  const W = BUS_W;
  const Lg = BUS_L;
  const Hb = BUS_H;
  bx(L, [0, 0.35 + Hb / 2, 0], [W, Hb, Lg], "#F6F6F2", "lisse", undefined, M);
  bx(L, [0, 0.35 + Hb + 0.08, 0], [W - 0.3, 0.18, Lg - 0.6], "#E8E8E4", "lisse", undefined, M);
  bx(L, [0, 0.55, 0], [W + 0.04, 0.35, Lg + 0.04], "#C8CCD2", "lisse", undefined, M);
  // vitres teintées (flancs), pare-brise, lunette
  for (const s of [-1, 1]) {
    bx(L, [s * (W / 2 + 0.01), 0.35 + Hb * 0.66, -0.6], [0.04, Hb * 0.42, Lg - 3.4], "#1E2836", "lisse", undefined, M);
    pq(L, [s * (W / 2 + 0.03), 0.35 + Hb * 0.3, -0.4], [Lg * 0.66, (Lg * 0.66) / RATIO_BUS], texBusFlanc(), { M, r: [0, s * PI / 2, 0], alpha: true, rug: 0.5 });
  }
  bx(L, [0, 0.35 + Hb * 0.6, Lg / 2 + 0.01], [W - 0.3, Hb * 0.5, 0.04], "#2A3A4E", "lisse", undefined, M);
  bx(L, [0, 0.35 + Hb * 0.62, -Lg / 2 - 0.01], [W - 0.5, Hb * 0.36, 0.04], "#1E2836", "lisse", undefined, M);
  pq(L, [0, 0.35 + Hb - 0.25, Lg / 2 + 0.04], [1.9, 1.9 / RATIO_GIROUETTE], texGirouette(), { M, brut: 1.0 });
  // portes pneumatiques (côté droit, à l'avant) : deux vantaux qui glissent
  const dO = b.portes;
  const xr = -(W / 2 + 0.02);
  for (const s of [-1, 1]) bx(L, [xr - 0.03 * dO, 0.35 + Hb * 0.45, Lg / 2 - 1.3 + s * (0.32 + 0.42 * dO)], [0.05, Hb * 0.85, 0.6], "#2A3A4E", "lisse", undefined, M);
  if (dO > 0.3) bx(L, [xr + 0.06, 0.35 + Hb * 0.45, Lg / 2 - 1.3], [0.02, Hb * 0.8, 1.1 * dO], "#0E1218", "mat", undefined, M);
  // roues
  for (const z of [-Lg / 2 + 1.6, Lg / 2 - 1.7]) for (const s of [-1, 1]) {
    const R = tr(M, [s * (W / 2 - 0.15), 0.5, z], [b.roule * 6, 0, 0]);
    cy(L, [0, 0, 0], [1.0, 0.36, 1.0], "#1A1A1E", "mat", [0, 0, PI / 2], R);
    cy(L, [0, 0, 0], [0.5, 0.38, 0.5], "#C8CCD4", "metal", [0, 0, PI / 2], R);
  }
  // phares (allumés au petit matin)
  for (const s of [-1, 1]) {
    const p: V3 = [s * 0.95, 0.85, Lg / 2 + 0.03];
    bx(L, p, [0.4, 0.22, 0.04], phares ? "#FFF2D0" : "#E8ECEE", phares ? "lum" : "lisse", undefined, M, 2.4);
    if (phares) {
      const w = surBus(b, [-p[0], p[1], p[2] + 0.2]);
      face(Lh, w, 1.2, 0.35, cam, texHaloChaud());
    }
  }
}
void ARRET;
void BUS_H;
void COUR;
void toitAppentis;
void BUREAU;

/**
 * « Règle n°10 » (prenommere) — les décors (listes de boîtes et de plaques, cf. objets.tsx) et ce qui s'anime autour des personnages.
 *   lieu 0 : la petite ville sur sa colline : rangées de maisons hautes et étroites (pignons à gradins, toits sombres, volets, centaines de fenêtres),
 *            la rue en pente pavée, la place, le café (terrasse, auvent rayé, guirlande d'ampoules), la maison du narrateur (perron de trois marches,
 *            porte, applique), le vieux pont de pierre bombé (arche, parapets, six lanternes), la rivière noire et ses quais, la rive sud, le clocher
 *            et sa cloche en haut de la rue, les réverbères, les panneaux « RÈGLE N°10 » (place) et « RÈGLE N°11 » (haut de la rue) ;
 *   lieu 1 : la vieille bibliothèque (rayonnages, lampe verte, mur nu des ombres, fenêtres hautes au clair de lune) ;
 *   lieu 2 : la maison (cuisine, table, commode aux quatre tiroirs, miroir, post-it partout).
 * Ce qui bouge (fonction de l'image) : fenêtres (et la cascade), réverbères, lanternes, guirlande, vitrine du café, porte et applique, cloche,
 * couffin du souvenir, tiroirs et papiers, ombres du mur.
 */
import * as THREE from "three";
import { BIBLIO, CAFE, CLOCHER, COMMODE, LANTERNES, MAISON, MAISONS, MAISON_I, MUR_OMBRES, NB_RANGS, PANNEAU10, PANNEAU11, PENTE, RY_PANNEAU10, PERRON, PONT, PORTE, REVERBERES, RIVE_SUD, RIVIERE, RUE, TABLES, TABLE_B, TABLE_M, baseRang, solY, yPont, zRang, type Maison } from "./monde";
import { COUFFIN, E, cloche, couffinPose, fenetre, guirlande, lanterne, ombres, papiers, porte, reverbere, tiroirs, type DonneesP } from "./histoire";
import { bx, cy, liste, pq, type Liste } from "./objets";
import { couffin } from "./persos";
import { PI, alea, pt, tr, type M4, type V3 } from "./poses";
import { texEnseigne, texLivres, texOmbre, texHalo, texPapierPeint, texParquet, texPave, texPostit, texRegle10, texRegle11 } from "./toile";

const FER = "#1C2024";
const PIERRE = ["#7A6E60", "#857868", "#6E6458", "#8E8272"];
const BOIS = "#5A3A26";

/** Segment fin (fil, rampe) de a à b. */
function seg(L: Liste, a: V3, b: V3, ep: number, c: string, k: "mat" | "lisse" | "metal" = "mat"): void {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const dz = b[2] - a[2];
  const l = Math.hypot(dx, dy, dz);
  const m: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  L.b.push({ m: tr(null, m, [-Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(dx, dz), 0], [ep, ep, l], "YXZ"), c, k });
}
/** Mur droit (axe x : z constant ; axe z : x constant) de `de` à `a`, avec ouvertures [u0, u1, v0, v1]. */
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

// ================================================================== Fenêtres (dessinées à chaque image : allumées / éteintes)
export type Fen = { M: M4; lp: V3; l: number; h: number; w: V3; i: number };
const FEN: Fen[] = [];
/** Vitrine du café (rez-de-chaussée) : allumée quand le café est ouvert. */
const VITRES: Array<{ p: V3; s: V3 }> = [];
/** Ampoules de la guirlande. */
const AMPOULES: V3[] = [];

// ================================================================== Maisons
/** Une maison (repère : centre bas de la façade, +z local = devant). */
function maison(L: Liste, m: Maison, n: 1 | -1, g: number): void {
  const w = m.x1 - m.x0;
  const cx = (m.x0 + m.x1) / 2;
  const M = tr(null, [cx, m.y0, m.z], [0, n > 0 ? 0 : PI, 0]);
  const p = m.p;
  const h = m.h;
  // corps (descend sous le sol : aucune fente sur les terrasses)
  bx(L, [0, (h - 3) / 2, -p / 2], [w, h + 3, p], m.mur, "mat", undefined, M);
  // soubassement et corniche
  bx(L, [0, 0.35, 0.06], [w + 0.04, 0.7, 0.14], "#4E4844", "mat", undefined, M);
  bx(L, [0, h - 0.12, 0.1], [w + 0.12, 0.24, 0.22], "#3E3A3A", "lisse", undefined, M);
  // toit
  if (m.gradins) {
    const gh = 2.4;
    for (let k = 0; k < 3; k++) bx(L, [0, h + k * 0.8 + 0.4, -0.2], [w * (1 - k / 3) + 0.02, 0.8, 0.4], m.mur, "mat", undefined, M);
    bx(L, [0, h + 2.45, -0.2], [w / 3 + 0.12, 0.1, 0.5], "#3E3A3A", "lisse", undefined, M);
    const ang = Math.atan2(gh, w / 2);
    const hyp = Math.hypot(w / 2, gh) + 0.2;
    bx(L, [w / 4, h + gh / 2, -p / 2 - 0.2], [hyp, 0.22, p - 0.4], m.toit, "lisse", [0, 0, -ang], M);
    bx(L, [-w / 4, h + gh / 2, -p / 2 - 0.2], [hyp, 0.22, p - 0.4], m.toit, "lisse", [0, 0, ang], M);
    bx(L, [0, h + gh / 4, -p / 2 - 0.2], [w * 0.5, gh / 2, p - 0.6], m.mur, "mat", undefined, M);
    // petite lucarne dans le premier gradin
    FEN.push({ M, lp: [0, h + 0.42, 0.04], l: 0.56, h: 0.6, w: pt(M, [0, h + 0.42, 0]), i: FEN.length });
  } else {
    const gh = 2.0;
    const ang = Math.atan2(gh, p / 2);
    const hyp = Math.hypot(p / 2, gh) + 0.25;
    bx(L, [0, h + gh / 2, -p / 4 + 0.05], [w + 0.2, 0.22, hyp], m.toit, "lisse", [ang, 0, 0], M);
    bx(L, [0, h + gh / 2, (-3 * p) / 4 - 0.05], [w + 0.2, 0.22, hyp], m.toit, "lisse", [-ang, 0, 0], M);
    bx(L, [0, h + gh / 4, -p / 2], [w - 0.1, gh / 2, p / 2], m.mur, "mat", undefined, M);
    // lucarne
    if (w > 4) {
      bx(L, [0, h + 0.8, -0.9], [1.2, 1.2, 1.0], m.mur, "mat", undefined, M);
      bx(L, [0, h + 1.5, -0.9], [1.5, 0.16, 1.3], m.toit, "lisse", undefined, M);
      FEN.push({ M, lp: [0, h + 0.8, -0.38], l: 0.6, h: 0.7, w: pt(M, [0, h + 0.8, -0.4]), i: FEN.length });
    }
  }
  if (alea(g * 4.1) > 0.45) bx(L, [w * 0.3 * (alea(g) > 0.5 ? 1 : -1), h + 2.2, -p * 0.7], [0.55, 1.6, 0.55], "#4A3E38", "mat", undefined, M);
  // fenêtres et volets
  const cols = Math.max(1, Math.floor((w - 0.4) / 1.55));
  const pas = w / cols;
  const porteCol = m.special ? -1 : Math.floor(alea(g * 2.3) * cols);
  for (let f = 0; ; f++) {
    const y = 1.45 + f * 2.3;
    if (y + 0.9 > h - 0.3) break;
    for (let c = 0; c < cols; c++) {
      const x = -w / 2 + pas * (c + 0.5);
      if (f === 0 && m.special) continue;
      if (f === 0 && c === porteCol) {
        // porte d'entrée
        bx(L, [x, 1.15, 0.05], [1.0, 2.2, 0.12], ["#4A2E22", "#2E3E4A", "#3E4A2E", "#5A2A2A"][g % 4], "lisse", undefined, M);
        bx(L, [x, 2.34, 0.1], [1.2, 0.14, 0.2], "#3E3A3A", "mat", undefined, M);
        continue;
      }
      FEN.push({ M, lp: [x, y, 0.03], l: 0.78, h: 1.25, w: pt(M, [x, y, 0]), i: FEN.length });
      bx(L, [x, y - 0.7, 0.12], [1.0, 0.1, 0.26], "#E6DCCB", "mat", undefined, M);
      bx(L, [x, y + 0.68, 0.09], [0.96, 0.12, 0.14], "#E6DCCB", "mat", undefined, M);
      bx(L, [x, y, 0.1], [0.05, 1.25, 0.06], "#E6DCCB", "mat", undefined, M);
      for (const s of [-1, 1]) bx(L, [x + s * 0.62, y, 0.1], [0.4, 1.3, 0.06], m.volet, "mat", undefined, M);
    }
  }
}

/** La façade du café : vitrine, porte, auvent rayé, enseigne. */
function cafe(L: Liste): void {
  const m = CAFE;
  const w = m.x1 - m.x0;
  const cx = (m.x0 + m.x1) / 2;
  bx(L, [cx, 1.25, m.z + 0.04], [w - 0.4, 2.5, 0.1], "#2A1E18", "mat");
  for (let i = 0; i < 3; i++) {
    const x = m.x0 + 0.7 + i * 2.6 + 1.1;
    VITRES.push({ p: [x, 1.35, m.z + 0.1], s: [2.1, 1.7, 0.06] });
    bx(L, [x, 0.42, m.z + 0.14], [2.3, 0.14, 0.2], "#4A2E22", "lisse");
  }
  bx(L, [m.x1 - 1.0, 1.15, m.z + 0.12], [1.0, 2.2, 0.1], "#5A2A22", "lisse");
  // auvent rayé, incliné vers la terrasse
  const n = 12;
  for (let i = 0; i < n; i++) bx(L, [m.x0 + 0.2 + ((w - 0.4) * (i + 0.5)) / n, 2.95, m.z + 0.8], [(w - 0.4) / n + 0.005, 0.08, 1.7], i % 2 ? "#F0E4CA" : "#A8323A", "mat", [0.34, 0, 0]);
  bx(L, [cx, 2.66, m.z + 1.6], [w - 0.4, 0.22, 0.06], "#A8323A", "mat");
  pq(L, [cx - 0.5, 3.75, m.z + 0.32], [4.6, 0.99], texEnseigne("CAFÉ DU PONT", "#2E2A3E", "#F6E2B0"), { rug: 0.5 });
  // terrasse : tables rondes et chaises
  TABLES.forEach(([x, z], i) => {
    cy(L, [x, 1.12, z], [1.0, 0.07, 1.0], "#E8E2D6", "lisse");
    cy(L, [x, 0.56, z], [0.1, 1.1, 0.1], FER, "metal");
    cy(L, [x, 0.03, z], [0.55, 0.06, 0.55], FER, "metal");
    for (const s of [-1, 1]) {
      const cxx = x + s * 0.95;
      bx(L, [cxx, 0.6, z], [0.5, 0.06, 0.5], "#6A4A2E", "lisse");
      bx(L, [cxx + s * 0.25, 0.95, z], [0.06, 0.7, 0.5], "#6A4A2E", "lisse");
      for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [cxx + a * 0.2, 0.3, z + b * 0.2], [0.05, 0.6, 0.05], FER, "metal");
    }
    if (i < 3) cy(L, [x + 0.15, 1.2, z + 0.1], [0.16, 0.1, 0.16], "#F2EEE6", "lisse");
  });
  // guirlande : poteaux et fils, ampoules
  const poteaux: V3[] = [[5.8, 0, 10.8], [10.0, 0, 11.2], [14.2, 0, 10.6]];
  const attaches: V3[] = [[6.0, 4.3, m.z + 0.2], [10.0, 4.3, m.z + 0.2], [14.0, 4.3, m.z + 0.2]];
  for (const p of poteaux) {
    cy(L, [p[0], 1.9, p[2]], [0.14, 3.8, 0.14], FER, "metal");
    cy(L, [p[0], 0.08, p[2]], [0.6, 0.16, 0.6], "#3A3A3A", "lisse");
  }
  const fils: Array<[V3, V3]> = [];
  for (let i = 0; i < 3; i++) fils.push([attaches[i], [poteaux[i][0], 3.75, poteaux[i][2]]]);
  for (let i = 0; i < 2; i++) fils.push([[poteaux[i][0], 3.75, poteaux[i][2]], [poteaux[i + 1][0], 3.75, poteaux[i + 1][2]]]);
  fils.push([attaches[0], [poteaux[1][0], 3.75, poteaux[1][2]]]);
  fils.push([attaches[2], [poteaux[1][0], 3.75, poteaux[1][2]]]);
  for (const [a, b] of fils) {
    const l = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const nb = Math.max(4, Math.round(l / 0.7));
    let prev: V3 = a;
    for (let k = 1; k <= nb; k++) {
      const u = k / nb;
      const q: V3 = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 0.55 * Math.sin(PI * u), a[2] + (b[2] - a[2]) * u];
      seg(L, prev, q, 0.025, "#16181A");
      if (k < nb) AMPOULES.push([q[0], q[1] - 0.12, q[2]]);
      prev = q;
    }
  }
}

/** La maison du narrateur : porte, perron de trois marches, rampe, applique, pots. */
function maisonNarrateur(L: Liste): void {
  const px = PORTE[0];
  const z = MAISON.z;
  // encadrement de porte en pierre
  bx(L, [px - 0.72, 1.8, z + 0.1], [0.3, 2.5, 0.2], "#8E8272", "mat");
  bx(L, [px + 0.72, 1.8, z + 0.1], [0.3, 2.5, 0.2], "#8E8272", "mat");
  bx(L, [px, 3.12, z + 0.12], [1.8, 0.3, 0.24], "#8E8272", "mat");
  // marches
  for (let k = 3; k >= 1; k--) {
    const z1 = PERRON.z - (3 - k) * PERRON.p;
    const zc = (z + z1) / 2;
    bx(L, [px, (k * PERRON.h) / 2, zc], [PERRON.l - 0.03 * k, k * PERRON.h, z1 - z], "#8A8074", "mat");
  }
  // rampe en fer (de chaque côté)
  for (const s of [-1, 1]) {
    const x = px + s * (PERRON.l / 2 - 0.08);
    for (let k = 0; k < 3; k++) {
      const zz = PERRON.z - 0.3 - k * PERRON.p;
      const y = (k + 1) * PERRON.h;
      cy(L, [x, y + 0.5, zz], [0.06, 1.0, 0.06], FER, "metal");
    }
    seg(L, [x, PERRON.h + 1.0, PERRON.z - 0.3], [x, 3 * PERRON.h + 1.0, PERRON.z - 0.3 - 2 * PERRON.p], 0.07, FER, "metal");
    seg(L, [x, 3 * PERRON.h + 1.0, PERRON.z - 0.3 - 2 * PERRON.p], [x, 3 * PERRON.h + 1.0, z + 0.25], 0.07, FER, "metal");
  }
  // fenêtres du rez-de-chaussée de part et d'autre de la porte, avec jardinières
  for (const dx of [-2.5, 1.9]) {
    FEN.push({ M: tr(null, [0, 0, 0]), lp: [px + dx, 1.85, z + 0.03], l: 1.0, h: 1.4, w: [px + dx, 1.85, z], i: FEN.length });
    bx(L, [px + dx, 1.08, z + 0.2], [1.3, 0.24, 0.36], "#9A5A3A", "mat");
    for (let k = 0; k < 4; k++) bx(L, [px + dx - 0.45 + k * 0.3, 1.32, z + 0.2], [0.24, 0.2, 0.24], k % 2 ? "#C84A5A" : "#E8D04A", "mat");
    for (const s of [-1, 1]) bx(L, [px + dx + s * 0.78, 1.85, z + 0.1], [0.5, 1.45, 0.06], "#3E5E4A", "mat");
  }
  // pots au pied du perron
  for (const dx of [-1.9, 1.9]) {
    cy(L, [px + dx, 0.35, PERRON.z - 0.4], [0.7, 0.7, 0.7], "#A65A3A", "mat");
    bx(L, [px + dx, 0.95, PERRON.z - 0.4], [0.8, 0.6, 0.8], "#3E5A36", "mat", [0, 0.6, 0]);
  }
  // boîte aux lettres
  bx(L, [px + 1.25, 1.6, z + 0.2], [0.42, 0.55, 0.22], "#3E5E4A", "lisse");
}

/** Réverbère (pied, crosse) ; la lanterne est dessinée à chaque image. */
export const TETES_REV: V3[] = REVERBERES.map(([x, z]) => [x + (x > 0 ? -0.55 : 0.55) * (Math.abs(x) < 5 ? 1 : 0), solY(x, z) + 4.05, z]);
function reverbereFixe(L: Liste, i: number): void {
  const [x, z] = REVERBERES[i];
  const y = solY(x, z);
  cy(L, [x, y + 0.2, z], [0.42, 0.4, 0.42], FER, "metal");
  cy(L, [x, y + 2.1, z], [0.13, 3.9, 0.13], FER, "metal");
  const t = TETES_REV[i];
  if (t[0] !== x) seg(L, [x, y + 4.0, z], [t[0], y + 4.3, z], 0.08, FER, "metal");
  bx(L, [t[0], t[1] + 0.36, t[2]], [0.62, 0.1, 0.62], FER, "metal");
  bx(L, [t[0], t[1] + 0.48, t[2]], [0.3, 0.16, 0.3], FER, "metal");
}
export const TETES_LANT: V3[] = LANTERNES.map(([x, z]) => [x, yPont(z) + PONT.parapet + 1.55, z]);

/** Le vieux pont : tablier bombé, arche, parapets, poteaux des lanternes. */
function pont(L: Liste): void {
  const n = 24;
  const dz = (PONT.z1 - PONT.z0) / n;
  for (let i = 0; i < n; i++) {
    const z = PONT.z0 + (i + 0.5) * dz;
    const y = yPont(z);
    const pente = (yPont(z + dz / 2) - yPont(z - dz / 2)) / dz;
    const rx = -Math.atan(pente);
    const len = dz * Math.hypot(1, pente) + 0.04;
    // tablier (pavés sombres)
    bx(L, [0, y - 0.18, z], [2 * PONT.x - 0.7, 0.36, len], "#5A544E", "mat", [rx, 0, 0]);
    // tympans : de l'intrados de l'arche au tablier
    const dans = z > RIVIERE.z0 && z < RIVIERE.z1;
    const ya = dans ? RIVIERE.eau + 1.65 * Math.sin((PI * (z - RIVIERE.z0)) / (RIVIERE.z1 - RIVIERE.z0)) : -0.6;
    const yb = y - 0.3;
    if (yb > ya) bx(L, [0, (ya + yb) / 2, z], [2 * PONT.x, yb - ya, dz + 0.02], PIERRE[i % 4], "mat");
    // parapets
    for (const s of [-1, 1]) bx(L, [s * (PONT.x - 0.2), y + PONT.parapet / 2 - 0.1, z], [0.4, PONT.parapet + 0.2, len], PIERRE[(i + (s > 0 ? 1 : 2)) % 4], "mat", [rx, 0, 0]);
  }
  // couronnement des parapets (pierre plus claire)
  for (let i = 0; i < n; i++) {
    const z = PONT.z0 + (i + 0.5) * dz;
    const pente = (yPont(z + dz / 2) - yPont(z - dz / 2)) / dz;
    for (const s of [-1, 1]) bx(L, [s * (PONT.x - 0.2), yPont(z) + PONT.parapet + 0.05, z], [0.52, 0.12, dz * Math.hypot(1, pente) + 0.04], "#A89A86", "mat", [-Math.atan(pente), 0, 0]);
  }
  // avant-becs dans l'eau (piles de culée)
  for (const z of [RIVIERE.z0 + 0.4, RIVIERE.z1 - 0.4]) for (const s of [-1, 1]) bx(L, [s * (PONT.x + 0.3), RIVIERE.eau + 0.4, z], [0.6, 1.6, 0.8], "#6E6458", "mat");
  // poteaux des lanternes
  for (const [x, z] of LANTERNES) {
    const y = yPont(z) + PONT.parapet;
    cy(L, [x, y + 0.65, z], [0.12, 1.3, 0.12], FER, "metal");
    bx(L, [x, y + 1.95, z], [0.5, 0.08, 0.5], FER, "metal");
    bx(L, [x, y + 2.05, z], [0.24, 0.14, 0.24], FER, "metal");
    bx(L, [x, y + 1.15, z], [0.4, 0.08, 0.4], FER, "metal");
  }
}

/** Le clocher en haut de la rue (la cloche est dessinée à chaque image). */
export const CLOCHE: V3 = [CLOCHER[0], CLOCHER[1] + 17.2, CLOCHER[2]];
function clocher(L: Liste): void {
  const [x, y, z] = CLOCHER;
  bx(L, [x, y + 7.5, z], [5.2, 18, 5.2], "#8A7E6E", "mat");
  bx(L, [x, y + 15.9, z], [5.6, 0.4, 5.6], "#6E6458", "mat");
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [x + a * 2.2, y + 18.2, z + b * 2.2], [0.8, 4.2, 0.8], "#8A7E6E", "mat");
  bx(L, [x, y + 20.5, z], [5.6, 0.5, 5.6], "#6E6458", "mat");
  for (let k = 0; k < 5; k++) bx(L, [x, y + 21.1 + k * 0.9, z], [4.8 - k * 1.0, 0.9, 4.8 - k * 1.0], "#2E2C34", "lisse");
  cy(L, [x, y + 26.2, z], [0.12, 2.2, 0.12], FER, "metal");
  // horloge sans chiffres (disque clair, deux aiguilles)
  cy(L, [x, y + 13.2, z + 2.62], [2.0, 0.1, 2.0], "#E8E0CC", "lisse", [PI / 2, 0, 0]);
  bx(L, [x, y + 13.55, z + 2.7], [0.1, 0.8, 0.05], FER, "metal");
  bx(L, [x + 0.25, y + 13.2, z + 2.7], [0.6, 0.08, 0.05], FER, "metal", [0, 0, 0.3]);
  // le parvis
  bx(L, [x, y - 0.2, z + 1], [14, 0.4, 12], "#6E6862", "mat");
}

/** Panneau municipal sur deux poteaux : plaque émaillée (texture), face vers `ry`. */
function panneau(L: Liste, p: V3, ry: number, tex: THREE.Texture, l: number, h: number, haut: number): void {
  const M = tr(null, p, [0, ry, 0]);
  for (const s of [-1, 1]) {
    cy(L, [s * (l / 2 - 0.15), (haut + h / 2) / 2, -0.12], [0.14, haut + h / 2, 0.14], FER, "metal", undefined, M);
    cy(L, [s * (l / 2 - 0.15), haut + h / 2 + 0.12, -0.12], [0.22, 0.14, 0.22], "#B8964A", "metal", undefined, M);
  }
  bx(L, [0, haut, -0.12], [l + 0.12, h + 0.12, 0.1], "#1A2244", "lisse", undefined, M);
  pq(L, [0, haut, -0.04], [l, h], tex, { M, rug: 0.35 });
}

function arbre(L: Liste, p: V3, g: number, h = 4.2): void {
  bx(L, [p[0], p[1] + h * 0.3, p[2]], [0.34, h * 0.6, 0.34], "#3A2A22");
  const verts = ["#2E4A32", "#3A5636", "#28402C"];
  for (let i = 0; i < 4; i++) {
    const a = alea(g * 3 + i) * PI * 2;
    const r = 0.3 + alea(g * 5 + i) * 0.6;
    const s = 1.4 + alea(g * 7 + i) * 0.8;
    bx(L, [p[0] + Math.cos(a) * r, p[1] + h * 0.72 + (alea(g * 11 + i) - 0.3) * 0.9, p[2] + Math.sin(a) * r], [s, s * 0.85, s], verts[i % 3], "mat", [0, a, 0]);
  }
}
function cypres(L: Liste, p: V3, g: number): void {
  const h = 5 + alea(g) * 3;
  bx(L, [p[0], p[1] + h / 2, p[2]], [1.1, h, 1.1], "#1E3226", "mat", [0, alea(g * 3) * PI, 0]);
  bx(L, [p[0], p[1] + h + 0.5, p[2]], [0.6, 1.2, 0.6], "#1E3226", "mat");
}

// ================================================================== La ville (lieu 0)
function ville(): Liste {
  const L = liste();
  const aP = Math.atan(PENTE);
  // ---- la place et les quais (pavés), sous-sol de pierre
  bx(L, [0, -1.65, 9.7], [200, 2.7, 13.4], "#5E5850", "mat");
  pq(L, [0, 0, 9.7], [200, 13.4], texPave([34, 2.3]), { r: [-PI / 2, 0, 0], rug: 0.75 });
  // parapets des quais (de part et d'autre du pont)
  for (const s of [-1, 1]) {
    bx(L, [s * 51.3, 0.25, RIVIERE.z0 - 0.25], [97.4, 1.3, 0.5], "#7A7064", "mat");
    bx(L, [s * 51.3, 0.95, RIVIERE.z0 - 0.25], [97.4, 0.12, 0.62], "#A89A86", "mat");
    bx(L, [s * 51.3, 0.25, RIVIERE.z1 + 0.25], [97.4, 1.3, 0.5], "#7A7064", "mat");
    bx(L, [s * 51.3, 0.95, RIVIERE.z1 + 0.25], [97.4, 0.12, 0.62], "#A89A86", "mat");
  }
  // ---- la rivière (eau noire et lisse) et son lit
  bx(L, [0, RIVIERE.eau - 0.3, (RIVIERE.z0 + RIVIERE.z1) / 2], [200, 0.6, RIVIERE.z1 - RIVIERE.z0 + 0.4], "#0C1422", "lisse");
  // ---- la rive sud : quai, rangée de maisons basses tournées vers la rivière, arbres
  bx(L, [0, -1.65, 48], [200, 2.7, 44.8], "#5A544E", "mat");
  pq(L, [0, 0, 31], [200, 10.8], texPave([34, 1.9]), { r: [-PI / 2, 0, 0], rug: 0.75 });
  let g = 500;
  for (const s of [-1, 1]) {
    let x = 4.2;
    while (x < 60) {
      const w = 3.6 + alea(g * 1.7) * 1.8;
      const x0 = s > 0 ? x : -(x + w);
      maison(L, { r: -1, x0, x1: x0 + w, z: RIVE_SUD, y0: 0, h: 6.2 + Math.floor(alea(g * 2.9) * 2) * 1.6, p: 5.6, mur: ["#B8A88E", "#A88E78", "#C4B294", "#9A8A7A"][g % 4], toit: "#2B2D36", volet: ["#3E5A6E", "#5A3E3A", "#3E5E4A"][g % 3], gradins: alea(g * 5.3) > 0.5 }, -1, g);
      x += w + 0.06;
      g++;
    }
  }
  for (let i = 0; i < 10; i++) arbre(L, [(i % 2 ? 1 : -1) * (7 + i * 4.2), 0, 34.4], 300 + i, 4.6);
  // ---- la rue en pente (pavés), ses trottoirs ; dessous, la roche
  const zc = (RUE.z0 + RUE.z1) / 2;
  const len = (RUE.z0 - RUE.z1) / Math.cos(aP);
  const yc = PENTE * (RUE.z0 - zc);
  bx(L, [0, yc - 0.85, zc], [2 * RUE.trot, 1.1, len], "#4E4842", "mat", [aP, 0, 0]);
  pq(L, [0, yc, zc], [2 * RUE.x, len], texPave([1.2, 12.5]), { r: [-PI / 2 + aP, 0, 0], rug: 0.75 });
  for (const s of [-1, 1]) bx(L, [s * (RUE.x + RUE.trot) / 2, yc + 0.04, zc], [RUE.trot - RUE.x, 0.22, len], "#7E786E", "mat", [aP, 0, 0]);
  // ---- les rangées de maisons ; sous chaque rangée, sa terrasse de pierre ; au-delà, la colline et ses cyprès
  for (let r = 1; r < NB_RANGS + 2; r++) {
    const z = zRang(r);
    const y = baseRang(r);
    for (const s of [-1, 1]) {
      bx(L, [s * 47.5, y - 6.3, z - 2.1], [85, 12, 7.02], r % 2 ? "#5E5850" : "#58524A", "mat");
      if (r < NB_RANGS) for (let k = 0; k < 2; k++) cypres(L, [s * (40 + alea(r * 7 + k + (s > 0 ? 50 : 0)) * 30), y - 0.3, z - 1 - k * 3], r * 13 + k + (s > 0 ? 100 : 0));
    }
  }
  MAISONS.forEach((m, i) => maison(L, m, 1, i));
  cafe(L);
  maisonNarrateur(L);
  // ---- la colline au-dessus de la ville (derrière le clocher) et les collines lointaines
  bx(L, [0, CLOCHER[1] - 4, -96], [200, 8, 40], "#26322A", "mat");
  for (let i = 0; i < 9; i++) {
    const x = -96 + i * 24;
    bx(L, [x, CLOCHER[1] + 2 + alea(i) * 6, -125 - alea(i * 3) * 10], [30, 22 + alea(i * 5) * 12, 26], ["#1E2A24", "#24302A", "#1A261F"][i % 3], "mat", [0, alea(i * 7) * 0.6, 0]);
  }
  for (let i = 0; i < 14; i++) cypres(L, [-40 + i * 6.2 + alea(i) * 2, CLOCHER[1], -84 - alea(i * 3) * 8], 700 + i);
  clocher(L);
  pont(L);
  REVERBERES.forEach((_, i) => reverbereFixe(L, i));
  // ---- la place : panneau « RÈGLE N°10 », bancs, arbres, bornes
  panneau(L, PANNEAU10, RY_PANNEAU10, texRegle10(), 2.9, 1.98, 2.65);
  panneau(L, PANNEAU11, 0, texRegle11(), 3.2, 1.75, 2.4);
  for (const [x, z, ry] of [[-14, 12.6, 0], [-2.9, 13.2, 0.15], [16.5, 13.6, 0], [-17.5, 6.2, PI / 2]] as Array<[number, number, number]>) {
    const M = tr(null, [x, 0, z], [0, ry, 0]);
    bx(L, [0, 0.62, 0], [2.4, 0.1, 0.6], "#6A4A2E", "lisse", undefined, M);
    bx(L, [0, 1.05, -0.28], [2.4, 0.5, 0.08], "#6A4A2E", "lisse", undefined, M);
    for (const s of [-1, 1]) bx(L, [s * 1.0, 0.3, 0], [0.1, 0.6, 0.55], FER, "metal", undefined, M);
  }
  for (const [x, z, k] of [[-21, 13.8, 1], [21, 13.8, 2], [-28, 13.8, 3], [28, 13.8, 4], [-35, 13.8, 5], [35, 13.8, 6]] as Array<[number, number, number]>) arbre(L, [x, 0, z], k);
  for (const s of [-1, 1]) cy(L, [s * 3.1, 0.45, 14.2], [0.34, 0.9, 0.34], FER, "metal");
  return L;
}

// ================================================================== La bibliothèque (lieu 1)
function bibliotheque(): Liste {
  const L = liste();
  const { x: X, z: Z, h: Hh } = BIBLIO;
  bx(L, [0, -0.35, 0], [2 * X + 2, 0.6, 2 * Z + 2], "#2A1E16", "mat");
  pq(L, [0, 0, 0], [2 * X, 2 * Z], texParquet([6, 5], "#6A4428"), { r: [-PI / 2, 0, 0], rug: 0.55 });
  // murs : nord nu (crème) avec rayonnages à l'ouest ; est avec deux hautes fenêtres ; ouest et sud boisés
  mur(L, "x", -Z - 0.2, -X - 0.4, X + 0.4, Hh, 0.4, "#CDBF9E");
  mur(L, "z", X + 0.2, -Z, Z, Hh, 0.4, "#4A3222", [[-3.6, -2.0, 1.4, 4.6], [0.2, 1.8, 1.4, 4.6]]);
  mur(L, "z", -X - 0.2, -Z, Z, Hh, 0.4, "#4A3222");
  mur(L, "x", Z + 0.2, -X - 0.4, X + 0.4, Hh, 0.4, "#4A3222");
  // lambris du mur nord, plafond à poutres
  bx(L, [0, 0.55, -Z + 0.06], [2 * X, 1.1, 0.12], "#4A3222", "lisse");
  bx(L, [0, Hh + 0.2, 0], [2 * X + 1, 0.4, 2 * Z + 1], "#2E2018", "sans");
  for (let i = -3; i <= 3; i++) bx(L, [i * 2.2, Hh - 0.2, 0], [0.3, 0.4, 2 * Z], "#3A281C", "sans");
  // vitres des fenêtres (clair de lune), meneaux
  for (const zc of [-2.8, 1.0]) {
    bx(L, [X + 0.32, 3.0, zc], [0.06, 3.2, 1.6], "#7E96C8", "lum", undefined, null, 0.9);
    bx(L, [X + 0.1, 3.0, zc], [0.12, 3.2, 0.08], "#2E2018", "mat");
    bx(L, [X + 0.1, 3.4, zc], [0.12, 0.08, 1.6], "#2E2018", "mat");
  }
  // rayonnages : le long des murs ouest et est, au nord-ouest, et une étagère double au milieu
  const rayon = (M: M4, l: number, h: number, g: number) => {
    bx(L, [0, h / 2, 0], [l, h, 0.62], "#3E2A1C", "mat", undefined, M);
    for (let k = 0; k < 5; k++) {
      const y = 0.35 + k * ((h - 0.5) / 5);
      bx(L, [0, y, 0.34], [l, 0.06, 0.1], "#5A3E28", "lisse", undefined, M);
      pq(L, [0, y + (h - 0.5) / 10 + 0.02, 0.33], [l - 0.12, (h - 0.5) / 5 - 0.1], texLivres(g + k), { M, rug: 0.8 });
    }
  };
  for (let i = 0; i < 4; i++) rayon(tr(null, [-X + 0.35, 0, -4.2 + i * 2.6], [0, PI / 2, 0]), 2.5, 4.6, i * 5);
  rayon(tr(null, [-6.0, 0, -Z + 0.35]), 2.5, 4.6, 40);
  rayon(tr(null, [-3.5, 0, -Z + 0.35]), 2.4, 4.6, 45);
  rayon(tr(null, [X - 0.35, 0, 4.0], [0, -PI / 2, 0]), 3.2, 4.6, 50);
  rayon(tr(null, [5.0, 0, -3.6], [0, -PI / 2, 0]), 3.0, 3.6, 60);
  rayon(tr(null, [5.0, 0, -3.6], [0, PI / 2, 0]), 3.0, 3.6, 66);
  // la table de lecture, sa lampe verte, un livre ouvert, la chaise de Sacha
  const [tx, , tz] = TABLE_B;
  bx(L, [tx, 1.14, tz], [2.6, 0.1, 1.3], "#5A3A22", "lisse");
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [tx + a * 1.15, 0.55, tz + b * 0.5], [0.12, 1.1, 0.12], "#4A2E1C", "lisse");
  cy(L, [tx - 0.8, 1.22, tz - 0.35], [0.36, 0.06, 0.36], "#B8964A", "metal");
  cy(L, [tx - 0.8, 1.5, tz - 0.35], [0.05, 0.56, 0.05], "#B8964A", "metal");
  bx(L, [tx - 0.8, 1.82, tz - 0.3], [0.72, 0.16, 0.3], "#1E6A44", "lisse", [0.25, 0, 0]);
  bx(L, [tx - 0.8, 1.74, tz - 0.26], [0.56, 0.04, 0.2], "#FFE6A8", "lum", undefined, null, 2.2);
  bx(L, [tx - 0.17, 1.21, tz + 0.25], [0.42, 0.04, 0.55], "#F2EAD6", "mat", [0, 0, 0.08]);
  bx(L, [tx + 0.25, 1.21, tz + 0.25], [0.42, 0.04, 0.55], "#F2EAD6", "mat", [0, 0, -0.08]);
  bx(L, [tx + 0.04, 1.19, tz + 0.25], [0.9, 0.03, 0.6], "#6A2A2A", "mat");
  bx(L, [tx, 0.6, tz + 1.05], [0.6, 0.07, 0.55], "#4A2E1C", "lisse");
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [tx + a * 0.25, 0.3, tz + 1.05 + b * 0.22], [0.06, 0.6, 0.06], "#4A2E1C", "lisse");
  // piles de livres, globe, tapis, chariot
  for (let i = 0; i < 3; i++) bx(L, [tx + 0.95, 1.25 + i * 0.1, tz - 0.3], [0.5 - i * 0.04, 0.1, 0.36], ["#6A2A2A", "#2A4A6A", "#4A6A2A"][i], "mat", [0, i * 0.3, 0]);
  bx(L, [0.6, 0.02, 1.4], [5.0, 0.04, 3.4], "#5A2228", "mat");
  bx(L, [0.6, 0.04, 1.4], [4.6, 0.02, 3.0], "#7A3A30", "mat");
  // le comptoir de la bibliothécaire (sud-est)
  bx(L, [4.6, 0.6, 3.6], [3.0, 1.2, 0.9], "#4A3222", "lisse");
  bx(L, [4.6, 1.24, 3.6], [3.2, 0.08, 1.1], "#5A3A22", "lisse");
  for (let i = 0; i < 4; i++) bx(L, [3.6 + i * 0.5, 1.4 + (i % 2) * 0.06, 3.5], [0.4, 0.24 + (i % 2) * 0.12, 0.3], ["#7A3A2A", "#2A4A5A", "#6A5A2A", "#3A2A4A"][i], "mat");
  return L;
}

// ================================================================== La maison (lieu 2)
export const POSTITS: Array<{ p: V3; ry: number; t: string; s: number }> = [];
function interieur(): Liste {
  const L = liste();
  const { x: X, z: Z, h: Hh } = MAISON_I;
  bx(L, [0, -0.35, 0], [2 * X + 2, 0.6, 2 * Z + 2], "#2A1E16", "mat");
  pq(L, [0, 0, 0], [2 * X, 2 * Z], texParquet([5, 4], "#9A6E46"), { r: [-PI / 2, 0, 0], rug: 0.5 });
  const pp = "#D8C9A4";
  // murs : nord (fenêtre), est (porte d'entrée), ouest (cuisine), sud
  mur(L, "x", -Z - 0.2, -X - 0.4, X + 0.4, Hh, 0.4, pp, [[-1.0, 0.8, 1.3, 3.2]]);
  mur(L, "z", X + 0.2, -Z, Z, Hh, 0.4, pp, [[0.8, 2.0, 0, 2.4]]);
  mur(L, "z", -X - 0.2, -Z, Z, Hh, 0.4, pp);
  mur(L, "x", Z + 0.2, -X - 0.4, X + 0.4, Hh, 0.4, pp, [[-3.0, -1.4, 1.3, 3.2]]);
  for (const [p, s, ry] of [[[0, Hh / 2, -Z + 0.02], [2 * X, Hh], 0], [[-X + 0.02, Hh / 2, 0], [2 * Z, Hh], PI / 2]] as Array<[V3, [number, number], number]>) pq(L, p, s, texPapierPeint("#D8C9A4", "#A08A5E"), { r: [0, ry, 0], rug: 0.9 });
  bx(L, [0, 0.12, -Z + 0.06], [2 * X, 0.24, 0.12], "#F2EAD8", "lisse");
  bx(L, [0, Hh + 0.2, 0], [2 * X + 1, 0.4, 2 * Z + 1], "#EDE4D2", "sans");
  // fenêtre nord : croisillons, rideaux
  bx(L, [-0.1, 2.25, -Z - 0.05], [0.08, 1.9, 0.1], "#F2EAD8", "lisse");
  bx(L, [-0.1, 2.25, -Z - 0.05], [1.8, 0.08, 0.1], "#F2EAD8", "lisse");
  bx(L, [-0.1, 1.24, -Z + 0.12], [2.1, 0.08, 0.3], "#F2EAD8", "lisse");
  for (const s of [-1, 1]) bx(L, [-0.1 + s * 1.15, 2.4, -Z + 0.2], [0.4, 2.6, 0.08], "#C86A5A", "mat");
  // porte d'entrée (ouverte vers le couloir chaud)
  bx(L, [X + 0.2, 1.2, 0.8 - 0.06], [0.5, 2.4, 0.12], "#F2EAD8", "lisse");
  bx(L, [X + 0.2, 1.2, 2.0 + 0.06], [0.5, 2.4, 0.12], "#F2EAD8", "lisse");
  bx(L, [X + 0.75, 1.2, 1.4], [0.06, 2.4, 1.2], "#FFD9A0", "lum", undefined, null, 1.3);
  bx(L, [X - 0.35, 1.2, 2.05], [0.08, 2.3, 1.1], "#8A5A3A", "lisse", [0, -1.1, 0]);
  // la cuisine (mur ouest) : plans de travail, placards, évier, cuisinière, frigo
  bx(L, [-X + 0.4, 0.55, -1.2], [0.8, 1.1, 5.4], "#5E7E8A", "lisse");
  bx(L, [-X + 0.4, 1.14, -1.2], [0.9, 0.08, 5.5], "#E6DED0", "lisse");
  bx(L, [-X + 0.25, 2.7, -1.2], [0.5, 1.2, 5.4], "#5E7E8A", "lisse");
  for (let i = 0; i < 4; i++) bx(L, [-X + 0.52, 2.7, -3.4 + i * 1.35], [0.04, 1.0, 1.1], "#6E8E9A", "lisse");
  bx(L, [-X + 0.45, 1.16, -2.4], [0.6, 0.06, 0.9], "#8E969E", "metal");
  bx(L, [-X + 0.4, 0.6, 0.3], [0.82, 1.2, 0.8], "#E8E4DC", "lisse");
  for (const dz of [-0.2, 0.2]) cy(L, [-X + 0.4, 1.22, 0.3 + dz], [0.26, 0.03, 0.26], "#2A2A2A", "lisse");
  bx(L, [-X + 0.45, 1.05, -4.4], [0.9, 2.1, 0.9], "#E8E4DC", "lisse");
  bx(L, [-X + 0.92, 1.2, -4.1], [0.05, 0.5, 0.06], "#8E969E", "metal");
  // la table de la cuisine et ses chaises, une tasse, un pot de fleurs
  const [tx, , tz] = TABLE_M;
  bx(L, [tx, 1.12, tz], [1.8, 0.08, 1.2], "#B88A5A", "lisse");
  for (const a of [-1, 1]) for (const b of [-1, 1]) bx(L, [tx + a * 0.8, 0.54, tz + b * 0.5], [0.09, 1.08, 0.09], "#8A5E3A", "lisse");
  bx(L, [tx, 1.17, tz], [1.4, 0.02, 0.9], "#E8D8B8", "mat");
  for (const s of [-1, 1]) {
    bx(L, [tx + s * 1.25, 0.6, tz], [0.5, 0.06, 0.5], "#8A5E3A", "lisse");
    bx(L, [tx + s * 1.5, 0.98, tz], [0.06, 0.75, 0.5], "#8A5E3A", "lisse");
  }
  cy(L, [tx + 0.3, 1.25, tz - 0.1], [0.25, 0.22, 0.25], "#3E6E8E", "mat");
  bx(L, [tx + 0.3, 1.45, tz - 0.1], [0.4, 0.3, 0.4], "#E8C84A", "mat", [0, 0.5, 0]);
  // la commode (quatre tiroirs dessinés à chaque image), le miroir, la petite lampe
  const [cx0, , cz0] = COMMODE;
  bx(L, [cx0, 0.7, cz0 - 0.08], [2.0, 1.4, 0.45], "#7A4E2E", "lisse");
  bx(L, [cx0, 1.43, cz0], [2.1, 0.06, 0.66], "#8A5E3A", "lisse");
  for (const a of [-1, 1]) bx(L, [cx0 + a * 0.95, 0.06, cz0 + 0.2], [0.1, 0.12, 0.1], "#5A3A22", "lisse");
  bx(L, [cx0, 2.55, -Z + 0.1], [1.3, 1.6, 0.08], "#B8964A", "metal");
  bx(L, [cx0, 2.55, -Z + 0.16], [1.1, 1.4, 0.04], "#A8B8C8", "metal");
  cy(L, [cx0 + 0.75, 1.5, cz0 - 0.05], [0.2, 0.1, 0.2], "#B8964A", "metal");
  cy(L, [cx0 + 0.75, 1.72, cz0 - 0.05], [0.04, 0.4, 0.04], "#B8964A", "metal");
  cy(L, [cx0 + 0.75, 2.02, cz0 - 0.05], [0.42, 0.3, 0.42], "#F2E2C0", "lum", undefined, null, 1.6);
  // cadre photo, horloge murale (sans chiffres)
  bx(L, [cx0 - 0.6, 1.62, cz0 - 0.1], [0.36, 0.3, 0.05], "#3A2A22", "lisse", [-0.2, 0, 0]);
  cy(L, [-3.6, 3.3, -Z + 0.1], [0.7, 0.06, 0.7], "#F2EAD8", "lisse", [PI / 2, 0, 0]);
  // un fauteuil près de la fenêtre, tapis
  bx(L, [1.2, 0.02, 0.6], [3.4, 0.04, 2.4], "#5A6A8A", "mat");
  bx(L, [4.5, 0.4, -1.4], [1.2, 0.8, 1.1], "#8A4A4A", "mat");
  bx(L, [4.5, 1.1, -1.9], [1.2, 0.9, 0.25], "#8A4A4A", "mat");
  // post-it partout (l'aide-mémoire)
  POSTITS.length = 0;
  const P = (p: V3, ry: number, t: string, s = 0.42) => POSTITS.push({ p, ry, t, s });
  P([-X + 0.56, 2.9, -2.9], PI / 2, "SEL");
  P([-X + 0.56, 2.6, -1.6], PI / 2, "THÉ");
  P([-X + 0.56, 2.9, -0.3], PI / 2, "TASSES");
  P([-X + 0.95, 1.45, -4.3], PI / 2, "TON FILS = SACHA", 0.6);
  P([-X + 0.95, 0.85, -4.25], PI / 2, "LAIT");
  P([cx0 - 0.42, 2.95, -Z + 0.22], 0, "TON FILS = SACHA", 0.5);
  P([cx0 + 0.45, 2.1, -Z + 0.22], 0, "CLÉS");
  P([cx0 + 0.42, 3.05, -Z + 0.22], 0, "LUNETTES");
  P([X - 0.06, 1.7, 2.35], -PI / 2, "PORTE");
  P([-0.1, 1.45, -Z + 0.22], 0, "FENÊTRE");
  P([tx - 0.4, 1.19, tz + 0.2], 0, "MANGER");
  for (const q of POSTITS) {
    const flat = q.t === "MANGER";
    pq(L, q.p, [q.s, q.s], texPostit(q.t, q.t.includes("SACHA") ? "#F7B8C8" : "#F7E05A"), { r: flat ? [-PI / 2, 0, 0.2] : [0, q.ry, (alea(q.p[0] * 3 + q.p[2]) - 0.5) * 0.2], rug: 0.9 });
  }
  return L;
}

const cache = new Map<number, Liste>();
/** Décor fixe d'un lieu (construit une fois). */
export function decor(lieu: number): Liste {
  let L = cache.get(lieu);
  if (!L) {
    L = lieu === 1 ? bibliotheque() : lieu === 2 ? interieur() : ville();
    cache.set(lieu, L);
  }
  return L;
}
/** Toutes les fenêtres de la ville. */
export function fenetres(): Fen[] {
  decor(0);
  return FEN;
}

// ================================================================== Ce qui s'anime
const CHAUDES = ["#FFC46A", "#FFD08A", "#FFB85C", "#FFCB78", "#FFDDA0"];
/** Éléments animés du lieu à l'instant T (`fb` = souvenir). */
export function anime(d: DonneesP, T: number, lieu: number, fb: boolean, cam: V3): Liste {
  const L = liste();
  const e = E(d);
  if (lieu === 0) {
    decor(0);
    // fenêtres
    for (const f of FEN) {
      const k = fenetre(d, T, f.i, f.w, fb);
      if (k > 0.02) bx(L, f.lp, [f.l, f.h, 0.08], CHAUDES[f.i % CHAUDES.length], "lum", undefined, f.M, Math.round((1.15 + 0.7 * alea(f.i * 1.7)) * k * 10) / 10);
      else bx(L, f.lp, [f.l, f.h, 0.08], "#1A2234", "lisse", undefined, f.M);
    }
    // vitrine du café
    const gk = guirlande(d, T, fb);
    for (const v of VITRES) bx(L, v.p, v.s, gk > 0.05 ? "#FFC27A" : "#141A26", gk > 0.05 ? "lum" : "lisse", undefined, null, 1.3 * gk);
    for (let i = 0; i < AMPOULES.length; i++) {
      const p = AMPOULES[i];
      const on = gk > 0.05;
      bx(L, p, [0.13, 0.16, 0.13], on ? "#FFE0A0" : "#C8C0B0", on ? "lum" : "lisse", undefined, null, (2.4 + 0.5 * alea(i)) * gk);
    }
    // réverbères et lanternes (verre + halo)
    TETES_REV.forEach((p, i) => {
      const k = reverbere(d, T, i) * (fb ? 1 : 1);
      bx(L, p, [0.42, 0.52, 0.42], k > 0.05 ? "#FFD49A" : "#D8D2C4", k > 0.05 ? "lum" : "lisse", undefined, null, 2.6 * k);
      if (k > 0.05) halo(L, p, 1.6, 0.35 * Math.min(1, k), cam);
    });
    TETES_LANT.forEach((p, i) => {
      const k = lanterne(d, T, i);
      bx(L, p, [0.36, 0.5, 0.36], k > 0.05 ? "#FFC878" : "#D8D2C4", k > 0.05 ? "lum" : "lisse", undefined, null, 2.8 * k);
      if (k > 0.05) {
        halo(L, p, 1.5, 0.4 * Math.min(1, k), cam);
        // reflet sur l'eau noire
        const rx = p[0] * 1.6;
        pq(L, [rx, RIVIERE.eau + 0.05, p[2]], [0.9, 3.4], texHalo(), { r: [-PI / 2, 0, 0], brut: Math.round(0.3 * Math.min(1, k) * 10) / 10, additif: true });
      }
    });
    // la porte de la maison (s'ouvre vers le perron) et la lumière de l'entrée ; l'applique
    const po = porte(d, T, fb);
    const px = PORTE[0];
    if (po > 0.02) bx(L, [px, 1.76, MAISON.z + 0.05], [1.1, 2.2, 0.04], "#FFCF8A", "lum", undefined, null, 1.6 * po);
    const H = tr(null, [px - 0.55, 0.66, MAISON.z + 0.12], [0, -1.6 * po, 0]);
    bx(L, [0.55, 1.1, 0], [1.08, 2.2, 0.1], "#3E5E4A", "lisse", undefined, H);
    bx(L, [0.92, 1.1, 0.08], [0.08, 0.08, 0.1], "#B8964A", "metal", undefined, H);
    const nuit = T > e.soleil + 0.6 || fb;
    bx(L, [px, 3.55, MAISON.z + 0.35], [0.3, 0.42, 0.3], nuit ? "#FFD49A" : "#D8D2C4", nuit ? "lum" : "lisse", undefined, null, 2.2);
    if (nuit) halo(L, [px, 3.55, MAISON.z + 0.45], 1.0, 0.25, cam);
    // la cloche du clocher (se balance au coucher du soleil)
    const Cm = tr(null, CLOCHE, [cloche(d, T), 0, 0]);
    cy(L, [0, -0.9, 0], [1.5, 1.6, 1.5], "#B8964A", "metal", undefined, Cm);
    cy(L, [0, -0.1, 0], [0.9, 0.3, 0.9], "#B8964A", "metal", undefined, Cm);
    bx(L, [0, 0.2, 0], [2.6, 0.2, 0.25], "#3A2A22", "mat", undefined, Cm);
    // le couffin posé devant la porte (souvenir)
    const c = fb ? couffinPose(d, T) : null;
    if (c && T < e.eleve + 0.45) couffin(L, tr(null, c.p, [0, c.ry, 0]), true);
    else if (c) couffin(L, tr(null, COUFFIN, [0, 0, 0]), false);
  }
  if (lieu === 1) {
    // les ombres sur le mur nu : la mère, puis la jeune femme qui sort de derrière elle
    const o = ombres(d, T);
    const [x, y, z] = MUR_OMBRES;
    if (o.jeune > 0.02) pq(L, [x + o.dx, y, z - 0.02], [1.75, 3.5], texOmbre("jeune"), { alpha: true, opac: Math.round(0.85 * o.jeune * 10) / 10, rug: 1 });
    if (o.mere > 0.02) pq(L, [x, y - 0.1, z + 0.02], [1.75, 3.5], texOmbre("mere"), { alpha: true, opac: Math.round(0.9 * o.mere * 10) / 10, rug: 1 });
  }
  if (lieu === 2) {
    const [cx0, , cz0] = COMMODE;
    tiroirs(d, T).forEach((k, i) => {
      const y = 0.25 + i * 0.32;
      const zz = cz0 + 0.18 + 0.45 * k;
      bx(L, [cx0, y, zz], [1.84, 0.27, 0.1], "#8A5E3A", "lisse");
      bx(L, [cx0, y, zz + 0.07], [0.3, 0.05, 0.05], "#B8964A", "metal");
      if (k > 0.05) {
        bx(L, [cx0, y - 0.1, zz - 0.25], [1.8, 0.04, 0.5], "#6A4428", "mat");
        for (const s of [-1, 1]) bx(L, [cx0 + s * 0.88, y - 0.02, zz - 0.25], [0.04, 0.2, 0.5], "#6A4428", "mat");
      }
    });
    for (const p of papiers(d, T)) bx(L, p.p, [0.32, 0.012, 0.42], p.c, "mat", p.r);
  }
  return L;
}
/** Halo additif (bloom) tourné vers la caméra ; grossit un peu avec la distance pour rester lisible. */
function halo(L: Liste, p: V3, s0: number, f: number, cam: V3): void {
  const dist = Math.hypot(p[0] - cam[0], p[1] - cam[1], p[2] - cam[2]);
  const s = s0 * (0.6 + 0.012 * dist);
  const ry = Math.atan2(cam[0] - p[0], cam[2] - p[2]);
  const rx = -Math.atan2(cam[1] - p[1], Math.hypot(cam[0] - p[0], cam[2] - p[2]));
  const q = Math.round(f * 10) / 10;
  if (q > 0) pq(L, p, [s, s], texHalo(), { r: [rx, ry, 0], brut: q, additif: true });
}

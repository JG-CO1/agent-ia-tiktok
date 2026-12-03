/**
 * « Reggae » — décors fixes en blocs (ombrage cuit par face), cinq lieux éloignés de plus de 400 unités :
 *   RUE       (0, 0, 0)     ville tropicale de fin d'après-midi : rue (z de +84 à -8) bordée de maisons cubiques jaune/vert/rouge/turquoise,
 *                           toits plats, palmiers, guirlandes de fanions rouge-jaune-vert, panneau « TRISTE = REGGAE OBLIGATOIRE » (z = 26),
 *                           enceintes ; place centrale ronde (centre (0, 0, -42), rayon 30) : mât à fanions, quatre enceintes géantes
 *   MAISON    (600, 0, 0)   maison jaune (façade z = 0, vers +z), véranda, enceinte sur la véranda, jardin tropical, clôture (z = 9,3), route (z = 14)
 *   PLUIE     (-600, 0, 0)  rue sombre sous la pluie (axe z), immeubles gris-bleu, boutique fermée, ruelle à droite (z de -18 à -10), lampadaires
 *   ESCALIER  (0, 0, 600)   escalier de béton froid qui monte vers +z (22 marches de 0,5 × 0,9), palier bas (z de -1 à 4), porte métallique
 *                           de la station de radio (z = -1), lumière verte
 *   SALLE     (0, 0, -600)  salle souterraine : sol violet sombre, estrade du DJ (z de -22 à -6, y = 1,4), mur de LED (z = -34), piliers, ferme de
 *                           projecteurs, palier d'entrée (z de 50 à 66, y = 4) et marches vers le sol (z de 42 à 50), porte (z = 66)
 * Repères : un adulte mesure ≈ 2,8 unités (tête à 2,4).
 */
import * as THREE from "three";
import { Batisseur, versMonde, type V3 } from "../../geo";

export const RUE: V3 = [0, 0, 0];
export const MAISON: V3 = [600, 0, 0];
export const PLUIE: V3 = [-600, 0, 0];
export const ESCALIER: V3 = [0, 0, 600];
export const SALLE: V3 = [0, 0, -600];
const at = (o: V3) => (p: V3): V3 => [o[0] + p[0], o[1] + p[1], o[2] + p[2]];
export const ru = at(RUE);
export const mz = at(MAISON);
export const pl = at(PLUIE);
export const es = at(ESCALIER);
export const sa = at(SALLE);

export const ROUGE = "#E2231A";
export const JAUNE = "#FFD21F";
export const VERT = "#1FA64A";
const RASTA = [ROUGE, JAUNE, VERT];
const MURS = ["#F6C542", "#2FAF58", "#E2452F", "#22BDB4", "#F28A2B", "#E2578E", "#3C86DA", "#B8D83A"];

const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
/** Couleur assombrie (k < 1) ou éclaircie (k > 1). */
export function sh(hex: string, k: number): string {
  const n = parseInt(hex.slice(1), 16);
  const f = (v: number) => Math.max(0, Math.min(255, Math.round(v * k)));
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("")}`;
}

// ------------------------------------------------------------------ Pièces communes
/** Fenêtre de façade (plan z = 0, tournée vers +z) : cadre blanc, vitre (bleue ou allumée), croisillon, volets, appui. */
function fenetre(b: Batisseur, L: Batisseur, x: number, y: number, lit: boolean, volet: string, w = 2.0, h = 2.3) {
  ext(b, x - w / 2 - 0.18, x + w / 2 + 0.18, y - 0.18, y + h + 0.18, 0, 0.14, "#F4EEDD");
  if (lit) ext(L, x - w / 2, x + w / 2, y, y + h, 0.1, 0.2, "#FFD27A", 0.95);
  else ext(b, x - w / 2, x + w / 2, y, y + h, 0.1, 0.2, "#2D5E78");
  ext(b, x - 0.05, x + 0.05, y, y + h, 0.18, 0.26, "#F4EEDD");
  ext(b, x - w / 2, x + w / 2, y + h * 0.5 - 0.05, y + h * 0.5 + 0.05, 0.18, 0.26, "#F4EEDD");
  ext(b, x - w / 2 - 0.82, x - w / 2 - 0.2, y - 0.1, y + h + 0.1, 0, 0.22, volet);
  ext(b, x + w / 2 + 0.2, x + w / 2 + 0.82, y - 0.1, y + h + 0.1, 0, 0.22, volet);
  ext(b, x - w / 2 - 0.3, x + w / 2 + 0.3, y - 0.34, y - 0.18, 0, 0.55, "#EDE3CC");
}

/**
 * Maison cubique (repère local : façade en z = 0 tournée vers +z, corps vers -z, x centré) : corps, soubassement, acrotère, bande rasta,
 * fenêtres à volets, porte avec auvent rayé, balcon, petit édicule sur le toit.
 */
export function immeuble(b: Batisseur, L: Batisseur, w: number, h: number, d: number, c: string, seed: number, simple = false, porteX?: number) {
  ext(b, -w / 2, w / 2, 0, h, -d, 0, c);
  ext(b, -w / 2 - 0.04, w / 2 + 0.04, 0, 0.9, -d - 0.04, 0.1, sh(c, 0.7));
  ext(b, -w / 2 - 0.25, w / 2 + 0.25, h, h + 0.8, -d - 0.25, 0.3, sh(c, 1.18));
  if (simple) {
    const n = Math.max(2, Math.floor(w / 4.6));
    for (let f = 0; 5 + f * 4.4 < h - 1.5; f++) for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      fenetre(b, L, x, 3 + f * 4.4, alea(seed * 7 + f * 3 + i) < 0.28, RASTA[(i + f + seed) % 3], 1.8, 2.1);
    }
    return;
  }
  for (let k = 0; k < 3; k++) ext(b, -w / 2, w / 2, h - 1.9 + k * 0.38, h - 1.9 + k * 0.38 + 0.3, 0, 0.07, RASTA[k]);
  const xd = porteX ?? (seed % 2 ? -1 : 1) * (w / 4);
  const n = Math.max(2, Math.floor(w / 4.6));
  const etages = Math.max(1, Math.floor((h - 2.4) / 4.3));
  for (let f = 0; f < etages; f++) {
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n;
      if (f === 0 && Math.abs(x - xd) < 2.6) continue;
      const lit = alea(seed * 13 + f * 5 + i * 3) < 0.3;
      fenetre(b, L, x, 2.2 + f * 4.3, lit, RASTA[(seed + i + f) % 3] === c ? "#1F4E8C" : RASTA[(seed + i + f) % 3]);
    }
  }
  // porte et auvent rayé
  ext(b, xd - 1.25, xd + 1.25, 0, 3.5, 0, 0.16, "#F4EEDD");
  ext(b, xd - 1.0, xd + 1.0, 0, 3.3, 0.1, 0.24, seed % 3 === 0 ? "#1E8F4A" : seed % 3 === 1 ? "#C8352A" : "#2C5FA8");
  ext(b, xd + 0.55, xd + 0.75, 1.5, 1.8, 0.24, 0.34, "#FFD21F");
  ext(b, xd - 1.6, xd + 1.6, 0, 0.3, 0, 1.4, "#CFC4AA");
  for (let k = 0; k < 6; k++) ext(b, xd - 1.8 + k * 0.6, xd - 1.2 + k * 0.6, 3.7 - k * 0.0, 3.95, 0, 1.7, RASTA[k % 3]);
  // balcon à l'étage
  if (etages > 1 && seed % 2 === 0) {
    const xb = -xd * 0.9;
    ext(b, xb - 1.9, xb + 1.9, 6.35, 6.6, 0, 1.3, "#EDE3CC");
    for (let k = 0; k < 7; k++) ext(b, xb - 1.85 + k * 0.62, xb - 1.75 + k * 0.62, 6.6, 7.5, 1.1, 1.2, "#F4EEDD");
    ext(b, xb - 1.9, xb + 1.9, 7.5, 7.62, 1.05, 1.25, "#F4EEDD");
  }
  // toit : réservoir ou antenne
  if (seed % 3 === 0) {
    ext(b, w / 4 - 1.1, w / 4 + 1.1, h + 0.8, h + 2.6, -d / 2 - 1, -d / 2 + 1, "#B8B2A4");
    ext(b, w / 4 - 1.2, w / 4 + 1.2, h + 2.6, h + 2.9, -d / 2 - 1.1, -d / 2 + 1.1, "#8F8A7E");
  } else if (seed % 3 === 1) {
    ext(b, -w / 4 - 0.05, -w / 4 + 0.05, h + 0.8, h + 4.4, -d / 2, -d / 2 + 0.1, "#5C5C66");
    ext(b, -w / 4 - 0.9, -w / 4 + 0.9, h + 3.4, h + 3.5, -d / 2, -d / 2 + 0.1, "#5C5C66");
  }
}

/** Palmier : tronc conique à anneaux, couronne de palmes retombantes, noix de coco. */
export function palmier(b: Batisseur, x: number, z: number, h: number, seed: number) {
  b.cylindre([x, 0, z], 0.5, h, "#8B6A44", 7, 0.3);
  for (let y = 0.8; y < h; y += 0.9) ext(b, x - 0.42 + (y / h) * 0.14, x + 0.42 - (y / h) * 0.14, y, y + 0.12, z - 0.42 + (y / h) * 0.14, z + 0.42 - (y / h) * 0.14, "#6F5233");
  const top: V3 = [x, h, z];
  const n = 9;
  for (let k = 0; k < n; k++) {
    const phi = (k / n) * Math.PI * 2 + alea(seed + k) * 0.4;
    const L = 3.6 + alea(seed * 3 + k) * 1.2;
    const d: V3 = [Math.cos(phi), 0, -Math.sin(phi)];
    const col = ["#2E9A3A", "#3FB04A", "#278A33"][k % 3];
    b.boite([top[0] + d[0] * L * 0.46, top[1] - 0.15, top[2] + d[2] * L * 0.46], [L * 0.95, 0.14, 1.15], col, [0, phi, -0.28]);
    b.boite([top[0] + d[0] * L * 0.9, top[1] - 1.0, top[2] + d[2] * L * 0.9], [L * 0.55, 0.12, 0.8], col, [0, phi, -0.78]);
  }
  b.boule([x + 0.35, h - 0.5, z + 0.2], [0.34, 0.34, 0.34], "#6B4A22", 0);
  b.boule([x - 0.3, h - 0.55, z - 0.25], [0.32, 0.32, 0.32], "#6B4A22", 0);
}

/** Plante à grandes feuilles (bananier) : tige courte et larges feuilles ouvertes. */
function bananier(b: Batisseur, x: number, z: number, seed: number) {
  b.cylindre([x, 0, z], 0.28, 2.6, "#7FAE3A", 6, 0.22);
  for (let k = 0; k < 7; k++) {
    const phi = (k / 7) * Math.PI * 2 + alea(seed + k) * 0.5;
    const d: V3 = [Math.cos(phi), 0, -Math.sin(phi)];
    b.boite([x + d[0] * 1.5, 2.9 - (k % 2) * 0.35, z + d[2] * 1.5], [3.0, 0.1, 1.2], k % 2 ? "#3FA23A" : "#56B843", [0, phi, -0.4 - (k % 3) * 0.12]);
  }
}

/** Buisson fleuri (hibiscus) : boules vertes semées de fleurs rouges, roses ou jaunes. */
function buisson(b: Batisseur, x: number, z: number, r: number, seed: number) {
  b.boule([x, r * 0.7, z], [r, r * 0.75, r], "#2F9A3E", 1);
  for (let k = 0; k < 7; k++) {
    const a = alea(seed + k) * Math.PI * 2;
    const y = r * (0.6 + alea(seed + k + 9) * 0.6);
    b.boite([x + Math.sin(a) * r * 0.85, y, z + Math.cos(a) * r * 0.85], [0.42, 0.42, 0.42], ["#FF3B4E", "#FF6EA8", "#FFD21F", "#FF8A3D"][k % 4], [0.3 * k, a, 0.2 * k], 1.25);
  }
}

/** Guirlande de fanions (rouge, jaune, vert) tendue de `a` à `c` avec un affaissement `sag`. */
export function guirlande(b: Batisseur, a: V3, c: V3, sag: number, pas = 1.15, hauteur = 1.0) {
  const n = Math.max(2, Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / pas));
  const pt = (u: number): V3 => [a[0] + (c[0] - a[0]) * u, a[1] + (c[1] - a[1]) * u - sag * 4 * u * (1 - u), a[2] + (c[2] - a[2]) * u];
  const dh = Math.hypot(c[0] - a[0], c[2] - a[2]) || 1;
  const dir: V3 = [(c[0] - a[0]) / dh, 0, (c[2] - a[2]) / dh];
  const fl = (p: V3, q: V3, r: V3, col: string) => {
    b.quad(p, q, r, r, col, 1.15);
    b.quad(r, q, p, p, col, 1.15);
  };
  for (let i = 0; i < n; i++) {
    const p0 = pt(i / n);
    const p1 = pt((i + 1) / n);
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dz = p1[2] - p0[2];
    b.boite([(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], [Math.hypot(dx, dy, dz), 0.09, 0.09], "#2A2622", [0, Math.atan2(-dz, dx), Math.atan2(dy, Math.hypot(dx, dz))]);
    const m = pt((i + 0.5) / n);
    const h = hauteur * (0.9 + alea(i) * 0.2);
    fl([m[0] - dir[0] * 0.5, m[1], m[2] - dir[2] * 0.5], [m[0] + dir[0] * 0.5, m[1], m[2] + dir[2] * 0.5], [m[0], m[1] - h, m[2]], RASTA[i % 3]);
  }
}

/** Enceinte géante (repère local : face avant vers +z) : trois caissons empilés, grands haut-parleurs en blocs, pavillon, liserés rasta. */
export type Woofer = { p: V3; r: number; ry: number };
export function pile(b: Batisseur, o: V3, ry: number, w = 7, h3 = 4.6, d = 5, n = 3): Woofer[] {
  const out: Woofer[] = [];
  b.dans(o, ry, () => {
    for (let k = 0; k < n; k++) {
      const y0 = k * h3;
      ext(b, -w / 2, w / 2, y0, y0 + h3, -d, 0, k % 2 ? "#1D1D24" : "#232329");
      ext(b, -w / 2 - 0.08, w / 2 + 0.08, y0, y0 + 0.25, -d - 0.08, 0.1, "#0E0E12");
      ext(b, -w / 2, w / 2, y0 + h3 - 0.12, y0 + h3, 0.0, 0.14, RASTA[k % 3]);
      const cy = y0 + h3 * 0.5;
      const R = Math.min(w, h3) * 0.4;
      ext(b, -R - 0.3, R + 0.3, cy - R - 0.3, cy + R + 0.3, 0, 0.2, "#101014");
      ext(b, -R, R, cy - R, cy + R, 0.2, 0.34, "#2A2A32");
      ext(b, -R * 0.78, R * 0.78, cy - R * 0.78, cy + R * 0.78, 0.34, 0.46, "#0A0A0E");
      ext(b, -R * 0.4, R * 0.4, cy - R * 0.4, cy + R * 0.4, 0.46, 0.6, "#FF8A2A", 1.1);
      out.push({ p: [0, cy, 0.62], r: R * 0.4, ry });
    }
    ext(b, -w * 0.38, w * 0.38, n * h3, n * h3 + 1.5, -d * 0.7, -0.2, "#17171C");
    ext(b, -w * 0.3, w * 0.3, n * h3 + 0.2, n * h3 + 1.3, -0.2, 0.3, "#2C2C34");
  });
  return out.map((q) => ({ ...q, p: versMonde(o, ry, q.p) }));
}

// ------------------------------------------------------------------ RUE ET PLACE
export const PLACE_C: V3 = [0, 0, -42];
export const PLACE_R = 30;
export const PANNEAU_Z = 26;
export const PANNEAU_Y = 12.4;
/** Piles d'enceintes géantes de la place (x, z, orientation vers le centre). */
export const PILES_PLACE: Array<{ x: number; z: number }> = [{ x: 17, z: -26 }, { x: -17, z: -26 }, { x: 17, z: -58 }, { x: -17, z: -58 }];
/** Bancs de la rue : x = ±BANC_X, z = BANC_Z (gauche) et BANC_Z + 22 (droite) ; siège à 0,7 au-dessus du trottoir (haut = 0,9). */
export const BANC_X = 11.6;
export const BANC_Z = 34;
export const PILES_RUE: Array<{ x: number; z: number; ry: number }> = [{ x: -9.2, z: 50, ry: Math.PI / 2 }, { x: 9.2, z: 50, ry: -Math.PI / 2 }, { x: -9.2, z: 14, ry: Math.PI / 2 }, { x: 9.2, z: 14, ry: -Math.PI / 2 }];
export const AFFICHES_RUE: Array<{ p: V3; ry: number; v: number }> = [];
export type DonneesRue = { woofers: Woofer[]; lampes: V3[] };

function rue(b: Batisseur, L: Batisseur): DonneesRue {
  const woofers: Woofer[] = [];
  const lampes: V3[] = [];
  b.dans(RUE, 0, () => {
    // sol : terre sablée, chaussée, trottoirs aux liserés rasta, place aux anneaux de couleur
    ext(b, -260, 260, -0.4, 0, -200, 200, "#C9A66B");
    ext(b, -9.5, 9.5, 0, 0.03, -12, 96, "#5E5864");
    for (let z = -8; z < 90; z += 6) ext(b, -0.18, 0.18, 0.03, 0.05, z, z + 2.8, JAUNE);
    for (const s of [-1, 1]) {
      ext(b, s > 0 ? 9.5 : -13.5, s > 0 ? 13.5 : -9.5, 0, 0.18, -12, 96, "#E9D2A6");
      ext(b, s > 0 ? 9.5 : -9.74, s > 0 ? 9.74 : -9.5, 0.18, 0.2, -12, 96, RASTA[0]);
      for (let z = -12; z < 96; z += 3) ext(b, s > 0 ? 10.2 : -13.2, s > 0 ? 13.2 : -10.2, 0.18, 0.2, z, z + 0.08, "#CDB88A");
    }
    b.disque([PLACE_C[0], 0.02, PLACE_C[2]], PLACE_R, "#EBCB96", 56);
    b.disque([PLACE_C[0], 0.04, PLACE_C[2]], 26, ROUGE, 56);
    b.disque([PLACE_C[0], 0.06, PLACE_C[2]], 24.4, "#EBCB96", 56);
    b.disque([PLACE_C[0], 0.08, PLACE_C[2]], 20, JAUNE, 56);
    b.disque([PLACE_C[0], 0.1, PLACE_C[2]], 18.4, "#EBCB96", 56);
    b.disque([PLACE_C[0], 0.12, PLACE_C[2]], 13, VERT, 48);
    b.disque([PLACE_C[0], 0.14, PLACE_C[2]], 11.4, "#EBCB96", 48);
    // estrade centrale et mât à fanions
    b.cylindre([PLACE_C[0], 0, PLACE_C[2]], 5.6, 0.7, "#B8864A", 24);
    b.cylindre([PLACE_C[0], 0.7, PLACE_C[2]], 4.6, 0.3, "#E2A04A", 24);
    b.cylindre([PLACE_C[0], 1.0, PLACE_C[2]], 0.28, 18, "#8B5A2B", 8);
    ext(b, -1.3, 1.3, 18.2, 18.6, PLACE_C[2] - 0.12, PLACE_C[2] + 0.12, ROUGE);
    ext(b, -1.3, 1.3, 18.6, 19.0, PLACE_C[2] - 0.12, PLACE_C[2] + 0.12, JAUNE);
    ext(b, -1.3, 1.3, 19.0, 19.4, PLACE_C[2] - 0.12, PLACE_C[2] + 0.12, VERT);

    // maisons de la rue : rangée de façades de chaque côté (gauche face à +x, droite face à -x), puis skyline
    for (const s of [-1, 1]) {
      let z = 92;
      let i = 0;
      while (z > -6) {
        const w = 11.5 + alea(i * 3 + (s > 0 ? 7 : 0)) * 5;
        const h = 9 + alea(i * 5 + 1 + (s > 0 ? 5 : 0)) * 8;
        const c = MURS[(i * 3 + (s > 0 ? 1 : 0)) % MURS.length];
        b.dans([s * 13.5, 0, z - w / 2], s > 0 ? -Math.PI / 2 : Math.PI / 2, () => immeuble(b, L, w, h, 12, c, i * 2 + (s > 0 ? 1 : 0)));
        z -= w + 0.5;
        i++;
      }
      let zz = 86;
      let j = 0;
      while (zz > -8) {
        const w = 14 + alea(j * 7 + 3) * 6;
        const h = 17 + alea(j * 5 + 2) * 10;
        b.dans([s * 33, 0, zz - w / 2], s > 0 ? -Math.PI / 2 : Math.PI / 2, () => immeuble(b, L, w, h, 14, MURS[(j * 5 + 3 + (s > 0 ? 2 : 0)) % MURS.length], j + 20, true));
        zz -= w + 1;
        j++;
      }
    }
    // maisons autour de la place (façades vers le centre) : deux couronnes, ouverture côté rue
    for (let k = 0; k < 19; k++) {
      const a = 0.38 + (k / 18) * (2 * Math.PI - 0.76);
      const r = 35;
      const px = PLACE_C[0] + Math.sin(a) * r;
      const pz = PLACE_C[2] + Math.cos(a) * r;
      const ry = Math.atan2(PLACE_C[0] - px, PLACE_C[2] - pz);
      const w = 12.4;
      const h = 9 + alea(k * 3 + 11) * 8;
      b.dans([px, 0, pz], ry, () => immeuble(b, L, w, h, 12, MURS[(k * 5 + 2) % MURS.length], k + 40));
    }
    for (let k = 0; k < 24; k++) {
      const a = 0.3 + (k / 23) * (2 * Math.PI - 0.6);
      const r = 56;
      const px = PLACE_C[0] + Math.sin(a) * r;
      const pz = PLACE_C[2] + Math.cos(a) * r;
      const ry = Math.atan2(PLACE_C[0] - px, PLACE_C[2] - pz);
      b.dans([px, 0, pz], ry, () => immeuble(b, L, 15, 15 + alea(k + 70) * 12, 14, MURS[(k * 3 + 5) % MURS.length], k + 60, true));
    }
    // palmiers le long de la rue et de la place
    for (let z = 84, i = 0; z > -4; z -= 15, i++) {
      palmier(b, -11.4, z, 8.5 + alea(i) * 2.5, i + 1);
      palmier(b, 11.4, z - 7, 8.5 + alea(i + 30) * 2.5, i + 31);
    }
    for (let k = 0; k < 9; k++) {
      const a = 0.5 + (k / 8) * (2 * Math.PI - 1.0);
      palmier(b, PLACE_C[0] + Math.sin(a) * 28.6, PLACE_C[2] + Math.cos(a) * 28.6, 9 + alea(k + 5) * 2.5, k + 90);
    }

    // panneau « TRISTE = REGGAE OBLIGATOIRE » : portique de deux poteaux, plateau de bois (le texte est dessiné par Decor)
    for (const s of [-1, 1]) {
      ext(b, s * 11.6 - 0.35, s * 11.6 + 0.35, 0, PANNEAU_Y + 3.4, PANNEAU_Z - 0.35, PANNEAU_Z + 0.35, "#7A4E26");
      ext(b, s * 11.6 - 0.6, s * 11.6 + 0.6, 0, 0.6, PANNEAU_Z - 0.6, PANNEAU_Z + 0.6, "#5E3A1C");
    }
    ext(b, -12.4, 12.4, PANNEAU_Y - 3.9, PANNEAU_Y + 3.9, PANNEAU_Z - 0.55, PANNEAU_Z - 0.15, "#2A1C10");
    ext(b, -12.8, 12.8, PANNEAU_Y + 3.8, PANNEAU_Y + 4.3, PANNEAU_Z - 0.7, PANNEAU_Z, "#7A4E26");

    // guirlandes de fanions en travers de la rue et rayonnant du mât
    for (const z of [82, 54, 14, 2]) guirlande(b, [-13.2, 11.5 + (z % 3), z], [13.2, 11.5 + (z % 3) * 0.6, z], 1.4);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + 0.3;
      guirlande(b, [PLACE_C[0], 18.2, PLACE_C[2]], [PLACE_C[0] + Math.sin(a) * 26, 12.5, PLACE_C[2] + Math.cos(a) * 26], 1.6, 1.05, 0.9);
    }

    // lampadaires (poteau de bois, bras, lanterne) et enceintes de rue
    for (const [x, z] of [[-10, 70], [10, 56], [-10, 46], [10, 10], [-10, -2]] as Array<[number, number]>) {
      ext(b, x - 0.2, x + 0.2, 0.2, 7.2, z - 0.2, z + 0.2, "#6A4724");
      ext(b, x - 0.2, x + (x > 0 ? -1.4 : 1.4), 7.0, 7.3, z - 0.15, z + 0.15, "#6A4724");
      ext(L, x + (x > 0 ? -1.9 : 1.0), x + (x > 0 ? -1.0 : 1.9), 6.5, 7.0, z - 0.45, z + 0.45, "#FFE9A8", 1.2);
      lampes.push([x + (x > 0 ? -1.45 : 1.45), 6.7, z]);
    }
    for (const p of PILES_RUE) woofers.push(...pile(b, [p.x, 0.18, p.z], p.ry, 4.2, 3.2, 3.4, 2));
    for (const p of PILES_PLACE) woofers.push(...pile(b, [p.x, 0, p.z], Math.atan2(PLACE_C[0] - p.x, PLACE_C[2] - p.z), 7, 4.6, 5, 3));
    // bancs de bois (siège à 0,7 au-dessus du trottoir, dossier côté mur), tournés vers la chaussée
    for (const s of [-1, 1]) {
      const x = s * BANC_X;
      const z = s < 0 ? BANC_Z : BANC_Z + 22;
      ext(b, x - 0.55, x + 0.55, 0.8, 0.9, z - 1.15, z + 1.15, "#B07A3A");
      ext(b, s < 0 ? x - 0.62 : x + 0.45, s < 0 ? x - 0.45 : x + 0.62, 0.9, 2.0, z - 1.15, z + 1.15, "#9A6A32");
      for (const dz of [-0.95, 0.95]) ext(b, x - 0.5, x + 0.5, 0.2, 0.8, z + dz - 0.1, z + dz + 0.1, "#5E3A1C");
      for (let k = 0; k < 3; k++) ext(b, s < 0 ? x - 0.45 : x + 0.4, s < 0 ? x - 0.4 : x + 0.45, 1.1 + k * 0.28, 1.28 + k * 0.28, z - 1.15, z + 1.15, RASTA[k]);
    }
  });
  return { woofers, lampes: lampes.map(ru) };
}

// ------------------------------------------------------------------ MAISON JAUNE ET JARDIN
export const PORCHE_ENC: V3 = [4.6, 0.5, 1.9];
export const VOISIN_P: V3 = [-2.4, 0, 6.4];
export const NARR_ROUTE: V3 = [-9, 0, 14.4];
export type DonneesMaison = { fenetres: V3[] };
function maison(b: Batisseur, L: Batisseur): DonneesMaison {
  const fen: V3[] = [];
  b.dans(MAISON, 0, () => {
    // sol : pelouse, route, trottoir, chemin
    ext(b, -300, 300, -0.4, 0, -240, 120, "#5FB347");
    ext(b, -120, 120, 0, 0.03, 10.8, 19, "#625C6A");
    for (let x = -100; x < 100; x += 6) ext(b, x, x + 2.8, 0.03, 0.05, 14.7, 15.1, JAUNE);
    ext(b, -120, 120, 0, 0.14, 8.6, 10.8, "#E9D2A6");
    ext(b, -120, 120, 0.14, 0.16, 10.7, 10.9, ROUGE);
    for (let k = 0; k < 6; k++) ext(b, -1.3, 1.3, 0.02, 0.07, 3.6 + k * 0.9, 4.3 + k * 0.9, k % 2 ? "#CDB88A" : "#DCC9A0");
    // maison jaune : corps, véranda, toit de véranda rayé, porte verte, fenêtres
    b.dans([0, 0, 0], 0, () => {
      immeuble(b, L, 18, 8.6, 14, "#F6C542", 2, false, 0);
    });
    ext(b, -7.4, 7.4, 0, 0.5, 0, 3.6, "#B07A45");
    for (const x of [-7, -3.5, 3.5, 7]) ext(b, x - 0.25, x + 0.25, 0.5, 3.8, 3.1, 3.6, "#8F5E30");
    ext(b, -7.8, 7.8, 3.8, 4.15, -0.1, 3.9, "#7E4E26");
    for (let k = 0; k < 13; k++) ext(b, -7.8 + k * 1.2, -6.7 + k * 1.2, 4.15, 4.3, -0.1, 3.9, RASTA[k % 3]);
    for (let k = 0; k < 9; k++) ext(b, -7.2 + k * 0.9, -7.1 + k * 0.9, 0.5, 1.4, 3.4, 3.5, "#F4EEDD");
    ext(b, -7.4, 7.4, 1.4, 1.5, 3.35, 3.55, "#F4EEDD");
    fen.push([-5.4, 4.8, 0.5], [5.4, 4.8, 0.5]);
    // caisse de bois sous l'enceinte, tapis rasta
    ext(b, 3.4, 5.8, 0.5, 0.9, 1.0, 2.8, "#A66F36");
    ext(b, -1.3, 1.3, 0.5, 0.56, 0.4, 3.3, "#C8352A");
    ext(b, -1.0, 1.0, 0.56, 0.58, 0.6, 3.1, "#FFD21F");
    // clôture à piquets avec portillon, boîte aux lettres
    for (const [x0, x1] of [[-17, -1.9], [1.9, 17]] as Array<[number, number]>) {
      for (let x = x0; x < x1; x += 0.75) ext(b, x, x + 0.34, 0.1, 1.8, 9.2, 9.4, "#F7F2E6");
      ext(b, x0, x1, 0.55, 0.78, 9.1, 9.5, "#E2D8BF");
      ext(b, x0, x1, 1.2, 1.43, 9.1, 9.5, "#E2D8BF");
    }
    for (const x of [-1.95, 1.95]) ext(b, x - 0.25, x + 0.25, 0, 2.3, 9.0, 9.6, "#7A4E26");
    ext(b, 5.5, 6.3, 0.9, 1.7, 8.8, 9.2, ROUGE);
    // jardin tropical
    palmier(b, -11.5, 4.5, 9.5, 1);
    palmier(b, 12.6, 4.0, 10.5, 4);
    palmier(b, -16, -2, 11, 9);
    palmier(b, 17.5, -1.5, 9.5, 12);
    palmier(b, -6, -17, 12, 15);
    palmier(b, 8, -20, 11, 18);
    bananier(b, -9.5, 6.3, 3);
    bananier(b, 8.8, 6.8, 5);
    bananier(b, 14.5, 7.4, 8);
    buisson(b, -5.2, 5.3, 1.4, 2);
    buisson(b, 4.4, 5.8, 1.5, 22);
    buisson(b, -14, 6.4, 1.7, 33);
    buisson(b, 10.8, 5.2, 1.2, 44);
    for (let k = 0; k < 40; k++) {
      const x = -17 + alea(k * 3) * 34;
      const z = 3.8 + alea(k * 5 + 1) * 4.8;
      if (Math.abs(x) < 1.6) continue;
      ext(b, x, x + 0.18, 0.02, 0.4 + alea(k) * 0.4, z, z + 0.18, ["#FF3B4E", "#FFD21F", "#FF6EA8", "#FFFFFF", "#FF8A3D"][k % 5], 1.15);
    }
    // maisons voisines (turquoise à gauche, rouge à droite), colline lointaine
    b.dans([-27, 0, 3], 0, () => immeuble(b, L, 15, 9.5, 12, "#22BDB4", 3));
    b.dans([27, 0, 2], 0, () => immeuble(b, L, 15, 10.5, 12, "#E2452F", 4));
    b.dans([-52, 0, 0], 0, () => immeuble(b, L, 16, 12, 14, "#E2578E", 5, true));
    b.dans([52, 0, -1], 0, () => immeuble(b, L, 16, 13, 14, "#3C86DA", 6, true));
    b.boule([-60, 6, -120], [90, 36, 50], "#3E9A44", 1);
    b.boule([70, 4, -130], [100, 32, 54], "#47A94C", 1);
    b.boule([0, 2, -150], [120, 26, 40], "#2E8A3C", 1);
    // guirlandes : de la maison aux poteaux de la clôture
    guirlande(b, [-9, 8.6, 0.4], [-17, 3.2, 9.3], 1.0);
    guirlande(b, [9, 8.6, 0.4], [17, 3.2, 9.3], 1.0);
    guirlande(b, [-17, 3.2, 9.3], [-27, 6, 6], 0.8);
    for (const x of [-17, 17]) ext(b, x - 0.2, x + 0.2, 0, 3.4, 9.0, 9.6, "#7A4E26");
    // lampadaire de la route
    for (const x of [-22, 22]) {
      ext(b, x - 0.2, x + 0.2, 0.2, 7.0, 11.2, 11.6, "#6A4724");
      ext(L, x - 0.5, x + 0.5, 6.4, 7.0, 10.9, 11.9, "#FFE9A8", 1.2);
    }
  });
  return { fenetres: fen.map(mz) };
}

// ------------------------------------------------------------------ RUE SOMBRE SOUS LA PLUIE
export const RUELLE_X = 8;
export const RUELLE_Z0 = -18;
export const RUELLE_Z1 = -10;
export const LAMPES_PLUIE: V3[] = [[-6.6, 6.4, 24], [6.6, 6.4, 8], [-6.6, 6.4, -10], [6.6, 6.4, -28], [-6.6, 6.4, 40]];
export type DonneesPluie = { fenetres: V3[] };
const GRIS_BLEU = ["#4A5568", "#556070", "#434C5C", "#5C6678", "#3D4656"];
function pluie(b: Batisseur, L: Batisseur): DonneesPluie {
  const fen: V3[] = [];
  b.dans(PLUIE, 0, () => {
    ext(b, -140, 140, -0.4, 0, -140, 140, "#262C38");
    ext(b, -6.5, 6.5, 0, 0.03, -70, 70, "#2E3440");
    for (const s of [-1, 1]) ext(b, s > 0 ? 6.5 : -9.2, s > 0 ? 9.2 : -6.5, 0, 0.18, -70, 70, "#3C4350");
    for (let z = -64; z < 64; z += 5) ext(b, -0.12, 0.12, 0.03, 0.04, z, z + 2, "#6C7280");
    // immeubles gris-bleu de chaque côté (ruelle sur la droite entre z = -18 et -10)
    for (const s of [-1, 1]) {
      let z = 66;
      let i = 0;
      while (z > -70) {
        const w = 11 + alea(i * 3 + (s > 0 ? 9 : 0)) * 5;
        const h = 12 + alea(i * 5 + (s > 0 ? 4 : 0)) * 10;
        if (s > 0 && z - w < RUELLE_Z1 && z > RUELLE_Z0 - 1) {
          const w2 = z - RUELLE_Z1 - 0.2;
          if (w2 > 3) b.dans([s * 9.2, 0, z - w2 / 2], -Math.PI / 2, () => immeuble(b, L, w2, h, 14, GRIS_BLEU[(i + 2) % GRIS_BLEU.length], i + 11, true));
          z = RUELLE_Z0 - 1.5;
          continue;
        }
        const c = GRIS_BLEU[(i + (s > 0 ? 2 : 0)) % GRIS_BLEU.length];
        b.dans([s * 9.2, 0, z - w / 2], s > 0 ? -Math.PI / 2 : Math.PI / 2, () => immeuble(b, L, w, h, 14, c, i + (s > 0 ? 11 : 3), true));
        z -= w + 0.4;
        i++;
      }
    }
    // ruelle : murs sombres, bennes
    ext(b, 9.2, 40, 0, 20, RUELLE_Z0 - 4, RUELLE_Z0, "#2C3240");
    ext(b, 9.2, 40, 0, 20, RUELLE_Z1, RUELLE_Z1 + 4, "#2C3240");
    ext(b, 8.2, 12, 0, 1.5, RUELLE_Z0 + 0.4, RUELLE_Z0 + 2.6, "#344036");
    // boutique fermée (gauche, z de -4 à 6) : devanture avec rideau baissé
    ext(b, -9.28, -9.1, 0.4, 4.2, -3.6, 5.6, "#3A4150");
    for (let y = 0.5; y < 4.2; y += 0.35) ext(b, -9.35, -9.2, y, y + 0.1, -3.6, 5.6, "#2C323E");
    // lampadaires : poteau, bras, lanterne
    for (const p of LAMPES_PLUIE) {
      const x = p[0] > 0 ? 7.2 : -7.2;
      ext(b, x - 0.16, x + 0.16, 0.2, 6.8, p[2] - 0.16, p[2] + 0.16, "#1B1F28");
      ext(b, p[0] > 0 ? x - 0.9 : x, p[0] > 0 ? x : x + 0.9, 6.7, 6.95, p[2] - 0.12, p[2] + 0.12, "#1B1F28");
      ext(L, p[0] - 0.4, p[0] + 0.4, 6.3, 6.7, p[2] - 0.4, p[2] + 0.4, "#FFE2A8", 1.2);
    }
    // enceintes éteintes (coin gauche, z = -30), benne à droite, bouche d'égout
    b.dans([-8.6, 0, -30], Math.PI / 2, () => pile(b, [0, 0, 0], 0, 4.6, 3.4, 3.6, 2));
    ext(b, 3.4, 5.6, 0, 1.2, 30, 32.4, "#30403A");
    for (let k = 0; k < 4; k++) ext(b, -2.5, -1.9, 0.03, 0.05, 13 + k * 0.5, 13.2 + k * 0.5, "#4A505C");
    // fenêtres allumées visibles (halos dynamiques)
    for (let k = 0; k < 14; k++) {
      const s = k % 2 ? 1 : -1;
      fen.push([s * 8.9, 4 + alea(k) * 9, 50 - k * 7.4]);
    }
  });
  return { fenetres: fen.map(pl) };
}

// ------------------------------------------------------------------ ESCALIER ET PORTE DE LA STATION
export const ESC = { n: 22, rise: 0.5, run: 0.9, z0: 4, x: 4.5, plafond: 5.8 };
export const PORTE_Z = -1;
export const PORTE_H = 5.2;
/** Hauteur sous plafond du palier de la porte (plus haut que l'escalier : porte, plaque et lampe verte y tiennent). */
export const PAL_H = 9.4;
export const PORTE_W = 5.0;
export const hMarche = (i: number) => (i + 1) * ESC.rise;
export const zMarche = (i: number) => ESC.z0 + i * ESC.run;
/** Hauteur du sol de l'escalier à la profondeur z (palier plat jusqu'à ESC.z0 puis marches). */
export function solEscalier(z: number): number {
  if (z <= ESC.z0) return 0;
  const i = Math.min(ESC.n - 1, Math.floor((z - ESC.z0) / ESC.run));
  return hMarche(i);
}
export const AMPOULES_ESC: V3[] = [[0, 8.4, 1.5], [0, 8.0, 9.5], [0, 12.0, 15.8], [0, 14.8, 21]];
export type DonneesEscalier = { ampoules: V3[] };
function escalier(b: Batisseur, L: Batisseur): DonneesEscalier {
  b.dans(ESCALIER, 0, () => {
    const X = ESC.x;
    // sol du palier et marches (le plafond et les murs suivent la pente)
    ext(b, -X, X, -0.4, 0, PORTE_Z, ESC.z0, "#59606C");
    for (let i = 0; i < ESC.n; i++) {
      const z0 = zMarche(i);
      const h = hMarche(i);
      ext(b, -X, X, 0, h, z0, z0 + ESC.run, i % 2 ? "#6B7280" : "#737A88");
      ext(b, -X, X, h - 0.06, h, z0 - 0.02, z0 + 0.12, "#8E96A6");
      const cy = h + ESC.plafond;
      ext(b, -X - 1.2, -X, 0, cy, z0, z0 + ESC.run, i % 4 < 2 ? "#5A6270" : "#535B68");
      ext(b, X, X + 1.2, 0, cy, z0, z0 + ESC.run, i % 4 < 2 ? "#5A6270" : "#535B68");
      ext(b, -X, X, cy, cy + 1.0, z0, z0 + ESC.run, "#464D59");
      // mains courantes et tuyaux le long des murs
      for (const s of [-1, 1]) {
        ext(b, s * (X - 0.15) - 0.07, s * (X - 0.15) + 0.07, h + 1.7, h + 1.85, z0, z0 + ESC.run, "#9AA2AE");
        if (i % 3 === 0) ext(b, s * (X - 0.15) - 0.05, s * (X - 0.15) + 0.05, h, h + 1.8, z0 + 0.1, z0 + 0.2, "#7C8490");
        ext(b, s * (X - 0.3) - 0.22, s * (X - 0.3) + 0.22, h + 4.3, h + 4.75, z0, z0 + ESC.run, "#8A8F98");
      }
      if (i % 3 === 1) for (const s of [-1, 1]) ext(b, s * (X - 0.02) - 0.06, s * (X - 0.02) + 0.06, h, cy, z0, z0 + 0.12, "#434A56");
    }
    // palier : murs, plafond, mur du fond (porte) et marquage au sol
    for (const s of [-1, 1]) {
      ext(b, s * X - (s > 0 ? 0 : 1.2), s * X + (s > 0 ? 1.2 : 0), 0, PAL_H, PORTE_Z - 1, ESC.z0, "#59616E");
      ext(b, s * (X - 0.3) - 0.22, s * (X - 0.3) + 0.22, 4.3, 4.75, PORTE_Z, ESC.z0, "#8A8F98");
    }
    ext(b, -X, X, PAL_H, PAL_H + 1, PORTE_Z - 1, ESC.z0, "#464D59");
    ext(b, -X - 1.2, X + 1.2, 0, PAL_H + 1, PORTE_Z - 1.4, PORTE_Z, "#4F5663");
    // encadrement et porte métallique (peinture écaillée, rivets, barre), seuil lumineux vert
    ext(b, -PORTE_W / 2 - 0.5, PORTE_W / 2 + 0.5, 0, PORTE_H + 0.5, PORTE_Z, PORTE_Z + 0.35, "#2E3640");
    ext(b, -PORTE_W / 2, PORTE_W / 2, 0, PORTE_H, PORTE_Z + 0.35, PORTE_Z + 0.55, "#445A4C");
    ext(b, -0.04, 0.04, 0.2, PORTE_H - 0.2, PORTE_Z + 0.55, PORTE_Z + 0.62, "#2C3A32");
    for (let y = 0.5; y < PORTE_H; y += 0.8) for (const x of [-PORTE_W / 2 + 0.3, PORTE_W / 2 - 0.3, -0.4, 0.4]) ext(b, x - 0.07, x + 0.07, y, y + 0.14, PORTE_Z + 0.55, PORTE_Z + 0.66, "#6C8576");
    ext(b, 0.7, 2.1, 2.5, 2.7, PORTE_Z + 0.55, PORTE_Z + 0.9, "#9AA2AE");
    for (let k = 0; k < 7; k++) ext(b, -2.3 + alea(k) * 4.4, -2.3 + alea(k) * 4.4 + 0.5 + alea(k + 3) * 0.8, 0.4 + alea(k + 2) * 4.3, 0.55 + alea(k + 2) * 4.3, PORTE_Z + 0.55, PORTE_Z + 0.58, "#6F5A3A");
    // lumière verte qui filtre : seuil, rainure verticale, fenêtre à grille
    ext(L, -PORTE_W / 2, PORTE_W / 2, 0, 0.08, PORTE_Z + 0.35, PORTE_Z + 1.2, "#7CFF9A", 0.9);
    ext(L, -0.03, 0.03, 0.3, PORTE_H - 0.3, PORTE_Z + 0.62, PORTE_Z + 0.68, "#8CFFAA", 1.0);
    ext(L, -1.0, 1.0, 3.2, 4.4, PORTE_Z + 0.56, PORTE_Z + 0.64, "#6CF28A", 0.9);
    for (let k = -3; k <= 3; k++) ext(b, k * 0.3 - 0.03, k * 0.3 + 0.03, 3.2, 4.4, PORTE_Z + 0.64, PORTE_Z + 0.72, "#243A2C");
    ext(b, -1.0, 1.0, 3.75, 3.82, PORTE_Z + 0.64, PORTE_Z + 0.72, "#243A2C");
    // plaque (dessinée par Decor) : cadre et lampe verte au-dessus
    ext(b, -2.5, 2.5, 5.9, 8.4, PORTE_Z + 0.35, PORTE_Z + 0.6, "#232B30");
    ext(L, -0.35, 0.35, 8.6, 9.0, PORTE_Z + 0.4, PORTE_Z + 0.9, "#7CFF9A", 1.1);
    // caisses, seau
    ext(b, 2.2, 3.9, 0, 1.3, 0.8, 2.6, "#3C4540");
    ext(b, -3.9, -2.8, 0, 0.9, 1.2, 2.3, "#6B5A3A");
  });
  return { ampoules: AMPOULES_ESC.map(es) };
}

// ------------------------------------------------------------------ SALLE SOUTERRAINE
export const ST = { x0: -14, x1: 14, z0: -22, z1: -6, h: 1.4 };
export const MUR_LED = { z: -34, x0: -30, x1: 30, y0: 1, y1: 21 };
export const TABLE_DJ = { x0: -5.5, x1: 5.5, z0: -15.4, z1: -13.2, y: 3.0 };
export const DJ_P: V3 = [0, 1.4, -17.4];
export const PALIER = { y: 4, z0: 50, z1: 66 };
export const PORTE_SALLE: V3 = [0, 4, 66];
export const FIGEES_C: V3 = [-23, 0, 3];
export const CLAIRIERE_C: V3 = [0, 0, 3.5];
export const CLAIRIERE_R = 10.5;
export const HALL = { x: 62, z0: -42, z1: 66, h: 26 };
/** Projecteurs et lasers accrochés à la ferme : positions d'émission (repère monde). */
export const RIG: V3[] = [[-20, 19, -16], [-12, 19, -16], [-4, 19, -16], [4, 19, -16], [12, 19, -16], [20, 19, -16], [-24, 19, 4], [-8, 19, 4], [8, 19, 4], [24, 19, 4], [-16, 19, 22], [16, 19, 22]].map((p) => sa(p as V3));
export const PILES_SALLE = [{ x: -19, z: -13 }, { x: 19, z: -13 }];
export type DonneesSalle = { woofers: Woofer[] };
function salle(b: Batisseur, L: Batisseur): DonneesSalle {
  const woofers: Woofer[] = [];
  b.dans(SALLE, 0, () => {
    const H = HALL;
    // sol : damier violet sombre ; murs de béton ; plafond ; piliers
    for (let i = -10; i < 10; i++) for (let j = -7; j < 14; j++) ext(b, i * 5, i * 5 + 5, -0.2, 0, j * 5 - 12, j * 5 - 7, (i + j) % 2 ? "#2B1650" : "#34195F");
    ext(b, -H.x - 1, H.x + 1, -0.4, -0.2, H.z0 - 2, H.z1 + 2, "#0E0818");
    ext(b, -H.x - 1, -H.x, 0, H.h, H.z0, H.z1, "#2B2438");
    ext(b, H.x, H.x + 1, 0, H.h, H.z0, H.z1, "#2B2438");
    ext(b, -H.x, H.x, 0, H.h, H.z0 - 1, H.z0, "#241F30");
    // mur d'entrée percé d'une porte (3,6 de large, 7,2 de haut au-dessus du palier) ; vestibule éclairé derrière
    ext(b, -H.x, -3.6, 0, H.h, H.z1, H.z1 + 1, "#2B2438");
    ext(b, 3.6, H.x, 0, H.h, H.z1, H.z1 + 1, "#2B2438");
    ext(b, -3.6, 3.6, PALIER.y + 7.2, H.h, H.z1, H.z1 + 1, "#2B2438");
    ext(b, -3.6, 3.6, 0, PALIER.y, H.z1, H.z1 + 8, "#3A3248");
    ext(b, -4.0, -3.6, PALIER.y, PALIER.y + 7.4, H.z1, H.z1 + 8, "#1E1A28");
    ext(b, 3.6, 4.0, PALIER.y, PALIER.y + 7.4, H.z1, H.z1 + 8, "#1E1A28");
    ext(b, -4.0, 4.0, PALIER.y + 7.2, PALIER.y + 7.6, H.z1, H.z1 + 8.4, "#1E1A28");
    ext(b, -4.0, 4.0, 0, PALIER.y + 7.6, H.z1 + 8, H.z1 + 8.4, "#1E1A28");
    ext(L, -2.6, 2.6, PALIER.y + 0.4, PALIER.y + 6.8, H.z1 + 7.9, H.z1 + 8, "#FFF2C8", 1.3);
    ext(b, -H.x, H.x, H.h, H.h + 1, H.z0, H.z1, "#16121E");
    for (const x of [-40, 40]) for (const z of [-24, -4, 16, 36]) ext(b, x - 1.6, x + 1.6, 0, H.h, z - 1.6, z + 1.6, "#3A3248");
    for (const s of [-1, 1]) for (let k = 0; k < 6; k++) {
      ext(b, s * (H.x - 0.1) - 0.4, s * (H.x - 0.1) + 0.4, 14 + (k % 3) * 3.4, 14.6 + (k % 3) * 3.4, H.z0 + 4, H.z1 - 4, "#463E58");
      ext(b, s * (H.x - 3) - 0.5, s * (H.x - 3) + 0.5, 0, H.h, -34 + k * 20, -33 + k * 20, "#443C56");
    }
    // ferme de projecteurs : traverses, rampes, projecteurs
    for (const z of [-16, 4, 22]) {
      ext(b, -28, 28, 19.6, 20.2, z - 0.35, z + 0.35, "#15151C");
      ext(b, -28, 28, 18.8, 19.0, z - 0.2, z + 0.2, "#2C2C36");
      for (const x of [-28, 28]) ext(b, x - 0.25, x + 0.25, 19.6, H.h, z - 0.25, z + 0.25, "#15151C");
    }
    for (const p of RIG) {
      const q: V3 = [p[0] - SALLE[0], p[1], p[2] - SALLE[2]];
      ext(b, q[0] - 0.55, q[0] + 0.55, q[1] - 0.9, q[1] + 0.2, q[2] - 0.55, q[2] + 0.55, "#0D0D12");
      ext(b, q[0] - 0.3, q[0] + 0.3, q[1] - 1.05, q[1] - 0.9, q[2] - 0.3, q[2] + 0.3, "#9CF2FF", 1.2);
    }
    // mur de LED (cadre noir ; les barres lumineuses sont dessinées par Decor)
    ext(b, MUR_LED.x0 - 0.6, MUR_LED.x1 + 0.6, MUR_LED.y0 - 0.6, MUR_LED.y1 + 0.6, MUR_LED.z - 0.6, MUR_LED.z, "#08080C");
    // estrade du DJ : plateau, liseré lumineux, marches latérales, table, piles d'enceintes
    ext(b, ST.x0, ST.x1, 0, ST.h, ST.z0, ST.z1, "#2A2236");
    ext(b, ST.x0, ST.x1, ST.h, ST.h + 0.08, ST.z0, ST.z1, "#3A3050");
    ext(L, ST.x0, ST.x1, 0.9, 1.1, ST.z1, ST.z1 + 0.1, "#B05CFF", 1.0);
    for (const s of [-1, 1]) for (let k = 0; k < 3; k++) ext(b, s > 0 ? ST.x1 : ST.x0 - (k + 1) * 0.9, s > 0 ? ST.x1 + (k + 1) * 0.9 : ST.x0, 0, ST.h - k * 0.45 - 0.45, ST.z1 - 4, ST.z1 - 2, "#3A3050");
    const T = TABLE_DJ;
    ext(b, T.x0, T.x1, ST.h, T.y, T.z0, T.z1, "#1B1B22");
    ext(b, T.x0 - 0.2, T.x1 + 0.2, T.y, T.y + 0.18, T.z0 - 0.2, T.z1 + 0.2, "#2E2E38");
    ext(L, T.x0, T.x1, ST.h + 0.5, ST.h + 0.7, T.z1, T.z1 + 0.08, "#6CF2E6", 1.1);
    for (const x of [-3.3, 3.3]) ext(b, x - 1.3, x + 1.3, T.y + 0.18, T.y + 0.3, T.z0 + 0.3, T.z1 - 0.3, "#0E0E14");
    ext(b, -1.2, 1.2, T.y + 0.18, T.y + 0.5, T.z0 + 0.3, T.z1 - 0.3, "#16161C");
    for (let k = 0; k < 6; k++) ext(b, -1.0 + k * 0.4, -0.84 + k * 0.4, T.y + 0.5, T.y + 0.6, T.z0 + 0.5, T.z0 + 0.66 + (k % 3) * 0.1, RASTA[k % 3], 1.2);
    for (let k = 0; k < 5; k++) ext(b, -1.0 + k * 0.5, -0.9 + k * 0.5, T.y + 0.5, T.y + 0.56, T.z1 - 1.0, T.z1 - 0.4, "#F0F0F0", 1.2);
    ext(b, -5.1, -3.6, T.y + 0.18, T.y + 0.32, T.z0 + 0.2, T.z1 - 0.2, "#1E1E26");
    ext(b, -4.9, -3.8, T.y + 0.32, T.y + 1.55, T.z0 + 0.2, T.z0 + 0.3, "#16161C");
    for (const p of PILES_SALLE) woofers.push(...pile(b, [p.x, 0, p.z], 0, 7, 4.4, 5, 3));
    // marches d'entrée : palier, marches, rampes
    ext(b, -8, 8, 0, PALIER.y, PALIER.z0, PALIER.z1, "#3A3248");
    for (let j = 1; j <= 8; j++) ext(b, -6, 6, 0, PALIER.y - 0.5 * j, PALIER.z0 - j, PALIER.z0 - j + 1, j % 2 ? "#443B56" : "#3C334D");
    for (const s of [-1, 1]) {
      ext(b, s * 6 - 0.08, s * 6 + 0.08, PALIER.y + 0.9, PALIER.y + 1.0, PALIER.z0, PALIER.z1 - 1, "#8A8F98");
      for (let k = 0; k < 8; k++) ext(b, s * 6 - 0.06, s * 6 + 0.06, 0, PALIER.y + 1, PALIER.z0 + 1 + k * 1.8, PALIER.z0 + 1.1 + k * 1.8, "#8A8F98");
      ext(b, s * 6 - 0.08, s * 6 + 0.08, 1.2 + 0.0, 3.6, PALIER.z0 - 8, PALIER.z0, "#8A8F98");
    }
    // encadrement de la porte d'entrée
    for (const s of [-1, 1]) ext(b, s * 3.6 - (s > 0 ? 0 : 0.5), s * 3.6 + (s > 0 ? 0.5 : 0), PALIER.y, PALIER.y + 7.4, H.z1 - 0.4, H.z1, "#1E1A28");
    ext(b, -4.1, 4.1, PALIER.y + 7.2, PALIER.y + 7.8, H.z1 - 0.4, H.z1, "#1E1A28");
    // zone des silhouettes figées : dalle plus claire
    ext(b, FIGEES_C[0] - 7.5, FIGEES_C[0] + 7.5, 0, 0.05, FIGEES_C[2] - 7.5, FIGEES_C[2] + 7.5, "#3B3A5A");
    // tuyaux au plafond, câbles
    for (let k = 0; k < 7; k++) ext(b, -H.x, H.x, 23 + (k % 2) * 0.9, 23.5 + (k % 2) * 0.9, -30 + k * 14, -29.6 + k * 14, "#4A4258");
  });
  return { woofers };
}

// ------------------------------------------------------------------ Construction
export type Zones = {
  rue: THREE.BufferGeometry;
  rueLum: THREE.BufferGeometry;
  maison: THREE.BufferGeometry;
  maisonLum: THREE.BufferGeometry;
  pluie: THREE.BufferGeometry;
  pluieLum: THREE.BufferGeometry;
  escalier: THREE.BufferGeometry;
  escalierLum: THREE.BufferGeometry;
  salle: THREE.BufferGeometry;
  salleLum: THREE.BufferGeometry;
  donneesRue: DonneesRue;
  donneesMaison: DonneesMaison;
  donneesPluie: DonneesPluie;
  donneesEscalier: DonneesEscalier;
  donneesSalle: DonneesSalle;
};
export function construireReggae(): Zones {
  const R = new Batisseur(false);
  const RL = new Batisseur(false);
  const dr = rue(R, RL);
  const M = new Batisseur(false);
  const ML = new Batisseur(false);
  const dm = maison(M, ML);
  const P = new Batisseur(false);
  const PL = new Batisseur(false);
  const dp = pluie(P, PL);
  const E = new Batisseur(true);
  const EL = new Batisseur(false);
  const de = escalier(E, EL);
  const S = new Batisseur(true);
  const SL = new Batisseur(false);
  const ds = salle(S, SL);
  return {
    rue: R.construire(),
    rueLum: RL.construire(),
    maison: M.construire(),
    maisonLum: ML.construire(),
    pluie: P.construire(),
    pluieLum: PL.construire(),
    escalier: E.construire(),
    escalierLum: EL.construire(),
    salle: S.construire(),
    salleLum: SL.construire(),
    donneesRue: dr,
    donneesMaison: dm,
    donneesPluie: dp,
    donneesEscalier: de,
    donneesSalle: ds,
  };
}

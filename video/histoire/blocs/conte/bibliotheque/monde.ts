/**
 * « Dans cette bibliothèque, chaque livre te vole un mot » — géométrie fixe du monde (aucun DOM).
 * Repère : x vers l'est, y vers le haut, z vers le sud (la porte est au sud, à z = +44 ; le fond et le lutrin au nord, vers z = -63). La caméra regarde le plus souvent vers -z.
 * La grande bibliothèque : une nef centrale (tapis rouge sombre), cinq rayonnages perpendiculaires de chaque côté qui forment des alcôves et portent une galerie à balustrade de laiton,
 * des étagères murales sur deux niveaux, de hautes fenêtres à l'est (nappes de lumière dorée), des lustres, des tables de lecture à lampes vertes, un portique d'entrée et ses panneaux,
 * et au fond une abside : sept étagères en arc de cercle autour d'un lutrin posé sur une estrade ronde, sous une grande verrière.
 * La chambre du souvenir (maman, le petit lit) est un décor séparé, loin à l'est (x = 300).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";
import { alea } from "../../maths";

export const PI = Math.PI;
export const XM = 24;
export const ZS = 44;
export const ZN = -78;
export const HP = 26;
export const NEF = 9.6;
export const RAYONS_Z = [-6, -15, -24, -33, -42];
export const H_RAYON = 9.6;
export const Y_GAL = 10.6;
export const PORTIQUE_Z = 14;
export const FENETRES_Z = [30, 12, -10.5, -28.5];
export const LUSTRES_Z = [22, 3, -19.5, -37.5];
export const TABLES: V3[] = [[-5.6, 0, 7], [5.6, 0, 7], [-5.6, 0, 0.5], [5.6, 0, 0.5]];
export const TABLE_H = 1.55;
/** Le livre de l'accroche : posé sur la première table. */
export const LIVRE_ACCROCHE: V3 = [-5.0, TABLE_H, 7.0];
/** Panneaux de l'entrée : centre, largeur, hauteur (ils font face au sud). */
export const PANNEAUX = {
  chuchotez: { p: [-5.2, 3.5, 30] as V3, w: 3.6, h: 1.2 },
  courez: { p: [5.2, 3.5, 24] as V3, w: 4.2, h: 1.2 },
  hasard: { p: [0, 6.55, PORTIQUE_Z + 0.75] as V3, w: 7.4, h: 3.0 },
};
/** Le lutrin : pied posé sur l'estrade (y = 0,6), pupitre incliné vers le lecteur (qui se tient au sud). */
export const LUTRIN: V3 = [0, 0.6, -63];
export const A_LUTRIN = 0.6;
export const H_PUPITRE = 1.25;
export const R_ABSIDE = 11.5;
/** Centre du pupitre et normale (vers le haut et le sud). */
export const PUPITRE: V3 = [LUTRIN[0], LUTRIN[1] + H_PUPITRE, LUTRIN[2]];
export const N_PUPITRE: V3 = [0, Math.cos(A_LUTRIN), Math.sin(A_LUTRIN)];
/** Vers le haut de la page (le long de la pente du pupitre). */
export const U_PUPITRE: V3 = [0, Math.sin(A_LUTRIN), -Math.cos(A_LUTRIN)];
/** Centre du grand livre posé sur le pupitre. */
export const LIVRE_LUTRIN: V3 = [PUPITRE[0], PUPITRE[1] + N_PUPITRE[1] * 0.34, PUPITRE[2] + N_PUPITRE[2] * 0.34];
/** Dimensions du grand livre ouvert (largeur des deux pages, hauteur). */
export const GRAND_LIVRE = { w: 2.6, h: 1.7 };
/** Les trois alcôves des livres ouverts (centre en z). */
export const ALCOVES = { un: -10.5, deux: -19.5, trois: -28.5 };
/** La chambre du souvenir. */
export const CH: V3 = [300, 0, 0];
export const LIT_H = 1.3;
export const ch = (x: number, y: number, z: number): V3 => [CH[0] + x, CH[1] + y, CH[2] + z];

// ------------------------------------------------------------------ Couleurs
const BOIS_NOIR = "#2C1A10";
const BOIS_SOMBRE = "#3E2616";
const BOIS = "#5C3B22";
const BOIS_CLAIR = "#7C5431";
const LAITON = "#C9A24A";
const TAPIS = "#6E1A1E";
const MUR = "#4A3324";
const PLAFOND = "#2A1B14";
const VERT = "#2F9A62";
export const RELIURES = ["#7A2E1E", "#8C5A2B", "#A8742E", "#2F5D43", "#3D4A2A", "#5B3A24", "#C29A45", "#4A2A1A", "#6E3B3B", "#1F4A3A", "#B08A5A", "#8A3A22", "#35503A", "#9A6A2E"];

// ------------------------------------------------------------------ Étagère garnie de livres
/** Étagère : dos à z = 0, façade à z = prof (repère local), centrée en x, posée à y = 0. `fin` = livres fins (près de l'action), sinon blocs de livres. */
function etagere(b: Batisseur, bl: Batisseur, p: V3, ry: number, w: number, h: number, graine: number, o: { prof?: number; pas?: number; fin?: boolean; socle?: number } = {}) {
  const prof = o.prof ?? 0.8;
  const pas = o.pas ?? 1.18;
  const socle = o.socle ?? 0.4;
  let g = graine * 97.13;
  const r = () => alea((g += 1.37));
  b.dans(p, ry, () => {
    b.boite([0, h / 2, 0.05], [w, h, 0.1], BOIS_NOIR);
    b.boite([-w / 2 + 0.09, h / 2, prof / 2], [0.18, h, prof], BOIS_SOMBRE);
    b.boite([w / 2 - 0.09, h / 2, prof / 2], [0.18, h, prof], BOIS_SOMBRE);
    b.boite([0, h - 0.12, prof / 2 + 0.04], [w + 0.12, 0.24, prof + 0.12], BOIS);
    b.boite([0, socle / 2, prof / 2 + 0.03], [w, socle, prof + 0.06], BOIS_SOMBRE);
    const n = Math.max(1, Math.floor((h - socle - 0.3) / pas));
    for (let k = 1; k < n; k++) b.boite([0, socle + k * pas, prof / 2], [w - 0.3, 0.08, prof - 0.04], BOIS);
    // montants intermédiaires tous les 3,3 u environ
    const nm = Math.max(1, Math.round(w / 3.3));
    for (let k = 1; k < nm; k++) b.boite([-w / 2 + (k * w) / nm, h / 2, prof / 2], [0.12, h - 0.3, prof - 0.04], BOIS_SOMBRE);
  });
  bl.dans(p, ry, () => {
    const n = Math.max(1, Math.floor((h - socle - 0.3) / pas));
    const nm = Math.max(1, Math.round(w / 3.3));
    for (let k = 0; k < n; k++) {
      const y0 = socle + k * pas + (k > 0 ? 0.04 : 0);
      for (let m = 0; m < nm; m++) {
        const xa = -w / 2 + (m * w) / nm + 0.2;
        const xb = -w / 2 + ((m + 1) * w) / nm - 0.2;
        let x = xa;
        while (x < xb - 0.12) {
          const u = r();
          // un vide de temps en temps (livre absent)
          if (u < (o.fin ? 0.05 : 0.03)) {
            x += o.fin ? 0.3 + r() * 0.4 : 0.4;
            continue;
          }
          const bw = Math.min(xb - x, o.fin ? 0.15 + r() * 0.2 : 0.34 + r() * 0.62);
          const bh = (pas - 0.2) * (0.66 + r() * 0.32);
          const bd = prof - 0.2 - r() * 0.1;
          const c = RELIURES[Math.floor(r() * RELIURES.length) % RELIURES.length];
          const lum = 0.86 + r() * 0.3;
          if (o.fin && u > 0.93 && x + 0.9 < xb) {
            // pile de livres couchés
            const nb = 2 + Math.floor(r() * 3);
            for (let q = 0; q < nb; q++) bl.boite([x + 0.4, y0 + 0.09 + q * 0.17, prof - 0.42], [0.74 - q * 0.04, 0.16, 0.56], RELIURES[(Math.floor(r() * 50) + q) % RELIURES.length], undefined, 0.9 + r() * 0.2);
            x += 0.86;
            continue;
          }
          bl.boite([x + bw / 2, y0 + bh / 2, prof - 0.08 - bd / 2], [bw - 0.02, bh, bd], c, undefined, lum);
          // filet doré sur le dos de quelques livres fins
          if (o.fin && r() > 0.72) bl.boite([x + bw / 2, y0 + bh * 0.72, prof - 0.075], [bw - 0.03, 0.05, 0.02], "#D9B45A", undefined, 1.1);
          x += bw;
        }
      }
    }
  });
}

export type MondeBiblio = { structure: THREE.BufferGeometry; livres: THREE.BufferGeometry; lum: THREE.BufferGeometry; vert: THREE.BufferGeometry };

export function construireBibliotheque(): MondeBiblio {
  const b = new Batisseur(true);
  const bl = new Batisseur(true);
  const lu = new Batisseur(true);
  const ve = new Batisseur(true);
  const zc = (ZS + ZN) / 2;
  const L = ZS - ZN;

  // ---- sol : parquet en lames, tapis rouge sombre à liseré d'or
  for (let i = -20; i < 20; i++) b.boite([i * 1.2 + 0.6, -0.1, zc], [1.2, 0.2, L], i % 2 ? "#6B4526" : "#5E3C20", undefined, 0.92 + alea(i + 40) * 0.16);
  b.boite([0, 0.06, -5], [5.2, 0.12, 94], TAPIS);
  b.boite([-2.45, 0.075, -5], [0.22, 0.15, 94], "#B8923E");
  b.boite([2.45, 0.075, -5], [0.22, 0.15, 94], "#B8923E");
  for (let z = 40; z > -52; z -= 6) b.boite([0, 0.07, z], [1.5, 0.14, 1.5], "#8A2A2A", [0, PI / 4, 0]);

  // ---- murs, plafond à poutres
  b.boite([-XM - 0.5, HP / 2, zc], [1, HP, L + 2], MUR);
  b.boite([XM + 0.5, HP / 2, zc], [1, HP, L + 2], MUR);
  b.boite([0, HP / 2, ZN - 0.5], [2 * XM + 2, HP, 1], MUR);
  b.boite([0, HP / 2, ZS + 0.5], [2 * XM + 2, HP, 1], MUR);
  b.boite([0, HP + 0.5, zc], [2 * XM + 2, 1, L + 2], PLAFOND);
  for (let z = ZS - 4.5; z > ZN; z -= 9) b.boite([0, HP - 0.6, z], [2 * XM, 1.2, 0.9], BOIS_SOMBRE);
  for (const x of [-12, 0, 12]) b.boite([x, HP - 0.35, zc], [0.7, 0.7, L], BOIS_SOMBRE);

  // ---- la porte du sud : deux lourds battants sous un linteau
  b.boite([0, 4.6, ZS - 0.15], [6.4, 9.2, 0.3], BOIS_NOIR);
  b.boite([-1.5, 4.2, ZS - 0.38], [2.8, 8.2, 0.2], BOIS_SOMBRE);
  b.boite([1.5, 4.2, ZS - 0.38], [2.8, 8.2, 0.2], BOIS_SOMBRE);
  for (const s of [-1, 1]) {
    for (const y of [2.2, 6.0]) b.boite([s * 1.5, y, ZS - 0.5], [2.0, 2.8, 0.08], BOIS);
    lu.boite([s * 0.35, 4.0, ZS - 0.56], [0.16, 0.9, 0.14], LAITON);
  }
  b.boite([0, 9.5, ZS - 0.3], [7.4, 0.7, 0.6], BOIS);

  // ---- étagères murales (deux niveaux) et galerie
  let graine = 1;
  for (const s of [-1, 1]) {
    const ry = s < 0 ? PI / 2 : -PI / 2;
    for (let z = ZS - 5; z > ZN + 3; z -= 9) {
      etagere(b, bl, [s * XM, 0, z], ry, 8.7, H_RAYON, graine++, {});
      etagere(b, bl, [s * XM, Y_GAL, z], ry, 8.7, 3.9, graine++, { socle: 0.15 });
      // pilastre entre deux travées
      b.boite([s * (XM - 0.45), 7.5, z - 4.5], [0.9, 15, 0.42], BOIS_SOMBRE);
      b.boite([s * (XM - 0.5), 14.9, z - 4.5], [1.1, 0.5, 0.7], BOIS);
    }
    // dalle de la galerie : large au-dessus des alcôves, étroite ailleurs
    b.boite([s * 16.95, Y_GAL - 0.25, -26], [14.1, 0.5, 41.8], BOIS);
    b.boite([s * 22.25, Y_GAL - 0.25, 18.95], [3.5, 0.5, 48.1], BOIS);
    b.boite([s * 22.25, Y_GAL - 0.25, -61.45], [3.5, 0.5, 29.1], BOIS);
    b.boite([s * 9.95, Y_GAL - 0.3, -26], [0.3, 0.8, 41.8], BOIS_SOMBRE);
    // balustrade de laiton
    const rampe = (x0: number, z0: number, x1: number, z1: number) => {
      const d = Math.hypot(x1 - x0, z1 - z0);
      const n = Math.max(1, Math.round(d / 1.5));
      lu.boite([(x0 + x1) / 2, Y_GAL + 1.25, (z0 + z1) / 2], [Math.abs(x1 - x0) + 0.14, 0.12, Math.abs(z1 - z0) + 0.14], LAITON);
      lu.boite([(x0 + x1) / 2, Y_GAL + 0.65, (z0 + z1) / 2], [Math.abs(x1 - x0) + 0.06, 0.06, Math.abs(z1 - z0) + 0.06], LAITON, undefined, 0.8);
      for (let k = 0; k <= n; k++) lu.boite([x0 + ((x1 - x0) * k) / n, Y_GAL + 0.62, z0 + ((z1 - z0) * k) / n], [0.09, 1.25, 0.09], LAITON, undefined, 0.9);
    };
    rampe(s * 9.98, -46.9, s * 9.98, -5.1);
    rampe(s * 9.98, -5.1, s * 20.5, -5.1);
    rampe(s * 9.98, -46.9, s * 20.5, -46.9);
    rampe(s * 20.5, -5.1, s * 20.5, ZS - 1);
    rampe(s * 20.5, -46.9, s * 20.5, ZN + 2);
    // consoles sous la galerie étroite
    for (let z = ZS - 9.5; z > -4; z -= 9) b.boite([s * 21.4, Y_GAL - 1.0, z], [2.6, 1.1, 0.4], BOIS_SOMBRE, [0, 0, s * 0.5]);

    // ---- rayonnages perpendiculaires (alcôves)
    for (const z of RAYONS_Z) {
      etagere(b, bl, [s * 16.1, 0, z + 0.05], 0, 13, H_RAYON, graine++, { fin: true, prof: 0.85 });
      etagere(b, bl, [s * 16.1, 0, z - 0.05], PI, 13, H_RAYON, graine++, { fin: true, prof: 0.85 });
      // joue côté nef : panneau, plaque de laiton, applique
      b.boite([s * 9.5, H_RAYON / 2 + 0.2, z], [0.3, H_RAYON + 0.4, 2.1], BOIS_SOMBRE);
      b.boite([s * 9.32, 5.0, z], [0.1, 6.6, 1.5], BOIS);
      lu.boite([s * 9.24, 6.6, z], [0.06, 0.9, 1.1], LAITON);
      lu.boite([s * 9.1, 4.4, z], [0.3, 0.12, 0.12], LAITON);
      ve.boite([s * 8.92, 4.55, z], [0.5, 0.42, 0.62], VERT);
    }
    // ---- rayonnages bas de l'entrée
    for (const z of [32, 22]) {
      etagere(b, bl, [s * 17.3, 0, z + 0.05], 0, 10.6, 6.2, graine++, { prof: 0.85 });
      etagere(b, bl, [s * 17.3, 0, z - 0.05], PI, 10.6, 6.2, graine++, { prof: 0.85 });
      b.boite([s * 11.9, 3.2, z], [0.3, 6.5, 2.1], BOIS_SOMBRE);
    }
    // ---- fenêtres hautes : lumineuses à l'est, arcades aveugles à l'ouest
    for (const z of FENETRES_Z) {
      b.boite([s * (XM - 0.12), 18.8, z], [0.3, 8.6, 5.0], BOIS_NOIR);
      if (s > 0) {
        lu.boite([s * (XM - 0.3), 18.8, z], [0.1, 7.8, 4.2], "#FFE7B0", undefined, 1.25);
        b.boite([s * (XM - 0.36), 18.8, z], [0.14, 7.8, 0.16], BOIS_NOIR);
        for (const y of [16.8, 18.8, 20.8]) b.boite([s * (XM - 0.36), y, z], [0.14, 0.14, 4.2], BOIS_NOIR);
      } else {
        b.boite([s * (XM - 0.3), 18.8, z], [0.1, 7.8, 4.2], "#3A2A20");
        b.boite([s * (XM - 0.36), 18.8, z], [0.14, 7.8, 0.16], BOIS_SOMBRE);
      }
    }
    // ---- alcôves : guéridon, lampe verte, échelle à roulettes
    for (const z of [-10.5, -19.5, -28.5, -37.5]) {
      const x = s * 20.6;
      b.cylindre([x, 0, z], 0.16, 1.4, BOIS_SOMBRE, 6);
      b.cylindre([x, 1.4, z], 0.9, 0.12, BOIS, 10);
      lu.cylindre([x, 1.52, z], 0.07, 0.6, LAITON, 6);
      ve.boite([x, 2.22, z], [0.62, 0.3, 0.62], VERT);
      bl.boite([x + 0.3, 1.6, z + 0.35], [0.5, 0.14, 0.7], RELIURES[(Math.abs(z) + (s > 0 ? 3 : 0)) % RELIURES.length], [0, 0.4, 0]);
    }
    for (const z of [-15, -33]) {
      // échelle appuyée sur la face sud du rayonnage
      const x = s * 18.4;
      const zf = z + 0.95;
      for (const dx of [-0.42, 0.42]) b.boite([x + dx, 4.3, zf + 0.75], [0.1, 8.9, 0.1], BOIS_CLAIR, [-0.17, 0, 0]);
      for (let k = 0; k < 9; k++) b.boite([x, 0.7 + k * 0.9, zf + 1.37 - k * 0.156], [0.84, 0.07, 0.12], BOIS_CLAIR);
    }
  }

  // ---- portique de l'entrée (porte le grand panneau)
  for (const s of [-1, 1]) {
    b.boite([s * 9.6, 4.4, PORTIQUE_Z], [1.2, 8.8, 1.2], BOIS_SOMBRE);
    b.boite([s * 9.6, 0.4, PORTIQUE_Z], [1.6, 0.8, 1.6], BOIS);
    b.boite([s * 9.6, 8.5, PORTIQUE_Z], [1.6, 0.5, 1.6], BOIS);
    lu.boite([s * 3.0, 8.4, PORTIQUE_Z + 0.75], [0.07, 0.75, 0.07], LAITON);
  }
  b.boite([0, 9.2, PORTIQUE_Z], [20.6, 0.9, 1.3], BOIS);
  b.boite([0, 9.75, PORTIQUE_Z], [21.4, 0.25, 1.6], BOIS_CLAIR);
  // cadres des panneaux sur pied
  for (const k of ["chuchotez", "courez"] as const) {
    const pn = PANNEAUX[k];
    b.boite([pn.p[0], pn.p[1] / 2 - 0.3, pn.p[2] - 0.2], [0.24, pn.p[1] - 0.6, 0.24], BOIS_SOMBRE);
    b.boite([pn.p[0], 0.15, pn.p[2] - 0.2], [1.6, 0.3, 1.1], BOIS);
    b.boite([pn.p[0], pn.p[1], pn.p[2] - 0.12], [pn.w + 0.3, pn.h + 0.3, 0.16], BOIS_NOIR);
  }
  b.boite([PANNEAUX.hasard.p[0], PANNEAUX.hasard.p[1], PANNEAUX.hasard.p[2] - 0.12], [PANNEAUX.hasard.w + 0.36, PANNEAUX.hasard.h + 0.36, 0.16], BOIS_NOIR);

  // ---- tables de lecture, chaises, lampes vertes, livres posés
  TABLES.forEach(([x, , z], i) => {
    b.boite([x, TABLE_H - 0.07, z], [4.0, 0.14, 2.0], BOIS_CLAIR);
    b.boite([x, TABLE_H - 0.3, z], [3.6, 0.3, 1.6], BOIS);
    for (const dx of [-1.75, 1.75]) for (const dz of [-0.78, 0.78]) b.boite([x + dx, (TABLE_H - 0.14) / 2, z + dz], [0.18, TABLE_H - 0.14, 0.18], BOIS_SOMBRE);
    const sx = x < 0 ? -1 : 1;
    lu.cylindre([x + sx * 1.3, TABLE_H, z - 0.45], 0.24, 0.07, LAITON, 8);
    lu.cylindre([x + sx * 1.3, TABLE_H, z - 0.45], 0.05, 0.72, LAITON, 6);
    ve.boite([x + sx * 1.3, TABLE_H + 0.82, z - 0.3], [1.0, 0.26, 0.5], VERT);
    for (const dz of i === 0 ? [-1.75] : [-1.75, 1.75]) {
      b.boite([x - sx * 0.6, 1.0, z + dz], [1.0, 0.12, 1.0], BOIS);
      b.boite([x - sx * 0.6, 1.75, z + dz * 1.26], [1.0, 1.4, 0.12], BOIS_SOMBRE);
      for (const ax of [-0.42, 0.42]) for (const az of [-0.42, 0.42]) b.boite([x - sx * 0.6 + ax, 0.47, z + dz + az], [0.1, 0.94, 0.1], BOIS_SOMBRE);
    }
    if (i > 0) {
      for (let q = 0; q < 3; q++) bl.boite([x - sx * 0.9, TABLE_H + 0.09 + q * 0.17, z + 0.2], [0.9 - q * 0.08, 0.16, 0.62], RELIURES[(i * 3 + q * 2) % RELIURES.length], [0, 0.2 * q - 0.1, 0]);
      bl.boite([x + sx * 0.2, TABLE_H + 0.08, z + 0.45], [0.7, 0.14, 0.95], RELIURES[(i * 5 + 1) % RELIURES.length], [0, 0.5, 0]);
    }
  });

  // ---- lustres de laiton
  for (const z of LUSTRES_Z) {
    lu.boite([0, 22.4, z], [0.12, 7.0, 0.12], LAITON, undefined, 0.8);
    lu.cylindre([0, 18.5, z], 2.3, 0.22, LAITON, 12);
    lu.cylindre([0, 18.9, z], 0.5, 0.5, LAITON, 8);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      lu.boite([Math.sin(a) * 2.2, 18.95, z + Math.cos(a) * 2.2], [0.16, 0.5, 0.16], "#FFF1C2", undefined, 1.3);
    }
  }

  // ---- le fond : estrade ronde, lutrin, étagères en arc, verrière
  b.cylindre([LUTRIN[0], 0, LUTRIN[2]], 5.0, 0.3, BOIS, 28);
  b.cylindre([LUTRIN[0], 0.3, LUTRIN[2]], 2.7, 0.3, BOIS_CLAIR, 24);
  b.cylindre([LUTRIN[0], 0.3, LUTRIN[2]], 5.0, 0.015, "#6E1A1E", 28);
  b.boite([LUTRIN[0], LUTRIN[1] + 0.1, LUTRIN[2] - 0.15], [1.1, 0.2, 1.1], BOIS_SOMBRE);
  b.boite([LUTRIN[0], LUTRIN[1] + H_PUPITRE / 2, LUTRIN[2] - 0.15], [0.34, H_PUPITRE, 0.34], BOIS_SOMBRE);
  lu.boite([LUTRIN[0], LUTRIN[1] + 0.5, LUTRIN[2] - 0.15], [0.4, 0.1, 0.4], LAITON);
  b.boite(PUPITRE, [3.2, 0.14, 2.0], BOIS, [A_LUTRIN, 0, 0]);
  {
    // rebord qui retient le livre (bord bas, côté lecteur)
    const y = 0.13 * Math.cos(A_LUTRIN) - 1.0 * Math.sin(A_LUTRIN);
    const z = 0.13 * Math.sin(A_LUTRIN) + 1.0 * Math.cos(A_LUTRIN);
    lu.boite([PUPITRE[0], PUPITRE[1] + y, PUPITRE[2] + z], [3.2, 0.16, 0.1], LAITON, [A_LUTRIN, 0, 0]);
  }
  for (let k = -3; k <= 3; k++) {
    const th = (k * 24 * PI) / 180;
    const h = k === 0 ? 9.2 : Math.abs(k) === 1 ? 11 : 12.2;
    etagere(b, bl, [LUTRIN[0] + R_ABSIDE * Math.sin(th), 0, LUTRIN[2] - R_ABSIDE * Math.cos(th)], -th, 4.6, h, graine++, { fin: true });
  }
  // verrière du nord
  b.boite([0, 17.2, ZN + 0.2], [7.4, 13.4, 0.4], BOIS_NOIR);
  lu.boite([0, 17.2, ZN + 0.45], [6.4, 12.4, 0.1], "#FFE9B8", undefined, 1.3);
  for (const x of [-1.07, 1.07]) b.boite([x, 17.2, ZN + 0.52], [0.16, 12.4, 0.12], BOIS_NOIR);
  for (const y of [13.2, 16.2, 19.2, 22.2]) b.boite([0, y, ZN + 0.52], [6.4, 0.16, 0.12], BOIS_NOIR);
  // deux globes et un meuble à fiches près du fond
  for (const s of [-1, 1]) {
    b.cylindre([s * 7.4, 0, -51.5], 0.5, 1.5, BOIS_SOMBRE, 8, 0.2);
    lu.boule([s * 7.4, 2.25, -51.5], [0.85, 0.85, 0.85], s < 0 ? "#3A6A5A" : "#A8742E", 1);
    lu.cylindre([s * 7.4, 1.4, -51.5], 1.0, 0.06, LAITON, 12);
  }
  return { structure: b.construire(), livres: bl.construire(), lum: lu.construire(), vert: ve.construire() };
}

// ------------------------------------------------------------------ La chambre du souvenir
export type MondeChambre = { piece: THREE.BufferGeometry; lum: THREE.BufferGeometry; bureau: THREE.BufferGeometry; chaise: THREE.BufferGeometry };
/** Lit : tête contre le mur du fond (nord), l'enfant calé sur ses oreillers ; chaise de maman à gauche du lit ; fenêtre de nuit ; bureau (souvenir de l'écriture). */
export const LIT = { x: 0.6, zTete: -6.0, zPied: -1.5, demi: 1.4 };
export const CHAISE_MAMAN: V3 = [-1.45, 0, -3.5];
export const BUREAU = { x: -0.9, z: 2.35, h: 1.72 };
export function construireChambre(): MondeChambre {
  const b = new Batisseur(true);
  const lu = new Batisseur(true);
  const bu = new Batisseur(true);
  const cs = new Batisseur(true);
  const P = (x: number, y: number, z: number): V3 => ch(x, y, z);
  b.boite(P(0, -0.1, 0), [18, 0.2, 16], "#7A5230");
  for (let i = -7; i < 8; i++) b.boite(P(i * 1.2, 0.005, 0), [0.06, 0.01, 16], "#5E3C20");
  b.boite(P(0, 5, -6.9), [18, 10, 0.4], "#8A6248");
  b.boite(P(-9.1, 5, 0), [0.4, 10, 16], "#7E5840");
  b.boite(P(9.1, 5, 0), [0.4, 10, 16], "#7E5840");
  b.boite(P(0, 0.45, -6.66), [18, 0.9, 0.12], "#5C3B22");
  for (let x = -8; x <= 8; x += 1.6) b.boite(P(x, 5.4, -6.68), [0.12, 9, 0.04], "#96705A");
  // tapis rond
  b.cylindre(P(-0.6, 0, -1.2), 3.2, 0.05, "#7A2E2A", 20);
  b.cylindre(P(-0.6, 0.05, -1.2), 2.6, 0.012, "#A8742E", 20);
  // le lit
  const { x, zTete, zPied, demi } = LIT;
  const zm = (zTete + zPied) / 2;
  const lg = zPied - zTete;
  b.boite(P(x, 0.55, zm), [2 * demi + 0.2, 0.5, lg + 0.2], "#5C3B22");
  b.boite(P(x, 1.05, zm), [2 * demi, 0.5, lg], "#EFE6D2");
  b.boite(P(x, 1.7, zTete - 0.15), [2 * demi + 0.3, 2.8, 0.3], "#4A2E1A");
  b.boite(P(x, 1.15, zPied + 0.14), [2 * demi + 0.3, 1.5, 0.24], "#4A2E1A");
  for (const s of [-1, 1]) b.boite(P(x + s * (demi + 0.1), 0.4, zPied + 0.14), [0.26, 0.8, 0.3], "#4A2E1A");
  // oreillers en appui (l'enfant est calé dessus)
  b.boite(P(x, 1.75, zTete + 0.75), [2.2, 0.5, 1.5], "#FBF6EA", [-0.85, 0, 0]);
  b.boite(P(x, 1.5, zTete + 0.45), [2.4, 0.6, 0.9], "#F2EADB");
  // couverture (à carreaux chauds) jusqu'à la poitrine
  b.boite(P(x, 1.42, zPied - 1.35), [2 * demi + 0.1, 0.34, 2.7], "#A8432E");
  b.boite(P(x, 1.6, zPied - 2.55), [2 * demi + 0.12, 0.12, 0.5], "#F2E2C0");
  for (let k = 0; k < 4; k++) b.boite(P(x, 1.595, zPied - 0.3 - k * 0.6), [2 * demi + 0.11, 0.012, 0.12], "#D9A52A");
  // table de chevet et lampe
  b.boite(P(3.0, 0.75, -5.6), [1.4, 1.5, 1.4], "#5C3B22");
  lu.cylindre(P(3.0, 1.5, -5.6), 0.12, 0.7, "#C9A24A", 6);
  lu.boite(P(3.0, 2.5, -5.6), [0.9, 0.7, 0.9], "#FFE2A0", undefined, 1.3);
  // fenêtre de nuit, étoiles
  b.boite(P(-4.6, 5.0, -6.66), [3.6, 4.4, 0.14], "#3E2616");
  lu.boite(P(-4.6, 5.0, -6.6), [3.0, 3.8, 0.1], "#2A3A78", undefined, 1.1);
  b.boite(P(-4.6, 5.0, -6.52), [0.14, 3.8, 0.08], "#3E2616");
  b.boite(P(-4.6, 5.0, -6.52), [3.0, 0.14, 0.08], "#3E2616");
  for (let k = 0; k < 9; k++) lu.boite(P(-5.9 + alea(k + 3) * 2.6, 3.5 + alea(k + 31) * 3.0, -6.54), [0.08, 0.08, 0.04], "#FFF6D0", undefined, 1.4);
  lu.boite(P(-3.75, 6.1, -6.54), [0.5, 0.5, 0.04], "#FFF1C2", undefined, 1.4);
  // étagère à jouets : un petit bateau, un loup en peluche, des livres
  b.boite(P(5.6, 3.2, -6.4), [3.6, 0.14, 0.9], "#5C3B22");
  b.boite(P(5.6, 5.0, -6.4), [3.6, 0.14, 0.9], "#5C3B22");
  b.boite(P(4.7, 3.5, -6.3), [1.3, 0.4, 0.5], "#7C5431");
  b.boite(P(4.7, 4.05, -6.3), [0.07, 0.9, 0.07], "#3E2616");
  b.boite(P(4.9, 4.0, -6.3), [0.5, 0.6, 0.04], "#F2E2C0");
  b.boite(P(6.4, 3.62, -6.3), [0.7, 0.6, 0.5], "#8A8A92");
  b.boite(P(6.65, 4.02, -6.3), [0.36, 0.34, 0.4], "#8A8A92");
  for (const s of [-1, 1]) b.boite(P(6.65 + s * 0.12, 4.26, -6.3), [0.1, 0.16, 0.1], "#6A6A72");
  for (let k = 0; k < 7; k++) b.boite(P(4.3 + k * 0.36, 5.5, -6.3), [0.3, 0.8 + alea(k) * 0.2, 0.5], RELIURES[(k * 3) % RELIURES.length]);
  // la chaise de maman (à gauche du lit)
  const [cx, , cz] = CHAISE_MAMAN;
  cs.boite(P(cx, 1.12, cz), [1.1, 0.14, 1.1], "#5C3B22");
  cs.boite(P(cx - 0.55, 2.0, cz), [0.14, 1.9, 1.1], "#4A2E1A");
  for (const ax of [-0.46, 0.46]) for (const az of [-0.46, 0.46]) cs.boite(P(cx + ax, 0.53, cz + az), [0.12, 1.06, 0.12], "#4A2E1A");
  // le bureau du souvenir de l'écriture (affiché seulement dans ce souvenir) : plateau, encrier, chandelier
  bu.boite(P(BUREAU.x, BUREAU.h - 0.07, BUREAU.z), [3.4, 0.14, 1.5], "#6A4426");
  for (const ax of [-1.5, 1.5]) for (const az of [-0.6, 0.6]) bu.boite(P(BUREAU.x + ax, (BUREAU.h - 0.14) / 2, BUREAU.z + az), [0.16, BUREAU.h - 0.14, 0.16], "#4A2E1A");
  bu.boite(P(BUREAU.x, BUREAU.h - 0.4, BUREAU.z), [3.0, 0.4, 1.2], "#5C3B22");
  bu.boite(P(BUREAU.x + 1.25, BUREAU.h + 0.14, BUREAU.z + 0.1), [0.3, 0.28, 0.3], "#20242E");
  bu.cylindre(P(BUREAU.x - 1.25, BUREAU.h, BUREAU.z + 0.1), 0.2, 0.08, "#C9A24A", 8);
  bu.cylindre(P(BUREAU.x - 1.25, BUREAU.h, BUREAU.z + 0.1), 0.06, 0.5, "#F4EAD0", 6);
  // chaise du bureau
  bu.boite(P(BUREAU.x, 1.12, BUREAU.z - 1.25), [1.1, 0.14, 1.1], "#5C3B22");
  bu.boite(P(BUREAU.x, 2.0, BUREAU.z - 1.8), [1.1, 1.9, 0.14], "#4A2E1A");
  return { piece: b.construire(), lum: lu.construire(), bureau: bu.construire(), chaise: cs.construire() };
}

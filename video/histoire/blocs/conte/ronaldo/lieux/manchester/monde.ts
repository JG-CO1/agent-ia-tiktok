/**
 * Lieu « manchester » (vidéo Ronaldo, agent C) — géométries du décor (module SANS React), toutes génériques, AUCUNE inscription :
 *   - ville de briques rouges autour du stade : rangées de maisons mitoyennes (toits d'ardoise, souches de cheminée), usines et grandes cheminées ;
 *   - la rue de briques (trottoirs, réverbères, pavés mouillés) qui mène au stade ; un bus à impériale générique (sans inscription) ;
 *   - le terrain d'entraînement (pelouse rayée, cage avec filet, plots, grillage, mâts d'éclairage, banc, petit pavillon de briques) ;
 *   - le vestiaire (casiers en bois, tenues rouges pliées, banc, néons, porte), la salle de la sphère dorée, le tarmac et l'avion (blocs, sans livrée).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";
import { AE, BANC, H_ASSISE, PORTE, RUE_DEMI, RUE_Z0, RUE_Z1, SA, TR, TR_BUT_X, VE } from "./pos";

const PI = Math.PI;
const BRIQUES = ["#8E3B2C", "#9A4231", "#83362A", "#A2483A", "#7C3326", "#94402E"];
const ARDOISE = ["#3A3E46", "#43474F", "#34383F"];
const PORTES = ["#1F3A5C", "#2E2E33", "#5A1E22", "#1E4A3A", "#3B2E4A"];

export const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);

/**
 * Rangée de `n` maisons mitoyennes en briques dans le repère local (façade côté +z local, à z = 0 ; la rangée s'étend vers −z).
 * Largeur d'une maison 8, profondeur 14, deux étages (h ≈ 12), toit à deux pans, souches de cheminée, fenêtres (quelques-unes allumées), portes.
 */
export function rangee(b: Batisseur, l: Batisseur, n: number, graine: number, detail = true) {
  const W = 8;
  const D = 14;
  for (let i = 0; i < n; i++) {
    const x = (i - (n - 1) / 2) * W;
    const g = graine * 13.7 + i * 3.1;
    const h = 11.5 + (alea(g) > 0.7 ? 1.2 : 0);
    const brique = BRIQUES[Math.floor(alea(g * 1.3) * BRIQUES.length)];
    b.boite([x, h / 2, -D / 2], [W - 0.05, h, D], brique);
    // bandeau de pierre claire entre les étages, appuis de fenêtre
    if (detail) b.boite([x, 6.1, 0.08], [W - 0.05, 0.35, 0.3], "#B9AE9C");
    // toit : deux pans (prisme), faîtage le long de x
    b.dans([x, h, -D / 2], PI / 2, () => b.pignon([0, 0, 0], D + 0.6, 4.2, W - 0.02, ARDOISE[Math.floor(alea(g * 2.1) * ARDOISE.length)]));
    // souche de cheminée sur le faîtage (mitoyenne)
    if (i % 2 === 0) {
      b.boite([x + W / 2, h + 4.6, -D / 2], [1.4, 2.6, 2.6], brique);
      b.boite([x + W / 2 - 0.35, h + 6.1, -D / 2], [0.45, 0.6, 0.45], "#6E4A3A");
      b.boite([x + W / 2 + 0.35, h + 6.1, -D / 2], [0.45, 0.6, 0.45], "#6E4A3A");
    }
    if (!detail) {
      // au loin : une bande de fenêtres sombres suffit
      b.boite([x, 3.6, 0.06], [W - 1.6, 1.8, 0.12], "#2A2F38");
      b.boite([x, 8.6, 0.06], [W - 1.6, 1.8, 0.12], "#2A2F38");
      continue;
    }
    // porte (côté gauche) avec imposte, fenêtre en baie au rez-de-chaussée, deux fenêtres à l'étage
    b.boite([x - 2.3, 1.85, 0.07], [1.9, 3.7, 0.14], PORTES[Math.floor(alea(g * 3.3) * PORTES.length)]);
    b.boite([x - 2.3, 3.95, 0.07], [1.9, 0.5, 0.14], "#2A2F38");
    b.boite([x - 2.3, 0.12, 0.6], [2.4, 0.24, 1.2], "#8C8C88");
    const allume = (k: number) => alea(g * 7.7 + k) > 0.62;
    const fen = (fx: number, fy: number, w: number, hh: number, k: number) => {
      b.boite([fx, fy, 0.05], [w + 0.5, hh + 0.5, 0.1], "#E4DED2");
      if (allume(k)) l.boite([fx, fy, 0.14], [w, hh, 0.08], "#F2C878", undefined, 1.25);
      else b.boite([fx, fy, 0.14], [w, hh, 0.08], "#2C333E");
      b.boite([fx, fy - hh / 2 - 0.25, 0.3], [w + 0.7, 0.22, 0.5], "#C8C0B2");
    };
    fen(x + 1.3, 2.9, 3.2, 2.6, 1);
    fen(x - 2.0, 8.6, 1.8, 2.4, 2);
    fen(x + 2.0, 8.6, 1.8, 2.4, 3);
  }
}

/** Exécute `f` dans le même repère local pour deux bâtisseurs (murs + fenêtres allumées). */
const deux = (b: Batisseur, l: Batisseur, p: V3, ry: number, f: () => void) => b.dans(p, ry, () => l.dans(p, ry, f));

/** Usine de briques : grand hangar à toit en dents de scie et haute cheminée (repère local, base au sol). */
function usine(b: Batisseur, graine: number) {
  const brique = BRIQUES[Math.floor(alea(graine) * BRIQUES.length)];
  b.boite([0, 9, 0], [34, 18, 24], brique);
  for (let k = 0; k < 5; k++) b.dans([-13.6 + k * 6.8, 18, 0], PI / 2, () => b.pignon([0, 0, 0], 24, 3.6, 6.6, "#4A4E56"));
  for (let k = 0; k < 6; k++) b.boite([-14 + k * 5.6, 9, 12.05], [2.4, 7, 0.12], "#2E343E");
  const hc = 40 + alea(graine * 3) * 18;
  b.cylindre([12, 0, -6], 2.0, hc, brique, 10, 1.5);
  b.cylindre([12, hc - 2.2, -6], 1.75, 2.2, "#2C2420", 10, 1.75);
}

/** Ville de briques autour du stade (et du terrain d'entraînement) : rangées de maisons, usines, sol. Exclusions : stade, rue, terrain. */
export function construireVille(): { murs: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; sol: THREE.BufferGeometry } {
  const b = new Batisseur(false);
  const l = new Batisseur(false);
  const s = new Batisseur(false);
  const exclu = (x: number, z: number) =>
    (x / 155) ** 2 + (z / 128) ** 2 < 1 || (Math.abs(x) < 30 && z > 90 && z < 345) || (Math.abs(x - TR[0]) < 62 && Math.abs(z - TR[2]) < 48);
  let k = 0;
  for (let gx = -11; gx <= 11; gx++)
    for (let gz = -10; gz <= 10; gz++) {
      const x = gx * 46 + (alea(gx * 7.1 + gz) - 0.5) * 6;
      const z = gz * 40;
      const r = Math.hypot(x / 1.15, z);
      if (r > 470 || exclu(x, z) || exclu(x + 22, z) || exclu(x - 22, z)) continue;
      k++;
      const g = gx * 31.7 + gz * 5.3;
      if (alea(g) > 0.9 && r > 190) {
        b.dans([x, 0, z], alea(g * 2) > 0.5 ? 0 : PI, () => usine(b, g));
        continue;
      }
      // deux rangées dos à dos (façades vers +z et −z), detail réduit au loin
      const det = r < 300;
      deux(b, l, [x, 0, z + 14.2], 0, () => rangee(b, l, 5, g, det));
      deux(b, l, [x, 0, z - 14.2], PI, () => rangee(b, l, 5, g + 0.5, det));
    }
  void k;
  // sol : asphalte sombre, parvis plus clair autour du stade, rues (bandes)
  s.quad([-900, -0.06, -900], [-900, -0.06, 900], [900, -0.06, 900], [900, -0.06, -900], "#4C5057");
  for (let gz = -10; gz <= 10; gz++) bx(s, -560, 560, -0.05, -0.02, gz * 40 + 15, gz * 40 + 25, "#3E4249");
  s.disque([0, -0.03, 0], 150, "#6A6D72", 48);
  return { murs: b.construire(), fenetres: l.construire(), sol: s.construire() };
}

/** Grandes cheminées d'usine isolées, en silhouette au-delà de la ville (insensibles au brouillard dans Decor). */
export function construireCheminees(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  for (let i = 0; i < 22; i++) {
    const u = (i / 22) * 2 * PI + alea(i * 3.3) * 0.2;
    const r = 520 + alea(i * 1.7) * 220;
    const x = Math.cos(u) * r;
    const z = Math.sin(u) * r;
    const h = 60 + alea(i * 5.1) * 50;
    b.cylindre([x, 0, z], 3.2, h, "#6E3A30", 8, 2.3);
    b.cylindre([x, h - 3, z], 2.6, 3, "#2A2220", 8, 2.6);
    b.boite([x, 9, z + 10], [40, 18, 26], "#5A3A34");
  }
  return b.construire();
}

/** La rue de briques (axe z) : deux rangées de façades détaillées face à face, trottoirs, bordures, réverbères, chaussée pavée. */
export function construireRue(): { murs: THREE.BufferGeometry; fenetres: THREE.BufferGeometry; sol: THREE.BufferGeometry; lampes: V3[] } {
  const b = new Batisseur(false);
  const l = new Batisseur(false);
  const s = new Batisseur(false);
  const L = RUE_Z1 - RUE_Z0;
  const n = Math.floor(L / 8);
  const zc = (RUE_Z0 + RUE_Z1) / 2;
  // façades vers la rue : côté −x (façade vers +x), côté +x (façade vers −x)
  deux(b, l, [-RUE_DEMI, 0, zc], PI / 2, () => rangee(b, l, n, 101, true));
  deux(b, l, [RUE_DEMI, 0, zc], -PI / 2, () => rangee(b, l, n, 202, true));
  // chaussée (pavés : bandes légèrement différentes), trottoirs, bordures
  for (let i = 0; i < L / 2; i++) bx(s, -8, 8, -0.04, 0.0, RUE_Z0 + i * 2, RUE_Z0 + i * 2 + 2, i % 2 ? "#454A52" : "#4B5058");
  for (const sg of [-1, 1]) {
    bx(s, sg > 0 ? 8 : -RUE_DEMI, sg > 0 ? RUE_DEMI : -8, 0, 0.32, RUE_Z0, RUE_Z1, "#7A7C80");
    bx(s, sg > 0 ? 7.8 : -8.2, sg > 0 ? 8.2 : -7.8, 0, 0.36, RUE_Z0, RUE_Z1, "#9A9C9E");
  }
  // marquage discontinu au centre (blanc), sans texte
  for (let z = RUE_Z0 + 2; z < RUE_Z1; z += 9) bx(s, -0.15, 0.15, 0.0, 0.03, z, z + 4.5, "#D8D8D2");
  // réverbères (fût sombre, lanterne)
  const lampes: V3[] = [];
  for (let z = RUE_Z0 + 12; z < RUE_Z1; z += 30)
    for (const sg of [-1, 1]) {
      const x = sg * 9.2;
      const zz = z + (sg > 0 ? 15 : 0);
      b.cylindre([x, 0, zz], 0.22, 9, "#23262C", 6);
      b.boite([x - sg * 0.8, 9, zz], [1.8, 0.2, 0.25], "#23262C");
      l.boite([x - sg * 1.6, 8.6, zz], [0.8, 0.8, 0.8], "#F6D89A", undefined, 1.4);
      lampes.push([x - sg * 1.6, 8.5, zz]);
    }
  return { murs: b.construire(), fenetres: l.construire(), sol: s.construire(), lampes };
}

/** Bus à impériale GÉNÉRIQUE (aucune inscription, aucune marque) : repère local, cap −z, base au sol, longueur 19. */
export function construireBus(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  const bas = "#7A2430";
  const haut = "#E2D6BC";
  b.boite([0, 2.6, 0], [4.3, 3.6, 19], bas);
  b.boite([0, 5.9, 0.4], [4.3, 3.0, 18.2], haut);
  b.boite([0, 7.5, 0.4], [4.1, 0.3, 17.8], "#CFC4AA");
  // vitres : deux bandeaux sombres sur chaque flanc, pare-brise
  for (const sx of [-1, 1]) {
    b.boite([sx * 2.17, 3.4, 0.6], [0.06, 1.5, 16], "#20262E");
    b.boite([sx * 2.17, 6.0, 0.4], [0.06, 1.5, 17]  , "#20262E");
  }
  b.boite([0, 3.3, -9.52], [3.8, 2.0, 0.06], "#2A323C");
  b.boite([0, 6.0, -9.12], [3.8, 1.5, 0.06], "#2A323C");
  // roues
  for (const z of [-6.2, 6.0])
    for (const sx of [-1, 1]) b.dans([sx * 2.05, 1.05, z], 0, () => b.boite([0, 0, 0], [0.7, 2.1, 2.1], "#141518"));
  return b.construire();
}
/** Phares avant du bus (position locale). */
export const PHARES_BUS: V3[] = [[-1.5, 1.6, -9.6], [1.5, 1.6, -9.6]];

/** Terrain d'entraînement (centre TR) : pelouse rayée 70 × 46, lignes, cage avec filet (ouverture −x), plots, grillage, mâts, banc, pavillon. */
export function construireEntrainement(): { sol: THREE.BufferGeometry; lignes: THREE.BufferGeometry; objets: THREE.BufferGeometry; filet: THREE.BufferGeometry; lampes: V3[] } {
  const s = new Batisseur(false);
  const li = new Batisseur(false);
  const o = new Batisseur(false);
  const f = new Batisseur(false);
  const [cx, , cz] = TR;
  s.quad([cx - 60, -0.02, cz - 46], [cx - 60, -0.02, cz + 46], [cx + 60, -0.02, cz + 46], [cx + 60, -0.02, cz - 46], "#3D5C3E");
  for (let j = 0; j < 10; j++) {
    const x0 = cx - 35 + j * 7;
    s.quad([x0, 0, cz - 23], [x0, 0, cz + 23], [x0 + 7, 0, cz + 23], [x0 + 7, 0, cz - 23], j % 2 ? "#3F7A40" : "#478546");
  }
  const L = "#E8ECEE";
  bx(li, cx - 35, cx + 35, 0.01, 0.04, cz - 23.15, cz - 22.85, L);
  bx(li, cx - 35, cx + 35, 0.01, 0.04, cz + 22.85, cz + 23.15, L);
  bx(li, cx - 35.15, cx - 34.85, 0.01, 0.04, cz - 23, cz + 23, L);
  bx(li, cx + 34.85, cx + 35.15, 0.01, 0.04, cz - 23, cz + 23, L);
  bx(li, TR_BUT_X - 9, TR_BUT_X - 8.7, 0.01, 0.04, cz - 11, cz + 11, L);
  bx(li, TR_BUT_X - 9, TR_BUT_X, 0.01, 0.04, cz - 11.15, cz - 10.85, L);
  bx(li, TR_BUT_X - 9, TR_BUT_X, 0.01, 0.04, cz + 10.85, cz + 11.15, L);
  // cage (ouverture vers −x) : poteaux, barre, filet en grille
  const BZ = 5.2;
  const HB = 3.9;
  const PF = 2.6;
  const xg = TR_BUT_X;
  for (const sz of [-1, 1]) {
    bx(o, xg - 0.16, xg + 0.16, 0, HB + 0.16, cz + sz * BZ - 0.16, cz + sz * BZ + 0.16, "#F4F4F0", 1.1);
    bx(o, xg + PF - 0.06, xg + PF + 0.06, 0, HB - 0.5, cz + sz * BZ - 0.06, cz + sz * BZ + 0.06, "#B8BCC2");
  }
  bx(o, xg - 0.16, xg + 0.16, HB, HB + 0.32, cz - BZ - 0.16, cz + BZ + 0.16, "#F4F4F0", 1.1);
  const e = 0.045;
  for (let z = -BZ; z <= BZ + 0.01; z += 0.7) bx(f, xg + PF - e, xg + PF + e, 0, HB - 0.5, cz + z - e, cz + z + e, "#E2E6EA");
  for (let y = 0.3; y <= HB - 0.5; y += 0.7) bx(f, xg + PF - e, xg + PF + e, y - e, y + e, cz - BZ, cz + BZ, "#E2E6EA");
  for (let z = -BZ; z <= BZ + 0.01; z += 0.7) bx(f, xg, xg + PF, HB - 0.5 - e, HB - 0.5 + e, cz + z - e, cz + z + e, "#E2E6EA");
  for (const sz of [-1, 1]) for (let y = 0.3; y <= HB - 0.5; y += 0.7) bx(f, xg, xg + PF, y - e, y + e, cz + sz * BZ - e, cz + sz * BZ + e, "#E2E6EA");
  // plots orange (slalom) et mannequins d'entraînement (silhouettes unies, sans visage)
  for (let i = 0; i < 7; i++) o.cone([cx - 20 + i * 3.6, 0, cz - 12 + (i % 2) * 1.6], 0.42, 0.75, "#E8742A", 6);
  for (let i = 0; i < 4; i++) {
    const x = TR_BUT_X - 13;
    const z = cz - 3.2 + i * 1.3 - 6;
    o.boite([x, 1.3, z], [0.7, 2.6, 0.35], "#2E3440");
    o.boite([x, 2.9, z], [0.5, 0.5, 0.35], "#2E3440");
  }
  // grillage vert foncé autour (poteaux + panneaux semi-opaques figurés par des barres)
  const grille = (x0: number, z0: number, x1: number, z1: number) => {
    const d = Math.hypot(x1 - x0, z1 - z0);
    const nP = Math.round(d / 5);
    for (let k = 0; k <= nP; k++) {
      const x = x0 + ((x1 - x0) * k) / nP;
      const z = z0 + ((z1 - z0) * k) / nP;
      o.boite([x, 2.6, z], [0.18, 5.2, 0.18], "#1E3A2C");
    }
    const ry = Math.atan2(x1 - x0, z1 - z0);
    o.dans([(x0 + x1) / 2, 0, (z0 + z1) / 2], ry, () => {
      for (const y of [0.4, 2.6, 5.1]) o.boite([0, y, 0], [0.1, 0.12, d], "#2A4A38");
    });
  };
  grille(cx - 42, cz - 32, cx + 42, cz - 32);
  grille(cx + 42, cz - 32, cx + 42, cz + 32);
  grille(cx - 42, cz - 32, cx - 42, cz + 32);
  grille(cx - 42, cz + 32, cx - 20, cz + 32);
  grille(cx - 4, cz + 32, cx + 42, cz + 32);
  // mâts d'éclairage
  const lampes: V3[] = [];
  for (const [x, z] of [[cx - 38, cz - 29], [cx + 38, cz - 29], [cx - 38, cz + 29], [cx + 38, cz + 29]]) {
    o.cylindre([x, 0, z], 0.35, 22, "#3A3E46", 6);
    o.boite([x, 22.6, z], [3.2, 1.6, 0.8], "#2A2E36");
    lampes.push([x, 22.6, z]);
  }
  // banc (assise le long de x, dossier côté +z, face à −z) : bois sombre mouillé, pieds métal
  const [bxx, , bzz] = BANC;
  bx(o, bxx - 4.2, bxx + 4.2, H_ASSISE - 0.16, H_ASSISE, bzz - 0.7, bzz + 0.6, "#5A4636");
  bx(o, bxx - 4.2, bxx + 4.2, H_ASSISE + 0.3, H_ASSISE + 1.5, bzz + 0.55, bzz + 0.75, "#5A4636");
  for (const dx of [-3.7, 0, 3.7]) {
    bx(o, bxx + dx - 0.1, bxx + dx + 0.1, 0, H_ASSISE - 0.16, bzz - 0.5, bzz - 0.3, "#30333A");
    bx(o, bxx + dx - 0.1, bxx + dx + 0.1, 0, H_ASSISE + 1.5, bzz + 0.5, bzz + 0.7, "#30333A");
  }
  // petit pavillon de briques (vestiaires du centre) derrière le banc, toit plat, fenêtres sombres
  bx(o, cx - 34, cx - 6, 0, 8, cz + 36, cz + 46, "#8A3A2C");
  bx(o, cx - 34.4, cx - 5.6, 8, 8.6, cz + 35.6, cz + 46.4, "#4A4E56");
  for (let k = 0; k < 5; k++) bx(o, cx - 31 + k * 5.4, cx - 28.6 + k * 5.4, 3.2, 5.6, cz + 35.92, cz + 36.0, "#28303A");
  return { sol: s.construire(), lignes: li.construire(), objets: o.construire(), filet: f.construire(), lampes };
}

/** Vestiaire (centre VE) : carrelage, murs bas rouge sombre / hauts crème, rangée de casiers en bois (tenues rouges pliées), banc, néons, fenêtres hautes, porte (mur +x). */
export function construireVestiaire(): { piece: THREE.BufferGeometry; mobilier: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const p = new Batisseur(true);
  const m = new Batisseur(true);
  const l = new Batisseur(true);
  const [cx, , cz] = VE;
  for (let i = -9; i < 9; i++) for (let j = -4; j < 8; j++) p.boite([cx + i * 2 + 1, -0.05, cz + j * 2 + 1], [1.96, 0.1, 1.96], (i + j) % 2 ? "#BEC2C8" : "#B0B5BC");
  // mur du fond (−z) : bas rouge sombre, haut crème ; fenêtres hautes (lumière grise de pluie)
  p.boite([cx, 1.5, cz - 6.6], [36, 3.0, 0.3], "#5E1A20");
  p.boite([cx, 6.6, cz - 6.6], [36, 7.2, 0.3], "#E2D8C6");
  for (const x of [-12, -4, 4, 12]) l.boite([cx + x, 8.6, cz - 6.42], [5, 1.6, 0.08], "#B9C6D6", undefined, 1.05);
  // murs latéraux ; le mur +x est percé d'une porte (PORTE) : montants et linteau
  p.boite([cx - 17.9, 5.1, cz + 4], [0.3, 10.2, 22], "#5E1A20");
  const zp = PORTE[2];
  p.boite([cx + 17.9, 5.1, (cz - 7 + zp - 1.6) / 2], [0.3, 10.2, zp - 1.6 - (cz - 7)], "#5E1A20");
  p.boite([cx + 17.9, 5.1, (zp + 1.6 + cz + 15) / 2], [0.3, 10.2, cz + 15 - (zp + 1.6)], "#5E1A20");
  p.boite([cx + 17.9, 7.6, zp], [0.3, 5.2, 3.2], "#5E1A20");
  bx(m, cx + 17.6, cx + 17.75, 0, 5.15, zp - 1.75, zp - 1.6, "#2A2A2E");
  bx(m, cx + 17.6, cx + 17.75, 0, 5.15, zp + 1.6, zp + 1.75, "#2A2A2E");
  bx(m, cx + 17.6, cx + 17.75, 5.0, 5.15, zp - 1.75, zp + 1.75, "#2A2A2E");
  p.boite([cx, 10.25, cz + 4], [36, 0.2, 22], "#2A2E36");
  // casiers (niches ouvertes) le long du mur du fond, tenues rouges pliées, chaussures, maillots suspendus (unis, sans numéro)
  for (let k = -6; k <= 6; k++) {
    const x = cx + k * 2.5;
    bx(m, x - 1.2, x + 1.2, 0, 0.12, cz - 6.45, cz - 4.6, "#4A3424");
    bx(m, x - 1.25, x - 1.12, 0, 5.6, cz - 6.45, cz - 4.6, "#7A5638");
    bx(m, x + 1.12, x + 1.25, 0, 5.6, cz - 6.45, cz - 4.6, "#7A5638");
    bx(m, x - 1.2, x + 1.2, 5.5, 5.65, cz - 6.45, cz - 4.6, "#7A5638");
    bx(m, x - 1.15, x + 1.15, 0.12, 5.5, cz - 6.47, cz - 6.4, "#5E422C");
    bx(m, x - 1.15, x + 1.15, 4.4, 4.5, cz - 6.45, cz - 4.7, "#6A4A30");
    bx(m, x - 1.15, x + 1.15, 1.0, 1.08, cz - 6.45, cz - 4.7, "#6A4A30");
    bx(m, x - 0.7, x + 0.7, 1.08, 1.45, cz - 6.2, cz - 5.2, k % 3 === 0 ? "#F2F2F2" : "#B8202A");
    bx(m, x - 0.6, x - 0.1, 0.12, 0.45, cz - 5.8, cz - 5.0, "#1C1C1C");
    bx(m, x + 0.1, x + 0.6, 0.12, 0.45, cz - 5.8, cz - 5.0, "#1C1C1C");
    bx(m, x - 0.05, x + 0.05, 2.1, 4.0, cz - 6.35, cz - 6.25, "#9AA0A8");
    bx(m, x - 0.55, x + 0.55, 2.3, 3.9, cz - 6.35, cz - 6.15, "#B8202A");
  }
  // banc central devant les casiers
  bx(m, cx - 16, cx + 16, 1.0, 1.25, cz - 1.6, cz - 0.1, "#8A6440");
  for (let k = -6; k <= 6; k += 2) bx(m, cx + k * 2.5 - 0.15, cx + k * 2.5 + 0.15, 0, 1.0, cz - 1.3, cz - 0.4, "#3A3E48");
  // tableau tactique (aplat vert sombre, traits blancs sans texte) sur le mur −x
  bx(m, cx - 17.7, cx - 17.6, 3.2, 7.2, cz + 0.5, cz + 7.5, "#1E3A2C");
  for (let k = 0; k < 4; k++) bx(m, cx - 17.58, cx - 17.55, 4 + k * 0.8, 4.1 + k * 0.8, cz + 1.4 + k * 0.6, cz + 4.5 + k * 0.5, "#DDE2DA");
  // néons au plafond
  for (const x of [-11, 0, 11]) bx(l, cx + x - 3, cx + x + 3, 10.0, 10.15, cz - 0.6, cz - 0.2, "#F4F8FF", 1.6);
  return { piece: p.construire(), mobilier: m.construire(), lum: l.construire() };
}

/** Salle de la sphère dorée (centre SA) : sol noir brillant, fond rouge sombre à colonnes lumineuses, socle central. */
export function construireSalle(): { piece: THREE.BufferGeometry; lum: THREE.BufferGeometry } {
  const p = new Batisseur(false);
  const l = new Batisseur(false);
  const [cx, , cz] = SA;
  p.disque([cx, 0, cz], 70, "#0E0F14", 48);
  p.anneau([cx, 0, cz], 0, 6, 0.6, "#1C1D24", "#2A2B34", 0, 36);
  for (let i = 0; i < 26; i++) {
    const u = PI * 0.18 + (i / 25) * PI * 0.64;
    const x = cx + Math.cos(u + PI) * 34;
    const z = cz - Math.sin(u) * 30;
    const ry = Math.atan2(cx - x, cz - z);
    p.dans([x, 0, z], ry, () => p.boite([0, 11, 0], [4.4, 22, 0.6], i % 2 ? "#3A0E14" : "#2C0A10"));
    if (i % 2 === 0) l.dans([x, 0, z], ry, () => l.boite([0, 11, 0.4], [0.35, 21, 0.1], "#E04A50", undefined, 1.1));
  }
  return { piece: p.construire(), lum: l.construire() };
}

/** Aéroport (centre AE) au crépuscule : tarmac, piste (bandes blanches, feux), terminal bas aux baies éclairées, tour de contrôle générique. */
export function construireAeroport(): { sol: THREE.BufferGeometry; bati: THREE.BufferGeometry; feux: THREE.BufferGeometry } {
  const s = new Batisseur(false);
  const b = new Batisseur(false);
  const f = new Batisseur(false);
  const [cx, , cz] = AE;
  s.quad([cx - 700, -0.05, cz - 400], [cx - 700, -0.05, cz + 400], [cx + 900, -0.05, cz + 400], [cx + 900, -0.05, cz - 400], "#5C6156");
  bx(s, cx - 120, cx + 820, -0.03, 0.0, cz - 34, cz + 12, "#3E4248");
  bx(s, cx - 120, cx + 820, -0.02, 0.01, cz - 30, cz + 8, "#33373D");
  for (let x = cx - 100; x < cx + 800; x += 16) bx(s, x, x + 8, 0.0, 0.03, cz - 11.3, cz - 10.7, "#E8E8E2");
  for (const z of [cz - 29.6, cz + 7.6]) bx(s, cx - 120, cx + 820, 0.0, 0.03, z - 0.2, z + 0.2, "#E8E8E2");
  for (let x = cx - 100; x < cx + 800; x += 12) {
    f.boite([x, 0.25, cz - 31.5], [0.5, 0.5, 0.5], "#FFF2C8", undefined, 1.6);
    f.boite([x, 0.25, cz + 9.5], [0.5, 0.5, 0.5], "#FFF2C8", undefined, 1.6);
  }
  // terminal (au fond, −z), baies éclairées ; tour de contrôle
  bx(b, cx - 160, cx + 160, 0, 14, cz - 120, cz - 90, "#7E848C");
  for (let k = 0; k < 40; k++) f.boite([cx - 156 + k * 8, 7, cz - 89.9], [6.6, 5.5, 0.1], "#F2CE8A", undefined, 1.3);
  bx(b, cx - 170, cx + 170, 14, 15.2, cz - 124, cz - 86, "#4A4E56");
  b.cylindre([cx + 120, 0, cz - 140], 4, 40, "#8A9098", 10);
  b.cylindre([cx + 120, 40, cz - 140], 7.5, 6, "#3A4450", 10, 8.5);
  f.boite([cx + 120, 43, cz - 140], [14.5, 3.2, 14.5], "#9FD0F0", undefined, 1.1);
  return { sol: s.construire(), bati: b.construire(), feux: f.construire() };
}

/** Avion de ligne GÉNÉRIQUE en blocs (aucune livrée, aucune inscription) : repère local, nez à +x, roues au sol (y = 0), longueur ≈ 40. */
export function construireAvion(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  const blanc = "#ECEEF2";
  const gris = "#B9C0CA";
  b.boite([0, 4.2, 0], [34, 4.6, 4.6], blanc);
  b.boite([18.6, 4.0, 0], [3.6, 3.8, 3.8], blanc);
  b.boite([21.1, 3.8, 0], [1.8, 2.8, 2.8], blanc);
  b.boite([21.0, 4.7, 0], [1.4, 0.9, 2.9], "#2A3440");
  b.boite([-18.4, 4.8, 0], [3.6, 3.4, 3.4], blanc);
  b.boite([-20.6, 5.4, 0], [2.4, 2.2, 2.0], blanc);
  // hublots (bande sombre), ailes en flèche (blocs dégressifs), dérive, stabilisateurs, réacteurs
  for (const sz of [-1, 1]) b.boite([0, 5.0, sz * 2.31], [30, 0.55, 0.04], "#2E3846");
  for (let k = 0; k < 6; k++) {
    for (const sz of [-1, 1]) b.boite([2.2 - k * 1.4, 3.1, sz * (3.2 + k * 2.4)], [5.6 - k * 0.5, 0.45, 2.5], k > 4 ? gris : blanc);
  }
  for (const sz of [-1, 1]) {
    b.boite([1.8, 1.9, sz * 6.6], [4.6, 2.0, 2.0], gris);
    b.boite([4.2, 1.9, sz * 6.6], [0.2, 1.6, 1.6], "#22262C");
  }
  for (let k = 0; k < 5; k++) b.boite([-19.2 + k * 0.5, 7.4 + k * 1.1, 0], [3.6 - k * 0.45, 1.15, 0.45], k === 4 ? gris : blanc);
  for (const sz of [-1, 1]) b.boite([-19.8, 5.4, sz * 2.6], [2.6, 0.35, 3.4], blanc);
  // train d'atterrissage
  b.boite([14, 0.9, 0], [0.4, 1.8, 0.4], "#2A2E34");
  for (const sz of [-1, 1]) b.boite([0, 0.9, sz * 2.2], [1.2, 1.8, 0.6], "#2A2E34");
  return b.construire();
}
/** feux de position de l'avion (local) */
export const FEUX_AVION: Array<{ p: V3; c: string }> = [
  { p: [-6.2, 3.2, -15.8], c: "#FF4A40" },
  { p: [-6.2, 3.2, 15.8], c: "#4CFF7A" },
  { p: [-21.4, 13.4, 0], c: "#FFFFFF" },
];

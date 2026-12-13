/**
 * Lieu « barcelone » (vidéo Messi, scène 2) — géométries FIXES fusionnées par zones teintées, une par décor (chaque décor a son propre repère,
 * seul le décor du plan courant est dessiné) :
 *   - « ocean » : l'Atlantique vu d'en haut (facettes bleues, crêtes d'écume), nuages en blocs, côte lointaine, avion de ligne en blocs (sans aucune marque) ;
 *   - « terrain » : terrain d'entraînement au bord de la Méditerranée (pelouse rayée, cages, muret, petite tribune couverte, palmiers, collines,
 *     maisons blanches à toits de tuiles, plage et mer), et LA MASIA : ferme ancienne en pierre générique (aucun nom), une fenêtre de l'étage ouverte
 *     sur une petite chambre (scène du mal du pays) ;
 *   - « salle » : salle de restaurant (carrelage, lambris, grande baie sur la mer le soir), table ronde nappée, chaises, couverts.
 * Le stade de l'équipe première est construit par stade.ts (`STYLE_BARCA`).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";
import { bx, cages, coins, quadV, terrain, type StyleStade } from "./stade";

const PI = Math.PI;
const HAUT: V3 = [0, 1, 0];

// ====================================================================== OCÉAN
export type ZonesOcean = { mer: THREE.BufferGeometry; nuages: THREE.BufferGeometry; cote: THREE.BufferGeometry };
export function construireOcean(): ZonesOcean {
  const m = new Batisseur(false);
  const n = new Batisseur(false);
  const c = new Batisseur(false);
  const T = 70;
  const N = 34;
  const bleus = ["#1D4F86", "#1A4A80", "#21578F", "#184477", "#225C95"];
  for (let i = 0; i < N; i++)
    for (let j = 0; j < N; j++) {
      const x0 = (i - N / 2) * T;
      const z0 = (j - N / 2) * T;
      const h = (a: number, b: number) => Math.sin(a * 0.05 + b * 0.031) * 0.8;
      const col = bleus[Math.floor(alea(i * 31.7 + j * 7.3) * bleus.length)];
      m.quad([x0, h(x0, z0), z0], [x0, h(x0, z0 + T), z0 + T], [x0 + T, h(x0 + T, z0 + T), z0 + T], [x0 + T, h(x0 + T, z0), z0], col, 0.95 + alea(i * 3.3 + j) * 0.1);
    }
  // crêtes d'écume : petits traits blancs allongés
  for (let k = 0; k < 900; k++) {
    const x = (alea(k * 1.3) - 0.5) * N * T;
    const z = (alea(k * 2.9) - 0.5) * N * T;
    m.boite([x, 1.0, z], [3 + alea(k) * 5, 0.1, 0.5], "#D8E8F2", [0, 0.25, 0], 1.1);
  }
  // nuages : grappes de boules aplaties
  for (let k = 0; k < 46; k++) {
    const x = (alea(k * 5.1) - 0.5) * 1500;
    const z = (alea(k * 7.7) - 0.5) * 1100;
    const y = 52 + alea(k * 3.3) * 22;
    // aucun nuage sur la trajectoire de l'avion (ni entre l'avion et les caméras qui le suivent)
    if (x > -440 && x < 320 && z > -170 && z < 140) continue;
    for (let q = 0; q < 6; q++) {
      const r = 9 + alea(k * 11 + q) * 12;
      n.boule([x + (alea(k * 13 + q) - 0.5) * 40, y + alea(k * 17 + q) * 5, z + (alea(k * 19 + q) - 0.5) * 22], [r * 1.4, r * 0.55, r], q % 2 ? "#FFFFFF" : "#EEF3F8", 1, alea(k + q) * 3);
    }
  }
  // côte lointaine (à l'est, x > 0) : falaises, collines, ville blanche
  for (let k = 0; k < 40; k++) {
    const z = -900 + k * 46;
    const x = 980 + Math.sin(k * 0.7) * 60;
    c.boule([x, 0, z], [90 + alea(k) * 60, 28 + alea(k * 2) * 40, 60], k % 3 ? "#6E7D4A" : "#8C8A55", 0, alea(k * 3));
    c.boite([x - 70, 3, z + 10], [40, 6, 30], "#D8C8A8");
  }
  return { mer: m.construire(), nuages: n.construire(), cote: c.construire() };
}
/** Avion de ligne en blocs (repère local : nez vers +x, ailes selon z) — fuselage blanc, dérive bleue unie, aucune inscription. */
export function construireAvion(): THREE.BufferGeometry {
  const b = new Batisseur(false);
  const L = 30;
  b.boite([0, 0, 0], [L, 3.4, 3.4], "#F2F4F7");
  b.boite([L / 2 + 1.2, -0.2, 0], [2.6, 2.8, 2.9], "#F2F4F7");
  b.boite([L / 2 + 2.8, -0.5, 0], [1.2, 1.8, 2.0], "#E8ECF0");
  b.boite([L / 2 + 1.6, 0.75, 0], [1.4, 0.6, 2.4], "#1B2B44"); // cockpit
  b.boite([-L / 2 - 1.8, 0.4, 0], [4, 2.4, 2.6], "#E8ECF0");
  b.boite([1, 0.6, 1.72], [L - 6, 0.45, 0.06], "#1B2B44"); // hublots
  b.boite([1, 0.6, -1.72], [L - 6, 0.45, 0.06], "#1B2B44");
  b.boite([0, -1.0, 0], [L - 2, 0.6, 3.5], "#C9D1DA"); // ventre
  // ailes (flèche)
  for (const sz of [-1, 1]) {
    b.dans([0, -0.8, sz * 9], sz * 0.32, () => b.boite([0, 0, 0], [5.5, 0.5, 15], "#E4E8EE"));
    b.boite([-3.2, -0.8, sz * 16.2], [3, 0.45, 1.6], "#E4E8EE");
    b.cylindre([1.6, -2.6, sz * 6.5], 1.0, 1.6, "#B8C0CA", 10);
    b.boite([1.6, -1.8, sz * 6.5], [4.2, 1.9, 1.9], "#CFD6DE");
    b.boite([3.8, -1.8, sz * 6.5], [0.1, 1.5, 1.5], "#2A2F38");
    // empennage horizontal
    b.dans([-L / 2 - 2, 1.0, sz * 3.4], sz * 0.35, () => b.boite([0, 0, 0], [3.2, 0.35, 6], "#E4E8EE"));
  }
  // dérive bleue unie
  b.dans([-L / 2 - 1.5, 4.2, 0], 0, () => b.boite([0, 0, 0], [4.5, 6, 0.4], "#1F4AA8", [0, 0, -0.45]));
  return b.construire();
}

// ====================================================================== TERRAIN D'ENTRAÎNEMENT + LA MASIA
export const HX = 56;
export const HZ = 36;
/** Tribune couverte (côté +z) : marches */
export const TRIB_Z = HZ + 12;
export const marche = (k: number): { y: number; z: number } => ({ y: 0.65 * (k + 1), z: TRIB_Z + 1.0 + k * 1.7 });
/** La Masia : centre de la façade (face +z), fenêtre de la chambre de l'étage */
export const MASIA: V3 = [-112, 0, 62];
export const MASIA_W = 30;
export const MASIA_D = 13;
export const FEN_X = MASIA[0] + 7;
export const FEN_Y0 = 5.7;
export const FEN_Y1 = 7.9;
export const ETAGE = 4.6;
export const PORTE: V3 = [MASIA[0], 0, MASIA[2] + MASIA_D / 2];
export const MER_Z = -150;
/** banc de la famille (allée côté −z, derrière le muret) ; le dirigeant s'arrête un peu plus loin à droite */
export const BANC: V3 = [-4, 0, -49.6];

export type ZonesTerrain = { sol: THREE.BufferGeometry; lignes: THREE.BufferGeometry; struct: THREE.BufferGeometry; vege: THREE.BufferGeometry; masia: THREE.BufferGeometry; chambre: THREE.BufferGeometry; mer: THREE.BufferGeometry; lum: THREE.BufferGeometry };

function palmier(b: Batisseur, x: number, z: number, h: number, g: number) {
  const n = 7;
  let px = x;
  let pz = z;
  const dx = (alea(g) - 0.5) * 0.5;
  const dz = (alea(g * 2) - 0.5) * 0.5;
  for (let i = 0; i < n; i++) {
    b.boite([px, (i + 0.5) * (h / n), pz], [0.75 - i * 0.04, h / n + 0.05, 0.75 - i * 0.04], i % 2 ? "#8A6A48" : "#7A5C3E");
    px += dx * (i / n) * 1.4;
    pz += dz * (i / n) * 1.4;
  }
  for (let k = 0; k < 9; k++) {
    const a = (k / 9) * 2 * PI + g;
    b.dans([px, h, pz], a, () => {
      b.boite([0, 0.1, 2.2], [0.9, 0.18, 4.4], k % 2 ? "#3E7A3A" : "#4E8A42", [0.28, 0, 0]);
      b.boite([0, -0.8, 5.0], [0.7, 0.16, 2.4], "#3A6E36", [0.7, 0, 0]);
    });
  }
}
function maison(b: Batisseur, x: number, z: number, w: number, d: number, h: number, ry: number, mur: string) {
  b.dans([x, 0, z], ry, () => {
    b.boite([0, h / 2, 0], [w, h, d], mur);
    b.dans([0, h, 0], PI / 2, () => b.pignon([0, 0, 0], d + 0.8, h * 0.35, w + 0.8, "#B8573A"));
    for (let i = 0; i < Math.floor(w / 3.2); i++) b.boite([-w / 2 + 1.8 + i * 3.2, h * 0.6, d / 2 + 0.05], [1.0, 1.3, 0.1], "#3A4A5A");
  });
}

export function construireTerrain(): ZonesTerrain {
  const sol = new Batisseur(false);
  const li = new Batisseur(false);
  const st = new Batisseur(false);
  const ve = new Batisseur(false);
  const ma = new Batisseur(false);
  const ch = new Batisseur(true);
  const me = new Batisseur(false);
  const lu = new Batisseur(false);
  // sol : grand plateau herbe sèche / ocre
  quadV(sol, [-900, -0.06, -160], [900, -0.06, -160], [900, -0.06, 900], [-900, -0.06, 900], "#9A9A5E", HAUT);
  quadV(sol, [-900, -0.05, -160], [900, -0.05, -160], [900, -0.05, -132], [-900, -0.05, -132], "#E2CFA0", HAUT); // plage
  terrain(sol, li, HX, HZ, ["#4E9A44", "#5BA84E", "#4A8C40"], 9);
  cages(st, HX);
  coins(st, HX, HZ, "#7A1E3A");
  // allées en terre battue autour du terrain
  quadV(sol, [-HX - 9, -0.03, -HZ - 15], [HX + 9, -0.03, -HZ - 15], [HX + 9, -0.03, -HZ - 9], [-HX - 9, -0.03, -HZ - 9], "#B89A6A", HAUT);
  quadV(sol, [-140, -0.03, 72], [-30, -0.03, 72], [-30, -0.03, 80], [-140, -0.03, 80], "#B89A6A", HAUT);
  // muret + main courante (hauteur ≤ 1,4)
  const mur = (x0: number, z0: number, x1: number, z1: number) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    const ry = Math.atan2(x1 - x0, z1 - z0);
    st.dans([(x0 + x1) / 2, 0, (z0 + z1) / 2], ry, () => {
      st.boite([0, 0.45, 0], [0.4, 0.9, L], "#E9E2D2");
      st.boite([0, 1.25, 0], [0.12, 0.12, L], "#2F5E3A");
    });
    const n = Math.floor(L / 4);
    for (let i = 0; i <= n; i++) st.boite([x0 + ((x1 - x0) * i) / n, 0.7, z0 + ((z1 - z0) * i) / n], [0.14, 1.4, 0.14], "#2F5E3A");
  };
  const mx = HX + 8;
  const mz = HZ + 7;
  mur(-mx, -mz, mx, -mz);
  mur(-mx, mz, -16, mz);
  mur(16, mz, mx, mz);
  mur(-mx, -mz, -mx, mz);
  mur(mx, -mz, mx, mz);
  // tribune couverte côté +z : marches en béton, bancs, toit sur poteaux
  for (let k = 0; k < 4; k++) {
    const m = marche(k);
    bx(st, -18, 18, 0, m.y, m.z - 0.85, m.z + 0.85, k % 2 ? "#CFC8B8" : "#D8D1C1");
    bx(st, -18, 18, m.y, m.y + 0.12, m.z - 0.3, m.z + 0.5, "#7A1E3A");
  }
  bx(st, -18.6, 18.6, 0, 9.2, TRIB_Z + 8.4, TRIB_Z + 8.9, "#D8D1C1");
  for (const x of [-18, -6, 6, 18]) bx(st, x - 0.2, x + 0.2, 0, 9.6, TRIB_Z + 7.6, TRIB_Z + 8.0, "#3A3E48");
  st.dans([0, 9.7, TRIB_Z + 4.6], 0, () => st.boite([0, 0, 0], [38, 0.35, 10.5], "#24407F", [-0.12, 0, 0]));
  // banc public sur l'allée (côté −z), où la famille regarde le match
  bx(st, BANC[0] - 4.5, BANC[0] + 4.5, 1.15, 1.35, BANC[2] - 0.7, BANC[2] + 0.7, "#8A6A48");
  bx(st, BANC[0] - 4.5, BANC[0] + 4.5, 1.35, 2.6, BANC[2] - 0.8, BANC[2] - 0.62, "#7A5C3E");
  for (const dx of [-3.8, 3.8]) bx(st, BANC[0] + dx - 0.15, BANC[0] + dx + 0.15, 0, 1.15, BANC[2] - 0.6, BANC[2] + 0.6, "#3A3E48");
  // bancs de touche (côté −z) : abri bas
  for (const x of [-30, 30]) {
    bx(st, x - 5, x + 5, 0, 0.6, -HZ - 6.4, -HZ - 5.4, "#3A3E48");
    bx(st, x - 5.2, x + 5.2, 3.6, 3.8, -HZ - 7.4, -HZ - 4.6, "#24407F");
    // abri ouvert : poteaux seulement (rien ne bouche la vue sur l'allée)
    for (const dx of [-5, 5]) for (const z of [-HZ - 7.2, -HZ - 4.8]) bx(st, x + dx - 0.12, x + dx + 0.12, 0, 3.6, z - 0.12, z + 0.12, "#3A3E48");
  }
  // palmiers et cyprès
  const palms: Array<[number, number, number]> = [[-72, -52, 11], [-50, -56, 13], [-20, -55, 12], [20, -57, 12.5], [48, -54, 11], [74, -50, 13], [-80, 20, 12], [80, -10, 12], [82, 30, 11], [-30, 58, 12], [34, 60, 13], [-76, 60, 11], [-60, 92, 12], [-140, 82, 13], [-150, 50, 11], [-84, 84, 12.5]];
  palms.forEach(([x, z, h], i) => palmier(ve, x, z, h, i * 1.37));
  for (let k = 0; k < 10; k++) {
    const x = -132 + k * 4.5;
    ve.cone([x, 0, 47], 1.4, 9 + alea(k) * 3, "#2E5A34", 7);
  }
  // collines (côté +z et est) et villas blanches à toits de tuiles
  for (let k = 0; k < 26; k++) {
    const u = -0.4 + (k / 25) * (PI + 0.8);
    const r = 300 + alea(k * 3.7) * 160;
    const x = Math.cos(u) * r;
    const z = 120 + Math.sin(u) * r * 0.6;
    ve.boule([x, -8, z], [80 + alea(k) * 70, 40 + alea(k * 2) * 70, 70], k % 3 ? "#6E8A48" : k % 2 ? "#8A8C52" : "#5E7A40", 0, alea(k * 5));
  }
  for (let k = 0; k < 34; k++) {
    const x = -220 + alea(k * 4.1) * 440;
    const z = 110 + alea(k * 6.3) * 130;
    if (Math.abs(x - MASIA[0]) < 30 && z < 130) continue;
    maison(ve, x, z, 8 + alea(k) * 8, 7 + alea(k * 2) * 4, 5 + alea(k * 3) * 6, (alea(k * 9) - 0.5) * 0.6, k % 4 ? "#EDE6D6" : "#E2C9A0");
  }
  // promenade, ville basse en bord de mer (côté −z, au loin)
  for (let k = 0; k < 18; k++) maison(ve, -300 + k * 34, -118 - alea(k) * 6, 14, 8, 6 + alea(k * 7) * 8, 0, k % 3 ? "#EDE6D6" : "#D9C49C");
  // mer (au-delà de la plage) et reflets
  quadV(me, [-1200, 0.02, MER_Z + 18], [1200, 0.02, MER_Z + 18], [1200, 0.02, -1600], [-1200, 0.02, -1600], "#2D78B4", HAUT);
  for (let k = 0; k < 260; k++) me.boite([(alea(k * 1.9) - 0.5) * 1800, 0.08, MER_Z - alea(k * 3.1) * 900], [4 + alea(k) * 8, 0.05, 0.4], "#9CCBEA", undefined, 1.1);

  // ---------------- La Masia : ferme ancienne en pierre (aucun nom, aucune inscription)
  const [cx, , cz] = MASIA;
  const W = MASIA_W;
  const D = MASIA_D;
  const H = 9.4;
  const zf = cz + D / 2; // façade
  const pierre = ["#C9A77E", "#BE9A70", "#D2B288", "#B89268"];
  const wx = FEN_X;
  const fw = 1.1; // demi-largeur de la fenêtre ouverte
  // façade (avec l'ouverture de la fenêtre de l'étage) : pierres en assises décalées
  const assise = 0.9;
  for (let r = 0; r * assise < H; r++) {
    const y0 = r * assise;
    const y1 = Math.min(H, y0 + assise);
    const dec = r % 2 ? 1.3 : 0;
    for (let x = cx - W / 2 - dec; x < cx + W / 2; x += 2.6) {
      let x0 = Math.max(cx - W / 2, x);
      let x1 = Math.min(cx + W / 2, x + 2.6);
      if (x1 <= x0) continue;
      const col = pierre[Math.floor(alea(r * 13.1 + x * 0.7) * pierre.length)];
      // trou de la fenêtre de la chambre
      const ym = (y0 + y1) / 2;
      if (ym > FEN_Y0 && ym < FEN_Y1 && x1 > wx - fw && x0 < wx + fw) {
        if (x0 < wx - fw) bx(ma, x0, wx - fw, y0, y1, zf - 0.6, zf, col);
        if (x1 > wx + fw) bx(ma, wx + fw, x1, y0, y1, zf - 0.6, zf, col);
        continue;
      }
      // porte d'entrée (ouverture sombre)
      if (ym < 3.6 && x1 > cx - 1.4 && x0 < cx + 1.4) {
        if (x0 < cx - 1.4) bx(ma, x0, cx - 1.4, y0, y1, zf - 0.6, zf, col);
        if (x1 > cx + 1.4) bx(ma, cx + 1.4, x1, y0, y1, zf - 0.6, zf, col);
        continue;
      }
      x0 += 0.02;
      x1 -= 0.02;
      bx(ma, x0, x1, y0, y1, zf - 0.6, zf, col, 0.96 + alea(r + x) * 0.08);
    }
  }
  // fenêtre de la chambre : bois clair autour (contour), appui
  bx(ma, wx - fw - 0.25, wx + fw + 0.25, FEN_Y0 - 0.25, FEN_Y0, zf, zf + 0.45, "#E6DCC8");
  bx(ma, wx - fw - 0.25, wx - fw, FEN_Y0, FEN_Y1, zf - 0.1, zf + 0.15, "#6B4A2F");
  bx(ma, wx + fw, wx + fw + 0.25, FEN_Y0, FEN_Y1, zf - 0.1, zf + 0.15, "#6B4A2F");
  bx(ma, wx - fw - 0.25, wx + fw + 0.25, FEN_Y1, FEN_Y1 + 0.25, zf - 0.1, zf + 0.15, "#6B4A2F");
  // volets ouverts de part et d'autre
  bx(ma, wx - fw - 1.5, wx - fw - 0.3, FEN_Y0, FEN_Y1, zf + 0.05, zf + 0.2, "#2E5A44");
  bx(ma, wx + fw + 0.3, wx + fw + 1.5, FEN_Y0, FEN_Y1, zf + 0.05, zf + 0.2, "#2E5A44");
  // autres fenêtres (volets fermés), porte en arc (encadrement clair)
  for (const fx of [cx - 11, cx - 5.5, cx + 13]) {
    bx(ma, fx - 0.9, fx + 0.9, FEN_Y0, FEN_Y1, zf, zf + 0.12, "#2E5A44");
    bx(ma, fx - 1.1, fx + 1.1, FEN_Y0 - 0.25, FEN_Y0, zf, zf + 0.35, "#E6DCC8");
  }
  for (const fx of [cx - 11, cx - 5.5, cx + 6, cx + 12]) {
    bx(ma, fx - 0.8, fx + 0.8, 1.4, 3.2, zf, zf + 0.12, "#2E5A44");
    bx(ma, fx - 1.0, fx + 1.0, 1.15, 1.4, zf, zf + 0.3, "#E6DCC8");
  }
  bx(ma, cx - 1.4, cx + 1.4, 0, 3.6, zf - 0.7, zf - 0.5, "#2A1C12");
  bx(ma, cx - 1.75, cx - 1.4, 0, 3.9, zf - 0.05, zf + 0.15, "#E6DCC8");
  bx(ma, cx + 1.4, cx + 1.75, 0, 3.9, zf - 0.05, zf + 0.15, "#E6DCC8");
  bx(ma, cx - 1.75, cx + 1.75, 3.6, 4.1, zf - 0.05, zf + 0.15, "#E6DCC8");
  // murs latéraux et arrière, bandeau d'étage
  bx(ma, cx - W / 2, cx + W / 2, 0, H, cz - D / 2, cz - D / 2 + 0.6, "#BE9A70");
  bx(ma, cx - W / 2, cx - W / 2 + 0.6, 0, H, cz - D / 2, zf, "#C4A076");
  bx(ma, cx + W / 2 - 0.6, cx + W / 2, 0, H, cz - D / 2, zf, "#C4A076");
  bx(ma, cx - W / 2 - 0.1, cx + W / 2 + 0.1, ETAGE - 0.15, ETAGE + 0.15, zf, zf + 0.2, "#E6DCC8");
  // toit à deux pans (tuiles) + débord + cheminée
  ma.dans([cx, H, cz], PI / 2, () => ma.pignon([0, 0, 0], D + 1.6, 4.2, W + 1.4, "#B4553A"));
  bx(ma, cx + 8, cx + 9.6, H, H + 5.2, cz - 2, cz - 0.4, "#BE9A70");
  // tour carrée (pigeonnier) à gauche
  bx(ma, cx - W / 2 - 5, cx - W / 2, 0, H + 3, cz - 3, cz + 3, "#C9A77E");
  ma.dans([cx - W / 2 - 2.5, H + 3, cz], 0, () => ma.cone([0, 0, 0], 4.6, 2.6, "#B4553A", 4, PI / 4));
  // muret de cour et portail
  bx(ma, cx - W / 2 - 5, cx - 6, 0, 1.2, zf + 9, zf + 9.6, "#D2B288");
  bx(ma, cx + 6, cx + W / 2 + 4, 0, 1.2, zf + 9, zf + 9.6, "#D2B288");
  // chambre derrière la fenêtre (intérieur chaud) : plancher, murs, plafond, lit, table de nuit
  const z0 = zf - 6.5;
  const z1 = zf - 0.6;
  bx(ch, wx - 4, wx + 4, ETAGE - 0.2, ETAGE, z0, z1, "#7A5A3A");
  bx(ch, wx - 4, wx + 4, ETAGE, ETAGE + 4.6, z0 - 0.3, z0, "#D9C7A2");
  bx(ch, wx - 4.3, wx - 4, ETAGE, ETAGE + 4.6, z0, z1, "#CDB994");
  bx(ch, wx + 4, wx + 4.3, ETAGE, ETAGE + 4.6, z0, z1, "#CDB994");
  bx(ch, wx - 4, wx + 4, ETAGE + 4.6, ETAGE + 4.9, z0, z1, "#BFAE8C");
  bx(ch, wx - 3.6, wx - 0.6, ETAGE, ETAGE + 0.9, z0 + 0.2, z0 + 3.2, "#4A3A2A"); // lit (sommier)
  bx(ch, wx - 3.5, wx - 0.7, ETAGE + 0.9, ETAGE + 1.15, z0 + 0.3, z0 + 3.1, "#24407F"); // couverture
  bx(ch, wx - 3.4, wx - 0.8, ETAGE + 1.15, ETAGE + 1.35, z0 + 0.3, z0 + 0.9, "#F2EEE4");
  bx(ch, wx + 2.2, wx + 3.6, ETAGE, ETAGE + 1.3, z0 + 0.2, z0 + 1.4, "#6B4A2F");
  bx(ch, wx - 2.4, wx + 2.4, FEN_Y0 - 0.25, FEN_Y0, zf - 0.95, zf - 0.6, "#E6DCC8"); // appui intérieur
  // lumière : lampe de chevet (abat-jour) — halo ajouté dans le décor
  lu.boite([wx + 2.9, ETAGE + 1.75, z0 + 0.8], [0.6, 0.6, 0.6], "#FFD58A", undefined, 1.5);
  return { sol: sol.construire(), lignes: li.construire(), struct: st.construire(), vege: ve.construire(), masia: ma.construire(), chambre: ch.construire(), mer: me.construire(), lum: lu.construire() };
}

// ====================================================================== SALLE DE RESTAURANT
export const TABLE_H = 1.9;
export const TABLE_R = 2.6;
/** sièges autour de la table (angle, rayon) : 0 = dirigeant (qui écrit), 1 = père, 2 et 3 = intermédiaires */
export const SIEGES: Array<[number, number]> = [[PI - 0.35, 4.0], [-0.35, 4.0], [PI / 2 + 0.25, 4.0], [-PI / 2 - 0.35, 4.0]];
export const siegeP = (i: number): V3 => [Math.sin(SIEGES[i][0]) * SIEGES[i][1], 0, Math.cos(SIEGES[i][0]) * SIEGES[i][1]];
/** serviette posée devant le dirigeant (sur la nappe) */
export const SERV: V3 = [Math.sin(SIEGES[0][0]) * 1.45, TABLE_H + 0.03, Math.cos(SIEGES[0][0]) * 1.45];
export const SERV_T = 1.5;

export type ZonesSalle = { salle: THREE.BufferGeometry; mobilier: THREE.BufferGeometry; lum: THREE.BufferGeometry };
export function construireSalle(): ZonesSalle {
  const s = new Batisseur(true);
  const m = new Batisseur(true);
  const l = new Batisseur(true);
  const X = 16;
  const Z = 12;
  const Hm = 8.5;
  // carrelage en damier terre cuite
  for (let i = -X; i < X; i += 2)
    for (let j = -Z; j < Z + 4; j += 2) s.quad([i, 0, j], [i, 0, j + 2], [i + 2, 0, j + 2], [i + 2, 0, j], (i + j) % 4 === 0 ? "#B8653E" : "#C9774C", 0.96 + alea(i * 3 + j) * 0.08);
  // murs crème, lambris bois
  bx(s, -X, X, 0, Hm, Z + 4, Z + 4.4, "#EADFC8");
  bx(s, -X - 0.4, -X, 0, Hm, -Z, Z + 4, "#E4D8BE");
  bx(s, X, X + 0.4, 0, Hm, -Z, Z + 4, "#E4D8BE");
  bx(s, -X, X, 0, 2.2, Z + 3.9, Z + 4.0, "#6B4A2F");
  bx(s, -X + 0.05, -X + 0.15, 0, 2.2, -Z, Z + 4, "#6B4A2F");
  bx(s, X - 0.15, X - 0.05, 0, 2.2, -Z, Z + 4, "#6B4A2F");
  bx(s, -X, X, Hm, Hm + 0.4, -Z, Z + 4.4, "#D8CCB2");
  for (const x of [-10, -2, 6, 14]) bx(s, x - 0.3, x + 0.3, Hm - 0.6, Hm, -Z, Z + 4, "#6B4A2F"); // poutres
  // baie vitrée côté −z : montants, allège ; la mer du soir est un fond peint (dans le décor)
  bx(s, -X, X, 0, 1.6, -Z - 0.4, -Z, "#6B4A2F");
  bx(s, -X, X, Hm - 1.2, Hm, -Z - 0.4, -Z, "#EADFC8");
  for (let x = -X; x <= X; x += 5.3) bx(s, x - 0.18, x + 0.18, 1.6, Hm - 1.2, -Z - 0.3, -Z - 0.1, "#4A3424");
  // table ronde nappée, chaises
  m.cylindre([0, 0, 0], 0.35, TABLE_H - 0.1, "#3A2A1E", 8);
  m.cylindre([0, TABLE_H - 0.1, 0], TABLE_R, 0.1, "#F4F1EA", 28);
  m.cylindre([0, TABLE_H - 0.6, 0], TABLE_R + 0.02, 0.5, "#ECE7DC", 28);
  SIEGES.forEach(([a, r], i) => {
    const p: V3 = [Math.sin(a) * (r + 0.2), 0, Math.cos(a) * (r + 0.2)];
    m.dans(p, a, () => {
      m.boite([0, 1.2, 0], [1.5, 0.18, 1.5], "#6B4A2F");
      m.boite([0, 2.2, 0.68], [1.5, 2.0, 0.15], "#5A3E28");
      for (const sx of [-0.62, 0.62]) for (const sz of [-0.62, 0.62]) m.boite([sx, 0.6, sz], [0.14, 1.2, 0.14], "#4A3424");
    });
    // assiette, verre
    const q: V3 = [Math.sin(a) * 1.75, TABLE_H, Math.cos(a) * 1.75];
    if (i !== 0) m.cylindre(q, 0.55, 0.05, "#FFFFFF", 16);
    m.cylindre([Math.sin(a + 0.42) * 1.9, TABLE_H, Math.cos(a + 0.42) * 1.9], 0.13, 0.5, "#CFE3EC", 8, 0.17);
  });
  m.cylindre([0.3, TABLE_H, -0.2], 0.16, 0.7, "#2E4A2E", 8, 0.12); // carafe d'eau verte, sans étiquette
  m.cylindre([-0.4, TABLE_H, 0.3], 0.09, 0.45, "#F2E6C8", 8); // bougie
  // autres tables (vides) dans la salle, au fond
  for (const [x, z] of [[-10, 6], [10, 7], [-11, -5], [11, -6]] as Array<[number, number]>) {
    m.cylindre([x, 0, z], 0.3, TABLE_H - 0.1, "#3A2A1E", 8);
    m.cylindre([x, TABLE_H - 0.1, z], 2.0, 0.1, "#F4F1EA", 22);
    m.cylindre([x, TABLE_H - 0.5, z], 2.02, 0.4, "#ECE7DC", 22);
  }
  // suspensions (abat-jour)
  for (const [x, z] of [[0, 0], [-10, 6], [10, 7]] as Array<[number, number]>) {
    m.boite([x, Hm - 1.0, z], [0.05, 2.0, 0.05], "#2A2A2A");
    l.cone([x, Hm - 2.9, z], 0.9, 0.9, "#FFCF86", 10);
  }
  return { salle: s.construire(), mobilier: m.construire(), lum: l.construire() };
}

// ====================================================================== STADE DE L'ÉQUIPE PREMIÈRE (nuit, bleu / grenat génériques)
export const PX = 68;
export const PZ = 44;
export const STYLE_BARCA: StyleStade = {
  ea: PX + 12,
  eb: PZ + 12,
  nseg: 96,
  niveaux: [
    { d0: 0, d1: 22, h0: 1.6, h1: 13, siege: "#1F3F8A", siege2: "#7A1E3A", front: "#20263A" },
    { d0: 23, d1: 40, h0: 16.5, h1: 27, siege: "#7A1E3A", siege2: "#1F3F8A", front: "#1A1E2E" },
    { d0: 41, d1: 60, h0: 30.5, h1: 43, siege: "#1F3F8A", siege2: "#24407F", front: "#1A1E2E" },
  ],
  coque: "#1A1D2A",
  toit: { d0: 44, d1: 66, h: 51, dessus: "#2A2E3A", dessous: "#141722", poutres: "#3A3F4E" },
  abords: "#3E7E38",
  led: ["#2F5FD0", "#A4284E", "#E8B83A", "#2F5FD0", "#A4284E"],
  coursive: "#E8B83A",
};
/** grand écran (au fond, côté −x, au-dessus du troisième anneau) */
export const ECRAN: V3 = [-(STYLE_BARCA.ea + 34), 50, 0];

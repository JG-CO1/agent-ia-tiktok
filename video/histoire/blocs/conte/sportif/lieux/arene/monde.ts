/**
 * Lieu « arene » — l'arène de Chicago (générique : rouge et noir, AUCUNE inscription), géométrie fixe fusionnée par zones teintées.
 *   Repère : le parquet est dans le plan y = 0, longueur le long de x (x de -21 à 21), largeur le long de z (z de -11,5 à 11,5). Paniers en x = ±18,3 (cercle à y = 4,8).
 *   Gradins : 8 rangées en anneau rectangulaire autour du parquet ; mur extérieur à x = ±40 et z = ±29, toit à y = 31. Tableau d'affichage suspendu au centre (y ≈ 17–23).
 *   Tunnel des joueurs à l'ouest (x de -26,5 à -64), banc des Bulls (x négatif) et banc adverse (x positif) au sud (z = +13,5).
 *   Vestiaire : petite salle séparée centrée en (0, 0, -220). Extérieur : sol et immeubles lointains (pour le plan qui s'éloigne).
 * Un adulte (échelle 1) mesure ≈ 3,2 unités ; le panier est à 4,8.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";

const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export const COURT_X = 21;
export const COURT_Z = 11.5;
export const PANIER_X = 18.3;
export const PANIER_Y = 4.8;
export const NB_RANGS = 8;
export const MUR_X = 40;
export const MUR_Z = 29;
export const TOIT_Y = 30;
export const tierX = (i: number) => 26.5 + 1.65 * i;
export const tierZ = (i: number) => 15.6 + 1.65 * i;
export const tierY = (i: number) => 1.1 + 1.1 * i;
export const TUNNEL_X0 = -26.5;
export const TUNNEL_X1 = -64;
export const TUNNEL_L = 4.5; // demi-largeur
export const TUNNEL_H = 7;
export const VX = 0;
export const VZ = -220;
/** Positions des huit projecteurs (x, z) à y = 27,3. */
export const LAMPES: Array<[number, number]> = [[-20, -12], [0, -14], [20, -12], [-24, 0], [24, 0], [-20, 12], [0, 14], [20, 12]];
export const LAMPE_Y = 27.3;
export const TABLEAU_Y = 20.2;
/** Hauteur d'assise des bancs (joueur assis : bassin à SIEGE + 0,25). */
export const SIEGE = 0.45;
/** Socles des trophées (génériques, sans inscription). */
export const POS_ROOKIE: V3 = [0.4, 0, 1.0];
export const POS_TR88: V3[] = [[-3.8, 0, -1.2], [3.8, 0, -1.2]];
export const POS_COUPES: V3[] = [[-6.5, 0, -7.0], [0, 0, -7.0], [6.5, 0, -7.0]];
export const POS_MVP: V3[] = [[-6.5, 0, 7.6], [0, 0, 7.8], [6.5, 0, 7.6]];
export const POS_MVP3: V3[] = [[-5.0, 0, 3.8], [0, 0, 4.3], [5.0, 0, 3.8]];
/** Téléphone du vestiaire (posé sur la table basse, écran tourné vers le mur du fond, z négatif). */
export const TEL: V3 = [VX + 7.0, 1.2, VZ + 4.4];
/** Panneaux d'année accrochés au mur nord. */
export const PANNEAUX: V3[] = [[-9.5, 14.6, -28.25], [0, 14.6, -28.25], [9.5, 14.6, -28.25]];

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
/** Quadrilatère plat posé (face vers le haut) entre x0..x1 et z0..z1. */
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string, lum = 1) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, lum);
/** Quadrilatère à plat dont la face est toujours tournée vers le haut, quel que soit l'ordre des points. */
function qh(b: Batisseur, p0: V3, p1: V3, p2: V3, p3: V3, c: string, lum = 1) {
  const ux = p1[0] - p0[0], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vz = p2[2] - p0[2];
  const ny = uz * vx - ux * vz; // composante y de (p1-p0) x (p2-p0)
  if (ny >= 0) b.quad(p0, p1, p2, p3, c, lum);
  else b.quad(p0, p3, p2, p1, c, lum);
}
/** Arc de ligne au sol (épaisseur w) : centre (cx, cz), rayon R, angles a0 → a1 (0 = +x, sens vers +z). */
function arc(b: Batisseur, cx: number, cz: number, R: number, a0: number, a1: number, w: number, y: number, c: string, n = 26) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    const P = (r: number, a: number): V3 => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    qh(b, P(R - w / 2, u), P(R + w / 2, u), P(R + w / 2, v), P(R - w / 2, v), c);
  }
}

export type ZonesArene = {
  sol: THREE.BufferGeometry;
  gradins: THREE.BufferGeometry;
  mur: THREE.BufferGeometry;
  toit: THREE.BufferGeometry;
  lampes: THREE.BufferGeometry[];
  vitres: THREE.BufferGeometry;
  bannieres: THREE.BufferGeometry;
  tunnelL: THREE.BufferGeometry;
  foule: THREE.BufferGeometry;
  foule2: THREE.BufferGeometry;
  foule3: THREE.BufferGeometry;
  vest: THREE.BufferGeometry;
  vestL: THREE.BufferGeometry;
  ext: THREE.BufferGeometry;
  extL: THREE.BufferGeometry;
};

// ------------------------------------------------------------------ foule
const CHEMISES = ["#C8232C", "#C8232C", "#E03A3E", "#B01E27", "#1B1B1F", "#26262C", "#EDEDED", "#D9D9DE", "#6C6C76", "#E8B93A", "#3E5C9A", "#F2F2F2", "#8A1A22"];
const PEAUX = ["#8A5A3C", "#E6B98F", "#C98F66", "#6B4430", "#F0C9A8", "#A87048"];
const CHEVEUX = ["#0C0A09", "#17120F", "#3A2A1C", "#6B6B70", "#B8B2A6", "#0C0A09"];

function peupler(b: Batisseur, mode: "bas" | "haut" | "clair") {
  let idx = 0;
  const pas = 1.35;
  const personne = (x: number, y: number, z: number, k: number) => {
    const c = CHEMISES[Math.floor(alea(k * 1.7) * CHEMISES.length)];
    const p = PEAUX[Math.floor(alea(k * 2.3 + 5) * PEAUX.length)];
    const h = CHEVEUX[Math.floor(alea(k * 3.1 + 9) * CHEVEUX.length)];
    const haut = mode === "haut" && alea(k * 5.7 + 1) < 0.62;
    const dy = mode === "haut" ? 0.18 + alea(k) * 0.12 : 0;
    b.boite([x, y + 0.55 + dy, z], [0.78, 1.05, 0.62], c);
    b.boite([x, y + 1.4 + dy, z], [0.58, 0.58, 0.58], p);
    b.boite([x, y + 1.72 + dy, z], [0.62, 0.16, 0.62], h);
    if (haut) {
      b.boite([x - 0.5, y + 1.55 + dy, z], [0.2, 1.25, 0.2], p);
      b.boite([x + 0.5, y + 1.55 + dy, z], [0.2, 1.25, 0.2], p);
    }
  };
  for (let i = 0; i < NB_RANGS; i++) {
    const hx = tierX(i) + 0.85;
    const hz = tierZ(i) + 0.85;
    const y = tierY(i);
    const poser = (x: number, z: number) => {
      idx++;
      if (idx % 19 === 0) return; // allées
      if (mode === "clair" && alea(idx * 3.7) > 0.045) return;
      if (alea(idx * 0.77) < 0.06 && mode !== "clair") return; // sièges libres
      personne(x, y, z, idx);
    };
    for (let x = -hx + 0.6; x <= hx - 0.6; x += pas) {
      poser(x, -hz);
      poser(x, hz);
    }
    for (let z = -hz + 0.6; z <= hz - 0.6; z += pas) {
      poser(hx, z);
      if (Math.abs(z) > TUNNEL_L + 0.8) poser(-hx, z);
    }
  }
}

// ------------------------------------------------------------------ construction
export function construireArene(): ZonesArene {
  const sol = new Batisseur(false);
  const gr = new Batisseur(false);
  const mur = new Batisseur(false);
  const toit = new Batisseur(false);
  const vit = new Batisseur(false);
  const ban = new Batisseur(false);
  const tun = new Batisseur(false);
  const vest = new Batisseur(false);
  const vestL = new Batisseur(false);
  const ext = new Batisseur(false);
  const extL = new Batisseur(false);
  const lampes = LAMPES.map(() => new Batisseur(false));

  // ---------- Sol : apron sombre, parquet à lattes, peinture, lignes, emblème neutre au centre
  bx(sol, -27, 27, -1.2, -0.14, -16, 16, "#2A2024");
  const PX = 23.2;
  const PZ = 12.9;
  for (let k = 0; k < 27; k++) {
    const z0 = -PZ + (k * 2 * PZ) / 27;
    const z1 = -PZ + ((k + 1) * 2 * PZ) / 27;
    fl(sol, -PX, PX, z0, z1, 0, k % 2 ? "#C79A5E" : "#BD8C50", 0.96 + alea(k) * 0.08);
  }
  for (let j = 0; j < 9; j++) {
    const x0 = -PX + (j * 2 * PX) / 9;
    // joints de lattes (traits fins en travers) pour la lisibilité du parquet
    fl(sol, x0 - 0.04, x0 + 0.04, -PZ, PZ, 0.02, "#9C6E3C", 0.9);
  }
  const LIGNE = "#F4EFE6";
  const w = 0.2;
  const yl = 0.05;
  const rect = (x0: number, x1: number, z0: number, z1: number) => {
    fl(sol, x0, x1, z0 - w / 2, z0 + w / 2, yl, LIGNE);
    fl(sol, x0, x1, z1 - w / 2, z1 + w / 2, yl, LIGNE);
    fl(sol, x0 - w / 2, x0 + w / 2, z0, z1, yl, LIGNE);
    fl(sol, x1 - w / 2, x1 + w / 2, z0, z1, yl, LIGNE);
  };
  rect(-COURT_X, COURT_X, -COURT_Z, COURT_Z);
  fl(sol, -w / 2, w / 2, -COURT_Z, COURT_Z, yl, LIGNE);
  for (const s of [-1, 1]) {
    const xb = s * COURT_X;
    const xl = s * (COURT_X - 8.6);
    // peinture (raquette) rouge sombre
    fl(sol, Math.min(xb, xl), Math.max(xb, xl), -3.0, 3.0, 0.03, "#9E2B2F");
    rect(Math.min(xb, xl), Math.max(xb, xl), -3.0, 3.0);
    // lancer franc : demi-cercle plein côté jeu, pointillé côté raquette
    arc(sol, xl, 0, 3.6, s > 0 ? PI / 2 : -PI / 2, s > 0 ? (3 * PI) / 2 : PI / 2, w, yl, LIGNE);
    // ligne à trois points
    const dx = Math.sqrt(11 * 11 - 10.4 * 10.4);
    const th = Math.asin(10.4 / 11);
    fl(sol, Math.min(xb, s * PANIER_X - s * dx), Math.max(xb, s * PANIER_X - s * dx), -10.4 - w / 2, -10.4 + w / 2, yl, LIGNE);
    fl(sol, Math.min(xb, s * PANIER_X - s * dx), Math.max(xb, s * PANIER_X - s * dx), 10.4 - w / 2, 10.4 + w / 2, yl, LIGNE);
    if (s > 0) arc(sol, PANIER_X, 0, 11, PI - th, PI + th, w, yl, LIGNE, 30);
    else arc(sol, -PANIER_X, 0, 11, -th, th, w, yl, LIGNE, 30);
    // cercle sous le panier
    arc(sol, s * PANIER_X, 0, 1.4, 0, 2 * PI, w * 0.8, yl, LIGNE, 20);
  }
  // emblème neutre central (disques sans inscription)
  sol.disque([0, 0.06, 0], 3.9, "#17171C", 44);
  sol.disque([0, 0.07, 0], 3.5, "#B3202A", 44);
  sol.disque([0, 0.08, 0], 1.3, "#F4EFE6", 36);
  sol.disque([0, 0.09, 0], 0.9, "#B3202A", 30);
  arc(sol, 0, 0, 3.7, 0, 2 * PI, w, yl, LIGNE, 36);

  // ---------- Gradins
  const X_EXT = MUR_X - 0.4;
  const Z_EXT = MUR_Z - 0.4;
  for (let i = 0; i < NB_RANGS; i++) {
    const hx = tierX(i);
    const hz = tierZ(i);
    const y = tierY(i);
    const cT = i % 2 ? "#7A1F24" : "#2E2E36";
    const cR = i % 2 ? "#5E171B" : "#1F1F26";
    // dessus (colorés) par un mince plateau, contremarches par la boîte pleine
    bx(gr, -X_EXT, X_EXT, 0, y, -Z_EXT, -hz, cR);
    bx(gr, -X_EXT, X_EXT, 0, y, hz, Z_EXT, cR);
    bx(gr, hx, X_EXT, 0, y, -hz, hz, cR);
    bx(gr, -X_EXT, -hx, 0, y, -hz, -TUNNEL_L - 0.6, cR);
    bx(gr, -X_EXT, -hx, 0, y, TUNNEL_L + 0.6, hz, cR);
    const e = 1.4;
    const yy = y + 0.01;
    bx(gr, -hx - e, hx + e, y, yy + 0.02, -hz - e, -hz, cT);
    bx(gr, -hx - e, hx + e, y, yy + 0.02, hz, hz + e, cT);
    bx(gr, hx, hx + e, y, yy + 0.02, -hz, hz, cT);
    bx(gr, -hx - e, -hx, y, yy + 0.02, -hz, -TUNNEL_L - 0.6, cT);
    bx(gr, -hx - e, -hx, y, yy + 0.02, TUNNEL_L + 0.6, hz, cT);
    // dossiers de sièges (bande continue au fond de chaque rang)
    const dh = 0.6;
    const cD = i % 2 ? "#A7242B" : "#3C3C46";
    bx(gr, -hx - 1.5, hx + 1.5, y, y + dh, -hz - 1.62, -hz - 1.45, cD);
    bx(gr, -hx - 1.5, hx + 1.5, y, y + dh, hz + 1.45, hz + 1.62, cD);
    bx(gr, hx + 1.45, hx + 1.62, y, y + dh, -hz, hz, cD);
    bx(gr, -hx - 1.62, -hx - 1.45, y, y + dh, -hz, -TUNNEL_L - 0.6, cD);
    bx(gr, -hx - 1.62, -hx - 1.45, y, y + dh, TUNNEL_L + 0.6, hz, cD);
  }

  // ---------- Murs, pilastres, toit
  const WALL = "#22222A";
  bx(mur, -MUR_X - 0.4, MUR_X + 0.4, 0, TOIT_Y, -MUR_Z - 0.4, -MUR_Z, WALL);
  bx(mur, -MUR_X - 0.4, MUR_X + 0.4, 0, TOIT_Y, MUR_Z, MUR_Z + 0.4, WALL);
  bx(mur, MUR_X, MUR_X + 0.4, 0, TOIT_Y, -MUR_Z, MUR_Z, WALL);
  // mur ouest percé par le tunnel
  bx(mur, -MUR_X - 0.4, -MUR_X, 0, TOIT_Y, -MUR_Z, -TUNNEL_L - 0.6, WALL);
  bx(mur, -MUR_X - 0.4, -MUR_X, 0, TOIT_Y, TUNNEL_L + 0.6, MUR_Z, WALL);
  bx(mur, -MUR_X - 0.4, -MUR_X, TUNNEL_H + 0.6, TOIT_Y, -TUNNEL_L - 0.6, TUNNEL_L + 0.6, WALL);
  // pilastres rouges sombres
  for (let k = -3; k <= 3; k++) {
    const x = k * 11.5;
    bx(mur, x - 0.7, x + 0.7, 0, TOIT_Y, -MUR_Z + 0.0, -MUR_Z + 0.5, "#4B161A");
    bx(mur, x - 0.7, x + 0.7, 0, TOIT_Y, MUR_Z - 0.5, MUR_Z, "#4B161A");
  }
  for (const z of [-20, -10, 10, 20]) {
    bx(mur, MUR_X - 0.5, MUR_X, 0, TOIT_Y, z - 0.7, z + 0.7, "#4B161A");
    bx(mur, -MUR_X, -MUR_X + 0.5, 0, TOIT_Y, z - 0.7, z + 0.7, "#4B161A");
  }
  // bandeau rouge au-dessus des gradins
  bx(mur, -MUR_X, MUR_X, 13.4, 13.9, -MUR_Z + 0.01, -MUR_Z + 0.3, "#8A1A22");
  bx(mur, -MUR_X, MUR_X, 13.4, 13.9, MUR_Z - 0.3, MUR_Z - 0.01, "#8A1A22");
  // toit + poutres
  bx(toit, -MUR_X - 1, MUR_X + 1, TOIT_Y, TOIT_Y + 1.2, -MUR_Z - 1, MUR_Z + 1, "#15151B");
  bx(toit, -MUR_X, MUR_X, TOIT_Y - 0.1, TOIT_Y, -MUR_Z, MUR_Z, "#1B1B22");
  for (let x = -36; x <= 36; x += 9) bx(toit, x - 0.35, x + 0.35, TOIT_Y - 1.7, TOIT_Y - 0.1, -MUR_Z, MUR_Z, "#2B2B34");
  for (let z = -24; z <= 24; z += 12) bx(toit, -MUR_X, MUR_X, TOIT_Y - 1.2, TOIT_Y - 0.1, z - 0.3, z + 0.3, "#2B2B34");
  // passerelle des projecteurs (anneau suspendu)
  bx(mur, -27, 27, 28.2, 28.5, -16.2, -15.8, "#2F2F38");
  bx(mur, -27, 27, 28.2, 28.5, 15.8, 16.2, "#2F2F38");
  bx(mur, -27.2, -26.8, 28.2, 28.5, -16, 16, "#2F2F38");
  bx(mur, 26.8, 27.2, 28.2, 28.5, -16, 16, "#2F2F38");

  // ---------- Vitres hautes (émissives, teintées dans le décor)
  for (let k = -3; k <= 3; k++) {
    const x = k * 11.5;
    bx(vit, x - 3.4, x + 3.4, 17.5, 24.5, -MUR_Z + 0.05, -MUR_Z + 0.12, "#BFD8F2");
    bx(vit, x - 3.4, x + 3.4, 17.5, 24.5, MUR_Z - 0.12, MUR_Z - 0.05, "#BFD8F2");
  }
  for (const z of [-15, 0, 15]) {
    bx(vit, MUR_X - 0.12, MUR_X - 0.05, 17.5, 24.5, z - 3.4, z + 3.4, "#BFD8F2");
    if (z !== 0) bx(vit, -MUR_X + 0.05, -MUR_X + 0.12, 17.5, 24.5, z - 3.4, z + 3.4, "#BFD8F2");
  }

  // ---------- Paniers : poteau, bras, panneau, cercle, filet
  for (const s of [-1, 1]) {
    const xb = s * 19.4;
    bx(mur, Math.min(xb, s * 23.6) - 0.1, Math.max(xb, s * 23.6) + 0.1, 5.1, 5.5, -0.2, 0.2, "#2B2B33");
    bx(mur, s * 23.6 - 0.3, s * 23.6 + 0.3, 0, 6.0, -0.3, 0.3, "#2B2B33");
    bx(mur, s * 23.6 - 0.9, s * 23.6 + 0.9, 0, 2.6, -1.3, 1.3, "#A7242B"); // matelassage de la base
    bx(mur, xb - 0.12, xb + 0.12, 4.0, 6.6, -2.0, 2.0, "#EDEDF2");
    bx(mur, xb - 0.14 - s * 0.01, xb + 0.14 - s * 0.01, 4.4, 5.6, -0.9, 0.9, "#B3202A");
    bx(mur, xb - 0.2, xb + 0.2, 4.55, 5.45, -0.75, 0.75, "#EDEDF2");
    // cercle
    const cx = s * PANIER_X;
    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * 2 * PI;
      mur.boite([cx + Math.cos(a) * 0.62, PANIER_Y, Math.sin(a) * 0.62], [0.2, 0.12, 0.2], "#E0541C", [0, -a, 0]);
    }
    bx(mur, Math.min(xb, cx + s * 0.62) - 0.05, Math.max(xb, cx + s * 0.62) + 0.05, PANIER_Y - 0.06, PANIER_Y + 0.06, -0.12, 0.12, "#E0541C");
    // filet : huit lanières
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * 2 * PI + 0.2;
      mur.boite([cx + Math.cos(a) * 0.52, PANIER_Y - 0.55, Math.sin(a) * 0.52], [0.07, 1.05, 0.07], "#F0F0F4", [Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14]);
    }
  }

  // ---------- Tableau suspendu : coque et câbles (les faces sont dessinées dans le décor)
  bx(mur, -5.4, 5.4, TABLEAU_Y - 3.4, TABLEAU_Y + 3.4, -5.4, 5.4, "#121217");
  bx(mur, -5.7, 5.7, TABLEAU_Y + 3.4, TABLEAU_Y + 3.7, -5.7, 5.7, "#B3202A");
  bx(mur, -5.7, 5.7, TABLEAU_Y - 3.7, TABLEAU_Y - 3.4, -5.7, 5.7, "#B3202A");
  for (const [cx, cz] of [[-4.6, -4.6], [4.6, -4.6], [-4.6, 4.6], [4.6, 4.6]] as Array<[number, number]>) bx(mur, cx - 0.1, cx + 0.1, TABLEAU_Y + 3.7, 29.5, cz - 0.1, cz + 0.1, "#2F2F38");
  for (let k = 0; k < 4; k++) bx(mur, -3.2 + k * 2.1 - 0.4, -3.2 + k * 2.1 + 0.4, TABLEAU_Y - 3.9, TABLEAU_Y - 3.7, -0.4, 0.4, "#F4EFE6");

  // ---------- Bancs, table de marque
  const banc = (x0: number, x1: number, c: string, cd: string) => {
    bx(mur, x0, x1, 0, SIEGE, 13.0, 14.1, c);
    bx(mur, x0, x1, SIEGE, 2.4, 14.3, 14.7, cd);
    bx(mur, x0, x1, 0, 0.05, 12.9, 14.9, "#1B1B21");
    for (let x = x0 + 0.2; x < x1; x += 2.6) bx(mur, x, x + 0.15, SIEGE, SIEGE + 0.3, 13.9, 14.1, "#101014");
  };
  banc(-12, -3, "#7A1F24", "#B3202A");
  banc(3, 12, "#3A3A44", "#4C4C58");
  bx(mur, -3, 3, 0, 1.4, 12.2, 13.4, "#1B1B21");
  bx(mur, -3, 3, 1.4, 1.55, 12.1, 13.5, "#B3202A");
  bx(mur, -3, 3, 1.55, 2.0, 12.4, 12.6, "#101014");
  // petite plaque sombre derrière le banc des Bulls (support du compteur « 64 » dessiné dans le décor)
  //   bx(mur, -9.4, -5.6, 5.6, 8.8, 15.5, 15.65, "#0D0D11");

  // ---------- Tunnel
  const TW = "#2C2C35";
  bx(mur, TUNNEL_X1, TUNNEL_X0, -0.5, 0.0, -TUNNEL_L, TUNNEL_L, "#33333D");
  bx(mur, TUNNEL_X1, TUNNEL_X0, 0, TUNNEL_H, -TUNNEL_L - 0.6, -TUNNEL_L, TW);
  bx(mur, TUNNEL_X1, TUNNEL_X0, 0, TUNNEL_H, TUNNEL_L, TUNNEL_L + 0.6, TW);
  bx(mur, TUNNEL_X1, TUNNEL_X0, TUNNEL_H, TUNNEL_H + 0.6, -TUNNEL_L - 0.6, TUNNEL_L + 0.6, "#1A1A20");
  bx(mur, TUNNEL_X1 - 0.6, TUNNEL_X1, 0, TUNNEL_H + 0.6, -TUNNEL_L - 0.6, TUNNEL_L + 0.6, "#1A1A20");
  for (let x = -32; x >= -60; x -= 7) {
    bx(mur, x - 0.3, x + 0.3, 0, TUNNEL_H, -TUNNEL_L, -TUNNEL_L + 0.25, "#4B161A");
    bx(mur, x - 0.3, x + 0.3, 0, TUNNEL_H, TUNNEL_L - 0.25, TUNNEL_L, "#4B161A");
    bx(tun, x - 1.6, x + 1.6, TUNNEL_H - 0.12, TUNNEL_H, -0.8, 0.8, "#FFE9C4");
  }
  bx(tun, TUNNEL_X1 + 0.02, TUNNEL_X1 + 0.06, 0.2, 6.4, -4.2, 4.2, "#FFF1D6");
  // bandeau de la sortie du tunnel (porte de la rue) et poteaux du panneau de date
  for (const z of [-4.9, 4.9]) bx(mur, TUNNEL_X0 - 0.5, TUNNEL_X0 + 0.1, 0, 9.8, z - 0.2, z + 0.2, "#2F2F38");
  bx(mur, TUNNEL_X0 - 0.5, TUNNEL_X0 + 0.1, 9.5, 9.9, -5.2, 5.2, "#B3202A");
  bx(mur, TUNNEL_X0 - 0.4, TUNNEL_X0 - 0.2, 6.9, 7.3, -4.8, 4.8, "#B3202A");

  // ---------- Bannières génériques (rouge et noir, sans inscription)
  for (const [x, z, ry] of [[MUR_X - 0.6, -20, -PI / 2], [MUR_X - 0.6, 20, -PI / 2], [-MUR_X + 0.6, -20, PI / 2], [-MUR_X + 0.6, 20, PI / 2], [-26, -MUR_Z + 0.6, 0], [26, -MUR_Z + 0.6, 0], [-26, MUR_Z - 0.6, PI], [26, MUR_Z - 0.6, PI], [MUR_X - 0.6, 0, -PI / 2]] as Array<[number, number, number]>) {
    ban.dans([x, 0, z], ry, () => {
      bx(ban, -2.2, 2.2, 14.8, 24.2, -0.1, 0.1, "#B3202A");
      bx(ban, -2.2, 2.2, 14.8, 16.4, -0.12, 0.12, "#121217");
      bx(ban, -2.2, 2.2, 18.8, 19.5, -0.12, 0.12, "#F4EFE6");
      bx(ban, -2.4, 2.4, 24.2, 24.5, -0.14, 0.14, "#2B2B33");
      bx(ban, -0.25, 0.25, 20.4, 23.4, -0.13, 0.13, "#121217");
    });
  }

  // ---------- Projecteurs : huit groupes de têtes de lampes (émissifs, allumés un par un dans le décor)
  LAMPES.forEach(([x, z], i) => {
    const b = lampes[i];
    bx(b, x - 1.6, x + 1.6, LAMPE_Y, LAMPE_Y + 0.6, z - 1.1, z + 1.1, "#FFF6DE");
    bx(b, x - 2.2, x + 2.2, LAMPE_Y + 0.6, LAMPE_Y + 1.1, z - 1.6, z + 1.6, "#2B2B33");
    for (const dx of [-1.2, 0, 1.2]) bx(b, x + dx - 0.2, x + dx + 0.2, LAMPE_Y + 1.1, 29.9, z - 0.2, z + 0.2, "#2B2B33");
  });

  // ---------- Foule : trois variantes (assise, bras levés, clairsemée)
  const f1 = new Batisseur(false);
  const f2 = new Batisseur(false);
  const f3 = new Batisseur(false);
  peupler(f1, "bas");
  peupler(f2, "haut");
  peupler(f3, "clair");

  // ---------- Vestiaire (salle séparée centrée en (VX, 0, VZ))
  {
    const x0 = VX - 16, x1 = VX + 16, z0 = VZ - 10, z1 = VZ + 10, H = 9;
    bx(vest, x0, x1, -0.6, 0, z0, z1, "#4A4D57");
    for (let k = 0; k < 8; k++) fl(vest, x0, x1, z0 + (k * 20) / 8, z0 + ((k + 1) * 20) / 8, 0.02, k % 2 ? "#5A5E69" : "#50535D");
    bx(vest, x0 - 0.5, x0, 0, H, z0 - 0.5, z1 + 0.5, "#2B2E36");
    bx(vest, x1, x1 + 0.5, 0, H, z0 - 0.5, z1 + 0.5, "#2B2E36");
    bx(vest, x0, x1, 0, H, z0 - 0.5, z0, "#2B2E36");
    bx(vest, x0, x1, 0, H, z1, z1 + 0.5, "#2B2E36");
    bx(vest, x0 - 0.5, x1 + 0.5, H, H + 0.6, z0 - 0.5, z1 + 0.5, "#1E2026");
    bx(vest, x0, x1, 3.0, 3.6, z0 + 0.01, z0 + 0.15, "#B3202A");
    bx(vest, x0 + 0.01, x0 + 0.15, 3.0, 3.6, z0, z1, "#B3202A");
    bx(vest, x1 - 0.15, x1 - 0.01, 3.0, 3.6, z0, z1, "#B3202A");
    // casiers le long du mur du fond
    for (let k = 0; k < 12; k++) {
      const cx = x0 + 2.2 + k * 2.55;
      const ouvert = k === 3 || k === 6 || k === 9;
      bx(vest, cx - 1.1, cx + 1.1, 0, 5.6, z0 + 0.15, z0 + 1.7, "#3A3F4B");
      bx(vest, cx - 1.1, cx + 1.1, 5.6, 5.9, z0 + 0.15, z0 + 1.7, "#B3202A");
      if (ouvert) {
        bx(vest, cx - 0.9, cx + 0.9, 0.5, 5.3, z0 + 0.3, z0 + 0.45, "#14151A");
        // maillot rouge suspendu (générique, sans numéro) et chaussures
        bx(vest, cx - 0.55, cx + 0.55, 2.3, 4.6, z0 + 0.55, z0 + 0.75, "#C8232C");
        bx(vest, cx - 0.2, cx + 0.2, 4.55, 4.85, z0 + 0.55, z0 + 0.75, "#14151A");
        bx(vest, cx - 0.5, cx + 0.5, 0.5, 0.95, z0 + 0.6, z0 + 1.3, "#F2F2F2");
        vest.boite([cx - 1.55, 2.9, z0 + 1.6], [0.12, 4.8, 1.0], "#4A4F5C", [0, 0.9, 0]);
      } else {
        bx(vest, cx - 1.0, cx + 1.0, 0.4, 5.3, z0 + 1.7, z0 + 1.82, "#4A4F5C");
        for (let v = 0; v < 4; v++) bx(vest, cx - 0.6, cx + 0.6, 4.4 + v * 0.18, 4.5 + v * 0.18, z0 + 1.82, z0 + 1.88, "#1B1D24");
        bx(vest, cx + 0.5, cx + 0.8, 2.6, 2.9, z0 + 1.82, z0 + 1.95, "#9CA3B2");
      }
    }
    // bancs
    for (const zz of [VZ - 4.2, VZ + 1.2]) {
      bx(vest, VX - 11, VX + 11, 0, SIEGE - 0.1, zz - 0.8, zz + 0.8, "#7A5A3A");
      bx(vest, VX - 11, VX + 11, SIEGE - 0.1, SIEGE, zz - 0.9, zz + 0.9, "#9C7448");
    }
    // table basse avec le téléphone (le décor dessine l'objet)
    bx(vest, VX + 5.5, VX + 8.5, 0, 1.2, VZ + 3.8, VZ + 6.2, "#4B3A2A");
    // porte du fond (vers le tunnel) et affiche sans texte
    bx(vest, VX - 1.6, VX + 1.6, 0, 5.6, z1 - 0.1, z1, "#14151A");
    bx(vestL, VX - 1.3, VX + 1.3, 0.2, 5.2, z1 - 0.14, z1 - 0.1, "#FFEBC4");
    // luminaires du plafond
    for (const [lx, lz] of [[-9, -4], [0, -4], [9, -4], [-9, 4], [0, 4], [9, 4]]) bx(vestL, VX + lx - 2, VX + lx + 2, H - 0.12, H, VZ + lz - 0.6, VZ + lz + 0.6, "#FFF4DA");
  }

  // ---------- Extérieur : sol, immeubles (pour le plan final qui s'éloigne)
  bx(ext, -900, 900, -2.0, -1.0, -900, 900, "#15171E");
  bx(ext, -80, 80, -1.0, -0.55, -60, 60, "#22252E");
  for (let k = 0; k < 90; k++) {
    const a = alea(k * 3.3) * 2 * PI;
    const r = 120 + alea(k * 5.1) * 260;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    if (z < -130 && Math.abs(x) < 60) continue; // pas dans le vestiaire
    const h = 20 + alea(k * 7.7) * 90;
    const wd = 14 + alea(k * 1.9) * 22;
    const c = ["#1B1F2A", "#232836", "#2A2F3E", "#1F2431"][k % 4];
    bx(ext, x - wd / 2, x + wd / 2, 0, h, z - wd / 2, z + wd / 2, c);
    for (let f = 0; f < 6; f++) {
      if (alea(k * 31 + f) < 0.55) continue;
      const y = 4 + alea(k * 13 + f) * (h - 8);
      bx(extL, x - wd / 2 + 1.5 + alea(k + f) * (wd - 6), x - wd / 2 + 4.5 + alea(k + f) * (wd - 6), y, y + 2.2, z + wd / 2 - 0.05, z + wd / 2 + 0.1, "#FFD890");
    }
  }
  bx(ext, -MUR_X - 2, MUR_X + 2, -0.55, -0.3, -MUR_Z - 2, MUR_Z + 2, "#2A2D38");

  return {
    sol: sol.construire(),
    gradins: gr.construire(),
    mur: mur.construire(),
    toit: toit.construire(),
    lampes: lampes.map((b) => b.construire()),
    vitres: vit.construire(),
    bannieres: ban.construire(),
    tunnelL: tun.construire(),
    foule: f1.construire(),
    foule2: f2.construire(),
    foule3: f3.construire(),
    vest: vest.construire(),
    vestL: vestL.construire(),
    ext: ext.construire(),
    extL: extL.construire(),
  };
}

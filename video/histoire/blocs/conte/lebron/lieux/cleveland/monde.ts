/**
 * Lieu « cleveland » (vidéo LeBron) — l'arène de Cleveland, GÉNÉRIQUE : bordeaux, or et acier bleu nuit, AUCUNE inscription, aucun logo.
 * Architecture propre (à ne pas confondre avec l'arène rouge et noire de la vidéo Jordan) : salle à DEUX anneaux de gradins séparés par un anneau
 * d'écrans dorés (« ruban »), charpente d'acier apparente (fermes triangulées), six rampes de lumière blanche froide, tableau d'affichage OCTOGONAL.
 *   Repère : parquet dans le plan y = 0, longueur le long de x (x de -21 à 21), largeur le long de z (z de -11,5 à 11,5). Paniers en x = ±18,3 (cercle à y = 4,8).
 *   Anneau bas : 8 rangs ; ruban doré à y ≈ 9,2–10,8 ; anneau haut : 7 rangs (y 11 → 19,6) ; murs à x = ±51, z = ±40 ; charpente y 27,5 → 33.
 *   Banc de Cleveland (x négatif) et banc adverse (x positif) au sud (z = +13,2), table de marque au centre.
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
export const NB_BAS = 8;
export const NB_HAUT = 7;
export const tierX = (i: number) => 26 + 1.55 * i;
export const tierZ = (i: number) => 15.2 + 1.55 * i;
export const tierY = (i: number) => 0.9 + 1.0 * i;
export const XL = tierX(NB_BAS - 1) + 1.55; // bord extérieur de l'anneau bas
export const ZL = tierZ(NB_BAS - 1) + 1.55;
export const RUBAN_Y0 = 9.2;
export const RUBAN_Y1 = 10.8;
export const hautX = (i: number) => XL + 0.4 + 1.6 * i;
export const hautZ = (i: number) => ZL + 0.4 + 1.6 * i;
export const hautY = (i: number) => 11.2 + 1.25 * i;
export const MUR_X = 51;
export const MUR_Z = 40;
export const TOIT_Y = 34;
export const TABLEAU_Y = 19.5;
export const TABLEAU_R = 6.4;
/** Rampes de lumière : [x0, x1, z0, z1] à y = RAMPE_Y. Ordre d'extinction : voir ORDRE_RAMPES. */
export const RAMPES: Array<[number, number, number, number]> = [
  [-24, -3, -11, -9.6], [3, 24, -11, -9.6], [-24, -3, 9.6, 11], [3, 24, 9.6, 11], [-28, -26.6, -7, 7], [26.6, 28, -7, 7],
];
export const RAMPE_Y = 27.4;
export const SIEGE = 0.45;
/** Socles des trophées (génériques, sans inscription autre que l'année). */
export const POS_ROOKIE: V3 = [0, 0, -1.6];
export const POS_MVP: V3[] = [[-3.4, 0, -1.6], [3.4, 0, -1.6]];
export const POS_VIDE: V3 = [0, 0, -2.2];

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const fl = (b: Batisseur, x0: number, x1: number, z0: number, z1: number, y: number, c: string, lum = 1) => b.quad([x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0], c, lum);
function qh(b: Batisseur, p0: V3, p1: V3, p2: V3, p3: V3, c: string, lum = 1) {
  const ux = p1[0] - p0[0], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vz = p2[2] - p0[2];
  const ny = uz * vx - ux * vz;
  if (ny >= 0) b.quad(p0, p1, p2, p3, c, lum);
  else b.quad(p0, p3, p2, p1, c, lum);
}
function arc(b: Batisseur, cx: number, cz: number, R: number, a0: number, a1: number, w: number, y: number, c: string, n = 26) {
  for (let i = 0; i < n; i++) {
    const u = a0 + ((a1 - a0) * i) / n;
    const v = a0 + ((a1 - a0) * (i + 1)) / n;
    const P = (r: number, a: number): V3 => [cx + r * Math.cos(a), y, cz + r * Math.sin(a)];
    qh(b, P(R - w / 2, u), P(R + w / 2, u), P(R + w / 2, v), P(R - w / 2, v), c);
  }
}
/** Poutre entre deux points (section carrée `e`). */
export function poutre(b: Batisseur, a: V3, c: V3, e: number, col: string) {
  const d: V3 = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
  const L = Math.hypot(d[0], d[1], d[2]);
  const m: V3 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
  const ry = Math.atan2(d[0], d[2]);
  const rx = -Math.atan2(d[1], Math.hypot(d[0], d[2]));
  b.dans(m, ry, () => b.boite([0, 0, 0], [e, e, L], col, [rx, 0, 0]));
}

export type ZonesArene = {
  sol: THREE.BufferGeometry;
  gradins: THREE.BufferGeometry;
  mur: THREE.BufferGeometry;
  acier: THREE.BufferGeometry;
  ruban: THREE.BufferGeometry;
  rampes: THREE.BufferGeometry[];
  tableau: THREE.BufferGeometry;
  tableauL: THREE.BufferGeometry;
  presse: THREE.BufferGeometry;
  foule: THREE.BufferGeometry;
  foule2: THREE.BufferGeometry;
  foule3: THREE.BufferGeometry;
};

// ------------------------------------------------------------------ foule
const CHEMISES = ["#6E1F2E", "#6E1F2E", "#7E2436", "#E2B33C", "#C9A033", "#F2F2F2", "#1F2A44", "#26262C", "#6C6C76", "#D9D9DE", "#8A2A3C", "#1B1B1F", "#F2E6C8"];
const PEAUX = ["#8A5A3C", "#E6B98F", "#C98F66", "#6B4430", "#F0C9A8", "#A87048"];
const CHEVEUX = ["#0C0A09", "#17120F", "#3A2A1C", "#6B6B70", "#B8B2A6", "#0C0A09"];

/** Une personne assise en blocs (k = graine) ; `haut` = bras levés ; `bonnet` d'hiver optionnel. */
export function personne(b: Batisseur, x: number, y: number, z: number, k: number, haut: boolean, dy = 0, chemises = CHEMISES) {
  const c = chemises[Math.floor(alea(k * 1.7) * chemises.length)];
  const p = PEAUX[Math.floor(alea(k * 2.3 + 5) * PEAUX.length)];
  const h = CHEVEUX[Math.floor(alea(k * 3.1 + 9) * CHEVEUX.length)];
  b.boite([x, y + 0.55 + dy, z], [0.78, 1.05, 0.62], c);
  b.boite([x, y + 1.4 + dy, z], [0.58, 0.58, 0.58], p);
  b.boite([x, y + 1.72 + dy, z], [0.62, 0.16, 0.62], h);
  if (haut) {
    b.boite([x - 0.5, y + 1.55 + dy, z], [0.2, 1.25, 0.2], c);
    b.boite([x + 0.5, y + 1.55 + dy, z], [0.2, 1.25, 0.2], c);
  }
}

function peupler(b: Batisseur, mode: "bas" | "haut" | "clair") {
  let idx = 0;
  const poser = (x: number, y: number, z: number) => {
    idx++;
    if (idx % 17 === 0) return; // allées
    if (mode === "clair" && alea(idx * 3.7) > 0.05) return;
    if (alea(idx * 0.77) < 0.05 && mode !== "clair") return;
    const haut = mode === "haut" && alea(idx * 5.7 + 1) < 0.6;
    const dy = mode === "haut" ? 0.15 + alea(idx) * 0.12 : 0;
    personne(b, x, y, z, idx, haut, dy);
  };
  const anneau = (hx: number, hz: number, y: number, pas: number) => {
    for (let x = -hx + 0.6; x <= hx - 0.6; x += pas) {
      poser(x, y, -hz);
      poser(x, y, hz);
    }
    for (let z = -hz + 0.6; z <= hz - 0.6; z += pas) {
      poser(hx, y, z);
      poser(-hx, y, z);
    }
  };
  for (let i = 0; i < NB_BAS; i++) anneau(tierX(i) + 0.8, tierZ(i) + 0.8, tierY(i), 1.35);
  for (let i = 0; i < NB_HAUT; i++) anneau(hautX(i) + 0.8, hautZ(i) + 0.8, hautY(i), 1.5);
}

// ------------------------------------------------------------------ construction
export function construireArene(): ZonesArene {
  const sol = new Batisseur(false);
  const gr = new Batisseur(false);
  const mur = new Batisseur(false);
  const ac = new Batisseur(false);
  const rub = new Batisseur(false);
  const tab = new Batisseur(false);
  const tabL = new Batisseur(false);
  const pr = new Batisseur(false);
  const rampes = RAMPES.map(() => new Batisseur(false));

  // ---------- Sol : tablier bleu nuit, parquet clair, raquettes bordeaux, rond central or et bordeaux (sans motif)
  bx(sol, -27, 27, -1.2, -0.14, -16, 16, "#1B2236");
  const PX = 23.2;
  const PZ = 12.9;
  for (let k = 0; k < 29; k++) {
    const z0 = -PZ + (k * 2 * PZ) / 29;
    const z1 = -PZ + ((k + 1) * 2 * PZ) / 29;
    fl(sol, -PX, PX, z0, z1, 0, k % 2 ? "#D6AE72" : "#CDA265", 0.97 + alea(k + 3) * 0.06);
  }
  for (let j = 0; j < 11; j++) {
    const x0 = -PX + (j * 2 * PX) / 11;
    fl(sol, x0 - 0.035, x0 + 0.035, -PZ, PZ, 0.02, "#A97E46", 0.9);
  }
  // bande de hors-jeu bordeaux tout autour
  fl(sol, -PX, PX, -PZ, -COURT_Z - 0.3, 0.025, "#5A1826");
  fl(sol, -PX, PX, COURT_Z + 0.3, PZ, 0.025, "#5A1826");
  fl(sol, -PX, -COURT_X - 0.3, -COURT_Z - 0.3, COURT_Z + 0.3, 0.025, "#5A1826");
  fl(sol, COURT_X + 0.3, PX, -COURT_Z - 0.3, COURT_Z + 0.3, 0.025, "#5A1826");
  const LIGNE = "#F6F1E6";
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
    fl(sol, Math.min(xb, xl), Math.max(xb, xl), -3.0, 3.0, 0.03, "#6E1F2E");
    rect(Math.min(xb, xl), Math.max(xb, xl), -3.0, 3.0);
    arc(sol, xl, 0, 3.6, s > 0 ? PI / 2 : -PI / 2, s > 0 ? (3 * PI) / 2 : PI / 2, w, yl, LIGNE);
    const dx = Math.sqrt(11 * 11 - 10.4 * 10.4);
    const th = Math.asin(10.4 / 11);
    fl(sol, Math.min(xb, s * PANIER_X - s * dx), Math.max(xb, s * PANIER_X - s * dx), -10.4 - w / 2, -10.4 + w / 2, yl, LIGNE);
    fl(sol, Math.min(xb, s * PANIER_X - s * dx), Math.max(xb, s * PANIER_X - s * dx), 10.4 - w / 2, 10.4 + w / 2, yl, LIGNE);
    if (s > 0) arc(sol, PANIER_X, 0, 11, PI - th, PI + th, w, yl, LIGNE, 30);
    else arc(sol, -PANIER_X, 0, 11, -th, th, w, yl, LIGNE, 30);
    arc(sol, s * PANIER_X, 0, 1.4, 0, 2 * PI, w * 0.8, yl, LIGNE, 20);
  }
  sol.disque([0, 0.06, 0], 3.9, "#1F2A44", 44);
  sol.disque([0, 0.07, 0], 3.3, "#6E1F2E", 44);
  arc(sol, 0, 0, 3.6, 0, 2 * PI, 0.34, 0.075, "#E2B33C", 44);
  sol.disque([0, 0.08, 0], 1.0, "#E2B33C", 30);
  arc(sol, 0, 0, 3.95, 0, 2 * PI, w, yl, LIGNE, 44);

  // ---------- Anneau bas (8 rangs) : contremarches sombres, assises bordeaux / bleu nuit
  const X_EXT = MUR_X - 0.4;
  const Z_EXT = MUR_Z - 0.4;
  const rang = (hx: number, hz: number, y: number, xo: number, zo: number, cT: string, cR: string, cD: string, e: number) => {
    bx(gr, -xo, xo, 0, y, -zo, -hz, cR);
    bx(gr, -xo, xo, 0, y, hz, zo, cR);
    bx(gr, hx, xo, 0, y, -hz, hz, cR);
    bx(gr, -xo, -hx, 0, y, -hz, hz, cR);
    bx(gr, -hx - e, hx + e, y, y + 0.03, -hz - e, -hz, cT);
    bx(gr, -hx - e, hx + e, y, y + 0.03, hz, hz + e, cT);
    bx(gr, hx, hx + e, y, y + 0.03, -hz, hz, cT);
    bx(gr, -hx - e, -hx, y, y + 0.03, -hz, hz, cT);
    const dh = 0.6;
    bx(gr, -hx - e - 0.1, hx + e + 0.1, y, y + dh, -hz - e - 0.17, -hz - e + 0.0, cD);
    bx(gr, -hx - e - 0.1, hx + e + 0.1, y, y + dh, hz + e, hz + e + 0.17, cD);
    bx(gr, hx + e, hx + e + 0.17, y, y + dh, -hz, hz, cD);
    bx(gr, -hx - e - 0.17, -hx - e, y, y + dh, -hz, hz, cD);
  };
  for (let i = 0; i < NB_BAS; i++) {
    const vin = i % 2 === 0;
    rang(tierX(i), tierZ(i), tierY(i), XL, ZL, vin ? "#5C1A27" : "#232A3C", vin ? "#3E1019" : "#161B28", vin ? "#7A2334" : "#2E3650", 1.4);
  }
  // fascia de l'anneau haut (support du ruban) et dessous sombre
  bx(gr, -XL - 0.4, XL + 0.4, 8.6, 11.2, -ZL - 0.4, -ZL, "#141824");
  bx(gr, -XL - 0.4, XL + 0.4, 8.6, 11.2, ZL, ZL + 0.4, "#141824");
  bx(gr, XL, XL + 0.4, 8.6, 11.2, -ZL, ZL, "#141824");
  bx(gr, -XL - 0.4, -XL, 8.6, 11.2, -ZL, ZL, "#141824");
  // anneau haut (7 rangs)
  for (let i = 0; i < NB_HAUT; i++) {
    const vin = i % 2 === 1;
    rang(hautX(i), hautZ(i), hautY(i), X_EXT, Z_EXT, vin ? "#5C1A27" : "#232A3C", vin ? "#3E1019" : "#161B28", vin ? "#7A2334" : "#2E3650", 1.6);
  }
  // rambarde dorée au bord de chaque anneau
  for (const [hx, hz, y] of [[tierX(0) - 0.1, tierZ(0) - 0.1, 1.15], [hautX(0) - 0.15, hautZ(0) - 0.15, 11.75]] as Array<[number, number, number]>) {
    bx(gr, -hx, hx, y, y + 0.12, -hz - 0.06, -hz + 0.06, "#C9A033");
    bx(gr, -hx, hx, y, y + 0.12, hz - 0.06, hz + 0.06, "#C9A033");
    bx(gr, hx - 0.06, hx + 0.06, y, y + 0.12, -hz, hz, "#C9A033");
    bx(gr, -hx - 0.06, -hx + 0.06, y, y + 0.12, -hz, hz, "#C9A033");
  }

  // ---------- Ruban doré (anneau d'écrans émissifs, sans texte)
  const ry0 = RUBAN_Y0, ry1 = RUBAN_Y1;
  bx(rub, -XL + 0.2, XL - 0.2, ry0, ry1, -ZL - 0.06, -ZL + 0.02, "#F2C450");
  bx(rub, -XL + 0.2, XL - 0.2, ry0, ry1, ZL - 0.02, ZL + 0.06, "#F2C450");
  bx(rub, XL - 0.02, XL + 0.06, ry0, ry1, -ZL + 0.2, ZL - 0.2, "#F2C450");
  bx(rub, -XL - 0.06, -XL + 0.02, ry0, ry1, -ZL + 0.2, ZL - 0.2, "#F2C450");
  // segments bordeaux réguliers dans le ruban
  for (let x = -XL + 4; x < XL - 2; x += 8) {
    bx(rub, x - 1.2, x + 1.2, ry0 + 0.25, ry1 - 0.25, -ZL - 0.08, -ZL + 0.04, "#B8324A");
    bx(rub, x - 1.2, x + 1.2, ry0 + 0.25, ry1 - 0.25, ZL - 0.04, ZL + 0.08, "#B8324A");
  }

  // ---------- Murs (acier bleu nuit), pilastres, ouvertures vitrées hautes
  const WALL = "#1A2030";
  bx(mur, -MUR_X - 0.4, MUR_X + 0.4, 0, TOIT_Y, -MUR_Z - 0.4, -MUR_Z, WALL);
  bx(mur, -MUR_X - 0.4, MUR_X + 0.4, 0, TOIT_Y, MUR_Z, MUR_Z + 0.4, WALL);
  bx(mur, MUR_X, MUR_X + 0.4, 0, TOIT_Y, -MUR_Z, MUR_Z, WALL);
  bx(mur, -MUR_X - 0.4, -MUR_X, 0, TOIT_Y, -MUR_Z, MUR_Z, WALL);
  for (let k = -4; k <= 4; k++) {
    const x = k * 11.5;
    bx(mur, x - 0.6, x + 0.6, 0, TOIT_Y, -MUR_Z, -MUR_Z + 0.5, "#2A3348");
    bx(mur, x - 0.6, x + 0.6, 0, TOIT_Y, MUR_Z - 0.5, MUR_Z, "#2A3348");
  }
  for (const z of [-26, -13, 0, 13, 26]) {
    bx(mur, MUR_X - 0.5, MUR_X, 0, TOIT_Y, z - 0.6, z + 0.6, "#2A3348");
    bx(mur, -MUR_X, -MUR_X + 0.5, 0, TOIT_Y, z - 0.6, z + 0.6, "#2A3348");
  }
  // bandeau bordeaux et liseré or en haut des murs
  for (const s of [-1, 1]) {
    bx(mur, -MUR_X, MUR_X, 22.4, 23.4, s * MUR_Z - (s > 0 ? 0.3 : -0.01), s * MUR_Z + (s > 0 ? -0.01 : 0.3), "#5C1A27");
    bx(mur, -MUR_X, MUR_X, 23.4, 23.65, s * MUR_Z - (s > 0 ? 0.32 : -0.02), s * MUR_Z + (s > 0 ? -0.02 : 0.32), "#C9A033");
  }
  // bannières unies (bordeaux, liseré or, AUCUN texte) suspendues aux murs
  for (const [x, z, ry] of [[-34, -MUR_Z + 0.6, 0], [-17, -MUR_Z + 0.6, 0], [17, -MUR_Z + 0.6, 0], [34, -MUR_Z + 0.6, 0], [MUR_X - 0.6, -14, -PI / 2], [MUR_X - 0.6, 14, -PI / 2], [-MUR_X + 0.6, -14, PI / 2], [-MUR_X + 0.6, 14, PI / 2]] as Array<[number, number, number]>) {
    mur.dans([x, 0, z], ry, () => {
      bx(mur, -2.0, 2.0, 24.2, 31.5, -0.08, 0.08, "#6E1F2E");
      bx(mur, -2.0, 2.0, 24.2, 24.8, -0.1, 0.1, "#C9A033");
      bx(mur, -0.2, 0.2, 25.4, 31.0, -0.1, 0.1, "#C9A033");
      bx(mur, -2.2, 2.2, 31.5, 31.8, -0.12, 0.12, "#3A4458");
    });
  }

  // ---------- Toit et charpente d'acier apparente (fermes triangulées le long de z)
  bx(mur, -MUR_X - 1, MUR_X + 1, TOIT_Y, TOIT_Y + 1.2, -MUR_Z - 1, MUR_Z + 1, "#10131C");
  bx(mur, -MUR_X, MUR_X, TOIT_Y - 0.1, TOIT_Y, -MUR_Z, MUR_Z, "#151926");
  const ACIER = "#56627A";
  const ACIER2 = "#46516A";
  for (let x = -44; x <= 44; x += 11) {
    const yb = 28.2, yh = 33.4;
    poutre(ac, [x, yb, -MUR_Z], [x, yb, MUR_Z], 0.45, ACIER);
    poutre(ac, [x, yh, -MUR_Z], [x, yh, MUR_Z], 0.5, ACIER);
    for (let z = -MUR_Z; z < MUR_Z - 0.1; z += 8) {
      poutre(ac, [x, yb, z], [x, yh, z + 4], 0.28, ACIER2);
      poutre(ac, [x, yh, z + 4], [x, yb, z + 8], 0.28, ACIER2);
    }
  }
  for (let z = -32; z <= 32; z += 16) poutre(ac, [-MUR_X, 28.2, z], [MUR_X, 28.2, z], 0.3, ACIER2);
  // passerelle technique carrée
  bx(ac, -30, 30, 26.9, 27.1, -14.2, -13.8, "#3A4458");
  bx(ac, -30, 30, 26.9, 27.1, 13.8, 14.2, "#3A4458");
  bx(ac, -30.2, -29.8, 26.9, 27.1, -14, 14, "#3A4458");
  bx(ac, 29.8, 30.2, 26.9, 27.1, -14, 14, "#3A4458");

  // ---------- Rampes de lumière (blanc froid, allumées / éteintes une à une dans le décor)
  RAMPES.forEach(([x0, x1, z0, z1], i) => {
    const b = rampes[i];
    bx(b, x0, x1, RAMPE_Y, RAMPE_Y + 0.4, z0, z1, "#F4F8FF");
    bx(b, x0 - 0.3, x1 + 0.3, RAMPE_Y + 0.4, RAMPE_Y + 0.9, z0 - 0.3, z1 + 0.3, "#2B3140");
    const long = x1 - x0 > z1 - z0;
    const n = 5;
    for (let k = 0; k <= n; k++) {
      const u = k / n;
      if (long) bx(b, x0 + (x1 - x0) * u - 0.12, x0 + (x1 - x0) * u + 0.12, RAMPE_Y + 0.9, 28.2, (z0 + z1) / 2 - 0.12, (z0 + z1) / 2 + 0.12, "#2B3140");
      else bx(b, (x0 + x1) / 2 - 0.12, (x0 + x1) / 2 + 0.12, RAMPE_Y + 0.9, 28.2, z0 + (z1 - z0) * u - 0.12, z0 + (z1 - z0) * u + 0.12, "#2B3140");
    }
  });

  // ---------- Tableau d'affichage octogonal (coque ; les écrans sont dessinés dans le décor)
  {
    const R = TABLEAU_R;
    const y0 = TABLEAU_Y - 3.3;
    const y1 = TABLEAU_Y + 3.3;
    const P = (r: number, k: number, y: number): V3 => [r * Math.cos((k * PI) / 4), y, r * Math.sin((k * PI) / 4)];
    for (let k = 0; k < 8; k++) {
      // faces latérales (orientées vers l'extérieur)
      tab.quad(P(R, k, y0), P(R, k, y1), P(R, k + 1, y1), P(R, k + 1, y0), "#10131B");
      // anneaux dorés (haut et bas) : émissifs à part
      const ring = (ya: number, yb: number, r: number) => tabL.quad(P(r, k, ya), P(r, k, yb), P(r, k + 1, yb), P(r, k + 1, ya), "#F2C450");
      ring(y0 - 0.7, y0, R + 0.25);
      ring(y1, y1 + 0.45, R + 0.25);
      // dessous et dessus
      tab.quad([0, y0 - 0.7, 0], P(R + 0.25, k, y0 - 0.7), P(R + 0.25, k + 1, y0 - 0.7), [0, y0 - 0.7, 0], "#0C0F16");
      tab.quad([0, y1 + 0.45, 0], P(R + 0.25, k + 1, y1 + 0.45), P(R + 0.25, k, y1 + 0.45), [0, y1 + 0.45, 0], "#1C2232");
    }
    for (let k = 0; k < 4; k++) {
      const a = (k * PI) / 2 + PI / 4;
      poutre(tab, [Math.cos(a) * 4, y1 + 0.45, Math.sin(a) * 4], [Math.cos(a) * 4, 28.2, Math.sin(a) * 4], 0.18, "#3A4458");
    }
  }

  // ---------- Paniers (poteau bleu nuit, protection bordeaux, panneau clair, cercle orange)
  for (const s of [-1, 1]) {
    const xb = s * 19.4;
    bx(mur, Math.min(xb, s * 23.6) - 0.1, Math.max(xb, s * 23.6) + 0.1, 5.1, 5.5, -0.2, 0.2, "#2A3348");
    bx(mur, s * 23.6 - 0.3, s * 23.6 + 0.3, 0, 6.0, -0.3, 0.3, "#2A3348");
    bx(mur, s * 23.6 - 0.9, s * 23.6 + 0.9, 0, 2.6, -1.3, 1.3, "#6E1F2E");
    bx(mur, s * 23.6 - 0.95, s * 23.6 + 0.95, 2.6, 2.75, -1.35, 1.35, "#C9A033");
    bx(mur, xb - 0.12, xb + 0.12, 4.0, 6.6, -2.0, 2.0, "#EEF2F8");
    bx(mur, xb - 0.14 - s * 0.01, xb + 0.14 - s * 0.01, 4.4, 5.6, -0.9, 0.9, "#6E1F2E");
    bx(mur, xb - 0.2, xb + 0.2, 4.55, 5.45, -0.75, 0.75, "#EEF2F8");
    const cx = s * PANIER_X;
    for (let j = 0; j < 14; j++) {
      const a = (j / 14) * 2 * PI;
      mur.boite([cx + Math.cos(a) * 0.62, PANIER_Y, Math.sin(a) * 0.62], [0.2, 0.12, 0.2], "#E0541C", [0, -a, 0]);
    }
    bx(mur, Math.min(xb, cx + s * 0.62) - 0.05, Math.max(xb, cx + s * 0.62) + 0.05, PANIER_Y - 0.06, PANIER_Y + 0.06, -0.12, 0.12, "#E0541C");
    for (let j = 0; j < 8; j++) {
      const a = (j / 8) * 2 * PI + 0.2;
      mur.boite([cx + Math.cos(a) * 0.52, PANIER_Y - 0.55, Math.sin(a) * 0.52], [0.07, 1.05, 0.07], "#F0F0F4", [Math.sin(a) * 0.14, 0, -Math.cos(a) * 0.14]);
    }
  }

  // ---------- Bancs et table de marque
  const banc = (x0: number, x1: number, c: string, cd: string) => {
    bx(mur, x0, x1, 0, SIEGE, 13.0, 14.1, c);
    bx(mur, x0, x1, SIEGE, 2.2, 14.3, 14.7, cd);
    bx(mur, x0, x1, 0, 0.05, 12.9, 14.9, "#141824");
  };
  banc(-12, -3, "#5C1A27", "#6E1F2E");
  banc(3, 12, "#2E3650", "#3A4458");
  bx(mur, -3, 3, 0, 1.4, 12.2, 13.4, "#141824");
  bx(rub, -2.9, 2.9, 0.5, 1.15, 12.12, 12.2, "#F2C450");

  // ---------- Presse : photographes accroupis et caméras de télévision (génériques, sans marque)
  const photographe = (x: number, z: number, ry: number, k: number) => {
    pr.dans([x, 0, z], ry, () => {
      const c = ["#22252E", "#3A3F4B", "#1B1D24", "#4A4F5C"][k % 4];
      const p = PEAUX[k % PEAUX.length];
      pr.boite([0, 0.35, 0.1], [0.85, 0.7, 0.9], "#20232B");
      pr.boite([0, 1.05, 0], [0.86, 0.95, 0.62], c);
      pr.boite([0, 1.78, 0.05], [0.58, 0.58, 0.58], p);
      pr.boite([0, 2.1, 0.05], [0.62, 0.16, 0.62], CHEVEUX[k % CHEVEUX.length]);
      pr.boite([0, 1.78, 0.55], [0.5, 0.42, 0.4], "#0E0F12");
      pr.boite([0, 1.78, 0.95], [0.26, 0.26, 0.5], "#16171C");
      pr.boite([-0.42, 1.6, 0.4], [0.18, 0.18, 0.7], c);
      pr.boite([0.42, 1.6, 0.4], [0.18, 0.18, 0.7], c);
    });
  };
  const N_PH = 9;
  for (let i = 0; i < N_PH; i++) {
    const a = PI * 0.12 + (PI * 0.76 * i) / (N_PH - 1);
    const r = 7.2 + alea(i * 3.1) * 1.4;
    const x = Math.cos(a) * r;
    const z = Math.sin(a) * r;
    photographe(x, z, Math.atan2(-x, -z), i);
  }
  const camTV = (x: number, z: number, ry: number) => {
    pr.dans([x, 0, z], ry, () => {
      for (const a of [0, (2 * PI) / 3, (4 * PI) / 3]) pr.boite([Math.sin(a) * 0.5, 0.9, Math.cos(a) * 0.5], [0.1, 1.9, 0.1], "#2A2D36", [Math.cos(a) * 0.25, 0, -Math.sin(a) * 0.25]);
      pr.boite([0, 2.1, 0.1], [0.9, 0.8, 1.6], "#2E323C");
      pr.boite([0, 2.1, 1.05], [0.6, 0.6, 0.5], "#121318");
      pr.boite([0, 2.62, -0.2], [0.5, 0.25, 0.6], "#3A3F4B");
    });
  };
  camTV(-9.5, 8.5, Math.atan2(9.5, -8.5));
  camTV(9.5, 8.5, Math.atan2(-9.5, -8.5));

  // ---------- Foule : assise, bras levés, clairsemée
  const f1 = new Batisseur(false);
  const f2 = new Batisseur(false);
  const f3 = new Batisseur(false);
  peupler(f1, "bas");
  peupler(f2, "haut");
  peupler(f3, "clair");

  return {
    sol: sol.construire(),
    gradins: gr.construire(),
    mur: mur.construire(),
    acier: ac.construire(),
    ruban: rub.construire(),
    rampes: rampes.map((b) => b.construire()),
    tableau: tab.construire(),
    tableauL: tabL.construire(),
    presse: pr.construire(),
    foule: f1.construire(),
    foule2: f2.construire(),
    foule3: f3.construire(),
  };
}

/** Positions des photographes (pour leurs flashs). */
export const PHOTOGRAPHES: V3[] = Array.from({ length: 9 }, (_, i) => {
  const a = PI * 0.12 + (PI * 0.76 * i) / 8;
  const r = 7.2 + alea(i * 3.1) * 1.4;
  return [Math.cos(a) * r, 1.8, Math.sin(a) * r] as V3;
});

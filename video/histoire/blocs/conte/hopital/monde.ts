/**
 * « Dans cet hôpital… » — décor fixe en blocs bas-poly (ombrage cuit par face), hôpital pédiatrique vert menthe / blanc cassé / bleu clair, néons froids.
 * SEPT lieux fermés (plafond et murs : la caméra n'en sort jamais), éloignés de 900 u les uns des autres :
 *   COULOIR des enfants (80 × 11, portes de chambres, bancs, fenêtres au sud, poste des infirmières, double porte battante à l'ouest, fresque à l'est) — de jour, puis de nuit ;
 *   CANTINE (long table, plateaux, comptoir) ; CHAMBRE du narrateur (lit, mur de dessins, calendrier, porte avec un jour dessous) ;
 *   ARCHIVES (rampe de service qui descend, salle de classeurs géants de 12 u, tiroir du bas) ; SOUVENIR (bloc opératoire chaud, deux lits côte à côte) ;
 *   AILE B (couloir de 200 u, portes de chaque côté, dernière porte au fond) ; CHAMBRE de MAMAN (lit, moniteurs, perfusion, fenêtre de nuit, porte vers le couloir).
 * Un adulte (échelle 1) mesure ≈ 2,8 u ; un enfant (0,8) ≈ 2,2 u. `sol` = surfaces teintées par l'ambiance ; `lum` = néons, écrans, vitrages (teinte plus vive).
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

export type Lieu = "couloir" | "cantine" | "chambre" | "archives" | "souvenir" | "aile" | "maman";
export const O: Record<Lieu, V3> = {
  couloir: [0, 0, 0],
  cantine: [900, 0, 0],
  chambre: [-900, 0, 0],
  archives: [0, 0, 900],
  souvenir: [0, 0, -900],
  aile: [900, 0, 900],
  maman: [-900, 0, 900],
};
export const loc = (o: V3) => (x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export const co = loc(O.couloir);
export const ca = loc(O.cantine);
export const cb = loc(O.chambre);
export const ar = loc(O.archives);
export const so = loc(O.souvenir);
export const ai = loc(O.aile);
export const ma = loc(O.maman);
export function lieuDe(p: V3): Lieu {
  let best: Lieu = "couloir";
  let d = Infinity;
  for (const k of Object.keys(O) as Lieu[]) {
    const dd = Math.hypot(p[0] - O[k][0], p[2] - O[k][2]);
    if (dd < d) {
      d = dd;
      best = k;
    }
  }
  return best;
}

// ------------------------------------------------------------------ Palette (vert menthe, blanc cassé, bleu clair)
export const C = {
  mur: "#F2F1E6",
  murB: "#E4EBE4",
  dado: "#9ED6BE",
  dadoB: "#9CCBE4",
  rail: "#F7F7F2",
  plinthe: "#5FAE92",
  plafond: "#EAF1EE",
  sol1: "#C9DEE6",
  sol2: "#B6D0DC",
  ligneV: "#7FD1B0",
  ligneB: "#78B4E0",
  porte: "#8EC5E3",
  cadre: "#F7F7F2",
  banc: "#78B6DE",
  bois: "#C79A66",
  boisF: "#9A6B3E",
  acier: "#C9D2D8",
  acierF: "#8E9BA3",
  rouge: "#D8453A",
  lit: "#DDE8EA",
  drap: "#F4F7F5",
  couv: "#9ED6BE",
  noir: "#2A323A",
  neon: "#EAF6FF",
  ciel: "#CFE9F7",
};

type Bs = Batisseur;
const bx = (b: Bs, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0)], c, undefined, lum);
const dans = (bs: Bs[], o: V3, f: () => void): void => {
  if (!bs.length) return f();
  bs[0].dans(o, 0, () => dans(bs.slice(1), o, f));
};
type Trou = [number, number, number, number];
/** Mur parallèle à x (épaisseur selon z) percé de trous (xa, xb, ya, yb), trous disjoints en x. */
function murX(b: Bs, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, trous: Trou[] = [], lum = 1) {
  const T = [...trous].sort((a, d) => a[0] - d[0]);
  let cx = x0;
  for (const t of T) {
    if (t[0] > cx) bx(b, cx, t[0], y0, y1, z0, z1, c, lum);
    if (t[2] > y0) bx(b, t[0], t[1], y0, t[2], z0, z1, c, lum);
    if (t[3] < y1) bx(b, t[0], t[1], t[3], y1, z0, z1, c, lum);
    cx = t[1];
  }
  if (cx < x1) bx(b, cx, x1, y0, y1, z0, z1, c, lum);
}
/** Mur parallèle à z (épaisseur selon x) percé de trous (za, zb, ya, yb). */
function murZ(b: Bs, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, trous: Trou[] = []) {
  const T = [...trous].sort((a, d) => a[0] - d[0]);
  let cz = z0;
  for (const t of T) {
    if (t[0] > cz) bx(b, x0, x1, y0, y1, cz, t[0], c);
    if (t[2] > y0) bx(b, x0, x1, y0, t[2], t[0], t[1], c);
    if (t[3] < y1) bx(b, x0, x1, t[3], y1, t[0], t[1], c);
    cz = t[1];
  }
  if (cz < z1) bx(b, x0, x1, y0, y1, cz, z1, c);
}

export type Zone = {
  sol: THREE.BufferGeometry;
  lum: THREE.BufferGeometry;
  fen: THREE.BufferGeometry;
  /** lampes (centres des néons ou ampoules, monde) pour les flaques de lumière */
  lampes: V3[];
};
function fin(s: Bs, l: Bs, f: Bs, lampes: V3[]): Zone {
  return { sol: s.construire(), lum: l.construire(), fen: f.construire(), lampes };
}

// ------------------------------------------------------------------ Meubles réutilisables
/** Lit d'hôpital (axe long selon z, tête vers -z) : `zt` = bout de la tête, `long` et `large`. Le dessus du matelas est à `hm`. */
export function lit(s: Bs, cx: number, zt: number, long: number, large: number, hm: number, couv: string, avecCouv = true) {
  const x0 = cx - large / 2;
  const x1 = cx + large / 2;
  const z1 = zt + long;
  bx(s, x0, x1, hm - 0.62, hm - 0.38, zt, z1, C.acier); // châssis
  bx(s, x0 + 0.05, x1 - 0.05, hm - 0.38, hm, zt + 0.05, z1 - 0.05, C.drap); // matelas
  bx(s, x0, x1, hm - 1.05, hm + 1.5, zt - 0.14, zt, C.acier); // tête de lit
  bx(s, x0, x1, hm - 0.9, hm + 0.25, z1, z1 + 0.12, C.acier); // pied de lit
  for (const [px, pz] of [[x0 + 0.12, zt + 0.2], [x1 - 0.12, zt + 0.2], [x0 + 0.12, z1 - 0.2], [x1 - 0.12, z1 - 0.2]]) {
    bx(s, px - 0.1, px + 0.1, 0, hm - 0.62, pz - 0.1, pz + 0.1, C.acierF);
    bx(s, px - 0.16, px + 0.16, 0, 0.18, pz - 0.16, pz + 0.16, C.noir);
  }
  bx(s, x0 + 0.2, x1 - 0.2, hm, hm + 0.24, zt + 0.15, zt + large * 0.5, "#FFFFFF"); // oreiller
  if (avecCouv) bx(s, x0 + 0.02, x1 - 0.02, hm, hm + 0.2, zt + long * 0.42, z1 - 0.05, couv);
  // barrières latérales
  for (const px of [x0 - 0.04, x1 + 0.04]) bx(s, px - 0.04, px + 0.04, hm - 0.2, hm + 0.55, zt + 0.6, z1 - 0.8, C.acierF);
}
/** Chaise (face vers -x si `vers` = -1, +x si 1). */
function chaise(s: Bs, cx: number, cz: number, vers: 1 | -1, siege: number, c = C.bois) {
  bx(s, cx - 0.6, cx + 0.6, siege - 0.12, siege, cz - 0.6, cz + 0.6, c);
  bx(s, cx - vers * 0.6 - 0.06, cx - vers * 0.6 + 0.06, siege, siege + 1.5, cz - 0.6, cz + 0.6, c);
  for (const [px, pz] of [[-0.5, -0.5], [0.5, -0.5], [-0.5, 0.5], [0.5, 0.5]]) bx(s, cx + px - 0.06, cx + px + 0.06, 0, siege - 0.12, cz + pz - 0.06, cz + pz + 0.06, C.boisF);
}
/** Plante en pot. */
function plante(s: Bs, x: number, z: number, h = 2.2) {
  bx(s, x - 0.45, x + 0.45, 0, 0.8, z - 0.45, z + 0.45, "#E8DCC4");
  s.boule([x, 0.8 + h * 0.5, z], [0.8, h * 0.5, 0.8], "#4E9A5E", 0);
  s.boule([x + 0.3, 0.8 + h * 0.7, z - 0.2], [0.5, h * 0.35, 0.5], "#6AB070", 0);
}

// ------------------------------------------------------------------ COULOIR
export const CO = { X0: -40, X1: 40, Z0: -5.5, Z1: 5.5, H: 7.6 };
/** Portes de chambres (nord) : abscisses. */
export const PORTES_CO = [-30, -20, -10, 0, 10, 20, 30];
export const BANCS_CO = [-25, -15, -5, 5, 15, 25];
export const POSTE = { x0: 14, x1: 26, zc: 2.7 };
export const BANC_H = 0.52; // dessus du siège des bancs (enfants)
export function construireCouloir(): Zone {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H } = CO;
  dans([s, l, f], O.couloir, () => {
    bx(s, X0 - 1, X1 + 1, -0.6, 0, Z0 - 1, Z1 + 1, C.sol1);
    for (let i = 0; i < 40; i++) for (let j = 0; j < 5; j++) if ((i + j) % 2) bx(s, X0 + 2 * i, X0 + 2 * i + 2, 0, 0.03, Z0 + j * 2.2, Z0 + (j + 1) * 2.2, C.sol2);
    bx(s, X0, X1, 0.03, 0.06, -3.0, -2.5, C.ligneV);
    bx(s, X0, X1, 0.03, 0.06, 2.5, 3.0, C.ligneB);
    // murs
    bx(s, X0 - 1.5, X1 + 1.5, 0, H, Z0 - 1.5, Z0, C.mur);
    bx(s, X0, X1, 0, 3.0, Z0, Z0 + 0.2, C.dado);
    bx(s, X0, X1, 3.0, 3.25, Z0, Z0 + 0.3, C.rail);
    bx(s, X0, X1, 0, 0.4, Z0, Z0 + 0.28, C.plinthe);
    const fen: Trou[] = [-34, -24, -14, -4, 6, 34].map((c) => [c - 3.5, c + 3.5, 3.5, 6.9] as Trou);
    murX(s, X0 - 1.5, X1 + 1.5, 0, H, Z1, Z1 + 1.5, C.mur, fen);
    bx(s, X0, X1, 0, 3.0, Z1 - 0.2, Z1, C.dado);
    bx(s, X0, X1, 3.0, 3.25, Z1 - 0.3, Z1, C.rail);
    bx(s, X0, X1, 0, 0.4, Z1 - 0.28, Z1, C.plinthe);
    for (const c of [-34, -24, -14, -4, 6, 34]) {
      bx(f, c - 3.5, c + 3.5, 3.5, 6.9, Z1 + 0.6, Z1 + 0.7, C.ciel);
      bx(s, c - 3.6, c + 3.6, 3.4, 3.55, Z1 - 0.5, Z1 + 0.2, C.cadre);
      for (const dx of [-3.5, 0, 3.5]) bx(s, c + dx - 0.09, c + dx + 0.09, 3.5, 6.9, Z1 - 0.05, Z1 + 0.35, C.cadre);
      bx(s, c - 3.5, c + 3.5, 5.1, 5.28, Z1 - 0.05, Z1 + 0.35, C.cadre);
      bx(s, c - 3.5, c + 3.5, 6.82, 6.92, Z1 - 0.05, Z1 + 0.35, C.cadre);
      // rideaux pastel
      bx(s, c - 3.7, c - 2.7, 3.7, 7.0, Z1 - 0.5, Z1 - 0.2, "#BDE4D3");
      bx(s, c + 2.7, c + 3.7, 3.7, 7.0, Z1 - 0.5, Z1 - 0.2, "#BDE4D3");
    }
    // plafond, poutres, néons
    bx(s, X0 - 1, X1 + 1, H, H + 0.6, Z0 - 1, Z1 + 1, C.plafond);
    for (let x = X0 + 8; x < X1; x += 16) bx(s, x - 0.35, x + 0.35, H - 0.5, H, Z0, Z1, C.cadre);
    for (let x = X0 + 4; x < X1; x += 8) {
      for (const z of [-2.6, 2.6]) {
        bx(s, x - 2.6, x + 2.6, H - 0.18, H, z - 0.5, z + 0.5, C.cadre);
        bx(l, x - 2.4, x + 2.4, H - 0.26, H - 0.18, z - 0.36, z + 0.36, C.neon);
        lampes.push([O.couloir[0] + x, H - 0.3, O.couloir[2] + z]);
      }
    }
    // extrémité est : fresque (ciel, nuages, soleil, collines, girafe)
    bx(s, X1, X1 + 1.5, 0, H, Z0 - 1.5, Z1 + 1.5, C.mur);
    bx(s, X1 - 0.2, X1, 0.4, 6.8, -5.2, 5.2, "#BFE6F6");
    bx(s, X1 - 0.3, X1 - 0.2, 0.4, 1.9, -5.2, 5.2, "#7FC9A0");
    bx(s, X1 - 0.3, X1 - 0.2, 1.4, 2.7, -5.2, -1.2, "#6DB98C");
    bx(s, X1 - 0.3, X1 - 0.2, 4.7, 6.1, 2.6, 4.2, "#FFD65A");
    for (const [cz, cy, cw] of [[-3.4, 5.6, 2.4], [0.6, 4.8, 1.8]]) bx(s, X1 - 0.3, X1 - 0.2, cy - 0.5, cy + 0.5, cz - cw / 2, cz + cw / 2, "#FFFFFF");
    bx(s, X1 - 0.35, X1 - 0.25, 1.9, 3.9, 0.2, 0.8, "#F2B642"); // girafe : cou
    bx(s, X1 - 0.35, X1 - 0.25, 0.4, 2.2, 0.1, 0.9, "#F2B642");
    bx(s, X1 - 0.35, X1 - 0.25, 3.6, 4.2, 0.2, 1.5, "#F2B642");
    bx(s, X1 - 0.4, X1 - 0.3, 3.8, 3.95, 0.7, 0.9, "#6B3A10");
    // panneau « AILE B → » à l'est : fixé dans Decor (texture)
    // extrémité ouest : double porte battante (trou z -4..4, y 0..6.2) et hall lumineux
    murZ(s, X0 - 1.5, X0, 0, H, Z0 - 1.5, Z1 + 1.5, C.mur, [[-4, 4, 0, 6.2]]);
    bx(s, X0 - 0.4, X0 + 0.05, 6.2, 6.5, -4.3, 4.3, C.cadre);
    bx(s, X0 - 0.4, X0 + 0.05, 0, 6.2, -4.3, -4, C.cadre);
    bx(s, X0 - 0.4, X0 + 0.05, 0, 6.2, 4, 4.3, C.cadre);
    bx(s, X0 - 14, X0, -0.6, 0, -7, 7, C.sol1);
    bx(s, X0 - 14, X0 - 1.5, 0, H, 7, 8, C.mur);
    bx(s, X0 - 14, X0 - 1.5, 0, H, -8, -7, C.mur);
    bx(s, X0 - 14, X0 - 1.5, H, H + 0.6, -8, 8, C.plafond);
    bx(l, X0 - 15, X0 - 14, 0, H, -8, 8, "#F4FBFF");
    // portes de chambres (nord) : cadre, vantail bleu, hublot lumineux, pastille de couleur
    const pastel = ["#F7C873", "#F29CB0", "#8FD0E8", "#B7E08C", "#C9B3F0", "#F7C873", "#F29CB0"];
    PORTES_CO.forEach((x, i) => {
      bx(s, x - 1.75, x + 1.75, 0, 5.7, Z0 + 0.28, Z0 + 0.5, C.cadre);
      bx(s, x - 1.5, x + 1.5, 0, 5.45, Z0 + 0.4, Z0 + 0.58, C.porte);
      bx(l, x - 0.55, x + 0.55, 3.2, 4.8, Z0 + 0.56, Z0 + 0.62, "#DDF0F7");
      bx(s, x + 1.0, x + 1.28, 2.4, 2.56, Z0 + 0.58, Z0 + 0.85, C.acier);
      bx(s, x - 1.1, x + 1.1, 6.0, 6.9, Z0 + 0.28, Z0 + 0.46, pastel[i]);
      bx(s, x - 0.55, x + 0.55, 6.2, 6.7, Z0 + 0.46, Z0 + 0.52, C.cadre);
    });
    // bancs entre les portes
    for (const x of BANCS_CO) {
      bx(s, x - 2.6, x + 2.6, BANC_H - 0.12, BANC_H, Z0 + 0.5, Z0 + 1.9, C.banc);
      bx(s, x - 2.6, x + 2.6, BANC_H, 2.1, Z0 + 0.3, Z0 + 0.5, C.banc);
      for (const dx of [-2.4, 2.4]) bx(s, x + dx - 0.12, x + dx + 0.12, 0, BANC_H - 0.12, Z0 + 0.6, Z0 + 1.8, C.acierF);
    }
    // poste des infirmières (sud-est) : comptoir, bureau, étagère à clés
    const { x0, x1, zc } = POSTE;
    bx(s, x0, x1, 0, 2.4, zc - 0.35, zc + 0.35, "#F4F6F2");
    bx(s, x0 - 0.1, x1 + 0.1, 2.4, 2.55, zc - 0.55, zc + 0.55, C.ligneV);
    bx(s, x0, x1, 0, 0.2, zc - 0.4, zc + 0.4, C.plinthe);
    bx(s, x0 + 0.4, x0 + 5.4, 1.35, 1.5, 4.1, 5.3, C.bois); // bureau (derrière le comptoir, côté ouest)
    for (const [px, pz] of [[x0 + 0.5, 4.2], [x0 + 5.3, 4.2], [x0 + 0.5, 5.2], [x0 + 5.3, 5.2]]) bx(s, px - 0.08, px + 0.08, 0, 1.35, pz - 0.08, pz + 0.08, C.acierF);
    bx(s, 18.0, 19.2, 1.5, 1.62, 4.3, 5.1, "#E8E2CC"); // dossiers sur le bureau
    bx(s, 15.0, 15.3, 1.5, 2.3, 4.5, 4.7, C.noir); // lampe de bureau
    bx(s, 15.0, 15.9, 2.2, 2.3, 4.4, 4.8, C.noir);
    bx(s, 16.6, 17.5, 1.5, 2.3, 4.7, 5.2, "#EDEFEA"); // écran
    bx(l, 16.65, 17.45, 1.6, 2.2, 4.66, 4.7, "#9FD6EE");
    chaise(s, 17.4, 3.7, -1, 0.95); // fauteuil de l'infirmière de nuit
    // étagère des clés (mur sud, hauteur 4,6) : fond de bois et crochets
    bx(s, 21.4, 24.6, 1.5, 3.0, Z1 - 0.5, Z1 - 0.2, C.boisF);
    for (let i = 0; i < 6; i++) bx(s, 21.7 + i * 0.52, 21.8 + i * 0.52, 2.0, 2.15, Z1 - 0.7, Z1 - 0.5, C.acier);
    bx(s, 21.4, 24.6, 3.0, 3.12, Z1 - 0.6, Z1 - 0.15, C.cadre);
    // plantes, extincteur, distributeur, aquarium, panneaux muraux
    plante(s, 36.5, -3.8);
    plante(s, -36.5, 3.9);
    bx(s, 31, 31.6, 0.3, 2.4, Z0 + 0.3, Z0 + 0.8, C.rouge); // extincteur
    bx(s, -8.8, -7.8, 2.9, 3.9, Z0 + 0.3, Z0 + 0.7, "#EAF4F8"); // distributeur de gel
    bx(s, 32, 38, 1.2, 3.1, Z1 - 0.6, Z1 - 0.1, "#2B3A44"); // aquarium (cadre)
    bx(f, 32.2, 37.8, 1.4, 2.9, Z1 - 0.12, Z1 - 0.08, "#7FD0E8");
    bx(s, 32, 38, 0.0, 1.2, Z1 - 0.7, Z1 - 0.1, C.bois);
    // barre d'appui sud
    bx(s, X0 + 1, X1 - 1, 2.55, 2.7, Z1 - 0.55, Z1 - 0.3, C.bois);
    // pastilles de couleur (fleurs, soleils) sur le mur nord : décor
    for (let i = 0; i < 12; i++) bx(s, -37 + i * 6.2, -36.2 + i * 6.2, 3.4, 4.2, Z0 + 0.3, Z0 + 0.34, ["#F7C873", "#F29CB0", "#8FD0E8", "#B7E08C"][i % 4]);
  });
  return fin(s, l, f, lampes);
}

// ------------------------------------------------------------------ CANTINE
export const CA = { X0: -24, X1: 24, Z0: -13, Z1: 13, H: 8, TABLE: 1.1, SIEGE: 0.48 };
export function construireCantine(): Zone {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H, TABLE, SIEGE } = CA;
  dans([s, l, f], O.cantine, () => {
    bx(s, X0 - 1, X1 + 1, -0.6, 0, Z0 - 1, Z1 + 1, "#D6E7EC");
    for (let i = 0; i < 16; i++) for (let j = 0; j < 9; j++) if ((i + j) % 2) bx(s, X0 + 3 * i, X0 + 3 * i + 3, 0, 0.03, Z0 + j * (26 / 9), Z0 + (j + 1) * (26 / 9), "#C3DCE6");
    // murs
    bx(s, X0 - 1.5, X1 + 1.5, 0, H, Z0 - 1.5, Z0, C.mur);
    const fen: Trou[] = [-18, -9, 0, 9, 18].map((c) => [c - 3.5, c + 3.5, 3.6, 7.0] as Trou);
    murX(s, X0 - 1.5, X1 + 1.5, 0, H, Z1, Z1 + 1.5, C.mur, fen);
    bx(s, X0 - 1.5, X0, 0, H, Z0, Z1, C.mur);
    bx(s, X1, X1 + 1.5, 0, H, Z0, Z1, C.mur);
    bx(s, X0, X1, 0, 3.4, Z1 - 0.2, Z1, C.dadoB);
    bx(s, X0, X1, 0, 3.4, Z0, Z0 + 0.2, C.dadoB);
    bx(s, X0, X0 + 0.2, 0, 3.4, Z0, Z1, C.dadoB);
    bx(s, X1 - 0.2, X1, 0, 3.4, Z0, Z1, C.dadoB);
    bx(s, X0, X1, 3.4, 3.62, Z0, Z0 + 0.3, C.rail);
    bx(s, X0, X1, 3.4, 3.62, Z1 - 0.3, Z1, C.rail);
    for (const c of [-18, -9, 0, 9, 18]) {
      bx(f, c - 3.5, c + 3.5, 3.6, 7.0, Z1 + 0.6, Z1 + 0.7, C.ciel);
      bx(s, c - 3.6, c + 3.6, 3.5, 3.65, Z1 - 0.5, Z1 + 0.2, C.cadre);
      bx(s, c - 0.09, c + 0.09, 3.6, 7.0, Z1 - 0.05, Z1 + 0.35, C.cadre);
      bx(s, c - 3.5, c + 3.5, 5.2, 5.38, Z1 - 0.05, Z1 + 0.35, C.cadre);
    }
    bx(s, X0 - 1, X1 + 1, H, H + 0.6, Z0 - 1, Z1 + 1, C.plafond);
    for (let x = -18; x <= 18; x += 9) {
      for (const z of [-8, 0, 8]) {
        bx(s, x - 2.6, x + 2.6, H - 0.18, H, z - 0.7, z + 0.7, C.cadre);
        bx(l, x - 2.4, x + 2.4, H - 0.26, H - 0.18, z - 0.56, z + 0.56, C.neon);
        lampes.push([O.cantine[0] + x, H - 0.3, O.cantine[2] + z]);
      }
    }
    // comptoir de service (nord)
    bx(s, -14, 14, 0, 2.6, Z0 + 0.8, Z0 + 2.6, C.acier);
    bx(s, -14, 14, 2.6, 2.75, Z0 + 0.7, Z0 + 2.8, "#F4F6F2");
    bx(f, -14, 14, 3.6, 5.2, Z0 + 2.7, Z0 + 2.74, "#CFEAF4"); // vitre pare-haleine
    bx(s, -14, 14, 5.2, 5.35, Z0 + 2.65, Z0 + 2.85, C.acierF);
    ["#E8453A", "#F4D22A", "#6AB070", "#F5A31E", "#E8453A", "#6AB070", "#F4D22A", "#F5A31E", "#E8453A", "#6AB070"].forEach((c, i) => {
      bx(s, -12.5 + i * 2.7, -11 + i * 2.7, 2.75, 3.2, Z0 + 1.2, Z0 + 2.2, "#F4F6F2");
      bx(s, -12.4 + i * 2.7, -11.1 + i * 2.7, 3.2, 3.35, Z0 + 1.3, Z0 + 2.1, c);
    });
    // long table du réfectoire, bancs, pieds
    bx(s, -17, 17, TABLE - 0.14, TABLE, -2, 2, "#F6F4EC");
    bx(s, -17, 17, TABLE - 0.14, TABLE - 0.02, -2.08, -2, C.ligneV);
    bx(s, -17, 17, TABLE - 0.14, TABLE - 0.02, 2, 2.08, C.ligneV);
    for (let x = -16; x <= 16; x += 6.4) for (const z of [-1.6, 1.6]) bx(s, x - 0.15, x + 0.15, 0, TABLE - 0.14, z - 0.15, z + 0.15, C.acierF);
    for (const z0 of [-3.7, 2.3]) {
      bx(s, -17, 17, SIEGE - 0.1, SIEGE, z0, z0 + 1.4, C.banc);
      for (let x = -16; x <= 16; x += 6.4) bx(s, x - 0.12, x + 0.12, 0, SIEGE - 0.1, z0 + 0.3, z0 + 1.1, C.acierF);
    }
    // plateaux : bout est serré, un seul plateau au bout ouest
    const plateau = (x: number, z: number) => {
      bx(s, x - 0.75, x + 0.75, TABLE, TABLE + 0.07, z - 0.5, z + 0.5, "#4FB5A3");
      bx(s, x - 0.35, x + 0.05, TABLE + 0.07, TABLE + 0.2, z - 0.2, z + 0.2, "#FFFFFF");
      bx(s, x + 0.3, x + 0.55, TABLE + 0.07, TABLE + 0.26, z - 0.3, z - 0.05, "#E8453A");
      bx(s, x + 0.25, x + 0.5, TABLE + 0.07, TABLE + 0.4, z + 0.1, z + 0.35, "#8FC8F0");
    };
    for (const x of [7.5, 10, 12.5, 15]) for (const z of [-1.0, 1.0]) plateau(x, z);
    // deux autres tables, vides, au fond
    for (const [cx, cz] of [[-8, 8], [8, -8]]) {
      bx(s, cx - 5, cx + 5, TABLE - 0.14, TABLE, cz - 1.5, cz + 1.5, "#F6F4EC");
      for (const dx of [-4, 4]) bx(s, cx + dx - 0.15, cx + dx + 0.15, 0, TABLE - 0.14, cz - 0.15, cz + 0.15, C.acierF);
      for (const dz of [-2.7, 1.7]) bx(s, cx - 5, cx + 5, SIEGE - 0.1, SIEGE, cz + dz, cz + dz + 1.0, C.banc);
    }
    // horloge, tableau du menu, fresque (est)
    bx(s, X1 - 0.5, X1 - 0.2, 5.0, 7.2, -1.1, 1.1, C.cadre);
    bx(l, X1 - 0.52, X1 - 0.5, 5.2, 7.0, -0.9, 0.9, "#FFFFFF");
    bx(s, X1 - 0.55, X1 - 0.5, 6.0, 6.8, -0.05, 0.05, C.noir);
    bx(s, X1 - 0.55, X1 - 0.5, 6.0, 6.1, -0.05, 0.5, C.noir);
    bx(s, X1 - 0.3, X1 - 0.2, 0.4, 3.2, -10, -4, "#7FC9A0");
    bx(s, X1 - 0.35, X1 - 0.3, 2.0, 3.0, -9, -7, "#F2B642");
    bx(s, X1 - 0.35, X1 - 0.3, 1.0, 2.0, -7, -5, "#F29CB0");
    plante(s, 21.5, 10.5);
    plante(s, -21.5, -10.5);
  });
  return fin(s, l, f, lampes);
}

// ------------------------------------------------------------------ CHAMBRE du narrateur
export const CB = { X0: -9, X1: 9, Z0: -8, Z1: 8, H: 7.5 };
export const PORTE_CB = { hw: 1.8, h: 5.7, dessous: 0.38 };
export function construireChambre(): Zone {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H } = CB;
  dans([s, l, f], O.chambre, () => {
    bx(s, X0 - 1, X1 + 1, -0.6, 0, Z0 - 1, Z1 + 3, "#CFE3E9");
    bx(s, -3.2, 3.2, 0, 0.04, -3.4, 2.2, "#F4D27A");
    bx(s, -2.6, 2.6, 0.04, 0.07, -2.8, 1.6, "#FFE9A8");
    // murs
    bx(s, X0 - 1.5, X0, 0, H, Z0 - 1.5, Z1 + 1.5, C.mur);
    bx(s, X1, X1 + 1.5, 0, H, Z0 - 1.5, Z1 + 1.5, C.mur);
    murX(s, X0 - 1.5, X1 + 1.5, 0, H, Z0 - 1.5, Z0, C.mur, [[-4.2, 5, 2.7, 6.5]]);
    murX(s, X0 - 1.5, X1 + 1.5, 0, H, Z1, Z1 + 1.5, C.mur, [[-PORTE_CB.hw - 0.1, PORTE_CB.hw + 0.1, 0, PORTE_CB.h + 0.1]]);
    for (const [a, b2, za, zb] of [[X0, X1, Z0, Z0 + 0.2], [X0, X1, Z1 - 0.2, Z1], [X0, X0 + 0.2, Z0, Z1], [X1 - 0.2, X1, Z0, Z1]]) bx(s, a, b2, 0, 2.6, za, zb, "#BFE3D6");
    bx(s, X0, X1, 2.6, 2.8, Z0, Z0 + 0.3, C.rail);
    bx(s, X0, X1, 0, 0.36, Z0, Z0 + 0.28, C.plinthe);
    // fenêtre (nord) : vitrage lumineux de jour, croisillons, rideaux
    bx(f, -4.2, 5, 2.7, 6.5, Z0 - 0.5, Z0 - 0.4, "#D8EEF9");
    bx(s, -4.3, 5.1, 2.6, 2.75, Z0 - 0.5, Z0 + 0.2, C.cadre);
    bx(s, 0.3, 0.5, 2.7, 6.5, Z0 - 0.5, Z0 + 0.1, C.cadre);
    bx(s, -4.2, 5, 4.5, 4.64, Z0 - 0.5, Z0 + 0.1, C.cadre);
    bx(s, -5.4, -4.3, 2.8, 6.9, Z0 + 0.1, Z0 + 0.5, "#F5C6D0");
    bx(s, 5.1, 6.2, 2.8, 6.9, Z0 + 0.1, Z0 + 0.5, "#F5C6D0");
    // porte (sud) : vantail, cadre, couloir éclairé derrière (la lumière passe sous la porte)
    const { hw, h, dessous } = PORTE_CB;
    bx(s, -hw - 0.3, -hw - 0.05, 0, h + 0.3, Z1 - 0.3, Z1, C.cadre);
    bx(s, hw + 0.05, hw + 0.3, 0, h + 0.3, Z1 - 0.3, Z1, C.cadre);
    bx(s, -hw - 0.3, hw + 0.3, h + 0.1, h + 0.35, Z1 - 0.3, Z1, C.cadre);
    bx(s, -hw, hw, dessous, h, Z1 - 0.2, Z1 - 0.02, C.porte);
    bx(s, hw - 0.55, hw - 0.28, 2.5, 2.66, Z1 - 0.6, Z1 - 0.2, C.acier);
    bx(s, -hw - 0.3, hw + 0.3, 0, 0.12, Z1 - 0.3, Z1 + 0.05, "#BFD0D4");
    bx(l, -hw - 0.1, hw + 0.1, 0, 0.04, Z1 + 0.05, Z1 + 4.5, "#FFFFFF");
    bx(l, -hw - 0.1, hw + 0.1, 0, 0.04, Z1 - 0.02, Z1 + 0.05, "#FFFFFF");
    bx(s, -6, 6, 0, 8, Z1 + 4.5, Z1 + 5, "#9DB8B4");
    // lit contre l'ouest, table de chevet, chaise de visite (vide), bureau
    lit(s, -7.7, -7.9, 3.6, 2.4, 1.3, "#BFE3D6");
    bx(s, -8.9, -7.6, 0, 1.5, -3.6, -2.4, C.bois);
    bx(s, -8.5, -8.0, 1.5, 1.9, -3.2, -2.8, "#FFFFFF");
    chaise(s, -4.6, -5.6, -1, 0.62);
    bx(s, 4.2, 8.6, 1.9, 2.05, -7.4, -5.6, C.bois);
    for (const [px, pz] of [[4.4, -7.2], [8.4, -7.2], [4.4, -5.8], [8.4, -5.8]]) bx(s, px - 0.1, px + 0.1, 0, 1.9, pz - 0.1, pz + 0.1, C.boisF);
    chaise(s, 6.2, -4.2, 1, 0.62);
    // mur de dessins (liège) et zone du calendrier (est)
    bx(s, X1 - 0.3, X1 - 0.18, 1.5, 6.6, -6.7, 3.1, "#C9A173");
    bx(s, X1 - 0.34, X1 - 0.3, 1.4, 6.7, -6.8, 3.2, "#8A5A36");
    bx(s, X1 - 0.34, X1 - 0.3, 1.4, 1.5, -6.8, 3.2, "#8A5A36");
    bx(s, X1 - 0.3, X1 - 0.18, 2.2, 5.8, 3.9, 6.9, "#FFFFFF");
    // plafonnier et lumières
    bx(s, X0, X1, H, H + 0.6, Z0 - 1, Z1 + 1, C.plafond);
    bx(s, -1.3, 1.3, H - 0.2, H, -1.3, 1.3, C.cadre);
    bx(l, -1.1, 1.1, H - 0.27, H - 0.2, -1.1, 1.1, C.neon);
    lampes.push(cb(0, H - 0.3, 0));
  });
  return fin(s, l, f, lampes);
}

// ------------------------------------------------------------------ ARCHIVES (+ rampe de service)
export const AR = { X0: -12, X1: 28, Z0: -14, Z1: 14, H: 14, COLS: 7, X_ARM: 2, LARG: 3.2 };
/** Le tiroir du bas (rangée 0) de la colonne 3, face -z du bloc sud (le dossier du narrateur). */
export const TIROIR = { col: 3, x: AR.X_ARM + 3.5 * AR.LARG, zFace: -0.5, y: 0.5 };
export const RAMPE = { L: 38, pente: 0.25, larg: 7, h: 6.5 };
export const RAMPE_ANGLE = Math.atan(RAMPE.pente);
/** Point du sol de la rampe : x (monde local) → hauteur. Le bas de la rampe est en x = AR.X0. */
export const hRampe = (x: number) => Math.max(0, (AR.X0 - x) * RAMPE.pente);
function armoires(s: Bs, x0: number, zf: number, dir: 1 | -1, trou?: { col: number }) {
  const { COLS, LARG } = AR;
  const L = COLS * LARG;
  // corps (profondeur 2) derrière la façade
  bx(s, x0, x0 + L, 0, 12, dir > 0 ? zf - 2 : zf, dir > 0 ? zf : zf + 2, "#8FA2AC");
  bx(s, x0, x0 + L, 12, 12.4, dir > 0 ? zf - 2.1 : zf - 0.1, dir > 0 ? zf + 0.1 : zf + 2.1, "#6F828C");
  for (let c = 0; c < COLS; c++) {
    const cx = x0 + c * LARG;
    bx(s, cx - 0.04, cx + 0.04, 0, 12, dir > 0 ? zf : zf - 0.14, dir > 0 ? zf + 0.14 : zf, "#5E707A");
    for (let r = 0; r < 12; r++) {
      if (trou && trou.col === c && r === 0) continue;
      const z0 = dir > 0 ? zf : zf - 0.1;
      const z1 = dir > 0 ? zf + 0.1 : zf;
      bx(s, cx + 0.1, cx + LARG - 0.1, r + 0.06, r + 0.94, z0, z1, (c + r) % 3 ? "#B2C2CB" : "#A5B7C1");
      const ez = dir > 0 ? zf + 0.1 : zf - 0.1;
      bx(s, cx + LARG / 2 - 0.5, cx + LARG / 2 + 0.5, r + 0.6, r + 0.74, Math.min(ez, ez + dir * 0.12), Math.max(ez, ez + dir * 0.12), "#3E4A52");
      bx(s, cx + LARG / 2 - 0.42, cx + LARG / 2 + 0.42, r + 0.25, r + 0.45, Math.min(ez, ez + dir * 0.04), Math.max(ez, ez + dir * 0.04), "#F4F1E0");
    }
  }
}
export function construireArchives(): { zone: Zone; rampeSol: THREE.BufferGeometry; rampeLum: THREE.BufferGeometry } {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H } = AR;
  dans([s, l, f], O.archives, () => {
    bx(s, X0 - 1, X1 + 1, -0.6, 0, Z0 - 1, Z1 + 1, "#8C9AA4");
    for (let i = 0; i < 10; i++) bx(s, X0 + i * 4, X0 + i * 4 + 0.15, 0, 0.03, Z0, Z1, "#6F7D87");
    bx(s, X0, X1, 0.03, 0.06, -3.2, -2.8, "#E8C23A");
    // murs (l'ouest a une ouverture vers la rampe)
    murZ(s, X0 - 1.5, X0, 0, H, Z0 - 1.5, Z1 + 1.5, "#B7C4C2", [[-RAMPE.larg / 2, RAMPE.larg / 2, 0, RAMPE.h]]);
    bx(s, X1, X1 + 1.5, 0, H, Z0 - 1.5, Z1 + 1.5, "#B7C4C2");
    bx(s, X0 - 1.5, X1 + 1.5, 0, H, Z0 - 1.5, Z0, "#B7C4C2");
    bx(s, X0 - 1.5, X1 + 1.5, 0, H, Z1, Z1 + 1.5, "#B7C4C2");
    bx(s, X0 - 1, X1 + 1, H, H + 0.6, Z0 - 1, Z1 + 1, "#8E9A9B");
    // encadrement de la porte de la rampe
    bx(s, X0 - 0.3, X0 + 0.2, 0, RAMPE.h + 0.5, -RAMPE.larg / 2 - 0.5, -RAMPE.larg / 2, "#E8C23A");
    bx(s, X0 - 0.3, X0 + 0.2, 0, RAMPE.h + 0.5, RAMPE.larg / 2, RAMPE.larg / 2 + 0.5, "#E8C23A");
    bx(s, X0 - 0.3, X0 + 0.2, RAMPE.h, RAMPE.h + 0.5, -RAMPE.larg / 2, RAMPE.larg / 2, "#E8C23A");
    // classeurs géants : deux blocs dos à dos
    armoires(s, AR.X_ARM, -5.5, 1);
    armoires(s, AR.X_ARM, -9.5, -1);
    armoires(s, AR.X_ARM, 3.5, 1);
    armoires(s, AR.X_ARM, -0.5, -1, { col: TIROIR.col });
    bx(s, AR.X_ARM, AR.X_ARM + AR.COLS * AR.LARG, 12.4, 14, -9.6, -5.4, "#8E9A9B"); // gaine au-dessus
    // l'emplacement vide du tiroir du bas (sombre) : le tiroir est dessiné à part
    const tx = TIROIR.x;
    bx(s, tx - AR.LARG / 2 + 0.1, tx + AR.LARG / 2 - 0.1, 0.06, 0.94, -0.48, -0.1, "#1D252B");
    // tuyaux au plafond et ampoules nues
    for (const z of [-8, 0, 8]) bx(s, X0, X1, H - 1.2, H - 0.8, z - 0.2, z + 0.2, "#7C8A8C");
    for (const [x, z] of [[6, -3], [14, -3], [22, -3], [8, 8], [18, 8], [24, 0]]) {
      bx(s, x - 0.04, x + 0.04, 10.8, H - 0.8, z - 0.04, z + 0.04, C.noir);
      bx(l, x - 0.3, x + 0.3, 10.2, 10.8, z - 0.3, z + 0.3, "#FFE9B0");
      lampes.push(ar(x, 10.4, z));
    }
    // une échelle roulante appuyée contre les classeurs, caisses de dossiers, bureau de consultation
    bx(s, 12, 12.2, 0, 7, 3.8, 4.0, C.bois);
    bx(s, 13.6, 13.8, 0, 7, 3.8, 4.0, C.bois);
    for (let i = 1; i < 7; i++) bx(s, 12, 13.8, i - 0.06, i + 0.06, 3.8, 4.0, C.bois);
    for (const [x, z, h] of [[-8, -10, 1.3], [-6, -10.5, 1.0], [-9, 9, 1.4], [-6.5, 10, 1.1]]) bx(s, x - 0.9, x + 0.9, 0, h, z - 0.7, z + 0.7, "#C9A173");
    bx(s, -8, -2, 1.6, 1.75, 6.5, 9.5, C.bois);
    for (const [px, pz] of [[-7.8, 6.7], [-2.2, 6.7], [-7.8, 9.3], [-2.2, 9.3]]) bx(s, px - 0.1, px + 0.1, 0, 1.6, pz - 0.1, pz + 0.1, C.boisF);
  });
  // rampe de service : tunnel construit à plat (le bas en x = 0), puis incliné
  const mk = (lum: boolean) => {
    const t = new Batisseur(true);
    const { L, larg, h } = RAMPE;
    if (!lum) {
      bx(t, -L, 0.2, -0.5, 0, -larg / 2 - 1, larg / 2 + 1, "#A8B5BC");
      bx(t, -L, 0.2, 0, h, -larg / 2 - 1, -larg / 2, "#B9CCC8");
      bx(t, -L, 0.2, 0, h, larg / 2, larg / 2 + 1, "#B9CCC8");
      bx(t, -L, 0.2, h, h + 0.6, -larg / 2 - 1, larg / 2 + 1, "#9AA9A8");
      bx(t, -L, 0.2, 1.1, 1.4, -larg / 2 + 0.02, -larg / 2 + 0.12, "#E8C23A");
      bx(t, -L, 0.2, 1.1, 1.4, larg / 2 - 0.12, larg / 2 - 0.02, "#E8C23A");
      bx(t, -L, 0.2, 0.03, 0.06, -0.15, 0.15, "#E8C23A");
      // nervures : poutre au plafond + pilastres le long des murs (le passage reste libre : avant, une cloison pleine bouchait la rampe)
      for (let x = -L + 2; x < 0; x += 4) {
        bx(t, x - 0.1, x + 0.1, h - 0.4, h, -larg / 2, larg / 2, "#B2C0BE");
        bx(t, x - 0.1, x + 0.1, 0, h, -larg / 2, -larg / 2 + 0.3, "#B2C0BE");
        bx(t, x - 0.1, x + 0.1, 0, h, larg / 2 - 0.3, larg / 2, "#B2C0BE");
      }
      bx(t, -L - 0.5, -L, 0, h + 0.6, -larg / 2 - 1, larg / 2 + 1, "#B9CCC8");
    } else {
      for (let x = -L + 4; x < 0; x += 8) {
        bx(t, x - 1.2, x + 1.2, h - 0.2, h - 0.05, -0.5, 0.5, "#EAF6FF");
      }
      bx(t, -L - 0.2, -L, 0.5, h - 0.5, -larg / 2 + 1, larg / 2 - 1, "#EAF6FF");
    }
    const g = t.construire();
    g.rotateZ(-RAMPE_ANGLE);
    // le bas de la rampe (x = 0, y = 0) se pose en (X0 - 0.1, 0) du lieu
    g.translate(O.archives[0] + X0 - 0.1, 0, O.archives[2]);
    return g;
  };
  return { zone: fin(s, l, f, lampes), rampeSol: mk(false), rampeLum: mk(true) };
}

// ------------------------------------------------------------------ BLOC OPÉRATOIRE (souvenir)
export const SO = { X0: -14, X1: 14, Z0: -12, Z1: 12, H: 9, HM: 1.9 };
export const LITS_SO = { mere: { x: -3.2, zt: -3.8, long: 3.9, large: 2.5 }, fils: { x: 3.2, zt: -2.7, long: 2.9, large: 1.9, hm: 1.55 } };
export function construireSouvenir(): Zone {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H, HM } = SO;
  dans([s, l, f], O.souvenir, () => {
    bx(s, X0 - 1, X1 + 1, -0.6, 0, Z0 - 1, Z1 + 1, "#A8D8C4");
    for (let i = 0; i < 14; i++) bx(s, X0 + i * 2, X0 + i * 2 + 0.08, 0, 0.03, Z0, Z1, "#E4F4EC");
    for (let j = 0; j < 12; j++) bx(s, X0, X1, 0, 0.03, Z0 + j * 2, Z0 + j * 2 + 0.08, "#E4F4EC");
    for (const [a, b2, za, zb] of [[X0 - 1.5, X0, Z0 - 1.5, Z1 + 1.5], [X1, X1 + 1.5, Z0 - 1.5, Z1 + 1.5], [X0 - 1.5, X1 + 1.5, Z0 - 1.5, Z0], [X0 - 1.5, X1 + 1.5, Z1, Z1 + 1.5]]) bx(s, a, b2, 0, H, za, zb, "#CFEBDD");
    for (const [a, b2, za, zb] of [[X0, X1, Z0, Z0 + 0.15], [X0, X1, Z1 - 0.15, Z1], [X0, X0 + 0.15, Z0, Z1], [X1 - 0.15, X1, Z0, Z1]]) bx(s, a, b2, 2.8, 3.0, za, zb, "#7FC3A8");
    bx(s, X0, X1, H, H + 0.6, Z0 - 1, Z1 + 1, "#E4F0EC");
    // grande vitre d'observation au nord (fenêtre lumineuse)
    bx(f, -8, 8, 3.4, 6.8, Z0 + 0.2, Z0 + 0.28, "#EAF8FF");
    bx(s, -8.2, 8.2, 3.2, 3.4, Z0, Z0 + 0.4, C.cadre);
    bx(s, -8.2, 8.2, 6.8, 7.0, Z0, Z0 + 0.4, C.cadre);
    // lits côte à côte (la mère à gauche, l'enfant à droite) et tabliers verts
    const m = LITS_SO.mere;
    const e = LITS_SO.fils;
    lit(s, m.x, m.zt, m.long, m.large, HM, "#8CCFB6");
    lit(s, e.x, e.zt, e.long, e.large, e.hm, "#8CCFB6");
    // pompe entre les lits (pied à roulettes, écran)
    bx(s, -0.55, 0.55, 0, 2.6, -0.8, 0.5, "#DDE6EA");
    bx(s, -0.4, 0.4, 1.5, 2.3, 0.5, 0.58, C.noir);
    bx(l, -0.36, 0.36, 1.55, 2.25, 0.58, 0.6, "#8FF0C8");
    bx(s, -0.7, 0.7, 0, 0.2, -1, 0.7, C.noir);
    // scialytiques (deux disques, bras articulés)
    for (const x of [m.x, e.x]) {
      bx(s, x - 0.12, x + 0.12, 6.0, H, -0.12 + m.zt + 1.6, 0.12 + m.zt + 1.6, C.acier);
      s.cylindre([O.souvenir[0] + x, 0, O.souvenir[2] + m.zt + 1.6], 0.001, 0.001, C.acier, 4); // (ancre)
      bx(s, x - 1.7, x + 1.7, 5.7, 6.0, m.zt + 0.1, m.zt + 3.3, "#F4F7F5");
      bx(l, x - 1.5, x + 1.5, 5.62, 5.7, m.zt + 0.3, m.zt + 3.1, "#FFF4DC");
      lampes.push(so(x, 5.6, m.zt + 1.7));
    }
    // plateaux d'instruments, armoire, moniteurs
    bx(s, -11, -9, 0, 2.6, 2, 5, C.acier);
    bx(s, -11.2, -8.8, 2.6, 2.75, 1.8, 5.2, "#F4F6F2");
    for (let i = 0; i < 6; i++) bx(s, -10.8 + (i % 3) * 0.6, -10.5 + (i % 3) * 0.6, 2.75, 2.85, 2.4 + (i > 2 ? 1.2 : 0), 3.2 + (i > 2 ? 1.2 : 0), "#B8C6CE");
    bx(s, 9, 12, 0, 5.6, -10, -8, "#DCE6EA");
    bx(s, 9.3, 11.7, 2.4, 5.0, -8, -7.94, "#28323A");
    bx(l, 9.4, 11.6, 2.5, 4.9, -7.94, -7.9, "#3DFF8A");
    bx(s, -13, -11, 0, 5.4, -10, -8, "#DCE6EA");
    // portes battantes de la salle (ouest) et rideaux verts
    bx(s, X0, X0 + 0.3, 0, 6.2, -2.6, 2.6, "#E8F2F0");
    bx(s, X0 + 0.28, X0 + 0.34, 3.2, 5.0, -1.9, 1.9, "#DDF0F7");
    bx(s, 11.8, 12.4, 0, 6.4, 0, 6, "#8CCFB6");
    bx(s, -13.4, -12.8, 0, 6.4, 6, 11, "#8CCFB6");
    bx(s, -13.4, -12.8, 0, 6.4, -11, -6, "#8CCFB6");
    lampes.push(so(-9, H - 0.3, -6), so(9, H - 0.3, -6), so(-9, H - 0.3, 6), so(9, H - 0.3, 6));
    for (const [x, z] of [[-9, -6], [9, -6], [-9, 6], [9, 6]]) {
      bx(s, x - 2.2, x + 2.2, H - 0.18, H, z - 0.6, z + 0.6, C.cadre);
      bx(l, x - 2.0, x + 2.0, H - 0.26, H - 0.18, z - 0.46, z + 0.46, C.neon);
    }
  });
  return fin(s, l, f, lampes);
}

// ------------------------------------------------------------------ AILE B
export const AI = { X0: 0, X1: 200, Z0: -4, Z1: 4, H: 6.2 };
export function construireAile(): Zone {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H } = AI;
  dans([s, l, f], O.aile, () => {
    bx(s, X0 - 12, X1 + 2, -0.6, 0, Z0 - 1, Z1 + 1, "#7E9AA6");
    for (let x = X0; x < X1; x += 4) bx(s, x, x + 0.1, 0, 0.03, Z0, Z1, "#657D89");
    bx(s, X0, X1, 0.03, 0.07, -0.18, 0.18, "#4FB8A0");
    bx(s, X0 - 12, X1 + 2, 0, H, Z0 - 1.5, Z0, "#C5DAD6");
    bx(s, X0 - 12, X1 + 2, 0, H, Z1, Z1 + 1.5, "#C5DAD6");
    bx(s, X0 - 12, X1, 0, 2.6, Z0, Z0 + 0.2, "#7DB5A3");
    bx(s, X0 - 12, X1, 0, 2.6, Z1 - 0.2, Z1, "#7DB5A3");
    bx(s, X0 - 12, X1, 2.6, 2.8, Z0, Z0 + 0.28, C.rail);
    bx(s, X0 - 12, X1, 2.6, 2.8, Z1 - 0.28, Z1, C.rail);
    bx(s, X0 - 12, X1 + 2, H, H + 0.6, Z0 - 1, Z1 + 1, "#9DB2B0");
    bx(s, X0 - 12, X0, 0, H, Z0, Z1, "#C5DAD6");
    // portes de chaque côté, un néon sur deux
    for (let x = 12; x < X1 - 6; x += 12) {
      for (const [z, sgn] of [[Z0, 1], [Z1, -1]] as Array<[number, number]>) {
        bx(s, x - 1.6, x + 1.6, 0, 5.2, z + sgn * 0.0 - (sgn > 0 ? 0 : 0.5), z + (sgn > 0 ? 0.5 : 0), C.cadre);
        bx(s, x - 1.4, x + 1.4, 0, 5.0, z + (sgn > 0 ? 0.14 : -0.32), z + (sgn > 0 ? 0.32 : -0.14), "#6FA6C4");
        bx(l, x - 0.45, x + 0.45, 2.8, 4.2, z + (sgn > 0 ? 0.3 : -0.36), z + (sgn > 0 ? 0.36 : -0.3), "#7FA9B8");
      }
    }
    for (let x = 10; x < X1 - 4; x += 20) {
      bx(s, x - 2.2, x + 2.2, H - 0.18, H, -0.5, 0.5, C.cadre);
      bx(l, x - 2.0, x + 2.0, H - 0.26, H - 0.18, -0.38, 0.38, (x / 20) % 2 < 1 ? "#CFEFF2" : "#6F8F96");
      lampes.push(ai(x, H - 0.3, 0));
    }
    for (let x = 40; x < X1 - 10; x += 40) {
      // civière le long du mur
      bx(s, x - 2, x + 2, 1.4, 1.6, Z0 + 0.5, Z0 + 1.9, "#DDE8EA");
      bx(s, x - 2, x + 2, 1.6, 1.8, Z0 + 0.5, Z0 + 1.9, "#8CCFB6");
      for (const dx of [-1.8, 1.8]) bx(s, x + dx - 0.1, x + dx + 0.1, 0.2, 1.4, Z0 + 0.6, Z0 + 1.8, C.acierF);
    }
    // mur du fond et dernière porte (x = 200)
    bx(s, X1, X1 + 2, 0, H, Z0 - 1.5, Z1 + 1.5, "#C5DAD6");
    bx(s, X1 - 0.3, X1, 0, 5.6, -2.3, -2.0, C.cadre);
    bx(s, X1 - 0.3, X1, 0, 5.6, 2.0, 2.3, C.cadre);
    bx(s, X1 - 0.3, X1, 5.4, 5.8, -2.3, 2.3, C.cadre);
    bx(s, X1 - 0.3, X1 - 0.12, 0, 5.4, -2.0, 2.0, "#5E93B2");
    bx(l, X1 - 0.14, X1 - 0.1, 0.04, 5.3, 1.7, 1.78, "#8FF0C8"); // la lueur verte des moniteurs par l'entrebâillement
    bx(s, X1 - 0.3, X1 - 0.12, 2.5, 2.66, -1.6, -1.3, C.acier);
    bx(l, X1 - 0.34, X1 - 0.3, 5.9, 6.1, -1, 1, "#FFFFFF");
    // arche d'entrée
    bx(s, X0 - 0.2, X0 + 0.2, 0, H, Z0, Z1, "#C5DAD6");
  });
  return fin(s, l, f, lampes);
}
export const PORTE_FOND = { x: AI.X1, h: 5.4 };

// ------------------------------------------------------------------ CHAMBRE de MAMAN
export const MA = { X0: -10, X1: 10, Z0: -8, Z1: 8, H: 7, HM: 1.5 };
export const LIT_MA = { x: 0, zt: -8, long: 3.6, large: 2.5 };
export const CHAISE_MA = [2.5, 0, -5.2] as V3;
export const CLE = { x: 22.8, y: 2.05, z: 4.78 };
export const MERE_PIEDS = [0, MA.HM + 0.23, -4.9] as V3; // origine de l'avatar allongé (pieds), tête vers -z
export function construireMaman(): Zone {
  const s = new Batisseur(true);
  const l = new Batisseur(true);
  const f = new Batisseur(true);
  const lampes: V3[] = [];
  const { X0, X1, Z0, Z1, H, HM } = MA;
  dans([s, l, f], O.maman, () => {
    bx(s, X0 - 1, X1 + 1, -0.6, 0, Z0 - 1, Z1 + 6, "#7A98A4");
    for (let i = 0; i < 10; i++) bx(s, X0 + i * 2, X0 + i * 2 + 0.1, 0, 0.03, Z0, Z1 + 5, "#6C8995");
    bx(s, X0 - 1.5, X0, 0, H, Z0 - 1.5, Z1 + 6, C.murB);
    murZ(s, X1, X1 + 1.5, 0, H, Z0 - 1.5, Z1 + 1.5, C.murB, [[-3.2, 3.2, 2.4, 6.2]]);
    bx(s, X0 - 1.5, X1 + 1.5, 0, H, Z0 - 1.5, Z0, C.murB);
    murX(s, X0 - 1.5, X1 + 1.5, 0, H, Z1, Z1 + 1.5, C.murB, [[-2.4, 2.4, 0, 5.7]]);
    for (const [a, b2, za, zb] of [[X0, X1, Z0, Z0 + 0.2], [X0, X0 + 0.2, Z0, Z1]]) bx(s, a, b2, 0, 2.6, za, zb, "#8EB5A6");
    bx(s, X1 - 0.2, X1, 0, 2.6, Z0, -3.2, "#8EB5A6");
    bx(s, X1 - 0.2, X1, 0, 2.6, 3.2, Z1, "#8EB5A6");
    bx(s, X0, X1, 2.6, 2.8, Z0, Z0 + 0.3, C.rail);
    bx(s, X0, X1, H, H + 0.6, Z0 - 1, Z1 + 1, "#9DB2B0");
    // fenêtre (est) : vitrage de nuit ; rideaux
    bx(f, X1 + 0.6, X1 + 0.7, 2.4, 6.2, -3.2, 3.2, "#2B4A7A");
    bx(s, X1 - 0.5, X1 + 0.2, 2.3, 2.45, -3.4, 3.4, C.cadre);
    bx(s, X1 - 0.1, X1 + 0.3, 2.4, 6.2, -0.09, 0.09, C.cadre);
    bx(s, X1 - 0.6, X1 - 0.3, 2.5, 6.8, -4.4, -3.2, "#9FC3CE");
    bx(s, X1 - 0.6, X1 - 0.3, 2.5, 6.8, 3.2, 4.4, "#9FC3CE");
    // corridor derrière la porte (sud), vide et sombre
    bx(s, -12, 12, 0, 7, Z1 + 5.5, Z1 + 6, "#8AA6A8");
    bx(s, X0 - 1.5, X1 + 1.5, 0, H, Z1 + 5, Z1 + 5.5, C.murB);
    bx(s, X0 - 1.5, X1 + 1.5, H, H + 0.6, Z1 + 1, Z1 + 6, "#9DB2B0");
    // lit de maman : tête au nord ; chaise de visite à l'est ; potence de perfusion à l'ouest
    lit(s, LIT_MA.x, LIT_MA.zt, LIT_MA.long, LIT_MA.large, HM, "#9ED6BE", false);
    chaise(s, 2.5, -5.2, -1, 0.62);
    bx(s, -2.6, -2.5, 0, 6.0, -6.3, -6.2, C.acier);
    bx(s, -3.2, -1.9, 0, 0.18, -6.9, -5.6, C.noir);
    bx(s, -2.5, -1.6, 5.3, 5.5, -6.45, -6.05, C.acier); // bras de potence
    // moniteurs fixés au mur nord (écran dynamique ajouté dans Decor)
    bx(s, -5.2, -2.4, 3.1, 5.7, Z0 + 0.1, Z0 + 0.7, "#2A323A");
    bx(s, 2.6, 4.3, 3.4, 5.2, Z0 + 0.1, Z0 + 0.6, "#2A323A");
    bx(l, 2.7, 4.2, 3.5, 5.1, Z0 + 0.6, Z0 + 0.64, "#7FDCFF");
    // bandeau de prises, armoire, lavabo
    bx(s, -9.7, -8.2, 0, 3.4, -4.5, -1.5, "#DCE6EA");
    bx(s, -9.6, -9.0, 3.4, 4.6, -4.2, -1.8, C.acier);
    bx(s, 7, 9.6, 0, 3.0, 4.2, 7.6, "#DCE6EA");
    bx(s, 1.3, 3.4, 0, 2.0, 5.0, 5.8, "#EAF0F0"); // chariot
    lampes.push(ma(0, H - 0.3, 0));
  });
  return fin(s, l, f, lampes);
}

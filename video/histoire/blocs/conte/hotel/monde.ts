/**
 * « Chambre 31 » — décors fixes en blocs (ombrage cuit par face), six lieux éloignés de plus de 400 unités (seul celui où se trouve la caméra
 * est dessiné) :
 *   EXT      (0, 0, 0)       façade Art déco de l'hôtel (tours en gradins, éventail doré, marquise bordeaux), avenue de nuit, immeubles voisins
 *   HALL     (600, 0, 0)     hall de nuit : damier de marbre, colonnes vert bouteille, comptoir de la réception, panneau de clés (la clé 31),
 *                            registre, horloge, ascenseur à grille, lustres, escalier et balcon
 *   RESTO    (0, 0, 600)     restaurant : tables nappées, lustres, chaise haute dressée à la table du fond, horloge et calendrier
 *   COULOIR  (-600, 0, 0)    couloir du 3e étage (moquette bordeaux, appliques) qui mène à la porte 31, puis, derrière elle, la CHAMBRE 31
 *                            (lit, berceau, banc et tablier, fenêtre) — un seul décor continu pour pouvoir entrer dans la chambre sans coupe
 *   CABINE   (600, 0, 600)   cabine d'ascenseur en laiton (grille, miroir, boutons, cadran) et sa gaine
 *   CAVE     (-600, 0, 600)  archives du sous-sol : classeurs métalliques, ampoule nue, tiroir ouvert
 * Repères : 1 m ≈ 1,75 unité ; un adulte (échelle 1) mesure ≈ 3 unités. Tous les lieux sont dessinés « de face » : le fond est à z négatif.
 */
import type * as THREE from "three";
import { Batisseur, type V3 } from "../../geo";

export const EXT: V3 = [0, 0, 0];
export const HALL: V3 = [600, 0, 0];
export const RESTO: V3 = [0, 0, 600];
export const COULOIR: V3 = [-600, 0, 0];
export const CABINE: V3 = [600, 0, 600];
export const CAVE: V3 = [-600, 0, 600];
const at = (o: V3) => (x: number, y: number, z: number): V3 => [o[0] + x, o[1] + y, o[2] + z];
export const ex = at(EXT);
export const ha = at(HALL);
export const re = at(RESTO);
export const co = at(COULOIR);
export const ca = at(CABINE);
export const cv = at(CAVE);

export type Lieu = "ext" | "hall" | "resto" | "couloir" | "cabine" | "cave";
const CENTRES: Array<[Lieu, V3]> = [["ext", EXT], ["hall", HALL], ["resto", RESTO], ["couloir", COULOIR], ["cabine", CABINE], ["cave", CAVE]];
export const lieuDe = (p: V3): Lieu => {
  let best: Lieu = "ext";
  let d = Infinity;
  for (const [l, c] of CENTRES) {
    const dd = Math.hypot(p[0] - c[0], p[2] - c[2]);
    if (dd < d) {
      d = dd;
      best = l;
    }
  }
  return best;
};

export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** Palette : or / laiton, bordeaux, vert bouteille, marbre, noyer. */
export const C = {
  or: "#D1A244",
  orC: "#F0CE7A",
  orF: "#8A6422",
  laiton: "#B8872F",
  bordeaux: "#6B1A2B",
  bordeauxC: "#8E2840",
  bordeauxF: "#3A0C18",
  vert: "#1B4A36",
  vertC: "#2A6B4D",
  vertF: "#0E2A1E",
  marbreN: "#17171C",
  marbreB: "#E8DEC8",
  noyer: "#4D2C18",
  noyerC: "#7A4B2A",
  noyerF: "#2E190D",
  creme: "#E6D9B8",
  ambre: "#FFB85C",
  ambreC: "#FFD890",
  pierre: "#C4B088",
  pierreF: "#9C8A62",
  nuit: "#0F1530",
  acier: "#5F6E68",
  acierF: "#3E4A45",
  carton: "#B79A66",
};

const ext = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const PI = Math.PI;
/** Exécute `f` dans le même repère déplacé pour plusieurs bâtisseurs (décor + lumières). */
const dans2 = (bs: Batisseur[], p: V3, f: () => void): void => {
  if (!bs.length) return f();
  bs[0].dans(p, 0, () => dans2(bs.slice(1), p, f));
};

// ------------------------------------------------------------------ Meubles et accessoires communs
/** Colonne de marbre vert bouteille, socle et chapiteau dorés. */
function colonne(b: Batisseur, x: number, z: number, h: number, r = 1.15) {
  ext(b, x - r - 0.35, x + r + 0.35, 0, 0.5, z - r - 0.35, z + r + 0.35, C.marbreN);
  ext(b, x - r - 0.15, x + r + 0.15, 0.5, 0.85, z - r - 0.15, z + r + 0.15, C.or);
  b.cylindre([x, 0.85, z], r, h - 2.2, C.vert, 10);
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * PI * 2;
    ext(b, x + Math.sin(a) * r - 0.05, x + Math.sin(a) * r + 0.05, 1.2, h - 1.8, z + Math.cos(a) * r - 0.05, z + Math.cos(a) * r + 0.05, C.vertC);
  }
  ext(b, x - r - 0.25, x + r + 0.25, h - 1.35, h - 0.9, z - r - 0.25, z + r + 0.25, C.or);
  ext(b, x - r - 0.55, x + r + 0.55, h - 0.9, h, z - r - 0.55, z + r + 0.55, C.orF);
}
/** Fauteuil capitonné (assise, dossier arrondi en gradins, accoudoirs), pieds laiton. */
function fauteuil(b: Batisseur, p: V3, ry: number, c: string, large = 1.3) {
  b.dans(p, ry, () => {
    ext(b, -large, large, 0.55, 1.35, -large, large, c);
    ext(b, -large, large, 1.35, 3.0, -large, -large + 0.55, c);
    ext(b, -large + 0.2, large - 0.2, 3.0, 3.3, -large, -large + 0.5, C.or);
    for (const s of [-1, 1]) ext(b, s * (large - 0.15) - 0.28, s * (large - 0.15) + 0.28, 1.35, 2.15, -large, large, c);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) ext(b, dx * (large - 0.2) - 0.1, dx * (large - 0.2) + 0.1, 0, 0.55, dz * (large - 0.2) - 0.1, dz * (large - 0.2) + 0.1, C.laiton);
  });
}
function canape(b: Batisseur, p: V3, ry: number, c: string, long = 3.6) {
  b.dans(p, ry, () => {
    ext(b, -long, long, 0.55, 1.35, -1.3, 1.3, c);
    ext(b, -long, long, 1.35, 3.0, -1.3, -0.75, c);
    for (const s of [-1, 1]) ext(b, s * long - 0.3 * s - 0.3, s * long - 0.3 * s + 0.3, 1.35, 2.2, -1.3, 1.3, c);
    ext(b, -long + 0.3, long - 0.3, 3.0, 3.25, -1.3, -0.8, C.or);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) ext(b, dx * (long - 0.3) - 0.1, dx * (long - 0.3) + 0.1, 0, 0.55, dz * 1.1 - 0.1, dz * 1.1 + 0.1, C.laiton);
  });
}
function tableBasse(b: Batisseur, p: V3, ry: number, w = 2.2, d = 1.2) {
  b.dans(p, ry, () => {
    ext(b, -w, w, 1.0, 1.15, -d, d, C.marbreN);
    ext(b, -w - 0.05, w + 0.05, 1.15, 1.2, -d - 0.05, d + 0.05, C.or);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) ext(b, dx * (w - 0.2) - 0.1, dx * (w - 0.2) + 0.1, 0, 1.0, dz * (d - 0.2) - 0.1, dz * (d - 0.2) + 0.1, C.laiton);
  });
}
function plante(b: Batisseur, p: V3, h = 3.2) {
  b.cylindre([p[0], 0, p[2]], 0.9, 1.5, C.laiton, 8, 0.7);
  b.cylindre([p[0], 1.5, p[2]], 0.75, 0.15, C.noyerF, 8);
  for (let k = 0; k < 7; k++) {
    const a = k * 0.9;
    b.boule([p[0] + Math.sin(a) * 0.9, 1.5 + h * (0.4 + 0.1 * (k % 4)) , p[2] + Math.cos(a) * 0.9], [0.75, 1.1, 0.5], k % 2 ? C.vertC : C.vert, 0, a);
  }
  b.boule([p[0], 1.5 + h, p[2]], [0.9, 1.0, 0.9], C.vertC, 0);
}
/** Lampe de table : pied laiton + abat-jour ambre lumineux (dans L). Renvoie la position de la lueur. */
function lampe(b: Batisseur, L: Batisseur, p: V3, h = 1.7, l = 0.8): V3 {
  b.cylindre([p[0], p[1], p[2]], 0.5, 0.12, C.orF, 8);
  b.cylindre([p[0], p[1] + 0.12, p[2]], 0.12, h, C.or, 6);
  b.cylindre([p[0], p[1] + h, p[2]], l, 1.0, C.bordeauxF, 8, l * 0.6);
  b.cylindre([p[0], p[1] + h + 0.05, p[2]], l * 0.86, 0.9, C.ambre, 8, l * 0.54);
  ext(L, p[0] - l * 0.5, p[0] + l * 0.5, p[1] + h + 0.08, p[1] + h + 0.9, p[2] - l * 0.5, p[2] + l * 0.5, C.ambre, 1);
  return [p[0], p[1] + h + 0.55, p[2]];
}
/** Lustre Art déco : tige, trois cercles dorés étagés, ampoules ambre (dans L), vasque en haut. Renvoie les ampoules. */
function lustre(b: Batisseur, L: Batisseur, p: V3, echelle = 1): V3[] {
  const s = echelle;
  const [x, y, z] = p;
  ext(b, x - 0.1, x + 0.1, y, 16.5, z - 0.1, z + 0.1, C.orF);
  b.cylindre([x, y - 0.2, z], 0.7 * s, 0.6, C.or, 8, 0.4 * s);
  const out: V3[] = [];
  const rings: Array<[number, number, number]> = [[2.7, -1.2, 10], [1.9, -2.3, 8], [1.1, -3.3, 6]];
  rings.forEach(([r, dy, n], i) => {
    b.cylindre([x, y + dy * s, z], r * s, 0.22 * s, C.or, 10);
    b.cylindre([x, y + dy * s - 0.12 * s, z], r * s * 0.96, 0.1 * s, C.orF, 10);
    for (let k = 0; k < n; k++) {
      const a = (k / n) * PI * 2 + i * 0.3;
      const px = x + Math.sin(a) * r * s;
      const pz = z + Math.cos(a) * r * s;
      ext(b, px - 0.05, px + 0.05, y + dy * s + 0.2 * s, y + (dy + 0.9) * s, pz - 0.05, pz + 0.05, C.orF);
      ext(L, px - 0.16 * s, px + 0.16 * s, y + (dy + 0.9) * s, y + (dy + 1.45) * s, pz - 0.16 * s, pz + 0.16 * s, C.orC, 1);
      if (k % 3 === 0) out.push([px, y + (dy + 1.4) * s, pz]);
    }
    if (i < 2) for (const a of [0, PI / 2, PI, -PI / 2]) {
      const rr = (r + 0.4) * s * 0.5;
      ext(b, x + Math.sin(a) * rr - 0.04, x + Math.sin(a) * rr + 0.04, y + (dy - 1.1) * s, y + dy * s, z + Math.cos(a) * rr - 0.04, z + Math.cos(a) * rr + 0.04, C.orF);
    }
  });
  b.cylindre([x, y - 3.9 * s, z], 0.25 * s, 0.9 * s, C.or, 6, 0.04);
  ext(L, x - 0.4 * s, x + 0.4 * s, y - 0.2 * s, y + 0.1 * s, z - 0.4 * s, z + 0.4 * s, C.orC, 1);
  out.push([x, y - 1.7 * s, z]);
  return out;
}
/** Applique murale Art déco (éventail doré lumineux) : `ry` = direction vers laquelle elle regarde (0 : vers +z). */
function applique(b: Batisseur, L: Batisseur, p: V3, ry: number): V3 {
  b.dans(p, ry, () => {
    ext(b, -0.45, 0.45, -0.9, 0.9, -0.12, 0.04, C.orF);
    ext(b, -0.3, 0.3, -0.7, 0.7, 0.04, 0.3, C.or);
    for (let k = -2; k <= 2; k++) {
      const a = k * 0.34;
      L.dans(p, ry, () => L.boite([Math.sin(a) * 0.35, 0.35 + Math.cos(a) * 0.35 + 0.1, 0.5], [0.22, 0.9, 0.28], C.ambreC, [0, 0, -a], 1));
    }
    ext(b, -0.5, 0.5, -1.0, -0.8, -0.1, 0.4, C.or);
  });
  const c = Math.cos(ry);
  const s = Math.sin(ry);
  return [p[0] + 0.7 * s, p[1] + 0.4, p[2] + 0.7 * c];
}
/** Éventail doré (rayons) centré en (cx, cy) sur un plan z, rayons de longueur `l` répartis sur `n` angles. */
function eventail(b: Batisseur, cx: number, cy: number, z: number, l: number, n: number, ouverture = 1.25, c = C.or, e = 0.4) {
  for (let k = 0; k < n; k++) {
    const a = -ouverture + (2 * ouverture * k) / (n - 1);
    b.boite([cx - Math.sin(a) * l * 0.5, cy + Math.cos(a) * l * 0.5, z], [e, l, 0.3], k % 2 ? C.orF : c, [0, 0, a]);
  }
}
/** Chaise de restaurant (cuir vert, pieds dorés) : repère local, dossier côté -z. */
function chaise(b: Batisseur, p: V3, ry: number, c = C.vert) {
  b.dans(p, ry, () => {
    ext(b, -0.75, 0.75, 1.2, 1.5, -0.75, 0.75, c);
    ext(b, -0.75, 0.75, 1.5, 3.1, -0.78, -0.58, c);
    ext(b, -0.7, 0.7, 3.1, 3.3, -0.8, -0.56, C.or);
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) ext(b, dx * 0.62 - 0.07, dx * 0.62 + 0.07, 0, 1.2, dz * 0.62 - 0.07, dz * 0.62 + 0.07, C.or);
  });
}
/** Table ronde nappée (dessus, nappe qui tombe, pied). */
function tableRonde(b: Batisseur, L: Batisseur, p: V3, r = 2.4, bougie = true): V3 {
  b.cylindre([p[0], 0, p[2]], r * 0.9, 1.95, C.creme, 14, r * 0.96);
  b.cylindre([p[0], 1.95, p[2]], r, 0.1, C.marbreB, 14);
  b.cylindre([p[0], 1.95, p[2]], r * 0.45, 0.04, C.or, 14);
  b.cylindre([p[0], 0, p[2]], r * 0.98, 0.5, C.bordeaux, 14, r * 0.94);
  if (bougie) {
    ext(b, p[0] - 0.12, p[0] + 0.12, 2.0, 2.55, p[2] - 0.12, p[2] + 0.12, C.orF);
    ext(L, p[0] - 0.08, p[0] + 0.08, 2.55, 2.85, p[2] - 0.08, p[2] + 0.08, C.ambreC, 1);
  }
  for (const [dx, dz] of [[1.2, 0.6], [-1.1, 0.8], [0.2, -1.3], [-0.5, 1.3]]) b.cylindre([p[0] + dx * (r / 2.4), 2.05, p[2] + dz * (r / 2.4)], 0.4, 0.06, C.marbreB, 8);
  return [p[0], 2.9, p[2]];
}
/** Casier de classeur d'archives métallique (3 m de haut). */
function classeur(b: Batisseur, x: number, z: number, ry = 0, tiroirs = 4, couleur = C.acier, ouvre = -1) {
  const H = 3.8;
  const pas = (H - 0.3) / tiroirs;
  b.dans([x, 0, z], ry, () => {
    ext(b, -2.1, 2.1, 0, H, -1.1, 1.1, couleur);
    ext(b, -2.2, 2.2, H, H + 0.12, -1.2, 1.2, C.acierF);
    for (let k = 0; k < tiroirs; k++) {
      const y0 = 0.15 + k * pas;
      if (k === ouvre) {
        ext(b, -1.9, 1.9, y0 + 0.08, y0 + pas - 0.08, 1.0, 1.1, "#15130F");
        continue;
      }
      ext(b, -1.9, 1.9, y0 + 0.08, y0 + pas - 0.08, 1.1, 1.18, C.acierF);
      ext(b, -0.6, 0.6, y0 + pas * 0.5 - 0.06, y0 + pas * 0.5 + 0.06, 1.18, 1.3, C.orF);
      ext(b, -1.3, 1.3, y0 + pas - 0.4, y0 + pas - 0.2, 1.18, 1.22, C.creme);
    }
  });
}

// ================================================================== EXTÉRIEUR
export const HZ = -14; // face avant de l'hôtel
export const H_TOUR = 96;
export const FEN31 = { x: 12, y: 24.1, z: HZ + 0.4 };
export type DonneesExt = { lampes: V3[]; fenetre31: V3; marquise: V3 };
function immeuble(b: Batisseur, L: Batisseur, x0: number, x1: number, z0: number, z1: number, h: number, seed: number, faceZ: "avant" | "arriere" | "les2", lit = 0.35) {
  const gris = ["#1E2440", "#242B4A", "#1A2038", "#2B2F4F"][Math.floor(alea(seed) * 4)];
  ext(b, x0, x1, 0, h, z0, z1, gris);
  ext(b, x0 - 0.3, x1 + 0.3, h, h + 0.8, z0 - 0.3, z1 + 0.3, "#363C5E");
  const faces: Array<[number, number]> = [];
  if (faceZ === "avant" || faceZ === "les2") faces.push([z1, 1]);
  if (faceZ === "arriere" || faceZ === "les2") faces.push([z0, -1]);
  for (const [zf, sg] of faces) {
    for (let y = 5; y < h - 3; y += 6) {
      for (let x = x0 + 3; x < x1 - 2; x += 4.6) {
        const k = seed * 31 + Math.round(x * 3) + Math.round(y * 7);
        if (alea(k) < lit) ext(L, x - 1.0, x + 1.0, y, y + 2.6, zf + (sg > 0 ? 0 : -0.25), zf + (sg > 0 ? 0.25 : 0), alea(k + 5) > 0.6 ? C.ambreC : "#FFCB7A", 0.8);
        else ext(b, x - 1.0, x + 1.0, y, y + 2.6, zf + (sg > 0 ? 0 : -0.2), zf + (sg > 0 ? 0.2 : 0), "#0C1226");
      }
    }
  }
}
function exterieur(b: Batisseur, L: Batisseur): DonneesExt {
  // avenue : chaussée, trottoirs, bordures
  ext(b, -520, 520, -0.5, 0, -320, 520, "#13151F");
  ext(b, -520, 520, 0, 0.4, HZ, HZ + 12, "#2E2F3B");
  ext(b, -520, 520, 0, 0.4, 30, 42, "#2E2F3B");
  for (let x = -300; x < 300; x += 16) ext(b, x, x + 7, 0.01, 0.06, 8.4, 9.0, "#5C5A4E");
  // le corps de l'hôtel : calcaire, piliers, corniches, gradins
  const PIERRE = "#BFAA7E";
  ext(b, -36, 36, 0, 57, -48, HZ, PIERRE);
  for (let x = -32; x <= 32; x += 8) {
    ext(b, x - 0.9, x + 0.9, 0, 57.4, HZ, HZ + 0.9, C.pierreF);
    ext(b, x - 1.1, x + 1.1, 56.4, 58.2, HZ - 0.1, HZ + 1.1, C.or);
  }
  for (let y = 9; y <= 57; y += 6) ext(b, -36.2, 36.2, y - 0.35, y + 0.35, HZ, HZ + (y === 9 ? 1.4 : 0.5), y === 9 || y === 57 ? C.or : C.orF);
  ext(b, -36.4, 36.4, 57, 58.6, HZ - 0.2, HZ + 1.0, C.or);
  const tiers: Array<[number, number, number, number, number]> = [[-28, 28, 57, 67, -18], [-20, 20, 67, 75, -22], [-11, 11, 75, 82, -26]];
  for (const [x0, x1, y0, y1, zf] of tiers) {
    ext(b, x0, x1, y0, y1, -46, zf, PIERRE);
    for (let x = x0 + 4; x < x1; x += 8) ext(b, x - 0.6, x + 0.6, y0, y1, zf, zf + 0.7, C.pierreF);
    ext(b, x0 - 0.6, x1 + 0.6, y1 - 0.5, y1 + 0.6, zf - 0.2, zf + 0.9, C.or);
    for (let x = x0 + 4; x < x1 - 1; x += 8) {
      ext(L, x - 1.6, x + 1.6, y0 + 2.2, y1 - 3.0, zf + 0.7, zf + 0.9, "#FFC468", 0.9);
    }
  }
  ext(b, -1.2, 1.2, 82, 96, -31.2, -28.8, C.or);
  ext(b, -0.5, 0.5, 96, 104, -30.5, -29.5, C.orF);
  ext(L, -0.28, 0.28, 99, 101, -30.28, -29.72, C.ambreC, 1);
  eventail(b, 0, 67.6, -21.6, 6.4, 11, 1.2, C.or, 0.5);
  eventail(b, 0, 82.2, -25.6, 5.2, 9, 1.1, C.or, 0.4);
  // fenêtres : étages 1 à 8 (un bandeau par étage, huit travées)
  const fen31: V3 = [FEN31.x, FEN31.y, FEN31.z];
  for (let f = 1; f <= 8; f++) {
    const y0 = 9 + (f - 1) * 6 + 1.4;
    for (let i = 0; i < 8; i++) {
      const xc = -28 + i * 8;
      const k = f * 17 + i * 5;
      const est31 = f === 3 && i === 5;
      ext(b, xc - 2.5, xc + 2.5, y0 - 0.35, y0 + 4.2, HZ + 0.15, HZ + 0.55, C.orF);
      if (est31) {
        ext(L, xc - 2.0, xc + 2.0, y0, y0 + 3.7, HZ + 0.3, HZ + 0.7, "#FFC85A", 1.1);
      } else if (alea(k) < 0.4) {
        ext(L, xc - 2.0, xc + 2.0, y0, y0 + 3.7, HZ + 0.3, HZ + 0.7, alea(k + 3) > 0.7 ? C.ambreC : "#FFC271", 0.85);
      } else {
        ext(b, xc - 2.0, xc + 2.0, y0, y0 + 3.7, HZ + 0.3, HZ + 0.65, "#0B1128");
      }
      ext(b, xc - 0.07, xc + 0.07, y0, y0 + 3.7, HZ + 0.6, HZ + 0.8, C.orF);
      ext(b, xc - 2.1, xc + 2.1, y0 + 1.8, y0 + 1.95, HZ + 0.6, HZ + 0.8, C.orF);
    }
  }
  // rez-de-chaussée : vitrines éclairées de part et d'autre de l'entrée
  for (const xc of [-28, -20, -12, 12, 20, 28]) {
    ext(L, xc - 2.8, xc + 2.8, 1.2, 7.0, HZ + 0.25, HZ + 0.5, "#FFC271", 0.85);
    ext(b, xc - 3.2, xc + 3.2, 0.4, 1.2, HZ + 0.1, HZ + 0.7, C.noyerF);
    ext(b, xc - 0.1, xc + 0.1, 1.2, 7.0, HZ + 0.45, HZ + 0.7, C.orF);
  }
  // entrée : marquise bordeaux, poteaux, tapis, porte tambour
  ext(b, -11, 11, 8.0, 8.9, HZ, HZ + 11, C.bordeaux);
  ext(b, -11.3, 11.3, 7.5, 8.0, HZ + 10.6, HZ + 11.3, C.or);
  ext(b, -11.3, -10.6, 7.5, 8.9, HZ, HZ + 11.3, C.or);
  ext(b, 10.6, 11.3, 7.5, 8.9, HZ, HZ + 11.3, C.or);
  ext(L, -10, 10, 7.85, 8.0, HZ + 0.6, HZ + 10.5, C.ambreC, 1);
  for (const sx of [-10.6, 10.6]) b.cylindre([sx, 0.4, HZ + 10.8], 0.28, 7.2, C.or, 8);
  ext(b, -4.6, 4.6, 0.4, 0.47, HZ + 0.4, HZ + 13.5, "#7A1A2D");
  ext(b, -4.9, -4.6, 0.4, 0.5, HZ + 0.4, HZ + 13.5, C.or);
  ext(b, 4.6, 4.9, 0.4, 0.5, HZ + 0.4, HZ + 13.5, C.or);
  ext(b, -6, 6, 0.4, 1.0, HZ + 9.2, HZ + 10.2, "#BDB7A6");
  b.cylindre([0, 0.4, HZ + 3.0], 2.9, 7.0, "#0E2038", 12);
  ext(L, -2.3, 2.3, 0.6, 6.8, HZ + 1.2, HZ + 4.8, "#FFC271", 0.95);
  for (const a of [0, PI / 2]) b.boite([0, 3.9, HZ + 3.0], [a ? 0.2 : 5.6, 6.6, a ? 5.6 : 0.2], C.or);
  b.cylindre([0, 7.3, HZ + 3.0], 3.1, 0.3, C.or, 12);
  // lampadaires à globe
  const lampes: V3[] = [];
  for (const [x, z] of [[-16, HZ + 12.8], [16, HZ + 12.8], [-44, HZ + 12.8], [44, HZ + 12.8], [-72, HZ + 12.8], [72, HZ + 12.8]]) {
    b.cylindre([x, 0.4, z], 0.22, 8.2, "#1B1B22", 6, 0.14);
    ext(b, x - 0.5, x + 0.5, 0.4, 1.2, z - 0.5, z + 0.5, "#1B1B22");
    b.boule([x, 9.1, z], [1.0, 1.0, 1.0], C.ambreC, 1);
    ext(L, x - 0.7, x + 0.7, 8.5, 9.7, z - 0.7, z + 0.7, C.ambreC, 1);
    lampes.push([x, 9.0, z]);
  }
  // immeubles voisins et ville
  let sd = 3;
  const bandes: Array<[number, number]> = [];
  for (let x = -330; x < -38; x += 36 + Math.floor(alea(sd++) * 12)) bandes.push([x, x + 30 + Math.floor(alea(sd++) * 5)]);
  for (let x = 38; x < 330; x += 36 + Math.floor(alea(sd++) * 12)) bandes.push([x, x + 30 + Math.floor(alea(sd++) * 5)]);
  for (const [x0, x1] of bandes) immeuble(b, L, x0, Math.min(x1, x0 + 34), -52, HZ, 30 + alea(sd++) * 46, sd, "avant");
  for (let x = -300; x < 300; x += 40) immeuble(b, L, x, x + 34, 42, 70, 24 + alea(sd++) * 52, sd, "arriere", 0.4);
  for (let x = -260; x < 260; x += 52) immeuble(b, L, x, x + 40, -130, -80, 60 + alea(sd++) * 70, sd, "avant", 0.45);
  for (let x = -260; x < 260; x += 56) immeuble(b, L, x, x + 40, 100, 150, 40 + alea(sd++) * 60, sd, "arriere", 0.45);
  return { lampes, fenetre31: fen31, marquise: [0, 8, HZ + 6] };
}

// ================================================================== HALL
export const SALLE_H = { x0: -30, x1: 30, z0: -22, z1: 22, h: 15 };
export const COMPTOIR = { x0: -12, x1: 12, z0: -13.6, z1: -10.8, h: 1.85 };
export const RACK = { x: 1.0, y: 4.55, z: -21.4, w: 12.6, h: 6.0, cols: 10, rows: 4 };
export const HORLOGE_H = { x: 1.0, y: 13.0, z: -21.3, r: 1.55 };
export const ASC_H = { x: -30, z0: -6.6, z1: -1.4, zc: -4, haut: 8.2 };
export const LIVRE = { x: -3.6, y: 1.85, z: -12.1 };
export const COLONNES_H: Array<[number, number]> = [[-15, -4], [15, -4], [-15, 10], [15, 10]];
export const LUSTRES_H: V3[] = [[-12, 11.6, 3], [12, 11.6, 3], [0, 11.6, -5]];
/** Position (monde) d'un crochet du panneau de clés : n = 1…40 ; renvoie le point d'attache. */
export function crochetCle(n: number): V3 {
  const i = n - 1;
  const c = i % RACK.cols;
  const r = Math.floor(i / RACK.cols);
  return ha(RACK.x - RACK.w / 2 + ((c + 0.5) * RACK.w) / RACK.cols, RACK.y + RACK.h / 2 - ((r + 0.22) * RACK.h) / RACK.rows, RACK.z + 0.18);
}
export type DonneesHall = { lustres: V3[]; lampes: V3[]; appliques: V3[]; torcheres: V3[] };
function hall(b: Batisseur, L: Batisseur): DonneesHall {
  const K = SALLE_H;
  const lustres: V3[] = [];
  const lampes: V3[] = [];
  const appliques: V3[] = [];
  const torcheres: V3[] = [];
  dans2([b, L], HALL, () => {
    ext(b, K.x0 - 1, K.x1 + 1, -0.4, 0, K.z0 - 1, K.z1 + 1, "#1C1612");
    // murs : soubassement noyer, soie bordeaux, pilastres dorés
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z0 - 1, K.z0, C.bordeauxF);
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z1, K.z1 + 1, C.bordeauxF);
    ext(b, K.x1, K.x1 + 1, 0, K.h + 1, K.z0, K.z1, C.bordeauxF);
    ext(b, K.x0 - 1, K.x0, 0, K.h + 1, K.z0, -6.6, C.bordeauxF);
    ext(b, K.x0 - 1, K.x0, 0, K.h + 1, -1.4, K.z1, C.bordeauxF);
    ext(b, K.x0 - 1, K.x0, 8.9, K.h + 1, -6.6, -1.4, C.bordeauxF);
    // plafond à caissons, corniche lumineuse
    ext(b, K.x0 - 1, K.x1 + 1, K.h, K.h + 1, K.z0 - 1, K.z1 + 1, "#2A1710");
    for (let x = K.x0 + 5; x < K.x1; x += 10) ext(b, x - 0.4, x + 0.4, K.h - 0.9, K.h, K.z0, K.z1, C.orF);
    for (let z = K.z0 + 5.5; z < K.z1; z += 11) ext(b, K.x0, K.x1, K.h - 0.9, K.h, z - 0.4, z + 0.4, C.orF);
    ext(b, K.x0, K.x1, K.h - 1.5, K.h - 0.9, K.z0, K.z0 + 0.8, C.or);
    ext(b, K.x0, K.x1, K.h - 1.5, K.h - 0.9, K.z1 - 0.8, K.z1, C.or);
    ext(L, K.x0 + 0.8, K.x1 - 0.8, K.h - 1.0, K.h - 0.85, K.z0 + 0.8, K.z0 + 1.2, C.ambre, 0.9);
    ext(L, K.x0 + 0.8, K.x1 - 0.8, K.h - 1.0, K.h - 0.85, K.z1 - 1.2, K.z1 - 0.8, C.ambre, 0.9);
    // boiseries et pilastres
    for (const z of [K.z0, K.z1 - 0.4]) ext(b, K.x0, K.x1, 0, 4.4, z, z + 0.4, C.noyer);
    ext(b, K.x1 - 0.4, K.x1, 0, 4.4, K.z0, K.z1, C.noyer);
    ext(b, K.x0, K.x0 + 0.4, 0, 4.4, K.z0, -6.6, C.noyer);
    ext(b, K.x0, K.x0 + 0.4, 0, 4.4, -1.4, K.z1, C.noyer);
    for (const z of [K.z0, K.z1 - 0.4]) ext(b, K.x0, K.x1, 4.4, 4.6, z - 0.02, z + 0.45, C.or);
    for (let x = K.x0 + 4; x < K.x1; x += 8) {
      ext(b, x - 0.35, x + 0.35, 4.6, K.h - 1.5, K.z0, K.z0 + 0.5, C.orF);
      ext(b, x - 0.35, x + 0.35, 4.6, K.h - 1.5, K.z1 - 0.5, K.z1, C.orF);
    }
    // mur du fond : grande boiserie derrière le comptoir, éventail doré au-dessus
    ext(b, -15, 17, 0, 12.2, K.z0, K.z0 + 0.5, C.noyerF);
    ext(b, -15.3, 17.3, 12.2, 12.6, K.z0, K.z0 + 0.8, C.or);
    ext(b, -15.3, -14.8, 0, 12.6, K.z0, K.z0 + 0.8, C.or);
    ext(b, 16.8, 17.3, 0, 12.6, K.z0, K.z0 + 0.8, C.or);
    eventail(b, 1.0, 12.8, K.z0 + 0.7, 7.0, 13, 1.25, C.or, 0.55);
    // comptoir de réception
    const D = COMPTOIR;
    ext(b, D.x0 - 0.2, D.x1 + 0.2, 0, 0.3, D.z0 - 0.4, D.z1 + 0.2, C.marbreN);
    ext(b, D.x0, D.x1, 0.3, D.h - 0.2, D.z0, D.z1, C.noyer);
    ext(b, D.x0 - 0.4, D.x1 + 0.4, D.h - 0.2, D.h, D.z0 - 0.4, D.z1 + 0.35, C.noyerC);
    ext(b, D.x0 - 0.45, D.x1 + 0.45, D.h - 0.04, D.h, D.z0 - 0.45, D.z1 + 0.4, C.or);
    for (let x = D.x0 + 1; x < D.x1; x += 2) ext(b, x - 0.09, x + 0.09, 0.5, D.h - 0.4, D.z1, D.z1 + 0.08, C.or);
    ext(b, D.x0 + 0.3, D.x1 - 0.3, 0.55, 0.65, D.z1, D.z1 + 0.1, C.orF);
    // bureau côté personnel : étagère basse, lampe de banquier, cloche, téléphone, plumier
    ext(b, D.x0 + 0.2, D.x1 - 0.2, 0, 1.3, D.z0 - 3.2, D.z0 - 2.2, C.noyerF);
    ext(b, 6.4, 9.2, D.h, D.h + 0.18, -13.2, -11.2, C.noyerF);
    ext(b, 7.7, 7.9, D.h + 0.18, D.h + 1.4, -12.3, -12.1, C.or);
    ext(b, 6.6, 9.0, D.h + 1.3, D.h + 1.9, -13.0, -11.6, C.vertF);
    ext(L, 6.8, 8.8, D.h + 1.26, D.h + 1.34, -12.9, -11.7, C.ambreC, 1);
    b.cylindre([2.4, D.h, -12.2], 0.4, 0.14, C.or, 8);
    b.cylindre([2.4, D.h + 0.14, -12.2], 0.1, 0.1, C.orC, 6);
    ext(b, -8.7, -7.1, D.h, D.h + 0.35, -12.8, -11.6, C.noyerF);
    b.cylindre([-7.9, D.h + 0.35, -12.2], 0.12, 1.0, C.or, 6);
    ext(b, -8.2, -7.6, D.h + 1.1, D.h + 1.45, -12.4, -12.0, C.orF);
    // support incliné du registre
    ext(b, LIVRE.x - 1.9, LIVRE.x + 1.9, LIVRE.y, LIVRE.y + 0.15, LIVRE.z - 1.2, LIVRE.z + 1.4, C.noyerF);
    b.boite([LIVRE.x, LIVRE.y + 0.55, LIVRE.z + 0.1], [3.9, 0.12, 2.9], C.noyerC, [-0.5, 0, 0]);
    // panneau de clés : cadre doré et fond noyer (texture posée par Decor)
    ext(b, RACK.x - RACK.w / 2 - 0.5, RACK.x + RACK.w / 2 + 0.5, RACK.y - RACK.h / 2 - 0.5, RACK.y + RACK.h / 2 + 0.5, RACK.z - 0.3, RACK.z + 0.02, C.or);
    ext(b, RACK.x - RACK.w / 2 - 0.2, RACK.x + RACK.w / 2 + 0.2, RACK.y - RACK.h / 2 - 0.2, RACK.y + RACK.h / 2 + 0.2, RACK.z, RACK.z + 0.08, C.noyerF);
    // horloge : cadre doré (cadran et aiguilles par Decor)
    b.cylindre([HORLOGE_H.x, HORLOGE_H.y - 0.0, HORLOGE_H.z - 0.1], 1, 0.1, C.or, 6);
    ext(b, HORLOGE_H.x - 1.9, HORLOGE_H.x + 1.9, HORLOGE_H.y - 1.9, HORLOGE_H.y + 1.9, HORLOGE_H.z - 0.5, HORLOGE_H.z - 0.2, C.or);
    // colonnes
    for (const [x, z] of COLONNES_H) colonne(b, x, z, K.h - 0.5);
    // ascenseur : cadre doré en gradins, niche (cabine) lumineuse
    const A = ASC_H;
    for (let k = 0; k < 3; k++) {
      ext(b, K.x0 - 0.2 + 0.0, K.x0 + 0.4 + k * 0.0, 0, A.haut + 0.9 + k * 0.5, A.z0 - 0.5 - k * 0.45, A.z0 - 0.05 - k * 0.0, k === 1 ? C.orF : C.or);
      ext(b, K.x0 - 0.2, K.x0 + 0.4, 0, A.haut + 0.9 + k * 0.5, A.z1 + 0.05, A.z1 + 0.5 + k * 0.45, k === 1 ? C.orF : C.or);
    }
    ext(b, K.x0 - 0.2, K.x0 + 0.4, A.haut, A.haut + 1.0, A.z0 - 0.5, A.z1 + 0.5, C.or);
    ext(b, K.x0 - 0.2, K.x0 + 0.4, A.haut + 1.0, A.haut + 1.4, A.z0 - 1.4, A.z1 + 1.4, C.orF);
    ext(b, K.x0 - 8, K.x0, -0.1, 0, A.z0, A.z1, C.noyerF);
    ext(b, K.x0 - 8, K.x0, A.haut, A.haut + 0.4, A.z0, A.z1, C.noyerF);
    ext(b, K.x0 - 8.4, K.x0 - 8, 0, A.haut, A.z0, A.z1, C.vertF);
    ext(b, K.x0 - 8, K.x0, 0, A.haut, A.z0 - 0.4, A.z0, C.noyerC);
    ext(b, K.x0 - 8, K.x0, 0, A.haut, A.z1, A.z1 + 0.4, C.noyerC);
    ext(L, K.x0 - 8, K.x0 - 0.3, A.haut - 0.35, A.haut - 0.1, A.z0 + 0.1, A.z1 - 0.1, C.ambre, 0.9);
    ext(L, K.x0 - 8.0, K.x0 - 7.6, 1.2, 6.8, A.z0 + 0.4, A.z1 - 0.4, "#6A5A3A", 0.7);
    // entrée : mur de verre (vitres sombres), cadre doré, porte à tambour au centre, rue au-delà
    ext(L, -22, 22, 1.6, 12.6, K.z1 - 0.3, K.z1 - 0.15, "#1D2C58", 0.55);
    for (let x = -22; x <= 22; x += 5.5) ext(b, x - 0.2, x + 0.2, 0, 13, K.z1 - 0.45, K.z1, C.or);
    ext(b, -22.5, 22.5, 12.6, 13.4, K.z1 - 0.6, K.z1, C.or);
    ext(b, -22.5, 22.5, 0, 1.6, K.z1 - 0.6, K.z1, C.noyer);
    b.cylindre([0, 0, K.z1 - 1.8], 2.6, 6.8, "#0E2038", 12);
    for (const a of [0, PI / 2]) b.boite([0, 3.5, K.z1 - 1.8], [a ? 0.18 : 5.2, 6.6, a ? 5.2 : 0.18], C.or);
    // escalier et balcon sur le côté droit
    for (let i = 0; i < 15; i++) ext(b, 23.5, K.x1, 0, 0.5 * (i + 1), 20.5 - i * 1.15 - 1.15, 20.5 - i * 1.15, i % 2 ? C.marbreB : "#D5CAB0");
    ext(b, 23.2, 23.7, 0, 7.6, 3.5, 20.6, C.noyerF);
    for (let i = 0; i < 15; i++) {
      const z = 20.2 - i * 1.15;
      ext(b, 23.4, 23.6, 0.5 * (i + 1), 0.5 * (i + 1) + 1.8, z - 0.05, z + 0.05, C.or);
    }
    b.boite([23.5, 4.4, 12.0], [0.2, 0.2, 18.4], C.or, [0.43, 0, 0]);
    ext(b, 24, K.x1, 7.2, 7.8, -21.5, 3.6, C.noyer);
    ext(b, 24, 24.4, 7.8, 9.0, -21.5, 3.6, C.noyerF);
    for (let z = -21; z < 3.6; z += 2.4) ext(b, 24, 24.3, 7.8, 9.2, z - 0.07, z + 0.07, C.or);
    ext(b, 23.9, 24.5, 9.0, 9.3, -21.5, 3.6, C.or);
    ext(b, 22.5, 24.0, 7.2, 7.8, -21.5, 3.6, C.noyerC);
    // miroir doré sur le mur droit, tableau
    ext(b, K.x1 - 0.4, K.x1, 4.9, 12.3, -17, -8.6, C.or);
    ext(b, K.x1 - 0.55, K.x1 - 0.1, 5.4, 11.8, -16.5, -9.1, "#7C8A99");
    ext(L, K.x1 - 0.6, K.x1 - 0.5, 5.4, 11.8, -16.5, -9.1, "#6D7A8C", 0.5);
    // mobilier du hall
    canape(b, [-18, 0, 13], PI / 2, C.bordeaux);
    canape(b, [-8, 0, 15.5], PI, C.vert, 3.0);
    fauteuil(b, [-12.5, 0, 9], PI * 0.75, C.bordeaux);
    tableBasse(b, [-14.5, 0, 12.8], PI / 2);
    canape(b, [18, 0, 13.5], -PI / 2, C.vert);
    fauteuil(b, [10, 0, 12], -PI * 0.7, C.bordeaux);
    tableBasse(b, [14.2, 0, 13.4], PI / 2);
    plante(b, [-26, 0, 17.5]);
    plante(b, [26, 0, 16.5]);
    plante(b, [-26, 0, -18]);
    plante(b, [12.8, 0, -8]);
    plante(b, [-12.8, 0, -8]);
    for (const p of LUSTRES_H) lustres.push(...lustre(b, L, [p[0], p[1] + 3.1, p[2]], 1.15));
    for (const z of [-16, -11, 4, 12, 18]) appliques.push(applique(b, L, [K.x0 + 0.6, 8.0, z], PI / 2));
    for (const z of [-4, 3, 10, 17]) appliques.push(applique(b, L, [K.x1 - 0.6, 8.0, z], -PI / 2));
    lampes.push(lampe(b, L, [-16.5, 1.2, 12.6], 1.4, 0.7), lampe(b, L, [16.5, 1.2, 13.4], 1.4, 0.7));
    ext(b, -16.7, -16.3, 0, 1.2, 12.4, 12.8, C.noyerF);
    for (const x of [-20.5, 20.5]) {
      b.cylindre([x, 0, -17.2], 0.5, 0.3, C.orF, 8);
      b.cylindre([x, 0.3, -17.2], 0.14, 6.0, C.or, 6);
      b.cylindre([x, 6.3, -17.2], 0.7, 1.4, C.ambre, 8, 0.45);
      ext(L, x - 0.45, x + 0.45, 6.4, 7.6, -17.5, -16.9, C.ambreC, 1);
      torcheres.push([x, 7.0, -17.2]);
    }
  });
  const M = (p: V3): V3 => ha(p[0], p[1], p[2]);
  return { lustres: lustres.map(M), lampes: lampes.map(M), appliques: appliques.map(M), torcheres: torcheres.map(M) };
}

// ================================================================== RESTAURANT
export const SALLE_R = { x0: -27, x1: 27, z0: -24, z1: 20, h: 15 };
export const TABLE_FOND: V3 = [0, 0, -18];
export const CHAISE_HAUTE: V3 = [0, 0, -21.5];
export const HORLOGE_R = { x: 11, y: 10.4, z: -23.4, r: 1.7 };
export const CALENDRIER = { x: 16.5, y: 9.4, z: -23.5, w: 3.4, h: 4.2 };
export const PORTE_R = { x: 27, z: 6 };
const TABLES_R: Array<[number, number]> = [[-18, -14], [-9, -9], [9, -9], [18, -14], [-18, -4], [-9, 1], [9, 1], [18, -4], [-18, 7], [18, 7], [-9, 11], [9, 11], [0, 5]];
export type DonneesResto = { lustres: V3[]; bougies: V3[]; appliques: V3[] };
function restaurant(b: Batisseur, L: Batisseur): DonneesResto {
  const K = SALLE_R;
  const lustres: V3[] = [];
  const bougies: V3[] = [];
  const appliques: V3[] = [];
  dans2([b, L], RESTO, () => {
    ext(b, K.x0 - 1, K.x1 + 1, -0.4, 0, K.z0 - 1, K.z1 + 1, "#1A0F12");
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z0 - 1, K.z0, C.vertF);
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z1, K.z1 + 1, C.vertF);
    ext(b, K.x0 - 1, K.x0, 0, K.h + 1, K.z0, K.z1, C.vertF);
    ext(b, K.x1, K.x1 + 1, 0, K.h + 1, K.z0, K.z1, C.vertF);
    ext(b, K.x0 - 1, K.x1 + 1, K.h, K.h + 1, K.z0 - 1, K.z1 + 1, "#21130F");
    // boiseries, plafond à caissons dorés
    for (const z of [K.z0, K.z1 - 0.4]) ext(b, K.x0, K.x1, 0, 4.2, z, z + 0.4, C.noyer);
    for (const x of [K.x0, K.x1 - 0.4]) ext(b, x, x + 0.4, 0, 4.2, K.z0, K.z1, C.noyer);
    for (const z of [K.z0, K.z1 - 0.4]) ext(b, K.x0, K.x1, 4.2, 4.4, z - 0.02, z + 0.44, C.or);
    for (let x = K.x0 + 4.5; x < K.x1; x += 9) ext(b, x - 0.4, x + 0.4, K.h - 1.0, K.h, K.z0, K.z1, C.orF);
    for (let z = K.z0 + 5.5; z < K.z1; z += 11) ext(b, K.x0, K.x1, K.h - 1.0, K.h, z - 0.4, z + 0.4, C.orF);
    ext(L, K.x0 + 0.8, K.x1 - 0.8, K.h - 1.1, K.h - 0.95, K.z0 + 0.8, K.z0 + 1.2, C.ambre, 0.8);
    // fond : trois grandes fenêtres cintrées sur la nuit, rideaux bordeaux
    for (const xc of [-17, 0, 17]) {
      ext(L, xc - 3.3, xc + 3.3, 3.2, 11.4, K.z0 + 0.52, K.z0 + 0.62, "#16255A", 0.7);
      for (let k = -1; k <= 1; k++) ext(L, xc + k * 1.4 - 0.1, xc + k * 1.4 + 0.1, 4.0, 4.6 + 1.4 * Math.abs(k), K.z0 + 0.6, K.z0 + 0.68, "#FFC271", 0.9);
      ext(b, xc - 3.7, xc - 3.2, 3.0, 12.0, K.z0 + 0.45, K.z0 + 0.9, C.or);
      ext(b, xc + 3.2, xc + 3.7, 3.0, 12.0, K.z0 + 0.45, K.z0 + 0.9, C.or);
      ext(b, xc - 3.7, xc + 3.7, 11.4, 12.0, K.z0 + 0.45, K.z0 + 0.9, C.or);
      ext(b, xc - 0.1, xc + 0.1, 3.2, 11.4, K.z0 + 0.62, K.z0 + 0.8, C.orF);
      ext(b, xc - 3.3, xc + 3.3, 7.2, 7.35, K.z0 + 0.62, K.z0 + 0.8, C.orF);
      for (const s of [-1, 1]) {
        ext(b, xc + s * 4.4 - 0.9, xc + s * 4.4 + 0.9, 0.6, 12.6, K.z0 + 0.5, K.z0 + 1.6, C.bordeaux);
        for (let k = 0; k < 4; k++) ext(b, xc + s * 4.4 - 0.9 + k * 0.45, xc + s * 4.4 - 0.9 + k * 0.45 + 0.12, 0.6, 12.6, K.z0 + 1.6, K.z0 + 1.9, C.bordeauxF);
      }
    }
    // panneaux de miroir sur le mur de gauche, service à droite
    for (let z = -18; z <= 8; z += 8.6) {
      ext(b, K.x0, K.x0 + 0.4, 4.6, 12.0, z - 3.0, z + 3.0, C.or);
      ext(L, K.x0 + 0.4, K.x0 + 0.5, 5.1, 11.5, z - 2.5, z + 2.5, "#6F7B8A", 0.5);
    }
    ext(b, K.x1 - 0.5, K.x1, 0, 6.6, PORTE_R.z - 2.2, PORTE_R.z + 2.2, C.or);
    ext(b, K.x1 - 0.5, K.x1 - 0.3, 0.3, 6.2, PORTE_R.z - 1.8, PORTE_R.z + 1.8, C.noyerC);
    ext(L, K.x1 - 0.55, K.x1 - 0.48, 3.6, 5.4, PORTE_R.z - 0.7, PORTE_R.z + 0.7, C.ambreC, 0.7);
    // horloge et calendrier du fond
    ext(b, HORLOGE_R.x - 2.1, HORLOGE_R.x + 2.1, HORLOGE_R.y - 2.1, HORLOGE_R.y + 2.1, HORLOGE_R.z - 0.4, HORLOGE_R.z - 0.1, C.or);
    ext(b, CALENDRIER.x - CALENDRIER.w / 2 - 0.3, CALENDRIER.x + CALENDRIER.w / 2 + 0.3, CALENDRIER.y - CALENDRIER.h / 2 - 0.3, CALENDRIER.y + CALENDRIER.h / 2 + 0.3, CALENDRIER.z - 0.5, CALENDRIER.z - 0.1, C.or);
    // colonnes
    for (const [x, z] of [[-13.5, -11.5], [13.5, -11.5], [-13.5, 6], [13.5, 6]] as Array<[number, number]>) colonne(b, x, z, K.h - 0.5, 1.0);
    // tables, chaises
    for (const [x, z] of TABLES_R) {
      const bg = tableRonde(b, L, [x, 0, z], 2.4, true);
      bougies.push([x, bg[1], z]);
      for (let k = 0; k < 4; k++) {
        const a = k * PI / 2 + 0.4;
        if (x === 0 && z === 5 && k === 3) continue;
        chaise(b, [x + Math.sin(a) * 3.3, 0, z + Math.cos(a) * 3.3], a + PI);
      }
    }
    // table du fond : ses trois chaises + la chaise haute
    tableRonde(b, L, TABLE_FOND, 2.4, true);
    bougies.push([TABLE_FOND[0], 2.9, TABLE_FOND[2]]);
    chaise(b, [-3.3, 0, -18], -PI / 2, C.vert);
    chaise(b, [3.3, 0, -18], PI / 2, C.vert);
    chaise(b, [0, 0, -14.7], PI, C.vert);
    // lustres
    for (const p of [[-13.5, 11.6, -4], [13.5, 11.6, -4], [0, 11.6, -14], [0, 11.6, 6]] as V3[]) lustres.push(...lustre(b, L, [p[0], p[1] + 3.1, p[2]], 1.2));
    for (const z of [-14, -2, 10]) {
      appliques.push(applique(b, L, [K.x0 + 0.6, 8.0, z], PI / 2));
      appliques.push(applique(b, L, [K.x1 - 0.6, 8.0, z + 4], -PI / 2));
    }
    plante(b, [-24, 0, 16]);
    plante(b, [24, 0, 16]);
  });
  return { lustres: lustres.map((p) => re(p[0], p[1], p[2])), bougies: bougies.map((p) => re(p[0], p[1], p[2])), appliques: appliques.map((p) => re(p[0], p[1], p[2])) };
}
/** Chaise haute d'enfant (bois clair, plateau, repose-pieds), repère local : l'enfant fait face à +z. Dessinée par Decor (hors zone fixe). */

// ================================================================== COULOIR + CHAMBRE 31
export const COULOIR_K = { x0: -3.5, x1: 3.5, z0: -30, z1: 40, h: 7 };
export const PORTE31 = { x: 0, z: -30, l: 1.4, h: 5.2 };
export const CH = { x0: -11, x1: 11, z0: -54, z1: -30.6, h: 10 };
export const FENETRE31 = { x0: -4.4, x1: 4.4, y0: 2.8, y1: 8.6, z: -54 };
export const LIT = { x0: -10.4, x1: -3.5, z0: -47.8, z1: -43.4, h: 1.3 };
export const OREILLER = { x: -9.3, y: 1.62, z: -45.6 };
export const BERCEAU = { x0: 4.8, x1: 8.6, z0: -51.6, z1: -47.6 };
export const BANC = { x0: -3.0, x1: -1.4, z0: -47.6, z1: -43.6, h: 1.4 };
export type DonneesCouloir = { appliques: V3[]; lampes: V3[]; lustre: V3 };
function couloir(b: Batisseur, L: Batisseur, B: Batisseur, BL: Batisseur): DonneesCouloir {
  const K = COULOIR_K;
  const appliques: V3[] = [];
  const lampes: V3[] = [];
  dans2([b, L], COULOIR, () => {
    ext(b, K.x0 - 1, K.x1 + 1, -0.4, 0, K.z0 - 1, K.z1 + 1, "#1A0E10");
    // murs : soubassement noyer, tenture vert bouteille, pilastres dorés
    for (const [x0, x1] of [[K.x0 - 1, K.x0], [K.x1, K.x1 + 1]] as Array<[number, number]>) ext(b, x0, x1, 0, K.h + 1, K.z0, K.z1, C.vertF);
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z1, K.z1 + 1, C.vertF);
    ext(b, K.x0 - 1, K.x1 + 1, K.h, K.h + 1, K.z0 - 1, K.z1 + 1, "#241410");
    // plafond : corniche et caissons
    for (const x of [K.x0, K.x1 - 0.6]) ext(b, x, x + 0.6, K.h - 0.8, K.h, K.z0, K.z1, C.or);
    for (let z = K.z0 + 4; z < K.z1; z += 8) ext(b, K.x0, K.x1, K.h - 0.6, K.h, z - 0.3, z + 0.3, C.orF);
    ext(L, K.x0 + 0.6, K.x0 + 1.0, K.h - 0.82, K.h - 0.7, K.z0 + 0.6, K.z1 - 0.6, C.ambre, 0.9);
    ext(L, K.x1 - 1.0, K.x1 - 0.6, K.h - 0.82, K.h - 0.7, K.z0 + 0.6, K.z1 - 0.6, C.ambre, 0.9);
    for (const sx of [-1, 1]) {
      const xw = sx < 0 ? K.x0 : K.x1;
      ext(b, sx < 0 ? xw : xw - 0.35, sx < 0 ? xw + 0.35 : xw, 0, 2.6, K.z0, K.z1, C.noyer);
      ext(b, sx < 0 ? xw : xw - 0.45, sx < 0 ? xw + 0.45 : xw, 2.6, 2.8, K.z0, K.z1, C.or);
      ext(b, sx < 0 ? xw : xw - 0.2, sx < 0 ? xw + 0.2 : xw, 0, 0.5, K.z0, K.z1, C.noyerF);
      // portes des chambres (encadrement en gradins + battant), tous les 9 unités
      for (let z = K.z1 - 5; z > K.z0 + 6; z -= 9) {
        const x0 = sx < 0 ? xw : xw - 0.5;
        const x1 = sx < 0 ? xw + 0.5 : xw;
        ext(b, x0, x1, 0, 5.5, z - 1.7, z + 1.7, C.or);
        ext(b, x0, x1 + (sx < 0 ? 0.08 : -0.08), 0, 5.2, z - 1.4, z + 1.4, C.noyerC);
        ext(b, sx < 0 ? xw + 0.45 : xw - 0.55, sx < 0 ? xw + 0.55 : xw - 0.45, 0.4, 4.7, z - 1.1, z + 1.1, C.noyer);
        ext(b, sx < 0 ? xw + 0.5 : xw - 0.7, sx < 0 ? xw + 0.7 : xw - 0.5, 2.3, 2.6, z + 0.9, z + 1.2, C.or);
        // applique entre deux portes
        const za = z - 4.5;
        if (za > K.z0 + 3) appliques.push(applique(b, L, [sx < 0 ? xw + 0.1 : xw - 0.1, 4.4, za], sx < 0 ? PI / 2 : -PI / 2));
      }
    }
    // bout du couloir : mur avec l'ouverture de la porte 31 (encadrement doré en gradins)
    ext(b, K.x0 - 0.5, -PORTE31.l, 0, K.h + 1, K.z0 - 0.6, K.z0, C.vertF);
    ext(b, PORTE31.l, K.x1 + 0.5, 0, K.h + 1, K.z0 - 0.6, K.z0, C.vertF);
    ext(b, -PORTE31.l, PORTE31.l, PORTE31.h, K.h + 1, K.z0 - 0.6, K.z0, C.vertF);
    for (let k = 0; k < 3; k++) {
      const e = 0.2 + k * 0.28;
      ext(b, -PORTE31.l - e, -PORTE31.l - e + 0.28, 0, PORTE31.h + e, K.z0 - 0.02 - 0.0, K.z0 + 0.1 + k * 0.1, k === 1 ? C.orF : C.or);
      ext(b, PORTE31.l + e - 0.28, PORTE31.l + e, 0, PORTE31.h + e, K.z0 - 0.0, K.z0 + 0.1 + k * 0.1, k === 1 ? C.orF : C.or);
      ext(b, -PORTE31.l - e, PORTE31.l + e, PORTE31.h + e - 0.28, PORTE31.h + e, K.z0, K.z0 + 0.1 + k * 0.1, k === 1 ? C.orF : C.or);
    }
    // petite console sous un tableau, vase, deux appliques de part et d'autre de la porte 31
    ext(b, -1.3, 1.3, 0, 2.3, K.z0 + 0.1, K.z0 + 0.7, C.noyerF);
    appliques.push(applique(b, L, [-2.6, 4.8, K.z0 + 0.08], 0), applique(b, L, [2.6, 4.8, K.z0 + 0.08], 0));
    // seuil lumineux (rayon qui passe sous la porte)
    ext(b, -PORTE31.l, PORTE31.l, 0, 0.02, K.z0 - 0.6, K.z0 + 0.3, C.noyerF);
  });
  // ---------------- chambre 31 (derrière la porte)
  const R = CH;
  dans2([B, BL], COULOIR, () => {
    ext(B, R.x0 - 1, R.x1 + 1, -0.4, 0, R.z0 - 1, R.z1 + 0.6, "#2A1810");
    ext(B, R.x0 - 1, R.x0, 0, R.h + 1, R.z0 - 1, R.z1 + 0.6, "#D9C9A0");
    ext(B, R.x1, R.x1 + 1, 0, R.h + 1, R.z0 - 1, R.z1 + 0.6, "#D9C9A0");
    ext(B, R.x0, R.x1, 0, R.h + 1, R.z0 - 1, R.z0, "#D9C9A0");
    ext(B, R.x0, R.x1, R.h, R.h + 1, R.z0 - 1, R.z1 + 0.6, "#C8B98C");
    ext(B, R.x0, -PORTE31.l - 0.5, 0, R.h, R.z1 - 0.2, R.z1 + 0.0, "#D9C9A0");
    ext(B, PORTE31.l + 0.5, R.x1, 0, R.h, R.z1 - 0.2, R.z1 + 0.0, "#D9C9A0");
    ext(B, -PORTE31.l - 0.5, PORTE31.l + 0.5, PORTE31.h + 0.4, R.h, R.z1 - 0.2, R.z1, "#D9C9A0");
    // plinthes, corniche, moulures dorées
    for (const [x0, x1, z0, z1] of [[R.x0, R.x0 + 0.35, R.z0, R.z1], [R.x1 - 0.35, R.x1, R.z0, R.z1], [R.x0, R.x1, R.z0, R.z0 + 0.35]] as Array<[number, number, number, number]>) ext(B, x0, x1, 0, 0.9, z0, z1, C.noyerC);
    ext(B, R.x0, R.x1, R.h - 0.7, R.h, R.z0, R.z0 + 0.6, C.or);
    ext(B, R.x0, R.x0 + 0.6, R.h - 0.7, R.h, R.z0, R.z1, C.or);
    ext(B, R.x1 - 0.6, R.x1, R.h - 0.7, R.h, R.z0, R.z1, C.or);
    // fenêtre (verre posé par Decor) : cadre doré, traverses, appui, rideaux
    const F = FENETRE31;
    ext(B, F.x0 - 0.5, F.x0, F.y0 - 0.5, F.y1 + 0.5, F.z, F.z + 0.5, C.or);
    ext(B, F.x1, F.x1 + 0.5, F.y0 - 0.5, F.y1 + 0.5, F.z, F.z + 0.5, C.or);
    ext(B, F.x0 - 0.5, F.x1 + 0.5, F.y1, F.y1 + 0.5, F.z, F.z + 0.5, C.or);
    ext(B, F.x0 - 0.9, F.x1 + 0.9, F.y0 - 0.6, F.y0 - 0.3, F.z, F.z + 1.2, C.noyerC);
    ext(B, -0.1, 0.1, F.y0, F.y1, F.z + 0.05, F.z + 0.25, C.orF);
    ext(B, F.x0, F.x1, 5.6, 5.75, F.z + 0.05, F.z + 0.25, C.orF);
    for (const s of [-1, 1]) {
      ext(B, s * 5.9 - 0.9, s * 5.9 + 0.9, 0.2, F.y1 + 1.2, F.z + 0.5, F.z + 1.5, C.bordeaux);
      for (let k = 0; k < 4; k++) ext(B, s * 5.9 - 0.9 + k * 0.45, s * 5.9 - 0.9 + k * 0.45 + 0.12, 0.2, F.y1 + 1.2, F.z + 1.5, F.z + 1.8, C.bordeauxF);
    }
    ext(B, F.x0 - 1.4, F.x1 + 1.4, F.y1 + 0.8, F.y1 + 1.2, F.z + 0.4, F.z + 1.8, C.or);
    // lit : sommier, matelas, draps, tête de lit dorée à gradins, oreiller
    const l = LIT;
    ext(B, l.x0 - 0.3, l.x0 + 0.2, 0, l.h + 3.3, l.z0 - 0.1, l.z1 + 0.1, C.noyerC);
    ext(B, l.x0 - 0.3, l.x0 + 0.2, l.h + 3.3, l.h + 3.6, l.z0 - 0.15, l.z1 + 0.15, C.or);
    ext(B, l.x0 - 0.5, l.x0 - 0.2, l.h + 1.2, l.h + 2.6, l.z0 + 0.4, l.z1 - 0.4, C.orF);
    ext(B, l.x1 - 0.2, l.x1 + 0.1, 0, l.h + 1.0, l.z0 - 0.1, l.z1 + 0.1, C.noyerC);
    ext(B, l.x0, l.x1, 0.35, 0.95, l.z0, l.z1, C.noyer);
    ext(B, l.x0 + 0.05, l.x1 - 0.1, 0.95, l.h, l.z0 + 0.05, l.z1 - 0.05, "#F1EAD6");
    ext(B, l.x0 + 2.4, l.x1 - 0.05, l.h, l.h + 0.1, l.z0 + 0.02, l.z1 - 0.02, "#F4EEDC");
    ext(B, l.x0 + 2.4, l.x1 - 0.05, l.h, l.h + 0.3, l.z1 - 0.4, l.z1 + 0.02, "#DDD2B4");
    ext(B, l.x0 + 0.3, l.x0 + 2.4, l.h, l.h + 0.12, l.z0 + 0.1, l.z1 - 0.1, "#F7F2E4");
    ext(B, OREILLER.x - 1.0, OREILLER.x + 1.0, l.h, OREILLER.y - 0.1, OREILLER.z - 1.3, OREILLER.z + 1.3, "#FBF7EC");
    ext(B, l.x0 + 2.6, l.x0 + 3.5, 0.95, l.h + 0.04, l.z0 - 0.05, l.z1 + 0.05, C.bordeauxC);
    // table de chevet et lampe
    ext(B, -10.5, -8.4, 0, 2.3, -51.2, -49.0, C.noyerC);
    ext(B, -10.7, -8.2, 2.3, 2.45, -51.4, -48.8, C.or);
    ext(B, -9.9, -9.0, 1.0, 1.9, -51.0, -49.2, C.noyerF);
    // banc au pied du lit, tablier plié dessus
    const bn = BANC;
    ext(B, bn.x0, bn.x1, bn.h - 0.4, bn.h, bn.z0, bn.z1, C.bordeaux);
    for (const dx of [bn.x0 + 0.2, bn.x1 - 0.2]) for (const dz of [bn.z0 + 0.2, bn.z1 - 0.2]) ext(B, dx - 0.1, dx + 0.1, 0, bn.h - 0.4, dz - 0.1, dz + 0.1, C.or);
    // berceau en bois clair : cadre, barreaux, matelas, couverture
    const c = BERCEAU;
    const hb = 3.0;
    for (const dx of [c.x0, c.x1]) for (const dz of [c.z0, c.z1]) ext(B, dx - 0.14, dx + 0.14, 0, hb + 0.4, dz - 0.14, dz + 0.14, "#C9A878");
    ext(B, c.x0 - 0.1, c.x1 + 0.1, 0.9, 1.15, c.z0 - 0.1, c.z1 + 0.1, "#B58E5C");
    ext(B, c.x0 + 0.1, c.x1 - 0.1, 1.15, 1.7, c.z0 + 0.1, c.z1 - 0.1, "#F4EDDA");
    ext(B, c.x0 + 0.1, c.x1 - 0.1, 1.7, 1.8, c.z0 + 1.4, c.z1 - 0.1, "#BFD0E6");
    ext(B, c.x0 - 0.1, c.x1 + 0.1, hb, hb + 0.2, c.z0 - 0.1, c.z0 + 0.1, "#C9A878");
    ext(B, c.x0 - 0.1, c.x1 + 0.1, hb, hb + 0.2, c.z1 - 0.1, c.z1 + 0.1, "#C9A878");
    ext(B, c.x0 - 0.1, c.x0 + 0.1, hb, hb + 0.2, c.z0, c.z1, "#C9A878");
    ext(B, c.x1 - 0.1, c.x1 + 0.1, hb, hb + 0.2, c.z0, c.z1, "#C9A878");
    for (let k = 0; k < 9; k++) {
      const x = c.x0 + 0.3 + (k * (c.x1 - c.x0 - 0.6)) / 8;
      ext(B, x - 0.05, x + 0.05, 1.15, hb, c.z0 - 0.04, c.z0 + 0.04, "#C9A878");
      ext(B, x - 0.05, x + 0.05, 1.15, hb, c.z1 - 0.04, c.z1 + 0.04, "#C9A878");
    }
    for (let k = 0; k < 7; k++) {
      const z = c.z0 + 0.4 + (k * (c.z1 - c.z0 - 0.8)) / 6;
      ext(B, c.x0 - 0.04, c.x0 + 0.04, 1.15, hb, z - 0.05, z + 0.05, "#C9A878");
      ext(B, c.x1 - 0.04, c.x1 + 0.04, 1.15, hb, z - 0.05, z + 0.05, "#C9A878");
    }
    // armoire à droite, commode, fauteuil, tapis (texture), lampadaire
    ext(B, 9.2, 10.9, 0, 8.4, -44.0, -38.0, C.noyerC);
    ext(B, 9.0, 9.3, 0.4, 8.0, -44.0, -38.0, C.noyer);
    ext(B, 9.0, 9.2, 3.6, 4.4, -41.4, -40.6, C.or);
    ext(B, 9.0, 11, 8.4, 8.9, -44.4, -37.6, C.or);
    ext(B, 9.4, 10.9, 0, 3.3, -51.4, -46.6, C.noyerF);
    ext(B, 9.2, 11.0, 3.3, 3.5, -51.6, -46.4, C.or);
    fauteuil(B, [5.5, 0, -40.5], PI * 0.85, C.bordeaux, 1.3);
    plante(B, [-9.5, 0, -33.2], 3.0);
  });
  // lumières émissives de la chambre
  dans2([BL], COULOIR, () => {
    ext(BL, -9.7, -9.0, 2.45, 3.2, -50.6, -49.6, C.ambreC, 1);
    ext(BL, R.x0 + 0.7, R.x1 - 0.7, R.h - 0.85, R.h - 0.7, R.z0 + 0.7, R.z0 + 1.1, C.ambre, 0.9);
    ext(BL, R.x0 + 0.7, R.x0 + 1.1, R.h - 0.85, R.h - 0.7, R.z0 + 0.7, R.z1 - 0.5, C.ambre, 0.9);
    ext(BL, R.x1 - 1.1, R.x1 - 0.7, R.h - 0.85, R.h - 0.7, R.z0 + 0.7, R.z1 - 0.5, C.ambre, 0.9);
  });
  lampes.push(co(-9.35, 3.0, -50.1));
  return { appliques: appliques.map((p) => co(p[0], p[1], p[2])), lampes, lustre: co(0, 8.2, -42) };
}

// ================================================================== CABINE
export const CAB = { x0: -4, x1: 4, z0: -4.2, z1: 4.2, h: 8.6 };
export type DonneesCabine = { lampe: V3 };
function cabine(b: Batisseur, L: Batisseur): DonneesCabine {
  const K = CAB;
  dans2([b, L], CABINE, () => {
    // plancher marqueté, plafond, murs en panneaux de noyer, miroir au fond
    ext(b, K.x0 - 0.6, K.x1 + 0.6, -0.4, 0, K.z0 - 0.6, K.z1 + 0.3, C.noyerF);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) ext(b, K.x0 + i, K.x0 + i + 1, 0, 0.04, K.z0 + j * 1.05, K.z0 + (j + 1) * 1.05, (i + j) % 2 ? C.marbreB : C.marbreN);
    ext(b, K.x0, K.x1, 0, 0.35, K.z0, K.z1, C.noyerF);
    ext(b, K.x0 - 0.6, K.x1 + 0.6, K.h, K.h + 0.6, K.z0 - 0.6, K.z1 + 0.6, C.noyerF);
    for (const x of [K.x0 - 0.6, K.x1]) ext(b, x, x + 0.6, 0, K.h + 0.6, K.z0 - 0.6, K.z1 + 0.3, C.noyer);
    ext(b, K.x0, K.x1, 0, K.h + 0.6, K.z0 - 0.6, K.z0, C.noyer);
    for (const x of [K.x0, K.x1 - 0.3]) ext(b, x, x + 0.3, 0.35, 5.6, K.z0, K.z1, C.noyerC);
    for (const x of [K.x0, K.x1 - 0.42]) ext(b, x, x + 0.42, 5.6, 5.8, K.z0, K.z1, C.or);
    ext(b, K.x0, K.x1, 0.35, 5.6, K.z0, K.z0 + 0.3, C.noyerC);
    ext(b, -3.0, 3.0, 0.9, 5.4, K.z0 + 0.3, K.z0 + 0.4, C.or);
    ext(L, -2.8, 2.8, 1.1, 5.2, K.z0 + 0.4, K.z0 + 0.46, "#7B8796", 0.62);
    ext(b, -0.06, 0.06, 1.1, 5.2, K.z0 + 0.44, K.z0 + 0.5, C.orF);
    // frise haute lumineuse, plafonnier
    ext(L, K.x0 + 0.4, K.x1 - 0.4, 6.7, 6.95, K.z0 + 0.35, K.z1 - 0.2, C.ambre, 0.85);
    b.cylindre([0, K.h - 1.0, 0], 1.7, 0.9, C.or, 10, 1.0);
    ext(L, -1.2, 1.2, K.h - 1.15, K.h - 0.9, -1.2, 1.2, C.ambreC, 1);
    // panneau de commande sur le mur de droite : plaque dorée (texture et boutons par Decor)
    ext(b, K.x1 - 0.4, K.x1 - 0.3, 0.9, 3.7, 1.55, 3.05, C.or);
    // portes : cadre de la grille, seuil
    ext(b, K.x0, K.x1, 0, 0.12, K.z1, K.z1 + 0.5, C.or);
    ext(b, K.x0 - 0.1, K.x0 + 0.5, 0, K.h, K.z1 - 0.2, K.z1 + 0.3, C.orF);
    ext(b, K.x1 - 0.5, K.x1 + 0.1, 0, K.h, K.z1 - 0.2, K.z1 + 0.3, C.orF);
    ext(b, K.x0, K.x1, K.h - 0.9, K.h, K.z1 - 0.2, K.z1 + 0.3, C.orF);
    // gaine : parois en béton, chaînes de câbles, repères d'étage (animés par Decor)
    ext(b, K.x0 - 3, K.x1 + 3, 0, 40, 13, 14, "#171720");
    ext(b, K.x0 - 3, K.x0 - 2, 0, 40, K.z1, 14, "#1B1B26");
    ext(b, K.x1 + 2, K.x1 + 3, 0, 40, K.z1, 14, "#1B1B26");
    ext(b, K.x0 - 3, K.x1 + 3, -0.4, 0, K.z1, 14, "#0A0A10");
  });
  return { lampe: ca(0, 7.2, 0) };
}

// ================================================================== CAVE
export const CAVE_K = { x0: -20, x1: 20, z0: -26, z1: 16, h: 8 };
export const CLASSEUR_OUVERT = { x: -4.4, z: -24.4 };
export const FICHE_POS: V3 = cv(-4.4, 3.6, -15.4);
export const ASC_CAVE: V3 = cv(19, 0, -3.5);
export type DonneesCave = { ampoules: V3[] };
function cave(b: Batisseur, L: Batisseur): DonneesCave {
  const K = CAVE_K;
  dans2([b, L], CAVE, () => {
    ext(b, K.x0 - 1, K.x1 + 1, -0.4, 0, K.z0 - 1, K.z1 + 1, "#2A2926");
    for (let i = 0; i < 10; i++) for (let j = 0; j < 7; j++) {
      const k = i * 7 + j;
      ext(b, K.x0 + i * 4, K.x0 + i * 4 + 3.92, 0, 0.04, K.z0 + j * 6, K.z0 + j * 6 + 5.92, k % 3 ? "#3A3833" : "#34322E");
    }
    // murs en briques (bandes), voûte basse, tuyaux
    const mur = [C.carton, "#8C7A5A"];
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z0 - 1, K.z0, "#4B433A");
    ext(b, K.x0 - 1, K.x1 + 1, 0, K.h + 1, K.z1, K.z1 + 1, "#4B433A");
    ext(b, K.x0 - 1, K.x0, 0, K.h + 1, K.z0, K.z1, "#4B433A");
    ext(b, K.x1, K.x1 + 1, 0, K.h + 1, K.z0, -6.0, "#4B433A");
    ext(b, K.x1, K.x1 + 1, 0, K.h + 1, -1.0, K.z1, "#4B433A");
    ext(b, K.x1, K.x1 + 1, 6.2, K.h + 1, -6.0, -1.0, "#4B433A");
    ext(b, K.x0 - 1, K.x1 + 1, K.h, K.h + 1, K.z0 - 1, K.z1 + 1, "#2C2823");
    for (let y = 0.8; y < K.h; y += 1.6) {
      ext(b, K.x0, K.x1, y, y + 0.1, K.z0, K.z0 + 0.1, "#3A332B");
      ext(b, K.x0, K.x0 + 0.1, y, y + 0.1, K.z0, K.z1, "#3A332B");
    }
    for (let x = K.x0 + 6; x < K.x1; x += 8) ext(b, x - 0.5, x + 0.5, K.h - 1.2, K.h, K.z0, K.z1, "#3A332B");
    for (const [y, z, c] of [[K.h - 1.5, -12, "#6E5A3A"], [K.h - 2.1, -4, "#4F5D56"], [K.h - 1.9, 6, "#6E5A3A"]] as Array<[number, number, string]>) {
      b.boite([0, y, z], [40, 0.5, 0.5], c);
      for (let x = -16; x <= 16; x += 8) ext(b, x - 0.12, x + 0.12, y, K.h, z - 0.12, z + 0.12, "#2E2924");
    }
    // classeurs au fond (9), l'un d'eux au tiroir ouvert (3e tiroir en partant du bas, sorti de 1,7)
    for (let i = 0; i < 9; i++) {
      const x = -17.6 + i * 4.4;
      if (Math.abs(x - CLASSEUR_OUVERT.x) < 0.3) continue;
      classeur(b, x, K.z0 + 1.2, 0, 4, i % 2 ? C.acier : C.acierF);
    }
    classeur(b, CLASSEUR_OUVERT.x, K.z0 + 1.2, 0, 4, C.acier, 2);
    const tx = CLASSEUR_OUVERT.x;
    const z0 = K.z0 + 2.3;
    const yo = 0.15 + 2 * ((3.8 - 0.3) / 4);
    ext(b, tx - 1.9, tx + 1.9, yo + 0.1, yo + 0.2, z0 - 2.0, z0 + 1.65, C.acierF);
    ext(b, tx - 1.9, tx + 1.9, yo + 0.1, yo + 0.8, z0 + 1.55, z0 + 1.7, C.acier);
    ext(b, tx - 1.9, tx - 1.75, yo + 0.1, yo + 0.8, z0 - 2.0, z0 + 1.7, C.acier);
    ext(b, tx + 1.75, tx + 1.9, yo + 0.1, yo + 0.8, z0 - 2.0, z0 + 1.7, C.acier);
    ext(b, tx - 0.6, tx + 0.6, yo + 0.4, yo + 0.52, z0 + 1.7, z0 + 1.82, C.orF);
    for (let k = 0; k < 10; k++) ext(b, tx - 1.6 + k * 0.33, tx - 1.4 + k * 0.33, yo + 0.2, yo + 1.1 + (k % 3) * 0.14, z0 - 1.6, z0 + 1.3, k % 2 ? "#E8D9A8" : "#CDB77C");
    // étagères d'archives sur la gauche : cartons étiquetés
    for (const z of [-18, -8, 2]) {
      for (let r = 0; r < 4; r++) {
        ext(b, K.x0 + 0.1, K.x0 + 2.6, 1.0 + r * 1.7, 1.1 + r * 1.7, z - 3.2, z + 3.2, C.noyerF);
        for (let k = 0; k < 5; k++) ext(b, K.x0 + 0.3, K.x0 + 2.4, 1.1 + r * 1.7, 2.5 + r * 1.7 - (k % 2) * 0.2, z - 3.0 + k * 1.25, z - 2.0 + k * 1.25, k % 2 ? C.carton : "#9A8458");
      }
      ext(b, K.x0 + 0.1, K.x0 + 0.3, 0, 7.4, z - 3.3, z - 3.1, C.noyerF);
      ext(b, K.x0 + 0.1, K.x0 + 0.3, 0, 7.4, z + 3.1, z + 3.3, C.noyerF);
    }
    // bureau en bois avec lampe, caisses empilées, seau et balai, alcôve de l'ascenseur
    ext(b, 6.5, 12.5, 2.4, 2.6, -22.4, -19.2, C.noyerC);
    for (const dx of [6.7, 12.3]) ext(b, dx - 0.12, dx + 0.12, 0, 2.4, -22.3, -19.3, C.noyerF);
    ext(b, 7.0, 9.4, 0.2, 2.4, -22.3, -20.6, C.noyerF);
    ext(b, 10.5, 12.0, 2.6, 2.75, -21.8, -20.4, "#E8D9A8");
    for (let k = 0; k < 4; k++) ext(b, 9.0 + (k % 2) * 3.3, 12.4 + (k % 2) * 3.3, 0, 2.2 + (k > 1 ? 2.2 : 0), -3.4 + 0 * k, -3.4, C.carton);
    for (const [x, z, n] of [[14.5, -16, 3], [15.2, -12.5, 2], [-14, 10, 3]] as Array<[number, number, number]>) {
      for (let k = 0; k < n; k++) ext(b, x - 1.5, x + 1.5, k * 2.0, k * 2.0 + 2.0, z - 1.5 + (k % 2) * 0.3, z + 1.5 + (k % 2) * 0.3, k % 2 ? C.carton : "#9A8458");
    }
    ext(b, K.x1 - 0.5, K.x1, 0, 6.2, -6.2, -5.7, C.or);
    ext(b, K.x1 - 0.5, K.x1, 0, 6.2, -1.3, -0.8, C.or);
    ext(b, K.x1 - 0.5, K.x1, 6.2, 6.7, -6.2, -0.8, C.or);
    ext(b, K.x1 - 0.1, K.x1 + 5.5, 0, 6.2, -6.0, -1.0, C.noyerF);
    ext(L, K.x1 + 0.2, K.x1 + 5.0, 0.05, 6.0, -5.9, -5.8, "#6A5A3A", 0.6);
    ext(L, K.x1 + 1.0, K.x1 + 4.0, 5.8, 6.0, -5.5, -1.5, C.ambre, 0.8);
    // grille de la cabine (ouverte)
    for (let i = 0; i < 8; i++) ext(b, K.x1 + 0.2, K.x1 + 0.4, 0.1, 6.0, -5.9 + i * 0.12, -5.9 + i * 0.12 + 0.07, C.orF);
  });
  const ampoules: V3[] = [cv(-4, 6.6, -14), cv(8, 7.0, 2), cv(-12, 6.9, -4)];
  dans2([b, L], CAVE, () => {
    for (const p of ampoules) {
      ext(b, p[0] - CAVE[0] - 0.04, p[0] - CAVE[0] + 0.04, p[1], 8, p[2] - CAVE[2] - 0.04, p[2] - CAVE[2] + 0.04, "#1A1713");
      ext(L, p[0] - CAVE[0] - 0.22, p[0] - CAVE[0] + 0.22, p[1] - 0.5, p[1] + 0.05, p[2] - CAVE[2] - 0.22, p[2] - CAVE[2] + 0.22, C.ambreC, 1);
    }
  });
  return { ampoules };
}

// ================================================================== Construction
export type ZonesHotel = {
  ext: THREE.BufferGeometry; extLum: THREE.BufferGeometry;
  hall: THREE.BufferGeometry; hallLum: THREE.BufferGeometry;
  resto: THREE.BufferGeometry; restoLum: THREE.BufferGeometry;
  couloir: THREE.BufferGeometry; couloirLum: THREE.BufferGeometry;
  chambre: THREE.BufferGeometry; chambreLum: THREE.BufferGeometry;
  cabine: THREE.BufferGeometry; cabineLum: THREE.BufferGeometry;
  cave: THREE.BufferGeometry; caveLum: THREE.BufferGeometry;
  dExt: DonneesExt; dHall: DonneesHall; dResto: DonneesResto; dCouloir: DonneesCouloir; dCabine: DonneesCabine; dCave: DonneesCave;
};
export function construireHotel(): ZonesHotel {
  const E = new Batisseur(false);
  const EL = new Batisseur(false);
  const dExt = exterieur(E, EL);
  const H = new Batisseur(true);
  const HL = new Batisseur(false);
  const dHall = hall(H, HL);
  const R = new Batisseur(true);
  const RL = new Batisseur(false);
  const dResto = restaurant(R, RL);
  const Cc = new Batisseur(true);
  const CcL = new Batisseur(false);
  const Ch = new Batisseur(true);
  const ChL = new Batisseur(false);
  const dCouloir = couloir(Cc, CcL, Ch, ChL);
  const Ca = new Batisseur(true);
  const CaL = new Batisseur(false);
  const dCabine = cabine(Ca, CaL);
  const Cv = new Batisseur(true);
  const CvL = new Batisseur(false);
  const dCave = cave(Cv, CvL);
  return {
    ext: E.construire(), extLum: EL.construire(),
    hall: H.construire(), hallLum: HL.construire(),
    resto: R.construire(), restoLum: RL.construire(),
    couloir: Cc.construire(), couloirLum: CcL.construire(),
    chambre: Ch.construire(), chambreLum: ChL.construire(),
    cabine: Ca.construire(), cabineLum: CaL.construire(),
    cave: Cv.construire(), caveLum: CvL.construire(),
    dExt, dHall, dResto, dCouloir, dCabine, dCave,
  };
}

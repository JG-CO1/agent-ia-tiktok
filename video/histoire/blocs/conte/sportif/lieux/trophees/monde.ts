/**
 * Lieu « trophees » — sept décors indépendants, posés très loin les uns des autres (décalage en x : voir OFFS) ; Decor.tsx n'affiche que celui où se trouve la caméra.
 *   draft    cérémonie de la draft 1984 : scène, rideaux, trois pupitres numérotés 1 – 2 – 3, public en silhouettes (aucun logo, aucun nom)
 *   salle    salle des trophées (douze objets en six paires sur six socles, rangées de pastilles du palmarès), tapis rouge, colonnes
 *   hof      salle de cérémonie du Hall of Fame 2009 : rideau rouge qui s'ouvre, grande plaque de bronze SANS nom lisible, public assis
 *   urbain, plage, neige, toit   quatre terrains de quartier du monde entier (héritage : enfants qui tirent au panier)
 * Un adulte (échelle 1) mesure ≈ 2,9 ; un enfant ≈ 2,2. +y = haut.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

export const OFFS = { draft: 0, salle: 400, hof: 800, urbain: 1200, plage: 1600, neige: 2000, toit: 2400 } as const;
export type Decor = keyof typeof OFFS;
/** Décor de la caméra (d'après sa position en x). */
export const decorDe = (x: number): Decor => {
  const k = Math.round(x / 400);
  return (Object.keys(OFFS) as Decor[])[Math.max(0, Math.min(6, k))];
};

export const C = {
  or: "#E5B53A",
  orS: "#B8862A",
  orC: "#F3D77A",
  nuit: "#0E1636",
  marine: "#1B2A66",
  rouge: "#7A1620",
  rougeC: "#B5222E",
  bois: "#3A2A24",
  boisC: "#6A4A34",
};
const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
const cyl = new THREE.CylinderGeometry(1, 1, 1, 24).toNonIndexed();
function disque(b: Batisseur, p: V3, r: number, ep: number, c: string, axe: "x" | "z" | "y", lum = 1) {
  const q = new THREE.Quaternion();
  if (axe === "x") q.setFromEuler(new THREE.Euler(0, 0, Math.PI / 2));
  if (axe === "z") q.setFromEuler(new THREE.Euler(Math.PI / 2, 0, 0));
  b.geo(cyl, c, new THREE.Matrix4().compose(new THREE.Vector3(...p), q, new THREE.Vector3(r, ep, r)), lum);
}

// ================================================================== DRAFT 1984
export const PUPITRES: V3[] = [[-9.5, 0.95, -3], [0, 0.95, -3], [9.5, 0.95, -3]];
export const PERSO_DRAFT_Z = -5.2;
export const Y_SCENE = 1.0;
export type ZonesDraft = { salle: THREE.BufferGeometry; public: THREE.BufferGeometry; pupitres: THREE.BufferGeometry; rideaux: THREE.BufferGeometry; rampe: THREE.BufferGeometry };
export function construireDraft(): ZonesDraft {
  const s = new Batisseur(true);
  const pu = new Batisseur(true);
  const pb = new Batisseur(true);
  const ri = new Batisseur(true);
  const ra = new Batisseur(true);
  // sol : moquette sombre, scène surélevée avec tapis rouge
  bx(s, -60, 60, -0.6, 0, -30, 50, "#0F1430");
  bx(s, -22, 22, 0, 0.9, -13, 2.5, C.bois);
  bx(s, -22, 22, 0.9, 0.95, -13, 2.5, "#2B1F1B");
  bx(s, -20, 20, 0.95, 1.0, -11, 1.0, C.rouge);
  for (let i = 0; i < 6; i++) bx(s, -20 + i * 7.5, -20 + i * 7.5 + 0.2, 0.95, 1.01, -11, 1.0, "#5E1019");
  bx(s, -22.2, 22.2, 0.9, 1.05, 2.5, 2.9, C.or);
  // fond : rideaux marine et bordeaux, grand panneau central (l'année s'y affiche, dynamique)
  for (let i = 0; i < 14; i++) {
    const x = -33 + i * 4.8;
    bx(ri, x, x + 4.6, 0, 26, -14.6, -13.4, i % 2 ? "#141C48" : "#5A1220", 0.85 + alea(i) * 0.25);
  }
  bx(s, -12, 12, 11.4, 19.6, -13.3, -13.0, "#080B22");
  bx(s, -12.3, 12.3, 11.1, 11.4, -13.3, -12.95, C.or);
  bx(s, -12.3, 12.3, 19.6, 19.9, -13.3, -12.95, C.or);
  bx(s, -12.3, -12, 11.1, 19.9, -13.3, -12.95, C.or);
  bx(s, 12, 12.3, 11.1, 19.9, -13.3, -12.95, C.or);
  // cintre de projecteurs
  bx(s, -34, 34, 25, 25.8, -12, -9.5, "#20284F");
  bx(s, -34, 34, 25, 25.8, 4, 6.5, "#20284F");
  for (let i = 0; i < 9; i++) {
    const x = -32 + i * 8;
    bx(ra, x - 0.7, x + 0.7, 23.6, 25, -11.5, -10, "#FFF1CE", 1.8);
    bx(ra, x - 0.7, x + 0.7, 23.6, 25, 4.5, 6, "#FFF1CE", 1.8);
  }
  // pupitres (à hauteur de poitrine d'un adulte) : corps de bois sombre, plateau incliné ; la plaque numérotée est dynamique (Decor)
  for (const p of PUPITRES) {
    bx(pb, p[0] - 1.8, p[0] + 1.8, p[1], p[1] + 1.15, p[2] - 0.9, p[2] + 0.9, "#2A1E1A");
    bx(pb, p[0] - 1.95, p[0] + 1.95, p[1] + 1.15, p[1] + 1.38, p[2] - 1.0, p[2] + 1.0, C.or);
    bx(pb, p[0] - 0.08, p[0] + 0.08, p[1] + 1.4, p[1] + 2.1, p[2] - 0.45, p[2] - 0.37, "#59607E"); // micro
    bx(pb, p[0] - 0.14, p[0] + 0.14, p[1] + 2.05, p[1] + 2.25, p[2] - 0.5, p[2] - 0.3, "#10142A");
  }
  // public : rangées de silhouettes sombres tournées vers la scène
  let n = 0;
  for (let r = 0; r < 9; r++) {
    for (let i = 0; i < 20; i++) {
      const x = -25 + i * 2.65 + (r % 2) * 1.2;
      if (alea(r * 31 + i * 7) < 0.1) continue;
      const z = 8 + r * 2.7;
      const k = 0.7 + alea(n++) * 0.6;
      pu.boite([x, 1.3, z], [1.25, 2.6, 0.8], "#121733", undefined, k);
      pu.boite([x, 3.0, z], [0.8, 0.8, 0.8], "#1B1F3A", undefined, k);
    }
  }
  void s;
  return { salle: s.construire(), public: pu.construire(), pupitres: pb.construire(), rideaux: ri.construire(), rampe: ra.construire() };
}

// ================================================================== SALLE DES TROPHÉES
export const SOCLES_X = [-15, -9, -3, 3, 9, 15];
export const SOCLE_Z = -19;
export const SOCLE_H = 3.4;
export const PANNEAU = { c: [0, 8.8, -7] as V3, W: 16.4, H: 9.2 };
export type ZonesSalle = { salle: THREE.BufferGeometry; or: THREE.BufferGeometry; coupe: THREE.BufferGeometry; mvp: THREE.BufferGeometry; panneau: THREE.BufferGeometry };
export function construireSalle(): ZonesSalle {
  const s = new Batisseur(true);
  const g = new Batisseur(true);
  const cp = new Batisseur(true);
  const mv = new Batisseur(true);
  const pn = new Batisseur(true);
  // sol en damier sombre, tapis rouge au centre
  for (let i = 0; i < 20; i++) {
    for (let j = 0; j < 15; j++) {
      const x0 = -30 + i * 3;
      const z0 = -26 + j * 3;
      s.quad([x0, 0.01, z0], [x0, 0.01, z0 + 3], [x0 + 3, 0.01, z0 + 3], [x0 + 3, 0.01, z0], (i + j) % 2 ? "#1D2448" : "#262E59", 1);
    }
  }
  s.quad([-3.2, 0.03, -24], [-3.2, 0.03, 16], [3.2, 0.03, 16], [3.2, 0.03, -24], C.rouge, 1);
  bx(g, -3.4, -3.2, 0.03, 0.06, -24, 16, C.or);
  bx(g, 3.2, 3.4, 0.03, 0.06, -24, 16, C.or);
  // murs, plafond à caissons
  bx(s, -31, 31, 0, 22, -26, -24.6, "#101840");
  bx(s, -31.5, -30, 0, 22, -26, 16, "#121A44");
  bx(s, 30, 31.5, 0, 22, -26, 16, "#121A44");
  bx(s, -31.5, 31.5, 22, 23, -26, 16, "#0A0F2C");
  for (let i = 0; i < 7; i++) bx(s, -30 + i * 10, -29.5 + i * 10, 20.4, 22, -26, 16, "#1A2358");
  for (let j = 0; j < 5; j++) bx(s, -31, 31, 20.4, 22, -25 + j * 10, -24.5 + j * 10, "#1A2358");
  bx(g, -31, 31, 17.8, 18.2, -24.6, -24.4, C.or);
  bx(g, -31, 31, 0, 0.7, -24.6, -24.2, C.orS);
  // colonnes dorées le long des murs
  for (const sx of [-1, 1]) for (const z of [-20, -8, 4, 14]) {
    bx(s, sx * 28.6 - 0.9, sx * 28.6 + 0.9, 0, 20.4, z - 0.9, z + 0.9, "#1E2860");
    bx(g, sx * 28.6 - 1.1, sx * 28.6 + 1.1, 0, 0.6, z - 1.1, z + 1.1, C.orS);
    bx(g, sx * 28.6 - 1.1, sx * 28.6 + 1.1, 19.8, 20.4, z - 1.1, z + 1.1, C.orS);
  }
  // six niches et six socles
  for (const x of SOCLES_X) {
    bx(s, x - 2.9, x + 2.9, 0.4, 9.6, -24.5, -24.2, "#0A1030");
    bx(g, x - 3.1, x - 2.9, 0.2, 9.8, -24.5, -24.0, C.or);
    bx(g, x + 2.9, x + 3.1, 0.2, 9.8, -24.5, -24.0, C.or);
    bx(g, x - 3.1, x + 3.1, 9.6, 9.9, -24.5, -24.0, C.or);
    bx(s, x - 2.5, x + 2.5, 0, SOCLE_H, SOCLE_Z - 1.9, SOCLE_Z + 1.9, "#2B1D16");
    bx(g, x - 2.7, x + 2.7, SOCLE_H, SOCLE_H + 0.28, SOCLE_Z - 2.1, SOCLE_Z + 2.1, C.or);
    bx(g, x - 2.6, x + 2.6, SOCLE_H - 0.5, SOCLE_H - 0.4, SOCLE_Z + 1.9, SOCLE_Z + 2.0, C.orC);
  }
  // lustres : anneaux d'or sous le plafond
  for (const x of [-18, 0, 18]) for (const z of [-14, 2]) {
    g.disque([x, 18.2, z], 2.4, C.orS, 18);
    bx(g, x - 0.05, x + 0.05, 18.2, 20.4, z - 0.05, z + 0.05, C.orS);
  }
  // ---------- objets : coupe (axe y, origine au pied)
  bx(cp, -0.65, 0.65, 0, 0.3, -0.65, 0.65, "#2B1D16");
  cp.cylindre([0, 0.3, 0], 0.5, 0.25, C.orS, 10);
  cp.cylindre([0, 0.55, 0], 0.18, 1.0, C.or, 10);
  cp.cylindre([0, 1.55, 0], 0.4, 1.1, C.or, 14, 0.85);
  cp.cylindre([0, 2.65, 0], 0.88, 0.1, C.orC, 14);
  bx(cp, -1.12, -0.8, 1.9, 2.3, -0.08, 0.08, C.orC);
  bx(cp, 0.8, 1.12, 1.9, 2.3, -0.08, 0.08, C.orC);
  bx(cp, -1.12, -0.95, 1.5, 2.3, -0.08, 0.08, C.or);
  bx(cp, 0.95, 1.12, 1.5, 2.3, -0.08, 0.08, C.or);
  // objet « MVP des Finales » : balle dorée sur une colonne effilée
  bx(mv, -0.65, 0.65, 0, 0.3, -0.65, 0.65, "#2B1D16");
  mv.cylindre([0, 0.3, 0], 0.55, 1.5, C.orS, 12, 0.3);
  mv.boule([0, 2.55, 0], [0.8, 0.8, 0.8], C.orC, 1);
  bx(mv, -0.82, 0.82, 2.5, 2.6, -0.05, 0.05, C.orS);
  bx(mv, -0.05, 0.05, 1.75, 3.35, -0.82, 0.82, C.orS);
  // ---------- panneau du palmarès : dalle sombre sur deux pieds dorés (les cartes sont dynamiques, dans Decor)
  const P = PANNEAU;
  bx(pn, P.c[0] - P.W / 2 - 0.5, P.c[0] + P.W / 2 + 0.5, P.c[1] - P.H / 2 - 0.5, P.c[1] + P.H / 2 + 0.5, P.c[2] - 0.45, P.c[2] + 0.05, C.orS);
  bx(pn, P.c[0] - P.W / 2 - 0.2, P.c[0] + P.W / 2 + 0.2, P.c[1] - P.H / 2 - 0.2, P.c[1] + P.H / 2 + 0.2, P.c[2] - 0.5, P.c[2] + 0.1, "#0B1030");
  for (const sx of [-1, 1]) bx(pn, P.c[0] + sx * (P.W / 2 - 1.2) - 0.35, P.c[0] + sx * (P.W / 2 - 1.2) + 0.35, 0, P.c[1] - P.H / 2 - 0.5, P.c[2] - 0.4, P.c[2] + 0.0, C.orS);
  return { salle: s.construire(), or: g.construire(), coupe: cp.construire(), mvp: mv.construire(), panneau: pn.construire() };
}

// ================================================================== HALL OF FAME 2009
export type ZonesHof = { salle: THREE.BufferGeometry; or: THREE.BufferGeometry; public: THREE.BufferGeometry; rideau: THREE.BufferGeometry; plaque: THREE.BufferGeometry };
export function construireHof(): ZonesHof {
  const s = new Batisseur(true);
  const g = new Batisseur(true);
  const pu = new Batisseur(true);
  const ri = new Batisseur(true);
  const pl = new Batisseur(true);
  bx(s, -50, 50, -0.6, 0, -16, 40, "#2A1A1C");
  for (let i = 0; i < 16; i++) for (let j = 0; j < 12; j++) {
    const x0 = -24 + i * 3;
    const z0 = -14 + j * 4.5;
    s.quad([x0, 0.01, z0], [x0, 0.01, z0 + 4.5], [x0 + 3, 0.01, z0 + 4.5], [x0 + 3, 0.01, z0], (i + j) % 2 ? "#3B2622" : "#33201D", 1);
  }
  // scène, tapis rouge, marches
  bx(s, -24, 24, 0, 1.0, -14, 2, "#2A1E22");
  bx(s, -24, 24, 1.0, 1.06, -14, 2, "#4A1620");
  bx(g, -24.2, 24.2, 0.9, 1.1, 2, 2.4, C.or);
  for (let k = 0; k < 3; k++) bx(s, -5, 5, k * 0.33, k * 0.33 + 0.33, 2.4 + (2 - k) * 0.8, 3.2 + (2 - k) * 0.8, "#4A1620");
  // mur du fond, pilastres dorés, frises
  bx(s, -34, 34, 0, 26, -15.4, -14.4, "#201428");
  for (const x of [-27, -20, 20, 27]) {
    bx(g, x - 0.8, x + 0.8, 1, 24, -14.4, -13.6, C.orS);
    bx(g, x - 1.1, x + 1.1, 23, 24.4, -14.4, -13.4, C.or);
  }
  bx(g, -34, 34, 24.4, 25.2, -14.4, -13.4, C.or);
  bx(s, -34, -33, 0, 26, -15.4, 36, "#1B1124");
  bx(s, 33, 34, 0, 26, -15.4, 36, "#1B1124");
  bx(s, -34, 34, 26, 27, -15.4, 36, "#0C0814");
  // grande plaque de bronze : cadre, champ, lignes de « texte » ILLISIBLES (barres), médaillon rond (aucun nom, aucun visage)
  bx(pl, -5.2, 5.2, 3.2, 18.0, -14.1, -13.5, "#7A4E24");
  bx(pl, -4.6, 4.6, 3.8, 17.4, -13.5, -13.3, "#A87333");
  bx(pl, -4.1, 4.1, 4.3, 16.9, -13.3, -13.2, "#B98341");
  disque(pl, [0, 13.4, -13.1], 2.2, 0.16, "#8A5A2A", "z");
  disque(pl, [0, 13.4, -13.0], 1.8, 0.08, "#C8934A", "z", 1.1);
  pl.boite([0, 13.4, -12.95], [1.7, 2.1, 0.12], "#8A5A2A");
  pl.boite([0, 14.3, -12.9], [1.0, 1.0, 0.12], "#8A5A2A");
  for (let i = 0; i < 6; i++) {
    const w = 5.8 - alea(i * 3) * 2.2;
    bx(pl, -w / 2, w / 2, 9.4 - i * 0.95, 9.4 - i * 0.95 + 0.34, -13.2, -13.1, "#6E4520");
  }
  bx(pl, -2.6, 2.6, 4.4, 4.85, -13.2, -13.1, "#6E4520");
  // rideaux rouges : deux pans (dynamiques, origine au bord central)
  bx(ri, -12, 0, 0, 22, -0.5, 0.5, "#7A1620");
  for (let i = 0; i < 6; i++) bx(ri, -12 + i * 2, -11.4 + i * 2, 0, 22, 0.5, 0.75, i % 2 ? "#9A1C2A" : "#6A1019");
  // public assis (silhouettes sombres) tourné vers la scène
  let n = 0;
  for (let r = 0; r < 8; r++) for (let i = 0; i < 17; i++) {
    if (alea(r * 13 + i * 5) < 0.08) continue;
    const x = -22 + i * 2.75 + (r % 2) * 1.2;
    const z = 8 + r * 3.0;
    const k = 0.7 + alea(n++) * 0.6;
    pu.boite([x, 0.9, z], [1.4, 1.8, 0.9], "#171025", undefined, k);
    pu.boite([x, 2.5, z], [0.85, 0.85, 0.85], "#251A35", undefined, k);
    pu.boite([x, 0.4, z + 0.9], [1.5, 0.8, 0.8], "#3A1A22");
  }
  return { salle: s.construire(), or: g.construire(), public: pu.construire(), rideau: ri.construire(), plaque: pl.construire() };
}

// ================================================================== TERRAINS DE QUARTIER (héritage)
export const RIM_V: V3 = [8.3, 4.6, 0];
export const R_ANN = 0.8;
/** Panier + poteau + filet, planté en (x, 0, 0), panneau côté x+. */
function paniers(b: Batisseur, panneau = "#EEF0F4", poteau = "#59607E") {
  bx(b, 9.35, 9.55, 4.5, 7.2, -2.0, 2.0, panneau);
  bx(b, 9.3, 9.6, 4.45, 4.55, -2.05, 2.05, "#D6552A");
  bx(b, 9.2, 9.35, 5.0, 5.8, -0.8, 0.8, "#D6552A", 0.9);
  bx(b, 9.8, 10.3, 0, 7.4, -0.3, 0.3, poteau);
  bx(b, 9.4, 10.0, 6.7, 7.1, -0.2, 0.2, poteau);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    b.boite([RIM_V[0] + Math.cos(a) * R_ANN, RIM_V[1], Math.sin(a) * R_ANN], [0.3, 0.12, 0.3], "#E8601C", [0, -a, 0], 1.1);
  }
  bx(b, RIM_V[0] + R_ANN, 9.3, RIM_V[1] - 0.05, RIM_V[1] + 0.05, -0.1, 0.1, "#E8601C");
  for (let k = 0; k < 3; k++) {
    const r = R_ANN * (1 - 0.14 * (k + 1));
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + k * 0.4;
      b.boite([RIM_V[0] + Math.cos(a) * r, RIM_V[1] - 0.28 - k * 0.27, Math.sin(a) * r], [0.06, 0.3, 0.06], "#F4F4F4", undefined, 1.15);
    }
  }
}
const lignesTerrain = (b: Batisseur, c: string, y = 0.03) => {
  bx(b, -9, 9.2, y, y + 0.02, -9, -8.9, c);
  bx(b, -9, 9.2, y, y + 0.02, 8.9, 9, c);
  bx(b, -9, -8.9, y, y + 0.02, -9, 9, c);
  bx(b, 9.1, 9.2, y, y + 0.02, -9, 9, c);
  bx(b, 2.5, 9.2, y, y + 0.02, -3.3, -3.2, c);
  bx(b, 2.5, 9.2, y, y + 0.02, 3.2, 3.3, c);
  bx(b, 2.4, 2.5, y, y + 0.02, -3.3, 3.3, c);
  for (let i = 0; i <= 18; i++) {
    const a = -1.4 + (i / 18) * 2.8;
    b.boite([RIM_V[0] - Math.cos(a) * 7.0, y, Math.sin(a) * 7.0], [0.4, 0.02, 0.12], c, [0, a, 0]);
  }
};

export type ZonesVignette = { sol: THREE.BufferGeometry; decor: THREE.BufferGeometry; paniers: THREE.BufferGeometry; vif: THREE.BufferGeometry };

export function construireUrbain(): ZonesVignette {
  const s = new Batisseur(true);
  const d = new Batisseur(true);
  const p = new Batisseur(true);
  const v = new Batisseur(true);
  bx(s, -50, 50, -0.6, 0, -30, 40, "#2A2C36");
  bx(s, -9.5, 9.6, 0, 0.03, -9.5, 9.5, "#4A4E5C");
  lignesTerrain(s, "#E8E2C8");
  bx(s, -12, 12, 0, 0.05, 9.5, 14, "#6A6E7A"); // trottoir
  // façades de briques avec fenêtres éclairées
  const BR = ["#9A4A38", "#8A3F30", "#A55640", "#7E3A2E"];
  for (const [x0, x1, h, c] of [[-40, -14, 28, 0], [-14, 4, 22, 1], [4, 22, 30, 2], [22, 44, 24, 3]] as Array<[number, number, number, number]>) {
    bx(d, x0, x1, 0, h, -18, -14, BR[c]);
    for (let r = 0; r < Math.floor(h / 4.2); r++) for (let i = 0; i < Math.floor((x1 - x0) / 3.6); i++) {
      const lit = alea(c * 100 + r * 13 + i * 7) < 0.45;
      bx(d, x0 + 1.2 + i * 3.6, x0 + 2.8 + i * 3.6, 2 + r * 4.2, 3.9 + r * 4.2, -14.05, -13.9, lit ? "#FFD479" : "#2B2E45", lit ? 1.5 : 1);
    }
  }
  // mur latéral gauche couvert de grandes aplats colorés (graffiti abstrait, sans texte)
  bx(d, -17, -15.6, 0, 12, -14, 10, "#B8624A");
  const GRF = ["#2A9BB8", "#E8B93A", "#D8467F", "#6A4FD6", "#4DB86A", "#F07A2C"];
  for (let i = 0; i < 9; i++) bx(d, -15.7, -15.55, 1 + alea(i) * 5, 3 + alea(i) * 5 + 1.5, -12 + i * 2.3, -10 + i * 2.3 + alea(i + 4), GRF[i % 6]);
  // grillage à droite
  for (let i = 0; i < 14; i++) bx(d, 12.6, 12.8, 0, 9, -9.5 + i * 1.46, -9.4 + i * 1.46, "#8A90A0");
  bx(d, 12.6, 12.8, 8.9, 9.2, -9.5, 11, "#8A90A0");
  bx(d, 12.6, 12.8, 4.5, 4.6, -9.5, 11, "#8A90A0");
  // lampadaire, bouche d'incendie, poubelle
  bx(d, -11.2, -10.9, 0, 11, -9.3, -9.0, "#3A3E4E");
  bx(d, -11.6, -9.5, 10.8, 11.1, -9.4, -8.9, "#3A3E4E");
  bx(v, -11.0, -9.8, 10.55, 10.8, -9.3, -9.0, "#FFE6A8", 1.9);
  d.cylindre([11.2, 0, 11.5], 0.5, 1.3, "#C8342E", 8);
  d.cylindre([-12, 0, 11.8], 0.8, 1.9, "#4A5568", 10);
  paniers(p);
  return { sol: s.construire(), decor: d.construire(), paniers: p.construire(), vif: v.construire() };
}

export function construirePlage(): ZonesVignette {
  const s = new Batisseur(true);
  const d = new Batisseur(true);
  const p = new Batisseur(true);
  const v = new Batisseur(true);
  bx(s, -70, 70, -0.6, 0, -8, 45, "#E9D49C");
  bx(s, -9.5, 9.6, 0, 0.04, -9.5, 9.5, "#D9B878");
  lignesTerrain(s, "#FFF4D8");
  for (let i = 0; i < 40; i++) bx(s, -60 + alea(i) * 120, -59 + alea(i) * 120, 0, 0.12, -6 + alea(i + 3) * 48, -5 + alea(i + 3) * 48, "#D6BE86");
  // mer, écume, horizon
  bx(d, -200, 200, -0.5, 0.0, -90, -8, "#26A5BD");
  for (let i = 0; i < 6; i++) bx(d, -200, 200, 0.0, 0.08, -14 - i * 2.2 - alea(i) * 2, -13.5 - i * 2.2 - alea(i) * 2, "#E6F8FA");
  bx(d, -200, 200, -0.5, 0.0, -300, -90, "#1B86A8");
  // palmiers
  const palmier = (x: number, z: number, h: number, i: number) => {
    for (let k = 0; k < 6; k++) bx(d, x - 0.35 + k * 0.1, x + 0.35 + k * 0.1, k * (h / 6), (k + 1) * (h / 6), z - 0.35, z + 0.35, "#8A5E32");
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2 + i;
      d.boite([x + 0.6 + Math.cos(a) * 1.9, h - 0.2 - (k % 2) * 0.3, z + Math.sin(a) * 1.9], [3.6, 0.18, 0.9], k % 2 ? "#2E9A52" : "#3DB065", [0, -a, -0.25]);
    }
  };
  palmier(-14, -3, 9, 1);
  palmier(-18, 4, 11, 2);
  palmier(16, 6, 10, 3);
  palmier(22, -2, 12, 4);
  // cabane de plage rayée, planches de surf
  bx(d, -26, -20, 0, 4, -4, 1, "#E8E2D0");
  for (let i = 0; i < 6; i++) bx(d, -26 + i, -25 + i, 0, 4, 1, 1.1, i % 2 ? "#E8452C" : "#F4F0E0");
  bx(d, -26.6, -19.4, 4, 4.5, -4.6, 1.8, "#C8342E");
  const PL = ["#F0C531", "#2A9BB8", "#D8467F"];
  for (let i = 0; i < 3; i++) d.boite([-19 + i * 1.2, 2.2, 3.0], [0.9, 4.2, 0.14], PL[i], [0.08, 0, 0.12 * (i - 1)]);
  // parasol
  d.cylindre([14, 0, -6], 0.12, 5, "#C8C2B0", 6);
  d.cone([14, 5, -6], 3.6, 1.4, "#E8452C", 8);
  paniers(p, "#F4F4F4", "#8A5E32");
  for (let i = 0; i < 14; i++) bx(v, -17 + i * 2.4, -16.7 + i * 2.4, 6.2 - 0.9 * Math.sin((i / 13) * Math.PI), 6.5 - 0.9 * Math.sin((i / 13) * Math.PI), -3.1, -2.8, i % 2 ? "#FFE08A" : "#FF9ACB", 1.9);
  return { sol: s.construire(), decor: d.construire(), paniers: p.construire(), vif: v.construire() };
}

export function construireNeige(): ZonesVignette {
  const s = new Batisseur(true);
  const d = new Batisseur(true);
  const p = new Batisseur(true);
  const v = new Batisseur(true);
  bx(s, -80, 80, -0.6, 0, -50, 50, "#EAF0F8");
  bx(s, -9.5, 9.6, 0, 0.04, -9.5, 9.5, "#D8E2F0");
  lignesTerrain(s, "#7AA0D8");
  // collines, sapins enneigés
  for (let i = 0; i < 7; i++) d.boule([-60 + i * 22, -2, -42 - (i % 2) * 8], [22, 14, 12], i % 2 ? "#F4F8FF" : "#E4ECF8", 1);
  const sapin = (x: number, z: number, h: number) => {
    d.cylindre([x, 0, z], 0.5, 1.6, "#5A3A24", 6);
    for (let k = 0; k < 4; k++) {
      d.cone([x, 1.2 + k * h * 0.22, z], 2.6 - k * 0.5, h * 0.34, "#1F4F3E", 7);
      d.cone([x, 1.9 + k * h * 0.22, z], 1.9 - k * 0.4, h * 0.2, "#F4F8FF", 7);
    }
  };
  for (let i = 0; i < 18; i++) sapin(-40 + alea(i) * 80, -26 - alea(i + 7) * 12 + (i % 3) * 8, 7 + alea(i + 2) * 5);
  for (const [x, z] of [[-16, 2], [-18, -6], [18, -8], [22, 6], [-24, 8]] as Array<[number, number]>) sapin(x, z, 8 + alea(x) * 3);
  // chalets de bois, toits couverts de neige, fenêtres éclairées
  const chalet = (x: number, z: number, w: number, h: number, ry: number) => {
    d.dans([x, 0, z], ry, () => {
      bx(d, -w / 2, w / 2, 0, h, -4, 4, "#8A5A34");
      for (let k = 0; k < 6; k++) bx(d, -w / 2 - 0.02, w / 2 + 0.02, (k * h) / 6, (k * h) / 6 + 0.06, -4.05, 4.05, "#6A4426");
      d.pignon([0, h, 0], w + 1.4, 3.4, 9, "#F4F8FF");
      bx(d, -w / 2 - 0.7, w / 2 + 0.7, h + 0.02, h + 0.3, -4.5, 4.5, "#EEF4FC");
      bx(d, -0.3, 0.3, 0, 7.0, 3.4, 3.7, "#59371F"); // cheminée
    });
    v.dans([x, 0, z], ry, () => {
      bx(v, -1.2, 1.2, 1.8, 3.6, 4.05, 4.15, "#FFC463", 1.8);
      bx(v, -w / 2 + 0.8, -w / 2 + 2.0, 1.8, 3.4, 4.05, 4.15, "#FFC463", 1.8);
    });
  };
  chalet(-28, -12, 12, 6, 0.1);
  chalet(26, -14, 14, 7, -0.15);
  chalet(-6, -26, 11, 6, 0);
  // grange où est fixé le panier (mur de bois à droite)
  bx(d, 11.0, 11.4, 0, 9, -8, 8, "#7A4A2C");
  bx(d, 10.9, 11.5, 9, 9.4, -8.4, 8.4, "#F4F8FF");
  paniers(p, "#F4F4F4", "#7A4A2C");
  // lampadaire chaud
  bx(d, -12.2, -11.9, 0, 10, 9, 9.3, "#3A3E4E");
  bx(v, -12.6, -11.5, 9.8, 10.2, 8.8, 9.5, "#FFE6A8", 1.9);
  return { sol: s.construire(), decor: d.construire(), paniers: p.construire(), vif: v.construire() };
}

export function construireToit(): ZonesVignette {
  const s = new Batisseur(true);
  const d = new Batisseur(true);
  const p = new Batisseur(true);
  const v = new Batisseur(true);
  bx(s, -16, 16, -2, 0, -14, 14, "#5F6478");
  bx(s, -12, 12.2, 0, 0.04, -10.5, 10.5, "#6C7390");
  lignesTerrain(s, "#F2E8D0");
  // parapet bas
  bx(d, -16, 16, 0, 1.3, -14, -13.4, "#4A4E64");
  bx(d, -16, 16, 0, 1.3, 13.4, 14, "#4A4E64");
  bx(d, -16, -15.4, 0, 1.3, -14, 14, "#4A4E64");
  bx(d, 15.4, 16, 0, 1.3, -14, 14, "#4A4E64");
  // skyline : tours de blocs violets avec fenêtres allumées
  const TOURS = ["#2B2150", "#3A2A68", "#241A44", "#4A2F7A", "#2F2358"];
  for (let i = 0; i < 26; i++) {
    const x = -90 + i * 7.4 + alea(i) * 2;
    const h = 14 + alea(i + 5) * 34;
    const z = -40 - alea(i + 9) * 24;
    bx(d, x, x + 6.4, -6, h, z, z + 6, TOURS[i % 5]);
    for (let r = 0; r < Math.floor(h / 3.2); r++) for (let k = 0; k < 3; k++) if (alea(i * 50 + r * 7 + k) < 0.4) bx(v, x + 0.8 + k * 1.9, x + 1.8 + k * 1.9, 1 + r * 3.2, 2.2 + r * 3.2, z + 6.02, z + 6.1, "#FFC463", 1.7);
  }
  for (let i = 0; i < 10; i++) {
    const x = -70 + i * 15 + alea(i + 30) * 4;
    const h = 8 + alea(i + 40) * 20;
    bx(d, x, x + 8, -6, h, -22 - alea(i + 41) * 6, -16 - alea(i + 41) * 6, "#3C2B66");
  }
  // château d'eau, antenne, guirlandes lumineuses
  d.cylindre([-9, 1.3, -8], 2.0, 4.2, "#7A5A3A", 10);
  d.cone([-9, 5.5, -8], 2.2, 1.4, "#5A3E28", 10);
  for (const x of [-8.2, -9.8]) bx(d, x - 0.1, x + 0.1, 0, 1.4, -8.2, -8.0, "#4A3A2A");
  bx(d, 12.5, 12.7, 0, 12, -12, -11.8, "#59607E");
  bx(d, 11.8, 13.4, 9.0, 9.1, -12, -11.8, "#59607E");
  for (let i = 0; i < 16; i++) bx(v, -14 + i * 1.8, -13.7 + i * 1.8, 6.4 - 0.7 * Math.sin((i / 15) * Math.PI), 6.7 - 0.7 * Math.sin((i / 15) * Math.PI), 12.7, 13.0, i % 2 ? "#FFE08A" : "#FF9ACB", 1.9);
  bx(d, -14.1, -13.9, 0, 7, 12.6, 13.0, "#3A3E4E");
  bx(d, 13.9, 14.1, 0, 7, 12.6, 13.0, "#3A3E4E");
  paniers(p, "#E8EAF0", "#3A3E4E");
  return { sol: s.construire(), decor: d.construire(), paniers: p.construire(), vif: v.construire() };
}

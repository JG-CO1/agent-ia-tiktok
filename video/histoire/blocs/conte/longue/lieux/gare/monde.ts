/**
 * Lieu « gare » (règle n°5 : ne jamais prendre le dernier train) — géométrie fixe, fusionnée par zones teintées.
 *   Repère : les voies courent le long de l'axe z ; le train, arrêté, a la locomotive vers +z. Le quai (côté -x) est à y = 1,6 ; sa bordure est en x = -2,9.
 *   Voie 0 (le train) en x = 0 ; voie 1 en x = 10,5. Bâtiment de gare cubique à gauche (façade x = -16, z de -18 à 30), tour d'horloge (cadran 23:59), auvent
 *   d'acier sur le quai, lampadaires froids, bancs, panneaux d'horaires, affiche de la règle.
 *   Train ancien (locomotive à vapeur, tender, quatre voitures) : fenêtres jaunes allumées, silhouettes figées. Au loin à l'est : le vieux théâtre (plan final).
 * Dominante : bleu acier de nuit contre le jaune des fenêtres du train. Un adulte (échelle 1) mesure ≈ 3 unités.
 */
import * as THREE from "three";
import { Batisseur, type V3 } from "../../../../geo";
import { alea } from "./outils";

const PI = Math.PI;
export const Y_P = 1.6; // dessus du quai
export const X_BORD = -2.9;
export const X_MUR = -16;
export const Z0 = -58; // bout du quai (nord)
export const Z1 = 46; // bout du quai (sud)

/** Voitures : [z0, z1] (la porte est au milieu). */
export const VOITURES: Array<[number, number]> = [[1, 19], [-18, 0], [-37, -19], [-56, -38]];
export const LOCO: [number, number] = [28, 42];
export const TENDER: [number, number] = [20, 28];
export const PORTE_Z = (v: number) => (VOITURES[v][0] + VOITURES[v][1]) / 2;
export const LAMPES_QUAI: V3[] = [];
for (let z = -50; z <= 42; z += 12) LAMPES_QUAI.push([-8.4, 8.4, z]);
/** Théâtre à l'est (plan final) : façade à x = TH_X. */
export const TH_X = 34;

const C = {
  acier: "#46607E",
  acierC: "#5A7696",
  acierS: "#2C3E56",
  quai: ["#4F6C8C", "#46627F"],
  mur: "#3C5472",
  murC: "#5B7799",
  beton: "#3A485C",
  ballast: "#232E3E",
  trav: "#352A24",
  rail: "#9AA9C0",
  jaune: "#E3B947",
  voiture: "#26405C",
  creme: "#CDBF98",
  suie: "#14181F",
  rouge: "#A8372C",
  pierre: "#6B7F9A",
  pierreC: "#8397B2",
};

export type ZonesGare = {
  sol: THREE.BufferGeometry;
  bat: THREE.BufferGeometry;
  batL: THREE.BufferGeometry;
  train: THREE.BufferGeometry;
  trainL: THREE.BufferGeometry;
  sil: THREE.BufferGeometry;
  loin: THREE.BufferGeometry;
  loinL: THREE.BufferGeometry;
  theatre: THREE.BufferGeometry;
  theatreL: THREE.BufferGeometry;
};

const bx = (b: Batisseur, x0: number, x1: number, y0: number, y1: number, z0: number, z1: number, c: string, lum = 1) =>
  b.boite([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], [x1 - x0, y1 - y0, z1 - z0], c, undefined, lum);
type Trou = [number, number, number, number];
/** Mur percé de trous, axe "x" (mur dans le plan z) ou "z" (mur dans le plan x). */
function mur(b: Batisseur, axe: "x" | "z", a0: number, a1: number, y0: number, y1: number, u0: number, u1: number, c: string, trous: Trou[] = [], lum = 1) {
  const T = [...trous].sort((p, q) => p[0] - q[0]);
  const bo = (p0: number, p1: number, q0: number, q1: number) => (axe === "x" ? bx(b, p0, p1, q0, q1, u0, u1, c, lum) : bx(b, u0, u1, q0, q1, p0, p1, c, lum));
  let cx = a0;
  for (const t of T) {
    if (t[0] > cx) bo(cx, t[0], y0, y1);
    if (t[2] > y0) bo(t[0], t[1], y0, t[2]);
    if (t[3] < y1) bo(t[0], t[1], t[3], y1);
    cx = t[1];
  }
  if (cx < a1) bo(cx, a1, y0, y1);
}

const cyl = (axe: "x" | "z") => {
  const g = new THREE.CylinderGeometry(1, 1, 1, 14);
  if (axe === "z") g.rotateX(PI / 2);
  else g.rotateZ(PI / 2);
  return g.toNonIndexed();
};
const CYL_Z = cyl("z");
const CYL_X = cyl("x");
function cylZ(b: Batisseur, c: V3, r: number, len: number, col: string, lum = 1) {
  b.geo(CYL_Z, col, new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(r, r, len)), lum);
}
function cylX(b: Batisseur, c: V3, r: number, len: number, col: string, lum = 1) {
  b.geo(CYL_X, col, new THREE.Matrix4().compose(new THREE.Vector3(...c), new THREE.Quaternion(), new THREE.Vector3(len, r, r)), lum);
}

/** Silhouette assise figée (noire) tournée vers `face` (-1 : vers -x, +1 : vers +x). */
function silhouette(b: Batisseur, x: number, y: number, z: number, face: number, s: number, chapeau: boolean) {
  b.boite([x, y + 0.65, z], [0.55, 1.3, 0.9], "#080C12");
  b.boite([x + face * 0.0, y + 1.6, z], [0.55, 0.58, 0.56], "#080C12");
  if (chapeau) b.boite([x, y + 1.95, z], [0.82, 0.12, 0.82], "#080C12");
  b.boite([x + face * 0.45, y + 0.15, z], [0.9, 0.3, 0.7], "#080C12");
  void s;
}

function voiture(bT: Batisseur, bL: Batisseur, bS: Batisseur, z0: number, z1: number, idx: number) {
  const zm = (z0 + z1) / 2;
  const fen: Trou[] = [];
  for (const o of [2.4, 5.0, 7.6, -2.4, -5.0, -7.6]) fen.push([zm + o - 0.95, zm + o + 0.95, 3.4, 5.8]);
  const gauche: Trou[] = [...fen, [zm - 0.95, zm + 0.95, 1.8, 6.3]];
  // parois extérieures et boiseries intérieures
  mur(bT, "z", z0, z1, 1.0, 6.7, -2.5, -2.36, C.voiture, gauche);
  mur(bT, "z", z0, z1, 1.0, 6.7, 2.36, 2.5, C.voiture, fen);
  mur(bL, "z", z0, z1, 1.8, 6.4, -2.36, -2.26, "#E6BC72", gauche, 1.3);
  mur(bL, "z", z0, z1, 1.8, 6.4, 2.26, 2.36, "#E6BC72", fen, 1.3);
  // liseré crème, jupe, plancher, toit
  bx(bT, -2.53, -2.36, 2.95, 3.15, z0, z1, C.creme);
  bx(bT, 2.36, 2.53, 2.95, 3.15, z0, z1, C.creme);
  bx(bT, -2.4, 2.4, 0.95, 1.5, z0 + 0.5, z1 - 0.5, "#10151D");
  bx(bT, -2.5, 2.5, 1.5, 1.8, z0, z1, "#222B38");
  bx(bT, -2.6, 2.6, 6.7, 7.0, z0 - 0.1, z1 + 0.1, "#1B232F");
  bx(bT, -1.8, 1.8, 7.0, 7.35, z0 + 0.3, z1 - 0.3, "#232C3A");
  bx(bT, -2.5, 2.5, 1.0, 6.7, z0, z0 + 0.14, "#1F334A");
  bx(bT, -2.5, 2.5, 1.0, 6.7, z1 - 0.14, z1, "#1F334A");
  bx(bL, -2.3, 2.3, 1.8, 1.86, z0 + 0.14, z1 - 0.14, "#7A5836", 1.0);
  bx(bL, -2.3, 2.3, 6.4, 6.46, z0 + 0.14, z1 - 0.14, "#F3D9A0", 1.5);
  // marchepied et bogies
  bx(bT, -2.9, -2.5, 1.5, 1.62, zm - 1.0, zm + 1.0, "#141A22");
  for (const zb of [z0 + 3.2, z1 - 3.2]) {
    bx(bT, -2.0, 2.0, 0.7, 1.0, zb - 1.8, zb + 1.8, "#10151D");
    for (const x of [-1.5, 1.5]) for (const dz of [-1.2, 1.2]) cylX(bT, [x, 0.6, zb + dz], 0.6, 0.18, "#0E1218");
  }
  // sièges (deux rangées dos à dos) et porte-bagages
  for (const o of [2.4, 5.0, 7.6, -2.4, -5.0, -7.6]) {
    for (const s of [-1, 1]) {
      bx(bL, s * 1.1 - 0.5, s * 1.1 + 0.5, 1.86, 2.3, zm + o - 0.75, zm + o + 0.75, "#2C4A3C", 0.9);
      bx(bL, s * 1.1 + s * 0.45 - 0.07, s * 1.1 + s * 0.45 + 0.07, 2.3, 3.5, zm + o - 0.75, zm + o + 0.75, "#2C4A3C", 0.9);
    }
    bx(bL, -2.3, -1.6, 5.3, 5.38, zm + o - 0.9, zm + o + 0.9, "#8A6A3A", 1.0);
  }
  // silhouettes figées aux fenêtres (une baie sur deux, certaines tournées vers la droite) — on laisse libre la baie zm - 2,4 de la voiture 1 (caméra)
  let n = 0;
  for (const o of [2.4, 5.0, 7.6, -2.4, -5.0, -7.6]) {
    n++;
    const r = alea(idx * 17 + n * 3.3);
    if (idx === 1 && (o === -2.4 || o === 2.4)) continue; // baie du plan subjectif
    if (r > 0.38) silhouette(bS, -1.55, 1.86 + 0.3, zm + o + (r - 0.6) * 0.5, -1, 1, r > 0.7);
    if (r < 0.55 && r > 0.15) silhouette(bS, 1.55, 1.86 + 0.3, zm + o + (r - 0.3) * 0.5, 1, 1, r < 0.3);
  }
}

export function construireGare(): ZonesGare {
  const sol = new Batisseur(false);
  const bat = new Batisseur(false);
  const batL = new Batisseur(false);
  const tr = new Batisseur(false);
  const trL = new Batisseur(false);
  const sil = new Batisseur(false);
  const lo = new Batisseur(false);
  const loL = new Batisseur(false);
  const th = new Batisseur(false);
  const thL = new Batisseur(false);

  // ---------- Sol, ballast, traverses, rails
  bx(sol, -140, 160, -1.0, -0.02, -300, 300, "#16202E");
  bx(sol, -3.2, 14.5, -0.02, 0.3, -300, 300, C.ballast);
  for (const xv of [0, 10.5]) {
    for (let z = -240; z < 240; z += 1.7) bx(sol, xv - 2.0, xv + 2.0, 0.3, 0.5, z, z + 0.5, C.trav, 0.9 + alea(z) * 0.25);
    for (const dx of [-1.45, 1.45]) bx(sol, xv + dx - 0.12, xv + dx + 0.12, 0.5, 0.82, -300, 300, C.rail);
  }
  // ---------- Quai : paroi, dalles, ligne jaune, bords
  bx(sol, -17, X_BORD, 0, Y_P - 0.04, Z0, Z1, "#2E3C50");
  for (let i = 0; i < 6; i++) for (let j = 0; j < 40; j++) {
    const x0 = -16 + i * 2.18;
    const z0 = Z0 + j * 2.6;
    sol.quad([x0 + 0.04, Y_P, z0 + 0.04], [x0 + 0.04, Y_P, z0 + 2.56], [x0 + 2.14, Y_P, z0 + 2.56], [x0 + 2.14, Y_P, z0 + 0.04], C.quai[(i + j) % 2], 0.95 + alea(i * 17 + j) * 0.18);
  }
  bx(sol, X_BORD - 0.7, X_BORD, Y_P, Y_P + 0.04, Z0, Z1, C.jaune, 1.0);
  bx(sol, X_BORD - 0.05, X_BORD + 0.15, Y_P - 0.1, Y_P + 0.1, Z0, Z1, "#6A7C94");
  // butoirs et fin de quai
  bx(sol, -17, X_BORD, 0, Y_P, Z1, Z1 + 6, "#2E3C50");
  for (let k = 0; k < 7; k++) bx(sol, -17 + k * 2.4, -16 + k * 2.4, Y_P, Y_P + 1.0, Z1 + 0.3, Z1 + 0.5, k % 2 ? C.jaune : "#14181F");

  // ---------- Bâtiment de gare (cubique) : façade x = -16, z de -18 à 30
  const trousB: Trou[] = [];
  for (const z of [-14.5, 22]) trousB.push([z - 1.6, z + 1.6, Y_P, Y_P + 5.2]);
  for (const z of [14, 17.5, 26.5]) trousB.push([z - 1.0, z + 1.0, 5.4, 8.6]);
  mur(bat, "z", -18, 30, Y_P, 11, -17.2, -16, C.mur, trousB);
  bx(bat, -30, -16, Y_P, 11, -18, 30, C.mur, 0.85);
  bx(bat, -30.4, -15.7, 11, 11.5, -18.4, 30.4, C.murC);
  bx(bat, -16.3, -15.7, Y_P, 5.2 + Y_P, -18.2, -17.2, C.murC);
  bx(bat, -16.3, -15.7, Y_P, 5.2 + Y_P, 29.0, 30.2, C.murC);
  for (const z of [-14.5, 22]) {
    bx(bat, -16.5, -15.8, Y_P, Y_P + 5.5, z - 1.9, z - 1.6, C.acierS);
    bx(bat, -16.5, -15.8, Y_P, Y_P + 5.5, z + 1.6, z + 1.9, C.acierS);
    bx(bat, -16.5, -15.8, Y_P + 5.2, Y_P + 5.6, z - 1.9, z + 1.9, C.acierS);
    bx(batL, -17.5, -17.0, Y_P, Y_P + 5.2, z - 1.6, z + 1.6, "#FFDC8A", 1.5);
  }
  for (const z of [14, 17.5, 26.5]) {
    const lit = alea(z * 3.1) > 0.35;
    bx(lit ? batL : bat, -17.5, -17.1, 5.4, 8.6, z - 1.0, z + 1.0, lit ? "#FFD27A" : "#0C1520", lit ? 1.1 : 1);
    bx(bat, -16.3, -15.9, 5.3, 5.5, z - 1.2, z + 1.2, C.murC);
    bx(bat, -16.2, -16.0, 5.4, 8.6, z - 0.04, z + 0.04, C.acierS);
  }
  // tour de l'horloge (z de 0 à 12)
  bx(bat, -30, -16, 11, 25, 0, 12, C.mur, 0.9);
  bx(bat, -30.5, -15.5, 25, 25.8, -0.5, 12.5, C.murC);
  bx(bat, -26, -20, 25.8, 28, 3, 9, C.acierS);
  bx(bat, -15.9, -15.6, 11, 25, -0.3, 0.1, C.murC);
  bx(bat, -15.9, -15.6, 11, 25, 11.9, 12.3, C.murC);
  bx(bat, -16.5, -15.6, 14.6, 21.6, 2.0, 10.0, "#202D40"); // cadre du cadran
  // enseigne de gare (au-dessus des portes)
  bx(bat, -16.6, -16.2, 9.0, 10.8, -8.5, 1.5, "#1A2636");
  // ---------- Auvent d'acier : toit, poteaux, poutres, jambes de force
  bx(bat, -15.6, -3.6, 9.5, 9.9, Z0, Z1, C.acierS);
  bx(bat, -15.6, -3.6, 9.9, 10.2, Z0, Z1, "#1E2B3F");
  for (let z = Z0 + 4; z < Z1; z += 10) {
    bx(bat, -4.9, -4.3, Y_P, 9.5, z - 0.3, z + 0.3, C.acier);
    bx(bat, -5.0, -3.4, 9.0, 9.5, z - 0.4, z + 0.4, C.acier);
    bx(bat, -15.4, -4.2, 9.2, 9.5, z - 0.2, z + 0.2, C.acierC);
  }
  bx(bat, -15.6, -3.6, 9.45, 9.5, Z0, Z1, C.acierC);
  // ---------- Lampadaires suspendus
  for (const p of LAMPES_QUAI) {
    bx(bat, p[0] - 0.04, p[0] + 0.04, p[1] + 0.1, 9.5, p[2] - 0.04, p[2] + 0.04, C.acierS);
    bat.cylindre([p[0], p[1] - 0.3, p[2]], 0.7, 0.4, "#1B2636", 8, 0.28);
    batL.boite([p[0], p[1] - 0.34, p[2]], [0.9, 0.08, 0.9], "#E8F4FF");
  }
  // ---------- Bancs de quai (contre le mur) : plus un banc devant la tour (le billet)
  const banc = (z: number) => {
    bx(bat, -15.6, -14.2, 1.6 + 1.0, 1.6 + 1.2, z - 2.4, z + 2.4, "#6A4A2E");
    bx(bat, -15.7, -15.5, 1.6 + 1.2, 1.6 + 2.6, z - 2.4, z + 2.4, "#5A3E26");
    for (const dz of [-2.1, 2.1]) bx(bat, -15.4, -14.4, 1.6, 1.6 + 1.0, z + dz - 0.12, z + dz + 0.12, C.acierS);
  };
  for (const z of [-30, 10, 38]) banc(z);
  // ---------- Panneaux de voie sur les poteaux
  for (const z of [-30, 10]) {
    bx(bat, -4.7, -4.5, 5.0, 7.0, z - 1.2, z + 1.2, "#16324A");
  }
  // ---------- Poteaux télégraphiques le long de la voie
  for (let z = -200; z < 220; z += 24) {
    bx(sol, 4.5, 4.9, 0, 11, z, z + 0.4, "#2A2118");
    bx(sol, 3.0, 6.4, 10.2, 10.5, z - 0.1, z + 0.5, "#2A2118");
  }
  // ---------- Portique de signalisation au nord
  bx(sol, -3.5, -3.1, 0, 12, -78, -77.6, C.acierS);
  bx(sol, 12.5, 12.9, 0, 12, -78, -77.6, C.acierS);
  bx(sol, -3.5, 12.9, 11.6, 12.0, -78.2, -77.4, C.acierS);
  bx(loL, 0.1, 0.9, 9.0, 9.8, -77.6, -77.3, "#FF3A2A", 1.4);
  bx(loL, 10.1, 10.9, 9.0, 9.8, -77.6, -77.3, "#3AFF8A", 1.2);
  // ---------- Collines et lumières lointaines
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * PI * 2;
    if (Math.abs(Math.cos(a)) > 0.7 && Math.sin(a) < 0.3 && false) continue;
    const r = 210 + alea(i * 7) * 60;
    lo.cone([Math.sin(a) * r * 0.9 + 20, -2, Math.cos(a) * r - 0], 40 + alea(i * 3) * 50, 18 + alea(i * 5) * 30, i % 2 ? "#0F1B2B" : "#13233A", 5, alea(i));
  }
  for (let i = 0; i < 60; i++) {
    const a = alea(i * 13) * PI * 2;
    const r = 120 + alea(i * 7) * 90;
    const x = 20 + Math.sin(a) * r * 0.9;
    const z = Math.cos(a) * r;
    if (x > 22 && x < 70 && Math.abs(z) < 40) continue;
    bx(loL, x, x + 1.4, 1.0, 2.0, z, z + 1.4, "#FFC76A", 1.2);
  }

  // ---------- Voitures, tender, locomotive
  VOITURES.forEach(([a, b], i) => voiture(tr, trL, sil, a, b, i));
  // tender
  bx(tr, -2.3, 2.3, 1.0, 1.8, TENDER[0], TENDER[1], "#10151D");
  bx(tr, -2.4, 2.4, 1.8, 4.2, TENDER[0], TENDER[1], "#1B222C");
  bx(tr, -2.0, 2.0, 4.2, 4.8, TENDER[0] + 0.5, TENDER[1] - 0.5, "#0B0E13");
  for (const zb of [TENDER[0] + 2, TENDER[1] - 2]) for (const x of [-2.0, 2.0]) cylX(tr, [x, 0.8, zb], 0.8, 0.2, "#0E1218");
  // locomotive
  bx(tr, -2.2, 2.2, 1.1, 2.2, LOCO[0], LOCO[1], "#10151D");
  cylZ(tr, [0, 3.9, 35.4], 2.15, 12.4, "#1A212C");
  cylZ(tr, [0, 3.9, 41.9], 1.5, 0.5, "#2C3644");
  bx(tr, -2.5, 2.5, 2.2, 7.6, LOCO[0], LOCO[0] + 5.2, "#161D27");
  bx(tr, -2.8, 2.8, 7.6, 8.0, LOCO[0] - 0.3, LOCO[0] + 5.6, "#0E1218");
  for (const s of [-1, 1]) bx(trL, s * 2.52 - 0.04, s * 2.52 + 0.04, 4.2, 6.2, LOCO[0] + 1.2, LOCO[0] + 3.6, "#FFC96A", 1.5);
  tr.cylindre([0, 5.6, 40.0], 0.6, 3.6, "#0E1218", 8, 1.0);
  tr.cylindre([0, 5.9, 33.0], 0.95, 1.1, "#9C6F2C", 8, 0.7);
  tr.cylindre([0, 5.9, 36.0], 0.6, 1.0, "#0E1218", 8, 0.5);
  for (const zw of [30.4, 34.6, 38.4]) for (const x of [-2.25, 2.25]) {
    cylX(tr, [x, 1.5, zw], 1.45, 0.2, "#0E1218");
    cylX(tr, [x * 1.02, 1.5, zw], 0.35, 0.24, C.rouge);
  }
  bx(tr, -2.2, 2.2, 1.0, 1.4, 41.8, 44.2, "#10151D");
  trL.boite([0, 4.3, 42.3], [0.9, 0.9, 0.18], "#FFF4D0", undefined, 2.4);
  tr.boite([0, 3.8, 42.2], [1.15, 1.15, 0.12], "#0E1218");

  // ---------- Vieux théâtre à l'est (façade x = TH_X, regarde -x)
  const X1 = TH_X + 34;
  bx(th, TH_X + 3, X1, 0, 16, -16, 28, C.pierre, 0.85);
  bx(th, TH_X + 3, X1 + 0.6, 16, 16.6, -16.6, 28.6, C.pierreC);
  for (let k = 0; k < 4; k++) bx(th, TH_X - 1.6 + k * 1.2, TH_X + 3.6 - k * 1.2 + 4.6, k * 0.4, (k + 1) * 0.4, -14 - k * 0.5 - 0.0, 26 + k * 0.5, "#4D5F78");
  bx(th, TH_X + 0.4, TH_X + 3, 0, 1.6, -16, 28, "#4D5F78");
  const COLS = [-13, -7, -1, 5, 11, 17, 23, 29].map((z) => z - 1);
  for (const z of COLS) {
    bx(th, TH_X + 0.9, TH_X + 2.6, 1.6, 12.4, z - 0.8, z + 0.8, C.pierreC);
    bx(th, TH_X + 0.6, TH_X + 2.9, 1.6, 2.2, z - 1.1, z + 1.1, C.pierre);
    bx(th, TH_X + 0.6, TH_X + 2.9, 12.0, 12.6, z - 1.1, z + 1.1, C.pierre);
  }
  bx(th, TH_X + 0.3, TH_X + 3.3, 12.6, 14.2, -15, 27.4, C.pierre);
  th.dans([TH_X + 0.3, 14.2, 6.2], PI / 2, () => th.pignon([0, 0, 0], 42.4, 4.8, 3.0, C.pierreC));
  // portes éclairées et fenêtres
  for (const z of [-7, 5, 17]) {
    bx(th, TH_X + 3, TH_X + 3.4, 1.6, 8.2, z - 2.1, z + 2.1, "#1A2636");
    bx(thL, TH_X + 3.4, TH_X + 3.7, 1.6, 7.8, z - 1.7, z + 1.7, "#FFB24A", 1.4);
  }
  for (const z of [-11, 1, 11, 23]) for (const y of [3.0, 9.0]) {
    if (y < 5 && Math.abs(z - 5) < 14) continue;
    bx(thL, TH_X + 3.0, TH_X + 3.3, y, y + 2.2, z - 0.6, z + 0.6, alea(z + y) > 0.5 ? "#C98A3E" : "#1A2636", 1.2);
  }
  // enseigne de l'auvent : cadre sombre (la texture vient du décor)
  bx(th, TH_X + 0.2, TH_X + 0.5, 12.7, 14.1, -9.5, 20.5, "#1A2636");

  return {
    sol: sol.construire(),
    bat: bat.construire(),
    batL: batL.construire(),
    train: tr.construire(),
    trainL: trL.construire(),
    sil: sil.construire(),
    loin: lo.construire(),
    loinL: loL.construire(),
    theatre: th.construire(),
    theatreL: thL.construire(),
  };
}

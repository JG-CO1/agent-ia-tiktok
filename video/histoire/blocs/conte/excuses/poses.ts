/**
 * « Le contrôle technique des excuses » (humour) — poses et petite cinématique inverse : la main de l'agent suit le tampon (qui, lui, suit une trajectoire calée sur les mots),
 * les mains du héros tiennent le volant, puis la feuille. Convention de l'avatar : bras `x` négatif = vers l'avant/le haut, `z` = écart latéral (positif = vers l'extérieur),
 * `pli` négatif = avant-bras replié vers l'avant ; épaule en (côté × 0,68 ; 0,9 ; 0) dans le repère du buste, bras 0,4 + avant-bras 0,55.
 */
import * as THREE from "three";
import type { V3 } from "../../geo";
import { HANCHE, type Membre, type Pose, melPose, poseDebout, poseMarche } from "../../avatar";

export { melPose, poseDebout, poseMarche };
export const PI = Math.PI;
export const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const mix = (a: Pose, b: Pose, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : melPose(a, b, k));
export const mixM = (a: Membre, b: Membre, k: number): Membre => ({ x: a.x + (b.x - a.x) * k, z: (a.z ?? 0) + ((b.z ?? 0) - (a.z ?? 0)) * k, pli: (a.pli ?? 0) + ((b.pli ?? 0) - (a.pli ?? 0)) * k });
const borne = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/** Corps d'un acteur dessiné (pieds, lacet, échelles). */
export type Corps = { p: V3; ry: number; ech: number; sx: number; sy: number; sz: number; dy: number };
const L1 = 0.4;
const L2 = 0.55;

/** Point du monde → repère du buste de l'acteur (origine au bassin, après la bascule du torse). */
export function versBuste(a: Corps, pose: { y?: number; torse?: number }, w: V3): V3 {
  const x0 = w[0] - a.p[0];
  const y0 = w[1] - a.p[1] - a.dy;
  const z0 = w[2] - a.p[2];
  const c = Math.cos(a.ry);
  const s = Math.sin(a.ry);
  const x = (x0 * c - z0 * s) / (a.sx * a.ech);
  const y = y0 / (a.sy * a.ech) - HANCHE - (pose.y ?? 0);
  const z = (x0 * s + z0 * c) / (a.sz * a.ech);
  const t = pose.torse ?? 0;
  const ct = Math.cos(t);
  const st = Math.sin(t);
  return [x, y * ct + z * st, -y * st + z * ct];
}
/** Bras dont le bout de la main atteint `cible` (repère du buste) : cote 1 = bras gauche (x +), -1 = bras droit. La cible est ramenée à portée de bras. */
export function brasVers(cible: V3, cote: 1 | -1): Membre {
  let tx = cible[0] - cote * 0.68;
  let ty = cible[1] - 0.9;
  let tz = cible[2];
  let d = Math.hypot(tx, ty, tz);
  const dmax = L1 + L2 - 0.015;
  const dmin = 0.3;
  const k = d > dmax ? dmax / d : d < dmin ? dmin / Math.max(1e-4, d) : 1;
  tx *= k;
  ty *= k;
  tz *= k;
  d *= k;
  const phi = Math.acos(borne((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
  const pli = -(PI - phi);
  const hy = -L1 - L2 * Math.cos(pli);
  const hz = -L2 * Math.sin(pli);
  const g = Math.asin(borne(-tx / hy, -0.985, 0.985));
  const Y = hy * Math.cos(g);
  let al = Math.atan2(tz, ty) - Math.atan2(hz, Y);
  while (al > PI) al -= 2 * PI;
  while (al < -PI) al += 2 * PI;
  return { x: al, z: cote * g, pli };
}
/** Bras de l'acteur `a` (dans la pose `pose`) dont la main atteint le point `w` du monde. */
export const brasMonde = (a: Corps, pose: { y?: number; torse?: number }, w: V3, cote: 1 | -1): Membre => brasVers(versBuste(a, pose, w), cote);

// ------------------------------------------------------------------ Main : position du bout de la main (repère du buste), pour vérifier et pour poser les objets
const euler = new THREE.Euler();
const m4 = new THREE.Matrix4();
const m5 = new THREE.Matrix4();
const v3 = new THREE.Vector3();
export function mainPos(m: Membre, cote: 1 | -1): V3 {
  m4.makeTranslation(cote * 0.68, 0.9, 0);
  euler.set(m.x, 0, cote * (m.z ?? 0), "XYZ");
  m5.makeRotationFromEuler(euler);
  m4.multiply(m5);
  m5.makeTranslation(0, -L1, 0);
  m4.multiply(m5);
  euler.set(m.pli ?? 0, 0, 0, "XYZ");
  m5.makeRotationFromEuler(euler);
  m4.multiply(m5);
  m5.makeTranslation(0, -L2, 0);
  m4.multiply(m5);
  v3.setFromMatrixPosition(m4);
  return [v3.x, v3.y, v3.z];
}

// ------------------------------------------------------------------ Poses de base
/** Assis au volant (bassin à `hanche` au-dessus du sol de l'avatar) : jambes vers l'avant ; les bras sont posés ensuite (volant, gestes). */
export function poseAuVolant(T: number, hanche: number): Pose {
  const r = Math.sin(T * 1.3) * 0.015;
  return { y: hanche - HANCHE, torse: 0.03 + r, tete: [0, 0], jambeG: mb(-1.45, 0, 1.3), jambeD: mb(-1.45, 0, 1.3), brasG: mb(-1.1, 0.1, -0.6), brasD: mb(-1.1, 0.1, -0.6) };
}
/** L'agent au guichet : droit comme un i, les avant-bras au-dessus du bureau. Respiration presque nulle. */
export function poseGuichet(T: number): Pose {
  const r = Math.sin(T * 0.9) * 0.008;
  return { y: 0, torse: 0.02, tete: [0, 0], jambeG: mb(0), jambeD: mb(0), brasG: mb(-0.42 + r, 0.1, -0.95), brasD: mb(-0.42 - r, 0.1, -0.95) };
}
/** Marche raide et vexée (il rentre à pied) : poings serrés, bras tendus le long du corps, menton haut. */
export function poseVexe(phase: number): Pose {
  const p = poseMarche(phase, 1.15);
  const s = Math.sin(phase);
  return { ...p, torse: -0.04, tete: [0, -0.12], brasG: mb(s * 0.25, 0.16, 0), brasD: mb(-s * 0.25, 0.16, 0) };
}

// ------------------------------------------------------------------ Gestes (membres seuls, à mélanger)
export const G = {
  hausse: (r = 0) => mb(-0.6, 0.55 + r, -1.5),
  quoi: (r = 0) => mb(-1.25 + r, 0.42, -0.8),
  plaide: (r = 0) => mb(-1.5 + r, 0.3, -0.45),
  doigt: (r = 0) => mb(-1.25 + r, 0.12, -1.75),
  pointeCote: (r = 0) => mb(-1.3 + r, 1.0, -0.12),
  furie: (r = 0) => mb(-2.25 + r, 0.62, -0.55),
  victoire: (r = 0) => mb(-2.7 + r, 0.4, -0.2),
  telephone: (r = 0) => mb(-1.5 + r, -0.2, -1.25),
  halte: (r = 0) => mb(-1.55 + r, 0.08, -0.05),
  demande: (r = 0) => mb(-0.95 + r, 0.55, -0.85),
  montreHaut: (r = 0) => mb(-0.25, 2.2 + r, -0.1),
  repos: () => mb(0.05, 0.08, -0.1),
};

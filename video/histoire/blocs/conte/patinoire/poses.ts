/**
 * « Dans cette patinoire… » (patinoire) — squelettes en blocs et poses. Fichier PUR (maths seulement).
 * Squelette et poses de base du monde « foret » (≈ 2,9 u, bassin à 0,95), plus : patiner, glisser, l'arabesque, le freinage, la main qui
 * VISE un point du monde (se tenir la main, tenir un bâton, pousser une porte), s'asseoir sur la chaise à lames et se pousser aux bâtons.
 * Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import * as THREE from "three";
import { G, HANCHE, PI, accable, accroupi, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, parTerre, pt, salue, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../foret/poses";

export { G, HANCHE, PI, accable, accroupi, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, parTerre, pt, salue, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Patiner : `ph` = phase des poussées, `amp` 0..1 (0 = simple glisse, genoux souples). */
export function patine(ph: number, amp = 1): Pose {
  const s = Math.sin(ph);
  const g = Math.max(0, -s) * amp;
  const d = Math.max(0, s) * amp;
  return {
    y: -0.05,
    torse: 0.12 + 0.14 * amp,
    roulis: 0.07 * s * amp,
    tete: [0, -0.12, 0],
    jg: [mel(-0.32, 0.5, g), mel(0.02, 0.45, g), mel(0.5, 0.25, g)],
    jd: [mel(-0.32, 0.5, d), mel(0.02, 0.45, d), mel(0.5, 0.25, d)],
    bg: [-0.25 - 0.55 * s * amp, 0.4, -0.35],
    bd: [-0.25 + 0.55 * s * amp, 0.4, -0.35],
  };
}
/** Arabesque : une jambe levée derrière, buste penché, bras en ailes ; `k` 0..1. */
export function arabesque(p: Pose, k: number): Pose {
  return mixP(p, { y: -0.03, torse: 0.95, tete: [0, -0.85, 0], jg: [-0.1, 0.02, 0.2], jd: [1.5, 0.05, 0.1], bg: [-0.5, 1.45, -0.05], bd: [-0.5, 1.45, -0.05] }, k);
}
/** Freiner : genoux pliés, buste en arrière, bras écartés. */
export function freine(p: Pose, k: number): Pose {
  return mixP(p, { y: -0.12, torse: -0.05, tete: [0, 0.1, 0], jg: [-0.6, 0.2, 0.85], jd: [-0.6, 0.2, 0.85], bg: [-0.5, 0.75, -0.4], bd: [-0.5, 0.75, -0.4] }, k);
}
/** Assise sur la glace après la glissade, jambes devant. */
export function assiseGlace(T: number, g = 0): Pose {
  return { y: 0.3 - HANCHE, torse: -0.12 + 0.02 * Math.sin(T * 2 + g), tete: [0, 0, 0], jg: [-1.45, 0.22, 0.3], jd: [-1.4, 0.18, 0.5], bg: [0.45, 0.45, -0.25], bd: [0.45, 0.45, -0.25] };
}
/** Bras de longueur `a + b` dont la MAIN atteint (ou vise) le point `cible` du monde. `cote` : +1 gauche, −1 droite. */
export function vise(p: V3, ry: number, pose: Pose, ech: number, cote: 1 | -1, cible: V3, rx = 0): Mb {
  const sq = squelette(p, ry, pose, ech, rx);
  const inv = sq.torse.clone().invert();
  const c = new THREE.Vector3(cible[0], cible[1], cible[2]).applyMatrix4(inv);
  c.sub(new THREE.Vector3(cote * 0.68, 0.9, 0));
  const a = 0.4;
  const b = 0.46;
  const D = Math.max(0.2, c.length());
  const cosE = Math.max(-1, Math.min(1, (a * a + b * b - D * D) / (2 * a * b)));
  const pli = D >= a + b - 1e-3 ? 0 : -(PI - Math.acos(cosE));
  const delta = Math.atan2(-b * Math.sin(pli), a + b * Math.cos(pli));
  c.normalize();
  const th = Math.asin(Math.max(-1, Math.min(1, c.x / Math.max(0.2, Math.cos(delta)))));
  const mx = Math.atan2(c.z, c.y) - Math.atan2(Math.sin(delta), -Math.cos(th) * Math.cos(delta));
  let m = mx;
  while (m > 0.9) m -= 2 * PI;
  while (m < -2 * PI + 0.9) m += 2 * PI;
  return [m, cote * th, pli];
}
/** Hauteur du bassin (au-dessus de la glace) quand on est assis sur la chaise à lames. */
export const H_CHAISE = 0.74;
/** Lou sur la chaise à lames : buste penché, elle se pousse avec ses deux bâtons (`ph`), jambes sur le cale-pieds. */
export function surChaise(ph: number, amp = 1, ech = 0.74): Pose {
  const c = Math.cos(ph);
  const pousse = (1 - c) / 2; // 0 = bras devant, 1 = bras derrière
  return {
    y: (H_CHAISE + 0.16) / ech - HANCHE,
    torse: mel(0.04, 0.26, amp * (0.4 + 0.6 * pousse)),
    tete: [0, -0.1, 0],
    jg: [-1.42, 0.04, 1.1],
    jd: [-1.42, 0.04, 1.1],
    bg: [mel(-0.4, mel(-1.05, 0.35, pousse), amp), 0.3, mel(-0.5, mel(-0.5, -0.15, pousse), amp)],
    bd: [mel(-0.4, mel(-1.05, 0.35, pousse), amp), 0.3, mel(-0.5, mel(-0.5, -0.15, pousse), amp)],
  };
}
/** Assise dans le fauteuil roulant, mains sur les roues (`ph` : elle pousse) ou sur les genoux (`amp` = 0). */
export function surFauteuil(ph: number, amp = 1, ech = 0.74): Pose {
  const s = Math.sin(ph);
  const p = 0.62; // hauteur du coussin
  return { y: (p + 0.16) / ech - HANCHE, torse: 0.04 + 0.08 * amp, tete: [0, 0, 0], jg: [-1.4, 0.04, 1.3], jd: [-1.4, 0.04, 1.3], bg: [mel(-0.6, 0.1 - 0.45 * s, amp), mel(0.06, 0.25, amp), mel(-0.9, -0.5, amp)], bd: [mel(-0.6, 0.1 - 0.45 * s, amp), mel(0.06, 0.25, amp), mel(-0.9, -0.5, amp)] };
}
/** Une main tendue devant soi (bras gauche ou droit), paume ouverte. */
export function tend(p: Pose, k: number, cote: "g" | "d" = "d", haut = 0): Pose {
  if (k <= 0.001) return p;
  const m: Mb = [-1.2 - haut, 0.05, -0.25];
  return cote === "g" ? { ...p, bg: mixM(p.bg, m, k) } : { ...p, bd: mixM(p.bd, m, k) };
}
/** Secouer la tête (non). */
export function nonTete(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  const t = p.tete ?? [0, 0, 0];
  return { ...p, tete: [t[0] + 0.4 * k * Math.sin(T * 8), t[1] + 0.05 * k, t[2] ?? 0] };
}

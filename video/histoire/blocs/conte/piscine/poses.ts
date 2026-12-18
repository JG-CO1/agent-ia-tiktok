/**
 * « Dans cette piscine, le couloir 6 » (piscine) — squelette en blocs et poses. Fichier PUR.
 * Squelette et poses de base du monde « projection » (≈ 3 u de haut, bassin à 0,95) et quelques gestes du monde « musée » ; ce fichier ajoute
 * la NAGE (crawl, corps à l'horizontale : `rx = π/2`, visage vers le fond), le surplace (tête hors de l'eau), le plongeon, l'accroupi au bord,
 * le coup de sifflet, la lampe torche, le bébé dans les bras, la pose des carreaux (à genoux).
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, accable, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../projection/poses";
import { croise, leveYeux, mainCoeur, mainDevant, mainsBouche, montre, sursautP, torche, torcheHaute } from "../musee/poses";

export { G, HANCHE, PI, accable, alea, assis, assisY, borne, centreTete, course, croise, debout, fen, k01, leveYeux, lisse, mainCoeur, mainDevant, mainsBouche, marche, mel, mixM, mixP, montre, pt, squelette, sursaut, sursautP, torche, torcheHaute, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Crawl (à poser avec rx = π/2) : `ph` = phase des bras (rad). Un bras tendu devant, l'autre qui tire le long du corps ; battement de jambes. */
export function crawl(ph: number, amp = 1): Pose {
  const c = Math.cos(ph);
  const s = Math.sin(ph);
  const bg: Mb = [-1.6 - 1.45 * c * amp, 0.12 + 0.35 * Math.max(0, s) * amp, -0.25 - 0.35 * Math.max(0, s)];
  const bd: Mb = [-1.6 + 1.45 * c * amp, 0.12 + 0.35 * Math.max(0, -s) * amp, -0.25 - 0.35 * Math.max(0, -s)];
  const k = 0.28 * Math.sin(ph * 3);
  return { y: 0, torse: 0, roulis: 0.22 * s * amp, tete: [0.18 * s * amp, 0.12, 0], bg, bd, jg: [k, 0.04, 0.15 + 0.15 * Math.max(0, k)], jd: [-k, 0.04, 0.15 + 0.15 * Math.max(0, -k)] };
}
/** Glisse sous l'eau (à poser avec rx = π/2) : bras tendus devant, jambes jointes, léger ondulé. */
export function glisse(T: number): Pose {
  const o = 0.12 * Math.sin(T * 5);
  return { y: 0, torse: 0, tete: [0, 0.05, 0], bg: [-3.0, 0.06, 0], bd: [-3.0, 0.06, 0], jg: [o, 0.02, 0.1], jd: [o, 0.02, 0.1] };
}
/** Brasse lente sous l'eau (à poser avec rx = π/2) : les bras s'écartent et reviennent ; jambes en grenouille. */
export function brasse(ph: number): Pose {
  const k = (1 - Math.cos(ph)) / 2;
  return { y: 0, torse: 0, tete: [0, mel(0.1, -0.15, k), 0], bg: [mel(-3.0, -1.6, k), mel(0.05, 0.9, k), mel(0, -0.6, k)], bd: [mel(-3.0, -1.6, k), mel(0.05, 0.9, k), mel(0, -0.6, k)], jg: [mel(0, -1.0, k), mel(0.03, 0.35, k), mel(0.1, 1.6, k)], jd: [mel(0, -1.0, k), mel(0.03, 0.35, k), mel(0.1, 1.6, k)] };
}
/** Surplace (debout dans l'eau, tête dehors) : bras qui godillent sous la surface, jambes qui pédalent. */
export function surplace(T: number, g = 0): Pose {
  const s = Math.sin(T * 3.2 + g);
  return { y: 0.04 * s, torse: 0.05, tete: [0, 0.05, 0], bg: [-0.6 + 0.2 * s, 0.85, -0.6], bd: [-0.6 - 0.2 * s, 0.85, -0.6], jg: [-0.4 + 0.35 * s, 0.08, 0.7], jd: [-0.4 - 0.35 * s, 0.08, 0.7] };
}
/** Prêt à plonger : penché, bras tendus vers l'avant et le bas. */
export function prePlongeon(k = 1): Pose {
  return { y: -0.1 * k, torse: 0.75 * k, tete: [0, 0.3 * k, 0], bg: [mel(0, -1.9, k), 0.05, 0], bd: [mel(0, -1.9, k), 0.05, 0], jg: [mel(0, -0.45, k), 0.05, mel(0, 0.6, k)], jd: [mel(0, -0.45, k), 0.05, mel(0, 0.6, k)] };
}
/** En vol (plongeon) : corps tendu, bras au-dessus de la tête. */
export function vol(): Pose {
  return { y: 0, torse: 0, tete: [0, 0.05, 0], bg: [-3.05, 0.06, 0], bd: [-3.05, 0.06, 0], jg: [0, 0.02, 0], jd: [0, 0.02, 0] };
}
/** Accroupie au bord (une main sur le genou, l'autre tendue vers l'eau). */
export function accroupi(T: number, tend = 0): Pose {
  const r = Math.sin(T * 1.3) * 0.02;
  return { y: -0.52, torse: 0.42, tete: [0, 0.2, 0], jg: [-1.9, 0.12, 2.35], jd: [-1.2, 0.12, 1.9], bg: [-0.7 + r, 0.1, -0.9], bd: mixM([-0.7, -0.1, -0.9], [-1.15, -0.12, -0.2], tend) };
}
/** À genoux (la pose des carreaux) : `k` geste de la main droite qui pose (0..1). */
export function aGenoux(T: number, k: number, g = 0): Pose {
  return { y: -0.55, torse: 0.85 + 0.08 * Math.sin(T * 2 + g), tete: [0, 0.25, 0], jg: [-1.55, 0.1, 1.55], jd: [-1.55, 0.1, 1.55], bg: [-0.9, 0.2, -0.5], bd: [mel(-0.6, -1.25, k), -0.15, mel(-0.6, -0.1, k)] };
}
/** Coup de sifflet : main droite à la bouche (`k`), main gauche qui montre la sortie (`m`). */
export function siffle(p: Pose, k: number, m = 0): Pose {
  let q = p;
  if (k > 0.001) q = { ...q, bd: mixM(q.bd, [-1.75, -0.6, -2.05], k) };
  if (m > 0.001) q = { ...q, bg: mixM(q.bg, [-1.55, 0.35, -0.08], m) };
  return q;
}
/** Bébé tenu dans les bras (les deux bras en berceau). */
export function berceau(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.95, -0.42, -1.35], k), bd: mixM(p.bd, [-0.85, 0.1, -1.55], k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.38, k), 0] };
}
/** Saluer de la main (droite levée qui s'agite). */
export function salue(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-2.7 + 0.25 * Math.sin(T * 9), -0.35, -0.5], k) };
}
/** Sac de sport à l'épaule (bras gauche qui tient la sangle). */
export function sacEpaule(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.35, 0.18, -1.9], k) };
}
/** Pousser une porte (bras droit tendu devant, haut). */
export function pousse(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.5, -0.05, -0.1], k), torse: mel(p.torse ?? 0, 0.12, k) };
}

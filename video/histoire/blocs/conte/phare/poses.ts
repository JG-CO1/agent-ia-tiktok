/**
 * « Dans ce phare… » (phare) — squelettes en blocs et poses. Fichier PUR (maths seulement).
 * Base des mondes « projection » / « forêt » (≈ 2,9 u, bassin à 0,95), plus ceux du phare : tenir la lampe de poche devant soi, l'agiter
 * au-dessus de la tête, frotter la lentille, compter sur ses doigts en retenant son souffle, se boucher les oreilles, abaisser le grand
 * interrupteur, tendre le doigt, jeter la lampe, lancer son bonnet, serrer quelqu'un contre soi.
 * Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import {
  G, HANCHE, PI, accable, alea, assis, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, salue, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3,
} from "../foret/poses";

export { G, HANCHE, PI, accable, alea, assis, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, salue, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Lampe de poche tendue devant soi (main droite) ; `k` 0..1. */
export function lampeDevant(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.5, -0.12, -0.08], k) };
}
/** Lampe agitée au-dessus de la tête, comme un fou. */
export function agite(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  const s = Math.sin(T * 13);
  return { ...p, bd: mixM(p.bd, [-2.9, 0.1 + 0.55 * s, -0.15], k), bg: mixM(p.bg, [-2.7, 0.35 - 0.3 * s, -0.2], k), tete: [p.tete?.[0] ?? 0, -0.12, 0.08 * s] };
}
/** Frotter la lentille avec le chiffon (bras droit levé, petits cercles). */
export function frotteHaut(p: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-2.2 + 0.2 * Math.sin(T * 7), -0.05 + 0.22 * Math.cos(T * 7), -0.25], k), bg: mixM(p.bg, [-1.3, 0.1, -0.5], k * 0.8), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, -0.25, k), 0] };
}
/** Compter sur ses doigts : les deux mains levées devant la poitrine, bien visibles. */
export function compteDoigts(p: Pose, k: number, T: number, g = 0): Pose {
  if (k <= 0.001) return p;
  const b = 0.04 * Math.sin(T * 9 + g);
  return { ...p, bg: mixM(p.bg, [-1.0 + b, 0.28, -1.55], k), bd: mixM(p.bd, [-1.0 - b, 0.28, -1.55], k), torse: mel(p.torse ?? 0, -0.05, k) };
}
/** Se boucher les oreilles. */
export function oreilles(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-2.55, 0.12, -2.05], k), bd: mixM(p.bd, [-2.55, 0.12, -2.05], k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.16, k), 0] };
}
/** La main droite sur le grand levier ; `bas` 0 (levier en haut) → 1 (abaissé). */
export function levier(p: Pose, k: number, bas = 0): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [mel(-1.85, -1.05, bas), -0.05, -0.15], k) };
}
/** Le doigt tendu loin devant (bras droit). */
export function montreLoin(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bd: mixM(p.bd, [-1.62, 0.08, -0.04], k), torse: mel(p.torse ?? 0, 0.05, k) };
}
/** Bras croisés, il boude. */
export function boude(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.5, -0.5, -1.12], k), bd: mixM(p.bd, [-0.38, -0.5, -1.2], k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.12, k), 0] };
}
/** Bras autour de quelqu'un (il le serre). */
export function serre(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-1.3, -0.35, -0.75], k), bd: mixM(p.bd, [-1.3, -0.35, -0.75], k), torse: mel(p.torse ?? 0, 0.08, k) };
}
/** Un bras posé sur les épaules de quelqu'un, à sa gauche (`g`) ou à sa droite (`d`). */
export function epaule(p: Pose, k: number, cote: "g" | "d"): Pose {
  if (k <= 0.001) return p;
  return cote === "g" ? { ...p, bg: mixM(p.bg, [-0.55, 1.15, -0.5], k) } : { ...p, bd: mixM(p.bd, [-0.55, 1.15, -0.5], k) };
}
/** Bras levés de joie. */
export function hourra(p: Pose, k: number, T: number, g = 0): Pose {
  if (k <= 0.001) return p;
  const s = 0.18 * Math.sin(T * 10 + g);
  return { ...p, bg: mixM(p.bg, [-2.9 + s, 0.3, -0.15], k), bd: mixM(p.bd, [-2.9 - s, 0.3, -0.15], k), tete: [0, -0.3 * k, 0] };
}
void HANCHE;
void PI;

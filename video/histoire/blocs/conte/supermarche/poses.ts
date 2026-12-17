/**
 * « Dans ce supermarché, un caddie abandonné revient toujours vers son propriétaire » (supermarche) — squelette en blocs et poses. Fichier PUR.
 * Squelette et poses de base du monde « projection » (≈ 3 u de haut, bassin à 0,95) ; ce fichier ajoute : pousser un caddie, porter un bébé
 * dans les bras, poser la main sur la poignée (avec tremblement), se pencher (bisou, cadenas), le sursaut quand le caddie cogne les talons,
 * le haussement d'épaules, les mains sur les hanches, porter des sacs de courses.
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type Sq, type V3 } from "../projection/poses";

export { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, course, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, Sq, V3 };

/** Bras tendus vers la poignée d'un caddie (pousser), sur une pose de marche ou debout. */
export function pousse(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, torse: (p.torse ?? 0) + 0.12 * k, bg: mixM(p.bg, [-1.05, 0.12, -0.55], k), bd: mixM(p.bd, [-1.05, 0.12, -0.55], k) };
}
/** Bébé porté dans les bras, contre la poitrine. */
export function porteBebe(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.55, -0.35, -1.75], k), bd: mixM(p.bd, [-0.75, -0.3, -1.6], k), tete: [p.tete?.[0] ?? 0, (p.tete?.[1] ?? 0) + 0.25 * k, 0] };
}
/** Main droite posée sur la poignée devant soi ; `tremble` fait frémir l'avant-bras (temps T). */
export function mainPoignee(p: Pose, k: number, T: number, tremble = 0): Pose {
  if (k <= 0.001) return p;
  const f = tremble * 0.05 * Math.sin(T * 31) * Math.sin(T * 7.3 + 1);
  return { ...p, bd: mixM(p.bd, [-0.95 + f, -0.12, -0.45 + f], k) };
}
/** Main gauche posée sur la poignée devant soi. */
export function mainPoigneeG(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, [-0.95, -0.12, -0.45], k) };
}
/** Se pencher en avant (bisou sur le front d'un bébé, cadenas sur une chaîne). */
export function penche(p: Pose, k: number, bas = 0.55): Pose {
  if (k <= 0.001) return p;
  return { ...p, torse: mel(p.torse ?? 0, bas, k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, 0.35, k), 0] };
}
/** Sursaut (les talons cognés) : `k` 0..1 (pic), bras écartés, buste qui se cambre. */
export function sursautP(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, y: (p.y ?? 0) + 0.1 * k, torse: mel(p.torse ?? 0, -0.18, k), bg: mixM(p.bg, [-0.6, 0.9, -0.6], k), bd: mixM(p.bd, [-0.6, 0.9, -0.6], k), tete: [p.tete?.[0] ?? 0, mel(p.tete?.[1] ?? 0, -0.2, k), 0] };
}
/** Haussement d'épaules, paumes ouvertes (« pourtant… »). */
export function quoi(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, G.quoi(), k), bd: mixM(p.bd, G.quoi(), k) };
}
/** Mains sur les hanches. */
export function hanches(p: Pose, k = 1): Pose {
  if (k <= 0.001) return p;
  return { ...p, bg: mixM(p.bg, G.hanche(), k), bd: mixM(p.bd, G.hanche(), k) };
}
/** Sacs de courses portés au bout des bras (un peu écartés). */
export function sacs(p: Pose): Pose {
  return { ...p, bg: [p.bg[0] * 0.5, 0.2, -0.1], bd: [p.bd[0] * 0.5, 0.2, -0.1] };
}
/** Accroupi (le genou plié), bras vers le bas devant (le cadenas). */
export function accroupi(T: number, k: number): Pose {
  const a = debout(T, 0.4);
  const b: Pose = { y: -0.42, torse: 0.45, tete: [0, 0.25, 0], jg: [-1.4, 0.08, 1.9], jd: [-0.3, -0.06, 1.7], bg: [-0.9, 0.05, -0.5], bd: [-1.0, -0.05, -0.4] };
  return mixP(a, b, lisse(k));
}
/** Pousser fort des deux bras (lancer le caddie, refermer une porte). */
export function poussee(p: Pose, k: number): Pose {
  if (k <= 0.001) return p;
  return { ...p, torse: mel(p.torse ?? 0, 0.3, k), bg: mixM(p.bg, [-1.45, 0.15, -0.05], k), bd: mixM(p.bd, [-1.45, 0.15, -0.05], k) };
}

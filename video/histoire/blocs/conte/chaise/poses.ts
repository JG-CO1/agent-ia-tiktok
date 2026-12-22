/**
 * « Règle n°18 » (chaise) — poses : celles des mondes « maisons » / « fleurs » (squelette en blocs ≈ 2,9 u) et les gestes de l'histoire :
 * assis sur une chaise (pieds au sol), refaire son lacet, assis par terre, agenouillé qui gratte ou qui peint, bras autour des épaules.
 * Fichier PUR. Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { G, H as HM, HANCHE, PI, alea, borne, bras, court, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, tete, tr, vers, type M4, type Mb, type Pose, type V3 } from "../maisons/poses";
export { G, HANCHE, PI, alea, borne, bras, court, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, tete, tr, vers };
export type { M4, Mb, Pose, V3 };
/** Gestes des mondes précédents, plus : `quoi` (paume ouverte, « où ça ? »), `leve` (bras en l'air), `hanche` (poing sur la hanche). */
export const H = { ...HM, quoi: (): Mb => [-0.62, 0.5, -1.15], leve: (k = 0): Mb => [-2.7, 0.35 + 0.2 * k, -0.25], hanche: (): Mb => [0.18, 0.62, -1.25] };

/** Assis sur une assise à `h` (monde), pieds au sol si la jambe le permet ; mains posées devant. */
export function surChaise(T: number, h: number, ech = 1, g = 0): Pose {
  const hip = h / ech + 0.23;
  const a = Math.acos(borne((hip - 0.5) / 0.475, 0.03, 0.85));
  const r = Math.sin(T * 1.5 + g) * 0.02;
  return { y: hip - HANCHE, torse: 0.04 + r, tete: [Math.sin(T * 0.5 + g * 2) * 0.12, 0.02, 0], jg: [-a, 0.03, a], jd: [-a, 0.03, a], bg: [-0.85 + r, 0.04, -0.75], bd: [-0.85 - r, 0.04, -0.75] };
}
/** Penché sur son pied droit, qui refait son lacet (jambe tendue devant, les deux mains au pied). */
export function lacet(T: number, h: number, ech = 1): Pose {
  const p = surChaise(T, h, ech);
  const m = Math.sin(T * 9) * 0.07;
  return { ...p, torse: 0.95, tete: [0.1, 0.25, 0], jd: [-1.25, 0.02, 0.55], bg: [-0.75 + m, -0.32, -0.25], bd: [-0.75 - m, -0.1, -0.25] };
}
/** Assis par terre, jambes allongées devant. */
export function parTerre(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.02;
  return { y: 0.25 - HANCHE, torse: 0.03 + r, tete: [0, 0.02, 0], jg: [-1.38, 0.1, 0.12], jd: [-1.3, 0.12, 0.3], bg: [-0.55 + r, 0.1, -0.6], bd: [-0.55 - r, 0.1, -0.6] };
}
/** À genoux (un genou à terre), penché vers un objet ; `m` = va-et-vient de la main droite (pinceau, ongles). */
export function aGenoux(T: number, m = 0, penche = 0.3): Pose {
  return { y: -0.42, torse: penche, tete: [0, 0.18, 0], jg: [-1.35, 0.08, 1.4], jd: [0.12, 0.08, 1.45], bg: [-0.75, -0.05, -0.55], bd: [-1.05 + 0.22 * m, -0.1 + 0.18 * m, -0.45 - 0.2 * m] };
}
/** Acclame : bras levés qui battent, petits sauts. */
export function acclame(T: number, g = 0): Pose {
  const s = Math.sin(T * 11 + g);
  return { ...debout(T, g), y: Math.max(0, s) * 0.12, bg: [-2.75 + 0.2 * s, 0.35, -0.2], bd: [-2.75 - 0.2 * s, 0.35, -0.2] };
}
/** Marche sur la pointe des pieds, mains levées (surtout ne rien toucher). */
export function pointe(phase: number, amp = 0.7): Pose {
  const p = marche(phase, amp);
  return { ...p, y: (p.y ?? 0) + 0.05, torse: -0.08, bg: [-1.1, 0.35, -1.5], bd: [-1.1, 0.35, -1.5] };
}

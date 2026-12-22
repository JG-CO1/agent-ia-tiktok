/**
 * « Règle n°19 » (rires) — poses : celles du monde « chaise » (squelette en blocs ≈ 2,9 u) et les gestes du RIRE : rire debout ou assis (épaules qui
 * sautent, tête en arrière, mains au ventre), rire plié en deux, rire FORCÉ (petites secousses raides), sur la pointe des pieds, oreille à la porte.
 * Fichier PUR. Membre = [x, z, pli] : x < 0 = vers l'avant ; pli = coude (< 0 vers l'avant) ou genou (> 0 vers l'arrière).
 */
import { H, bras, debout, fen, k01, lisse, marche, mel, mixM, mixP, parTerre, pointe, pt, squelette, surChaise, tete, tr, vers, alea, acclame, aGenoux, PI, HANCHE, type M4, type Mb, type Pose, type V3 } from "../chaise/poses";
export { H, bras, debout, fen, k01, lisse, marche, mel, mixM, mixP, parTerre, pointe, pt, squelette, surChaise, tete, tr, vers, alea, acclame, aGenoux, PI, HANCHE };
export type { M4, Mb, Pose, V3 };

/** « Ha » : impulsions du rire (≈ 5 par seconde), 0..1. */
export const ha = (T: number, g = 0, f = 5.2) => Math.pow(Math.abs(Math.sin(T * f * PI * 0.5 * 2 + g)), 1.4);
/** Ajoute un rire à une pose : `k` 0..1 ; tête en arrière, mains au ventre (ou `plie` : en deux). */
export function rit(p: Pose, T: number, g = 0, k = 1, plie = 0): Pose {
  const s = ha(T, g);
  const b = Math.sin(T * 2.1 + g);
  const q: Pose = {
    ...p,
    y: (p.y ?? 0) + 0.045 * s * k,
    torse: (p.torse ?? 0) + k * (mel(-0.1, 0.42, plie) + 0.07 * s),
    roulis: (p.roulis ?? 0) + 0.07 * b * k,
    tete: [(p.tete?.[0] ?? 0) + 0.12 * b * k, (p.tete?.[1] ?? 0) + k * (mel(-0.2, 0.0, plie) - 0.09 * s), 0.1 * Math.sin(T * 1.7 + g) * k],
    bg: mixM(p.bg, [-0.28 - 0.08 * s, -0.4, -1.2], k),
    bd: mixM(p.bd, [-0.28 - 0.08 * s, -0.4, -1.2], k),
  };
  return q;
}
/** Le rire FORCÉ de Tom, assis, le livre tenu devant lui : épaules raides, petites secousses, le menton qui tremble. */
export function rireForce(p: Pose, T: number, k = 1): Pose {
  const s = ha(T, 0, 3.4);
  const tr2 = 0.02 * Math.sin(T * 41);
  return { ...p, y: (p.y ?? 0) + 0.03 * s * k, torse: 0.06 + 0.06 * s * k, roulis: 0.02 * Math.sin(T * 3) * k, tete: [p.tete?.[0] ?? 0, (p.tete?.[1] ?? 0) - 0.08 * s * k + tr2 * k, 0.04 * Math.sin(T * 2.3)], bg: [-0.4 - 0.05 * s * k, 0.02, -0.6], bd: [-0.4 - 0.05 * s * k, 0.02, -0.6] };
}
/** Tom, assis au bord d'une caisse trop haute : les jambes ballantes. */
export function perche(T: number, h: number, ech: number, bal = 0.12): Pose {
  const p = surChaise(T, h, ech);
  const w = Math.sin(T * 2.6);
  return { ...p, y: h / ech + 0.21 - HANCHE, jg: [-1.38, 0.07, 1.15 + bal * w], jd: [-1.38, 0.07, 1.15 - bal * w], bg: [-0.4, 0.02, -0.6], bd: [-0.4, 0.02, -0.6] };
}
/** Tient un livre ouvert devant soi, assis. */
export const tientLivre = (p: Pose, r = 0): Pose => ({ ...p, bg: [-0.78 + r, -0.12, -0.8], bd: [-0.78 + r, -0.12, -0.8] });
/** Écoute à la porte : penché, une main en appui, l'autre à l'oreille. */
export function ecoute(T: number): Pose {
  return { ...debout(T), torse: 0.16, roulis: 0.05 * Math.sin(T * 1.3), tete: [0.5, 0.05, 0.12], bg: [-1.5, -0.05, -0.35], bd: [-0.5, -0.1, -1.0] };
}
/** Descend un escalier : genoux pliés, bras légèrement écartés, pas lents. */
export function descend(ph: number): Pose {
  const p = marche(ph, 0.6);
  const s = Math.sin(ph);
  return { ...p, torse: 0.1, tete: [0, 0.22, 0], jg: [-0.35 - 0.4 * s, 0.02, 0.45 + 0.3 * s], jd: [-0.35 + 0.4 * s, 0.02, 0.45 - 0.3 * s], bg: [-0.25, 0.3, -0.35], bd: [-0.7, 0.35, -0.5] };
}

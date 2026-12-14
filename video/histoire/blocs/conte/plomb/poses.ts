/**
 * « Règle n°11 » (plomb) — squelette en blocs et poses : ceux du monde « fleurs » (mêmes proportions que l'avatar du dépôt, ≈ 2,8 u), plus les
 * gestes propres à cette histoire (marche LOURDE, flotter, gesticuler en l'air, délacer ses chaussures accroupi, étreindre, rire, danser).
 * Fichier PUR (maths seulement).
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../fleurs/poses";

export { G, HANCHE, PI, alea, assis, assisY, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export type { M4, Mb, Pose, V3 };

/** Gestes propres à l'histoire (bras droit = `bd`, gauche = `bg`). */
export const H = {
  /** mains sur le ventre (fou rire) ; `k` 0..1 = secousse */
  ventre: (k = 0): Mb => [-0.75 - 0.1 * k, -0.5, -1.55],
  /** bras écartés vers le haut (joie, envol) ; `r` = petit battement */
  joie: (r = 0): Mb => [-2.6 + r, 0.55, -0.25],
  /** gesticule en l'air (affolé) */
  agite: (T: number, g = 0): Mb => [-2.1 + 0.9 * Math.sin(T * 9 + g), 0.4 + 0.25 * Math.sin(T * 7 + g), -0.4 - 0.4 * Math.sin(T * 11 + g)],
  /** tend le bras vers le haut pour attraper quelqu'un (cheville) */
  attrape: (r = 0): Mb => [-2.85 + r, 0.08, -0.1],
  /** tire vers le bas (main fermée devant, coude plié) */
  tire: (k: number): Mb => [mel(-2.8, -1.2, k), 0.08, mel(-0.1, -0.9, k)],
  /** étreint (bras qui entourent quelqu'un devant soi) */
  enlace: (r = 0): Mb => [-1.3 + r, -0.48, -1.2],
  /** délace : bras tendus vers les pieds (accroupi) */
  lacet: (T: number, g = 0): Mb => [-0.55 + 0.08 * Math.sin(T * 10 + g), -0.08, -0.35 + 0.12 * Math.sin(T * 12 + g)],
  /** tape dans les mains (applaudit) ; `k` 0..1 */
  clap: (k: number): Mb => [-1.3, -0.45 + 0.25 * k, -0.95],
  /** tient la corde (bras vers le bas, un peu devant) */
  corde: (r = 0): Mb => [-0.4 + r, 0.15, -0.35],
  /** porte un accordéon (bras devant, coudes pliés) ; `k` = soufflet */
  accordeon: (k: number, s = 1): Mb => [-0.85, -0.25 + 0.35 * k * s, -1.25],
  /** mains jointes devant la poitrine (attente, émotion retenue) */
  jointes: (): Mb => [-0.85, -0.42, -1.45],
  /** montre le ciel du doigt */
  pointeHaut: (r = 0): Mb => [-2.7 + r, -0.05, -0.05],
};

/** Marche LOURDE (chaussures de plomb) : pas courts, genoux qui se lèvent haut, petit tassement à chaque appui. */
export function lourd(phase: number, amp = 1): Pose {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  const a = 0.42 * amp;
  return {
    y: -0.05 - 0.05 * Math.abs(s) * amp,
    torse: 0.1,
    roulis: 0.06 * s,
    tete: [0, 0, 0],
    jg: [-Math.max(0, -s) * a * 1.5 + Math.max(0, s) * a * 0.5, 0.02, Math.max(0, -c) * 0.9 * amp],
    jd: [-Math.max(0, s) * a * 1.5 + Math.max(0, -s) * a * 0.5, 0.02, Math.max(0, c) * 0.9 * amp],
    bg: [s * a * 0.6, 0.18, -0.3],
    bd: [-s * a * 0.6, 0.18, -0.3],
  };
}
/** Flotte dans l'air : jambes pendantes, un peu pliées, qui battent doucement. */
export function flotte(T: number, g = 0, k = 1): Pose {
  const b = Math.sin(T * 2.2 + g);
  return { y: 0, torse: 0.05 * k, tete: [0, 0, 0], jg: [-0.15 * k + 0.12 * b * k, 0.06 * k, 0.35 * k + 0.1 * b * k], jd: [-0.05 * k - 0.12 * b * k, 0.06 * k, 0.5 * k - 0.1 * b * k], bg: [-0.35 * k, 0.45 * k, -0.4 * k], bd: [-0.35 * k, 0.45 * k, -0.4 * k] };
}
/** Accroupi (un genou à terre) pour délacer ses chaussures. */
export function accroupi(T: number, g = 0): Pose {
  return { y: -0.55, torse: 0.7, tete: [0, 0.35, 0], jg: [-1.6, 0.06, 1.9], jd: [-0.25, 0.06, 1.95], bg: H.lacet(T, g), bd: H.lacet(T, g + 1.3) };
}
/** Penché sur ses pieds, assis (délace ses chaussures sur le banc). */
export function penche(T: number, h: number, g = 0): Pose {
  const p = assis(T, h, g);
  return { ...p, torse: 0.75, tete: [0, 0.3, 0], bg: H.lacet(T, g), bd: H.lacet(T, g + 1.1), jg: [-1.2, 0.02, 1.2], jd: [-1.2, 0.02, 1.2] };
}
/** Danse en flottant : bras qui se balancent, petit roulis. */
export function danse(T: number, g = 0): Pose {
  const s = Math.sin(T * 4.6 + g);
  const p = flotte(T, g, 0.8);
  return { ...p, roulis: 0.12 * s, tete: [0.15 * s, -0.05, 0.08 * s], bg: [-1.6 + 0.6 * s, 0.6, -0.6], bd: [-1.6 - 0.6 * s, 0.6, -0.6] };
}
/** Assis sur un faîte de toit, jambes de part et d'autre. */
export function surToit(T: number, g = 0): Pose {
  const p = assis(T, 0.3, g);
  return { ...p, jg: [-0.9, 0.55, 0.6], jd: [-0.9, 0.55, 0.6] };
}
/** Lacet pour regarder de `a` vers `b`. */
export const vers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);
/** Fondu d'angle (le plus court chemin). */
export const melA = (x: number, y: number, k: number) => x + Math.atan2(Math.sin(y - x), Math.cos(y - x)) * k;
export const bras = (p: Pose, bd?: Mb, bg?: Mb): Pose => ({ ...p, bd: bd ?? p.bd, bg: bg ?? p.bg });
export const tete = (p: Pose, lacet: number, tangage: number, roulis = 0): Pose => ({ ...p, tete: [lacet, tangage, roulis] });

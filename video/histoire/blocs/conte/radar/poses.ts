/**
 * « Le radar piéton » (humour) — poses du livreur et du policier. Fichier PUR (maths seulement) : utilisé par l'histoire, les plans (visée des têtes) et le dessin.
 * Le squelette en blocs (≈ 3 u de haut, bassin à 0,95) et les poses de base viennent du monde « bakoutoubo » (mêmes conventions) :
 * Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral (> 0 : vers l'extérieur) ; pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 * Les cycles de marche et de course sont procéduraux (phase = distance parcourue) : les pieds avancent à la vitesse du sol, sans glisser.
 */
import { G, HANCHE, PI, alea, assis, borne, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, centreTete, type M4, type Mb, type Pose, type V3 } from "../bakoutoubo/poses";

export { G, HANCHE, PI, alea, assis, borne, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, centreTete };
export type { M4, Mb, Pose, V3 };

/** Marche (phase en radians ; `amp` 1 = marche, 1,7 = course). Reprise du cycle de base avec genou plus marqué. */
export function pas(phase: number, amp = 1): Pose {
  const p = marche(phase, amp);
  return p;
}
/** Course de dessin animé : buste penché, bras qui pompent coudes pliés. */
export function course(phase: number, amp = 1.75): Pose {
  const s = Math.sin(phase);
  const p = marche(phase, amp);
  p.torse = 0.3;
  p.tete = [0, -0.22, 0];
  p.bg = [s * 1.0, 0.12, -1.5];
  p.bd = [-s * 1.0, 0.12, -1.5];
  p.y = (p.y ?? 0) + Math.abs(Math.cos(phase)) * 0.1;
  return p;
}
/** Marche au ralenti exagérée (mime) : genou très haut, bras en balancier large, buste légèrement en arrière. */
export function ralenti(phase: number): Pose {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    y: Math.abs(c) * 0.04,
    torse: -0.08,
    tete: [0, 0.05, 0],
    jg: [-Math.max(0, s) * 1.35 + Math.max(0, -s) * 0.35, 0.02, Math.max(0, s) * 1.6],
    jd: [-Math.max(0, -s) * 1.35 + Math.max(0, s) * 0.35, 0.02, Math.max(0, -s) * 1.6],
    bg: [s * 0.9, 0.25, -0.7 - 0.4 * Math.max(0, -s)],
    bd: [-s * 0.9, 0.25, -0.7 - 0.4 * Math.max(0, s)],
  };
}
/** Petits pas de pingouin : jambes raides, minuscules pas, roulis de tout le corps, bras raides écartés, mains qui battent. */
export function pingouin(phase: number, T: number, pointes = 0): Pose {
  const s = Math.sin(phase);
  const bat = Math.sin(T * 26) * 0.12;
  return {
    y: 0.03 * Math.abs(Math.cos(phase)) + 0.1 * pointes,
    torse: 0,
    roulis: 0.2 * s,
    tete: [0, -0.06, -0.12 * s],
    jg: [-0.16 * s, 0.1, 0],
    jd: [0.16 * s, 0.1, 0],
    bg: [0.05, 0.42 + bat, -0.05],
    bd: [0.05, 0.42 - bat, -0.05],
  };
}
/** Statue : bras droit levé vers le ciel, main gauche sur le cœur, jambe en avant ; parfaitement immobile (aucune respiration). */
export function statue(): Pose {
  return { y: 0, torse: -0.04, tete: [0.25, -0.18, 0], jg: [-0.32, 0.06, 0.12], jd: [0.18, 0.06, 0.25], bg: [-1.15, -0.45, -1.9], bd: [-2.75, -0.18, -0.05] };
}
/** Saut d'obstacle (k 0 → 1 : appel, suspension, réception) : jambes repliées en l'air. */
export function saut(k: number, phase: number): Pose {
  const p = course(phase);
  const h = Math.sin(PI * borne(k));
  p.jg = mixM(p.jg, [-1.4, 0.05, 1.9], h);
  p.jd = mixM(p.jd, [-0.4, 0.05, 1.6], h);
  p.bg = mixM(p.bg, [-2.6, 0.55, -0.3], h);
  p.y = (p.y ?? 0) + 1.15 * h;
  return p;
}
/** Dérapage sur les talons : corps rejeté en arrière, jambes devant, bras qui moulinent. */
export function derapage(T: number): Pose {
  const m = Math.sin(T * 30) * 0.4;
  return { y: -0.12, torse: -0.35, tete: [0, 0.25, 0], jg: [-0.75, 0.12, 0.15], jd: [-0.5, 0.12, 0.3], bg: [-2.3 + m, 0.7, -0.4], bd: [-2.3 - m, 0.7, -0.4] };
}
/** Le policier écrit dans son carnet à souches : carnet tenu à gauche devant la poitrine, stylo qui gratte à droite. */
export function ecrit(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bg = [-0.95, -0.42, -1.2];
  p.bd = [-0.9 + Math.sin(T * 23) * 0.05, -0.25, -1.3 + Math.sin(T * 17) * 0.06];
  p.tete = [0, 0.38, 0];
  return p;
}
/** Bras croisés (attente sévère). */
export function croise(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bg = [-0.95, -0.55, -1.75];
  p.bd = [-0.85, -0.55, -1.7];
  return p;
}
/** Abattu : épaules tombées, tête basse, bras ballants. */
export function abattu(T: number): Pose {
  return { y: -0.04, torse: 0.22, tete: [0, 0.32, 0], jg: [0, 0.05], jd: [0, 0.05], bg: [0.08 + Math.sin(T * 1.1) * 0.02, 0.02, -0.05], bd: [0.08, 0.02, -0.05] };
}
/** Colère : poings levés qui tremblent. */
export function rage(T: number): Pose {
  const r = Math.sin(T * 41) * 0.12;
  return { y: 0.02, torse: 0.08, tete: [0, -0.12, 0.05 * Math.sin(T * 37)], jg: [-0.1, 0.22, 0.1], jd: [0.1, 0.22, 0.1], bg: [-2.5 + r, 0.55, -1.1], bd: [-2.5 - r, 0.55, -1.1] };
}
/** Assis sur un banc, une part de pizza à la bouche (`k` = bras droit vers la bouche). */
export function mange(T: number, h: number, k: number): Pose {
  const p = assis(T, h, 2);
  p.bg = [-0.75, 0.15, -0.6];
  p.bd = mixM([-0.8, -0.1, -1.0], [-1.5, -0.42, -2.05], k);
  p.tete = [0, -0.05 + 0.08 * k, 0];
  return p;
}
/** Position (monde) de la main gauche / droite d'un personnage. */
export function main(p: V3, ry: number, pose: Pose, cote: "g" | "d", ech = 1, rx = 0): V3 {
  const sq = squelette(p, ry, pose, ech, rx);
  return pt(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}
/** Repère de la main (pour tenir un objet). */
export function repereMain(p: V3, ry: number, pose: Pose, cote: "g" | "d", ech = 1, rx = 0): M4 {
  const sq = squelette(p, ry, pose, ech, rx);
  return tr(cote === "g" ? sq.coudeG : sq.coudeD, [0, -0.5, 0.05]);
}
export const enTete = centreTete;
void fen;
void k01;
void lisse;
void mel;
void mixP;
void sursaut;
void alea;
void G;
void HANCHE;

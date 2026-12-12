/**
 * « Poirville » (humour) — poses des personnages (copie de « bourgoui »). Fichier PUR (maths seulement) : utilisé par l'histoire, les plans (visée des têtes) et le dessin.
 * Le squelette en blocs (≈ 2,75 u de haut, bassin à 0,95) et les poses de base viennent des mondes « bakoutoubo », « radar » et « commissariat »
 * (mêmes conventions). Membre = [x, z, pli] : x < 0 = vers l'avant, x ≈ -π = levé ; z = écart latéral (> 0 : vers l'extérieur) ;
 * pli = coude (< 0 : vers l'avant) ou genou (> 0 : vers l'arrière).
 */
import { G, HANCHE, PI, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr, type M4, type Mb, type Pose, type V3 } from "../bakoutoubo/poses";
import { abattu, course, croise, main, rage, repereMain } from "../radar/poses";
import { tampon } from "../commissariat/poses";

export { G, HANCHE, PI, alea, assis, borne, centreTete, debout, fen, k01, lisse, marche, mel, mixM, mixP, pt, squelette, sursaut, tr };
export { abattu, course, croise, main, rage, repereMain, tampon };
export type { M4, Mb, Pose, V3 };

/** Hauteur d'assise des chaises de la terrasse du café. */
export const ASSISE = 0.62;

/** Marche (phase = distance parcourue × 3,4) ; `amp` 0,8 = calme, 1 = normale. */
export const pas = (phase: number, amp = 1): Pose => marche(phase, amp);

/** Porte un plateau / un gâteau devant lui, à deux mains, avant-bras à l'horizontale (mains ≈ 1,35 u). */
export function porte(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bg = [-0.32, -0.12, -0.95];
  p.bd = [-0.32, -0.12, -0.95];
  return p;
}
/** Il titube sous le poids (jour 5) : roulis, petits pas de côté, genoux qui plient. */
export function titube(T: number, k = 1): Pose {
  const s = Math.sin(T * 3.1);
  const p = porte(T, 1);
  p.roulis = 0.14 * s * k;
  p.torse = 0.1 * k;
  p.y = -0.05 * k - 0.04 * Math.abs(Math.sin(T * 6.2)) * k;
  p.jg = [-0.18 * k + 0.12 * s * k, 0.12 * k, 0.32 * k];
  p.jd = [0.1 * k - 0.12 * s * k, 0.12 * k, 0.28 * k];
  p.tete = [0.1 * s * k, 0.05, -0.12 * s * k];
  return p;
}
/** Bras levés (joie, chœur de la foule) ; `k` 0..1 ; petite agitation. */
export function bravo(base: Pose, k: number, T: number, g = 0): Pose {
  if (k <= 0.001) return base;
  const r = Math.sin(T * 11 + g) * 0.12;
  return { ...base, bg: mixM(base.bg, [-2.85 + r, 0.45, -0.25], k), bd: mixM(base.bd, [-2.85 - r, 0.45, -0.25], k) };
}
/** Un bras levé (main droite), verre ou poing en l'air. */
export function trinque(base: Pose, k: number, T: number, g = 0): Pose {
  if (k <= 0.001) return base;
  const r = Math.sin(T * 9 + g) * 0.1;
  return { ...base, bd: mixM(base.bd, [-2.7 + r, -0.15, -0.35], k) };
}
/** « NON ! » : bras jetés en l'air et écartés, buste en arrière. */
export function cri(T: number): Pose {
  const r = Math.sin(T * 40) * 0.06;
  return { y: 0.02, torse: -0.16, tete: [0, -0.25, 0], jg: [-0.1, 0.28, 0.12], jd: [0.1, 0.28, 0.12], bg: [-2.4 + r, 1.0, -0.35], bd: [-2.4 - r, 1.0, -0.35] };
}
/** Mains posées sur le pupitre (le maire, puis Malo). */
export function pupitre(T: number, g = 0): Pose {
  const p = debout(T, g);
  p.bg = [-0.85, -0.12, -0.55];
  p.bd = [-0.85, -0.12, -0.55];
  return p;
}
/** Tend quelque chose à deux mains (l'écharpe, le gâteau, la chèvre). */
export function tend(base: Pose, k: number): Pose {
  if (k <= 0.001) return base;
  return { ...base, bg: mixM(base.bg, [-1.3, -0.15, -0.3], k), bd: mixM(base.bd, [-1.3, -0.15, -0.3], k) };
}
/** Désigne quelque chose de la main droite, paume ouverte (le boulanger présente ; le libraire). */
export function presente(base: Pose, k: number): Pose {
  if (k <= 0.001) return base;
  return { ...base, bd: mixM(base.bd, [-1.15, 0.75, -0.5], k) };
}
/** L'index levé (« une baguette ») : main droite. */
export function index(base: Pose, k: number): Pose {
  if (k <= 0.001) return base;
  return { ...base, bd: mixM(base.bd, [-2.2, 0.05, -1.55], k) };
}
/** Les deux mains sur les joues (choc, désespoir). */
export function joues(base: Pose, k: number): Pose {
  if (k <= 0.001) return base;
  return { ...base, bg: mixM(base.bg, [-1.0, -0.5, -2.45], k), bd: mixM(base.bd, [-1.0, -0.5, -2.45], k) };
}
/** Mascotte qui danse (jour 4) : bras en l'air qui ondulent, petits sauts. */
export function danse(T: number): Pose {
  const s = Math.sin(T * 7);
  return {
    y: 0.08 * Math.abs(Math.sin(T * 7)),
    torse: 0,
    roulis: 0.12 * s,
    tete: [0.15 * s, -0.1, 0.1 * s],
    jg: [-0.25 * Math.max(0, s), 0.18, 0.4 * Math.max(0, s)],
    jd: [-0.25 * Math.max(0, -s), 0.18, 0.4 * Math.max(0, -s)],
    bg: [-2.6 + 0.3 * s, 0.7, -0.4],
    bd: [-2.6 - 0.3 * s, 0.7, -0.4],
  };
}
/** Applaudit (`T` : battement). */
export function applaudit(base: Pose, k: number, T: number): Pose {
  if (k <= 0.001) return base;
  const c = 0.5 + 0.5 * Math.sin(T * 22);
  return { ...base, bg: mixM(base.bg, [-1.3, -0.5 + 0.25 * c, -0.9], k), bd: mixM(base.bd, [-1.3, -0.5 + 0.25 * c, -0.9], k) };
}
/** Retire l'écharpe par-dessus la tête (k 0..1 : mains montent puis redescendent devant). */
export function retire(base: Pose, k: number): Pose {
  if (k <= 0.001) return base;
  const h = Math.sin(PI * borne(k));
  const bras: Mb = [mel(-1.3, -3.0, h), -0.15, mel(-0.3, -0.9, h)];
  return { ...base, bg: mixM(base.bg, bras, borne(k * 3)), bd: mixM(base.bd, bras, borne(k * 3)) };
}
/** La fillette tient la laisse de la chèvre (main droite basse vers l'extérieur). */
export function laisse(base: Pose): Pose {
  return { ...base, bd: [-0.4, 0.35, -0.2] };
}
export const enTete = centreTete;
void alea;
void sursaut;
void pt;
void tr;
void HANCHE;
void G;
void fen;
void k01;
void lisse;
void mixP;
void assis;
void abattu;
void course;
void croise;
void rage;
void main;
void repereMain;

/**
 * « Je reviens » (humour) — poses des personnages : marche au pas, course bras en l'air, panique, accusation, mégaphone, chronomètre, salut, bras croisés, mains aux poches,
 * essoufflé, clé de 12 traînée, etc. Les angles suivent la convention de l'avatar : bras `x` négatif = vers l'avant, `z` = écart latéral, `pli` = coude.
 * Fonctions de fenêtre (`fen`, `imp`) pour caler les gestes sur les mots.
 */
import { type Membre, type Pose, melPose, poseDebout, poseMarche } from "../../avatar";
import { poseCourse, poseHausse } from "../../ville/anim";
import { entre, lisse } from "../../maths";

export { melPose, poseDebout, poseMarche, poseCourse, poseHausse };
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const PI = Math.PI;
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
/** Fenêtre : monte de a à b, tient, redescend de c à d (0 → 1 → 0). */
export const fen = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
/** Impulsion brève : monte vite à `t`, retombe en `dur` secondes. */
export const imp = (T: number, t: number, dur = 0.4) => (T < t ? 0 : Math.exp(-(T - t) / (dur / 3)) * Math.min(1, (T - t) / 0.04));
/** Saut : parabole de hauteur h (unités) sur dur secondes à partir de t. */
export const saut = (T: number, t: number, h: number, dur = 0.5) => {
  const u = (T - t) / dur;
  return u < 0 || u > 1 ? 0 : 4 * h * u * (1 - u);
};
export const trembl = (T: number, f = 30, a = 1) => Math.sin(T * f) * a;

export const repos = (T: number, g = 0): Pose => poseDebout(T, g);
/** Marche au pas : genoux hauts, bras raides, buste droit (le policier). */
export function poseAuPas(phase: number): Pose {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    y: Math.abs(c) * 0.08 - 0.02,
    torse: -0.05,
    tete: [0, 0],
    jambeG: mb(-s * 0.85, 0, Math.max(0, -c) * 1.25),
    jambeD: mb(s * 0.85, 0, Math.max(0, c) * 1.25),
    brasG: mb(s * 1.0, 0.04, -0.12),
    brasD: mb(-s * 1.0, 0.04, -0.12),
  };
}
/** Course bras en l'air, de panique (l'habitant, le maire). */
export function poseCoursePanique(phase: number, T: number): Pose {
  const p = poseCourse(phase);
  const f = Math.sin(T * 17) * 0.18;
  return { ...p, torse: 0.12, brasG: mb(-2.7 + f, 0.45, -0.15), brasD: mb(-2.7 - f, 0.45, -0.15) };
}
/** Course penchée, bras en arrière (sprint). */
export function poseSprint(phase: number): Pose {
  const p = poseCourse(phase);
  return { ...p, torse: 0.4, tete: [0, -0.1] };
}
/** Panique à l'arrêt : bras levés qui tremblent, genoux qui flageolent. */
export function posePanique(T: number, g = 0, k = 1): Pose {
  const f = Math.sin(T * 19 + g) * 0.16 * k;
  return {
    y: -0.04 * k + Math.sin(T * 23) * 0.015,
    torse: -0.05 * k,
    tete: [0, 0],
    jambeG: mb(0.05, 0.08, 0.2 * k + f * 0.3),
    jambeD: mb(-0.05, 0.08, 0.2 * k - f * 0.3),
    brasG: mb(-2.75 * k + f, 0.5 * k, -0.1),
    brasD: mb(-2.75 * k - f, 0.5 * k, -0.1),
  };
}
/** Le doigt accusateur (bras droit tendu, main gauche sur la hanche). */
export function poseAccuse(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 13 + g) * 0.05 * k;
  return { ...poseDebout(T, g), torse: 0.1 * k, brasD: mb(-1.6 * k + r, -0.05, -0.05), brasG: mb(0.25 * k, 0.55 * k, -1.7 * k), tete: [0, 0] };
}
/** Mégaphone : bras droit levé devant la bouche (k = 0 : le long du corps, 1 : à la bouche) ; l'autre bras sur la hanche. */
export function poseMega(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 16 + g) * 0.04 * k;
  return { ...poseDebout(T, g), torse: -0.04 * k, brasD: mb(-1.0 * k, -0.1, -1.95 * k + r), brasG: mb(0.2 * k, 0.5 * k, -1.65 * k), tete: [0, 0] };
}
/** Chronomètre : bras gauche tendu devant, montre à bout de bras. */
export function poseChrono(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), brasG: mb(-1.35 * k, 0.1, -0.35 * k), brasD: mb(0.2 * k, 0.5 * k, -1.65 * k), tete: [0, 0] };
}
/** Les deux : mégaphone à la bouche et chronomètre tendu. */
export function poseMegaChrono(T: number, g = 0, k = 1): Pose {
  const m = poseMega(T, g, 1);
  return { ...m, brasG: mb(-1.35 * k, 0.1, -0.35 * k) };
}
export function poseSalue(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), brasD: mb(-2.5 * k, 0.5 * k, -2.0 * k), tete: [0, 0] };
}
export function poseCroise(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.02;
  return { ...poseDebout(T, g), brasG: mb(-0.55 * k + r, -0.5 * k, -2.1 * k), brasD: mb(-0.65 * k - r, -0.5 * k, -2.1 * k), tete: [0, 0] };
}
export function posePoches(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 1.1 + g) * 0.015;
  return { ...poseDebout(T, g), brasG: mb(0.22 * k + r, 0.25 * k, -0.35 * k), brasD: mb(0.22 * k - r, 0.25 * k, -0.35 * k), tete: [0, 0] };
}
export function poseEssouffle(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 11 + g) * 0.05 * k;
  return {
    y: -0.22 * k,
    torse: 0.85 * k + r,
    tete: [0, 0.2 * k],
    jambeG: mb(0, 0.05, 0.4 * k),
    jambeD: mb(0, 0.05, 0.4 * k),
    brasG: mb(-0.45 * k, 0.1, -0.35 * k),
    brasD: mb(-0.45 * k, 0.1, -0.35 * k),
  };
}
/** Traîne une clé géante : penché en avant, un bras tendu derrière. */
export function poseTraine(phase: number, k = 1): Pose {
  const p = poseMarche(phase, 1.1);
  return { ...p, torse: 0.55 * k, brasD: mb(0.9, 0.1, -0.1), brasG: mb(0.55, 0.15, -0.1) };
}
/** Brandit la clé : fier, bras levé. */
export function poseFier(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 2.2 + g) * 0.05;
  return { ...poseDebout(T, g), torse: -0.08 * k, brasD: mb(-0.8 * k, -0.1, -1.3 * k), brasG: mb(-0.5 * k + r, 0.55 * k, -0.9 * k), tete: [0, -0.06 * k] };
}
/** Hausse les épaules, mains ouvertes (bras plié, paumes en l'air). */
export function poseShrug(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 5 + g) * 0.03;
  return { ...poseDebout(T, g), y: 0.05 * k, brasG: mb(-0.5 * k, 0.55 * k + r, -1.45 * k), brasD: mb(-0.5 * k, 0.55 * k - r, -1.45 * k), tete: [0, 0] };
}
/** Furie : bras tendus vers le haut, poings, buste qui tremble. */
export function poseFurie(T: number, g = 0, k = 1): Pose {
  const f = Math.sin(T * 27 + g) * 0.12 * k;
  return { ...poseDebout(T, g), y: Math.sin(T * 22) * 0.03 * k, torse: 0.12 * k + f * 0.3, brasG: mb(-2.6 * k + f, 0.7 * k, -0.2), brasD: mb(-2.6 * k - f, 0.7 * k, -0.2), tete: [0, 0] };
}
/** Pose du « C'est quoi ÇA ? » : les deux mains en avant, paumes ouvertes, tête rentrée. */
export function poseQuoi(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), torse: 0.05 * k, brasG: mb(-1.2 * k, 0.35 * k, -0.7 * k), brasD: mb(-1.2 * k, 0.35 * k, -0.7 * k), tete: [0, 0] };
}
/** Écrit sur un carnet : bras gauche porte le carnet, droit griffonne. */
export function poseNote(T: number, g = 0, k = 1): Pose {
  const w = Math.sin(T * 14 + g) * 0.1 * k;
  return { ...poseDebout(T, g), torse: 0.08 * k, tete: [0, 0.18 * k], brasG: mb(-1.15 * k, 0.05, -1.0 * k), brasD: mb(-1.2 * k + w, -0.15, -1.2 * k) };
}
/** Pointe du doigt vers le haut (idée / « 12 »). */
export function poseDoigtHaut(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), brasD: mb(-2.5 * k, 0.15, -0.2), tete: [0, 0] };
}
/** Penché sur la table, mains à plat. */
export function poseTable(T: number, g = 0, k = 1): Pose {
  const r = Math.sin(T * 4 + g) * 0.02;
  return { ...poseDebout(T, g), torse: 0.55 * k + r, tete: [0, -0.12 * k], brasG: mb(-1.1 * k, 0.2, -0.45 * k), brasD: mb(-1.1 * k, 0.2, -0.45 * k) };
}
/** Salut militaire raide + un doigt sur la couture. */
export function poseGarde(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), brasG: mb(0, 0.02, 0), brasD: mb(-2.4 * k, 0.5 * k, -2.0 * k) };
}
/** Montre au poignet regardée (le maire). */
export function poseMontreBras(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), tete: [0, 0.14 * k], brasG: mb(-1.0 * k, -0.2 * k, -1.7 * k), brasD: mb(0.1, 0.1, -0.1) };
}
/** Signe de la main (au revoir, « je vous laisse »). */
export function poseAdieu(T: number, g = 0, k = 1): Pose {
  const w = Math.sin(T * 12 + g) * 0.4 * k;
  return { ...poseDebout(T, g), brasD: mb(-2.6 * k, 0.55 * k + w, -0.2) };
}
export function poseAssisChaise(T: number, g = 0, hauteur = 1.15): Pose {
  const r = Math.sin(T * 1.3 + g) * 0.015;
  return { y: hauteur - 0.95, torse: -0.12, tete: [0, 0], jambeG: mb(-1.5, 0.05, 1.4), jambeD: mb(-1.5, 0.05, 1.4), brasG: mb(-0.2, 0.15, -0.5), brasD: mb(-0.2 + r, 0.15, -0.5) };
}
/** Vole dans les airs (chute libre) : membres écartés. */
export function poseVol(T: number, g = 0): Pose {
  const f = Math.sin(T * 20 + g) * 0.2;
  return { ...poseDebout(T, g), brasG: mb(-2.2 + f, 0.9, -0.2), brasD: mb(-2.2 - f, 0.9, -0.2), jambeG: mb(-0.6, 0.35, 0.3), jambeD: mb(-0.3, -0.35, 0.3) };
}
/** À plat, assommé (allongé : le décalage est géré par rx). */
export function poseKO(T: number, g = 0): Pose {
  const r = Math.sin(T * 2 + g) * 0.04;
  return { ...poseDebout(T, g), brasG: mb(-0.2 + r, 0.9, 0), brasD: mb(-0.2 - r, 0.9, 0), jambeG: mb(0, 0.25, 0), jambeD: mb(0, -0.25, 0) };
}
/** Plaqué contre la vitre : bras écartés, jambes écartées. */
export function posePlaque(T: number, g = 0): Pose {
  const r = Math.sin(T * 9 + g) * 0.03;
  return { ...poseDebout(T, g), y: 0, torse: -0.0, brasG: mb(-1.5 + r, 0.55, -0.15), brasD: mb(-1.5 - r, 0.55, -0.15), jambeG: mb(-0.1, 0.3, 0), jambeD: mb(-0.1, 0.3, 0) };
}
export const mel = melPose;

/**
 * « Rococo » (humour) — poses : chorégraphie du groupe (pas glissés à droite et à gauche, bras, demi-tour, pose finale synchronisée), pose de superstar du héros, démarche de frimeur,
 * livreur qui serre son colis, policier en pause qui boit son café, policier qui danse (moonwalk, saut, grand écart, pose spectaculaire), geste des lunettes et de l'uniforme ouvert.
 * Convention de l'avatar : bras `x` négatif = vers l'avant/le haut, `z` = écart latéral (positif = vers l'extérieur), `pli` = coude ; jambes : `x` négatif = vers l'avant, `pli` = genou.
 * Fonctions de fenêtre (`fen`, `imp`, `saut`) importées de « Je reviens » pour caler les gestes.
 */
import { type Membre, type Pose, melPose, poseDebout, poseMarche } from "../../avatar";
import { fen, imp, k01, saut, poseCourse, poseCroise, poseShrug, poseHausse } from "../jereviens/poses";
import { poseEpuise, poseRit, poseChoc, poseCrie } from "../inventeur/poses";

export { fen, imp, k01, saut, melPose, poseDebout, poseMarche, poseCourse, poseCroise, poseShrug, poseHausse, poseEpuise, poseRit, poseChoc, poseCrie };
export const PI = Math.PI;
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
export const mix = (a: Pose, b: Pose, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : melPose(a, b, k));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;

/** Démarche de frimeur : genoux hauts, buste en arrière, bras qui balancent largement. */
export function poseSwagger(phase: number, T: number): Pose {
  const p = poseMarche(phase, 1.35);
  return { ...p, torse: -0.12, tete: [0, -0.1], y: (p.y ?? 0) + 0.04, brasG: mb(Math.sin(phase) * 0.95, 0.35 + Math.sin(T * 3) * 0.04, -0.5), brasD: mb(-Math.sin(phase) * 0.95, 0.35, -0.5) };
}
/** Marche normale du passant (légère). */
export const poseNormale = (phase: number): Pose => poseMarche(phase, 0.9);

/** Pose de superstar : une main vers le ciel, l'autre sur la hanche, jambes écartées, menton relevé. `k` = intensité. */
export function poseSuperstar(T: number, k = 1): Pose {
  const w = Math.sin(T * 9) * 0.04 * k;
  return { y: -0.14 * k, torse: -0.14 * k, tete: [0, -0.22 * k], roulis: 0.1 * k, roulisTete: 0.14 * k, brasD: mb(-2.85 * k + w, 0.2 * k, -0.15 * k), brasG: mb(0.2 * k, 0.6 * k, -1.7 * k), jambeG: mb(0, 0.42 * k, 0.1 * k), jambeD: mb(-0.2 * k, 0.5 * k, 0.5 * k) };
}
/** Balancement de groove : genoux qui plient en rythme, coudes qui balancent. */
export function poseGroove(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 8 + g);
  const b = Math.abs(Math.sin(T * 4 + g * 0.5));
  return { y: -0.1 * k * b, torse: 0.04 * k, tete: [0, 0], roulis: 0.05 * k * s, brasG: mb(-0.4 * k + 0.25 * s * k, 0.55 * k, -1.2 * k), brasD: mb(-0.4 * k - 0.25 * s * k, 0.55 * k, -1.2 * k), jambeG: mb(0, 0.14 * k, 0.28 * k * b), jambeD: mb(0, 0.14 * k, 0.28 * k * (1 - b)) };
}
/** Pas glissé latéral : `u` (0..1) avancement du pas, `dir` = +1 vers la droite du danseur (mouvement vers son côté droit), -1 vers la gauche. */
export function poseGlisse(u: number, dir: 1 | -1, T: number): Pose {
  const s = Math.sin(u * PI);
  const lead = dir > 0 ? "jambeD" : "jambeG";
  const trail = dir > 0 ? "jambeG" : "jambeD";
  const p: Pose = {
    y: -0.1 * s,
    torse: 0.04,
    tete: [0, 0],
    roulis: -0.12 * dir * s,
    brasG: mb(-0.5 + 0.3 * Math.sin(T * 14), 0.55, -1.15),
    brasD: mb(-0.5 - 0.3 * Math.sin(T * 14), 0.55, -1.15),
    jambeG: mb(0, 0.1, 0),
    jambeD: mb(0, 0.1, 0),
  };
  p[lead] = mb(0, 0.1 + 0.55 * s, 0.25 * s);
  p[trail] = mb(0, 0.1 + 0.15 * s, 0.35 * s);
  return p;
}
/** Mouvement des bras : les deux bras montent et descendent en vague (u 0..1 sur la durée du mouvement). */
export function poseBras(u: number, T: number): Pose {
  const a = Math.sin(u * PI * 3);
  const b = Math.sin(u * PI * 3 + PI / 2);
  return { y: -0.06, torse: -0.04, tete: [0, 0], brasG: mb(-1.45 - 1.0 * a, 0.5 + 0.5 * Math.abs(b), -0.2), brasD: mb(-1.45 + 1.0 * a, 0.5 + 0.5 * Math.abs(b), -0.2), jambeG: mb(0, 0.12, 0.2 + 0.1 * Math.sin(T * 14)), jambeD: mb(0, 0.12, 0.2 - 0.1 * Math.sin(T * 14)) };
}
/** Demi-tour : bras collés, genoux pliés, petite impulsion (u 0..1). */
export function poseTour(u: number): Pose {
  const s = Math.sin(u * PI);
  return { y: 0.05 * s, torse: 0.0, tete: [0, 0], brasG: mb(-0.6, 0.5, -1.3), brasD: mb(-0.6, 0.5, -1.3), jambeG: mb(0, 0.1, 0.25 * s), jambeD: mb(-0.3 * s, 0.1, 0.1) };
}
/** Pose finale collective (identique pour tous) : un bras vers le ciel, l'autre main sur la hanche, hanche déjetée, tête penchée vers la caméra. */
export function poseFinale(T: number, k = 1): Pose {
  const w = Math.sin(T * 10) * 0.025 * k;
  return { y: -0.08 * k, torse: -0.12 * k, tete: [0.1 * k, -0.18 * k], roulis: 0.1 * k, roulisTete: 0.16 * k, brasD: mb(-2.8 * k + w, 0.22 * k, -0.15 * k), brasG: mb(0.2 * k, 0.6 * k, -1.7 * k), jambeG: mb(0, 0.38 * k, 0.1 * k), jambeD: mb(-0.35 * k, 0.15 * k, 0.65 * k) };
}
/** Le livreur : un gros colis serré à deux bras devant le torse (le colis est dessiné entre les mains). */
export function poseColis(T: number, k = 1): Pose {
  const r = Math.sin(T * 2.4) * 0.02 * k;
  return { ...poseDebout(T, 0.4), torse: -0.04 * k, brasG: mb(-1.2 * k + r, 0.12 * k, -1.2 * k), brasD: mb(-1.2 * k - r, 0.12 * k, -1.2 * k) };
}
/** Le livreur marche en portant le colis. */
export function poseMarcheColis(phase: number): Pose {
  const p = poseMarche(phase, 0.95);
  return { ...p, torse: -0.04, brasG: mb(-1.2, 0.12, -1.2), brasD: mb(-1.2, 0.12, -1.2) };
}
/** Colis à deux mains : groove (genoux qui plient, colis qui rebondit avec lui). */
export function poseColisGroove(T: number, k = 1): Pose {
  const g = poseGroove(T, 0.4, k);
  return { ...g, brasG: mb(-1.2 * k, 0.12 * k, -1.2 * k), brasD: mb(-1.2 * k, 0.12 * k, -1.2 * k), roulis: g.roulis ?? 0 };
}
/** Policier en pause : adossé, jambes croisées, une main dans la poche, le gobelet à la bouche quand `gorgee` ∈ 0..1. */
export function poseCafe(T: number, gorgee = 0): Pose {
  const r = Math.sin(T * 1.3) * 0.02;
  const base: Pose = { ...poseDebout(T, 1.1), torse: -0.08, tete: [0.15, 0], roulis: 0.05, brasG: mb(0.2 + r, 0.3, -0.7), brasD: mb(-0.9, 0.1, -1.9), jambeG: mb(0, -0.1, 0), jambeD: mb(-0.1, 0.25, 0.1) };
  const sip: Pose = { ...base, torse: -0.12, tete: [0.15, -0.22], brasD: mb(-1.45, 0.0, -2.35) };
  return mix(base, sip, gorgee);
}
/** Glissade de moonwalk : le haut du corps reste coulé, les jambes alternent « à l'envers » (phase croissante = glisse en arrière). */
export function poseMoonwalk(phase: number, T: number): Pose {
  const s = Math.sin(phase);
  const c = Math.cos(phase);
  return {
    y: 0,
    torse: -0.05,
    tete: [0, -0.05],
    roulis: 0.06 * s,
    brasG: mb(-0.55 - 0.35 * Math.sin(T * 8), 0.3, -1.1),
    brasD: mb(0.1, 0.25, -0.5),
    jambeG: mb(-0.3 * s, 0.08, Math.max(0, c) * 0.7),
    jambeD: mb(0.3 * s, 0.08, Math.max(0, -c) * 0.7),
  };
}
/** Saut : `u` 0..1 sur la durée du saut (accroupi → bras levés en l'air → réception). */
export function poseSaut(u: number): Pose {
  const air = Math.sin(Math.min(1, Math.max(0, u)) * PI);
  const cr = u < 0.15 ? 1 - u / 0.15 : u > 0.85 ? (u - 0.85) / 0.15 : 0;
  return { y: -0.22 * cr, torse: 0.1 * cr - 0.05 * air, tete: [0, -0.1 * air], brasG: mb(lerp(0.2, -2.7, air), lerp(0.2, 0.85, air), -0.2), brasD: mb(lerp(0.2, -2.7, air), lerp(0.2, 0.85, air), -0.2), jambeG: mb(-0.5 * air, 0.12, 0.5 * cr + 0.9 * air), jambeD: mb(-0.1 * air, 0.12, 0.5 * cr + 0.4 * air) };
}
/** Grand écart : `k` 0..1 (jambes écartées de chaque côté, bassin au sol, bras écartés vers le ciel). */
export function poseSplit(k: number, T: number): Pose {
  const w = Math.sin(T * 12) * 0.08 * k;
  return { y: -0.88 * k, torse: 0.0, tete: [0, -0.1 * k], brasG: mb(-2.5 * k + w, 0.85 * k, -0.2 * k), brasD: mb(-2.5 * k - w, 0.85 * k, -0.2 * k), jambeG: mb(0, 1.46 * k, 0), jambeD: mb(0, 1.46 * k, 0) };
}
/** Pose spectaculaire du policier-leader : un bras tendu vers le ciel, l'autre en travers, jambe fléchie, buste cambré, tête rejetée. */
export function poseLeader(T: number, k = 1): Pose {
  const w = Math.sin(T * 11) * 0.04 * k;
  return { y: -0.2 * k, torse: -0.22 * k, tete: [0.12 * k, -0.3 * k], roulis: 0.16 * k, roulisTete: 0.2 * k, brasD: mb(-2.95 * k + w, 0.1 * k, -0.1 * k), brasG: mb(-0.5 * k, 1.35 * k, -0.15 * k), jambeG: mb(-0.1 * k, 0.75 * k, 0.15 * k), jambeD: mb(-0.55 * k, 0.1 * k, 1.1 * k) };
}
/** Le policier enlève ses lunettes d'une main (la main devant le visage). */
export function poseLunettes(T: number, k = 1): Pose {
  return { ...poseDebout(T, 2.2), torse: -0.04 * k, brasD: mb(-1.15 * k, 0.15 * k, -2.4 * k), brasG: mb(0.2 * k, 0.6 * k, -1.7 * k), tete: [0, 0] };
}
/** Le policier ouvre son uniforme à deux mains, buste bombé. */
export function poseOuvre(T: number, k = 1): Pose {
  const w = Math.sin(T * 14) * 0.03 * k;
  return { ...poseDebout(T, 2.2), torse: -0.12 * k, tete: [0, -0.1 * k], y: 0.02 * k, brasG: mb(-0.55 * k + w, 0.75 * k, -1.75 * k), brasD: mb(-0.55 * k - w, 0.75 * k, -1.75 * k) };
}
/** Policier sévère : poings sur les hanches, buste droit (il regarde le groupe). */
export function poseSevere(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.2) * 0.012;
  return { ...poseDebout(T, 2.2), torse: -0.04 * k + r, tete: [0, 0], brasG: mb(0.2 * k, 0.6 * k, -1.7 * k), brasD: mb(0.2 * k, 0.6 * k, -1.7 * k), jambeG: mb(0, 0.14 * k, 0), jambeD: mb(0, 0.14 * k, 0) };
}
/** « STOP ! » : un bras tendu, paume ouverte, l'autre main sur la hanche. */
export function poseStop(T: number, k = 1): Pose {
  const w = Math.sin(T * 8) * 0.05 * k;
  return { ...poseDebout(T, 2.2), torse: 0.0, brasD: mb(-1.55 * k + w, 0.05, -0.05), brasG: mb(0.2 * k, 0.6 * k, -1.7 * k), tete: [0, 0] };
}
/** Bras levés d'effarement (le caissier) : les deux bras en l'air, genoux qui flanchent. */
export function poseBrasLeves(T: number, k = 1): Pose {
  const w = Math.sin(T * 13) * 0.2 * k;
  return { ...poseDebout(T, 0.9), y: -0.04 * k, brasG: mb(-2.6 * k + w, 0.7 * k, -0.2), brasD: mb(-2.6 * k - w, 0.7 * k, -0.2), jambeG: mb(0, 0.12, 0.15 * k), jambeD: mb(0, 0.12, 0.15 * k) };
}
/** Main devant la bouche (« ouah ! » de la foule). */
export function poseOuah(T: number, g = 0, k = 1): Pose {
  return { ...poseDebout(T, g), brasD: mb(-1.95 * k, -0.1, -2.25 * k), brasG: mb(-0.15, 0.1, -0.1), tete: [0, 0] };
}
/** Applaudit : mains qui claquent devant la poitrine. */
export function poseApplaudit(T: number, g = 0, k = 1): Pose {
  const a = Math.abs(Math.sin(T * 14 + g)) * 0.18 * k;
  return { ...poseDebout(T, g), brasG: mb(-1.0 * k, 0.25 * k + a, -1.55 * k), brasD: mb(-1.0 * k, 0.25 * k + a, -1.55 * k) };
}
/** Danse libre (figurants) : bras qui ondulent, hanches qui balancent, `g` décale la phase. */
export function poseLibre(T: number, g = 0, k = 1): Pose {
  const s = Math.sin(T * 7 + g);
  const c = Math.sin(T * 7 + g + PI / 2);
  const b = Math.abs(Math.sin(T * 3.5 + g * 0.5));
  return { y: -0.08 * k * b, torse: 0.03 * k * s, tete: [0.15 * s * k, 0], roulis: 0.12 * k * s, brasG: mb(-1.6 * k + 0.9 * s * k, 0.6 * k, -0.5 * k), brasD: mb(-1.6 * k - 0.9 * c * k, 0.6 * k, -0.5 * k), jambeG: mb(0, 0.2 * k, 0.3 * k * b), jambeD: mb(0, 0.2 * k, 0.3 * k * (1 - b)) };
}
/** Épaules qui tombent : l'ami à la fin (« J'aurais dû rester chez moi »). */
export function poseTombe(T: number, k = 1): Pose {
  const e = poseEpuise(T, 0.7, k);
  return { ...e, tete: [0, 0.18 * k] };
}

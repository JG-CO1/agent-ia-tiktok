/**
 * « Reggae » — poses propres au récit (mêmes conventions que conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés, z > 0 = vers
 * l'extérieur ; pli < 0 = avant-bras replié vers le haut ; torse > 0 = penché en avant ; tête [lacet, tangage], tangage > 0 = regard
 * baissé). Tempo du reggae : 75 BPM, un battement toutes les 0,8 s (TEMPO). Plus la géométrie du bout de la main (objets tenus).
 */
import { HANCHE, poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";
import type { V3 } from "../../geo";

export const TEMPO = 0.8;
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const PI2 = Math.PI * 2;
/** Phase du battement (radians) à l'instant T. */
export const phase = (T: number, g = 0) => (PI2 * T) / TEMPO + g;

// ------------------------------------------------------------------ Géométrie de la main d'un avatar
const rotX = (v: V3, a: number): V3 => [v[0], v[1] * Math.cos(a) - v[2] * Math.sin(a), v[1] * Math.sin(a) + v[2] * Math.cos(a)];
const rotY = (v: V3, a: number): V3 => [v[0] * Math.cos(a) + v[2] * Math.sin(a), v[1], -v[0] * Math.sin(a) + v[2] * Math.cos(a)];
const rotZ = (v: V3, a: number): V3 => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a), v[2]];
/** Bout de la main (monde) et direction du prolongement d'un avatar (bras droit : cote = -1 ; gauche : +1). */
export function mainFin(p: V3, ry: number, e: number, pose: Pose, cote: 1 | -1 = -1): { o: V3; dir: V3 } {
  const arm = cote === -1 ? pose.brasD : pose.brasG;
  const pli = arm.pli ?? 0;
  const tr = (v: V3, trans: boolean): V3 => {
    let w = rotX(rotZ(v, cote * (arm.z ?? 0)), arm.x);
    if (trans) w = [w[0] + cote * 0.68, w[1] + 0.9, w[2]];
    w = rotX(w, pose.torse ?? 0);
    if (trans) w = [w[0], w[1] + HANCHE + (pose.y ?? 0), w[2]];
    return rotY([w[0] * e, w[1] * e, w[2] * e], ry);
  };
  const fore = rotX([0, -0.5, 0], pli);
  const o = tr([fore[0], -0.4 + fore[1], fore[2]], true);
  const d = tr(rotX([0, -1, 0], pli), false);
  return { o: [o[0] + p[0], o[1] + p[1], o[2] + p[2]], dir: d };
}

// ------------------------------------------------------------------ Danse reggae (habitants)
/**
 * Skank au tempo 75 BPM : le corps s'enfonce sur le temps, les genoux plient en alternance, les mains battent à hauteur de poitrine.
 * Variantes : 0 = mains qui pompent devant, 1 = bras levés qui balancent, 2 = un bras en l'air et hanches qui roulent, 3 = épaules et tête.
 */
export function poseSkank(T: number, g = 0, v = 0): Pose {
  const ph = phase(T, g);
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const b = Math.abs(Math.sin(ph / 2));
  const k = Math.max(0, s);
  const kk = Math.max(0, -s);
  const base = { y: -0.06 - 0.1 * b, jambeG: mb(0.18 * s, 0.1, 0.35 + 0.45 * k), jambeD: mb(-0.18 * s, 0.1, 0.35 + 0.45 * kk) };
  switch (v % 4) {
    case 1:
      return { ...base, torse: 0.03 * s, tete: [0.25 * s, -0.08], brasG: mb(-2.75 + 0.2 * c, 0.5 + 0.2 * s, -0.15), brasD: mb(-2.75 - 0.2 * c, 0.5 - 0.2 * s, -0.15) };
    case 2:
      return { ...base, torse: 0.12 * s, tete: [0.3 * c, 0], brasG: mb(-2.55 + 0.35 * s, 0.35, -0.25), brasD: mb(-0.3, 0.55, -1.25 + 0.2 * c) };
    case 3:
      return { ...base, torse: 0.1 + 0.05 * b, tete: [0.15 * s, 0.1 * c], brasG: mb(-0.9 + 0.3 * s, 0.35, -1.5), brasD: mb(-0.9 - 0.3 * s, 0.35, -1.5) };
    default:
      return { ...base, torse: 0.06, tete: [0.2 * s, 0], brasG: mb(-1.25 + 0.5 * s, 0.25, -1.45 - 0.2 * s), brasD: mb(-1.25 - 0.5 * s, 0.25, -1.45 + 0.2 * s) };
  }
}
/** Bras croisés, sceptique : léger mouvement du pied sur le temps, tête qui hoche à contretemps. */
export function poseSceptique(T: number, g = 0): Pose {
  const ph = phase(T, g);
  const s = Math.sin(ph);
  return { y: 0, torse: -0.03, tete: [0.12 * Math.sin(ph * 0.5), -0.1], jambeG: mb(0.02, 0.07), jambeD: mb(-0.1 - 0.1 * Math.max(0, s), 0.07), brasG: mb(-0.8, -0.5, -1.9), brasD: mb(-0.85, -0.55, -2.0) };
}
/** Sceptique qui lève un sourcil : bras croisés, tête penchée, menton en avant. */
export function poseSceptiqueTete(T: number): Pose {
  return { ...poseSceptique(T), tete: [0.35 + 0.05 * Math.sin(T * 2), -0.18], torse: -0.06 };
}

// ------------------------------------------------------------------ Le voisin
/** Pleure devant sa maison : les deux mains contre le visage, épaules qui secouent. */
export function poseLarmes(T: number, k = 1): Pose {
  const r = Math.sin(T * 14) * 0.03 * k;
  return { y: -0.03 * k, torse: 0.2 * k + r, tete: [0, 0.28 * k], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.08), brasG: mb(mel(0.05, -1.1, k), 0.12 * k, mel(-0.1, -2.35, k)), brasD: mb(mel(0.05, -1.1, k), 0.12 * k, mel(-0.1, -2.35, k)) };
}
/** Le voisin s'essuie les yeux, stupéfait : mains qui retombent, tête relevée vers l'enceinte. */
export function poseStupeur(T: number, k = 1): Pose {
  const r = Math.sin(T * 3) * 0.015;
  return { y: 0, torse: -0.04 * k, tete: [-0.5 * k, -0.12 * k + r], jambeG: mb(-0.04, 0.09), jambeD: mb(0.04, 0.09), brasG: mb(mel(0.05, -0.55, k), 0.45 * k, mel(-0.1, -0.7, k)), brasD: mb(mel(0.05, -0.55, k), 0.45 * k, mel(-0.1, -0.7, k)) };
}
/** Danse avec l'aspirateur : bras droit levé qui tient le tube, bras gauche ouvert, hanches et genoux qui roulent. */
export function poseDanseAspi(T: number, g = 0): Pose {
  const ph = phase(T, g) * 2;
  const s = Math.sin(ph);
  const c = Math.cos(ph);
  const b = Math.abs(s);
  return { y: -0.05 + 0.1 * b, torse: 0.08 * s, tete: [0.3 * c, -0.1], jambeG: mb(0.35 * s, 0.14, 0.2 + 0.5 * Math.max(0, s)), jambeD: mb(-0.35 * s, 0.14, 0.2 + 0.5 * Math.max(0, -s)), brasG: mb(-0.9 + 0.35 * s, 0.75, -0.4), brasD: mb(-2.3 + 0.3 * c, -0.1, -0.5) };
}

// ------------------------------------------------------------------ Le narrateur
/** Debout, regarde autour de lui : mains dans les poches. */
export function poseNeutre(T: number, g = 0): Pose {
  return { ...poseDebout(T, g), tete: [Math.sin(T * 0.8 + g) * 0.12, 0] };
}
/** Marche avec la laisse : bras droit légèrement en avant (tient la laisse), tête haute. */
export function poseLaisseMarche(phase0: number): Pose {
  const s = Math.sin(phase0);
  const a = 0.5;
  return { y: Math.abs(Math.cos(phase0)) * 0.04 - 0.02, torse: 0.03, tete: [0, 0], jambeG: mb(-s * a, 0, Math.max(0, -Math.cos(phase0)) * 0.45), jambeD: mb(s * a, 0, Math.max(0, Math.cos(phase0)) * 0.45), brasG: mb(s * a * 0.8, 0.05, -0.15), brasD: mb(-0.45, -0.05, -0.12) };
}
/** Debout, la laisse pend au bout du bras droit ; épaules tombantes, tête basse. */
export function poseAbattu(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.1) * 0.012;
  return { y: -0.04 * k, torse: 0.22 * k, tete: [0.05, 0.34 * k + r], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.08), brasG: mb(0.1, 0.1, -0.2), brasD: mb(-0.3 * k, 0.1, -0.15) };
}
/** Téléphone levé devant lui (main droite), laisse dans l'autre main ; k = 0 → bras au repos. Le pouce tapote (`tape`). */
export function poseTelephone(T: number, k = 1, tape = 0): Pose {
  const r = Math.sin(T * 1.3) * 0.012;
  return { y: -0.03 * k, torse: 0.16 * k, tete: [0, 0.3 * k + r], jambeG: mb(-0.04, 0.08), jambeD: mb(0.04, 0.08), brasG: mb(0.08, 0.1, -0.15), brasD: mb(mel(-0.3, -1.25, k) - 0.05 * tape, -0.12 * k, mel(-0.15, -1.1, k)) };
}
/** Écoute : tête penchée sur le côté, une main près de l'oreille. */
export function poseEcoute(T: number, k = 1): Pose {
  const r = Math.sin(T * 1.5) * 0.015;
  return { y: -0.02, torse: 0.1 * k, tete: [0.45 * k, 0.12 * k + r], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-0.1, 0.08, -0.1), brasD: mb(mel(0.05, -1.35, k), -0.1 * k, mel(-0.1, -2.1, k)) };
}
/** Descend l'escalier, une main sur la rampe. */
export function poseDescend(phase0: number): Pose {
  const s = Math.sin(phase0);
  const a = 0.45;
  return { y: Math.abs(Math.cos(phase0)) * 0.05 - 0.04, torse: 0.1, tete: [0, 0.12], jambeG: mb(-s * a, 0, Math.max(0, -Math.cos(phase0)) * 0.5), jambeD: mb(s * a, 0, Math.max(0, Math.cos(phase0)) * 0.5), brasG: mb(s * a * 0.6, 0.15, -0.15), brasD: mb(-0.55, 0.45, -0.3) };
}
/** Pousse la lourde porte : bras tendus devant, torse penché. */
export function posePousse(k = 1): Pose {
  return { y: -0.04 * k, torse: 0.34 * k, tete: [0, 0.05], jambeG: mb(-0.55 * k, 0, 0.25 * k), jambeD: mb(0.4 * k, 0, 0.1 * k), brasG: mb(-1.55 * k, 0.08, -0.1), brasD: mb(-1.55 * k, 0.08, -0.1) };
}
/** Stupéfait devant la salle : tête levée, bras écartés et mous, souffle. */
export function poseSidere(T: number): Pose {
  const r = Math.sin(T * 2.2) * 0.012;
  return { y: 0, torse: -0.08, tete: [0, -0.18 + r], jambeG: mb(-0.05, 0.1), jambeD: mb(0.05, 0.1), brasG: mb(-0.2, 0.55, -0.25), brasD: mb(-0.2, 0.55, -0.25) };
}
/** Regarde droit devant lui, immobile, souffle court (attend, tendu). */
export function poseTendu(T: number): Pose {
  const r = Math.sin(T * 5) * 0.01;
  return { y: 0, torse: 0.04 + r, tete: [0, 0.02], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(0.1, 0.12, -0.35), brasD: mb(0.1, 0.12, -0.35) };
}
/** Accueille son chien : accroupi, bras ouverts vers l'avant (k = 0 → debout, k = 1 → accroupi). */
export function poseAccueille(T: number, k = 1): Pose {
  const r = Math.sin(T * 3) * 0.02;
  return { y: -0.55 * k, torse: 0.32 * k, tete: [0, 0.1 * k], jambeG: mb(-1.6 * k, 0.05, 2.1 * k), jambeD: mb(-1.6 * k, 0.05, 2.1 * k), brasG: mb(mel(0.1, -1.25, k) + r, 0.5 * k, mel(-0.2, -0.3, k)), brasD: mb(mel(0.1, -1.25, k) - r, 0.5 * k, mel(-0.2, -0.3, k)) };
}
/** Serre son chien contre lui (accroupi, bras refermés devant). */
export function poseSerreChien(T: number): Pose {
  const r = Math.sin(T * 4) * 0.02;
  return { y: -0.55, torse: 0.34, tete: [0.1, 0.22], jambeG: mb(-1.6, 0.05, 2.1), jambeD: mb(-1.6, 0.05, 2.1), brasG: mb(-1.1 + r, -0.2, -1.55), brasD: mb(-1.1 - r, -0.2, -1.55) };
}
/** Joie : bras levés, petit saut sur le temps. */
export function poseJoieReggae(T: number, g = 0): Pose {
  const ph = phase(T, g);
  const s = Math.sin(ph);
  const b = Math.abs(s);
  return { y: b * 0.22 - 0.02, torse: -0.06, tete: [0.15 * s, -0.12], jambeG: mb(-0.15, 0.08, b * 0.5), jambeD: mb(-0.15, 0.08, b * 0.5), brasG: mb(-2.6 + 0.2 * s, 0.55, -0.15), brasD: mb(-2.6 - 0.2 * s, 0.55, -0.15) };
}

// ------------------------------------------------------------------ Le DJ
/** DJ aux platines : les deux mains sur la table, tête et genoux qui battent le temps. */
export function poseDJ(T: number, g = 0): Pose {
  const ph = phase(T, g);
  const s = Math.sin(ph);
  const b = Math.abs(Math.sin(ph / 2));
  return { y: -0.06 * b, torse: 0.12 + 0.05 * b, tete: [0.2 * s, 0.12 * Math.sin(ph / 2)], jambeG: mb(0.05, 0.1, 0.25 * b), jambeD: mb(-0.05, 0.1, 0.25 * Math.max(0, s)), brasG: mb(-1.15 + 0.1 * s, 0.1, -0.65), brasD: mb(-1.15 - 0.1 * s, 0.1, -0.65) };
}
/** DJ qui accueille : les deux bras ouverts vers la foule (k : ouverture), tête haute et sourire. */
export function poseDJAccueil(T: number, k = 1): Pose {
  const ph = phase(T);
  const s = Math.sin(ph);
  const b = Math.abs(Math.sin(ph / 2));
  return { y: -0.04 * b, torse: -0.05 * k, tete: [0.12 * s, -0.12 * k], jambeG: mb(0.04, 0.1, 0.2 * b), jambeD: mb(-0.04, 0.1, 0.2 * Math.max(0, s)), brasG: mb(mel(-1.15, -0.25, k) + 0.1 * s, mel(0.1, 1.15, k), mel(-0.65, -0.15, k)), brasD: mb(mel(-1.15, -0.25, k) - 0.1 * s, mel(0.1, 1.15, k), mel(-0.65, -0.15, k)) };
}
/** DJ qui désigne quelque chose à sa droite (bras droit tendu, main au bout), l'autre main reste sur la table. */
export function poseDJPointe(T: number, k = 1): Pose {
  const r = Math.sin(T * 2) * 0.02;
  return { y: 0, torse: 0.04 * k, tete: [-0.35 * k, 0.04], jambeG: mb(0.04, 0.1), jambeD: mb(-0.04, 0.1), brasG: mb(mel(-1.15, -1.0, k), 0.1, -0.65), brasD: mb(mel(-1.15, -1.3, k) + r, mel(0.1, 1.45, k), mel(-0.65, -0.05, k)) };
}
/** DJ sérieux : plus de danse, regard grave vers sa foule, mains posées sur la table. */
export function poseDJGrave(T: number): Pose {
  const r = Math.sin(T * 1.2) * 0.01;
  return { y: -0.02, torse: 0.08, tete: [-0.1, 0.12 + r], jambeG: mb(0.04, 0.1), jambeD: mb(-0.04, 0.1), brasG: mb(-1.0, 0.1, -0.5), brasD: mb(-1.0, 0.1, -0.5) };
}
export { poseDebout };

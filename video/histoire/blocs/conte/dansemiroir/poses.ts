/**
 * « Danse miroir » — poses propres à la vidéo : le piège de Lina (main gauche levée, tentative d'arrêt, fils invisibles),
 * Maya (assise par terre, qui pleure ; qui se relève ; debout sur une jambe), la famille qui danse en dormant, la dernière image.
 * Conventions : bras x < 0 = vers l'avant ; z > 0 = écarté ; pli < 0 = avant-bras vers l'avant ; jambes : x < 0 = cuisse vers l'avant.
 */
import { HANCHE, melPose, type Membre, type Pose } from "../../avatar";
import { borne, entre } from "../../maths";
import { PAS } from "./chore";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const lis = (x: number) => {
  const u = borne(x);
  return u * u * (3 - 2 * u);
};

// ------------------------------------------------------------------ Lina : le piège (scène 4)
const RAIDE: Pose = { y: 0, torse: 0, tete: [0, -0.05], brasG: mb(0, 0.04, 0), brasD: mb(0, 0.04, 0), jambeG: mb(0, 0.03, 0), jambeD: mb(0, 0.03, 0) };
/** Tremblements irréguliers des membres (fil tendu) : amplitude `a`. */
const trem = (T: number, a: number, s = 0) => ({ u: Math.sin(T * 41 + s) * a, v: Math.sin(T * 53 + s * 2 + 1) * a, w: Math.sin(T * 37 + s * 3 + 2) * a });

export function poseLina(T: number, ev: Record<string, number>, maitre: Pose): Pose {
  const t0 = ev.leveL - 0.15;
  const t1 = ev.fils + 1.9;
  if (T < t0 || T >= t1) return maitre;
  // anneaux d'instants : levée de la main gauche, arrêt net, spasme, jambes qui reprennent, bras qui battent, fils
  const marche = Math.abs(Math.sin(T * Math.PI * 2));
  const gHaut: Pose = { ...PAS.gHaut, y: -0.02 + 0.05 * marche, jambeG: mb(-0.1 * marche, 0.2, 0.3 * marche), jambeD: mb(-0.1 * (1 - marche), 0.2, 0.3 * (1 - marche)) };
  const k = (a: number, b: number) => lis(entre(T, a, b));
  const tr = trem(T, 0.04);
  // 1) la main gauche levée (tenue jusqu'à « m'arrêter »)
  let p: Pose = melPose(maitre, gHaut, k(t0, ev.leveL + 0.12));
  // 2) arrêt net : tout se fige, raide, la main gauche retombe d'un coup
  p = melPose(p, RAIDE, k(ev.tente + 0.05, ev.tente + 0.3));
  // 3) le corps résiste puis tressaute : spasmes dans les jambes
  const spasme = k(ev.tente + 0.55, ev.tente + 0.7) * (1 - k(ev.echec - 0.1, ev.echec + 0.1));
  const sp: Pose = { ...RAIDE, jambeG: mb(-0.9 * Math.abs(Math.sin(T * 14)), 0.1, 0.9 * Math.abs(Math.sin(T * 14))), jambeD: mb(-0.5 * Math.abs(Math.sin(T * 11 + 1)), 0.1, 0.5), brasG: mb(tr.u, 0.05, 0), brasD: mb(tr.v, 0.05, 0), tete: [tr.w, -0.05] };
  p = melPose(p, sp, spasme);
  // 4) « Impossible » : les jambes dansent malgré elle, les bras serrés contre le ventre, la tête baissée sur ses pieds
  const dansent: Pose = {
    y: -0.1 + 0.07 * marche,
    torse: 0.28,
    tete: [Math.sin(T * 3) * 0.15, 0.55],
    brasG: mb(-0.9 + tr.u, -0.3, -1.2),
    brasD: mb(-0.9 + tr.v, -0.3, -1.2),
    jambeG: mb(0.55 * Math.sin(T * Math.PI * 4), 0.15, 0.55 * Math.max(0, Math.sin(T * Math.PI * 4))),
    jambeD: mb(-0.55 * Math.sin(T * Math.PI * 4), 0.15, 0.55 * Math.max(0, -Math.sin(T * Math.PI * 4))),
  };
  p = melPose(p, dansent, k(ev.echec - 0.1, ev.echec + 0.15));
  // 5) « Mon corps refusait » : bras qui battent, jambes entraînées, buste qui se tord
  const bat = Math.sin(T * Math.PI * 4);
  const refuse: Pose = {
    y: 0.02 + 0.08 * Math.abs(bat),
    torse: 0.12 * Math.sin(T * 9),
    tete: [0.5 * Math.sin(T * 7), 0.25],
    brasG: mb(-1.5 * Math.max(0, bat) - 0.3, 1.3 + 0.9 * Math.max(0, -bat), -0.2),
    brasD: mb(-1.5 * Math.max(0, -bat) - 0.3, 1.3 + 0.9 * Math.max(0, bat), -0.2),
    jambeG: mb(0.6 * bat, 0.2, 0.5 * Math.max(0, bat)),
    jambeD: mb(-0.6 * bat, 0.2, 0.5 * Math.max(0, -bat)),
  };
  p = melPose(p, refuse, k(ev.refus - 0.1, ev.refus + 0.2));
  // 6) « tiré par des fils invisibles » : poignets tirés vers le haut, un genou levé, tête renversée — marionnette
  const tir = trem(T, 0.05, 3);
  const fil: Pose = {
    y: 0.2 + 0.03 * Math.sin(T * 5),
    torse: -0.12,
    tete: [0.18 + tir.w, -0.35],
    brasG: mb(-2.5 + tir.u, 0.55, -0.12),
    brasD: mb(-2.35 + tir.v, -0.45, -0.1),
    jambeG: mb(-0.3, 0.12, 0.2),
    jambeD: mb(-1.35 + tir.w, 0.15, 1.45),
  };
  p = melPose(p, fil, k(ev.fils - 0.05, ev.fils + 0.3));
  // sortie : le fil lâche (flash de la compréhension)
  p = melPose(p, maitre, k(ev.fils + 1.3, ev.fils + 1.9));
  return p;
}

// ------------------------------------------------------------------ Maya
/** Assise par terre : jambe droite tendue (cheville bandée), genou gauche relevé qu'elle serre, épaules qui tremblent. */
export function poseMayaAssise(T: number, pleure: number, tape: number): Pose {
  const sob = Math.sin(T * 13) * 0.025 * pleure + Math.sin(T * 5.3) * 0.015;
  const tap = tape > 0 ? Math.abs(Math.sin(T * Math.PI * 2)) * tape : 0;
  return {
    y: -0.7,
    torse: 0.3 + sob,
    tete: [0.1, 0.5 + 0.08 * pleure * Math.sin(T * 2.2)],
    brasG: mb(-1.15, -0.25, -1.15),
    brasD: mb(-0.8 - 0.35 * tap, 0.1, -0.65),
    jambeG: mb(-2.2, 0.12, 2.1),
    jambeD: mb(-1.5, 0.14, 0.04),
  };
}
/** Debout, appuyée sur la jambe gauche, le pied droit bandé juste posé sur la pointe. */
export function poseMayaDebout(T: number, sourire = 0): Pose {
  const r = Math.sin(T * 1.6) * 0.03;
  return {
    y: 0,
    torse: -0.03,
    tete: [0, -0.12 * sourire],
    brasG: mb(-0.1 + r, 0.25, -0.25),
    brasD: mb(-0.1 - r, 0.25, -0.25),
    jambeG: mb(0, 0.04, 0),
    jambeD: mb(0.25, 0.1, 0.55),
  };
}
/** Se relever : de l'assise (k = 0) à debout (k = 1) en passant par une main posée au sol et un genou plié. */
export function poseMayaRelevee(T: number, k: number): Pose {
  const assise = poseMayaAssise(T, 0, 0);
  const mi: Pose = {
    y: -0.45,
    torse: 0.55,
    tete: [0, 0.2],
    brasG: mb(-0.5, 0.2, -0.3),
    brasD: mb(-1.1, 0.15, -0.1),
    jambeG: mb(-1.6, 0.14, 1.7),
    jambeD: mb(-0.9, 0.14, 1.0),
  };
  const debout = poseMayaDebout(T, 1);
  return k < 0.5 ? melPose(assise, mi, lis(k / 0.5)) : melPose(mi, debout, lis((k - 0.5) / 0.5));
}
/** Elle danse un peu, sur une jambe, en souriant : bras droit levé (reprise de la musique). */
export function poseMayaRepart(T: number, k: number): Pose {
  const b = Math.abs(Math.sin(T * Math.PI * 2));
  const danse: Pose = {
    y: 0.02 + 0.05 * b,
    torse: -0.05,
    tete: [0.1 * Math.sin(T * 2), -0.15],
    brasG: mb(-0.2, 0.9, -0.3),
    brasD: mb(0, 2.5, 0),
    jambeG: mb(0, 0.06, 0.1 * b),
    jambeD: mb(0.3, 0.1, 0.7),
  };
  return melPose(poseMayaDebout(T, 1), danse, lis(k));
}
/** Dernière image : le bras droit tendu vers la vitre, paume à plat. */
export function poseMayaVitre(T: number): Pose {
  const r = Math.sin(T * 1.4) * 0.02;
  return { y: 0, torse: 0.03, tete: [0.05, -0.05], brasG: mb(-0.05, 0.1, -0.1), brasD: mb(-1.5 + r, 0.12, -0.12), jambeG: mb(0, 0.05, 0), jambeD: mb(0.12, 0.08, 0.3) };
}
export function poseLinaVitre(T: number): Pose {
  const r = Math.sin(T * 1.4 + 1) * 0.02;
  return { y: 0, torse: 0.03, tete: [-0.05, -0.05], brasD: mb(-0.05, 0.1, -0.1), brasG: mb(-1.5 + r, 0.12, -0.12), jambeG: mb(0, 0.05, 0), jambeD: mb(0, 0.05, 0.05) };
}

/** Position (repère de l'avatar, sol = 0) de la cheville de la jambe `cote` (1 = gauche, -1 = droite) pour une pose donnée. */
export function cheville(pose: Pose, cote: 1 | -1): { c: [number, number, number]; angle: number } {
  const j = cote === 1 ? pose.jambeG : pose.jambeD;
  const yb = HANCHE + (pose.y ?? 0);
  const a0 = j.x;
  const a1 = j.x + (j.pli ?? 0);
  // hanche, genou (0,475 plus bas), cheville (0,31 plus bas encore) ; rotation autour de x : (0,-L,0) -> (0, -L cos a, -L sin a)
  const gx = cote * 0.23;
  const kz = -0.475 * Math.sin(a0);
  const ky = yb - 0.475 * Math.cos(a0);
  const az = kz - 0.31 * Math.sin(a1);
  const ay = ky - 0.31 * Math.cos(a1);
  return { c: [gx, ay, az], angle: a1 };
}

// ------------------------------------------------------------------ La famille endormie : papa couché sur le dos pédale dans le vide
export function poseSommeil(T: number, graine = 0): Pose {
  const ph = T * Math.PI * 2 + graine;
  return {
    y: 0,
    torse: 0,
    tete: [0.1 * Math.sin(ph * 0.5), 0],
    brasG: mb(-2.4 + 0.5 * Math.sin(ph), 0.35, -0.2),
    brasD: mb(-2.4 + 0.5 * Math.sin(ph + Math.PI), -0.35, -0.2),
    jambeG: mb(-1.2 + 0.6 * Math.sin(ph + 1), 0.1, 0.9 + 0.5 * Math.cos(ph + 1)),
    jambeD: mb(-1.2 + 0.6 * Math.sin(ph + 1 + Math.PI), 0.1, 0.9 + 0.5 * Math.cos(ph + 1 + Math.PI)),
  };
}

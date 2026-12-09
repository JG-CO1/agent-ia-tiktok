/**
 * Utilitaires SANS React communs aux trois lieux « terrain », « quartier » et « lycee » (les deux autres importent ce fichier : ce sont tous les trois les miens) :
 * hasard stable, rampes, trajets de ballon, cycles de dribble / tir / lancer de baseball, poses supplémentaires (défense, accroupi, balancement de batte), positions locales.
 * Convention de l'avatar : `ry` = lacet (face = +z local → monde (sin ry, 0, cos ry)), `echelle` = taille (adulte 1) ; les bras x < 0 = vers l'avant.
 */
import type { V3 } from "../../../../geo";
import { melPose, poseDebout, type Membre, type Pose } from "../../../../avatar";
import { borne, entre, lisse, mel } from "../../../../maths";
import { BALLE_LOCALE, cycleDribble, poseDribble, poseJoie, poseTir, trajetPanier } from "../../../../ville/anim";
import { R_BALLE } from "../../../../ville/lieux";
import type { Emotion } from "../../../../textures";

export const PI = Math.PI;
export const alea = (i: number) => {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
export const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export const dans = (T: number, a: number, b: number) => T >= a && T < b;
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

export const H_PANIER = 5.0;
export const R_ANNEAU = 0.62;
export { R_BALLE };

/** Point du repère local d'un avatar (pieds en `p`, lacet `ry`, taille `e`) exprimé dans le monde. */
export function loc(p: V3, ry: number, e: number, l: V3): V3 {
  return [p[0] + (l[0] * Math.cos(ry) + l[2] * Math.sin(ry)) * e, p[1] + l[1] * e, p[2] + (-l[0] * Math.sin(ry) + l[2] * Math.cos(ry)) * e];
}
/** Lacet pour regarder de `a` vers `b`. */
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

// ------------------------------------------------------------------ État d'un joueur qui manipule un ballon
export type EtatJoueur = {
  p: V3;
  ry: number;
  pose: Pose;
  emotion: Emotion;
  /** position monde du ballon (null = pas de ballon) */
  balle: V3 | null;
  /** secondes depuis que le ballon a traversé le filet (−1 : jamais / pas encore) */
  swish: number;
  /** vrai pendant le saut */
  mode: "dribble" | "prise" | "tir" | "vol" | "attente";
};

/** Hauteur monde du ballon dribblé (jamais sous le sol). */
const yDribble = (y: number, e: number) => Math.max(R_BALLE, y * e);

/** Position du ballon dans la main droite pour un dribble à `y` (unités locales). */
export function balleMain(p: V3, ry: number, e: number, y: number): V3 {
  const q = loc(p, ry, e, [BALLE_LOCALE.x, 0, BALLE_LOCALE.z]);
  return [q[0], yDribble(y, e), q[2]];
}

export type CfgTir = {
  spot: V3;
  ry: number;
  hoop: V3;
  e?: number;
  /** début du cycle (s globales) */
  t0: number;
  /** durée du dribble avant chaque tir (multiple de 0,52 s conseillé) */
  dribble?: number;
  /** durée de la montée en tir (pose k de 0 à 1) */
  tir?: number;
  /** durée du vol jusqu'au cercle */
  vol?: number;
  graine?: number;
  /** pas de dribble : le joueur attend le ballon et tire (ex. défaite) */
  rebonds?: number;
};
type Cycle = { D: number; prise: number; tir: number; lache: number; vol: number; fin: number; periode: number; trajet: ReturnType<typeof trajetPanier>; depart: V3 };
const caches = new Map<string, Cycle>();
function cycle(c: CfgTir): Cycle {
  const e = c.e ?? 1;
  const cle = JSON.stringify([c.spot, c.ry, c.hoop, e, c.dribble, c.tir, c.vol]);
  let r = caches.get(cle);
  if (!r) {
    const D = c.dribble ?? 1.56;
    const prise = 0.3;
    const tir = c.tir ?? 1.0;
    const vol = c.vol ?? 0.95;
    const lache = D + prise + 0.62 * tir;
    const sautMax = 0.55 * Math.sin(PI * entre(0.62, 0.5, 0.95));
    const depart = loc([c.spot[0], c.spot[1] + sautMax * 0.9, c.spot[2]], c.ry, e, [0, 4.05, 0.45]);
    const retour = balleMain(c.spot, c.ry, e, R_BALLE);
    const trajet = trajetPanier(depart, c.hoop, vol, retour, 3);
    const fin = lache + trajet.tFin;
    r = { D, prise, tir, lache, vol, fin, periode: fin + 0.35, trajet, depart };
    caches.set(cle, r);
  }
  return r;
}
/** Durée d'un cycle complet (dribble, tir, vol, rebonds) : utile pour caler une action sur les mots. */
export const periodeTir = (c: CfgTir) => cycle(c).periode;

/** Un joueur qui dribble, tire, regarde le ballon revenir, dribble… à l'infini à partir de `t0`. */
export function joueurTir(T: number, c: CfgTir): EtatJoueur {
  const e = c.e ?? 1;
  const g = c.graine ?? 0;
  const cy = cycle(c);
  const tl = Math.max(0, T - c.t0);
  const t = tl % cy.periode;
  const base: V3 = c.spot;
  // --- dribble
  if (t < cy.D) {
    const dt = 0.52;
    const u = (t % dt) / dt;
    const { pose, yBalle } = poseDribble(T, u, g);
    return { p: base, ry: c.ry, pose, emotion: "resolu", balle: balleMain(base, c.ry, e, yBalle), swish: -1, mode: "dribble" };
  }
  // --- prise : le ballon remonte vers la poitrine
  if (t < cy.D + cy.prise) {
    const k = lisse((t - cy.D) / cy.prise);
    const { pose, yBalle } = poseDribble(T, 0.5, g);
    const tp = poseTir(0);
    const main = balleMain(base, c.ry, e, yBalle);
    const poitrine = loc(base, c.ry, e, tp.balle ?? [0, 1.35, 0.62]);
    return { p: base, ry: c.ry, pose: melPose(pose, tp.pose, k), emotion: "resolu", balle: [mel(main[0], poitrine[0], k), mel(main[1], poitrine[1], k), mel(main[2], poitrine[2], k)], swish: -1, mode: "prise" };
  }
  // --- tir
  const kTir = (t - cy.D - cy.prise) / cy.tir;
  const lacheT = cy.lache;
  const dtVol = t - lacheT;
  const swish = dtVol - cy.vol;
  if (kTir < 1) {
    const { pose, saut, balle } = poseTir(Math.min(1, kTir));
    const p: V3 = [base[0], base[1] + saut * e, base[2]];
    const b: V3 = t < lacheT && balle ? loc(p, c.ry, e, balle) : cy.trajet.position(dtVol);
    return { p, ry: c.ry, pose, emotion: "resolu", balle: b, swish: swish > 0 ? swish : -1, mode: t < lacheT ? "tir" : "vol" };
  }
  // --- le ballon descend, rebondit, revient
  const b = cy.trajet.position(Math.min(dtVol, cy.trajet.tFin));
  const k = lisse(entre(t, cy.D + cy.prise + cy.tir, cy.D + cy.prise + cy.tir + 0.6));
  const attend = melPose(poseTir(1).pose, poseDribble(T, 0.62, g).pose, k);
  return { p: base, ry: c.ry, pose: attend, emotion: swish > 0 ? "sourire" : "resolu", balle: b, swish: swish > 0 ? swish : -1, mode: "attente" };
}

/** Dribble sur place à partir de `t0` (impacts réguliers). */
export function joueurDribble(T: number, p: V3, ry: number, e: number, t0 = 0, graine = 0, pas = 0.52): EtatJoueur {
  const u = ((Math.max(0, T - t0) % pas) / pas);
  const { pose, yBalle } = poseDribble(T, u, graine);
  return { p, ry, pose, emotion: "resolu", balle: balleMain(p, ry, e, yBalle), swish: -1, mode: "dribble" };
}

// ------------------------------------------------------------------ Poses supplémentaires
/** Défenseur : jambes fléchies, bras écartés, qui suit les mouvements (balancement). */
export function poseDefense(T: number, g = 0, saute = 0): Pose {
  const s = Math.sin(T * 5.2 + g);
  const base: Pose = {
    y: -0.22,
    torse: 0.18,
    tete: [0, 0.1],
    jambeG: mb(-0.55 + s * 0.15, 0.32, 0.7),
    jambeD: mb(-0.55 - s * 0.15, 0.32, 0.7),
    brasG: mb(-0.9, 0.95 + s * 0.12, -0.5),
    brasD: mb(-0.9, -0.95 - s * 0.12, -0.5),
  };
  const bloc: Pose = { y: 0.1, torse: -0.08, tete: [0, -0.25], jambeG: mb(-0.15, 0.06, 0.4), jambeD: mb(-0.15, 0.06, 0.4), brasG: mb(-2.9, 0.18, -0.1), brasD: mb(-2.9, -0.18, -0.1) };
  return melPose(base, bloc, saute);
}
/** Coup de batte : `k` de 0 (posture) à 1 (fin du geste). Batte à tenir dans la main droite (bout de la main = poignée), dirigée dans le prolongement de l'avant-bras. */
export function poseBatte(k: number, T: number): Pose {
  const prep = lisse(entre(k, 0, 0.32));
  const frappe = lisse(entre(k, 0.32, 0.5));
  const fin = lisse(entre(k, 0.5, 0.85));
  const respire = Math.sin(T * 4) * 0.02;
  const x = mel(mel(-0.55, -0.35, prep), -1.45, frappe) - 0.75 * fin;
  const pli = mel(mel(-1.9, -2.15, prep), -0.15, frappe) + 0.5 * fin;
  const z = mel(0.1, 0.9, frappe) + 0.5 * fin;
  return {
    y: -0.12 + 0.05 * Math.sin(frappe * PI),
    torse: mel(0.1, 0.35, prep) - 0.45 * frappe + 0.2 * fin + respire,
    tete: [mel(0, 0.5, prep) - 0.4 * frappe, 0.05],
    jambeG: mb(-0.35 + 0.35 * frappe, 0.3, 0.4 - 0.3 * frappe),
    jambeD: mb(-0.2, 0.28, 0.35),
    brasD: mb(x, -z * 0.7, pli),
    brasG: mb(x * 0.95, z * 0.7, pli),
  };
}
/** Lancer du père : bras qui part de l'arrière vers l'avant (lancer à bout de bras). */
export function poseLance(k: number, T: number): Pose {
  const arm = lisse(entre(k, 0, 0.45));
  const rel = lisse(entre(k, 0.45, 0.7));
  const x = mel(mel(0.9, -0.2, arm), -2.0, rel);
  const respire = Math.sin(T * 3.1) * 0.02;
  return {
    y: -0.05 * arm,
    torse: mel(-0.1, 0.25, rel) + respire,
    tete: [0, 0.05],
    jambeG: mb(-0.2 * rel, 0.12, 0.2 * rel),
    jambeD: mb(0.1 + 0.3 * arm - 0.5 * rel, 0.12, 0.1),
    brasD: mb(x, -0.12, mel(-0.5, -0.1, rel)),
    brasG: mb(mel(-0.4, -0.8, arm), 0.3, -0.5),
  };
}
/** Tête levée, bras ballants : admiration d'un plus grand. */
export function poseAdmire(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.6 + g) * 0.03;
  return { y: 0, torse: -0.05, tete: [0.08 * Math.sin(T * 0.7 + g), -0.32], jambeG: mb(-0.03, 0.06), jambeD: mb(0.03, 0.06), brasG: mb(0.05 + r, 0.08, -0.06), brasD: mb(0.05 - r, 0.08, -0.06) };
}
/** Genoux au sol, tête basse (défaite). */
export function poseAbattu(T: number): Pose {
  const r = Math.sin(T * 1.1) * 0.015;
  return { y: -0.62, torse: 0.65 + r, tete: [0, 0.55], jambeG: mb(-1.55, 0.1, 1.95), jambeD: mb(-1.55, -0.1, 1.95), brasG: mb(-0.55, 0.1, -0.95), brasD: mb(-0.55, -0.1, -0.95) };
}
/** Marche lente, tête basse. */
export function poseLente(phase: number): Pose {
  const s = Math.sin(phase);
  return { y: Math.abs(Math.cos(phase)) * 0.025 - 0.02, torse: 0.1, tete: [0, 0.3], jambeG: mb(-s * 0.4, 0, Math.max(0, -Math.cos(phase)) * 0.35), jambeD: mb(s * 0.4, 0, Math.max(0, Math.cos(phase)) * 0.35), brasG: mb(s * 0.35, 0.04, -0.1), brasD: mb(-s * 0.35, 0.04, -0.1) };
}
/** Bras levés, sautillements, joie de la foule. */
export const poseHuee = (T: number, g: number, k = 1): Pose => poseJoie(T + g, k);
/** Debout, bras croisés ou sur les hanches (équipe sur le côté). */
export function poseAttend(T: number, g = 0): Pose {
  const r = Math.sin(T * 1.4 + g) * 0.02;
  return { ...poseDebout(T, g), brasG: mb(-0.55 + r, 0.55, -1.3), brasD: mb(-0.55 - r, -0.55, -1.3), tete: [Math.sin(T * 0.5 + g) * 0.2, 0.04] };
}
export { poseCourse } from "../../../../ville/anim";
export { poseMarche } from "../../../../avatar";
export { borne, cycleDribble, entre, lisse, mel, melPose, poseDebout, poseJoie, poseTir, poseDribble };

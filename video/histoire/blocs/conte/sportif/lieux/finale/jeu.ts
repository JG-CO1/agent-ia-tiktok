/**
 * Lieu « finale » — le jeu : trajectoire du ballon (passe, vol de balle, dribble, tir, filet, rebonds), saut du tir, état du tableau (scores, horloge, dates)
 * et choix de la pose de chaque personnage à chaque instant. Fonctions pures du temps (aucune dépendance à React) : les plans et le décor s'en servent.
 */
import type { V3 } from "../../../../geo";
import type { Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import { mel } from "../../../../maths";
import type { EtatTableau } from "./toile";
import { PX, PY, H_FAUTEUIL } from "./monde";
import {
  poseAbattu, poseApplaudit, poseAttente, poseBalleLevee, poseBanc, poseBrasCroises, poseBrasEcartes, poseCelebre, poseCourseBalle, poseDribbleStatique, poseEtreinte, poseGarde,
  poseGesteSuivi, poseMainsHanches, posePoste, poseSalue, poseTir, poseVol, pointMain, poseDebout, poseLit, poseReferme, poseMarcheDossier, posePoseDossier,
} from "./poses";
import { PANIER, VOL_W } from "./histoire";

type Ev = Record<string, number>;
type Act = (id: string, t: number) => Acteur | null;
export const lisse = (k: number) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const PW: V3 = [-PX, PY, 0];
/** Durée de la séquence de tir (flexion, saut, lâcher à ≈ 0,62, retombée). */
export const DUREE_TIR = 1.6;
export const kTir = (T: number, t0: number) => borne((T - t0) / DUREE_TIR);
/** Hauteur du saut (monte entre k = 0,22 et 0,62, retombe jusqu'à k = 1). */
export function dyTir(k: number, h = 2.1): number {
  if (k < 0.22) return 0;
  if (k < 0.62) {
    const u = (k - 0.22) / 0.4;
    return h * (1 - (1 - u) * (1 - u));
  }
  const u = (k - 0.62) / 0.38;
  return h * (1 - u * u);
}
const Rv = (a: Acteur, x: number, y: number, z: number): V3 => {
  const e = a.echelle;
  return [a.p[0] + (x * Math.cos(a.ry) + z * Math.sin(a.ry)) * e, a.p[1] + y * e, a.p[2] + (-x * Math.sin(a.ry) + z * Math.cos(a.ry)) * e];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const RB = 0.38; // rayon du ballon (un peu grossi : lisible à l'écran)

/** Rebonds d'une chute : y(τ) pour une chute depuis y0 avec rebond e. */
function chute(tau: number, y0: number, g = 24, e = 0.52): number {
  let y = y0;
  let t = tau;
  let v = 0;
  for (let i = 0; i < 6; i++) {
    const tf = Math.sqrt((2 * Math.max(0, y - RB)) / g);
    if (t < tf) return y - 0.5 * g * t * t;
    t -= tf;
    v = g * tf * e;
    y = RB;
    const tu = (2 * v) / g;
    if (t < tu) return RB + v * t - 0.5 * g * t * t;
    t -= tu;
    // le rebond suivant repart de la hauteur atteinte
    y = RB;
    const h = (v * v) / (2 * g);
    if (h < 0.05) return RB;
    y = RB + h * e * e;
    t = Math.max(0, t);
  }
  return RB;
}

export type BalleEtat = { p: V3; spin: number; visible: boolean };
/** Hauteur de dribble : 1 = main, 0 = sol. */
export const phaseDribble = (T: number, per = 0.34) => Math.abs(Math.cos((Math.PI * T) / per));
const posDribble = (a: Acteur, T: number, per: number, avance: number, cote = -0.55): V3 => {
  const b = phaseDribble(T, per);
  const q = Rv(a, cote, 0, avance);
  return [q[0], a.p[1] + RB + (1.5 - RB) * b, q[2]];
};

// ====================================================================== 1998
export function balle98(T: number, ev: Ev, act: Act): BalleEtat {
  const mj = act("finale.mj", T);
  const st = act("finale.ad2", T);
  const ma = act("finale.ad1", T);
  const tp = ev.finale_passe;
  const tv = ev.finale_vol;
  const tc = tv + 0.45;
  const ts = ev.finale_tir;
  const tl = ev.finale_lache;
  const tf = ev.finale_filet;
  const tb = ev.finale_buzzer;
  const spin = T * 7;
  if (!mj || !st || !ma || T >= ev.finale_dim0) return { p: [0, -50, 0], spin, visible: false };
  // 1. entre les mains du meneur jusqu'à la passe
  const mainsMeneur = Rv(st, 0.1, 1.75, 0.9);
  if (T < tp) return { p: [mainsMeneur[0], mainsMeneur[1] + 0.05 * Math.sin(T * 2), mainsMeneur[2]], spin: 0, visible: true };
  // 2. passe vers le grand intérieur : la main de Jordan la détourne au contact
  const cible: V3 = [ma.p[0] + 0.3, 2.3, ma.p[2] + 0.55];
  if (T < tv) return { p: lerp3(mainsMeneur, cible, lisse((T - tp) / (tv - tp))), spin: T * 10, visible: true };
  // 3. détournée, elle sort vers Jordan puis il la fait rouler et la reprend en dribble
  if (T < tc + 0.1) {
    const k = lisse((T - tv) / (tc + 0.1 - tv));
    const q = posDribble(mj, tc + 0.1, 0.34, 1.15);
    const p = lerp3(cible, q, k);
    return { p: [p[0], p[1] + 0.9 * Math.sin(Math.PI * k), p[2]], spin: T * 12, visible: true };
  }
  // 4. course en dribble, puis dribble sur place (hésitation)
  const tg = tc + 3.1;
  if (T < tg) return { p: posDribble(mj, T, 0.3, 1.2), spin: T * 6, visible: true };
  if (T < ts - 0.2) return { p: posDribble(mj, T, 0.46, 0.95), spin: T * 4, visible: true };
  // 5. dans les mains : flexion, montée, lâcher
  const k = kTir(T, ts);
  if (T < tl) {
    const pose = jordanTir(mj, T, ts);
    const d = dyTir(k);
    const g = pointMain(mj, pose, 1, 0.32, d);
    const dr = pointMain(mj, pose, -1, 0.32, d);
    const tenu: V3 = k < 0.4 ? [(g[0] + dr[0]) / 2, (g[1] + dr[1]) / 2, (g[2] + dr[2]) / 2] : dr;
    const w = lisse((T - (ts - 0.2)) / 0.3);
    const dribble = posDribble(mj, T, 0.46, 0.95);
    return { p: lerp3(dribble, tenu, w), spin: 0, visible: true };
  }
  // 6. vol du ballon vers le panier (trajectoire en cloche), puis filet et chute
  const k2 = jordanTir(mj, tl, ts);
  const main = pointMain(mj, k2, -1, 0.32, dyTir(kTir(tl, ts)));
  if (T < tf) {
    const u = (T - tl) / (tf - tl);
    const x = mel(main[0], PANIER[0] - 0.05, u);
    const z = mel(main[2], PANIER[2], u);
    const y1 = PANIER[1];
    const yc = 11.4;
    const y = (1 - u) * (1 - u) * main[1] + 2 * u * (1 - u) * yc + u * u * y1;
    return { p: [x, y, z], spin: -T * 6, visible: true };
  }
  if (T < tb - 0.4) {
    const tau = T - tf;
    // dans le filet (ralenti), puis chute et rebonds vers la ligne de fond
    const dans = Math.min(tau, 0.55);
    const y0 = PANIER[1] - 2.2 * lisse(dans / 0.55);
    const x = PANIER[0] - 0.05 + 0.9 * tau;
    if (tau < 0.55) return { p: [PANIER[0] - 0.05, y0, 0], spin: 0, visible: true };
    const y = chute(tau - 0.55, y0);
    return { p: [Math.min(x, 24.2), y, -0.2 - 1.2 * Math.max(0, tau - 0.55)], spin: tau * 8, visible: true };
  }
  // 7. le héros brandit la balle
  if (T >= tb) {
    const pose = poseBalleLevee(T);
    const q = pointMain(mj, pose, -1, 0.34);
    return { p: q, spin: T * 1.5, visible: true };
  }
  return { p: [24, RB, -2.6], spin: 0, visible: true };
}
/** Pose de Jordan pendant le tir (avec bascule de poignet). */
export function jordanTir(a: Acteur, T: number, ts: number): Pose {
  void a;
  return poseTir(kTir(T, ts));
}

// ====================================================================== Wizards
export function balleW(T: number, ev: Ev, act: Act): BalleEtat {
  const mj = act("finale.mjw", T);
  const spin = T * 6;
  if (!mj || T > ev.finale_ovation + 0.7) return { p: [0, -50, 0], spin, visible: false };
  const t1 = ev.finale_w1_tir;
  const t2 = ev.finale_w2_tir;
  const dribbleDe = ev.finale_foule + 0.002;
  const seq = (ts: number): BalleEtat | null => {
    const tl = ts + 0.99;
    const tf = tl + VOL_W;
    if (T < ts - 0.2) return null;
    if (T < tl) {
      const pose = poseTir(kTir(T, ts));
      const d = dyTir(kTir(T, ts));
      const g = pointMain(mj, pose, 1, 0.32, d);
      const dr = pointMain(mj, pose, -1, 0.32, d);
      const k = kTir(T, ts);
      const tenu: V3 = k < 0.4 ? [(g[0] + dr[0]) / 2, (g[1] + dr[1]) / 2, (g[2] + dr[2]) / 2] : dr;
      const dribble = posDribble(mj, T, 0.4, 0.95);
      return { p: lerp3(dribble, tenu, lisse((T - (ts - 0.2)) / 0.3)), spin: 0, visible: true };
    }
    const main = pointMain(mj, poseTir(kTir(tl, ts)), -1, 0.32, dyTir(kTir(tl, ts)));
    if (T < tf) {
      const u = (T - tl) / (tf - tl);
      const y = (1 - u) * (1 - u) * main[1] + 2 * u * (1 - u) * 10.6 + u * u * PW[1];
      return { p: [mel(main[0], PW[0] + 0.05, u), y, mel(main[2], PW[2], u)], spin: -T * 6, visible: true };
    }
    const tau = T - tf;
    if (tau < 0.5) return { p: [PW[0] + 0.05, PW[1] - 2.0 * lisse(tau / 0.5), 0], spin: 0, visible: true };
    return { p: [Math.max(PW[0] - 0.7 * (tau - 0.5), -24.2), chute(tau - 0.5, PW[1] - 2.0), 0.2 + 1.0 * (tau - 0.5)], spin: tau * 7, visible: true };
  };
  if (T >= t2 - 0.2) {
    const r = seq(t2);
    if (r) return r;
  }
  if (T >= t2 - 1.2 && T < t2 - 0.2) return { p: posDribble(mj, T, 0.38, 1.1), spin: T * 6, visible: true };
  if (T >= t1 - 0.2 && T < t2 - 1.2) {
    const r = seq(t1);
    if (r && T < t1 + 3.4) return r;
    if (T >= t1 + 3.4) return { p: posDribble(mj, T, 0.4, 1.0), spin: T * 6, visible: true };
  }
  if (T >= dribbleDe && T < t1 - 0.2) return { p: posDribble(mj, T, 0.3, 1.2), spin: T * 6, visible: true };
  if (T >= dribbleDe - 3.6 && T < dribbleDe) return { p: posDribble(mj, T, 0.5, 0.9), spin: T * 6, visible: true };
  return { p: [0, -50, 0], spin, visible: false };
}

// ====================================================================== tableau
export function horloge(T: number, ev: Ev): string {
  const tp = ev.finale_passe;
  const tv = ev.finale_vol;
  const ts = ev.finale_tir;
  const tf = ev.finale_filet;
  let v: number;
  if (T < ev.finale_horloge) return "";
  if (T < tp) v = 19.9;
  else if (T < tv) v = mel(19.9, 18.9, (T - tp) / (tv - tp));
  else if (T < ts) v = mel(18.9, 6.0, lisse((T - tv) / (ts - tv)));
  else if (T < tf) v = mel(6.0, 5.2, (T - ts) / (tf - ts));
  else if (T < ev.finale_buzzer) v = 5.2;
  else v = 0.0;
  return v.toFixed(1);
}
export function etatTableau98(T: number, ev: Ev): EtatTableau {
  if (T < ev.finale_annee) return { titre: "" };
  if (T < ev.finale_match) return { titre: "1998", segments: true };
  if (T < ev.finale_utah) return { titre: "MATCH 6" };
  const f = (t0: number) => Math.max(0, 1 - (T - t0) / 0.6);
  const apres = T >= ev.finale_87;
  return {
    nomA: "CHICAGO",
    nomB: "UTAH",
    a: apres ? "87" : T >= ev.finale_chicago ? "85" : "--",
    b: T >= ev.finale_utah ? "86" : "--",
    horloge: horloge(T, ev),
    flashA: apres ? f(ev.finale_87) : T >= ev.finale_chicago ? f(ev.finale_chicago) : 0,
    flashB: T >= ev.finale_utah ? f(ev.finale_utah) : 0,
  };
}
export function etatTableauW(T: number, ev: Ev): EtatTableau {
  if (T < ev.finale_washington) return { titre: "" };
  if (T < ev.finale_septembre) return { titre: "WASHINGTON" };
  if (T < ev.finale_foule) return { date: ["", "SEPTEMBRE", "2001"] };
  if (T < ev.finale_date) return { titre: "WASHINGTON" };
  return { date: ["16", "AVRIL", "2003"] };
}

// ====================================================================== poses des personnages
export type Choix = { pose?: Pose; dy?: number; emotion?: import("../../../../textures").Emotion; ry?: number };
const emo = (e: Choix["emotion"]) => e;

/** Jordan en 1998 : garde discrète, glissement, vol, course en dribble, hésitation, tir, geste suivi, célébration, balle levée. */
export function choixMJ98(a: Acteur, T: number, ev: Ev): Choix {
  const tv = ev.finale_vol;
  const tc = tv + 0.45;
  const ts = ev.finale_tir;
  const tf = ev.finale_filet;
  const tb = ev.finale_buzzer;
  const g = a.graine * 10;
  if (T < tv - 0.95) return { pose: poseGarde(T, g), emotion: "resolu" };
  if (T < tv - 0.32) return { pose: poseGarde(T * 1.6, g), emotion: "resolu" };
  if (T < tv + 0.35) return { pose: poseVol((T - (tv - 0.32)) / 0.62), emotion: "resolu" };
  if (T < tc + 3.1) {
    const b = phaseDribble(T, 0.3);
    return { pose: poseCourseBalle(a.pose, b), emotion: "resolu" };
  }
  if (T < ts) return { pose: poseDribbleStatique(T, phaseDribble(T, 0.46)), emotion: "resolu" };
  const k = kTir(T, ts);
  if (k < 1) return { pose: poseTir(k), dy: dyTir(k), emotion: k > 0.3 ? "resolu" : "resolu" };
  if (T < tf + 0.5) return { pose: poseGesteSuivi(T), emotion: "surpris" };
  if (T < tb - 0.4) return { pose: poseBrasEcartes(T, g), emotion: "sourire" };
  if (T < tb + 1.4) return { pose: poseBalleLevee(T), emotion: "sourire" };
  if (T < tb + 2.6) return { pose: poseEtreinte(T, g), emotion: "larmes" };
  return { pose: poseBalleLevee(T), emotion: "sourire" };
}

/** Choix de pose pour les autres personnages de la finale 1998. */
export function choix98(id: string, a: Acteur, T: number, ev: Ev): Choix | null {
  const tv = ev.finale_vol;
  const tc = tv + 0.45;
  const ts = ev.finale_tir;
  const tf = ev.finale_filet;
  const tb = ev.finale_buzzer;
  const g = a.graine * 10;
  const jazz = ["finale.ad1", "finale.ad2", "finale.ad3", "finale.ad4", "finale.ad5"].includes(id);
  const bulls = ["finale.ch1", "finale.ch2", "finale.ch3", "finale.ch4"].includes(id);
  const course = T >= tc + 0.2 && T < ts + 0.6 && (jazz || bulls);
  if (id === "finale.ad1") {
    if (T < tv - 0.1) return { pose: posePoste(T), emotion: "resolu" };
    if (T < tv + 0.9) return { pose: poseBrasEcartes(T, g), emotion: "surpris" };
    if (T < tc + 1.2) return { pose: poseGarde(T, g), emotion: "colere" };
    if (course) return { emotion: "resolu" };
    if (T < tb) return { pose: poseAbattu(T, g), emotion: "triste" };
    return { pose: poseMainsHanches(T, g), emotion: "triste" };
  }
  if (id === "finale.ad2") {
    if (T < ev.finale_passe + 0.35) return { pose: poseAttente(T, g), emotion: "neutre" };
    if (T < tc + 0.8) return { pose: poseGarde(T, g), emotion: "surpris" };
    if (course) return { emotion: "resolu" };
    if (T < tb) return { pose: poseMainsHanches(T, g), emotion: "triste" };
    return { pose: poseMainsHanches(T, g), emotion: "triste" };
  }
  if (jazz) {
    if (T < tc + 0.5) return { pose: id === "finale.ad4" ? poseGarde(T, g) : poseAttente(T, g), emotion: "neutre" };
    if (course) return { emotion: "resolu" };
    if (id === "finale.ad4" && T < ts + 0.15) return { pose: poseGarde(T, g), emotion: "resolu" };
    if (id === "finale.ad4" && T < tf - 0.1) return { pose: poseGarde(T * 0.5, g), emotion: "surpris" };
    return { pose: T < tf + 0.5 ? poseAttente(T, g) : poseAbattu(T, g), emotion: T < tf + 0.5 ? "surpris" : "triste" };
  }
  if (bulls) {
    if (T < tc + 0.1) return { pose: poseGarde(T, g), emotion: "resolu" };
    if (course) return { emotion: "resolu" };
    if (T < tf + 0.4) return { pose: poseAttente(T, g), emotion: "attente" };
    if (T < tb - 0.3) return { pose: poseCelebre(T, g), emotion: "sourire" };
    return { pose: poseEtreinte(T, g), emotion: "sourire" };
  }
  if (id === "finale.arbitre") {
    if (course) return { emotion: "resolu" };
    return { pose: poseDebout(T, g), emotion: "neutre" };
  }
  if (id.startsWith("finale.bb")) {
    if (T < tf + 0.2) return { pose: poseBanc(T, 0.98, g), emotion: T > ts ? "attente" : "neutre" };
    if (a.p[2] > 12.3 && T < tf + 0.8) return { pose: poseCelebre(T, g), emotion: "sourire" };
    if (T < tb) return null;
    return { pose: poseEtreinte(T, g), emotion: "sourire" };
  }
  if (id.startsWith("finale.jb")) {
    if (T < tf + 0.1) return { pose: poseBanc(T, 0.98, g), emotion: "inquiet" };
    return { pose: { ...poseBanc(T, 0.98, g), tete: [0, 0.5], brasG: { x: -1.0, z: 0.1, pli: -1.6 }, brasD: { x: -1.0, z: 0.1, pli: -1.6 } }, emotion: "triste" };
  }
  if (id === "finale.ent1") {
    if (T < tf + 0.2) return { pose: poseBrasCroises(T, g), emotion: "resolu" };
    if (T < tb) return { pose: poseCelebre(T, g), emotion: "sourire" };
    return { pose: poseBalleLevee(T), emotion: "sourire" };
  }
  if (id === "finale.ent2") return { pose: T < tf + 0.2 ? poseBrasCroises(T, g) : poseMainsHanches(T, g), emotion: T < tf + 0.2 ? "inquiet" : "triste" };
  return null;
}

/** Pose de Jordan et des autres joueurs dans l'arène des Wizards. */
export function choixW(id: string, a: Acteur, T: number, ev: Ev): Choix | null {
  const tG = ev.finale_foule;
  const t1 = ev.finale_w1_tir;
  const t2 = ev.finale_w2_tir;
  const tO = ev.finale_ovation;
  const tS = ev.finale_sort;
  const g = a.graine * 10;
  if (id === "finale.mjw") {
    if (T < tG - 0.001) return null;
    const dribbleTo = (ts: number) => T < ts;
    if (T >= t1 && T < t1 + DUREE_TIR) return { pose: poseTir(kTir(T, t1)), dy: dyTir(kTir(T, t1)), emotion: "resolu" };
    if (T >= t2 && T < t2 + DUREE_TIR) return { pose: poseTir(kTir(T, t2)), dy: dyTir(kTir(T, t2)), emotion: "resolu" };
    if (T < t1 && dribbleTo(t1)) {
      if (T < t1 - 0.04) return { pose: poseCourseBalle(a.pose, phaseDribble(T, 0.3)), emotion: "resolu" };
      return { pose: poseDribbleStatique(T, phaseDribble(T, 0.4)), emotion: "resolu" };
    }
    if (T >= t1 + DUREE_TIR && T < t2 - 0.9) return { pose: T < t1 + DUREE_TIR + 0.7 ? poseGesteSuivi(T) : poseCourseBalle(a.pose, phaseDribble(T, 0.4)), emotion: "resolu" };
    if (T >= t2 - 0.9 && T < t2) return { pose: poseCourseBalle(a.pose, phaseDribble(T, 0.38)), emotion: "resolu" };
    if (T >= t2 + DUREE_TIR && T < tO) return { pose: poseGesteSuivi(T), emotion: "apaise" };
    if (T >= tO && T < tS - 0.06) return { pose: poseSalue(T), emotion: "apaise" };
    return null;
  }
  // coéquipiers, adversaires, arbitre
  if (T < tG) return { pose: poseDebout(T, g) };
  if (T >= tO) return { pose: id === "finale.warb" ? poseDebout(T, g) : poseApplaudit(T, g), emotion: "sourire" };
  if (id.startsWith("finale.wo")) return { pose: poseGarde(T, g), emotion: "resolu" };
  if (id.startsWith("finale.wt")) return { pose: poseAttente(T, g), emotion: "neutre" };
  return null;
}
export { poseApplaudit, poseEtreinte, poseBalleLevee, emo };

/** Bureau : le dirigeant (assis, lit le dossier, le referme, se lève) et la collaboratrice qui apporte le dossier. */
export function choixBureau(id: string, a: Acteur, T: number, ev: Ev): Choix | null {
  const td = ev.finale_dossier;
  const tr = ev.finale_referme;
  if (id === "finale.mjc") {
    if (T < td) return { emotion: "resolu" };
    if (T < tr) return { pose: poseLit(T, H_FAUTEUIL), emotion: "resolu" };
    if (T < tr + 0.75) return { pose: poseReferme((T - tr) / 0.7, H_FAUTEUIL), emotion: "resolu" };
    return { emotion: "resolu" };
  }
  if (id === "finale.collab") {
    if (T < td - 0.5) return { pose: poseMarcheDossier(a.pose), emotion: "neutre" };
    if (T < td + 0.9) return { pose: posePoseDossier((T - (td - 0.5)) / 1.4), emotion: "neutre" };
    return { emotion: "neutre" };
  }
  return null;
}

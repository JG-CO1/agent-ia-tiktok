/**
 * Lieu « finale » (vidéo LeBron, 2016) — le jeu : trajectoire du ballon (dribble en attaque placée, contre-attaque, lay-up, CONTRE au ralenti, retombée),
 * sauts (ralenti), état du tableau (série, score, horloge, date) et choix de la pose de chaque personnage. Fonctions pures du temps (aucun React).
 */
import type { V3 } from "../../../../geo";
import type { Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import { mel } from "../../../../maths";
import type { EtatTableau } from "./toile";
import {
  poseAbattu, poseAgenouille, poseAttente, poseCelebre, poseContre, poseCourseBalle, poseDribbleStatique, poseEtreinte, poseGarde, poseLayup, poseMainsCentre,
  poseMainsGenoux, poseMainsHanches, pointMain, poseDebout, poseBrasEcartes,
} from "./poses";
import { H_SAUT_ATT, H_SAUT_LBJ, SAUT_ATT, SAUT_LBJ } from "./histoire";

type Ev = Record<string, number>;
type Act = (id: string, t: number) => Acteur | null;
export const lisse = (k: number) => {
  const x = Math.max(0, Math.min(1, k));
  return x * x * (3 - 2 * x);
};
export const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const Rv = (a: Acteur, x: number, y: number, z: number): V3 => {
  const e = a.echelle;
  return [a.p[0] + (x * Math.cos(a.ry) + z * Math.sin(a.ry)) * e, a.p[1] + y * e, a.p[2] + (-x * Math.sin(a.ry) + z * Math.cos(a.ry)) * e];
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
export const RB = 0.38;

/** Hauteur d'un saut en cloche (k : 0 → 1). */
export const dySaut = (k: number, h: number) => (k <= 0 || k >= 1 ? 0 : h * Math.sin(Math.PI * k) ** 0.8);
export const kAtt = (T: number, ev: Ev) => borne((T - ev.finale_att_saut) / SAUT_ATT);
export const kLbj = (T: number, ev: Ev) => borne((T - ev.finale_lbj_saut) / SAUT_LBJ);

export const phaseDribble = (T: number, per = 0.34) => Math.abs(Math.cos((Math.PI * T) / per));
const posDribble = (a: Acteur, T: number, per: number, avance: number, cote = -0.55): V3 => {
  const b = phaseDribble(T, per);
  const q = Rv(a, cote, 0, avance);
  return [q[0], a.p[1] + RB + (1.5 - RB) * b, q[2]];
};
/** Rebonds d'une chute (y0 → sol). */
function chute(tau: number, y0: number, g = 24, e = 0.5): number {
  let y = y0;
  let t = tau;
  for (let i = 0; i < 5; i++) {
    const tf = Math.sqrt((2 * Math.max(0, y - RB)) / g);
    if (t < tf) return y - 0.5 * g * t * t;
    t -= tf;
    const v = g * tf * e;
    const tu = (2 * v) / g;
    if (t < tu) return RB + v * t - 0.5 * g * t * t;
    t -= tu;
    y = RB + ((v * v) / (2 * g)) * e;
    if (y - RB < 0.04) return RB;
  }
  return RB;
}

export type BalleEtat = { p: V3; spin: number; visible: boolean };
/** Main droite de LeBron au moment du contact (point où le ballon est stoppé). */
export function mainContre(lbj: Acteur, T: number, ev: Ev): V3 {
  const k = kLbj(T, ev);
  return pointMain(lbj, poseContre(k), -1, 0.3, dySaut(k, H_SAUT_LBJ));
}
export function balle(T: number, ev: Ev, act: Act): BalleEtat {
  const cache: BalleEtat = { p: [0, -50, 0], spin: 0, visible: false };
  const spin = T * 7;
  if (T < ev.finale_jeu || T >= ev.finale_date) return cache;
  // attaque placée de Cleveland : le meneur (c3) dribble sur place
  if (T < ev.finale_ca) {
    const c3 = act("finale.c3", T);
    if (!c3) return cache;
    return { p: posDribble(c3, T, 0.42, 0.95), spin, visible: true };
  }
  const g1 = act("finale.g1", T);
  const lbj = act("finale.lbj", T);
  const c2 = act("finale.c2", T);
  if (!g1 || !lbj || !c2) return cache;
  const ts = ev.finale_att_saut;
  const tl = ev.finale_lache;
  const tc = ev.finale_contact;
  // 1. rebond capté : à deux mains devant la poitrine
  if (T < ev.finale_ca + 0.36) return { p: Rv(g1, 0, 1.75, 0.75), spin: 0, visible: true };
  // 2. contre-attaque en dribble
  if (T < ts - 0.2) return { p: posDribble(g1, T, 0.3, 1.2), spin, visible: true };
  // 3. ramassé à deux mains, puis porté haut par la main droite (lay-up)
  if (T < tl) {
    const k = kAtt(T, ev);
    const pose = poseLayup(k);
    const d = dySaut(k, H_SAUT_ATT);
    const mainD = pointMain(g1, pose, -1, 0.3, d);
    const deux = Rv(g1, 0, 1.8 + d, 0.8);
    const w = lisse((T - (ts - 0.2)) / 0.25);
    const base = lerp3(posDribble(g1, ts - 0.2, 0.3, 1.2), deux, w);
    return { p: lerp3(base, mainD, lisse((T - ts) / 0.3)), spin: 0, visible: true };
  }
  // 4. le ballon part vers la planche… et la main de LeBron le stoppe (ralenti)
  const kl = kAtt(tl, ev);
  const lache = pointMain(g1, poseLayup(kl), -1, 0.3, dySaut(kl, H_SAUT_ATT));
  const contact = mainContre(lbj, tc, ev);
  if (T < tc) {
    const u = (T - tl) / (tc - tl);
    const p = lerp3(lache, contact, u);
    return { p: [p[0], p[1] + 0.5 * Math.sin(Math.PI * u), p[2]], spin: -T * 5, visible: true };
  }
  // 5. collé un instant contre la main, puis renvoyé vers l'arrière et vers le bas, rebond, capté par un coéquipier
  if (T < tc + 0.12) return { p: mainContre(lbj, T, ev), spin: 0, visible: true };
  const t5 = tc + 0.12;
  const sol: V3 = [14.2, RB, 2.6];
  const tPrise = tc + 0.85;
  if (T < tPrise) {
    const u = (T - t5) / (tPrise - t5);
    const a = mainContre(lbj, t5, ev);
    const x = mel(a[0], sol[0], u);
    const z = mel(a[2], sol[2], u);
    const y = u < 0.6 ? mel(a[1], RB, (u / 0.6) ** 1.6) : chute((u - 0.6) * (tPrise - t5), RB + 1.6 * (1 - (u - 0.6) / 0.4));
    return { p: [x, Math.max(RB, y), z], spin: T * 9, visible: true };
  }
  return { p: Rv(c2, 0, 1.75, 0.75), spin: 0, visible: true };
}

// ====================================================================== tableau
/** Horloge : de « 1:59 » au début du plan « moins de deux minutes » jusqu'au contact (≈ 1:51), figée ensuite ; « 0:00 » au score final. */
function horloge(T: number, ev: Ev): string {
  const t = Math.min(T, ev.finale_contact) - ev.finale_jeu;
  const s = Math.max(0, 119 - Math.floor(t));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
export function etatTableau(T: number, ev: Ev): EtatTableau {
  const f = (t0: number) => Math.max(0, 1 - (T - t0) / 0.7);
  if (T < ev.finale_13) return { titre: "2016", segments: true };
  if (T < ev.finale_23) return { serie: [1, 3], flashB: 0, flashA: f(ev.finale_13) * 0.6 };
  if (T < ev.finale_33) return { serie: [2, 3], flashA: f(ev.finale_23) };
  if (T < ev.finale_m7) return { serie: [3, 3], flashA: f(ev.finale_33) };
  if (T < ev.finale_jeu) return { titre: "MATCH 7" };
  if (T < ev.finale_date) {
    const vis = lisse((T - ev.finale_egal + 0.9) / 0.3);
    return { a: "89", b: "89", horloge: horloge(T, ev), vis, flashA: f(ev.finale_egal), flashB: f(ev.finale_egal) };
  }
  if (T < ev.finale_9389) return { date: ["19", "JUIN", "2016"] };
  if (T < ev.finale_43) return { a: "93", b: "89", horloge: "0:00", vis: 1, flashA: f(ev.finale_9389) };
  return { serie: [4, 3], flashA: f(ev.finale_43) };
}

// ====================================================================== poses
export type Choix = { pose?: Pose; dy?: number; emotion?: import("../../../../textures").Emotion };
const CAV = ["finale.c1", "finale.c2", "finale.c3", "finale.c4"];
const ADV = ["finale.g1", "finale.g2", "finale.g3", "finale.g4", "finale.g5"];

/** `mv` : le personnage se déplace (sa pose de marche / course est gardée). */
export function choix(id: string, a: Acteur, T: number, ev: Ev, mv: boolean): Choix | null {
  const g = a.graine * 10;
  const enJeu = T >= ev.finale_jeu && T < ev.finale_buzzer;
  const avant = T < ev.finale_bord || (T >= ev.finale_m7 && T < ev.finale_jeu);
  const bord = T >= ev.finale_bord && T < ev.finale_m7;
  const fete = T >= ev.finale_buzzer;
  if (id === "finale.lbj") {
    if (avant) return { pose: poseAttente(T, g), emotion: "resolu" };
    if (bord) {
      const k = lisse((T - ev.finale_releve) / 0.9);
      if (T < ev.finale_releve + 1.1) return { pose: poseMainsGenoux(T, k), emotion: k > 0.5 ? "resolu" : "triste" };
      return { pose: poseMainsCentre(T, g), emotion: "resolu" };
    }
    if (enJeu) {
      const k = kLbj(T, ev);
      if (k > 0 && k < 1) return { pose: poseContre(k), dy: dySaut(k, H_SAUT_LBJ), emotion: "resolu" };
      if (T >= ev.finale_lbj_saut + SAUT_LBJ) return { pose: poseBrasEcartes(T, g), emotion: "resolu" };
      if (T < ev.finale_ca + 0.55) return { pose: poseAttente(T, g), emotion: "resolu" };
      return null;
    }
    if (fete) {
      if (T >= ev.finale_genoux) return { pose: poseAgenouille(T), emotion: "larmes" };
      return mv ? { emotion: "sourire" } : { pose: poseCelebre(T, g), emotion: "sourire" };
    }
    return null;
  }
  if (CAV.includes(id)) {
    if (avant) return { pose: poseAttente(T, g), emotion: "resolu" };
    if (bord) {
      if (T < ev.finale_reunion + 0.2) return { pose: poseMainsHanches(T, g), emotion: "triste" };
      if (mv) return { emotion: "resolu" };
      if (T < ev.finale_reunion) return { pose: poseMainsHanches(T, g), emotion: "triste" };
      return { pose: poseMainsCentre(T, g), emotion: "resolu" };
    }
    if (enJeu) {
      if (mv) return { emotion: "resolu" };
      if (id === "finale.c3" && T < ev.finale_ca) return { pose: poseDribbleStatique(T, phaseDribble(T, 0.42)), emotion: "resolu" };
      if (id === "finale.c2" && T >= ev.finale_contact + 0.85) return { pose: poseAttente(T, g), emotion: "surpris" };
      if (id === "finale.c1" && T >= ev.finale_ca) return { pose: poseGarde(T, g), emotion: "resolu" };
      return { pose: poseAttente(T, g), emotion: "resolu" };
    }
    if (fete) {
      if (T >= ev.finale_genoux) return { pose: poseEtreinte(T, g), emotion: "larmes" };
      return mv ? { emotion: "sourire" } : { pose: poseCelebre(T, g), emotion: "sourire" };
    }
    return null;
  }
  if (ADV.includes(id)) {
    if (avant) return { pose: poseGarde(T * 0.3, g), emotion: "resolu" };
    if (bord) return { pose: poseCelebre(T, g), emotion: "sourire" };
    if (enJeu) {
      if (id === "finale.g1" && T >= ev.finale_ca) {
        const k = kAtt(T, ev);
        if (T < ev.finale_ca + 0.36) return { pose: { ...poseAttente(T, g), brasG: { x: -1.2, z: 0.2, pli: -1.1 }, brasD: { x: -1.2, z: 0.2, pli: -1.1 } }, emotion: "resolu" };
        if (k > 0 && k < 1) return { pose: poseLayup(k), dy: dySaut(k, H_SAUT_ATT), emotion: k > 0.7 ? "surpris" : "resolu" };
        if (T >= ev.finale_att_saut + SAUT_ATT) return { pose: poseMainsHanches(T, g), emotion: "surpris" };
        if (T >= ev.finale_att_saut - 0.2) return { pose: poseLayup(0), emotion: "resolu" };
        return { pose: poseCourseBalle(a.pose, phaseDribble(T, 0.3)), emotion: "resolu" };
      }
      if (mv) return { emotion: "resolu" };
      return { pose: poseGarde(T, g), emotion: "resolu" };
    }
    if (fete) return { pose: mv ? a.pose : poseAbattu(T, g), emotion: "triste" };
    return null;
  }
  if (id === "finale.arb") return mv ? null : { pose: poseDebout(T, g), emotion: "neutre" };
  return null;
}

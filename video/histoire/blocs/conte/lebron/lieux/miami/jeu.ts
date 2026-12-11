/**
 * Lieu « miami » (vidéo LeBron) — le jeu : trajectoires du ballon (tir manqué de 2010-2011, tir à l'entraînement, tir de 2013), sauts,
 * états du mur d'écran et du tableau, choix de la pose de chaque personnage. Fonctions pures du temps (aucun React).
 */
import type { V3 } from "../../../../geo";
import type { Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import { mel } from "../../../../maths";
import { PX, PY, ASSISE } from "./monde";
import type { EtatMur, EtatTab } from "./toile";
import {
  melPose, pointMain, poseAbattu, poseApplaudit, poseAttente, poseBalleLevee, poseBanc, poseBrasCroises, poseBrasEcartes, poseCelebre, poseDribbleStatique, poseEtreinte,
  poseGarde, poseGesteSuivi, poseMainsHanches, poseTir,
} from "./poses";

type Ev = Record<string, number>;
type Act = (id: string, t: number) => Acteur | null;
export const RB = 0.38;
const borne = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lisse = (k: number) => {
  const x = borne(k);
  return x * x * (3 - 2 * x);
};
const lerp3 = (a: V3, b: V3, k: number): V3 => [mel(a[0], b[0], k), mel(a[1], b[1], k), mel(a[2], b[2], k)];
const Rv = (a: Acteur, x: number, y: number, z: number): V3 => {
  const e = a.echelle;
  return [a.p[0] + (x * Math.cos(a.ry) + z * Math.sin(a.ry)) * e, a.p[1] + y * e, a.p[2] + (-x * Math.sin(a.ry) + z * Math.cos(a.ry)) * e];
};
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });

// ------------------------------------------------------------------ tirs
/** fenêtre du tir : k = 0 → 1 sur 1,0 s, lâcher à k = 0,6 (instant `tir`) */
export const kTir = (T: number, tir: number) => borne((T - (tir - 0.6)) / 1.0);
export const dyTir = (k: number) => (k > 0.22 && k < 0.68 ? 0.55 * Math.sin((Math.PI * (k - 0.22)) / 0.46) : 0);
/** défenseur qui conteste : saut bras levés autour du lâcher */
export function poseConteste(k: number): Pose {
  const u = lisse(k / 0.4);
  return { y: 0, torse: mel(0.2, -0.05, u), tete: [0, -0.3], jambeG: mb(mel(-0.4, 0.05, u), 0.12, mel(0.8, 0.3, u)), jambeD: mb(mel(-0.4, 0.05, u), -0.05, mel(0.8, 0.3, u)), brasG: mb(mel(-0.9, -2.9, u), 0.15, -0.1), brasD: mb(mel(-0.9, -2.8, u), 0.1, -0.1) };
}
export const dyConteste = (k: number) => (k > 0.15 && k < 0.75 ? 0.5 * Math.sin((Math.PI * (k - 0.15)) / 0.6) : 0);

const phaseDribble = (T: number, per = 0.36) => Math.abs(Math.cos((Math.PI * T) / per));
const posDribble = (a: Acteur, T: number, per = 0.36, avance = 0.9, cote = -0.55): V3 => {
  const b = phaseDribble(T, per);
  const q = Rv(a, cote, 0, avance);
  return [q[0], a.p[1] + RB + (1.45 - RB) * b, q[2]];
};
/** vol balistique avec rebonds (y0, vitesse verticale v0) */
function vol(tau: number, y0: number, v0: number, g = 24, e = 0.5): number {
  let y = y0;
  let v = v0;
  let t = tau;
  for (let i = 0; i < 6; i++) {
    // temps pour revenir au sol (y = RB)
    const d = v * v + 2 * g * Math.max(0, y - RB);
    const tf = (v + Math.sqrt(d)) / g;
    if (t < tf) return y + v * t - 0.5 * g * t * t;
    t -= tf;
    v = Math.sqrt(d) * e;
    y = RB;
    if (v < 0.6) return RB;
  }
  return RB;
}
/** arc d'un tir : de a à b en `dur` secondes, flèche h */
const arcTir = (a: V3, b: V3, u: number, h: number): V3 => {
  const p = lerp3(a, b, u);
  return [p[0], p[1] + h * Math.sin(Math.PI * u), p[2]];
};

export type BalleEtat = { p: V3; spin: number; visible: boolean; filet?: number };
/** Un tir complet : dribble, montée, lâcher, vol, et issue (« rate » : rebond sur le cercle ; « dedans » : panier propre). */
function tir(T: number, a: Acteur, tl: number, issue: "rate" | "dedans", sortie: V3): BalleEtat {
  const spin = T * 7;
  const k = kTir(T, tl);
  if (T < tl - 0.6) return { p: posDribble(a, T), spin, visible: true };
  if (T < tl) return { p: pointMain(a, poseTir(k), -1, 0.32, dyTir(k)), spin: 0, visible: true };
  const P0 = pointMain(a, poseTir(0.6), -1, 0.32, dyTir(0.6));
  const dur = 0.66;
  if (issue === "dedans") {
    const C: V3 = [PX, PY + 0.25, 0];
    if (T < tl + dur) return { p: arcTir(P0, C, (T - tl) / dur, 2.6), spin: -T * 6, visible: true };
    const tau = T - tl - dur;
    // traverse le filet, retombe et roule
    const x = mel(PX, sortie[0], borne(tau / 1.6));
    const z = mel(0, sortie[2], borne(tau / 1.6));
    return { p: [x, vol(tau, PY + 0.25, -1.5), z], spin: T * 4, visible: true, filet: tl + dur };
  }
  const R: V3 = [PX - 0.62, PY + 0.2, 0.08];
  if (T < tl + dur) return { p: arcTir(P0, R, (T - tl) / dur, 2.4), spin: -T * 6, visible: true };
  const tau = T - tl - dur;
  const x = mel(R[0], sortie[0], borne(tau / 1.3));
  const z = mel(R[2], sortie[2], borne(tau / 1.3));
  return { p: [x, vol(tau, R[1], 5.2), z], spin: T * 9, visible: true, filet: tl + dur };
}
export function balle(T: number, ev: Ev, act: Act): BalleEtat {
  const cache: BalleEtat = { p: [0, -50, 0], spin: 0, visible: false };
  const lbj = act("miami.lbj", T);
  if (!lbj) return cache;
  if (T >= ev.miami_saison && T < ev.miami_2011) return tir(T, lbj, ev.miami_tir1, "rate", [16.6, 0, 3.4]);
  if (T >= ev.miami_entr && T < ev.miami_2012) return tir(T, lbj, ev.miami_tir2, "dedans", [18.4, 0, 1.2]);
  if (T >= ev.miami_2013 && T < ev.miami_serie) return tir(T, lbj, ev.miami_tir3, "dedans", [17.8, 0, -1.4]);
  return cache;
}

// ------------------------------------------------------------------ mur du plateau, tableau de l'arène
export function etatMur(T: number, ev: Ev): EtatMur {
  if (T < ev.miami_decision) return { mode: "date", k: 1 };
  if (T < ev.miami_s2) return { mode: "decision", k: lisse((T - ev.miami_decision) / 0.45) };
  if (T < ev.miami_flip) return { mode: "bordeaux", k: 0 };
  return { mode: "rouge", k: borne((T - ev.miami_flip) / 1.1) };
}
// Sources consultées : série 4-3, matchs 6 et 7 gagnés par Miami ; l'ordre des cinq premiers n'est pas sourcé : pastilles neutres.
const SERIE13: Array<"M" | "A" | "N"> = ["N", "N", "N", "N", "N", "M", "M"];
export function etatTableau(T: number, ev: Ev): EtatTab {
  const fl = (t0: number) => Math.max(0, 1 - (T - t0) / 0.6);
  if (T < ev.miami_2011) return {};
  if (T < ev.miami_critiques) return { titre: "2011", flash: fl(ev.miami_2011 + 0.1) };
  if (T < ev.miami_2012) return {};
  if (T < ev.miami_2013) return { titre: "2012", sous: T >= ev.miami_champion ? "CHAMPION" : undefined, vis: lisse((T - ev.miami_champion) / 0.3), flash: fl(ev.miami_champion) };
  if (T < ev.miami_serie) return { titre: "2013", flash: fl(ev.miami_2013 + 0.1) };
  const n = Math.max(0, Math.min(7, Math.floor((T - ev.miami_serie - 0.15) / 0.2) + 1));
  return { titre: "2013", serie: SERIE13.map((v, i) => (i < n ? v : "")), score: T >= ev.miami_43 - 0.05 ? "4 - 3" : undefined, vis: lisse((T - ev.miami_43 + 0.05) / 0.25), flash: fl(ev.miami_43) };
}

// ------------------------------------------------------------------ poses
export type Choix = { pose?: Pose; dy?: number; emotion?: Emotion };
/** animateur assis qui parle avec les mains */
function poseParle(T: number, h: number): Pose {
  const b = poseBanc(T, h);
  const g = Math.sin(T * 2.3);
  return { ...b, torse: 0.16, tete: [Math.sin(T * 0.7) * 0.2, 0.0], brasD: mb(-1.0 - 0.25 * g, -0.1, -1.1 + 0.2 * g), brasG: mb(-0.75, 0.1, -0.7) };
}
/** cadreur : mains sur les poignées de la caméra */
function poseCadreur(T: number): Pose {
  const r = Math.sin(T * 0.8) * 0.03;
  return { y: -0.02, torse: 0.18, tete: [0, 0.12], jambeG: mb(-0.1, 0.1, 0.15), jambeD: mb(0.15, 0.05, 0.1), brasG: mb(-1.05 + r, 0.35, -0.9), brasD: mb(-1.05 - r, 0.35, -0.9) };
}
/** assis seul sur le banc, avant-bras sur les genoux, tête basse */
function posePensif(T: number, h: number): Pose {
  const b = poseBanc(T, h);
  const r = Math.sin(T * 0.9) * 0.02;
  return { ...b, torse: 0.5 + r, tete: [0, 0.32], brasG: mb(-0.95, 0.12, -1.05), brasD: mb(-0.95, 0.12, -1.05) };
}
const marcheMainsHanches = (p: Pose): Pose => ({ ...p, torse: 0.12, tete: [0, 0.3], brasG: mb(0.15, 0.65, -0.95), brasD: mb(0.15, 0.65, -0.95) });

const dans = (T: number, a: number, b: number) => T >= a && T < b;
export function choix(id: string, a: Acteur, T: number, ev: Ev, mv: boolean): Choix | null {
  const g = a.graine * 10;
  const e = a.echelle;
  // ---------------- studio
  if (id === "miami.lbjc") return { pose: poseBanc(T, ASSISE / e, g), emotion: T < ev.miami_s2 ? "neutre" : "resolu" };
  if (id === "miami.hote") return { pose: poseParle(T, ASSISE / e), emotion: "attente" };
  if (id.startsWith("miami.op")) return { pose: poseCadreur(T + g), emotion: "neutre" };
  // ---------------- rue
  if (id.startsWith("miami.f")) {
    const i = Number(id.slice(7)) - 1;
    if (mv) return { emotion: "colere" };
    if (T < ev.miami_detour + i * 0.13) return { pose: poseAttente(T, g), emotion: "attente" };
    if (T < ev.miami_feu) {
      const p = [poseAbattu, poseBrasCroises, poseMainsHanches, poseAbattu][i % 4](T, g);
      return { pose: p, emotion: i % 3 === 0 ? "triste" : "colere" };
    }
    return { pose: i % 2 ? poseBrasCroises(T, g) : poseMainsHanches(T, g), emotion: i % 3 === 1 ? "triste" : "colere" };
  }
  // ---------------- arène
  if (id === "miami.lbj") {
    if (dans(T, ev.miami_trio, ev.miami_saison)) return mv ? { emotion: "resolu" } : { pose: poseAttente(T, g), emotion: "resolu" };
    for (const [t0, t1, tl] of [[ev.miami_saison, ev.miami_2011, ev.miami_tir1], [ev.miami_entr, ev.miami_2012, ev.miami_tir2], [ev.miami_2013, ev.miami_coupes, ev.miami_tir3]]) {
      if (!dans(T, t0, t1)) continue;
      const rate = tl === ev.miami_tir1;
      if (T < tl - 0.6) {
        const b = phaseDribble(T);
        const d = poseDribbleStatique(T, b);
        if (mv) return { pose: { ...a.pose, brasD: d.brasD, brasG: d.brasG, torse: 0.2 }, emotion: "resolu" };
        return { pose: d, emotion: "resolu" };
      }
      const k = kTir(T, tl);
      if (k < 1) return { pose: poseTir(k), dy: dyTir(k), emotion: "resolu" };
      if (rate) return { pose: melPose(poseGesteSuivi(T), poseMainsHanches(T, g), lisse((T - tl - 0.9) / 0.4)), emotion: T > tl + 0.9 ? "inquiet" : "resolu" };
      return { pose: poseGesteSuivi(T), emotion: T > tl + 0.8 ? "sourire" : "resolu" };
    }
    if (dans(T, ev.miami_2011, ev.miami_critiques)) return mv ? { pose: marcheMainsHanches(a.pose), emotion: "triste" } : { pose: poseMainsHanches(T, g), emotion: "triste" };
    if (dans(T, ev.miami_critiques, ev.miami_vide)) return { pose: poseAbattu(T, g), emotion: "triste" };
    if (dans(T, ev.miami_vide, ev.miami_entr)) return { pose: posePensif(T, 0.9 / e), emotion: "resolu" };
    if (dans(T, ev.miami_2012, ev.miami_mvpf)) return T < ev.miami_champion ? { pose: poseAttente(T, g), emotion: "resolu" } : { pose: T < ev.miami_champion + 2.2 ? poseCelebre(T, g) : poseBrasEcartes(T, g), emotion: "sourire" };
    if (dans(T, ev.miami_mvpf, ev.miami_2013)) return { pose: poseBalleLevee(T), emotion: "sourire" };
    if (dans(T, ev.miami_coupes, ev.miami_mvp)) return { pose: T < ev.miami_coupes + 1.4 ? poseCelebre(T, g) : poseBrasEcartes(T, g), emotion: "sourire" };
    if (T >= ev.miami_seul) return { pose: poseBalleLevee(T), emotion: "apaise" };
    return null;
  }
  if (id.startsWith("miami.t")) {
    if (dans(T, ev.miami_trio, ev.miami_saison)) return mv ? { emotion: "resolu" } : { pose: poseAttente(T, g), emotion: "resolu" };
    if (dans(T, ev.miami_saison, ev.miami_2011)) return { pose: poseAttente(T, g), emotion: "resolu" };
    if (dans(T, ev.miami_2011, ev.miami_critiques)) return { pose: id === "miami.t1" ? poseAbattu(T, g) : poseMainsHanches(T, g), emotion: "triste" };
    if (dans(T, ev.miami_2012, ev.miami_mvpf)) return T < ev.miami_champion ? { pose: poseAttente(T, g), emotion: "resolu" } : { pose: (id === "miami.t1" || id === "miami.t4") ? poseEtreinte(T, g) : poseCelebre(T, g), emotion: "sourire" };
    if (dans(T, ev.miami_mvpf, ev.miami_2013)) return { pose: poseApplaudit(T, g), emotion: "sourire" };
    if (dans(T, ev.miami_2013, ev.miami_coupes)) return { pose: poseAttente(T, g), emotion: "resolu" };
    if (dans(T, ev.miami_coupes, ev.miami_mvp)) return { pose: poseCelebre(T, g), emotion: "sourire" };
    return null;
  }
  if (id.startsWith("miami.n")) {
    if (T < ev.miami_2011) {
      if (id === "miami.n1" && T > ev.miami_tir1 - 1.0) {
        const k = borne((T - (ev.miami_tir1 - 0.45)) / 0.8);
        return { pose: poseConteste(k), dy: dyConteste(k), emotion: "resolu" };
      }
      return { pose: poseGarde(T, g), emotion: "resolu" };
    }
    return { pose: id === "miami.n1" || id === "miami.n3" ? poseEtreinte(T, g) : poseCelebre(T, g), emotion: "sourire" };
  }
  if (id.startsWith("miami.o")) {
    if (T < ev.miami_champion) return { pose: poseGarde(T, g), emotion: "resolu" };
    if (mv) return { pose: { ...a.pose, tete: [0, 0.35] }, emotion: "triste" };
    return { pose: id === "miami.o2" ? poseAbattu(T, g) : poseMainsHanches(T, g), emotion: "triste" };
  }
  if (id.startsWith("miami.s")) {
    if (id === "miami.s1" && T > ev.miami_tir3 - 1.0) {
      const k = borne((T - (ev.miami_tir3 - 0.45)) / 0.8);
      return { pose: poseConteste(k), dy: dyConteste(k), emotion: "resolu" };
    }
    return { pose: poseGarde(T, g), emotion: "resolu" };
  }
  if (id === "miami.arb") return { pose: poseAttente(T, g), emotion: "neutre" };
  return null;
}

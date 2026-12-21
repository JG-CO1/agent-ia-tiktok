/**
 * Lieu « portugal » (vidéo Ronaldo, agent D) — aides de chorégraphie (module PUR, sans React ; copie adaptée de jeu.ts du lieu Messi « qatar ») :
 * figurants, courses, tirs (penalty, tir en course, tir de loin, tête), trajectoire du ballon, gardien qui plonge, filet qui gonfle.
 * Buts à x = ±70 (barre à 4,2) ; « sens » = +1 : but +x, −1 : but −x.
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import { poseCourse, poseDebout, poseFrappe, poseGardien, poseMarche, posePlongeon, melPose } from "./poses";
import { GARDIEN_X, PI, R, borne, kT, lisse, mel, mel3, trajet } from "./pos";

export const PEAUX = ["#E8BE98", "#C9966C", "#8A5A3C", "#F0C8A4", "#A8714A", "#D9AE8B", "#6B4630"];
export const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#2A1E16", "#B08050"];
export const tenues = (f: (p: string, c: string) => Tenue, n: number, g: number) => Array.from({ length: n }, (_, i) => f(PEAUX[(i * 3 + g) % PEAUX.length], CHEVS[(i * 5 + g) % CHEVS.length]));
export const ECH = [1.0, 1.03, 1.05, 0.98, 1.02, 1.04, 1.0, 1.06, 1.01, 0.99];
export const GANTS = "#EDEDED";
export const RY_PX = PI / 2;
export const RY_MX = -PI / 2;

export function fig(id: string, tenue: Tenue, p: V3, ry: number, pose: Pose, echelle = 1, plus: Partial<Fig> = {}): Fig {
  return { id, tenue, p, ry, pose, echelle, graine: (id.length * 0.37) % 1, ...plus };
}
/** Personnage qui va de a à b entre t0 et t1 (marche ou course selon la vitesse), puis prend la pose `final`. */
export function coureur(id: string, tenue: Tenue, ech: number, T: number, t0: number, t1: number, a: V3, b: V3, plus: Partial<Fig> = {}, final?: Pose): Fig {
  const tr = trajet(T, t0, t1, a, b);
  const pose = tr.v > 0.01 ? (tr.v > 3.4 ? poseCourse(tr.dist * 2.86 * 0.78) : poseMarche(tr.dist * 2.86)) : final ?? poseDebout(T, ech * 3);
  return fig(id, tenue, tr.p, tr.v > 0.01 || !final ? tr.ry : plus.ry ?? tr.ry, pose, ech, plus);
}

export type Tir = { tK: number; de: V3; cible: V3; duree: number; cote: number; sens: number; arret?: boolean; cloche?: number };
const ryBut = (s: number) => (s > 0 ? RY_PX : RY_MX);
/** Tireur de penalty / coup franc : élan, frappe. */
export function tireurPen(id: string, tenue: Tenue, ech: number, T: number, t: Tir, apres?: Pose, plus: Partial<Fig> = {}): Fig {
  const s = t.sens;
  const S0: V3 = [t.de[0] - s * 3.8, 0, t.de[2] - 2.2 * s];
  const S1: V3 = [t.de[0] - s * 0.75, 0, t.de[2] - 0.5 * s];
  const ta = t.tK - 0.78;
  const tb = t.tK - 0.3;
  if (T < ta) return fig(id, tenue, S0, ryBut(s), poseDebout(T, 1.3), ech, plus);
  if (T < tb) {
    const tr = trajet(T, ta, tb, S0, S1);
    return fig(id, tenue, tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), ech, plus);
  }
  if (apres && T > t.tK + 0.45) return fig(id, tenue, S1, ryBut(s) - 0.12 * s, melPose(poseFrappe(1), apres, kT(T, t.tK + 0.45, t.tK + 0.8)), ech, plus);
  const k = borne((T - (t.tK - 0.33)) / 0.66);
  const pose = T < t.tK - 0.33 ? melPose(poseCourse(9), poseFrappe(k), kT(T, tb, t.tK - 0.33)) : poseFrappe(k);
  return fig(id, tenue, S1, ryBut(s) - 0.12 * s, pose, ech, plus);
}
/** Tireur en course : part de `de` à t0, arrive sur le ballon (t.de) à tK − 0,3, frappe. */
export function tireurCourse(id: string, tenue: Tenue, ech: number, T: number, t: Tir, de: V3, t0: number, apres?: Pose, plus: Partial<Fig> = {}): Fig {
  const ry = Math.atan2(t.de[0] - de[0], t.de[2] - de[2]);
  const pied: V3 = [t.de[0] - Math.sin(ry) * 0.75, 0, t.de[2] - Math.cos(ry) * 0.75];
  if (T < t.tK - 0.3) {
    const tr = trajet(T, t0, t.tK - 0.3, de, pied);
    return fig(id, tenue, tr.p, ry, tr.v > 0.01 ? poseCourse(tr.dist * 2.86 * 0.78) : poseDebout(T, 1), ech, plus);
  }
  if (apres && T > t.tK + 0.45) return fig(id, tenue, pied, ry, melPose(poseFrappe(1), apres, kT(T, t.tK + 0.45, t.tK + 0.8)), ech, plus);
  return fig(id, tenue, pied, ry, poseFrappe(borne((T - (t.tK - 0.33)) / 0.66)), ech, plus);
}
/** Ballon d'un tir ; avant tK : au point `de` (ou conduit par le tireur depuis `conduit.de` à partir de `conduit.t0`). `cloche` = flèche de la courbe. */
export function balleTir(T: number, t: Tir, conduit?: { de: V3; t0: number }): V3 {
  const s = t.sens;
  if (T < t.tK) {
    if (!conduit) return t.de;
    const tr = trajet(T, conduit.t0, t.tK, [conduit.de[0] + (t.de[0] - conduit.de[0]) * 0.05, R, conduit.de[2] + (t.de[2] - conduit.de[2]) * 0.05], t.de);
    return [tr.p[0], R, tr.p[2]];
  }
  const u = (T - t.tK) / t.duree;
  if (u <= 1) {
    const p = mel3(t.de, t.cible, u);
    return [p[0], p[1] + (t.cloche ?? 0.5) * Math.sin(PI * u), p[2]];
  }
  if (t.arret) {
    const v = Math.min(1.6, (T - t.tK - t.duree) / 0.9);
    return [t.cible[0] - s * 7 * v, R + Math.abs(Math.sin(v * 5)) * 1.8 * Math.exp(-v * 2), t.cible[2] + t.cote * 4 * v];
  }
  const v = (T - t.tK - t.duree) / 0.16;
  if (v < 1) return [mel(t.cible[0], s * 72.4, v), t.cible[1], t.cible[2] + 0.3 * v];
  const w = Math.min(1, ((v - 1) * 0.16) / 0.45);
  return [s * (72.4 - 0.6 * w), Math.max(R, t.cible[1] * (1 - w * w)), t.cible[2] + 0.3];
}
/** Gardien sur sa ligne, plongeon à tK (côté `cote` : +1 = vers +z). */
export function gardien(id: string, tenue: Tenue, T: number, t: Tir): Fig {
  const s = t.sens;
  const ry = s > 0 ? RY_MX : RY_PX;
  const x = s * GARDIEN_X;
  const t0 = t.tK + 0.03;
  if (T < t0) return fig(id, tenue, [x, 0, Math.sin(T * 2.2) * 0.25], ry, poseGardien(T, 0.4), 1.04, { gants: GANTS, emotion: "resolu" });
  const k = borne((T - t0) / 0.42);
  const lat = t.cote * 2.9 * lisse(k);
  const haut = 0.9 * Math.sin(PI * Math.min(1, k)) + 0.42 * Math.min(1, k);
  const roulis = -s * t.cote * 1.45 * lisse(k);
  return fig(id, tenue, [x, haut, lat], ry, posePlongeon(k), 1.04, { gants: GANTS, emotion: "resolu", roulis, ombre: 0.3 });
}
/** Le gardien se relève après un plongeon (tirDe), puis se replace pour le tir suivant (tirVers). */
export function gardienEnchaine(id: string, tenue: Tenue, T: number, tirDe: Tir, tirVers: Tir, tRel: number): Fig {
  if (T < tRel) return gardien(id, tenue, T, tirDe);
  const dur = 0.55;
  if (T >= tRel + dur) return gardien(id, tenue, T, tirVers);
  const k = lisse((T - tRel) / dur);
  const a = gardien(id, tenue, tRel, tirDe);
  const b = gardien(id, tenue, T, tirVers);
  return { ...b, p: mel3(a.p, b.p, k), pose: melPose(a.pose, b.pose, k), roulis: (a.roulis ?? 0) * (1 - k), ombre: 0.3 };
}
/** Gonflement du filet après un but. */
export const gonfle = (T: number, t: Tir): number => {
  if (t.arret) return 0;
  const d = T - t.tK - t.duree;
  return d > 0 ? Math.sin(d * 14) * Math.exp(-d * 3) * 0.25 + 0.12 * Math.exp(-d * 1.2) : 0;
};
/** Fenêtre d'opacité (apparition a → a + f, disparition b − f → b). */
export const fen = (T: number, a: number, b: number, f = 0.35) => lisse((T - a) / f) * (1 - lisse((T - (b - f)) / f));
/** Compteur qui défile de n0 à n1 entre t0 et t1 (freinage en fin de course). */
export const compte = (T: number, t0: number, t1: number, n0: number, n1: number) => Math.round(n0 + (n1 - n0) * (1 - (1 - borne((T - t0) / (t1 - t0))) ** 2.2));

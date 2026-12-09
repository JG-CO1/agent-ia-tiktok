/**
 * Lieu « quartier » (scène 1, mots 0 à 75 : Brooklyn puis Wilmington) — personnages et événements calés sur les mots (`npx tsx scripts/mots.ts sportif-jordan`).
 * Brooklyn : décalé de OFF_B (voir monde.ts). Wilmington : la rue est l'axe x ; la maison de la famille est jaune, au nord ; le jardin (baseball puis basket) est à l'est de la maison.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Pose } from "../../../../avatar";
import { type Etape, type Habitant } from "../../../../ville/foule";
import { T_MJ_ENFANT, E_MJ_ENFANT } from "../../cast";
import { PI, loc, ryVers, joueurTir, joueurDribble, poseBatte, poseLance, poseAdmire, poseDefense, poseDebout, poseTir, melPose, lisse, entre, k01, type CfgTir, type EtatJoueur } from "../terrain/pure";
import { HOOP_Q, PLAQUE, bro } from "./monde";

type Mot = (s: number, k: number) => number;
export const SC = 1;

const ec = (t: number, p: V3, ry: number, extra: Partial<Etape> = {}): Etape => ({ t, p, mode: "debout", ry, ...extra });

export function evenements(mot: Mot): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    quartier_s0: m(0),
    quartier_naitre: m(2),
    quartier_date: m(4),
    quartier_a: m(7),
    quartier_brooklyn: m(8),
    quartier_etat: m(9),
    quartier_wilm: m(14),
    quartier_wilmnom: m(18),
    quartier_laney: m(23),
    quartier_sports: m(30),
    quartier_pere: m(33),
    quartier_mais: m(40),
    quartier_larry: m(43),
    quartier_un: m(50),
    quartier_jouer: m(54),
    quartier_jardin: m(62),
    quartier_terrain: m(72),
    quartier_fin: m(76),
  };
}

// ------------------------------------------------------------------ Tenues (propres à ce lieu, fixes)
const PEAU_LARRY = "#7E5035";
export const T_LARRY: Tenue = { genre: "figurant", peau: PEAU_LARRY, haut: "#2E8B8B", bas: "#B9A27A", chaussures: "#F2F2F2", cheveux: "#120E0B" };
export const E_LARRY = 0.97;
export const T_PERE: Tenue = { genre: "figurant", peau: "#6E4A33", haut: "#6B7A3A", bas: "#3A3A40", chaussures: "#2A2A2E", cheveux: "#17120F", casquette: "#2F3A55" };
export const T_COURSEUR: Tenue = { genre: "figurant", peau: "#B98560", haut: "#E8754A", bas: "#2F3A55", chaussures: "#F2F2F2", cheveux: "#2A1C12" };
export const T_PASSANT1: Tenue = { genre: "figurant", peau: "#C99873", haut: "#5A7A9A", bas: "#4A4048", chaussures: "#2A2A2E", cheveux: "#2A1C12", manteau: "#6A5A4A" };
export const T_PASSANT2: Tenue = { genre: "figurant", peau: "#8A5A3C", haut: "#B8584A", bas: "#2F3340", chaussures: "#2A2A2E", cheveux: "#0C0A09", echarpe: "#E8D8A8" };
export const T_PASSANT3: Tenue = { genre: "figurant", peau: "#E6B98F", haut: "#8A7A4A", bas: "#3A3A40", chaussures: "#2A2A2E", cheveux: "#7A5030", casquette: "#8A7A4A" };

// ------------------------------------------------------------------ Repères du jardin
export const SPOT_LARRY: V3 = [21.5, 0, -25];
export const SPOT_MJ_DEF: V3 = [24.8, 0, -25.2];
export const RY_PANIER = PI / 2;
export const POS_BATTEUR: V3 = [0.5, 0, PLAQUE[2] - 1.5];
export const POS_PERE_BASE: V3 = [8.6, 0, PLAQUE[2]];
export const POS_MJ_DRIBBLE: V3 = [27.5, 0, -22];
export const POS_MJ_ADMIRE: V3 = [18.2, 0, -22.9];
export const POS_MJ_TIR: V3 = [23.5, 0, -25.4];

// ------------------------------------------------------------------ Un contre un (Larry tire, MJ défend) : cycle calé sur « un contre un »
export function cfgLarry(ev: Record<string, number>): CfgTir {
  return { spot: SPOT_LARRY, ry: RY_PANIER, hoop: HOOP_Q, e: E_LARRY, t0: ev.quartier_un - 0.05, dribble: 1.04, graine: 3 };
}
export const etatLarry = (T: number, ev: Record<string, number>): EtatJoueur => {
  if (T < ev.quartier_un - 0.05) return joueurDribble(T, SPOT_LARRY, RY_PANIER, E_LARRY, 0, 3);
  return joueurTir(T, cfgLarry(ev));
};
/** Cycle de tir du garçon seul (dernier plan : « un terrain de basketball » dans le jardin). */
export function cfgMJ(ev: Record<string, number>): CfgTir {
  return { spot: POS_MJ_TIR, ry: RY_PANIER, hoop: HOOP_Q, e: E_MJ_ENFANT, t0: ev.quartier_jardin - 0.05 - 0.4, dribble: 1.04, graine: 5 };
}

// ------------------------------------------------------------------ Baseball : lancer du père, frappe du garçon (cycles de 2,6 s depuis « Son père… »)
export const PERIODE_BASE = 2.6;
export type EtatBase = { pereK: number; batK: number; balle: V3 | null; contact: number };
export function baseball(T: number, ev: Record<string, number>): EtatBase {
  const t0 = ev.quartier_pere - 0.05;
  const t = Math.max(0, T - t0) % PERIODE_BASE;
  const pereK = entre(t, 0.0, 1.0);
  const lacher = 0.55;
  const contact = 1.05;
  const batK = entre(t, contact - 0.29 - 0.0, contact - 0.29 + 0.7);
  const main: V3 = loc(POS_PERE_BASE, -PI / 2, 1, [-0.7, 2.6, 0.7]);
  const zone: V3 = [POS_BATTEUR[0] - 0.2, 1.9, PLAQUE[2] + 0.0];
  let balle: V3 | null = null;
  if (t < lacher) balle = main;
  else if (t < contact) {
    const u = (t - lacher) / (contact - lacher);
    balle = [main[0] + (zone[0] - main[0]) * u, main[1] + (zone[1] - main[1]) * u + Math.sin(u * PI) * 0.6, main[2] + (zone[2] - main[2]) * u];
  } else {
    const d = t - contact;
    balle = [zone[0] + 8 * d, zone[1] + 12 * d - 8 * d * d, zone[2] - 5 * d];
    if (balle[1] < 0.2 || d > 1.5) balle = null;
  }
  return { pereK, batK, balle, contact: t - contact };
}

// ------------------------------------------------------------------ Habitants
export function habitants(mot: Mot): Habitant[] {
  const ev = evenements(mot);
  const t0 = ev.quartier_s0 - 0.3;
  const sans = (id: string, tenue: Tenue, etapes: Etape[], graine: number, echelle = 1): Habitant => ({ id, tenue, etapes, graine, echelle });
  // les passants de Brooklyn marchent sur les trottoirs à l'aube
  const v = 2.2;
  const pass1: Etape[] = [ec(t0, bro(-9.5, 0.2, 40), PI), ec(t0 + 60 / v, bro(-9.5, 0.2, -20), PI)];
  const pass2: Etape[] = [ec(t0, bro(9.6, 0.2, -30), 0), ec(t0 + 62 / v, bro(9.6, 0.2, 32), 0)];
  const pass3: Etape[] = [ec(t0, bro(-9.2, 0.2, -4), PI), ec(t0 + 40 / v, bro(-9.2, 0.2, -44), PI)];
  return [
    sans("quartier.passant1", T_PASSANT1, pass1, 0.5),
    sans("quartier.passant2", T_PASSANT2, pass2, 1.5),
    sans("quartier.passant3", T_PASSANT3, pass3, 2.5),
    // Wilmington : le garçon (poses calées par `etatMJ`), son frère aîné, son père, un voisin qui court
    sans("quartier.mj", T_MJ_ENFANT, [ec(0, POS_MJ_DRIBBLE, PI + PI / 2)], 3.5, E_MJ_ENFANT),
    sans("quartier.larry", T_LARRY, [ec(0, SPOT_LARRY, RY_PANIER)], 4.5, E_LARRY),
    sans("quartier.pere", T_PERE, [ec(0, POS_PERE_BASE, -PI / 2)], 5.5, 1.0),
    sans("quartier.coureur", T_COURSEUR, [ec(ev.quartier_laney - 0.3, [-2, 0, -17.5], 0), ec(ev.quartier_laney - 0.3 + 9, [32, 0, -17.5], 0), ec(ev.quartier_laney + 40, [32, 0, -17.5], 0)], 6.5, 0.85),
  ];
}

// ------------------------------------------------------------------ État du garçon (une fonction du temps : positions et poses par séquence)
export type EtatMJ = { p: V3; ry: number; pose: Pose; emotion: "neutre" | "sourire" | "curieux" | "resolu" | "attente"; balle: V3 | null; bat: boolean; cache: boolean; swish: number };
export function etatMJ(T: number, ev: Record<string, number>): EtatMJ {
  const base: EtatMJ = { p: POS_MJ_DRIBBLE, ry: PI, pose: poseDebout(T, 1), emotion: "neutre", balle: null, bat: false, cache: false, swish: -1 };
  if (T < ev.quartier_laney - 0.05) return { ...base, cache: true };
  // « il fréquente Laney High School… plusieurs sports » : dribble à la dalle
  if (T < ev.quartier_pere - 0.05) {
    const j = joueurDribble(T, [25.5, 0, -19.5], -PI / 2 + 0.4, E_MJ_ENFANT, 0, 4);
    return { ...base, p: j.p, ry: j.ry, pose: j.pose, balle: j.balle, emotion: "resolu" };
  }
  // baseball avec le père
  if (T < ev.quartier_mais - 0.05) {
    const b = baseball(T, ev);
    return { ...base, p: POS_BATTEUR, ry: 0, pose: poseBatte(b.batK, T), emotion: "resolu", bat: true, balle: null };
  }
  // il admire Larry (qui dribble)
  if (T < ev.quartier_un - 0.05) {
    return { ...base, p: POS_MJ_ADMIRE, ry: ryVers(POS_MJ_ADMIRE, SPOT_LARRY), pose: poseAdmire(T, 2), emotion: "curieux" };
  }
  // un contre un : MJ défend sur Larry, saute au tir (en retard)
  if (T < ev.quartier_jardin - 0.05) {
    const c = cfgLarry(ev);
    const l = etatLarry(T, ev);
    const k = Math.max(0, T - c.t0);
    const tl = 1.04 + 0.3 + 0.62;
    const saute = k % 4 > tl - 0.1 && k % 4 < tl + 0.55 ? Math.sin(((k % 4) - (tl - 0.1)) / 0.65 * PI) : 0;
    const dx = Math.sin(T * 5.2) * 0.35;
    return { ...base, p: [SPOT_MJ_DEF[0] + dx * 0.2, saute * 0.7, SPOT_MJ_DEF[2] + dx], ry: -PI / 2, pose: poseDefense(T, 1, saute), emotion: "resolu", swish: l.swish };
  }
  // dans le jardin : il tire seul
  const j = joueurTir(T, cfgMJ(ev));
  return { ...base, p: j.p, ry: j.ry, pose: j.pose, emotion: j.emotion === "sourire" ? "sourire" : "resolu", balle: j.balle, swish: j.swish };
}

/** Poses du père et de Larry (selon la séquence) ; null = absent. */
export function etatPere(T: number, ev: Record<string, number>): { pose: Pose; visible: boolean } {
  const vis = T >= ev.quartier_pere - 0.3 && T < ev.quartier_mais;
  const b = baseball(T, ev);
  return { pose: poseLance(b.pereK, T), visible: vis };
}
export function etatLarryAff(T: number, ev: Record<string, number>): { visible: boolean; e: EtatJoueur } {
  return { visible: T >= ev.quartier_mais - 0.2 && T < ev.quartier_jardin - 0.05, e: etatLarry(T, ev) };
}
void melPose;
void poseTir;
void lisse;
void k01;

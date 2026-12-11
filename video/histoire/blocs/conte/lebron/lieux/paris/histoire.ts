/**
 * Lieu « paris » (vidéo LeBron, scène 6, mots 175 à 197 ; ≈ 466,3 à 473,6 s) — module SANS React. Salle olympique GÉNÉRIQUE (aucun anneau, aucun logo,
 * aucun drapeau) : podium à trois marches au centre du terrain. L'équipe nationale (bleu marine générique) sur la plus haute marche, deux équipes génériques
 * (gris clair, vert sombre) sur les autres. Médaille d'or (disque doré) au mot « médaille », petit trophée générique levé au mot « élu ».
 * Personnages : `paris.lbj` (T_LBJ_NATION, E_LBJ_ADULTE), `paris.eq0..3` (coéquipiers génériques), `paris.ag0..3`, `paris.br0..3` (autres équipes).
 * Repère : podium centré à l'origine, public et caméras au sud (+z).
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import type { Habitant } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import type { MotFn } from "../../../longue/contrat";
import { T_LBJ_NATION, E_LBJ_ADULTE } from "../../cast";
import { k01, mel, poseDebout } from "../../outils-b/pure";
import { poseCelebre, poseCoupeHaut } from "../../outils-b/poses";

export const SC = 6;
/** Marches du podium : centre x, hauteur, largeur, profondeur. */
export const PODIUM = { or: { x: 0, h: 1.0 }, ag: { x: -9.0, h: 0.7 }, br: { x: 9.0, h: 0.45 }, l: 8.6, p: 2.6 };

export function evenements(mot: MotFn): Record<string, number> {
  const m = (k: number) => mot(SC, k);
  return {
    paris_s0: m(175),
    paris_titre: m(179),
    paris_medaille0: m(186),
    paris_medaille: m(187),
    paris_et: m(190),
    paris_elu: m(193),
    paris_tournoi: m(197),
    paris_fin: m(198),
  };
}

const PEAUX = ["#8A5A3C", "#C99873", "#6E4A33", "#5E3E2A", "#E6B98F", "#A8734C"];
const CHEV = ["#17120F", "#0C0A09", "#3A2A1E", "#5A4030", "#8A6A3A"];
const tEq = (j: number): Tenue => ({ genre: "figurant", peau: PEAUX[j % 6], haut: "#1F3366", bas: "#1F3366", chaussures: "#F2F2F2", cheveux: CHEV[j % 5] });
const tAg = (j: number): Tenue => ({ genre: "figurant", peau: PEAUX[(j + 2) % 6], haut: "#D9DDE4", bas: "#D9DDE4", chaussures: "#2A2A30", cheveux: CHEV[(j + 1) % 5] });
const tBr = (j: number): Tenue => ({ genre: "figurant", peau: PEAUX[(j + 4) % 6], haut: "#2E5A48", bas: "#2E5A48", chaussures: "#F2F2F2", cheveux: CHEV[(j + 3) % 5] });

/** Places sur les marches (5 sur la plus haute, 4 sur les autres). */
const X_OR = [0, -1.75, 1.75, -3.5, 3.5];
export const placeOr = (i: number): V3 => [PODIUM.or.x + X_OR[i], PODIUM.or.h, 0];
const placeAutre = (m: "ag" | "br", j: number): V3 => [PODIUM[m].x - 2.7 + j * 1.8, PODIUM[m].h, 0];

export function habitants(_mot: MotFn): Habitant[] {
  const h = (id: string, tenue: Tenue, p: V3, e: number, g: number): Habitant => ({ id, tenue, etapes: [{ t: 0, p, mode: "debout", ry: 0 }], graine: g, echelle: e });
  return [
    h("paris.lbj", T_LBJ_NATION, placeOr(0), E_LBJ_ADULTE, 0.23),
    ...[0, 1, 2, 3].map((j) => h(`paris.eq${j}`, tEq(j), placeOr(j + 1), 0.98 + 0.04 * (j % 2), 0.33 + j * 0.1)),
    ...[0, 1, 2, 3].map((j) => h(`paris.ag${j}`, tAg(j), placeAutre("ag", j), 0.96 + 0.03 * (j % 2), 0.53 + j * 0.1)),
    ...[0, 1, 2, 3].map((j) => h(`paris.br${j}`, tBr(j), placeAutre("br", j), 0.96 + 0.03 * ((j + 1) % 2), 0.73 + j * 0.1)),
  ];
}

export type Etat = { p: V3; ry: number; pose: Pose; emotion: Emotion; echelle: number; medaille: number; trophee?: boolean };
const mb = (x = 0, z = 0, pli = 0) => ({ x, z, pli });

/** Instant où la médaille d'or apparaît sur le joueur `i` de la plus haute marche (LeBron d'abord). */
export const tMedaille = (ev: Record<string, number>, i: number) => ev.paris_medaille + (i === 0 ? 0 : 0.25 + i * 0.12);

export function etatLbj(T: number, ev: Record<string, number>): Etat {
  const p = placeOr(0);
  const e = E_LBJ_ADULTE;
  const tm = tMedaille(ev, 0);
  const med = k01(T, tm - 0.05, tm + 0.15);
  if (T < ev.paris_medaille0 - 0.1) {
    // arrivée sur la plus haute marche : il salue la salle, bras levés
    return { p, ry: 0, pose: poseCelebre(T * 0.7, 0.4), emotion: "sourire", echelle: e, medaille: 0 };
  }
  if (T < tm + 0.5) {
    // il incline la tête : la médaille se pose
    return { p, ry: 0, pose: { ...poseDebout(T, 1), tete: [0, 0.32], torse: 0.06 }, emotion: "sourire", echelle: e, medaille: med };
  }
  if (T < ev.paris_elu - 0.15) {
    // il prend la médaille dans sa main et la regarde, puis lève le poing
    const k = k01(T, tm + 0.5, tm + 0.9);
    const k2 = k01(T, ev.paris_et - 0.1, ev.paris_et + 0.3);
    return {
      p,
      ry: 0,
      pose: { ...poseDebout(T, 1), tete: [0, mel(0.32, -0.2, k2)], brasD: mb(mel(-0.9, -2.9, k2), mel(0.4, 0.3, k2), mel(-1.7, -0.2, k2)), brasG: mb(mel(0, -0.5, k), 0.2, mel(0, -0.9, k)) },
      emotion: k2 > 0.5 ? "sourire" : "apaise",
      echelle: e,
      medaille: 1,
    };
  }
  // élu meilleur joueur du tournoi : petit trophée générique levé au-dessus de la tête
  return { p, ry: 0, pose: poseCoupeHaut(T), emotion: "sourire", echelle: e, medaille: 1, trophee: true };
}

export function etatFig(id: string, T: number, ev: Record<string, number>): Etat {
  const g = id.length * 0.37 + id.charCodeAt(id.length - 1) * 0.11;
  const j = Number(id.slice(-1));
  if (id.startsWith("paris.eq")) {
    const p = placeOr(j + 1);
    const e = 0.98 + 0.04 * (j % 2);
    const tm = tMedaille(ev, j + 1);
    const med = k01(T, tm - 0.05, tm + 0.15);
    if (T < ev.paris_medaille0 - 0.1) return { p, ry: -0.08 * Math.sign(p[0]), pose: poseCelebre(T * 0.8, g), emotion: "sourire", echelle: e, medaille: 0 };
    if (T < ev.paris_elu - 0.1) return { p, ry: 0, pose: { ...poseDebout(T, g), tete: [0, med > 0.5 ? -0.05 : 0.25], brasG: mb(-0.2, 0.2, -0.4), brasD: mb(-0.2, 0.2, -0.4) }, emotion: "sourire", echelle: e, medaille: med };
    // ils se tournent vers lui et applaudissent
    const s = Math.sin(T * 14 + j);
    return { p, ry: -0.5 * Math.sign(p[0]), pose: { ...poseDebout(T, g), brasG: mb(-1.3, -0.25 + 0.2 * s, -0.9), brasD: mb(-1.3, -0.25 + 0.2 * s, -0.9) }, emotion: "sourire", echelle: e, medaille: 1 };
  }
  // les deux autres équipes : debout, elles applaudissent poliment au moment de l'or
  const ag = id.startsWith("paris.ag");
  const p = placeAutre(ag ? "ag" : "br", j);
  const e = 0.96 + 0.03 * ((j + (ag ? 0 : 1)) % 2);
  const ap = T > ev.paris_medaille + 0.4;
  const s = Math.sin(T * 12 + j * 1.3);
  return {
    p,
    ry: ag ? 0.12 : -0.12,
    pose: ap ? { ...poseDebout(T, g), brasG: mb(-1.2, -0.2 + 0.18 * s, -0.9), brasD: mb(-1.2, -0.2 + 0.18 * s, -0.9) } : { ...poseDebout(T, g), brasG: mb(0.05, 0.1, -0.1), brasD: mb(0.05, 0.1, -0.1) },
    emotion: "sourire",
    echelle: e,
    medaille: 0,
  };
}

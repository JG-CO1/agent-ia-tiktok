/**
 * « Je reviens » (humour) — les personnages dessinés. `affiche` donne l'acteur tel qu'il est dessiné (pose, visage, accessoires, effets) : les caméras visent celui-là.
 * Policier (petit, carré, casquette plate, moustache, mégaphone, chronomètre géant), habitant (grand, maigre, paniqué, baguette), mécanicien (trapu, salopette, clé de 12),
 * suspect (chemise à fleurs, lunettes noires, paille), maire (élégant, écharpe tricolore inventée, nœud papillon, haut-de-forme, tic nerveux), boulanger (toque, tablier), passants.
 * Visage dessiné par-dessus celui de l'avatar (bouche animée UNIQUEMENT sur les mots du personnage). Aucun personnage n'est jamais figé : respiration, regards, tics, gestes.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Membre, type Pose, type Teinte, type Tenue } from "../../avatar";
import { Ombre } from "../lib";
import { lisse } from "../../maths";
import { type Bouche, type Extra, type Perso as PersoId, type Sourcils, type Yeux, texVisage } from "./toile";
import { DX } from "./monde";
import { type Def, type DonneesJ, type Etat, PI, acteurs as _a, enParole, etat, parle } from "./histoire";
import { fen, imp, k01, saut } from "./poses";
import {
  poseAccuse, poseAdieu, poseAssisChaise, poseAuPas, poseCoursePanique, poseCourse, poseCroise, poseDebout, poseDoigtHaut, poseEssouffle, poseFier, poseFurie, poseGarde, poseKO, poseMarche, poseMega, poseMegaChrono, poseChrono, poseMontreBras,
  poseNote, posePanique, posePlaque, posePoches, poseQuoi, poseSalue, poseShrug, poseSprint, poseTable, poseTraine, poseHausse,
} from "./poses";
import { Baguette, Carnet, Chrono, Cle12, Globe, Megaphone, Portefeuille } from "./objets";

void _a;
export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; extras?: Extra[]; regard?: [number, number]; tic?: number };
export type Props = { mega?: number; chrono?: string | null; chronoK?: number; baguette?: 0 | 1 | 2; baguetteMain?: "D" | "G"; wallet?: boolean; carnet?: boolean; cle?: boolean; paille?: boolean; globe?: boolean };
export type Fx = { sueur?: number; etoiles?: boolean; vapeur?: number; exclam?: boolean; tete?: number };
export type Aff = {
  id: string;
  perso: PersoId;
  sc: number;
  /** position monde */
  p: V3;
  ry: number;
  /** échelle uniforme (pour les caméras) et déformations (carré, maigre, trapu) */
  ech: number;
  sx: number;
  sy: number;
  sz: number;
  dy: number;
  rx: number;
  pose: Pose;
  face: Face;
  ouv: 0 | 1 | 2;
  props: Props;
  fx: Fx;
  tenue: Tenue;
  graine: number;
  /** temps depuis l'apparition en « pop » (99 si aucune) */
  pop: number;
  al: Etat["al"];
  v: number;
  /** squash additionnel (choc) */
  squash?: [number, number, number];
};

const G = (sc: number, x: number, y: number, z: number): V3 => [sc * DX + x, y, z];
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const mix = (a: Pose, b: Pose, k: number) => (k <= 0.001 ? a : k >= 0.999 ? b : melPose(a, b, k));
const angD = (a: number, b: number) => {
  let d = b - a;
  while (d > PI) d -= 2 * PI;
  while (d < -PI) d += 2 * PI;
  return d;
};

// ------------------------------------------------------------------ Tenues et proportions
const PEAU = { pol: "#F2C9A5", hab: "#F4CDA8", mec: "#E3B089", sus: "#D9A67C", mai: "#F0C8A6", bk: "#F2C9A5" };
export const TENUES: Record<string, Tenue> = {
  pol: { genre: "figurant", peau: PEAU.pol, haut: "#3B6FC9", bas: "#1E2D52", chaussures: "#16161C", cheveux: "#3A2A1E", casquette: "#23408E" },
  hab: { genre: "figurant", peau: PEAU.hab, haut: "#3FA34D", bas: "#3B5BA5", chaussures: "#E8E8EE", cheveux: "#5A3A22" },
  mec: { genre: "figurant", peau: PEAU.mec, haut: "#8FA3B8", bas: "#2F6FB5", chaussures: "#2B2B33", cheveux: "#2A1D14", casquette: "#D9534F" },
  sus: { genre: "figurant", peau: PEAU.sus, haut: "#F06292", bas: "#D8D2C0", chaussures: "#2B2B33", cheveux: "#1E1612" },
  mai: { genre: "figurant", peau: PEAU.mai, haut: "#2B2B3A", bas: "#2B2B3A", chaussures: "#101014", cheveux: "#9A9AA6" },
  bk: { genre: "figurant", peau: PEAU.bk, haut: "#FFFFFF", bas: "#7A6A55", chaussures: "#4A3B2A", cheveux: "#D9D2C5", tablier: "#F4F4F0" },
};
const PAS_HAUT = ["#E8433A", "#2F7BE8", "#FFC21E", "#8E44AD", "#FF8A2B", "#1ABC9C", "#E91E63", "#5C6BC0", "#F4C20D"];
const PAS_BAS = ["#3B5BA5", "#4A3A2E", "#2E2A3A", "#5A4A3A", "#2A323C", "#7A6A55"];
const PAS_PEAU = ["#F2C9A5", "#E8B48C", "#D4A074", "#C08A5E", "#F6D0AE", "#A87A52"];
const PAS_CHEV = ["#2A1D14", "#5A3A22", "#8B5A36", "#C98A3E", "#1E1612", "#D9D2C5"];
export function tenuePas(i: number): Tenue {
  const f = i % 3 === 1;
  const haut = PAS_HAUT[(i * 5) % PAS_HAUT.length];
  const t: Tenue = { genre: "figurant", peau: PAS_PEAU[(i * 2) % PAS_PEAU.length], haut, bas: PAS_BAS[(i + 2) % PAS_BAS.length], chaussures: "#2A1E1A", cheveux: PAS_CHEV[(i * 3) % PAS_CHEV.length] };
  if (f) {
    t.robe = haut;
    t.bas2 = t.peau;
    t.longs = i % 2 ? t.cheveux : undefined;
  }
  if (i % 4 === 0) t.casquette = PAS_HAUT[(i * 7 + 3) % PAS_HAUT.length];
  if (i % 5 === 2) t.feutre = "#6B4A2B";
  return t;
}
type Forme = { ech: number; sx: number; sy: number; sz: number };
const FORME: Record<string, Forme> = {
  pol: { ech: 0.8, sx: 1.32, sy: 0.96, sz: 1.2 },
  hab: { ech: 1.0, sx: 0.84, sy: 1.2, sz: 0.84 },
  mec: { ech: 1.0, sx: 1.26, sy: 0.94, sz: 1.14 },
  sus: { ech: 1.0, sx: 1, sy: 1, sz: 1 },
  mai: { ech: 1.0, sx: 0.96, sy: 1.06, sz: 1 },
  bk: { ech: 1.0, sx: 1.12, sy: 1, sz: 1 },
  pas: { ech: 0.96, sx: 1, sy: 1, sz: 1 },
};
export const forme = (perso: string, idx = 0): Forme => (perso === "pas" ? { ...FORME.pas, ech: 0.9 + (idx % 4) * 0.04, sy: 0.96 + (idx % 3) * 0.04 } : FORME[perso]);
export const hauteurTete = (a: { ech: number; sy: number }) => 2.35 * a.ech * a.sy;

// ------------------------------------------------------------------ Poses de base selon l'allure
function baseAllure(e: Etat, T: number, g: number): Pose {
  switch (e.al) {
    case "walk": return poseMarche(e.phase);
    case "run": return poseCourse(e.phase);
    case "march": return poseAuPas(e.phase);
    case "panic": return poseCoursePanique(e.phase, T);
    case "sprint": return poseSprint(e.phase);
    case "drag": return poseTraine(e.phase);
    default: return poseDebout(T, g);
  }
}
const mouvement = (e: Etat) => e.al !== "stop";

type Rol = { pose: Pose; face: Face; props?: Props; fx?: Fx; dy?: number; rx?: number; ryAdd?: number; tete?: [number, number]; squash?: [number, number, number]; ech?: [number, number, number] };
const FACE0: Face = { yeux: "normal", sourcils: "plat", bouche: "droite" };

// ------------------------------------------------------------------ Le policier
function rolePol(d: DonneesJ, e: Etat, T: number, ev: Record<string, number>, aff: (id: string) => Aff | null): Rol {
  const g = 1.3;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = baseAllure(e, T, g);
  const face: Face = { yeux: "normal", sourcils: "colere", bouche: "droite", regard: [0, 0] };
  const props: Props = { mega: 0, chrono: null };
  const fx: Fx = {};
  let ryAdd = 0;
  let dy = 0;
  let tete: [number, number] | undefined;
  const parlant = enParole(d, "pol", T);
  void parlant;

  // ---------------- scène 1 : la place
  if (T < ev.s1) {
    props.mega = 0;
    if (e.al === "march") {
      face.yeux = "plisse";
      face.sourcils = "colere";
      face.bouche = "pince";
      pose = { ...pose, brasD: mb(-0.6, 0.15, -1.1) };
      props.mega = 0;
      return { pose, face, props, fx, dy, ryAdd, tete };
    }
    const kM = W(ev.attention - 0.35, ev.attention - 0.05, ev.jereviens + 0.25, ev.jereviens + 0.6);
    pose = mix(poseDebout(T, g), poseMega(T, g, 1), kM);
    props.mega = Math.max(kM, 0.0);
    // il balaie la foule du regard (mégaphone sous le nez) : tête et buste pivotent
    const bal = W(ev.attention + 0.45, ev.attention + 0.8, ev.jereviens - 0.1, ev.jereviens + 0.2);
    ryAdd = Math.sin((T - ev.attention) * 3.4) * 0.75 * bal;
    tete = [Math.sin((T - ev.attention) * 3.4 + 0.5) * 0.4 * bal, 0];
    face.yeux = T < ev.attention - 0.1 ? "plisse" : "rond";
    face.bouche = "pince";
    // il pointe l'habitant du doigt : « je reviens »
    const kP = k01(T, ev.jereviens + 0.15, ev.jereviens + 0.4);
    if (kP > 0) {
      pose = { ...mix(pose, poseDebout(T, g), kP), brasG: mb(-1.62 * kP, -0.02, -0.05), brasD: mb(-0.1 * kP, 0.2, -0.3 * kP) };
      props.mega = (1 - kP) * kM;
      ryAdd = (-0.9 + 0.0) * kP + ryAdd * (1 - kP);
      face.extras = ["veine"];
      face.sourcils = "colere";
      fx.vapeur = 0.4 * kP;
    }
    if (T > ev.rien) {
      face.yeux = "plisse";
      face.bouche = "bete";
      fx.vapeur = 0.3;
    }
    return { pose, face, props, fx, dy, ryAdd, tete };
  }
  // ---------------- scène 2 : devant la boulangerie
  if (T < ev.s2) {
    props.chrono = T < ev.quatre ? "5" : T < ev.trois2 ? "4" : T < ev.deux ? "3" : T < ev.un ? "2" : T < ev.je2 ? "1" : "0";
    const kC = 1;
    const m1 = W(ev.vous2 - 0.2, ev.vous2 - 0.02, ev.cinq2 + 1.2, ev.cinq2 + 1.5);
    const m2 = W(ev.quatre - 0.2, ev.quatre - 0.02, ev.quatre + 0.9, ev.quatre + 1.2);
    const km = Math.max(m1, m2);
    pose = mix(poseChrono(T, g, kC), poseMegaChrono(T, g, 1), km);
    props.mega = km;
    props.chronoK = 1;
    // attente impatiente : il tapote du pied, regarde sa montre, scrute à gauche
    const tap = Math.sin(T * 8) * 0.25 * (1 - km);
    pose = { ...pose, jambeD: mb(tap, 0, Math.max(0, tap) * 0.5) };
    face.yeux = "rond";
    face.bouche = km > 0.5 ? "dents" : "droite";
    tete = [km > 0.5 ? 0 : -0.55 * W(ev.vous2 + 1.5, ev.mais2, ev.un, ev.je2) + Math.sin(T * 1.7) * 0.05, 0];
    face.regard = [-0.7, 0];
    if (T >= ev.je2 - 0.1) {
      // il voit arriver l'habitant : mâchoire qui tombe
      tete = [0.9, 0];
      face.yeux = "grand";
      face.bouche = "o";
      face.sourcils = "haut";
    }
    if (T >= ev.revenu2 + 0.05) {
      const k = W(ev.revenu2, ev.revenu2 + 0.2, ev.tresbien - 0.1, ev.tresbien + 0.2);
      tete = [0.9 * k, 0.1];
      face.yeux = k > 0.4 ? "grand" : "rond";
      face.bouche = k > 0.4 ? "o" : "droite";
    }
    if (T >= ev.tresbien - 0.2) {
      const kT = W(ev.tresbien - 0.2, ev.tresbien, ev.circulez - 0.3, ev.circulez - 0.1);
      pose = mix(pose, poseMegaChrono(T, g, 1), kT);
      props.mega = Math.max(km, kT);
      // « Circulez » : grand geste du bras gauche (chrono) qui balaie
      const kC2 = k01(T, ev.circulez - 0.2, ev.circulez + 0.2);
      if (kC2 > 0) pose = { ...pose, brasG: mb(-1.5 * kC2 + Math.sin(T * 9) * 0.25 * kC2, 0.6 * kC2, -0.2) };
      face.sourcils = "colere";
      face.bouche = "dents";
      face.yeux = "plisse";
      tete = [0, 0];
    }
    return { pose, face, props, fx, dy, ryAdd, tete };
  }
  // ---------------- scène 3 : la station-service
  if (T < ev.s3) {
    props.chrono = T < ev.cinq3 ? "5" : T < ev.cinq3 + 0.8 ? "5" : T < ev.cinq3 + 1.6 ? "4" : T < ev.cinq3 + 2.4 ? "3" : T < ev.cinq3 + 3.2 ? "2" : T < ev.cinq3 + 4.0 ? "1" : "0";
    const km = W(ev.cinq3 - 0.2, ev.cinq3 - 0.02, ev.cinq3 + 1.15, ev.cinq3 + 1.4);
    // avant : bras croisés, tapote du pied ; ensuite chrono tendu
    const kCr = 1 - k01(T, ev.cinq3 - 0.5, ev.cinq3 - 0.25);
    pose = mix(poseChrono(T, g, 1), poseCroise(T, g, 1), kCr);
    pose = mix(pose, poseMegaChrono(T, g, 1), km);
    props.mega = km;
    props.chronoK = 1;
    if (T < ev.cinq3 - 0.4) props.chrono = null;
    const tap = Math.sin(T * 7.5) * 0.28;
    pose = { ...pose, jambeD: mb(tap, 0, Math.max(0, tap) * 0.6) };
    face.yeux = "rond";
    face.bouche = km > 0.4 ? "dents" : "pince";
    // il regarde le garage (à droite) puis sa montre, puis le garage…
    tete = [0.7 * k01(T, ev.cinq3 + 1.4, ev.cinq3 + 1.8) * (1 - k01(T, ev.quoi3 - 0.35, ev.quoi3 - 0.2)) + Math.sin(T * 1.2) * 0.04, 0.05];
    // « C'est quoi ÇA ? » : bond en arrière, deux mains en avant
    const kQ = W(ev.quoi3 - 0.12, ev.quoi3 + 0.12, ev.une - 0.2, ev.une + 0.1);
    if (kQ > 0) {
      pose = mix(pose, { ...poseQuoi(T, g, 1), torse: -0.25, brasG: mb(-1.2, 0.5, -0.6), brasD: mb(-1.2, 0.5, -0.6) }, kQ);
      props.mega = (km || 0) * (1 - kQ);
      face.yeux = "grand";
      face.sourcils = "haut";
      face.bouche = "o";
      face.extras = ["pale"];
      tete = [0.0, -0.1];
      dy = saut(T, ev.quoi3 - 0.1, 0.9, 0.5);
      fx.exclam = T < ev.quoi3 + 0.9;
    }
    // « Douze quoi ? » : bras ballants, sourcils froncés, tête penchée
    const kD = W(ev.douzequoi - 0.3, ev.douzequoi, ev.douze2 - 0.1, ev.douze2 + 0.2);
    if (kD > 0) {
      pose = mix(pose, { ...poseShrug(T, g, 1), brasG: mb(-0.8, 0.5, -1.2) }, kD);
      face.sourcils = "froncesPlat";
      face.yeux = "plisse";
      face.bouche = "droite";
      face.extras = [];
      tete = [-0.2, 0.2];
    }
    // « J'avais pas précisé » : regard caméra, impassible, un tic au sourcil
    const kS = k01(T, ev.douze2 + 0.6, ev.precise - 0.1);
    if (kS > 0) {
      pose = mix(pose, { ...poseDebout(T, g), brasG: mb(0.1, 0.1, -0.25), brasD: mb(0.1, 0.1, -0.2) }, kS);
      props.chrono = "0";
      props.chronoK = 0;
      face.yeux = "mifermes";
      face.sourcils = T > ev.precise + 0.9 ? "un_haut" : "plat";
      face.bouche = "droite";
      face.regard = [0, 0];
      face.tic = T > ev.precise + 0.9 ? 6 : 0;
      tete = [0, 0.02];
      ryAdd = -k01(T, ev.douze2 + 0.5, ev.precise - 0.1) * (PI / 2);
    }
    return { pose, face, props, fx, dy, ryAdd, tete };
  }
  // ---------------- scène 4 : le commissariat (assis, face au suspect)
  if (T < ev.s4) {
    const assis = T < ev.TROIS - 0.05;
    if (assis) {
      const hh = 0.95;
      pose = poseAssisChaise(T, g, hh);
      // il tape sur la table, se penche, tapote : jamais immobile
      const slam = imp(T, ev.pourquoi + 0.08, 0.35);
      const lean = W(ev.depuis - 0.3, ev.depuis + 0.1, ev.trois4 - 0.3, ev.trois4 + 0.1);
      pose = { ...pose, torse: 0.1 + 0.55 * lean + 0.2 * Math.sin(T * 1.3), brasG: mb(-1.2 + (T < ev.pourquoi + 0.25 ? slam * -1.4 : 0), 0.2, -0.7), brasD: mb(-1.1 + Math.sin(T * 9) * 0.1 * lean, 0.2, -0.7) };
      if (T < ev.pourquoi + 0.22) pose = { ...pose, brasG: mb(-2.4 * k01(T, ev.s3 - 0.05, ev.pourquoi + 0.05) + 1.3 * k01(T, ev.pourquoi + 0.06, ev.pourquoi + 0.14), 0.2, -0.7), brasD: mb(-2.4 * k01(T, ev.s3 - 0.05, ev.pourquoi + 0.05) + 1.3 * k01(T, ev.pourquoi + 0.06, ev.pourquoi + 0.14), 0.2, -0.7) };
      face.yeux = "rond";
      face.sourcils = "colere";
      face.bouche = "dents";
      face.extras = T > ev.depuis ? ["rougeur"] : [];
      face.regard = [-0.8, 0];
      tete = [-0.1, 0.1 + 0.15 * lean];
      fx.sueur = T > ev.depuis ? 0.3 : 0;
      return { pose, face, props, fx, dy, ryAdd, tete };
    }
    // il se dresse d'un bond, renverse sa chaise, brandit le globe
    const furie = k01(T, ev.TROIS - 0.05, ev.TROIS + 0.25);
    dy = saut(T, ev.TROIS - 0.05, 1.5, 0.55);
    pose = poseDebout(T, g);
    const kF = W(ev.TROIS - 0.05, ev.TROIS + 0.3, ev.mais4 - 0.15, ev.mais4);
    pose = mix(pose, poseFurie(T, g, 1), kF);
    // globe levé à deux mains (« INTERNATIONAL »)
    const kG = W(ev.mais4 + 0.2, ev.crime + 0.2, ev.avec - 1.0, ev.avec - 0.4);
    pose = mix(pose, { ...poseDebout(T, g), torse: -0.15, brasG: mb(-2.5, 0.15, -0.3), brasD: mb(-2.5, 0.15, -0.3) }, kG);
    // il s'affaisse, puis boude les bras croisés
    const kB = k01(T, ev.avec - 0.9, ev.avec - 0.3);
    pose = mix(pose, poseCroise(T, g, 1), kB);
    face.yeux = kG > 0.3 ? "furie" : "rond";
    face.sourcils = kB > 0.5 ? "colere" : "colere";
    face.bouche = kB > 0.5 ? "bete" : "dents";
    face.extras = kB > 0.5 ? ["rougeur"] : ["rouge", "veine"];
    fx.vapeur = 1 - kB;
    fx.sueur = 0.4;
    props.globe = kG > 0.3 && T < ev.avec - 0.55;
    tete = [kB > 0.5 ? -0.5 : 0, 0.05];
    void furie;
    return { pose, face, props, fx, dy, ryAdd, tete };
  }
  // ---------------- scène 5 : la salle de réunion
  if (T < ev.s5) {
    const tPorte = ev.cinq5 + 0.9;
    const tr = (T - ev.s4) * 40;
    void tr;
    if (T < ev.reviens5 + 0.4) {
      // garde-à-vous qui tremble ; il avale sa salive au mot « badge » ; salue au « très bien »
      const sal = W(ev.tres5 - 0.05, ev.tres5 + 0.2, ev.reviens5 - 0.1, ev.reviens5 + 0.15);
      pose = mix(poseGarde(T, g, 0), poseSalue(T, g, 1), sal);
      pose = { ...pose, y: Math.sin(T * 24) * 0.012, brasG: mb(0.02 + Math.sin(T * 26) * 0.03, 0.02, 0) };
      face.yeux = T > ev.badge - 0.3 ? "grand" : "rond";
      face.sourcils = "inquiet";
      face.bouche = T > ev.retirer ? "grimace" : "droite";
      face.extras = T > ev.retirer ? ["pale"] : [];
      face.regard = [0.5, 0];
      fx.sueur = T > ev.incont ? 0.8 : 0.3;
      tete = [0.12 * Math.sin(T * 2.2), T > ev.retirer ? 0.12 : 0];
      props.chrono = null;
      // « Je reviens » : il s'entend, se fige un instant
      if (T > ev.reviens5 - 0.1) {
        face.yeux = "grand";
        face.sourcils = "haut";
        face.bouche = "o";
      }
      return { pose, face, props, fx, dy, ryAdd, tete };
    }
    if (T < tPorte) {
      // il court vers la porte
      face.yeux = "grand";
      face.sourcils = "inquiet";
      face.bouche = "o";
      fx.sueur = 1;
      return { pose: mix(pose, { ...pose, brasG: mb(-2.2, 0.4, -0.3), brasD: mb(-2.2, 0.4, -0.3) }, 0.8), face, props, fx, dy, ryAdd, tete };
    }
    if (T < ev.mais5 - 0.04) {
      // la course folle autour du maire
      pose = { ...pose, torse: 0.55, brasG: mb(-1.0, 0.3, -1.3), brasD: mb(-0.8, 0.3, -1.3) };
      face.yeux = "furie";
      face.sourcils = "colere";
      face.bouche = "dents";
      fx.sueur = 1;
      return { pose, face, props, fx, dy, ryAdd, tete };
    }
    // « MAIS JE SUIS DÉJÀ LÀ ! » : dérape, essoufflé, doigt triomphant
    const kD = k01(T, ev.mais5 - 0.02, ev.mais5 + 0.25);
    const ess = 1 - kD;
    pose = mix(poseEssouffle(T, g, 1), { ...poseDoigtHaut(T, g, 1), torse: 0.1 }, kD);
    pose = mix(poseDebout(T, g), pose, 1);
    face.yeux = "rond";
    face.sourcils = "colere";
    face.bouche = "dents";
    face.extras = ["rouge"];
    fx.sueur = 1;
    fx.vapeur = 0.7;
    dy = imp(T, ev.mais5 - 0.04, 0.3) * 0.25;
    void ess;
    return { pose, face, props, fx, dy, ryAdd, tete };
  }
  // ---------------- scène 6 : devant la mairie
  {
    const kNote = 1 - k01(T, ev.monsieur6 - 0.7, ev.monsieur6 - 0.4);
    const kM = W(ev.monsieur6 - 0.25, ev.monsieur6 - 0.02, ev.laisse6 + 0.5, ev.laisse6 + 0.8);
    props.carnet = kNote > 0.02;
    pose = mix(poseDebout(T, g), poseChrono(T, g, 1), 1);
    pose = mix(pose, { ...poseDebout(T, g), torse: 0.1, tete: [0, 0.2], brasG: mb(-1.1, 0.05, -1.0), brasD: mb(-1.15 + Math.sin(T * 14) * 0.1, -0.15, -1.2) }, kNote);
    pose = mix(pose, poseMegaChrono(T, g, 1), kM);
    props.mega = kM;
    props.chronoK = 1;
    props.chrono = T < ev.vous6 ? null : T < ev.vous6 + 0.9 ? "5" : T < ev.dit6 + 0.5 ? "4" : T < ev.laisse6 + 0.9 ? "3" : T < ev.je6 - 0.7 ? "2" : T < ev.je6 + 0.5 ? "1" : T < ev.revenu6 + 0.7 ? "1" : "0";
    face.yeux = kNote > 0.5 ? "mifermes" : "grand";
    face.sourcils = kNote > 0.5 ? "plat" : "colere";
    face.bouche = kNote > 0.5 ? "o" : "dents";
    face.regard = [0.8, 0];
    // il suit le maire des yeux : tête tournée vers le maire (à droite)
    tete = [-0.5 * k01(T, ev.monsieur6, ev.monsieur6 + 0.3) * (1 - k01(T, ev.je6 + 0.5, ev.revenu6b - 0.3)), 0];
    if (T > ev.revenu6b + 0.2) {
      // satisfait : salue, sourit en coin
      const kS = k01(T, ev.revenu6b + 0.2, ev.revenu6b + 0.6);
      pose = mix(pose, poseSalue(T, g, 1), kS);
      props.mega = (1 - kS) * kM;
      props.chrono = null;
      face.yeux = "plisse";
      face.sourcils = "plat";
      face.bouche = "sourire";
      tete = [-0.2 * (1 - kS), 0];
    }
    if (T > ev.depuis6) {
      // en faction au pied du perron, les mains dans le dos, il regarde sa montre
      pose = mix(poseDebout(T, g), poseChrono(T, g, 1), 0.4 + 0.4 * Math.sin(T * 0.6) * Math.sin(T * 0.6));
      props.mega = 0;
      props.chrono = "0";
      props.chronoK = 0.5;
      face.yeux = "normal";
      face.sourcils = "plat";
      face.bouche = "droite";
      tete = [-0.15 + 0.1 * Math.sin(T * 0.7), -0.28];
    }
    return { pose, face, props, fx, dy, ryAdd, tete };
  }
  void aff;
}

// ------------------------------------------------------------------ L'habitant
function roleHab(d: DonneesJ, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 2.1;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = baseAllure(e, T, g);
  const face: Face = { yeux: "normal", sourcils: "inquiet", bouche: "droite", regard: [0, 0] };
  const props: Props = { baguette: 1, baguetteMain: "D" };
  const fx: Fx = {};
  let tete: [number, number] | undefined;
  let squash: [number, number, number] | undefined;
  let rx = 0;
  let dy = 0;
  if (T < ev.s1) {
    // il passe, la baguette sous le bras, contrarié par la circulation
    if (e.al === "walk") {
      face.yeux = "normal";
      face.sourcils = "plat";
      face.bouche = "sourire";
      pose = { ...pose, brasD: mb(-0.6, 0.15, -1.0) };
      tete = [Math.sin(T * 1.3) * 0.2, 0];
      return { pose, face, props, fx, tete };
    }
    // pétrifié, la baguette à la bouche
    const kF = k01(T, ev.attention - 0.1, ev.attention + 0.15);
    pose = mix(poseDebout(T, g), { ...poseDebout(T, g), brasD: mb(-1.55, 0.05, -1.7), y: -0.05 }, kF);
    pose = { ...pose, jambeG: mb(0.0, 0.08, 0.22 + Math.sin(T * 25) * 0.05 * kF), jambeD: mb(0.0, 0.08, 0.22 - Math.sin(T * 25) * 0.05 * kF) };
    face.yeux = "rond";
    face.sourcils = "inquiet";
    face.bouche = "o";
    face.extras = kF > 0.5 ? ["pale"] : [];
    // il guette l'agent du coin de l'œil
    face.regard = [0.7 * k01(T, ev.jereviens - 0.3, ev.jereviens), 0];
    fx.sueur = k01(T, ev.attention + 0.5, ev.jereviens + 0.3) * 0.6;
    // « Je… je n'ai rien dit » : bras en l'air, la baguette s'envole
    const kP = k01(T, ev.rien - 0.05, ev.rien + 0.2);
    if (kP > 0) {
      pose = mix(pose, posePanique(T, g, 1), kP);
      props.baguette = T > ev.rien + 0.1 ? 0 : 1;
      face.yeux = "grand";
      face.sourcils = "inquiet";
      face.bouche = "o";
      face.extras = ["pale"];
      fx.sueur = 1;
    }
    // « monsieur l'agent » : salut tremblant, la main sur le front
    const kS = k01(T, ev.agent - 0.1, ev.agent + 0.15);
    if (kS > 0) {
      pose = mix(pose, { ...posePanique(T, g, 0.2), brasD: mb(-2.45, 0.45, -2.0), brasG: mb(-0.1, 0.15, -0.1) }, kS);
      pose = { ...pose, brasD: { ...pose.brasD, x: (pose.brasD.x ?? 0) + Math.sin(T * 26) * 0.05 } };
      face.bouche = "grimace";
      face.sourcils = "inquiet";
    }
    if (T > ev.rien - 0.05) tete = [Math.sin(T * 21) * 0.05, 0];
    return { pose, face, props, fx, tete, dy };
  }
  // ---------------- scène 2 : le guichet, la course, la vitre
  if (e.al === "stop" && T < ev.cours2 - 0.05) {
    // « Attends, je reviens, j'ai oublié mon portefeuille ! » : il se tâte les poches, se claque le front
    const tape = W(ev.reviens2 + 0.4, ev.reviens2 + 0.6, ev.portefeuille - 0.25, ev.portefeuille - 0.1);
    pose = poseDebout(T, g);
    pose = mix(pose, { ...pose, brasG: mb(0.2 + Math.sin(T * 18) * 0.12, 0.2, -0.15), brasD: mb(-0.5, 0.1, -0.5), torse: 0.12 }, tape);
    const front = W(ev.portefeuille - 0.2, ev.portefeuille - 0.05, ev.cours2 - 0.1, ev.cours2 - 0.04);
    pose = mix(pose, { ...pose, brasG: mb(0.05, 0.1, -0.1), brasD: mb(-2.5, 0.25, -2.35), torse: -0.1 }, front);
    face.yeux = front > 0.4 ? "ferme" : "grand";
    face.sourcils = "inquiet";
    face.bouche = "o";
    face.extras = ["pale"];
    fx.sueur = 0.3;
    tete = [0, tape * 0.2];
    return { pose, face, props, fx, tete, dy };
  }
  if (T < ev.revenu2 - 0.02 && e.al !== "stop") {
    // il court, bras en l'air, la baguette flotte derrière lui
    face.yeux = "grand";
    face.sourcils = "inquiet";
    face.bouche = "o";
    face.extras = T > ev.mais2 ? ["pale"] : [];
    fx.sueur = 0.5;
    if (T > ev.quatre + 0.6) {
      face.yeux = "furie";
      face.sourcils = "colere";
      face.extras = ["rouge"];
    }
    return { pose, face, props, fx, tete, dy };
  }
  if (T < ev.quatre + 0.6 && e.al === "stop") {
    // demi-tour sur place (hors champ)
    face.yeux = "grand";
    return { pose: posePanique(T, g, 0.6), face, props, fx };
  }
  // ---------------- le choc contre la vitre
  const u = T - ev.revenu2;
  if (u < 0) return { pose, face, props, fx };
  face.yeux = u < 1.3 ? "grand" : "etourdi";
  face.sourcils = "haut";
  face.bouche = u < 1.3 ? "o" : "grimace";
  face.extras = [];
  const aplat = u < 0.1 ? u / 0.1 : u < 0.55 ? 1 : Math.max(0, 1 - (u - 0.55) / 0.3);
  squash = [1 + 0.4 * aplat, 1 - 0.1 * aplat, 1 - 0.7 * aplat];
  pose = mix(pose, posePlaque(T, g), k01(T, 0, 0.1) * (u < 1.0 ? 1 : 0));
  if (u > 0.9) {
    // il glisse, puis tombe à la renverse
    const k = k01(T, ev.revenu2 + 0.9, ev.revenu2 + 1.6);
    rx = -1.52 * k;
    pose = mix(posePlaque(T, g), poseKO(T, g), k);
    dy = 0;
  }
  fx.etoiles = u > 1.4;
  fx.tete = 1;
  void squash;
  return { pose, face, props: { baguette: 0 }, fx, tete, dy, rx, squash };
}

// ------------------------------------------------------------------ Le mécanicien
function roleMec(d: DonneesJ, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 3.7;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = baseAllure(e, T, g);
  const face: Face = { yeux: "normal", sourcils: "haut", bouche: "sourire", regard: [0, 0] };
  const props: Props = { cle: false };
  let tete: [number, number] | undefined;
  if (T < ev.s3 - 0.2 || true) {
    if (T < ev.cle + 0.3 && e.al === "stop") {
      // « Je reviens, je vais chercher une clé de 12 » : naïf, content, geste de la main
      const k = W(ev.reviens3, ev.reviens3 + 0.2, ev.cle + 0.1, ev.cle + 0.3);
      pose = mix(poseDebout(T, g), { ...poseDebout(T, g), brasG: mb(-0.3, 0.3, -0.9), brasD: mb(-1.2 + Math.sin(T * 6) * 0.15, 0.25, -1.1) }, k);
      pose = { ...pose, y: Math.abs(Math.sin(T * 4)) * 0.04 };
      tete = [Math.sin(T * 3) * 0.15, -0.05];
      face.bouche = "sourire";
      return { pose, face, props, tete };
    }
    if (e.al === "run") {
      face.yeux = "rond";
      face.bouche = "grand_sourire";
      return { pose, face, props, tete };
    }
    if (e.al === "drag") {
      props.cle = true;
      face.yeux = "plisse";
      face.bouche = "grand_sourire";
      face.sourcils = "haut";
      tete = [0, 0.05];
      return { pose, face, props, tete };
    }
    props.cle = T > ev.cle + 1.0;
    // « Une clé de 12 » : fier ; « Douze mètres » : haussement d'épaules innocent
    const kF = W(ev.une - 0.25, ev.une, ev.douzequoi + 0.1, ev.douzequoi + 0.4);
    const kS = k01(T, ev.douze2 - 0.1, ev.douze2 + 0.2);
    pose = mix(poseDebout(T, g), poseFier(T, g, 1), kF);
    pose = mix(pose, poseShrug(T, g, 1), kS);
    pose = { ...pose, y: Math.sin(T * 3.1) * 0.03 };
    face.bouche = kS > 0.3 ? "sourire" : "grand_sourire";
    face.yeux = kS > 0.3 ? "normal" : "plisse";
    face.sourcils = kS > 0.3 ? "triste" : "haut";
    tete = [kS > 0.3 ? 0 : 0.0, kS > 0.3 ? 0.1 : -0.05];
    return { pose, face, props, tete };
  }
  return { pose, face, props };
}

// ------------------------------------------------------------------ Le suspect
function roleSus(d: DonneesJ, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 5.3;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  const face: Face = { yeux: "lunettes", sourcils: "aucun", bouche: "droite" };
  // assis, avachi, les mains dans les poches ; il mâchonne sa paille
  let pose: Pose = poseAssisChaise(T, g, 0.95);
  const sh = W(ev.jai, ev.jai + 0.3, ev.jai + 1.6, ev.jai + 1.9) + 0.6 * W(ev.elle, ev.elle + 0.3, ev.avec + 1.5, ev.avec + 1.8);
  pose = { ...pose, torse: -0.22, brasG: mb(0.1, 0.2, -0.5), brasD: mb(0.1, 0.2, -0.5) };
  pose = mix(pose, { ...pose, brasG: mb(-0.5, 0.45, -1.5), brasD: mb(-0.5, 0.45, -1.5) }, Math.min(1, sh) * 0.7);
  pose = { ...pose, y: (pose.y ?? 0) + Math.sin(T * 1.2) * 0.012 };
  face.bouche = "droite";
  const tete: [number, number] = [Math.sin(T * 0.9) * 0.05 + (T > ev.TROIS - 0.1 && T < ev.elle - 0.1 ? 0.0 : 0), -0.08];
  // un coup de tête lent vers le policier quand il explose
  if (T > ev.TROIS && T < ev.elle) tete[0] = -0.12 * k01(T, ev.TROIS + 0.3, ev.TROIS + 0.8);
  return { pose, face, props: { paille: true }, tete };
}

// ------------------------------------------------------------------ Le maire
function roleMai(d: DonneesJ, e: Etat, T: number, ev: Record<string, number>, pol: Aff | null): Rol {
  const g = 7.9;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = baseAllure(e, T, g);
  const face: Face = { yeux: "normal", sourcils: "inquiet", bouche: "droite", regard: [0, 0], tic: Math.sin(T * 18) > 0.4 ? 5 : 0 };
  const props: Props = {};
  const fx: Fx = {};
  let tete: [number, number] | undefined;
  let ryAdd = 0;
  // ---------------- salle de réunion
  if (T < ev.s5) {
    const nerv = Math.sin(T * 2.6) * 0.06;
    pose = poseDebout(T, g);
    // mains derrière le dos, qui se tordent ; il parle de haut puis de plus en plus nerveux
    pose = { ...pose, torse: nerv * 0.5, brasG: mb(0.35, 0.15, -0.1), brasD: mb(0.35, 0.15, -0.1) };
    const wave = W(ev.incont - 0.1, ev.incont + 0.2, ev.incont + 0.8, ev.incont + 1.2);
    pose = mix(pose, { ...pose, brasD: mb(-1.0 + Math.sin(T * 9) * 0.25, 0.3, -1.0) }, wave);
    const pt = W(ev.retirer - 0.15, ev.retirer + 0.15, ev.badge + 0.5, ev.badge + 0.9);
    pose = mix(pose, { ...pose, brasD: mb(-1.5, 0.05, -0.05), torse: 0.12 }, pt);
    face.sourcils = T < ev.retirer ? "inquiet" : "colere";
    face.yeux = "rond";
    face.bouche = "droite";
    face.regard = [0.7, 0];
    fx.sueur = 0.5;
    tete = [Math.sin(T * 1.7) * 0.08, 0];
    ryAdd = 0;
    // le policier file : il le suit des yeux, la bouche en O
    const kF = W(ev.reviens5 + 0.3, ev.reviens5 + 0.6, ev.rapport + 1.0, ev.rapport + 1.5);
    // « Vous avez cinq secondes » : il regarde sa montre au poignet, tapote, sueur
    const kW = W(ev.rapport + 1.05, ev.rapport + 1.35, ev.cinq5 + 1.6, ev.cinq5 + 1.9);
    pose = mix(pose, poseMontreBras(T, g, 1), kW);
    pose = { ...pose, brasG: kW > 0.5 ? mb(-1.0 + Math.sin(T * 14) * 0.03, -0.2, -1.7) : pose.brasG };
    if (kF > 0.05) {
      pose = mix(pose, { ...pose, brasG: mb(-1.8, 0.4, -0.2), brasD: mb(-1.8, 0.4, -0.2) }, kF);
      face.yeux = "grand";
      face.bouche = "o";
      face.sourcils = "haut";
    }
    if (kW > 0.05) {
      face.yeux = "rond";
      face.sourcils = "inquiet";
      face.bouche = T > ev.vous5 - 0.05 && T < ev.cinq5 + 1.2 ? "droite" : "grimace";
      face.regard = [0.0, 0.7];
      tete = [0, 0.25 * kW];
      fx.sueur = 1;
    }
    // il suit le policier qui tourne : la tête pivote vers lui, à toute vitesse
    if (pol && T > ev.cinq5 + 0.9) {
      const ang = Math.atan2(pol.p[0] - (e.cle.x + e.sc * 0 + 0 + (T < 0 ? 0 : 0)), 0);
      void ang;
    }
    if (T > ev.cinq5 + 1.15 && T < ev.mais5 + 0.1) {
      face.yeux = "rond";
      face.bouche = "o";
      face.sourcils = "haut";
      pose = mix(pose, { ...poseDebout(T, g), brasG: mb(-0.4, 0.4, -0.5), brasD: mb(-0.4, 0.4, -0.5) }, 0.8);
      tete = [Math.sin((T - ev.cinq5 - 1.15) * 11) * 1.2, 0];
      ryAdd = (T - ev.cinq5 - 1.15) * 7.0;
    }
    if (T > ev.mais5 + 0.1) {
      // le visage dans la main
      const kP = k01(T, ev.mais5 + 0.3, ev.mais5 + 0.7);
      pose = mix(poseDebout(T, g), { ...poseDebout(T, g), torse: 0.1, brasD: mb(-2.3, -0.1, -2.4), brasG: mb(0.1, 0.1, -0.1) }, kP);
      face.yeux = kP > 0.5 ? "ferme" : "etourdi";
      face.sourcils = "triste";
      face.bouche = "grimace";
      tete = [0, 0.2 * kP];
      fx.sueur = 0.6;
    }
    return { pose, face, props, fx, dy: 0, ryAdd, tete };
  }
  // ---------------- devant la mairie
  if (T < ev.depuis6 - 0.25) {
    if (e.al === "walk") {
      // il s'éloigne d'un bon pas, la main levée en signe d'adieu, tout content
      pose = { ...pose, brasD: mb(-2.6, 0.55 + Math.sin(T * 10) * 0.35, -0.2) };
      face.yeux = "plisse";
      face.sourcils = "plat";
      face.bouche = T < ev.laisse + 0.2 ? "dents" : "sourire";
      face.tic = 0;
      return { pose, face, props, fx, tete };
    }
    if (e.al === "panic") {
      face.yeux = "grand";
      face.sourcils = "inquiet";
      face.bouche = "dents";
      face.extras = ["pale"];
      fx.sueur = 1;
      return { pose, face, props, fx, tete };
    }
    if (e.cle.t < ev.laisse6 + 0.2 && T > ev.dit6) {
      // il entend : il se fige, avale sa salive
      pose = posePanique(T, g, 0.4);
      face.yeux = "grand";
      face.bouche = "o";
      face.extras = ["pale"];
      return { pose: mix(poseDebout(T, g), pose, 0.8), face, props, fx, tete };
    }
    // arrivé : plié en deux, hors d'haleine, « Je suis… revenu ! »
    if (T >= ev.revenu6b - 0.05) {
      const k = k01(T, ev.revenu6b - 0.05, ev.revenu6b + 0.3);
      pose = mix(poseDebout(T, g), poseEssouffle(T, g, 1), k);
      face.yeux = "ferme";
      face.sourcils = "triste";
      face.bouche = "grimace";
      face.extras = ["pale"];
      fx.sueur = 1;
      return { pose, face, props, fx, tete, dy: 0 };
    }
    pose = poseDebout(T, g);
    if (T < ev.bon + 0.3) {
      // « Bon, moi, je vous laisse. » : grand signe d'adieu, tout sourire, puis il file
      pose = { ...pose, brasD: mb(-2.6, 0.55 + Math.sin(T * 10) * 0.35, -0.2) };
      face.yeux = "plisse";
      face.sourcils = "plat";
      face.bouche = "grand_sourire";
      face.tic = 0;
    }
    return { pose, face, props, fx, tete };
  }
  // ---------------- balcon : prisonnier volontaire
  const marche = e.al === "walk";
  pose = marche ? { ...poseMarche(e.phase, 0.7), brasG: mb(-0.6, 0.2, -1.3), brasD: mb(-0.6, 0.2, -1.3) } : poseDebout(T, g);
  const kA = W(ev.question + 0.1, ev.question + 0.4, ev.question + 3.0, ev.question + 3.4);
  pose = mix(pose, poseAdieu(T, g, 0.8), kA);
  face.yeux = "rond";
  face.sourcils = "triste";
  face.bouche = kA > 0.4 ? "sourire" : "grimace";
  face.regard = [0, 0.4];
  fx.sueur = 0.4;
  tete = [0.2 * Math.sin(T * 0.8), 0.1];
  return { pose, face, props, fx, tete };
}

// ------------------------------------------------------------------ Le boulanger
function roleBk(d: DonneesJ, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 9.1;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  // accoudé au comptoir, il regarde, hausse les sourcils, brandit le portefeuille oublié
  let pose = poseDebout(T, g);
  pose = { ...pose, brasG: mb(-0.9, 0.3, -0.5), brasD: mb(-0.9, -0.1, -0.5), torse: 0.12 };
  const face: Face = { yeux: "normal", sourcils: "haut", bouche: "sourire", regard: [Math.sin(T * 0.7) * 0.4, 0] };
  const props: Props = {};
  const kW = W(ev.quatre + 0.4, ev.quatre + 0.8, ev.revenu2 - 0.3, ev.revenu2 - 0.1);
  pose = mix(pose, { ...pose, brasD: mb(-2.2 + Math.sin(T * 7) * 0.15, 0.2, -0.3), torse: -0.05 }, kW);
  props.wallet = kW > 0.3 || T < ev.cours2 - 1.0 && false;
  if (T > ev.revenu2 - 0.1) {
    face.yeux = "grand";
    face.bouche = "grimace";
    face.sourcils = "haut";
    pose = { ...pose, brasD: mb(-1.9, 0.0, -2.3) };
    props.wallet = true;
  }
  if (T > ev.revenu2 + 1.3) {
    face.yeux = "plisse";
    face.bouche = "sourire";
  }
  return { pose, face, props, tete: [Math.sin(T * 0.8) * 0.15, 0] };
}

// ------------------------------------------------------------------ Les passants
function rolePas(d: DonneesJ, id: string, idx: number, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 11 + idx * 1.7;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = baseAllure(e, T, g);
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  const fx: Fx = {};
  let tete: [number, number] | undefined;
  let dy = 0;
  if (T < ev.s1) {
    // scène 1 : ils flânent, puis se figent, une main sur la bouche, au cri de l'agent
    const kF = k01(T, ev.attention - 0.05, ev.attention + 0.2);
    if (kF > 0) {
      pose = mix(pose, { ...poseDebout(T, g), brasD: mb(-2.0, -0.1, -2.3), brasG: mb(-0.1, 0.1, -0.1) }, kF);
      face.yeux = "grand";
      face.bouche = "o";
      face.sourcils = "haut";
      fx.exclam = T < ev.attention + 1.3 && idx % 2 === 1;
    } else face.bouche = "sourire";
    tete = [Math.sin(T * 1.1 + idx) * 0.15, 0];
    return { pose, face, fx, tete, dy };
  }
  if (T < ev.s2) {
    // boulangerie : ils suivent le décompte du regard, regardent leur montre, mains sur la bouche
    const kM = W(ev.deux - 0.5, ev.deux - 0.2, ev.revenu2 - 0.05, ev.revenu2 + 0.1);
    pose = mix(poseDebout(T, g), idx === 5 ? poseMontreBras(T, g, 1) : poseCroise(T, g, 1), W(ev.cinq2, ev.cinq2 + 0.4, ev.un, ev.un + 0.2));
    if (kM > 0) pose = mix(pose, { ...poseDebout(T, g), brasD: mb(-2.0, -0.1, -2.3), brasG: mb(-0.1, 0.1, -0.1) }, kM);
    face.yeux = "rond";
    face.sourcils = "inquiet";
    face.bouche = kM > 0.4 ? "o" : "grimace";
    tete = [(idx === 5 ? -0.5 : 0.5) + Math.sin(T * 1.3) * 0.1, 0];
    // « Très bien. Circulez. » : ils haussent les épaules et repartent en regardant le sol
    if (T > ev.revenu2 + 0.6) {
      pose = mix(pose, poseShrug(T, g, 1), 0.7);
      face.bouche = "sourire";
      face.sourcils = "haut";
    }
    return { pose, face, fx, tete, dy };
  }
  if (T < ev.s3) {
    // station : p7 (dans la trajectoire de la clé) se baisse au passage ; p8 observe en mangeant un beignet
    if (idx === 7) {
      const baisse = W(ev.quoi3 - 0.5, ev.quoi3 - 0.15, ev.quoi3 + 0.55, ev.quoi3 + 0.9);
      pose = mix(poseDebout(T, g), { ...poseDebout(T, g), y: -0.55, torse: 0.65, tete: [0, 0.3], jambeG: mb(-1.2, 0.1, 1.5), jambeD: mb(-1.2, 0.1, 1.5), brasG: mb(-2.5, 0.2, -1.3), brasD: mb(-2.5, 0.2, -1.3) }, baisse);
      face.yeux = baisse > 0.3 ? "ferme" : "rond";
      face.bouche = baisse > 0.3 ? "grimace" : "o";
      tete = [0.4 * (1 - baisse) + Math.sin(T * 1.4) * 0.1, 0];
    } else {
      pose = mix(poseDebout(T, g), poseCroise(T, g, 1), 0.8);
      face.yeux = "rond";
      face.bouche = T > ev.quoi3 ? "o" : "droite";
      tete = [0.4 + Math.sin(T * 1.6) * 0.1, 0];
    }
    return { pose, face, fx, tete, dy };
  }
  // scène 6 : l'alarme leur perce les oreilles ; ensuite ils reprennent leur balade
  const kA = W(ev.monsieur6 - 0.1, ev.monsieur6 + 0.15, ev.revenu6b - 0.05, ev.revenu6b + 0.3);
  pose = mix(baseAllure(e, T, g), { ...poseDebout(T, g), brasG: mb(-2.5, -0.05, -2.5), brasD: mb(-2.5, -0.05, -2.5), torse: 0.1 }, kA);
  face.yeux = kA > 0.4 ? "ferme" : "normal";
  face.bouche = kA > 0.4 ? "grimace" : "sourire";
  face.sourcils = kA > 0.4 ? "inquiet" : "plat";
  tete = [Math.sin(T * 1.2 + idx) * 0.15, 0];
  return { pose, face, fx, tete, dy: Math.sin(T * 40) * 0.02 * kA };
}

// ------------------------------------------------------------------ Affichage
export function affiche(d: DonneesJ, def: Def, T: number): Aff | null {
  const e = etat(def, T);
  if (!e) return null;
  const ev = d.ev;
  const f = forme(def.perso, def.idx ?? 0);
  const tenue = def.perso === "pas" ? tenuePas(def.idx ?? 0) : TENUES[def.perso];
  let r: Rol;
  switch (def.perso) {
    case "pol": r = rolePol(d, e, T, ev, () => null); break;
    case "hab": r = roleHab(d, e, T, ev); break;
    case "mec": r = roleMec(d, e, T, ev); break;
    case "sus": r = roleSus(d, e, T, ev); break;
    case "mai": r = roleMai(d, e, T, ev, null); break;
    case "bk": r = roleBk(d, e, T, ev); break;
    default: r = rolePas(d, def.id, def.idx ?? 0, e, T, ev);
  }
  const pose: Pose = { ...r.pose, tete: r.tete ?? r.pose.tete ?? [0, 0] };
  // pop : l'agent surgit en s'étirant (squash & stretch)
  let sq = r.squash;
  let sxx = 1;
  let syy = 1;
  if (e.pop < 0.35) {
    const u = e.pop / 0.35;
    sxx = 0.5 + 0.5 * Math.min(1, u * 1.4) + 0.25 * Math.sin(u * PI);
    syy = u < 0.5 ? 0.3 + 1.6 * u : 1.1 - 0.1 * (u - 0.5) * 2;
  }
  const ouv = parle(d, def.id, T);
  const sc = e.sc;
  const base = G(sc, e.p[0], e.p[1], e.p[2]);
  const ryF = e.ry + (r.ryAdd ?? 0);
  return {
    id: def.id,
    perso: def.perso,
    sc,
    p: base,
    ry: ryF,
    ech: f.ech,
    sx: f.sx * sxx * (sq ? sq[0] : 1),
    sy: f.sy * syy * (sq ? sq[1] : 1),
    sz: f.sz * (sq ? sq[2] : 1),
    dy: (r.dy ?? 0) + (e.cle.y && false ? 0 : 0),
    rx: r.rx ?? 0,
    pose,
    face: r.face,
    ouv,
    props: r.props ?? {},
    fx: r.fx ?? {},
    tenue,
    graine: (def.idx ?? 0) * 3 + def.id.length,
    pop: e.pop,
    al: e.al,
    v: e.v,
    squash: sq,
  };
}
export const toutes = (d: DonneesJ, T: number): Aff[] => d.defs.map((df) => affiche(d, df, T)).filter((a): a is Aff => !!a);
export const trouve = (d: DonneesJ, id: string, T: number): Aff | null => {
  const df = d.defs.find((x) => x.id === id);
  return df ? affiche(d, df, T) : null;
};
/** Centre de la tête (monde). */
export function tetePos(a: Aff): V3 {
  const h = (HANCHE + (a.pose.y ?? 0) + 1.0 + 0.4) * a.ech * a.sy;
  const hc = h * Math.cos(a.rx);
  const hs = h * Math.sin(a.rx);
  return [a.p[0] + hs * Math.sin(a.ry), a.p[1] + a.dy + hc, a.p[2] + hs * Math.cos(a.ry)];
}
/** Point relatif à l'acteur (repère de ses pieds, +z devant lui). */
export function relA(a: Aff, v: V3): V3 {
  const e = a.ech;
  return [a.p[0] + (v[0] * a.sx * Math.cos(a.ry) + v[2] * a.sz * Math.sin(a.ry)) * e, a.p[1] + a.dy + v[1] * a.sy * e, a.p[2] + (-v[0] * a.sx * Math.sin(a.ry) + v[2] * a.sz * Math.cos(a.ry)) * e];
}

// ------------------------------------------------------------------ Main : position du bout de la main (repère du bassin)
const euler = new THREE.Euler();
const m4 = new THREE.Matrix4();
const m5 = new THREE.Matrix4();
const v3 = new THREE.Vector3();
/** Bout de la main dans le repère du bassin (après la rotation du buste) : cote 1 = bras gauche (x +), -1 = bras droit. */
export function mainPos(m: Membre, cote: 1 | -1): V3 {
  m4.makeTranslation(cote * 0.68, 0.9, 0);
  euler.set(m.x, 0, cote * (m.z ?? 0), "XYZ");
  m5.makeRotationFromEuler(euler);
  m4.multiply(m5);
  m5.makeTranslation(0, -0.4, 0);
  m4.multiply(m5);
  euler.set(m.pli ?? 0, 0, 0, "XYZ");
  m5.makeRotationFromEuler(euler);
  m4.multiply(m5);
  m5.makeTranslation(0, -0.55, 0);
  m4.multiply(m5);
  v3.setFromMatrixPosition(m4);
  return [v3.x, v3.y, v3.z];
}

// ------------------------------------------------------------------ Dessin
const KEY = (t: Teinte) => t;
const Accessoires: React.FC<{ a: Aff; t: Teinte; zone: "corps" | "tete"; T: number }> = ({ a, t, zone, T }) => {
  const p = a.perso;
  if (zone === "tete") {
    if (p === "mai")
      return (
        <>
          <Bloc p={[0, 0.88, 0]} s={[1.22, 0.07, 1.22]} c="#16161C" t={t} />
          <Bloc p={[0, 1.28, 0]} s={[0.8, 0.74, 0.8]} c="#16161C" t={t} />
          <Bloc p={[0, 0.98, 0]} s={[0.86, 0.14, 0.86]} c="#8E44AD" t={t} />
        </>
      );
    if (p === "bk")
      return (
        <>
          <Bloc p={[0, 0.9, 0]} s={[0.9, 0.2, 0.9]} c="#FFFFFF" t={t} />
          <Bloc p={[0, 1.35, 0]} s={[1.05, 0.75, 1.05]} c="#FFFFFF" t={t} />
          <Bloc p={[0, 1.78, 0]} s={[0.8, 0.16, 0.8]} c="#F2F2F2" t={t} />
        </>
      );
    if (p === "sus" && a.props.paille)
      return (
        <>
          <Bloc p={[0.1, 0.14 + Math.sin(T * 3) * 0.015, 0.55]} s={[0.06, 0.06, 0.5]} c="#FF4B4B" t={t} />
          <Bloc p={[0.1, 0.14, 0.8]} s={[0.07, 0.07, 0.1]} c="#FFFFFF" t={t} />
        </>
      );
    return null;
  }
  // corps
  if (p === "pol")
    return (
      <>
        <Bloc p={[0, 0.06, 0]} s={[0.95, 0.14, 0.5]} c="#16161C" t={t} />
        <Bloc p={[0.08, 0.06, 0.26]} s={[0.16, 0.14, 0.04]} c="#F4C20D" t={t} />
        <Bloc p={[0.26, 0.72, 0.25]} s={[0.2, 0.24, 0.04]} c="#F4C20D" t={t} />
        <Bloc p={[0.26, 0.72, 0.27]} s={[0.1, 0.12, 0.03]} c="#C9930B" t={t} />
        <Bloc p={[-0.4, 0.95, 0]} s={[0.2, 0.06, 0.56]} c="#F4C20D" t={t} />
        <Bloc p={[0.4, 0.95, 0]} s={[0.2, 0.06, 0.56]} c="#F4C20D" t={t} />
        <Bloc p={[-0.2, 0.55, 0.25]} s={[0.07, 0.22, 0.03]} c="#C9CED8" t={t} />
        <Bloc p={[-0.14, 0.86, 0.25]} s={[0.04, 0.08, 0.03]} c="#16161C" t={t} />
      </>
    );
  if (p === "mec")
    return (
      <>
        <Bloc p={[0, 0.3, 0.24]} s={[0.78, 0.7, 0.04]} c="#2F6FB5" t={t} />
        <Bloc p={[0, 0.35, 0.27]} s={[0.4, 0.26, 0.03]} c="#255A96" t={t} />
        <Bloc p={[0.25, 0.8, 0.0]} s={[0.12, 0.5, 0.5]} c="#2F6FB5" t={t} />
        <Bloc p={[-0.25, 0.8, 0.0]} s={[0.12, 0.5, 0.5]} c="#2F6FB5" t={t} />
        <Bloc p={[-0.18, 0.14, 0.27]} s={[0.22, 0.14, 0.03]} c="#2B2B33" t={t} />
        <Bloc p={[0.2, 0.5, 0.275]} s={[0.12, 0.1, 0.03]} c="#2B2B33" t={t} />
      </>
    );
  if (p === "sus")
    return (
      <>
        {[[-0.28, 0.7], [0.22, 0.82], [-0.05, 0.5], [0.3, 0.45], [-0.3, 0.3], [0.05, 0.22], [0.32, 0.65]].map(([x, y], i) => (
          <Bloc key={i} p={[x, y, 0.25]} s={[0.15, 0.15, 0.03]} c={["#FFE14A", "#FFFFFF", "#7FD0FF", "#FF8A2B"][i % 4]} t={t} />
        ))}
        <Bloc p={[0, 0.96, 0.2]} s={[0.4, 0.1, 0.12]} c="#C2185B" t={t} />
      </>
    );
  if (p === "mai")
    return (
      <>
        <Bloc p={[0, 0.5, 0.0]} s={[0.94, 1.02, 0.46]} c="#2B2B3A" t={t} />
        <Bloc p={[0, 0.65, 0.24]} s={[0.34, 0.7, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[-0.07, 0.98, 0.25]} s={[0.16, 0.12, 0.04]} c="#D12B2B" t={t} />
        <Bloc p={[0.07, 0.98, 0.25]} s={[0.16, 0.12, 0.04]} c="#D12B2B" t={t} />
        <Bloc p={[0, 0.98, 0.26]} s={[0.06, 0.08, 0.04]} c="#8E1B1B" t={t} />
        {/* écharpe tricolore (turquoise, or, violet), en bandoulière */}
        <Bloc p={[0, 0.58, 0.245]} s={[0.15, 1.15, 0.03]} c="#1ABC9C" t={t} r={[0, 0, 0.6]} />
        <Bloc p={[0.09, 0.56, 0.25]} s={[0.07, 1.1, 0.03]} c="#F4C20D" t={t} r={[0, 0, 0.6]} />
        <Bloc p={[0.15, 0.54, 0.255]} s={[0.07, 1.06, 0.03]} c="#8E44AD" t={t} r={[0, 0, 0.6]} />
        <Bloc p={[-0.34, 0.2, 0.26]} s={[0.2, 0.2, 0.04]} c="#F4C20D" t={t} />
      </>
    );
  if (p === "bk") return <Bloc p={[0, 0.4, 0.25]} s={[0.66, 0.8, 0.03]} c="#FFFFFF" t={t} />;
  return null;
};

/** Visage dessiné par-dessus celui de l'avatar. */
const Visage: React.FC<{ a: Aff; clin: boolean }> = ({ a, clin }) => {
  const peau = a.tenue.peau;
  const f = a.face;
  const tex = texVisage({ perso: a.perso, peau, yeux: f.yeux, regard: f.regard ? [Math.round(f.regard[0] * 4) / 4, Math.round(f.regard[1] * 4) / 4] : [0, 0], sourcils: f.sourcils, bouche: f.bouche, ouv: a.ouv, extras: f.extras, clin, tic: f.tic ?? 0 });
  return (
    <mesh position={[0, 0.4, 0.412]}>
      <planeGeometry args={[0.8, 0.8]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

export const PersoDessin: React.FC<{ a: Aff; frame: number; T: number; t: Teinte }> = ({ a, frame, T, t }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const seatY = HANCHE + (a.pose.y ?? 0);
  const clin = a.face.yeux !== "lunettes" && (frame + a.graine * 37) % 104 > 99;
  const pr = a.props;
  const sg = pr.mega ?? 0;
  const posMain = (m: Membre, c: 1 | -1) => mainPos(m, c);
  const hD = posMain(a.pose.brasD, -1);
  const hG = posMain(a.pose.brasG, 1);
  const T3 = KEY(t);
  return (
    <group position={[a.p[0], a.p[1] + a.dy, a.p[2]]} rotation={[0, a.ry, 0]} scale={[a.sx, a.sy, a.sz]}>
      <Avatar p={[0, 0, 0]} ry={0} pose={a.pose} tenue={a.tenue} emotion="neutre" frame={frame} graine={a.graine} teinte={t} echelle={a.ech} sansClin rx={a.rx}>
        <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
          <Accessoires a={a} t={T3} zone="corps" T={T} />
          {/* objets tenus (repère du bassin) */}
          {(sg > 0.02 || (pr.mega !== undefined && pr.mega > 0)) && (
            <group position={[hD[0], hD[1], hD[2] + 0.05]} rotation={[-0.15 * (1 - sg), 0, 0]} scale={0.9}>
              <Megaphone t={T3} />
            </group>
          )}
          {pr.mega !== undefined && pr.mega <= 0.02 && a.perso === "pol" && T >= 0 && a.al !== "stop" && (
            <group position={[hD[0] - 0.05, hD[1] + 0.05, hD[2]]} rotation={[0.0, 0.3, 0]} scale={0.8}>
              <Megaphone t={T3} />
            </group>
          )}
          {pr.chrono != null && (
            <group position={[hG[0], hG[1] + 0.1, hG[2] + 0.45]} rotation={[0, 0, 0]} scale={0.95}>
              <Chrono n={pr.chrono} t={T3} />
            </group>
          )}
          {pr.baguette ? (
            <group position={[hD[0], hD[1] + 0.1, hD[2] + 0.1]} rotation={[-0.35, 0, 0.1]}>
              <Baguette t={T3} casse={pr.baguette === 2} />
            </group>
          ) : null}
          {pr.wallet && (
            <group position={[hD[0], hD[1] - 0.05, hD[2] + 0.2]} scale={1.2}>
              <Portefeuille t={T3} />
            </group>
          )}
          {pr.carnet && (
            <group position={[hG[0], hG[1] + 0.05, hG[2] + 0.3]} rotation={[-0.5, 0, 0]}>
              <Carnet t={T3} />
            </group>
          )}
          {pr.globe && (
            <group position={[(hD[0] + hG[0]) / 2, (hD[1] + hG[1]) / 2 + 0.55, (hD[2] + hG[2]) / 2 + 0.05]} scale={1.1}>
              <Globe t={T3} />
            </group>
          )}
          {pr.cle && (
            <group position={[0.75, 0.15, 0.7]}>
              <Cle12 L={18} t={T3} />
            </group>
          )}
          <group position={[0, 1.0, 0]} rotation={[tang, lacet, a.pose.roulisTete ?? 0, "YXZ"]}>
            <Visage a={a} clin={clin} />
            <Accessoires a={a} t={T3} zone="tete" T={T} />
          </group>
        </group>
      </Avatar>
    </group>
  );
};
export const OmbreActeur: React.FC<{ a: Aff }> = ({ a }) => <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.ech * a.sx} o={0.3} etire={1.3} angle={-0.5} />;
void [lisse, poseAccuse, poseAdieu, poseKO, poseTable, poseNote, poseHausse];

/**
 * « Rococo » (humour) — les personnages dessinés. `affiche` donne l'acteur tel qu'il est dessiné (pose, visage, accessoires, effets) : les caméras visent celui-là.
 * Héros (T-shirt bleu, cheveux châtains, frimeur), ami (sweat jaune, bonnet, tête dans la lune), policier (uniforme marine, lunettes de soleil, moustache ; t-shirt « TEAM ROCOCO » sous l'uniforme),
 * policier en pause (chemise bleu ciel, gobelet de café), livreur (casquette orange, COLIS toujours dans les bras), mec du bus (sweat vert, sac à dos, impassible), caissier, figurants.
 * Visage dessiné par-dessus celui de l'avatar (bouche animée UNIQUEMENT sur les mots du personnage). Aucun logo, aucune marque : tout est inventé.
 */
import React from "react";
import * as THREE from "three";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, type Membre, type Pose, type Teinte, type Tenue } from "../../avatar";
import { Ombre } from "../lib";
import { type Bouche, type Extra, type Perso as PersoId, type Sourcils, type Yeux, texTeam, texVisage } from "./toile";
import { type Def, type DonneesR, type Etat, PI, cycles, etat, parle } from "./histoire";
import {
  fen, imp, k01, saut, mix, poseDebout, poseMarche, poseCourse, poseCroise, poseShrug, poseChoc, poseEpuise,
  poseSwagger, poseNormale, poseSuperstar, poseGroove, poseGlisse, poseBras, poseTour, poseFinale, poseColis, poseMarcheColis, poseCafe, poseMoonwalk, poseSaut, poseSplit,
  poseLeader, poseLunettes, poseOuvre, poseSevere, poseStop, poseBrasLeves, poseLibre, poseTombe, poseOuah,
} from "./poses";
import { Colis, Gobelet } from "./objets";

export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; extras?: Extra[]; regard?: [number, number]; soleil?: boolean };
export type Props = { colis?: { spin: number; hop: number }; gobelet?: boolean };
export type Fx = { sueur?: number; etoiles?: boolean; vapeur?: number };
export type Aff = {
  id: string;
  perso: PersoId;
  qui: string;
  p: V3;
  ry: number;
  ech: number;
  sx: number;
  sy: number;
  sz: number;
  dy: number;
  rx: number;
  pose: Pose;
  face: Face;
  ouv: 0 | 1 | 2 | 3;
  props: Props;
  fx: Fx;
  tenue: Tenue;
  graine: number;
  pop: number;
  al: Etat["al"];
  v: number;
  /** uniforme ouvert (0..1) : t-shirt de fan visible */
  ouvert: number;
};

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

// ------------------------------------------------------------------ Tenues et proportions
export const TENUES: Record<string, Tenue> = {
  heros: { genre: "figurant", peau: "#F4CDA8", haut: "#2F7BE8", bas: "#2B2F45", chaussures: "#F4F4F8", cheveux: "#7A4A2A" },
  ami: { genre: "figurant", peau: "#E8B48C", haut: "#FFD23F", bas: "#5A6B8C", chaussures: "#C0392B", cheveux: "#7A4A2A" },
  policier: { genre: "figurant", peau: "#F0C8A6", haut: "#1F3A6E", bas: "#16264A", chaussures: "#101014", cheveux: "#2A1D14", casquette: "#16264A" },
  polp: { genre: "figurant", peau: "#E3B089", haut: "#8FC8F0", bas: "#16264A", chaussures: "#101014", cheveux: "#3A2418", casquette: "#16264A" },
  livreur: { genre: "figurant", peau: "#D9A67C", haut: "#1ABC9C", bas: "#2B3A55", chaussures: "#2B2B33", cheveux: "#1E1612", casquette: "#FF8A1F" },
  bus: { genre: "figurant", peau: "#F2C9A5", haut: "#4FBF5C", bas: "#3A3F55", chaussures: "#16161C", cheveux: "#2A1D14" },
  caiss: { genre: "figurant", peau: "#E8B48C", haut: "#F4F4F8", bas: "#2E2A3A", chaussures: "#16161C", cheveux: "#5A3A22", tablier: "#2FBF71" },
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
  heros: { ech: 0.97, sx: 1, sy: 1, sz: 1 },
  ami: { ech: 0.94, sx: 1.06, sy: 0.98, sz: 1.04 },
  policier: { ech: 1.04, sx: 1.12, sy: 1.0, sz: 1.08 },
  polp: { ech: 1.0, sx: 1.08, sy: 0.99, sz: 1.06 },
  livreur: { ech: 0.98, sx: 1.04, sy: 1.0, sz: 1.0 },
  bus: { ech: 1.0, sx: 0.94, sy: 1.04, sz: 0.94 },
  caiss: { ech: 0.95, sx: 1.0, sy: 1.0, sz: 1.0 },
};
export const forme = (qui: string, idx = 0): Forme => (qui === "pas" || qui === "hab" ? { ech: 0.9 + (idx % 4) * 0.04, sx: 1, sy: 0.96 + (idx % 3) * 0.04, sz: 1 } : FORME[qui]);
export const hauteurTete = (a: { ech: number; sy: number }) => 2.35 * a.ech * a.sy;

// ------------------------------------------------------------------ Aides
type Rol = { pose: Pose; face: Face; props?: Props; fx?: Fx; dy?: number; rx?: number; ryAdd?: number; tete?: [number, number]; dpos?: [number, number]; ouvert?: number };
const SOURIRE: Face = { yeux: "normal", sourcils: "plat", bouche: "sourire", regard: [0, 0] };
const memoCy = new WeakMap<object, ReturnType<typeof cycles>>();
function cyc(ev: Record<string, number>) {
  let c = memoCy.get(ev);
  if (!c) {
    c = cycles(ev);
    memoCy.set(ev, c);
  }
  return c;
}
/** Intervalle de l'arrêt sur pose : de « STOP ! » jusqu'au retour de la chorégraphie derrière le policier. */
export const figeFen = (ev: Record<string, number>): [number, number] => [ev.stop, cyc(ev)[4].s0 - 0.55];
const estFige = (ev: Record<string, number>, T: number) => {
  const [a, b] = figeFen(ev);
  return T >= a && T < b;
};

function poseDanse(e: Etat, T: number): Pose {
  const ch = e.ch!;
  switch (ch.mv) {
    case "r": return poseGlisse(ch.u, 1, T);
    case "l": return poseGlisse(ch.u, -1, T);
    case "bras": return poseBras(ch.u, T);
    case "tour": return poseTour(ch.u);
    case "prep": return poseTour(ch.u);
    case "pose": return poseFinale(T, 1);
    default: return poseGroove(T, 0, 1);
  }
}
/** Visage d'un danseur : sourire pendant la chorégraphie, panique après « STOP ! », sourire nerveux quand ça redémarre. */
function faceDanse(T: number, ev: Record<string, number>, base: Face, tendu = false): Face {
  if (estFige(ev, T)) {
    const u = T - ev.stop;
    return { yeux: u < 3 ? "rond" : "mifermes", sourcils: "inquiet", bouche: u < 3 ? "grimace" : "pince", regard: [0.5, 0], extras: u > 1 ? ["sueur"] : [] };
  }
  void tendu;
  return base;
}
const BAS_FACE: Face = { yeux: "joie", sourcils: "haut", bouche: "grand_sourire", regard: [0, 0] };

// ------------------------------------------------------------------ Le héros
function roleHeros(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  const fx: Fx = {};
  // ---- il danse avec le groupe
  if (e.ch) {
    const pose = poseDanse(e, T);
    const f = faceDanse(T, ev, { yeux: "plisse", sourcils: "un_haut", bouche: "smirk", regard: [0, 0] });
    if (e.ch.mv === "pose" && !estFige(ev, T)) {
      f.bouche = "grand_sourire";
      f.yeux = "joie";
    }
    return { pose, face: f, ouvert: 0 };
  }
  // ---- la marche : normale puis frimeur (« jusqu'à lui »)
  if (T < ev.arret) {
    const swagger = T >= ev.lui - 0.3;
    const pose = swagger ? poseSwagger(e.phase, T) : poseNormale(e.phase);
    if (swagger) {
      face.yeux = "mifermes";
      face.sourcils = "un_haut";
      face.bouche = "smirk";
    }
    return { pose, face, tete: [0, swagger ? -0.15 : 0], dy: 0 };
  }
  // ---- l'arrêt net, figé en pleine enjambée
  if (T < ev.je - 0.1) {
    const pose = poseSwagger(e.phase, T);
    face.yeux = "mifermes";
    face.sourcils = "un_haut";
    face.bouche = "smirk";
    return { pose: { ...pose, y: (pose.y ?? 0) }, face, tete: [0.3, -0.1] };
  }
  // ---- « Je crois que je suis d'humeur rococo. »
  if (T < ev.silence) {
    const k = k01(T, ev.je - 0.1, ev.je + 0.3);
    const pose = mix(poseSwagger(e.phase, T), mix(poseDebout(T, 0.5), poseSevere(T, 1), 0.8), k);
    face.yeux = "plisse";
    face.sourcils = "un_haut";
    face.bouche = "smirk";
    return { pose, face, tete: [0, -0.1] };
  }
  // ---- silence gênant : il ne bouge plus, le regard dans le vide
  if (T < ev.superstar) {
    const pose = { ...poseDebout(T, 0.5), brasG: mb(0.15, 0.1, -0.1), brasD: mb(0.15, 0.1, -0.1) };
    face.yeux = "mifermes";
    face.sourcils = "plat";
    face.bouche = "pince";
    face.regard = [0, 0.3];
    return { pose, face };
  }
  // ---- pose de superstar (fenêtre 1) : il se redresse, glisse à droite, à gauche, balaie d'un bras, fige la pose
  if (T < ev.un - 0.05) {
    const t = T;
    const kS = k01(t, ev.superstar, ev.superstar + 0.3);
    const dxs = (() => {
      const a = k01(t, 12.05, 12.45);
      const b = k01(t, 12.55, 13.05);
      const c2 = k01(t, 13.1, 13.4);
      return 1.2 * a - 2.4 * b + 1.2 * c2;
    })();
    const gl = t >= 12.05 && t < 13.4 ? (() => {
      const sgn = t < 12.5 ? 1 : t < 13.08 ? -1 : 1;
      const u = t < 12.5 ? (t - 12.05) / 0.45 : t < 13.08 ? (t - 12.55) / 0.5 : (t - 13.1) / 0.3;
      return poseGlisse(Math.min(1, Math.max(0, u)), sgn as 1 | -1, T);
    })() : null;
    let pose = poseSuperstar(T, 1);
    if (gl) pose = mix(pose, { ...gl, brasD: pose.brasD, brasG: pose.brasG }, 0.85);
    // balayage de bras avant la pose finale
    const kb = k01(t, 13.1, 13.5) * (1 - k01(t, 13.5, 13.62));
    if (kb > 0) pose = { ...pose, brasD: mb(-2.85 + 1.2 * Math.sin(kb * PI), 0.2 + 1.2 * kb * (1 - kb), -0.15), brasG: mb(-1.0 * Math.sin(kb * PI), 0.9 * Math.sin(kb * PI), -0.2) };
    pose = mix(poseDebout(T, 0.5), pose, kS);
    const face2: Face = t < 13.5 ? { yeux: "joie", sourcils: "haut", bouche: "grand_sourire", regard: [0, 0] } : { yeux: "plisse", sourcils: "un_haut", bouche: "smirk", regard: [0, 0] };
    return { pose, face: face2, dpos: [dxs, 0], tete: undefined, dy: 0 };
  }
  // ---- un mec seul qui danse, c'est triste
  const kSolo = fen(T, ev.un, ev.un + 0.2, ev.il - 0.05, ev.il + 0.15);
  if (kSolo > 0.01) {
    const pose = mix(poseDebout(T, 0.5), poseLibre(T, 0.5, 1.15), kSolo);
    return { pose, face: { yeux: "joie", sourcils: "haut", bouche: "grand_sourire", regard: [0, 0] }, dpos: [Math.sin(T * 3.5) * 0.5 * kSolo, 0] };
  }
  // ---- recrutement : le bras tendu vers chacun
  const pts: Array<[number, number]> = [[ev.livreurW, 1.1], [ev.policierW, 1.1], [ev.busW, 1.1], [ev.garde, 0.9], [ev.groupe, 0.8]];
  let kP = 0;
  for (const [a, dur] of pts) kP = Math.max(kP, fen(T, a - 0.25, a - 0.05, a + dur - 0.3, a + dur));
  const kH = fen(T, ev.plus - 0.15, ev.plus + 0.1, ev.plus + 0.9, ev.plus + 1.2);
  let pose = poseDebout(T, 0.5);
  pose = mix(pose, poseStop(T, 1), kP);
  pose = mix(pose, poseSevere(T, 1), kH * 0.9);
  if (e.al !== "stop") pose = poseNormale(e.phase);
  face.yeux = T > ev.livreurW - 0.4 ? "grand" : "plisse";
  face.sourcils = "haut";
  face.bouche = "sourire";
  return { pose, face };
}

// ------------------------------------------------------------------ L'ami
function roleAmi(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "derp", sourcils: "inquiet", bouche: "bete", regard: [0, 0] };
  const fx: Fx = {};
  let pose: Pose = poseDebout(T, 1.9);
  let tete: [number, number] | undefined = [Math.sin(T * 0.9) * 0.1, 0];
  if (e.al !== "stop") {
    pose = poseNormale(e.phase);
    face.bouche = "bete";
    return { pose, face, tete: [0, 0] };
  }
  // « Frère, pourquoi tu marches comme ça ? » : il se gratte la tête, interloqué
  if (T < ev.arret + 1.0) {
    pose = mix(pose, poseShrug(T, 1.9, 1), k01(T, ev.pourquoi, ev.pourquoi + 0.4));
    face.sourcils = "un_haut";
    return { pose, face, tete: [0.25, 0] };
  }
  if (T < ev.silence) {
    face.sourcils = "inquiet";
    return { pose, face, tete: [0.3, 0] };
  }
  // silence gênant puis fenêtre 1 : il fixe le héros, mâchoire tombée
  if (T < ev.mais - 0.05) {
    const k = k01(T, ev.superstar - 0.1, ev.superstar + 0.3);
    pose = mix(pose, poseChoc(T, 1.9, 0.35), k * 0.6);
    face.yeux = k > 0.4 ? "rond" : "derp";
    face.bouche = k > 0.4 ? "o" : "grimace";
    face.extras = T > ev.genant ? ["sueur"] : [];
    return { pose, face, tete: [0.3, 0.05] };
  }
  // « Mais frérot, on est devant le Lidl. »
  if (T < ev.groupe + 1.0) {
    const k = fen(T, ev.mais - 0.1, ev.mais + 0.3, ev.lidl + 1.2, ev.lidl + 1.6);
    pose = mix(pose, poseShrug(T, 1.9, 1), k);
    face.sourcils = "un_haut";
    face.extras = ["sueur"];
    tete = [0.3 * (1 - k) + Math.sin(T * 2.2) * 0.2 * k, 0];
    if (T > ev.groupe - 0.2) tete = [Math.sin((T - ev.groupe) * 6) * 0.45, 0];
    return { pose, face, tete };
  }
  // la leçon : il regarde, bras croisés, la tête qui tourne à gauche et à droite
  if (T < ev.stop) {
    pose = poseCroise(T, 1.9, 1);
    face.sourcils = "inquiet";
    face.extras = ["sueur"];
    tete = [Math.sin(T * 0.8 + 1) * 0.45, 0];
    return { pose, face, tete };
  }
  // « STOP ! » : il sursaute
  if (T < ev.il6) {
    const k = fen(T, ev.stop - 0.05, ev.stop + 0.1, ev.stop + 1.0, ev.stop + 1.6);
    pose = mix(poseCroise(T, 1.9, 1), poseChoc(T, 1.9, 0.55), k);
    face.yeux = k > 0.3 ? "rond" : "derp";
    face.bouche = k > 0.3 ? "o" : "bete";
    face.extras = ["sueur"];
    tete = [Math.sin(T * 0.7) * 0.4, 0];
    return { pose, face, tete };
  }
  // la fin : il ne danse pas, il subit
  const kT = k01(T, ev.jaurais - 0.1, ev.jaurais + 0.6);
  pose = mix(poseCroise(T, 1.9, 1), poseTombe(T, 1), kT);
  face.yeux = kT > 0.5 ? "mifermes" : "rond";
  face.sourcils = kT > 0.5 ? "triste" : "inquiet";
  face.bouche = kT > 0.5 ? "triste" : "bete";
  face.extras = kT > 0.5 ? ["larme", "sueur"] : ["sueur"];
  if (kT < 0.5) fx.sueur = 0.5;
  return { pose, face, tete: [kT > 0.5 ? 0.0 : Math.sin(T * 1.5) * 0.3, kT * 0.18] };
}

// ------------------------------------------------------------------ Le livreur (le colis ne le quitte jamais)
const BRAS_COLIS = mb(-1.2, 0.12, -1.2);
function roleLivreur(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  const tombe = T >= ev.colisTombe;
  const hop = imp(T, ev.colisSaute, 0.5) * 0.35 + (T > ev.colisSaute && T < ev.colisSaute + 0.9 ? Math.abs(Math.sin((T - ev.colisSaute) * 11)) * 0.2 : 0);
  const spin = k01(T, ev.colisSaute, ev.colisSaute + 0.7) * PI * 2;
  const props: Props = tombe ? {} : { colis: { spin, hop } };
  if (e.ch) {
    let pose = poseDanse(e, T);
    if (!tombe) pose = { ...pose, brasG: BRAS_COLIS, brasD: BRAS_COLIS };
    let f = faceDanse(T, ev, { yeux: "grand", sourcils: "haut", bouche: "sourire", regard: [0, 0] });
    if (T >= ev.livreur2 + 0.3 && T < ev.livreur3 && !estFige(ev, T)) f = { yeux: "joie", sourcils: "haut", bouche: "grand_sourire" };
    if (T >= ev.colisTombe && T < ev.colisTombe + 1.2) f = { yeux: "rond", sourcils: "inquiet", bouche: "o", extras: ["sueur"] };
    return { pose, face: f, props };
  }
  if (e.al !== "stop") return { pose: poseMarcheColis(e.phase), face, props };
  // il attend, le colis serré ; « Mais j'ai un colis ! » : il le brandit, paniqué
  const k = fen(T, ev.mais2 - 0.1, ev.mais2 + 0.2, ev.garde + 0.6, ev.garde + 1.0);
  const pose = { ...poseColis(T, 1), brasG: mb(-1.2 - 0.5 * k, 0.12, -1.2), brasD: mb(-1.2 - 0.5 * k, 0.12, -1.2) };
  if (k > 0.2) {
    face.yeux = "rond";
    face.sourcils = "inquiet";
    face.bouche = "o";
  }
  return { pose, face, props: { colis: { spin: 0, hop: 0.2 * k * Math.abs(Math.sin(T * 12)) } } };
}

// ------------------------------------------------------------------ Le mec du bus (impassible)
function roleBus(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "mifermes", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  if (e.ch) {
    const f = faceDanse(T, ev, { yeux: "normal", sourcils: "plat", bouche: "droite", regard: [0, 0] });
    return { pose: poseDanse(e, T), face: f };
  }
  if (e.al !== "stop") return { pose: poseNormale(e.phase), face: { yeux: "normal", sourcils: "plat", bouche: "droite" } };
  // il attend son bus, bras croisés, regarde la route (le bus ne vient pas)
  const k = k01(T, ev.busW - 0.2, ev.busW + 0.3);
  const pose = mix(poseCroise(T, 0.3, 1), poseDebout(T, 0.3), k);
  face.yeux = k > 0.4 ? "rond" : "mifermes";
  face.sourcils = k > 0.4 ? "inquiet" : "plat";
  face.bouche = k > 0.4 ? "pince" : "droite";
  return { pose, face, tete: [0.5 * (1 - k) * Math.sin(T * 0.6), 0] };
}

// ------------------------------------------------------------------ Le policier en pause (café)
function rolePolp(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "mifermes", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  const gobelet = T < ev.tasse;
  const props: Props = { gobelet };
  const bras = mb(-0.9, 0.1, -1.9);
  if (e.ch) {
    let pose = poseDanse(e, T);
    if (gobelet && e.ch.mv !== "bras") pose = { ...pose, brasD: bras };
    const f = faceDanse(T, ev, { yeux: "mifermes", sourcils: "plat", bouche: "droite", regard: [0, 0] });
    if (e.ch.mv === "pose" && !estFige(ev, T)) f.yeux = "normal";
    return { pose, face: f, props };
  }
  if (e.al !== "stop") return { pose: { ...poseNormale(e.phase), brasD: bras }, face, props };
  // appuyé à la vitrine : une gorgée toutes les quelques secondes, surtout quand on l'appelle
  const ph = ((T % 4.6) + 4.6) % 4.6;
  const sip = Math.max(k01(ph, 2.9, 3.2) * (1 - k01(ph, 3.5, 3.8)), fen(T, ev.cafe - 0.1, ev.cafe + 0.25, ev.cafe + 0.7, ev.cafe + 1.0));
  const pose = poseCafe(T, sip);
  if (T > ev.pause - 0.2) {
    face.yeux = "plisse";
    face.sourcils = "froncesPlat";
  }
  return { pose, face, props, tete: [0.2 + 0.15 * Math.sin(T * 0.5), -0.2 * sip] };
}

// ------------------------------------------------------------------ Le caissier
function roleCaiss(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "mifermes", sourcils: "froncesPlat", bouche: "pince", regard: [0.3, 0] };
  const k = fen(T, ev.colisTombe + 0.05, ev.colisTombe + 0.3, ev.colisTombe + 1.8, ev.colisTombe + 2.4);
  const tap = Math.abs(Math.sin(T * 5.5)) * 0.3;
  let pose = { ...poseCroise(T, 0.4, 1), jambeD: mb(-tap * 0.5, 0.05, tap * 0.4) };
  pose = mix(pose, poseBrasLeves(T, 1), k);
  if (k > 0.2) {
    face.yeux = "rond";
    face.sourcils = "inquiet";
    face.bouche = "o";
  } else if (T > ev.colisTombe + 2.4) {
    face.yeux = "rond";
    face.bouche = "grimace";
  }
  void e;
  return { pose, face, tete: [0.35, 0] };
}

// ------------------------------------------------------------------ Habitant, foule, danseurs libres, passants
function roleFigurant(d: DonneesR, def: Def, e: Etat, T: number, ev: Record<string, number>): Rol {
  const idx = def.idx ?? 0;
  const g = idx * 1.37;
  const face: Face = { yeux: idx % 2 ? "grand" : "normal", sourcils: "plat", bouche: idx % 2 ? "sourire" : "droite", regard: [0, 0] };
  void d;
  if (e.ch) {
    let pose = poseDanse(e, T);
    const f = faceDanse(T, ev, { ...BAS_FACE, yeux: idx % 3 ? "joie" : "grand" });
    if (e.ch.mv === "pose" && !estFige(ev, T)) pose = poseFinale(T, 1);
    return { pose, face: f };
  }
  if (e.libre) {
    if (e.fige) {
      const u = T - ev.stop;
      return { pose: poseFinale(T, 1), face: { yeux: "rond", sourcils: "inquiet", bouche: "grimace", extras: u > 1 ? ["sueur"] : [] } };
    }
    return { pose: poseLibre(T, g, 1.1), face: { yeux: "joie", sourcils: "haut", bouche: "grand_sourire" } };
  }
  if (e.al !== "stop") {
    const pose = def.idx && def.idx >= 11 ? poseMarche(e.phase, 1.1) : poseNormale(e.phase);
    return { pose, face: def.idx && def.idx >= 11 ? { ...BAS_FACE, yeux: "grand" } : face, tete: [Math.sin(T * 0.8 + idx) * 0.1, 0] };
  }
  return { pose: poseDebout(T, g), face, tete: [Math.sin(T * 1.1 + idx) * 0.12, 0] };
}

// ------------------------------------------------------------------ Le policier
const sautEtTour = (T: number, t0: number, h: number, dur: number) => ({ dy: saut(T, t0, h, dur), u: Math.min(1, Math.max(0, (T - t0) / dur)) });
function rolePolicier(e: Etat, T: number, ev: Record<string, number>): Rol {
  const face: Face = { yeux: "normal", sourcils: "froncesPlat", bouche: "droite", regard: [0, 0], soleil: T < ev.lunettes + 0.28 };
  // ---- arrivée en courant, STOP !
  if (T < ev.stop + 3.4 && e.al === "run") {
    face.sourcils = "colere";
    face.bouche = "dents";
    return { pose: { ...poseCourse(e.phase), torse: 0.12 }, face };
  }
  if (T < ev.monsieur - 0.2) {
    face.sourcils = "colere";
    face.bouche = "dents";
    return { pose: poseStop(T, 1), face, tete: [0, 0] };
  }
  // ---- écoute le héros (« on peut finir le refrain ? »), puis « Non. »
  if (T < ev.le5) {
    const non = fen(T, ev.non - 0.1, ev.non + 0.1, ev.non + 0.85, ev.non + 1.05);
    face.sourcils = "froncesPlat";
    face.bouche = "pince";
    return { pose: poseSevere(T, 1), face, tete: [Math.sin(T * 14) * 0.25 * non, 0] };
  }
  // ---- il vérifie que personne ne le regarde : gauche, droite, la caméra
  if (T < ev.bon) {
    const tdeb = ev.verifie;
    const g1 = fen(T, tdeb, tdeb + 0.2, tdeb + 0.55, tdeb + 0.75);
    const g2 = fen(T, tdeb + 0.8, tdeb + 1.0, tdeb + 1.35, tdeb + 1.55);
    face.sourcils = "froncesPlat";
    face.bouche = "pince";
    const pose = mix(poseSevere(T, 1), { ...poseDebout(T, 2.2), brasG: mb(0.15, 0.1, -0.1), brasD: mb(0.15, 0.1, -0.1) }, k01(T, ev.verifie, ev.verifie + 0.4));
    return { pose, face, tete: [0.9 * g1 - 0.9 * g2, 0] };
  }
  // ---- lunettes, uniforme ouvert, il prend le centre
  if (T < ev.centre - 0.05) {
    const kL = fen(T, ev.lunettes, ev.lunettes + 0.2, ev.lunettes + 0.5, ev.lunettes + 0.75);
    const kO = k01(T, ev.dechire, ev.dechire + 0.45);
    let pose = mix(poseSevere(T, 1), poseLunettes(T, 1), kL);
    pose = mix(pose, poseOuvre(T, 1), kO);
    face.soleil = T < ev.lunettes + 0.28;
    face.yeux = face.soleil ? "normal" : "plisse";
    face.sourcils = kO > 0.3 ? "haut" : "froncesPlat";
    face.bouche = kO > 0.3 ? "grand_sourire" : "smirk";
    return { pose, face, ouvert: kO };
  }
  // ---- marche de frimeur vers le centre, puis la danse
  const fm = { yeux: "joie", sourcils: "haut", bouche: "grand_sourire", regard: [0, 0] } as Face;
  if (e.al !== "stop") return { pose: poseSwagger(e.phase, T), face: { ...fm, yeux: "plisse", bouche: "smirk" }, ouvert: 1 };
  // moonwalk
  const tm0 = ev.moon0;
  const tm1 = ev.saut1;
  const decal = (() => {
    const a = k01(T, tm0, tm1);
    const b = k01(T, ev.split - 0.3, ev.split + 0.3);
    return -2.4 * a + 2.4 * b;
  })();
  if (T < tm1) {
    const u = (T - tm0) / (tm1 - tm0);
    const pose = T < tm0 ? poseSevere(T, 0.2) : poseMoonwalk(u * 12, T);
    const k = T < tm0 ? 0 : 1;
    return { pose, face: fm, ouvert: 1, ryAdd: (PI / 2) * k, dpos: [decal, 0] };
  }
  // saut 1 (tour complet), saut 2 (bras au ciel), grand écart
  if (T < ev.saut2) {
    const s = sautEtTour(T, ev.saut1, 1.6, ev.saut2 - ev.saut1);
    return { pose: poseSaut(s.u), face: fm, ouvert: 1, dy: s.dy, ryAdd: PI / 2 + s.u * PI * 2 - (PI / 2) * k01(T, ev.saut1, ev.saut2 - 0.1), dpos: [decal, 0] };
  }
  if (T < ev.split) {
    const s = sautEtTour(T, ev.saut2, 2.0, ev.split - ev.saut2);
    return { pose: poseSaut(s.u), face: fm, ouvert: 1, dy: s.dy, ryAdd: -s.u * PI * 2, dpos: [decal, 0] };
  }
  if (T < ev.leve) {
    const k = k01(T, ev.split, ev.split + 0.22);
    const rel = k01(T, ev.leve - 0.12, ev.leve);
    return { pose: mix(poseSplit(k, T), poseSplit(0, T), rel), face: { yeux: k > 0.5 ? "rond" : "joie", sourcils: "haut", bouche: "o" }, ouvert: 1, dpos: [decal, 0] };
  }
  // pose spectaculaire (fenêtre 4), puis il mène la bande
  if (T < cyc(ev)[5].s0 - 0.2) {
    const k = k01(T, ev.leve - 0.1, ev.pose4 + 0.12);
    return { pose: mix(poseSplit(0, T), poseLeader(T, 1), k), face: { yeux: "joie", sourcils: "haut", bouche: "grand_sourire" }, ouvert: 1, dpos: [decal, 0] };
  }
  const g = Math.sin(T * 7);
  const pose = T < 80 ? poseLibre(T, 0, 1.25) : mix(poseLibre(T, 0, 1.25), poseLeader(T, 1), 0.35 + 0.25 * g);
  return { pose, face: { yeux: "joie", sourcils: "haut", bouche: "grand_sourire" }, ouvert: 1, dpos: [decal, 0], dy: Math.abs(Math.sin(T * 3.5)) * 0.18 };
}

// ------------------------------------------------------------------ Affichage
export function affiche(d: DonneesR, def: Def, T: number): Aff | null {
  const ev = d.ev;
  const e = etat(def, T);
  if (!e) return null;
  const f = forme(def.perso, def.idx ?? 0);
  const tenue = def.perso === "pas" || def.perso === "hab" ? tenuePas(def.idx ?? 0) : TENUES[def.perso];
  let r: Rol;
  switch (def.perso) {
    case "heros": r = roleHeros(e, T, ev); break;
    case "ami": r = roleAmi(e, T, ev); break;
    case "livreur": r = roleLivreur(e, T, ev); break;
    case "bus": r = roleBus(e, T, ev); break;
    case "polp": r = rolePolp(e, T, ev); break;
    case "caiss": r = roleCaiss(e, T, ev); break;
    case "policier": r = rolePolicier(e, T, ev); break;
    default: r = roleFigurant(d, def, e, T, ev);
  }
  const pose: Pose = { ...r.pose, tete: r.tete ?? r.pose.tete ?? [0, 0] };
  let sxx = 1;
  let syy = 1;
  if (e.pop < 0.35) {
    const u = e.pop / 0.35;
    sxx = 0.5 + 0.5 * Math.min(1, u * 1.4) + 0.25 * Math.sin(u * PI);
    syy = u < 0.5 ? 0.3 + 1.6 * u : 1.1 - 0.1 * (u - 0.5) * 2;
  }
  const dp = r.dpos ?? [0, 0];
  const persoFace: PersoId = def.perso === "pas" || def.perso === "hab" || def.perso === "caiss" ? "pas" : (def.perso as PersoId);
  return {
    id: def.id,
    perso: persoFace,
    qui: def.perso,
    p: [e.p[0] + dp[0], e.p[1], e.p[2] + dp[1]],
    ry: e.ry + (r.ryAdd ?? 0),
    ech: f.ech,
    sx: f.sx * sxx,
    sy: f.sy * syy,
    sz: f.sz,
    dy: r.dy ?? 0,
    rx: r.rx ?? 0,
    pose,
    face: r.face,
    ouv: parle(d, def.id, T),
    props: r.props ?? {},
    fx: r.fx ?? {},
    tenue,
    graine: (def.idx ?? 0) * 3 + def.id.length,
    pop: e.pop,
    al: e.al,
    v: e.v,
    ouvert: r.ouvert ?? 0,
  };
}
export const toutes = (d: DonneesR, T: number): Aff[] => d.defs.map((df) => affiche(d, df, T)).filter((a): a is Aff => !!a);
export const trouve = (d: DonneesR, id: string, T: number): Aff | null => {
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
const Accessoires: React.FC<{ a: Aff; t: Teinte; zone: "corps" | "tete"; T: number }> = ({ a, t, zone }) => {
  const q = a.qui;
  if (zone === "tete") {
    if (q === "heros")
      return (
        <>
          <Bloc p={[0.0, 0.84, 0.3]} s={[0.84, 0.14, 0.3]} c="#7A4A2A" t={t} />
          <Bloc p={[0.3, 0.9, -0.1]} s={[0.26, 0.16, 0.5]} c="#7A4A2A" t={t} />
        </>
      );
    if (q === "ami")
      return (
        <>
          <Bloc p={[0, 0.9, 0]} s={[0.9, 0.3, 0.9]} c="#E8433A" t={t} />
          <Bloc p={[0, 0.82, 0.3]} s={[0.92, 0.1, 0.34]} c="#FFFFFF" t={t} />
          <Bloc p={[0, 1.18, 0]} s={[0.24, 0.24, 0.24]} c="#FFFFFF" t={t} />
        </>
      );
    return null;
  }
  // corps
  if (q === "heros")
    return (
      <>
        <Bloc p={[0, 0.6, 0.245]} s={[0.78, 0.1, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[0, 0.42, 0.245]} s={[0.78, 0.1, 0.03]} c="#FFFFFF" t={t} />
      </>
    );
  if (q === "ami")
    return (
      <>
        <Bloc p={[0, 0.3, 0.26]} s={[0.62, 0.3, 0.05]} c="#E2B31C" t={t} />
        <Bloc p={[-0.12, 0.8, 0.255]} s={[0.04, 0.34, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[0.12, 0.8, 0.255]} s={[0.04, 0.34, 0.03]} c="#FFFFFF" t={t} />
      </>
    );
  if (q === "policier" || q === "polp") {
    const ouvert = a.ouvert;
    return (
      <>
        <Bloc p={[0, 0.1, 0.0]} s={[0.98, 0.14, 0.56]} c="#101014" t={t} />
        <Bloc p={[0, 0.1, 0.285]} s={[0.16, 0.14, 0.03]} c="#F4C20D" t={t} />
        {ouvert < 0.02 && <Bloc p={[0.26, 0.8, 0.255]} s={[0.18, 0.2, 0.03]} c="#F4C20D" t={t} />}
        {ouvert < 0.02 && q === "policier" && <Bloc p={[0, 0.62, 0.25]} s={[0.05, 0.8, 0.03]} c="#0E1A38" t={t} />}
        {ouvert >= 0.02 && (
          <>
            <mesh position={[0, 0.58, 0.262]} scale={[ouvert, 1, 1]} renderOrder={2}>
              <planeGeometry args={[0.62, 0.86]} />
              <meshBasicMaterial map={texTeam()} toneMapped={false} polygonOffset polygonOffsetFactor={-3} />
            </mesh>
            <Bloc p={[0.18 + 0.4 * ouvert, 0.6, 0.3]} s={[0.3, 0.9, 0.06]} c="#1F3A6E" t={t} r={[0, -0.7 * ouvert, 0]} />
            <Bloc p={[-0.18 - 0.4 * ouvert, 0.6, 0.3]} s={[0.3, 0.9, 0.06]} c="#1F3A6E" t={t} r={[0, 0.7 * ouvert, 0]} />
          </>
        )}
      </>
    );
  }
  if (q === "bus") return <Bloc p={[0, 0.6, -0.42]} s={[0.66, 0.86, 0.3]} c="#E8433A" t={t} />;
  if (q === "livreur")
    return (
      <>
        <Bloc p={[0, 0.6, 0.245]} s={[0.78, 0.08, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[-0.24, 0.84, 0.25]} s={[0.22, 0.16, 0.03]} c="#FF8A1F" t={t} />
      </>
    );
  return null;
};

/** Visage dessiné par-dessus celui de l'avatar. */
const Visage: React.FC<{ a: Aff; clin: boolean }> = ({ a, clin }) => {
  const f = a.face;
  const tex = texVisage({ perso: a.perso, peau: a.tenue.peau, yeux: f.yeux, regard: f.regard ? [Math.round(f.regard[0] * 4) / 4, Math.round(f.regard[1] * 4) / 4] : [0, 0], sourcils: f.sourcils, bouche: f.bouche, ouv: a.ouv, extras: f.extras, clin, soleil: f.soleil });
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
  const clin = a.face.yeux !== "etourdi" && (frame + a.graine * 37) % 104 > 99;
  const pr = a.props;
  const hD = mainPos(a.pose.brasD, -1);
  const hG = mainPos(a.pose.brasG, 1);
  const mid: V3 = [(hD[0] + hG[0]) / 2, (hD[1] + hG[1]) / 2 + 0.12, (hD[2] + hG[2]) / 2 + 0.52];
  return (
    <group position={[a.p[0], a.p[1] + a.dy, a.p[2]]} rotation={[0, a.ry, 0]} scale={[a.sx, a.sy, a.sz]}>
      <Avatar p={[0, 0, 0]} ry={0} pose={a.pose} tenue={a.tenue} emotion="neutre" frame={frame} graine={a.graine} teinte={t} echelle={a.ech} sansClin rx={a.rx}>
        <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
          <Accessoires a={a} t={t} zone="corps" T={T} />
          {pr.colis && (
            <group position={[mid[0], mid[1] + pr.colis.hop, mid[2]]} rotation={[0, pr.colis.spin, 0]}>
              <Colis />
            </group>
          )}
          {pr.gobelet && (
            <group position={[hD[0], hD[1] - 0.05, hD[2] + 0.12]}>
              <Gobelet t={t} />
            </group>
          )}
          <group position={[0, 1.0, 0]} rotation={[tang, lacet, a.pose.roulisTete ?? 0, "YXZ"]}>
            <Visage a={a} clin={clin} />
            <Accessoires a={a} t={t} zone="tete" T={T} />
          </group>
        </group>
      </Avatar>
    </group>
  );
};
export const OmbreActeur: React.FC<{ a: Aff }> = ({ a }) => <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.ech * a.sx} o={0.3} etire={1.3} angle={-0.5} />;
void [imp, poseEpuise, poseOuah, poseShrug, poseCroise, SOURIRE];

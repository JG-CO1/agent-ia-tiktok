/**
 * « Règle n°6 » (immeuble) — personnages dessinés : le narrateur « Zéro » (pastille 0 sur la poitrine), maman (pastille dorée « 100 » quand elle se souvient), papa, la voisine de l'étage 50 (elle soulève des voitures),
 * le cousin de l'étage 80 (cape, il vole), le bébé de la balance, les habitants du hall (ils rient, ils ont peur, ils retrouvent leurs pouvoirs).
 * `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là (positions du cousin et de la voisine calculées ici).
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte } from "../../avatar";
import { Ombre, type DonneesConte } from "../lib";
import { entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import type { Emotion } from "../../textures";
import { cousinK, E_COUSIN, LOIN, PI, SEAT_MAMAN, SEAT_ZERO } from "./histoire";
import { texZero } from "./toile";
import {
  poseAbattu, poseAccroupi, poseApeure, poseChute, poseCoeur, poseEssouflle, poseEtreint, poseFroid, poseLeve, poseMainPlateau, poseMains, poseMontre, poseOuvre, poseRassure, poseRegarde, poseRepos, poseRetient, poseRit, poseSonne, poseTable, poseTend, poseVol,
} from "./poses";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export type ActeurAff = Acteur & {
  id: string;
  /** pastille sur la poitrine : « 0 » (le narrateur) ou « 100 » dorée */
  badge?: "zero" | "cent";
  /** cape rouge (le cousin) */
  cape?: boolean;
  /** force du pouvoir en cours (0 → 1) : voisine qui soulève, cousin qui vole */
  pouvoir?: number;
};
const bosse = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;
const lerpA = (a: number, b: number, k: number) => a + (b - a) * k;

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.02 && d < 2.6;
}

type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number; p?: V3; rx?: number; badge?: ActeurAff["badge"]; cape?: boolean; pouvoir?: number; sansClin?: boolean };

// ------------------------------------------------------------------ Le narrateur
function roleZero(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const r: Retouche = { badge: "zero" };
  const marche = mv ? a.pose : null;
  // scène 2 : devant la balance du hall (« Moi ? »)
  if (T < ev.s3 - 0.1) {
    const abat = k01(T, ev.balance + 0.4, ev.ecrit + 0.2);
    r.pose = melPose(poseRegarde(T, g), poseAbattu(T, g, 1), abat);
    r.pose = { ...r.pose, tete: [lerpA(0.5, 0.0, k01(T, ev.moi, ev.balance)), r.pose.tete?.[1] ?? 0] };
    r.emotion = T < ev.balance ? "surpris" : T < ev.zero ? "inquiet" : "triste";
    return r;
  }
  // scène 3 : à la table, puis aux ascenseurs, la foule, papa, maman
  if (T < ev.ascenseurs - 0.05) {
    const parle = bosse(T, ev.vis - 0.1, ev.vis + 0.3, ev.maman2 - 0.2, ev.maman2 + 0.1);
    r.pose = { ...poseTable(a.pose, T, g, parle, -1), tete: [lerpA(0.0, 0.3, k01(T, ev.rdc, ev.maman2)), 0.04] };
    r.emotion = T < ev.maman2 ? "neutre" : "sourire";
    return r;
  }
  if (T < ev.rit - 0.1) {
    if (marche) r.pose = { ...marche, tete: [0, 0.05] };
    else {
      const tend = k01(T, ev.refusent - 0.25, ev.refusent + 0.1) * (1 - k01(T, ev.monter - 0.1, ev.monter + 0.3));
      r.pose = melPose(poseRegarde(T, g), poseTend(T, g, 1), tend);
      r.pose = { ...r.pose, tete: [Math.sin(T * 1.2) * 0.1, lerpA(0.05, 0.22, k01(T, ev.monter, ev.tout))] };
    }
    r.emotion = T < ev.refusent ? "curieux" : T < ev.tout ? "triste" : "effraye";
    return r;
  }
  // la foule rit : il se tasse, les poings serrés, regard bas, puis surpris par « Zéro ! »
  if (T < ev.zeroCri + 0.2) {
    r.pose = marche ? { ...marche, tete: [0, 0.2] } : melPose(poseAbattu(T, g, 1), poseApeure(T, g, 0.6), 0.35);
    r.emotion = "triste";
    return r;
  }
  // il court vers papa
  if (T < ev.cet + 0.6) {
    r.pose = marche ? { ...marche, tete: [0.2, 0.0] } : poseRegarde(T, g);
    r.emotion = T < ev.papa ? "triste" : "inquiet";
    return r;
  }
  // papa : « Je ne le connais pas » — il reste figé, puis s'effondre
  if (T < ev.seule) {
    const k = k01(T, ev.connais - 0.1, ev.connais + 0.9);
    r.pose = melPose(poseTend(T, g, 0.5), poseAbattu(T, g, 1), k);
    r.pose = { ...r.pose, tete: [lerpA(0.5, 0.0, k01(T, ev.connais + 0.3, ev.seule)), r.pose.tete?.[1] ?? 0.1] };
    r.emotion = T < ev.connais ? "effraye" : "larmes";
    return r;
  }
  // maman s'agenouille : il lève les yeux vers elle
  if (T < ev.s4 - 0.05) {
    r.pose = { ...poseAbattu(T, g, 0.7), tete: [lerpA(0.0, 0.5, k01(T, ev.maman3 - 0.2, ev.maman3 + 0.3)), lerpA(0.2, -0.02, k01(T, ev.maman3, ev.special))] };
    r.emotion = T < ev.maman3 ? "larmes" : T < ev.special ? "triste" : "apaise";
    return r;
  }
  // scène 4 : la secousse, maman le serre contre elle, la panne, il va vers « le mien »
  if (T < ev.sauf - 0.9) {
    const p = poseApeure(T, g, 1);
    r.pose = { ...p, tete: [Math.sin(T * 2.4) * 0.3, lerpA(0.02, 0.1, 0)] };
    r.emotion = T < ev.pouvoirs ? "effraye" : "inquiet";
    return r;
  }
  if (T < ev.porte + 0.3) {
    if (marche) r.pose = { ...marche, tete: [0, 0.08] };
    else r.pose = { ...poseRegarde(T, g), tete: [lerpA(0.4, 0.0, k01(T, ev.sauf, ev.mien)), 0.0] };
    r.emotion = T < ev.sauf ? "inquiet" : "curieux";
    return r;
  }
  // scène 5 : il entre dans l'ascenseur, descend, marche dans le sous-sol
  if (T < ev.empreinte - 0.1) {
    if (marche) r.pose = { ...marche, tete: [Math.sin(T * 1.3) * 0.25, 0.1] };
    else r.pose = { ...poseRegarde(T, g), tete: [Math.sin(T * 1.7) * 0.35, 0.12] };
    r.emotion = T < ev.descends ? "curieux" : T < ev.sousSol + 0.5 ? "inquiet" : "surpris";
    return r;
  }
  // devant l'empreinte : il comprend, s'agenouille, la main au-dessus
  const kn = k01(T, ev.empreinte + 0.2, ev.celle + 0.6);
  const reg = k01(T, ev.rejoint + 0.5, ev.rejoint + 1.2) * (1 - k01(T, ev.pose, ev.pose + 0.4));
  r.ry = lacetVers(-2.42, 0.9, reg);
  const toPrint = k01(T, ev.pose + 0.15, ev.pose + 0.5);
  const main = k01(T, ev.pose + 0.2, ev.balance6 + 0.1);
  r.pose = melPose(poseRegarde(T, g), poseMainPlateau(T, g, 1), Math.max(kn * (1 - reg), toPrint * 0.9 + main * 0.1));
  r.pose = { ...r.pose, tete: [lerpA(0.0, -0.9, reg) * (1 - toPrint) + 0.0, lerpA(0.18, 0.3, kn)] };
  r.emotion = T < ev.celle ? "surpris" : T < ev.rejoint + 0.5 ? "larmes" : T < ev.etage5 ? "inquiet" : T < ev.rien ? "larmes" : T < ev.pose ? "apaise" : "resolu";
  if (T >= ev.s8 - 0.1) {
    // scène 8 : sorti de l'ascenseur, le dos au mur ; scène 9 : serré dans les bras de maman
    const hug = k01(T, ev.serre - 0.2, ev.serre + 0.5);
    const base = marche ? { ...marche, tete: [0, 0.1] as [number, number] } : poseRegarde(T, g);
    r.pose = melPose(base, poseEtreint(T, g, 1), hug);
    r.pose = { ...r.pose, tete: [lerpA(r.pose.tete?.[0] ?? 0, -0.3, hug), lerpA(r.pose.tete?.[1] ?? 0, 0.1, hug)] };
    r.emotion = T < ev.serre ? "surpris" : T < ev.honte ? "larmes" : T < ev.zero8 ? "larmes" : T < ev.etage8 ? "larmes" : "apaise";
    if (T >= ev.abonne - 0.1) {
      // fin : debout main dans la main, un petit sourire
      const base2 = marche ? { ...marche, tete: [0, 0.1] as [number, number] } : poseRegarde(T, g);
      const main2 = k01(T, ev.et9 - 0.2, ev.et9 + 0.6);
      r.pose = melPose(base2, { ...poseRegarde(T, g), brasD: { x: -0.05, z: 0.7, pli: -0.1 } }, main2);
      r.emotion = T < ev.toi9 ? "apaise" : T < ev.proteger ? "curieux" : "resolu";
    }
    r.ry = undefined;
    r.pose = r.pose;
  }
  return r;
}

// ------------------------------------------------------------------ Maman
function roleMaman(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  const marche = mv ? a.pose : null;
  // scène 2 : souvenir de la naissance du narrateur, devant la balance du hall
  if (T < ev.s3 - 0.1) {
    r.pose = poseAbattu(T, g, 0.6);
    r.pose = { ...r.pose, tete: [0.5, 0.45] };
    r.emotion = T < ev.ecrit ? "inquiet" : "triste";
    return r;
  }
  // scène 3 : à table, puis elle accourt, s'agenouille
  if (T < ev.ascenseurs - 0.05) {
    const parle = bosse(T, ev.maman2 - 0.3, ev.maman2, ev.ascenseurs - 0.3, ev.ascenseurs);
    r.pose = { ...poseTable(a.pose, T, g, parle, 1), tete: [-0.3, 0.04] };
    r.emotion = "sourire";
    return r;
  }
  if (T < ev.s4 - 0.05) {
    const kn = k01(T, ev.seule + 0.15, ev.seule + 0.65);
    if (marche && kn < 0.01) r.pose = { ...marche, tete: [0, 0.1] };
    else r.pose = melPose(poseRegarde(T, g), poseAccroupi(T, g, 1), kn);
    const touche = k01(T, ev.repete, ev.tues);
    r.pose = melPose(r.pose, poseRassure(T, g, 1), touche * 0.5 * kn);
    r.emotion = T < ev.seule ? "inquiet" : T < ev.special ? "apaise" : "sourire";
    return r;
  }
  // scène 4 : elle le serre contre elle pendant la secousse
  if (T < ev.sauf + 1) {
    r.pose = { ...poseEtreint(T, g, 1), tete: [0.0, 0.12] };
    r.emotion = T < ev.pouvoirs ? "effraye" : "inquiet";
    return r;
  }
  // scène 6 : elle arrive, essoufflée, puis explique
  if (T < ev.s8 - 0.2) {
    const cours = marche && T < ev.rejoint + 1.0;
    const diff = bosse(T, ev.rejoint + 0.5, ev.rejoint + 1.0, ev.naiss - 0.2, ev.naiss);
    r.ry = undefined;
    if (cours) r.pose = { ...marche!, tete: [0, 0.1] };
    else {
      const ess = poseEssouflle(T, g, 1 - k01(T, ev.rejoint + 1.5, ev.naiss + 0.4));
      const explique = melPose(ess, poseOuvre(T, g, 1), k01(T, ev.naiss + 0.3, ev.balance5));
      const coeur = melPose(explique, poseCoeur(T, g, 1), bosse(T, ev.donne - 0.1, ev.donne + 0.3, ev.mien5 + 0.4, ev.tout5 - 0.1));
      const ouvre = melPose(coeur, poseOuvre(T, g, 1.1), bosse(T, ev.jetais - 0.1, ev.jetais + 0.3, ev.s7 - 0.3, ev.s7 + 0.4));
      // scène 7 : elle se penche vers lui, la main sur son épaule
      const kn = k01(T, ev.s7 + 0.2, ev.sourit + 0.5);
      r.pose = melPose(ouvre, melPose(poseAccroupi(T, g, 1), poseRassure(T, g, 1), 0.6), kn * 0.9);
      void diff;
    }
    r.emotion = T < ev.rejoint + 0.5 ? "inquiet" : T < ev.naiss ? "triste" : T < ev.trop ? "apaise" : T < ev.gardes ? "inquiet" : T < ev.donne ? "triste" : T < ev.cent ? "resolu" : T < ev.sourit ? "apaise" : T < ev.cest ? "sourire" : T < ev.donne6 ? "apaise" : "sourire";
    r.badge = T >= ev.etage5 - 0.1 && T < ev.s7 + 0.4 ? "cent" : undefined;
    return r;
  }
  // scènes 8-10 : sortie de l'ascenseur, étreinte, main dans la main
  const hug = k01(T, ev.serre - 0.2, ev.serre + 0.5);
  const base = marche ? { ...marche, tete: [0, 0.2] as [number, number] } : poseEssouflle(T, g, 0.35);
  r.pose = melPose(base, poseEtreint(T, g, 1), hug);
  r.pose = { ...r.pose, tete: [lerpA(r.pose.tete?.[0] ?? 0, 0.3, hug), lerpA(r.pose.tete?.[1] ?? 0, 0.12, hug)] };
  r.emotion = T < ev.serre ? "apaise" : T < ev.honte ? "triste" : T < ev.etais ? "apaise" : "sourire";
  if (T >= ev.abonne - 0.1) {
    const main2 = k01(T, ev.et9 - 0.2, ev.et9 + 0.6);
    const base2 = marche ? { ...marche, tete: [0, 0.1] as [number, number] } : poseRegarde(T, g);
    r.pose = melPose(base2, { ...poseRegarde(T, g), brasG: { x: -0.05, z: 0.7, pli: -0.1 } }, main2);
    r.emotion = "sourire";
  }
  r.badge = T >= ev.etage8 - 0.05 && T < ev.abonne ? "cent" : undefined;
  return r;
}

// ------------------------------------------------------------------ Papa, voisine, cousin, bébé
function rolePapa(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  if (mv) return { pose: { ...a.pose, tete: [0.1, -0.05] }, emotion: "neutre" };
  const k = k01(T, ev.cet, ev.cet + 0.6);
  return { pose: { ...melPose(poseRegarde(T, g), poseFroid(T, g, 1), k), tete: [lerpA(0.0, 0.6, k01(T, ev.cet, ev.connais)), -0.06] }, emotion: T < ev.cet ? "neutre" : T < ev.connais - 0.1 ? "colere" : "sinistre", ry: lerpA(0.4, 0.2, 0.5) };
}
function roleVoisine(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  const rend = ev.s4 + 99;
  void rend;
  // l'intensité de son pouvoir : monte avec « soulève », tombe à « lâche », revient avec les pouvoirs
  const tR = ev.allume + 0.1 + 2.3 * 0.5;
  const niv = k01(T, ev.souleve - 0.3, ev.souleve + 0.9) * (1 - k01(T, ev.lacheV, ev.lacheV + 0.12)) + k01(T, tR - 0.1, tR + 0.9);
  r.pouvoir = Math.min(1, niv);
  if (mv) {
    r.pose = { ...a.pose, tete: [0, 0.0] };
    r.emotion = "neutre";
    return r;
  }
  const lacher = bosse(T, ev.lacheV - 0.05, ev.lacheV + 0.12, ev.lacheV + 1.2, ev.lacheV + 1.9);
  const base = melPose(poseRepos(T, g), poseLeve(T, g, 1), Math.min(1, niv));
  r.pose = melPose(base, poseRetient(T, g, 1), lacher);
  r.emotion = lacher > 0.2 ? "effraye" : niv > 0.4 ? "resolu" : T < ev.souleve - 0.2 ? "sourire" : "surpris";
  if (T >= ev.lacheV + 1.9 && T < tR - 0.1) r.emotion = "inquiet";
  return r;
}
function roleCousin(a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const k = cousinK(T, ev);
  const r: Retouche = { p: k.p, rx: k.rx, ry: k.ry, cape: true };
  const vol = k.mode === "vol" || k.mode === "leve";
  const dec = k01(T, ev.vole - 0.75, ev.vole + 0.15);
  if (k.mode === "vol") {
    r.pose = melPose(poseRepos(T, g), poseVol(T, g), dec);
    r.pouvoir = dec;
    r.emotion = T < ev.vole - 0.5 ? "sourire" : "resolu";
  } else if (k.mode === "chute") {
    r.pose = poseChute(T, g);
    r.emotion = "effraye";
    r.pouvoir = 0;
  } else if (k.mode === "sol") {
    r.pose = poseSonne(T, g);
    r.emotion = "surpris";
    r.pouvoir = 0;
  } else {
    r.pose = melPose(poseSonne(T, g), poseVol(T, g), k01(T, ev.allume + 0.1 + 2.3 * 0.8 + 0.8, ev.allume + 0.1 + 2.3 * 0.8 + 1.4));
    r.emotion = "surpris";
    r.pouvoir = k01(T, ev.allume + 0.1 + 2.3 * 0.8, ev.allume + 0.1 + 2.3 * 0.8 + 1.4);
  }
  void vol;
  return r;
}
function roleBebe(a: Acteur, T: number, ev: Record<string, number>): Retouche {
  return { pose: { ...a.pose, tete: [0.1 * Math.sin(T * 2), 0.0], brasG: { x: -0.3 + Math.sin(T * 4) * 0.2, z: 0.4, pli: -0.2 }, brasD: { x: -0.3 - Math.sin(T * 4) * 0.2, z: 0.4, pli: -0.2 } }, emotion: T < ev.pouvoir + 0.2 ? "curieux" : "sourire" };
}
function roleMere(a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  return { pose: { ...poseCoeur(T, g, 0.8), tete: [0.45, 0.28] }, emotion: T < ev.pouvoir ? "sourire" : "sourire" };
}

// ------------------------------------------------------------------ La foule du hall (f1…f10)
const REGARD: Record<string, number> = {};
function roleFoule(id: string, a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const r: Retouche = {};
  // la file devant la balance (scène 1-2) : ils attendent, regardent la balance
  if (T < ev.moi) {
    r.pose = mv ? a.pose : { ...poseRepos(T, g), tete: [Math.sin(T * 0.7 + g) * 0.3, 0.02] };
    r.emotion = "neutre";
    return r;
  }
  const tm = T;
  // scène 3 : la foule rit (le narrateur est à gauche : on tourne la tête vers lui)
  if (T < ev.cet + 0.4) {
    if (mv) {
      r.pose = { ...a.pose, tete: [0.0, 0.0] };
      r.emotion = "curieux";
      return r;
    }
    const rit = k01(tm, ev.rit - 0.15, ev.rit + 0.2);
    const point = bosse(tm, ev.zeroCri - 0.15, ev.zeroCri + 0.15, ev.papa - 0.2, ev.papa + 0.3);
    const dec = (g % 5) * 0.11;
    const rire = melPose(poseRepos(T, g), poseRit(T + dec, g, 1), rit);
    r.pose = melPose(rire, poseMontre(T, g, 1), point * 0.7);
    r.pose = { ...r.pose, tete: [REGARD[id] ?? 0.5, r.pose.tete?.[1] ?? 0] };
    r.emotion = rit > 0.4 ? "sourire" : "curieux";
    return r;
  }
  // papa : ils se taisent, regardent
  if (T < ev.s4 - 0.05) {
    r.pose = mv ? a.pose : { ...poseRegarde(T, g), tete: [REGARD[id] ?? 0.5, 0.0] };
    r.emotion = "neutre";
    return r;
  }
  // secousse : peur, ils se jettent à terre
  if (T < ev.arretent + 0.2) {
    const k = k01(T, ev.tremble - 0.25, ev.tremble + 0.4);
    r.pose = melPose(poseRepos(T, g), poseApeure(T, g, 1), k);
    r.emotion = T < ev.pouvoirs ? "effraye" : "inquiet";
    return r;
  }
  // pouvoirs qui reviennent : ils regardent leurs mains, puis sourient
  if (T < ev.s8 + 3.5) {
    const k = k01(T, ev.pouvoirs7 - 0.1, ev.pouvoirs7 + 0.5) * (1 - k01(T, ev.etage7b, ev.etage7b + 0.8));
    r.pose = melPose(poseRepos(T, g), poseMains(T, g, 1), k);
    r.emotion = k > 0.4 ? "surpris" : "sourire";
    return r;
  }
  // scène 9 : les voisins sortent et regardent
  r.pose = mv ? a.pose : { ...poseRegarde(T, g), tete: [-0.7, 0.0] };
  r.emotion = "apaise";
  return r;
}
Object.assign(REGARD, { f1: -0.55, f2: 0.6, f3: -0.7, f4: 0.7, f5: 0.5, f6: -0.3, f7: 0.0, f8: -0.5, f9: 0.5, f10: 0.1 });

// ------------------------------------------------------------------ Acteur tel qu'il est dessiné
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  let p: Retouche = {};
  if (id === "zero") p = roleZero(a, T, ev, mv);
  else if (id === "maman") p = roleMaman(a, T, ev, mv);
  else if (id === "papa") p = rolePapa(a, T, ev, mv);
  else if (id === "voisine") p = roleVoisine(a, T, ev, mv);
  else if (id === "cousin") p = roleCousin(a, T, ev);
  else if (id === "bebe") p = roleBebe(a, T, ev);
  else if (id === "mere0") p = roleMere(a, T, ev);
  else if (/^f\d+$/.test(id)) p = roleFoule(id, a, T, ev, mv);
  return {
    ...a,
    id,
    p: p.p ?? a.p,
    ry: p.ry ?? a.ry,
    rx: p.rx ?? a.rx,
    pose: p.pose ?? a.pose,
    emotion: p.emotion ?? a.emotion,
    sansClin: p.sansClin ?? a.sansClin,
    badge: p.badge,
    cape: p.cape,
    pouvoir: p.pouvoir,
  };
}

// ------------------------------------------------------------------ Accessoires et rendu
const Badge: React.FC<{ or: boolean }> = ({ or }) => (
  <mesh position={[0, 0.58, 0.245]} renderOrder={2}>
    <planeGeometry args={[or ? 0.62 : 0.48, or ? 0.62 : 0.48]} />
    <meshBasicMaterial map={texZero(or)} transparent toneMapped={false} />
  </mesh>
);
const Accessoires: React.FC<{ a: ActeurAff; t: Teinte; T: number }> = ({ a, t, T }) => (
  <>
    {a.badge && <Badge or={a.badge === "cent"} />}
    {a.cape && (
      <group position={[0, 0.98, -0.25]} rotation={[0.18 + Math.sin(T * 9) * 0.06 + (a.rx > 0.5 ? 0.35 : 0), 0, 0]}>
        <Bloc p={[0, -0.55, -0.06]} s={[0.9, 1.25, 0.09]} c="#D8403A" t={t} />
        <Bloc p={[0, -1.0, -0.1]} s={[0.7, 0.4, 0.07]} c="#B8302A" t={t} />
        <Bloc p={[0, 0.03, 0.1]} s={[0.96, 0.12, 0.2]} c="#FFD27A" t={t} />
      </group>
    )}
  </>
);

export const Perso: React.FC<{ a: ActeurAff; frame: number; t: Teinte; T: number }> = ({ a, frame, t, T }) => {
  const seatY = HANCHE + (a.pose.y ?? 0);
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={a.fantome ? 0.5 : 1} rx={a.rx}>
      <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires a={a} t={t} T={T} />
      </group>
    </Avatar>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
/** Les acteurs visibles de la caméra (triés du plus proche au plus lointain). */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  for (const h of data.habitants) {
    const a = acteurAff(data, h.id, T);
    if (!a || (Math.abs(a.p[2] - LOIN[2]) < 0.5 && Math.abs(a.p[0]) < 0.5) || Math.abs(a.p[1] - cam[1]) > 80) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

/** Silhouette (personnage éloigné : quelques blocs). */
export const Silh: React.FC<{ a: ActeurAff; t: Teinte }> = ({ a, t }) => {
  const e = a.echelle;
  const dy = a.pose.y ?? 0;
  return (
    <group position={a.p} rotation={[a.rx, a.ry, 0, "YXZ"]} scale={e}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={a.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={a.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={a.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={a.tenue.cheveux} t={t} />
    </group>
  );
};

export const Foule: React.FC<{ liste: Vis[]; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; nbDetail?: number; ombres?: boolean }> = ({ liste, frame, T, teinte, nbDetail = 22, ombres = true }) => (
  <>
    {liste.map(({ id, a, d }, i) => (
      <group key={id}>
        {i < nbDetail ? <Perso a={a} frame={frame} t={teinte(a.p, a)} T={T} /> : <Silh a={a} t={teinte(a.p, a)} />}
        {ombres && d < 90 && Math.abs(a.rx) < 0.3 && !a.fantome && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.echelle} o={0.34} etire={1.2} angle={-0.4} />}
      </group>
    ))}
  </>
);

void [PI, SEAT_MAMAN, SEAT_ZERO, E_COUSIN];

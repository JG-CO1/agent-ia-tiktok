/**
 * « Règle n°5 » — personnages dessinés : poignées de main de la ronde (segments de histoire.ts), Gilbert (toque, tablier), Odile (panier), le facteur (vélo, sacoche), le maire (écharpe tricolore) et sa femme (bouquet),
 * Hugo (valise, cri, banc) et maman (foulard, lettres, main dans la main), souvenirs (vélo de l'enfant, maman entourée). `acteurAff` donne l'acteur tel qu'il est dessiné : les caméras doivent viser celui-là.
 * Convention : Hugo est assis à gauche de maman (il est à sa droite), le bras droit de Hugo et le bras gauche de maman se rejoignent.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, melPose, type Pose, type Teinte, type Tenue } from "../../avatar";
import type { Emotion } from "../../textures";
import { Ombre, type DonneesConte } from "../lib";
import { borne, entre, lisse } from "../../maths";
import type { Acteur } from "../../ville/foule";
import { FIN_SOUVENIR_MAMAN, LOIN, segDe, souvenirDe, planDe, coupe, type Seg, A_GILBERT, BF, M_MW, posMain, PI, RUE_VELO } from "./histoire";
import { BouquetMain, Enveloppe, Etincelles, Foulard, PanierMain, PileLettres, ValiseMain, ValiseSol, Velo } from "./objets";
import { poseAbattu, poseAssisMains, poseBouche, poseChut, poseCraque, poseCri, poseExplique, poseFoulard, poseJoie, poseLitLettre, poseMainDansLaMain, poseRegarde, poseRepos, posePousseVelo, poseSerre, poseTendAssis, poseTientLettres, poseTientSelle, poseValise, poseVelo, yAssis } from "./poses";

const k01 = (T: number, a: number, b: number) => lisse(entre(T, a, b));
export type ActeurAff = Acteur & {
  id: string;
  /** objets propres : foulard (u), pile de lettres (n), lettre en main, valise au sol */
  foulard?: number;
  pile?: number;
  lettre?: boolean;
  /** vélo : roues (angle), mode (« roule » = en selle, « pousse » = à la main, « gare » = posé), position et lacet du vélo gare */
  velo?: { mode: "roule" | "gare"; roul: number; p?: V3; ry?: number; echelle?: number; cadre?: string };
  /** étincelles de bonheur (0 → 1) */
  joie?: number;
  /** valise à la main */
  valise?: boolean;
};

const bosse = (T: number, a: number, b: number, c: number, d: number) => k01(T, a, b) * (1 - k01(T, c, d));
const angDiff = (a: number, b: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
};
const lacetVers = (a: number, b: number, k: number) => a + angDiff(a, b) * k;

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.02 && d < 2.6;
}
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[2] - b[2]);

type Retouche = { pose?: Pose; emotion?: Emotion; ry?: number; p?: V3; foulard?: number; pile?: number; lettre?: boolean; velo?: ActeurAff["velo"]; joie?: number; sansClin?: boolean };

// ------------------------------------------------------------------ Poignée de main : pose d'un acteur dans un segment
export function poseSeg(a: Acteur, T: number, s: Seg, mv: boolean, base: Pose): Pose {
  const Te = s.fige !== undefined ? Math.min(T, s.fige) : T;
  const k = k01(T, s.t0, s.t0 + 0.32) * (1 - k01(T, s.t1 - 0.4, s.t1));
  const pomp = Math.sin(((Te - s.tp) * Math.PI * 2) / 0.66) * k01(Te, s.tp, s.tp + 0.2);
  const ser = poseSerre(Te, a.graine, 1, pomp);
  return melPose(base, ser, k);
}

/** Les habitants qui se serrent la main : la ronde, Gilbert, Odile, le maire, sa femme, le facteur. */
function roleRonde(id: string, a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const s = segDe(ev, id, T);
  const base: Pose = mv ? a.pose : poseRepos(Te0(T, ev), a.graine);
  const r: Retouche = {};
  const pl = planDe(ev);
  const gele = T >= pl.tFige && T < pl.tReprise && /^v\d+$/.test(id);
  if (s) {
    r.pose = poseSeg(a, T, s, mv, base);
    r.emotion = "sourire";
  } else {
    r.pose = base;
    r.emotion = /^v\d+$/.test(id) ? "sourire" : undefined;
  }
  if (gele) {
    r.emotion = "surpris";
    r.sansClin = true;
  }
  return r;
}
/** Temps d'animation : figé entre le silence et la reprise (la respiration s'arrête aussi). */
function Te0(T: number, ev: Record<string, number>): number {
  const pl = planDe(ev);
  return T >= pl.tFige && T < pl.tReprise ? pl.tFige : T;
}

// ------------------------------------------------------------------ Rôles nommés
function roleGilbert(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const r = roleRonde("gilbert", a, T, ev, mv);
  r.emotion = "sourire";
  // scène 3 : il tend la main à Hugo, qui ne la prend pas
  if (T >= ev.gilbert3 - 0.4 && T < ev.s6 - 0.2) {
    const k = k01(T, ev.gilbert3 - 0.25, ev.gilbert3 + 0.1) * (1 - k01(T, ev.craque + 0.5, ev.craque + 1.3));
    if (!mv) r.pose = { ...poseSerre(T, g, k, 0), brasG: { x: 0.04, z: 0.12, pli: -0.06 } };
    r.emotion = T < ev.craque ? "sourire" : T < ev.silence ? "surpris" : "inquiet";
    if (T >= ev.silence) r.pose = { ...(r.pose ?? poseRepos(Te0(T, ev), g)) };
    return r;
  }
  // scène 6 : il emmène Hugo à l'écart et lui explique, une main ouverte
  if (T >= ev.s6 - 0.2) {
    r.emotion = T < ev.partM ? "sourire" : "apaise";
    if (mv) return r;
    const k = k01(T, ev.partM + 1.2, ev.partM + 1.8) * (1 - k01(T, ev.savoir + 0.5, ev.savoir + 1.1));
    r.pose = melPose(poseRepos(T, g), poseExplique(T, g, 1), k);
    return r;
  }
  return r;
}

function roleOdile(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const r = roleRonde("odile", a, T, ev, mv);
  r.emotion = T < ev.sourit2 ? "neutre" : T < ev.finRavie ? "sourire" : T < ev.craque ? "neutre" : "inquiet";
  if (T >= ev.odile4 + 0.3 && !mv) {
    // « Pas si fort. Pas devant elle. » : le doigt sur les lèvres, puis le regard vers le banc
    const k = k01(T, ev.murmure - 0.1, ev.murmure + 0.4) * (1 - k01(T, ev.elle4 + 0.5, ev.elle4 + 1.0));
    r.pose = melPose(poseRepos(Te0(T, ev), g), poseChut(T, 1, g), k);
    r.pose = { ...r.pose, tete: [lerpA(0.15, -1.2, k01(T, ev.pas2 - 0.1, ev.devant + 0.3)), 0.06] };
    r.ry = lacetVers(PI / 2, 1.4, k01(T, ev.devant - 0.3, ev.devant + 0.3));
    r.emotion = "triste";
  }
  return r;
}
const lerpA = (a: number, b: number, k: number) => a + (b - a) * k;

function roleFacteur(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const r = roleRonde("facteur", a, T, ev, mv);
  const arrive = ev.salue + 0.1;
  const part = ev.maire + 0.9;
  const enSelle = T < arrive - 0.3 || T > part;
  const roul = T * 7;
  if (enSelle) {
    r.pose = poseVelo(roul * 0.5, 1.4);
    r.velo = { mode: "roule", roul, echelle: 1, cadre: "#E8B820" };
  } else {
    r.velo = { mode: "gare", roul: 0, p: [a.p[0] + 1.2, 0, a.p[2] + 1.0], ry: -PI / 2 + 0.25, echelle: 1, cadre: "#E8B820" };
    if (T < arrive + 0.3) r.pose = melPose(poseVelo(roul * 0.5, 1.4), mv ? a.pose : poseRepos(T, a.graine), k01(T, arrive - 0.3, arrive + 0.2));
  }
  r.emotion = "sourire";
  return r;
}

function roleMaire(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const r = roleRonde("maire", a, T, ev, mv);
  r.emotion = "sourire";
  return r;
}
function roleFemme(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const r = roleRonde("femme", a, T, ev, mv);
  r.emotion = "sourire";
  return r;
}

// ------------------------------------------------------------------ Hugo
const E_HUGO = 1;
function roleHugo(a: Acteur, T: number, ev: Record<string, number>, mv: boolean): Retouche {
  const g = a.graine;
  const e = E_HUGO;
  const r: Retouche = {};
  const marche = mv ? a.pose : null;
  const sit = k01(T, ev.pres - 0.35, ev.pres + 0.2);
  // scène 3 : il arrive avec sa valise
  if (T < ev.craque - 0.1) {
    r.pose = marche ?? poseValise(T, g);
    if (marche) r.pose = { ...r.pose, tete: [0, 0.1] };
    const regard = k01(T, ev.tend3 + 0.6, ev.enchH + 0.3);
    if (!marche) r.pose = { ...r.pose, tete: [lerpA(r.pose.tete?.[0] ?? 0, 0.55, regard), lerpA(0.08, 0.28, k01(T, ev.il, ev.il + 0.4))] };
    r.emotion = T < ev.rentre ? "neutre" : T < ev.ridicule ? "inquiet" : T < ev.maman3 ? "colere" : T < ev.gilbert3 ? "triste" : T < ev.il ? "colere" : "triste";
    return r;
  }
  // scène 4 : il craque, jette la valise, va au milieu, crie
  if (T < ev.silence) {
    const kc = k01(T, ev.alors + 0.2, ev.craque + 0.4);
    const kcri = k01(T, ev.crie - 0.15, ev.vous + 0.15);
    const base = marche ? { ...a.pose, tete: [0, 0.3] as [number, number], torse: 0.15 } : poseCraque(T, g, kc);
    r.pose = melPose(base, poseCri(T, g, 1 + 0.15 * Math.sin((T - ev.vous) * 3)), kcri * (marche ? 0 : 1));
    r.emotion = T < ev.crie ? "triste" : "colere";
    return r;
  }
  // scène 4 (suite) : le silence, il retombe
  if (T < ev.s5) {
    const k = k01(T, ev.silence + 0.1, ev.silence + 0.9);
    r.pose = melPose(poseCri(T, g, 0.9), poseAbattu(T, g, 1), k);
    r.pose = { ...r.pose, tete: [lerpA(0, 1.1, k01(T, ev.pas2 - 0.1, ev.devant + 0.5)), lerpA(0.16, 0.0, k01(T, ev.pas2 - 0.1, ev.devant + 0.5))] };
    r.emotion = T < ev.murmure ? "surpris" : "triste";
    r.ry = lacetVers(0, 0.4, 0);
    return r;
  }
  // scène 5 : il traverse la place figée jusqu'au banc, les yeux sur elle
  if (T < ev.s6 - 0.1) {
    if (marche) r.pose = { ...a.pose, tete: [0, 0.1], torse: 0.06 };
    else r.pose = melPose(poseAbattu(T, g, 0.8), poseRegarde(T, g), k01(T, ev.regarde + 0.8, ev.pardon));
    r.emotion = T < ev.regarde ? "inquiet" : T < ev.maman5 ? "triste" : "larmes";
    return r;
  }
  // scène 6 : à l'écart avec Gilbert
  if (T < ev.s7 - 0.05) {
    if (marche) r.pose = { ...a.pose, tete: [0, 0.15], torse: 0.06 };
    else r.pose = { ...poseAbattu(T, g, 1), tete: [lerpA(0.1, 0.0, k01(T, ev.savoir, ev.savoir + 0.6)), 0.14] };
    r.emotion = T < ev.pleurait ? "triste" : T < ev.savoir ? "triste" : "larmes";
    return r;
  }
  // scènes 7-9 : assis près d'elle, puis matins successifs
  const debout1 = marche ?? poseAbattu(T, g, 0.5);
  const assis = poseAssisMains(T, e, g);
  // 7 : s'assoit, tend la main
  if (T < ev.s8 + 2.4) {
    const kt = k01(T, ev.tends - 0.1, ev.tends + 0.35) * (1 - k01(T, ev.semaine - 0.3, ev.semaine + 0.3));
    const pompe = Math.sin(((T - ev.enchante7) * Math.PI * 2) / 0.66) * k01(T, ev.enchante7, ev.enchante7 + 0.2) * (1 - k01(T, ev.sourit7 + 0.5, ev.sourit7 + 0.9));
    const main = k01(T, ev.sourit7 + 0.7, ev.sourit7 + 1.1) * (1 - k01(T, ev.semaine - 0.3, ev.semaine + 0.3));
    let p = melPose(debout1, assis, sit);
    p = melPose(p, poseTendAssis(T, e, g, 1, pompe, -1), kt * (1 - main));
    p = melPose(p, poseMainDansLaMain(T, e, g, -1), main);
    // après les lettres : il la regarde les lire
    const lis = k01(T, ev.sort + 0.3, ev.sort + 1.0);
    p = melPose(p, { ...assis, tete: [-0.7, 0.1] }, lis * (1 - main));
    r.pose = p;
    r.emotion = T < ev.tends ? "triste" : T < ev.hugo + 0.8 ? "resolu" : T < ev.sourit7 ? "resolu" : "larmes";
    return r;
  }
  // 8 : un matin plus tard : il se lève, revient, se présente à nouveau
  const leve = k01(T, ev.s8 + 2.4, ev.s8 + 3.0) * (1 - k01(T, ev.et8 + 0.2, ev.et8 + 0.7));
  const serre = k01(T, ev.presente8 - 0.15, ev.presente8 + 0.25) * (1 - k01(T, ev.et8 - 0.3, ev.et8 + 0.1));
  const pompe8 = Math.sin(((T - ev.presente8 - 0.2) * Math.PI * 2) / 0.66) * k01(T, ev.presente8 + 0.2, ev.presente8 + 0.4);
  const mains = k01(T, ev.et8 + 0.6, ev.et8 + 1.1);
  let p8 = melPose(assis, melPose(marche ?? poseRegarde(T, g), poseSerre(T, g, 1, pompe8), serre), leve);
  p8 = melPose(p8, { ...poseMainDansLaMain(T, e, g, -1) }, mains);
  r.pose = p8;
  r.emotion = serre > 0.5 ? "sourire" : mains > 0.3 ? "larmes" : "apaise";
  return r;
}

// ------------------------------------------------------------------ Maman
function roleMaman(a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const e = 1;
  const r: Retouche = {};
  const u = 0.5 + 0.5 * Math.sin(T * 1.7);
  const fou = poseFoulard(T, e, g, u);
  r.foulard = u;
  // scènes 4-6 : elle plie et déplie son foulard ; elle lève les yeux sur lui (scène 5)
  if (T < ev.s7 + 0.9) {
    const reg = k01(T, ev.regarde - 0.1, ev.regarde + 0.4);
    r.pose = { ...fou, tete: [lerpA(0.1 * Math.sin(T * 0.7), 0, reg), lerpA(0.32, 0.0, reg)] };
    r.emotion = T < ev.regarde ? "apaise" : T < ev.pardon ? "inquiet" : T < ev.maman5 ? "inquiet" : "inquiet";
    if (T >= ev.s7 + 0.3) r.emotion = "curieux";
    return r;
  }
  // scène 7 : elle prend la main de Hugo, sourit, puis sort une pile de lettres de son sac
  const kt = k01(T, ev.enchante7 + 0.1, ev.enchante7 + 0.6) * (1 - k01(T, ev.semaine - 0.2, ev.semaine + 0.5));
  const pompe = Math.sin(((T - ev.enchante7) * Math.PI * 2) / 0.66) * k01(T, ev.enchante7 + 0.2, ev.enchante7 + 0.4) * (1 - k01(T, ev.sourit7 + 0.5, ev.sourit7 + 0.9));
  const main = k01(T, ev.sourit7 + 0.7, ev.sourit7 + 1.1) * (1 - k01(T, ev.semaine - 0.2, ev.semaine + 0.5));
  const lettres = k01(T, ev.sort, ev.pile + 0.2);
  const lit = k01(T, ev.relit - 0.1, ev.relit + 0.5);
  const base = poseAssisMains(T, e, g);
  let p = melPose({ ...base, tete: [0.55, 0.05] }, poseTendAssis(T, e, g, 1, pompe, 1), kt * (1 - main));
  p = melPose(p, poseMainDansLaMain(T, e, g, 1), main);
  p = melPose(p, poseTientLettres(T, e, g, 1), lettres);
  p = melPose(p, poseLitLettre(T, e, g, 1), lit);
  r.foulard = undefined;
  r.pile = lettres > 0.3 && lit < 0.4 ? 8 : lit >= 0.4 ? 7 : undefined;
  r.lettre = lit > 0.4;
  r.pose = p;
  // scène 8 : un matin plus tard, puis la main de Hugo ; scène 9 : main dans la main
  const mains = k01(T, ev.et8 + 0.6, ev.et8 + 1.1);
  const tend8 = k01(T, ev.presente8 + 0.2, ev.presente8 + 0.5) * (1 - mains);
  const pompe8 = Math.sin(((T - ev.presente8 - 0.2) * Math.PI * 2) / 0.66) * k01(T, ev.presente8 + 0.4, ev.presente8 + 0.6);
  if (T >= ev.s8 + 3.2) {
    let q = melPose(p, poseTendAssis(T, e, g, 1, pompe8, 1), tend8);
    q = melPose(q, poseMainDansLaMain(T, e, g, 1), mains);
    r.pose = q;
    r.pile = undefined;
    r.lettre = false;
  }
  r.emotion = T < ev.sourit7 ? "curieux" : T < ev.sort ? "sourire" : T < ev.relit ? "apaise" : T < ev.presente8 ? "apaise" : "sourire";
  if (T >= ev.retombe) r.emotion = "sourire";
  if (T >= ev.s9) r.emotion = "sourire";
  r.joie = bosse(T, ev.retombe - 0.1, ev.retombe + 0.4, ev.fils8 + 0.8, ev.fils8 + 1.5) * 1 + bosse(T, ev.s9 + 0.3, ev.s9 + 1.0, ev.s9 + 99, ev.s9 + 100) * 0.6;
  return r;
}

// ------------------------------------------------------------------ Souvenirs
function roleVelo(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const t0 = coupe(ev.il);
  const ph = (T - t0) * 9;
  if (id === "k_hugo") {
    // le petit Hugo roule, de plus en plus droit, bras tendus ; l'élève lâche la selle à « vélo »
    return { pose: poseVelo(ph, 1.4), emotion: T < ev.velo ? "inquiet" : "sourire", velo: { mode: "roule", roul: ph * 1.2, echelle: 0.62 * 1, cadre: "#D8504A" } };
  }
  // Gilbert jeune : il court derrière, tient la selle, puis lève les bras
  const k = k01(T, ev.velo - 0.25, ev.velo + 0.15);
  return { pose: melPose(poseTientSelle(ph), poseJoie(T, 1, g), k), emotion: T < ev.velo ? "sourire" : "sourire" };
}
function roleMamanSouvenir(id: string, a: Acteur, T: number, ev: Record<string, number>): Retouche {
  const g = a.graine;
  const t0 = coupe(ev.pleurait);
  const tf = FIN_SOUVENIR_MAMAN(ev);
  const regle = ev.alors6 - 0.1;
  if (id === "f_maman") {
    // elle pleure devant chaque visage (mains au visage), puis se détend quand on se présente à elle (un sourire de plus à chaque visite)
    const detend = k01(T, regle + 0.6, tf - 0.2);
    const pleure = 1 - k01(T, regle + 0.3, regle + 1.2);
    const mains = melPose(poseBouche(T, 1, g), poseRegarde(T, g), 1 - pleure);
    const pose = { ...mains, tete: [0.08 * Math.sin(T * 1.1), lerpA(0.2, 0.0, detend)] as [number, number] };
    return { pose: melPose(pose, poseSerre(T, g, 0.6, 0), 0), emotion: pleure > 0.5 ? "larmes" : detend < 0.4 ? "inquiet" : detend < 0.75 ? "apaise" : "sourire" };
  }
  const k = Number(id.slice(2));
  // visiteur k : se présente à son tour (poignée de main, bulle), les autres attendent
  const t1 = regle + 0.4 + k * 0.78;
  const ser = k01(T, t1 - 0.1, t1 + 0.25) * (1 - k01(T, t1 + 0.9, t1 + 1.3));
  const pompe = Math.sin(((T - t1) * Math.PI * 2) / 0.6) * k01(T, t1 + 0.15, t1 + 0.3);
  return { pose: melPose(poseRepos(T, g), poseSerre(T, g, 1, pompe), ser), emotion: "sourire" };
}

// ------------------------------------------------------------------ Acteur tel qu'il est dessiné
export function acteurAff(data: DonneesConte, id: string, T: number): ActeurAff | null {
  const a = data.acteur(id, T);
  if (!a) return null;
  const ev = data.ev;
  const mv = enMarche(data, id, T);
  let p: Retouche = {};
  if (/^v\d+$/.test(id)) p = roleRonde(id, a, T, ev, mv);
  else if (id === "gilbert") p = roleGilbert(a, T, ev, mv);
  else if (id === "odile") p = roleOdile(a, T, ev, mv);
  else if (id === "facteur") p = roleFacteur(a, T, ev, mv);
  else if (id === "maire") p = roleMaire(a, T, ev, mv);
  else if (id === "femme") p = roleFemme(a, T, ev, mv);
  else if (id === "hugo") p = roleHugo(a, T, ev, mv);
  else if (id === "maman") p = roleMaman(a, T, ev);
  else if (id === "k_hugo" || id === "k_gilbert") p = roleVelo(id, a, T, ev);
  else if (id.startsWith("f_")) p = roleMamanSouvenir(id, a, T, ev);
  return {
    ...a,
    id,
    p: p.p ?? a.p,
    ry: p.ry ?? a.ry,
    pose: p.pose ?? a.pose,
    emotion: p.emotion ?? a.emotion,
    sansClin: p.sansClin ?? a.sansClin,
    foulard: p.foulard,
    pile: p.pile,
    lettre: p.lettre,
    velo: p.velo,
    joie: p.joie,
    valise: id === "hugo" && T < ev.craque + 0.1,
  };
}

// ------------------------------------------------------------------ Accessoires et rendu
const Accessoires: React.FC<{ a: ActeurAff; t: Teinte; zone: "corps" | "tete" }> = ({ a, t, zone }) => {
  const id = a.id;
  if (zone === "tete" && (id === "gilbert" || id === "k_gilbert" || (id === "f_0"))) {
    // la toque du boulanger
    return (
      <>
        <Bloc p={[0, 0.62, 0]} s={[0.84, 0.28, 0.84]} c="#FFFFFF" t={t} />
        <Bloc p={[0, 0.9, 0]} s={[0.96, 0.34, 0.96]} c="#FFFFFF" t={t} />
        <Bloc p={[0, 1.12, 0]} s={[0.8, 0.14, 0.8]} c="#F4F4F4" t={t} />
      </>
    );
  }
  if (zone === "corps" && id === "maire") {
    // écharpe tricolore en travers de la poitrine
    return (
      <>
        {[["#2F5FD0", -0.12], ["#FFFFFF", 0.0], ["#E04040", 0.12]].map(([c, o]) => (
          <Bloc key={String(c)} p={[Number(o) * 0.5, 0.55, 0.245]} s={[0.12, 1.12, 0.03]} c={String(c)} t={t} r={[0, 0, 0.62]} />
        ))}
      </>
    );
  }
  return null;
};

export const Perso: React.FC<{ a: ActeurAff; frame: number; t: Teinte; T: number }> = ({ a, frame, t, T }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  let mainG: React.ReactNode;
  let mainD: React.ReactNode;
  if (a.id === "odile") mainG = <PanierMain />;
  if (a.id === "femme") mainG = <BouquetMain />;
  if (a.valise) mainG = <ValiseMain />;
  const seatY = HANCHE + (a.pose.y ?? 0);
  return (
    <Avatar p={a.p} ry={a.ry} pose={a.pose} tenue={a.tenue} emotion={a.emotion} frame={frame} graine={a.graine} teinte={t} echelle={a.echelle} sansClin={a.sansClin} clinRapide={a.clinRapide} opacite={a.fantome ? 0.5 : 1} rx={a.rx} mainD={mainD} mainG={mainG}>
      <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
        <Accessoires a={a} t={t} zone="corps" />
        <group position={[0, 1.0, 0]} rotation={[tang, lacet, 0, "YXZ"]}>
          <Accessoires a={a} t={t} zone="tete" />
        </group>
      </group>
      {a.foulard !== undefined && (
        <group position={[0, 1.02 + (a.pose.y ?? 0) + 0.02, 0.5]}>
          <Foulard u={a.foulard} />
        </group>
      )}
      {a.pile !== undefined && (
        <group position={[0, 1.2 + (a.pose.y ?? 0), 0.65]}>
          <PileLettres n={a.pile} />
        </group>
      )}
      {a.lettre && (
        <group position={[0, 1.55 + (a.pose.y ?? 0), 0.62]} rotation={[-0.5, 0, 0]}>
          <Enveloppe p={[0, 0, 0]} ry={0} i={3} w={0.9} />
        </group>
      )}
    </Avatar>
  );
};

export type Vis = { id: string; a: ActeurAff; d: number };
export const LOIN_Z = -420;
/** Les acteurs visibles : pendant un souvenir, seuls les acteurs du souvenir ; sinon, seulement les acteurs du présent. */
export function acteursDe(data: DonneesConte, T: number, cam: V3, portee: number): Vis[] {
  const out: Vis[] = [];
  const sv = souvenirDe(T, data.ev);
  for (const h of data.habitants) {
    const souv = h.id.startsWith("f_") || h.id.startsWith("k_");
    if (souv !== !!sv) continue;
    if (sv === "velo" && !h.id.startsWith("k_")) continue;
    if (sv === "maman" && !h.id.startsWith("f_")) continue;
    const a = acteurAff(data, h.id, T);
    if (!a || (Math.abs(a.p[2] - LOIN_Z) < 0.5 && Math.abs(a.p[0]) < 0.5)) continue;
    const d = Math.hypot(a.p[0] - cam[0], a.p[1] - cam[1], a.p[2] - cam[2]);
    if (d < portee) out.push({ id: h.id, a, d });
  }
  return out.sort((u, v) => u.d - v.d);
}

/** Silhouette (personnage éloigné : quelques blocs). */
export const Silh: React.FC<{ a: ActeurAff; t: Teinte }> = ({ a, t }) => {
  const e = a.echelle;
  const dy = a.pose.y ?? 0;
  const haut = a.pose.brasG.x < -1.2 || a.pose.brasD.x < -1.2;
  return (
    <group position={a.p} rotation={[a.rx, a.ry, 0, "YXZ"]} scale={e}>
      <Bloc p={[0, 0.5, 0]} s={[0.7, 1.0, 0.4]} c={a.tenue.bas} t={t} />
      <Bloc p={[0, 1.45 + dy, 0]} s={[0.92, 1.0, 0.46]} c={a.tenue.haut} t={t} />
      <Bloc p={[0, 2.35 + dy, 0]} s={[0.8, 0.8, 0.8]} c={a.tenue.peau} t={t} />
      <Bloc p={[0, 2.8 + dy, -0.02]} s={[0.88, 0.22, 0.88]} c={a.tenue.cheveux} t={t} />
      {haut && <Bloc p={[0, 2.6 + dy, 0.1]} s={[1.9, 0.3, 0.4]} c={a.tenue.haut} t={t} />}
    </group>
  );
};

export const Foule: React.FC<{ liste: Vis[]; frame: number; T: number; teinte: (p: V3, a: ActeurAff) => Teinte; nbDetail?: number; ombres?: boolean }> = ({ liste, frame, T, teinte, nbDetail = 22, ombres = true }) => (
  <>
    {liste.map(({ id, a, d }, i) => (
      <group key={id}>
        {i < nbDetail ? <Perso a={a} frame={frame} t={teinte(a.p, a)} T={T} /> : <Silh a={a} t={teinte(a.p, a)} />}
        {ombres && d < 80 && a.rx === 0 && !a.fantome && <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.echelle} o={0.34} etire={1.5} angle={-0.5} />}
        {a.velo && <VeloAff a={a} />}
      </group>
    ))}
  </>
);
const VeloAff: React.FC<{ a: ActeurAff }> = ({ a }) => {
  const v = a.velo!;
  if (v.mode === "gare") return <Velo p={v.p ?? a.p} ry={v.ry ?? a.ry} roul={0} echelle={v.echelle ?? 1} cadre={v.cadre} />;
  return <Velo p={a.p} ry={a.ry} roul={v.roul} pedale={v.roul * 0.5} echelle={v.echelle ?? 1} cadre={v.cadre} />;
};

void [ValiseSol, Etincelles, posePousseVelo, yAssis, A_GILBERT, BF, M_MW, posMain, RUE_VELO, LOIN, borne, dist];
export type { Tenue };

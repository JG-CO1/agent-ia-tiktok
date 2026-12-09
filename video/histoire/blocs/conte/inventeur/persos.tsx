/**
 * « Dans cette ville, TOUT existait déjà » (humour) — les personnages dessinés. `affiche` donne l'acteur tel qu'il est dessiné (pose, visage, accessoires, effets) : les caméras visent celui-là.
 * Héros (jeune, enthousiaste, blouson ORANGE, cheveux noirs en blocs, visage qui se déforme jusqu'au craquage), maire (costume violet, impassible), trois habitants très sérieux (lunettes rondes,
 * moustache, barbe), mère (sac à main, calme, ne dit rien), joueur mystérieux (casque audio, manette), passants. Visage dessiné par-dessus celui de l'avatar (bouche animée UNIQUEMENT sur les mots
 * du personnage). Aucun personnage n'est jamais figé : respiration, regards, tics, gestes. Aucun logo, aucune marque : tout est inventé.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, type Membre, type Pose, type Teinte, type Tenue } from "../../avatar";
import { Ombre } from "../lib";
import { type Bouche, type Extra, type Perso as PersoId, type Sourcils, type Yeux, texVisage } from "./toile";
import { DX } from "./monde";
import { type Def, type DonneesI, type Etat, PI, etat, parle, tEff } from "./histoire";
import {
  fen, imp, k01, saut, trembl, mix, poseDebout, poseMarche, poseCourse, poseCoursePanique, poseSprint, poseCroise, poseShrug, poseQuoi,
  poseEnthou, posePresente, poseAppuie, poseDos, poseParapluie, poseTelephone, poseBisou, poseSac, poseTremble, poseCrie, poseBanc, poseLance, poseRit, poseEpuise,
  poseSalut, poseManette, poseCourseSac, poseCiel, poseNerveux, poseChoc, poseMange, poseFrotte, posePanique,
} from "./poses";
import { Manette, Parapluie, SacAMain, Telephone } from "./objets";

export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; extras?: Extra[]; regard?: [number, number]; tic?: number };
export type Props = { parap?: number; parapC?: string; phone?: boolean; sac?: boolean; manette?: boolean };
export type Fx = { sueur?: number; etoiles?: boolean; vapeur?: number; exclam?: boolean; cheveux?: number; eclairs?: number; fumee?: number };
export type Aff = {
  id: string;
  perso: PersoId;
  sc: number;
  /** position monde */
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
};

const G = (sc: number, x: number, y: number, z: number): V3 => [sc * DX + x, y, z];
const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

// ------------------------------------------------------------------ Tenues et proportions
export const TENUES: Record<string, Tenue> = {
  heros: { genre: "figurant", peau: "#F4CDA8", haut: "#FF8A1F", bas: "#2B3A67", chaussures: "#F4F4F8", cheveux: "#101014" },
  maire: { genre: "figurant", peau: "#F0C8A6", haut: "#7B3FA8", bas: "#6A3496", chaussures: "#101014", cheveux: "#9A9AA6" },
  hab1: { genre: "figurant", peau: "#F2C9A5", haut: "#8A94A6", bas: "#3A3F55", chaussures: "#16161C", cheveux: "#6B5A48", feutre: "#33333D" },
  hab2: { genre: "figurant", peau: "#E3B089", haut: "#2FA39A", bas: "#5A4A3A", chaussures: "#2B2B33", cheveux: "#2A1D14" },
  hab3: { genre: "figurant", peau: "#D9A67C", haut: "#B5483A", bas: "#2E2A3A", chaussures: "#16161C", cheveux: "#1E1612", echarpe: "#FFD23F" },
  mere: { genre: "figurant", peau: "#F2C9A5", haut: "#E36A9B", bas: "#E36A9B", chaussures: "#7A1E34", cheveux: "#8B5A36", robe: "#E36A9B", bas2: "#F2C9A5", longs: "#8B5A36" },
  joueur: { genre: "figurant", peau: "#E6B98F", haut: "#6C5CE7", bas: "#2D3436", chaussures: "#F4F4F8", cheveux: "#2D3436" },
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
  maire: { ech: 1.04, sx: 1.14, sy: 1.0, sz: 1.1 },
  hab1: { ech: 1.0, sx: 0.86, sy: 1.14, sz: 0.86 },
  hab2: { ech: 0.98, sx: 1.22, sy: 0.94, sz: 1.14 },
  hab3: { ech: 1.02, sx: 1.0, sy: 1.02, sz: 1.0 },
  mere: { ech: 0.9, sx: 0.96, sy: 1, sz: 0.96 },
  joueur: { ech: 1.0, sx: 0.96, sy: 1.02, sz: 0.96 },
};
export const forme = (perso: string, idx = 0): Forme => (perso === "pas" ? { ech: 0.9 + (idx % 4) * 0.04, sx: 1, sy: 0.96 + (idx % 3) * 0.04, sz: 1 } : FORME[perso]);
export const hauteurTete = (a: { ech: number; sy: number }) => 2.35 * a.ech * a.sy;

// ------------------------------------------------------------------ Poses de base selon l'allure
function baseAllure(e: Etat, T: number, g: number): Pose {
  switch (e.al) {
    case "walk": return poseMarche(e.phase);
    case "run": return poseCourse(e.phase);
    case "panic": return poseCoursePanique(e.phase, T);
    case "sprint": return poseSprint(e.phase);
    default: return poseDebout(T, g);
  }
}

type Rol = { pose: Pose; face: Face; props?: Props; fx?: Fx; dy?: number; rx?: number; ryAdd?: number; tete?: [number, number]; squash?: [number, number, number] };
const MIR = (p: Pose): Pose => ({ ...p, brasG: p.brasD, brasD: p.brasG });
/** Pulsation de cri : le corps s'étire puis s'écrase en rythme. */
const pulse = (T: number, f: number, a: number): [number, number, number] => {
  const s = Math.sin(T * f);
  return [1 + a * 0.8 * s, 1 - a * s, 1 + a * 0.8 * s];
};

// ------------------------------------------------------------------ Le héros
function roleHeros(e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 0.7;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = baseAllure(e, T, g);
  const face: Face = { yeux: "grand", sourcils: "haut", bouche: "grand_sourire", regard: [0, 0] };
  const fx: Fx = {};
  const props: Props = {};
  let tete: [number, number] | undefined;
  let ryAdd = 0;
  let dy = 0;
  let squash: [number, number, number] | undefined;

  // ---------------- scène 1 : il présente le bouton
  if (T < ev.s1) {
    const marche = e.al !== "stop";
    const kRev = W(ev.revo - 0.1, ev.revo + 0.12, ev.ville1 + 0.2, ev.ville1 + 0.5);
    pose = mix(poseEnthou(T, g, 1), poseCiel(T, g, 1), kRev);
    const kApp = k01(T, ev.bouton + 0.9, ev.presse - 0.12);
    const kPress = k01(T, ev.presse - 0.1, ev.presse + 0.04) * (1 - k01(T, ev.presse + 0.22, ev.presse + 0.55));
    if (marche) {
      pose = { ...poseMarche(e.phase), torse: -0.05, brasG: mb(-2.5 + Math.sin(T * 9) * 0.3, 0.75, -0.3), brasD: mb(-2.5 - Math.sin(T * 9) * 0.3, 0.75, -0.3) };
      tete = [-0.8, 0];
    } else if (T >= ev.bouton + 0.9) {
      pose = mix(poseEnthou(T, g, 0.6), poseAppuie(T, g, kPress), kApp);
      tete = [-1.15, 0.05];
      ryAdd = 0;
    }
    // triomphe puis sourire crispé quand l'habitant répond
    const kTri = W(ev.presse + 0.3, ev.presse + 0.5, ev.ha1 - 0.25, ev.ha1 + 0.05);
    if (kTri > 0) {
      pose = mix(pose, poseCiel(T, g, 0.9), kTri);
      tete = [-1.15 * (1 - kTri) - 0.2 * kTri, -0.2 * kTri];
    }
    const nerv = k01(T, ev.ha1 - 0.1, ev.ha1 + 0.4);
    if (nerv > 0) {
      pose = mix(pose, poseNerveux(T, g, 1), nerv);
      ryAdd = -(PI / 2 - 0.1) * nerv;
      tete = [0, 0];
      face.yeux = "rond";
      face.sourcils = "inquiet";
      face.bouche = "grand_sourire";
      face.tic = Math.sin(T * 9) > 0 ? 3 : 0;
      fx.sueur = 0.7 * nerv;
    } else {
      face.yeux = T > ev.presse ? "joie" : "grand";
      if (T > ev.presse && T < ev.presse + 0.25) face.yeux = "enorme";
    }
    if (T < ev.presse - 0.05) face.regard = [e.al !== "stop" ? 0.6 : 0.5, 0];
    dy = marche ? 0 : 0;
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 2 : la porte automatique
  if (T < ev.s2) {
    const marche = e.al !== "stop";
    const kPres = W(ev.regardez - 0.2, ev.regardez + 0.05, ev.ouvre - 0.15, ev.ouvre);
    pose = mix(poseEnthou(T, g, 0.8), posePresente(T, g, 1, "G"), kPres);
    if (marche) pose = { ...poseMarche(e.phase), torse: 0.05, brasG: mb(-1.55, 0.55, -0.1), brasD: mb(0.3, 0.2, -0.2) };
    else if (T >= ev.approche) pose = mix(pose, posePresente(T, g, 1, "G"), 0.9);
    tete = [marche ? 0.1 : 0.3 * k01(T, ev.regardez, ev.regardez + 0.3), 0];
    face.yeux = "grand";
    face.regard = [0.7, 0];
    // la porte cogne l'habitant : il triomphe sans comprendre
    const kTri = W(ev.bump + 0.15, ev.bump + 0.4, ev.ha2 - 0.1, ev.ha2 + 0.15);
    if (kTri > 0) {
      pose = mix(pose, { ...poseDebout(T, g), y: 0.06 * Math.abs(Math.sin(T * 9)), brasG: mb(-2.4, 0.5, -0.4), brasD: mb(-2.4, 0.5, -0.4) }, kTri);
      face.yeux = "joie";
      face.regard = [0, 0];
      tete = [0, -0.05];
    }
    // « Même les portes maintenant ?! »
    const kMeme = k01(T, ev.ha2 + 1.2, ev.meme2 - 0.05);
    if (kMeme > 0) {
      pose = mix(pose, { ...poseShrug(T, g, 1), torse: -0.1, brasG: mb(-1.4, 0.9, -0.5), brasD: mb(-1.4, 0.9, -0.5) }, kMeme);
      ryAdd = -0.45 * kMeme;
      face.yeux = "grand";
      face.sourcils = "inquiet";
      face.bouche = "o";
      face.regard = [0, 0];
      tete = [0, -0.1];
      dy = imp(T, ev.meme2 + 0.55, 0.3) * 0.25;
      fx.sueur = 0.5 * kMeme;
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 3 : la pluie, la foudre
  if (T < ev.s3) {
    const kCiel = k01(T, ev.pluie - 0.25, ev.pluie + 0.1);
    pose = mix(poseEnthou(T, g, 1), poseCiel(T, g, 1), kCiel);
    tete = [0, -0.4 * kCiel];
    face.yeux = kCiel > 0.5 ? "joie" : "grand";
    // il reçoit la pluie : sourire figé, cheveux qui dégoulinent
    const kMouille = k01(T, ev.plui + 0.6, ev.ha3 - 0.2);
    if (T > ev.pleuvoir + 0.1) {
      pose = mix(pose, { ...poseDebout(T, g), torse: 0.05, brasG: mb(-2.5 + Math.sin(T * 6) * 0.15, 0.55, -0.2), brasD: mb(-2.5 - Math.sin(T * 6) * 0.15, 0.55, -0.2) }, 0.7);
      face.yeux = kMouille > 0.5 ? "rond" : "joie";
      face.sourcils = kMouille > 0.5 ? "inquiet" : "haut";
    }
    // la foudre : tout vibre, cheveux dressés, visage noir de suie
    const u = T - ev.eclair;
    if (u >= 0) {
      pose = poseTremble(T, g, 1.4);
      pose = { ...pose, brasG: mb(-1.6 + Math.sin(T * 60) * 0.3, 0.9, -0.3), brasD: mb(-1.6 - Math.sin(T * 60) * 0.3, 0.9, -0.3) };
      face.yeux = u < 0.18 ? "mort" : "etourdi";
      face.sourcils = "fou";
      face.bouche = "tremble";
      face.extras = u < 0.3 ? [] : ["suie"];
      fx.cheveux = Math.min(1, u * 8);
      fx.eclairs = u < 0.3 ? 1 : 0.3;
      fx.etoiles = u > 0.25;
      fx.fumee = u > 0.2 ? 1 : 0;
      tete = [Math.sin(T * 50) * 0.1, 0];
      squash = u < 0.4 ? pulse(T, 55, 0.16) : undefined;
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 4 : le sandwich, la rage
  if (T < ev.s4) {
    const kPres = W(ev.et4 - 0.1, ev.et4 + 0.1, ev.ha4 - 0.1, ev.ha4 + 0.3);
    pose = mix(poseEnthou(T, g, 0.8), posePresente(T, g, 1, "G"), k01(T, ev.sandwich - 0.1, ev.sandwich + 0.2));
    pose = mix(pose, { ...pose, torse: 0.2 }, kPres * 0.0);
    tete = [0, 0];
    // chaque ingrédient : le bras fait un petit geste
    const gst = imp(T, ev.pain, 0.3) + imp(T, ev.fromage, 0.3) + imp(T, ev.jambon, 0.3);
    pose = { ...pose, brasG: { ...pose.brasG, x: (pose.brasG.x ?? 0) - 0.25 * gst } };
    face.yeux = "grand";
    // la bouchée : il se fige, le sourire se crispe
    const kFige = k01(T, ev.mord - 0.1, ev.mord + 0.7);
    if (kFige > 0) {
      face.yeux = kFige > 0.6 ? "mifermes" : "rond";
      face.sourcils = "inquiet";
      face.bouche = kFige > 0.6 ? "bete" : "grand_sourire";
      face.tic = Math.sin(T * 14) > 0 ? 3 : 0;
      fx.sueur = 0.5 * kFige;
    }
    // la crise : « MAIS VOUS AVEZ DÉJÀ TOUT VU DANS VOTRE VIE OU QUOI ?! »
    const kR = k01(T, ev.mais4 - 0.1, ev.mais4 + 0.2);
    if (kR > 0) {
      const pc = poseCrie(T, g, 0.9);
      pose = mix(pose, { ...pc, brasG: mb(-2.2 + Math.sin(T * 29) * 0.3, 0.9, -0.5), brasD: mb(-2.2 - Math.sin(T * 29) * 0.3, 0.9, -0.5) }, kR);
      face.yeux = "enorme";
      face.sourcils = "fou";
      face.bouche = "dents";
      face.extras = ["veine", "rouge"];
      fx.vapeur = 0.9 * kR;
      fx.sueur = 0.8;
      tete = [Math.sin(T * 31) * 0.18, -0.15];
      squash = pulse(T, 21, 0.1 * kR);
      dy = Math.abs(Math.sin(T * 7)) * 0.2 * kR;
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 5 : la mère
  if (T < ev.s5) {
    const kTel = k01(T, ev.phone, ev.phone + 0.3) * (1 - k01(T, ev.mere5 - 0.25, ev.mere5 - 0.05));
    pose = mix(poseDebout(T, g), MIR(poseTelephone(T, g, 1)), kTel);
    props.phone = kTel > 0.05;
    tete = [0, 0];
    face.yeux = "grand";
    face.bouche = "sourire";
    // la mère arrive en courant : il tourne la tête, puis le corps
    const kTo = k01(T, ev.mereCourt + 0.15, ev.mere5 - 0.1);
    const kBack = k01(T, ev.tourne + 0.15, ev.meme5 - 0.04);
    ryAdd = -0.95 * kTo * (1 - kBack);
    // bisou : yeux fermés, sourire béat, une main sur la joue
    const kB = W(ev.mere5 + 0.02, ev.mere5 + 0.2, ev.ha5 - 0.2, ev.ha5 + 0.2);
    if (kB > 0) {
      pose = mix(pose, { ...poseDebout(T, g), torse: 0.04, brasG: mb(-1.2, 0.2, -2.0), brasD: mb(0.1, 0.1, -0.15) }, kB);
      face.yeux = "ferme";
      face.bouche = "grand_sourire";
      face.sourcils = "haut";
      face.extras = ["joues"];
      tete = [0, 0.1];
    }
    // chœur « on l'avait déjà » : il se fige, le sourire se fend, la sueur perle, très lentement
    const kDoute = k01(T, ev.ha5 + 0.1, ev.meme5 - 0.1);
    if (kDoute > 0 && T >= ev.ha5) {
      pose = mix(pose, { ...poseDebout(T, g), torse: 0.0, brasG: mb(0.1, 0.12, -0.2), brasD: mb(0.1, 0.12, -0.2), y: -0.03 * kDoute }, 0.9);
      face.yeux = kDoute > 0.7 ? "enorme" : "grand";
      face.sourcils = "inquiet";
      face.bouche = kDoute > 0.6 ? "grimace" : "grand_sourire";
      face.extras = kDoute > 0.5 ? ["pale"] : ["joues"];
      face.regard = [0, 0];
      fx.sueur = kDoute;
      tete = [0, 0];
    }
    // « MÊME MA MÈRE ?! » : les bras en l'air, les yeux exorbités
    const kCri = k01(T, ev.meme5 - 0.05, ev.meme5 + 0.12);
    if (kCri > 0) {
      pose = mix(pose, { ...poseCrie(T, g, 0.8), brasG: mb(-2.2 + Math.sin(T * 25) * 0.2, 0.7, -0.4), brasD: mb(-2.2 - Math.sin(T * 25) * 0.2, 0.7, -0.4) }, kCri);
      face.yeux = "enorme";
      face.sourcils = "fou";
      face.bouche = "o";
      face.extras = ["pale", "veine"];
      squash = pulse(T, 24, 0.1 * kCri);
      tete = [0, -0.1];
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 6 : le craquage
  if (T < ev.s6) {
    const kTrem = k01(T, ev.tremble, ev.tremble + 0.3);
    // montée de la tension : chaque « FiveM ! » le fait un peu plus bouillir
    const tens = (k01(T, ev.ha6a, ev.ha6a + 0.4) + k01(T, ev.ha6b, ev.ha6b + 0.4) + k01(T, ev.ha6c, ev.ha6c + 0.4)) / 3;
    const kSol = W(ev.le6 - 0.1, ev.soleil, ev.soleil + 0.7, ev.ha6a + 0.2);
    const kArb = W(ev.les6 - 0.1, ev.arbres, ev.arbres + 0.6, ev.ha6b + 0.2);
    const kAir = W(ev.air - 0.1, ev.air + 0.2, ev.respire + 0.6, ev.ha6c + 0.3);
    pose = poseEnthou(T, g, 1.2);
    pose = mix(pose, poseCiel(T, g, 1), kSol);
    pose = mix(pose, { ...poseDebout(T, g), brasG: mb(-1.6, 1.2, -0.1), brasD: mb(-2.2 + Math.sin(T * 9) * 0.2, 0.9, -0.1), torse: -0.1 }, kArb);
    // « l'air qu'on respire » : grande inspiration, poitrine gonflée
    pose = mix(pose, { ...poseDebout(T, g), torse: -0.15, tete: [0, -0.2], brasG: mb(-0.5, 1.45, -0.2), brasD: mb(-0.5, 1.45, -0.2) }, kAir);
    const insp = W(ev.air + 0.1, ev.respire + 0.1, ev.respire + 0.5, ev.respire + 0.75);
    squash = [1 + 0.1 * insp, 1 + 0.05 * insp, 1 + 0.08 * insp];
    face.yeux = tens > 0.62 ? "rond" : tens > 0.3 ? "grand" : "joie";
    face.sourcils = tens > 0.6 ? "colere" : tens > 0.3 ? "inquiet" : "haut";
    face.bouche = tens > 0.5 ? "grimace" : "grand_sourire";
    face.tic = tens > 0.3 && Math.sin(T * 17) > 0.3 ? 4 : 0;
    fx.sueur = tens;
    if (kSol > 0.1) face.yeux = "joie";
    if (kTrem > 0) {
      // il tremble : yeux énormes, bouche qui tremble, genoux qui plient, puis cri
      pose = mix(pose, poseTremble(T, g, 1), kTrem);
      face.yeux = "enorme";
      face.sourcils = "fou";
      face.bouche = "tremble";
      face.extras = ["veine"];
      face.tic = 5;
      fx.sueur = 1;
      fx.vapeur = 0.5 * kTrem;
      tete = [Math.sin(T * 45) * 0.12, 0];
      squash = pulse(T, 47, 0.07 * kTrem);
      const kCri2 = k01(T, ev.mais6 + 0.05, ev.mais6 + 0.3) * (1 - k01(T, ev.jai6 - 0.15, ev.jai6 + 0.05));
      if (kCri2 > 0) {
        pose = mix(pose, poseCrie(T, g, 1), kCri2);
        face.bouche = "dents";
        face.extras = ["veine", "rouge"];
        squash = pulse(T, 33, 0.12 * kCri2);
      }
    }
    // « J'AI INVENTÉ LE BONHEUR… » : il attrape le banc, le lève, tremble de rage, le lance
    const kG = k01(T, ev.jai6 - 0.15, ev.grab);
    if (kG > 0) {
      const kL = k01(T, ev.leve, ev.allez + 0.2);
      const kLc = k01(T, ev.lance - 0.28, ev.lance + 0.04);
      let pb = poseBanc(T, g, kL);
      if (kLc > 0) pb = mix(pb, poseLance(T, g, 1), kLc);
      pose = mix(poseTremble(T, g, 1), pb, kG);
      if (T > ev.lance + 0.15) {
        const kF = k01(T, ev.lance + 0.15, ev.lance + 0.45);
        pose = mix(pose, poseCrie(T, g, 1.1), kF);
      }
      face.yeux = "enorme";
      face.sourcils = "fou";
      face.bouche = "dents";
      face.extras = ["veine", "rouge"];
      face.tic = 5;
      fx.vapeur = 1;
      fx.sueur = 1;
      tete = [Math.sin(T * 40) * 0.14, 0.05 * (1 - kL) - 0.15 * kL];
      squash = pulse(T, 26, 0.12);
      dy = Math.abs(Math.sin(T * 11)) * 0.12;
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 7 : exténué, atterré
  if (T < ev.s7) {
    const u = T - ev.s6;
    pose = poseEpuise(T, g, 1);
    tete = [0, 0.2];
    face.yeux = "mifermes";
    face.sourcils = "triste";
    face.bouche = "bete";
    face.regard = [0, 0.4];
    fx.sueur = 0.6;
    fx.vapeur = Math.max(0, 0.6 - u * 0.1);
    face.extras = ["rouge"];
    const kQ = W(ev.quoiencore - 0.1, ev.quoiencore + 0.1, ev.quoiencore + 0.95, ev.quoiencore + 1.4);
    if (kQ > 0) {
      pose = mix(pose, { ...poseCrie(T, g, 0.7), brasG: mb(-2.0 + Math.sin(T * 25) * 0.2, 0.7, -0.5), brasD: mb(-2.0 - Math.sin(T * 25) * 0.2, 0.7, -0.5) }, kQ);
      face.yeux = "enorme";
      face.sourcils = "fou";
      face.bouche = "dents";
      face.extras = ["veine", "rouge"];
      tete = [0, -0.1];
      squash = pulse(T, 28, 0.08 * kQ);
    }
    // il comprend petit à petit : les yeux s'écarquillent, il se redresse, mâchoire qui tombe
    const kC = k01(T, ev.tu7 - 0.05, ev.nouvelle + 0.1);
    if (kC > 0) {
      pose = mix(pose, { ...poseDebout(T, g), torse: 0.02, brasG: mb(0.05, 0.1, -0.15), brasD: mb(0.05, 0.1, -0.15) }, kC);
      face.yeux = kC > 0.55 ? "enorme" : "grand";
      face.sourcils = "inquiet";
      face.bouche = kC > 0.8 ? "o" : "droite";
      face.extras = ["pale"];
      face.regard = [0, 0];
      tete = [0, 0];
      fx.sueur = 1;
    }
    // le dos qui se voûte : fin de l'illusion
    const kS = k01(T, ev.attraction + 0.2, ev.s7 - 0.4);
    if (kS > 0) {
      pose = mix(pose, poseEpuise(T, g, 1.1), kS);
      face.yeux = kS > 0.5 ? "mort" : face.yeux;
      face.bouche = "bete";
      tete = [0, 0.25 * kS];
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
  // ---------------- scène 8 : mécanique, puis le cri final
  {
    pose = poseEpuise(T, g, 1);
    tete = [0, 0.18];
    face.yeux = "mifermes";
    face.sourcils = "plat";
    face.bouche = "droite";
    face.regard = [0, 0.3];
    // il suit le joueur du regard, lentement, comme un automate
    tete = [-0.5 * k01(T, ev.pnj, ev.pnj + 0.6) * (1 - k01(T, ev.salut + 0.5, ev.salut + 1.0)), 0.18];
    // « On l'avait déjà sur FiveM… » : voix blanche, regard vide, mouvements saccadés
    const kM = W(ev.on8 - 0.4, ev.on8 - 0.1, ev.five8 + 0.9, ev.five8 + 1.2);
    if (kM > 0) {
      face.yeux = "mort";
      tete = [Math.floor(T * 3) % 2 ? 0.08 : -0.08, 0.1];
      pose = mix(pose, { ...poseDebout(T, g), torse: 0.0, brasG: mb(0.1, 0.1, -0.1), brasD: mb(0.1, 0.1, -0.1) }, kM * 0.6);
    }
    // les rires : son œil tressaute, les épaules montent, la tension grimpe
    const kT = k01(T, ev.rit + 0.4, ev.aah - 0.05);
    if (kT > 0) {
      pose = mix(pose, poseTremble(T, g, 0.55), kT);
      face.tic = Math.sin(T * 23) > 0 ? 4 : 0;
      face.extras = ["rouge"];
      face.sourcils = "colere";
      fx.sueur = kT;
      fx.vapeur = 0.8 * kT;
      face.yeux = kT > 0.5 ? "furie" : face.yeux;
    }
    // AAAAAAH !
    const kA = k01(T, ev.aah - 0.04, ev.aah + 0.1);
    if (kA > 0) {
      pose = mix(pose, poseCrie(T, g, 1.2), kA);
      face.yeux = "enorme";
      face.sourcils = "fou";
      face.bouche = "dents";
      face.extras = ["veine", "rouge", "larme"];
      fx.vapeur = 1;
      fx.sueur = 1;
      tete = [Math.sin(T * 41) * 0.22, -0.3];
      squash = pulse(T, 30, 0.16);
      dy = Math.abs(Math.sin(T * 13)) * 0.15;
    }
    return { pose, face, props, fx, dy, ryAdd, tete, squash };
  }
}

// ------------------------------------------------------------------ Le maire (impassible)
function roleMaire(e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 3.1;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = poseDos(T, g, 1);
  const face: Face = { yeux: "mifermes", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  const fx: Fx = {};
  let tete: [number, number] | undefined = [Math.sin(T * 0.7) * 0.04, 0];
  let squash: [number, number, number] | undefined;
  // « notre nouvelle attraction » : il désigne le panneau d'un geste calme
  const kG = W(ev.nouvelle - 0.15, ev.nouvelle + 0.1, ev.attraction + 0.9, ev.attraction + 1.3);
  if (kG > 0) {
    pose = mix(pose, { ...poseDebout(T, g), brasG: mb(-0.4, 1.75, -0.1), brasD: mb(0.05, 0.12, -0.15) }, kG);
    tete = [0, -0.1 * kG];
  }
  // « Tu lui présentes une invention… » : il explique, la paume ouverte
  const kE = W(ev.tu8 - 0.1, ev.presentes - 0.1, ev.fou8 + 0.3, ev.fou8 + 0.6);
  if (kE > 0) {
    pose = mix(pose, posePresente(T, g, 1, "D"), kE);
    tete = [0.15 * kE, 0];
  }
  // il rit (presque) en silence, plié, puis s'immobilise net au cri
  const kR = W(ev.rit + 0.05, ev.rit + 0.3, ev.rienRit - 0.15, ev.rienRit + 0.05);
  if (kR > 0) {
    pose = mix(pose, poseRit(T, g, 1), kR);
    face.yeux = "joie";
    face.bouche = "rire";
    face.sourcils = "haut";
  }
  if (T >= ev.aah - 0.04) {
    pose = mix(pose, poseChoc(T, g, 0.5), 0.8);
    face.yeux = "grand";
    face.bouche = "o";
    face.sourcils = "inquiet";
  }
  if (T < ev.s7 && T >= ev.s6) {
    // blasé : un seul haussement de sourcil quand le héros demande « quoi encore ? »
    if (T > ev.quoiencore + 1.0 && T < ev.quoiencore + 1.6) face.sourcils = "un_haut";
  }
  fx.sueur = 0;
  void e;
  return { pose, face, fx, tete, squash };
}

// ------------------------------------------------------------------ Les habitants très sérieux
function roleHab(n: 1 | 2 | 3, d: DonneesI, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 1.3 + n * 2.1;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = e.al !== "stop" ? baseAllure(e, T, g) : poseDos(T, g, 1);
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: "droite", regard: [0, 0] };
  const fx: Fx = {};
  const props: Props = {};
  let tete: [number, number] | undefined = [Math.sin(T * 0.8 + n) * 0.05, 0];
  let rx = 0;
  let ryAdd = 0;
  let dy = 0;
  let squash: [number, number, number] | undefined;
  const sc = e.sc;
  const pr = (id: number) => parle(d, `hab${id}`, T);
  void pr;

  if (sc === 0 && n === 1) {
    // le clapotis de la foule : regard impassible, tourné vers le canapé
    face.regard = [0.4, 0];
    face.yeux = "normal";
    tete = [0.12 + Math.sin(T * 0.9) * 0.05, 0];
  }
  // ---------------- scène 2 : la porte cogne l'habitant n°2
  if (sc === 1 && n === 2) {
    if (T < ev.bump) {
      face.yeux = "normal";
      tete = [Math.sin(T * 0.8) * 0.06, 0];
    } else if (e.al !== "stop") {
      const u = (T - ev.bump) / 0.72;
      pose = { ...poseChoc(T, g, 1), brasG: mb(-2.4 + Math.sin(T * 30) * 0.2, 0.9, -0.1), brasD: mb(-2.4 - Math.sin(T * 30) * 0.2, 0.9, -0.1) };
      rx = 0.55 * Math.sin(Math.min(1, u) * PI * 0.9);
      face.yeux = "grand";
      face.sourcils = "haut";
      face.bouche = "o";
      squash = [1.0 - 0.1 * Math.sin(u * PI), 1 + 0.18 * Math.sin(u * PI), 1.0];
    } else {
      const k = k01(T, ev.bump + 0.72, ev.bump + 1.0);
      pose = mix(poseDos(T, g, 1), poseFrotte(T, g, 1), k);
      face.yeux = "mifermes";
      face.sourcils = "plat";
      face.bouche = "grimace";
      face.extras = ["rouge"];
      tete = [0.1, 0.05];
      ryAdd = 0.0;
    }
  }
  // ---------------- scène 3 : parapluies
  if (sc === 2) {
    const t0 = n === 1 ? ev.parap1 : n === 2 ? ev.parap2 : ev.parap3;
    const u = T - t0;
    const ouv = u < 0 ? 0 : u < 0.12 ? (u / 0.12) * 1.3 : u < 0.3 ? 1.3 - ((u - 0.12) / 0.18) * 0.3 : 1;
    const kP = k01(T, t0 - 0.12, t0 + 0.1);
    const mouille = k01(T, ev.plui + 0.15, t0);
    pose = mix(pose, poseParapluie(T, g, 1), kP);
    props.parap = ouv;
    props.parapC = n === 1 ? "#FFC21E" : n === 2 ? "#E8433A" : "#2FA6E8";
    face.yeux = u < 0 && mouille > 0.3 ? "mifermes" : "normal";
    face.sourcils = u < 0 && mouille > 0.3 ? "colere" : "plat";
    face.bouche = u < 0 && mouille > 0.3 ? "grimace" : "droite";
    fx.sueur = 0;
    tete = [n === 2 ? -0.1 : 0.1, u < 0 ? 0.1 : 0];
    // le chœur répond au héros, stoïque, la tête tournée vers lui
    if (T > ev.ha3) tete = [n === 2 ? -0.35 : n === 1 ? 0.3 : 0.2, 0];
  }
  // ---------------- scène 4 : le n°3 croque le sandwich
  if (sc === 3 && n === 3) {
    const kPen = W(ev.mord - 0.55, ev.mord - 0.1, ev.mord + 0.15, ev.mord + 0.55);
    pose = mix(poseDos(T, g, 1), { ...poseDebout(T, g), torse: 0.7, brasG: mb(0.2, 0.1, -0.2), brasD: mb(0.2, 0.1, -0.2), jambeG: mb(0.15, 0.1, 0.0), jambeD: mb(0.15, 0.1, 0.0) }, kPen);
    tete = [0, 0.25 * kPen];
    face.yeux = "rond";
    face.bouche = kPen > 0.3 && T < ev.mord ? "o" : "mange";
    face.regard = [-0.5, 0.3];
    if (T > ev.mord + 0.5) {
      face.yeux = "normal";
      face.regard = [0, 0];
    }
    if (T > ev.mord) fx.sueur = 0;
    // il mâche pendant toute la dispute, impassible
    squash = T > ev.mord + 0.1 ? [1, 1 + 0.015 * Math.sin(T * 12), 1] : undefined;
  }
  if (sc === 3 && n !== 3) {
    face.regard = [0.3, 0];
    tete = [n === 1 ? 0.3 : 0.4, 0];
  }
  // ---------------- scène 5 : la rue, face à la mère
  if (sc === 4) {
    tete = [n === 1 ? -0.2 : n === 2 ? 0.15 : -0.3, 0];
    if (T > ev.ha5 - 0.3) {
      // chœur : ils fixent le héros sans ciller
      face.yeux = "normal";
      tete = [n === 1 ? -0.25 : 0.2, 0];
    }
  }
  // ---------------- scène 6 : le parc
  if (sc === 5) {
    tete = [n === 1 ? 0.3 : n === 2 ? -0.35 : 0.5, 0];
    const kP = k01(T, ev.mais6 - 0.2, ev.mais6 + 0.2);
    if (kP > 0) {
      // ils reculent d'un pas, toujours aussi sérieux
      pose = mix(pose, { ...poseDos(T, g, 1), torse: -0.08 }, kP);
      tete = [n === 1 ? 0.25 : -0.25, 0];
      face.yeux = "grand";
      face.sourcils = "inquiet";
      face.bouche = "droite";
    }
    // « FiveM ! » : sérieux total
    if (T > ev.ha6a - 0.1 && T < ev.ha6a + 1.5 && n === 1) tete = [-0.15, 0];
  }
  // ---------------- scènes 7 et 8 : la place
  if (sc === 6) {
    tete = [n === 3 ? 0.45 : n === 1 ? -0.3 : -0.4, 0];
    face.regard = [n === 3 ? 0.5 : -0.5, 0];
    const kR = W(ev.rit + 0.05 + n * 0.12, ev.rit + 0.35 + n * 0.1, ev.rienRit - 0.15, ev.rienRit + 0.05);
    if (kR > 0) {
      pose = mix(pose, poseRit(T, g + n, 1), kR);
      face.yeux = "joie";
      face.bouche = "rire";
      face.sourcils = "haut";
      tete = [0, -0.2];
    }
    if (T >= ev.aah - 0.04) {
      const kS = k01(T, ev.aah - 0.04, ev.aah + 0.1);
      pose = mix(pose, poseChoc(T, g, 0.6), kS);
      face.yeux = "grand";
      face.bouche = "o";
      face.sourcils = "inquiet";
      tete = [0, -0.1];
    }
  }
  void squash;
  return { pose, face, props, fx, tete, rx, ryAdd, dy, squash };
}

// ------------------------------------------------------------------ La mère (calme, silencieuse)
function roleMere(e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 5.2;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose: Pose;
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: "sourire", regard: [0, 0] };
  const props: Props = { sac: true };
  const fx: Fx = {};
  let tete: [number, number] | undefined = [0, 0];
  let dy = 0;
  if (e.al !== "stop") {
    pose = poseCourseSac(e.phase);
    face.bouche = "sourire";
    tete = [0.1, 0];
    return { pose, face, props, fx, tete, dy };
  }
  pose = poseSac(T, g, 1);
  // bisou : sur la pointe des pieds, la tête penchée vers sa joue
  const kB = W(ev.mere5 - 0.08, ev.mere5 + 0.1, ev.mere5 + 0.55, ev.mere5 + 0.95);
  if (kB > 0) {
    pose = mix(pose, poseBisou(T, g, 1), kB);
    tete = [0.95 * kB, 0.05];
    face.bouche = "bisou";
    face.yeux = "ferme";
    dy = 0.14 * kB;
  } else if (T > ev.mere5) {
    // ensuite : elle sourit à la caméra, sans un mot
    face.yeux = T > ev.ha5 ? "normal" : "joie";
    tete = [0.12 * Math.sin(T * 0.8), 0];
    if (T > ev.ha5 + 0.2) tete = [0.25 * k01(T, ev.ha5, ev.ha5 + 0.5), 0];
  }
  return { pose, face, props, fx, tete, dy };
}

// ------------------------------------------------------------------ Le joueur mystérieux
function roleJoueur(e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 6.6;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = e.al !== "stop" ? baseAllure(e, T, g) : poseManette(T, g, 1);
  const face: Face = { yeux: "grand", sourcils: "haut", bouche: "sourire", regard: [0, 0] };
  const props: Props = { manette: true };
  const fx: Fx = {};
  let tete: [number, number] | undefined = [0, 0];
  let dy = 0;
  if (e.al !== "stop") {
    pose = { ...poseMarche(e.phase), brasD: mb(-0.8, 0.12, -1.55), brasG: mb(-0.8, 0.12, -1.55) };
    tete = [Math.sin(T * 3) * 0.2, 0];
    return { pose, face, props, fx, tete, dy };
  }
  // il observe le héros : tête qui penche, curieux
  tete = [-0.45 * k01(T, ev.pnj - 0.4, ev.pnj + 0.1) * (1 - k01(T, ev.fait8, ev.fait8 + 0.3)) + Math.sin(T * 1.6) * 0.06, 0.05 + 0.1 * Math.sin(T * 1.1)];
  face.bouche = T > ev.incroyable ? "grand_sourire" : "sourire";
  // « Salut ! J'ai inventé une nouvelle idée ! » : il salue joyeusement
  const kS = W(ev.salut - 0.15, ev.salut + 0.1, ev.idee + 0.6, ev.idee + 0.95);
  if (kS > 0) {
    pose = mix(pose, poseSalut(T, g, 1), kS);
    props.manette = false;
    tete = [-0.1, -0.05];
    face.bouche = "grand_sourire";
  }
  // fou rire
  const kR = W(ev.rit - 0.1, ev.rit + 0.2, ev.rienRit - 0.25, ev.rienRit + 0.02);
  if (kR > 0) {
    pose = mix(pose, poseRit(T, g, 1), kR * (T < ev.excellent - 0.1 ? 1 : 0.55));
    face.yeux = "joie";
    face.bouche = "rire";
    tete = [-0.1, -0.2];
  }
  if (T >= ev.aah - 0.04) {
    const kA = k01(T, ev.aah - 0.04, ev.aah + 0.1);
    pose = mix(pose, poseChoc(T, g, 0.7), kA);
    face.yeux = "grand";
    face.bouche = "o";
    dy = 0.1 * kA;
    tete = [-0.3, 0];
  }
  return { pose, face, props, fx, tete, dy };
}

// ------------------------------------------------------------------ Les passants
function rolePas(id: string, idx: number, e: Etat, T: number, ev: Record<string, number>): Rol {
  const g = 11 + idx * 1.7;
  const W = (a: number, b: number, c: number, dd: number) => fen(T, a, b, c, dd);
  let pose = poseDebout(T, g);
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: idx % 2 ? "sourire" : "droite", regard: [0, 0] };
  const props: Props = {};
  const fx: Fx = {};
  let tete: [number, number] | undefined = [Math.sin(T * 1.1 + idx) * 0.12, 0];
  const bouche = (k: number) => ({ ...poseDebout(T, g), brasD: mb(-2.0 * k, -0.1, -2.3 * k), brasG: mb(-0.1, 0.1, -0.1) });
  const applaud = (k: number): Pose => ({ ...poseDebout(T, g), brasG: mb(-1.0 * k, 0.25 * k + Math.abs(Math.sin(T * 14)) * 0.18 * k, -1.55 * k), brasD: mb(-1.0 * k, 0.25 * k + Math.abs(Math.sin(T * 14)) * 0.18 * k, -1.55 * k) });
  void e;
  const sc = e.sc;
  if (sc === 0) {
    // ils applaudissent le canapé
    const k = k01(T, ev.canape + 0.25 + idx * 0.07, ev.canape + 0.5 + idx * 0.07);
    pose = mix(poseDebout(T, g), applaud(1), k);
    face.yeux = k > 0.3 ? "joie" : "normal";
    face.bouche = k > 0.3 ? "grand_sourire" : face.bouche;
    face.sourcils = k > 0.3 ? "haut" : "plat";
    // la foule reste impassible quand l'habitant répond
    if (T > ev.ha1) {
      pose = poseDos(T, g, 1);
      face.yeux = "normal";
      face.bouche = "droite";
      face.sourcils = "plat";
    }
  } else if (sc === 1) {
    const k = k01(T, ev.bump + 0.1, ev.bump + 0.3) * (1 - k01(T, ev.ha2 + 0.5, ev.ha2 + 0.9));
    pose = mix(poseDebout(T, g), bouche(1), k);
    face.yeux = k > 0.4 ? "grand" : "normal";
    face.bouche = k > 0.4 ? "o" : face.bouche;
    tete = [idx % 2 ? -0.3 : 0.3, 0];
  } else if (sc === 2) {
    const t0 = ev.parap2 + 0.5 + idx * 0.1;
    const u = T - t0;
    const ouv = u < 0 ? 0 : u < 0.12 ? (u / 0.12) * 1.3 : u < 0.3 ? 1.3 - ((u - 0.12) / 0.18) * 0.3 : 1;
    pose = mix(poseDebout(T, g), poseParapluie(T, g, 1), k01(T, t0 - 0.12, t0 + 0.1));
    props.parap = ouv;
    props.parapC = idx % 2 ? "#8E44AD" : "#1ABC9C";
    tete = [0.2, 0];
  } else if (sc === 3) {
    const k = k01(T, ev.mord, ev.mord + 0.25) * (1 - k01(T, ev.mais4 - 0.1, ev.mais4 + 0.2));
    pose = mix(poseDebout(T, g), bouche(1), k);
    face.yeux = k > 0.4 ? "grand" : "normal";
    face.bouche = k > 0.4 ? "o" : face.bouche;
    tete = [idx % 2 ? -0.3 : 0.3, 0];
  } else if (sc === 4) {
    const k = k01(T, ev.mere5 + 0.1, ev.mere5 + 0.4);
    pose = mix(poseDebout(T, g), poseNerveux(T, g, 1), k);
    face.yeux = k > 0.4 ? "joie" : "normal";
    face.bouche = k > 0.4 ? "grand_sourire" : face.bouche;
    face.extras = k > 0.4 ? ["joues"] : [];
    tete = [-0.3, 0];
    if (T > ev.ha5) {
      pose = poseDos(T, g, 1);
      face.yeux = "normal";
      face.bouche = "droite";
      face.extras = [];
    }
  } else if (sc === 5) {
    const k = k01(T, ev.mais6 - 0.1, ev.mais6 + 0.25);
    pose = mix(poseDebout(T, g), bouche(1), k);
    face.yeux = k > 0.4 ? "grand" : "normal";
    face.bouche = k > 0.4 ? "o" : face.bouche;
    tete = [idx % 2 ? -0.4 : 0.4, 0];
  }
  return { pose, face, props, fx, tete };
}

// ------------------------------------------------------------------ Affichage
export function affiche(d: DonneesI, def: Def, Treel: number): Aff | null {
  const ev = d.ev;
  const T = tEff(ev, Treel);
  const e = etat(def, T);
  if (!e) return null;
  const f = forme(def.perso, def.idx ?? 0);
  const tenue = def.perso === "pas" ? tenuePas(def.idx ?? 0) : TENUES[def.perso];
  let r: Rol;
  switch (def.perso) {
    case "heros": r = roleHeros(e, T, ev); break;
    case "maire": r = roleMaire(e, T, ev); break;
    case "hab1": r = roleHab(1, d, e, T, ev); break;
    case "hab2": r = roleHab(2, d, e, T, ev); break;
    case "hab3": r = roleHab(3, d, e, T, ev); break;
    case "mere": r = roleMere(e, T, ev); break;
    case "joueur": r = roleJoueur(e, T, ev); break;
    default: r = rolePas(def.id, def.idx ?? 0, e, T, ev);
  }
  const pose: Pose = { ...r.pose, tete: r.tete ?? r.pose.tete ?? [0, 0] };
  // pop : apparition en s'étirant
  let sxx = 1;
  let syy = 1;
  if (e.pop < 0.35) {
    const u = e.pop / 0.35;
    sxx = 0.5 + 0.5 * Math.min(1, u * 1.4) + 0.25 * Math.sin(u * PI);
    syy = u < 0.5 ? 0.3 + 1.6 * u : 1.1 - 0.1 * (u - 0.5) * 2;
  }
  const sq = r.squash;
  const ouv = def.id === "heros" && (T >= d.ev.cri + 0.02 && T < d.ev.s6) || T >= d.ev.aah + 0.1 ? 3 : parle(d, def.id, T);
  const base = G(e.sc, e.p[0], e.p[1], e.p[2]);
  return {
    id: def.id,
    perso: def.perso === "pas" ? "pas" : (def.perso as PersoId),
    sc: e.sc,
    p: base,
    ry: e.ry + (r.ryAdd ?? 0),
    ech: f.ech,
    sx: f.sx * sxx * (sq ? sq[0] : 1),
    sy: f.sy * syy * (sq ? sq[1] : 1),
    sz: f.sz * (sq ? sq[2] : 1),
    dy: r.dy ?? 0,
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
  };
}
export const toutes = (d: DonneesI, T: number): Aff[] => d.defs.map((df) => affiche(d, df, T)).filter((a): a is Aff => !!a);
export const trouve = (d: DonneesI, id: string, T: number): Aff | null => {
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
import * as THREE from "three";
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
const Accessoires: React.FC<{ a: Aff; t: Teinte; zone: "corps" | "tete"; T: number }> = ({ a, t, zone, T }) => {
  const p = a.perso;
  if (zone === "tete") {
    if (p === "heros") {
      const k = a.fx.cheveux ?? 0;
      return (
        <>
          {/* frange en blocs noirs */}
          <Bloc p={[0.0, 0.84, 0.3]} s={[0.84, 0.14, 0.3]} c="#101014" t={t} />
          {k > 0.02 &&
            [[-0.3, -0.25], [0, -0.3], [0.3, -0.25], [-0.32, 0.05], [0, 0.0], [0.32, 0.05], [-0.28, 0.3], [0.05, 0.3], [0.3, 0.28]].map(([x, z], i) => {
              const hh = (0.5 + (i % 3) * 0.28) * k;
              return <Bloc key={i} p={[x, 0.88 + hh / 2, z]} s={[0.2, hh, 0.2]} c="#101014" t={t} r={[Math.sin(T * 40 + i) * 0.08 * k, 0, Math.sin(T * 37 + i * 2) * 0.1 * k]} />;
            })}
        </>
      );
    }
    if (p === "joueur")
      return (
        <>
          <Bloc p={[0, 0.9, 0]} s={[0.92, 0.12, 0.28]} c="#2B2B33" t={t} />
          <Bloc p={[0.5, 0.42, 0]} s={[0.16, 0.4, 0.42]} c="#2B2B33" t={t} />
          <Bloc p={[-0.5, 0.42, 0]} s={[0.16, 0.4, 0.42]} c="#2B2B33" t={t} />
          <Bloc p={[0.5, 0.42, 0.0]} s={[0.1, 0.3, 0.3]} c="#7FD0FF" t={t} brut />
          <Bloc p={[-0.5, 0.42, 0.0]} s={[0.1, 0.3, 0.3]} c="#7FD0FF" t={t} brut />
          <Bloc p={[0.4, 0.14, 0.38]} s={[0.05, 0.05, 0.46]} c="#2B2B33" t={t} r={[0, 0.6, 0]} />
          <Bloc p={[0.24, 0.12, 0.6]} s={[0.12, 0.12, 0.12]} c="#FF5A4A" t={t} brut />
        </>
      );
    if (p === "maire")
      return (
        <>
          <Bloc p={[0, 0.82, 0.0]} s={[0.84, 0.1, 0.84]} c="#9A9AA6" t={t} />
        </>
      );
    return null;
  }
  // corps
  if (p === "heros")
    return (
      <>
        <Bloc p={[0, 0.6, 0.245]} s={[0.07, 1.0, 0.03]} c="#FFE3C0" t={t} />
        <Bloc p={[-0.28, 0.25, 0.25]} s={[0.26, 0.2, 0.04]} c="#E86F0E" t={t} />
        <Bloc p={[0.28, 0.25, 0.25]} s={[0.26, 0.2, 0.04]} c="#E86F0E" t={t} />
        <Bloc p={[0, 1.0, 0.1]} s={[0.62, 0.14, 0.34]} c="#E86F0E" t={t} />
      </>
    );
  if (p === "maire")
    return (
      <>
        <Bloc p={[0, 0.65, 0.245]} s={[0.34, 0.74, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[0, 0.58, 0.26]} s={[0.09, 0.6, 0.03]} c="#F4C20D" t={t} />
        <Bloc p={[0, 0.96, 0.26]} s={[0.22, 0.1, 0.04]} c="#F4C20D" t={t} />
        <Bloc p={[-0.28, 0.4, 0.26]} s={[0.17, 0.17, 0.04]} c="#F4C20D" t={t} />
        <Bloc p={[0.0, 0.3, 0.26]} s={[0.04, 0.04, 0.03]} c="#F4C20D" t={t} />
      </>
    );
  if (p === "hab1")
    return (
      <>
        <Bloc p={[0, 0.5, 0.245]} s={[0.05, 0.95, 0.03]} c="#5C6578" t={t} />
        {[0.8, 0.5, 0.2].map((y) => (
          <Bloc key={y} p={[0.1, y, 0.26]} s={[0.07, 0.07, 0.03]} c="#2B2F3A" t={t} />
        ))}
      </>
    );
  if (p === "hab2")
    return (
      <>
        <Bloc p={[0, 0.55, 0.245]} s={[0.5, 0.7, 0.03]} c="#FFE9B8" t={t} />
        <Bloc p={[0, 0.9, 0.25]} s={[0.46, 0.08, 0.03]} c="#C98A3E" t={t} />
        {[0.7, 0.5, 0.3].map((y) => (
          <Bloc key={y} p={[0, y, 0.265]} s={[0.07, 0.07, 0.03]} c="#7A5A1E" t={t} />
        ))}
      </>
    );
  if (p === "hab3")
    return (
      <>
        <Bloc p={[0.0, 0.1, 0.25]} s={[0.9, 0.12, 0.04]} c="#7A2E24" t={t} />
        <Bloc p={[0.25, 0.55, 0.25]} s={[0.2, 0.22, 0.03]} c="#9A3B2E" t={t} />
      </>
    );
  if (p === "mere")
    return (
      <>
        <Bloc p={[0, 0.8, 0.245]} s={[0.4, 0.2, 0.03]} c="#FFFFFF" t={t} />
        <Bloc p={[0, 0.45, 0.26]} s={[0.12, 0.12, 0.03]} c="#F4C20D" t={t} />
        <Bloc p={[0, 0.0, 0.0]} s={[0.98, 0.14, 0.58]} c="#C4467A" t={t} />
      </>
    );
  if (p === "joueur")
    return (
      <>
        <Bloc p={[0, 0.15, 0.255]} s={[0.55, 0.28, 0.04]} c="#5547C9" t={t} />
        <Bloc p={[-0.12, 1.0, 0.2]} s={[0.04, 0.4, 0.04]} c="#E8E6FF" t={t} r={[0, 0, 0.12]} />
        <Bloc p={[0.12, 1.0, 0.2]} s={[0.04, 0.4, 0.04]} c="#E8E6FF" t={t} r={[0, 0, -0.12]} />
        <Bloc p={[0, 0.65, 0.255]} s={[0.3, 0.3, 0.03]} c="#FFD23F" t={t} />
      </>
    );
  return null;
};

/** Visage dessiné par-dessus celui de l'avatar. */
const Visage: React.FC<{ a: Aff; clin: boolean }> = ({ a, clin }) => {
  const f = a.face;
  const perso: PersoId = a.perso;
  const tex = texVisage({ perso, peau: a.tenue.peau, yeux: f.yeux, regard: f.regard ? [Math.round(f.regard[0] * 4) / 4, Math.round(f.regard[1] * 4) / 4] : [0, 0], sourcils: f.sourcils, bouche: f.bouche, ouv: a.ouv, extras: f.extras, clin, tic: f.tic ?? 0 });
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
  const clin = a.face.yeux !== "mort" && (frame + a.graine * 37) % 104 > 99;
  const pr = a.props;
  const hD = mainPos(a.pose.brasD, -1);
  const hG = mainPos(a.pose.brasG, 1);
  return (
    <group position={[a.p[0], a.p[1] + a.dy, a.p[2]]} rotation={[0, a.ry, 0]} scale={[a.sx, a.sy, a.sz]}>
      <Avatar p={[0, 0, 0]} ry={0} pose={a.pose} tenue={a.tenue} emotion="neutre" frame={frame} graine={a.graine} teinte={t} echelle={a.ech} sansClin rx={a.rx}>
        <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, 0]}>
          <Accessoires a={a} t={t} zone="corps" T={T} />
          {pr.parap !== undefined && pr.parap > 0.01 && (
            <group position={[hD[0], hD[1] + 0.1, hD[2]]}>
              <Parapluie k={pr.parap} c={pr.parapC} t={t} />
            </group>
          )}
          {pr.phone && (
            <group position={[hG[0] + 0.04, hG[1] + 0.05, hG[2] + 0.1]} rotation={[0, 0.3, -0.2]} scale={1.1}>
              <Telephone t={t} />
            </group>
          )}
          {pr.sac && (
            <group position={[hD[0] - 0.05, hD[1] + 0.05, hD[2] + 0.1]} scale={1.1}>
              <SacAMain t={t} />
            </group>
          )}
          {pr.manette && (
            <group position={[(hD[0] + hG[0]) / 2, (hD[1] + hG[1]) / 2, (hD[2] + hG[2]) / 2 + 0.25]} scale={0.9}>
              <Manette t={t} />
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
void [trembl, saut, posePanique, poseCroise, poseQuoi, poseMange, poseCourse, poseSalut];

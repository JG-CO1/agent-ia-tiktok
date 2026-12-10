/**
 * « Le contrôle technique des excuses » (humour) — les deux personnages dessinés. `affAgent` / `affHeros` donnent l'acteur tel qu'il est dessiné (pose, visage, effets) : les caméras visent celui-là.
 * L'AGENT municipal (uniforme gris-bleu, casquette, lunettes, moustache) : calme absolu, ne cligne presque jamais, gestes précis ; sa main suit le tampon par cinématique inverse.
 * Le HÉROS (sweat orange, cheveux en bataille), assis au volant : de plus en plus rouge (sourcils, bouche, veine, vapeur), jamais triste ; à la fin il part à pied, vexé.
 * Visage dessiné par-dessus celui de l'avatar ; la bouche ne s'anime QUE sur les mots du personnage.
 */
import React from "react";
import type { V3 } from "../../geo";
import { Avatar, Bloc, HANCHE, type Membre, type Pose, type Teinte, type Tenue } from "../../avatar";
import { Ombre } from "../lib";
import { type Bouche, type Extra, type Sourcils, type Yeux, peauRouge, texVisage } from "./toile";
import { AGENT_P, CLASSEUR, type DonneesE, PI, SIEGE, TAMPON_H, classeur, fen, feuille, k01, marche, parle, plongee as enPlongee, tampon, zVoiture } from "./histoire";
import { type Corps, G, brasMonde, mb, mixM, poseAuVolant, poseGuichet, poseVexe } from "./poses";
import { VOLANT } from "./objets";

export type Face = { yeux: Yeux; sourcils: Sourcils; bouche: Bouche; extras?: Extra[]; regard?: [number, number] };
export type Aff = Corps & {
  id: "agent" | "heros";
  rx: number;
  pose: Pose;
  face: Face;
  ouv: 0 | 1 | 2 | 3;
  tenue: Tenue;
  graine: number;
  /** héros : vapeur (0..1), sueur (0..1), mâchoire tombée (0..1), téléphone en main ; agent : casquette de travers (rad), sifflet */
  vapeur: number;
  sueur: number;
  machoire: number;
  telephone: boolean;
  casquette: number;
  sifflet: boolean;
  assis: boolean;
};

const PEAU_H = "#F4CDA8";
const TENUE_A: Tenue = { genre: "figurant", peau: "#EBC29D", haut: "#6F8FAF", bas: "#3E556E", chaussures: "#16161C", cheveux: "#5A4636" };
const TENUE_H: Tenue = { genre: "figurant", peau: PEAU_H, haut: "#FF8A2B", bas: "#3B4A6B", chaussures: "#F4F4F8", cheveux: "#6B4226" };
const CORPS_A: Corps = { p: AGENT_P, ry: 0, ech: 1.1, sx: 1.08, sy: 1, sz: 1.04, dy: 0 };

// ------------------------------------------------------------------ L'agent
export function affAgent(d: DonneesE, T: number): Aff {
  const ev = d.ev;
  const tp = tampon(ev, T);
  const g = tp.gag;
  const sansRegard = g?.k === 7;
  const pose: Pose = poseGuichet(T);
  // pendant le gros plan en plongée sur le formulaire, il reste droit : seul son bras entre dans le cadre (sa casquette ne cache pas le formulaire)
  const plongee = enPlongee(ev, T);
  const penche = tp.penche * (g?.doux ? 0.6 : 1) * (sansRegard ? 0.3 : 1) * (plongee ? 0.6 : 1);
  pose.torse = 0.02 + 0.3 * penche;
  const C: Corps = plongee ? { ...CORPS_A, p: [AGENT_P[0], AGENT_P[1], AGENT_P[2] + 0.1] } : CORPS_A;
  let bg = pose.brasG;
  let bd = pose.brasD;
  // ---- gestes du bras droit (côté héros)
  const ges = (m: Membre, k: number, cote: 1 | -1) => {
    if (k <= 0.001) return;
    if (cote === 1) bg = mixM(bg, m, k);
    else bd = mixM(bd, m, k);
  };
  ges(G.halte(Math.sin(T * 9) * 0.03), fen(T, -1, 0, 0.9, 1.3), -1);
  ges(G.halte(), fen(T, ev.coupez - 0.1, ev.coupez + 0.12, ev.sortez - 0.25, ev.sortez - 0.05), -1);
  ges(G.demande(Math.sin(T * 8) * 0.04), fen(T, ev.sortez - 0.05, ev.sortez + 0.15, ev.motif - 0.3, ev.motif), -1);
  ges(G.montreHaut(), fen(T, ev.article - 0.15, ev.article + 0.1, ev.s2 - 0.35, ev.s2 - 0.05), 1);
  ges(G.pointeCote(), fen(T, ev.etJe + 0.2, ev.etJe + 0.45, ev.s4 - 0.3, ev.s4), -1);
  ges(G.demande(), fen(T, ev.ouvre - 0.1, ev.ouvre + 0.08, ev.ouvre + 0.4, ev.ouvre + 0.7), -1);
  ges(mb(-2.55, 0.3, -2.0), fen(T, ev.cri - 0.5, ev.cri - 0.32, ev.cri - 0.12, ev.cri + 0.05), -1);
  ges(G.demande(), fen(T, ev.vous7 - 0.05, ev.vous7 + 0.15, ev.mais7 - 0.2, ev.mais7), -1);
  ges(G.doigt(), fen(T, ev.mais7, ev.mais7 + 0.2, ev.finValable - 0.1, ev.finValable + 0.2), 1);
  // ---- le certificat tendu au héros
  const f = feuille(ev, T);
  const kF = k01(T, ev.donne - 0.25, ev.donne) * (1 - k01(T, ev.pris - 0.1, ev.pris + 0.3));
  if (kF > 0.001) bd = mixM(bd, brasMonde(C, pose, [f.p[0] + 0.25, f.p[1] + 0.05, f.p[2] - 0.15], -1), kF);
  // ---- le classeur dans la main gauche
  const cl = classeur(ev, T);
  if (cl.leve > 0.01) bg = mixM(bg, brasMonde(C, pose, [CLASSEUR.p[0] - 0.32, CLASSEUR.p[1] - 2.3 * (1 - cl.leve) - 0.52, CLASSEUR.p[2] - 0.1], 1), cl.leve);
  // ---- la main suit le tampon
  if (tp.tenu > 0.01 && tp.visible) {
    const h = tp.p[1] + (tp.mains === 2 ? 0.2 * tp.ech : TAMPON_H * tp.ech * 0.98);
    if (tp.mains === 2) {
      // le tampon géant est tenu par les flancs de sa semelle : les bras s'écartent, le visage reste visible
      bg = mixM(bg, brasMonde(C, pose, [tp.p[0] + 0.52 * tp.ech, h, tp.p[2] - 0.05], 1), tp.tenu);
      bd = mixM(bd, brasMonde(C, pose, [tp.p[0] - 0.52 * tp.ech, h, tp.p[2] - 0.05], -1), tp.tenu);
    } else bg = mixM(bg, brasMonde(C, pose, [tp.p[0], h, tp.p[2]], 1), tp.tenu);
  }
  pose.brasG = bg;
  pose.brasD = bd;
  // ---- la tête : vers le héros ; vers le formulaire quand il tamponne (sauf le 7e : sans regarder) ; vers l'écran, la banderole, le feu, le fuyard
  let lacet = -0.6;
  let tang = 0;
  let regard: [number, number] = [-0.5, 0];
  const vers = (l: number, t: number, r: [number, number], k: number) => {
    if (k <= 0.001) return;
    lacet += (l - lacet) * k;
    tang += (t - tang) * k;
    if (k > 0.5) regard = r;
  };
  vers(0.3, -0.22, [0.5, -0.4], fen(T, ev.article - 0.15, ev.article + 0.1, ev.s2 - 0.3, ev.s2));
  vers(-1.0, -0.1, [-0.75, -0.25], fen(T, ev.etJe + 0.2, ev.etJe + 0.45, ev.s4 - 0.25, ev.s4));
  vers(0.5, 0.05, [0.5, 0], cl.leve * (1 - cl.ouvert));
  vers(0.85, 0.05, [0.75, 0], fen(T, ev.s6 - 0.2, ev.s6 + 0.1, ev.ah - 0.25, ev.ah));
  vers(0.5, 0.35, [0.25, 0.5], fen(T, ev.certSort, ev.certSort + 0.25, ev.tCert - 0.6, ev.tCert - 0.4));
  vers(-1.15, 0, [-0.75, 0], fen(T, ev.dehors + 0.1, ev.dehors + 0.5, ev.fuite - 0.45, ev.fuite - 0.15));
  if (T >= ev.fuite - 0.15) vers(0, 0, [0, 0], 1);
  if (!sansRegard) vers(0, -0.16, [0, 0.75], Math.min(1, tp.penche * 1.3) * (tp.gag ? 1 : 0));
  // en plongée sur le formulaire, la tête est rejetée en arrière : elle sort du champ (seuls le bras et le tampon entrent dans l'image)
  pose.tete = plongee ? [0, -1.4] : [lacet, tang];
  const face: Face = { yeux: "normal", sourcils: "plat", bouche: "droite", regard };
  if ((T >= ev.ah - 0.05 && T < ev.felic) || (T >= ev.pendant && T < ev.il3)) face.sourcils = "un_haut";
  return {
    ...C,
    id: "agent",
    rx: 0,
    pose,
    face,
    ouv: parle(d, "agent", T),
    tenue: TENUE_A,
    graine: 3,
    vapeur: 0,
    sueur: 0,
    machoire: 0,
    telephone: false,
    // le cri la décoiffe à peine ; il la remet d'un geste dans le silence
    casquette: 0.2 * k01(T, ev.souffle + 0.1, ev.souffle + 0.4) * (1 - k01(T, ev.cri - 0.3, ev.cri - 0.2)),
    sifflet: T < 0.95,
    assis: false,
  };
}

// ------------------------------------------------------------------ Le héros
type Jeu = { face: Face; tete: [number, number]; g?: Membre; dr?: Membre; rouge?: number; vapeur?: number; sueur?: number; tremble?: number; machoire?: number; roulisTete?: number; torse?: number };
const F = (yeux: Yeux, sourcils: Sourcils, bouche: Bouche, regard: [number, number] = [0.5, 0], extras?: Extra[]): Face => ({ yeux, sourcils, bouche, regard, extras });
const VERS_AGENT: [number, number] = [0.7, 0];

function jeuHeros(T: number, ev: Record<string, number>): Jeu {
  const r = Math.sin(T * 11) * 0.05;
  // ============ scène 1
  if (T < 0.95) return { face: F("rond", "haut", "o", [0, 0]), tete: [0, 0] };
  if (T < ev.pardon - 0.1) return { face: F("grand", "un_haut", "droite"), tete: VERS_AGENT };
  if (T < ev.mes - 0.05) return { face: F("grand", "haut", "droite"), tete: VERS_AGENT, g: G.quoi(r) };
  if (T < ev.euh - 0.1) return { face: F("plisse", "un_haut", "droite"), tete: VERS_AGENT, g: G.quoi(r), roulisTete: 0.16 };
  if (T < ev.excuse - 0.2) return { face: F("normal", "inquiet", "grimace", [-0.5, -0.5], ["sueur"]), tete: [0.3, -0.05], dr: mb(-2.5 + r, 0.45, -2.05), sueur: 0.5 };
  if (T < ev.t1) return { face: F("normal", "plat", "droite"), tete: VERS_AGENT };
  if (T < ev.non1 - 0.06) return { face: F("rond", "haut", "o"), tete: VERS_AGENT };
  // ============ scène 2
  if (T < ev.mauvaise - 0.1) return { face: F("grand", "inquiet", "droite"), tete: VERS_AGENT, g: G.plaide(r), dr: G.plaide(-r) };
  if (T < ev.t2) return { face: F("plisse", "froncesPlat", "pince"), tete: VERS_AGENT };
  if (T < ev.ca - 0.06) return { face: F("rond", "haut", "o"), tete: VERS_AGENT };
  if (T < ev.depuis - 0.05) return { face: F("grand", "colere", "dents"), tete: VERS_AGENT, g: G.doigt(r), rouge: 1 };
  if (T < ev.article - 0.1) return { face: F("mifermes", "froncesPlat", "pince"), tete: VERS_AGENT, rouge: 1 };
  if (T < ev.s2 - 0.06) return { face: F("rond", "haut", "o", [0.5, -0.5]), tete: [0.95, -0.28], rouge: 1 };
  // ============ scène 3
  if (T < ev.verite - 0.1) return { face: F("ferme", "plat", "droite"), tete: [0.35, 0.05] };
  if (T < ev.chien - 0.1) return { face: F("normal", "haut", "droite"), tete: VERS_AGENT, g: G.doigt() };
  if (T < ev.vous2 - 0.05) return { face: F("normal", "inquiet", "sourire", [-0.5, -0.25]), tete: [0.3, 0], g: G.doigt(r) };
  if (T < ev.nonChien - 0.1) return { face: F("rond", "haut", "pince", [0.5, 0], ["sueur"]), tete: VERS_AGENT, sueur: 0.6 };
  if (T < ev.et2 - 0.05) return { face: F("rond", "un_haut", "pince", [-0.75, 0.25], ["sueur"]), tete: [0.2, 0.08], sueur: 0.5 };
  if (T < ev.telephone) return { face: F("mifermes", "inquiet", "pince", [0.75, 0], ["sueur"]), tete: [0.3, 0.1], sueur: 0.5 };
  if (T < ev.mensonge - 0.1) return { face: F("normal", "inquiet", "grimace", [0.5, 0], ["sueur"]), tete: VERS_AGENT, g: G.telephone(r * 0.5), sueur: 0.4 };
  if (T < ev.t3 - 0.3) return { face: F("rond", "haut", "pince"), tete: VERS_AGENT, g: G.telephone() };
  if (T < ev.s3 - 0.06) return { face: F("grand", "colere", "dents"), tete: VERS_AGENT, rouge: 1 };
  // ============ scène 4
  if (T < ev.pendant - 0.08) return { face: F("grand", "colere", "dents", [0.5, 0], ["veine"]), tete: [0.55, 0], dr: G.pointeCote(r), rouge: 2 };
  if (T < ev.il3 - 0.05) return { face: F("rond", "haut", "pince", [-0.5, 0], ["sueur"]), tete: [0.4, 0], dr: G.pointeCote(), rouge: 1, sueur: 0.6 };
  if (T < ev.retard3 - 0.08) return { face: F("grand", "inquiet", "droite"), tete: VERS_AGENT, g: G.plaide(r), dr: G.plaide(-r), rouge: 1 };
  if (T < ev.etJe + 0.3) return { face: F("plisse", "colere", "dents", [0.5, 0], ["veine"]), tete: VERS_AGENT, rouge: 2, tremble: 0.3 };
  if (T < ev.s4 - 0.06) return { face: F("rond", "haut", "o", [-0.75, -0.4], ["sueur"]), tete: [-0.85, -0.3], rouge: 1, sueur: 0.7, torse: -0.1 };
  // ============ scène 5
  if (T < ev.enFait - 0.08) return { face: F("grand", "inquiet", "sourire", [0.5, 0], ["sueur"]), tete: VERS_AGENT, g: G.halte(r), dr: G.halte(-r), rouge: 1, sueur: 0.5 };
  if (T < ev.tentative - 0.1) return { face: F("normal", "inquiet", "grimace", [-0.25, -0.5], ["sueur"]), tete: [0.45, -0.05], g: G.plaide(r), dr: G.plaide(-r), rouge: 1, sueur: 0.6 };
  if (T < ev.t5 + 0.9) return { face: F("rond", "haut", "o", [0.5, -0.4]), tete: [0.75, -0.2], rouge: 1, torse: -0.14 };
  if (T < ev.ouvre + 0.1) return { face: F("plisse", "un_haut", "droite"), tete: [0.8, -0.05], rouge: 1 };
  if (T < ev.mais4 - 0.06) return { face: F("rond", "haut", "o"), tete: [0.8, -0.05], rouge: 1 };
  if (T < ev.defaut - 0.05) return { face: F("furie", "colere", "dents", [0.5, 0], ["veine"]), tete: VERS_AGENT, g: G.furie(r * 3), dr: G.furie(-r * 3), rouge: 2, vapeur: 0.6, tremble: 0.5 };
  if (T < ev.s5 - 0.06) return { face: F("furie", "colere", "dents", [0.5, 0], ["veine"]), tete: VERS_AGENT, rouge: 3, vapeur: 1, tremble: 1 };
  // ============ scène 6 : le craquage
  if (T < ev.finCri) return { face: F("furie", "colere", "beant", [0.25, 0], ["veine"]), tete: [0.3, -0.12], g: G.furie(r * 4), dr: G.furie(-r * 4), rouge: 3, vapeur: 1, tremble: 1.6 };
  if (T < ev.cri - 0.1) return { face: F("rond", "inquiet", "o", [0.5, 0], ["sueur"]), tete: VERS_AGENT, rouge: 2, vapeur: 0.4, sueur: 0.8, torse: 0.08 + 0.05 * Math.sin(T * 10) };
  if (T < ev.s6 - 0.06) return { face: F("points", "plat", "droite", [0.5, 0], T >= ev.t7 ? ["veine"] : []), tete: [0.6, 0.08], rouge: 1 };
  // ============ scène 7 : l'ordinateur, le certificat
  if (T < ev.vert) return { face: F("mifermes", "froncesPlat", "pince", [0.75, 0]), tete: [0.9, 0], rouge: 1 };
  if (T < ev.vert + 0.35) return { face: F("rond", "haut", "o", [0.75, 0]), tete: [0.9, 0] };
  if (T < ev.felic) return { face: F("joie", "haut", "grand_sourire", [0, 0]), tete: [0.3, -0.12], g: G.victoire(r * 2), dr: G.victoire(-r * 2) };
  if (T < ev.donne) return { face: F("grand", "haut", "grand_sourire", [0.75, 0.25]), tete: [0.85, 0.1] };
  if (T < ev.pris) return { face: F("grand", "haut", "grand_sourire", [0.75, 0]), tete: [0.8, 0] };
  if (T < ev.encadrer - 0.1) return { face: F("joie", "haut", "grand_sourire", [0, 0]), tete: [0.15, -0.14], dr: G.victoire(r * 2) };
  if (T < ev.retourne) return { face: F("joie", "haut", "grand_sourire", [0.5, 0]), tete: [0.55, -0.05], dr: G.victoire(r) };
  if (T < ev.s7 - 0.06) return { face: F("grand", "haut", "sourire", [0.5, 0]), tete: [0.6, 0] };
  // ============ scène 8 : la facture
  if (T < ev.machoire) return { face: F("rond", "haut", "o", [0.5, 0]), tete: [0.62, 0.02] };
  if (T < ev.pour - 0.06) return { face: F("rond", "haut", "beant", [0.5, 0]), tete: [0.62, 0.02], machoire: k01(T, ev.machoire, ev.machoire + 0.12) };
  if (T < ev.vous7 - 0.2) return { face: F("grand", "colere", "dents", [0.5, 0], ["veine"]), tete: [0.62 + 0.12 * Math.sin(T * 5), 0], rouge: 2, dr: G.plaide(r * 2), tremble: 0.4 };
  if (T < ev.regard) return { face: F(T >= ev.mais7 ? "points" : "rond", "haut", "beant", [0.5, 0]), tete: VERS_AGENT, machoire: k01(T, ev.vous7 - 0.2, ev.vous7) };
  // ============ scène 9 : regard caméra, « Je rentre à pied. »
  return { face: F("mifermes", "plat", "droite", [0, 0]), tete: [0, 0] };
}

export function affHeros(d: DonneesE, T: number): Aff {
  const ev = d.ev;
  const ouv = parle(d, "heros", T);
  // ---- dehors : il part à pied, raide et vexé
  if (T >= ev.dehors) {
    const m = marche(ev, T);
    const pose = poseVexe(m.phase);
    const k = m.tourne;
    pose.tete = [0, -0.12 * (1 - k)];
    pose.brasD = mixM(pose.brasD, G.doigt(0.1 * Math.sin(T * 14)), k);
    pose.torse = -0.04 + 0.12 * k;
    return { id: "heros", p: m.p, ry: m.ry, ech: 1, sx: 1, sy: 1, sz: 1, dy: 0, rx: 0, pose, face: k > 0.5 ? F("furie", "colere", "dents", [0, 0], ["veine"]) : F("mifermes", "froncesPlat", "pince", [0, 0]), ouv, tenue: TENUE_H, graine: 1, vapeur: 0.35, sueur: 0, machoire: 0, telephone: false, casquette: 0, sifflet: false, assis: false };
  }
  const j = jeuHeros(T, ev);
  const zV = zVoiture(ev, T);
  const tr = j.tremble ?? 0;
  const C: Corps = { p: [SIEGE.x + Math.sin(T * 63) * 0.025 * tr, 0, SIEGE.z + zV], ry: 0, ech: 1, sx: 1, sy: 1, sz: 1, dy: Math.abs(Math.sin(T * 47)) * 0.03 * tr };
  const pose = poseAuVolant(T, SIEGE.hanche);
  if (j.torse !== undefined) pose.torse = j.torse;
  pose.roulis = Math.sin(T * 57) * 0.03 * tr;
  // mains sur le volant, sauf gestes
  const vol = (c: 1 | -1) => brasMonde(C, pose, [VOLANT[0] + c * 0.37, VOLANT[1] + 0.04, VOLANT[2] + zV - 0.06], c);
  pose.brasG = j.g ?? vol(1);
  pose.brasD = j.dr ?? vol(-1);
  // la feuille (certificat / facture) tenue de la main gauche, par la fenêtre
  const kS = k01(T, ev.pris - 0.3, ev.pris) * (1 - k01(T, ev.sort, ev.sort + 0.1));
  if (kS > 0.001) {
    const f = feuille(ev, T);
    pose.brasG = mixM(pose.brasG, brasMonde(C, pose, [f.p[0] - 0.36, f.p[1] - 0.5, f.p[2] - 0.06], 1), kS);
  }
  pose.tete = j.tete;
  pose.roulisTete = j.roulisTete ?? 0;
  const rouge = Math.max(0, Math.min(3, Math.round(j.rouge ?? 0)));
  return {
    ...C,
    id: "heros",
    rx: 0,
    pose,
    face: j.face,
    ouv,
    tenue: rouge ? { ...TENUE_H, peau: peauRouge(PEAU_H, rouge) } : TENUE_H,
    graine: 1,
    vapeur: j.vapeur ?? 0,
    sueur: j.sueur ?? 0,
    machoire: j.machoire ?? 0,
    telephone: T >= ev.telephone && T < ev.t3 - 0.3,
    casquette: 0,
    sifflet: false,
    assis: true,
  };
}

// ------------------------------------------------------------------ Repères
/** Centre de la tête (monde). */
export function tetePos(a: Aff): V3 {
  const t = a.pose.torse ?? 0;
  const h = 1.4;
  return [a.p[0] + h * Math.sin(t) * Math.sin(a.ry) * a.ech * a.sz, a.p[1] + a.dy + (HANCHE + (a.pose.y ?? 0) + h * Math.cos(t)) * a.ech * a.sy, a.p[2] + h * Math.sin(t) * Math.cos(a.ry) * a.ech * a.sz];
}
/** Point du repère du buste (origine au bassin) → monde. */
export function busteMonde(a: Corps, pose: { y?: number; torse?: number }, v: V3): V3 {
  const t = pose.torse ?? 0;
  const y1 = v[1] * Math.cos(t) - v[2] * Math.sin(t);
  const z1 = v[1] * Math.sin(t) + v[2] * Math.cos(t);
  const x = v[0] * a.sx * a.ech;
  const y = (y1 + HANCHE + (pose.y ?? 0)) * a.sy * a.ech;
  const z = z1 * a.sz * a.ech;
  return [a.p[0] + x * Math.cos(a.ry) + z * Math.sin(a.ry), a.p[1] + a.dy + y, a.p[2] - x * Math.sin(a.ry) + z * Math.cos(a.ry)];
}

// ------------------------------------------------------------------ Dessin
const Accessoires: React.FC<{ a: Aff; t: Teinte; zone: "corps" | "tete" }> = ({ a, t, zone }) => {
  if (a.id === "agent") {
    if (zone === "tete")
      return (
        <>
          <group position={[0, 0.86, 0]} rotation={[0, 0, a.casquette]}>
            <Bloc p={[0, 0.14, 0]} s={[0.94, 0.28, 0.94]} c="#3E556E" t={t} />
            <Bloc p={[0, 0.03, 0]} s={[0.96, 0.08, 0.96]} c="#23262E" t={t} />
            <Bloc p={[0, 0.02, 0.58]} s={[0.82, 0.06, 0.34]} c="#14171F" t={t} />
            <Bloc p={[0, 0.16, 0.48]} s={[0.22, 0.16, 0.03]} c="#F4C20D" t={t} />
          </group>
          {a.sifflet && <Bloc p={[0, 0.2, 0.5]} s={[0.16, 0.1, 0.2]} c="#DADFE8" t={t} />}
        </>
      );
    return (
      <>
        <Bloc p={[0, 0.1, 0]} s={[0.98, 0.14, 0.52]} c="#23262E" t={t} />
        <Bloc p={[0, 0.1, 0.265]} s={[0.16, 0.14, 0.03]} c="#F4C20D" t={t} />
        <Bloc p={[0, 0.62, 0.245]} s={[0.13, 0.62, 0.03]} c="#23262E" t={t} />
        <Bloc p={[0, 0.94, 0.245]} s={[0.4, 0.1, 0.03]} c="#F4F4F8" t={t} />
        <Bloc p={[0.27, 0.78, 0.25]} s={[0.18, 0.2, 0.03]} c="#F4C20D" t={t} />
        <Bloc p={[-0.27, 0.74, 0.25]} s={[0.24, 0.22, 0.03]} c="#5F7F9F" t={t} />
        <Bloc p={[-0.3, 0.86, 0.265]} s={[0.04, 0.16, 0.03]} c="#E8392B" t={t} />
        <Bloc p={[0.56, 1.02, 0]} s={[0.3, 0.06, 0.42]} c="#3E556E" t={t} />
        <Bloc p={[-0.56, 1.02, 0]} s={[0.3, 0.06, 0.42]} c="#3E556E" t={t} />
      </>
    );
  }
  // héros
  if (zone === "tete") {
    const c = a.tenue.cheveux;
    const k = a.machoire;
    return (
      <>
        <Bloc p={[0.24, 0.98, 0.12]} s={[0.2, 0.34, 0.2]} c={c} t={t} r={[0, 0, -0.45]} />
        <Bloc p={[-0.26, 0.97, 0.0]} s={[0.2, 0.3, 0.2]} c={c} t={t} r={[0, 0, 0.5]} />
        <Bloc p={[0.02, 1.02, -0.2]} s={[0.2, 0.36, 0.2]} c={c} t={t} r={[0.3, 0, 0.12]} />
        <Bloc p={[-0.05, 0.99, 0.3]} s={[0.18, 0.26, 0.18]} c={c} t={t} r={[-0.3, 0, 0.2]} />
        <Bloc p={[0.38, 0.9, -0.2]} s={[0.18, 0.26, 0.18]} c={c} t={t} r={[0, 0, -0.8]} />
        {k > 0.02 && (
          <>
            <Bloc p={[0, -0.17 * k, 0]} s={[0.8, 0.34 * k + 0.001, 0.8]} c={a.tenue.peau} t={t} />
            <Bloc p={[0, -0.13 * k + 0.04, 0.405]} s={[0.46, 0.3 * k + 0.08, 0.02]} c="#3A0E0E" brut />
            <Bloc p={[0, -0.26 * k, 0.41]} s={[0.3, 0.1 * k, 0.02]} c="#E86A6A" brut />
          </>
        )}
      </>
    );
  }
  return (
    <>
      <Bloc p={[0, 0.28, 0.245]} s={[0.6, 0.26, 0.04]} c="#E06F14" t={t} />
      <Bloc p={[0, 1.0, -0.3]} s={[0.84, 0.3, 0.26]} c="#E06F14" t={t} />
      <Bloc p={[-0.12, 0.8, 0.25]} s={[0.04, 0.3, 0.03]} c="#FFFFFF" t={t} />
      <Bloc p={[0.12, 0.8, 0.25]} s={[0.04, 0.3, 0.03]} c="#FFFFFF" t={t} />
    </>
  );
};

/** Visage dessiné par-dessus celui de l'avatar. */
const Visage: React.FC<{ a: Aff; clin: boolean }> = ({ a, clin }) => {
  const f = a.face;
  const rg: [number, number] = f.regard ? [Math.round(f.regard[0] * 4) / 4, Math.round(f.regard[1] * 4) / 4] : [0, 0];
  const tex = texVisage({ perso: a.id, peau: a.tenue.peau, yeux: f.yeux, regard: rg, sourcils: f.sourcils, bouche: f.bouche, ouv: a.ouv, extras: f.extras, clin });
  return (
    <mesh position={[0, 0.4, 0.412]}>
      <planeGeometry args={[0.8, 0.8]} />
      <meshBasicMaterial map={tex} toneMapped={false} />
    </mesh>
  );
};

export const PersoDessin: React.FC<{ a: Aff; frame: number; t: Teinte }> = ({ a, frame, t }) => {
  const [lacet, tang] = a.pose.tete ?? [0, 0];
  const seatY = HANCHE + (a.pose.y ?? 0);
  // l'agent ne cligne presque jamais
  const clin = a.id === "agent" ? frame % 430 > 425 : a.face.yeux !== "furie" && (frame + 37) % 104 > 99;
  return (
    <group position={[a.p[0], a.p[1] + a.dy, a.p[2]]} rotation={[0, a.ry, 0]} scale={[a.sx, a.sy, a.sz]}>
      <Avatar p={[0, 0, 0]} ry={0} pose={a.pose} tenue={a.tenue} emotion="neutre" frame={frame} graine={a.graine} teinte={t} echelle={a.ech} sansClin rx={a.rx}>
        <group position={[0, seatY, 0]} rotation={[a.pose.torse ?? 0, 0, a.pose.roulis ?? 0]}>
          <Accessoires a={a} t={t} zone="corps" />
          <group position={[0, 1.0, 0]} rotation={[tang, lacet, a.pose.roulisTete ?? 0, "YXZ"]}>
            <Visage a={a} clin={clin} />
            <Accessoires a={a} t={t} zone="tete" />
          </group>
        </group>
      </Avatar>
    </group>
  );
};
export const OmbreActeur: React.FC<{ a: Aff }> = ({ a }) => <Ombre x={a.p[0]} z={a.p[2]} y={a.p[1] + 0.09} r={0.85 * a.ech * a.sx} o={0.3} etire={1.3} angle={-0.5} />;
void PI;

/**
 * Lieu « arene » — poses et retouches des personnages instant par instant (actions du scénario → poses de basket), visibilité par fenêtres,
 * décalage vertical des sauts, et position du ballon (main, vol, chute avec rebonds, posé) à chaque instant.
 */
import React from "react";
import type { V3 } from "../../../../geo";
import type { Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { Emotion } from "../../../../textures";
import type { DonneesConte } from "../../../lib";
import type { Retouche } from "./outils";
import type { Action, Scenario, SegBalle } from "./histoire";
import { SIEGE } from "./monde";
import { Bequilles, Botte, CoupeMain } from "./objets";
import {
  brasBallonSous, brasDribble, phaseDribble, poseArbitre, poseAssisSol, poseAttente, poseBanc, poseBequilles, poseBrasCroises, poseCelebre, poseContre, poseCoupeHaut, poseDefense, poseDepose,
  poseDribble, poseDunk, poseGroupe, poseMainsGenoux, posePasse, poseRegardeHaut, poseSautBalle, poseTeteBasse, poseTir, sautY,
} from "./poses";

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

export const actionDe = (sc: Scenario, id: string, T: number): Action | undefined => sc.actions[id]?.find((x) => T >= x.t0 && T < x.t1);
export function estVisible(sc: Scenario, id: string, T: number): boolean {
  const w = sc.vis[id];
  return !w || w.some(([a, b]) => T >= a && T <= b);
}
function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.03 && d < 2.6;
}

/** Décalage vertical (saut) d'un personnage à l'instant T. */
export function dyDe(sc: Scenario, id: string, T: number): number {
  const ac = actionDe(sc, id, T);
  if (!ac) return 0;
  const k = (T - ac.t0) / Math.max(0.01, ac.t1 - ac.t0);
  if (ac.n === "tir" || ac.n === "dunk") return sautY(k, ac.a ?? 1.4);
  if (ac.n === "contre") return sautY(k, 0.9);
  if (ac.n === "sautballe") return sautY(k, 1.1);
  return 0;
}

const EMO: Partial<Record<Action["n"], Emotion>> = {
  tetebasse: "triste", "banc-bless": "triste", assissol: "effraye", bequilles: "triste", celebre: "sourire", coupe: "sourire", groupe: "resolu", dunk: "resolu", tir: "resolu", dribble: "resolu",
  defense: "colere", brascroises: "sinistre", contre: "resolu", mainsgenoux: "triste", regarde: "apaise", depose: "triste", banc: "triste", passe: "resolu", attente: "resolu", salut: "sourire",
};

export function retouche(sc: Scenario, data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const r: Retouche = {};
  if (!estVisible(sc, id, T)) {
    r.cache = true;
    return r;
  }
  const ac = actionDe(sc, id, T);
  if (!ac) return r;
  const k = clamp01((T - ac.t0) / Math.max(0.01, ac.t1 - ac.t0));
  const g = a.graine * 10;
  const mv = enMarche(data, id, T);
  const freq = ac.a ?? 2.6;
  let p: Pose | undefined;
  switch (ac.n) {
    case "dribble":
      if (freq <= 0.01) p = { ...a.pose, ...brasBallonSous() };
      else if (mv || a.pose.jambeG.x > 0.1 || a.pose.jambeG.x < -0.1) p = { ...a.pose, ...brasDribble(T, freq) };
      else p = poseDribble(T, freq);
      break;
    case "tir": p = poseTir(k); r.dy = sautY(k, ac.a ?? 1.4); break;
    case "dunk": p = poseDunk(k); r.dy = sautY(k, ac.a ?? 1.4); break;
    case "contre": p = poseContre(); r.dy = sautY(k, 0.9); break;
    case "defense": p = poseDefense(T, g); break;
    case "attente": p = poseAttente(T, g); break;
    case "passe": p = posePasse(k); break;
    case "tetebasse": p = poseTeteBasse(T); break;
    case "mainsgenoux": p = poseMainsGenoux(T); break;
    case "regarde": p = poseRegardeHaut(T, g); break;
    case "celebre": p = poseCelebre(T, g); break;
    case "coupe": p = poseCoupeHaut(T); r.mainD = React.createElement(CoupeMain); break;
    case "groupe": p = poseGroupe(T, g); break;
    case "banc": p = poseBanc(T, SIEGE + 0.25, false, 0.55); break;
    case "banc-bless":
      p = poseBanc(T, SIEGE + 0.25, true, 0.45);
      r.enfant = React.createElement(Botte, { y: SIEGE + 0.2 });
      break;
    case "assissol":
      p = poseAssisSol(T);
      r.enfant = React.createElement(Botte, { y: 0.2 });
      break;
    case "bequilles": {
      const ph = (T - ac.t0) * 5.2;
      p = poseBequilles(ph, mv);
      r.enfant = React.createElement(Bequilles, { ph });
      break;
    }
    case "depose": p = poseDepose(k); break;
    case "salut": p = { ...poseCelebre(T, g), brasG: a.pose.brasG }; break;
    case "brascroises": p = poseBrasCroises(T); break;
    case "arbitre": p = poseArbitre(); break;
    case "sautballe": p = poseSautBalle(); r.dy = sautY(k, 1.1); break;
    case "ballon-sous": p = { ...a.pose, ...brasBallonSous() }; break;
    default: break;
  }
  if (p) r.pose = p;
  const emo = EMO[ac.n];
  if (emo) r.emotion = emo;
  return r;
}

// ------------------------------------------------------------------ Ballon
const RAYON = 0.34;
type Ancre = "dribble" | "haut" | "sous" | "poitrine" | "bas";

function ancrePos(a: Acteur, anc: Ancre, T: number, freq: number, dy: number): V3 {
  const e = a.echelle;
  let l: V3;
  switch (anc) {
    case "dribble": {
      const v = phaseDribble(T, freq);
      const h = RAYON + (1.45 * e - RAYON) * Math.sin(Math.PI * v) ** 1.3;
      l = [-0.55 * e, h, 0.8 * e];
      break;
    }
    case "haut": l = [-0.12 * e, 3.55 * e + dy, 0.5 * e]; break;
    case "sous": l = [-0.64 * e, 1.15 * e, 0.3 * e]; break;
    case "poitrine": l = [0, 1.75 * e + dy, 0.85 * e]; break;
    default: l = [0, RAYON, 0.9 * e];
  }
  const c = Math.cos(a.ry);
  const s = Math.sin(a.ry);
  return [a.p[0] + l[0] * c + l[2] * s, a.p[1] + l[1], a.p[2] - l[0] * s + l[2] * c];
}

const G = 34;
function chute(s: Extract<SegBalle, { k: "chute" }>, T: number): V3 {
  const dt = T - s.t0;
  const e = 1 - Math.exp(-dt * 1.5);
  const x = s.p[0] + (s.dx ?? 0) * e;
  const z = s.p[2] + (s.dz ?? 0) * e;
  const y0 = s.p[1];
  const tf = Math.sqrt((2 * Math.max(0, y0 - RAYON)) / G);
  if (dt < tf) return [x, y0 - 0.5 * G * dt * dt, z];
  let t = dt - tf;
  let vy = G * tf * 0.55;
  for (let i = 0; i < 9; i++) {
    const tb = (2 * vy) / G;
    if (t < tb) return [x, RAYON + vy * t - 0.5 * G * t * t, z];
    t -= tb;
    vy *= 0.55;
  }
  return [x, RAYON, z];
}

/** Position du ballon à l'instant T (null = pas de ballon à cet instant). */
export function positionBalle(sc: Scenario, data: DonneesConte, segs: SegBalle[], T: number): V3 | null {
  const s = segs.find((g) => T >= g.t0 && T < g.t1);
  if (!s) return null;
  const resous = (r: V3 | { id: string; ancre: Ancre }): V3 | null => {
    if (Array.isArray(r)) return r as V3;
    const a = data.acteur(r.id, T);
    if (!a) return null;
    return ancrePos(a, r.ancre, T, 2.6, dyDe(sc, r.id, T));
  };
  switch (s.k) {
    case "main": {
      const a = data.acteur(s.id, T);
      if (!a) return null;
      return ancrePos(a, s.ancre, T, s.freq ?? 2.6, dyDe(sc, s.id, T));
    }
    case "vol": {
      const u = clamp01((T - s.t0) / (s.t1 - s.t0));
      const de = resous(s.de);
      const vers = resous(s.vers);
      if (!de || !vers) return null;
      return [de[0] + (vers[0] - de[0]) * u, de[1] + (vers[1] - de[1]) * u + s.arc * 4 * u * (1 - u), de[2] + (vers[2] - de[2]) * u];
    }
    case "chute": return chute(s, T);
    case "pos": return s.p;
    case "rebond": {
      const u = Math.abs(Math.sin(Math.PI * s.freq * (T - s.t0)));
      return [s.p[0], RAYON + s.amp * 3 * u * u, s.p[2]];
    }
  }
}

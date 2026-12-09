/**
 * Lieu « baseball » — poses et accessoires instant par instant (calés sur les événements de histoire.ts).
 */
import React from "react";
import type { Membre, Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { DonneesConte } from "../../../lib";
import { Batte, Gant } from "./objets";
import { poseArbitre, poseBanc, poseElan, poseFrappeur, posePret, poseRelance, poseLancer, poseLanceurAttente, poseReceveur, ryElan, scal } from "./poses";
import type { Retouche } from "./outils";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
type Ev = Record<string, number>;

export const DUREE_ELAN = 0.8;
export const DUREE_LANCER = 1.45;
export const DUREE_RELANCE = 0.75;

/** Phase d'élan (0..1) de Jordan à l'instant T, ou null : deux élans d'essai (un peu plus lents) puis la vraie frappe. */
export function phaseElan(ev: Ev, T: number): { k: number; vrai: boolean } | null {
  const liste: Array<[number, number, boolean]> = [[ev.baseball_essai1, 1.05, false], [ev.baseball_essai2, 1.05, false], [ev.baseball_elan, DUREE_ELAN, true]];
  for (const [t, d, vrai] of liste) if (T >= t && T < t + d) return { k: (T - t) / d, vrai };
  return null;
}
/** Inclinaison de la batte (rx, rz dans le repère de l'avant-bras) selon la phase de l'élan. */
function inclinaisonBatte(k: number): [number, number] {
  return [scal(k, [[0, 0.35], [0.28, 0.2], [0.55, -0.1], [0.8, 0.2], [1, 0.1]]), scal(k, [[0, 0.55], [0.28, 0.5], [0.55, 0.0], [0.8, -0.7], [1, -0.9]])];
}

export function retoucheBase(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const g = a.graine * 10;
  const r: Retouche = {};
  if (id.startsWith("baseball.eq") || id.startsWith("baseball.adv")) {
    r.pose = poseBanc(T, g);
    r.emotion = "neutre";
    return r;
  }
  switch (id) {
    case "baseball.mj": {
      r.emotion = "resolu";
      if (T < ev.baseball_sort + 0.4) {
        r.pose = poseBanc(T, g);
        r.emotion = "neutre";
        break;
      }
      const el = phaseElan(ev, T);
      if (el) {
        r.pose = poseElan(el.k);
        r.ry = a.ry + ryElan(el.k);
        const [ia, ib] = inclinaisonBatte(el.k);
        r.mainD = <Batte a={ia} b={ib} />;
        r.mainG = undefined;
        break;
      }
      if (T < ev.baseball_arrive) {
        // marche, la batte sur l'épaule
        const marche: Pose = { ...a.pose, brasD: mb(-0.55, -0.15, -2.35), brasG: a.pose.brasG };
        r.pose = marche;
        r.mainD = <Batte a={0.15} b={0.35} />;
        break;
      }
      if (T < ev.baseball_elan) {
        r.pose = poseFrappeur(T);
        r.ry = a.ry;
        const [ia, ib] = inclinaisonBatte(0);
        r.mainD = <Batte a={ia} b={ib} />;
        r.emotion = "resolu";
        break;
      }
      r.emotion = "resolu";
      break;
    }
    case "baseball.lanceur": {
      r.mainG = <Gant />;
      if (T >= ev.baseball_lancer && T < ev.baseball_lancer + DUREE_LANCER) r.pose = poseLancer((T - ev.baseball_lancer) / DUREE_LANCER);
      else if (T >= ev.baseball_lancer + DUREE_LANCER) r.pose = { ...poseLancer(1), y: -0.04, torse: 0.35 };
      else r.pose = poseLanceurAttente(T);
      r.emotion = "resolu";
      break;
    }
    case "baseball.recev": {
      r.mainG = <Gant gros />;
      r.pose = poseReceveur(T);
      break;
    }
    case "baseball.arbitre": {
      r.pose = poseArbitre(T);
      break;
    }
    case "baseball.ss": {
      r.mainG = <Gant />;
      if (T >= ev.baseball_relance && T < ev.baseball_relance + DUREE_RELANCE) {
        r.pose = poseRelance((T - ev.baseball_relance) / DUREE_RELANCE);
        r.ry = -1.4;
      } else if (T >= ev.baseball_relance + DUREE_RELANCE) {
        r.pose = { ...poseRelance(1), y: -0.06, torse: 0.3 };
        r.ry = -1.4;
      } else if (T >= ev.baseball_prise - 0.1) {
        r.pose = posePret(T, g);
        r.ry = -1.9;
      } else if (T < ev.baseball_contact - 0.05) r.pose = posePret(T, g);
      break;
    }
    case "baseball.b1": {
      r.mainG = <Gant gros />;
      if (T >= ev.baseball_relance) {
        r.pose = { y: -0.25, torse: 0.2, tete: [0, 0], jambeG: mb(-1.15, 0.1, 0.25), jambeD: mb(0.55, 0.08, 0.25), brasG: mb(-1.55, 0.18, -0.1), brasD: mb(-0.6, 0.3, -0.5) };
        r.ry = 1.75;
      } else r.pose = posePret(T, g);
      break;
    }
    default: {
      r.mainG = <Gant />;
      r.pose = posePret(T, g);
      break;
    }
  }
  return r;
}

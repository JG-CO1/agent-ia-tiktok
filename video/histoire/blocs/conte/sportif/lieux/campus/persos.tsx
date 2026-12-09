/**
 * Lieu « campus » — poses et accessoires instant par instant (calés sur les événements de histoire.ts et sur les tirs de tir.ts).
 */
import React from "react";
import { melPose, type Membre, type Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { DonneesConte } from "../../../lib";
import type { Retouche } from "./outils";
import { Trophee } from "./objets";
import { bouge, phaseDribble } from "./balle";
import { tirActif, poseTirT, dyTir, ryTir } from "./tir";
import { tirDecisif, tirsGymJ, tirsGymS1, tirsQuad } from "./histoire";
import {
  k01, poseAppelPasse, poseAttend, poseBalleSousBras, poseCroise, poseDebout, poseDefense, poseDribble, poseEtreinte, poseJoie, poseSautBras, poseTrophee,
} from "./poses";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
type Ev = Record<string, number>;
const hop = (T: number, g: number, amp = 0.4) => amp * Math.abs(Math.sin(T * 6.5 + g));
const brasBalle = (a: Acteur): Pose => ({ ...a.pose, brasD: mb(-0.75, -0.2, -1.4) });
const brasJoie = (a: Acteur, T: number): Pose => ({ ...a.pose, brasG: mb(-2.8 + Math.sin(T * 9) * 0.12, 0.5, -0.12), brasD: mb(-2.8, 0.5, -0.12) });

export function retoucheCampus(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const act = data.acteur;
  const g = a.graine * 10;
  const r: Retouche = {};
  const bouging = () => bouge(act, id, T);

  switch (id) {
    // ---------------------------------------------------------------- QUAD
    case "campus.mjq": {
      r.emotion = "resolu";
      if (T > ev.campus_gym + 1.2) r.cache = true;
      break;
    }
    case "campus.mjq3": {
      r.emotion = "resolu";
      if (T > ev.campus_ext2 + 0.3 || T < ev.campus_saison - 1.2) {
        r.cache = true;
        break;
      }
      const L = tirsQuad(ev);
      const s = tirActif(L, T);
      if (s) {
        r.pose = poseTirT(s, T);
        r.dy = dyTir(s, T);
        r.ry = ryTir(s);
      }
      break;
    }
    case "campus.mjq2": {
      r.emotion = "resolu";
      if (T < ev.campus_depart - 1.7) r.cache = true;
      break;
    }
    // ---------------------------------------------------------------- GYMNASE
    case "campus.s1": {
      const s = tirActif(tirsGymS1(ev), T);
      if (s) {
        r.pose = poseTirT(s, T);
        r.dy = dyTir(s, T);
        r.ry = ryTir(s);
      }
      r.emotion = "resolu";
      break;
    }
    case "campus.s2": {
      r.pose = poseDribble(T, phaseDribble(T, 0.2));
      r.ry = a.ry + Math.sin(T * 0.7) * 0.35;
      break;
    }
    case "campus.s3": {
      r.pose = T < ev.campus_gymTir ? poseAppelPasse(T) : poseAttend(T, g);
      r.ry = a.ry + Math.sin(T * 0.5) * 0.3;
      break;
    }
    case "campus.coach": {
      r.pose = poseCroise(T, g);
      break;
    }
    case "campus.mjg": {
      r.emotion = "resolu";
      if (T < ev.campus_gymTir - 0.25) {
        r.pose = bouging() ? brasBalle(a) : { ...poseBalleSousBras(T), tete: [Math.sin(T * 0.6) * 0.3, 0.05] };
        break;
      }
      const L = tirsGymJ(ev);
      const s = tirActif(L, T);
      if (s) {
        r.pose = poseTirT(s, T);
        r.dy = dyTir(s, T);
        r.ry = ryTir(s);
      }
      break;
    }
    // ---------------------------------------------------------------- ARENE
    case "campus.mj": {
      r.emotion = "resolu";
      const tir = tirDecisif(ev);
      if (T < ev.campus_tip - 0.3) r.pose = poseAttend(T, g);
      else if (T < ev.campus_tip + 1.0) r.pose = poseAttend(T, g);
      else if (T < ev.campus_prise - 0.25) {
        if (!bouging()) r.pose = poseAppelPasse(T);
      } else if (T < ev.campus_land + 0.5) {
        const w = k01(T, ev.campus_prise - 0.25, ev.campus_prise);
        r.pose = w < 1 ? melPose(poseAppelPasse(T), poseTirT(tir, ev.campus_prise), w) : poseTirT(tir, T);
        r.dy = dyTir(tir, T);
        r.ry = ryTir(tir);
      } else if (T < ev.campus_land + 0.9) {
        r.pose = brasJoie(a, T);
        r.emotion = "sourire";
      } else {
        r.emotion = "sourire";
        r.pose = bouging() ? brasJoie(a, T) : poseEtreinte(T, g);
        if (!bouging()) r.dy = hop(T, g, 0.12);
      }
      break;
    }
    case "campus.eq1":
    case "campus.eq2":
    case "campus.eq3":
    case "campus.ad1":
    case "campus.ad2":
    case "campus.ad3":
    case "campus.ad4": {
      const ami = id.startsWith("campus.eq");
      const joie = T > ev.campus_net + 0.1;
      if (ami) r.emotion = joie ? "sourire" : "resolu";
      else r.emotion = joie ? "triste" : "resolu";
      // entre-deux : le sauteur de chaque camp
      if ((id === "campus.eq1" || id === "campus.ad1") && T > ev.campus_tip - 0.55 && T < ev.campus_tip + 0.55) {
        const k = k01(T, ev.campus_tip - 0.5, ev.campus_tip);
        r.pose = poseSautBras(k, id === "campus.eq1");
        r.dy = 1.1 * Math.sin(Math.PI * Math.min(1, Math.max(0, (T - (ev.campus_tip - 0.55)) / 1.1)));
        break;
      }
      if (!joie) {
        if (id === "campus.eq3" && T > ev.campus_tip + 0.8 && T < ev.campus_prise) {
          // porteur du ballon : dribble en course, puis ballon tenu pour la passe
          if (bouging()) {
            const ph = phaseDribble(T, 0.3);
            const k = Math.abs(Math.cos(Math.PI * ph));
            r.pose = { ...a.pose, brasD: mb(-0.25 - 0.45 * k, -0.12, -0.15 - 0.7 * k) };
          } else if (T > ev.campus_passe - 0.35) r.pose = { ...poseAppelPasse(T), brasG: mb(-1.4, 0.25, -0.3), brasD: mb(-1.4, -0.25, -0.3) };
          else r.pose = poseAttend(T, g);
          break;
        }
        if (bouging()) break;
        if (ami) r.pose = T > ev.campus_chrono - 1 ? poseAppelPasse(T) : poseAttend(T, g);
        else {
          const tir = tirDecisif(ev);
          const haut = id === "campus.ad1" ? k01(T, ev.campus_rise, ev.campus_rel) * (1 - k01(T, ev.campus_rel + 0.1, ev.campus_land)) : 0;
          r.pose = poseDefense(T, g, haut);
          if (id === "campus.ad1" && T > ev.campus_rise && T < ev.campus_land) {
            r.dy = 0.55 * Math.sin(Math.PI * Math.min(1, (T - ev.campus_rise) / (ev.campus_land - ev.campus_rise)));
            r.ry = ryTir({ ...tir, p: a.p });
          }
        }
        break;
      }
      // après le filet
      if (ami) {
        if (bouging()) r.pose = brasJoie(a, T);
        else if (T < ev.campus_trophee) {
          r.pose = T < ev.campus_net + 4.5 ? poseJoie(T, g) : poseEtreinte(T, g);
          r.dy = T < ev.campus_net + 4.5 ? hop(T, g, 0.45) : hop(T, g, 0.1);
        } else r.pose = poseJoie(T, g);
        if (!bouging() && T >= ev.campus_trophee) r.dy = hop(T, g, 0.18);
      } else {
        // adversaires abattus : tête basse, mains sur les hanches
        r.pose = bouging() ? { ...a.pose, tete: [0, 0.35], torse: 0.2 } : { ...poseDebout(T, g), torse: 0.32, tete: [0, 0.42], brasG: mb(-0.5, 0.45, -1.6), brasD: mb(-0.5, 0.45, -1.6) };
      }
      break;
    }
    case "campus.arb": {
      if (T > ev.campus_toss - 0.25 && T < ev.campus_toss + 0.3) r.pose = { ...poseDebout(T, g), brasD: mb(-2.6, 0.1, -0.1), brasG: mb(-0.4, 0.2, -0.3) };
      else if (!bouging()) r.pose = poseDebout(T, g);
      break;
    }
    case "campus.coachA": {
      if (T < ev.campus_net) r.pose = bouging() ? undefined : poseCroise(T, g);
      else if (T < ev.campus_trophee - 4) {
        r.pose = poseJoie(T, g);
        r.dy = hop(T, g, 0.4);
        r.emotion = "sourire";
      } else if (bouging()) {
        r.pose = brasJoie(a, T);
        r.emotion = "sourire";
      } else {
        r.pose = poseTrophee(T);
        r.emotion = "sourire";
        r.enfant = <Trophee p={[0, 3.95, 0.12]} s={1.0} />;
      }
      if (T >= ev.campus_trophee - 4 && bouging()) r.enfant = <Trophee p={[0, 3.95, 0.12]} s={1.0} />;
      break;
    }
    case "campus.coachB": {
      r.pose = T > ev.campus_net ? { ...poseCroise(T, g), tete: [0, 0.35] } : poseCroise(T, g);
      r.emotion = T > ev.campus_net ? "triste" : "neutre";
      break;
    }
    default:
      break;
  }
  return r;
}

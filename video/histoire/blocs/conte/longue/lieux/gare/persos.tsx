/**
 * Lieu « gare » — poses et retouches des personnages, instant par instant (calées sur les événements de la scène).
 */
import React from "react";
import type { Membre, Pose } from "../../../../avatar";
import { Bloc, poseAccroupi, poseDebout } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { DonneesConte } from "../../../lib";
import { Carnet } from "../../objets-communs";
import { teteVers, type Retouche } from "./outils";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Carnet rouge : la main gauche le tient devant lui, la droite note. */
export function poseNote(T: number): Pose {
  const w = Math.sin(T * 9) * 0.05;
  return { y: 0, torse: 0.1, tete: [0, 0.3], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.0, -0.15, -1.45), brasD: mb(-1.15 + w, 0.2, -1.55) };
}
/** Explique : une main qui ponctue, l'autre tient la lanterne le long du corps. */
export function poseExplique(T: number, g = 0): Pose {
  const m = Math.sin(T * 2.1 + g);
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.7 + g) * 0.1, 0], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.3, 0.12, -0.5), brasD: mb(-1.2 + m * 0.25, -0.25, -0.9 + m * 0.2) };
}
/** Main sur le cœur, tête basse. */
export function poseCoeur(T: number): Pose {
  return { y: -0.02, torse: 0.18, tete: [0, 0.4], jambeG: mb(-0.04, 0.07), jambeD: mb(0.04, 0.07), brasG: mb(-0.3, 0.1, -0.5), brasD: mb(-1.0, -0.15 + Math.sin(T * 6) * 0.02, -2.0) };
}
/** Tient un petit billet devant lui. */
export function poseBillet(T: number): Pose {
  return { y: 0, torse: 0.12, tete: [0, 0.35], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.3, 0.1, -0.5), brasD: mb(-1.0 + Math.sin(T * 1.4) * 0.02, -0.1, -1.5) };
}

const Lanterne: React.FC = () => (
  <>
    <Bloc p={[0, -0.34, 0.08]} s={[0.34, 0.5, 0.34]} c="#2A3240" />
    <Bloc p={[0, -0.34, 0.08]} s={[0.22, 0.34, 0.22]} c="#FFD27A" brut />
  </>
);
const Valise: React.FC = () => <Bloc p={[0, -0.62, 0.06]} s={[0.3, 0.85, 1.1]} c="#7A4A2A" />;
const BilletMain: React.FC = () => <Bloc p={[0, -0.1, 0.25]} s={[0.4, 0.04, 0.26]} c="#E4D6AE" brut />;

const melPoseNote = (p: Pose): Pose => ({ ...p, brasG: mb(-0.35, 0.05, -1.0), brasD: p.brasD });

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 2.2;
}

type Ev = Record<string, number>;

export function retoucheGare(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const g = a.graine * 10;
  const r: Retouche = {};
  const mv = enMarche(data, id, T);
  switch (id) {
    case "gare.nar": {
      r.mainG = <Carnet />;
      if (mv) {
        r.pose = melPoseNote(a.pose);
        r.emotion = "curieux";
      } else if (T >= ev.gare_banc - 0.1 && T < ev.gare_billet + 0.6) {
        r.pose = poseAccroupi();
        r.emotion = "surpris";
      } else if (T >= ev.gare_coeur) {
        r.pose = poseCoeur(T);
        r.emotion = T >= ev.gare_coeur + 0.6 ? "larmes" : "surpris";
      } else if (T >= ev.gare_billet) {
        r.pose = poseBillet(T);
        r.mainD = <BilletMain />;
        r.emotion = T >= ev.gare_dos ? "inquiet" : "surpris";
      } else {
        r.pose = T < ev.gare_controleur ? poseNote(T) : { ...poseDebout(T, g), tete: [teteVers(a, -12.0, -4.6, 0.8), 0.05] };
        r.emotion = T < ev.gare_controleur ? "curieux" : "inquiet";
      }
      break;
    }
    case "gare.controleur": {
      r.mainG = <Lanterne />;
      if (mv) {
        r.pose = { ...a.pose, brasG: mb(-0.5, 0.1, -0.9) };
        r.emotion = "neutre";
      } else if (T < ev.gare_arrive1 + 1.0) {
        r.pose = { ...poseExplique(T, g), tete: [teteVers(a, -13.0, -9.0, 0.8), 0] };
        r.emotion = "neutre";
      } else {
        // il regarde le train passer
        r.pose = { ...poseDebout(T, g), brasG: mb(-0.5, 0.1, -0.9), tete: [teteVers(a, -1.0, -8.0 + 0.0, 0.9), 0] };
        r.emotion = T >= ev.gare_depart ? "inquiet" : "neutre";
      }
      break;
    }
    case "gare.voyageur": {
      if (T >= ev.gare_monte) {
        r.cache = true;
        break;
      }
      r.mainD = <Valise />;
      r.emotion = "triste";
      if (mv) r.pose = { ...a.pose, brasD: mb(-0.1, -0.1, -0.1) };
      break;
    }
    default:
      break;
  }
  return r;
}

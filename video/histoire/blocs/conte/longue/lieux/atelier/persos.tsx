/**
 * Lieu « atelier » — poses et retouches des personnages (instant par instant, calées sur les événements de la scène).
 */
import React from "react";
import type { Membre, Pose } from "../../../../avatar";
import { poseDebout, melPose } from "../../../../avatar";
import { Bloc } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { DonneesConte } from "../../../lib";
import { poseSerre } from "../../../poses";
import { Carnet } from "../../objets-communs";
import { PI, dans, k01, teteVers, type Retouche } from "./outils";
import { EclatMain } from "./objets";
import { JEUNE_P } from "./histoire";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Carnet rouge : la main gauche le tient devant lui, la droite note. */
export function poseNote(T: number): Pose {
  const w = Math.sin(T * 9) * 0.05;
  return { y: 0, torse: 0.1, tete: [0, 0.3], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.0, -0.15, -1.45), brasD: mb(-1.15 + w, 0.2, -1.55) };
}
/** Travail à l'établi : penchée, bras vers l'avant et le bas, petits gestes précis. */
export function poseTravail(T: number, g = 0): Pose {
  const a = Math.sin(T * 2.3 + g) * 0.05;
  const b = Math.sin(T * 5.1 + g) * 0.04;
  return { y: -0.03, torse: 0.28, tete: [0, 0.4], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-0.85 + a, -0.1, -0.6), brasD: mb(-0.95 + b, 0.1, -0.7) };
}
/** Explique : une main qui ponctue, l'autre sur le tablier. */
export function poseExplique(T: number, g = 0): Pose {
  const m = Math.sin(T * 2.1 + g);
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.7 + g) * 0.2, 0], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.35, 0.05, -1.0), brasD: mb(-1.2 + m * 0.25, -0.25, -0.9 + m * 0.2) };
}
/** Tend la main (bras droit horizontal), le regard vers la personne en face. */
export function poseTend(T: number): Pose {
  return { y: 0, torse: 0.1, tete: [0, 0.05], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.2, 0.05, -0.9), brasD: mb(-1.55 + Math.sin(T * 3) * 0.02, -0.12, -0.12) };
}
/** Lance : k = 0 bras en arrière, k = 1 bras vers l'avant. */
export function poseLance(k: number): Pose {
  return { y: 0, torse: 0.3 * k - 0.1 * (1 - k), tete: [0, 0], jambeG: mb(-0.2 * k, 0.07), jambeD: mb(0.2 * k, 0.07), brasG: mb(-0.2, 0.2), brasD: mb(0.9 * (1 - k) - 1.9 * k, -0.2, -0.3 * (1 - k)) };
}
/** Tient un verre devant lui, le regarde. */
export function poseVerre(T: number): Pose {
  return { y: 0, torse: 0.1, tete: [0, 0.3], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.2, 0.05, -0.1), brasD: mb(-0.85, -0.15, -1.4 + Math.sin(T * 1.5) * 0.04) };
}
/** Honte : mains sur le visage, épaules rentrées. */
export function poseHonte(T: number): Pose {
  return { y: -0.03, torse: 0.22, tete: [0, 0.5], jambeG: mb(-0.05, 0.07), jambeD: mb(0.05, 0.07), brasG: mb(-1.15 + Math.sin(T * 3) * 0.02, -0.25, -2.0), brasD: mb(-1.15, 0.25, -2.0) };
}
/** Lève un verre vers la lumière (regard vers le haut). */
export function poseLeveVerre(T: number): Pose {
  return { y: 0, torse: -0.04, tete: [0, -0.18], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.2, 0.05, -0.4), brasD: mb(-2.0 + Math.sin(T * 1.7) * 0.03, -0.2, -0.5) };
}

const Verre: React.FC = () => (
  <>
    <Bloc p={[0, -0.34, 0]} s={[0.5, 0.64, 0.5]} c="#BFF3EE" brut opacite={0.6} />
    <Bloc p={[0.0, -0.4, 0.26]} s={[0.04, 0.5, 0.02]} c="#FFFFFF" brut />
  </>
);
const VerreFele: React.FC = () => (
  <>
    <Bloc p={[0, -0.42, 0]} s={[0.46, 0.8, 0.46]} c="#9FF0E8" brut opacite={0.7} />
    <Bloc p={[0, -0.45, 0.24]} s={[0.04, 0.7, 0.02]} c="#FFFFFF" brut r={[0, 0, 0.3]} />
  </>
);
/** Bébé blotti dans les bras de la mère (repère de l'avatar : sol, +z devant). */
export const Bebe: React.FC = () => (
  <>
    <Bloc p={[0, 1.78, 0.66]} s={[0.78, 0.42, 0.56]} c="#F1E8D6" />
    <Bloc p={[0.0, 1.78, 0.45]} s={[0.84, 0.46, 0.2]} c="#8FC9D0" />
    <Bloc p={[0.0, 2.06, 0.76]} s={[0.36, 0.34, 0.36]} c="#F4C9A6" />
    <Bloc p={[0.0, 2.24, 0.74]} s={[0.4, 0.12, 0.4]} c="#F1E8D6" />
    <Bloc p={[0.0, 2.1, 0.945]} s={[0.26, 0.1, 0.02]} c="#1B1B20" opacite={0.0} />
  </>
);

type Ev = Record<string, number>;
function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 2.2;
}

export function retoucheAtelier(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const g = a.graine * 10;
  const r: Retouche = {};
  const mv = enMarche(data, id, T);
  switch (id) {
    case "atelier.nar": {
      r.mainG = <Carnet />;
      if (!mv) {
        if (T < ev.atelier_entre - 0.2 || T >= ev.atelier_explique) {
          r.pose = T < ev.atelier_tende - 0.4 ? poseNote(T) : poseDebout(T, g);
          if (T >= ev.atelier_folle && T < ev.atelier_tende) r.emotion = "inquiet";
          else if (T >= ev.atelier_tende) r.emotion = "surpris";
          else if (T >= ev.atelier_visage) r.emotion = "triste";
          else r.emotion = "curieux";
        } else r.pose = poseDebout(T, g);
      } else r.pose = melPoseNote(a.pose);
      if (T >= ev.atelier_dedans) {
        r.pose = { ...poseDebout(T, g), tete: [0, 0.05] };
        r.emotion = T >= ev.atelier_mere ? "larmes" : "surpris";
      }
      break;
    }
    case "atelier.vieille": {
      const v = a;
      const lacetNar = teteVers(v, -2.4, -10.3, 0.6);
      if (T < ev.atelier_explique - 0.3) {
        r.pose = poseTravail(T, g);
        r.mainD = T > ev.atelier_repare - 2 ? <VerreFele /> : undefined;
      } else if (T < ev.atelier_objets - 0.2) {
        r.pose = { ...poseExplique(T, g), tete: [lacetNar + Math.sin(T * 0.7) * 0.1, 0] };
        r.emotion = "neutre";
      } else if (T < ev.atelier_folle) {
        r.pose = poseLeveVerre(T);
        r.mainD = <VerreFele />;
        r.emotion = "apaise";
      } else if (T < ev.atelier_tende - 0.5) {
        r.pose = { ...poseExplique(T, g), tete: [lacetNar, 0] };
        r.emotion = "neutre";
      } else {
        const k = k01(T, ev.atelier_tende - 0.5, ev.atelier_tende + 0.1);
        r.pose = melPose(poseExplique(T, g), poseTend(T), k);
        r.mainD = <EclatMain T={T} echelle={1.4} />;
        r.emotion = "apaise";
      }
      break;
    }
    case "atelier.jeune": {
      const t1 = ev.atelier_garcon - 0.1;
      const tJette = ev.atelier_jete;
      r.opacite = 0.55 * k01(T, t1, t1 + 0.55) * (1 - k01(T, ev.atelier_visage - 1.0, ev.atelier_visage - 0.3));
      r.halo = ["#8FE9E2", 6, 0.28 * (r.opacite / 0.55)];
      r.ry = 0.25;
      if (T < tJette - 0.45) {
        r.pose = poseVerre(T);
        r.mainD = <Verre />;
        r.emotion = "curieux";
      } else if (T < tJette + 0.05) {
        r.pose = poseLance(k01(T, tJette - 0.45, tJette + 0.05));
        r.mainD = T < tJette ? <Verre /> : undefined;
        r.emotion = "sinistre";
      } else {
        r.pose = poseHonte(T);
        r.emotion = "larmes";
      }
      void JEUNE_P;
      break;
    }
    case "atelier.mere": {
      r.pose = { ...poseSerre(), y: Math.sin(T * 1.2) * 0.012, tete: [Math.sin(T * 0.5) * 0.08 + 0.06, 0.18] };
      r.emotion = "apaise";
      r.enfant = <Bebe />;
      break;
    }
    case "atelier.marchand": {
      const m = Math.sin(T * 1.6);
      r.pose = { ...poseDebout(T, g), brasD: mb(-0.5 + m * 0.2, -0.1, -1.0), torse: 0.1 };
      break;
    }
    default:
      break;
  }
  void dans;
  void PI;
  return r;
}
const melPoseNote = (p: Pose): Pose => ({ ...p, brasG: mb(-0.35, 0.05, -1.0), brasD: p.brasD });

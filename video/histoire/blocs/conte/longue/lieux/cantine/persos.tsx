/**
 * Lieu « cantine » — poses et retouches des personnages, instant par instant (calées sur les événements de la scène).
 */
import type { Membre, Pose } from "../../../../avatar";
import { poseAssise, poseDebout } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import type { DonneesConte } from "../../../lib";
import { Carnet } from "../../objets-communs";
import { PI, k01, teteVers, type Retouche } from "./outils";
import { H_ADULTE, H_ENFANT, SIEGE_VIDE } from "./histoire";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });

/** Carnet rouge : la main gauche le tient devant lui, la droite note. */
export function poseNote(T: number): Pose {
  const w = Math.sin(T * 9) * 0.05;
  return { y: 0, torse: 0.1, tete: [0, 0.3], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-1.0, -0.15, -1.45), brasD: mb(-1.15 + w, 0.2, -1.55) };
}
/** Travail devant un plan de travail : penché, bras vers l'avant, petits gestes. */
export function poseTravail(T: number, g = 0): Pose {
  const a = Math.sin(T * 2.3 + g) * 0.08;
  const b = Math.sin(T * 5.1 + g) * 0.06;
  return { y: -0.03, torse: 0.22, tete: [0, 0.35], jambeG: mb(-0.05, 0.08), jambeD: mb(0.05, 0.08), brasG: mb(-0.85 + a, -0.1, -0.6), brasD: mb(-0.95 + b, 0.1, -0.7) };
}
/** Explique : une main qui ponctue, l'autre le long du corps. */
export function poseExplique(T: number, g = 0): Pose {
  const m = Math.sin(T * 2.1 + g);
  return { y: 0, torse: 0.03, tete: [Math.sin(T * 0.7 + g) * 0.15, 0], jambeG: mb(-0.03, 0.07), jambeD: mb(0.03, 0.07), brasG: mb(-0.3, 0.05, -0.8), brasD: mb(-1.2 + m * 0.25, -0.25, -0.9 + m * 0.2) };
}
/** Assis : mange (la main droite monte vers la bouche toutes les 3 s). */
export function poseMange(T: number, h: number, g = 0): Pose {
  const base = poseAssise(T, h);
  const u = (Math.sin((2 * PI * T) / 3.3 + g * 7) + 1) / 2;
  const v = u * u;
  return { ...base, torse: 0.08 + 0.05 * v, tete: [Math.sin(T * 0.3 + g) * 0.12, 0.08 + 0.1 * v], brasD: mb(-0.62 - 1.05 * v, 0.08, -0.75 - 0.95 * v), brasG: mb(-0.55, 0.12, -0.7) };
}
/** Assis, immobile, tête baissée, mains sur la table. */
export function poseTable(T: number, h: number, g = 0): Pose {
  const base = poseAssise(T, h);
  return { ...base, torse: 0.1, tete: [Math.sin(T * 0.3 + g) * 0.05, 0.38], brasG: mb(-0.7, 0.1, -0.5), brasD: mb(-0.7, -0.1, -0.5) };
}
/** Assis, pose les assiettes : bras tendus au-dessus de la table, torse penché. */
export function poseDresse(T: number, h: number, g = 0): Pose {
  const base = poseAssise(T, h);
  const m = Math.sin(T * 4 + g) * 0.08;
  return { ...base, torse: 0.28, tete: [0, 0.3], brasG: mb(-1.25 + m, 0.12, -0.2), brasD: mb(-1.3 - m, -0.12, -0.2) };
}
/** Assis, tire une assiette à lui : un bras tendu sur le côté, l'autre sur la table. */
export function poseTire(T: number, h: number): Pose {
  const base = poseAssise(T, h);
  return { ...base, torse: 0.3, tete: [-0.3, 0.3], brasG: mb(-1.0, 0.1, -0.3), brasD: mb(-1.35, -0.55 + Math.sin(T * 5) * 0.03, -0.1) };
}
/** Assis, figé : regarde la chaise vide, mains crispées sur le bord de la table. */
export function poseFige(T: number, h: number, yaw: number): Pose {
  const base = poseAssise(T, h);
  return { ...base, torse: -0.04, tete: [yaw, 0.05 + Math.sin(T * 1.1) * 0.01], brasG: mb(-0.55, 0.1, -0.9), brasD: mb(-0.55, -0.1, -0.9) };
}
const melPoseNote = (p: Pose): Pose => ({ ...p, brasG: mb(-0.35, 0.05, -1.0), brasD: p.brasD });

function enMarche(data: DonneesConte, id: string, T: number): boolean {
  const a = data.acteur(id, T - 0.05);
  const b = data.acteur(id, T + 0.05);
  if (!a || !b) return false;
  const d = Math.hypot(b.p[0] - a.p[0], b.p[2] - a.p[2]);
  return d > 0.04 && d < 2.2;
}

type Ev = Record<string, number>;

export function retoucheCantine(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const g = a.graine * 10;
  const r: Retouche = {};
  const assis = (a.pose.y ?? 0) < -0.25;
  const [vx, , vz] = SIEGE_VIDE;
  switch (id) {
    case "cantine.nar": {
      r.mainG = <Carnet />;
      const mv = enMarche(data, id, T);
      if (mv) {
        r.pose = melPoseNote(a.pose);
        r.emotion = T < ev.cantine_nar ? "curieux" : "neutre";
      } else if (T < ev.cantine_quittant) {
        r.pose = poseNote(T);
        r.emotion = T < ev.cantine_assis ? "curieux" : T < ev.cantine_remplit ? "inquiet" : "surpris";
      } else {
        r.pose = { ...poseDebout(T, g), tete: [0, 0.05] };
        r.emotion = T >= ev.cantine_mere ? "larmes" : T >= ev.cantine_parole ? "surpris" : "curieux";
      }
      break;
    }
    case "cantine.pere":
    case "cantine.mere":
    case "cantine.enfant": {
      if (!assis) {
        r.emotion = "triste";
        break;
      }
      const enfant = id === "cantine.enfant";
      const h = enfant ? H_ENFANT : H_ADULTE;
      const regard = teteVers(a, vx, vz, 0.9);
      const surpris = T >= ev.cantine_assis - 0.25 && T < ev.cantine_silence;
      if (surpris) {
        r.pose = poseFige(T, h, regard);
        r.emotion = "effraye";
      } else if (T < ev.cantine_p1) {
        r.pose = poseTable(T, h, g);
        r.emotion = id === "cantine.mere" ? "triste" : "neutre";
      } else if (T < ev.cantine_p4 + 1.0) {
        r.pose = id === "cantine.enfant" ? poseTable(T, h, g) : poseDresse(T, h, g);
        r.emotion = "triste";
      } else if (id === "cantine.pere" && T >= ev.cantine_retire - 0.4 && T < ev.cantine_retire + 1.6) {
        r.pose = poseTire(T, h);
        r.emotion = "resolu";
      } else {
        r.pose = poseTable(T, h, g);
        r.emotion = id === "cantine.pere" && T >= ev.cantine_retire ? "sinistre" : "triste";
        if (T >= ev.cantine_silence) r.emotion = "triste";
      }
      break;
    }
    case "cantine.serveuse": {
      const mv = enMarche(data, id, T);
      if (mv) {
        r.emotion = "neutre";
      } else if (T < ev.cantine_serveuse) {
        r.pose = poseTravail(T, g);
        r.emotion = "neutre";
      } else if (T >= ev.cantine_parole - 0.2) {
        r.pose = { ...poseExplique(T, g), tete: [teteVers(a, 2.6, 19.6, 0.7), 0.04] };
        r.emotion = T >= ev.cantine_mere ? "apaise" : "neutre";
      } else {
        r.pose = { ...poseDebout(T, g), tete: [teteVers(a, 2.6, 19.6, 0.7), 0] };
        r.emotion = "neutre";
      }
      break;
    }
    case "cantine.cuisinier": {
      r.pose = poseTravail(T, g);
      break;
    }
    case "cantine.d1":
    case "cantine.d2":
    case "cantine.d3":
    case "cantine.d4": {
      r.pose = poseMange(T, H_ADULTE, g);
      r.emotion = "neutre";
      break;
    }
    default:
      break;
  }
  void k01;
  return r;
}

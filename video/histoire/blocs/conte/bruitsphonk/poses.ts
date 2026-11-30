/**
 * « Bruits phonk » — poses locales : danse phonk calée sur la phase du battement (4 variantes), toux, tape-pied et claquement de mains,
 * main à l'oreille, patient couché dont la main se lève. Conventions de conte/poses.ts : bras x < 0 = vers l'avant, x ≈ -π = levés ;
 * torse > 0 = penché en avant ; tête [lacet, tangage].
 */
import { poseDebout, type Membre, type Pose } from "../../avatar";
import { mel } from "../../maths";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
const TAU = Math.PI * 2;

/** Danse phonk : `ph` = temps (battements), `e` = énergie 0–1, `v` = variante, `g` = graine. Le corps plonge à chaque temps. */
export function poseDansePhonk(ph: number, e: number, v: number, g = 0): Pose {
  const dip = 0.5 + 0.5 * Math.cos(TAU * ph); // 1 sur le temps, 0 à contretemps
  const alt = Math.cos(Math.PI * ph);
  const lac = Math.sin(Math.PI * ph * 0.5 + g) * 0.35 * e;
  const base: Pose = {
    y: -0.16 * e * dip,
    torse: 0.1 + 0.18 * e * dip,
    tete: [lac, 0.12 + 0.3 * e * dip],
    jambeG: mb(-0.1 * e * dip, 0.1 + 0.18 * e * (0.5 + 0.5 * alt), 0.5 * e * dip),
    jambeD: mb(0.1 * e * dip, 0.1 + 0.18 * e * (0.5 - 0.5 * alt), 0.5 * e * dip),
    brasG: mb(0, 0.1),
    brasD: mb(0, 0.1),
  };
  switch (v % 4) {
    case 0: // bras qui pompent en alternance
      base.brasG = mb(mel(-0.4, -2.2, 0.5 + 0.5 * alt * e), 0.15, -0.7 * e);
      base.brasD = mb(mel(-0.4, -2.2, 0.5 - 0.5 * alt * e), -0.15, -0.7 * e);
      break;
    case 1: // balancement latéral des bras
      base.brasG = mb(-0.5 - 0.4 * e, 0.4 + 0.8 * e * (0.5 + 0.5 * alt), -0.3);
      base.brasD = mb(-0.5 - 0.4 * e, 0.4 + 0.8 * e * (0.5 - 0.5 * alt), -0.3);
      break;
    case 2: // poing levé sur le temps
      base.brasD = mb(mel(-0.5, -2.7, dip * e), -0.1, mel(-0.2, -0.9, dip * e));
      base.brasG = mb(-0.7 - 0.5 * e * dip, 0.2, -1.1 * e);
      break;
    default: // les deux bras haut, qui rebondissent
      base.brasG = mb(-2.5 + 0.4 * e * dip, 0.25, -0.2);
      base.brasD = mb(-2.5 + 0.4 * e * dip, -0.25, -0.2);
  }
  return base;
}

/** Quinte de toux : torse plié, une main devant la bouche, secousses rapides entre `t0` et `t0 + 0,9 s`. */
export function poseToux(T: number, t0: number): Pose {
  const u = Math.min(1, Math.max(0, (T - t0) / 0.9));
  const sec = Math.abs(Math.sin(T * 26)) * Math.sin(Math.PI * u);
  return {
    y: -0.1 * sec,
    torse: 0.3 + 0.28 * sec,
    tete: [0, 0.28 + 0.3 * sec],
    jambeG: mb(-0.1, 0.1, 0.25),
    jambeD: mb(0.1, 0.1, 0.25),
    brasG: mb(-0.5, 0.1, -0.7),
    brasD: mb(-1.3, -0.12, -2.0),
  };
}

/** Il fait du bruit : tape du pied, claque des mains au-dessus de la tête (cycle rapide). */
export function poseBruit(T: number): Pose {
  const k = 0.5 + 0.5 * Math.sin(T * 13);
  const c = 0.5 + 0.5 * Math.sin(T * 9);
  return {
    y: -0.05 * k,
    torse: 0.05,
    tete: [0, -0.1],
    jambeG: mb(-0.9 * k, 0.1, 0.9 * k),
    jambeD: mb(0, 0.1, 0.05),
    brasG: mb(-2.4, mel(0.55, -0.05, c), -0.1),
    brasD: mb(-2.4, mel(-0.55, 0.05, c), -0.1),
  };
}

/** Écoute : tête penchée, une main contre l'oreille (le cowbell qui revient). */
export function poseEcoute(T: number, k = 1): Pose {
  const b = poseDebout(T, 0.4);
  return {
    ...b,
    torse: 0.04,
    tete: [0.3 * k, 0.04 + 0.1 * k],
    brasD: mb(-2.35 * k, 0.28 * k, -1.65 * k),
    brasG: mb(0, 0.06),
  };
}

/** Patient couché (à poser avec rx = -π/2) : bras le long du corps ; la main gauche (côté du chevet de Kaï) se lève de `k` (0 à 1) vers le plafond. */
export function posePatient(T: number, k: number): Pose {
  const f = Math.sin(T * 17) * 0.02 * k;
  return {
    y: 0,
    torse: 0,
    tete: [0, 0],
    jambeG: mb(0, 0.05),
    jambeD: mb(0, 0.05),
    brasG: mb(mel(0.04, -0.62, k) + f, 0.12, mel(0, -0.35, k)),
    brasD: mb(0.04, 0.12),
  };
}

/** Médecin ou infirmière penchés vers le lit (légèrement). */
export function posePenche(T: number, k = 0.2): Pose {
  const b = poseDebout(T, 1.1);
  return { ...b, torse: 0.1 + k * 0.4, tete: [0, 0.1 + k * 0.3], brasG: mb(-0.2, 0.08, -0.15), brasD: mb(-0.55 * k - 0.2, 0.08, -0.5 * k - 0.15) };
}

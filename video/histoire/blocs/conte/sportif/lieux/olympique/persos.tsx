/**
 * Lieu « olympique » — poses et retouches des personnages instant par instant, et trajet du ballon (dribble, passe, dunk, chute dans le filet).
 * Convention des bras : x < 0 = vers l'avant, ≈ -π = bras levés (voir ville/anim.ts).
 */
import React from "react";
import type { V3 } from "../../../../geo";
import { poseMarche, type Membre, type Pose } from "../../../../avatar";
import type { Acteur } from "../../../../ville/foule";
import { BALLE_LOCALE, poseCourse, poseDanse, poseDribble, poseJoie, remplirImpacts, uDribble } from "../../../../ville/anim";
import { R_BALLE } from "../../../../ville/lieux";
import type { DonneesConte } from "../../../lib";
import { PI, k01, type Retouche } from "./outils";
import { PODIUM, RIM_X } from "./histoire";

const mb = (x = 0, z = 0, pli = 0): Membre => ({ x, z, pli });
type Ev = Record<string, number>;
const G = 16;

/** Point du repère local d'un acteur (sol, +z devant) → monde. */
export function monde(a: Acteur, v: V3): V3 {
  const e = a.echelle;
  return [a.p[0] + (v[0] * Math.cos(a.ry) + v[2] * Math.sin(a.ry)) * e, a.p[1] + v[1] * e, a.p[2] + (-v[0] * Math.sin(a.ry) + v[2] * Math.cos(a.ry)) * e];
}

/** Saut du dunkeur (décalage vertical des pieds). */
export function sautDunk(ev: Ev, T: number): number {
  const u = (T - ev.olympique_saut) / 0.9;
  return u > 0 && u < 1 ? 1.75 * Math.sin(PI * u) : 0;
}

const memoImpacts = new Map<number, number[]>();
function impacts(ev: Ev): number[] {
  let m = memoImpacts.get(ev.olympique_dribble);
  if (!m) {
    m = remplirImpacts([], ev.olympique_dribble, ev.olympique_passe, 0.46);
    memoImpacts.set(ev.olympique_dribble, m);
  }
  return m;
}

/** Hauteur d'un ballon lâché de `h0` : chute puis rebonds amortis (e = 0,55). */
function chuteHauteur(t: number, h0: number): number {
  let y = h0;
  let v = 0;
  let tt = t;
  for (let n = 0; n < 6; n++) {
    const tf = (v + Math.sqrt(v * v + 2 * G * (y - R_BALLE))) / G;
    if (tt <= tf) return Math.max(R_BALLE, y + v * tt - 0.5 * G * tt * tt);
    tt -= tf;
    v = -(v - G * tf) * 0.55;
    y = R_BALLE;
    if (v < 0.6) return R_BALLE;
  }
  return R_BALLE;
}

/** Position du ballon (monde) à l'instant T, ou null (hors du match rapide). */
export function positionBalle(data: DonneesConte, T: number): V3 | null {
  const ev = data.ev as Ev;
  const mj = data.acteur("olympique.mj", T);
  const c3 = data.acteur("olympique.c3", T);
  if (!mj || !c3) return null;
  if (T >= ev.olympique_dribble && T < ev.olympique_passe) {
    const u = uDribble(impacts(ev), T);
    if (!u) return null;
    const { yBalle } = poseDribble(T, u.u, mj.graine);
    return monde(mj, [BALLE_LOCALE.x, yBalle, BALLE_LOCALE.z]);
  }
  if (T >= ev.olympique_passe && T < ev.olympique_prise) {
    const k = (T - ev.olympique_passe) / (ev.olympique_prise - ev.olympique_passe);
    const a = data.acteur("olympique.mj", ev.olympique_passe) ?? mj;
    const p0 = monde(a, [0, 1.7, 0.7]);
    const p1 = monde(c3, [0, 1.6, 0.8]);
    return [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k + 0.8 * Math.sin(PI * k), p0[2] + (p1[2] - p0[2]) * k];
  }
  if (T >= ev.olympique_prise && T < ev.olympique_saut) return monde(c3, [0, 1.6, 0.85]);
  if (T >= ev.olympique_saut && T < ev.olympique_dunk) {
    const k = k01(T, ev.olympique_saut, ev.olympique_dunk);
    const p = monde(c3, [0, 1.6 + 2.9 * k, 0.8 + 0.2 * k]);
    return [p[0], p[1] + sautDunk(ev, T), p[2]];
  }
  if (T >= ev.olympique_dunk && T < ev.olympique_dunk + 2.4) {
    const t = T - ev.olympique_dunk;
    return [RIM_X - 0.1 - 0.5 * Math.min(1, t / 1.4), chuteHauteur(t, 4.45), -0.1];
  }
  return null;
}

const poseBrasAvant = (g: number, haut = 0): Pose => ({ y: 0, torse: 0.12, tete: [0, 0.05], jambeG: mb(0, 0.05), jambeD: mb(0, 0.05), brasG: mb(-1.25 - haut, 0.18, -0.55), brasD: mb(-1.25 - haut, -0.18, -0.55 + g * 0) });
const poseCroise: Pose = { y: 0, torse: 0, tete: [0, 0], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(-0.55, -0.55, -2.1), brasD: mb(-0.55, 0.55, -2.1) };
const poseAttente = (T: number, g: number): Pose => ({ y: 0, torse: 0, tete: [Math.sin(T * 0.8 + g) * 0.1, 0], jambeG: mb(-0.02, 0.12), jambeD: mb(0.02, 0.12), brasG: mb(0.12, 0.08, -0.1), brasD: mb(0.12, 0.08, -0.1) });
/** Salut : bras droit levé qui agite, bras gauche contre le corps. */
const poseSalut = (T: number): Pose => ({ y: 0, torse: -0.04, tete: [0.1, -0.12], jambeG: mb(-0.03, 0.12), jambeD: mb(0.03, 0.12), brasG: mb(0.1, 0.1, -0.15), brasD: mb(-2.75 + Math.sin(T * 5.2) * 0.18, -0.35, -0.12) });

/** Retouches des personnages (poses, émotions, saut du dunkeur). */
export function retoucheOlympique(data: DonneesConte, id: string, a: Acteur, T: number): Retouche {
  const ev = data.ev as Ev;
  const g = a.graine * 10;
  const r: Retouche = {};
  const n = id.startsWith("olympique.c") ? Number(id.slice(11)) : 0;
  const apresPodium = T >= ev.olympique_podium;
  const surMarche = a.p[1] > 1;
  switch (true) {
    case id === "olympique.mj": {
      if (T >= ev.olympique_dribble && T < ev.olympique_passe) {
        const u = uDribble(impacts(ev), T);
        if (u) {
          const run = poseCourse((a.p[0] + 13) * 2.86 * 0.78);
          r.pose = { ...poseDribble(T, u.u, a.graine).pose, jambeG: run.jambeG, jambeD: run.jambeD };
          r.emotion = "resolu";
        }
      } else if (T >= ev.olympique_passe && T < ev.olympique_passe + 0.45) {
        r.pose = { ...poseCourse((a.p[0] + 13) * 2.86 * 0.78), brasG: mb(-1.6, 0.2, -0.25), brasD: mb(-1.6, -0.2, -0.25), torse: 0.12 };
        r.emotion = "resolu";
      } else if (T >= ev.olympique_dunk + 0.1 && T < ev.olympique_trio) {
        r.pose = poseJoie(T, 0.8);
        r.emotion = "sourire";
      } else if (T >= ev.olympique_trio && T < ev.olympique_podium) {
        r.pose = poseJoie(T + 0.4, 0.55);
        r.emotion = "sourire";
      } else if (apresPodium && !surMarche) {
        r.pose = poseJoie(T, 0.9);
        r.emotion = "sourire";
      } else if (apresPodium) {
        r.pose = T >= ev.olympique_medaille1 - 0.3 ? poseSalut(T) : poseJoie(T, 0.95);
        r.emotion = "sourire";
      } else if (T < ev.olympique_action) {
        r.emotion = T < ev.olympique_ligne ? "neutre" : "resolu";
      }
      break;
    }
    case n > 0: {
      const lacet = (Math.sin(T * 0.9 + g) * 0.3);
      if (T >= ev.olympique_podium) {
        // fête autour du podium (les deux de la marche haute lèvent les bras)
        r.pose = surMarche || a.p[1] > 0.5 ? poseJoie(T + g, 1) : poseDanse(T, T * 6.2 + g, n);
        r.emotion = "sourire";
      } else if (n === 3 && T >= ev.olympique_prise && T < ev.olympique_saut) {
        r.pose = { ...a.pose, brasG: mb(-1.25, 0.2, -0.55), brasD: mb(-1.25, -0.2, -0.55), torse: 0.2 };
        r.emotion = "resolu";
      } else if (n === 3 && T >= ev.olympique_saut && T < ev.olympique_dunk + 0.12) {
        const k = k01(T, ev.olympique_saut, ev.olympique_dunk);
        r.pose = { y: -0.1, torse: -0.1, tete: [0, -0.3], jambeG: mb(-0.5, 0.06, 1.0 * (1 - k)), jambeD: mb(-0.3, 0.06, 0.8 * (1 - k)), brasG: mb(-2.85 * k - 1.2 * (1 - k), 0.2, -0.2), brasD: mb(-2.85 * k - 1.2 * (1 - k), -0.2, -0.2) };
        r.dy = sautDunk(ev, T);
        r.emotion = "resolu";
      } else if (n === 3 && T >= ev.olympique_dunk + 0.12 && T < ev.olympique_trio) {
        r.pose = poseJoie(T, 1);
        r.dy = sautDunk(ev, T);
        r.emotion = "sourire";
      } else if (n === 5 || n === 6) {
        if (T >= ev.olympique_trio) {
          r.pose = poseDanse(T, T * 6.0 + g, n);
          r.emotion = "sourire";
        }
      } else if (T >= ev.olympique_dunk) {
        r.pose = poseJoie(T + g, 0.7 + 0.25 * Math.sin(g));
        r.emotion = "sourire";
      } else if (T >= ev.olympique_action) {
        r.pose = { ...poseAttente(T, g), tete: [lacet, 0] };
        r.emotion = "curieux";
      } else {
        r.pose = { ...poseAttente(T, g), tete: [lacet * 0.4, 0] };
        r.emotion = T >= ev.olympique_ligne ? "resolu" : "neutre";
      }
      break;
    }
    case id === "olympique.coach": {
      r.pose = { ...poseCroise, tete: [Math.sin(T * 0.7) * 0.25, 0.02] };
      r.emotion = "resolu";
      break;
    }
    case id.startsWith("olympique.a"): {
      if (T >= ev.olympique_dunk + 0.3) {
        r.pose = { ...poseMarche(T * 2), brasG: mb(-0.6, 0.9, -0.9), brasD: mb(-0.6, -0.9, -0.9) };
        r.emotion = "surpris";
      }
      break;
    }
    default:
      break;
  }
  void poseBrasAvant;
  void PODIUM;
  return r;
}

/** Ballon de basket (icosaèdre orange et trois cerclages sombres). */
export const Ballon: React.FC<{ p: V3; T: number; r?: number }> = ({ p, T, r = R_BALLE }) => (
  <group position={p} rotation={[T * 5.1, T * 3.3, 0]}>
    <mesh>
      <icosahedronGeometry args={[r, 1]} />
      <meshBasicMaterial color="#F08A28" />
    </mesh>
    {[[0, 0, 0], [PI / 2, 0, 0], [0, PI / 2, 0]].map((q, i) => (
      <mesh key={i} rotation={q as [number, number, number]}>
        <torusGeometry args={[r * 1.012, 0.016, 4, 20]} />
        <meshBasicMaterial color="#14110E" />
      </mesh>
    ))}
  </group>
);

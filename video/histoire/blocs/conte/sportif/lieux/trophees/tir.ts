/**
 * Lieu « trophees » — cycle d'un joueur de quartier : dribble, montée en tir, vol du ballon jusqu'au cercle, rebonds qui le ramènent, puis on recommence (copie réduite des
 * utilitaires de tir : un lieu n'importe rien d'un autre lieu). Convention de l'avatar : `ry` = lacet (face = +z local → monde (sin ry, 0, cos ry)), `echelle` = taille.
 */
import type { V3 } from "../../../../geo";
import { melPose, type Pose } from "../../../../avatar";
import { entre, lisse, mel } from "../../../../maths";
import { BALLE_LOCALE, poseDribble, poseTir, trajetPanier } from "../../../../ville/anim";
import { R_BALLE } from "../../../../ville/lieux";
import type { Emotion } from "../../../../textures";

export const PI = Math.PI;
/** Point du repère local d'un avatar (pieds en `p`, lacet `ry`, taille `e`) exprimé dans le monde. */
export function loc(p: V3, ry: number, e: number, l: V3): V3 {
  return [p[0] + (l[0] * Math.cos(ry) + l[2] * Math.sin(ry)) * e, p[1] + l[1] * e, p[2] + (-l[0] * Math.sin(ry) + l[2] * Math.cos(ry)) * e];
}
export const ryVers = (a: V3, b: V3) => Math.atan2(b[0] - a[0], b[2] - a[2]);

export type EtatJoueur = { p: V3; ry: number; pose: Pose; emotion: Emotion; balle: V3 | null; swish: number };

const yDribble = (y: number, e: number) => Math.max(R_BALLE, y * e);
function balleMain(p: V3, ry: number, e: number, y: number): V3 {
  const q = loc(p, ry, e, [BALLE_LOCALE.x, 0, BALLE_LOCALE.z]);
  return [q[0], yDribble(y, e), q[2]];
}

export type CfgTir = { spot: V3; ry: number; hoop: V3; e: number; t0: number; dribble: number; vol: number; graine: number };
type Cycle = { D: number; prise: number; tir: number; lache: number; vol: number; periode: number; trajet: ReturnType<typeof trajetPanier> };
const caches = new Map<string, Cycle>();
function cycle(c: CfgTir): Cycle {
  const cle = JSON.stringify([c.spot, c.ry, c.hoop, c.e, c.dribble, c.vol]);
  let r = caches.get(cle);
  if (!r) {
    const prise = 0.3;
    const tir = 1.0;
    const lache = c.dribble + prise + 0.62 * tir;
    const sautMax = 0.55 * Math.sin(PI * entre(0.62, 0.5, 0.95));
    const depart = loc([c.spot[0], c.spot[1] + sautMax * 0.9, c.spot[2]], c.ry, c.e, [0, 4.05, 0.45]);
    const retour = balleMain(c.spot, c.ry, c.e, R_BALLE);
    const trajet = trajetPanier(depart, c.hoop, c.vol, retour, 3);
    r = { D: c.dribble, prise, tir, lache, vol: c.vol, periode: lache + trajet.tFin + 0.35, trajet };
    caches.set(cle, r);
  }
  return r;
}

/** Un joueur qui dribble, tire, regarde le ballon revenir, dribble… à l'infini à partir de `t0`. */
export function joueurTir(T: number, c: CfgTir): EtatJoueur {
  const e = c.e;
  const cy = cycle(c);
  const t = Math.max(0, T - c.t0) % cy.periode;
  const base = c.spot;
  if (t < cy.D) {
    const dt = 0.52;
    const { pose, yBalle } = poseDribble(T, (t % dt) / dt, c.graine);
    return { p: base, ry: c.ry, pose, emotion: "resolu", balle: balleMain(base, c.ry, e, yBalle), swish: -1 };
  }
  if (t < cy.D + cy.prise) {
    const k = lisse((t - cy.D) / cy.prise);
    const { pose, yBalle } = poseDribble(T, 0.5, c.graine);
    const tp = poseTir(0);
    const main = balleMain(base, c.ry, e, yBalle);
    const poitrine = loc(base, c.ry, e, tp.balle ?? [0, 1.35, 0.62]);
    return { p: base, ry: c.ry, pose: melPose(pose, tp.pose, k), emotion: "resolu", balle: [mel(main[0], poitrine[0], k), mel(main[1], poitrine[1], k), mel(main[2], poitrine[2], k)], swish: -1 };
  }
  const kTir = (t - cy.D - cy.prise) / cy.tir;
  const dtVol = t - cy.lache;
  const swish = dtVol - cy.vol;
  if (kTir < 1) {
    const { pose, saut, balle } = poseTir(Math.min(1, kTir));
    const p: V3 = [base[0], base[1] + saut * e, base[2]];
    const b: V3 = t < cy.lache && balle ? loc(p, c.ry, e, balle) : cy.trajet.position(dtVol);
    return { p, ry: c.ry, pose, emotion: "resolu", balle: b, swish: swish > 0 ? swish : -1 };
  }
  const b = cy.trajet.position(Math.min(dtVol, cy.trajet.tFin));
  const k = lisse(entre(t, cy.D + cy.prise + cy.tir, cy.D + cy.prise + cy.tir + 0.6));
  return { p: base, ry: c.ry, pose: melPose(poseTir(1).pose, poseDribble(T, 0.62, c.graine).pose, k), emotion: swish > 0 ? "sourire" : "resolu", balle: b, swish: swish > 0 ? swish : -1 };
}

/** Dribble sur place à partir de `t0`. */
export function joueurDribble(T: number, p: V3, ry: number, e: number, t0: number, graine: number): EtatJoueur {
  const u = (Math.max(0, T - t0) % 0.52) / 0.52;
  const { pose, yBalle } = poseDribble(T, u, graine);
  return { p, ry, pose, emotion: "resolu", balle: balleMain(p, ry, e, yBalle), swish: -1 };
}

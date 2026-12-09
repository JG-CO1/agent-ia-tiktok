/**
 * Lieu « campus » — positions des ballons à chaque instant (SANS React), par zone : gymnase (tirs d'entraînement, dribble), quad (panier extérieur),
 * arène (entre-deux, jeu, passe, tir décisif au ralenti, rebond après le filet).
 */
import type { V3 } from "../../../../geo";
import type { Acteur } from "../../../../ville/foule";
import { lisse, mel, mel3 } from "../../../../maths";
import { posBalleTir, tirActif } from "./tir";
import { tirDecisif, tirsGymJ, tirsGymS1, tirsQuad, POS_TIR_ARENE } from "./histoire";

type Ev = Record<string, number>;
type Act = (id: string, T: number) => Acteur | null;
export const PER_DRIBBLE = 1.9;
const fr = (x: number) => x - Math.floor(x);
const vers = (a: Acteur) => ({ f: [Math.sin(a.ry), Math.cos(a.ry)] as [number, number], r: [Math.cos(a.ry), -Math.sin(a.ry)] as [number, number] });

/** Phase de dribble (0 : ballon en haut). */
export const phaseDribble = (T: number, g: number) => fr(T * PER_DRIBBLE + g);
/** Ballon qui rebondit sous la main droite d'un acteur. */
export function balleDribble(a: Acteur, T: number, g: number): V3 {
  const { f, r } = vers(a);
  const ph = phaseDribble(T, g);
  const y = 0.36 + 1.25 * a.echelle * Math.abs(Math.cos(Math.PI * ph));
  return [a.p[0] + f[0] * 0.8 + r[0] * 0.5, y, a.p[2] + f[1] * 0.8 + r[1] * 0.5];
}
/** Ballon sous le bras. */
export function balleSousBras(a: Acteur): V3 {
  const { f, r } = vers(a);
  return [a.p[0] + f[0] * 0.15 + r[0] * 0.95, 1.5 * a.echelle, a.p[2] + f[1] * 0.15 + r[1] * 0.95];
}
const poitrine = (a: Acteur): V3 => {
  const { f } = vers(a);
  return [a.p[0] + f[0] * 0.75, 1.9 * a.echelle, a.p[2] + f[1] * 0.75];
};
const enMouvement = (act: Act, id: string, T: number) => {
  const a = act(id, T);
  const b = act(id, T - 0.12);
  return !!a && !!b && Math.hypot(a.p[0] - b.p[0], a.p[2] - b.p[2]) / 0.12 > 0.8;
};
export const bouge = enMouvement;

export type Ballon = { p: V3; rot: number };

export function ballesGym(ev: Ev, T: number, act: Act): Ballon[] {
  const out: Ballon[] = [];
  const s1 = tirsGymS1(ev);
  const t1 = tirActif(s1, T) ?? s1[s1.length - 1];
  out.push({ p: posBalleTir(t1, T), rot: T * 2 });
  const s2 = act("campus.s2", T);
  if (s2) out.push({ p: balleDribble(s2, T, 0.2), rot: T * 3 });
  const mj = act("campus.mjg", T);
  const j = tirsGymJ(ev);
  if (mj) {
    if (T < ev.campus_gymTir - 0.15) out.push({ p: balleSousBras(mj), rot: 0.4 });
    else out.push({ p: posBalleTir(tirActif(j, T) ?? j[j.length - 1], T), rot: T * 2 });
  }
  return out;
}
export function ballesQuad(ev: Ev, T: number): Ballon[] {
  if (T < ev.campus_saison - 0.4 || T > ev.campus_ext2 + 0.4) return [];
  const L = tirsQuad(ev);
  return [{ p: posBalleTir(tirActif(L, T) ?? L[L.length - 1], T), rot: T * 2 }];
}
/** Ballon de l'arène à l'instant T (ou null). `act` donne les acteurs. */
export function balleArene(ev: Ev, T: number, act: Act): Ballon | null {
  const rot = T * 2.5;
  const arb = act("campus.arb", ev.campus_toss);
  const centre: V3 = [arb ? arb.p[0] : -400, 0, 0];
  if (T < ev.campus_toss) {
    const a = act("campus.arb", T);
    return a ? { p: [a.p[0] + 0.5, 1.9, a.p[2] + 0.55], rot: 0 } : null;
  }
  const apex: V3 = [centre[0], 8.4, 0];
  if (T < ev.campus_tip) {
    const u = (T - ev.campus_toss) / (ev.campus_tip - ev.campus_toss);
    return { p: [centre[0], 2.3 + 6.1 * Math.sin((Math.PI / 2) * Math.min(1, u)), 0.0], rot };
  }
  const tCatch = ev.campus_tip + 0.9;
  const eq3 = (t: number) => act("campus.eq3", t);
  if (T < tCatch) {
    const a = eq3(tCatch);
    if (!a) return null;
    const u = (T - ev.campus_tip) / (tCatch - ev.campus_tip);
    const h = balleDribble(a, tCatch, 0.3);
    const q = mel3(apex, h, u * u);
    return { p: [q[0], q[1], q[2]], rot };
  }
  if (T < ev.campus_passe) {
    const a = eq3(T);
    if (!a) return null;
    return { p: enMouvement(act, "campus.eq3", T) ? balleDribble(a, T, 0.3) : poitrine(a), rot };
  }
  const tir = tirDecisif(ev);
  if (T < ev.campus_prise) {
    const a = eq3(ev.campus_passe);
    if (!a) return null;
    const u = lisse((T - ev.campus_passe) / (ev.campus_prise - ev.campus_passe));
    const q = mel3(poitrine(a), posBalleTir(tir, tir.tG), u);
    return { p: [q[0], q[1] + 0.7 * Math.sin(Math.PI * u), q[2]], rot };
  }
  const fin = tir.tNet + 0.34;
  if (T < fin) return { p: posBalleTir(tir, T), rot };
  // rebonds au sol près du poteau
  const dt = T - fin;
  const x = mel(tir.h[0], tir.h[0] + 2.4, lisse(Math.min(1, dt / 2.4)));
  const z = mel(tir.h[2] - 0.2, tir.h[2] - 3.8, lisse(Math.min(1, dt / 2.4)));
  const y = 0.34 + 1.5 * Math.exp(-1.7 * dt) * Math.abs(Math.sin(Math.PI * dt * 1.9));
  void POS_TIR_ARENE;
  return { p: [x, y, z], rot: rot + dt };
}

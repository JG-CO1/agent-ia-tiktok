/**
 * LA volée. Tout est écrit en TEMPS DE JEU `u` (contact pied-ballon à u = 0 ; filet à u = U_NET). Le corps pivote sur le pied d'appui droit, planté ;
 * la jambe gauche balaie à l'horizontale, le ballon part exactement du cou-de-pied. Sert au match, à l'ouverture et à la statue. PUR.
 */
import * as THREE from "three";
import { CHEVILLE, jambeVers, plante, squelette } from "../../../physique/mouvement";
import { mixM } from "../../../fleurs/poses";
import { ECH, R, TERRAIN, roule } from "../../commun";
import { ballonFilet, type Choc } from "./stade";
import { PI, borne, debout, k01, mel, pt, tr, type M4, type Pose, type V3 } from "./outils";

const E = ECH.adulte;
export type SqP = ReturnType<typeof squelette>;
/** Point d'appui du pied droit. */
export const APP: V3 = [0.1, 0, 26.3];
export type Corps = { p: V3; ry: number; pose: Pose; sq: SqP };
/** Angles de tête (lacet, tangage) pour regarder un point, quel que soit le buste. */
export function versTete(sq: SqP, cible: V3, maxY = 1.05, haut = -0.8, bas = 0.62): [number, number] {
  const q = new THREE.Vector3(...cible).applyMatrix4(sq.torse.clone().invert()); q.y -= 1.4;
  return [borne(Math.atan2(q.x, q.z), -maxY, maxY), borne(-Math.atan2(q.y, Math.hypot(q.x, q.z)), haut, bas)];
}
/** Le corps à l'instant de jeu `u`. `app` = appui, `cap` = rotation de toute la scène, `cible` = point regardé, `T` = temps qui respire. */
export function corpsVolee(u: number, o: { app?: V3; cap?: number; cible?: V3; T?: number } = {}): Corps {
  const app = o.app ?? APP, T = o.T ?? u, arme = k01(u, -0.62, -0.2), x = borne((u + 0.17) / 0.17), tir = x * x, y = borne(u / 0.26), suite = 1 - (1 - y) * (1 - y), fin = k01(u, 0.36, 0.92), g = k01(u, -1.1, -0.6) * (1 - arme);
  const ry = (o.cap ?? 0) + 0.62 + 0.4 * arme - 0.62 * tir - 0.7 * suite + 0.2 * fin, phi = (0.1 * arme + 0.32 * tir + 0.02 * suite) * (1 - fin);
  const p: V3 = [app[0] + Math.cos(ry) * 0.23 * E, app[1], app[2] - Math.sin(ry) * 0.23 * E], r = 0.04 * Math.sin(T * 2.2);
  const base = plante(p, ry, E, { ...debout(T), y: -0.05 - 0.05 * g, torse: -0.1 + 0.14 * g, bg: [-0.3 + r, 0.62 + 0.2 * g, -0.45], bd: [-0.3 - r, 0.62 + 0.2 * g, -0.45] });
  const jg = mixM(mixM(mixM(mixM(mixM(base.jg, [-0.25, 0.3, 1.15], k01(arme, 0, 0.45)), [0.55, 0.62, 1.35], k01(arme, 0.3, 1)), [-0.22, 1.26, 0.16], tir), [-1.5, 0.5, 0.1], suite), base.jg, fin);
  const libre = 1 - fin, bras = (a: number, b: number, c: number, d: number) => mel(mel(mel(a, b, arme), c, tir), d, suite);
  const q: Pose = {
    ...base, y: mel(base.y ?? 0, -0.07 + 0.05 * suite, arme * libre), torse: mel(base.torse ?? 0, bras(-0.1, 0.12, 0.04, 0.16), arme * libre), roulis: 0,
    bg: mixM(base.bg, [bras(-0.3, -0.75, 0.55, 0.8), bras(0.62, 1.05, 1.15, 0.8), -0.35], arme * libre), bd: mixM(base.bd, [bras(-0.3, 0.35, -0.75, -1.05), bras(0.62, 1.15, 1.38, 0.95), -0.3], arme * libre), jg,
  };
  let sq = squelette(p, ry, q, E); q.jd = jambeVers(sq, "d", app);
  sq = squelette(p, ry, q, E);
  if (o.cible) { const [a, b] = versTete(pencher(sq, app, ry, phi), o.cible); q.tete = [a, b, 0]; sq = squelette(p, ry, q, E); }
  sq = pencher(sq, app, ry, phi);
  const flex = mel(mel(mel(0, 0.75, arme), 1.02, tir), 0.85, suite) * libre;
  const gm = sq.genouG.elements, plat = -Math.atan2(gm[4] * Math.sin(ry) + gm[6] * Math.cos(ry), gm[5]);
  sq.piedG = tr(sq.genouG, [0, -0.34, 0], [mel(plat, flex, k01(arme * libre, 0.25, 0.8)), 0, 0]); sq.piedD = tr(null, [app[0], app[1] + CHEVILLE * E, app[2]], [0, ry, 0], E, "YXZ");
  return { p, ry, pose: q, sq };
}
/** Bascule rigide du corps vers sa droite, autour de l'appui. */
function pencher(sq: SqP, app: V3, ry: number, phi: number): SqP {
  if (Math.abs(phi) < 1e-4) return { ...sq };
  const A = tr(null, app, [0, ry, 0]), P = A.clone().multiply(tr(null, [0, 0, 0], [0, 0, phi])).multiply(A.clone().invert()), r = {} as Record<string, M4>;
  for (const k of Object.keys(sq) as Array<keyof SqP>) r[k] = P.clone().multiply(sq[k]!);
  return r as unknown as SqP;
}
/** Centre du ballon posé sur le cou-de-pied (contact), et normale du pied. */
export function contact(c: Corps): { b: V3; n: V3 } { const b = pt(c.sq.piedG, [0, 0.03 + R / E - 0.03, 0.13]), a = pt(c.sq.piedG, [0, 0, 0]), h = pt(c.sq.piedG, [0, 1, 0]), l = Math.hypot(h[0] - a[0], h[1] - a[1], h[2] - a[2]); return { b, n: [(h[0] - a[0]) / l, (h[1] - a[1]) / l, (h[2] - a[2]) / l] }; }
export const CONTACT = contact(corpsVolee(0));
export const U_NET = 0.5;
export const LUCARNE: Choc = { t: U_NET, x: 4.02, y: 3.38, force: 1.2 };
const NET: V3 = [LUCARNE.x, LUCARNE.y, TERRAIN.p + 2.4 * (1 - 0.35 * (LUCARNE.y / TERRAIN.hBut)) - R];
/** Le ballon : il tombe du ciel, touche le pied, file en lucarne, pousse le filet, retombe. `ecrase` = écrasement sur le pied. */
export function ballonVolee(u: number): { p: V3; rot: V3; ecrase: number; axe: V3 } {
  const b = CONTACT.b, n = CONTACT.n, ec = u < -0.004 ? 0 : u < 0.03 ? Math.max(0, 1 - Math.abs(u - 0.004) / 0.026) : 0;
  if (u < 0) { const w = -u; return { p: [b[0] + 2.0 * w, b[1] + 22 * w - 3 * w * w, b[2] + 0.5 * w], rot: [0.9 - 7 * w, 0.4, 0.3 + 3 * w], ecrase: ec, axe: n }; }
  if (u < U_NET) { const k = u / U_NET; return { p: [mel(b[0], NET[0], k), mel(b[1], NET[1], k) + 4 * 0.36 * k * (1 - k), mel(b[2], NET[2], k)], rot: [0.9 + 16 * u, 0.4 + 2 * u, 0.3], ecrase: ec, axe: n }; }
  const f = ballonFilet(u, LUCARNE), dz = NET[2] - f.p[2]; return { p: u < U_NET + 0.02 ? [f.p[0], f.p[1], f.p[2]] : f.p, rot: [0.9 + 8 + f.rot[0] + roule(dz * 0.4, PI)[0], 1.4, 0.3], ecrase: 0, axe: n };
}
export const NET_P = NET;

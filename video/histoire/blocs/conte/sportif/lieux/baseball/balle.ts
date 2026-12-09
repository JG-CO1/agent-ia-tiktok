/**
 * Lieu « baseball » — trajectoire de la balle selon les instants clés (histoire.ts) : dans le gant du lanceur, armée, lancer, frappe faible roulée vers
 * l'arrêt-court, relance vers la première base. Fonction pure du temps (SANS React) : le décor la dessine, les plans peuvent la suivre.
 */
import type { V3 } from "../../../../geo";
import { entre, lisse, mel3 } from "../../../../maths";
import { DUREE_LANCER, DUREE_RELANCE } from "./persos";
import { POS_B1, POS_SS_PRISE } from "./histoire";

type Ev = Record<string, number>;
const GANT_L: V3 = [0.15, 3.1, 16.1];
const CLES: Array<[number, V3]> = [
  [0, GANT_L],
  [0.3, [0.0, 5.7, 16.3]],
  [0.5, [-0.7, 3.9, 18.5]],
  [0.66, [-0.5, 4.7, 15.0]],
];
const MARBRE_BALLE: V3 = [0.15, 2.3, 0.6];
const PRISE_BALLE: V3 = [POS_SS_PRISE[0] - 0.2, 1.3, POS_SS_PRISE[2] - 0.7];
const GANT_B1: V3 = [POS_B1[0] - 0.3, 2.2, POS_B1[2] + 0.5];

export function positionBalle(ev: Ev, T: number): V3 {
  const k = (T - ev.baseball_lancer) / DUREE_LANCER;
  if (T < ev.baseball_relache) {
    if (k <= 0) return GANT_L;
    for (let i = 0; i < CLES.length - 1; i++) if (k < CLES[i + 1][0]) return mel3(CLES[i][1], CLES[i + 1][1], lisse((k - CLES[i][0]) / (CLES[i + 1][0] - CLES[i][0])));
    return CLES[CLES.length - 1][1];
  }
  if (T < ev.baseball_contact) {
    const u = (T - ev.baseball_relache) / (ev.baseball_contact - ev.baseball_relache);
    const p = mel3(CLES[CLES.length - 1][1], MARBRE_BALLE, u);
    return [p[0], p[1] + 0.35 * Math.sin(Math.PI * u), p[2]];
  }
  if (T < ev.baseball_prise) {
    const u = (T - ev.baseball_contact) / (ev.baseball_prise - ev.baseball_contact);
    const p = mel3(MARBRE_BALLE, PRISE_BALLE, u);
    const rebond = 0.3 + 1.7 * Math.abs(Math.sin(Math.PI * 3.5 * u + 0.5)) * Math.pow(1 - u, 1.2) * entre(u, 0.05, 0.2);
    return [p[0], u > 0.9 ? mel3([0, rebond, 0], [0, PRISE_BALLE[1], 0], (u - 0.9) / 0.1)[1] : (u < 0.12 ? p[1] * (1 - u / 0.12) + 0.5 * (u / 0.12) : rebond), p[2]];
  }
  const tr = ev.baseball_relance + 0.3 * DUREE_RELANCE; // moment où la balle quitte la main de l'arrêt-court
  if (T < tr) return PRISE_BALLE;
  const tf = ev.baseball_arrivee1 - tr;
  const u = Math.min(1, (T - tr) / tf);
  const p = mel3([PRISE_BALLE[0], 2.6, PRISE_BALLE[2]], GANT_B1, u);
  return [p[0], p[1] + 4.4 * Math.sin(Math.PI * u), p[2]];
}

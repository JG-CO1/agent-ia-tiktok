/** NIVEAU 99 (version 2) — « QUATRE SECONDES » : la lumière du combat. Dedans, la lampe de la cuisine qui se balance ; dehors, une nuit bleue où la maison ouverte éclaire la rue. PUR. */
import type { Eclairage } from "../../../atelier/Scene";
import { k01, mel, type V3 } from "../../../fleurs/poses";
import { HEURE, type Donnees } from "../../commun";
import { CHOCS, D, U, enDuel, flash } from "./duel";

export const NOIR: Eclairage = { ...HEURE.nuit, ciel: { ...HEURE.nuit.ciel, zen: "#0B1638", mil: "#0B1638", hor: "#0B1638", nuages: 0, nuit: 0, halo: 0, disque: 0 } };
const DEHORS: Eclairage = { ...HEURE.sommet, ciel: { ...HEURE.sommet.ciel, zen: "#33477F", mil: "#5668A8", hor: "#8E92C6", nuages: 0.25, nuit: 0.55 }, envI: 0.42, hemi: ["#AEBDEE", "#5E648A", 0.95], soleil: { dir: [0.45, 0.72, -0.62], c: "#C9D6FF", i: 1.5, ombre: 0.5 }, appoint: ["#E6ECFF", 0.3] };
/** Un éclat de lumière à chaque gros coup (il s'éteint en une demi-seconde, sans jamais clignoter). */
const coup = (d: Donnees, T: number): number => { const t = D(d), u = U(d, T); return [...CHOCS(d), t.coude, t.genou].reduce((m, x) => (u > x ? Math.max(m, Math.exp(-(u - x) / 0.28)) : m), 0); };
export function lumiereDuel(d: Donnees, T: number, dehors: boolean, bal: number): Eclairage | null {
  if (!enDuel(d, T)) return null; if (flash(d, T)) return NOIR; const t = D(d), c = Math.round(12 * coup(d, T)) / 12, ch = k01(T, t.charge, t.saute) * (T < t.grand ? 1 : 0), eteint = T > t.grand ? k01(T, t.poussiere, t.deux + 0.4) : 1;
  if (dehors) return { ...DEHORS, lampes: [{ p: [0, 3.2, -7.6] as V3, c: "#FFDDB8", i: 46 + 70 * c, dd: 26 }, { p: [0, 3.6, -3.4] as V3, c: "#FFE4C8", i: 40 + 50 * c, dd: 14 }, { p: [2.6, 4.6, 0.4] as V3, c: "#FFDDB8", i: 26, dd: 14 }, { p: [-14.5, 3.4, -3] as V3, c: "#FFDDB8", i: 16, dd: 12 }] };
  const a = mel(1, 0.42, ch) * mel(0.75, 1, eteint);
  return { ...HEURE.nuit, hemi: [HEURE.nuit.hemi[0], HEURE.nuit.hemi[1], (HEURE.nuit.hemi[2] as number) * mel(1.15, 0.8, ch)], lampes: [{ p: [3.9 + 3.0 * Math.sin(bal), 4.3, 1.4] as V3, c: "#FFDDB8", i: 34 * a, dd: 15 }, { p: [3.4, 3.4, -2.2] as V3, c: "#FFE9D4", i: 15 * a + 30 * c, dd: 11 }, { p: [-3.4, 4.9, 1.6] as V3, c: "#C9D4FA", i: 20 * a, dd: 14 }, { p: [0.2, 3.2, -6.8] as V3, c: "#A9C2FF", i: 26, dd: 11 }, { p: [0.2, 5.6, -1.6] as V3, c: "#A9CCFF", i: 60 * ch, dd: 13 }] };
}
/** La poussière : épaisse après le grand coup, elle retombe pendant « Deux. Le mec a pas bougé. » */
export const brumeDuel = (d: Donnees, T: number, dehors: boolean): [string, number, number] => { const t = D(d); if (dehors) return ["#7F8CC2", 60, 320]; if (T < t.poussiere - 0.05 || T > t.rueB + 6) return ["#B9C6EA", 55, 300]; const k = k01(T, t.poussiere + 0.9, t.deux + 2.3) ** 2.2; return ["#C9D0DF", mel(0.5, 40, k * k), mel(6.4, 240, k)]; };

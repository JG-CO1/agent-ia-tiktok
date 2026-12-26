/** NIVEAU 99 (version 2) — LE GRAND COMBAT : la lumière. Le soleil se couche sur la mer de nuages (pêche, lilas, bleus : ni rouge ni or) ; quand Nino charge, tout le ciel perd sa lumière. PUR. */
import type { Eclairage } from "../../../atelier/Scene";
import { k01, mel } from "../../../fleurs/poses";
import { HEURE, type Donnees } from "../../commun";
import { D, enDuel, flash, ouDuel } from "./duel";

const h2 = (c: string): number[] => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)), melC = (a: string, b: string, k: number): string => { const A = h2(a), B = h2(b); return `#${A.map((x, i) => Math.round(mel(x, B[i], k)).toString(16).padStart(2, "0")).join("")}`; };
export const NOIR: Eclairage = { ...HEURE.nuit, ciel: { ...HEURE.nuit.ciel, zen: "#0B1638", mil: "#0B1638", hor: "#0B1638", nuages: 0, nuit: 0, halo: 0, disque: 0 } };
const COUCHANT: Eclairage = { ...HEURE.aube, ciel: { ...HEURE.aube.ciel, zen: "#5F82CE", mil: "#D4AED6", hor: "#FFBFC0", sol: [-0.86, 0.1, -0.5], solC: "#FFE4E0", nuages: 0.35, halo: 0.6, disque: 1 }, envI: 0.5, hemi: ["#EBD8F0", "#D9AEB6", 1.05], soleil: { dir: [-0.55, 0.5, 0.42], c: "#FFD2C4", i: 2.2, ombre: 0.5 }, appoint: ["#FFF0EA", 0.32] };
const RUE_NUIT: Eclairage = { ...HEURE.sommet, ciel: { ...HEURE.sommet.ciel, zen: "#6C7DBC", mil: "#98A2D0", hor: "#C7BEDC", nuages: 0.2, nuit: 0.1 }, hemi: ["#D2D4F2", "#8E88A6", 1.05], soleil: { dir: [-0.12, 0.85, -0.35], c: "#F2E0EC", i: 1.6, ombre: 0.5 }, appoint: ["#F4EEFF", 0.34] };
/** 0..1 : le ciel s'éteint pendant la charge, il se rallume avec l'onde. */
export const sombre = (d: Donnees, T: number): number => { const t = D(d); return k01(T, t.un - 0.5, t.trois + 0.3) * (1 - k01(T, t.onde, t.onde + 0.5)); };
const PAS = new Map<number, Eclairage>();
function ciel(k0: number): Eclairage {
  const k = Math.round(k0 * 24) / 24; let e = PAS.get(k); if (e) return e; const c = COUCHANT, m = (a: string, b: string) => melC(a, b, k);
  e = { ...c, ciel: { ...c.ciel, zen: m(c.ciel.zen, "#1E2B62"), mil: m(c.ciel.mil, "#4B4C8E"), hor: m(c.ciel.hor, "#8E78AC"), halo: mel(0.6, 0.15, k), disque: 1 }, envI: mel(0.5, 0.34, k), hemi: [m("#EBD8F0", "#8E9AE0"), m("#D9AEB6", "#5A5890"), mel(1.05, 0.72, k)], soleil: { ...c.soleil, c: m("#FFD2C4", "#A8B4F4"), i: mel(2.2, 1.0, k) }, appoint: [m("#FFF0EA", "#CFDBFF"), 0.32] }; PAS.set(k, e); return e;
}
/** La lumière du combat, ou null : celle de la chambre. */
export function lumiereDuel(d: Donnees, T: number): Eclairage | null {
  if (!enDuel(d, T)) return null; if (flash(d, T)) return NOIR; const t = D(d), o = ouDuel(d, T); if (o === "rue") { const f = t.eclair.reduce((a, x) => a + (T > x - 0.02 && T < x + 0.7 ? 1 - (T - x) / 0.72 : 0), 0), i = 1.6 + 2.2 * Math.round(8 * Math.min(1, f)) / 8; return { ...RUE_NUIT, soleil: { ...RUE_NUIT.soleil, i }, hemi: [RUE_NUIT.hemi[0], RUE_NUIT.hemi[1], 1.05 + 0.12 * (i - 1.6)] }; }
  return o === "ciel" ? ciel(sombre(d, T)) : null;
}
export const brumeDuel = (d: Donnees, T: number): [string, number, number] => { if (!enDuel(d, T)) return ["#B9C6EA", 55, 300]; const o = ouDuel(d, T); return o === "ciel" ? [melC("#F4CDC8", "#7F72AA", sombre(d, T)), 120, 620] : o === "rue" ? ["#A9ACD2", 70, 420] : ["#B9C6EA", 55, 300]; };

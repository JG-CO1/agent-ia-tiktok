/**
 * Lieu « rue », version 2 du film : « Lui, c'est Cendre. Là où il passe, y'a plus rien qui brille. » (docs/NIVEAU-99-COMBATS.md, partie 5). PUR.
 * Pendant la deuxième phrase, on voit ce que la voisine raconte : la rue la nuit, Cendre qui la descend, et les fenêtres et les réverbères qui s'éteignent dans son dos.
 */
import { bx, fondre, type ListeO } from "../../../atelier/dessin";
import type { Eclairage, Lampe } from "../../../atelier/Scene";
import { alea, borne, k01, mel, pt, type V3 } from "../../../fleurs/poses";
import { suit, trajet } from "../../../physique/mouvement";
import { ECH, FACE, HEURE, billes, ou, perso, t, trou, type ActeurM, type Cam3, type Donnees } from "../../commun";
import { FACADES, H_REV, REVERBERES, maFacade, repFac } from "./decor";
import { au, sol } from "./geo";

/** Coupes : la voisine relève la tête, la rue la nuit, retour à la voisine (« Il vit dans la tour. »). Infinity dans la version 1. */
export const CE = (d: Donnees): { dit: number; nuit: number; fin: number } => { const [a] = trou(d, "cendre"); return a < Infinity ? { dit: a, nuit: t(d, 5, 29) - 0.13 - 0.2, fin: t(d, 1, 450) - 0.19 } : { dit: Infinity, nuit: Infinity, fin: Infinity }; };
export const enNuit = (d: Donnees, T: number): boolean => { const c = CE(d); return T >= c.nuit - 1e-3 && T < c.fin - 1e-3; };

const V = 3.5, Z0 = -21.4, X = -0.35;
const marche = (d: Donnees) => trajet([[X, Z0 - 12], [X, Z0 + 30]], CE(d).nuit - 12 / V - 0.16, V);
export function cendreQuiPasse(d: Donnees, T: number): ActeurM[] {
  const s = suit(marche(d), T, ECH.n99, sol, { haut: { bg: [0.05, 0.2, -0.3], bd: [-0.16, 0.22, -0.42], torse: 0.12, tete: [0, 0.06, 0] }, amp: 0.62, g: 3 });
  return [perso("n99", s.p, s.ry, s.pose, FACE.vide, { habit: { vent: [0.12, 0, -0.75], charge: 0.1, sol: s.p[1] } })];
}
/** 1 = encore allumé, 0 = il est passé. `av` : il éteint un peu avant d'arriver. */
const allume = (d: Donnees, T: number, z: number, av = 1.4): number => 1 - k01(T, CE(d).nuit + (z - av - Z0) / V, CE(d).nuit + (z - av - Z0) / V + 0.22);
const eteintA = (d: Donnees, z: number, av = 1.4): number => CE(d).nuit + (z - av - Z0) / V;
/** Les instants où un réverbère s'éteint, dans l'ordre (pour les sons). */
export const extinctions = (d: Donnees): number[] => [...new Set(REVERBERES.map((p) => Math.round(eteintA(d, p[2]) * 20) / 20))].sort((a, b) => a - b);
export function facadesNuit(L: ListeO, d: Donnees, T: number): void { for (const f of FACADES) fondre(L, maFacade(f.id, mel(0.3, 1, allume(d, T, f.z) > 0.5 ? 1 : 0), allume(d, T, f.z) > 0.5)); }
export function reverberesNuit(L: ListeO, d: Donnees, T: number): void { for (const p of REVERBERES) { const k = allume(d, T, p[2]); if (k > 0.05) bx(L, [p[0], p[1] + H_REV + 0.42, p[2]], [0.46, 0.7, 0.46], "#FFDCA0", "lum", undefined, null, 0.3 + 1.6 * k, false); } }
/** Ce qui s'éteint part vers lui : des petites lumières quittent la fenêtre ou la lampe, et entrent dans sa main ouverte. */
export function lumieresVolees(L: ListeO, d: Donnees, T: number, A: ActeurM[], cam: Cam3): void {
  const g = A.find((a) => a.id === "n99"); if (!g) return; const main = ou(g, "mainD"), P: Array<{ p: V3; t: number; k: number }> = [];
  const part = (de: V3, t0: number, i: number): void => { const u = (T - t0 - 0.05 * (i % 5)) / 0.95; if (u <= 0 || u >= 1) return; const e = u * u * (3 - 2 * u), h = 0.9 * Math.sin(Math.PI * u) * (alea(i * 7) + 0.3); P.push({ p: [mel(de[0], main[0], e), mel(de[1], main[1], e) + h, mel(de[2], main[2], e)], t: 0.2 * (1 - 0.6 * u), k: borne(4 * (1 - u)) }); };
  REVERBERES.forEach((p, j) => { for (let i = 0; i < 4; i++) part([p[0], p[1] + H_REV + 0.4, p[2]], eteintA(d, p[2]), j * 10 + i); });
  FACADES.forEach((f, j) => { if (!f.cote) return; for (let i = 0; i < 6; i++) part(pt(repFac(f), [(alea(j * 13 + i) - 0.5) * f.l * 0.7, 2.2 + (i % f.et) * 2.6, 0.4]), eteintA(d, f.z), 100 + j * 10 + i); });
  if (P.length) billes(L, P, T, cam);
}
const la = (p: V3, c: string, i: number, dd: number): Lampe => ({ p, c, i, dd });
export function lumiereCendre(d: Donnees, T: number): Eclairage {
  const lampes = REVERBERES.slice(0, 4).map((p) => la([p[0] - Math.sign(p[0]) * 0.5, p[1] + H_REV + 0.2, p[2]], "#FFD7A0", 15 * allume(d, T, p[2]) + 0.001, 15));
  return { ...HEURE.nuit, envI: 0.34, hemi: ["#9DB2F2", "#434B70", 0.78], soleil: { dir: [-0.35, 0.8, 0.5], c: "#B4C6FF", i: 1.35, ombre: 0.55 }, lampes };
}
export const P_CAM = (k: number): { pos: V3; s: V3 } => { const a = au(-1.5, mel(-1.6, -0.6, k)); return { pos: [a[0], a[1] + mel(0.95, 0.8, k), a[2]], s: [X, a[1] + 2.1, 0] }; };

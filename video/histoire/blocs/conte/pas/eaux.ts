/**
 * L'EAU QUI REFUSE — PUR. Deux nappes, une de chaque côté du chemin, dont le bord suit les empreintes (histoire.ts) : il remonte en petit mur, une lèvre d'écume, et ne touche jamais un pas.
 * La nappe passe SOUS le sable là où elle s'arrête (aucun trou, aucun bord coupé). Vrai rendu : Eau.tsx ; croquis et physique : `eauxEnBlocs`.
 */
import { bx, type ListeO } from "../atelier/dessin";
import { BOUTON, relief } from "./sable";
import { E, LAT_R, PAS, PI, V_FIN, Z0, borne, k01, ligne, lisse, maree, mel, planDe, vagueBouton, type Donnees, type Lieu, type V3 } from "./histoire";

/** Un point : place, repère des motifs, hauteur 0..1 (couleur : nuit → turquoise → aigue-marine), écume, opacité. */
export type Point = { p: V3; l: V3; s: number; e: number; o: number };
export type Grille = { nu: number; nv: number; f: (u: number, v: number) => Point };
export type Eau = { id: string; G: Grille; ordre: number; ech: number };
/** Le passage : son milieu, sa demi-largeur de chaque côté, et s'il est ouvert (0..1) à cet endroit. */
type Passage = { c: (z: number) => number; w: (z: number, cote: 1 | -1) => number; ouv: (z: number) => number };
type Nappe = { cote: 1 | -1; pa: Passage; /** la vague est arrivée jusque-là */ front: number; /** la zone dessinée finement : [près, loin] */ zone: [number, number]; niv: number; levre: number; /** retirée 0..1 */ bas: number; /** film d'eau transparent à droite, sur les petits pas */ film?: boolean; crete?: number; large?: number; fond?: number; /** finesse dans la longueur */ nv?: number; sol?: (x: number, z: number) => number };
const g2 = (x: number): number => Math.exp(-x * x);

/** Bord festonné : l'eau contourne chaque empreinte de Ruben. */
export const bordPas = (z: number, cote: 1 | -1, z0: number, T: number): number => { const ph = cote > 0 ? 0 : PAS; return LAT_R + 0.52 + 0.1 * Math.cos((2 * PI * (z - z0 + ph)) / (2 * PAS)) + 0.025 * Math.sin(z * 2.3 + T * 2.2) + 0.02 * Math.sin(z * 5.1 - T * 3.1); };

export function nappe(T: number, n: Nappe): Grille {
  const [za, zb] = n.zone, LARGE = n.large ?? 110, FOND = n.fond ?? 150, sol = n.sol ?? ((x: number, z: number) => relief(x, z));
  const F = Math.min(za, n.front + 1.6);
  return { nu: 62, nv: n.nv ?? 190, f: (u, v) => {
    const U = u < 0.5 ? 2.6 * (u / 0.5) ** 1.6 : 2.6 + (LARGE - 2.6) * ((u - 0.5) / 0.5) ** 2.6, z = v < 0.8 ? mel(F, zb, v / 0.8) : zb - FOND * ((v - 0.8) / 0.2) ** 2.4;
    const ouv = n.pa.ouv(z), retire = n.bas, w = n.pa.w(z, n.cote) * ouv + (n.cote < 0 ? retire * (13 + 1.1 * Math.sin(z * 0.21) + 0.6 * Math.sin(z * 0.53 + 1)) : retire * 1.4), x = n.pa.c(z) + n.cote * (w + U);
    const D = n.front + 0.45 * Math.sin(x * 0.55 + 1) + 0.25 * Math.sin(x * 1.35 - T * 2) - 0.8 * g2((U + w) / 1.1) * ouv - z; // distance derrière la vague
    const Uc = U + 4 * (1 - ouv), rf = lisse(D / 0.8), bordU = mel(1, lisse((U + 0.02) / 0.3), ouv), houle = (0.035 * Math.sin(x * 0.8 - T * 1.3 + z * 0.35) + 0.03 * Math.sin(z * 1.15 + T * 1.7 + x * 0.3) + 0.014 * Math.sin(x * 2.9 + z * 2.3 + T * 3.1)) * lisse(U / 1.6 + 1 - ouv) * mel(1, 3, lisse((U - 12) / 40));
    const film = n.film && n.cote > 0 ? mel(0.34, 1, lisse((U - 1.15) / 1.0)) : 1, niv = n.niv * film * (n.cote > 0 ? 1 - 1.7 * retire : 1 - 0.55 * retire);
    const lev = n.levre * ouv * film * g2((U - 0.24) / 0.2) * (0.85 + 0.2 * Math.sin(z * 3.7 - T * 5) + 0.12 * Math.sin(z * 7.9 + T * 6)) * (1 - 0.7 * retire), cr = n.crete ?? 0.42, crete = cr * g2((D - 0.85) / 0.62) + 0.22 * cr * g2((D - 3.4) / 0.9);
    const y = -0.07 + (niv + 0.07 + houle + crete) * rf * bordU + lev * rf, prof = y - sol(x, z), rive = n.cote > 0 ? lisse((U - 3) / 1.5) * (1 - lisse(Math.abs(prof) / 0.05)) : 0;
    const e = Math.max(0.92 * ouv * (1 - lisse((U - 0.1) / 0.24)), 0.96 * (1 - lisse((D - 0.35) / 0.9)), 0.7 * g2((D - 1.0) / 0.42) * borne(cr * 2), 0.55 * lisse((Math.sin(D * 1.9 + 0.9 * Math.sin(x * 0.8)) - 0.7) / 0.3) * lisse(D / 1.2) * (1 - lisse((D - 6) / 7)) * borne(cr * 2), 0.9 * rive, 0.5 * g2((U - 0.75 - 0.2 * Math.sin(z * 1.3 + T)) / 0.12) * ouv, n.cote < 0 ? retire * 0.75 * g2((U - 1.3) / 0.35) : 0);
    return { p: [x, y, z], l: [x, z * 0.9 + (n.crete ? T * 1.5 : 0), 0], s: borne(mel(mel(0.84, 0.62, lisse(Uc / 1.6)), 0.3, lisse((Uc - 2) / 14)) + 0.5 * crete + 0.35 * lev), e, o: (film < 1 ? mel(0.42, 0.93, lisse((U - 0.9) / 1.3)) : mel(0.72, 0.94, lisse(Uc / 1.5))) * lisse(D / 0.35 + 0.35) };
  } };
}

/** Les passages : le chemin de Ruben ; la proue où la vague se fend ; le couloir de la fin ; le tour du bouton. */
const CHEMIN = (T: number, trou: number): Passage => ({ c: ligne, w: (z, k) => bordPas(z, k, Z0, T) * trou, ouv: () => 1 });
const PROUE = (T: number, trou: number): Passage => ({ c: () => 0, w: (z, k) => bordPas(z, k, 9.3, T) * trou, ouv: (z) => lisse((z - (V_FIN - 1.55)) / 1.35) });
/** La fin : le couloir est ouvert derrière eux ; devant, la mer s'écarte à mesure qu'ils viennent vers nous. */
const COULOIR = (T: number, zo: number): Passage => ({ c: () => 0.12, w: (z) => 2.3 + 0.1 * Math.cos((2 * PI * z) / (2 * PAS)) + 0.04 * Math.sin(z * 2.6 + T * 2), ouv: (z) => lisse((zo - z) / 2.6) });
const TOUR = (T: number): Passage => ({ c: () => 0, w: (z) => { const q = borne(1 - ((z - BOUTON.z) / (BOUTON.p / 2 + 0.62)) ** 2) ** 0.42; return (BOUTON.l / 2 + 0.34 + 0.03 * Math.sin(z * 6 + T * 3)) * q; }, ouv: (z) => lisse((BOUTON.p / 2 + 0.62 - Math.abs(z - BOUTON.z)) / 0.3) });

/** Zone finement dessinée, par plan : [z le plus près, z le plus loin] du côté regardé. */
const ZONE: Partial<Record<string, [number, number]>> = { vague: [9, -9], pieds: [7, -5], haut: [9, -46], restes: [6, -26], effet: [9, -40], mini1: [9, -6], mini2: [12, -40] };
export function eauxA(d: Donnees, T: number, ou: Lieu): Eau[] {
  const p = planDe(d, T), m = maree(d, T), deux = (id: string, q: Omit<Nappe, "cote">, ordre = 20): Eau[] => ([1, -1] as const).map((c) => ({ id: `${id}${c}`, G: nappe(T, { ...q, cote: c }), ordre, ech: 1 }));
  if (ou === "vague") return deux("v", { pa: PROUE(T, m.trou), front: m.front, zone: ZONE.vague!, niv: m.niv, levre: m.levre, bas: 0, crete: 0.62, sol: () => -1 });
  if (ou === "plage") return deux("p", { pa: CHEMIN(T, m.trou), front: m.front, zone: ZONE[p] ?? [9, -10], niv: m.niv, levre: m.levre, bas: m.bas, film: true, crete: 0, nv: ["haut", "effet", "mini2"].includes(p) ? 440 : p === "restes" ? 300 : 190 });
  if (ou === "jadis" || ou === "matin") return deux("b", { pa: CHEMIN(T, 1), front: 60, zone: [16, -30], niv: 0.3, levre: 0, bas: 1, crete: 0 }).slice(1);
  if (ou === "ecole") return deux("e", { pa: { c: () => 0, w: () => 4, ouv: () => 1 }, front: 60, zone: [44, 8], niv: 0.28, levre: 0, bas: 1, crete: 0, sol: () => -1 }).slice(1);
  if (ou === "bouton") return deux("t", { pa: TOUR(T), front: vagueBouton(d, T), zone: [6.5, -6], niv: 0.13, levre: 0.12, bas: 0, crete: 0.22, sol: () => -1 });
  if (ou === "finale") { const e = E(d); return deux("f", { pa: COULOIR(T, mel(3.2, 14, k01(T, e.ouvre, e.ouvre + 1.5))), front: 60, zone: [9, -14], niv: 0.42, levre: 0.3, bas: 0, crete: 0, sol: () => -1 }); }
  return [];
}
/** Croquis et physique : la même eau, en boîtes (traversables). */
export function eauxEnBlocs(L: ListeO, d: Donnees, T: number, ou: Lieu): void {
  for (const q of eauxA(d, T, ou)) {
    const c = q.id.endsWith("-1") ? -1 : 1, f = q.G.f, nv = 46;
    for (let j = 0; j < nv; j++) {
      const v0 = (j / nv) * 0.92, v1 = ((j + 1) / nv) * 0.92, vm = (v0 + v1) / 2, z0 = f(0, v0).p[2], z1 = f(0, v1).p[2], dz = Math.abs(z0 - z1) + 0.02, U = [0, 0.19, 0.3, 0.42, 0.52, 0.66, 0.8, 0.94];
      for (let i = 0; i < U.length - 1; i++) { const a = f(U[i], vm), b = f(U[i + 1], vm), y = (a.p[1] + b.p[1]) / 2, m = (a.s + b.s) / 2, e = Math.max(a.e, b.e); if (y < 0.0) continue; bx(L, [(a.p[0] + b.p[0]) / 2, y / 2, (z0 + z1) / 2], [Math.abs(a.p[0] - b.p[0]) + 0.02, y, dz], e > 0.55 ? "#F2FAFC" : m > 0.7 ? "#7FD8D8" : m > 0.5 ? "#3FB4C6" : "#1F86AE", "sans", undefined, null, undefined, false); }
    }
    void c;
  }
}

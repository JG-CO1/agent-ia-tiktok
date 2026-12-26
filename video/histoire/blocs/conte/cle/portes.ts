/** « Règle n°38 » (regle-cle) — où sont les portes, à chaque image : la bleue (héroïne), celle des toilettes, le portail, la maison qui se déplie. Une seule démarche (objets.ts), calée sur la distance vraiment parcourue. PUR. */
import { BUS, COIN, E, H, MINI, PASV, PI, PSE, RSE, VX, borne, fen, k01, lisse, mel, planDe, sursaut, toc, type Donnees, type V3 } from "./histoire";
import { FENP, battant, corpsPorte, demarche, pt, repereMaison, type Allure, type EtatMaison, type EtatPorte } from "./objets";

export type Sorte = "bleue" | "toilettes" | "portail";
export type Etat = EtatPorte & { sorte: Sorte };
const REPOS: Allure = demarche(0, 0);
/** Distance parcourue depuis `t0` à la vitesse `v`, départ doux ; arrêt doux après `l` si donné. */
export function chemin(T: number, t0: number, v: number, l = Infinity): { s: number; v: number } {
  const u = Math.max(0, T - t0), d = 0.16, s0 = u < d ? (v * u * u) / (2 * d) : v * (u - d / 2), fr = 0.3 * v; let s = s0, q = u < d ? (v * u) / d : u > 0 ? v : 0;
  if (l !== Infinity && s0 > l - fr) { const w = Math.min(1, (s0 - (l - fr)) / (2 * fr)); s = l - fr + fr * (1 - (1 - w) ** 2); q = v * (1 - w); }
  return { s, v: q };
}
const M1 = 1.6, XE = -0.55, XP = 0.78; export { XE, XP };
/** L'ouverture : Elio (z) et la porte (z) sur le passage piéton ; elle s'arrête quand il se retourne, repart quand il repart, puis ils courent. */
export const zElio = (d: Donnees, T: number): number => { const e = E(d); return T < e.court ? 0.05 + M1 * T : 0.05 + M1 * e.court + 4.7 * (T - e.court); };
export function sPorte(d: Donnees, T: number): { s: number; v: number } {
  const e = E(d), r = e.c("pieds") - 0.05, a = 0.12, S1 = (x: number) => M1 * (Math.min(x, e.fige) + (x > e.fige ? a * (1 - Math.exp(-(x - e.fige) / a)) : 0));
  if (T < r) return { s: S1(T), v: T < e.fige ? M1 : M1 * Math.exp(-(T - e.fige) / a) };
  const s1 = S1(r); if (T < e.court) return { s: s1 + chemin(T, r, 1.95).s, v: chemin(T, r, 1.95).v };
  return { s: s1 + chemin(e.court, r, 1.95).s + 4.75 * (T - e.court), v: 4.75 };
}
export const zPorte = (d: Donnees, T: number): number => -2.55 + sPorte(d, T).s;
const p = (sorte: Sorte, q: EtatPorte): Etat => ({ sorte, ...q });
/** Un petit frisson de vexée : elle se dandine sur place, sans bouger les pieds. */
const boude = (T: number, g = 0): number => 0.022 * Math.sin(T * 2.6 + g);
/** La boîte aux lettres claque après `t0`. */
const claque = (T: number, t0: number): number => fen(T, t0, t0 + 0.08, t0 + 0.12, t0 + 0.24) + 0.6 * fen(T, t0 + 0.3, t0 + 0.37, t0 + 0.4, t0 + 0.52);

/** Toutes les portes visibles à l'instant T. */
export function portes(d: Donnees, T: number): Etat[] {
  const pl = planDe(d, T);
  if (pl === "mini1") return [p("bleue", { p: [0.62, 0, -1.15], ry: -0.1, al: demarche(0.36, 4, 0.7), rx: 0.1, rz: -0.03, boite: 0.7, cle: true, T })];
  if (pl === "mini2") return [p("bleue", { p: [0, 0, 0], ry: 0, mur: true, ouv: 1.02, cle: true, T })];
  const e = E(d);
  switch (pl) {
    case "traverse": case "pieds": {
      const q = sPorte(d, T), cours = T >= e.court, n = cours ? 0.86 : 0.56, f = k01(T, e.fige, e.fige + 0.16) * (1 - k01(T, e.c("pieds") - 0.05, e.c("pieds") + 0.1));
      return [p("bleue", { p: [XP, 0, zPorte(d, T)], ry: cours ? -0.08 : 0, al: demarche(q.s + 0.18, q.v, n, cours ? 1.15 : 1), rx: cours ? 0.13 : 0.045 * sursaut(T, e.fige, 16, 0.12), rz: 0.075 * f, boite: cours ? 0.5 + 0.5 * Math.sin(T * 19) : claque(T, e.fige + 0.05), cle: true, algue: true, bal: 0.25 * Math.sin(T * 9), T })];
    }
    case "panneau": { const k = k01(T, e.q("panneau", 0.1), e.q("panneau", 0.36)); return [p("bleue", { p: [mel(9.1, 8.62, k), 0, -5.75], ry: -0.34, al: demarche(0.48 * k, k > 0 && k < 1 ? 0.7 : 0, 0.24), rz: 0.05 + boude(T), boite: claque(T, e.q("panneau", 0.55)), cle: true, algue: true, T })]; }
    case "monsieur": case "portail": { const q = chemin(T, e.sort - 0.35, 1.7, 1.25), a = -0.95, k = q.s; return [p("portail", { p: [COIN[0] + 0.62 + Math.sin(a) * k, 0, COIN[2] + 0.05 + 0.75 * k], ry: -0.42, al: demarche(k, q.v, 0.42), ouv: 0.5 * claque(T, e.sort + 0.75) + 0.05 * sursaut(T, e.sort + 0.4, 15, 0.2), rx: 0.05 * sursaut(T, e.sort + 0.4, 14, 0.15), T })]; }
    case "prof": case "arret": { const a = chemin(T, e.c("prof") + 0.55, 0.9, 0.75), b = chemin(T, e.approche, 1.25, 0.55), s = a.s + b.s; return [p("toilettes", { p: [BUS[0] + 2.62 - s, 0, BUS[2] + 0.35], ry: -0.12, al: demarche(s, a.v + b.v, 0.36), rz: 0.04 * sursaut(T, e.sage, 9, 0.3), bal: 0.12 * Math.sin(T * 7) * Math.min(1, a.v + b.v) + 0.05 * sursaut(T, e.sage, 11, 0.3), T })]; }
    case "seuil": { const h = fen(T, e.voit, e.voit + 0.12, e.voit + 0.14, e.voit + 0.3); return [p("bleue", { p: [PSE[0], PSE[1] + 0.16 * h, PSE[2]], ry: RSE, al: REPOS, rx: 0.05 * sursaut(T, e.voit + 0.3, 14, 0.13), rz: boude(T), tasse: 0.8 * fen(T, e.voit - 0.12, e.voit - 0.02, e.voit, e.voit + 0.08) + 0.7 * fen(T, e.voit + 0.28, e.voit + 0.33, e.voit + 0.34, e.voit + 0.5), boite: claque(T, e.voit + 0.34), cle: true, algue: true, bal: 0.4 * sursaut(T, e.voit + 0.3, 12, 0.3), T })]; }
    case "serrure": return [p("bleue", { p: PSE, ry: RSE, al: REPOS, rz: boude(T) * 0.4, cle: true, algue: true, bal: 0.16 * Math.sin(T * 3.4), boite: claque(T, e.q("serrure", 0.62)), T })];
    case "ecole": { const s = 1.75 * (T - e.c("ecole")); return [p("bleue", { p: [0.62, 0, -6.4 + s], ry: 0, al: demarche(s + 0.1, 1.75, 0.54), boite: claque(T, e.q("ecole", 0.5)), cle: true, bal: 0.2 * Math.sin(T * 8), T })]; }
    case "feu": return [p("bleue", { p: [1.5, 0, -4.95], ry: -0.06, al: REPOS, rz: -0.045 * k01(T, e.q("feu", 0.4), e.q("feu", 0.55)) * (1 - k01(T, e.q("feu", 0.72), e.q("feu", 0.86))) + boude(T) * 0.7, boite: claque(T, e.q("feu", 0.5)), cle: true, bal: 0.05 * Math.sin(T * 3), T })];
    case "cantine": { const a = chemin(T, e.c("cantine") + 0.3, 0.9, 0.55); return [p("bleue", { p: [-1.62 + a.s, 0, 0.35], ry: 0.26, al: demarche(a.s, a.v, 0.27), rz: boude(T) * 0.6 * (1 - Math.min(1, a.v)), plateau: 1, tasse: 0.5 * fen(T, e.plateau, e.plateau + 0.07, e.plateau + 0.1, e.plateau + 0.3), T })]; }
    case "ascenseur": return [p("bleue", { p: [0.95, 0, -1.15], ry: -0.04, al: REPOS, rz: boude(T) * 0.35, rx: 0.035 * sursaut(T, e.ding, 12, 0.2), boite: claque(T, e.ding + 0.35), cle: true, T })];
    case "nuit": case "coups": { const v = toc(d, T), t = T * 95; return [p("bleue", { p: [0.72, 0, 1.75], ry: -0.13, al: REPOS, rx: 0.028 * v * Math.sin(t), rz: boude(T) * 0.5 + 0.018 * v * Math.cos(t * 0.8), boite: 0.55 * v, bal: 0.5 * v, cle: true, T })]; }
    case "ouvre": case "chambre": case "fusees": case "petit": case "noir": case "maison": case "bruit": case "ecoute": case "coeur": case "radiateur": case "dire": case "bonnenuit": case "donne":
      return [p("bleue", { p: [0, 0, 0], ry: 0, mur: true, ouv: pl === "ouvre" ? 1.78 * lisse(borne((T - e.tourne) / Math.max(0.3, e.fc("ouvre") - e.tourne + 0.1))) : 1.78, cle: pl !== "donne", bal: 0.1, T })];
    case "effet": { const m = maisonDe(d, T)!, R = repereMaison(m), k = k01(T, e.part, e.part + 0.3), q = pt(R.M, [0, 0, 0]), c = 1 - lisse(borne((T - e.c("effet") + 0.12) / Math.max(0.1, e.claque - e.c("effet") + 0.12))); return [p("bleue", { p: k > 0 ? [q[0], m.p[1] + (q[1] - m.p[1]), q[2]] : m.p, ry: k > 0 ? m.ry + m.al.lacet * 0.35 : m.ry, al: REPOS, rz: k > 0 ? m.al.roulis * 0.42 : 0, rx: 0.03 * sursaut(T, e.claque, 15, 0.12), ouv: 1.1 * c, boite: claque(T, e.claque + 0.05), T })]; }
    case "abonne": { const e2 = e.dring; return [p("bleue", { p: PSE, ry: RSE, al: REPOS, rz: 0.012 * sursaut(T, e2, 40, 0.2) + boude(T) * 0.25, presse: fen(T, e2 - 0.03, e2 + 0.02, e2 + 0.28, e2 + 0.4), boite: claque(T, e2 + 0.3), cle: true, bal: 0.3 * sursaut(T, e2, 18, 0.35), T })]; }
    case "demain": { const s = 1.5 * (T - e.c("demain")); return [p("toilettes", { p: [10.6 - s, 0, -6.1], ry: -0.75, al: demarche(s, 1.5, 0.5), bal: 0.12 * Math.sin(T * 7), T })]; }
    default: return [];
  }
}
/** L'ancienne maison : elle se déplie derrière sa porte puis s'en va de côté, à petits pas ; à la fin, minuscule, elle attend au feu rouge. */
export function maisonDe(d: Donnees, T: number): EtatMaison | null {
  if (T >= MINI) return null; const pl = H.seg(d, T), e = E(d);
  if (pl === "effet") { const q = chemin(T, e.part, 2.3), k = lisse(borne((T - e.deplie) / (e.complete - e.deplie))) * 0.35 + 0.65 * borne((T - e.deplie) / (e.complete - e.deplie)), t = k01(T, e.part - 0.05, e.part + 0.5); return { p: [-8.4 + q.s * 0.97, 0, -0.75 - q.s * 0.22], ry: 0.16 * t, cap: (PI / 2 + 0.22) * k01(T, e.part - 0.3, e.part), al: demarche(q.s, q.v, 0.62, 0.8), k, T, volet: volet(d, T), pieds: 1 }; }
  if (pl === "question") { const w = 3.6, a = chemin(T, e.c("question") - 1.6, 1.55, w); return { p: [VX - 7.4 + a.s, 0, PASV + 0.2], ry: 0.12, cap: PI / 2, al: demarche(a.s, a.v, 0.42, 1.1), k: 1, T, volet: 0.4 + 0.5 * Math.sin(T * 5) * k01(T, e.q("question", 0.6), e.q("question", 0.7)), ech: 0.62, pieds: 1 }; }
  return null;
}
/** Le volet qui salue (rad). */
export const volet = (d: Donnees, T: number): number => { const e = E(d); return 0.1 + k01(T, e.complete - 0.1, e.complete + 0.1) * (0.62 + 0.55 * Math.sin((T - e.complete) * 11)); };
/** Repère de la fenêtre du petit (dans la maison). */
export const fenetrePetit = (d: Donnees, T: number) => { const m = maisonDe(d, T); return m ? { R: repereMaison(m).M, p: FENP } : null; };
/** Un point du battant ou du cadre de la porte bleue (monde). */
export function pointPorte(d: Donnees, T: number, q: V3, surBattant = true): V3 { const b = portes(d, T).find((x) => x.sorte === "bleue"); if (!b) return q; const M = corpsPorte(b).corps; return pt(surBattant ? battant(M, b.ouv ?? 0) : M, q); }

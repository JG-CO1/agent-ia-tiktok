/**
 * Lieu « epreuves » (scène 4) — chorégraphie : pour chaque instant, le tableau courant, les personnages (poses), le ballon, l'écran géant,
 * la pluie et les accessoires. Fonctions pures du temps (aucun React ; les objets portés sont désignés par un nom).
 * Messi : `T_LM_ARG_CAPITAINE` (bandeau blanc = repère du capitaine), échelle 0,94. Coéquipiers ciel/blanc génériques ; adversaires génériques :
 * 2014 blancs, 2015-2016 rouges, 2018 bleu marine. Aucune ressemblance avec de vrais joueurs (peaux / cheveux variés, silhouettes interchangeables).
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import type { EtatEcran } from "./toile";
import { E_LM, T_LM_ARG, T_LM_ARG_CAPITAINE } from "../../cast";
import {
  poseAbattu, poseAccroupiTete, poseCelebre, poseCourse, poseDebout, poseEpaules, poseFrappe, poseGardien, poseMainsHanches, poseMarche, posePenche,
  posePlongeon, poseTeteBasse, poseTient, melPose,
} from "./poses";
import {
  ALIGN_X, B05_A, B05_B, B14, BALLE_SPOT, BRASSARD, COUPE04, GARDIEN_X, LIGNE_Z, M01, M04, M09, M10_A, M10_B, M12, P03_A, P03_B, P11_A, P11_B, PI, R,
  borne, conduite, kT, lisse, mel, mel3, trajet, tunnelZ, type Ev,
} from "./pos";

// ------------------------------------------------------------------ tenues
const ARG = (peau: string, cheveux: string): Tenue => ({ ...T_LM_ARG, peau, cheveux });
const BLANC = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#EDEDED", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux });
const ROUGE = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#C3262E", bas: "#7E1A22", chaussures: "#F2F2F2", cheveux });
const MARINE = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#1F2B4E", bas: "#1F2B4E", chaussures: "#F2F2F2", cheveux });
const GARDIEN_ADV: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#3E4B5E", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const PEAUX = ["#E8BE98", "#C9966C", "#8A5A3C", "#F0C8A4", "#A8714A", "#D9AE8B", "#6B4630"];
const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#2A1E16", "#B08050"];
const tenues = (f: (p: string, c: string) => Tenue, n: number, g: number) => Array.from({ length: n }, (_, i) => f(PEAUX[(i * 3 + g) % PEAUX.length], CHEVS[(i * 5 + g) % CHEVS.length]));
const T_ARG = tenues(ARG, 8, 1);
const T_BLANC = tenues(BLANC, 8, 2);
const T_ROUGE = tenues(ROUGE, 8, 4);
const T_MARINE = tenues(MARINE, 8, 5);
const ECH = [1.0, 1.04, 1.06, 0.98, 1.03, 1.05, 1.01, 1.07];
/** couleurs des plaques de l'écran */
export const C_ARG = "#86C3EC";
export const C_BLANC = "#EDEDED";
export const C_ROUGE = "#C3262E";
export const C_MARINE = "#24335C";

// ------------------------------------------------------------------ état
export type Balle = { p: V3; roule: number; T: number; lueur?: number };
export type EtatJeu = {
  tab: number;
  figs: Fig[];
  balle: Balle | null;
  trainee?: V3[];
  ecran: EtatEcran;
  /** gonflement des filets (but −x, but +x) */
  filet: [number, number];
  /** intensité de la pluie (0..1) et temps de la pluie (ralenti) */
  pluie: number;
  Tp: number;
  /** temps ralenti (pour les flashs) */
  ralenti: number;
  ville: boolean;
  foule: "assis" | "debout" | "bras";
  coupe?: { p: V3; o: number };
  sphere?: number;
  brassard?: V3;
  journaux?: number;
  flashs?: number;
  horloge?: number;
  /** titres d'incrustation */
  titres: Array<{ t: string; sous?: string; o: number; y?: number; w?: number }>;
};
const TABS = ["p01", "p02", "p03", "p04", "p05", "p06", "p07", "p08", "p09", "p10", "p11", "p12", "p13", "p14"];
export function tableau(T: number, ev: Ev): number {
  let n = 0;
  for (let i = 0; i < TABS.length; i++) if (T >= ev[`epreuves_${TABS[i]}`]) n = i + 1;
  return n;
}
const fen = (T: number, a: number, b: number, f = 0.35) => lisse((T - a) / f) * (1 - lisse((T - (b - f)) / f));

// ------------------------------------------------------------------ aides
const RY_PX = PI / 2; // regarde vers +x
const RY_MX = -PI / 2;
const RY_PZ = 0;
function fig(id: string, tenue: Tenue, p: V3, ry: number, pose: Pose, echelle = 1, plus: Partial<Fig> = {}): Fig {
  return { id, tenue, p, ry, pose, echelle, graine: (id.length * 0.37) % 1, ...plus };
}
const messi = (p: V3, ry: number, pose: Pose, plus: Partial<Fig> = {}, tenue: Tenue = T_LM_ARG_CAPITAINE) => fig("epreuves.lm", tenue, p, ry, pose, E_LM, { emotion: "resolu", ...plus });
/** coureur rectiligne (course si rapide, marche sinon) */
function coureur(id: string, tenue: Tenue, ech: number, T: number, t0: number, t1: number, a: V3, b: V3, plus: Partial<Fig> = {}, final?: Pose): Fig {
  const tr = trajet(T, t0, t1, a, b);
  const course = tr.v > 3.4;
  const pose = tr.v > 0.01 ? (course ? poseCourse(tr.dist * 2.86 * 0.78) : poseMarche(tr.dist * 2.86)) : final ?? poseDebout(T, ech * 3);
  return fig(id, tenue, tr.p, tr.ry, pose, ech, plus);
}

/** Tir au but : tireur (élan, frappe), ballon, gardien (plongeon). `sens` = +1 vers le but +x. */
type Tir = { tK: number; cible: V3; duree: number; cote: number; arret?: boolean; audessus?: boolean };
function tireur(id: string, tenue: Tenue, ech: number, T: number, t: Tir, plus: Partial<Fig> = {}): Fig {
  const S0: V3 = [BALLE_SPOT[0] - 3.8, 0, -2.2];
  const S1: V3 = [BALLE_SPOT[0] - 0.75, 0, -0.5];
  const ta = t.tK - 0.78;
  const tb = t.tK - 0.3;
  if (T < ta) return fig(id, tenue, S0, Math.atan2(S1[0] - S0[0], S1[2] - S0[2]) * 0.4 + RY_PX * 0.6, poseDebout(T, 1.3), ech, plus);
  if (T < tb) {
    const tr = trajet(T, ta, tb, S0, S1);
    return fig(id, tenue, tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), ech, plus);
  }
  const k = borne((T - (t.tK - 0.33)) / 0.66);
  const base = poseFrappe(k);
  const pose = T < t.tK - 0.33 ? melPose(poseCourse(3.2 * 2.86 * 0.78), base, kT(T, tb, t.tK - 0.33)) : base;
  return fig(id, tenue, S1, RY_PX - 0.12, pose, ech, plus);
}
function balleTir(T: number, t: Tir): V3 {
  const a = BALLE_SPOT;
  if (T < t.tK) return a;
  const u = (T - t.tK) / t.duree;
  if (t.audessus) {
    // au-dessus de la barre : la trajectoire continue vers la tribune
    return mel3(a, t.cible, u);
  }
  if (u <= 1) {
    const p = mel3(a, t.cible, u);
    return [p[0], p[1] + 0.5 * Math.sin(PI * u), p[2]];
  }
  if (t.arret) {
    // renvoyé par le gardien : repart en rebondissant
    const v = Math.min(1.6, (T - t.tK - t.duree) / 0.9);
    const q: V3 = [t.cible[0] - 6 * v, 0, t.cible[2] + t.cote * 5 * v];
    return [q[0], R + Math.abs(Math.sin(v * 5)) * 1.6 * Math.exp(-v * 2), q[2]];
  }
  // dans le filet : jusqu'au fond, puis retombe
  const v = (T - t.tK - t.duree) / 0.16;
  if (v < 1) return [mel(t.cible[0], 72.4, v), t.cible[1], t.cible[2] + 0.3 * v];
  const w = Math.min(1, (v - 1) * 0.16 / 0.45);
  return [72.4 - 0.6 * w, Math.max(R, t.cible[1] * (1 - w * w)), t.cible[2] + 0.3];
}
function gardien(id: string, tenue: Tenue, T: number, t: Tir, gants = "#E8E8E8"): Fig {
  const base: V3 = [GARDIEN_X, 0, 0];
  const t0 = t.tK + 0.03;
  if (T < t0) return fig(id, tenue, [base[0], 0, Math.sin(T * 2.2) * 0.25], RY_MX, poseGardien(T, 0.4), 1.04, { gants, emotion: "resolu" });
  const k = borne((T - t0) / 0.42);
  const side = t.cote;
  const lat = side * 2.9 * lisse(k);
  const haut = 0.9 * Math.sin(PI * Math.min(1, k)) + (k >= 1 ? 0.42 : 0.42 * k);
  // roulis : vers sa gauche/droite (z) ; le gardien regarde −x, roulis > 0 = vers +z
  const roulis = side * 1.45 * lisse(k);
  return fig(id, tenue, [base[0], haut, lat], RY_MX, posePlongeon(k), 1.04, { gants, emotion: "resolu", roulis, ombre: 0.3 });
}

// ------------------------------------------------------------------ tableaux
export function etatJeu(T: number, ev: Ev): EtatJeu {
  const tab = tableau(T, ev);
  const e: EtatJeu = { tab, figs: [], balle: null, ecran: { ca: C_ARG, cb: C_BLANC }, filet: [0, 0], pluie: 1, Tp: T, ralenti: T, ville: false, foule: "assis", titres: [] };
  const F = e.figs;
  const t0 = ev[`epreuves_${TABS[Math.max(0, tab - 1)]}`];
  const t1 = tab < TABS.length ? ev[`epreuves_${TABS[tab]}`] : ev.epreuves_fin;
  const tit = (t: string, sous: string | undefined, a: number, b: number, y = 0.3, w = 0.42) => e.titres.push({ t, sous, o: fen(T, a, b), y, w });

  switch (tab) {
    // ---------------------------------------------------------------- P01 : Messi seul sous la pluie, ballon au pied
    case 1: {
      F.push(messi(M01, RY_PX + 0.25, melPose(poseDebout(T, 0.2), poseTeteBasse(T), 0.5), { emotion: "resolu" }));
      e.balle = { p: [1.15, R, 0.55], roule: 0, T };
      e.ecran = { ca: C_ARG, cb: C_BLANC, k: 0.55 };
      break;
    }
    // ---------------------------------------------------------------- P02 : BRÉSIL 2014, sortie du tunnel, le capitaine en tête
    case 2: {
      e.foule = "debout";
      for (let r = 0; r < 7; r++) {
        const zA = tunnelZ(T, t0, r);
        const ph = (zA - tunnelZ(t0, t0, r)) * 2.86;
        const pose = poseMarche(ph + r * 0.7);
        if (r === 0) F.push(messi([1.7, 0, zA], RY_PZ, pose, { emotion: "resolu" }));
        else F.push(fig(`epreuves.a${r}`, T_ARG[r], [1.7, 0, zA], RY_PZ, pose, ECH[r]));
        F.push(fig(`epreuves.b${r}`, T_BLANC[r], [-1.7, 0, tunnelZ(T, t0, r) + 0.6], RY_PZ, poseMarche(ph + r * 0.7 + 1.4), ECH[(r + 3) % 8]));
      }
      e.ecran = { ca: C_ARG, cb: C_BLANC };
      tit("BRÉSIL 2014", undefined, ev.epreuves_2014 + 0.1, t1 - 0.1, 0.3, 0.4);
      break;
    }
    // ---------------------------------------------------------------- P03 : prolongation, Messi conduit, puis le tableau « 0 – 1 »
    case 3: {
      e.foule = "debout";
      const c = conduite(T, t0, t1, P03_A, P03_B);
      F.push(messi(c.p, c.ry, poseCourse(c.dist * 2.86 * 0.78), { emotion: "resolu" }));
      e.balle = { p: c.balle, roule: 1.6, T };
      const run = (id: string, te: Tenue, ech: number, a: V3, b: V3) => F.push(coureur(id, te, ech, T, t0, t1, a, b));
      run("epreuves.a1", T_ARG[1], ECH[1], [-28, 0, -6], [2, 0, -8]);
      run("epreuves.a2", T_ARG[2], ECH[2], [-30, 0, 13], [-6, 0, 11]);
      run("epreuves.a3", T_ARG[3], ECH[3], [-40, 0, 2], [-16, 0, 0]);
      run("epreuves.b1", T_BLANC[1], ECH[4], [6, 0, 12], [-4, 0, 7]);
      run("epreuves.b2", T_BLANC[2], ECH[5], [8, 0, -4], [0, 0, 2]);
      run("epreuves.b3", T_BLANC[3], ECH[6], [14, 0, 6], [6, 0, 5]);
      run("epreuves.b4", T_BLANC[4], ECH[7], [20, 0, 20], [10, 0, 14]);
      run("epreuves.b5", T_BLANC[5], ECH[0], [-6, 0, -16], [4, 0, -10]);
      e.ecran = { ca: C_ARG, cb: C_BLANC, a: T >= ev.epreuves_01 ? "0" : "0", b: T >= ev.epreuves_01 ? "1" : "0", sous: T >= ev.epreuves_prolong - 0.5 ? "PROLONGATION" : undefined, flash: fen(T, ev.epreuves_01, ev.epreuves_01 + 0.9, 0.2) };
      break;
    }
    // ---------------------------------------------------------------- P04 : trophée de meilleur joueur ; la coupe s'éloigne derrière une vitre
    case 4: {
      const recu = T >= ev.epreuves_trophee - 0.15;
      F.push(messi(M04, RY_PZ + 0.2, recu ? poseTient(T, 0.35) : poseDebout(T, 0.3), { emotion: "triste", objet: recu ? "sphere" : undefined, objetPos: [0, 1.55, 0.95], objetEchelle: 0.62 }));
      e.sphere = lisse((T - ev.epreuves_trophee + 0.15) / 0.4);
      const k = lisse((T - ev.epreuves_coupe) / 1.6);
      e.coupe = { p: [COUPE04[0], 0, COUPE04[2] - 13 * k], o: 1 - 0.5 * k };
      e.ecran = { ca: C_ARG, cb: C_BLANC, a: "0", b: "1", k: 0.7 };
      tit("MEILLEUR JOUEUR DU TOURNOI", undefined, ev.epreuves_trophee, ev.epreuves_coupe + 0.3, 0.32, 0.6);
      break;
    }
    // ---------------------------------------------------------------- P05 : un an plus tard, SANTIAGO 2015 : le ballon roule, les équipes alignées
    case 5: {
      e.foule = "debout";
      const k = 1 - (1 - kT(T, t0, t0 + 3.0)) ** 2;
      e.balle = { p: mel3(B05_A, B05_B, k), roule: 1 - kT(T, t0, t0 + 3.0), T };
      for (let i = 0; i < 7; i++) {
        const xa = -2.6 - i * 2.3;
        if (i === 0) F.push(messi([xa, 0, LIGNE_Z], RY_PZ, poseDebout(T, 0.1)));
        else F.push(fig(`epreuves.a${i}`, T_ARG[i], [xa, 0, LIGNE_Z], RY_PZ, poseDebout(T, i), ECH[i]));
        F.push(fig(`epreuves.r${i}`, T_ROUGE[i], [2.6 + i * 2.3, 0, LIGNE_Z], RY_PZ, poseDebout(T, i + 4), ECH[(i + 2) % 8]));
      }
      e.ecran = { ca: C_ARG, cb: C_ROUGE };
      tit("SANTIAGO 2015", undefined, ev.epreuves_2015, t1 - 0.1, 0.3, 0.42);
      break;
    }
    // ---------------------------------------------------------------- P06 : 0 – 0 après 120 minutes, tirs au but, Messi réussit ; 1 – 4
    case 6: {
      e.foule = "debout";
      const tir: Tir = { tK: ev.epreuves_tir15, cible: [70.2, 0.9, -4.3], duree: 0.36, cote: 1 };
      F.push(tireur("epreuves.lm", T_LM_ARG_CAPITAINE, E_LM, T, tir, { emotion: "resolu" }));
      F.push(gardien("epreuves.g", GARDIEN_ADV, T, tir));
      e.balle = { p: balleTir(T, tir), roule: T > tir.tK ? 2.5 : 0, T };
      e.filet = [0, T > tir.tK + tir.duree ? Math.sin((T - tir.tK - tir.duree) * 14) * Math.exp(-(T - tir.tK - tir.duree) * 3) * 0.25 + 0.12 * Math.exp(-(T - tir.tK - tir.duree) * 1.2) : 0];
      const ch = ev.epreuves_chili15;
      const tabA = T >= ch + 0.75 ? "vrr" : T >= ch + 0.3 ? "vr" : T >= tir.tK + tir.duree + 0.1 ? "v" : "";
      const tabB = T >= ev.epreuves_14 - 0.08 ? "vvvv" : T >= ch + 0.55 ? "vvv" : T >= ch + 0.05 ? "vv" : T >= ev.epreuves_tab15 + 0.2 ? "v" : "";
      e.ecran = T < ev.epreuves_tab15 ? { ca: C_ARG, cb: C_ROUGE, a: "0", b: "0", sous: "120'" } : { ca: C_ARG, cb: C_ROUGE, tabA, tabB, a: T >= ev.epreuves_14 - 0.08 ? "1" : undefined, b: T >= ev.epreuves_14 - 0.08 ? "4" : undefined, flash: fen(T, ev.epreuves_14 - 0.08, ev.epreuves_14 + 0.8, 0.2) };
      break;
    }
    // ---------------------------------------------------------------- P07 : NEW YORK 2016, alignés au rond central ; encore 0 – 0, encore les tirs au but
    case 7: {
      e.ville = true;
      e.foule = "debout";
      for (let i = 0; i < 6; i++) {
        const za = -1.4 - i * 2.0;
        const pose = poseEpaules(T, i);
        if (i === 1) F.push(messi([ALIGN_X, 0, za], RY_PX, pose, { emotion: "inquiet" }));
        else F.push(fig(`epreuves.a${i}`, T_ARG[i], [ALIGN_X, 0, za], RY_PX, pose, ECH[i]));
        F.push(fig(`epreuves.r${i}`, T_ROUGE[i], [ALIGN_X, 0, 1.4 + i * 2.0], RY_PX, poseEpaules(T, i + 3), ECH[(i + 2) % 8]));
      }
      F.push(fig("epreuves.g", GARDIEN_ADV, [GARDIEN_X, 0, 0], RY_MX, poseGardien(T, 0.4), 1.04, { gants: "#E8E8E8" }));
      e.ecran = T < ev.epreuves_00b - 0.1 ? { ca: C_ARG, cb: C_ROUGE } : T < ev.epreuves_tab16 ? { ca: C_ARG, cb: C_ROUGE, a: "0", b: "0", sous: "120'" } : { ca: C_ARG, cb: C_ROUGE, tabA: "", tabB: T > ev.epreuves_tab16 + 0.5 ? "r" : "" };
      tit("NEW YORK 2016", undefined, ev.epreuves_2016, ev.epreuves_00b + 0.2, 0.3, 0.44);
      break;
    }
    // ---------------------------------------------------------------- P08 : le tir de Messi passe au-dessus de la barre (RALENTI)
    case 8: {
      e.ville = true;
      e.foule = "debout";
      const r0 = t0 + 0.35;
      const tau = T < r0 ? T : r0 + (T - r0) * 0.4;
      e.Tp = tau;
      e.ralenti = tau;
      const tir: Tir = { tK: r0 + 0.32, cible: [84, 10, 2.6], duree: 0.6, cote: -1, audessus: true };
      F.push(tireur("epreuves.lm", T_LM_ARG_CAPITAINE, E_LM, tau, tir, { emotion: "resolu" }));
      F.push(gardien("epreuves.g", GARDIEN_ADV, tau, tir));
      e.balle = { p: balleTir(tau, tir), roule: tau > tir.tK ? 2 : 0, T: tau };
      if (tau > tir.tK) e.trainee = [0.035, 0.07, 0.105, 0.14].map((d) => balleTir(Math.max(tir.tK, tau - d), tir));
      e.ecran = { ca: C_ARG, cb: C_ROUGE, tabA: "", tabB: "r" };
      break;
    }
    // ---------------------------------------------------------------- P09 : 2 – 4, deuxième finale perdue ; Messi accroupi, mains sur la tête
    case 9: {
      e.ville = true;
      e.foule = "bras";
      F.push(messi(M09, RY_MX + 0.35, poseAccroupiTete(T), { emotion: "triste" }));
      const fete = (i: number, x: number, z: number) => F.push(fig(`epreuves.r${i}`, T_ROUGE[i], [x + Math.sin(T * 1.3 + i) * 0.6, 0, z], RY_MX + Math.sin(T + i) * 0.6, poseCelebre(T, i), ECH[(i + 2) % 8]));
      fete(1, 63, -9);
      fete(2, 65, -4);
      fete(3, 62, 3);
      fete(4, 66, 8);
      fete(5, 60, 12);
      F.push(fig("epreuves.g", GARDIEN_ADV, [67, 0, 0.5], RY_MX, poseCelebre(T, 7), 1.04, { gants: "#E8E8E8" }));
      F.push(fig("epreuves.a2", T_ARG[2], [44, 0, -10], RY_PX + 0.5, poseMainsHanches(T, 2), ECH[2]));
      F.push(fig("epreuves.a3", T_ARG[3], [41, 0, 6], RY_PX - 0.3, poseAbattu(T, 3), ECH[3]));
      const s = [0.2, 0.45, 0.65, 0.85, 1.05, 1.25];
      const q = (i: number) => T >= t0 + s[i];
      const tabA = q(5) ? "rvvr" : q(3) ? "rvv" : q(1) ? "rv" : "r";
      const tabB = q(4) ? "rvvvv" : q(2) ? "rvvv" : q(0) ? "rvv" : "rv";
      const fin = T >= ev.epreuves_24 - 0.1;
      e.ecran = { ca: C_ARG, cb: C_ROUGE, tabA: fin ? "rvvr" : tabA, tabB: fin ? "rvvvv" : tabB, a: fin ? "2" : undefined, b: fin ? "4" : undefined, flash: fen(T, ev.epreuves_24 - 0.1, ev.epreuves_24 + 0.8, 0.2) };
      tit("2E FINALE PERDUE", undefined, ev.epreuves_perdue, t1 - 0.05, 0.3, 0.46);
      break;
    }
    // ---------------------------------------------------------------- P10 : le brassard posé sur le banc vide, puis repris
    case 10: {
      const tA = t0 + 0.3;
      const tB = ev.epreuves_annonce + 1.3;
      const tR = ev.epreuves_revient + 0.05;
      const tP = tR + 1.05;
      const sansBrassard = T < tP + 0.35;
      const tn = sansBrassard ? T_LM_ARG : T_LM_ARG_CAPITAINE;
      if (T < tR) {
        if (T < tA) F.push(messi(M10_A, PI, poseTeteBasse(T), { emotion: "triste" }, tn));
        else if (T < tB + 0.5) {
          const tr = trajet(T, tA, tB, M10_A, M10_B);
          F.push(messi(tr.p, tr.ry, tr.v > 0 ? poseMarche(tr.dist * 2.86, 0.8) : poseTeteBasse(T), { emotion: "triste" }, tn));
        }
      } else {
        const tr = trajet(T, tR, tP, M10_B, [M10_A[0] - 0.6, 0, M10_A[2] - 0.6]);
        if (T < tP) F.push(messi(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 0.9), { emotion: "resolu" }, tn));
        else {
          const k = borne((T - tP) / 0.45);
          const kb = borne((T - tP - 0.55) / 0.5);
          const pose = T < tP + 0.55 ? posePenche(k) : melPose(posePenche(1), poseDebout(T, 0.2), kb);
          F.push(messi(tr.p, PI + 0.15, pose, { emotion: "resolu" }, tn));
        }
      }
      e.brassard = sansBrassard && !(T > tP + 0.25) ? BRASSARD : undefined;
      e.ecran = { ca: C_ARG, cb: C_ROUGE, k: 0.5 };
      break;
    }
    // ---------------------------------------------------------------- P11 : 2018, huitième de finale face au bleu marine ; 3 – 4
    case 11: {
      e.foule = "debout";
      const c = conduite(T, t0, t1 - 1.6, P11_A, P11_B);
      F.push(messi(c.p, c.ry, T < t1 - 1.6 ? poseCourse(c.dist * 2.86 * 0.78) : poseMainsHanches(T, 1), { emotion: "resolu" }));
      e.balle = { p: c.balle, roule: T < t1 - 1.6 ? 1.6 : 0, T };
      const run = (id: string, te: Tenue, ech: number, a: V3, b: V3) => F.push(coureur(id, te, ech, T, t0, t1 - 1.2, a, b));
      run("epreuves.a1", T_ARG[1], ECH[1], [-24, 0, 4], [2, 0, 8]);
      run("epreuves.a2", T_ARG[2], ECH[2], [-26, 0, -22], [-2, 0, -22]);
      run("epreuves.m1", T_MARINE[1], ECH[4], [8, 0, -14], [6, 0, -8]);
      run("epreuves.m2", T_MARINE[2], ECH[5], [12, 0, -2], [9, 0, -4]);
      run("epreuves.m3", T_MARINE[3], ECH[6], [0, 0, -24], [8, 0, -14]);
      run("epreuves.m4", T_MARINE[4], ECH[7], [18, 0, 10], [14, 0, 2]);
      run("epreuves.m5", T_MARINE[5], ECH[0], [-14, 0, 12], [0, 0, 6]);
      e.ecran = T < ev.epreuves_34 - 0.05 ? { ca: C_ARG, cb: C_MARINE } : { ca: C_ARG, cb: C_MARINE, a: "3", b: "4", sous: "HUITIÈME DE FINALE", flash: fen(T, ev.epreuves_34 - 0.05, ev.epreuves_34 + 0.8, 0.2) };
      tit("2018", "HUITIÈME DE FINALE", ev.epreuves_2018, ev.epreuves_score18 - 0.1, 0.3, 0.42);
      break;
    }
    // ---------------------------------------------------------------- P12 : critiques (flashs, gros titres illisibles, ombres)
    case 12: {
      F.push(messi(M12, RY_PZ + 0.6, poseTeteBasse(T, 0.4), { emotion: "triste" }));
      // photographes : silhouettes sombres génériques en arc de cercle, appareils levés
      const PHOTO: Tenue = { genre: "figurant", peau: "#2A2C33", haut: "#14161C", bas: "#1A1C22", chaussures: "#0C0C0E", cheveux: "#0C0C0E" };
      for (let i = 0; i < 7; i++) {
        const a = 2.1 + i * 0.42;
        const p: V3 = [Math.sin(a) * 11.5, 0, Math.cos(a) * 11.5];
        F.push(fig(`epreuves.ph${i}`, PHOTO, p, Math.atan2(-p[0], -p[2]), poseTient(T + i, -0.1), 1.0 + (i % 3) * 0.03, { emotion: "neutre", ombre: 0.25 }));
      }
      e.journaux = kT(T, t0, t0 + 1.2);
      e.flashs = 1;
      e.balle = { p: [1.1, R, 0.9], roule: 0, T };
      e.ecran = { ca: C_ARG, cb: C_MARINE, k: 0.4 };
      break;
    }
    // ---------------------------------------------------------------- P13 : les années passent (horloge, la pluie s'arrête)
    case 13: {
      e.pluie = 1 - kT(T, t0 + 0.3, t1 - 0.2);
      e.horloge = (T - t0) * 2.4;
      e.ecran = { ca: C_ARG, cb: C_MARINE, k: 0.35 };
      break;
    }
    // ---------------------------------------------------------------- P14 : un ballon seul sous la pluie ; la question
    default: {
      e.pluie = tab === 14 ? 0.35 + 0.45 * kT(T, t0, t0 + 2) : 1;
      e.balle = { p: B14, roule: 0, T, lueur: 0.35 * kT(T, t0 + 1.5, t1) };
      e.ecran = { ca: C_ARG, cb: C_MARINE, k: 0.3 };
      break;
    }
  }
  return e;
}

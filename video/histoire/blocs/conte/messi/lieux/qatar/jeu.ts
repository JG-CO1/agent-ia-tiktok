/**
 * Lieu « qatar » (scène 5, mots 108 → 265) — chorégraphie : tableau courant, personnages, ballon, écrans géants (le score suit la narration au mot près),
 * confettis, feux d'artifice, trophées. Fonctions pures du temps (aucun React).
 * Messi : `T_LM_ARG_CAPITAINE`, échelle 0,94. Coéquipiers ciel/blanc génériques (dont le deuxième buteur de la finale et le dernier tireur : silhouettes
 * interchangeables, JAMAIS ressemblantes) ; adversaires : verts génériques (premier match), bleu foncé génériques (finale, dont le buteur du triplé :
 * silhouette générique). Gardiens : maillots unis génériques, gants clairs.
 */
import type { V3 } from "../../../../geo";
import type { Pose, Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import type { EtatEcran } from "./toile";
import { E_LM, T_LM_ARG, T_LM_ARG_CAPITAINE } from "../../cast";
import {
  poseAbattu, poseAvion, poseBrasEcartes, poseCelebre, poseCourse, poseDebout, poseFrappe, poseGardien, poseMainsHanches, poseMarche, posePlongeon,
  poseSouleve, poseTeteBasse, melPose,
} from "./poses";
import {
  CENTRE, DM_A, DM_B, ESC_X0, GARDIEN_X, LIGNE_Z, M02, M08_A, M08_B, MARCHES, MARCHE_L, MB2_A, MB2_B, PI, R, SOCLE_A, SOCLE_B, SPOT_X, borne, hMarche, kT,
  lisse, mel, mel3, trajet, type Ev,
} from "./pos";

// ------------------------------------------------------------------ tenues
const ARG = (peau: string, cheveux: string): Tenue => ({ ...T_LM_ARG, peau, cheveux });
const VERT = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#2F8A57", bas: "#2F8A57", chaussures: "#F2F2F2", cheveux });
const BLEU = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#1D2C5A", bas: "#1D2C5A", chaussures: "#F2F2F2", cheveux });
const G_ARG: Tenue = { genre: "figurant", peau: "#E3B38C", haut: "#5B4A7A", bas: "#2A2A30", chaussures: "#1A1A1A", cheveux: "#2A1E16" };
const G_ADV: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#3A4048", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const G_VERT: Tenue = { genre: "figurant", peau: "#A8714A", haut: "#C8B23A", bas: "#2A2A30", chaussures: "#1A1A1A", cheveux: "#0C0A09" };
const PEAUX = ["#E8BE98", "#C9966C", "#8A5A3C", "#F0C8A4", "#A8714A", "#D9AE8B", "#6B4630"];
const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#2A1E16", "#B08050"];
const tenues = (f: (p: string, c: string) => Tenue, n: number, g: number) => Array.from({ length: n }, (_, i) => f(PEAUX[(i * 3 + g) % PEAUX.length], CHEVS[(i * 5 + g) % CHEVS.length]));
const T_ARG = tenues(ARG, 10, 1);
const T_VERT = tenues(VERT, 8, 3);
const T_BLEU = tenues(BLEU, 8, 5);
const ECH = [1.0, 1.04, 1.06, 0.98, 1.03, 1.05, 1.01, 1.07, 1.02, 0.99];
export const C_ARG = "#86C3EC";
export const C_VERT = "#2F8A57";
export const C_BLEU = "#24335C";
const GANTS = "#EDEDED";

// ------------------------------------------------------------------ état
export type Balle = { p: V3; roule: number; T: number; lueur?: number };
export type EtatJeu = {
  tab: number;
  figs: Fig[];
  balles: Balle[];
  trainee?: V3[];
  ecran: EtatEcran;
  /** bandeau de score fixé à la caméra (1 – 2 puis toute la finale) */
  bandeau?: EtatEcran;
  filet: [number, number];
  foule: "assis" | "debout" | "bras";
  /** 0..1 : intensité de la fête (confettis, feux d'artifice, lumières dorées) */
  fete: number;
  ralenti?: boolean;
  t0Fete: number;
  feux: boolean;
  /** escalier : nombre de marches allumées (0..5, fractionnaire) */
  marches?: number;
  /** trophées des meilleurs joueurs (opacité de la sphère 2022) */
  spheres?: number;
  titres: Array<{ t: string; sous?: string; o: number; y?: number; w?: number }>;
};
const TABS = ["p01", "p02", "p03", "p04", "p05", "p06", "p07", "p08", "p09", "p10", "p11", "p12", "p13", "p14"];
export function tableau(T: number, ev: Ev): number {
  let n = 0;
  for (let i = 0; i < TABS.length; i++) if (T >= ev[`qatar_${TABS[i]}`]) n = i + 1;
  return n;
}
const fen = (T: number, a: number, b: number, f = 0.35) => lisse((T - a) / f) * (1 - lisse((T - (b - f)) / f));

const RY_PX = PI / 2;
const RY_MX = -PI / 2;
const RY_PZ = 0;
function fig(id: string, tenue: Tenue, p: V3, ry: number, pose: Pose, echelle = 1, plus: Partial<Fig> = {}): Fig {
  return { id, tenue, p, ry, pose, echelle, graine: (id.length * 0.37) % 1, ...plus };
}
const messi = (p: V3, ry: number, pose: Pose, plus: Partial<Fig> = {}) => fig("qatar.lm", T_LM_ARG_CAPITAINE, p, ry, pose, E_LM, { emotion: "resolu", ...plus });
function coureur(id: string, tenue: Tenue, ech: number, T: number, t0: number, t1: number, a: V3, b: V3, plus: Partial<Fig> = {}, final?: Pose): Fig {
  const tr = trajet(T, t0, t1, a, b);
  const pose = tr.v > 0.01 ? (tr.v > 3.4 ? poseCourse(tr.dist * 2.86 * 0.78) : poseMarche(tr.dist * 2.86)) : final ?? poseDebout(T, ech * 3);
  return fig(id, tenue, tr.p, tr.v > 0.01 || !final ? tr.ry : plus.ry ?? tr.ry, pose, ech, plus);
}

// ------------------------------------------------------------------ tirs (sens = +1 : but +x ; −1 : but −x)
type Tir = { tK: number; de: V3; cible: V3; duree: number; cote: number; sens: number; arret?: boolean };
const ryBut = (s: number) => (s > 0 ? RY_PX : RY_MX);
/** Tireur de penalty : élan, frappe. */
function tireurPen(id: string, tenue: Tenue, ech: number, T: number, t: Tir, apres?: Pose, plus: Partial<Fig> = {}): Fig {
  const s = t.sens;
  const S0: V3 = [t.de[0] - s * 3.8, 0, t.de[2] - 2.2 * s];
  const S1: V3 = [t.de[0] - s * 0.75, 0, t.de[2] - 0.5 * s];
  const ta = t.tK - 0.78;
  const tb = t.tK - 0.3;
  if (T < ta) return fig(id, tenue, S0, ryBut(s), poseDebout(T, 1.3), ech, plus);
  if (T < tb) {
    const tr = trajet(T, ta, tb, S0, S1);
    return fig(id, tenue, tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), ech, plus);
  }
  if (apres && T > t.tK + 0.45) return fig(id, tenue, S1, ryBut(s) - 0.12 * s, melPose(poseFrappe(1), apres, kT(T, t.tK + 0.45, t.tK + 0.8)), ech, plus);
  const k = borne((T - (t.tK - 0.33)) / 0.66);
  const pose = T < t.tK - 0.33 ? melPose(poseCourse(9), poseFrappe(k), kT(T, tb, t.tK - 0.33)) : poseFrappe(k);
  return fig(id, tenue, S1, ryBut(s) - 0.12 * s, pose, ech, plus);
}
/** Tireur en course : arrive sur le ballon (de) à tK, frappe. */
function tireurCourse(id: string, tenue: Tenue, ech: number, T: number, t: Tir, de: V3, t0: number, apres?: Pose, plus: Partial<Fig> = {}): Fig {
  const ry = Math.atan2(t.de[0] - de[0], t.de[2] - de[2]);
  const pied: V3 = [t.de[0] - Math.sin(ry) * 0.75, 0, t.de[2] - Math.cos(ry) * 0.75];
  if (T < t.tK - 0.3) {
    const tr = trajet(T, t0, t.tK - 0.3, de, pied);
    return fig(id, tenue, tr.p, ry, poseCourse(tr.dist * 2.86 * 0.78), ech, plus);
  }
  if (apres && T > t.tK + 0.45) return fig(id, tenue, pied, ry, melPose(poseFrappe(1), apres, kT(T, t.tK + 0.45, t.tK + 0.8)), ech, plus);
  return fig(id, tenue, pied, ry, poseFrappe(borne((T - (t.tK - 0.33)) / 0.66)), ech, plus);
}
/** Ballon d'un tir ; avant tK : au point `de` (ou conduit par le tireur en course si `conduit`). */
function balleTir(T: number, t: Tir, conduit?: { de: V3; t0: number }): V3 {
  const s = t.sens;
  if (T < t.tK) {
    if (!conduit) return t.de;
    const tr = trajet(T, conduit.t0, t.tK, [conduit.de[0] + (t.de[0] - conduit.de[0]) * 0.05, R, conduit.de[2] + (t.de[2] - conduit.de[2]) * 0.05], t.de);
    return [tr.p[0], R, tr.p[2]];
  }
  const u = (T - t.tK) / t.duree;
  if (u <= 1) {
    const p = mel3(t.de, t.cible, u);
    return [p[0], p[1] + 0.5 * Math.sin(PI * u), p[2]];
  }
  if (t.arret) {
    const v = Math.min(1.6, (T - t.tK - t.duree) / 0.9);
    return [t.cible[0] - s * 7 * v, R + Math.abs(Math.sin(v * 5)) * 1.8 * Math.exp(-v * 2), t.cible[2] + t.cote * 4 * v];
  }
  const v = (T - t.tK - t.duree) / 0.16;
  if (v < 1) return [mel(t.cible[0], s * 72.4, v), t.cible[1], t.cible[2] + 0.3 * v];
  const w = Math.min(1, ((v - 1) * 0.16) / 0.45);
  return [s * (72.4 - 0.6 * w), Math.max(R, t.cible[1] * (1 - w * w)), t.cible[2] + 0.3];
}
/** Gardien sur sa ligne, plongeon à tK (côté `cote` : +1 = vers +z). */
function gardien(id: string, tenue: Tenue, T: number, t: Tir): Fig {
  const s = t.sens;
  const ry = s > 0 ? RY_MX : RY_PX;
  const x = s * GARDIEN_X;
  const t0 = t.tK + 0.03;
  if (T < t0) return fig(id, tenue, [x, 0, Math.sin(T * 2.2) * 0.25], ry, poseGardien(T, 0.4), 1.04, { gants: GANTS, emotion: "resolu" });
  const k = borne((T - t0) / 0.42);
  const lat = t.cote * 2.9 * lisse(k);
  const haut = 0.9 * Math.sin(PI * Math.min(1, k)) + 0.42 * Math.min(1, k);
  // roulis autour de l'axe du regard : le signe dépend du sens du regard (−x ou +x)
  const roulis = -s * t.cote * 1.45 * lisse(k);
  return fig(id, tenue, [x, haut, lat], ry, posePlongeon(k), 1.04, { gants: GANTS, emotion: "resolu", roulis, ombre: 0.3 });
}
/** Le gardien se relève après un plongeon (tirDe), puis se replace pour le tir suivant (tirVers) : pas de saut sec. */
function gardienEnchaine(id: string, tenue: Tenue, T: number, tirDe: Tir, tirVers: Tir, tRel: number): Fig {
  if (T < tRel) return gardien(id, tenue, T, tirDe);
  const dur = 0.55;
  if (T >= tRel + dur) return gardien(id, tenue, T, tirVers);
  const k = lisse((T - tRel) / dur);
  const a = gardien(id, tenue, tRel, tirDe);
  const b = gardien(id, tenue, T, tirVers);
  return { ...b, p: mel3(a.p, b.p, k), pose: melPose(a.pose, b.pose, k), roulis: (a.roulis ?? 0) * (1 - k), ombre: 0.3 };
}
const gonfle = (T: number, t: Tir): number => {
  if (t.arret) return 0;
  const d = T - t.tK - t.duree;
  return d > 0 ? Math.sin(d * 14) * Math.exp(-d * 3) * 0.25 + 0.12 * Math.exp(-d * 1.2) : 0;
};

// ------------------------------------------------------------------ tableaux
export function etatJeu(T: number, ev: Ev): EtatJeu {
  const tab = tableau(T, ev);
  const e: EtatJeu = { tab, figs: [], balles: [], ecran: { ca: C_ARG, cb: C_BLEU }, filet: [0, 0], foule: "debout", fete: 0, t0Fete: ev.qatar_champion, feux: false, titres: [] };
  const F = e.figs;
  const t0 = ev[`qatar_${TABS[Math.max(0, tab - 1)]}`];
  const t1 = tab < TABS.length ? ev[`qatar_${TABS[tab]}`] : ev.qatar_fin;
  const tit = (t: string, sous: string | undefined, a: number, b: number, y = 0.3, w = 0.42) => e.titres.push({ t, sous, o: fen(T, a, b), y, w });
  const BX: V3 = [SPOT_X + 0.3, R, 0];
  const BM: V3 = [-SPOT_X - 0.3, R, 0];
  const sc = (a: string, b: string, cb: string, sous?: string, flashT?: number): EtatEcran => ({ ca: C_ARG, cb, a, b, sous, flash: flashT !== undefined ? fen(T, flashT, flashT + 0.9, 0.2) : 0 });

  switch (tab) {
    // ---------------------------------------------------------------- Q01 : QATAR 2022, le stade doré dans le désert
    case 1: {
      e.feux = true;
      e.fete = 0.35;
      e.t0Fete = t0;
      e.ecran = { ca: C_ARG, cb: "#F2C230" };
      tit("QATAR 2022", undefined, ev.qatar_2022 - 0.3, t1 - 0.1, 0.3, 0.42);
      break;
    }
    // ---------------------------------------------------------------- Q02 : tout commence mal — les verts fêtent, Messi mains sur les hanches
    case 2: {
      F.push(messi(M02, RY_PX - 0.6, poseMainsHanches(T, 0.3), { emotion: "inquiet" }));
      for (let i = 0; i < 6; i++) {
        const a: V3 = [6 + i * 2.4, 0, -4 + (i % 3) * 3.2];
        F.push(coureur(`qatar.v${i}`, T_VERT[i], ECH[i], T, t0, t0 + 1.6 + i * 0.15, a, [a[0] + 5, 0, a[2] - 3], { emotion: "sourire" }, poseCelebre(T, i)));
      }
      F.push(fig("qatar.a1", T_ARG[1], [-11, 0, -2], RY_PX, poseAbattu(T, 1), ECH[1]));
      F.push(fig("qatar.a2", T_ARG[2], [-2, 0, 12], RY_PX - 0.8, poseTeteBasse(T, 2), ECH[2]));
      e.ecran = sc("1", "2", C_VERT);
      break;
    }
    // ---------------------------------------------------------------- Q03 : « 1 – 2 » ; malgré un but de Messi sur penalty
    case 3: {
      const tir: Tir = { tK: ev.qatar_pen1, de: BX, cible: [70.2, 1.0, 4.2], duree: 0.36, cote: -1, sens: 1 };
      F.push(tireurPen("qatar.lm", T_LM_ARG_CAPITAINE, E_LM, T, tir, poseDebout(T, 0.2), { emotion: "resolu" }));
      F.push(gardien("qatar.g", G_VERT, T, tir));
      e.balles.push({ p: balleTir(T, tir), roule: T > tir.tK ? 2.5 : 0, T });
      e.filet = [0, gonfle(T, tir)];
      e.ecran = sc("1", "2", C_VERT, undefined, ev.qatar_12);
      break;
    }
    // ---------------------------------------------------------------- Q04 : match après match, l'escalier doré des victoires
    case 4: {
      const x0 = ESC_X0 - 5;
      const x1 = ESC_X0 + MARCHES * MARCHE_L - 1.2;
      const grim = (id: string, te: Tenue, ech: number, z: number, d: number, isM = false) => {
        const tr = trajet(T, t0 + 0.2 + d, t1 - 0.25 + d * 0.3, [x0 - d * 2.2, 0, z], [x1 - d * 2.6, 0, z]);
        const p: V3 = [tr.p[0], hMarche(tr.p[0]), z];
        const pose = tr.v > 0 ? poseMarche(tr.dist * 2.86, 1.15) : poseBrasEcartes(T, d);
        return isM ? messi(p, RY_PX, pose, { emotion: "resolu", ombre: 0 }) : fig(id, te, p, RY_PX, pose, ech, { ombre: 0 });
      };
      F.push(grim("qatar.lm", T_LM_ARG_CAPITAINE, E_LM, 0, 0, true));
      F.push(grim("qatar.a1", T_ARG[1], ECH[1], -2.6, 0.45));
      F.push(grim("qatar.a2", T_ARG[2], ECH[2], 2.6, 0.6));
      F.push(grim("qatar.a3", T_ARG[3], ECH[3], -0.9, 1.0));
      F.push(grim("qatar.a4", T_ARG[4], ECH[4], 1.4, 1.25));
      const xm = trajet(T, t0 + 0.2, t1 - 0.25, [x0, 0, 0], [x1, 0, 0]).p[0];
      e.marches = borne((xm - ESC_X0) / MARCHE_L + 0.4, 0, MARCHES);
      e.ecran = { ca: C_ARG, cb: "#F2C230" };
      break;
    }
    // ---------------------------------------------------------------- Q05 : la finale du 18 décembre 2022, face aux bleu foncé
    case 5: {
      for (let i = 0; i < 7; i++) {
        const xa = -2.6 - i * 2.3;
        if (i === 0) F.push(messi([xa, 0, LIGNE_Z], RY_PZ, poseDebout(T, 0.1)));
        else F.push(fig(`qatar.a${i}`, T_ARG[i], [xa, 0, LIGNE_Z], RY_PZ, poseDebout(T, i), ECH[i]));
        F.push(fig(`qatar.b${i}`, T_BLEU[i], [2.6 + i * 2.3, 0, LIGNE_Z], RY_PZ, poseDebout(T, i + 4), ECH[(i + 2) % 8]));
      }
      e.feux = true;
      e.fete = 0.3;
      e.t0Fete = t0;
      e.ecran = { ca: C_ARG, cb: C_BLEU, a: "0", b: "0" };
      tit("18 DÉCEMBRE 2022", undefined, ev.qatar_date, t1 - 0.1, 0.3, 0.5);
      break;
    }
    // ---------------------------------------------------------------- Q06 : 1 – 0 (penalty de Messi), 2 – 0 (le deuxième but)
    case 6: {
      e.foule = "bras";
      const tA: Tir = { tK: ev.qatar_tir10, de: BX, cible: [70.2, 0.9, -4.4], duree: 0.34, cote: 1, sens: 1 };
      const tB: Tir = { tK: ev.qatar_tir20, de: [DM_B[0] + 0.8, R, DM_B[2] + 0.5], cible: [70.2, 1.6, 4.6], duree: 0.42, cote: -1, sens: 1 };
      F.push(tireurPen("qatar.lm", T_LM_ARG_CAPITAINE, E_LM, T, tA, poseCelebre(T, 0.4), { emotion: "sourire" }));
      // le gardien adverse : plongeon sur le penalty, revient sur sa ligne, plonge à nouveau
      F.push(gardienEnchaine("qatar.g", G_ADV, T, tA, tB, tA.tK + 0.9));
      const dmT0 = tA.tK + 0.5;
      if (T > dmT0) F.push(tireurCourse("qatar.a7", T_ARG[7], ECH[7], T, tB, DM_A, dmT0, poseAvion(T * 9), { emotion: "sourire" }));
      e.balles.push({ p: balleTir(T, tA), roule: T > tA.tK ? 2.5 : 0, T });
      if (T > dmT0) e.balles.push({ p: balleTir(T, tB, { de: DM_A, t0: dmT0 }), roule: 1.8, T });
      e.filet = [0, Math.max(gonfle(T, tA), gonfle(T, tB))];
      for (let i = 0; i < 3; i++) F.push(coureur(`qatar.b${i}`, T_BLEU[i], ECH[i + 2], T, dmT0, tB.tK + 0.3, [52 + i * 3, 0, -2 + i * 6], [60 + i * 2, 0, -3 + i * 4]));
      const n1 = T >= tA.tK + tA.duree;
      const n2 = T >= tB.tK + tB.duree;
      e.ecran = sc(n2 ? "2" : n1 ? "1" : "0", "0", C_BLEU, undefined, n2 ? tB.tK + tB.duree : tA.tK + tA.duree);
      break;
    }
    // ---------------------------------------------------------------- Q07 : à dix minutes de la fin, deux buts adverses en une minute (but −x) ; 2 – 1, 2 – 2
    case 7: {
      const t1b: Tir = { tK: ev.qatar_tir21, de: BM, cible: [-70.2, 1.0, 4.3], duree: 0.34, cote: 1, sens: -1 };
      const t2b: Tir = { tK: ev.qatar_tir22, de: [MB2_B[0] - 0.8, R, MB2_B[2] - 0.4], cible: [-70.2, 2.6, -3.6], duree: 0.4, cote: -1, sens: -1 };
      const swap = t1b.tK + 0.45;
      if (T < swap) F.push(tireurPen("qatar.b1", T_BLEU[1], 1.05, T, t1b, poseCelebre(T, 1)));
      else F.push(tireurCourse("qatar.b1", T_BLEU[1], 1.05, T, t2b, MB2_A, swap, poseAvion(T * 9)));
      F.push(gardienEnchaine("qatar.ga", G_ARG, T, t1b, t2b, t1b.tK + 0.5));
      e.balles.push({ p: balleTir(T, t1b), roule: T < t1b.tK + 1 ? 2 : 0, T });
      if (T >= swap) e.balles.push({ p: balleTir(T, t2b, { de: MB2_A, t0: swap }), roule: 2, T });
      e.filet = [T < swap ? gonfle(T, t1b) : gonfle(T, t2b), 0];
      F.push(coureur("qatar.a2", T_ARG[2], ECH[2], T, swap, t2b.tK, [-44, 0, 4], [-56, 0, 3], {}, poseAbattu(T, 2)));
      F.push(coureur("qatar.a3", T_ARG[3], ECH[3], T, swap, t2b.tK, [-36, 0, 20], [-50, 0, 12], {}, poseMainsHanches(T, 3)));
      const n1 = T >= t1b.tK + t1b.duree;
      const n2 = T >= t2b.tK + t2b.duree;
      e.ecran = sc("2", n2 ? "2" : n1 ? "1" : "0", C_BLEU, T >= ev.qatar_80 - 0.2 ? "80'" : undefined, n2 ? t2b.tK + t2b.duree : n1 ? t1b.tK + t1b.duree : undefined);
      break;
    }
    // ---------------------------------------------------------------- Q08 : prolongation, Messi redonne l'avantage ; 3 – 2
    case 8: {
      e.foule = T > ev.qatar_tir32 + 0.4 ? "bras" : "debout";
      const tir: Tir = { tK: ev.qatar_tir32, de: [M08_B[0] + 0.7, R, M08_B[2] - 0.3], cible: [70.3, 0.8, -1.8], duree: 0.3, cote: 1, sens: 1 };
      F.push(tireurCourse("qatar.lm", T_LM_ARG_CAPITAINE, E_LM, T, tir, M08_A, t0 + 0.2, poseBrasEcartes(T, 0.3), { emotion: "sourire" }));
      F.push(gardien("qatar.g", G_ADV, T, tir));
      e.balles.push({ p: balleTir(T, tir, { de: [M08_A[0] + 4, R, M08_A[2] - 6], t0: t0 + 0.2 }), roule: 2, T });
      e.filet = [0, gonfle(T, tir)];
      F.push(coureur("qatar.b2", T_BLEU[2], ECH[2], T, t0 + 0.2, tir.tK + 0.2, [54, 0, -4], [64, 0, -2.5]));
      F.push(coureur("qatar.b3", T_BLEU[3], ECH[3], T, t0 + 0.2, tir.tK + 0.2, [58, 0, 12], [66, 0, 5]));
      F.push(coureur("qatar.a4", T_ARG[4], ECH[4], T, t0 + 0.2, tir.tK + 0.6, [48, 0, 2], [60, 0, -6], {}, poseCelebre(T, 4)));
      const n = T >= tir.tK + tir.duree;
      e.ecran = sc(n ? "3" : "2", "2", C_BLEU, "PROLONGATION", n ? tir.tK + tir.duree : undefined);
      break;
    }
    // ---------------------------------------------------------------- Q09 : le penalty adverse égalise ; 3 – 3, trois partout
    case 9: {
      const tir: Tir = { tK: ev.qatar_tir33, de: BM, cible: [-70.2, 1.0, -4.3], duree: 0.34, cote: 1, sens: -1 };
      F.push(tireurPen("qatar.b1", T_BLEU[1], 1.05, T, tir, poseBrasEcartes(T, 1)));
      F.push(gardien("qatar.ga", G_ARG, T, tir));
      e.balles.push({ p: balleTir(T, tir), roule: 2, T });
      e.filet = [gonfle(T, tir), 0];
      F.push(fig("qatar.lm", T_LM_ARG_CAPITAINE, [-44, 0, 9], RY_MX + 0.5, T > tir.tK + 0.5 ? poseMainsHanches(T, 0.5) : poseDebout(T, 0.5), E_LM, { emotion: "inquiet" }));
      F.push(fig("qatar.a2", T_ARG[2], [-42, 0, -7], RY_MX - 0.3, T > tir.tK + 0.5 ? poseAbattu(T, 2) : poseDebout(T, 2), ECH[2]));
      const n = T >= tir.tK + tir.duree;
      e.ecran = sc("3", n ? "3" : "2", C_BLEU, "PROLONGATION", n ? tir.tK + tir.duree : undefined);
      break;
    }
    // ---------------------------------------------------------------- Q10 : tirs au but : Messi réussit le sien ; le gardien arrête une tentative
    case 10: {
      e.foule = T > ev.qatar_tabArret + 0.4 ? "bras" : "debout";
      const tM: Tir = { tK: ev.qatar_tabMessi, de: BX, cible: [70.2, 1.0, 4.4], duree: 0.34, cote: -1, sens: 1 };
      const tF: Tir = { tK: ev.qatar_tabArret, de: BX, cible: [69.4, 1.2, -3.0], duree: 0.4, cote: -1, sens: 1, arret: true };
      const tS = tM.tK + 0.8;
      // Messi tire, puis s'éloigne ; le tireur adverse arrive ; les gardiens changent
      if (T < tS) F.push(tireurPen("qatar.lm", T_LM_ARG_CAPITAINE, E_LM, T, tM, poseDebout(T, 0.2), { emotion: "resolu" }));
      else F.push(coureur("qatar.lm", T_LM_ARG_CAPITAINE, E_LM, T, tS, tS + 2.6, [SPOT_X - 0.75, 0, -0.5], [44, 0, -9], { emotion: "sourire" }));
      if (T >= tS) F.push(T < tF.tK - 0.78 ? coureur("qatar.b4", T_BLEU[4], ECH[4], T, tS, tF.tK - 0.8, [42, 0, 8], [SPOT_X + 0.3 - 3.8, 0, -2.2]) : tireurPen("qatar.b4", T_BLEU[4], ECH[4], T, tF, poseAbattu(T, 4)));
      if (T < tS) F.push(gardien("qatar.g", G_ADV, T, tM));
      else {
        F.push(coureur("qatar.g", G_ADV, 1.04, T, tS, tS + 1.4, [GARDIEN_X, 0.42, 2.9], [GARDIEN_X - 3, 0, 16], { gants: GANTS }));
        F.push(T < tS + 1.5 ? coureur("qatar.ga", G_ARG, 1.04, T, tS, tS + 1.5, [GARDIEN_X - 2, 0, -15], [GARDIEN_X, 0, 0], { gants: GANTS }) : gardien("qatar.ga", G_ARG, T, tF));
      }
      if (T < tF.tK - 0.9) e.balles.push({ p: balleTir(T, tM), roule: T < tM.tK + 1 ? 2 : 0, T });
      else e.balles.push({ p: balleTir(T, tF), roule: 2, T });
      e.filet = [0, T < tS ? gonfle(T, tM) : 0];
      const A = T >= tM.tK + tM.duree + 0.05 ? "v" : ".";
      const B = T >= tF.tK + tF.duree + 0.05 ? "vr" : T >= ev.qatar_tab + 0.3 ? "v" : ".";
      e.ecran = { ca: C_ARG, cb: C_BLEU, tabA: A, tabB: B };
      break;
    }
    // ---------------------------------------------------------------- Q11 : le dernier tir au but ; 4 – 2
    case 11: {
      // RALENTI (vitesse 0,45) de t0 + 0,5 à 429,4 s environ : le tir part au bon mot (temps réel), le filet tremble avant « quatre »
      const rA = t0 + 0.5;
      const rB = ev.qatar_42 - 0.1;
      const V = 0.45;
      const Tw = T < rA ? T : T < rB ? rA + (T - rA) * V : rA + (rB - rA) * V + (T - rB);
      e.ralenti = T >= rA && T < rB;
      e.foule = T > rB ? "bras" : "debout";
      const tir: Tir = { tK: rA + (ev.qatar_tabMontiel - rA) * V, de: BX, cible: [70.2, 1.3, -4.5], duree: 0.34, cote: 1, sens: 1 };
      F.push(tireurPen("qatar.a8", T_ARG[8], ECH[8], Tw, tir, poseCelebre(Tw, 8), { emotion: "sourire" }));
      F.push(gardien("qatar.g", G_ADV, Tw, tir));
      e.balles.push({ p: balleTir(Tw, tir), roule: 2.5, T: Tw });
      if (e.ralenti && Tw > tir.tK) e.trainee = [1, 2, 3].map((i) => balleTir(Tw - i * 0.035, tir));
      e.filet = [0, gonfle(Tw, tir)];
      const fin = T >= ev.qatar_42 - 0.05;
      e.ecran = { ca: C_ARG, cb: C_BLEU, tabA: Tw >= tir.tK + tir.duree ? "vvvv" : "vvv", tabB: "vrrv", a: fin ? "4" : undefined, b: fin ? "2" : undefined, flash: fen(T, ev.qatar_42 - 0.05, ev.qatar_42 + 0.9, 0.2) };
      break;
    }
    // ---------------------------------------------------------------- Q12 : champion du monde : la coupe générique soulevée, confettis
    case 12: {
      e.foule = "bras";
      e.fete = 1;
      e.feux = true;
      e.t0Fete = t0;
      F.push(messi(CENTRE, RY_PZ, poseSouleve(T, kT(T, t0 + 0.1, t0 + 0.9)), { emotion: "sourire", objet: "coupe", objetPos: [0, mel(1.8, 3.0, lisse(kT(T, t0 + 0.1, t0 + 0.9))), mel(0.9, 0.15, lisse(kT(T, t0 + 0.1, t0 + 0.9)))], objetEchelle: 0.62 }));
      for (let i = 0; i < 9; i++) {
        const a = -1.45 + (i / 8) * 2.9 + PI;
        const r = 3.6 + (i % 2) * 1.6;
        const p: V3 = [Math.sin(a) * r, 0, Math.cos(a) * r + 0.6];
        F.push(fig(`qatar.a${i + 1}`, i === 8 ? G_ARG : T_ARG[i + 1], p, Math.atan2(-p[0], -p[2]) + 0.4 * Math.sin(T + i), poseCelebre(T, i), ECH[i + 1], { emotion: "sourire", gants: i === 8 ? GANTS : undefined }));
      }
      e.ecran = { ca: C_ARG, cb: C_BLEU, tabA: "vvvv", tabB: "vrrv", a: "4", b: "2" };
      break;
    }
    // ---------------------------------------------------------------- Q13-Q14 : deuxième trophée de meilleur joueur ; « ×2 »
    default: {
      e.foule = "bras";
      e.fete = 0.8;
      e.feux = true;
      e.t0Fete = ev.qatar_p12;
      e.spheres = lisse((T - ev.qatar_p13 - 0.25) / 0.6);
      if (tab === 13 || tab === 14) F.push(messi([0, 0, -1.4], RY_PZ, tab === 14 ? poseBrasEcartes(T, 0.2) : poseDebout(T, 0.2), { emotion: "sourire" }));
      e.ecran = { ca: C_ARG, cb: C_BLEU, tabA: "vvvv", tabB: "vrrv", a: "4", b: "2" };
      if (tab === 13) tit("MEILLEUR JOUEUR", undefined, ev.qatar_p13 + 0.4, t1 + 0.2, 0.3, 0.46);
      if (tab === 14) tit("×2", "MEILLEUR JOUEUR", t0 + 0.15, ev.qatar_fin - 0.6, 0.28, 0.36);
      break;
    }
  }
  // bandeau de score : le 1 – 2 du premier match, puis toute la finale (le score courant, toujours lisible)
  if (tab === 3 && T >= ev.qatar_12 - 0.05) e.bandeau = { ca: C_ARG, cb: C_VERT, a: "1", b: "2", flash: fen(T, ev.qatar_12 - 0.05, ev.qatar_12 + 0.8, 0.2) };
  if (tab >= 6 && tab <= 9) e.bandeau = e.ecran;
  if (tab === 10 || tab === 11) e.bandeau = { ...e.ecran, a: e.ecran.a ?? "3", b: e.ecran.b ?? "3" };
  void SOCLE_A;
  void SOCLE_B;
  void G_VERT;
  return e;
}

/**
 * Lieu « portugal » (vidéo Ronaldo, agent D) — chorégraphie : pour chaque instant, le tableau courant, le décor actif, les personnages (poses),
 * le ballon, l'écran géant (le score suit la narration au mot près), les compteurs, les globes, les trophées génériques. Fonctions pures du temps.
 * Ronaldo : `T_CR_PORTUGAL_CAPITAINE` (bandeau blanc = repère du capitaine), échelle 1,04. Coéquipiers rouge sombre / vert sombre génériques
 * (dont le buteur de la 109e minute : silhouette interchangeable, JAMAIS ressemblante) ; adversaires : bleu marine génériques (finale 2016),
 * gris-bleu génériques (2026). Kiné, soigneurs, brancardiers : survêtements unis génériques.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import type { EtatEcran, EtatNombre } from "./toile";
import { E_CR, T_CR_PORTUGAL, T_CR_PORTUGAL_CAPITAINE } from "../../cast";
import {
  poseAllonge, poseApplaudit, poseAssisBanc, poseAuSol, poseAvion, poseBrancard, poseBrasEcartes, poseCelebre, poseCourse, poseDebout, poseMainsHanches,
  poseMarche, posePose, poseRetire, poseSalue, poseSoin, poseSouleve, poseTete, poseTient, melPose,
} from "./poses";
import { ECH, RY_PX, balleTir, compte, coureur, fen, fig, gardien, gonfle, tenues, tireurCourse, type Tir } from "./action";
import {
  BANC_Y, BRANC_A, BRANC_B, C05_A, C05_B, CENTRE, CHUTE, CR_ADIEU, CR_BANC, DEF05_A, KINE_A, KINE_B, LIGNE_Z, P01_A, P01_B, PI, R, SOCLE_BANDEAU,
  TIR07_CIBLE, TIR07_DE, TUN_A, TUN_B, globe, kT, lisse, mel, mel3, trajet, type Ev,
} from "./pos";

// ------------------------------------------------------------------ tenues
const POR = (peau: string, cheveux: string): Tenue => ({ ...T_CR_PORTUGAL, peau, cheveux });
const MARINE = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#1F2B4E", bas: "#E6E6E6", chaussures: "#1A1A1A", cheveux });
const GRIS = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#C9D2DE", bas: "#2E3E5E", chaussures: "#1A1A1A", cheveux });
const STAFF = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#2A2E36", bas: "#2A2E36", chaussures: "#F2F2F2", cheveux });
const T_POR = tenues(POR, 10, 1);
const T_MAR = tenues(MARINE, 8, 4);
const T_GRIS = tenues(GRIS, 8, 6);
const T_STAFF = tenues(STAFF, 6, 2);
const KINE: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#173A26", bas: "#173A26", chaussures: "#F2F2F2", cheveux: "#2A1E16" };
const G_POR: Tenue = { genre: "figurant", peau: "#E3B38C", haut: "#2E7A4A", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#2A1E16" };
const G_MAR: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#3A4048", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const G_GRIS: Tenue = { genre: "figurant", peau: "#D9AE8B", haut: "#E2B43A", bas: "#2A2A30", chaussures: "#1A1A1A", cheveux: "#3A2A20" };
/** le coéquipier qui reçoit le brassard en finale (bandeau blanc) */
const T_RELAIS: Tenue = { ...T_POR[1], bandeau: "#F4F4F4" };
export const C_POR = "#9E1B2B";
export const C_POR2 = "#1E5B3A";
export const C_MAR = "#24335C";

// ------------------------------------------------------------------ état
export type Mode = "nuit" | "vest" | "couchant" | "ete" | "crepuscule" | "vide";
export type Balle = { p: V3; roule: number; T: number; lueur?: number };
export type Compteur = { id: string; e: EtatNombre; x: number; y: number; w: number; o: number };
export type EtatJeu = {
  tab: number;
  mode: Mode;
  figs: Fig[];
  balles: Balle[];
  trainee?: V3[];
  ecran: EtatEcran;
  bandeau?: EtatEcran;
  filet: [number, number];
  foule: "assis" | "debout" | "bras" | "vide";
  fete: number;
  t0Fete: number;
  feux: boolean;
  ralenti?: boolean;
  brancard?: { p: V3; ry: number };
  globes?: number[];
  bandeauSocle?: boolean;
  records?: number;
  projecteur?: number;
  titres: Array<{ t: string; sous?: string; o: number; y?: number; w?: number }>;
  nombres: Compteur[];
};
const TABS = ["p01", "p02", "p03", "p04", "p05", "p06", "p07", "p08", "p09", "p10", "q01", "q02", "q03", "q04", "q05", "q06", "q07", "q08"];
export function tableau(T: number, ev: Ev): number {
  let n = 1;
  for (let i = 0; i < TABS.length; i++) if (T >= ev[`portugal_${TABS[i]}`]) n = i + 1;
  return n;
}
export const MODE: Mode[] = ["nuit", "vest", "vest", "nuit", "nuit", "nuit", "nuit", "nuit", "couchant", "couchant", "ete", "ete", "ete", "crepuscule", "crepuscule", "vide", "vide", "nuit"];

const cr = (p: V3, ry: number, pose: Fig["pose"], plus: Partial<Fig> = {}, tenue: Tenue = T_CR_PORTUGAL_CAPITAINE): Fig => fig("portugal.cr", tenue, p, ry, pose, E_CR, { emotion: "resolu", ...plus });

export function etatJeu(T: number, ev: Ev): EtatJeu {
  const tab = tableau(T, ev);
  const e: EtatJeu = {
    tab, mode: MODE[tab - 1], figs: [], balles: [], ecran: { ca: C_POR, cb: C_POR2 }, filet: [0, 0], foule: "debout", fete: 0, t0Fete: 0, feux: false, titres: [], nombres: [],
  };
  const F = e.figs;
  const t0 = ev[`portugal_${TABS[tab - 1]}`];
  const t1 = tab === 10 ? ev.portugal_s4fin : tab === 18 ? ev.portugal_s6fin : ev[`portugal_${TABS[tab]}`];
  const tit = (t: string, sous: string | undefined, a: number, b: number, y = 0.3, w = 0.42) => e.titres.push({ t, sous, o: fen(T, a, b), y, w });
  const nombre = (id: string, n: string, sous: string | undefined, a: number, b: number, x = 0, y = 0.28, w = 0.36, flashT?: number) =>
    e.nombres.push({ id, e: { n, sous, flash: flashT !== undefined ? fen(T, flashT, flashT + 0.7, 0.15) : 0 }, x, y, w, o: fen(T, a, b, 0.2) });

  switch (tab) {
    // ---------------------------------------------------------------- P01 : avec le Portugal, le chemin est plus difficile
    case 1: {
      e.foule = "assis";
      const tr = trajet(T, t0, t1 + 0.4, P01_A, P01_B);
      F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 0.9)));
      e.balles.push({ p: [tr.p[0] + Math.sin(tr.ry) * 1.05, R, tr.p[2] + Math.cos(tr.ry) * 1.05], roule: 0.8, T });
      break;
    }
    // ---------------------------------------------------------------- P02-P03 : 2014, le vestiaire, glace (genou gauche) et bandage (cuisse gauche)
    case 2:
    case 3: {
      const h = BANC_Y / E_CR;
      const soin = T >= ev.portugal_cuisse - 0.6 ? "glaceBandage" : T >= ev.portugal_genou - 0.1 ? "glace" : undefined;
      F.push(cr(CR_BANC, 0, poseAssisBanc(T, h, tab === 2 ? 0.45 : 0.3), { emotion: "inquiet", objet: soin, objetPos: [0, 0, 0], objetEchelle: 1, ombre: 0.25 }));
      const ryK = Math.atan2(CR_BANC[0] + 0.6 - KINE_B[0], CR_BANC[2] - KINE_B[2]);
      if (tab === 2) {
        const arr = t1 - 0.45;
        const tr = trajet(T, t0 + 0.15, arr, KINE_A, KINE_B);
        if (T < arr) F.push(fig("portugal.kine", KINE, tr.p, tr.ry, poseMarche(tr.dist * 2.86), 1.0, { objet: "pochette", objetPos: [-0.6, 0.95, 0.3], emotion: "apaise" }));
        else F.push(fig("portugal.kine", KINE, KINE_B, ryK, melPose(poseDebout(T, 1), poseSoin(T, 1), kT(T, arr, arr + 0.45)), 1.0, { emotion: "apaise" }));
      } else F.push(fig("portugal.kine", KINE, KINE_B, ryK, poseSoin(T, 1), 1.0, { emotion: "apaise" }));
      tit("2014", undefined, ev.portugal_2014 - 0.1, ev.portugal_p03 + 1.4, 0.3, 0.26);
      break;
    }
    // ---------------------------------------------------------------- P04 : EURO 2016 — FINALE, SAINT-DENIS : l'alignement
    case 4: {
      for (let i = 0; i < 7; i++) {
        const xa = -2.6 - i * 2.3;
        if (i === 0) F.push(cr([xa, 0, LIGNE_Z], 0, poseDebout(T, 0.1)));
        else F.push(fig(`portugal.a${i}`, T_POR[i], [xa, 0, LIGNE_Z], 0, poseDebout(T, i), ECH[i]));
        F.push(fig(`portugal.b${i}`, T_MAR[i], [2.6 + i * 2.3, 0, LIGNE_Z], 0, poseDebout(T, i + 4), ECH[(i + 2) % 8]));
      }
      e.feux = T > ev.portugal_euro - 0.4;
      e.fete = 0.25;
      e.t0Fete = t0;
      e.ecran = { ca: C_POR, cb: C_MAR, a: "0", b: "0" };
      tit("EURO 2016 — FINALE", undefined, ev.portugal_euro - 0.2, ev.portugal_stade - 0.15, 0.3, 0.56);
      tit("SAINT-DENIS", undefined, ev.portugal_stade - 0.1, t1 + 0.2, 0.3, 0.42);
      break;
    }
    // ---------------------------------------------------------------- P05 : en première période, il est touché (genou gauche)
    case 5: {
      const tC = ev.portugal_touche - 0.05;
      const tS = ev.portugal_quitter - 0.1;
      if (T < tC - 0.25) {
        const tr = trajet(T, t0, tC - 0.25, C05_A, C05_B);
        F.push(cr(tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78)));
        e.balles.push({ p: [tr.p[0] + 1.3, R, tr.p[2] - 0.15], roule: 2, T });
      } else {
        const k = kT(T, tC - 0.25, tC + 0.35);
        const p = mel3(C05_B, CHUTE, k);
        F.push(cr([p[0], 0, p[2]], PI / 2 - 0.4 * k, melPose(poseCourse(9), poseAuSol(T), lisse(k)), { emotion: "inquiet" }));
        const kb = kT(T, tC - 0.2, tC + 1.6);
        e.balles.push({ p: [mel(C05_B[0] + 1.6, C05_B[0] + 9, kb), R, mel(C05_B[2], C05_B[2] - 3.5, kb)], roule: 1.2 * (1 - kb), T });
      }
      const dB: V3 = [C05_B[0] + 1.2, 0, C05_B[2] - 0.6];
      if (T < tC) {
        const tr = trajet(T, t0 + 0.4, tC, DEF05_A, dB);
        F.push(fig("portugal.b1", T_MAR[1], tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), ECH[3]));
      } else F.push(fig("portugal.b1", T_MAR[1], dB, -PI / 2 - 0.5, melPose(poseCourse(4), poseMainsHanches(T, 1), kT(T, tC, tC + 0.5)), ECH[3], { emotion: "inquiet" }));
      F.push(coureur("portugal.s1", T_STAFF[0], 1.0, T, tS - 0.2, tS + 1.1, [-14, 0, -40], [CHUTE[0] - 1.6, 0, CHUTE[2] - 1.0], { emotion: "inquiet" }, poseSoin(T, 2)));
      F.push(coureur("portugal.s2", T_STAFF[1], 1.0, T, tS, tS + 1.2, [-4, 0, -40], [CHUTE[0] + 1.4, 0, CHUTE[2] - 1.2], { emotion: "inquiet" }, poseSoin(T, 3)));
      F.push(coureur("portugal.a2", T_POR[2], ECH[2], T, tC + 0.1, tC + 1.4, [-18, 0, 14], [CHUTE[0] - 1.2, 0, CHUTE[2] + 2.2], { emotion: "inquiet" }, poseSoin(T, 4)));
      e.ecran = { ca: C_POR, cb: C_MAR, a: "0", b: "0" };
      break;
    }
    // ---------------------------------------------------------------- P06 : le brancard ; ses coéquipiers continuent sans lui ; PROLONGATIONS
    case 6: {
      e.foule = "assis";
      const tr = trajet(T, t0 + 0.2, t0 + 5.2, BRANC_A, BRANC_B);
      const ry = tr.ry;
      e.brancard = { p: tr.p, ry };
      const av = (d: number, l: number): V3 => [tr.p[0] + Math.sin(ry) * d + Math.cos(ry) * l, 0, tr.p[2] + Math.cos(ry) * d - Math.sin(ry) * l];
      const ph = tr.dist * 2.86;
      [[1.95, 0.85], [1.95, -0.85], [-1.95, 0.85], [-1.95, -0.85]].forEach(([d, l], i) => F.push(fig(`portugal.s${i + 1}`, T_STAFF[i], av(d, l), ry, tr.v > 0 ? poseBrancard(ph + i) : poseDebout(T, i), 1.0)));
      const pi = av(1.35, 0);
      F.push(cr([pi[0], 1.55, pi[2]], ry, poseAllonge(), { rx: -PI / 2, emotion: "triste", ombre: 0 }));
      const tq = t0 + 1.6;
      F.push(fig("portugal.a1", T_RELAIS, [-2.5, 0, 9], T < tq ? Math.atan2(tr.p[0] + 2.5, tr.p[2] - 9) : mel(-2.4, RY_PX, kT(T, tq, tq + 0.6)), poseDebout(T, 1), ECH[1], { emotion: "resolu" }));
      const phase = T - t0;
      const ballX = 14 + 10 * Math.sin(phase * 0.55);
      const ballZ = 6 * Math.sin(phase * 0.8 + 1);
      e.balles.push({ p: [ballX, R, ballZ], roule: 1.5, T });
      for (let i = 0; i < 4; i++) {
        const a = phase * (0.5 + i * 0.07) + i * 1.7;
        const p: V3 = [ballX - 5 + i * 3.2 + Math.sin(a) * 2.5, 0, ballZ - 6 + i * 4 + Math.cos(a) * 2];
        F.push(fig(`portugal.a${i + 3}`, T_POR[i + 3], p, RY_PX + Math.sin(a) * 0.6, poseCourse(phase * 7 + i), ECH[i + 3]));
        const q: V3 = [ballX + 4 + i * 3 + Math.cos(a) * 2, 0, ballZ - 7 + i * 4.6 + Math.sin(a) * 2];
        F.push(fig(`portugal.b${i + 2}`, T_MAR[i + 2], q, -RY_PX + Math.cos(a) * 0.6, poseCourse(phase * 7 + i * 2), ECH[i + 2]));
      }
      e.ecran = { ca: C_POR, cb: C_MAR, a: "0", b: "0", sous: T >= ev.portugal_prolong - 0.3 ? "PROLONGATIONS" : undefined };
      tit("PROLONGATIONS", undefined, ev.portugal_prolong - 0.2, t1 + 0.2, 0.3, 0.46);
      break;
    }
    // ---------------------------------------------------------------- P07 : 109', la frappe de loin (RALENTI), le filet au mot « marque »
    case 7: {
      e.foule = "debout";
      const rA = t0 + 0.55;
      const rB = ev.portugal_marque + 0.15;
      const V = 0.45;
      const duree = 0.55;
      // frappe (temps réel) calée pour que le ballon entre au mot « marque »
      const tSr = ev.portugal_marque - duree / V;
      const tK = rA + (tSr - rA) * V;
      const Tw = T < rA ? T : T < rB ? rA + (T - rA) * V : rA + (rB - rA) * V + (T - rB);
      e.ralenti = T >= rA && T < rB;
      const tir: Tir = { tK, de: [TIR07_DE[0] + 0.8, R, TIR07_DE[2] + 0.4], cible: TIR07_CIBLE, duree, cote: -1, sens: 1, cloche: 1.6 };
      const de0: V3 = [TIR07_DE[0] - 8, 0, TIR07_DE[2] - 5];
      F.push(tireurCourse("portugal.a5", T_POR[5], ECH[5], Tw, tir, de0, t0 - 0.4, poseAvion(Tw * 9), { emotion: "resolu" }));
      F.push(gardien("portugal.g", G_MAR, Tw, tir));
      e.balles.push({ p: balleTir(Tw, tir, { de: de0, t0: t0 - 0.4 }), roule: 2.2, T: Tw });
      if (e.ralenti && Tw > tir.tK) e.trainee = [1, 2, 3].map((i) => balleTir(Tw - i * 0.03, tir));
      e.filet = [0, gonfle(Tw, tir)];
      for (let i = 0; i < 3; i++) F.push(coureur(`portugal.b${i + 2}`, T_MAR[i + 2], ECH[i + 2], Tw, t0, tir.tK + 0.6, [46 + i * 5, 0, -14 + i * 7], [52 + i * 4, 0, -10 + i * 6]));
      F.push(coureur("portugal.a3", T_POR[3], ECH[3], Tw, t0, tir.tK + 0.6, [30, 0, 8], [38, 0, 4], {}, poseDebout(Tw, 3)));
      const but = Tw >= tir.tK + tir.duree;
      e.ecran = { ca: C_POR, cb: C_MAR, a: but ? "1" : "0", b: "0", sous: "109'", flash: but ? fen(T, ev.portugal_marque - 0.05, ev.portugal_marque + 0.9, 0.2) : 0 };
      tit("109'", undefined, ev.portugal_109 - 0.2, t1 - 0.1, 0.3, 0.2);
      break;
    }
    // ---------------------------------------------------------------- P08 : 1 – 0, la coupe générique soulevée, confettis rouge/vert/or
    case 8: {
      e.foule = "bras";
      e.fete = 1;
      e.feux = true;
      e.t0Fete = t0;
      const tR = ev.portugal_remporte - 0.1;
      const kS = kT(T, tR, tR + 0.8);
      // bras écartés vers la foule, puis la coupe générique soulevée ; genouillère blanche au genou gauche (côté +x de l'avatar)
      F.push(cr(CENTRE, 0, T < tR ? poseBrasEcartes(T, 0.2) : poseSouleve(T, kS), {
        emotion: "sourire", objet: T < tR ? undefined : "coupeEuro", objetPos: [0, mel(1.8, 3.0, lisse(kS)), mel(0.9, 0.15, lisse(kS))], objetEchelle: 0.62,
        objet2: "genouillere", objet2Pos: T < tR ? [0.03, 0, 0] : [0, 0, 0],
      }));
      for (let i = 0; i < 9; i++) {
        const a = -1.45 + (i / 8) * 2.9 + PI;
        const r = 3.8 + (i % 2) * 1.7;
        const p: V3 = [Math.sin(a) * r, 0, Math.cos(a) * r + 0.6];
        F.push(fig(`portugal.a${i + 1}`, i === 8 ? G_POR : T_POR[i + 1], p, Math.atan2(-p[0], -p[2]) + 0.4 * Math.sin(T + i), poseCelebre(T, i), ECH[i + 1], { emotion: "sourire", gants: i === 8 ? "#EDEDED" : undefined }));
      }
      e.ecran = { ca: C_POR, cb: C_MAR, a: "1", b: "0" };
      nombre("n10", "1 – 0", undefined, t0 + 0.05, ev.portugal_remporte + 0.2, 0, 0.3, 0.34, t0 + 0.05);
      break;
    }
    // ---------------------------------------------------------------- P09-P10 : 2019, LIGUE DES NATIONS, deuxième coupe générique (argent et or)
    case 9:
    case 10: {
      e.foule = "bras";
      e.fete = tab === 10 ? 1 : 0.5;
      e.feux = true;
      e.t0Fete = ev.portugal_p09;
      const kS = kT(T, ev.portugal_souleve - 0.1, ev.portugal_souleve + 0.8);
      F.push(cr(CENTRE, 0, T < ev.portugal_souleve - 0.1 ? poseTient(T, 0.2) : poseSouleve(T, kS), {
        emotion: "sourire", objet: "coupeLdn", objetPos: [0, mel(1.8, 3.0, lisse(kS)), mel(0.9, 0.15, lisse(kS))], objetEchelle: 0.62,
      }));
      for (let i = 0; i < 8; i++) {
        const a = -1.3 + (i / 7) * 2.6 + PI;
        const r = 4.0 + (i % 2) * 1.6;
        const p: V3 = [Math.sin(a) * r, 0, Math.cos(a) * r + 0.6];
        F.push(fig(`portugal.a${i + 1}`, T_POR[i + 1], p, Math.atan2(-p[0], -p[2]) + 0.3 * Math.sin(T + i), tab === 10 ? poseCelebre(T, i) : poseApplaudit(T, i), ECH[i + 1], { emotion: "sourire" }));
      }
      tit("2019", undefined, ev.portugal_2019 - 0.15, ev.portugal_p10 + 0.1, 0.3, 0.24);
      tit("LIGUE DES NATIONS", undefined, ev.portugal_ldn - 0.15, t1 - 1.0, 0.3, 0.52);
      break;
    }
    // ---------------------------------------------------------------- Q01 : 2026, 6E COUPE DU MONDE — sortie du tunnel en plein été
    case 11: {
      e.foule = "bras";
      for (let i = 0; i < 6; i++) {
        const d = i * 1.1;
        const a: V3 = [TUN_A[0] + (i % 2 ? 1.5 : -1.5), 0, TUN_A[2] - d * 2.2];
        const b: V3 = [TUN_B[0] + (i % 2 ? 1.6 : -1.6) * (1 + i * 0.45), 0, TUN_B[2] - d * 1.4];
        const tr = trajet(T, t0 - 0.4 + i * 0.15, t1 + 2.5, a, b);
        if (i === 0) F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 1.05)));
        else F.push(fig(`portugal.a${i}`, T_POR[i], tr.p, tr.ry, poseMarche(tr.dist * 2.86 + i, 1.05), ECH[i]));
      }
      tit("2026", undefined, ev.portugal_2026 - 0.1, ev.portugal_sixieme - 0.25, 0.1, 0.26);
      tit("6E COUPE DU MONDE", undefined, ev.portugal_sixieme - 0.15, t1 + 0.1, 0.1, 0.5);
      break;
    }
    // ---------------------------------------------------------------- Q02 : le 144e but (frappe en course)
    case 12: {
      e.foule = T > ev.portugal_b144 ? "bras" : "debout";
      const tir: Tir = { tK: ev.portugal_b144 - 0.38, de: [52, R, 9], cible: [70.3, 1.4, -3.6], duree: 0.38, cote: 1, sens: 1, cloche: 0.4 };
      const de0: V3 = [30, 0, 18];
      F.push(tireurCourse("portugal.cr", T_CR_PORTUGAL_CAPITAINE, E_CR, T, tir, de0, t0 - 0.2, poseBrasEcartes(T, 0.3), { emotion: "resolu" }));
      F.push(gardien("portugal.g", G_GRIS, T, tir));
      e.balles.push({ p: balleTir(T, tir, { de: de0, t0: t0 - 0.2 }), roule: 2, T });
      e.filet = [0, gonfle(T, tir)];
      F.push(coureur("portugal.b1", T_GRIS[1], ECH[1], T, t0, tir.tK + 0.3, [44, 0, 2], [54, 0, 4]));
      F.push(coureur("portugal.b2", T_GRIS[2], ECH[2], T, t0, tir.tK + 0.3, [40, 0, 20], [50, 0, 14]));
      F.push(coureur("portugal.a2", T_POR[2], ECH[2], T, t0, tir.tK + 0.5, [36, 0, -4], [48, 0, -6], {}, poseCelebre(T, 2)));
      const tB = tir.tK + tir.duree;
      if (T >= tB) nombre("n144", "144", undefined, tB, t1 + 0.5, 0, 0.3, 0.3, tB);
      break;
    }
    // ---------------------------------------------------------------- Q03 : 145e (tête), 146e (frappe) ; « 144 · 145 · 146 »
    case 13: {
      e.foule = "bras";
      const tH = Math.max(t0 + 0.4, ev.portugal_b145 + 0.1);
      const pT: V3 = [61.6, 0, -2.4];
      const balleTete: V3 = [pT[0] + 0.5, 3.55, pT[2]];
      const tirT: Tir = { tK: tH, de: balleTete, cible: [70.3, 2.5, 3.0], duree: 0.32, cote: -1, sens: 1, cloche: 0.1 };
      const tir2: Tir = { tK: Math.max(tH + 1.0, ev.portugal_b146 + 0.05), de: [53, R, 11], cible: [70.3, 0.9, -4.2], duree: 0.34, cote: 1, sens: 1, cloche: 0.3 };
      const tSw = tH + 0.55;
      if (T < tSw) {
        const kJ = kT(T, tH - 0.35, tH + 0.35);
        F.push(fig("portugal.cr", T_CR_PORTUGAL_CAPITAINE, [pT[0], 0.9 * Math.sin(PI * kJ), pT[2]], RY_PX + 0.25, T < tH - 0.35 ? poseDebout(T, 0.4) : poseTete(kJ), E_CR, { emotion: "resolu" }));
        if (T < tH) {
          const k = kT(T, t0 - 0.15, tH);
          const a: V3 = [56, 2.2, -27];
          e.balles.push({ p: [mel(a[0], balleTete[0], k), mel(a[1], balleTete[1], k) + 5 * Math.sin(PI * k), mel(a[2], balleTete[2], k)], roule: 1.5, T });
        } else e.balles.push({ p: balleTir(T, tirT), roule: 2, T });
      } else {
        F.push(tireurCourse("portugal.cr", T_CR_PORTUGAL_CAPITAINE, E_CR, T, tir2, [pT[0] - 2, 0, pT[2] + 3], tSw, poseBrasEcartes(T, 0.2), { emotion: "resolu" }));
        e.balles.push({ p: balleTir(T, tir2), roule: 2, T });
      }
      F.push(T < tSw + 0.3 ? gardien("portugal.g", G_GRIS, T, tirT) : gardien("portugal.g", G_GRIS, T, tir2));
      e.filet = [0, Math.max(T < tSw + 0.5 ? gonfle(T, tirT) : 0, gonfle(T, tir2))];
      F.push(fig("portugal.b1", T_GRIS[1], [63.5, 0, -0.6], -RY_PX, T < tH ? poseDebout(T, 1) : poseMainsHanches(T, 1), ECH[1]));
      F.push(fig("portugal.b2", T_GRIS[2], [58, 0, 6], -RY_PX + 0.4, poseDebout(T, 2), ECH[2]));
      const b145 = T >= tirT.tK + tirT.duree;
      const b146 = T >= tir2.tK + tir2.duree;
      const txt = b146 ? "144 · 145 · 146" : b145 ? "144 · 145" : "144";
      nombre("n146", txt, undefined, t0 - 0.2, t1 + 0.3, 0, 0.3, b146 ? 0.62 : b145 ? 0.46 : 0.3, b146 ? tir2.tK + tir2.duree : tirT.tK + tirT.duree);
      break;
    }
    // ---------------------------------------------------------------- Q04-Q05 : six phases finales — six globes qui s'allument avec les années
    case 14:
    case 15: {
      e.foule = "assis";
      const ans = [ev.portugal_a2006, ev.portugal_a2010, ev.portugal_a2014, ev.portugal_a2018, ev.portugal_a2022, ev.portugal_a2026];
      e.globes = ans.map((a) => lisse((T - a + 0.05) / 0.45));
      if (tab === 14) {
        const tr = trajet(T, t0 + 0.1, t1 + 0.8, [globe(0)[0] - 9, 0, globe(0)[2] - 3.4], [globe(0)[0] - 2, 0, globe(0)[2] - 3.4]);
        F.push(cr(tr.p, tr.ry, tr.v > 0 ? poseMarche(tr.dist * 2.86, 0.9) : poseDebout(T, 0.2)));
        nombre("n6", "6", undefined, ev.portugal_six - 0.1, t1 + 0.2, 0, 0.3, 0.16, ev.portugal_six - 0.1);
      } else {
        const tr = trajet(T, t0 - 0.3, t1 + 0.6, [globe(0)[0] - 2, 0, globe(0)[2] - 3.4], [globe(5)[0] + 1.5, 0, globe(5)[2] - 3.4]);
        F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 0.9)));
        const n = e.globes.filter((g) => g > 0.02).length;
        const lib = ["2006", "2010", "2014", "2018", "2022", "2026"].slice(0, Math.max(1, n)).join(" · ");
        tit(lib, undefined, t0, t1 + 0.3, 0.3, Math.min(0.86, 0.16 * Math.max(1, n)));
      }
      break;
    }
    // ---------------------------------------------------------------- Q06 : 5 NOVEMBRE 2026, il retire le bandeau de capitaine
    case 16: {
      e.foule = "vide";
      e.projecteur = 1;
      const kR = kT(T, ev.portugal_annonce - 0.1, ev.portugal_annonce + 1.3);
      const sans = kR > 0.5;
      F.push(cr(CR_ADIEU, 0, kR > 0 ? poseRetire(kR) : poseDebout(T, 0.3), { emotion: "apaise", objet: sans ? "bandeauMain" : undefined, objetPos: [0, 0, 0] }, sans ? T_CR_PORTUGAL : T_CR_PORTUGAL_CAPITAINE));
      tit("5 NOVEMBRE 2026", undefined, ev.portugal_5nov - 0.15, t1 + 0.1, 0.3, 0.46);
      e.ecran = { ca: "#2A2A30", cb: "#2A2A30" };
      break;
    }
    // ---------------------------------------------------------------- Q07 : il pose le bandeau ; 234 SÉLECTIONS · 146 BUTS
    case 17: {
      e.foule = "vide";
      e.projecteur = 1;
      const kP = kT(T, t0 + 0.1, t0 + 1.1);
      const kU = kT(T, t0 + 1.3, t0 + 2.0);
      const pose = kU > 0 ? melPose(posePose(1), poseDebout(T, 0.4), kU) : posePose(kP);
      const ry = Math.atan2(SOCLE_BANDEAU[0] - CR_ADIEU[0], SOCLE_BANDEAU[2] - CR_ADIEU[2]);
      F.push(cr(CR_ADIEU, mel(0, ry, lisse(kT(T, t0, t0 + 0.5))), pose, { emotion: "apaise", objet: kP < 0.95 ? "bandeauMain" : undefined, objetPos: [0, 0, 0] }, T_CR_PORTUGAL));
      e.bandeauSocle = kP >= 0.95;
      const a = ev.portugal_sel234;
      const b = ev.portugal_buts146;
      nombre("n234", String(compte(T, a - 0.2, a + 0.8, 0, 234)), "SÉLECTIONS", a - 0.3, t1 + 0.2, -0.22, 0.27, 0.36, a + 0.75);
      nombre("n146b", String(compte(T, b - 0.2, b + 0.65, 0, 146)), "BUTS", b - 0.3, t1 + 0.2, 0.22, 0.27, 0.36, b + 0.6);
      e.ecran = { ca: "#2A2A30", cb: "#2A2A30" };
      break;
    }
    // ---------------------------------------------------------------- Q08 : deux records — deux trophées génériques, le stade applaudit debout
    default: {
      e.foule = "bras";
      e.records = lisse(kT(T, t0 + 0.05, t0 + 0.9));
      F.push(cr([0, 0, 0.6], 0, poseSalue(T, 0.3), { emotion: "sourire" }, T_CR_PORTUGAL));
      nombre("r234", "234", "RECORD", t0 + 0.3, t1 + 0.3, -0.24, 0.3, 0.3, ev.portugal_matchs);
      nombre("r146", "146", "RECORD", t0 + 0.5, t1 + 0.3, 0.24, 0.3, 0.3, ev.portugal_buts);
      e.fete = 0.35;
      e.t0Fete = t0;
      break;
    }
  }
  if (tab >= 5 && tab <= 8) e.bandeau = { ...e.ecran, flash: tab === 7 ? e.ecran.flash : 0 };
  return e;
}

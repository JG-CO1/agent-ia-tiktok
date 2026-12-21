/**
 * Lieu « riyad » (vidéo Ronaldo, agent D) — chorégraphie : pour chaque instant, le tableau courant, l'ambiance, l'avion, les personnages (poses),
 * le ballon, l'écran géant (aucun score avant « 4 – 2 »), les compteurs dorés. Fonctions pures du temps.
 * Ronaldo : `T_CR_RIYAD` (jaune / bleu uni), puis `T_CR_RIYAD_CAPITAINE` (bandeau blanc) à partir du mot « brassard » ; échelle 1,04.
 * Coéquipiers : jaune / bleu génériques. Adversaires : blanc / bordeaux génériques (scène 5), vert / blanc génériques (16 décembre 2026).
 * Aucun numéro, aucune inscription, aucun visage ressemblant.
 */
import type { V3 } from "../../../../geo";
import type { Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import type { EtatEcran, EtatNombre } from "./toile";
import { E_CR, T_CR_RIYAD, T_CR_RIYAD_CAPITAINE } from "../../cast";
import { poseApplaudit, poseBrasEcartes, poseCelebre, poseCourse, poseDebout, poseFrappe, poseMarche, posePose, poseRetire, poseSalue, poseTete, melPose } from "./poses";
import { ECH, RY_MX, RY_PX, balleTir, compte, coureur, fen, fig, gardien, gonfle, tenues, tireurCourse, type Tir } from "./action";
import { AV1_A, AV1_B, AV2_A, AV2_B, CENTRE, PI, R, TETE_S4, TIR6_CIBLE, TIR6_DE, TIR_S3_CIBLE, TIR_S3_DE, TUN_A, TUN_B, avion, kT, lisse, mel, trajet, type Ev } from "./pos";

// ------------------------------------------------------------------ tenues
const SA = (peau: string, cheveux: string): Tenue => ({ ...T_CR_RIYAD, peau, cheveux });
const BLANC = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#ECEAE4", bas: "#6A2234", chaussures: "#1A1A1A", cheveux });
const VERT = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#2E8A4E", bas: "#F2F2F2", chaussures: "#1A1A1A", cheveux });
const T_SA = tenues(SA, 10, 3);
const T_BL = tenues(BLANC, 8, 5);
const T_VE = tenues(VERT, 8, 1);
const G_BL: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#3A3F4A", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const G_VE: Tenue = { genre: "figurant", peau: "#8A5A3C", haut: "#E07A2E", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#0C0A09" };
export const C_SA = "#F2C230";
export const C_SA2 = "#1E3D8F";
export const C_VE = "#2E8A4E";

// ------------------------------------------------------------------ état
export type Mode = "couchant" | "bleue" | "nuit" | "symbole";
export type Balle = { p: V3; roule: number; T: number; lueur?: number };
export type Compteur = { id: string; e: EtatNombre; x: number; y: number; w: number; o: number };
export type EtatJeu = {
  tab: number;
  mode: Mode;
  figs: Fig[];
  balles: Balle[];
  trainee?: V3[];
  ecran: EtatEcran;
  filet: [number, number];
  foule: "assis" | "debout" | "bras";
  fete: number;
  t0Fete: number;
  feux: boolean;
  /** clignotement doré de la façade (annonce de l'arrivée) */
  facade: number;
  avion?: { p: V3; ry: number; rz: number };
  titres: Array<{ t: string; sous?: string; o: number; y?: number; w?: number }>;
  nombres: Compteur[];
};
const TABS = ["r01", "r02", "r03", "r04", "r05", "r06", "s01", "s02", "s03", "s04", "s05"];
export function tableau(T: number, ev: Ev): number {
  let n = 1;
  for (let i = 0; i < TABS.length; i++) if (T >= ev[`riyad_${TABS[i]}`]) n = i + 1;
  return n;
}
export const MODE: Mode[] = ["couchant", "bleue", "nuit", "nuit", "nuit", "nuit", "symbole", "nuit", "nuit", "nuit", "nuit"];

const cr = (p: V3, ry: number, pose: Fig["pose"], plus: Partial<Fig> = {}, tenue: Tenue = T_CR_RIYAD): Fig => fig("riyad.cr", tenue, p, ry, pose, E_CR, { emotion: "resolu", ...plus });

/** S01 : les ballons symboliques qui entrent dans le but +x (aucun joueur) : départ, cible, instant d'entrée. */
const NB_SYMB = 26;
function balleSymbole(i: number, t0: number, tF: number): { depart: number; de: V3; cible: V3; fond: V3 } {
  const u = i / (NB_SYMB - 1);
  const depart = mel(t0 + 0.1, tF - 0.5, 1 - (1 - u) ** 1.6);
  const a = (-0.9 + ((i * 0.61803) % 1) * 1.8) * 1.0;
  const r = 22 + ((i * 0.3819) % 1) * 12;
  const de: V3 = [70 - Math.cos(a) * r, R, Math.sin(a) * r];
  const cible: V3 = [70.4, 0.7 + ((i * 0.7548) % 1) * 3.0, -3.3 + ((i * 0.5698) % 1) * 6.6];
  const fond: V3 = [72.2 - ((i * 0.43) % 1) * 1.1, R, -3.4 + ((i * 0.2457) % 1) * 6.8];
  return { depart, de, cible, fond };
}

export function etatJeu(T: number, ev: Ev): EtatJeu {
  const tab = tableau(T, ev);
  const e: EtatJeu = { tab, mode: MODE[tab - 1], figs: [], balles: [], ecran: { ca: C_SA, cb: C_SA2 }, filet: [0, 0], foule: "debout", fete: 0, t0Fete: 0, feux: false, facade: 0, titres: [], nombres: [] };
  const F = e.figs;
  const t0 = ev[`riyad_${TABS[tab - 1]}`];
  const t1 = tab === 6 ? ev.riyad_s5fin : tab === 11 ? ev.riyad_s6fin : ev[`riyad_${TABS[tab]}`];
  const tit = (t: string, sous: string | undefined, a: number, b: number, y = 0.3, w = 0.42) => e.titres.push({ t, sous, o: fen(T, a, b), y, w });
  const nombre = (id: string, n: string, sous: string | undefined, a: number, b: number, x = 0, y = 0.28, w = 0.36, flashT?: number) =>
    e.nombres.push({ id, e: { n, sous, flash: flashT !== undefined ? fen(T, flashT, flashT + 0.7, 0.15) : 0 }, x, y, w, o: fen(T, a, b, 0.2) });

  switch (tab) {
    // ---------------------------------------------------------------- R01 : 30 DÉCEMBRE 2022 — un avion au-dessus du désert au couchant
    case 1: {
      e.avion = avion(T, ev.riyad_r01 - 0.6, ev.riyad_r02 + 0.4, AV1_A, AV1_B);
      tit("30 DÉCEMBRE 2022", undefined, ev.riyad_30dec - 0.15, t1 + 0.3, 0.3, 0.5);
      break;
    }
    // ---------------------------------------------------------------- R02 : la ville moderne à l'heure bleue, l'avion descend ; la façade s'illumine (annonce)
    case 2: {
      e.avion = avion(T, ev.riyad_r02 - 0.3, ev.riyad_r03 + 0.6, AV2_A, AV2_B);
      e.facade = fen(T, ev.riyad_annonce - 0.1, t1 + 0.4, 0.3) * (0.75 + 0.25 * Math.sin(T * 9));
      e.foule = "assis";
      break;
    }
    // ---------------------------------------------------------------- R03 : JANVIER 2023 — il sort du tunnel et entre sur la pelouse
    case 3: {
      e.foule = "bras";
      e.feux = T > ev.riyad_joue;
      for (let i = 0; i < 6; i++) {
        const d = i * 1.15;
        const a: V3 = [TUN_A[0] + (i % 2 ? 1.5 : -1.5), 0, TUN_A[2] - d * 2.2];
        const b: V3 = [TUN_B[0] + (i % 2 ? 1.6 : -1.6) * (1 + i * 0.45), 0, TUN_B[2] - d * 1.4];
        const tr = trajet(T, t0 - 0.6 + i * 0.15, t1 + 2.2, a, b);
        if (i === 0) F.push(cr(tr.p, tr.ry, poseMarche(tr.dist * 2.86, 1.05)));
        else F.push(fig(`riyad.a${i}`, T_SA[i], tr.p, tr.ry, poseMarche(tr.dist * 2.86 + i, 1.05), ECH[i]));
      }
      tit("JANVIER 2023", undefined, ev.riyad_janvier - 0.15, t1 + 0.2, 0.3, 0.42);
      break;
    }
    // ---------------------------------------------------------------- R04 : nouveau continent, nouveaux stades — le match vu du ciel
    case 4: {
      e.foule = "debout";
      const ph = T - t0;
      const bx = -10 + ph * 6;
      const bz = 6 * Math.sin(ph * 0.7);
      e.balles.push({ p: [bx, R, bz], roule: 2, T });
      F.push(cr([bx - 1.0, 0, bz + 0.3], RY_PX, poseCourse(ph * 7)));
      for (let i = 0; i < 6; i++) {
        const a = ph * (0.5 + i * 0.06) + i * 1.3;
        const p: V3 = [bx - 9 + i * 3.5 + Math.sin(a) * 2, 0, bz - 12 + i * 5 + Math.cos(a) * 2];
        F.push(fig(`riyad.a${i + 1}`, T_SA[i + 1], p, RY_PX + 0.4 * Math.sin(a), poseCourse(ph * 7 + i), ECH[i + 1]));
        const q: V3 = [bx + 5 + i * 3 + Math.cos(a) * 2, 0, bz - 13 + i * 5.2 + Math.sin(a) * 2];
        F.push(fig(`riyad.b${i + 1}`, T_BL[i + 1], q, RY_MX + 0.4 * Math.cos(a), poseCourse(ph * 7 + i * 2), ECH[i + 2]));
      }
      break;
    }
    // ---------------------------------------------------------------- R05 : une fois encore, il repart de zéro — le coup d'envoi
    case 5: {
      e.foule = "debout";
      const tK = ev.riyad_zero - 0.05;
      const kP = kT(T, tK, tK + 0.9);
      const balle: V3 = T < tK ? [0, R, 0] : [mel(0, -3.0, lisse(kP)), R, mel(0, -2.4, lisse(kP))];
      e.balles.push({ p: balle, roule: T < tK ? 0 : 1.5 * (1 - kP), T });
      const pCR: V3 = [-0.95, 0, -0.25];
      F.push(cr(pCR, RY_PX - 0.2, T < tK - 0.35 ? poseDebout(T, 0.2) : T < tK + 0.4 ? poseFrappe(lisse(kT(T, tK - 0.35, tK + 0.3)) * 0.6) : melPose(poseFrappe(0.6), poseCourse((T - tK) * 6), kT(T, tK + 0.4, tK + 0.8))));
      F.push(fig("riyad.a1", T_SA[1], [-3.8, 0, -3.3], 0.75, poseDebout(T, 1), ECH[1]));
      for (let i = 0; i < 5; i++) F.push(fig(`riyad.a${i + 2}`, T_SA[i + 2], [-10 - (i % 2) * 7, 0, -16 + i * 8], RY_PX, poseDebout(T, i + 2), ECH[i + 2]));
      for (let i = 0; i < 6; i++) F.push(fig(`riyad.b${i + 1}`, T_BL[i + 1], [10 + (i % 2) * 8, 0, -18 + i * 7], RY_MX, T > tK + 0.2 ? poseCourse((T - tK) * 6 + i) : poseDebout(T, i + 4), ECH[i + 1]));
      break;
    }
    // ---------------------------------------------------------------- R06 : il continue de marquer — course, frappe, filet, clameur
    case 6: {
      const duree = 0.42;
      const tir: Tir = { tK: ev.riyad_marquer + 0.05 - duree, de: [TIR6_DE[0], R, TIR6_DE[2]], cible: TIR6_CIBLE, duree, cote: -1, sens: 1, cloche: 0.5 };
      const de0: V3 = [30, 0, 20];
      const but = tir.tK + duree;
      e.foule = T > but ? "bras" : "debout";
      F.push(tireurCourse("riyad.cr", T_CR_RIYAD, E_CR, T, tir, de0, t0 - 0.3, poseBrasEcartes(T, 0.3), { emotion: "resolu" }));
      F.push(gardien("riyad.g", G_BL, T, tir));
      e.balles.push({ p: balleTir(T, tir, { de: de0, t0: t0 - 0.3 }), roule: 2, T });
      e.filet = [0, gonfle(T, tir)];
      F.push(coureur("riyad.b1", T_BL[1], ECH[1], T, t0, tir.tK + 0.3, [40, 0, 2], [55, 0, 3]));
      F.push(coureur("riyad.b2", T_BL[2], ECH[2], T, t0, tir.tK + 0.3, [36, 0, -6], [52, 0, -3]));
      F.push(coureur("riyad.a2", T_SA[2], ECH[2], T, t0, tir.tK + 0.6, [28, 0, -6], [46, 0, -8], {}, poseCelebre(T, 2)));
      F.push(coureur("riyad.a3", T_SA[3], ECH[3], T, but + 0.2, but + 1.6, [36, 0, -16], [TIR6_DE[0] - 1.5, 0, TIR6_DE[2] - 2.5], { emotion: "sourire" }, poseCelebre(T, 3)));
      if (T > but) {
        e.fete = 0.4;
        e.t0Fete = but;
        e.feux = true;
      }
      break;
    }
    // ---------------------------------------------------------------- S01 : 900 BUTS — symbolique : une pluie de ballons lumineux entre dans le but (aucun joueur)
    case 7: {
      e.foule = "assis";
      const tF = ev.riyad_900 + 0.2;
      let gonf = 0;
      for (let i = 0; i < NB_SYMB; i++) {
        const b = balleSymbole(i, t0, tF);
        const vol = 0.55;
        if (T < b.depart) continue;
        const u = (T - b.depart) / vol;
        let p: V3;
        if (u <= 1) p = [mel(b.de[0], b.cible[0], u), mel(b.de[1], b.cible[1], u) + 1.6 * Math.sin(PI * u), mel(b.de[2], b.cible[2], u)];
        else {
          const w = Math.min(1, (u - 1) * 2.2);
          p = [mel(b.cible[0], b.fond[0], w), Math.max(R, b.cible[1] * (1 - w * w)), mel(b.cible[2], b.fond[2], w)];
          const d = T - b.depart - vol;
          gonf += Math.exp(-d * 4) * 0.06;
        }
        e.balles.push({ p, roule: 2, T, lueur: u <= 1 ? 0.9 : 0.5 });
      }
      e.filet = [0, Math.min(0.28, gonf)];
      nombre("n900", String(compte(T, t0 + 0.15, ev.riyad_900 + 0.1, 0, 900)), "BUTS", t0 + 0.05, t1 + 0.3, 0, 0.27, 0.4, ev.riyad_900 + 0.05);
      break;
    }
    // ---------------------------------------------------------------- S02 : avec Al-Nassr, il porte le brassard de capitaine
    case 8: {
      e.foule = "debout";
      const tD = ev.riyad_porte - 0.25;
      const kD = kT(T, tD - 0.8, tD);
      const kM = kT(T, tD + 0.1, tD + 1.5);
      // le coéquipier tend le bandeau blanc ; Ronaldo le prend et le met (poseRetire à l'envers)
      const pCR: V3 = [0, 0, -26];
      const pA: V3 = [-1.8, 0, -25.2];
      const sur = kM >= 0.5;
      F.push(cr(pCR, mel(0, 0.55, lisse(kT(T, t0, tD - 0.6))) * (1 - lisse(kT(T, tD + 1.6, tD + 2.3))), kM > 0 ? poseRetire(1 - kM) : poseDebout(T, 0.2), { objet: kM > 0 && !sur ? "bandeauMain" : undefined, objetPos: [0, 0, 0], emotion: "resolu" }, sur ? T_CR_RIYAD_CAPITAINE : T_CR_RIYAD));
      F.push(fig("riyad.a1", T_SA[1], pA, Math.atan2(pCR[0] - pA[0], pCR[2] - pA[2]), T < tD + 0.2 ? posePose(kD * 0.35) : melPose(posePose(0.35), poseApplaudit(T, 1), kT(T, tD + 0.2, tD + 0.7)), ECH[1], { objet: T < tD + 0.1 ? "bandeauMain" : undefined, objetPos: [0, 0, 0], emotion: "sourire" }));
      for (let i = 0; i < 7; i++) {
        const a = -1.2 + (i / 6) * 2.4 + PI;
        const r = 4.6 + (i % 2) * 1.6;
        const p: V3 = [pCR[0] + Math.sin(a) * r, 0, pCR[2] + Math.cos(a) * r - 1.5];
        F.push(fig(`riyad.a${i + 2}`, T_SA[i + 2], p, Math.atan2(pCR[0] - p[0], pCR[2] - p[2]), T > ev.riyad_brassard ? poseApplaudit(T, i) : poseDebout(T, i), ECH[i + 2], { emotion: "sourire" }));
      }
      break;
    }
    // ---------------------------------------------------------------- S03 : 16 DÉCEMBRE 2026 — premier but face aux vert et blanc
    case 9: {
      const duree = 0.4;
      const tir: Tir = { tK: ev.riyad_marque + 0.1 - duree, de: [TIR_S3_DE[0], R, TIR_S3_DE[2]], cible: TIR_S3_CIBLE, duree, cote: 1, sens: 1, cloche: 0.4 };
      const de0: V3 = [34, 0, -20];
      const but = tir.tK + duree;
      e.foule = T > but ? "bras" : "debout";
      F.push(tireurCourse("riyad.cr", T_CR_RIYAD_CAPITAINE, E_CR, T, tir, de0, t0 - 0.4, poseBrasEcartes(T, 0.4), { emotion: "resolu" }));
      F.push(gardien("riyad.g", G_VE, T, tir));
      e.balles.push({ p: balleTir(T, tir, { de: de0, t0: t0 - 0.4 }), roule: 2, T });
      e.filet = [0, gonfle(T, tir)];
      F.push(coureur("riyad.b1", T_VE[1], ECH[1], T, t0, tir.tK + 0.3, [42, 0, -2], [57, 0, -4]));
      F.push(coureur("riyad.b2", T_VE[2], ECH[2], T, t0, tir.tK + 0.3, [40, 0, -2], [56, 0, -12]));
      F.push(coureur("riyad.b3", T_VE[3], ECH[3], T, t0, tir.tK + 0.2, [30, 0, -26], [46, 0, -18]));
      F.push(coureur("riyad.a2", T_SA[2], ECH[2], T, t0, tir.tK + 0.5, [26, 0, -2], [44, 0, -6], {}, poseCelebre(T, 2)));
      tit("16 DÉCEMBRE 2026", undefined, ev.riyad_16dec - 0.15, t1 + 0.2, 0.3, 0.5);
      break;
    }
    // ---------------------------------------------------------------- S04 : le second, de la tête ; l'écran affiche « 4 – 2 »
    case 10: {
      const tH = t0 + 0.6;
      const pT = TETE_S4;
      const balleTete: V3 = [pT[0] + 0.5, 3.55, pT[2]];
      const tirT: Tir = { tK: tH, de: balleTete, cible: [70.3, 2.6, -2.6], duree: 0.32, cote: -1, sens: 1, cloche: 0.1 };
      const but = tH + 0.32;
      e.foule = T > but ? "bras" : "debout";
      const kJ = kT(T, tH - 0.35, tH + 0.35);
      if (T < tH + 0.6) F.push(fig("riyad.cr", T_CR_RIYAD_CAPITAINE, [pT[0], 0.9 * Math.sin(PI * kJ), pT[2]], RY_PX + 0.25, T < tH - 0.35 ? poseDebout(T, 0.4) : poseTete(kJ), E_CR, { emotion: "resolu" }));
      else {
        const tr = trajet(T, tH + 0.6, tH + 2.6, pT, [pT[0] - 9, 0, pT[2] + 7]);
        F.push(cr(tr.p, tr.v > 0 ? tr.ry : -PI / 2 - 0.6, tr.v > 0 ? poseCourse(tr.dist * 2.86 * 0.78) : poseBrasEcartes(T, 0.3), { emotion: "sourire" }, T_CR_RIYAD_CAPITAINE));
      }
      if (T < tH) {
        const k = kT(T, t0 - 0.3, tH);
        const a: V3 = [58, 2.2, -28];
        e.balles.push({ p: [mel(a[0], balleTete[0], k), mel(a[1], balleTete[1], k) + 5 * Math.sin(PI * k), mel(a[2], balleTete[2], k)], roule: 1.5, T });
      } else e.balles.push({ p: balleTir(T, tirT), roule: 2, T });
      F.push(gardien("riyad.g", G_VE, T, tirT));
      e.filet = [0, gonfle(T, tirT)];
      F.push(fig("riyad.b1", T_VE[1], [64, 0, 3.6], -RY_PX + 0.3, poseDebout(T, 1), ECH[1]));
      F.push(fig("riyad.b2", T_VE[2], [59, 0, -1.5], -RY_PX, poseDebout(T, 2), ECH[2]));
      F.push(coureur("riyad.a2", T_SA[2], ECH[2], T, but + 0.3, but + 1.8, [56, 0, -14], [pT[0] - 6, 0, pT[2] + 5], { emotion: "sourire" }, poseCelebre(T, 2)));
      const score = T >= ev.riyad_42 - 0.12;
      e.ecran = score ? { ca: C_SA, cb: C_VE, a: "4", b: "2", flash: fen(T, ev.riyad_42 - 0.1, ev.riyad_42 + 0.8, 0.2) } : { ca: C_SA, cb: C_VE };
      if (T > but) {
        e.fete = 0.35;
        e.t0Fete = but;
      }
      break;
    }
    // ---------------------------------------------------------------- S05 : buts 990 et 991 — bras levés, sobre ; compteur doré
    default: {
      e.foule = "bras";
      e.fete = 0.7;
      e.feux = true;
      e.t0Fete = t0;
      F.push(cr(CENTRE, 0, T < ev.riyad_991 - 0.3 ? poseBrasEcartes(T, 0.2) : melPose(poseBrasEcartes(T, 0.2), poseSalue(T, 0.3), kT(T, ev.riyad_991 - 0.3, ev.riyad_991 + 0.4)), { emotion: "sourire" }, T_CR_RIYAD_CAPITAINE));
      for (let i = 0; i < 8; i++) {
        const a = -1.3 + (i / 7) * 2.6 + PI;
        const r = 4.2 + (i % 2) * 1.7;
        const p: V3 = [Math.sin(a) * r, 0, Math.cos(a) * r + 0.6];
        F.push(fig(`riyad.a${i + 1}`, T_SA[i + 1], p, Math.atan2(-p[0], -p[2]) + 0.3 * Math.sin(T + i), i % 3 === 0 ? poseCelebre(T, i) : poseApplaudit(T, i), ECH[i + 1], { emotion: "sourire" }));
      }
      const n = T >= ev.riyad_991 - 0.1 ? "991" : "990";
      nombre("n99x", n, undefined, ev.riyad_990 - 0.15, t1 + 0.4, 0, 0.29, 0.3, T >= ev.riyad_991 - 0.1 ? ev.riyad_991 - 0.1 : ev.riyad_990 - 0.15);
      break;
    }
  }
  return e;
}

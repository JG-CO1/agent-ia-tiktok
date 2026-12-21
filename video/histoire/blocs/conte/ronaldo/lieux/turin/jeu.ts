/**
 * Lieu « turin » (vidéo Ronaldo, agent C) — chorégraphie : pour chaque instant, le plan courant, le décor actif, les personnages (poses),
 * les ballons, l'écran géant, l'ambiance lumineuse et les accessoires. Fonctions pures du temps (aucun React).
 * Ronaldo : `T_CR_TURIN` (gris anthracite UNI, short blanc : JAMAIS de rayures), `T_CR_COSTUME` (en civil), échelle `E_CR`.
 * Coéquipiers : même anthracite uni ; adversaires génériques bleus ou blancs ; passants génériques en tenue d'été. Aucun visage réaliste,
 * aucun numéro, aucune inscription. AUCUN geste de célébration signature : bras écartés, bras levés, accolades.
 */
import type { V3 } from "../../../../geo";
import type { Pose, Teinte, Tenue } from "../../../../avatar";
import type { Fig } from "./outils";
import type { EtatEcran } from "./toile";
import type { Forme } from "./trophees";
import { E_CR, T_CR_COSTUME, T_CR_TURIN } from "../../cast";
import { poseBrasEcartes, poseCelebre, poseCourse, poseDebout, poseFrappe, poseGardien, poseMarche, posePenche, posePlongeon, poseSac, poseTient, melPose } from "./poses";
import {
  CASIER, COUPES_T05, DEFENSE, GARDIEN_X, PI, PZ, R, T03_A, T03_B, T04_A, T04_B, T06_CIBLE, T06_CR, T07_CR, T09_A, T09_B, TRAM_X, VT, borne, conduite, kT,
  lisse, mel, mel3, trajet, tramZ, type Ev,
} from "./pos";
import { DEBUTS } from "./histoire";

// ------------------------------------------------------------------ tenues
const PEAUX = ["#E8BE98", "#C9966C", "#8A5A3C", "#F0C8A4", "#A8714A", "#D9AE8B", "#6B4630"];
const CHEVS = ["#17120F", "#3A2A20", "#7A5A38", "#0C0A09", "#5A3A22", "#2A1E16", "#B08050"];
const GRIS = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#3A3C42", bas: "#F2F2F2", chaussures: "#1C1C1C", cheveux });
const BLEU = (peau: string, cheveux: string): Tenue => ({ genre: "figurant", peau, haut: "#2D63B5", bas: "#F0F0F0", chaussures: "#1A1A1A", cheveux });
const tenues = (f: (p: string, c: string) => Tenue, n: number, g: number) => Array.from({ length: n }, (_, i) => f(PEAUX[(i * 3 + g) % PEAUX.length], CHEVS[(i * 5 + g) % CHEVS.length]));
const T_GRIS = tenues(GRIS, 10, 2);
const T_BLEU = tenues(BLEU, 10, 5);
const G_ADV: Tenue = { genre: "figurant", peau: "#C9966C", haut: "#7ACB4A", bas: "#1E1E22", chaussures: "#1A1A1A", cheveux: "#17120F" };
const ETE: Tenue[] = [
  { genre: "figurant", peau: "#E8BE98", haut: "#F2EEE4", bas: "#4A5A72", chaussures: "#5A4A3A", cheveux: "#3A2A20" },
  { genre: "dame", peau: "#F0C8A4", haut: "#C8604A", bas: "#EDE6D6", bas2: "#EDE6D6", chaussures: "#C8A880", cheveux: "#7A5A38" },
  { genre: "figurant", peau: "#8A5A3C", haut: "#6A8AA8", bas: "#D8D0BE", chaussures: "#2E2E2E", cheveux: "#0C0A09" },
  { genre: "dame", peau: "#D9AE8B", haut: "#E8C860", bas: "#3A4250", bas2: "#3A4250", chaussures: "#1A1A1A", cheveux: "#2A1E16" },
  { genre: "figurant", peau: "#C9966C", haut: "#7A9A6A", bas: "#2E3440", chaussures: "#141414", cheveux: "#5A3A22" },
];
const ECH = [1.0, 1.03, 0.98, 1.05, 1.01, 0.99, 1.04, 1.02, 0.97, 1.06];
export const C_GRIS = "#3A3C42";
export const C_BLEU = "#2D63B5";

// ------------------------------------------------------------------ état
export type Decor = "stade" | "place" | "vest";
export type Balle = { p: V3; roule: number; T: number; lueur?: number };
export type CoupeD = { p: V3; forme: Forme; allume: number; eclat: number; echelle?: number };
export type EtatJeu = {
  tab: string;
  decor: Decor;
  figs: Fig[];
  balles: Balle[];
  trainee?: V3[];
  ecran: EtatEcran;
  filet: [number, number];
  foule: "assis" | "debout" | "bras";
  teinte: Teinte;
  projecteurs: number;
  coupes: CoupeD[];
  /** souliers dorés (T08) : allumage et éclat de chacun ; drapeaux plantés */
  souliers?: Array<{ allume: number; eclat: number }>;
  drapeaux?: boolean;
  tram?: number;
  titres: Array<{ t: string; sous?: string; o: number; y?: number; w?: number; dyn?: string }>;
};

const ID = DEBUTS.map((d) => d[0]);
export function tableau(T: number, ev: Ev): number {
  let n = 0;
  for (let i = 0; i < ID.length; i++) if (T >= ev[`tur_${ID[i]}`]) n = i;
  return n;
}
/** largeur d'une légende dont le texte grandit (compteurs) : taille des lettres constante, celle du texte complet `plein` en largeur `w` */
const taille = (s: string) => Math.min(180, (1300 / Math.max(1, s.length)) * 1.6);
const wFixe = (txt: string, plein: string, w: number) => (w * taille(plein)) / taille(txt);
const fen = (T: number, a: number, b: number, f = 0.35) => lisse((T - a) / f) * (1 - lisse((T - (b - f)) / f));

const JOUR: Teinte = [1.04, 1.02, 0.98];
const SOIR: Teinte = [0.94, 0.84, 0.8];
const NUIT: Teinte = [0.62, 0.66, 0.8];
const INT: Teinte = [1.0, 1.0, 1.02];

const RY_PX = PI / 2;
const RY_MX = -PI / 2;
function fig(id: string, tenue: Tenue, p: V3, ry: number, pose: Pose, echelle = 1, plus: Partial<Fig> = {}): Fig {
  return { id, tenue, p, ry, pose, echelle, graine: (id.length * 0.37 + id.charCodeAt(id.length - 1) * 0.013) % 1, ...plus };
}
const cr = (p: V3, ry: number, pose: Pose, plus: Partial<Fig> = {}, tenue: Tenue = T_CR_TURIN) => fig("turin.cr", tenue, p, ry, pose, E_CR, { emotion: "resolu", ...plus });
function coureur(id: string, tenue: Tenue, ech: number, T: number, t0: number, t1: number, a: V3, b: V3, plus: Partial<Fig> = {}, final?: Pose): Fig {
  const tr = trajet(T, t0, t1, a, b);
  const course = tr.v > 3.4;
  const pose = tr.v > 0.01 ? (course ? poseCourse(tr.dist * 2.86 * 0.78) : poseMarche(tr.dist * 2.86)) : final ?? poseDebout(T, ech * 3);
  return fig(id, tenue, tr.p, tr.v > 0.01 ? tr.ry : plus.ry ?? tr.ry, pose, ech, plus);
}
function flane(id: string, tenue: Tenue, ech: number, T: number, c: V3, vise: V3, g: number): Fig {
  const dx = Math.sin(T * 0.35 + g * 4.1) * 1.4;
  const dz = Math.cos(T * 0.29 + g * 2.7) * 1.1;
  const p: V3 = [c[0] + dx, 0, c[2] + dz];
  const v = Math.hypot(Math.cos(T * 0.35 + g * 4.1) * 0.49, Math.sin(T * 0.29 + g * 2.7) * 0.32);
  return fig(id, tenue, p, Math.atan2(vise[0] - p[0], vise[2] - p[2]), v > 0.25 ? poseMarche(T * 5 + g * 3, 0.6) : poseDebout(T, g * 5), ech);
}
function frappeur(id: string, tenue: Tenue, ech: number, T: number, tK: number, spot: V3, ry: number, plus: Partial<Fig> = {}): Fig {
  const dir: V3 = [Math.sin(ry), 0, Math.cos(ry)];
  const S0: V3 = [spot[0] - dir[0] * 3.6 - dir[2] * 1.6, 0, spot[2] - dir[2] * 3.6 + dir[0] * 1.6];
  const S1: V3 = [spot[0] - dir[0] * 0.75 - dir[2] * 0.35, 0, spot[2] - dir[2] * 0.75 + dir[0] * 0.35];
  const ta = tK - 0.8;
  const tb = tK - 0.3;
  if (T < ta) return fig(id, tenue, S0, ry + 0.3, poseDebout(T, 1.3), ech, plus);
  if (T < tb) {
    const tr = trajet(T, ta, tb, S0, S1);
    return fig(id, tenue, tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), ech, plus);
  }
  const k = borne((T - (tK - 0.33)) / 0.66);
  const base = poseFrappe(k);
  const pose = T < tK - 0.33 ? melPose(poseCourse(3.2 * 2.86 * 0.78), base, kT(T, tb, tK - 0.33)) : base;
  return fig(id, tenue, S1, ry - 0.08, pose, ech, plus);
}
function vol(T: number, tK: number, a: V3, c: V3, d: number, h: number, fond: number): V3 {
  if (T < tK) return a;
  const u = (T - tK) / d;
  if (u <= 1) {
    const p = mel3(a, c, u);
    return [p[0], p[1] + h * Math.sin(PI * u), p[2]];
  }
  const v = (T - tK - d) / 0.16;
  if (v < 1) return [mel(c[0], fond, v), c[1], c[2] + 0.3 * v];
  const w = Math.min(1, ((v - 1) * 0.16) / 0.45);
  return [fond - 0.5 * w, Math.max(R, c[1] * (1 - w * w)), c[2] + 0.3];
}
const gonfle = (T: number, tN: number) => (T > tN ? Math.sin((T - tN) * 14) * Math.exp(-(T - tN) * 3) * 0.25 + 0.12 * Math.exp(-(T - tN) * 1.2) : 0);
function gardien(id: string, tenue: Tenue, T: number, base: V3, ry: number, tD: number, cote: number): Fig {
  if (T < tD) return fig(id, tenue, [base[0], 0, base[2] + Math.sin(T * 2.2) * 0.25], ry, poseGardien(T, 0.4), 1.04, { gants: "#E8E8E8", emotion: "resolu" });
  const k = borne((T - tD) / 0.42);
  const lat = cote * 2.9 * lisse(k);
  const haut = 0.9 * Math.sin(PI * Math.min(1, k)) + (k >= 1 ? 0.42 : 0.42 * k);
  return fig(id, tenue, [base[0], haut, base[2] + lat], ry, posePlongeon(k), 1.04, { gants: "#E8E8E8", emotion: "resolu", roulis: (ry > 0 ? -1 : 1) * cote * 1.45 * lisse(k), ombre: 0.3 });
}
/** équipes en attente sur la pelouse (positions animées), sans le joueur central */
function equipes(T: number, nA = 8, nB = 8): Fig[] {
  const out: Fig[] = [];
  const posA: Array<[number, number]> = [[-30, -14], [-32, 12], [-14, -26], [-12, 4], [-6, 22], [8, -18], [14, 18], [-22, 0]];
  const posB: Array<[number, number]> = [[40, -14], [42, 12], [36, -24], [38, 22], [10, 24], [-4, -12], [-10, 12], [50, 4]];
  posA.slice(0, nA).forEach(([x, z], i) => out.push(flane(`turin.a${i}`, T_GRIS[i], ECH[i], T, [x, 0, z], [x + 20, 0, z * 0.6], i * 0.7)));
  posB.slice(0, nB).forEach(([x, z], i) => out.push(flane(`turin.b${i}`, T_BLEU[i], ECH[(i + 3) % 10], T, [x, 0, z], [x - 20, 0, z * 0.6], i * 0.9 + 3)));
  return out;
}
/** passants d'été sur la place (allers-retours lents) */
function passants(T: number, n: number): Fig[] {
  const out: Fig[] = [];
  for (let i = 0; i < n; i++) {
    const sens = i % 2 ? 1 : -1;
    const v = 1.6 + (i % 3) * 0.3;
    const x = PZ[0] - 52 + ((i * 23.7) % 96);
    const z = PZ[2] - 40 + ((((i * 31.3 + sens * v * T) % 80) + 80) % 80);
    if (Math.abs(x - TRAM_X) < 3) continue;
    out.push(fig(`turin.p${i}`, ETE[i % ETE.length], [x, 0, z], sens > 0 ? 0 : PI, poseMarche(T * v * 1.9 + i, 0.75), 0.95 + (i % 3) * 0.04, { ombre: 0.3 }));
  }
  return out;
}

// ------------------------------------------------------------------ tableaux
export function etatJeu(T: number, ev: Ev): EtatJeu {
  const ti = tableau(T, ev);
  const tab = ID[ti];
  const e: EtatJeu = {
    tab, decor: "stade", figs: [], balles: [], ecran: { ca: C_GRIS, cb: C_BLEU }, filet: [0, 0], foule: "debout", teinte: JOUR, projecteurs: 0.2, coupes: [], titres: [],
  };
  const F = e.figs;
  const t0 = ev[`tur_${tab}`];
  const t1 = ti + 1 < ID.length ? ev[`tur_${ID[ti + 1]}`] : ev.tur_fin;
  const tit = (t: string, sous: string | undefined, a: number, b: number, y = 0.3, w = 0.42, dyn?: string) => e.titres.push({ t, sous, o: fen(T, a, b), y, w, dyn });

  switch (tab) {
    case "t01": {
      // un casier se vide dans un vestiaire blanc ; il prend son sac et s'en va (sobre)
      e.decor = "vest";
      e.teinte = INT;
      const tA = t0 + 1.2;
      const A: V3 = [CASIER[0] + 0.6, 0, VT[2] - 3.1];
      const B: V3 = [VT[0] + 11, 0, VT[2] - 3.0];
      if (T < tA) F.push(cr(A, PI + 0.2 * kT(T, t0, tA), melPose(poseTient(T, 0.4), poseDebout(T, 0.2), kT(T, t0 + 0.7, tA)), { emotion: "neutre", objet: T > t0 + 0.6 ? "sac" : undefined, objetPos: [-0.62, 1.3, -0.1] }, T_CR_COSTUME));
      else {
        const tr = trajet(T, tA, t1 + 0.4, A, B);
        F.push(cr(tr.p, tr.ry, poseSac(tr.dist * 2.86), { emotion: "neutre", objet: "sac", objetPos: [-0.62, 1.3, -0.1] }, T_CR_COSTUME));
      }
      e.balles.push({ p: [VT[0] - 11, R, VT[2] - 3.4], roule: 0, T });
      break;
    }
    case "t02": {
      // vue aérienne : la place à arcades, la ville, les montagnes enneigées ; le tram traverse
      e.decor = "place";
      F.push(...passants(T, 16));
      e.tram = tramZ(T, t0, PZ[2] + 70, 12);
      tit("10 JUILLET 2018", T >= ev.tur_juve - 0.05 ? "TURIN" : undefined, ev.tur_date, t1 + 0.6, 0.3, 0.5, "t02");
      break;
    }
    case "t03": {
      // il découvre la ville : il longe les arcades ; le tram passe devant la caméra au début (révélation)
      e.decor = "place";
      const tr = trajet(T, t0, t1 + 0.4, T03_A, T03_B);
      F.push(cr(tr.p, tr.ry + 0.35 * Math.sin((T - t0) * 1.6) * kT(T, t0 + 0.8, t0 + 1.6), poseMarche(tr.dist * 2.86, 0.9), { emotion: "sourire" }));
      F.push(...passants(T, 12));
      e.tram = tramZ(T, t0, T03_A[2] + 4, 16);
      break;
    }
    case "t04": {
      // une nouvelle défense à battre : il dribble à travers une ligne de cinq défenseurs bleus
      e.projecteurs = 0.3;
      const c = conduite(T, t0 + 0.1, t1 + 0.35, T04_A, T04_B, 1.1);
      F.push(cr(c.p, c.ry, c.v > 0 ? poseCourse(c.dist * 2.86 * 0.78) : poseDebout(T, 0.2)));
      e.balles.push({ p: c.balle, roule: c.v > 0 ? 1.6 : 0, T });
      DEFENSE.forEach((d, i) => {
        // instant où il arrive à la hauteur du défenseur
        const kd = (d[0] - T04_A[0]) / (T04_B[0] - T04_A[0]);
        const tP = t0 + 0.1 + kd * (t1 + 0.25 - t0);
        const k = kT(T, tP - 0.35, tP + 0.15);
        const vers = Math.sign(c.p[2] - d[2]) || 1;
        const p: V3 = [d[0] - 0.6 * k, 0, d[2] + vers * 0.9 * k];
        const ry = T < tP + 0.3 ? RY_MX + vers * 0.3 * k : RY_MX + PI * kT(T, tP + 0.3, tP + 0.9);
        F.push(fig(`turin.d${i}`, T_BLEU[i], p, ry, k > 0 ? posePenche(k) : poseGardien(T, i * 0.4), ECH[(i + 2) % 10], { emotion: "inquiet" }));
      });
      F.push(...equipes(T, 6, 3));
      e.ecran = { ca: C_GRIS, cb: C_BLEU, a: "0", b: "0" };
      break;
    }
    case "t05": {
      // trois coupes génériques qui s'allument une à une (SUPERCOUPE, CHAMPIONNAT D'ITALIE, COUPE D'ITALIE)
      e.teinte = SOIR;
      e.projecteurs = 0.8;
      e.foule = "bras";
      const ks = [ev.tur_super, ev.tur_champ, ev.tur_coupe];
      const formes: Forme[] = ["petite", "coupe", "anses"];
      COUPES_T05.forEach((p, i) => e.coupes.push({ p, forme: formes[i], allume: lisse((T - ks[i] + 0.05) / 0.35), eclat: fen(T, ks[i] - 0.05, ks[i] + 0.8, 0.15), echelle: 1.15 }));
      tit("SUPERCOUPE", undefined, ks[0] - 0.05, ks[1] - 0.1, 0.3, 0.42);
      tit("CHAMPIONNAT D'ITALIE", undefined, ks[1] - 0.05, ks[2] - 0.1, 0.3, 0.62);
      tit("COUPE D'ITALIE", undefined, ks[2] - 0.05, t1 + 0.5, 0.3, 0.5);
      e.ecran = { ca: C_GRIS, cb: C_BLEU, k: 0.7 };
      break;
    }
    case "t06": {
      // une frappe de loin, en pleine lucarne ; « 81 BUTS »
      e.projecteurs = 0.4;
      const tK = t0 + 1.3;
      const spot: V3 = [T06_CR[0] + 0.9, R, T06_CR[2]];
      const ry = Math.atan2(T06_CIBLE[0] - spot[0], T06_CIBLE[2] - spot[2]);
      F.push(frappeur("turin.cr", T_CR_TURIN, E_CR, T, tK, spot, ry, { emotion: "resolu" }));
      const d = 0.95;
      e.balles.push({ p: vol(T, tK, spot, T06_CIBLE, d, 2.4, 73.2), roule: T > tK ? 3 : 0, T });
      if (T > tK && T < tK + d) e.trainee = [0.03, 0.06, 0.09].map((dt) => vol(Math.max(tK, T - dt), tK, spot, T06_CIBLE, d, 2.4, 73.2));
      F.push(gardien("turin.gb", G_ADV, T, [GARDIEN_X, 0, 0], RY_MX, tK + 0.55, -1));
      F.push(flane("turin.b1", T_BLEU[1], 1.02, T, [52, 0, 6], [40, 0, -4], 1));
      F.push(flane("turin.b2", T_BLEU[2], 1.04, T, [48, 0, -16], [40, 0, -4], 2));
      F.push(flane("turin.a1", T_GRIS[1], 1.0, T, [44, 0, 12], [60, 0, 0], 3));
      e.filet = [0, gonfle(T, tK + d)];
      e.foule = T > tK + d ? "bras" : "debout";
      e.ecran = { ca: C_GRIS, cb: C_BLEU, a: T > tK + d + 0.3 ? "1" : "0", b: "0", flash: fen(T, tK + d + 0.3, tK + d + 1.1, 0.2) };
      tit("81 BUTS", undefined, ev.tur_81, t1 + 0.6, 0.3, 0.42);
      break;
    }
    case "t07": {
      // célébration sobre (bras écartés), les coéquipiers le rejoignent ; « MEILLEUR BUTEUR DE SERIE A »
      e.projecteurs = 0.4;
      e.foule = "bras";
      const tA = t0 + 1.1;
      if (T < tA) {
        const tr = trajet(T, t0, tA, [T07_CR[0] - 8, 0, T07_CR[2] + 9], T07_CR);
        F.push(cr(tr.p, tr.ry, poseCourse(tr.dist * 2.86 * 0.78), { emotion: "sourire" }));
      } else F.push(cr(T07_CR, -2.6, T < tA + 1.6 ? poseBrasEcartes(T, 0.3) : poseCelebre(T, 0.2), { emotion: "sourire" }));
      [[46, 0, -6], [50, 0, 4], [44, 0, -18], [54, 0, 6]].forEach((a, i) =>
        F.push(coureur(`turin.a${i}`, T_GRIS[i + 2], ECH[i], T, t0 + 0.2, t0 + 2.4, a as V3, [T07_CR[0] - 2.6 + i * 1.7, 0, T07_CR[2] + 2.4 - (i % 2) * 4.6], {}, poseCelebre(T, i))),
      );
      e.balles.push({ p: [71.6, R, 1.8], roule: 0, T });
      e.ecran = { ca: C_GRIS, cb: C_BLEU, a: "1", b: "0" };
      tit("MEILLEUR BUTEUR DE SERIE A", undefined, ev.tur_meilleur - 0.1, t1 + 0.6, 0.3, 0.7);
      break;
    }
    case "t08": {
      // trois drapeaux unis stylisés et trois souliers dorés : ANGLETERRE · ESPAGNE · ITALIE
      e.teinte = NUIT;
      e.projecteurs = 1;
      e.foule = "debout";
      e.drapeaux = true;
      const ks = [ev.tur_angl, ev.tur_esp, ev.tur_ita];
      e.souliers = ks.map((k) => ({ allume: lisse((T - k + 0.05) / 0.35), eclat: fen(T, k - 0.05, k + 0.8, 0.15) }));
      const n = ks.filter((k) => T >= k - 0.08).length;
      const txt = ["ANGLETERRE", "ANGLETERRE · ESPAGNE", "ANGLETERRE · ESPAGNE · ITALIE"][Math.max(0, n - 1)];
      e.titres.push({ t: txt, o: n > 0 ? fen(T, ks[0] - 0.08, t1 + 0.6) : 0, y: 0.3, w: wFixe(txt, "ANGLETERRE · ESPAGNE · ITALIE", 0.8), dyn: "t08" });
      e.ecran = { ca: C_GRIS, cb: C_BLEU, k: 0.5 };
      break;
    }
    default: {
      // t09 : en trois ans : 133 MATCHS · 101 BUTS · 5 TROPHÉES ; il trottine seul avec le ballon, le stade au crépuscule
      e.teinte = SOIR;
      e.projecteurs = 0.9;
      e.foule = "bras";
      const c = conduite(T, t0, t1 + 0.6, T09_A, T09_B, 0.4);
      F.push(cr(c.p, c.ry, poseCourse(c.dist * 2.86 * 0.6), { emotion: "resolu" }));
      e.balles.push({ p: c.balle, roule: 1.2, T });
      F.push(...equipes(T, 5, 0));
      const ks = [ev.tur_133, ev.tur_101, ev.tur_5];
      const n = ks.filter((k) => T >= k - 0.08).length;
      const txt = ["133 MATCHS", "133 MATCHS · 101 BUTS", "133 MATCHS · 101 BUTS · 5 TROPHÉES"][Math.max(0, n - 1)];
      e.titres.push({ t: txt, o: n > 0 ? fen(T, ks[0] - 0.08, t1 + 0.6) : 0, y: 0.3, w: wFixe(txt, "133 MATCHS · 101 BUTS · 5 TROPHÉES", 0.86), dyn: "t09" });
      e.ecran = { ca: C_GRIS, cb: C_BLEU, k: 0.8 };
      break;
    }
  }
  void RY_PX;
  return e;
}
